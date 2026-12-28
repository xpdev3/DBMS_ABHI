import { describe, expect, it } from 'vitest';
import { glossary } from '../../src/data/glossary';
import { getInlineGlossaryTerms, segmentGlossaryText } from '../../src/lib/glossaryText';

const term = (name: string) => glossary.find((item) => item.term === name)!;

describe('inline glossary text', () => {
  it('preserves the source text and never creates nested links', () => {
    const source = 'DBMS uses SQL for a database management system.';
    const parts = segmentGlossaryText(source, [term('DBMS'), term('SQL')]);
    expect(parts.map((part) => part.text).join('')).toBe(source);
    expect(parts.filter((part) => part.term).length).toBeGreaterThan(0);
    expect(parts.every((part) => !part.term || !part.text.includes('DBMS uses'))).toBe(true);
  });

  it('does not link an alias inside an unrelated word', () => {
    const parts = segmentGlossaryText('selective query', [term('SQL')]);
    expect(parts.find((part) => part.text === 'selective')?.term).toBeUndefined();
    expect(parts.some((part) => part.term?.term === 'SQL' && part.text === 'query')).toBe(true);
  });

  it('prefers the longest overlapping alias', () => {
    const parts = segmentGlossaryText('B+ tree', [term('B+ tree')]);
    expect(parts).toHaveLength(1);
    expect(parts[0].term?.term).toBe('B+ tree');
    expect(parts[0].text).toBe('B+ tree');
  });

  it('uses chapter-local terms before global fallbacks', () => {
    const terms = getInlineGlossaryTerms('ACID transactions and durability', 'm11');
    expect(terms.map((item) => item.term)).toContain('ACID');
    expect(terms.every((item) => item.module === 'm11')).toBe(true);
  });
});
