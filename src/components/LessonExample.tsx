import { useState } from 'react';
import type { LessonExample as LessonExampleData } from '../data/lessonTypes';

interface Props {
  example: LessonExampleData;
}

export default function LessonExample({ example }: Props) {
  const [visibleSteps, setVisibleSteps] = useState(Math.min(1, example.steps.length));
  const complete = visibleSteps >= example.steps.length;

  return (
    <section className="lesson-example" aria-label={example.title}>
      <div className="lesson-panel-heading">
        <span className="eyebrow">Worked example</span>
        <h2>{example.title}</h2>
      </div>
      <p className="lesson-example-scenario">{example.scenario}</p>
      <ol className="lesson-example-steps" aria-live="polite">
        {example.steps.slice(0, visibleSteps).map((step, index) => (
          <li key={`${index}-${step}`}>
            <span className="lesson-example-number">{index + 1}</span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
      {complete && <div className="lesson-example-answer"><strong>Result</strong><p>{example.answer}</p></div>}
      <div className="button-row lesson-panel-actions">
        {complete ? (
          <button type="button" className="button button-secondary button-small" onClick={() => setVisibleSteps(1)}>Replay example</button>
        ) : (
          <button type="button" className="button button-primary button-small" onClick={() => setVisibleSteps((current) => current + 1)}>Next step <span aria-hidden="true">→</span></button>
        )}
        <span className="faint">{visibleSteps}/{example.steps.length} steps</span>
      </div>
    </section>
  );
}
