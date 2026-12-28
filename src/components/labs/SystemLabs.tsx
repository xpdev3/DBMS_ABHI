import { useState } from 'react';
import { analyzePartition, analyzeQuorum, estimateIndexCost, estimateResharding, estimateStorage, formatNumber } from '../../engines/labs/teachingLabs';
import { measureConsistentResharding } from '../../engines/distributed/sharding';
import { analyzeReplicationLag } from '../../engines/distributed/replication';
import { simulateRaftElection } from '../../engines/distributed/consensus';
import { LabField, LabNote, LabTable } from './shared';

export function QueryPlanLab() {
  const [records, setRecords] = useState(1000000);
  const [index, setIndex] = useState('email');
  const [predicate, setPredicate] = useState('equality');
  const [join, setJoin] = useState('hash');
  const [explained, setExplained] = useState(true);
  const nonSargable = predicate === 'function';
  const usableIndex = index !== 'none' && !nonSargable;
  const method = usableIndex ? 'bplus' : 'linear';
  const estimate = estimateIndexCost({ records, method, query: predicate === 'range' ? 'range' : 'equality', rangeRows: 1000 });
  const access = nonSargable ? 'SCAN (function-wrapped predicate)' : usableIndex ? `SEARCH using ${index} index` : 'SCAN (no usable index)';
  const joinLabel = join === 'hash' ? 'HASH JOIN (build/probe)' : join === 'sort' ? 'SORT-MERGE JOIN' : 'NESTED LOOP JOIN';
  const sql = predicate === 'function' ? `SELECT * FROM users WHERE lower(email) = 'a@example.edu';` : predicate === 'range' ? `SELECT * FROM users WHERE created_at >= '2026-01-01';` : `SELECT * FROM users WHERE ${index === 'none' ? 'email' : index} = 'a@example.edu';`;
  return <div className="lab-workspace additional-lab">
    <div className="lab-controls grid grid-2"><LabField label="Table rows"><input className="input mono" type="number" min="1" step="1000" value={records} onChange={(event) => setRecords(Number(event.target.value))} /></LabField><LabField label="Available index"><select className="select" value={index} onChange={(event) => setIndex(event.target.value)}><option value="none">No index</option><option value="email">email</option><option value="composite">(tenant_id, email)</option></select></LabField></div>
    <div className="lab-controls grid grid-2"><LabField label="Predicate"><select className="select" value={predicate} onChange={(event) => setPredicate(event.target.value)}><option value="equality">Equality</option><option value="range">Range</option><option value="function">Function-wrapped column</option></select></LabField><LabField label="Join strategy"><select className="select" value={join} onChange={(event) => setJoin(event.target.value)}><option value="nested">Nested loop</option><option value="hash">Hash join</option><option value="sort">Sort-merge join</option></select></LabField></div>
    <pre className="plan-sql" tabIndex={0}><code>{sql}</code></pre>
    <div className="button-row"><button type="button" className="button button-primary button-small" onClick={() => setExplained(true)}>Explain query</button><button type="button" className="button button-secondary button-small" onClick={() => { setIndex('none'); setPredicate('equality'); setExplained(true); }}>Compare with scan</button></div>
    {explained && <div className="plan-tree" aria-label="Execution plan"><div className="plan-node"><span>Physical operator</span><strong>{joinLabel}</strong></div><div className="plan-arrow" aria-hidden="true">↓</div><div className="plan-node is-access"><span>Access method</span><strong>{access}</strong><small>~{formatNumber(estimate.pageReads)} estimated page read(s)</small></div></div>}
    <div className="lab-telemetry"><span><strong>{formatNumber(records)}</strong> rows</span><span><strong>{formatNumber(estimate.pageReads)}</strong> estimated pages</span><span><strong>{nonSargable ? 'NO' : 'YES'}</strong> index usable</span></div>
    <LabNote>This is a deterministic cost-model visualization. Use the SQL playground for actual SQLite results and a database console with EXPLAIN/EXPLAIN ANALYZE for real plans.</LabNote>
  </div>;
}

export function IndexBenchmarkLab() {
  const [records, setRecords] = useState(1000000);
  const [query, setQuery] = useState<'equality' | 'range'>('equality');
  const [rangeRows, setRangeRows] = useState(1000);
  const [fanout, setFanout] = useState(205);
  const [ran, setRan] = useState(false);
  const comparison = (['linear', 'hash', 'bplus'] as const).map((method) => ({ method, ...estimateIndexCost({ records, method, query, rangeRows, fanout }) }));
  const rows = comparison.map((item) => ({ method: item.method === 'bplus' ? 'B+ tree' : item.method === 'hash' ? 'Hash index' : 'Linear scan', estimate: formatNumber(item.comparisons), pageReads: formatNumber(item.pageReads), interpretation: item.label }));
  return <div className="lab-workspace additional-lab">
    <div className="lab-controls grid grid-2"><LabField label="Records"><input className="input mono" type="number" min="1" step="1000" value={records} onChange={(event) => setRecords(Number(event.target.value))} /></LabField><LabField label="Query shape"><select className="select" value={query} onChange={(event) => setQuery(event.target.value as 'equality' | 'range')}><option value="equality">Equality lookup</option><option value="range">Range scan</option></select></LabField></div>
    <div className="lab-controls grid grid-2"><LabField label="Rows in range"><input className="input mono" type="number" min="1" value={rangeRows} onChange={(event) => setRangeRows(Number(event.target.value))} /></LabField><LabField label="B+ tree fanout"><input className="input mono" type="number" min="2" value={fanout} onChange={(event) => setFanout(Number(event.target.value))} /></LabField></div>
    <div className="button-row"><button type="button" className="button button-primary button-small" onClick={() => setRan(true)}>Run comparison</button><button type="button" className="button button-secondary button-small" onClick={() => { setRecords(1000000); setQuery('equality'); setRangeRows(1000); setFanout(205); setRan(false); }}>Reset one million rows</button></div>
    {ran && <><div className="lab-telemetry"><span><strong>{formatNumber(records)}</strong> records</span><span><strong>{query === 'range' ? formatNumber(rangeRows) : '1'}</strong> target row(s)</span><span><strong>ESTIMATE</strong> not a latency benchmark</span></div><LabTable columns={['method', 'estimate', 'pageReads', 'interpretation']} rows={rows} /></>}
    <LabNote>Linear scan examines rows; an ideal hash probe handles equality but not ordered ranges; a B+ tree navigates pages and linked leaves. Real results depend on data distribution, cache, storage, and engine.</LabNote>
  </div>;
}

export function StorageEngineLab() {
  const [blockSize, setBlockSize] = useState(4096);
  const [recordSize, setRecordSize] = useState(180);
  const [records, setRecords] = useState(1000000);
  const [bufferFrames, setBufferFrames] = useState(64);
  const [accessPattern, setAccessPattern] = useState<'sequential' | 'random'>('sequential');
  const [view, setView] = useState<'page' | 'lsm'>('page');
  const [compactions, setCompactions] = useState(0);
  const model = estimateStorage({ blockSize, recordSize, records, bufferFrames, accessPattern });
  const invalid = recordSize > blockSize || blockSize <= 0 || recordSize <= 0;
  return <div className="lab-workspace additional-lab">
    <div className="lab-controls grid grid-2"><LabField label="Block size (bytes)"><input className="input mono" type="number" min="1" value={blockSize} onChange={(event) => setBlockSize(Number(event.target.value))} /></LabField><LabField label="Record size (bytes)"><input className="input mono" type="number" min="1" value={recordSize} onChange={(event) => setRecordSize(Number(event.target.value))} /></LabField></div>
    <div className="lab-controls grid grid-3"><LabField label="Records"><input className="input mono" type="number" min="1" value={records} onChange={(event) => setRecords(Number(event.target.value))} /></LabField><LabField label="Buffer frames"><input className="input mono" type="number" min="1" value={bufferFrames} onChange={(event) => setBufferFrames(Number(event.target.value))} /></LabField><LabField label="Access pattern"><select className="select" value={accessPattern} onChange={(event) => setAccessPattern(event.target.value as 'sequential' | 'random')}><option value="sequential">Sequential</option><option value="random">Random</option></select></LabField></div>
    <div className="button-row"><button type="button" className="button button-secondary button-small" onClick={() => setView('page')}>Inspect slotted page</button><button type="button" className="button button-secondary button-small" onClick={() => setView('lsm')}>Inspect LSM compaction</button></div>
    {invalid ? <div className="callout callout-amber" role="alert">Record size must be positive and no larger than the block size.</div> : <>
      <div className="lab-telemetry"><span><strong>{model.blockingFactor}</strong> records/block</span><span><strong>{formatNumber(model.blocks)}</strong> blocks</span><span><strong>{formatNumber(model.estimatedPageReads)}</strong> estimated page reads</span></div>
      {view === 'page' ? <><div className="slotted-page" aria-label="Slotted page visualization"><span className="field-label">Page header + slot directory</span><div>{Array.from({ length: Math.min(model.blockingFactor, 12) }, (_, index) => <span className="page-slot" key={index}>{index + 1}</span>)}</div><code>tuple area · free space · overflow possibility</code></div><p className="muted">{model.note} Buffer frames: {model.bufferFrames}; pinned and dirty frames constrain replacement.</p></> : <div className="lsm-diagram"><div><strong>Memtable</strong><span>buffered writes</span></div><b>→</b><div><strong>SSTable</strong><span>sorted immutable file</span></div><b>→</b><div><strong>Compaction ×{compactions}</strong><span>merge + reclaim</span></div><button type="button" className="button button-secondary button-small" onClick={() => setCompactions((current) => current + 1)}>Run compaction</button></div>}
    </>}
    <LabNote>Page math assumes fixed-length, unspanned records. Buffer and LSM views are separate teaching models; production engines have additional metadata and concurrency rules.</LabNote>
  </div>;
}

export function ReplicationShardingLab() {
  const [n, setN] = useState(3);
  const [r, setR] = useState(2);
  const [w, setW] = useState(2);
  const [synchronous, setSynchronous] = useState(false);
  const [oldNodes, setOldNodes] = useState(3);
  const [newNodes, setNewNodes] = useState(4);
  const [hotkey, setHotkey] = useState(false);
  const [lagMs, setLagMs] = useState(250);
  const [readFrom, setReadFrom] = useState<'leader' | 'replica'>('replica');
  const quorum = analyzeQuorum({ n, r, w, synchronous });
  const replication = analyzeReplicationLag(lagMs, readFrom);
  const previousNodes = Math.max(1, Math.floor(oldNodes));
  const nextNodes = Math.max(previousNodes + 1, Math.floor(newNodes));
  const resharding = estimateResharding(previousNodes, nextNodes);
  const shardKeys = ['alpha', 'beta', 'gamma', 'delta', 'epsilon'];
  const movement = measureConsistentResharding(shardKeys, previousNodes, nextNodes);
  return <div className="lab-workspace additional-lab">
    <div className="lab-controls grid grid-3"><LabField label="Replicas N"><input className="input mono" type="number" min="1" value={n} onChange={(event) => setN(Number(event.target.value))} /></LabField><LabField label="Read quorum R"><input className="input mono" type="number" min="1" value={r} onChange={(event) => setR(Number(event.target.value))} /></LabField><LabField label="Write quorum W"><input className="input mono" type="number" min="1" value={w} onChange={(event) => setW(Number(event.target.value))} /></LabField></div>
    <label className="checkbox-label"><input type="checkbox" checked={synchronous} onChange={(event) => setSynchronous(event.target.checked)} /> Synchronous replication (teaching assumption)</label>
    <div className="lab-verdict"><span className={`badge ${quorum.overlap ? 'badge-green' : 'badge-amber'}`}>{quorum.overlap ? 'QUORUM OVERLAP' : 'NO OVERLAP'}</span><p>{quorum.note} Read-your-writes guaranteed in this model: {quorum.readYourWrites ? 'yes, with synchronous propagation, overlap, and quorum-routed reads' : 'not from this configuration alone'}.</p></div>
    <div className="lab-controls grid grid-3"><LabField label="Replication lag (ms)"><input className="input mono" type="number" min="0" value={lagMs} onChange={(event) => setLagMs(Number(event.target.value))} /></LabField><LabField label="Read route"><select className="select" value={readFrom} onChange={(event) => setReadFrom(event.target.value as 'leader' | 'replica')}><option value="leader">Leader</option><option value="replica">Replica</option></select></LabField><div className="lab-output"><span className="field-label">Freshness</span><span className={`badge ${replication.staleReadPossible ? 'badge-amber' : 'badge-green'}`}>{replication.staleReadPossible ? 'STALE READ POSSIBLE' : 'CURRENT IN MODEL'}</span></div></div>
    <p className="muted">{replication.note}</p>
    <div className="lab-controls grid grid-2"><LabField label="Nodes before resize"><input className="input mono" type="number" min="1" value={oldNodes} onChange={(event) => setOldNodes(Number(event.target.value))} /></LabField><LabField label="Nodes after resize"><input className="input mono" type="number" min={previousNodes + 1} value={newNodes} onChange={(event) => setNewNodes(Number(event.target.value))} /></LabField></div>
    <div className="lab-telemetry"><span><strong>{resharding.moduloMovedPercent}%</strong> naïve modulo movement</span><span><strong>{resharding.consistentMovedPercent}%</strong> consistent-hash estimate</span><span><strong>{movement.movedPercent}%</strong> sampled key movement</span></div>
    <div className="shard-ring">{Array.from({ length: nextNodes }, (_, index) => <span key={index}>node {index + 1}</span>)}<div>{shardKeys.map((key) => <code className="key-chip" key={key}>{key} → {movement.after[key]}</code>)}</div></div>
    {movement.moved.length > 0 && <p className="muted">Sample keys moved: {movement.moved.join(', ')}. The estimate is not a substitute for measuring a real ring.</p>}
    <label className="checkbox-label"><input type="checkbox" checked={hotkey} onChange={(event) => setHotkey(event.target.checked)} /> Include a hot celebrity key</label>
    {hotkey && <LabNote tone="warning">A popular key can concentrate traffic on one shard even with perfect hashing. Consider caching, replication, or application-level mitigation.</LabNote>}
    <LabNote>{resharding.note} Quorum overlap alone does not replace version checks or careful read routing.</LabNote>
  </div>;
}

export function DistributedConsistencyLab() {
  const [nodes, setNodes] = useState(5);
  const [isolated, setIsolated] = useState(2);
  const [mode, setMode] = useState<'CP' | 'AP'>('CP');
  const [partition, setPartition] = useState(true);
  const [candidate, setCandidate] = useState('node-1');
  const [term, setTerm] = useState(1);
  const clusterNodes = Math.max(2, Math.floor(nodes));
  const isolatedNodes = Math.min(clusterNodes - 1, Math.max(0, Math.floor(isolated)));
  const election = analyzePartition(clusterNodes, partition ? isolatedNodes : 0);
  const candidateOptions = Array.from({ length: clusterNodes }, (_, index) => `node-${index + 1}`);
  const selectedCandidate = candidateOptions.includes(candidate) ? candidate : candidateOptions[0];
  const raft = simulateRaftElection({ nodes: clusterNodes, isolatedNodes: partition ? isolatedNodes : 0, candidate: selectedCandidate, term });
  const consistency = !partition || mode === 'CP';
  const availability = !partition || mode === 'AP' || election.canElect;
  return <div className="lab-workspace additional-lab">
    <div className="lab-controls grid grid-3"><LabField label="Cluster nodes"><input className="input mono" type="number" min="2" value={nodes} onChange={(event) => setNodes(Number(event.target.value))} /></LabField><LabField label="Nodes isolated"><input className="input mono" type="number" min="0" max={clusterNodes - 1} value={isolated} onChange={(event) => setIsolated(Number(event.target.value))} /></LabField><LabField label="Partition choice"><select className="select" value={mode} onChange={(event) => setMode(event.target.value as 'CP' | 'AP')}><option value="CP">CP · reject minority writes</option><option value="AP">AP · accept and reconcile</option></select></LabField></div>
    <label className="checkbox-label"><input type="checkbox" checked={partition} onChange={(event) => setPartition(event.target.checked)} /> Network partition active</label>
    <div className="partition-visual"><div><strong>Group A · {election.isolated} node(s)</strong><span>{election.isolated >= election.majority ? 'can elect' : 'cannot elect'}</span></div><div><strong>Group B · {clusterNodes - election.isolated} node(s)</strong><span>{clusterNodes - election.isolated >= election.majority ? 'can elect' : 'cannot elect'}</span></div></div>
    <div className="lab-verdict"><span className={`badge ${election.canElect ? 'badge-green' : 'badge-red'}`}>{election.canElect ? 'MAJORITY AVAILABLE' : 'NO MAJORITY'}</span><p>Majority required: {election.majority}. Largest partition: {election.largestGroup}. {election.note}</p></div>
    <div className="lab-controls grid grid-3"><LabField label="Raft candidate"><select className="select" value={selectedCandidate} onChange={(event) => setCandidate(event.target.value)}>{candidateOptions.map((id) => <option key={id} value={id}>{id}</option>)}</select></LabField><LabField label="Election term"><input className="input mono" type="number" min="1" value={term} onChange={(event) => setTerm(Math.max(1, Number(event.target.value)))} /></LabField><div className="lab-output"><span className="field-label">Election result</span><span className={`badge ${raft.canElect ? 'badge-green' : 'badge-red'}`}>{raft.leader ?? 'NO LEADER'}</span></div></div>
    <div className="button-row"><button type="button" className="button button-secondary button-small" onClick={() => setTerm((current) => current + 1)}>Start next election</button></div>
    <ol className="stack">{raft.events.map((event) => <li className="muted" key={event}>{event}</li>)}</ol>
    <LabTable columns={['node', 'term', 'role', 'votedFor', 'isolated']} rows={raft.nodes.map((node) => ({ node: node.id, term: node.term, role: node.role, votedFor: node.votedFor ?? '—', isolated: node.isolated ? 'yes' : 'no' }))} />
    <div className="lab-telemetry"><span><strong>{consistency ? 'YES' : 'NO'}</strong> consistency in model</span><span><strong>{availability ? 'YES' : 'NO'}</strong> availability in model</span><span><strong>{mode}</strong> partition choice</span><span><strong>{raft.votes}/{clusterNodes}</strong> votes</span></div>
    <LabNote>{partition ? 'During a partition, CAP forces a consistency/availability choice. PACELC also asks what happens during normal operation between latency and consistency.' : 'With no partition, this simplified model allows both; real systems still have latency, failure, and consistency trade-offs.'} The Raft view is one deterministic election, not a complete log-replication or membership implementation.</LabNote>
  </div>;
}
