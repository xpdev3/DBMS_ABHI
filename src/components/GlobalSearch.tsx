import { useEffect, useRef, useState } from 'react';
import type { SearchItem } from '../lib/searchIndex';
import SearchResults from './SearchResults';

export default function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<SearchItem[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((current) => !current);
      }
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    inputRef.current?.focus();
    const trapFocus = (event: KeyboardEvent) => {
      if (event.key !== 'Tab' || !dialogRef.current) return;
      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'))
        .filter((element) => element.getClientRects().length > 0);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!dialogRef.current.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', trapFocus);
    return () => {
      document.removeEventListener('keydown', trapFocus);
      const returnTarget = previouslyFocused && previouslyFocused !== document.body ? previouslyFocused : triggerRef.current;
      returnTarget?.focus();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    let active = true;
    void import('../lib/searchIndex').then(({ searchContent }) => {
      if (active) setItems(searchContent(query));
    });
    return () => { active = false; };
  }, [open, query]);

  return <>
    <button ref={triggerRef} type="button" className="search-trigger" aria-label="Search DBMS Universe" title="Search DBMS Universe (Ctrl+K)" aria-keyshortcuts="Control+K Meta+K" onClick={() => setOpen(true)}>Search <kbd aria-hidden="true" /></button>
    {open && <div className="search-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
      <section ref={dialogRef} className="search-palette" role="dialog" aria-modal="true" aria-label="Global search">
        <div className="row-between"><span className="eyebrow">DBMS Universe · offline index</span><button type="button" className="text-link" onClick={() => setOpen(false)} aria-label="Close search">Esc</button></div>
        <input ref={inputRef} className="input search-input" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search lessons, labs, glossary, and questions…" aria-label="Search DBMS Universe" />
        <SearchResults items={items} query={query} />
        <a className="text-link" href="/search" onClick={() => setOpen(false)}>Open full search page →</a>
      </section>
    </div>}
  </>;
}
