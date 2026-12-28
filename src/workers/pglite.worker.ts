/// <reference lib="webworker" />
import { PGlite } from '@electric-sql/pglite';
import { errorMessage, rowsToResult } from './sqlWorkerUtils';

interface PersistenceConfig {
  dataset: string;
  scale: string;
  dataDir: string;
}

let database: PGlite | null = null;
let initializing: Promise<PGlite> | null = null;
let persistence: PersistenceConfig | null = null;
let persistenceError = '';
let restoredSession = false;
let operationQueue: Promise<void> = Promise.resolve();

function pathPart(value: unknown) {
  return String(value || 'session').replace(/[^a-zA-Z0-9_-]/g, '_');
}

function persistenceConfig(payload: Record<string, unknown>): PersistenceConfig | null {
  if (!payload.persistent || !payload.dataset) return null;
  const dataset = pathPart(payload.dataset);
  const scale = pathPart(payload.scale || '1k');
  return { dataset, scale, dataDir: `dbms-universe/pglite/${dataset}/${scale}` };
}

function storageSupported() {
  return typeof indexedDB !== 'undefined';
}

function idbName(config: PersistenceConfig) {
  // PGlite mounts IDBFS at /pglite/<dataDir>; Emscripten uses the mountpoint
  // as the IndexedDB database name.
  return `/pglite/${config.dataDir}`;
}

function persistenceStatus() {
  const active = Boolean(persistence && storageSupported() && !persistenceError);
  return {
    mode: active ? 'idb' as const : 'memory' as const,
    supported: storageSupported(),
    restored: restoredSession,
    saved: active,
    ...(persistenceError ? { error: persistenceError } : {}),
  };
}

async function closeDatabase() {
  const previous = database;
  database = null;
  initializing = null;
  if (previous) await previous.close();
}

async function deletePersistent(config: PersistenceConfig) {
  if (!storageSupported()) throw new Error('IndexedDB is unavailable in this browser or security context.');
  await new Promise<void>((resolve, reject) => {
    const request = indexedDB.deleteDatabase(idbName(config));
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error || new Error('Could not delete the PGlite session.'));
    request.onblocked = () => reject(new Error('The PGlite session is open in another tab. Close it and retry Reset.'));
  });
}

async function persistentDatabaseExists(config: PersistenceConfig): Promise<boolean> {
  if (typeof indexedDB.databases === 'function') {
    const databases = await indexedDB.databases();
    return databases.some((item) => item.name === idbName(config));
  }
  // Older browsers do not expose indexedDB.databases(). Opening the database
  // lets us inspect Emscripten's FILE_DATA store without assuming that a newly
  // created empty database is a restored session.
  return new Promise<boolean>((resolve, reject) => {
    const request = indexedDB.open(idbName(config));
    request.onsuccess = () => {
      const db = request.result;
      const exists = db.objectStoreNames.contains('FILE_DATA');
      db.close();
      if (!exists) {
        const removal = indexedDB.deleteDatabase(idbName(config));
        removal.onsuccess = () => resolve(false);
        removal.onerror = () => reject(removal.error || new Error('Could not initialize the PGlite session.'));
      } else resolve(true);
    };
    request.onerror = () => reject(request.error || new Error('Could not inspect the PGlite session.'));
    request.onblocked = () => reject(new Error('The PGlite session is open in another tab.'));
  });
}

async function createPersistent(config: PersistenceConfig) {
  return PGlite.create({ dataDir: `idb://${config.dataDir}`, relaxedDurability: false });
}

async function createMemory(seed: string) {
  const fresh = await PGlite.create();
  await fresh.exec(seed);
  return fresh;
}

async function schema(db: PGlite) {
  const result = await db.query<Record<string, unknown>>(`
    SELECT c.table_name, c.column_name, c.data_type, c.is_nullable,
      EXISTS (
        SELECT 1 FROM information_schema.table_constraints tc
        JOIN information_schema.key_column_usage kcu
          ON tc.constraint_name = kcu.constraint_name
         AND tc.table_schema = kcu.table_schema
         AND tc.table_name = kcu.table_name
        WHERE tc.constraint_type = 'PRIMARY KEY'
          AND tc.table_schema = c.table_schema
          AND tc.table_name = c.table_name
          AND kcu.column_name = c.column_name
      ) AS primary_key
    FROM information_schema.columns c
    WHERE c.table_schema = 'public'
    ORDER BY c.table_name, c.ordinal_position
  `);
  const tables = new Map<string, { name: string; columns: { name: string; type: string; notNull: boolean; primaryKey: boolean }[] }>();
  for (const row of result.rows) {
    const name = String(row.table_name);
    if (!tables.has(name)) tables.set(name, { name, columns: [] });
    tables.get(name)!.columns.push({
      name: String(row.column_name),
      type: String(row.data_type),
      notNull: row.is_nullable === 'NO',
      primaryKey: Boolean(row.primary_key),
    });
  }
  return [...tables.values()];
}

async function load(payload: Record<string, unknown>) {
  const config = persistenceConfig(payload);
  persistence = config;
  persistenceError = '';
  restoredSession = false;
  await closeDatabase();

  if (config && payload.reset && storageSupported()) {
    // A failed reset is reported instead of silently leaving stale data to be
    // restored by the next reload.
    await deletePersistent(config);
  }

  if (config && storageSupported()) {
    try {
      const exists = !payload.reset && await persistentDatabaseExists(config);
      const fresh = await createPersistent(config);
      database = fresh;
      if (!exists) {
        await fresh.exec(String(payload.seed || ''));
        await fresh.syncToFs();
      }
      restoredSession = exists;
      return;
    } catch (error) {
      await closeDatabase().catch(() => undefined);
      persistenceError = errorMessage(error);
      // The authored seed is still useful when IndexedDB is blocked or full.
      // The response explicitly reports that this session is not durable.
    }
  } else if (config) {
    persistenceError = 'IndexedDB is unavailable in this browser or security context.';
  }

  database = await createMemory(String(payload.seed || ''));
}

async function handleMessage({ id, type, payload = {} }: { id: number; type: string; payload?: Record<string, unknown> }) {
  try {
    if (type === 'load') {
      await load(payload);
      if (!database) throw new Error('The PGlite session could not be initialized.');
      self.postMessage({ id, ok: true, schema: await schema(database), persistence: persistenceStatus() });
      return;
    }
    if (!database && !initializing) throw new Error('Load a dataset before running a query.');
    if (!database) {
      initializing = PGlite.create().then((instance) => { database = instance; return instance; });
      database = await initializing;
    }
    const db = database;
    if (type === 'query') {
      const executed = await db.exec(String(payload.sql || ''));
      if (persistence && !persistenceError) {
        try { await db.syncToFs(); } catch (error) { persistenceError = errorMessage(error); }
      }
      const results = executed.map((result) => rowsToResult(result.rows, result.fields.map((field) => field.name)));
      self.postMessage({
        id,
        ok: true,
        results,
        rowsModified: executed.reduce((total, result) => total + (result.affectedRows ?? result.rowCount ?? 0), 0),
        schema: await schema(db),
        persistence: persistenceStatus(),
      });
      return;
    }
    if (type === 'explain') {
      const sql = String(payload.sql || '').trim().replace(/;\s*$/, '');
      // EXPLAIN alone inspects the plan without executing DML. ANALYZE would
      // execute the statement, which is unsafe for a shared teaching session.
      const result = await db.query(`EXPLAIN (FORMAT JSON) ${sql}`);
      self.postMessage({ id, ok: true, plan: result.rows, schema: await schema(db), persistence: persistenceStatus() });
      return;
    }
    if (type === 'schema') {
      self.postMessage({ id, ok: true, schema: await schema(db), persistence: persistenceStatus() });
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
