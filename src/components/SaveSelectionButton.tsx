import { useState } from 'react';
import { saveNote } from '../lib/notes';

export default function SaveSelectionButton({ lessonId }: { lessonId: string }) {
  const [message, setMessage] = useState('');
  const saveSelection = () => {
    const selection = window.getSelection()?.toString().trim();
    if (!selection) {
      setMessage('Select a passage in the lesson first.');
      return;
    }
    saveNote({ title: `${lessonId} highlighted passage`, content: selection, lessonId, tags: ['highlight'] });
    setMessage('Highlight saved to Notes.');
    window.getSelection()?.removeAllRanges();
  };
  return <span className="inline-flex items-center gap-2"><button type="button" className="button button-secondary button-small" onClick={saveSelection}>Save selected passage</button>{message && <span className="faint" role="status">{message}</span>}</span>;
}
