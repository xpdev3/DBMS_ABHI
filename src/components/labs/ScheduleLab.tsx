import { useEffect, useMemo, useState } from 'react';
import { analyzeSchedule, parseSchedule, type ScheduleAnalysis } from '../../engines/concurrency/scheduleAnalyzer';
import { analyzeRecoverability, analyzeViewSerializability } from '../../engines/concurrency/viewRecovery';
import { LabPlaybackControls, LabTable } from './shared';

const cyclePreset = 'R1(A), W2(A), R2(B), W1(B), C1, C2';
const acyclicPreset = 'R1(A), W1(B), R2(A), W2(B), C1, C2';
const blindWritePreset = 'W1(A), R2(A), W1(A), C1, C2';

function operationCount(value: string) {
  try { return parseSchedule(value).length; } catch { return 0; }
}

export default function ScheduleLab() {
  const [schedule, setSchedule] = useState(cyclePreset);
  const [step, setStep] = useState(() => operationCount(cyclePreset));
  const [playing, setPlaying] = useState(false);
  const [showViewAnalysis, setShowViewAnalysis] = useState(false);
  const [showRecoveryAnalysis, setShowRecoveryAnalysis] = useState(false);
  const parsed = useMemo(() => {
    try {
      const operations = parseSchedule(schedule);
      return { operations, analysis: analyzeSchedule(operations), error: '' };
    } catch (error) {
      return { operations: [], analysis: null, error: error instanceof Error ? error.message : 'Invalid schedule.' };
    }
  }, [schedule]);
  const viewAnalysis = useMemo(() => {
    if (parsed.error || !showViewAnalysis) return null;
    return analyzeViewSerializability(parsed.operations);
  }, [parsed, showViewAnalysis]);
  const recoveryAnalysis = useMemo(() => {
    if (parsed.error) return null;
    return analyzeRecoverability(parsed.operations);
  }, [parsed]);
  const visibleStep = Math.min(step, parsed.operations.length);
  const visibleOperations = parsed.operations.slice(0, visibleStep);
  const visibleAnalysis = useMemo<ScheduleAnalysis | null>(() => {
    if (visibleOperations.length === 0) return null;
    return analyzeSchedule(visibleOperations);
  }, [parsed, visibleStep]);

  useEffect(() => {
    if (!playing) return;
    if (visibleStep >= parsed.operations.length) { setPlaying(false); return; }
    const timer = window.setTimeout(() => setStep((current) => Math.min(parsed.operations.length, current + 1)), 450);
    return () => window.clearTimeout(timer);
  }, [playing, visibleStep, parsed.operations.length]);

  const loadSchedule = (value: string) => {
    setSchedule(value);
    setPlaying(false);
    setStep(operationCount(value));
  };
  const reset = () => loadSchedule(cyclePreset);
  const loadPreset = () => loadSchedule(schedule === acyclicPreset ? cyclePreset : acyclicPreset);
  const togglePlayback = () => {
    if (playing) { setPlaying(false); return; }
    if (parsed.operations.length === 0) return;
    if (visibleStep >= parsed.operations.length) setStep(0);
    setPlaying(true);
  };
  const exportState = () => {
    const state = {
      lab: 'lab-serializability',
      schedule,
      visibleStep,
      totalOperations: parsed.operations.length,
      visibleOperations: visibleOperations.map((operation) => operation.raw),
      analysis: visibleAnalysis,
      finalAnalysis: parsed.analysis,
      viewSerializability: parsed.error ? null : analyzeViewSerializability(parsed.operations),
      recoverability: parsed.error ? null : analyzeRecoverability(parsed.operations),
      model: 'PEDAGOGICAL SIMULATION',
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'schedule-analysis.json';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const operationRows = parsed.operations.map((operation, index) => ({
    step: index + 1,
    operation: operation.raw,
    transaction: operation.transaction,
    type: operation.type,
    item: operation.item ?? null,
    visible: index < visibleStep ? 'yes' : 'no',
  }));
  const edgeRows = (visibleAnalysis?.edges ?? []).map((edge) => ({ from: edge.from, to: edge.to }));
  const conflictRows = (visibleAnalysis?.conflicts ?? []).map((conflict) => ({ first: conflict.first.raw, second: conflict.second.raw }));
  const analysis = visibleAnalysis;

  return <div className="lab-workspace">
    <label><span className="field-label">Schedule</span><textarea className="textarea mono" value={schedule} onChange={(event) => loadSchedule(event.target.value)} /></label>
    <div className="button-row"><button type="button" className="button button-secondary button-small" onClick={() => loadSchedule(cyclePreset)}>Cycle preset</button><button type="button" className="button button-secondary button-small" onClick={() => loadSchedule(acyclicPreset)}>Acyclic preset</button><button type="button" className="button button-secondary button-small" onClick={() => loadSchedule(blindWritePreset)}>Blind-write preset</button></div>
    <LabPlaybackControls
      playing={playing}
      canStepBack={visibleStep > 0}
      canStepForward={visibleStep < parsed.operations.length && !parsed.error}
      onPlayPause={togglePlayback}
      onStepBack={() => { setPlaying(false); setStep((current) => Math.max(0, current - 1)); }}
      onStepForward={() => { setPlaying(false); setStep((current) => Math.min(parsed.operations.length, current + 1)); }}
      onReset={reset}
      onPreset={loadPreset}
      onExport={exportState}
    />
    <div className="lab-telemetry"><span><strong>{visibleStep}/{parsed.operations.length}</strong> operations visible</span><span><strong>{analysis?.conflicts.length ?? 0}</strong> conflict pairs</span><span><strong>{analysis?.edges.length ?? 0}</strong> precedence edges</span><span><strong>{analysis ? (analysis.hasCycle ? 'YES' : 'NO') : '—'}</strong> cycle</span></div>
    <p className="muted" aria-live="polite">Showing {visibleStep} of {parsed.operations.length} operations. {visibleStep < parsed.operations.length ? 'The verdict describes only this visible prefix.' : 'This is the complete schedule.'}</p>
    {parsed.error ? <div className="callout callout-amber" role="alert">{parsed.error}</div> : <>
      <div className="lab-output"><span className="field-label">Operations</span><div className="operation-chain" aria-label="Schedule operation sequence">{parsed.operations.map((operation, index) => <span className={`key-chip${index < visibleStep ? ' is-visible' : ' is-upcoming'}${index === visibleStep - 1 ? ' is-current' : ''}`} aria-current={index === visibleStep - 1 ? 'step' : undefined} key={operation.index}>{operation.raw}</span>)}</div></div>
      {analysis ? <>
        <div className={`lab-verdict ${analysis.conflictSerializable ? 'is-valid' : 'is-invalid'}`}><span className={`badge ${analysis.conflictSerializable ? 'badge-green' : 'badge-red'}`}>{analysis.conflictSerializable ? 'CONFLICT-SERIALIZABLE' : 'CYCLE DETECTED'}</span><p>{analysis.conflictSerializable ? `Equivalent serial order: ${analysis.serialOrders[0]?.join(' → ') ?? 'none'}` : 'The precedence graph contains a cycle, so no equivalent serial order exists.'}</p></div>
        <div className="grid grid-2">
          <div className="card-soft lab-output"><span className="field-label">Conflict pairs</span>{analysis.conflicts.length === 0 ? <p className="muted">No conflicting operation pairs.</p> : <div className="stack">{analysis.conflicts.map((conflict, index) => <code key={index}>{conflict.first.raw} → {conflict.second.raw}</code>)}</div>}</div>
          <div className="card-soft lab-output"><span className="field-label">Precedence edges</span>{analysis.edges.length === 0 ? <p className="muted">No edges.</p> : <div className="stack">{analysis.edges.map((edge, index) => <code key={index}>{edge.from} → {edge.to}</code>)}</div>}</div>
        </div>
      </> : <div className="callout"><p className="muted">Press Play or Step forward to reveal the first operation.</p></div>}
      <div className="button-row lab-analysis-controls">
        <button type="button" className="button button-secondary button-small" aria-expanded={showViewAnalysis} aria-controls="view-serializability-analysis" onClick={() => setShowViewAnalysis((current) => !current)}>Check View Serializability (Blind Writes)</button>
        <button type="button" className="button button-secondary button-small" aria-expanded={showRecoveryAnalysis} aria-controls="recoverability-analysis" onClick={() => setShowRecoveryAnalysis((current) => !current)}>Check Recoverable / ACA / Strict</button>
      </div>
      {showViewAnalysis && viewAnalysis && (
        <section id="view-serializability-analysis" className="lab-output analysis-panel" aria-live="polite" aria-label="View serializability analysis">
          <span className="field-label">Full schedule · view serializability</span>
          {viewAnalysis.unsupportedReason ? <div className="callout callout-amber"><p>{viewAnalysis.unsupportedReason}</p></div> : <>
            <div className={`lab-verdict ${viewAnalysis.viewSerializable ? 'is-valid' : 'is-invalid'}`}>
              <span className={`badge ${viewAnalysis.viewSerializable ? 'badge-green' : 'badge-red'}`}>{viewAnalysis.viewSerializable ? 'VIEW-SERIALIZABLE' : 'NOT VIEW-SERIALIZABLE'}</span>
              <p>{viewAnalysis.viewSerializable ? 'A serial order preserves every read-from relation and final write.' : 'No serial order preserves every read-from relation and final write.'}</p>
            </div>
            {viewAnalysis.viewSerializable && <p className="muted">Equivalent serial order{viewAnalysis.equivalentSerialOrders.length === 1 ? '' : 's'}: {viewAnalysis.equivalentSerialOrders.slice(0, 3).map((order) => order.join(' → ')).join('; ')}</p>}
            {viewAnalysis.viewSerializable && parsed.analysis?.conflictSerializable === false && <p className="muted">The conflict graph has a cycle, but blind writes preserve view equivalence.</p>}
          </>}
        </section>
      )}
      {showRecoveryAnalysis && recoveryAnalysis && (
        <section id="recoverability-analysis" className="lab-output analysis-panel" aria-live="polite" aria-label="Recoverability analysis">
          <span className="field-label">Full schedule · recoverability</span>
          <div className="track-list">
            <span className={`badge ${recoveryAnalysis.recoverable ? 'badge-green' : 'badge-red'}`}>Recoverable: {recoveryAnalysis.recoverable ? 'YES' : 'NO'}</span>
            <span className={`badge ${recoveryAnalysis.aca ? 'badge-green' : 'badge-red'}`}>ACA: {recoveryAnalysis.aca ? 'YES' : 'NO'}</span>
            <span className={`badge ${recoveryAnalysis.strict ? 'badge-green' : 'badge-red'}`}>Strict: {recoveryAnalysis.strict ? 'YES' : 'NO'}</span>
          </div>
          <p className="muted">{recoveryAnalysis.strict ? 'Strict: reads and writes wait for the previous writer to commit or abort.' : recoveryAnalysis.aca ? 'ACA: reads avoid uncommitted values, but writes can overlap before commit.' : recoveryAnalysis.recoverable ? 'Recoverable, but not ACA: commit order is safe, but a read can observe an uncommitted value.' : 'Not recoverable: a commit precedes a writer it depends on.'}</p>
          {!recoveryAnalysis.complete && <p className="muted">Incomplete transactions: {recoveryAnalysis.incompleteTransactions.join(', ')}. Results describe the supplied prefix.</p>}
          {recoveryAnalysis.violations.length > 0 && <ul className="analysis-violations">{recoveryAnalysis.violations.map((violation, index) => <li key={`${violation.kind}-${index}`}>{violation.message}</li>)}</ul>}
        </section>
      )}
    </>}
    <details className="lab-details"><summary>Accessible schedule and graph tables</summary><div className="stack"><LabTable columns={['step', 'operation', 'transaction', 'type', 'item', 'visible']} rows={operationRows} /><LabTable columns={['from', 'to']} rows={edgeRows} /><LabTable columns={['first', 'second']} rows={conflictRows} /></div></details>
    <p className="faint" style={{ fontSize: 12 }}>Teaching model: conflicts are derived from reads/writes on the same item in different transactions. Commit and abort records are shown but do not create precedence edges. View analysis requires committed schedules and supports up to eight transactions.</p>
  </div>;
}
