import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { allLessons } from '../../src/data/curriculum';
import { emptySnapshot, LEARNER_STORAGE_KEY, LEGACY_KEYS, readSnapshot } from '../../src/lib/learnerStore';

const values = new Map<string, string>();
const storage = {
  getItem: (key: string) => values.get(key) ?? null,
  setItem: (key: string, value: string) => { values.set(key, value); },
  removeItem: (key: string) => { values.delete(key); },
  clear: () => { values.clear(); },
};

function setJson(key: string, value: unknown) {
  values.set(key, JSON.stringify(value));
}

beforeEach(() => {
  values.clear();
  vi.stubGlobal('localStorage', storage);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('learner progress migration and curriculum metadata', () => {
  it.each([
    ['a legacy object', null, { 'm01-l01': true, 'm01-l02': true }],
    ['an empty current snapshot', emptySnapshot(), { 'm01-l01': true, 'm01-l02': true }],
    ['a legacy lesson array', null, ['m01-l01', 'm01-l02']],
  ])('reads %s without hiding completed lessons', (_name, current, legacy) => {
    if (current) setJson(LEARNER_STORAGE_KEY, current);
    setJson(LEGACY_KEYS.lessons, legacy);
    expect(readSnapshot().lessonProgress).toEqual({ 'm01-l01': true, 'm01-l02': true });
  });

  it('keeps current lesson values authoritative during a partial migration', () => {
    setJson(LEARNER_STORAGE_KEY, { ...emptySnapshot(), lessonProgress: { 'm01-l01': false } });
    setJson(LEGACY_KEYS.lessons, { 'm01-l01': true, 'm01-l02': true });
    expect(readSnapshot().lessonProgress).toEqual({ 'm01-l01': false, 'm01-l02': true });
  });

  it('keeps all 79 curriculum summaries authored and free of generator placeholders', () => {
    expect(allLessons).toHaveLength(79);
    for (const lesson of allLessons) {
      expect(lesson.summary, lesson.id).not.toMatch(/^A focused lesson on /);
      expect(lesson.summary.length, lesson.id).toBeGreaterThan(20);
    }
  });
});
