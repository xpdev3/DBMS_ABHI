import { useEffect, useMemo, useState } from 'react';
import { modules } from '../data/curriculum';
import { projects } from '../data/projects';

type Attempt = { questionId: string; correct: boolean; attemptedAt: string };

function readJson<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) || JSON.stringify(fallback)) as T;
  } catch {
    return fallback;
  }
}

export default function LearningDashboard() {
  const [lessonProgress, setLessonProgress] = useState<Record<string, boolean>>({});
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [projectProgress, setProjectProgress] = useState<Record<string, string[]>>({});

  useEffect(() => {
    setLessonProgress(readJson('dbms-lesson-progress', {}));
    setAttempts(readJson('dbms-question-attempts', []));
    setProjectProgress(readJson('dbms-project-milestones', {}));
  }, []);

  const completedLessons = Object.values(lessonProgress).filter(Boolean).length;
  const correct = attempts.filter((attempt) => attempt.correct).length;
  const accuracy = attempts.length ? Math.round((correct / attempts.length) * 100) : 0;
  const completedMilestones = Object.values(projectProgress).reduce((total, items) => total + items.length, 0);
  const moduleRows = useMemo(() => modules.map((module) => {
    const completed = module.lessons.filter((lesson) => lessonProgress[lesson.id]).length;
    return { ...module, completed, percent: Math.round((completed / module.lessons.length) * 100) };
  }), [lessonProgress]);

  const exportProgress = () => {
    const data = { exportedAt: new Date().toISOString(), lessonProgress, attempts, projectProgress };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'dbms-universe-progress.json';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="stack" style={{ gap: 22 }}>
      <div className="practice-stats"><div><strong>{completedLessons}</strong><span>lessons completed</span></div><div><strong>{accuracy}%</strong><span>question accuracy</span></div><div><strong>{completedMilestones}</strong><span>project milestones</span></div><div><strong>{projects.length}</strong><span>project paths</span></div></div>
      <div className="row-between wrap"><div><span className="eyebrow">Your learning map</span><h2 style={{ marginTop: 8 }}>Module progress</h2></div><button type="button" className="button button-secondary button-small" onClick={exportProgress}>Export progress JSON</button></div>
      <div className="dashboard-grid">{moduleRows.map((module) => <a className="dashboard-module" href={`/atlas#${module.id}`} key={module.id}><div className="row-between"><span className="mono">{module.id.toUpperCase()}</span><span className="mono">{module.percent}%</span></div><h3>{module.title}</h3><div className="progress-track"><span style={{ width: `${module.percent}%` }} /></div><span className="faint">{module.completed}/{module.lessons.length} lessons</span></a>)}</div>
      <div className="grid grid-2"><div className="card card-pad"><span className="eyebrow">Recent practice</span><h3 style={{ marginTop: 10 }}>Attempt history</h3>{attempts.length === 0 ? <p className="muted">Complete a practice question to start your history.</p> : <div className="stack">{[...attempts].reverse().slice(0, 5).map((attempt, index) => <div className="row-between" key={index}><span className="mono faint">{attempt.questionId}</span><span className={`badge ${attempt.correct ? 'badge-green' : 'badge-amber'}`}>{attempt.correct ? 'Correct' : 'Review'}</span></div>)}</div>}<a className="text-link" href="/practice" style={{ display: 'inline-block', marginTop: 16 }}>Open practice center →</a></div><div className="card card-pad"><span className="eyebrow">Keep moving</span><h3 style={{ marginTop: 10 }}>Your next best action</h3><p className="muted">Pick an incomplete module, do one focused lab, and mark a lesson complete. Small loops beat passive browsing.</p><div className="button-row"><a className="button button-primary button-small" href="/atlas">Choose a module</a><a className="button button-secondary button-small" href="/labs">Open a lab</a></div></div></div>
      <p className="faint" style={{ fontSize: 12 }}>Dashboard data is stored locally in this browser. Export a JSON copy to keep a backup.</p>
    </div>
  );
}
