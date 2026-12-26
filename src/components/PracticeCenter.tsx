import { useEffect, useMemo, useState } from 'react';
import { questions, type Question } from '../data/questions';
import { getModule } from '../data/curriculum';

type Attempt = { questionId: string; correct: boolean; attemptedAt: string };

function readAttempts(): Attempt[] {
  try {
    return JSON.parse(localStorage.getItem('dbms-question-attempts') || '[]') as Attempt[];
  } catch {
    return [];
  }
}

export default function PracticeCenter() {
  const [module, setModule] = useState('ALL');
  const [difficulty, setDifficulty] = useState('ALL');
  const [type, setType] = useState('ALL');
  const [selectedId, setSelectedId] = useState(questions[0].id);
  const [answer, setAnswer] = useState('');
  const [revealed, setRevealed] = useState(false);
  const [attempts, setAttempts] = useState<Attempt[]>([]);

  useEffect(() => setAttempts(readAttempts()), []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedQuestion = params.get('question');
    const requestedModule = params.get('module');
    const question = requestedQuestion ? questions.find((item) => item.id === requestedQuestion) : undefined;
    if (question) {
      setModule(question.module);
      setSelectedId(question.id);
    } else if (requestedModule && questions.some((item) => item.module === requestedModule)) {
      setModule(requestedModule);
    }
  }, []);

  const filtered = useMemo(() => questions.filter((question) => {
    return (module === 'ALL' || question.module === module)
      && (difficulty === 'ALL' || question.difficulty === difficulty)
      && (type === 'ALL' || question.type === type);
  }), [difficulty, module, type]);

  const selected = filtered.find((question) => question.id === selectedId) ?? filtered[0] ?? questions[0];
  const selectQuestion = (question: Question) => {
    setSelectedId(question.id);
    setAnswer('');
    setRevealed(false);
  };
  const record = (correct: boolean) => {
    const next = [...attempts, { questionId: selected.id, correct, attemptedAt: new Date().toISOString() }];
    localStorage.setItem('dbms-question-attempts', JSON.stringify(next));
    setAttempts(next);
    setRevealed(true);
  };
  const correctCount = attempts.filter((attempt) => attempt.correct).length;

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="practice-stats"><div><strong>{attempts.length}</strong><span>attempts</span></div><div><strong>{correctCount}</strong><span>correct</span></div><div><strong>{attempts.length ? Math.round((correctCount / attempts.length) * 100) : 0}%</strong><span>accuracy</span></div><div><strong>{questions.length}</strong><span>starter questions</span></div></div>
      <div className="filter-bar">
        <label className="filter-field"><span className="field-label">Module</span><select className="select" value={module} onChange={(event) => setModule(event.target.value)}><option value="ALL">All modules</option>{[...new Set(questions.map((question) => question.module))].map((id) => <option value={id} key={id}>{id.toUpperCase()} · {getModule(id)?.title}</option>)}</select></label>
        <label className="filter-field"><span className="field-label">Difficulty</span><select className="select" value={difficulty} onChange={(event) => setDifficulty(event.target.value)}><option value="ALL">All levels</option><option>Easy</option><option>Medium</option><option>Hard</option></select></label>
        <label className="filter-field"><span className="field-label">Format</span><select className="select" value={type} onChange={(event) => setType(event.target.value)}><option value="ALL">All formats</option>{[...new Set(questions.map((question) => question.type))].map((item) => <option key={item}>{item}</option>)}</select></label>
      </div>
      <div className="practice-layout">
        <aside className="question-list" aria-label="Questions"><div className="schema-panel-heading"><span className="mono">QUESTION BANK</span><span className="faint">{filtered.length}</span></div>{filtered.map((question, index) => <button type="button" key={question.id} className={selected.id === question.id ? 'is-active' : ''} onClick={() => selectQuestion(question)}><span>{String(index + 1).padStart(2, '0')}</span><span><strong>{question.type} · {question.difficulty}</strong><small>{question.lessonId}</small></span></button>)}{filtered.length === 0 && <div className="empty-state">No questions match.</div>}</aside>
        <article className="card card-pad question-detail">
          <div className="row-between wrap"><div className="track-list"><span className="badge badge-accent">{selected.type}</span><span className="badge">{selected.difficulty}</span><span className="badge">{selected.module.toUpperCase()}</span></div><span className="mono faint">{selected.id}</span></div>
          <h2 style={{ marginTop: 22, fontSize: 25 }}>{selected.prompt}</h2>
          <p className="muted">Write your reasoning first, then reveal the reference solution.</p>
          <label><span className="field-label">Your answer or reasoning</span><textarea className="textarea" value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder="Explain your approach…" /></label>
          <div className="button-row" style={{ marginTop: 16 }}><button type="button" className="button button-primary button-small" onClick={() => setRevealed(true)}>Reveal solution</button><a className="button button-secondary button-small" href={`/learn/${selected.module}/${selected.lessonId}`}>Review lesson</a></div>
          {revealed && <div className="solution-panel"><div className="solution-answer"><span className="field-label">Reference answer</span><strong>{selected.answer}</strong></div><div><span className="field-label">Step-by-step solution</span><p>{selected.solution}</p></div><div className="callout callout-amber"><strong>Misconception to avoid</strong><p>{selected.misconception}</p></div><div className="button-row"><button type="button" className="button button-small button-primary" onClick={() => record(true)}>I got it</button><button type="button" className="button button-small button-secondary" onClick={() => record(false)}>Review later</button></div></div>}
        </article>
      </div>
      <p className="faint" style={{ fontSize: 12 }}>Attempts are stored only in this browser. This starter bank is a foundation; the full question bank remains in the reference archive.</p>
    </div>
  );
}
