import { getLessonStudyAid } from '../data/lessonStudyAids';
import { getDataset } from '../data/datasets';
import { Button } from './ui/button';

export default function LessonStudyAid({ lessonId }: { lessonId: string }) {
  const aid = getLessonStudyAid(lessonId);
  if (!aid) return null;
  const dataset = getDataset(aid.sql.dataset);

  return (
    <section className="lesson-study-aid" aria-label="Formal lens and worked SQL example">
      <div className="formal-lens">
        <span className="eyebrow">Formal lens</span>
        <code>{aid.formal}</code>
      </div>
      <div className="worked-sql">
        <div className="worked-sql-heading">
          <div><span className="eyebrow">Worked SQL example</span><h3>{dataset?.name ?? aid.sql.dataset} · annotated query</h3></div>
          <span className="badge">READ ONLY</span>
        </div>
        <div className="code-window">
          <div className="code-window-bar"><span>{aid.sql.dataset}.sql</span><span>SQLite</span></div>
          <pre tabIndex={0}><code>{aid.sql.query}</code></pre>
        </div>
        <p>{aid.sql.note}</p>
        <Button asChild variant="outline" size="sm" className="button button-secondary button-small">
          <a href={`/playground?dataset=${aid.sql.dataset}`}>Open {dataset?.name ?? 'dataset'} in playground <span aria-hidden="true">→</span></a>
        </Button>
      </div>
    </section>
  );
}
