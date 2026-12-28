import { glossary, type GlossaryTerm } from '../data/glossary';
import { glossaryAliases } from '../data/lessonGlossary';

export interface GlossaryTextPart {
  text: string;
  term?: GlossaryTerm;
}

function isWordCharacter(character: string | undefined) {
  return Boolean(character && /[a-z0-9]/i.test(character));
}

/** Find chapter-local definitions first, then relevant cross-chapter terms. */
export function getInlineGlossaryTerms(text: string, moduleId?: string): GlossaryTerm[] {
  const lower = text.toLowerCase();
  const matches = (candidates: GlossaryTerm[]) => candidates.filter((term) => {
    const aliases = [term.term.toLowerCase(), ...(glossaryAliases[term.term] ?? [])];
    return aliases.some((alias) => lower.includes(alias));
  });
  const local = moduleId ? matches(glossary.filter((term) => term.module === moduleId)) : [];
  return (local.length > 0 ? local : matches(glossary)).slice(0, 8);
}

/**
 * Split prose into plain text and glossary links. Longest aliases win at the
 * same position; overlapping matches are discarded so no nested links appear.
 */
export function segmentGlossaryText(text: string, terms: GlossaryTerm[]): GlossaryTextPart[] {
  if (terms.length === 0 || text.length === 0) return [{ text }];
  const lower = text.toLowerCase();
  const candidates: { start: number; end: number; term: GlossaryTerm }[] = [];
  for (const term of terms) {
    const aliases = [term.term, ...(glossaryAliases[term.term] ?? [])]
      .filter(Boolean)
      .sort((a, b) => b.length - a.length);
    for (const alias of aliases) {
      const needle = alias.toLowerCase();
      let from = 0;
      while (from <= lower.length - needle.length) {
        const start = lower.indexOf(needle, from);
        if (start < 0) break;
        const end = start + needle.length;
        const before = lower[start - 1];
        const after = lower[end];
        const startsWord = /^[a-z0-9]/i.test(alias);
        const endsWord = /[a-z0-9]$/i.test(alias);
        if ((!startsWord || !isWordCharacter(before)) && (!endsWord || !isWordCharacter(after))) {
          candidates.push({ start, end, term });
        }
        from = start + Math.max(1, needle.length);
      }
    }
  }
  candidates.sort((a, b) => a.start - b.start || (b.end - b.start) - (a.end - a.start));
  const parts: GlossaryTextPart[] = [];
  let cursor = 0;
  for (const candidate of candidates) {
    if (candidate.start < cursor) continue;
    if (candidate.start > cursor) parts.push({ text: text.slice(cursor, candidate.start) });
    parts.push({ text: text.slice(candidate.start, candidate.end), term: candidate.term });
    cursor = candidate.end;
  }
  if (cursor < text.length) parts.push({ text: text.slice(cursor) });
  return parts.length > 0 ? parts : [{ text }];
}
