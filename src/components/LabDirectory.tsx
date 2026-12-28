import { useMemo, useState } from 'react';
import { labs } from '../data/labs';
import { getModule } from '../data/curriculum';

export default function LabDirectory() {
  const [query, setQuery] = useState('');
  const [module, setModule] = useState('ALL');
  const filtered = useMemo(() => labs.filter((lab) => {
    const matchesModule = module === 'ALL' || lab.module === module;
    const matchesQuery = !query.trim() || `${lab.title} ${lab.description} ${lab.engine}`.toLowerCase().includes(query.trim().toLowerCase());
    return matchesModule && matchesQuery;
  }), [module, query]);

  return (
    <div className="stack" style={{ gap: 22 }}>
      <div className="filter-bar"><label className="filter-field" style={{ flex: '1 1 260px' }}><span className="field-label">Search laboratories</span><input className="input" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try ‘tree’, ‘lock’, or ‘recovery’" /></label><label className="filter-field"><span className="field-label">Module</span><select className="select" value={module} onChange={(event) => setModule(event.target.value)}><option value="ALL">All modules</option>{[...new Set(labs.map((lab) => lab.module))].sort((a, b) => a.localeCompare(b)).map((id) => <option value={id} key={id}>{id.toUpperCase()} · {getModule(id)?.title}</option>)}</select></label><span className="badge badge-accent">{filtered.length} labs</span></div>
      <div className="grid grid-3">
        {filtered.map((lab) => <a className="card lab-card" href={`/labs/${lab.id}`} key={lab.id}><div className="row-between"><span className="module-number">{String(lab.number).padStart(2, '0')}</span><span className={`badge ${lab.interactive ? 'badge-green' : 'badge-amber'}`}>{lab.interactive ? 'INTERACTIVE' : 'BLUEPRINT'}</span></div><h3>{lab.title}</h3><p>{lab.description}</p><div className="lab-card-footer"><span className="mono">{lab.module.toUpperCase()} · {lab.engine}</span><span aria-hidden="true">→</span></div></a>)}
      </div>
      {filtered.length === 0 && <div className="empty-state">No laboratories match your filters.</div>}
    </div>
  );
}
