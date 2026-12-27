import { allLessons } from './curriculum';
import { lessonGuides } from './guides';
import type { Question, QuestionTrack } from './questions';

function trackFor(module: string): QuestionTrack {
  if (['m07', 'm09', 'm11', 'm12', 'm14'].includes(module)) return 'GATE';
  if (['m05', 'm06', 'm08', 'm10'].includes(module)) return 'PRACTICAL';
  return 'UNIVERSITY';
}

function difficultyFor(module: string): Question['difficulty'] {
  const number = Number(module.slice(1));
  if (number <= 4) return 'Easy';
  if (number <= 10) return 'Medium';
  return 'Hard';
}

/** A complete open-response practice path, with one authored problem per lesson. */
export const guideQuestions: Question[] = allLessons.flatMap((lesson) => {
  const guide = lessonGuides[lesson.id];
  if (!guide) return [];
  return [{
    id: `q-guide-${lesson.id}`,
    type: 'Concept',
    module: lesson.module,
    lessonId: lesson.id,
    difficulty: difficultyFor(lesson.module),
    track: trackFor(lesson.module),
    prompt: `${guide.solved.prompt}\n\nGuiding question: ${guide.question}`,
    answer: guide.solved.answer,
    solution: `${guide.idea}\n\n${guide.solved.steps.map((step, index) => `${index + 1}. ${step}`).join('\n')}`,
    misconception: guide.misconception,
  }];
});
