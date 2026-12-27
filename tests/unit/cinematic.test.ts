import { describe, expect, it } from 'vitest';
import { allLessons } from '../../src/data/curriculum';
import { getChapterScene, homepageScenes } from '../../src/components/cinematic/scenes';

describe('cinematic teaching scenes', () => {
  it('provides six complete, uniquely identified scenes', () => {
    expect(homepageScenes).toHaveLength(6);
    expect(new Set(homepageScenes.map((scene) => scene.id)).size).toBe(6);
    for (const scene of homepageScenes) {
      expect(scene.steps).toHaveLength(3);
      expect(scene.diagramDescription.length).toBeGreaterThan(20);
      expect(scene.href.startsWith('/')).toBe(true);
      for (const step of scene.steps) {
        expect(step.title.length).toBeGreaterThan(0);
        expect(step.detail.length).toBeGreaterThan(20);
      }
    }
  });

  it('maps chapter plates only to real lessons', () => {
    const lessonIds = ['m01-l04', 'm09-l02', 'm10-l01', 'm07-l03', 'm11-l01', 'm14-l01'];
    for (const lessonId of lessonIds) {
      expect(allLessons.some((lesson) => lesson.id === lessonId)).toBe(true);
      expect(getChapterScene(lessonId)).toBeDefined();
    }
    expect(getChapterScene('m01-l01')).toBeUndefined();
  });
});
