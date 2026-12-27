import { useEffect, useMemo, useState } from 'react';
import { deleteNote, importNotes, notesHtml, notesMarkdown, readBookmarks, readNotes, saveNote, type StudyNote } from '../lib/notes';

function download(text: string, name: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  URL.revokeObjectURL(url);
}

export default function NotesManager() {
  const [notes, setNotes] = useState<StudyNote[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [lessonId, setLessonId] = useState('');
  const [tags, setTags] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filter, setFilter] = useState('');
  const [message, setMessage] = useState('');
  const bookmarks = readBookmarks();

  useEffect(() => {
    setNotes(readNotes());
    setLessonId(new URLSearchParams(window.location.search).get('lesson') ?? '');
  }, []);

  const filtered = useMemo(() => notes.filter((note) => {
    const needle = filter.trim().toLowerCase();
    return !needle || `${note.title} ${note.content} ${note.tags.join(' ')} ${note.lessonId ?? ''}`.toLowerCase().includes(needle);
  }), [filter, notes]);

  const addNote = () => {
    if (!title.trim() || !content.trim()) return;
    const next = saveNote({ id: editingId ?? undefined, title, content, lessonId, tags: tags.split(',') });
    setNotes(next);
    setTitle('');
    setContent('');
    setLessonId('');
    setTags('');
    setEditingId(null);
    setMessage(editingId ? 'Note updated.' : 'Note saved.');
  };
  const editNote = (note: StudyNote) => {
    setEditingId(note.id);
    setTitle(note.title);
    setContent(note.content);
    setLessonId(note.lessonId ?? '');
    setTags(note.tags.join(', '));
  };
  const exportNotes = () => download(notesMarkdown(notes), 'dbms-universe-notes.md', 'text/markdown');
  const exportHtml = () => download(notesHtml(notes), 'dbms-universe-study-sheet.html', 'text/html');
  const importFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      setNotes(importNotes(await file.text()));
      setMessage('Notes imported.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Notes could not be imported.');
    }
  };

  return (
    <div className="stack" style={{ gap: 20 }}>
      {message && <div className="callout callout-green" role="status">{message}</div>}
      <div className="card card-pad"><span className="eyebrow">{editingId ? 'Edit note' : 'New note'}</span><div className="stack" style={{ marginTop: 14 }}><label><span className="field-label">Title</span><input className="input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="A concept I want to revisit" /></label><label><span className="field-label">Lesson ID (optional)</span><input className="input mono" value={lessonId} onChange={(event) => setLessonId(event.target.value)} placeholder="m09-l02" /></label><label><span className="field-label">Markdown note</span><textarea className="textarea" value={content} onChange={(event) => setContent(event.target.value)} placeholder="Write an explanation, question, or SQL snippet…" /></label><label><span className="field-label">Tags (comma separated)</span><input className="input" value={tags} onChange={(event) => setTags(event.target.value)} placeholder="normalization, gate" /></label><div className="button-row"><button type="button" className="button button-primary button-small" onClick={addNote} disabled={!title.trim() || !content.trim()}>{editingId ? 'Update note' : 'Save note'}</button>{editingId && <button type="button" className="button button-secondary button-small" onClick={() => { setEditingId(null); setTitle(''); setContent(''); setLessonId(''); setTags(''); }}>Cancel edit</button>}<button type="button" className="button button-secondary button-small" onClick={exportNotes} disabled={notes.length === 0}>Export Markdown</button><button type="button" className="button button-secondary button-small" onClick={exportHtml} disabled={notes.length === 0}>Export study sheet HTML</button><label className="button button-secondary button-small file-button">Import notes JSON<input type="file" accept=".json,application/json" onChange={(event) => void importFile(event.target.files?.[0])} /></label></div></div></div>
      <div className="row-between wrap"><h2>Saved notes</h2><div className="row"><input className="input" type="search" aria-label="Filter notes" value={filter} onChange={(event) => setFilter(event.target.value)} placeholder="Filter notes or tags" /><span className="badge">{notes.length} notes</span></div></div>
      {bookmarks.length > 0 && <section className="card card-pad"><span className="eyebrow">Bookmarks</span><div className="track-list" style={{ marginTop: 10 }}>{bookmarks.map((bookmark) => <a className="badge badge-accent" href={`/learn/${bookmark.lessonId.split('-')[0]}/${bookmark.lessonId}${bookmark.note ? `?note=${encodeURIComponent(bookmark.note)}` : ''}`} key={bookmark.id}>{bookmark.lessonId}{bookmark.headingSlug ? `#${bookmark.headingSlug}` : ''}</a>)}</div></section>}
      {filtered.length === 0 ? <div className="empty-state card">{notes.length === 0 ? 'No notes yet. Your first revision note can start here.' : 'No notes match this filter.'}</div> : <div className="notes-list">{filtered.map((note) => <article className="card card-pad note-card" key={note.id}><div className="row-between"><h3>{note.title}</h3><div className="button-row"><button type="button" className="text-link" onClick={() => editNote(note)}>Edit</button><button type="button" className="text-link" onClick={() => setNotes(deleteNote(note.id))}>Delete</button></div></div>{note.lessonId && <a className="text-link" href={`/learn/${note.lessonId.split('-')[0]}/${note.lessonId}`}>Lesson {note.lessonId}</a>}<p style={{ whiteSpace: 'pre-wrap' }}>{note.content}</p><div className="track-list">{note.tags.map((tag) => <span className="badge" key={tag}>#{tag}</span>)}</div><span className="faint" style={{ fontSize: 11 }}>{new Date(note.updatedAt).toLocaleString()}</span></article>)}</div>}
      <p className="faint" style={{ fontSize: 12 }}>Notes, tags, and bookmarks are private to this browser and are not uploaded anywhere. HTML export is escaped and print-ready.</p>
    </div>
  );
}
