import { useMemo, useState } from 'react';
import { analyzeSchedule } from '../../engines/concurrency/scheduleAnalyzer';

const cyclePreset = 'R1(A), W2(A), R2(B), W1(B), C1, C2';
const acyclicPreset = 'R1(A), W1(B), R2(A), W2(B), C1, C2';

export default function ScheduleLab() {
  const [schedule, setSchedule] = useState(cyclePreset);
  const result = useMemo(() => {
    try {
      return { analysis: analyzeSchedule(schedule), error: '' };
    } catch (error) {
      return { analysis: null, error: error instanceof Error ? error.message : 'Invalid schedule.' };
    }
  }, [schedule]);

  return (
    <div className="lab-workspace">
      <label><span className="field-label">Schedule</span><textarea className="textarea mono" value={schedule} onChange={(event) => setSchedule(event.target.value)} /></label>
      <div className="button-row"><button type="button" className="button button-secondary button-small" onClick={() => setSchedule(cyclePreset)}>Cycle preset</button><button type="button" className="button button-secondary button-small" onClick={() => setSchedule(acyclicPreset)}>Acyclic preset</button></div>
      {result.error ? <div className="callout callout-amber" role="alert">{result.error}</div> : result.analysis && <>
        <div className={`lab-verdict ${result.analysis.conflictSerializable ? 'is-valid' : 'is-invalid'}`}><span className="badge ${result.analysis.conflictSerializable ? 'badge-green' : 'badge-red'}">{result.analysis.conflictSerializable ? 'CONFLICT-SERIALIZABLE' : 'CYCLE DETECTED'}</span><p>{result.analysis.conflictSerializable ? `Equivalent serial order: ${result.analysis.serialOrders[0]?.join(' → ')}` : 'The precedence graph contains a cycle, so no equivalent serial order exists.'}</p></div>
        <div className="grid grid-2">
          <div className="card-soft lab-output"><span className="field-label">Conflict pairs</span>{result.analysis.conflicts.length === 0 ? <p className="muted">No conflicting operation pairs.</p> : <div className="stack">{result.analysis.conflicts.map((conflict, index) => <code key={index}>{conflict.first.raw} → {conflict.second.raw}</code>)}</div>}</div>
          <div className="card-soft lab-output"><span className="field-label">Precedence edges</span>{result.analysis.edges.length === 0 ? <p className="muted">No edges.</p> : <div className="stack">{result.analysis.edges.map((edge, index) => <code key={index}>{edge.from} → {edge.to}</code>)}</div>}</div>
        </div>
        <div className="lab-output"><span className="field-label">Operations</span><div className="operation-chain">{result.analysis.operations.map((operation) => <span className="key-chip" key={operation.index}>{operation.raw}</span>)}</div></div>
      </>}
    </div>
  );
}
