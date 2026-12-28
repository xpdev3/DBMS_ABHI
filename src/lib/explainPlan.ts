import type { SqlEngineId, SqlResult } from './sqlEngine';

export interface ExplainPlanNode {
  label: string;
  detail: string;
  explanation: string;
  children: ExplainPlanNode[];
  depth: number;
}

interface OperationExplanation {
  label: string;
  explanation: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function text(value: unknown) {
  return value === null || value === undefined ? '' : String(value);
}

/** Explain the operations students most often encounter in a query plan. */
export function describePlanOperation(detail: string): OperationExplanation {
  const upper = detail.toUpperCase();
  const normalized = upper.replaceAll('_', ' ').replace(/\s+/g, ' ');
  if (normalized.includes('USE TEMP B-TREE') || normalized.includes('TEMP B-TREE')) {
    return {
      label: 'TEMPORARY B-TREE',
      explanation: 'SQLite may need a temporary B-tree to sort rows or remove duplicates before returning the result. This is extra work beyond reading the table.',
    };
  }
  if (normalized.startsWith('SEARCH') || normalized.includes('INDEX SCAN') || normalized.includes('INDEX ONLY SCAN') || normalized.includes('BITMAP INDEX SCAN') || /USING .*INDEX/.test(normalized) || normalized.includes('USING INTEGER PRIMARY KEY')) {
    return {
      label: normalized.startsWith('SEARCH') ? 'INDEX SEARCH' : 'INDEX ACCESS',
      explanation: 'An index provides a direct lookup path for matching rows, avoiding a full scan of every table row.',
    };
  }
  if (normalized.startsWith('SCAN') || normalized.includes('SEQ SCAN') || normalized.includes('SEQUENTIAL SCAN') || normalized.includes('BITMAP HEAP SCAN')) {
    return {
      label: normalized.includes('SEQ') || normalized.includes('SEQUENTIAL') || normalized.includes('BITMAP HEAP') ? 'SEQUENTIAL SCAN' : 'TABLE SCAN',
      explanation: normalized.includes('BITMAP HEAP')
        ? 'The engine reads qualifying rows through a bitmap of matching row locations, then fetches their table data.'
        : 'A full-table scan reads rows sequentially because no selective index lookup is being used.',
    };
  }
  if (normalized.includes('SORT') || normalized.includes('ORDER BY')) {
    return {
      label: 'SORT',
      explanation: 'The engine organizes rows into the order required by the query before returning them.',
    };
  }
  if (normalized.includes('JOIN') || normalized.includes('NESTED LOOP') || normalized.includes('MERGE JOIN')) {
    return {
      label: normalized.includes('HASH JOIN') ? 'HASH JOIN' : normalized.includes('MERGE JOIN') ? 'MERGE JOIN' : 'JOIN OPERATION',
      explanation: 'This operation combines rows from the inputs using the join condition and the chosen join algorithm.',
    };
  }
  if (normalized.includes('HASH')) {
    return {
      label: 'HASH OPERATION',
      explanation: 'The engine builds or probes a hash table to support the requested operation.',
    };
  }
  if (normalized.includes('TOP N') || normalized.startsWith('LIMIT')) {
    return {
      label: 'LIMIT',
      explanation: 'The engine limits the number of rows returned after the preceding plan operations.',
    };
  }
  return {
    label: 'PLAN STEP',
    explanation: 'This is a database operation in the execution plan. Follow the detail to see which relation or operation it acts on.',
  };
}

function makeNode(detail: string, children: ExplainPlanNode[] = [], label?: string, depth = 0): ExplainPlanNode {
  const operation = describePlanOperation(detail);
  return { label: label || operation.label, detail, explanation: operation.explanation, children, depth };
}

function isSqlResult(value: unknown): value is SqlResult {
  return isRecord(value) && Array.isArray(value.columns) && Array.isArray(value.values)
    && value.columns.every((column) => typeof column === 'string');
}

function parseJson(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  const trimmed = value.trim();
  if (!trimmed.startsWith('{') && !trimmed.startsWith('[')) return value;
  try { return JSON.parse(trimmed) as unknown; } catch { return value; }
}

function rowRecord(result: SqlResult, row: unknown[]): Record<string, unknown> {
  return Object.fromEntries(result.columns.map((column, index) => [column, row[index]]));
}

function sqlitePlan(plan: SqlResult[]): ExplainPlanNode[] {
  const entries: { id: number; parent: number; detail: string }[] = [];
  for (const result of plan) {
    const columns = result.columns.map((column) => column.toLowerCase());
    const detailIndex = columns.findIndex((column) => column === 'detail');
    const idIndex = columns.findIndex((column) => column === 'id');
    const parentIndex = columns.findIndex((column) => column === 'parent');
    for (const row of result.values) {
      const record = rowRecord(result, row);
      const detail = text(detailIndex >= 0 ? record[result.columns[detailIndex]] : record.detail ?? row.at(-1));
      if (!detail) continue;
      entries.push({
        id: idIndex >= 0 ? Number(record[result.columns[idIndex]]) || 0 : 0,
        parent: parentIndex >= 0 ? Number(record[result.columns[parentIndex]]) || 0 : 0,
        detail,
      });
    }
  }

  const nodes = entries.map((entry) => ({ entry, node: makeNode(entry.detail) }));
  const byId = new Map<number, (typeof nodes)[number]>();
  for (const item of nodes) if (item.entry.id) byId.set(item.entry.id, item);
  const roots: (typeof nodes)[number][] = [];
  let hasParentLinks = false;
  for (const item of nodes) {
    const parent = item.entry.parent > 0 ? byId.get(item.entry.parent) : undefined;
    if (parent && parent !== item && item.entry.parent !== item.entry.id) {
      parent.node.children.push(item.node);
      hasParentLinks = true;
    } else roots.push(item);
  }

  // SQLite's EXPLAIN QUERY PLAN is often a flat list (parent = 0 for every
  // row). Keep that order, but indent temporary sorting/deduplication work
  // beneath the preceding access step so the output reads as a plan tree.
  if (!hasParentLinks) {
    for (let index = 0; index < roots.length; index += 1) {
      if (/USE TEMP B-TREE/i.test(roots[index].entry.detail) && index > 0) roots[index].node.depth = 1;
    }
  }
  const setNestedDepth = (items: ExplainPlanNode[], depth: number) => {
    for (const node of items) {
      node.depth = Math.max(node.depth, depth);
      setNestedDepth(node.children, depth + 1);
    }
  };
  setNestedDepth(roots.map((item) => item.node), 0);
  return roots.map((item) => item.node);
}

function stringField(record: Record<string, unknown>, names: string[]) {
  for (const name of names) if (typeof record[name] === 'string' && record[name]) return record[name];
  return '';
}

function setPlanDepths(nodes: ExplainPlanNode[], depth = 0) {
  for (const node of nodes) {
    node.depth = depth;
    setPlanDepths(node.children, depth + 1);
  }
}

function nestedPlan(value: unknown): ExplainPlanNode[] {
  value = parseJson(value);
  if (Array.isArray(value)) return value.flatMap((item) => nestedPlan(item));
  if (typeof value === 'string') return textPlan(value);
  if (!isRecord(value)) return value === null || value === undefined ? [] : [makeNode(text(value))];

  // PGlite returns a QUERY PLAN wrapper containing a Plan object.
  if (value.Plan) return nestedPlan(value.Plan);
  const queryPlan = value['QUERY PLAN'] ?? value.queryPlan ?? value.query_plan;
  if (queryPlan) return nestedPlan(queryPlan);

  // DuckDB JSON plans use name/children/extra_info; PostgreSQL uses the
  // Pascal-case fields above. Keep both shapes in the same render model.
  const nodeType = stringField(value, ['Node Type', 'nodeType', 'node_type', 'operation', 'Operation', 'name']);
  const extraInfo = isRecord(value.extra_info) ? value.extra_info : {};
  const relation = stringField(value, ['Relation Name', 'relationName', 'relation', 'table', 'Table']) || stringField(extraInfo, ['Table']);
  const index = stringField(value, ['Index Name', 'indexName', 'index', 'Index']) || stringField(extraInfo, ['Index', 'Index Name']);
  const rawDetail = stringField(value, ['detail', 'Detail', 'detailText']);
  const childrenValue = value.Plans ?? value.plans ?? value.children;
  const children = Array.isArray(childrenValue) ? childrenValue.flatMap((item) => nestedPlan(item)) : [];
  const extraDetails = Object.entries(extraInfo)
    .filter(([key]) => !['Table', 'Type', 'Index', 'Index Name'].includes(key))
    .map(([key, item]) => `${key}: ${Array.isArray(item) ? item.map(text).join(', ') : text(item)}`)
    .filter((part) => !part.endsWith(': '));
  const operationDetail = nodeType.replaceAll('_', ' ').trim();
  const detailParts = [rawDetail || operationDetail, relation ? `on ${relation}` : '', index ? `using ${index}` : '', ...extraDetails].filter(Boolean);
  const detail = detailParts.join(' ') || JSON.stringify(value);
  // Underscored DuckDB operation names are classified from the detail instead
  // of being shown as raw internal labels.
  const label = nodeType && !nodeType.includes('_') ? nodeType : undefined;
  const node = makeNode(detail, children, label);
  setPlanDepths([node]);
  return [node];
}

function textPlan(value: string): ExplainPlanNode[] {
  return value.split(/\r?\n/).map((line) => {
    // DuckDB prints a box-drawn plan. Retain the operation text while removing
    // the drawing characters that would otherwise dominate the readable view.
    const detail = line.replace(/[┌┐└┘├┤┬┴┼─│━]/g, ' ').replace(/\s+/g, ' ').trim();
    return detail ? makeNode(detail) : null;
  }).filter((node): node is ExplainPlanNode => node !== null);
}

function resultTextPlan(plan: SqlResult | SqlResult[], structuredJson = false): ExplainPlanNode[] {
  const results = Array.isArray(plan) ? plan : [plan];
  return results.flatMap((result) => result.values.flatMap((row) => {
    const record = rowRecord(result, row);
    const value = record.explain_value ?? record.explainValue ?? record.detail ?? row.at(-1);
    const raw = text(value);
    if (structuredJson) {
      const parsed = parseJson(raw);
      if (typeof parsed !== 'string') return nestedPlan(parsed);
    }
    return textPlan(raw);
  }));
}

/** Convert SQLite, PGlite, DuckDB, JSON, and text plans to one render model. */
export function normalizeExplainPlan(input: unknown, engine: SqlEngineId = 'sqlite'): ExplainPlanNode[] {
  const plan = parseJson(input);
  if (plan === null || plan === undefined || plan === '' || (Array.isArray(plan) && plan.length === 0)) return [];
  const results = isSqlResult(plan) ? [plan] : Array.isArray(plan) && plan.every(isSqlResult) ? plan : null;
  if (results && engine === 'sqlite') {
    const hasSqliteDetails = results.some((result) => result.columns.some((column) => column.toLowerCase() === 'detail'));
    if (hasSqliteDetails) return sqlitePlan(results);
  }
  if (results) return resultTextPlan(results, engine === 'duckdb');
  if (typeof plan === 'string') return textPlan(plan);
  const nested = nestedPlan(plan);
  return nested.length > 0 ? nested : textPlan(JSON.stringify(plan, null, 2));
}
