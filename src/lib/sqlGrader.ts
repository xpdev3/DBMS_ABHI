import type { Question } from '../data/questions';
import { compareSqlResults } from './answerValidation';
import { SqlWorkerClient, type SqlResult } from './sqlWorker';
import { splitSqlStatements } from '../workers/sqlWorkerUtils';

const edgeScripts: Record<string, string> = {
  atlasmart_db: "UPDATE customers SET city = NULL WHERE customer_id = 1; UPDATE orders SET status = 'CANCELLED' WHERE order_id = 1001;",
  bank_db: "UPDATE accounts SET status = 'FROZEN' WHERE account_id = 10;",
  railgrid_db: "UPDATE bookings SET status = 'CANCELLED' WHERE pnr = 'PNR9001';",
  hospital_db: "UPDATE admissions SET discharged_at = NULL WHERE admission_id = 1;",
  university_db: "UPDATE enrollments SET grade_points = NULL WHERE student_id = 1 AND course_id = 'CS101';",
  library_db: "UPDATE loans SET returned_date = NULL WHERE loan_id = 2;",
  social_db: "UPDATE posts SET created_at = '2026-04-01T09:00:00Z' WHERE post_id = 10;",
  swiftbite_db: "UPDATE delivery_orders SET courier_id = NULL, status = 'READY' WHERE order_id = 5002;",
};

async function fetchSeed(slug: string): Promise<string> {
  const response = await fetch(`/datasets/${slug}.sql`);
  if (!response.ok) throw new Error(`Could not load the grading dataset (${response.status}).`);
  return response.text();
}

function emptySchemaSeed(seed: string) {
  const firstInsert = seed.search(/\bINSERT\s+INTO\b/i);
  return firstInsert >= 0 ? seed.slice(0, firstInsert) : seed;
}

export function hasTopLevelOrderBy(sql: string): boolean {
  let depth = 0;
  let quote: 'single' | 'double' | null = null;
  let lineComment = false;
  let blockComment = false;
  for (let index = 0; index < sql.length; index += 1) {
    const char = sql[index];
    const next = sql[index + 1];
    if (lineComment) {
      if (char === '\n') lineComment = false;
      continue;
    }
    if (blockComment) {
      if (char === '*' && next === '/') { blockComment = false; index += 1; }
      continue;
    }
    if (quote) {
      const delimiter = quote === 'single' ? "'" : '"';
      if (char === delimiter && next === delimiter) index += 1;
      else if (char === delimiter) quote = null;
      continue;
    }
    if (char === '-' && next === '-') { lineComment = true; index += 1; continue; }
    if (char === '/' && next === '*') { blockComment = true; index += 1; continue; }
    if (char === "'" || char === '"') { quote = char === "'" ? 'single' : 'double'; continue; }
    if (char === '(') { depth += 1; continue; }
    if (char === ')') { depth = Math.max(0, depth - 1); continue; }
    if (depth === 0 && (index === 0 || !/[A-Za-z0-9_]/.test(sql[index - 1]))) {
      if (/^ORDER\s+BY\b/i.test(sql.slice(index))) return true;
    }
  }
  return false;
}

function isReadOnlyScript(sql: string): boolean {
  const statements = splitSqlStatements(sql);
  return statements.length > 0 && statements.every((statement) => /^\s*(?:SELECT|EXPLAIN)\b/i.test(statement));
}

interface DatabaseSnapshot {
  schema: SqlResult[];
  tables: Record<string, SqlResult[]>;
}

async function captureSnapshot(client: SqlWorkerClient): Promise<DatabaseSnapshot> {
  const schemaResponse = await client.query("SELECT type, name, tbl_name, sql FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' ORDER BY type, name", 3000);
  const schema = schemaResponse.results ?? [];
  const tables: Record<string, SqlResult[]> = {};
  for (const table of schemaResponse.schema ?? []) {
    const escaped = table.name.replaceAll('"', '""');
    const response = await client.query(`SELECT * FROM "${escaped}"`, 3000);
    tables[table.name] = response.results ?? [];
  }
  return { schema, tables };
}

function snapshotsEqual(actual: DatabaseSnapshot, expected: DatabaseSnapshot, includeData: boolean): boolean {
  if (!compareSqlResults(actual.schema, expected.schema, true)) return false;
  if (!includeData) return true;
  const names = Object.keys(expected.tables).sort();
  if (JSON.stringify(Object.keys(actual.tables).sort()) !== JSON.stringify(names)) return false;
  return names.every((name) => compareSqlResults(actual.tables[name] ?? [], expected.tables[name] ?? [], false));
}

export interface SqlGradeResult {
  correct: boolean;
  message: string;
  passedSnapshots: number;
}

/** Execute student and reference SQL in isolated snapshots and compare results and database effects. */
export async function gradeSqlQuestion(question: Question, studentSql: string): Promise<SqlGradeResult> {
  if (!question.dataset || !question.sql) return { correct: false, message: 'This exercise does not have an executable reference query.', passedSnapshots: 0 };
  if (!studentSql.trim()) return { correct: false, message: 'Write a SQL query before checking.', passedSnapshots: 0 };
  const seed = await fetchSeed(question.dataset);
  const variants = [seed, emptySchemaSeed(seed), `${seed}\n${edgeScripts[question.dataset] ?? ''}`];
  const client = new SqlWorkerClient();
  let passedSnapshots = 0;
  const includeData = !isReadOnlyScript(studentSql) || !isReadOnlyScript(question.sql);
  const strictOrder = hasTopLevelOrderBy(question.sql);
  try {
    for (const variant of variants) {
      await client.load(variant);
      const actual = await client.query(studentSql, 3000);
      const actualSnapshot = await captureSnapshot(client);
      await client.load(variant);
      const expected = await client.query(question.sql, 3000);
      const expectedSnapshot = await captureSnapshot(client);
      const orderRequired = strictOrder && !hasTopLevelOrderBy(studentSql);
      if (orderRequired || !compareSqlResults(actual.results ?? [], expected.results ?? [], strictOrder) || !snapshotsEqual(actualSnapshot, expectedSnapshot, includeData)) {
        return { correct: false, message: `The result or database effect differs on grading snapshot ${passedSnapshots + 1}. Compare rows, NULLs, duplicates, ordering, and schema objects.`, passedSnapshots };
      }
      passedSnapshots += 1;
    }
    return { correct: true, message: `Correct on all ${passedSnapshots} isolated grading snapshots.`, passedSnapshots };
  } catch (error) {
    return { correct: false, message: error instanceof Error ? error.message : 'The SQL could not be graded.', passedSnapshots };
  } finally {
    client.dispose();
  }
}
