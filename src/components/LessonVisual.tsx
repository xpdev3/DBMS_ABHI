import type { LessonVisual as LessonVisualData } from '../data/lessonTypes';

interface Props {
  visual: LessonVisualData;
}

export default function LessonVisual({ visual }: Props) {
  return (
    <section className="lesson-visual" aria-label={visual.title}>
      <div className="lesson-panel-heading">
        <span className="eyebrow">Concept map</span>
        <h2>{visual.title}</h2>
      </div>
      <ol className="lesson-visual-steps">
        {visual.steps.map((step, index) => (
          <li key={`${index}-${step.label}`}>
            <span className="lesson-visual-number">{index + 1}</span>
            <div><strong>{step.label}</strong><p>{step.detail}</p></div>
            {index < visual.steps.length - 1 && <span className="lesson-visual-connector" aria-hidden="true">→</span>}
          </li>
        ))}
      </ol>
    </section>
  );
}
