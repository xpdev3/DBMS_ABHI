import { useEffect, useState } from 'react';
import { readSnapshot, toggleLesson } from '../lib/learnerStore';

export default function LessonProgress({ lessonId }: { lessonId: string }) {
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    setComplete(Boolean(readSnapshot().lessonProgress[lessonId]));
  }, [lessonId]);

  const toggle = () => {
    const snapshot = toggleLesson(lessonId);
    setComplete(Boolean(snapshot.lessonProgress[lessonId]));
    window.dispatchEvent(new Event('dbms:lesson-progress'));
  };

  return (
    <button type="button" className={`button button-small ${complete ? 'button-primary' : 'button-secondary'}`} onClick={toggle} aria-pressed={complete}>
      {complete ? '✓ Completed' : 'Mark as complete'}
    </button>
  );
}
