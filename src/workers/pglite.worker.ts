/// <reference lib="webworker" />
import { PGlite } from '@electric-sql/pglite';
import { errorMessage, rowsToResult } from './sqlWorkerUtils';

let database: PGlite | null = null;
let initializing: Promise<PGlite> | null = null;

async function getDatabase() {
  if (database) return database;
  if (!initializing) {
    initializing = PGlite.create().then((instance) => {
      database = instance;
      return instance;
    }).catch((error) => {
      initializing = null;
      throw error;
    });
  }
  return initializing;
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

self.onmessage = async (event: MessageEvent) => {
  const { id, type, payload = {} } = event.data || {};
  try {
    if (type === 'load') {
      const previous = database;
      database = null;
      initializing = null;
      if (previous) await previous.close();
      const fresh = await getDatabase();
      await fresh.exec(String(payload.seed || ''));
      database = fresh;
      self.postMessage({ id, ok: true, schema: await schema(fresh) });
      return;
    }
    const db = await getDatabase();
    if (!db) throw new Error('Load a dataset before running a query.');
    if (type === 'query') {
      const executed = await db.exec(String(payload.sql || ''));
      const results = executed.map((result) => rowsToResult(result.rows, result.fields.map((field) => field.name)));
      self.postMessage({
        id,
        ok: true,
        results,
        rowsModified: executed.reduce((total, result) => total + (result.affectedRows ?? result.rowCount ?? 0), 0),
        schema: await schema(db),
      });
      return;
    }
    if (type === 'explain') {
      const sql = String(payload.sql || '').trim().replace(/;\s*$/, '');
      // EXPLAIN alone inspects the plan without executing DML. ANALYZE would
      // execute the statement, which is unsafe for a shared teaching session.
      const result = await db.query(`EXPLAIN (FORMAT JSON) ${sql}`);
      self.postMessage({ id, ok: true, plan: result.rows, schema: await schema(db) });
      return;
    }
    if (type === 'schema') {
      self.postMessage({ id, ok: true, schema: await schema(db) });
      return;
    }
    throw new Error(`Unknown worker request: ${type}`);
  } catch (error) {
    self.postMessage({ id, ok: false, error: errorMessage(error) });
  }
};
