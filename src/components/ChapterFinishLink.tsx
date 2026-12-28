import { useEffect, useState } from 'react';
import { readSnapshot } from '../lib/learnerStore';

interface ChapterLesson {
  id: string;
  title: string;
}

export default function ChapterFinishLink({ moduleId, lessons }: { moduleId: string; lessons: ChapterLesson[] }) {
  const [target, setTarget] = useState(lessons[0]?.id ?? '');
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    const progress = readSnapshot().lessonProgress;
    const next = lessons.find((lesson) => !progress[lesson.id]);
    setTarget(next?.id ?? lessons.at(-1)?.id ?? '');
    setComplete(!next);
  }, [lessons]);

  if (!target) return null;
  const targetLesson = lessons.find((lesson) => lesson.id === target);
  return <a className="text-link" href={`/learn/${moduleId}/${target}`} title={targetLesson?.title}>{complete ? 'Review the chapter →' : 'Finish the chapter →'}</a>;
}
