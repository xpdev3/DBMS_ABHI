import { useCallback, useEffect, useRef, useState } from 'react';
import { datasets, getDataset } from '../data/datasets';
import { SqlWorkerClient, type SqlResult, type SqlTable } from '../lib/sqlWorker';

const initialDataset = datasets[0];

function displayValue(value: unknown) {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

export default function SqlPlayground() {
  const [slug, setSlug] = useState(initialDataset.slug);
  const dataset = getDataset(slug) ?? initialDataset;
  const [sql, setSql] = useState(initialDataset.defaultQuery);
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('Starting the SQLite worker…');
  const [results, setResults] = useState<SqlResult[]>([]);
  const [schema, setSchema] = useState<SqlTable[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [running, setRunning] = useState(false);
  const [activeTable, setActiveTable] = useState('');
  const clientRef = useRef<SqlWorkerClient | null>(null);
  const seedRef = useRef('');
  const generationRef = useRef(0);

  const getClient = useCallback(() => {
    if (!clientRef.current) clientRef.current = new SqlWorkerClient();
    return clientRef.current;
  }, []);

  const loadDataset = useCallback(async (nextSlug: string) => {
    const nextDataset = getDataset(nextSlug) ?? initialDataset;
    const generation = ++generationRef.current;
    const client = getClient();
    client.dispose();
    setStatus('loading');
    setMessage(`Loading ${nextDataset.name}…`);
    setResults([]);
    setSchema([]);
    setActiveTable('');
    setRunning(false);
    try {
      const response = await fetch(`/datasets/${nextSlug}.sql`);
      if (!response.ok) throw new Error(`Could not load ${nextSlug}.sql (${response.status}).`);
      const seed = await response.text();
      if (generation !== generationRef.current) return;
      seedRef.current = seed;
      const loaded = await client.load(seed);
      if (generation !== generationRef.current) return;
      setSchema(loaded.schema ?? []);
      setActiveTable(loaded.schema?.[0]?.name ?? '');
      setSql(nextDataset.defaultQuery);
      setStatus('ready');
      setMessage(`${nextDataset.name} is ready. Run the query or write your own SQL.`);
    } catch (error) {
      if (generation !== generationRef.current) return;
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'The dataset could not be loaded.');
    }
  }, [getClient]);

  useEffect(() => {
    void loadDataset(slug);
    return () => {
      generationRef.current += 1;
      clientRef.current?.dispose();
    };
  }, [slug, loadDataset]);

  const runQuery = useCallback(async () => {
    if (!sql.trim() || running) return;
    setRunning(true);
    setStatus('running');
    setMessage('Executing in the SQLite worker…');
    const client = getClient();
    const generation = generationRef.current;
    try {
      if (!client.hasDatabase) await client.load(seedRef.current);
      const started = performance.now();
      const response = await client.query(sql);
      if (generation !== generationRef.current) return;
      const elapsed = Math.max(1, Math.round(performance.now() - started));
      const nextResults = response.results ?? [];
      setResults(nextResults);
      setSchema(response.schema ?? []);
      setHistory((previous) => [sql, ...previous.filter((item) => item !== sql)].slice(0, 8));
      const rowCount = nextResults.reduce((total, result) => total + result.values.length, 0);
      setMessage(nextResults.length > 0
        ? `${rowCount} row${rowCount === 1 ? '' : 's'} returned in ${elapsed} ms.`
        : `Statement executed in ${elapsed} ms. ${response.rowsModified ?? 0} row(s) modified.`);
      setStatus('ready');
    } catch (error) {
      if (generation === generationRef.current) {
        setStatus('error');
        setMessage(error instanceof Error ? error.message : 'The query could not be executed.');
      }
    } finally {
      if (generation === generationRef.current) setRunning(false);
    }
  }, [getClient, running, sql]);

  const reset = () => {
    setHistory([]);
    void loadDataset(slug);
  };

  const selectedTable = schema.find((table) => table.name === activeTable) ?? schema[0];
  const rowCount = results.reduce((total, result) => total + result.values.length, 0);

  return (
    <div className="stack" style={{ gap: 18 }}>
      <div className="playground-toolbar">
        <label className="playground-dataset">
          <span className="field-label">Practice database</span>
          <select className="select" value={slug} onChange={(event) => setSlug(event.target.value)} disabled={running}>
            {datasets.map((item) => <option value={item.slug} key={item.slug}>{item.name} · {item.domain}</option>)}
          </select>
        </label>
        <div className="row wrap">
          <span className="badge badge-green">SQLite WASM</span>
          <span className="badge">Web Worker · 5s guard</span>
          <button type="button" className="button button-secondary button-small" onClick={reset} disabled={running || status === 'loading'}>Reset</button>
          <button type="button" className="button button-primary button-small" onClick={() => void runQuery()} disabled={running || status === 'loading' || !sql.trim()}>
            {running ? 'Running…' : 'Run query'} <span aria-hidden="true">▶</span>
          </button>
        </div>
      </div>

      <div className="playground-layout">
        <aside className="schema-panel" aria-label="Database schema">
          <div className="schema-panel-heading"><span className="mono">SCHEMA</span><span className="faint">{schema.length} tables</span></div>
          <div className="schema-tabs" role="tablist" aria-label="Tables">
            {schema.map((table) => <button type="button" role="tab" aria-selected={selectedTable?.name === table.name} className={selectedTable?.name === table.name ? 'is-active' : ''} key={table.name} onClick={() => setActiveTable(table.name)}>{table.name}</button>)}
          </div>
          {selectedTable ? (
            <div className="schema-columns">
              <h3>{selectedTable.name}</h3>
              {selectedTable.columns.map((column) => <div className="schema-column" key={column.name}><code>{column.name}</code><span>{column.type}</span>{column.primaryKey && <span className="badge badge-accent">PK</span>}{column.notNull && <span className="faint">NOT NULL</span>}</div>)}
            </div>
          ) : <div className="empty-state">Schema will appear when the dataset is ready.</div>}
          <div className="schema-footer"><span className="badge">In-memory</span><p>Seed files are read-only. Reset restores the original data.</p></div>
        </aside>

        <section className="workspace-panel">
          <div className="editor-heading"><div><span className="mono">SQL EDITOR</span><span className="faint"> · Ctrl/⌘ + Enter to run</span></div><span className="badge">{sql.split('\n').length} lines</span></div>
          <textarea
            className="textarea sql-editor"
            aria-label="SQL query editor"
            spellCheck={false}
            value={sql}
            onChange={(event) => setSql(event.target.value)}
            onKeyDown={(event) => {
              if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
                event.preventDefault();
                void runQuery();
              }
            }}
          />
          <div className={`query-status ${status === 'error' ? 'is-error' : ''}`} role="status" aria-live="polite"><span className="status-dot" />{message}</div>

          <div className="results-heading"><div><span className="mono">RESULTS</span>{results.length > 0 && <span className="faint"> · {rowCount} rows</span>}</div>{results.length > 0 && <span className="badge badge-green">Query complete</span>}</div>
          <div className="results-panel">
            {results.length === 0 ? (
              <div className="empty-state"><strong>No result set yet</strong><p>Run the starter query or write a SELECT statement above.</p></div>
            ) : results.map((result, resultIndex) => (
              <div className="table-wrap" key={resultIndex}>
                <table><thead><tr>{result.columns.map((column) => <th key={column}>{column}</th>)}</tr></thead><tbody>{result.values.map((row, rowIndex) => <tr key={rowIndex}>{row.map((value, columnIndex) => <td className={value === null ? 'null-value' : ''} key={columnIndex}>{displayValue(value)}</td>)}</tr>)}</tbody></table>
              </div>
            ))}
          </div>
        </section>
      </div>

      <div className="grid grid-2">
        <div className="card card-pad"><span className="eyebrow">About this dataset</span><h3 style={{ marginTop: 10 }}>{dataset.name}</h3><p className="muted">{dataset.description}</p><div className="track-list">{dataset.tables.map((table) => <span className="badge" key={table}>{table}</span>)}</div></div>
        <div className="card card-pad"><div className="row-between"><span className="eyebrow">Query history</span><span className="faint">This session</span></div>{history.length === 0 ? <p className="muted" style={{ marginTop: 12 }}>Your recent queries will appear here.</p> : <div className="query-history">{history.map((item, index) => <button type="button" key={`${index}-${item}`} onClick={() => setSql(item)}><code>{item.split('\n')[0]}</code><span>↗</span></button>)}</div>}</div>
      </div>
      <p className="faint" style={{ fontSize: 12 }}>SQLite runs locally in your browser. This workspace uses in-memory databases; it does not send queries to a server or persist your edits.</p>
    </div>
  );
}
