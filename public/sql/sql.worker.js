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
    if (!database) throw new Error('Load a dataset before running a query.');
    if (type === 'query') {
      const results = database.exec(payload.sql || '').map((result) => ({
        columns: result.columns,
        values: result.values,
      }));
      self.postMessage({
        id,
        ok: true,
        results,
        rowsModified: database.getRowsModified(),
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
