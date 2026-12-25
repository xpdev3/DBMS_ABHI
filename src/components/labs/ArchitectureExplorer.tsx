import { useState } from 'react';

const stages = [
  { name: 'Client / transport', artifact: 'SQL text + connection', description: 'The application sends a query to the database engine.', module: 'm01' },
  { name: 'Parser', artifact: 'Abstract syntax tree', description: 'The SQL string is checked and converted into a structured representation.', module: 'm01' },
  { name: 'Binder / catalog', artifact: 'Bound logical plan', description: 'Names are resolved against tables, columns, and constraints.', module: 'm03' },
  { name: 'Optimizer', artifact: 'Physical plan', description: 'The engine chooses access methods and a join/order strategy using catalog statistics.', module: 'm10' },
  { name: 'Executor', artifact: 'Tuples / row stream', description: 'Operators consume and produce rows according to the physical plan.', module: 'm10' },
  { name: 'Buffer pool', artifact: 'Pinned page frame', description: 'Frequently needed pages stay in memory; dirty pages may need to be written back.', module: 'm08' },
  { name: 'Access method', artifact: 'B+ tree / heap page', description: 'The storage engine locates the requested records or pages.', module: 'm09' },
  { name: 'Disk / WAL', artifact: 'Durable bytes + log records', description: 'Changes are logged before data pages are made durable for recovery.', module: 'm12' },
];

export default function ArchitectureExplorer() {
  const [step, setStep] = useState(0);
  const active = stages[step];
  return (
    <div className="lab-workspace architecture-explorer">
      <div className="architecture-steps" aria-label="DBMS architecture stages">
        {stages.map((stage, index) => <button type="button" key={stage.name} className={index === step ? 'is-active' : index < step ? 'is-past' : ''} onClick={() => setStep(index)}><span>{String(index + 1).padStart(2, '0')}</span><strong>{stage.name}</strong></button>)}
      </div>
      <div className="card-soft architecture-detail" aria-live="polite">
        <span className="eyebrow">Step {step + 1} of {stages.length}</span><h3>{active.name}</h3><p>{active.description}</p><code>{active.artifact}</code><a className="text-link" href={`/learn/${active.module}/${active.module}-l01`}>Open related lesson →</a>
      </div>
      <div className="button-row"><button type="button" className="button button-secondary button-small" onClick={() => setStep((current) => Math.max(0, current - 1))} disabled={step === 0}>← Back</button><button type="button" className="button button-primary button-small" onClick={() => setStep((current) => Math.min(stages.length - 1, current + 1))} disabled={step === stages.length - 1}>Next stage →</button><button type="button" className="button button-secondary button-small" onClick={() => setStep(0)}>Reset</button></div>
    </div>
  );
}
