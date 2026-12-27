import type { SearchItem } from '../lib/searchIndex';

export default function SearchResults({ items, query }: { items: SearchItem[]; query: string }) {
  if (items.length === 0) return <div className="empty-state"><strong>No results for “{query}”</strong><p>Try a DBMS term, lesson title, lab, or question keyword.</p></div>;
  return <div className="search-results">{items.map((item) => <a className="search-result card card-pad" href={item.url} key={item.id}><div className="row-between wrap"><span className="badge badge-accent">{item.kind}</span>{item.module && <span className="mono faint">{item.module.toUpperCase()}</span>}</div><h3>{item.title}</h3><p className="muted">{item.content.slice(0, 220)}{item.content.length > 220 ? '…' : ''}</p><span className="text-link">Open →</span></a>)}</div>;
}
