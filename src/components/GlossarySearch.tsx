import { useMemo, useState } from 'react';
import { glossary, glossarySlug } from '../data/glossary';

export default function GlossarySearch() {
  const [query, setQuery] = useState('');
  const filtered = useMemo(
    () => glossary.filter((item) => `${item.term} ${item.definition} ${item.symbol || ''}`.toLowerCase().includes(query.toLowerCase())),
    [query],
  );

  return (
    <div className="stack" style={{ gap: 20 }}>
      <label>
        <span className="field-label">Search the glossary</span>
        <input className="input" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try ‘index’, ‘NULL’, or ‘serializable’" />
      </label>
      <div className="grid grid-2">
        {filtered.map((item) => (
          <article className="card card-pad glossary-card" id={glossarySlug(item.term)} key={item.term} data-glossary-term={item.term}>
            <div className="row-between">
              <h3>{item.term}</h3>
              {item.symbol && <code className="mono">{item.symbol}</code>}
            </div>
            <p>{item.definition}</p>
            <a className="text-link" href={`/learn/${item.module}/${item.module}-l01`}>Related module {item.module.toUpperCase()} →</a>
          </article>
        ))}
      </div>
      {filtered.length === 0 && <div className="empty-state">No glossary terms match that search.</div>}
    </div>
  );
}
