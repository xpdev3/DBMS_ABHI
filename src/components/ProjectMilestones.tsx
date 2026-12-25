import { useEffect, useState } from 'react';

export default function ProjectMilestones({ projectId, milestones }: { projectId: string; milestones: string[] }) {
  const [completed, setCompleted] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('dbms-project-milestones') || '{}') as Record<string, string[]>;
      setCompleted(saved[projectId] || []);
    } catch {
      setCompleted([]);
    }
  }, [projectId]);

  const toggle = (milestone: string) => {
    const next = completed.includes(milestone) ? completed.filter((item) => item !== milestone) : [...completed, milestone];
    const saved = JSON.parse(localStorage.getItem('dbms-project-milestones') || '{}') as Record<string, string[]>;
    localStorage.setItem('dbms-project-milestones', JSON.stringify({ ...saved, [projectId]: next }));
    setCompleted(next);
  };

  const progress = Math.round((completed.length / milestones.length) * 100);
  return (
    <div className="milestone-tracker">
      <div className="row-between"><span className="eyebrow">Milestone tracker</span><span className="mono">{completed.length}/{milestones.length} · {progress}%</span></div>
      <div className="progress-track" aria-label={`${progress}% complete`}><span style={{ width: `${progress}%` }} /></div>
      <div className="stack">{milestones.map((milestone, index) => <label className={`milestone ${completed.includes(milestone) ? 'is-complete' : ''}`} key={milestone}><input type="checkbox" checked={completed.includes(milestone)} onChange={() => toggle(milestone)} /><span className="milestone-number">{String(index + 1).padStart(2, '0')}</span><span>{milestone}</span></label>)}</div>
      <p className="faint" style={{ fontSize: 12 }}>Progress is saved locally in this browser.</p>
    </div>
  );
}
