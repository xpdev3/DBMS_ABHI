/* SQLite WASM worker for the browser SQL playground. */
importScripts('/sql/sql-wasm.js');

let SQL = null;
let sqlPromise = null;
let database = null;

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

self.onmessage = async (event) => {
  const { id, type, payload = {} } = event.data || {};
  try {
    const sql = await getSQL();
    if (type === 'load') {
      if (database) database.close();
      database = new sql.Database();
      database.exec(payload.seed || '');
      self.postMessage({ id, ok: true, schema: inspectSchema(database) });
      return;
    }
    if (type === 'benchmark') {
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
      database.exec(readSql); // warm the engine and OS page cache
      const readStarted = performance.now();
      for (let iteration = 0; iteration < 5; iteration += 1) database.exec(readSql);
      const readMs = (performance.now() - readStarted) / 5;
      const writeStarted = performance.now();
      database.exec(`INSERT INTO benchmark_products VALUES (${rows + 1}, 42, 'Benchmark write', 1.0)`);
      const writeMs = performance.now() - writeStarted;
      database.exec(`DELETE FROM benchmark_products WHERE id = ${rows + 1}`);
      const plan = database.exec(`EXPLAIN QUERY PLAN ${readSql}`).map((result) => ({ columns: result.columns, values: result.values }));
      self.postMessage({ id, ok: true, benchmark: { rows, index: Boolean(payload.index), generatedMs, readMs, writeMs, iterations: 5, plan }, schema: inspectSchema(database) });
      return;
    }
    if (!database) throw new Error('Load a dataset before running a query.');
    if (type === 'query' || type === 'explain') {
      const sql = String(payload.sql || '').trim().replace(/;\s*$/, '');
      const results = database.exec(type === 'explain' ? `EXPLAIN QUERY PLAN ${sql}` : payload.sql || '').map((result) => ({
        columns: result.columns,
        values: result.values,
      }));
      self.postMessage({
        id,
        ok: true,
        ...(type === 'explain' ? { plan: results } : { results, rowsModified: database.getRowsModified() }),
        schema: inspectSchema(database),
      });
      return;
    }
    if (type === 'schema') {
      self.postMessage({ id, ok: true, schema: inspectSchema(database) });
      return;
    }
    throw new Error(`Unknown worker request: ${type}`);
  } catch (error) {
    self.postMessage({ id, ok: false, error: errorMessage(error) });
  }
};
