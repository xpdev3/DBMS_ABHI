import { useId } from 'react';
import type { LessonGuide, LessonArchetype } from '../data/lessonTypes';
import { getLessonDerivation } from '../data/lessonDerivations';

const labels: Record<LessonArchetype, [string, string, string]> = {
  incident: ['Independent copies', 'Conflicting state', 'Coordinated recovery'],
  construction: ['Model the requirement', 'Build the structure', 'Verify the invariants'],
  comparison: ['Option A', 'Option B', 'Choose by workload'],
  proof: ['Given premises', 'Apply the rules', 'Prove the result'],
  discovery: ['Observe behavior', 'Trace mechanism', 'State discovery'],
  case: ['Read context', 'Apply constraint', 'Defend decision'],
};

/** A numbered, responsive visual intuition figure; the cinematic scenes are separate. */
export default function LessonFigure({ guide, lessonId }: { guide: LessonGuide; lessonId: string }) {
  const id = useId().replace(/:/g, '');
  const math = guide.math ?? getLessonDerivation(lessonId);
  const steps = labels[guide.archetype].map((label, index) => {
    if (guide.archetype === 'comparison' && guide.comparison && index < 2) return guide.comparison[index === 0 ? 'leftTitle' : 'rightTitle'];
    if (guide.archetype === 'proof' && index === 2 && math) return math.title;
    return label;
  });
  const titleId = `figure-${id}-title`;
  const descriptionId = `figure-${id}-description`;

  return (
    <figure className={`lesson-figure lesson-figure--${guide.archetype}`} aria-labelledby={titleId} aria-describedby={descriptionId}>
      <div className="lesson-figure-heading">
        <span className="eyebrow">Figure 01 · visual intuition</span>
        <span className="mono">{lessonId.toUpperCase()}</span>
      </div>
      <div className="lesson-figure-canvas">
        <svg viewBox="0 0 800 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <linearGradient id={`${id}-line`} x1="0" x2="1"><stop stopColor="var(--primary)" /><stop offset="1" stopColor="var(--ring)" /></linearGradient>
          </defs>
          <path d="M125 50H670" fill="none" stroke={`url(#${id}-line)`} strokeWidth="2" strokeDasharray="7 9" />
          <path d="M652 40L670 50L652 60" fill="none" stroke="var(--ring)" strokeWidth="2" />
        </svg>
        <div className="lesson-figure-nodes">
          {steps.map((label, index) => <div className="lesson-figure-node" key={`${index}-${label}`}><span>{String(index + 1).padStart(2, '0')}</span><strong>{label}</strong></div>)}
        </div>
      </div>
      <figcaption id={descriptionId}>
        <span id={titleId} className="sr-only">Numbered visual explanation for {lessonId}</span>
        <p>{guide.analogy.text}</p>
        {math && <code tabIndex={0}>{math.expression}</code>}
      </figcaption>
    </figure>
  );
}
