import { useState } from 'react';
import type { LessonGuide, LessonArchetype } from '../data/lessonTypes';
import { getLab } from '../data/labs';
import { guideSources } from '../data/guideSources';
import SaveSelectionButton from './SaveSelectionButton';
import { Button } from './ui/button';
import { chapterStories } from '../data/chapterStories';
import { getLessonDerivation } from '../data/lessonDerivations';
import LessonMathPanel from './LessonMathPanel';
import InlineGlossary from './InlineGlossary';

interface Props {
  guide: LessonGuide;
  lessonId: string;
  moduleId: string;
}

const archetypeLabels: Record<LessonArchetype, string> = {
  incident: 'Incident lab',
  construction: 'Build & verify',
  comparison: 'Compare & decide',
  proof: 'Prove it',
  discovery: 'Discover the mechanism',
  case: 'Case study',
};

const mechanismTitles: Record<LessonArchetype, string> = {
  incident: 'Reconstruct what happened.',
  construction: 'Build the mechanism, then test it.',
  comparison: 'Make the trade-off explicit.',
  proof: 'Follow the proof.',
  discovery: 'Inspect the mechanism.',
  case: 'Decide from the case.',
};

const storyMapTitles: Record<LessonArchetype, string> = {
  incident: 'Trace the evidence',
  construction: 'Follow the construction',
  comparison: 'Compare the options',
  proof: 'Follow the reasoning',
  discovery: 'Trace the discovery',
  case: 'Walk through the case',
};

const solvedTitles: Record<LessonArchetype, string> = {
  incident: 'Reconstruct the incident',
  construction: 'Verify the construction',
  comparison: 'Decide with evidence',
  proof: 'Complete the proof',
  discovery: 'Test the discovery',
  case: 'Resolve the case',
};

const storyLabels: Record<LessonArchetype, string[]> = {
  incident: ['Incident', 'Evidence', 'Mechanism', 'Resolution'],
  construction: ['Brief', 'Construction', 'Verification', 'Result'],
  comparison: ['Option A', 'Option B', 'Decision rule', 'Application'],
  proof: ['Given', 'Reasoning', 'Result', 'Exam connection'],
  discovery: ['Observation', 'Question', 'Mechanism', 'Discovery'],
  case: ['Case', 'Constraint', 'Analysis', 'Decision'],
};

export default function LessonGuideExperience({ guide, lessonId, moduleId }: Props) {
  const [visibleSteps, setVisibleSteps] = useState(1);
  const complete = visibleSteps >= guide.solved.steps.length;
  const lab = guide.labId ? getLab(guide.labId) : undefined;
  const sources = guide.sources ?? guideSources[lessonId] ?? [];
  const chapterReferences = chapterStories[moduleId]?.references ?? [];
  const references = [
    ...sources,
    ...chapterReferences.filter((reference) => reference.url && !sources.some((source) => source.url === reference.url)),
  ];
  const labels = storyLabels[guide.archetype];
  // The map explains the mechanism rather than repeating the analogy title or
  // the guiding question already shown above it.
  const story = [guide.hook, guide.analogy.text, guide.idea, guide.realWorld];
  // Preserve an authored mathematical foundation when present; otherwise use
  // the lesson's concrete derivation without mutating the authored guide.
  const math = guide.math ?? getLessonDerivation(lessonId);

  return (
    <div className={`guide-experience guide-archetype-${guide.archetype}`}>
      <section className="guide-story" aria-label="Lesson scenario">
        <span className="eyebrow">{archetypeLabels[guide.archetype]} · {lessonId}</span>
        <blockquote>{guide.hook}</blockquote>
        <p className="guide-question"><strong>Guiding question</strong><InlineGlossary text={guide.question} moduleId={moduleId} /></p>
      </section>

      <section className="guide-mechanism" aria-label="Core mechanism and analogy">
        <div>
          <span className="eyebrow">Core mechanism</span>
          <h2>{mechanismTitles[guide.archetype]}</h2>
          <p><InlineGlossary text={guide.idea} moduleId={moduleId} /></p>
        </div>
        <aside className="guide-analogy">
          <span className="eyebrow">Analogy</span>
          <h3>{guide.analogy.title}</h3>
          <p><InlineGlossary text={guide.analogy.text} moduleId={moduleId} /></p>
        </aside>
      </section>

      <section className="guide-storymap" aria-label="Reasoning map">
        <div className="lesson-panel-heading"><span className="eyebrow">Reasoning map</span><h2>{storyMapTitles[guide.archetype]}</h2></div>
        <ol>
          {story.map((text, index) => (
            <li key={`${labels[index]}-${index}`}>
              <span className="guide-story-number">{String(index + 1).padStart(2, '0')}</span>
              <div><strong>{labels[index]}</strong><p><InlineGlossary text={text} moduleId={moduleId} /></p></div>
            </li>
          ))}
        </ol>
      </section>

      {math && <LessonMathPanel math={math} />}

      {guide.comparison && (
        <section className="guide-comparison" aria-label={`${guide.comparison.leftTitle} compared with ${guide.comparison.rightTitle}`}>
          <span className="eyebrow">Side-by-side comparison</span>
          <h2>{guide.comparison.leftTitle} <span aria-hidden="true">×</span> {guide.comparison.rightTitle}</h2>
          <div className="table-wrap" role="region" aria-label="Comparison table" tabIndex={0}>
            <table>
              <thead><tr><th scope="col">Dimension</th><th scope="col">{guide.comparison.leftTitle}</th><th scope="col">{guide.comparison.rightTitle}</th></tr></thead>
              <tbody>{guide.comparison.rows.map((row) => <tr key={row.label}><th scope="row">{row.label}</th><td>{row.left}</td><td>{row.right}</td></tr>)}</tbody>
            </table>
          </div>
        </section>
      )}

      <section className="guide-solved" aria-label="Solved problem">
        <div className="lesson-panel-heading"><span className="eyebrow">Solved problem · try before revealing</span><h2>{solvedTitles[guide.archetype]}</h2></div>
        <p className="guide-solved-prompt">{guide.solved.prompt}</p>
        <ol className="guide-solved-steps" aria-live="polite">
          {guide.solved.steps.slice(0, visibleSteps).map((step, index) => (
            <li key={`${index}-${step}`}><span>{index + 1}</span><p>{step}</p></li>
          ))}
        </ol>
        {complete && <div className="guide-solved-answer"><strong>Answer</strong><p>{guide.solved.answer}</p></div>}
        <div className="button-row lesson-panel-actions">
          {complete ? (
            <Button type="button" variant="outline" className="button button-secondary button-small" onClick={() => setVisibleSteps(1)}>Replay problem</Button>
          ) : (
            <Button type="button" variant="default" className="button button-primary button-small" onClick={() => setVisibleSteps((current) => current + 1)}>Reveal next step <span aria-hidden="true">→</span></Button>
          )}
          <span className="faint">{visibleSteps}/{guide.solved.steps.length} steps</span>
        </div>
      </section>

      <div className="guide-notes">
        <section><span className="eyebrow">In the real world</span><p><InlineGlossary text={guide.realWorld} moduleId={moduleId} /></p></section>
        <section className="guide-misconception"><span className="eyebrow">Misconception to avoid</span><p><InlineGlossary text={guide.misconception} moduleId={moduleId} /></p></section>
      </div>

      <section className="guide-exam">
        <span className="eyebrow">University · GATE · interview prompt</span>
        <p>{guide.exam}</p>
        {references.length > 0 && <><span className="field-label">References & further reading</span><ul>{references.map((source) => <li key={source.url ?? source.title}>{source.url ? <a href={source.url} target="_blank" rel="noreferrer">{source.title} <span aria-hidden="true">↗</span></a> : source.title}</li>)}</ul></>}
      </section>

      <section className="lesson-summary" aria-label="Lesson summary"><span className="eyebrow">Chapter summary</span><p>{guide.summary}</p></section>

      <div className="guide-footer">
        {lab && <a className="button button-small button-primary" href={`/labs/${lab.id}`}>Open {lab.title} <span aria-hidden="true">→</span></a>}
        <a className="button button-small button-secondary" href={`/practice?module=${moduleId}&lesson=${lessonId}`}>Practice {moduleId.toUpperCase()}</a>
        <a className="text-link" href="/reference">Source notes</a>
        <SaveSelectionButton lessonId={lessonId} />
      </div>
    </div>
  );
}
