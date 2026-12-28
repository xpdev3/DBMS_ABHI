import { glossarySlug } from '../data/glossary';
import { getInlineGlossaryTerms, segmentGlossaryText } from '../lib/glossaryText';

interface Props {
  text: string;
  moduleId?: string;
  className?: string;
}

/** React counterpart for authored guide experiences; no popup JavaScript needed. */
export default function InlineGlossary({ text, moduleId, className = '' }: Props) {
  const terms = getInlineGlossaryTerms(text, moduleId);
  const parts = segmentGlossaryText(text, terms);
  return <span className={className}>{parts.map((part, index) => part.term ? (
    <a className="glossary-inline" href={`/glossary#${glossarySlug(part.term.term)}`} data-glossary-term={part.term.term} key={`${part.term.term}-${index}`}>
      {part.text}<span className="glossary-tooltip" role="tooltip"><strong>{part.term.term}</strong><span>{part.term.definition}</span><small>Open glossary ↗</small></span>
    </a>
  ) : part.text)}</span>;
}
