import { useEffect, useState } from 'react';
import { readSnapshot, toggleProjectMilestone } from '../lib/learnerStore';

export default function ProjectMilestones({ projectId, milestones }: { projectId: string; milestones: string[] }) {
  const [completed, setCompleted] = useState<string[]>([]);

  useEffect(() => {
    setCompleted(readSnapshot().projectProgress[projectId] || []);
  }, [projectId]);

  const toggle = (milestone: string) => {
    const snapshot = toggleProjectMilestone(projectId, milestone);
    setCompleted(snapshot.projectProgress[projectId] || []);
  };

  const progress = milestones.length ? Math.round((completed.length / milestones.length) * 100) : 0;
  return (
    <div className="milestone-tracker">
      <div className="row-between"><span className="eyebrow">Milestone tracker</span><span className="mono">{completed.length}/{milestones.length} · {progress}%</span></div>
      <div className="progress-track" role="progressbar" aria-label="Project milestone progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><span style={{ width: `${progress}%` }} /></div>
      <div className="stack">{milestones.map((milestone, index) => <label className={`milestone ${completed.includes(milestone) ? 'is-complete' : ''}`} key={milestone}><input type="checkbox" checked={completed.includes(milestone)} onChange={() => toggle(milestone)} /><span className="milestone-number">{String(index + 1).padStart(2, '0')}</span><span>{milestone}</span></label>)}</div>
      <p className="faint" style={{ fontSize: 12 }}>Progress is saved locally in this browser.</p>
    </div>
  );
}
