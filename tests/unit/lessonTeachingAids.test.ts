import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import LessonFigure from '../../src/components/LessonFigure';
import LessonGlossary from '../../src/components/LessonGlossary';
import LessonMathPanel from '../../src/components/LessonMathPanel';
import GlossarySearch from '../../src/components/GlossarySearch';
import { allLessons } from '../../src/data/curriculum';
import { glossary, glossarySlug } from '../../src/data/glossary';
import { lessonGuides } from '../../src/data/guides';
import { getLessonDerivation, lessonDerivations } from '../../src/data/lessonDerivations';
import { getLessonGlossaryTerms } from '../../src/data/lessonGlossary';

describe('lesson teaching aids', () => {
  it('covers every lesson with a concrete derivation and a figure expression', () => {
    expect(Object.keys(lessonDerivations).sort()).toEqual(allLessons.map((lesson) => lesson.id).sort());
    for (const lesson of allLessons) {
      const derivation = getLessonDerivation(lesson.id);
      expect(derivation, lesson.id).toBeDefined();
      expect(derivation?.title, lesson.id).toBeTruthy();
      expect(derivation?.expression, lesson.id).toBeTruthy();
      expect(derivation?.steps.length, lesson.id).toBeGreaterThan(0);
      const panel = renderToStaticMarkup(createElement(LessonMathPanel, { math: derivation! }));
      expect(panel, lesson.id).toContain('data-lesson-derivation');
      expect(panel, lesson.id).toContain('Worked derivation');
      const figure = renderToStaticMarkup(createElement(LessonFigure, { guide: lessonGuides[lesson.id], lessonId: lesson.id }));
      expect(figure, lesson.id).toContain('<code');
    }
  });

  it('provides lesson glossary deep links and stable glossary anchors', () => {
    const search = renderToStaticMarkup(createElement(GlossarySearch));
    expect(new Set(glossary.map((term) => glossarySlug(term.term))).size).toBe(glossary.length);
    for (const term of glossary) expect(search).toContain(`id="${glossarySlug(term.term)}"`);

    for (const lesson of allLessons) {
      const terms = getLessonGlossaryTerms(lesson.id, lesson.module);
      expect(terms.length, lesson.id).toBeGreaterThan(0);
      expect(terms.every((term) => term.module === lesson.module), lesson.id).toBe(true);
      const card = renderToStaticMarkup(createElement(LessonGlossary, { lessonId: lesson.id, moduleId: lesson.module }));
      expect(card, lesson.id).toContain('lesson-glossary-card');
      for (const term of terms) expect(card, lesson.id).toContain(`href="/glossary#${glossarySlug(term.term)}"`);
    }
  });
});
