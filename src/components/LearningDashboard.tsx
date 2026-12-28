import { useEffect, useMemo, useState } from 'react';
import { allLessons, modules } from '../data/curriculum';
import { questions } from '../data/questions';
import { exportSnapshot, importSnapshot, moduleMastery, prerequisiteGaps, readSnapshot, type LearnerSnapshot } from '../lib/learnerStore';
import { gradeReviewCard, listDueReviewCards } from '../lib/spacedRepetition';
import type { ReviewCard } from '../lib/learnerStore';
import { readExamResults, type ExamResult } from '../lib/exam';
import { readBookmarks, type LessonBookmark } from '../lib/notes';
import { readRecentQueries } from '../lib/recentQueries';

function formatAttemptDate(value: string | undefined) {
  if (!value) return 'Earlier attempt';
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Earlier attempt' : date.toLocaleString();
}

function downloadJson(text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'dbms-universe-progress.json';
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function LearningDashboard() {
  const [snapshot, setSnapshot] = useState<LearnerSnapshot>({ version: 1, lessonProgress: {}, attempts: [], projectProgress: {}, labProgress: {}, reviewCards: [] });
  const [dueCards, setDueCards] = useState<ReviewCard[]>([]);
  const [examResults, setExamResults] = useState<ExamResult[]>([]);
  const [bookmarks, setBookmarks] = useState<LessonBookmark[]>([]);
  const [recentQueries, setRecentQueries] = useState<string[]>([]);
  const [message, setMessage] = useState('');

  const refreshDue = () => { void listDueReviewCards().then(setDueCards); };

  useEffect(() => {
    const refreshActivity = () => {
      setBookmarks(readBookmarks());
      setRecentQueries(readRecentQueries());
    };
    setSnapshot(readSnapshot());
    setExamResults(readExamResults());
    refreshActivity();
    refreshDue();
    window.addEventListener('storage', refreshActivity);
    return () => window.removeEventListener('storage', refreshActivity);
  }, []);

  const completedLessons = Object.values(snapshot.lessonProgress).filter(Boolean).length;
  const correct = snapshot.attempts.filter((attempt) => attempt.correct).length;
  const accuracy = snapshot.attempts.length ? Math.round((correct / snapshot.attempts.length) * 100) : 0;
  const completedMilestones = Object.values(snapshot.projectProgress).reduce((total, items) => total + items.length, 0);
  const moduleRows = useMemo(() => modules.map((module) => ({ ...module, ...moduleMastery(module, snapshot) })), [snapshot]);
  const gaps = useMemo(() => prerequisiteGaps(modules, snapshot), [snapshot]);
  const recentAttempts = [...snapshot.attempts].reverse();
  const bookmarkedLessons = useMemo(() => bookmarks.flatMap((bookmark, index) => {
    const lesson = allLessons.find((item) => item.id === bookmark.lessonId);
    return lesson ? [{ bookmark, lesson, index }] : [];
  }), [bookmarks]);

  const exportProgress = () => downloadJson(exportSnapshot(snapshot));
  const importProgress = async (file: File | undefined) => {
    if (!file) return;
    try {
      const next = importSnapshot(await file.text());
      setSnapshot(next);
      setMessage('Progress imported successfully.');
      refreshDue();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'The progress file could not be imported.');
    }
  };
  const grade = (card: ReviewCard, rating: 'again' | 'hard' | 'good' | 'easy') => {
    void gradeReviewCard(card, rating).then(() => {
      refreshDue();
      setSnapshot(readSnapshot());
    });
  };

  return (
    <div className="stack" style={{ gap: 22 }}>
      <div className="practice-stats"><div><strong>{completedLessons}</strong><span>{completedLessons === 1 ? 'lesson' : 'lessons'} completed</span></div><div><strong>{accuracy}%</strong><span>question accuracy</span></div><div><strong>{completedMilestones}</strong><span>project milestones</span></div><div><strong>{dueCards.length}</strong><span>reviews due</span></div></div>
      {message && <div className="callout callout-green" role="status">{message}</div>}
      <div className="row-between wrap"><div><span className="eyebrow">Your learning map</span><h2 style={{ marginTop: 8 }}>Module mastery</h2></div><div className="button-row"><label className="button button-secondary button-small file-button">Import progress JSON<input type="file" accept=".json,application/json" onChange={(event) => void importProgress(event.target.files?.[0])} /></label><button type="button" className="button button-secondary button-small" onClick={exportProgress}>Export progress JSON</button></div></div>
      <div className="dashboard-grid">{moduleRows.map((module) => <a className="dashboard-module" href={`/atlas#${module.id}`} key={module.id}><div className="row-between"><span className="mono">{module.id.toUpperCase()}</span><span className="mono">{module.score}% mastery</span></div><h3>{module.title}</h3><div className="progress-track" role="progressbar" aria-label={`${module.id} mastery`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={module.score}><span style={{ width: `${module.score}%` }} /></div><span className="faint">{module.completedLessons}/{module.lessons.length} lessons · {module.assessmentAttempts} attempts · {module.coveredQuestions}/{module.questionTotal} questions covered</span></a>)}</div>

      <div className="grid grid-2 dashboard-activity-grid">
        <section id="bookmarked-lessons" className="card card-pad" aria-labelledby="bookmarked-lessons-heading">
          <div className="row-between wrap"><div><span className="eyebrow">Saved for later</span><h2 id="bookmarked-lessons-heading" style={{ marginTop: 8 }}>Bookmarked lessons</h2></div><span className="badge">{bookmarks.length} saved</span></div>
          {bookmarkedLessons.length === 0 ? <p className="muted dashboard-activity-empty">Bookmark a lesson from any lesson page to keep it here.</p> : <div className="dashboard-activity-list">{bookmarkedLessons.slice(0, 5).map(({ bookmark, lesson, index }) => <a className="dashboard-activity-link" href={`/learn/${lesson.module}/${lesson.id}${bookmark.headingSlug ? `#${bookmark.headingSlug}` : ''}`} key={`${bookmark.id ?? lesson.id}-${index}`}><span><strong>{lesson.title}</strong><small>{lesson.id}{bookmark.headingSlug ? ` · ${bookmark.headingSlug}` : ''}</small></span><span aria-hidden="true">→</span></a>)}</div>}
          <a className="text-link dashboard-activity-footer" href="/notes">Manage bookmarks →</a>
        </section>
        <section id="recent-playground-queries" className="card card-pad" aria-labelledby="recent-playground-queries-heading">
          <div className="row-between wrap"><div><span className="eyebrow">Local SQL activity</span><h2 id="recent-playground-queries-heading" style={{ marginTop: 8 }}>Recent playground queries</h2></div><span className="badge">{recentQueries.length} saved</span></div>
          {recentQueries.length === 0 ? <p className="muted dashboard-activity-empty">Run a query in the playground to see it here.</p> : <div className="dashboard-activity-list">{recentQueries.slice(0, 5).map((query, index) => <div className="dashboard-query-row" key={`${index}-${query}`}><div><code title={query}>{query.split('\n')[0]}</code><span className="faint">{query.split('\n').length} line{query.split('\n').length === 1 ? '' : 's'} · saved locally</span></div><a className="text-link" href="/playground">Open playground →</a></div>)}</div>}
          <a className="text-link dashboard-activity-footer" href="/playground">Run another query →</a>
        </section>
      </div>

      <section id="reviews" className="card card-pad" aria-labelledby="reviews-heading">
        <div className="row-between"><div><span className="eyebrow">FSRS · IndexedDB</span><h2 id="reviews-heading" style={{ marginTop: 8 }}>Spaced repetition</h2></div><span className="badge badge-accent">{dueCards.length} due</span></div>
        {dueCards.length === 0 ? <p className="muted" style={{ marginTop: 12 }}>No cards are due. Missed or checked practice questions will appear here when their next review is due.</p> : <div className="stack" style={{ marginTop: 16 }}>{dueCards.map((card) => {
          const question = questions.find((item) => item.id === card.id);
          return <div className="card card-pad" key={card.id}><div className="row-between wrap"><div><span className="mono faint">{card.id}</span><p>{question?.prompt ?? `Review ${card.module} material`}</p></div><span className="badge">{card.state} · {card.reps} reps</span></div><div className="button-row"><a className="button button-secondary button-small" href={`/practice?question=${card.id}`}>Open question</a>{(['again', 'hard', 'good', 'easy'] as const).map((rating) => <button type="button" className="button button-small button-secondary" key={rating} onClick={() => grade(card, rating)}>{rating[0].toUpperCase() + rating.slice(1)}</button>)}</div></div>;
        })}</div>}
      </section>

      {examResults.length > 0 && <section className="card card-pad"><div className="row-between wrap"><div><span className="eyebrow">Latest examination</span><h2 style={{ marginTop: 8 }}>GATE mock · {examResults.at(-1)?.score}/{examResults.at(-1)?.total}</h2></div><a className="button button-secondary button-small" href="/practice/gate">Retake exam</a></div><p className="muted">Submitted {examResults.at(-1)?.submittedAt ? new Date(examResults.at(-1)!.submittedAt).toLocaleString() : 'recently'} · {examResults.length} saved attempt{examResults.length === 1 ? '' : 's'}.</p><a className="text-link" href="/practice/gate">Review the misconception report →</a></section>}

      {gaps.length > 0 && <section className="card card-pad"><span className="eyebrow">Prerequisite gap detector</span><h2 style={{ marginTop: 8 }}>Targeted refreshers</h2><div className="stack" style={{ marginTop: 12 }}>{gaps.map((gap) => <div className="callout callout-amber" key={`${gap.module}-${gap.prerequisite}`}><strong>{gap.module.toUpperCase()} needs {gap.prerequisite.toUpperCase()}</strong><p>{gap.missed} missed attempt(s) suggest a focused refresher.</p>{gap.lessonId && <a className="text-link" href={`/learn/${gap.prerequisite}/${gap.lessonId}`}>Open the prerequisite lesson →</a>}</div>)}</div></section>}

      <div className="grid grid-2">
        <div className="card card-pad">
          <span className="eyebrow">Recent practice</span><h3 style={{ marginTop: 10 }}>Attempt history</h3>
          {recentAttempts.length === 0 ? <p className="muted">Complete a practice question to start your history.</p> : <>
            <div className="stack">{recentAttempts.slice(0, 5).map((attempt, index) => {
              const question = questions.find((item) => item.id === attempt.questionId);
              return <div className="attempt-history-row" key={`${attempt.questionId}-${attempt.attemptedAt ?? 'legacy'}-${index}`}>
                <div><a className="attempt-history-question" href={`/practice?question=${encodeURIComponent(attempt.questionId)}`}>{question?.prompt ?? attempt.questionId}</a><span className="faint">{formatAttemptDate(attempt.attemptedAt)} · {attempt.questionId}</span></div>
                <span className={`badge ${attempt.correct ? 'badge-green' : 'badge-amber'}`}>{attempt.correct ? 'Correct' : 'Review'}</span>
              </div>;
            })}</div>
            {recentAttempts.length > 5 && <details className="attempt-history-more"><summary>Show all {recentAttempts.length} attempts</summary><div className="stack">{recentAttempts.slice(5).map((attempt, index) => <div className="row-between wrap" key={`${attempt.questionId}-older-${index}`}><a className="text-link" href={`/practice?question=${encodeURIComponent(attempt.questionId)}`}>{attempt.questionId}</a><span className="faint">{formatAttemptDate(attempt.attemptedAt)}</span></div>)}</div></details>}
          </>}
          <a className="text-link" href="/practice" style={{ display: 'inline-block', marginTop: 16 }}>Open practice center →</a>
        </div>
        <div className="card card-pad"><span className="eyebrow">Keep moving</span><h3 style={{ marginTop: 10 }}>Your next best action</h3><p className="muted">Pick an incomplete module, do one focused lab, and mark a lesson complete. Small loops beat passive browsing.</p><div className="button-row"><a className="button button-primary button-small" href="/atlas">Choose a module</a><a className="button button-secondary button-small" href="/labs">Open a lab</a></div></div>
      </div>
      <p className="faint" style={{ fontSize: 12 }}>Dashboard data is stored locally in this browser. Mastery blends lesson completion (15%), lab checkpoints (25%), and assessment accuracy (60%), scaled by unique question-bank coverage. Export a JSON copy to keep a backup.</p>
    </div>
  );
}
