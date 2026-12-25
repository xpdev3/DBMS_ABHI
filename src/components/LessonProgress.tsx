import { useEffect, useState } from 'react';

export default function LessonProgress({ lessonId }: { lessonId: string }) {
  const [complete, setComplete] = useState(false);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem('dbms-lesson-progress') || '{}') as Record<string, boolean>;
    setComplete(Boolean(saved[lessonId]));
  }, [lessonId]);

  const toggle = () => {
    const saved = JSON.parse(localStorage.getItem('dbms-lesson-progress') || '{}') as Record<string, boolean>;
    const next = { ...saved, [lessonId]: !complete };
    localStorage.setItem('dbms-lesson-progress', JSON.stringify(next));
    setComplete(!complete);
  };

  return (
    <button type="button" className={`button button-small ${complete ? 'button-primary' : 'button-secondary'}`} onClick={toggle} aria-pressed={complete}>
      {complete ? '✓ Completed' : 'Mark as complete'}
    </button>
  );
}
