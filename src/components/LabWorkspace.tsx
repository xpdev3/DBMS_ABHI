import type { Lab } from '../data/labs';
import { allLessons } from '../data/curriculum';
import FdLab from './labs/FdLab';
import BPlusTreeLab from './labs/BPlusTreeLab';
import ScheduleLab from './labs/ScheduleLab';
import ArchitectureExplorer from './labs/ArchitectureExplorer';
import AdditionalLab from './labs/AdditionalLab';

const additionalLabIds = new Set([
  'lab-er-builder', 'lab-rel-algebra', 'lab-sql-flow', 'lab-join-animator', 'lab-normalization', 'lab-hashing',
  'lab-tx-timeline', 'lab-isolation-anomalies', 'lab-locking-deadlock', 'lab-mvcc', 'lab-aries-wal', 'lab-query-plan',
  'lab-index-bench', 'lab-storage-engine', 'lab-rep-shard', 'lab-distributed-cap',
]);

export default function LabWorkspace({ lab }: { lab: Lab }) {
  const relatedLesson = allLessons.find((lesson) => lesson.module === lab.module);
  return (
    <div className="stack" style={{ gap: 22 }}>
      <div className="row wrap"><span className={`badge ${lab.interactive ? 'badge-green' : 'badge-amber'}`}>{lab.interactive ? 'INTERACTIVE' : 'LAB BLUEPRINT'}</span><span className="badge">PEDAGOGICAL SIMULATION</span><span className="badge">LAB {String(lab.number).padStart(2, '0')}</span></div>
      {lab.id === 'lab-fd-closure' && <FdLab />}
      {lab.id === 'lab-bplustree' && <BPlusTreeLab />}
      {lab.id === 'lab-serializability' && <ScheduleLab />}
      {lab.id === 'lab-dbms-architecture' && <ArchitectureExplorer />}
      {additionalLabIds.has(lab.id) && <AdditionalLab labId={lab.id} />}
      {!lab.interactive && !additionalLabIds.has(lab.id) && <div className="callout callout-amber"><strong>This route preserves the lab specification.</strong><p className="muted" style={{ marginTop: 6 }}>The deterministic engine and full controls for this laboratory are planned for a later implementation phase. The related lesson and research notes are available now.</p></div>}
      <div className="grid grid-2">
        <div className="card card-pad"><span className="eyebrow">Educational purpose</span><p className="muted" style={{ marginTop: 10 }}>{lab.description}</p><span className="badge">{lab.engine}</span></div>
        <div className="card card-pad"><span className="eyebrow">Continue learning</span><h3 style={{ marginTop: 10 }}>{relatedLesson?.title ?? lab.title}</h3><p className="muted">Open the related curriculum lesson or return to the lab directory.</p><div className="button-row">{relatedLesson && <a className="button button-small button-primary" href={`/learn/${relatedLesson.module}/${relatedLesson.id}`}>Open lesson</a>}<a className="button button-small button-secondary" href="/labs">All labs</a></div></div>
      </div>
    </div>
  );
}
