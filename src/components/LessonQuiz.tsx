import { useState } from 'react';
import type { LessonQuiz as LessonQuizData } from '../data/lessonTypes';

interface Props {
  quiz: LessonQuizData;
}

export default function LessonQuiz({ quiz }: Props) {
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const isCorrect = selected === quiz.correctIndex;

  const optionClass = (index: number) => {
    const classes = ['lesson-quiz-option'];
    if (selected === index) classes.push('is-selected');
    if (submitted && index === quiz.correctIndex) classes.push('is-correct');
    if (submitted && selected === index && !isCorrect) classes.push('is-incorrect');
    return classes.join(' ');
  };

  const reset = () => {
    setSelected(null);
    setSubmitted(false);
  };

  return (
    <section className="lesson-quiz" aria-label="Check your understanding">
      <div className="lesson-panel-heading">
        <span className="eyebrow">Check your understanding</span>
        <h2>One quick question</h2>
      </div>
      <p className="lesson-quiz-question">{quiz.question}</p>
      <div className="lesson-quiz-options">
        {quiz.options.map((option, index) => (
          <button
            type="button"
            className={optionClass(index)}
            key={option}
            disabled={submitted}
            aria-pressed={selected === index}
            onClick={() => setSelected(index)}
          >
            <span className="lesson-quiz-letter">{String.fromCharCode(65 + index)}</span>
            <span>{option}</span>
          </button>
        ))}
      </div>
      {submitted ? (
        <div className={`lesson-quiz-feedback${isCorrect ? ' is-correct' : ' is-incorrect'}`} aria-live="polite">
          <strong>{isCorrect ? 'Correct' : 'Not quite'}</strong>
          <p className="lesson-quiz-answer">Correct answer: {quiz.options[quiz.correctIndex]}</p>
          <p>{quiz.explanation}</p>
          <button type="button" className="button button-secondary button-small" onClick={reset}>Try again</button>
        </div>
      ) : (
        <button type="button" className="button button-primary button-small lesson-panel-actions" disabled={selected === null} onClick={() => setSubmitted(true)}>Check answer</button>
      )}
    </section>
  );
}
