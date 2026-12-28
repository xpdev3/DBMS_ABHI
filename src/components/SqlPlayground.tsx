import { useCallback, useEffect, useRef, useState } from 'react';
import { datasets, getDataset } from '../data/datasets';
import { createSqlEngineClient, type SqlEngineClient, type SqlEngineId, type SqlResult, type SqlTable, type SqlWorkerResponse } from '../lib/sqlEngine';
import type { SqlSessionOptions } from '../lib/sqlWorker';
import { datasetScaleLabels, scaleDatasetSeed, type DatasetScale } from '../lib/datasetScale';
import { clearRecentQueries, readRecentQueries, recordRecentQuery } from '../lib/recentQueries';
import ReadablePlan from './ReadablePlan';

const initialDataset = datasets[0];
const engineLabels: Record<SqlEngineId, string> = { sqlite: 'SQLite WASM', pglite: 'PGlite · PostgreSQL', duckdb: 'DuckDB · OLAP' };
const storageLabels: Record<SqlEngineId, string> = { sqlite: 'OPFS', pglite: 'IndexedDB', duckdb: 'OPFS' };
const engineShortLabels: Record<SqlEngineId, string> = { sqlite: 'SQLite', pglite: 'PGlite', duckdb: 'DuckDB' };
const pageSize = 200;

function displayValue(value: unknown) {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

function download(text: string, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  URL.revokeObjectURL(url);
}

function csvCell(value: unknown) {
  const text = displayValue(value);
  return `"${text.replaceAll('"', '""')}"`;
}

function resultCsv(results: SqlResult[]) {
  return results.map((result, index) => [
    [`result,${index + 1}`],
    [result.columns.map(csvCell).join(',')],
    ...result.values.map((row) => row.map(csvCell).join(',')),
  ].join('\n')).join('\n\n');
}

export default function SqlPlayground() {
  const [slug, setSlug] = useState(initialDataset.slug);
  const [scale, setScale] = useState<DatasetScale>('1k');
  const [engine, setEngine] = useState<SqlEngineId>('sqlite');
  const [persistent, setPersistent] = useState(false);
  const [persistenceMessage, setPersistenceMessage] = useState('');
  const dataset = getDataset(slug) ?? initialDataset;
  const [sql, setSql] = useState(initialDataset.defaultQuery);
  const [status, setStatus] = useState('loading');
  const [message, setMessage] = useState('Starting the SQLite worker…');
  const [results, setResults] = useState<SqlResult[]>([]);
  const [plan, setPlan] = useState<unknown>(null);
  const [resultTab, setResultTab] = useState<'results' | 'plan'>('results');
  const [resultPage, setResultPage] = useState(0);
  const [schema, setSchema] = useState<SqlTable[]>([]);
  const [history, setHistory] = useState<string[]>([]);
  const [running, setRunning] = useState(false);
  const [activeTable, setActiveTable] = useState('');
  const [notice, setNotice] = useState('');
  const clientRef = useRef<SqlEngineClient | null>(null);
  const seedRef = useRef('');
  const loadOptionsRef = useRef<SqlSessionOptions>({});
  const generationRef = useRef(0);
  const queryOverrideRef = useRef<string | null>(null);

  const getClient = useCallback((nextEngine: SqlEngineId) => {
    if (clientRef.current?.engine !== nextEngine) {
      clientRef.current?.dispose();
      clientRef.current = createSqlEngineClient(nextEngine);
    }
    return clientRef.current;
  }, []);

  const loadDataset = useCallback(async (nextSlug: string, nextEngine: SqlEngineId, nextScale: DatasetScale, nextPersistent = false, reset = false) => {
    const nextDataset = getDataset(nextSlug) ?? initialDataset;
    const generation = ++generationRef.current;
    const client = getClient(nextEngine);
    client.dispose();
    setStatus('loading');
    setMessage(`Loading ${nextDataset.name} into ${engineLabels[nextEngine]}…`);
    setResults([]);
    setPlan(null);
    setResultTab('results');
    setResultPage(0);
    setSchema([]);
    setActiveTable('');
    setRunning(false);
    setPersistenceMessage('');
    try {
      const response = await fetch(`/datasets/${nextSlug}.sql`);
      if (!response.ok) throw new Error(`Could not load ${nextSlug}.sql (${response.status}).`);
      const authoredSeed = await response.text();
      const seed = scaleDatasetSeed(nextSlug, authoredSeed, nextScale);
      if (generation !== generationRef.current) return;
      seedRef.current = seed;
      const options: SqlSessionOptions = { persistent: nextPersistent, dataset: nextSlug, scale: nextScale, reset };
      loadOptionsRef.current = options;
      const loaded = await client.load(seed, options);
      if (generation !== generationRef.current) return;
      loadOptionsRef.current = { ...options, reset: false };
      setSchema(loaded.schema ?? []);
      setActiveTable(loaded.schema?.[0]?.name ?? '');
      setSql(queryOverrideRef.current ?? nextDataset.defaultQuery);
      setStatus('ready');
      setMessage(`${nextDataset.name} is ready in ${engineLabels[nextEngine]} · ${datasetScaleLabels[nextScale]}. Run the query or write your own SQL.`);
      if (nextPersistent) {
        const engineName = engineShortLabels[nextEngine];
        const storageName = storageLabels[nextEngine];
        setPersistenceMessage(loaded.persistence?.error
          ? `${storageName} could not be used: ${loaded.persistence.error} This session remains in memory.`
          : loaded.persistence?.mode === 'opfs' || loaded.persistence?.mode === 'idb'
            ? `${engineName} session ${loaded.persistence.restored ? 'restored from' : 'saved to'} ${storageName}${reset ? ' · saved session reset' : ''}.`
            : `${storageName} is unavailable; using an in-memory ${engineName} session.`);
      }
    } catch (error) {
      if (generation !== generationRef.current) return;
      setResults([]);
      setPlan(null);
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'The dataset could not be loaded.');
    }
  }, [getClient]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedDataset = params.get('dataset');
    const requestedQuery = params.get('query');
    queryOverrideRef.current = requestedQuery?.trim() ? requestedQuery : null;
    if (requestedDataset && getDataset(requestedDataset)) setSlug(requestedDataset);
    const requestedEngine = localStorage.getItem('dbms-sql-engine') as SqlEngineId | null;
    if (requestedEngine && ['sqlite', 'pglite', 'duckdb'].includes(requestedEngine)) setEngine(requestedEngine);
    const requestedScale = new URLSearchParams(window.location.search).get('scale') as DatasetScale | null;
    if (requestedScale && ['teaching', '1k', '10k'].includes(requestedScale)) setScale(requestedScale);
    setPersistent(localStorage.getItem('dbms-sql-persistent') === 'true');
    setHistory(readRecentQueries());
  }, []);

  useEffect(() => {
    void loadDataset(slug, engine, scale, persistent);
    return () => {
      generationRef.current += 1;
      clientRef.current?.dispose();
    };
  }, [slug, engine, scale, persistent, loadDataset]);

  const prepareClient = useCallback(() => {
    const client = getClient(engine);
    if (!client.hasDatabase) {
      if (!seedRef.current) throw new Error('Load a dataset before running a query.');
      return client.load(seedRef.current, loadOptionsRef.current).then(() => client);
    }
    return Promise.resolve(client);
  }, [engine, getClient]);

  const runQuery = useCallback(async () => {
    if (!sql.trim() || running) return;
    const generation = generationRef.current;
    setRunning(true);
    setStatus('running');
    setResults([]);
    setPlan(null);
    setResultTab('results');
    setResultPage(0);
    setMessage(`Executing in ${engineLabels[engine]}…`);
    try {
      const client = await prepareClient();
      if (generation !== generationRef.current) return;
      const started = performance.now();
      const response = await client.query(sql);
      if (generation !== generationRef.current) return;
      const elapsed = Math.max(1, Math.round(performance.now() - started));
      const nextResults = response.results ?? [];
      setResults(nextResults);
      setSchema(response.schema ?? []);
      if (response.persistence?.error) setPersistenceMessage(`${storageLabels[engine]} save failed: ${response.persistence.error} The query result is still available in memory.`);
      else if (response.persistence?.mode === 'opfs' || response.persistence?.mode === 'idb') setPersistenceMessage(`${engineShortLabels[engine]} changes saved to ${storageLabels[engine]}.`);
      setHistory(recordRecentQuery(sql));
      const rowCount = nextResults.reduce((total, result) => total + result.values.length, 0);
      setMessage(nextResults.length > 0
        ? `${rowCount} row${rowCount === 1 ? '' : 's'} returned in ${elapsed} ms.`
        : `Statement executed in ${elapsed} ms. ${response.rowsModified ?? 0} row(s) modified.`);
      setStatus('ready');
    } catch (error) {
      if (generation === generationRef.current) {
        setResults([]);
        setPlan(null);
        setStatus('error');
        setMessage(error instanceof Error ? error.message : 'The query could not be executed.');
      }
    } finally {
      if (generation === generationRef.current) setRunning(false);
    }
  }, [engine, prepareClient, running, sql]);

  const runPlan = useCallback(async () => {
    if (!sql.trim() || running) return;
    const generation = generationRef.current;
    setRunning(true);
    setStatus('running');
    setResults([]);
    setPlan(null);
    setMessage(`Generating a real ${engineLabels[engine]} execution plan…`);
    try {
      const client = await prepareClient();
      const response: SqlWorkerResponse = await client.explain!(sql);
      if (generation !== generationRef.current) return;
      setPlan(response.plan ?? response.results ?? []);
      setSchema(response.schema ?? []);
      setResultTab('plan');
      setStatus('ready');
      setMessage('Execution plan generated by the database engine.');
    } catch (error) {
      if (generation === generationRef.current) {
        setResults([]);
        setPlan(null);
        setStatus('error');
        setMessage(error instanceof Error ? error.message : 'The execution plan could not be generated.');
      }
    } finally {
      if (generation === generationRef.current) setRunning(false);
    }
  }, [engine, prepareClient, running, sql]);

  const reset = () => {
    queryOverrideRef.current = null;
    setHistory(clearRecentQueries());
    setNotice('');
    void loadDataset(slug, engine, scale, persistent, true);
  };

  const changePersistence = (nextPersistent: boolean) => {
    setPersistent(nextPersistent);
    localStorage.setItem('dbms-sql-persistent', String(nextPersistent));
    setNotice(nextPersistent
      ? `${storageLabels[engine]} persistence enabled for ${engineShortLabels[engine]}. The next load restores this dataset and scale; Reset deletes that saved session.`
      : `${storageLabels[engine]} persistence disabled for new ${engineShortLabels[engine]} sessions. Existing saved data is left untouched.`);
  };

  const changeEngine = (nextEngine: SqlEngineId) => {
    setEngine(nextEngine);
    localStorage.setItem('dbms-sql-engine', nextEngine);
    setPlan(null);
    setNotice('');
  };

  const importSql = async (file: File | undefined) => {
    if (!file) return;
    try {
      queryOverrideRef.current = null;
      setSql(await file.text());
      setNotice(`Imported ${file.name} into the editor. Run it or choose Reset to restore the dataset.`);
    } catch {
      setNotice('The selected file could not be read.');
    }
  };

  const copyResults = async (format: 'csv' | 'markdown') => {
    if (results.length === 0) return;
    const text = format === 'csv' ? resultCsv(results) : results.map((result) => {
      const header = `| ${result.columns.join(' | ')} |`;
      const divider = `| ${result.columns.map(() => '---').join(' | ')} |`;
      return [header, divider, ...result.values.map((row) => `| ${row.map(displayValue).join(' | ')} |`)].join('\n');
    }).join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      setNotice(`Results copied as ${format.toUpperCase()}.`);
    } catch {
      download(text, `dbms-results.${format === 'csv' ? 'csv' : 'md'}`, format === 'csv' ? 'text/csv' : 'text/markdown');
      setNotice(`Clipboard access was unavailable; ${format.toUpperCase()} download started instead.`);
    }
  };

  const selectedTable = schema.find((table) => table.name === activeTable) ?? schema[0];
  const rowCount = results.reduce((total, result) => total + result.values.length, 0);
  const lineCount = sql.split('\n').length;
  const pageCount = Math.max(1, Math.ceil(rowCount / pageSize));
  const visiblePage = Math.min(resultPage, pageCount - 1);
  let rowsBeforePage = 0;
  const pagedResults = results.map((result) => {
    const start = Math.max(0, visiblePage * pageSize - rowsBeforePage);
    const end = Math.min(result.values.length, visiblePage * pageSize - rowsBeforePage + pageSize);
    rowsBeforePage += result.values.length;
    return { ...result, values: result.values.slice(start, end) };
  }).filter((result) => result.values.length > 0 || results.length === 1);
  const persistenceLabel = `Save ${engineShortLabels[engine]} session in ${storageLabels[engine]}`;

  return (
    <div className="stack" style={{ gap: 18 }}>
      <div className="playground-toolbar">
        <label className="playground-dataset">
          <span className="field-label">Practice database</span>
          <select className="select" value={slug} onChange={(event) => { queryOverrideRef.current = null; setSlug(event.target.value); }} disabled={running || status === 'loading'}>
            {datasets.map((item) => <option value={item.slug} key={item.slug}>{item.name} · {item.domain}</option>)}
          </select>
        </label>
        <label className="playground-dataset">
          <span className="field-label">Dataset scale</span>
          <select className="select" value={scale} onChange={(event) => setScale(event.target.value as DatasetScale)} disabled={running || status === 'loading'}>
            {(Object.keys(datasetScaleLabels) as DatasetScale[]).map((item) => <option value={item} key={item}>{datasetScaleLabels[item]}</option>)}
          </select>
        </label>
        <label className="playground-dataset">
          <span className="field-label">SQL engine</span>
          <select className="select" value={engine} onChange={(event) => changeEngine(event.target.value as SqlEngineId)} disabled={running || status === 'loading'}>
            {(Object.keys(engineLabels) as SqlEngineId[]).map((item) => <option value={item} key={item}>{engineLabels[item]}</option>)}
          </select>
        </label>
        <label className="checkbox-label playground-persistence">
          <input
            type="checkbox"
            checked={persistent}
            disabled={running || status === 'loading'}
            onChange={(event) => changePersistence(event.target.checked)}
          />
          {persistenceLabel}
        </label>
        <div className="row wrap">
          <span className="badge badge-green">{engineLabels[engine]}</span>
          <span className="badge">Web Worker · 5s guard</span>
          <button type="button" className="button button-secondary button-small" onClick={reset} disabled={running || status === 'loading'}>Reset</button>
          <button type="button" className="button button-secondary button-small" onClick={() => void runPlan()} disabled={running || status === 'loading' || !sql.trim()}>Explain plan</button>
          <button type="button" className="button button-primary button-small" onClick={() => void runQuery()} disabled={running || status === 'loading' || !sql.trim()}>
            {running ? 'Running…' : 'Run query'} <span aria-hidden="true">▶</span>
          </button>
        </div>
      </div>

      {notice && <div className="callout callout-green" role="status">{notice}</div>}
      {persistenceMessage && <div className={`callout ${persistenceMessage.includes('failed') || persistenceMessage.includes('unavailable') || persistenceMessage.includes('could not') ? 'callout-amber' : 'callout-green'}`} role="status">{persistenceMessage}</div>}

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
          <div className="schema-footer"><span className="badge">{persistent ? `${storageLabels[engine]} · opt-in` : 'Worker session · in-memory'}</span><p>{persistent ? `Changes autosave to ${storageLabels[engine]} when storage is available. Reset restores the original dataset and clears this saved session.` : 'Reset restores the original data. Export your SQL before leaving this session.'}</p></div>
        </aside>

        <section className="workspace-panel">
          <div className="editor-heading"><div><span className="mono">SQL EDITOR</span><span className="faint"> · Ctrl/⌘ + Enter to run</span></div><span className="badge">{lineCount} line{lineCount === 1 ? '' : 's'}</span></div>
          <textarea
            className="textarea sql-editor"
            aria-label="SQL query editor"
            spellCheck={false}
            value={sql}
            onChange={(event) => { queryOverrideRef.current = null; setSql(event.target.value); }}
            onKeyDown={(event) => {
              if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
                event.preventDefault();
                void runQuery();
              }
            }}
          />
          <div className="button-row wrap">
            <label className="button button-secondary button-small file-button">Import SQL<input type="file" accept=".sql,text/plain" onChange={(event) => void importSql(event.target.files?.[0])} /></label>
            <button type="button" className="button button-secondary button-small" onClick={() => download(sql, 'dbms-query.sql', 'text/sql')} disabled={!sql.trim()}>Export SQL</button>
            <button type="button" className="button button-secondary button-small" onClick={() => void fetch(`/datasets/${slug}.sql`).then((response) => response.text()).then((text) => download(scaleDatasetSeed(slug, text, scale), `${slug}-${scale}.sql`, 'text/sql'))}>Download scaled seed</button>
          </div>
          <div className={`query-status ${status === 'error' ? 'is-error' : ''}`} role="status" aria-live="polite"><span className="status-dot" />{message}</div>

          <div className="results-heading">
            <div className="button-row" role="tablist" aria-label="Workspace output">
              <button type="button" role="tab" aria-selected={resultTab === 'results'} className={resultTab === 'results' ? 'is-active' : ''} onClick={() => setResultTab('results')}>Results</button>
              <button type="button" role="tab" aria-selected={resultTab === 'plan'} className={resultTab === 'plan' ? 'is-active' : ''} onClick={() => setResultTab('plan')}>Execution plan</button>
            </div>
            {resultTab === 'results' && results.length > 0 && <div className="button-row"><button type="button" className="button button-secondary button-small" onClick={() => void copyResults('csv')}>Copy CSV</button><button type="button" className="button button-secondary button-small" onClick={() => void copyResults('markdown')}>Copy Markdown</button><span className="badge badge-green">Query complete</span></div>}
          </div>
          <div className="results-panel">
            {resultTab === 'plan' ? (
              plan === null ? <div className="empty-state"><strong>No plan yet</strong><p>Choose Explain plan to generate a native plan with the selected database engine.</p></div> : <ReadablePlan plan={plan} engine={engine} />
            ) : results.length === 0 ? (
              <div className="empty-state"><strong>No result set yet</strong><p>Run the starter query or write a SELECT statement above.</p></div>
            ) : <>
              {pagedResults.map((result, resultIndex) => (
                <div className="table-wrap" role="region" aria-label="Query results" tabIndex={0} key={resultIndex}>
                  <table><thead><tr>{result.columns.map((column) => <th key={column}>{column}</th>)}</tr></thead><tbody>{result.values.map((row, rowIndex) => <tr key={rowIndex}>{row.map((value, columnIndex) => <td className={value === null ? 'null-value' : ''} key={columnIndex}>{displayValue(value)}</td>)}</tr>)}</tbody></table>
                </div>
              ))}
              {pageCount > 1 && <div className="row-between"><span className="faint">Showing {visiblePage * pageSize + 1}–{Math.min(rowCount, (visiblePage + 1) * pageSize)} of {rowCount} rows</span><div className="button-row"><button type="button" className="button button-secondary button-small" disabled={visiblePage === 0} onClick={() => setResultPage((page) => Math.max(0, page - 1))}>Previous</button><span className="mono">{visiblePage + 1}/{pageCount}</span><button type="button" className="button button-secondary button-small" disabled={visiblePage >= pageCount - 1} onClick={() => setResultPage((page) => Math.min(pageCount - 1, page + 1))}>Next</button></div></div>}
            </>}
          </div>
        </section>
      </div>

      <div className="grid grid-2">
        <div className="card card-pad"><span className="eyebrow">About this dataset</span><h3 style={{ marginTop: 10 }}>{dataset.name}</h3><p className="muted">{dataset.description}</p><div className="track-list"><span className="badge badge-accent">{datasetScaleLabels[scale]}</span>{dataset.tables.map((table) => <span className="badge" key={table}>{table}</span>)}</div></div>
        <div className="card card-pad"><div className="row-between"><span className="eyebrow">Query history</span><span className="faint">Saved in this browser</span></div>{history.length === 0 ? <p className="muted" style={{ marginTop: 12 }}>Your recent queries will appear here.</p> : <div className="query-history">{history.map((item, index) => <button type="button" key={`${index}-${item}`} onClick={() => setSql(item)}><code>{item.split('\n')[0]}</code><span>↗</span></button>)}</div>}</div>
      </div>
      <p className="faint" style={{ fontSize: 12 }}>Engines run locally in dedicated browser workers and never send queries to a server. SQLite and DuckDB optionally persist to OPFS; PGlite optionally persists to IndexedDB. Each dataset and scale has an isolated saved session, and Reset clears only that session. Separate open tabs can overwrite one another’s last saved image; use one writer per session. Large results are paged to keep the browser responsive.</p>
    </div>
  );
}
