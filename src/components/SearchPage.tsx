import { useEffect, useState } from 'react';
import { searchContent, type SearchItem } from '../lib/searchIndex';
import SearchResults from './SearchResults';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<SearchItem[]>(() => searchContent(''));
  useEffect(() => { setItems(searchContent(query)); }, [query]);
  return <div className="stack" style={{ gap: 20 }}><label><span className="field-label">Search the knowledge graph</span><input autoFocus className="input search-input" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try ‘write skew’, ‘B+ tree’, or ‘normalization’" /></label><p className="muted">Results are indexed locally in your browser. Glossary results link to term deep links; lessons and labs open directly.</p><SearchResults items={items} query={query} /></div>;
}
