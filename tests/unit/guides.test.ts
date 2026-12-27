import { describe, expect, it } from 'vitest';
import { allLessons } from '../../src/data/curriculum';
import { lessonGuides } from '../../src/data/guides';
import { getLessonContent } from '../../src/data/lessonContent';
import { module07Content } from '../../src/data/module07Content';
import { getLab } from '../../src/data/labs';
import { questions } from '../../src/data/questions';
import { guideSources } from '../../src/data/guideSources';

describe('authored lesson guides', () => {
  it('covers every curriculum lesson exactly once', () => {
    const lessonIds = allLessons.map((lesson) => lesson.id);
    const guideIds = Object.keys(lessonGuides);
    expect(lessonIds).toHaveLength(79);
    expect(guideIds).toHaveLength(79);
    expect(new Set(guideIds).size).toBe(79);
    expect(guideIds.sort()).toEqual(lessonIds.sort());
  });

  it('has complete guide fields and valid laboratory links', () => {
    for (const [lessonId, guide] of Object.entries(lessonGuides)) {
      expect(guide.summary, lessonId).toBeTruthy();
      expect(guide.hook, lessonId).toBeTruthy();
      expect(guide.question, lessonId).toBeTruthy();
      expect(guide.idea, lessonId).toBeTruthy();
      expect(guide.analogy.title, lessonId).toBeTruthy();
      expect(guide.solved.steps.length, lessonId).toBeGreaterThan(0);
      expect(guide.solved.answer, lessonId).toBeTruthy();
      expect(guide.exam, lessonId).toBeTruthy();
      if (guide.comparison) {
        expect(guide.comparison.leftTitle, lessonId).toBeTruthy();
        expect(guide.comparison.rightTitle, lessonId).toBeTruthy();
        expect(guide.comparison.rows.length, lessonId).toBeGreaterThan(0);
        for (const row of guide.comparison.rows) {
          expect(row.label, lessonId).toBeTruthy();
          expect(row.left, lessonId).toBeTruthy();
          expect(row.right, lessonId).toBeTruthy();
        }
      }
      if (guide.labId) expect(getLab(guide.labId), lessonId).toBeDefined();
    }
  });

  it('has guide-specific practice links and valid official references', () => {
    for (const lesson of allLessons) {
      const question = questions.find((item) => item.id === `q-guide-${lesson.id}`);
      expect(question, lesson.id).toBeDefined();
      expect(question?.module, lesson.id).toBe(lesson.module);
      expect(question?.lessonId, lesson.id).toBe(lesson.id);
      const sources = lessonGuides[lesson.id].sources ?? guideSources[lesson.id] ?? [];
      for (const source of sources) {
        expect(() => new URL(source.url), lesson.id).not.toThrow();
        expect(source.title, lesson.id).toBeTruthy();
      }
    }
  });

  it('uses guides outside the pilot and preserves Module 07 content', () => {
    for (const lesson of allLessons) {
      const module = { id: lesson.module, number: Number(lesson.module.slice(1)), title: lesson.module, description: '', tracks: [], prerequisites: [], lessons: [lesson] };
      const content = getLessonContent(lesson, module as never);
      if (lesson.module === 'm07') {
        expect(content).toBe(module07Content[lesson.id]);
        expect(content.guide).toBeUndefined();
      } else {
        expect(content.guide).toBe(lessonGuides[lesson.id]);
        expect(content.provenance).toBe('AUTHORED GUIDE');
      }
    }
  });
});
