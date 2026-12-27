import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { questions, type Question } from '../data/questions';
import { validateNatAnswer } from '../lib/answerValidation';
import { calculateExpression } from '../lib/calculator';
import { recordAttempt } from '../lib/learnerStore';
import { saveExamResult, type ExamAnswer, type ExamResult } from '../lib/exam';

type Phase = 'setup' | 'exam' | 'result';
type AnswerValue = string | string[];

const gated = questions.filter((question) => question.track === 'GATE' && (question.type === 'MCQ' || question.type === 'NAT' || (question.type === 'MSQ' && question.correctIndexes?.length)));
const examQuestions = gated.length >= 5 ? gated : questions.filter((question) => question.type === 'MCQ' || question.type === 'NAT' || (question.type === 'MSQ' && question.correctIndexes?.length));

function expectedAnswer(question: Question): string {
  if (question.type === 'MCQ') return question.options?.[question.correctIndex ?? -1] ?? question.answer;
  if (question.type === 'MSQ') return (question.correctIndexes ?? []).map((index) => question.options?.[index]).filter(Boolean).join('; ');
  return question.answer;
}

function isCorrect(question: Question, value: AnswerValue | undefined): boolean {
  if (question.type === 'MCQ') return value === String(question.correctIndex);
  if (question.type === 'MSQ') {
    const actual = Array.isArray(value) ? [...value].sort() : [];
    const expected = [...(question.correctIndexes ?? [])].map(String).sort();
    return actual.length === expected.length && actual.every((item, index) => item === expected[index]);
  }
  if (question.type === 'NAT') return validateNatAnswer(Array.isArray(value) ? '' : value ?? '', question.answer, question.tolerance ?? 0);
  return false;
}

function displayAnswer(value: AnswerValue | undefined): string {
  if (Array.isArray(value)) return value.length ? value.join(', ') : 'Not answered';
  return value?.trim() ? value : 'Not answered';
}

function formatTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

export default function GateExam() {
  const [phase, setPhase] = useState<Phase>('setup');
  const [duration, setDuration] = useState(20);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [flagged, setFlagged] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState(20 * 60);
  const [result, setResult] = useState<ExamResult | null>(null);
  const [calculator, setCalculator] = useState('');
  const [calculatorResult, setCalculatorResult] = useState('');
  const [calculatorError, setCalculatorError] = useState('');
  const endAtRef = useRef(0);
  const durationRef = useRef(duration);
  const answersRef = useRef(answers);
  const submittedRef = useRef(false);
  answersRef.current = answers;
  durationRef.current = duration;

  const submitExam = useCallback(() => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    const submittedAt = new Date();
    const startedAt = new Date(endAtRef.current - durationRef.current * 60_000).toISOString();
    const graded: ExamAnswer[] = examQuestions.map((question) => {
      const value = answersRef.current[question.id];
      const correct = isCorrect(question, value);
      recordAttempt({ questionId: question.id, correct, attemptedAt: submittedAt.toISOString(), module: question.module, lessonId: question.lessonId, difficulty: question.difficulty });
      return { questionId: question.id, value: value ?? (question.type === 'MSQ' ? [] : ''), correct, expected: expectedAnswer(question) };
    });
    const exam: ExamResult = {
      id: `gate-${submittedAt.getTime()}`,
      startedAt,
      submittedAt: submittedAt.toISOString(),
      durationMinutes: durationRef.current,
      score: graded.filter((answer) => answer.correct).length,
      total: graded.length,
      answers: graded,
    };
    saveExamResult(exam);
    setResult(exam);
    setPhase('result');
  }, []);

  useEffect(() => {
    if (phase !== 'exam') return;
    const tick = () => {
      const left = Math.max(0, Math.ceil((endAtRef.current - Date.now()) / 1000));
      setTimeLeft(left);
      if (left === 0) submitExam();
    };
    tick();
    const timer = window.setInterval(tick, 250);
    return () => window.clearInterval(timer);
  }, [phase, submitExam]);

  const start = () => {
    submittedRef.current = false;
    endAtRef.current = Date.now() + duration * 60_000;
    setTimeLeft(duration * 60);
    setAnswers({});
    setFlagged([]);
    setCurrent(0);
    setResult(null);
    setPhase('exam');
  };

  const updateAnswer = (question: Question, value: AnswerValue) => {
    setAnswers((currentAnswers) => {
      const next = { ...currentAnswers, [question.id]: value };
      answersRef.current = next;
      return next;
    });
  };
  const question = examQuestions[current];
  const answeredCount = examQuestions.filter((item) => {
    const value = answers[item.id];
    return Array.isArray(value) ? value.length > 0 : Boolean(value?.trim());
  }).length;
  const incorrect = useMemo(() => result?.answers.filter((answer) => !answer.correct) ?? [], [result]);

  const calculate = () => {
    try {
      setCalculatorResult(String(calculateExpression(calculator)));
      setCalculatorError('');
    } catch (error) {
      setCalculatorResult('');
      setCalculatorError(error instanceof Error ? error.message : 'Invalid expression.');
    }
  };
  const exportReport = () => {
    if (!result) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `gate-exam-${result.id}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  if (phase === 'setup') return <div className="stack" style={{ gap: 20 }}>
    <div className="card card-pad"><span className="eyebrow">Timed examination</span><h2 style={{ marginTop: 10 }}>GATE CS mock exam</h2><p className="muted">Answer {examQuestions.length} automatically gradeable questions. The exam submits automatically when the timer reaches zero. Your report includes the reference solution and misconception for every missed item.</p><div className="lab-telemetry"><span><strong>{examQuestions.length}</strong> questions</span><span><strong>MCQ · NAT · MSQ</strong> formats</span><span><strong>LOCAL</strong> no account required</span></div><label style={{ display: 'block', marginTop: 18 }}><span className="field-label">Time limit</span><select className="select" value={duration} onChange={(event) => setDuration(Number(event.target.value))}><option value={10}>10 minutes</option><option value={20}>20 minutes</option><option value={30}>30 minutes</option></select></label><div className="button-row" style={{ marginTop: 18 }}><button type="button" className="button button-primary" onClick={start}>Start timed exam</button><a className="button button-secondary" href="/practice">Back to practice</a></div></div>
    <div className="card card-pad"><span className="eyebrow">Calculator</span><h3 style={{ marginTop: 10 }}>Scientific calculator</h3><p className="muted">Available during the exam. Functions include sqrt, sin, cos, tan, log, ln, abs, exp, pi, and ^.</p><CalculatorPanel expression={calculator} setExpression={setCalculator} result={calculatorResult} error={calculatorError} calculate={calculate} /></div>
  </div>;

  if (phase === 'result' && result) return <div className="stack" style={{ gap: 20 }}>
    <div className="card card-pad"><div className="row-between wrap"><div><span className="eyebrow">Exam complete</span><h2 style={{ marginTop: 10 }}>{result.score}/{result.total} correct · {Math.round((result.score / result.total) * 100)}%</h2></div><span className="badge badge-accent">{result.durationMinutes}-minute GATE mock</span></div><p className="muted">Attempts were saved locally. Review the misconceptions below, then retry the exam or open the related practice question.</p><div className="button-row"><button type="button" className="button button-primary" onClick={start}>Retake exam</button><button type="button" className="button button-secondary" onClick={exportReport}>Export report JSON</button><a className="button button-secondary" href="/dashboard">Open dashboard</a></div></div>
    <section className="card card-pad"><span className="eyebrow">Misconception report</span><h3 style={{ marginTop: 10 }}>{incorrect.length ? `${incorrect.length} item(s) to review` : 'No missed items'}</h3>{incorrect.length === 0 ? <p className="muted">Every answer matched the reference.</p> : <div className="stack">{incorrect.map((answer) => { const item = questions.find((question) => question.id === answer.questionId); return <div className="callout callout-amber" key={answer.questionId}><strong>{item?.prompt}</strong><p>Your answer: {displayAnswer(answer.value)}</p><p>Reference: {answer.expected}</p><p>{item?.misconception}</p><a className="text-link" href={`/practice?question=${answer.questionId}`}>Open practice question →</a></div>; })}</div>}</section>
    <details className="card card-pad"><summary>All answers and solutions</summary><div className="stack" style={{ marginTop: 14 }}>{result.answers.map((answer) => { const item = questions.find((question) => question.id === answer.questionId); return <div key={answer.questionId}><span className={`badge ${answer.correct ? 'badge-green' : 'badge-red'}`}>{answer.correct ? 'CORRECT' : 'REVIEW'}</span><p>{item?.prompt}</p><p className="muted">Your answer: {displayAnswer(answer.value)} · Reference: {answer.expected}</p><p>{item?.solution}</p></div>; })}</div></details>
  </div>;

  return <div className="stack" style={{ gap: 18 }}>
    <div className="row-between wrap"><div><span className="eyebrow">GATE CS · timed exam</span><h2 style={{ marginTop: 8 }}>Question {current + 1} of {examQuestions.length}</h2></div><div className="exam-timer" role="timer" aria-label="Time remaining"><strong>{formatTime(timeLeft)}</strong><span>remaining</span></div></div>
    <div className="progress-track" role="progressbar" aria-label="Exam answer progress" aria-valuemin={0} aria-valuemax={examQuestions.length} aria-valuenow={answeredCount}><span style={{ width: `${(answeredCount / examQuestions.length) * 100}%` }} /></div>
    <div className="exam-layout">
      <aside className="question-palette" aria-label="Exam question palette"><span className="field-label">Question palette</span><div className="palette-grid">{examQuestions.map((item, index) => { const value = answers[item.id]; const answered = Array.isArray(value) ? value.length > 0 : Boolean(value?.trim()); return <button type="button" key={item.id} className={`${index === current ? 'is-current' : ''} ${answered ? 'is-answered' : ''} ${flagged.includes(item.id) ? 'is-flagged' : ''}`} aria-label={`Question ${index + 1}${answered ? ', answered' : ''}${flagged.includes(item.id) ? ', flagged' : ''}`} aria-pressed={index === current} onClick={() => setCurrent(index)}>{index + 1}</button>; })}</div><p className="faint">{answeredCount}/{examQuestions.length} answered · {flagged.length} flagged</p><button type="button" className="button button-primary button-small" onClick={submitExam}>Submit exam</button></aside>
      <article className="card card-pad exam-question">{question && <><div className="track-list"><span className="badge badge-accent">{question.type}</span><span className="badge">{question.difficulty}</span><span className="badge">{question.module.toUpperCase()}</span></div><h3 className="question-prompt" style={{ marginTop: 18 }}>{question.prompt}</h3>
        {question.type === 'MCQ' && <div className="lesson-quiz-options" role="radiogroup" aria-label="Answer choices">{question.options?.map((option, index) => <label className="lesson-quiz-option" key={option}><input type="radio" name={question.id} value={index} checked={answers[question.id] === String(index)} onChange={() => updateAnswer(question, String(index))} /><span>{option}</span></label>)}</div>}
        {question.type === 'MSQ' && <div className="lesson-quiz-options" role="group" aria-label="Answer choices">{question.options?.map((option, index) => { const selected = Array.isArray(answers[question.id]) ? (answers[question.id] as string[]).includes(String(index)) : false; return <label className="lesson-quiz-option" key={option}><input type="checkbox" checked={selected} onChange={() => { const currentValue = Array.isArray(answers[question.id]) ? answers[question.id] as string[] : []; updateAnswer(question, selected ? currentValue.filter((item) => item !== String(index)) : [...currentValue, String(index)]); }} /><span>{option}</span></label>; })}</div>}
        {question.type === 'NAT' && <label><span className="field-label">Numerical answer</span><input className="input mono" value={typeof answers[question.id] === 'string' ? answers[question.id] as string : ''} onChange={(event) => updateAnswer(question, event.target.value)} placeholder="Enter a number" /></label>}
        <div className="button-row" style={{ marginTop: 20 }}><button type="button" className="button button-secondary button-small" disabled={current === 0} onClick={() => setCurrent((value) => value - 1)}>← Previous</button><button type="button" className="button button-secondary button-small" onClick={() => setFlagged((items) => items.includes(question.id) ? items.filter((id) => id !== question.id) : [...items, question.id])} aria-pressed={flagged.includes(question.id)}>{flagged.includes(question.id) ? 'Unflag' : 'Flag for review'}</button>{current < examQuestions.length - 1 ? <button type="button" className="button button-primary button-small" onClick={() => setCurrent((value) => value + 1)}>Next →</button> : <button type="button" className="button button-primary button-small" onClick={submitExam}>Submit exam</button>}</div>
      </>}</article>
    </div>
    <details className="card card-pad"><summary>Scientific calculator</summary><CalculatorPanel expression={calculator} setExpression={setCalculator} result={calculatorResult} error={calculatorError} calculate={calculate} /></details>
  </div>;
}

function CalculatorPanel({ expression, setExpression, result, error, calculate }: { expression: string; setExpression: (value: string) => void; result: string; error: string; calculate: () => void }) {
  const keys = ['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', '(', ')', '+', '^', '%', 'sqrt(', 'sin(', 'cos(', 'log(', 'ln(', 'pi', 'abs(', 'exp('];
  return <div className="calculator"><label><span className="field-label">Expression</span><input className="input mono" aria-label="Scientific calculator expression" value={expression} onChange={(event) => setExpression(event.target.value)} placeholder="e.g. sqrt(16) + 2^3" /></label><div className="calculator-keys">{keys.map((key) => <button type="button" className="button button-secondary button-small" key={key} onClick={() => setExpression(`${expression}${key}`)}>{key}</button>)}<button type="button" className="button button-secondary button-small" onClick={() => setExpression(expression.slice(0, -1))}>⌫</button><button type="button" className="button button-secondary button-small" onClick={() => setExpression('')}>Clear</button><button type="button" className="button button-primary button-small" onClick={calculate}>=</button></div>{result && <output className="calculator-result" aria-label="Calculator result">= {result}</output>}{error && <p className="callout callout-amber" role="alert">{error}</p>}</div>;
}
