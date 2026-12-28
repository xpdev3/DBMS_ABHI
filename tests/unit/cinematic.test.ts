import { describe, expect, it } from 'vitest';
import { allLessons } from '../../src/data/curriculum';
import { getChapterScene, homepageScenes, isGeneratedLessonScene } from '../../src/components/cinematic/scenes';

describe('cinematic teaching scenes', () => {
  it('provides six complete, uniquely identified homepage scenes', () => {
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

  it('provides a complete plate for every real lesson and rejects unknown IDs', () => {
    const scenes = allLessons.map((lesson) => getChapterScene(lesson.id));
    expect(scenes).toHaveLength(79);
    expect(new Set(scenes.map((scene) => scene?.id)).size).toBe(79);
    for (const [index, scene] of scenes.entries()) {
      const lesson = allLessons[index];
      expect(scene, lesson.id).toBeDefined();
      expect(scene?.steps, lesson.id).toHaveLength(3);
      expect(scene?.href.startsWith('/'), lesson.id).toBe(true);
      expect(isGeneratedLessonScene(scene!), lesson.id).toBe(lesson.id !== 'm01-l04' && lesson.id !== 'm09-l02' && lesson.id !== 'm10-l01' && lesson.id !== 'm07-l03' && lesson.id !== 'm11-l01' && lesson.id !== 'm14-l01');
    }
    expect(getChapterScene('m01-l01')?.id).toBe('lesson-m01-l01');
    expect(getChapterScene('m09-l02')?.id).toBe('indexing');
    expect(getChapterScene('not-a-lesson')).toBeUndefined();
  });
});
