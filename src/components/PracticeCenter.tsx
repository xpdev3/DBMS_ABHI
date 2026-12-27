import { useEffect, useMemo, useState } from 'react';
import { questions, type Question } from '../data/questions';
import { getModule } from '../data/curriculum';
import { readSnapshot, recordAttempt, type Attempt } from '../lib/learnerStore';
import { validateNatAnswer } from '../lib/answerValidation';
import { gradeSqlQuestion } from '../lib/sqlGrader';
import { listDueReviewCards, reviewQuestion } from '../lib/spacedRepetition';

export default function PracticeCenter() {
  const [module, setModule] = useState('ALL');
  const [difficulty, setDifficulty] = useState('ALL');
  const [type, setType] = useState('ALL');
  const [track, setTrack] = useState('ALL');
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(questions[0]?.id ?? '');
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [selectedOptions, setSelectedOptions] = useState<number[]>([]);
  const [answer, setAnswer] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [dueCount, setDueCount] = useState(0);
  const [grading, setGrading] = useState(false);
  const [gradeMessage, setGradeMessage] = useState('');
  const [urlReady, setUrlReady] = useState(false);

  const refreshDueCount = () => { void listDueReviewCards().then((cards) => setDueCount(cards.length)); };

  useEffect(() => {
    setAttempts(readSnapshot().attempts);
    refreshDueCount();
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedQuestion = params.get('question');
    const requestedLesson = params.get('lesson');
    const requestedModule = params.get('module');
    const question = requestedQuestion
      ? questions.find((item) => item.id === requestedQuestion)
      : requestedLesson
        ? questions.find((item) => item.id === `q-guide-${requestedLesson}`) ?? questions.find((item) => item.lessonId === requestedLesson)
        : undefined;
    if (question) {
      setModule(question.module);
      setSelectedId(question.id);
      resetAttempt();
    } else if (requestedModule && questions.some((item) => item.module === requestedModule)) {
      setModule(requestedModule);
    }
    setUrlReady(true);
  }, []);

  const filtered = useMemo(() => questions.filter((question) => {
    const searchable = `${question.prompt} ${question.lessonId} ${question.type} ${question.track ?? ''}`.toLowerCase();
    return (module === 'ALL' || question.module === module)
      && (difficulty === 'ALL' || question.difficulty === difficulty)
      && (type === 'ALL' || question.type === type)
      && (track === 'ALL' || question.track === track)
      && (!search.trim() || searchable.includes(search.trim().toLowerCase()));
  }), [difficulty, module, search, track, type]);

  useEffect(() => {
    if (!urlReady) return;
    if (!filtered.some((question) => question.id === selectedId)) {
      setSelectedId(filtered[0]?.id ?? '');
      resetAttempt();
    }
  }, [filtered, selectedId, urlReady]);

  const selected = filtered.find((question) => question.id === selectedId);
  const selectQuestion = (question: Question) => {
    setSelectedId(question.id);
    resetAttempt();
  };
  const resetAttempt = () => {
    setAnswer('');
    setSelectedOption(null);
    setSelectedOptions([]);
    setRevealed(false);
    setLastCorrect(null);
    setGradeMessage('');
  };

  const record = async (correct: boolean) => {
    if (!selected) return;
    const attempt: Attempt = {
      questionId: selected.id,
      correct,
      attemptedAt: new Date().toISOString(),
      module: selected.module,
      lessonId: selected.lessonId,
      difficulty: selected.difficulty,
    };
    const snapshot = recordAttempt(attempt);
    setAttempts(snapshot.attempts);
    setLastCorrect(correct);
    setRevealed(true);
    try {
      await reviewQuestion(selected.id, selected.module, selected.lessonId, correct);
    } catch {
      setGradeMessage('The attempt was saved, but review scheduling could not be completed in this browser.');
    } finally {
      refreshDueCount();
    }
  };

  const checkAnswer = async () => {
    if (!selected || grading) return;
    if (selected.type === 'MCQ') {
      if (selectedOption === null || selected.correctIndex === undefined) return;
      await record(selectedOption === selected.correctIndex);
      return;
    }
    if (selected.type === 'MSQ' && selected.correctIndexes) {
      const actual = [...selectedOptions].sort((a, b) => a - b);
      const expected = [...selected.correctIndexes].sort((a, b) => a - b);
      await record(actual.length === expected.length && actual.every((value, index) => value === expected[index]));
      return;
    }
    if (selected.type === 'NAT') {
      await record(validateNatAnswer(answer, selected.answer, selected.tolerance ?? 0));
      return;
    }
    if (selected.type === 'SQL' && selected.dataset && selected.sql) {
      setGrading(true);
      setGradeMessage('Running isolated SQLite grading snapshots…');
      try {
        const result = await gradeSqlQuestion(selected, answer);
        setGradeMessage(result.message);
        await record(result.correct);
      } catch (error) {
        setGradeMessage(error instanceof Error ? error.message : 'The SQL could not be graded.');
        await record(false);
      } finally {
        setGrading(false);
      }
    }
  };

  const correctCount = attempts.filter((attempt) => attempt.correct).length;
  const isMcq = selected?.type === 'MCQ' && Boolean(selected.options && selected.correctIndex !== undefined);
  const isMulti = selected?.type === 'MSQ' && Boolean(selected.options && selected.correctIndexes);
  const isSql = selected?.type === 'SQL' && Boolean(selected.dataset && selected.sql);
  const isNat = selected?.type === 'NAT';
  const isAutoChecked = isMcq || isMulti || isSql || isNat;
  const isCorrect = isMcq && selectedOption !== null ? selectedOption === selected.correctIndex : lastCorrect;

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="practice-stats"><div><strong>{attempts.length}</strong><span>attempts</span></div><div><strong>{correctCount}</strong><span>correct</span></div><div><strong>{attempts.length ? Math.round((correctCount / attempts.length) * 100) : 0}%</strong><span>accuracy</span></div><div><strong>{questions.length}</strong><span>questions</span></div></div>
      <div className="row-between wrap"><span className="badge badge-accent">{dueCount} FSRS review{dueCount === 1 ? '' : 's'} due</span><a className="text-link" href="/dashboard#reviews">Open spaced repetition →</a></div>
      <div className="filter-bar">
        <label className="filter-field"><span className="field-label">Search</span><input className="input" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Concept, lesson, or keyword" /></label>
        <label className="filter-field"><span className="field-label">Module</span><select className="select" value={module} onChange={(event) => setModule(event.target.value)}><option value="ALL">All modules</option>{[...new Set(questions.map((question) => question.module))].map((id) => <option value={id} key={id}>{id.toUpperCase()} · {getModule(id)?.title}</option>)}</select></label>
        <label className="filter-field"><span className="field-label">Difficulty</span><select className="select" value={difficulty} onChange={(event) => setDifficulty(event.target.value)}><option value="ALL">All levels</option><option>Easy</option><option>Medium</option><option>Hard</option></select></label>
        <label className="filter-field"><span className="field-label">Format</span><select className="select" value={type} onChange={(event) => setType(event.target.value)}><option value="ALL">All formats</option>{[...new Set(questions.map((question) => question.type))].map((item) => <option key={item}>{item}</option>)}</select></label>
        <label className="filter-field"><span className="field-label">Exam track</span><select className="select" value={track} onChange={(event) => setTrack(event.target.value)}><option value="ALL">All tracks</option><option value="UNIVERSITY">University</option><option value="GATE">GATE CS</option><option value="INTERVIEW">Interview</option><option value="PRACTICAL">Practical</option></select></label>
      </div>
      <div className="practice-layout">
        <aside className="question-list" aria-label="Questions"><div className="schema-panel-heading"><span className="mono">QUESTION BANK</span><span className="faint">{filtered.length}</span></div>{filtered.map((question, index) => <button type="button" key={question.id} className={selected?.id === question.id ? 'is-active' : ''} onClick={() => selectQuestion(question)}><span>{String(index + 1).padStart(2, '0')}</span><span><strong>{question.type} · {question.difficulty}</strong><small>{question.lessonId} · {question.track ?? 'PRACTICE'}</small></span></button>)}{filtered.length === 0 && <div className="empty-state">No questions match these filters.</div>}</aside>
        {selected ? <article className="card card-pad question-detail">
          <div className="row-between wrap"><div className="track-list"><span className="badge badge-accent">{selected.type}</span><span className="badge">{selected.difficulty}</span><span className="badge">{selected.module.toUpperCase()}</span>{selected.track && <span className="badge badge-green">{selected.track}</span>}</div><span className="mono faint">{selected.id}</span></div>
          <h2 className="question-prompt" style={{ marginTop: 22, fontSize: 25 }}>{selected.prompt}</h2>
          {isMcq || isMulti ? <div className="lesson-quiz-options" role="group" aria-label="Answer choices">{selected.options!.map((option, index) => {
            const selectedChoice = isMulti ? selectedOptions.includes(index) : selectedOption === index;
            const classes = ['lesson-quiz-option'];
            if (selectedChoice) classes.push('is-selected');
            const correctChoice = isMulti ? selected.correctIndexes?.includes(index) : index === selected.correctIndex;
            if (revealed && correctChoice) classes.push('is-correct');
            if (revealed && selectedChoice && !correctChoice) classes.push('is-incorrect');
            return <button type="button" className={classes.join(' ')} key={option} disabled={revealed} aria-pressed={selectedChoice} onClick={() => {
              if (isMulti) setSelectedOptions((current) => current.includes(index) ? current.filter((item) => item !== index) : [...current, index]);
              else setSelectedOption(index);
            }}><span className="lesson-quiz-letter">{String.fromCharCode(65 + index)}</span><span>{option}</span></button>;
          })}</div> : <label><span className="field-label">{isSql ? 'Your SQL query' : isNat ? 'Your numerical answer' : 'Your answer or reasoning'}</span><textarea className="textarea" value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder={isSql ? 'Write executable SQL for the linked dataset…' : isNat ? 'Enter an integer or decimal…' : 'Explain your approach…'} /></label>}
          <div className="button-row" style={{ marginTop: 16 }}>
            {isAutoChecked ? <button type="button" className="button button-primary button-small" disabled={grading || (isMcq && selectedOption === null) || (isMulti && selectedOptions.length === 0) || ((isNat || isSql) && !answer.trim())} onClick={() => void checkAnswer()}>{grading ? 'Grading…' : isSql ? 'Check SQL' : 'Check answer'}</button> : <button type="button" className="button button-primary button-small" onClick={() => setRevealed(true)}>Reveal solution</button>}
            {isAutoChecked && !isMcq && <button type="button" className="button button-secondary button-small" disabled={grading} onClick={() => setRevealed(true)}>Reveal solution</button>}
            <a className="button button-secondary button-small" href={`/learn/${selected.module}/${selected.lessonId}`}>Review lesson</a>
            {selected.sql && selected.dataset && <a className="button button-secondary button-small" href={`/playground?dataset=${selected.dataset}`}>Open SQL playground</a>}
          </div>
          {gradeMessage && <div className="callout callout-green" role="status" style={{ marginTop: 14 }}>{gradeMessage}</div>}
          {revealed && <div className="solution-panel">
            {isAutoChecked && <div className={`lab-verdict ${isCorrect ? 'is-valid' : 'is-invalid'}`}><span className={`badge ${isCorrect ? 'badge-green' : 'badge-red'}`}>{isCorrect ? 'CORRECT' : 'NOT QUITE'}</span><p>Reference answer: {selected.answer}</p></div>}
            <div className="solution-answer"><span className="field-label">Reference answer</span><strong>{selected.answer}</strong></div>
            <div><span className="field-label">Step-by-step solution</span><p className="solution-text">{selected.solution}</p></div>
            {selected.sql && <div><span className="field-label">Reference SQL</span><pre className="reference-sql" tabIndex={0}><code>{selected.sql}</code></pre></div>}
            <div className="callout callout-amber"><strong>Misconception to avoid</strong><p>{selected.misconception}</p></div>
            <div className="button-row">{isAutoChecked ? <button type="button" className="button button-small button-secondary" onClick={resetAttempt}>Try again</button> : <><button type="button" className="button button-small button-primary" onClick={() => void record(true)}>I got it</button><button type="button" className="button button-small button-secondary" onClick={() => void record(false)}>Review later</button></>}</div>
          </div>}
        </article> : <div className="card card-pad empty-state"><strong>No question selected</strong><p>Clear a filter or search for another concept.</p></div>}
      </div>
      <p className="faint" style={{ fontSize: 12 }}>Attempts and FSRS card state are stored only in this browser. SQL checks use fresh, timeout-guarded SQLite snapshots; no query is sent to a server.</p>
    </div>
  );
}
