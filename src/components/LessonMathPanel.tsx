import type { LessonMath } from '../data/lessonTypes';

/** A static, readable derivation shared by guided lessons and the Module 07 pilot. */
export default function LessonMathPanel({ math }: { math: LessonMath }) {
  return (
    <section className="guide-math lesson-math-panel" aria-label={math.title} data-lesson-derivation>
      <span className="eyebrow">Worked derivation</span>
      <h2>{math.title}</h2>
      <code tabIndex={0}>{math.expression}</code>
      <ol>{math.steps.map((step, index) => <li key={index}>{step}</li>)}</ol>
    </section>
  );
}
