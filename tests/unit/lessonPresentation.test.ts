import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import LessonFigure from '../../src/components/LessonFigure';
import LessonStudyAid from '../../src/components/LessonStudyAid';
import { chapterStories } from '../../src/data/chapterStories';
import { allLessons, modules } from '../../src/data/curriculum';
import { lessonGuides } from '../../src/data/guides';

describe('chapter and lesson presentation', () => {
  it('has an original chapter book and cover for every module', () => {
    expect(Object.keys(chapterStories).sort()).toEqual(modules.map((module) => module.id).sort());
    for (const module of modules) {
      const story = chapterStories[module.id];
      expect(story.introduction.length, module.id).toBeGreaterThan(0);
      expect(story.question, module.id).toBeTruthy();
      expect(story.exercise, module.id).toBeTruthy();
      expect(story.conclusion, module.id).toBeTruthy();
      expect(story.references.length, module.id).toBeGreaterThan(0);
      const cover = join(process.cwd(), 'public/images/chapters', `${module.id}.svg`);
      expect(existsSync(cover), module.id).toBe(true);
      expect(readFileSync(cover, 'utf8'), module.id).toContain('<svg');
    }
  });

  it('renders a numbered figure and a read-only study aid for every lesson', () => {
    expect(allLessons).toHaveLength(79);
    for (const lesson of allLessons) {
      const guide = lessonGuides[lesson.id];
      const figure = renderToStaticMarkup(createElement(LessonFigure, { guide, lessonId: lesson.id }));
      expect(figure, lesson.id).toContain('lesson-figure');
      expect(figure, lesson.id).toContain('Figure 01');
      expect(figure, lesson.id).toContain('aria-describedby');
      const aid = renderToStaticMarkup(createElement(LessonStudyAid, { lessonId: lesson.id }));
      expect(aid, lesson.id).toContain('lesson-study-aid');
      expect(aid, lesson.id).toContain('Formal lens');
      expect(aid, lesson.id).toContain('READ ONLY');
      expect(aid, lesson.id).toContain(`/playground?dataset=`);
    }
  });
});
