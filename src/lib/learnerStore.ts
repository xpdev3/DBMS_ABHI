import { questions } from '../data/questions';

export interface Attempt {
  questionId: string;
  correct: boolean;
  attemptedAt: string;
  module?: string;
  lessonId?: string;
  difficulty?: string;
}

export interface ReviewCard {
  id: string;
  questionId?: string;
  module: string;
  lessonId?: string;
  dueDate: string;
  state: 'new' | 'learning' | 'review' | 'relearning';
  stability: number;
  difficulty: number;
  reps: number;
  lapses: number;
  scheduledDays?: number;
  learningSteps?: number;
  elapsedDays?: number;
  lastReview?: string;
}

export interface LabCheckpoint {
  labId: string;
  completedAt: string;
}

export interface LearnerSnapshot {
  version: 1;
  lessonProgress: Record<string, boolean>;
  attempts: Attempt[];
  projectProgress: Record<string, string[]>;
  labProgress: Record<string, LabCheckpoint>;
  reviewCards: ReviewCard[];
  activeTrack?: string;
}

export const LEARNER_STORAGE_KEY = 'dbms-learner-snapshot-v1';
export const LEGACY_KEYS = {
  lessons: 'dbms-lesson-progress',
  attempts: 'dbms-question-attempts',
  projects: 'dbms-project-milestones',
} as const;

export function emptySnapshot(): LearnerSnapshot {
  return { version: 1, lessonProgress: {}, attempts: [], projectProgress: {}, labProgress: {}, reviewCards: [] };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof localStorage === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) as T : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, value: unknown) {
  if (typeof localStorage === 'undefined') return;
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Storage can be unavailable in private browsing. */ }
}

function normalizeLessonProgress(value: unknown): Record<string, boolean> {
  // Early releases stored an array of completed lesson IDs. Accept both that
  // shape and the current ID -> boolean map when migrating old browsers.
  if (Array.isArray(value)) {
    return Object.fromEntries(value.filter((item): item is string => typeof item === 'string').map((id) => [id, true]));
  }
  if (!isRecord(value)) return {};
  return Object.fromEntries(Object.entries(value).map(([id, completed]) => [id, completed === true]));
}

function normalizeSnapshot(value: unknown): LearnerSnapshot {
  const base = emptySnapshot();
  if (!isRecord(value)) return base;
  const candidate = value as Partial<LearnerSnapshot>;
  return {
    version: 1,
    lessonProgress: normalizeLessonProgress(candidate.lessonProgress),
    attempts: Array.isArray(candidate.attempts) ? candidate.attempts.filter((item): item is Attempt => isRecord(item) && typeof item.questionId === 'string') : [],
    projectProgress: isRecord(candidate.projectProgress) ? candidate.projectProgress as Record<string, string[]> : {},
    labProgress: isRecord(candidate.labProgress) ? candidate.labProgress as Record<string, LabCheckpoint> : {},
    reviewCards: Array.isArray(candidate.reviewCards) ? candidate.reviewCards.filter((item): item is ReviewCard => isRecord(item) && typeof item.id === 'string' && typeof item.dueDate === 'string') : [],
    activeTrack: typeof candidate.activeTrack === 'string' ? candidate.activeTrack : undefined,
  };
}

/** Read the current snapshot and migrate the original independent storage keys. */
export function readSnapshot(): LearnerSnapshot {
  const stored = readJson<unknown>(LEARNER_STORAGE_KEY, null);
  const snapshot = normalizeSnapshot(stored);
  const legacyLessons = normalizeLessonProgress(readJson<unknown>(LEGACY_KEYS.lessons, {}));
  const legacyAttemptsValue = readJson<unknown>(LEGACY_KEYS.attempts, []);
  const legacyAttempts = Array.isArray(legacyAttemptsValue)
    ? legacyAttemptsValue.filter((item): item is Attempt => isRecord(item) && typeof item.questionId === 'string')
    : [];
  const legacyProjectsValue = readJson<unknown>(LEGACY_KEYS.projects, {});
  const legacyProjects = isRecord(legacyProjectsValue) ? legacyProjectsValue as Record<string, string[]> : {};

  // A current snapshot can be present but empty while an older independent
  // key still contains progress. Merge the lesson maps with current values
  // winning per lesson, rather than letting an empty snapshot hide migration.
  return normalizeSnapshot({
    ...snapshot,
    lessonProgress: { ...legacyLessons, ...snapshot.lessonProgress },
    attempts: snapshot.attempts.length > 0 ? snapshot.attempts : legacyAttempts,
    projectProgress: { ...legacyProjects, ...snapshot.projectProgress },
  });
}

export function writeSnapshot(snapshot: LearnerSnapshot) {
  const normalized = normalizeSnapshot(snapshot);
  writeJson(LEARNER_STORAGE_KEY, normalized);
  // Keep the old keys readable by older bookmarks and by existing integrations.
  writeJson(LEGACY_KEYS.lessons, normalized.lessonProgress);
  writeJson(LEGACY_KEYS.attempts, normalized.attempts);
  writeJson(LEGACY_KEYS.projects, normalized.projectProgress);
  return normalized;
}

export function updateSnapshot(patch: Partial<LearnerSnapshot>): LearnerSnapshot {
  return writeSnapshot({ ...readSnapshot(), ...patch });
}

export function toggleLesson(lessonId: string): LearnerSnapshot {
  const snapshot = readSnapshot();
  return updateSnapshot({ lessonProgress: { ...snapshot.lessonProgress, [lessonId]: !snapshot.lessonProgress[lessonId] } });
}

export function toggleProjectMilestone(projectId: string, milestone: string): LearnerSnapshot {
  const snapshot = readSnapshot();
  const current = snapshot.projectProgress[projectId] ?? [];
  const next = current.includes(milestone) ? current.filter((item) => item !== milestone) : [...current, milestone];
  return updateSnapshot({ projectProgress: { ...snapshot.projectProgress, [projectId]: next } });
}

export function recordAttempt(attempt: Attempt): LearnerSnapshot {
  const snapshot = readSnapshot();
  return updateSnapshot({ attempts: [...snapshot.attempts, attempt].slice(-2000) });
}

export function recordLabCheckpoint(labId: string): LearnerSnapshot {
  const snapshot = readSnapshot();
  return updateSnapshot({ labProgress: { ...snapshot.labProgress, [labId]: { labId, completedAt: new Date().toISOString() } } });
}

export function exportSnapshot(snapshot = readSnapshot()) {
  return JSON.stringify({ ...snapshot, exportedAt: new Date().toISOString() }, null, 2);
}

export function importSnapshot(text: string): LearnerSnapshot {
  let parsed: unknown;
  try { parsed = JSON.parse(text); } catch { throw new Error('Choose a valid DBMS Universe progress JSON file.'); }
  if (!isRecord(parsed) || !isRecord(parsed.lessonProgress) && !isRecord(parsed.projectProgress) && !Array.isArray(parsed.attempts)) {
    throw new Error('This file does not contain DBMS Universe lesson, attempt, or project progress.');
  }
  const snapshot = normalizeSnapshot(parsed);
  writeSnapshot(snapshot);
  return snapshot;
}

export interface ModuleLike {
  id: string;
  prerequisites: string[];
  lessons: { id: string }[];
}

export function moduleMastery(module: ModuleLike, snapshot: LearnerSnapshot, questionIds?: readonly string[]) {
  const total = Math.max(1, module.lessons.length);
  const completedLessons = module.lessons.filter((lesson) => snapshot.lessonProgress[lesson.id]).length;
  const lessonScore = completedLessons / total;
  // Coverage is measured against the current question bank, not against the
  // number of attempts. Repeating one correct answer therefore cannot earn the
  // full assessment component. The optional argument keeps imports/custom
  // banks testable while the dashboard uses the authored bank by default.
  const bankIds = [...new Set(questionIds ?? questions.filter((question) => question.module === module.id).map((question) => question.id))];
  const bankIdSet = new Set(bankIds);
  const relevantAttempts = snapshot.attempts.filter((attempt) => attempt.module === module.id || module.lessons.some((lesson) => lesson.id === attempt.lessonId) || bankIdSet.has(attempt.questionId));
  const scoredAttempts = bankIds.length > 0 ? relevantAttempts.filter((attempt) => bankIdSet.has(attempt.questionId)) : relevantAttempts;
  const assessmentAccuracy = scoredAttempts.length
    ? scoredAttempts.reduce((sum, attempt) => sum + (attempt.correct ? 1 : 0), 0) / scoredAttempts.length
    : 0;
  const coveredQuestions = new Set(scoredAttempts.map((attempt) => attempt.questionId)).size;
  const assessmentCoverage = bankIds.length > 0 ? coveredQuestions / bankIds.length : 0;
  const assessmentScore = assessmentAccuracy * assessmentCoverage;
  const labIds = module.lessons.map((lesson) => lesson.id);
  const checkpoints = Object.values(snapshot.labProgress).filter((checkpoint) => labIds.includes(checkpoint.labId) || checkpoint.labId.startsWith(module.id)).length;
  const labScore = Math.min(1, checkpoints / Math.max(1, Math.ceil(total / 2)));
  const score = Math.round((lessonScore * 0.15 + labScore * 0.25 + assessmentScore * 0.6) * 100);
  return { completedLessons, total: module.lessons.length, score, assessmentAttempts: relevantAttempts.length, assessmentCoverage, assessmentScore, coveredQuestions, questionTotal: bankIds.length };
}

export function prerequisiteGaps(modules: ModuleLike[], snapshot: LearnerSnapshot) {
  const gaps: { module: string; prerequisite: string; missed: number; lessonId?: string }[] = [];
  for (const module of modules) {
    const missed = snapshot.attempts.filter((attempt) => attempt.module === module.id && !attempt.correct).length;
    if (missed < 2) continue;
    for (const prerequisite of module.prerequisites) {
      const prerequisiteModule = modules.find((item) => item.id.toUpperCase() === prerequisite.toUpperCase() || item.id === prerequisite.toLowerCase());
      if (!prerequisiteModule) continue;
      const incomplete = prerequisiteModule.lessons.filter((lesson) => !snapshot.lessonProgress[lesson.id]);
      gaps.push({ module: module.id, prerequisite: prerequisiteModule.id, missed, lessonId: incomplete[0]?.id ?? prerequisiteModule.lessons[0]?.id });
    }
  }
  return gaps;
}

export function dueReviewCards(snapshot: LearnerSnapshot, now = new Date()) {
  const cutoff = now.toISOString();
  return snapshot.reviewCards.filter((card) => card.dueDate <= cutoff).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}
