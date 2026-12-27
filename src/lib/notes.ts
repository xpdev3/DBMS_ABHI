export interface StudyNote {
  id: string;
  title: string;
  content: string;
  lessonId?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
}

export interface LessonBookmark {
  id: string;
  lessonId: string;
  headingSlug?: string;
  note?: string;
  createdAt: string;
}

const NOTES_KEY = 'dbms-notes';
const BOOKMARKS_KEY = 'dbms-bookmarks';

function readJson<T>(key: string, fallback: T): T {
  if (typeof localStorage === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) as T : fallback;
  } catch { return fallback; }
}

function writeJson(key: string, value: unknown) {
  if (typeof localStorage === 'undefined') return;
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Private browsing may disable storage. */ }
}

export function readNotes(): StudyNote[] {
  const value = readJson<unknown>(NOTES_KEY, []);
  if (!Array.isArray(value)) return [];
  return value.filter((note): note is Partial<StudyNote> & { title: string; content: string } => Boolean(note) && typeof note === 'object' && typeof (note as StudyNote).title === 'string' && typeof (note as StudyNote).content === 'string').map((note, index) => ({
    id: typeof note.id === 'string' ? note.id : `note-${index}-${Date.now()}`,
    title: note.title,
    content: note.content,
    lessonId: typeof note.lessonId === 'string' ? note.lessonId : undefined,
    tags: Array.isArray(note.tags) ? note.tags.filter((tag): tag is string => typeof tag === 'string') : [],
    createdAt: typeof note.createdAt === 'string' ? note.createdAt : new Date().toISOString(),
    updatedAt: typeof note.updatedAt === 'string' ? note.updatedAt : new Date().toISOString(),
  }));
}

export function writeNotes(notes: StudyNote[]) {
  writeJson(NOTES_KEY, notes);
  return notes;
}

export function saveNote(input: Pick<StudyNote, 'title' | 'content'> & Partial<StudyNote>): StudyNote[] {
  const notes = readNotes();
  const now = new Date().toISOString();
  const note: StudyNote = {
    id: input.id ?? `note-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: input.title.trim(),
    content: input.content.trim(),
    lessonId: input.lessonId || undefined,
    tags: [...new Set((input.tags ?? []).map((tag) => tag.trim().toLowerCase()).filter(Boolean))],
    createdAt: input.createdAt ?? now,
    updatedAt: now,
  };
  const index = notes.findIndex((item) => item.id === note.id);
  if (index >= 0) notes[index] = note;
  else notes.unshift(note);
  return writeNotes(notes);
}

export function deleteNote(id: string) {
  return writeNotes(readNotes().filter((note) => note.id !== id));
}

export function importNotes(text: string): StudyNote[] {
  let value: unknown;
  try { value = JSON.parse(text); } catch { throw new Error('Choose a valid notes JSON export.'); }
  if (!Array.isArray(value)) throw new Error('The notes export must be an array.');
  const temporaryKey = `${NOTES_KEY}-import`;
  writeJson(temporaryKey, value);
  const imported = readJson<StudyNote[]>(temporaryKey, []);
  if (typeof localStorage !== 'undefined') localStorage.removeItem(temporaryKey);
  if (!Array.isArray(imported)) throw new Error('The notes export could not be read.');
  const existing = readNotes();
  const byId = new Map(existing.map((note) => [note.id, note]));
  for (const note of imported) {
    if (note && typeof note.title === 'string' && typeof note.content === 'string') byId.set(note.id || `note-${Date.now()}-${Math.random()}`, { ...note, tags: note.tags ?? [] });
  }
  return writeNotes([...byId.values()]);
}

export function notesMarkdown(notes: StudyNote[]) {
  return notes.map((note) => `# ${note.title}\n\n${note.lessonId ? `Lesson: \`${note.lessonId}\`\n\n` : ''}${note.tags.length ? `Tags: ${note.tags.map((tag) => `\`${tag}\``).join(', ')}\n\n` : ''}${note.content}`).join('\n\n---\n\n');
}

function escapeHtml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
}

export function notesHtml(notes: StudyNote[]) {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>DBMS Universe study sheet</title><style>body{max-width:72ch;margin:2rem auto;padding:0 1rem;font:16px/1.6 Georgia,serif;color:#17202a}h1,h2{font-family:system-ui,sans-serif}article{border-top:1px solid #ccd3da;padding:1.2rem 0}.tags{color:#52606d;font:13px system-ui,sans-serif}pre{white-space:pre-wrap;background:#f4f6f8;padding:1rem}@media print{body{margin:0}article{break-inside:avoid}}</style></head><body><h1>DBMS Universe study sheet</h1>${notes.map((note) => `<article><h2>${escapeHtml(note.title)}</h2>${note.lessonId ? `<p class="tags">Lesson ${escapeHtml(note.lessonId)}</p>` : ''}${note.tags.length ? `<p class="tags">${note.tags.map(escapeHtml).join(' · ')}</p>` : ''}<p>${escapeHtml(note.content).replaceAll('\n', '<br>')}</p></article>`).join('')}</body></html>`;
}

export function readBookmarks(): LessonBookmark[] {
  const value = readJson<unknown>(BOOKMARKS_KEY, []);
  return Array.isArray(value) ? value as LessonBookmark[] : [];
}

export function toggleBookmark(lessonId: string, headingSlug?: string) {
  const bookmarks = readBookmarks();
  const existing = bookmarks.find((bookmark) => bookmark.lessonId === lessonId && bookmark.headingSlug === headingSlug);
  const next = existing ? bookmarks.filter((bookmark) => bookmark !== existing) : [...bookmarks, { id: `bookmark-${Date.now()}`, lessonId, headingSlug, createdAt: new Date().toISOString() }];
  writeJson(BOOKMARKS_KEY, next);
  return next;
}
