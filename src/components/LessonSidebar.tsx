import { useEffect, useState } from 'react';
import { readSnapshot } from '../lib/learnerStore';

interface LessonLink {
  id: string;
  title: string;
}

export default function LessonSidebar({ moduleId, moduleTitle, lessons, currentLessonId }: { moduleId: string; moduleTitle: string; lessons: LessonLink[]; currentLessonId: string }) {
  const [completed, setCompleted] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const refresh = () => setCompleted(readSnapshot().lessonProgress);
    refresh();
    window.addEventListener('dbms:lesson-progress', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('dbms:lesson-progress', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  return <aside className="lesson-sidebar">
    <details open>
      <summary>{moduleId.toUpperCase()} · {lessons.length} lessons</summary>
      <nav aria-label={`${moduleTitle} lessons`}>
        {lessons.map((item) => {
          const isComplete = Boolean(completed[item.id]);
          return <a href={`/learn/${moduleId}/${item.id}`} aria-current={item.id === currentLessonId ? 'page' : undefined} aria-label={`${item.id} · ${item.title} — ${isComplete ? 'completed' : 'not completed'}`} className={isComplete ? 'is-complete' : undefined} key={item.id}>
            <span aria-hidden="true">{item.id} · {item.title}</span>
            <span className="lesson-completion-check" aria-hidden="true">{isComplete ? '✓' : ''}</span>
          </a>;
        })}
      </nav>
    </details>
  </aside>;
}
