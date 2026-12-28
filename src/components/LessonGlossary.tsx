import { getLessonGlossaryTerms } from '../data/lessonGlossary';
import { glossarySlug } from '../data/glossary';

interface Props {
  lessonId: string;
  moduleId: string;
}

/** Compact lesson-level access to definitions and stable glossary anchors. */
export default function LessonGlossary({ lessonId, moduleId }: Props) {
  const terms = getLessonGlossaryTerms(lessonId, moduleId);
  return (
    <div className="toolkit-card lesson-glossary-card">
      <span className="eyebrow">Lesson glossary</span>
      <h3>Key terms</h3>
      {terms.length > 0 ? (
        <ul className="lesson-glossary-list">
          {terms.map((term) => (
            <li key={term.term}>
              <a href={`/glossary#${glossarySlug(term.term)}`} title={term.definition}>
                {term.term}{term.symbol && <code>{term.symbol}</code>}
              </a>
            </li>
          ))}
        </ul>
      ) : <p>No chapter-specific terms yet.</p>}
      <a className="text-link" href="/glossary">Search all terms <span aria-hidden="true">→</span></a>
    </div>
  );
}
