import Dexie, { type Table } from 'dexie';

export interface PreferenceRecord { id: string; value: unknown; updatedAt: string }
export interface LessonProgressRecord { lessonId: string; module: string; status: 'not_started' | 'reading' | 'completed'; updatedAt: string }
export interface LabCheckpointRecord { labId: string; checkpointId: string; passedAt: string }
export interface QuestionAttemptRecord { id?: number; questionId: string; module: string; isCorrect: boolean; attemptedAt: string }
export interface BookmarkRecord { id?: number; lessonId: string; headingSlug: string; createdAt: string }
export interface NoteRecord { id: string; lessonId?: string; title: string; content: string; tags: string[]; updatedAt: string }
export interface SqlSnippetRecord { id: string; datasetSlug: string; engine: string; title: string; sql: string; updatedAt: string }
export interface ProjectMilestoneRecord { projectId: string; milestoneId: string; completedAt: string }
export interface SyncOutboxRecord { id?: number; table: string; recordId: string; op: string; createdAt: string }

export class LearnerDatabase extends Dexie {
  preferences!: Table<PreferenceRecord, string>;
  lessonProgress!: Table<LessonProgressRecord, string>;
  labCheckpoints!: Table<LabCheckpointRecord, [string, string]>;
  questionAttempts!: Table<QuestionAttemptRecord, number>;
  fsrsCards!: Table<Record<string, unknown>, string>;
  bookmarks!: Table<BookmarkRecord, number>;
  notes!: Table<NoteRecord, string>;
  sqlSnippets!: Table<SqlSnippetRecord, string>;
  projectMilestones!: Table<ProjectMilestoneRecord, [string, string]>;
  syncOutbox!: Table<SyncOutboxRecord, number>;

  constructor() {
    super('dbms-universe-learner');
    this.version(1).stores({
      preferences: 'id',
      lessonProgress: 'lessonId, module, status, updatedAt',
      labCheckpoints: '[labId+checkpointId], labId, passedAt',
      questionAttempts: '++id, questionId, module, isCorrect, attemptedAt',
      fsrsCards: 'id, module, dueDate, state',
      bookmarks: '++id, lessonId, headingSlug, createdAt',
      notes: 'id, lessonId, updatedAt, *tags',
      sqlSnippets: 'id, datasetSlug, engine, title, updatedAt',
      projectMilestones: '[projectId+milestoneId], projectId, completedAt',
      syncOutbox: '++id, table, recordId, op, createdAt',
    });
  }
}

let database: LearnerDatabase | null = null;

export function getLearnerDatabase() {
  if (typeof indexedDB === 'undefined') return null;
  if (!database) database = new LearnerDatabase();
  return database;
}

/**
 * Minimal async access to the FSRS object store. Existing databases are never
 * downgraded or recreated: browsers may already contain a newer version of
 * `dbms-universe-learner`, or an `fsrsCards` store with out-of-line keys.
 * Dexie creates the schema for a fresh browser; raw IndexedDB requests then
 * follow the key path that actually exists in that database.
 */
export interface FsrsCardStore {
  get(id: string): Promise<Record<string, unknown> | undefined>;
  put(record: Record<string, unknown>, key: string): Promise<unknown>;
  toArray(): Promise<Record<string, unknown>[]>;
}

const DATABASE_NAME = 'dbms-universe-learner';
const FSRS_STORE = 'fsrsCards';

function requestResult<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function openExistingDatabase(): Promise<IDBDatabase | null> {
  return new Promise((resolve) => {
    let request: IDBOpenDBRequest;
    try { request = indexedDB.open(DATABASE_NAME); } catch { resolve(null); return; }
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => resolve(null);
    request.onblocked = () => resolve(null);
  });
}

/** `null` means the browser cannot report whether the database exists. */
async function existingDatabaseExists(): Promise<boolean | null> {
  try {
    if (typeof indexedDB.databases !== 'function') return null;
    const databases = await indexedDB.databases();
    return databases.some((entry) => entry.name === DATABASE_NAME);
  } catch { return null; }
}

async function resolveFsrsCardStore(): Promise<FsrsCardStore | null> {
  const dexie = getLearnerDatabase();
  if (!dexie) return null;
  let raw: IDBDatabase | null = null;
  const exists = await existingDatabaseExists();
  if (exists === false) {
    // Fresh browser: let Dexie create every declared store.
    try { await dexie.open(); } catch { return null; }
    raw = await openExistingDatabase();
  } else if (exists === true) {
    // Never open a pre-existing database through Dexie: its schema auto-patch
    // can change versions or rebuild stores. Raw access cannot mutate schema.
    raw = await openExistingDatabase();
  } else {
    // Without indexedDB.databases(), probe without requesting a version. An
    // empty probe result means this call created a blank database, so Dexie
    // may safely create the schema in it.
    raw = await openExistingDatabase();
    if (raw && raw.objectStoreNames.length === 0) {
      raw.close();
      raw = null;
      try { await dexie.open(); } catch { return null; }
      raw = await openExistingDatabase();
    }
  }
  if (!raw) return null;
  raw.onversionchange = () => raw?.close();
  if (!raw.objectStoreNames.contains(FSRS_STORE)) { raw.close(); return null; }
  const keyPath = await new Promise<string | null>((resolve) => {
    try {
      const transaction = raw!.transaction(FSRS_STORE, 'readonly');
      resolve((transaction.objectStore(FSRS_STORE).keyPath as string | null) ?? null);
    } catch { resolve(null); }
  });
  const hasKeyPath = Boolean(keyPath);
  const objectStore = (mode: IDBTransactionMode) => raw!.transaction(FSRS_STORE, mode).objectStore(FSRS_STORE);
  return {
    get: (id) => requestResult(objectStore('readonly').get(id)),
    put: (record, key) => requestResult(hasKeyPath ? objectStore('readwrite').put(record) : objectStore('readwrite').put(record, key)),
    toArray: () => requestResult(objectStore('readonly').getAll()),
  };
}

let fsrsCardStore: Promise<FsrsCardStore | null> | null = null;

export function getFsrsCardStore(): Promise<FsrsCardStore | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  if (!fsrsCardStore) {
    fsrsCardStore = resolveFsrsCardStore().catch(() => null);
  }
  return fsrsCardStore;
}
