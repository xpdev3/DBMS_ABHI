import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Braces,
  Check,
  ChevronRight,
  Clock3,
  Database,
  FlaskConical,
  Layers3,
  Play,
  Plus,
  Sparkles,
  Target,
  Zap,
} from 'lucide-react';
import { allLessons, modules } from '../data/curriculum';
import { labs } from '../data/labs';
import { dueReviewCards, readSnapshot, type LearnerSnapshot } from '../lib/learnerStore';
import { createEnergyFibresScene, type EnergyFibresScene } from '../lib/energyFibresScene';
import {
  energyScrollUnitsAtScroll,
  energyStoryTimeAtScrollUnits,
  energyTrackHeight,
  smoothEnergyScroll,
} from '../lib/energyFibresMath';
import { updateEnergyDom } from '../lib/energyFibresDom';

interface ScrambleLineProps {
  text: string;
  start: number;
  source?: 'intro' | 'story';
  className?: string;
}

function ScrambleLine({ text, start, source = 'story', className = '' }: ScrambleLineProps) {
  return (
    <span className={`energy-scramble ${className}`} data-scramble data-start={start} data-source={source}>
      <span className="sr-only">{text}</span>
      {Array.from(text).map((character, index) => (
        <span aria-hidden="true" data-scramble-char data-original={character} key={`${index}-${character}`}>{character}</span>
      ))}
    </span>
  );
}

interface DashboardStats {
  snapshot: LearnerSnapshot;
  accuracy: number;
  due: number;
  completed: number;
  bookmarks: number;
  recentQueries: string[];
}

const emptyStats: DashboardStats = { snapshot: { version: 1, lessonProgress: {}, attempts: [], projectProgress: {}, labProgress: {}, reviewCards: [] }, accuracy: 0, due: 0, completed: 0, bookmarks: 0, recentQueries: [] };

function readDashboardStats(): DashboardStats {
  const snapshot = readSnapshot();
  const correct = snapshot.attempts.filter((attempt) => attempt.correct).length;
  let bookmarks = 0;
  let recentQueries: string[] = [];
  try {
    bookmarks = JSON.parse(localStorage.getItem('dbms-bookmarks') || '[]').length || 0;
    const queries = JSON.parse(localStorage.getItem('dbms-recent-queries') || '[]');
    if (Array.isArray(queries)) recentQueries = queries.filter((query): query is string => typeof query === 'string').slice(0, 3);
  } catch { /* Storage is optional; the dashboard remains usable without it. */ }
  return {
    snapshot,
    accuracy: snapshot.attempts.length ? Math.round((correct / snapshot.attempts.length) * 100) : 0,
    due: dueReviewCards(snapshot).length,
    completed: Object.values(snapshot.lessonProgress).filter(Boolean).length,
    bookmarks,
    recentQueries,
  };
}

function Dashboard({ stats }: { stats: DashboardStats }) {
  const kpis = [
    { label: 'Modules', value: String(modules.length), note: 'connected chapters', icon: Layers3 },
    { label: 'Lessons', value: String(allLessons.length), note: `${stats.completed} completed`, icon: BookOpen },
    { label: 'Accuracy', value: `${stats.accuracy}%`, note: `${stats.snapshot.attempts.length} attempts`, icon: Target },
    { label: 'FSRS reviews', value: String(stats.due), note: stats.due ? 'due for practice' : 'all caught up', icon: Clock3 },
  ];
  const bars = [86, 58, 36, 24, 14];
  const barLabels = ['Parse', 'Plan', 'Store', 'Lock', 'Commit'];
  const opportunities = [
    { title: 'Foundations', meta: '5 lessons · start here', href: '/learn/m01', icon: Database },
    { title: 'Query plans', meta: 'Inspect a real plan', href: '/labs/lab-query-plan', icon: Braces },
    { title: 'B+ trees', meta: 'Insert · search · delete', href: '/labs/lab-bplustree', icon: Layers3 },
    { title: 'Transactions', meta: 'Make work atomic', href: '/labs/lab-locking-deadlock', icon: Zap },
  ];
  return (
    <div className="energy-dashboard" data-energy-dashboard id="dbms-dashboard-card" aria-label="DBMS Universe learning dashboard">
      <div className="energy-dashboard-topbar">
        <div className="energy-dashboard-brand"><span><Database size={14} aria-hidden="true" /></span><strong>DBMS</strong><span>UNIVERSE</span></div>
        <div className="energy-dashboard-status"><span className="energy-live-dot" /><span>LOCAL WORKSPACE</span><span className="energy-dashboard-status-divider" /><span>OFFLINE READY</span></div>
      </div>
      <div className="energy-dashboard-body">
        <aside className="energy-dashboard-sidebar" aria-label="Dashboard navigation">
          <span className="energy-sidebar-label">WORKSPACE</span>
          <a className="is-active" href="/dashboard"><Layers3 size={14} aria-hidden="true" />Dashboard</a>
          <a href="/learn"><BookOpen size={14} aria-hidden="true" />Learn</a>
          <a href="/playground"><Braces size={14} aria-hidden="true" />Playground</a>
          <a href="/labs"><FlaskConical size={14} aria-hidden="true" />Labs</a>
          <a href="/projects"><Sparkles size={14} aria-hidden="true" />Projects</a>
          <span className="energy-sidebar-label energy-sidebar-label--second">LIBRARY</span>
          <a href="/glossary"><BookOpen size={14} aria-hidden="true" />Glossary</a>
          <a href="/notes"><Check size={14} aria-hidden="true" />Notes</a>
          <div className="energy-sidebar-foot"><span className="energy-live-dot" /><span>Saved in this browser</span></div>
        </aside>
        <div className="energy-dashboard-main">
          <div className="energy-dashboard-heading">
            <div><span className="energy-dashboard-kicker">YOUR LEARNING MAP</span><h2>Good to see you, builder.</h2><p>One query. Every layer. Keep the thread.</p></div>
            <span className="energy-dashboard-chip"><span className="energy-live-dot" />{stats.completed} lessons complete</span>
          </div>
          <div className="energy-kpi-grid">
            {kpis.map(({ label, value, note, icon: Icon }) => <div className="energy-kpi" key={label}><div className="energy-kpi-label"><Icon size={13} aria-hidden="true" /><span>{label}</span></div><strong>{value}</strong><small>{note}</small></div>)}
          </div>
          <div className="energy-dashboard-grid">
            <section className="energy-output-card" aria-labelledby="energy-output-title">
              <div className="energy-card-heading"><div><span>QUERY CONFIDENCE</span><h3 id="energy-output-title">Output by layer</h3></div><span className="energy-card-chip">Live path</span></div>
              <div className="energy-bars" role="img" aria-label="Query confidence by database layer: parse 86 percent, plan 58 percent, storage 36 percent, locking 24 percent, commit 14 percent">
                {bars.map((value, index) => <div className="energy-bar-column" key={barLabels[index]}><span className="energy-bar-value">{value}%</span><div className="energy-bar-track"><span className="energy-bar" style={{ height: `${value}%`, '--bar-depth': `${index * 2}px` } as CSSProperties} /></div><small>{barLabels[index]}</small></div>)}
              </div>
              <div className="energy-chart-axis"><span>APR 12</span><span>APR 13</span><span>APR 14</span><span>APR 15</span><span>APR 16</span><span>APR 17</span></div>
            </section>
            <section className="energy-news-card" aria-labelledby="energy-news-title">
              <div className="energy-card-heading"><div><span>RECENT SIGNALS</span><h3 id="energy-news-title">Latest from your universe</h3></div><ArrowUpRight size={15} aria-hidden="true" /></div>
              <a href="/labs/lab-bplustree"><span className="energy-news-icon"><Database size={14} aria-hidden="true" /></span><span><strong>B+ tree deletion is ready</strong><small>Remove a key and inspect the repaired tree.</small></span><ChevronRight size={13} aria-hidden="true" /></a>
              <a href="/playground"><span className="energy-news-icon"><Play size={14} aria-hidden="true" /></span><span><strong>Run SQL without a server</strong><small>SQLite, PostgreSQL and DuckDB, locally.</small></span><ChevronRight size={13} aria-hidden="true" /></a>
              {stats.recentQueries.length > 0 && <div className="energy-recent-query"><span>RECENT QUERY</span><code>{stats.recentQueries[0].split('\n')[0]}</code></div>}
            </section>
          </div>
          <div className="energy-opportunities-heading"><div><span>CONTINUE EXPLORING</span><h3>Renewable opportunities</h3></div><a href="/learn">View all chapters <ArrowRight size={13} aria-hidden="true" /></a></div>
          <div className="energy-opportunity-grid">{opportunities.map(({ title, meta, href, icon: Icon }) => <a href={href} key={title}><span><Icon size={15} aria-hidden="true" /></span><strong>{title}</strong><small>{meta}</small><ArrowUpRight size={13} aria-hidden="true" /></a>)}</div>
          <div className="energy-dashboard-actions"><a className="energy-dashboard-primary" href="/learn">Enter Learn <ArrowRight size={15} aria-hidden="true" /></a><a className="energy-dashboard-secondary" href="/playground"><Play size={14} aria-hidden="true" />Open Playground</a><span className="energy-dashboard-note"><span className="energy-live-dot" />{labs.length} labs · no account required</span></div>
        </div>
      </div>
    </div>
  );
}

export default function EnergyFibres() {
  const rootRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stats, setStats] = useState<DashboardStats>(emptyStats);
  const [webgl, setWebgl] = useState<'pending' | 'ready' | 'fallback'>('pending');
  const [reducedMotion, setReducedMotion] = useState(false);
  const moduleCount = useMemo(() => modules.length, []);

  useEffect(() => {
    setStats(readDashboardStats());
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => setReducedMotion(query.matches);
    updatePreference();
    query.addEventListener('change', updatePreference);
    return () => query.removeEventListener('change', updatePreference);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    if (!root || !canvas) return;
    let frameId = 0;
    let previousTimestamp = 0;
    let startedAt = 0;
    let currentScroll = energyScrollUnitsAtScroll(window.scrollY, window.innerHeight);
    let trackHeight = energyTrackHeight(window.innerHeight);
    let disposed = false;
    let scene: EnergyFibresScene | null = null;
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    let reduced = media.matches;
    const onMotionChange = (event: MediaQueryListEvent) => {
      reduced = event.matches;
      setReducedMotion(reduced);
      if (reduced) currentScroll = energyScrollUnitsAtScroll(window.scrollY, window.innerHeight);
    };
    media.addEventListener('change', onMotionChange);

    const resize = () => {
      trackHeight = energyTrackHeight(window.innerHeight);
      const track = root.querySelector<HTMLElement>('#track');
      if (track) track.style.height = `${trackHeight}px`;
      scene?.resize(window.innerWidth, window.innerHeight);
    };
    resize();
    window.addEventListener('resize', resize);

    try {
      scene = createEnergyFibresScene(canvas);
      if (scene) {
        scene.resize(window.innerWidth, window.innerHeight);
        setWebgl('ready');
      } else {
        setWebgl('fallback');
        root.dataset.webgl = 'fallback';
      }
    } catch {
      setWebgl('fallback');
      root.dataset.webgl = 'fallback';
    }

    const onContextLost = (event: Event) => {
      event.preventDefault();
      setWebgl('fallback');
      root.dataset.webgl = 'fallback';
    };
    canvas.addEventListener('webglcontextlost', onContextLost);

    const tick = (timestamp: number) => {
      if (disposed) return;
      if (!startedAt) startedAt = timestamp;
      // Consume real elapsed time on slow GPUs; cap only tab-resume jumps.
      const delta = previousTimestamp ? Math.min(250, timestamp - previousTimestamp) : 16;
      previousTimestamp = timestamp;
      const target = energyScrollUnitsAtScroll(window.scrollY, window.innerHeight);
      currentScroll = smoothEnergyScroll(currentScroll, target, delta, reduced);
      const tau = energyStoryTimeAtScrollUnits(currentScroll);
      const introTime = reduced ? 10 : Math.max(0, (timestamp - startedAt) / 1000);
      updateEnergyDom(root, { storyTime: tau, introTime, scrollY: window.scrollY, trackHeight, reducedMotion: reduced });
      if (scene && root.dataset.stageActive !== 'false') scene.update({ storyTime: tau, time: reduced ? 0 : (timestamp - startedAt) / 1000, introTime, reducedMotion: reduced });
      frameId = window.requestAnimationFrame(tick);
    };
    frameId = window.requestAnimationFrame(tick);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', resize);
      media.removeEventListener('change', onMotionChange);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      scene?.dispose();
      const header = document.querySelector<HTMLElement>('.site-header');
      if (header) header.style.opacity = '';
    };
  }, []);

  return (
    <section className="energy-experience" ref={rootRef} data-energy-experience data-webgl={webgl} data-reduced-motion={reducedMotion ? 'true' : 'false'} aria-label="DBMS Universe interactive database story">
      <div id="track" className="energy-track" aria-hidden="true" />
      <div id="stage" className="energy-stage" data-stage-active="true">
        <canvas ref={canvasRef} className="energy-canvas" aria-hidden="true" />
        <div className="energy-stage-vignette" aria-hidden="true" />
        <div className="energy-fallback-field" aria-hidden="true"><span /><span /><span /></div>
        <div className="energy-hero" data-energy-hero>
          <div className="energy-hero-copy">
            <span className="energy-eyebrow"><span className="energy-ring-icon" aria-hidden="true" /><ScrambleLine text="DATABASE INTELLIGENCE" start={0.13} source="intro" /></span>
            <h1><ScrambleLine text="Learn the database" start={0.13} source="intro" /><br /><ScrambleLine text="beneath the query." start={0.13} source="intro" /></h1>
            <p data-energy-hero-subtitle>Follow one SQL statement through meaning, planning, storage, locks and durable results. Build a mental model you can use.</p>
            <div className="energy-hero-actions">
              <a className="energy-primary-cta" data-energy-primary-cta href="/learn">Enter Learn <span className="energy-cta-disc"><Plus size={16} aria-hidden="true" /></span></a>
              <a className="energy-secondary-cta" data-energy-secondary-cta href="/playground">Open Playground <ArrowUpRight size={15} aria-hidden="true" /></a>
            </div>
            <span className="energy-hero-note"><span className="energy-live-dot" />Offline-first · real SQL in your browser</span>
          </div>
        </div>
        <div className="energy-platform" data-energy-platform>
          <div className="energy-story-copy">
            <span className="energy-eyebrow"><span className="energy-ring-icon" aria-hidden="true" /><ScrambleLine text="ABOUT THE PLATFORM" start={4.8} /></span>
            <h2><ScrambleLine text="One platform." start={4.8} /><br /><ScrambleLine text="Endless clarity." start={5.07} /></h2>
            <p>We unify generation, storage and demand into one solution — so you can focus on the query, not maintaining the machinery.</p>
            <a className="energy-story-link" href="/learn/m01">Start with the fundamentals <ArrowRight size={14} aria-hidden="true" /></a>
          </div>
        </div>
        <div className="energy-solution" data-energy-solution>
          <div className="energy-story-copy">
            <span className="energy-eyebrow"><span className="energy-ring-icon" aria-hidden="true" /><ScrambleLine text="THE SOLUTION" start={14} /></span>
            <h2><ScrambleLine text="Understand the engine." start={14} /><br /><ScrambleLine text="Own the query." start={14.27} /></h2>
          </div>
        </div>
        <Dashboard stats={stats} />
        <div className="energy-stage-caption" aria-hidden="true"><span>DBMS UNIVERSE</span><span>SCROLL TO EXPLORE</span></div>
      </div>
      <div className="energy-entries" aria-label="Explore DBMS Universe">
        <div className="energy-entries-intro"><span className="energy-eyebrow"><span className="energy-ring-icon" aria-hidden="true" />CHOOSE YOUR NEXT QUERY</span><h2>From first principles<br />to production thinking.</h2><p>{moduleCount} chapters, {allLessons.length} guided lessons, and {labs.length} places to experiment. Every path works offline.</p></div>
        <div className="energy-entry-list">
          {[
            { href: '/learn', number: '01', title: 'Learn', detail: 'A complete curriculum, one idea at a time.', icon: BookOpen },
            { href: '/playground', number: '02', title: 'Playground', detail: 'Run real SQL against local datasets.', icon: Braces },
            { href: '/labs', number: '03', title: 'Labs', detail: 'See the machinery inside the database.', icon: FlaskConical },
            { href: '/practice', number: '04', title: 'Practice', detail: 'Turn recognition into recall.', icon: Target },
            { href: '/projects', number: '05', title: 'Projects', detail: 'Build something that holds together.', icon: Sparkles },
          ].map(({ href, number, title, detail, icon: Icon }) => <a href={href} key={href}><span className="energy-entry-number">{number}</span><span className="energy-entry-icon"><Icon size={19} aria-hidden="true" /></span><span className="energy-entry-copy"><strong>{title}</strong><small>{detail}</small></span><ArrowUpRight size={18} aria-hidden="true" /></a>)}
        </div>
      </div>
      <noscript><div className="energy-noscript"><h2>Explore DBMS Universe</h2><p>The interactive story needs JavaScript. All lessons, labs, and SQL tools remain available through these links.</p><a href="/learn">Enter Learn</a><a href="/playground">Open Playground</a></div></noscript>
    </section>
  );
}
