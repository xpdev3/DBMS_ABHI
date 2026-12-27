import { createEmptyCard, fsrs, Rating, State, type Card } from 'ts-fsrs';
import type { ReviewCard } from './learnerStore';
import { readSnapshot, writeSnapshot } from './learnerStore';
import { getFsrsCardStore } from './storage';

const FALLBACK_KEY = 'dbms-fsrs-cards';
const scheduler = fsrs({ enable_fuzz: false });
const ELAPSED_DAYS_KEY = 'elapsed_days';

export type ReviewGrade = 'again' | 'hard' | 'good' | 'easy';
type StoredCard = ReviewCard & { cardId: string };

function stateName(state: State): ReviewCard['state'] {
  return state === State.Learning ? 'learning' : state === State.Review ? 'review' : state === State.Relearning ? 'relearning' : 'new';
}

function stateValue(state: ReviewCard['state']): State {
  return state === 'learning' ? State.Learning : state === 'review' ? State.Review : state === 'relearning' ? State.Relearning : State.New;
}

function toSchedulerCard(card: ReviewCard): Card {
  // ts-fsrs 5 still declares this deprecated field on Card. Keep the
  // serialized card compatible without reading the deprecated property.
  return {
    due: new Date(card.dueDate),
    stability: card.stability,
    difficulty: card.difficulty,
    scheduled_days: card.scheduledDays ?? 0,
    learning_steps: card.learningSteps ?? 0,
    [ELAPSED_DAYS_KEY]: card.elapsedDays ?? 0,
    reps: card.reps,
    lapses: card.lapses,
    state: stateValue(card.state),
    last_review: card.lastReview ? new Date(card.lastReview) : undefined,
  } as Card;
}

function fromSchedulerCard(card: Card, metadata: Pick<ReviewCard, 'id' | 'module'> & Partial<ReviewCard>): ReviewCard {
  return {
    ...metadata,
    id: metadata.id,
    questionId: metadata.questionId ?? metadata.id,
    module: metadata.module,
    dueDate: card.due.toISOString(),
    stability: card.stability,
    difficulty: card.difficulty,
    scheduledDays: card.scheduled_days,
    learningSteps: card.learning_steps,
    elapsedDays: card[ELAPSED_DAYS_KEY],
    reps: card.reps,
    lapses: card.lapses,
    state: stateName(card.state),
    lastReview: card.last_review?.toISOString(),
  };
}

function readFallback(): ReviewCard[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const value = JSON.parse(localStorage.getItem(FALLBACK_KEY) || '[]');
    return Array.isArray(value) ? value as ReviewCard[] : [];
  } catch { return []; }
}

function writeFallback(cards: ReviewCard[]) {
  if (typeof localStorage === 'undefined') return;
  try { localStorage.setItem(FALLBACK_KEY, JSON.stringify(cards)); } catch { /* Optional offline fallback. */ }
}

function mirrorCard(card: ReviewCard) {
  const snapshot = readSnapshot();
  const others = snapshot.reviewCards.filter((item) => item.id !== card.id);
  writeSnapshot({ ...snapshot, reviewCards: [...others, card] });
  writeFallback([...others, card]);
}

function normalizeStoredCard(value: StoredCard): ReviewCard {
  const { cardId: _cardId, ...card } = value;
  return { ...card, id: value.id || value.cardId } as ReviewCard;
}

export async function getReviewCard(id: string): Promise<ReviewCard | undefined> {
  const store = await getFsrsCardStore();
  if (store) {
    try {
      const stored = await store.get(id) as unknown as StoredCard | undefined;
      if (stored) return normalizeStoredCard(stored);
    } catch { /* Use the local fallback below. */ }
  }
  return readFallback().find((card) => card.id === id);
}

export async function saveReviewCard(card: ReviewCard): Promise<ReviewCard> {
  const store = await getFsrsCardStore();
  if (store) {
    try {
      const record = { ...card, cardId: card.id };
      // The adapter supplies the key explicitly for out-of-line key stores.
      await store.put(record, card.id);
    } catch { /* The fallback remains available when IndexedDB is blocked. */ }
  }
  mirrorCard(card);
  return card;
}

export async function newReviewCard(questionId: string, module: string, lessonId?: string, now = new Date()): Promise<ReviewCard> {
  const existing = await getReviewCard(questionId);
  if (existing) return existing;
  const card = fromSchedulerCard(createEmptyCard(now), { id: questionId, questionId, module, lessonId });
  return saveReviewCard(card);
}

export async function reviewQuestion(questionId: string, module: string, lessonId: string | undefined, correct: boolean, now = new Date()): Promise<ReviewCard> {
  const existing = await getReviewCard(questionId);
  // Do not persist a separate empty card first. Besides being unnecessary,
  // that intermediate write can race with the attempt snapshot on reload.
  const base = existing ?? fromSchedulerCard(createEmptyCard(now), { id: questionId, questionId, module, lessonId });
  const result = scheduler.next(toSchedulerCard(base), now, correct ? Rating.Good : Rating.Again);
  return saveReviewCard(fromSchedulerCard(result.card, { ...base, questionId, module, lessonId }));
}

export async function gradeReviewCard(card: ReviewCard, grade: ReviewGrade, now = new Date()): Promise<ReviewCard> {
  const rating = grade === 'again' ? Rating.Again : grade === 'hard' ? Rating.Hard : grade === 'good' ? Rating.Good : Rating.Easy;
  const result = scheduler.next(toSchedulerCard(card), now, rating);
  return saveReviewCard(fromSchedulerCard(result.card, card));
}

async function allCards(): Promise<ReviewCard[]> {
  const fallback = readFallback();
  const store = await getFsrsCardStore();
  if (!store) return fallback;
  try {
    const stored = await store.toArray() as unknown as StoredCard[];
    const byId = new Map(fallback.map((card) => [card.id, card]));
    for (const card of stored) byId.set(card.id, normalizeStoredCard(card));
    return [...byId.values()];
  } catch { return fallback; }
}

export async function listDueReviewCards(now = new Date()): Promise<ReviewCard[]> {
  const cutoff = now.toISOString();
  return (await allCards()).filter((card) => card.dueDate <= cutoff).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export async function listReviewCards(): Promise<ReviewCard[]> {
  return (await allCards()).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}
