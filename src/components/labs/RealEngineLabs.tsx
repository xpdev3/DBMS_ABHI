import { useEffect, useRef, useState } from 'react';
import { createSqlEngineClient, type SqlEngineClient, type SqlEngineId, type SqlResult } from '../../lib/sqlEngine';
import { SqlWorkerClient, type BenchmarkResult } from '../../lib/sqlWorker';
import { LabField, LabNote } from './shared';

const engineLabels: Record<SqlEngineId, string> = { sqlite: 'SQLite WASM', pglite: 'PGlite · PostgreSQL', duckdb: 'DuckDB · OLAP' };
const starterQuery = 'SELECT p.name, p.price, c.name AS category\nFROM products p JOIN categories c ON c.category_id = p.category_id\nORDER BY p.price DESC LIMIT 5;';

function valueText(value: unknown) {
  if (value === null || value === undefined) return 'NULL';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

function ResultTable({ result, label }: { result: SqlResult; label: string }) {
  return <div className="table-wrap" role="region" aria-label={label} tabIndex={0}><table><thead><tr>{result.columns.map((column) => <th scope="col" key={column}>{column}</th>)}</tr></thead><tbody>{result.values.map((row, rowIndex) => <tr key={rowIndex}>{row.map((value, columnIndex) => <td key={columnIndex}>{valueText(value)}</td>)}</tr>)}</tbody></table></div>;
}

export function QueryPlanLab() {
  const [engine, setEngine] = useState<SqlEngineId>('sqlite');
  const [sql, setSql] = useState(starterQuery);
  const [status, setStatus] = useState('Loading AtlasMart…');
  const [running, setRunning] = useState(false);
  const [results, setResults] = useState<SqlResult[]>([]);
  const [plan, setPlan] = useState<unknown>(null);
  const [schemaCount, setSchemaCount] = useState(0);
  const clientRef = useRef<SqlEngineClient | null>(null);
  const seedRef = useRef('');
  const generationRef = useRef(0);

  useEffect(() => {
    const generation = ++generationRef.current;
    const client = createSqlEngineClient(engine);
    clientRef.current = client;
    setStatus(`Loading AtlasMart into ${engineLabels[engine]}…`);
    setResults([]);
    setPlan(null);
    void fetch('/datasets/atlasmart_db.sql').then((response) => {
      if (!response.ok) throw new Error(`Dataset request failed (${response.status}).`);
      return response.text();
    }).then((seed) => {
      if (generation !== generationRef.current) return;
      seedRef.current = seed;
      return client.load(seed);
    }).then((response) => {
      if (generation !== generationRef.current || !response) return;
      setSchemaCount(response.schema?.length ?? 0);
      setStatus(`${engineLabels[engine]} ready · ${response.schema?.length ?? 0} tables`);
    }).catch((error) => {
      if (generation === generationRef.current) setStatus(error instanceof Error ? error.message : 'The engine could not load.');
    });
    return () => {
      generationRef.current += 1;
      client.dispose();
      if (clientRef.current === client) clientRef.current = null;
    };
  }, [engine]);

  const ensureClient = async () => {
    const client = clientRef.current;
    if (!client) throw new Error('The SQL engine is not ready.');
    if (!client.hasDatabase) {
      if (!seedRef.current) throw new Error('Wait for the dataset to load.');
      await client.load(seedRef.current);
    }
    return client;
  };

  const runQuery = async () => {
    if (running || !sql.trim()) return;
    setRunning(true);
    setStatus(`Executing in ${engineLabels[engine]}…`);
    setPlan(null);
    try {
      const client = await ensureClient();
      const response = await client.query(sql);
      setResults(response.results ?? []);
      setSchemaCount(response.schema?.length ?? schemaCount);
      setStatus(`Query returned ${response.results?.reduce((sum, result) => sum + result.values.length, 0) ?? 0} row(s).`);
    } catch (error) {
      setResults([]);
      setStatus(error instanceof Error ? error.message : 'The query failed.');
    } finally { setRunning(false); }
  };

  const explain = async () => {
    if (running || !sql.trim()) return;
    setRunning(true);
    setStatus(`Generating a native ${engineLabels[engine]} plan…`);
    setResults([]);
    try {
      const client = await ensureClient();
      if (!client.explain) throw new Error('This engine does not expose a plan request.');
      const response = await client.explain(sql);
      setPlan(response.plan ?? response.results ?? []);
      setSchemaCount(response.schema?.length ?? schemaCount);
      setStatus('Native execution plan generated. EXPLAIN did not execute DML.');
    } catch (error) {
      setPlan(null);
      setStatus(error instanceof Error ? error.message : 'The plan could not be generated.');
    } finally { setRunning(false); }
  };

  return <div className="lab-workspace additional-lab">
    <div className="lab-controls grid grid-2"><LabField label="SQL engine"><select className="select" value={engine} onChange={(event) => setEngine(event.target.value as SqlEngineId)}>{(Object.keys(engineLabels) as SqlEngineId[]).map((item) => <option value={item} key={item}>{engineLabels[item]}</option>)}</select></LabField><LabField label="Dataset"><input className="input" value="AtlasMart · atlasmart_db" readOnly /></LabField></div>
    <label><span className="field-label">SQL to inspect</span><textarea className="textarea sql-editor" aria-label="Plan lab SQL editor" value={sql} onChange={(event) => setSql(event.target.value)} spellCheck={false} /></label>
    <div className="button-row"><button type="button" className="button button-primary button-small" onClick={() => void explain()} disabled={running || !sql.trim()}>{running ? 'Working…' : 'Explain native plan'}</button><button type="button" className="button button-secondary button-small" onClick={() => void runQuery()} disabled={running || !sql.trim()}>Run query</button><button type="button" className="button button-secondary button-small" onClick={() => setSql(starterQuery)} disabled={running}>Reset query</button></div>
    <div className="query-status" role="status" aria-live="polite"><span className="status-dot" />{status}</div>
    {plan !== null && <section aria-label="Native execution plan"><span className="field-label">Native plan · {engineLabels[engine]}</span>{Array.isArray(plan) && plan.every((item) => item && typeof item === 'object' && 'columns' in item && 'values' in item) ? (plan as SqlResult[]).map((result, index) => <ResultTable key={index} result={result} label={`Native plan rows ${index + 1}`} />) : null}<details><summary>Raw plan JSON / text</summary><pre className="plan-json" tabIndex={0}><code>{typeof plan === 'string' ? plan : JSON.stringify(plan, null, 2)}</code></pre></details></section>}
    {results.length > 0 && <section aria-label="Query results">{results.map((result, index) => <ResultTable key={index} result={result} label={`Query result ${index + 1}`} />)}</section>}
    <div className="lab-telemetry"><span><strong>{schemaCount}</strong> tables</span><span><strong>{engineLabels[engine]}</strong> native engine</span><span><strong>EXPLAIN</strong> non-executing</span></div>
    <LabNote>SQLite returns EXPLAIN QUERY PLAN rows; PGlite returns PostgreSQL JSON; DuckDB returns its physical plan. PGlite uses EXPLAIN without ANALYZE so a plan request cannot mutate the teaching session.</LabNote>
  </div>;
}

function formatMs(value: number) {
  return `${value.toFixed(3)} ms`;
}

export function IndexBenchmarkLab() {
  const [scale, setScale] = useState<10_000 | 50_000 | 100_000>(10_000);
  const [mobile, setMobile] = useState(false);
  const [running, setRunning] = useState(false);
  const [status, setStatus] = useState('Ready for a fresh SQLite A/B run.');
  const [comparison, setComparison] = useState<BenchmarkResult[]>([]);
  const clientRef = useRef<SqlWorkerClient | null>(null);

  useEffect(() => {
    clientRef.current = new SqlWorkerClient();
    const query = window.matchMedia('(max-width: 700px)');
    const update = () => setMobile(query.matches);
    update();
    query.addEventListener('change', update);
    return () => { query.removeEventListener('change', update); clientRef.current?.dispose(); };
  }, []);

  const run = async () => {
    if (running) return;
    setRunning(true);
    setComparison([]);
    setStatus(`Generating ${scale.toLocaleString()} rows and running native SQLite timings…`);
    try {
      const client = clientRef.current;
      if (!client) throw new Error('The benchmark worker is not ready.');
      const withoutIndex = await client.benchmark(scale, false);
      const withIndex = await client.benchmark(scale, true);
      setComparison([withoutIndex, withIndex]);
      setStatus(`Completed ${scale.toLocaleString()} rows · 5 read iterations per configuration.`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'The benchmark failed.');
    } finally { setRunning(false); }
  };

  const exportResults = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(comparison, null, 2)], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `sqlite-index-benchmark-${scale}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return <div className="lab-workspace additional-lab">
    <div className="lab-controls grid grid-2"><LabField label="Generated rows"><select className="select" value={scale} onChange={(event) => setScale(Number(event.target.value) as 10_000 | 50_000 | 100_000)}><option value={10000}>10,000 rows</option><option value={50000}>50,000 rows</option><option value={100000} disabled={mobile}>100,000 rows{mobile ? ' · desktop recommended' : ''}</option></select></LabField><LabField label="Engine"><input className="input" value="SQLite WASM · Web Worker" readOnly /></LabField></div>
    {mobile && <div className="callout callout-amber">Small-screen memory guard: 100,000 rows is disabled. Use a desktop or choose 50,000 rows.</div>}
    <div className="button-row"><button type="button" className="button button-primary button-small" onClick={() => void run()} disabled={running}>{running ? 'Benchmarking…' : 'Run indexed vs non-indexed A/B'}</button><button type="button" className="button button-secondary button-small" onClick={exportResults} disabled={comparison.length === 0}>Export state JSON</button></div>
    <div className="query-status" role="status" aria-live="polite"><span className="status-dot" />{status}</div>
    {comparison.length > 0 && <div className="stack"><div className="lab-telemetry"><span><strong>{scale.toLocaleString()}</strong> generated rows</span><span><strong>5</strong> read iterations</span><span><strong>NATIVE</strong> measured latency</span></div>{comparison.map((result) => <section className="card card-pad" key={String(result.index)}><div className="row-between wrap"><h3>{result.index ? 'With category index' : 'Without secondary index'}</h3><span className={`badge ${result.index ? 'badge-green' : 'badge-amber'}`}>{result.index ? 'INDEXED' : 'SCAN'}</span></div><div className="lab-telemetry"><span><strong>{formatMs(result.readMs)}</strong> avg read</span><span><strong>{formatMs(result.writeMs)}</strong> insert</span><span><strong>{formatMs(result.generatedMs)}</strong> generation</span></div><details><summary>Native query plan</summary><pre className="plan-json" tabIndex={0}><code>{JSON.stringify(result.plan, null, 2)}</code></pre></details></section>)}</div>}
    <LabNote>These are local browser measurements, not a portable performance guarantee. Each configuration starts with a fresh database; generation, warmup, read, and write timings are reported separately. Large runs can use substantial memory.</LabNote>
  </div>;
}
