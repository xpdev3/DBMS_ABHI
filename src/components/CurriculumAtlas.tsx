import { useEffect, useMemo, useState } from 'react';
import { modules, trackLabels, type Track } from '../data/curriculum';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';

const tracks = Object.keys(trackLabels) as Track[];

export default function CurriculumAtlas() {
  const [query, setQuery] = useState('');
  const [track, setTrack] = useState<'ALL' | Track>('ALL');
  const [selectedId, setSelectedId] = useState(modules[0].id);

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get('track');
    if (requested && tracks.includes(requested as Track)) setTrack(requested as Track);
    const selectHash = () => {
      const id = window.location.hash.slice(1);
      if (modules.some((module) => module.id === id)) setSelectedId(id);
    };
    selectHash();
    window.addEventListener('hashchange', selectHash);
    return () => window.removeEventListener('hashchange', selectHash);
  }, []);

  const filteredModules = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return modules.filter((module) => {
      const matchesTrack = track === 'ALL' || module.tracks.includes(track);
      const matchesQuery = !needle || [module.title, module.description, ...module.lessons.map((lesson) => lesson.title)]
        .some((value) => value.toLowerCase().includes(needle));
      return matchesTrack && matchesQuery;
    });
  }, [query, track]);

  const selected = modules.find((module) => module.id === selectedId) ?? filteredModules[0] ?? modules[0];
  const visibleSelected = filteredModules.some((module) => module.id === selected.id) ? selected : filteredModules[0];

  return (
    <div className="stack" style={{ gap: 24 }}>
      <div className="filter-bar" aria-label="Curriculum filters">
        <label className="filter-field" style={{ flex: '1 1 260px' }}>
          <span className="field-label">Search lessons</span>
          <Input className="input" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try ‘normalization’ or ‘B+ tree’" />
        </label>
        <label className="filter-field">
          <span className="field-label">Learning track</span>
          <select className="select" value={track} onChange={(event) => setTrack(event.target.value as 'ALL' | Track)}>
            <option value="ALL">All tracks</option>
            {tracks.map((item) => <option key={item} value={item}>{trackLabels[item]}</option>)}
          </select>
        </label>
        <Badge className="badge badge-accent" style={{ alignSelf: 'center' }}>{filteredModules.length} {filteredModules.length === 1 ? 'module' : 'modules'}</Badge>
      </div>

      <div className="atlas-layout">
        <aside className="atlas-sidebar" aria-label="Modules">
          <div className="atlas-sidebar-heading"><span className="mono">MODULE INDEX</span><span className="faint">{filteredModules.length}/14</span></div>
          <p className="atlas-mobile-hint">Scroll the module list to browse {filteredModules.length === 1 ? 'the matching module' : `all ${filteredModules.length} modules`}.</p>
          <div className="atlas-module-list">
            {filteredModules.map((module) => (
              <Button
                type="button"
                key={module.id}
                id={module.id}
                variant="ghost"
                className={`atlas-module-button${visibleSelected?.id === module.id ? ' is-active' : ''}`}
                onClick={() => setSelectedId(module.id)}
                aria-pressed={visibleSelected?.id === module.id}
              >
                <span className="module-number">{String(module.number).padStart(2, '0')}</span>
                <span><strong>{module.title}</strong><small>{module.lessons.length} lessons</small></span>
                <span aria-hidden="true">›</span>
              </Button>
            ))}
            {filteredModules.length === 0 && <div className="empty-state">No modules match that search.</div>}
          </div>
        </aside>

        <Card className="card card-pad atlas-detail" aria-live="polite">
          {visibleSelected ? (
            <>
              <div className="row-between wrap">
                <span className="eyebrow">Module {String(visibleSelected.number).padStart(2, '0')}</span>
                <div className="track-list">{visibleSelected.tracks.map((item) => <span className="badge" key={item}>{trackLabels[item]}</span>)}</div>
              </div>
              <h2 style={{ marginTop: 18 }}>{visibleSelected.title}</h2>
              <p className="muted">{visibleSelected.description}</p>
              <div className="row wrap" style={{ margin: '20px 0' }}>
                <span className="badge badge-accent">{visibleSelected.lessons.length} lessons</span>
                {visibleSelected.prerequisites.length > 0 && <div className="track-list prerequisite-list"><span className="badge">Prerequisites:</span>{visibleSelected.prerequisites.map((prerequisite) => {
                  const prerequisiteModule = modules.find((module) => module.id.toLowerCase() === prerequisite.toLowerCase());
                  const prerequisiteId = prerequisiteModule?.id ?? prerequisite;
                  return <a className="badge prerequisite-tag" href={`/atlas#${prerequisiteId}`} onClick={() => setSelectedId(prerequisiteId)} key={prerequisite}>{prerequisiteId.toUpperCase()} · {prerequisiteModule?.title ?? prerequisite}</a>;
                })}</div>}
                {visibleSelected.prerequisites.length === 0 && <span className="badge badge-green">Start here</span>}
              </div>
              <div className="button-row" style={{ marginBottom: 20 }}><Button asChild size="sm" className="button button-primary button-small"><a href={`/learn/${visibleSelected.id}`}>Open illustrated chapter</a></Button></div>
              <hr className="divider" />
              <div className="lesson-list">
                {visibleSelected.lessons.map((lesson, index) => (
                  <a className="lesson-list-item" href={`/learn/${visibleSelected.id}/${lesson.id}`} key={lesson.id}>
                    <span className="lesson-index">{String(index + 1).padStart(2, '0')}</span>
                    <span><strong>{lesson.title}</strong><small>{lesson.summary}</small></span>
                    <span aria-hidden="true">→</span>
                  </a>
                ))}
              </div>
            </>
          ) : <div className="empty-state">Choose a module to see its lessons.</div>}
        </Card>
      </div>
      <div className="callout callout-green">
        <strong>New here? Start with a clear first step.</strong>
        <p className="muted" style={{ marginTop: 6 }}>Begin with Module 01, or jump into a practice question and learn by reasoning it through.</p>
        <div className="button-row" style={{ marginTop: 14 }}>
          <Button asChild className="button button-primary button-small"><a href={`/learn/${modules[0].id}/${modules[0].lessons[0].id}`}>Start the first lesson <span aria-hidden="true">→</span></a></Button>
          <Button asChild variant="outline" className="button button-secondary button-small"><a href="/practice">Try a practice question</a></Button>
        </div>
      </div>
    </div>
  );
}
