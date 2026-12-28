/// <reference lib="webworker" />
import { AsyncDuckDB, ConsoleLogger, DuckDBAccessMode } from '@duckdb/duckdb-wasm';
import duckdbWasm from '@duckdb/duckdb-wasm/dist/duckdb-eh.wasm?url';
import duckdbWorker from '@duckdb/duckdb-wasm/dist/duckdb-browser-eh.worker.js?url';
import { errorMessage, expandInsertStatements, rowsToResult, splitSqlStatements } from './sqlWorkerUtils';

interface DuckSession {
  db: AsyncDuckDB;
  connection: Awaited<ReturnType<AsyncDuckDB['connect']>>;
  persistent: boolean;
}

interface PersistenceConfig {
  dataset: string;
  scale: string;
  directory: string;
  fileName: string;
  path: string;
}

let session: DuckSession | null = null;
let initializing: Promise<DuckSession> | null = null;
let persistence: PersistenceConfig | null = null;
let persistenceError = '';
let restoredSession = false;
let operationQueue: Promise<void> = Promise.resolve();

type DuckQueryResult = Awaited<ReturnType<DuckSession['connection']['query']>>;
type ArrowField = { name: string; type?: { scale?: number } };

function pathPart(value: unknown) {
  return String(value || 'session').replace(/[^a-zA-Z0-9_-]/g, '_');
}

function persistenceConfig(payload: Record<string, unknown>): PersistenceConfig | null {
  if (!payload.persistent || !payload.dataset) return null;
  const dataset = pathPart(payload.dataset);
  const scale = pathPart(payload.scale || '1k');
  const directory = `dbms-universe/duckdb/${dataset}/${scale}`;
  const fileName = 'session.duckdb';
  return { dataset, scale, directory, fileName, path: `opfs://${directory}/${fileName}` };
}

function opfsSupported() {
  return typeof navigator !== 'undefined' && Boolean(navigator.storage?.getDirectory);
}

function persistenceStatus() {
  const active = Boolean(session?.persistent && persistence && opfsSupported() && !persistenceError);
  return {
    mode: active ? 'opfs' as const : 'memory' as const,
    supported: opfsSupported(),
    restored: restoredSession,
    saved: active,
    ...(persistenceError ? { error: persistenceError } : {}),
  };
}

async function parentDirectory(config: PersistenceConfig, create: boolean): Promise<FileSystemDirectoryHandle> {
  if (!opfsSupported()) throw new Error('OPFS is unavailable in this browser or security context.');
  let directory = await navigator.storage.getDirectory();
  for (const part of config.directory.split('/')) {
    directory = await directory.getDirectoryHandle(part, { create });
  }
  return directory;
}

async function fileExists(config: PersistenceConfig, name: string) {
  try {
    const directory = await parentDirectory(config, false);
    await directory.getFileHandle(name);
    return true;
  } catch (error) {
    if (error instanceof DOMException && error.name === 'NotFoundError') return false;
    if (error && typeof error === 'object' && 'name' in error && error.name === 'NotFoundError') return false;
    throw error;
  }
}

async function removePersistent(config: PersistenceConfig) {
  const directory = await parentDirectory(config, false).catch((error) => {
    if (error && typeof error === 'object' && 'name' in error && error.name === 'NotFoundError') return null;
    throw error;
  });
  if (!directory) return;
  for (const name of [config.fileName, `${config.fileName}.wal`, `${config.fileName}.tmp`]) {
    try { await directory.removeEntry(name); } catch (error) {
      if (error && typeof error === 'object' && 'name' in error && error.name === 'NotFoundError') continue;
      throw error;
    }
  }
}

async function createSession(path?: string): Promise<DuckSession> {
  const worker = new Worker(duckdbWorker);
  const db = new AsyncDuckDB(new ConsoleLogger(), worker);
  try {
    await db.instantiate(duckdbWasm);
    if (path) await db.open({ path, accessMode: DuckDBAccessMode.READ_WRITE });
    const connection = await db.connect();
    return { db, connection, persistent: Boolean(path) };
  } catch (error) {
    await db.terminate().catch(() => undefined);
    throw error;
  }
}

async function closeSession(current: DuckSession, flush = true) {
  try {
    if (flush && current.persistent) await current.db.flushFiles();
  } catch {
    // Closing must still release the connection and worker if a flush fails.
  }
  try { await current.connection.close(); } catch { /* already closed */ }
  await current.db.terminate();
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

async function run(connection: DuckSession['connection'], sql: string) {
  const statements = expandInsertStatements(splitSqlStatements(sql));
  if (statements.length === 0) throw new Error('Enter a SQL statement.');
  let table: DuckQueryResult | null = null;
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

async function load(payload: Record<string, unknown>) {
  const config = persistenceConfig(payload);
  persistence = config;
  persistenceError = '';
  restoredSession = false;
  if (session) {
    await closeSession(session, !payload.reset);
    session = null;
    initializing = null;
  }

  if (config && payload.reset && opfsSupported()) {
    // Do not report a successful reset if the durable files could not be removed.
    await removePersistent(config);
  }

  if (config && opfsSupported()) {
    try {
      const exists = !payload.reset && (await fileExists(config, config.fileName) || await fileExists(config, `${config.fileName}.wal`));
      const current = await createSession(config.path);
      session = current;
      if (!exists) {
        const seed = String(payload.seed || '')
          .replace(/\s+ON DELETE\s+(?:CASCADE|SET NULL|SET DEFAULT|NO ACTION)/gi, '')
          .replace(/\s+ON UPDATE\s+(?:CASCADE|SET NULL|SET DEFAULT|NO ACTION)/gi, '');
        await run(current.connection, seed);
        await current.db.flushFiles();
      }
      restoredSession = exists;
      return;
    } catch (error) {
      if (session) await closeSession(session, false).catch(() => undefined);
      session = null;
      initializing = null;
      persistenceError = errorMessage(error);
      // Keep the teaching session usable, but make the durability failure visible.
    }
  } else if (config) {
    persistenceError = 'OPFS is unavailable in this browser or security context.';
  }

  const current = await createSession();
  const seed = String(payload.seed || '')
    .replace(/\s+ON DELETE\s+(?:CASCADE|SET NULL|SET DEFAULT|NO ACTION)/gi, '')
    .replace(/\s+ON UPDATE\s+(?:CASCADE|SET NULL|SET DEFAULT|NO ACTION)/gi, '');
  await run(current.connection, seed);
  session = current;
}

async function handleMessage({ id, type, payload = {} }: { id: number; type: string; payload?: Record<string, unknown> }) {
  try {
    if (type === 'load') {
      await load(payload);
      if (!session) throw new Error('The DuckDB session could not be initialized.');
      self.postMessage({ id, ok: true, schema: await schema(session), persistence: persistenceStatus() });
      return;
    }
    const current = await getSession();
    if (type === 'query') {
      const table = await run(current.connection, String(payload.sql || ''));
      if (current.persistent && !persistenceError) {
        try { await current.db.flushFiles(); } catch (error) { persistenceError = errorMessage(error); }
      }
      self.postMessage({ id, ok: true, results: table ? [tableRows(table)] : [], rowsModified: 0, schema: await schema(current), persistence: persistenceStatus() });
      return;
    }
    if (type === 'explain') {
      const sql = String(payload.sql || '').trim().replace(/;\s*$/, '');
      let table: DuckQueryResult;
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
      self.postMessage({ id, ok: true, plan, schema: await schema(current), persistence: persistenceStatus() });
      return;
    }
    if (type === 'schema') {
      self.postMessage({ id, ok: true, schema: await schema(current), persistence: persistenceStatus() });
      return;
    }
    throw new Error(`Unknown worker request: ${type}`);
  } catch (error) {
    self.postMessage({ id, ok: false, error: errorMessage(error), persistence: persistenceStatus() });
  }
}

self.onmessage = (event: MessageEvent) => {
  const message = event.data || {};
  operationQueue = operationQueue.then(() => handleMessage(message)).catch((error) => {
    self.postMessage({ id: message.id, ok: false, error: errorMessage(error), persistence: persistenceStatus() });
  });
};
