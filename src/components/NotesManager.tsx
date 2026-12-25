import { useEffect, useState } from 'react';

interface Note { id: string; title: string; content: string; updatedAt: string }

export default function NotesManager() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => {
    try {
      setNotes(JSON.parse(localStorage.getItem('dbms-notes') || '[]') as Note[]);
    } catch {
      setNotes([]);
    }
  }, []);

  const persist = (next: Note[]) => {
    setNotes(next);
    localStorage.setItem('dbms-notes', JSON.stringify(next));
  };
  const addNote = () => {
    if (!title.trim() || !content.trim()) return;
    persist([{ id: String(Date.now()), title: title.trim(), content: content.trim(), updatedAt: new Date().toISOString() }, ...notes]);
    setTitle('');
    setContent('');
  };
  const exportNotes = () => {
    const url = URL.createObjectURL(new Blob([notes.map((note) => `# ${note.title}\n\n${note.content}`).join('\n\n---\n\n')], { type: 'text/markdown' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'dbms-universe-notes.md';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="stack" style={{ gap: 20 }}>
      <div className="card card-pad"><span className="eyebrow">New note</span><div className="stack" style={{ marginTop: 14 }}><label><span className="field-label">Title</span><input className="input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="A concept I want to revisit" /></label><label><span className="field-label">Markdown note</span><textarea className="textarea" value={content} onChange={(event) => setContent(event.target.value)} placeholder="Write a explanation, question, or SQL snippet…" /></label><div className="button-row"><button type="button" className="button button-primary button-small" onClick={addNote} disabled={!title.trim() || !content.trim()}>Save note</button><button type="button" className="button button-secondary button-small" onClick={exportNotes} disabled={notes.length === 0}>Export Markdown</button></div></div></div>
      <div className="row-between"><h2>Saved notes</h2><span className="badge">{notes.length} notes</span></div>
      {notes.length === 0 ? <div className="empty-state card">No notes yet. Your first revision note can start here.</div> : <div className="notes-list">{notes.map((note) => <article className="card card-pad note-card" key={note.id}><div className="row-between"><h3>{note.title}</h3><button type="button" className="text-link" onClick={() => persist(notes.filter((item) => item.id !== note.id))}>Delete</button></div><p>{note.content}</p><span className="faint" style={{ fontSize: 11 }}>{new Date(note.updatedAt).toLocaleString()}</span></article>)}</div>}
      <p className="faint" style={{ fontSize: 12 }}>Notes are private to this browser and are not uploaded anywhere.</p>
    </div>
  );
}
