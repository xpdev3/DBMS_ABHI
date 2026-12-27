export interface ExamAnswer {
  questionId: string;
  value: string | string[];
  correct: boolean;
  expected: string;
}

export interface ExamResult {
  id: string;
  startedAt: string;
  submittedAt: string;
  durationMinutes: number;
  score: number;
  total: number;
  answers: ExamAnswer[];
}

const KEY = 'dbms-gate-exam-results';

export function readExamResults(): ExamResult[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const value = JSON.parse(localStorage.getItem(KEY) || '[]');
    return Array.isArray(value) ? value as ExamResult[] : [];
  } catch { return []; }
}

export function saveExamResult(result: ExamResult): ExamResult[] {
  const results = [...readExamResults().filter((item) => item.id !== result.id), result].slice(-20);
  if (typeof localStorage !== 'undefined') {
    try { localStorage.setItem(KEY, JSON.stringify(results)); } catch { /* Storage may be disabled. */ }
  }
  return results;
}
