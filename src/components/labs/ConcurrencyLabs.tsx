import { useMemo, useState } from 'react';
import { analyzeSchedule } from '../../engines/concurrency/scheduleAnalyzer';
import { simulateLocks, type LockEvent } from '../../engines/concurrency/lockManager';
import { recoverAries, type AriesRecoveryInput } from '../../engines/recovery/aries';
import { LabField, LabNote, LabTable, StepControls } from './shared';

type TimelineEvent = { tx: 'T1' | 'T2'; action: string; item?: string; kind: 'read' | 'write' | 'commit' | 'abort' | 'crash' | 'begin' };
const timelineScenarios: Record<string, { label: string; events: TimelineEvent[]; note: string }> = {
  bank: { label: 'Bank transfer', note: 'T1 moves 100 from A to B; T2 reads between the two writes.', events: [
    { tx: 'T1', action: 'BEGIN', kind: 'begin' }, { tx: 'T1', action: 'WRITE', item: 'A −100', kind: 'write' }, { tx: 'T2', action: 'READ', item: 'A', kind: 'read' }, { tx: 'T1', action: 'WRITE', item: 'B +100', kind: 'write' }, { tx: 'T1', action: 'COMMIT', kind: 'commit' }, { tx: 'T2', action: 'COMMIT', kind: 'commit' },
  ] },
  railway: { label: 'Railway interleaving', note: 'Two booking transactions interleave seat reads and writes.', events: [
    { tx: 'T1', action: 'READ', item: '12A', kind: 'read' }, { tx: 'T2', action: 'READ', item: '12A', kind: 'read' }, { tx: 'T1', action: 'WRITE', item: '12A', kind: 'write' }, { tx: 'T2', action: 'WRITE', item: '12A', kind: 'write' }, { tx: 'T1', action: 'COMMIT', kind: 'commit' }, { tx: 'T2', action: 'ABORT', kind: 'abort' },
  ] },
  crash: { label: 'Bank crash before commit', note: 'The crash interrupts T1 after both account writes but before commit.', events: [
    { tx: 'T1', action: 'WRITE', item: 'A −100', kind: 'write' }, { tx: 'T1', action: 'WRITE', item: 'B +100', kind: 'write' }, { tx: 'T1', action: 'CRASH', kind: 'crash' },
  ] },
};

export function TransactionTimelineLab() {
  const [scenario, setScenario] = useState('bank');
  const [step, setStep] = useState(0);
  const current = timelineScenarios[scenario];
  const visible = current.events.slice(0, step + 1);
  const states = (['T1', 'T2'] as const).map((tx) => {
    const events = visible.filter((event) => event.tx === tx);
    const last = events.at(-1);
    return { tx, state: last?.kind === 'commit' ? 'COMMITTED' : last?.kind === 'abort' || last?.kind === 'crash' ? 'ABORTED/CRASHED' : last ? 'ACTIVE' : 'NOT STARTED' };
  });
  return <div className="lab-workspace additional-lab">
    <LabField label="Scenario"><select className="select" value={scenario} onChange={(event) => { setScenario(event.target.value); setStep(0); }}>{Object.entries(timelineScenarios).map(([id, item]) => <option key={id} value={id}>{item.label}</option>)}</select></LabField>
    <div className="timeline-lanes">{states.map((state) => <div className="timeline-lane" key={state.tx}><strong>{state.tx}</strong><span className={`badge ${state.state === 'COMMITTED' ? 'badge-green' : state.state.includes('ABORTED') ? 'badge-red' : ''}`}>{state.state}</span><div>{visible.filter((event) => event.tx === state.tx).map((event, index) => <span className="key-chip" key={`${event.action}-${index}`}>{event.action}{event.item ? ` ${event.item}` : ''}</span>)}</div></div>)}</div>
    <StepControls step={step} count={current.events.length} onChange={setStep} onReset={() => setStep(0)} label="event" />
    <p className="muted" aria-live="polite">{current.note} Visible events: {visible.length} of {current.events.length}.</p>
    <LabNote>{scenario === 'crash' ? 'The uncommitted transfer is a loser transaction; recovery must undo it. A committed transfer must survive the crash.' : 'This timeline shows ordering and visibility; it is not a claim that every isolation level permits the same schedule.'}</LabNote>
  </div>;
}

const anomalyScenarios: Record<string, { label: string; operations: string; explanation: string; invariant: string }> = {
  dirty: { label: 'Dirty read', operations: 'W1(A), R2(A), A1', explanation: 'T2 reads A before T1 aborts, so T2 may use a value that never committed.', invariant: 'Read only committed versions.' },
  lost: { label: 'Lost update', operations: 'R1(A), R2(A), W1(A), W2(A), C1, C2', explanation: 'Both transactions read the same value; the later write overwrites the earlier update.', invariant: 'Serialize updates or use appropriate locking.' },
  phantom: { label: 'Phantom read', operations: 'R1(A), W2(B), R1(A), C1, C2', explanation: 'A second range read can see a row inserted by another transaction.', invariant: 'Use predicates/range locks or serializable isolation as appropriate.' },
  skew: { label: 'Write skew', operations: 'R1(B), R2(A), W1(A), W2(B), C1, C2', explanation: 'Each doctor sees the other on call and goes off call; both decisions were based on a snapshot that becomes invalid together.', invariant: 'At least one doctor must remain on call.' },
};

export function IsolationAnomalyLab() {
  const [scenario, setScenario] = useState('skew');
  const [isolation, setIsolation] = useState('REPEATABLE READ');
  const current = anomalyScenarios[scenario];
  const analysis = useMemo(() => { try { return analyzeSchedule(current.operations); } catch { return null; } }, [current.operations]);
  const allowed = scenario === 'dirty' ? isolation !== 'SERIALIZABLE' : scenario === 'lost' ? isolation !== 'SERIALIZABLE' : scenario === 'phantom' ? isolation !== 'SERIALIZABLE' : isolation !== 'SERIALIZABLE';
  const outcome = scenario === 'skew'
    ? allowed ? 'Both doctors go off call: the invariant is violated.' : 'Serializable validation prevents the unsafe pair of decisions.'
    : allowed ? current.explanation : 'Serializable isolation prevents this particular interleaving.';
  return <div className="lab-workspace additional-lab">
    <div className="lab-controls grid grid-2"><LabField label="Anomaly"><select className="select" value={scenario} onChange={(event) => setScenario(event.target.value)}>{Object.entries(anomalyScenarios).map(([id, item]) => <option key={id} value={id}>{item.label}</option>)}</select></LabField><LabField label="Isolation model"><select className="select" value={isolation} onChange={(event) => setIsolation(event.target.value)}><option>READ COMMITTED</option><option>REPEATABLE READ</option><option>SERIALIZABLE</option></select></LabField></div>
    <div className="operation-chain">{current.operations.split(', ').map((operation) => <span className="key-chip" key={operation}>{operation}</span>)}</div>
    {analysis && <div className="lab-telemetry"><span><strong>{analysis.edges.length}</strong> precedence edges</span><span><strong>{analysis.conflictSerializable ? 'YES' : 'NO'}</strong> conflict-serializable</span></div>}
    <div className={`lab-verdict ${allowed ? 'is-invalid' : 'is-valid'}`}><span className={`badge ${allowed ? 'badge-red' : 'badge-green'}`}>{allowed ? 'ANOMALY POSSIBLE' : 'PREVENTED IN MODEL'}</span><p>{outcome}</p></div>
    <LabNote tone="warning">ANSI isolation names do not fully specify every anomaly. PostgreSQL, MySQL, and other engines differ; write skew and predicate behavior require explicit testing.</LabNote>
  </div>;
}

const lockScenarios: Record<string, { label: string; events: LockEvent[] }> = {
  deadlock: { label: 'Railway deadlock', events: [{ tx: 'T1', resource: '12A', mode: 'S' }, { tx: 'T2', resource: '12B', mode: 'S' }, { tx: 'T1', resource: '12B', mode: 'X' }, { tx: 'T2', resource: '12A', mode: 'X' }] },
  ordered: { label: 'Ordered locking', events: [{ tx: 'T1', resource: '12A', mode: 'S' }, { tx: 'T1', resource: '12B', mode: 'X' }, { tx: 'T1', commit: true }, { tx: 'T2', resource: '12B', mode: 'S' }, { tx: 'T2', resource: '12A', mode: 'X' }, { tx: 'T2', commit: true }] },
};

export function LockingDeadlockLab() {
  const [scenario, setScenario] = useState('deadlock');
  const [step, setStep] = useState(0);
  const [resolved, setResolved] = useState(false);
  const current = lockScenarios[scenario];
  const result = useMemo(() => simulateLocks(current.events, step, resolved ? 'T2' : undefined), [current.events, step, resolved]);
  const activeCycle = result.cycle && !resolved;
  return <div className="lab-workspace additional-lab">
    <LabField label="Schedule"><select className="select" value={scenario} onChange={(event) => { setScenario(event.target.value); setStep(0); setResolved(false); }}>{Object.entries(lockScenarios).map(([id, item]) => <option key={id} value={id}>{item.label}</option>)}</select></LabField>
    <StepControls step={step} count={current.events.length} onChange={(next) => { setStep(next); setResolved(false); }} onReset={() => { setStep(0); setResolved(false); }} label="operation" />
    <div className="grid grid-2"><div className="lab-output"><span className="field-label">Held locks</span>{result.locks.length ? result.locks.map((lock) => <code className="key-solution" key={`${lock.tx}-${lock.resource}`}>{lock.tx}: {lock.mode} {lock.resource}</code>) : <p className="muted">No locks held.</p>}</div><div className="lab-output"><span className="field-label">Wait-for graph</span>{result.edges.length ? result.edges.map((edge) => <code className="key-solution" key={edge}>{edge}</code>) : <p className="muted">No wait-for edges.</p>}</div></div>
    {activeCycle && <div className="lab-verdict is-invalid"><span className="badge badge-red">DEADLOCK</span><p>A cycle means each transaction waits for a lock held by the other.</p><button type="button" className="button button-secondary button-small" onClick={() => setResolved(true)}>Abort victim & retry</button></div>}
    {resolved && <div className="lab-verdict is-valid"><span className="badge badge-green">RECOVERED</span><p>T2 is rolled back and its locks are released. Retry with a consistent resource order.</p></div>}
    <LabNote>Lock compatibility: S is compatible with S; X conflicts with both S and X. This model shows detection, not a production lock manager.</LabNote>
  </div>;
}

export function MvccLab() {
  const [updatedColumn, setUpdatedColumn] = useState('city');
  const [indexedColumn, setIndexedColumn] = useState('email');
  const [freeSpace, setFreeSpace] = useState(true);
  const [updated, setUpdated] = useState(false);
  const [advanced, setAdvanced] = useState(false);
  const [vacuumed, setVacuumed] = useState(false);
  const hot = updated && updatedColumn !== indexedColumn && freeSpace;
  const oldRow = { version: 'old', email: 'asha@example.edu', city: 'Delhi', visible: advanced ? 'retained; not visible' : 'T1 snapshot' };
  const newRow = { version: 'new', email: updatedColumn === 'email' ? 'asha.new@example.edu' : 'asha@example.edu', city: updatedColumn === 'city' ? 'Mumbai' : 'Delhi', visible: advanced ? 'T2 snapshot' : 'pending' };
  return <div className="lab-workspace additional-lab">
    <div className="lab-controls grid grid-3"><LabField label="Updated column"><select className="select" value={updatedColumn} onChange={(event) => { setUpdatedColumn(event.target.value); setUpdated(false); setAdvanced(false); setVacuumed(false); }}><option value="city">city</option><option value="email">email</option></select></LabField><LabField label="Indexed column"><select className="select" value={indexedColumn} onChange={(event) => { setIndexedColumn(event.target.value); setUpdated(false); setAdvanced(false); setVacuumed(false); }}><option value="email">email</option><option value="city">city</option></select></LabField><label className="checkbox-label"><input type="checkbox" checked={freeSpace} onChange={(event) => { setFreeSpace(event.target.checked); setVacuumed(false); }} /> Old page has free space</label></div>
    <div className="button-row"><button type="button" className="button button-primary button-small" onClick={() => { setUpdated(true); setAdvanced(false); setVacuumed(false); }}>Apply update</button><button type="button" className="button button-secondary button-small" onClick={() => { if (!updated) setUpdated(true); setAdvanced(true); setVacuumed(false); }}>Advance snapshot</button><button type="button" className="button button-secondary button-small" disabled={!updated || !advanced || vacuumed} onClick={() => setVacuumed(true)}>Vacuum old version</button><button type="button" className="button button-secondary button-small" onClick={() => { setUpdated(false); setAdvanced(false); setVacuumed(false); }}>Reset</button></div>
    <div className="lab-telemetry"><span><strong>{hot ? 'YES' : 'NO'}</strong> HOT eligible</span><span><strong>{updated ? (hot ? 1 : 2) : 1}</strong> index entries</span><span><strong>{advanced ? 'T2' : 'T1'}</strong> active snapshot</span><span><strong>{vacuumed ? 'removed' : advanced ? 'retained' : 'visible'}</strong> old version</span></div>
    <LabTable columns={['version', 'email', 'city', 'visible']} rows={[...(!vacuumed ? [oldRow] : []), ...(updated ? [newRow] : [])]} />
    <LabNote>{vacuumed ? 'The old version was reclaimed after the snapshot advanced; the new version remains visible.' : hot ? 'HOT avoids a new index entry because the indexed column did not change and the old page has space.' : 'HOT is unavailable when the indexed column changes or the old page lacks free space. Vacuum cannot remove a version still needed by a snapshot.'}</LabNote>
  </div>;
}

type RecoveryPhase = 'ANALYSIS' | 'REDO' | 'UNDO' | 'COMPLETE';

const recoveryUpdates = [
  { lsn: 1, type: 'UPDATE' as const, tx: 'T1', page: 'A', before: 1000, after: 900 },
  { lsn: 2, type: 'UPDATE' as const, tx: 'T1', page: 'B', before: 500, after: 600 },
];
const recoveryScenarios: Record<string, { label: string; committed: boolean; input: AriesRecoveryInput }> = {
  'bank-crash': {
    label: 'Bank transfer crashes before commit', committed: false,
    input: { pages: { A: 900, B: 500 }, pageLsns: { A: 1 }, log: recoveryUpdates },
  },
  'committed-lost': {
    label: 'Committed transfer loses data pages', committed: true,
    input: { pages: { A: 1000, B: 500 }, pageLsns: {}, log: [...recoveryUpdates, { lsn: 3, type: 'COMMIT' as const, tx: 'T1' }] },
  },
  'undo-crash': {
    label: 'Crash during undo', committed: false,
    input: { pages: { A: 900, B: 600 }, pageLsns: { A: 1, B: 2 }, log: recoveryUpdates },
  },
};

export function AriesRecoveryLab() {
  const [scenario, setScenario] = useState('bank-crash');
  const [phaseIndex, setPhaseIndex] = useState(0);
  const [injectCrash, setInjectCrash] = useState(false);
  const [resumeInput, setResumeInput] = useState<AriesRecoveryInput | null>(null);
  const phases: RecoveryPhase[] = ['ANALYSIS', 'REDO', 'UNDO', 'COMPLETE'];
  const phase = phases[phaseIndex];
  const current = recoveryScenarios[scenario];
  const recovery = useMemo(() => recoverAries(resumeInput ?? {
    ...current.input,
    ...(injectCrash ? { crashAfterWrites: 1 } : {}),
  }), [current, injectCrash, resumeInput]);
  // A crash can leave only a subset of redo/undo writes durable. Do not present
  // those partial values as final balances; the resumable disk state is still
  // available to the Resume action and the log table.
  const balances = recovery.crashed ? {} : phaseIndex === 0 ? current.input.pages : phaseIndex === 1 ? recovery.redoPages : recovery.diskPages;
  const logRows = recovery.log.map((record) => ({
    lsn: String(record.lsn),
    type: record.type,
    tx: record.tx,
    page: record.page ?? '—',
    value: record.type === 'COMMIT' ? 'durable' : record.type === 'ABORT' ? 'rollback' : String(record.after ?? record.before ?? '—'),
  }));
  const flushed = Object.keys(recovery.analysis.pageLsns ?? {});
  const resume = () => {
    setResumeInput({ pages: recovery.diskPages, pageLsns: recovery.pageLsns, log: recovery.log });
    setInjectCrash(false);
    setPhaseIndex(3);
  };
  const reset = () => {
    setResumeInput(null);
    setInjectCrash(false);
    setPhaseIndex(0);
  };
  const phaseDescription = recovery.crashed
    ? `Recovery stopped after ${recovery.redo.length + recovery.undo.length} page write(s) in this attempt. Resume from the returned disk and WAL state; final balances are not claimed yet.`
    : phase === 'ANALYSIS'
      ? `Winners: ${recovery.analysis.winners.join(', ') || 'none'}; losers: ${recovery.analysis.losers.join(', ') || 'none'}; flushed page LSNs: ${flushed.length ? flushed.join(', ') : 'none'}.`
      : phase === 'REDO'
      ? `${recovery.redo.length} page write(s) repeated in this attempt. Redo includes uncommitted changes when their page LSN is behind.`
      : phase === 'UNDO'
        ? `${recovery.undo.length} CLR(s) written in this attempt; the durable log now contains ${recovery.log.filter((record) => record.type === 'CLR').length} compensation record(s).`
        : current.committed ? 'Final balances A=900, B=600: committed work survived.' : 'Final balances A=1000, B=500: the incomplete transfer was undone.';
  return <div className="lab-workspace additional-lab">
    <LabField label="Crash scenario"><select className="select" value={scenario} onChange={(event) => { setScenario(event.target.value); setPhaseIndex(0); setInjectCrash(false); setResumeInput(null); }}>{Object.entries(recoveryScenarios).map(([id, item]) => <option key={id} value={id}>{item.label}</option>)}</select></LabField>
    <div className="recovery-phases">{phases.map((item, index) => <button type="button" key={item} className={index === phaseIndex ? 'is-active' : index < phaseIndex ? 'is-past' : ''} onClick={() => setPhaseIndex(index)}><span>{index + 1}</span><strong>{item}</strong></button>)}</div>
    <StepControls step={phaseIndex} count={phases.length} onChange={setPhaseIndex} onReset={reset} label="phase" />
    <div className="button-row"><button type="button" className="button button-secondary button-small" onClick={() => { setResumeInput(null); setInjectCrash(true); setPhaseIndex(3); }}>Inject crash after one write</button>{recovery.crashed && <button type="button" className="button button-primary button-small" onClick={resume}>Resume recovery</button>}<button type="button" className="button button-secondary button-small" onClick={reset}>Reset recovery</button></div>
    {recovery.crashed && <div className="callout callout-amber" role="alert"><p>Recovery stopped after one page write. The returned disk state and WAL include any CLR already written; resume to continue without repeating it.</p></div>}
    <LabTable columns={['lsn', 'type', 'tx', 'page', 'value']} rows={logRows} />
    <div className={`lab-verdict ${recovery.crashed ? 'is-invalid' : 'is-valid'}`}><span className={`badge ${recovery.crashed ? 'badge-red' : 'badge-green'}`}>{recovery.crashed ? 'CRASHED' : phase}</span><p>{phaseDescription}</p></div>
    <div className="lab-telemetry"><span><strong>A</strong> {balances.A ?? '—'}</span><span><strong>B</strong> {balances.B ?? '—'}</span><span><strong>WAL</strong> log before data page</span><span><strong>{recovery.complete ? 'COMPLETE' : 'RESUMABLE'}</strong> recovery state</span></div>
    <LabNote>ARIES-style deterministic kernel: analysis reconstructs winners and losers, redo repeats history, and undo writes CLRs. Injecting a crash returns a resumable disk/log state; real engines add checkpoints and detailed recovery tables.</LabNote>
  </div>;
}
