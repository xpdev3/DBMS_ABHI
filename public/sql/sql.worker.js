/* SQLite WASM worker for the browser SQL playground. */
importScripts('/sql/sql-wasm.js');

let SQL = null;
let sqlPromise = null;
let database = null;
let persistence = null;
let persistenceError = '';
let restoredSession = false;

function errorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}

async function getSQL() {
  if (SQL) return SQL;
  if (!sqlPromise) {
    if (typeof self.initSqlJs !== 'function') {
      throw new Error('SQLite WASM could not be initialized.');
    }
    sqlPromise = self.initSqlJs({
      locateFile: (file) => `/sql/${file}`,
    }).then((instance) => {
      SQL = instance;
      return instance;
    }).catch((error) => {
      sqlPromise = null;
      throw error;
    });
  }
  return sqlPromise;
}

function inspectSchema(db) {
  const tableResult = db.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name");
  const tableNames = tableResult[0]?.values.map((row) => row[0]) || [];
  return tableNames.map((name) => {
    const escapedName = String(name).replaceAll('"', '""');
    const info = db.exec(`PRAGMA table_info("${escapedName}")`)[0];
    return {
      name: String(name),
      columns: (info?.values || []).map((column) => ({
        name: String(column[1]),
        type: String(column[2] || 'ANY'),
        notNull: Boolean(column[3]),
        primaryKey: Boolean(column[5]),
      })),
    };
  });
}

function opfsSupported() {
  return typeof navigator !== 'undefined' && Boolean(navigator.storage?.getDirectory);
}

function pathPart(value) {
  return String(value || 'session').replace(/[^a-zA-Z0-9_-]/g, '_');
}

function persistenceConfig(payload) {
  if (!payload.persistent || !payload.dataset) return null;
  return { dataset: pathPart(payload.dataset), scale: pathPart(payload.scale || '1k') };
}

async function persistenceDirectory(config) {
  if (!opfsSupported()) throw new Error('OPFS is unavailable in this browser or security context.');
  const root = await navigator.storage.getDirectory();
  let directory = root;
  for (const part of ['dbms-universe', 'sqlite', config.dataset, config.scale]) {
    directory = await directory.getDirectoryHandle(part, { create: true });
  }
  return directory;
}

async function readHandle(handle) {
  const file = await handle.getFile();
  if (file.size === 0) return null;
  return new Uint8Array(await file.arrayBuffer());
}

async function writeHandle(handle, bytes) {
  if (typeof handle.createWritable === 'function') {
    const writable = await handle.createWritable();
    await writable.write(bytes);
    await writable.close();
    return;
  }
  // Older OPFS implementations expose synchronous access in dedicated workers.
  if (typeof handle.createSyncAccessHandle === 'function') {
    const access = await handle.createSyncAccessHandle();
    try {
      access.truncate(0);
      access.write(bytes);
      access.flush();
    } finally {
      access.close();
    }
    return;
  }
  throw new Error('This browser cannot write OPFS database files.');
}

async function withPersistenceLock(config, callback) {
  const name = `dbms-universe-sqlite-${config.dataset}-${config.scale}`;
  if (typeof navigator.locks?.request === 'function') {
    return navigator.locks.request(name, { mode: 'exclusive' }, callback);
  }
  return callback();
}

async function persistentCandidates(config) {
  const directory = await persistenceDirectory(config);
  const candidates = [];
  for (const name of ['session.db', 'session.previous.db']) {
    try {
      const handle = await directory.getFileHandle(name);
      const bytes = await readHandle(handle);
      if (bytes) candidates.push({ name, bytes });
    } catch (error) {
      if (error?.name !== 'NotFoundError') throw error;
    }
  }
  return candidates;
}

async function savePersistent(config, db) {
  const bytes = db.export();
  await withPersistenceLock(config, async () => {
    const directory = await persistenceDirectory(config);
    // Keep the previous valid image as a fallback if a write is interrupted.
    try {
      const current = await directory.getFileHandle('session.db');
      const previous = await readHandle(current);
      if (previous) {
        const backup = await directory.getFileHandle('session.previous.db', { create: true });
        await writeHandle(backup, previous);
      }
    } catch (error) {
      if (error?.name !== 'NotFoundError') throw error;
    }
    const handle = await directory.getFileHandle('session.db', { create: true });
    await writeHandle(handle, bytes);
  });
}

async function removePersistent(config) {
  await withPersistenceLock(config, async () => {
    const directory = await persistenceDirectory(config);
    for (const name of ['session.db', 'session.previous.db', 'session.db.tmp']) {
      try { await directory.removeEntry(name); } catch (error) {
        if (error?.name !== 'NotFoundError') throw error;
      }
    }
  });
}

function persistenceStatus() {
  const active = Boolean(persistence && opfsSupported() && !persistenceError);
  return {
    mode: active ? 'opfs' : 'memory',
    supported: opfsSupported(),
    restored: restoredSession,
    saved: active,
    ...(persistenceError ? { error: persistenceError } : {}),
  };
}

function mayMutate(sql) {
  const sanitized = String(sql)
    .replace(/--[^\n]*|\/\*[\s\S]*?\*\//g, ' ')
    .replace(/'(?:''|[^'])*'/g, "''")
    .replace(/"(?:""|[^"])*"/g, '""');
  return sanitized.split(';').some((statement) => /^\s*(INSERT|UPDATE|DELETE|CREATE|ALTER|DROP|REPLACE|VACUUM|REINDEX|ATTACH|DETACH|PRAGMA|WITH)\b/i.test(statement));
}

self.onmessage = async (event) => {
  const { id, type, payload = {} } = event.data || {};
  try {
    const sql = await getSQL();
    if (type === 'load') {
      if (database) database.close();
      database = null;
      restoredSession = false;
      persistenceError = '';
      persistence = persistenceConfig(payload);
      if (persistence) {
        try {
          if (payload.reset) {
            await removePersistent(persistence);
          } else {
            const candidates = await withPersistenceLock(persistence, () => persistentCandidates(persistence));
            for (const candidate of candidates) {
              try {
                database = new sql.Database(candidate.bytes);
                restoredSession = true;
                break;
              } catch {
                // Try the previous image before falling back to the authored seed.
              }
            }
          }
          if (!database) {
            database = new sql.Database();
            database.exec(payload.seed || '');
            await savePersistent(persistence, database);
          }
        } catch (error) {
          persistenceError = errorMessage(error);
          if (!database) {
            database = new sql.Database();
            database.exec(payload.seed || '');
          }
        }
      } else {
        database = new sql.Database();
        database.exec(payload.seed || '');
      }
      self.postMessage({ id, ok: true, schema: inspectSchema(database), persistence: persistenceStatus() });
      return;
    }
    if (type === 'benchmark') {
      // Benchmarks always use a fresh in-memory database, never the learner's
      // persisted teaching session.
      persistence = null;
      persistenceError = '';
      restoredSession = false;
      const rows = Number(payload.rows);
      if (![10000, 50000, 100000].includes(rows)) throw new Error('Benchmark scale must be 10,000, 50,000, or 100,000 rows.');
      if (database) database.close();
      database = new sql.Database();
      database.exec('CREATE TABLE benchmark_products (id INTEGER PRIMARY KEY, category_id INTEGER NOT NULL, name TEXT NOT NULL, price REAL NOT NULL)');
      const started = performance.now();
      database.exec(`INSERT INTO benchmark_products WITH RECURSIVE seq(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM seq WHERE x < ${rows}) SELECT x, (x % 100) + 1, 'Product ' || x, (x % 10000) / 100.0 FROM seq`);
      const generatedMs = performance.now() - started;
      if (payload.index) database.exec('CREATE INDEX benchmark_category_idx ON benchmark_products(category_id)');
      const readSql = 'SELECT id, name, price FROM benchmark_products WHERE category_id = 42 ORDER BY id LIMIT 20';
      database.exec(readSql);
      const readStarted = performance.now();
      for (let iteration = 0; iteration < 5; iteration += 1) database.exec(readSql);
      const readMs = (performance.now() - readStarted) / 5;
      const writeStarted = performance.now();
      database.exec(`INSERT INTO benchmark_products VALUES (${rows + 1}, 42, 'Benchmark write', 1.0)`);
      const writeMs = performance.now() - writeStarted;
      database.exec(`DELETE FROM benchmark_products WHERE id = ${rows + 1}`);
      const plan = database.exec(`EXPLAIN QUERY PLAN ${readSql}`).map((result) => ({ columns: result.columns, values: result.values }));
      self.postMessage({ id, ok: true, benchmark: { rows, index: Boolean(payload.index), generatedMs, readMs, writeMs, iterations: 5, plan }, schema: inspectSchema(database), persistence: persistenceStatus() });
      return;
    }
    if (!database) throw new Error('Load a dataset before running a query.');
    if (type === 'query' || type === 'explain') {
      const sqlText = String(payload.sql || '').trim().replace(/;\s*$/, '');
      const results = database.exec(type === 'explain' ? `EXPLAIN QUERY PLAN ${sqlText}` : payload.sql || '').map((result) => ({
        columns: result.columns,
        values: result.values,
      }));
      if (type === 'query' && persistence && mayMutate(payload.sql)) {
        try {
          await savePersistent(persistence, database);
          persistenceError = '';
        } catch (error) {
          // The SQL statement succeeded; report the durability problem without
          // incorrectly rolling back or hiding the query result.
          persistenceError = errorMessage(error);
        }
      }
      self.postMessage({
        id,
        ok: true,
        ...(type === 'explain' ? { plan: results } : { results, rowsModified: database.getRowsModified() }),
        schema: inspectSchema(database),
        persistence: persistenceStatus(),
      });
      return;
    }
    if (type === 'schema') {
      self.postMessage({ id, ok: true, schema: inspectSchema(database), persistence: persistenceStatus() });
      return;
    }
    throw new Error(`Unknown worker request: ${type}`);
  } catch (error) {
    self.postMessage({ id, ok: false, error: errorMessage(error), persistence: persistenceStatus() });
  }
};
