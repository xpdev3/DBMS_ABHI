export interface WorkerResult {
  columns: string[];
  values: unknown[][];
}

export function rowsToResult(rows: Record<string, unknown>[], columns?: string[]): WorkerResult {
  const names = columns?.length ? columns : [...new Set(rows.flatMap((row) => Object.keys(row)))];
  return { columns: names, values: rows.map((row) => names.map((name) => row[name] ?? null)) };
}

export function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}

/** Split a SQL script without splitting semicolons inside strings or comments. */
function expandInsertStatement(statement: string): string[] {
  const clean = statement.replace(/^(?:\s*--[^\n]*(?:\n|$)|\s*\/\*[\s\S]*?\*\/\s*)*/, '');
  const match = clean.match(/^INSERT\s+INTO\s+([^\s]+)(\s*\([^)]*\))?\s+VALUES\s+([\s\S]+)$/i);
  if (!match) return [statement];
  const [, table, columns = '', values] = match;
  const tuples: string[] = [];
  let start = -1;
  let depth = 0;
  let quote: 'single' | 'double' | null = null;
  for (let index = 0; index < values.length; index += 1) {
    const char = values[index];
    const next = values[index + 1];
    if (quote === 'single') {
      if (char === "'" && next === "'") index += 1;
      else if (char === "'") quote = null;
      continue;
    }
    if (quote === 'double') {
      if (char === '"' && next === '"') index += 1;
      else if (char === '"') quote = null;
      continue;
    }
    if (char === "'") { quote = 'single'; continue; }
    if (char === '"') { quote = 'double'; continue; }
    if (char === '(') {
      if (depth === 0) start = index;
      depth += 1;
    } else if (char === ')' && depth > 0) {
      depth -= 1;
      if (depth === 0 && start >= 0) {
        tuples.push(values.slice(start, index + 1));
        start = -1;
      }
    }
  }
  if (tuples.length < 2 || depth !== 0 || quote) return [statement];
  return tuples.map((tuple) => `INSERT INTO ${table}${columns} VALUES ${tuple}`);
}

export function expandInsertStatements(statements: string[]): string[] {
  return statements.flatMap(expandInsertStatement);
}

export function splitSqlStatements(script: string): string[] {
  const statements: string[] = [];
  let start = 0;
  let quote: 'single' | 'double' | null = null;
  let lineComment = false;
  let blockComment = false;
  for (let index = 0; index < script.length; index += 1) {
    const char = script[index];
    const next = script[index + 1];
    if (lineComment) {
      if (char === '\n') lineComment = false;
      continue;
    }
    if (blockComment) {
      if (char === '*' && next === '/') { blockComment = false; index += 1; }
      continue;
    }
    if (quote === 'single') {
      if (char === "'" && next === "'") index += 1;
      else if (char === "'") quote = null;
      continue;
    }
    if (quote === 'double') {
      if (char === '"' && next === '"') index += 1;
      else if (char === '"') quote = null;
      continue;
    }
    if (char === '-' && next === '-') { lineComment = true; index += 1; continue; }
    if (char === '/' && next === '*') { blockComment = true; index += 1; continue; }
    if (char === "'") { quote = 'single'; continue; }
    if (char === '"') { quote = 'double'; continue; }
    if (char === ';') {
      const statement = script.slice(start, index).trim();
      if (statement) statements.push(statement);
      start = index + 1;
    }
  }
  const tail = script.slice(start).trim();
  if (tail) statements.push(tail);
  return statements;
}
