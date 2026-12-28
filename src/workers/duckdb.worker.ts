/// <reference lib="webworker" />
import { AsyncDuckDB, ConsoleLogger } from '@duckdb/duckdb-wasm';
import duckdbWasm from '@duckdb/duckdb-wasm/dist/duckdb-eh.wasm?url';
import duckdbWorker from '@duckdb/duckdb-wasm/dist/duckdb-browser-eh.worker.js?url';
import { errorMessage, expandInsertStatements, rowsToResult, splitSqlStatements } from './sqlWorkerUtils';

interface DuckSession {
  db: AsyncDuckDB;
  connection: Awaited<ReturnType<AsyncDuckDB['connect']>>;
}

let session: DuckSession | null = null;
let initializing: Promise<DuckSession> | null = null;

type DuckQueryResult = Awaited<ReturnType<DuckSession['connection']['query']>>;
type ArrowField = { name: string; type?: { scale?: number } };

function decimalString(value: { toString(): string }, scale: number): string {
  // Arrow decimals are integers scaled by 10^scale. Keep them as strings so
  // large DECIMAL values never pass through a lossy JavaScript Number.
  const raw = value.toString();
  if (scale <= 0) return raw;
  const negative = raw.startsWith('-');
  const digits = (negative ? raw.slice(1) : raw).padStart(scale + 1, '0');
  const whole = digits.slice(0, -scale) || '0';
  const fraction = digits.slice(-scale);
  return `${negative ? '-' : ''}${whole}.${fraction}`;
}

function tableRows(table: DuckQueryResult) {
  const fields = table.schema.fields as unknown as ArrowField[];
  const columns = fields.map((field) => field.name);
  const rows = table.toArray().map((row) => {
    const value = typeof row?.toJSON === 'function' ? row.toJSON() : row;
    return Object.fromEntries(columns.map((name, index) => {
      const item = value?.[name];
      const scale = fields[index]?.type?.scale;
      if (typeof item === 'bigint') return [name, item.toString()];
      if (item instanceof Date) return [name, item.toISOString()];
      if (item && typeof item === 'object' && typeof item.toString === 'function' && typeof scale === 'number' && scale >= 0) {
        return [name, decimalString(item as { toString(): string }, scale)];
      }
      return [name, item ?? null];
    }));
  });
  return rowsToResult(rows, columns);
}

async function createSession(): Promise<DuckSession> {
  const worker = new Worker(duckdbWorker);
  const db = new AsyncDuckDB(new ConsoleLogger(), worker);
  await db.instantiate(duckdbWasm);
  const connection = await db.connect();
  return { db, connection };
}

async function getSession() {
  if (session) return session;
  if (!initializing) {
    initializing = createSession().then((value) => {
      session = value;
      return value;
    }).catch((error) => {
      initializing = null;
      throw error;
    });
  }
  return initializing;
}

async function run(connection: DuckSession['connection'], sql: string) {
  const statements = expandInsertStatements(splitSqlStatements(sql));
  if (statements.length === 0) throw new Error('Enter a SQL statement.');
  let table: Awaited<ReturnType<DuckSession['connection']['query']>> | null = null;
  for (const [index, statement] of statements.entries()) {
    try {
      table = await connection.query(statement);
    } catch (error) {
      throw new Error(`DuckDB statement ${index + 1} failed: ${errorMessage(error)}\n${statement.slice(0, 240)}`);
    }
  }
  return table;
}

async function schema(current: DuckSession) {
  const result = await current.connection.query(`
    SELECT table_name, column_name, data_type, is_nullable
    FROM information_schema.columns
    WHERE table_schema = 'main'
    ORDER BY table_name, ordinal_position
  `);
  const tables = new Map<string, { name: string; columns: { name: string; type: string; notNull: boolean; primaryKey: boolean }[] }>();
  for (const row of result.toArray()) {
    const value = typeof row.toJSON === 'function' ? row.toJSON() : row;
    const name = String(value.table_name);
    if (!tables.has(name)) tables.set(name, { name, columns: [] });
    tables.get(name)!.columns.push({
      name: String(value.column_name),
      type: String(value.data_type),
      notNull: value.is_nullable === 'NO',
      primaryKey: false,
    });
  }
  // DuckDB exposes primary-key ordinal through PRAGMA table_info.
  for (const table of tables.values()) {
    const escaped = table.name.replaceAll("'", "''");
    const info = await current.connection.query(`PRAGMA table_info('${escaped}')`);
    for (const row of info.toArray()) {
      const value = typeof row.toJSON === 'function' ? row.toJSON() : row;
      const column = table.columns.find((item) => item.name === String(value.name));
      if (column) {
        column.primaryKey = Number(value.pk) > 0;
        column.notNull = Boolean(value.notnull) || column.primaryKey;
      }
    }
  }
  return [...tables.values()];
}

self.onmessage = async (event: MessageEvent) => {
  const { id, type, payload = {} } = event.data || {};
  try {
    if (type === 'load') {
      if (session) {
        await session.connection.close();
        await session.db.terminate();
        session = null;
        initializing = null;
      }
      const current = await getSession();
      // DuckDB rejects referential actions that SQLite accepts. The teaching
      // datasets keep their portable DDL; only this engine's session copy is
      // normalized, without changing constraints on the other engines.
      const seed = String(payload.seed || '')
        .replace(/\s+ON DELETE\s+(?:CASCADE|SET NULL|SET DEFAULT|NO ACTION)/gi, '')
        .replace(/\s+ON UPDATE\s+(?:CASCADE|SET NULL|SET DEFAULT|NO ACTION)/gi, '');
      await run(current.connection, seed);
      session = current;
      self.postMessage({ id, ok: true, schema: await schema(current) });
      return;
    }
    const current = await getSession();
    if (type === 'query') {
      const table = await run(current.connection, String(payload.sql || ''));
      self.postMessage({ id, ok: true, results: table ? [tableRows(table)] : [], rowsModified: 0, schema: await schema(current) });
      return;
    }
    if (type === 'explain') {
      const sql = String(payload.sql || '').trim().replace(/;\s*$/, '');
      let table: Awaited<ReturnType<DuckSession['connection']['query']>>;
      try {
        table = await current.connection.query(`EXPLAIN (FORMAT JSON) ${sql}`);
      } catch {
        // Older DuckDB builds may not support JSON EXPLAIN; retain a readable
        // text-plan fallback instead of failing the whole lab.
        table = await current.connection.query(`EXPLAIN ${sql}`);
      }
      const rows = tableRows(table);
      const plan = rows.values.map((row) => {
        const value = row.at(-1);
        if (typeof value !== 'string') return value;
        try { return JSON.parse(value) as unknown; } catch { return value; }
      });
      self.postMessage({ id, ok: true, plan, schema: await schema(current) });
      return;
    }
    if (type === 'schema') {
      self.postMessage({ id, ok: true, schema: await schema(current) });
      return;
    }
    throw new Error(`Unknown worker request: ${type}`);
  } catch (error) {
    self.postMessage({ id, ok: false, error: errorMessage(error) });
  }
};
