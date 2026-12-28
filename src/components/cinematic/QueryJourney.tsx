import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import { registerScrollScene, scrollFractionForStep } from '../../lib/cinematicEngine';

const beats = [
  {
    id: 'hero',
    eyebrow: 'DBMS UNIVERSE / A QUERY, END TO END',
    title: 'Learn the database beneath the query.',
    detail: 'Follow one SQL statement as it becomes meaning, a plan, pages, locks, and a durable result.',
    href: '/learn',
    linkLabel: 'Explore the chapters',
  },
  {
    id: 'parse',
    eyebrow: '01 / PARSE + BIND',
    title: 'Turn text into meaning.',
    detail: 'The parser checks syntax. The catalog resolves products.name and products.price before execution begins.',
    href: '/learn/m01/m01-l01',
    linkLabel: 'Start with the fundamentals',
  },
  {
    id: 'plan',
    eyebrow: '02 / OPTIMIZE',
    title: 'Choose the cheapest honest route.',
    detail: 'The optimizer compares operators. An index lookup can avoid a scan; a sort may still be required.',
    href: '/playground',
    linkLabel: 'Inspect a real query plan',
  },
  {
    id: 'storage',
    eyebrow: '03 / READ STORAGE',
    title: 'Follow the key to the right page.',
    detail: 'A B+ tree narrows the search from root p-04 to leaf p-17. Buffered pages become result tuples.',
    href: '/labs/lab-bplustree',
    linkLabel: 'Open the B+ tree lab',
  },
  {
    id: 'transaction',
    eyebrow: '04 / COORDINATE',
    title: 'Make concurrent work atomic.',
    detail: 'T1 holds the row lock while T2 waits. Commit releases the work; abort undoes it together.',
    href: '/labs/lab-locking-deadlock',
    linkLabel: 'Inspect a locking scenario',
  },
  {
    id: 'distributed',
    eyebrow: '05 / COMMIT ACROSS NODES',
    title: 'One logical result, many replicas.',
    detail: 'Partitions route the work, replicas protect durability, and a quorum acknowledges the commit.',
    href: '/learn/m14',
    linkLabel: 'Enter distributed systems',
  },
] as const;

const pipeline = [
  { title: 'Parse', value: 'SQL → AST' },
  { title: 'Plan', value: 'Index Lookup' },
  { title: 'Storage', value: 'B+ tree p-17' },
  { title: 'Lock', value: 'row 42 · T1' },
  { title: 'Commit', value: 'quorum 2/3' },
] as const;

const details = [
  { label: 'ONE STATEMENT', value: 'SELECT name, price FROM products', note: 'five boundaries · one logical query' },
  { label: 'INPUT', value: 'price < 500', note: 'catalog: products.name · products.price' },
  { label: 'OPERATORS', value: 'Index Lookup → Temp Sort', note: 'output: ordered tuples' },
  { label: 'SEARCH KEY 150', value: 'root p-04 → internal p-09 → leaf p-17', note: 'buffered page → result tuple' },
  { label: 'T1 / T2', value: 'LOCK row 42 / WAIT', note: 'commit releases · abort rolls back' },
  { label: 'PARTITIONS A · B · C', value: '2 of 3 replicas acknowledged', note: 'one coherent logical view' },
] as const;

interface DiagramProps {
  storyTime: number;
  activeStep: number;
  time: number;
  staticMode?: boolean;
}

function QueryJourneyDiagram({ storyTime, activeStep, time, staticMode = false }: DiagramProps) {
  const centers = [78, 219, 360, 501, 642];
  const travel = Math.max(0, Math.min(4, storyTime - 1));
  const packetX = storyTime < 1 ? 40 + Math.max(0, storyTime) * 38 : centers[0] + (travel / 4) * (centers[4] - centers[0]);
  const idle = staticMode ? 0 : Math.sin(time * 1.35) * 3;
  const activeNode = Math.max(-1, Math.min(4, activeStep - 1));
  const detail = details[Math.max(0, Math.min(details.length - 1, activeStep))];
  const title = 'A SQL query moving through parse, plan, storage, transaction, and distributed commit';
  const description = 'The labeled pipeline follows q-01 from SQL text through Index Lookup, B+ tree page p-17, row 42 locking, and a two-of-three replica commit.';

  return (
    <div className="query-diagram" data-query-diagram>
      <svg className="query-svg query-svg--desktop" viewBox="0 0 720 480" role="img" aria-label={`${title}. ${description}`}>
        <rect className="query-svg-bg" x="0" y="0" width="720" height="480" rx="20" />
        <path className="query-grid" d="M24 112H696M24 288H696M120 24V456M240 24V456M360 24V456M480 24V456M600 24V456" />
        <text className="query-svg-kicker" x="24" y="34">QUERY q-01 / LIVE TEACHING MODEL</text>
        <rect className="query-sql-card" x="24" y="48" width="672" height="58" rx="10" />
        <text className="query-sql-text" x="40" y="73">SELECT name, price</text>
        <text className="query-sql-text query-sql-text--muted" x="40" y="93">FROM products WHERE price &lt; 500 ORDER BY price;</text>
        <text className="query-svg-kicker" x="24" y="118">ONE PACKET · FIVE BOUNDARIES</text>
        <line className="query-pipeline-line" x1="78" y1="190" x2="642" y2="190" />
        {pipeline.map((node, index) => {
          const x = centers[index] - 52;
          const active = activeNode === index;
          return <g className={`query-pipeline-node${active ? ' is-active' : ''}`} key={node.title}>
            <rect x={x} y="158" width="104" height="92" rx="12" />
            <text className="query-node-number" x={x + 12} y="178">0{index + 1}</text>
            <text className="query-node-title" x={x + 12} y="201">{node.title}</text>
            <text className="query-node-value" x={x + 12} y="224">{node.value}</text>
            <text className="query-node-value query-node-value--faint" x={x + 12} y="241">{index === 2 ? 'root → leaf' : index === 4 ? 'durable' : 'ready'}</text>
          </g>;
        })}
        <g className="query-packet" transform={`translate(${packetX} ${142 + idle})`}>
          <rect x="-25" y="-13" width="50" height="26" rx="7" />
          <text x="0" y="4" textAnchor="middle">q-01</text>
        </g>
        <rect className="query-detail-card" x="24" y="320" width="672" height="136" rx="12" />
        <text className="query-detail-label" x="42" y="348">{detail.label}</text>
        <text className="query-detail-value" x="42" y="378">{detail.value}</text>
        <text className="query-detail-note" x="42" y="405">{detail.note}</text>
      </svg>

      <div className="query-mobile-diagram" data-mobile-diagram="query-journey" role="img" aria-label={`${title}. ${description}`}>
        <div className="query-mobile-query"><span>q-01</span><code>SELECT name, price FROM products WHERE price &lt; 500;</code></div>
        <ol style={{ '--query-progress': `${Math.max(0, Math.min(1, storyTime / 5)) * 100}%` } as CSSProperties}>
          {pipeline.map((node, index) => <li key={node.title} className={activeNode === index ? 'is-active' : ''}>
            <span className="query-mobile-number">0{index + 1}</span>
            <div><strong>{node.title}</strong><small>{node.value}</small></div>
          </li>)}
        </ol>
        <p><strong>{detail.label}</strong><span>{detail.value}</span><small>{detail.note}</small></p>
      </div>
    </div>
  );
}

interface FrameState {
  storyTime: number;
  activeStep: number;
  time: number;
}

export default function QueryJourney() {
  const [frame, setFrame] = useState<FrameState>({ storyTime: 0, activeStep: 0, time: 0 });
  const [enhanced, setEnhanced] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [staticMode, setStaticMode] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [headerOffset, setHeaderOffset] = useState(57);
  const sequenceRef = useRef<HTMLDivElement>(null);
  const isStatic = !enhanced || reducedMotion || staticMode;
  const activeStep = frame.activeStep;
  const beat = beats[activeStep];

  useEffect(() => {
    const updateOffset = () => setHeaderOffset(document.querySelector<HTMLElement>('.site-header')?.getBoundingClientRect().height ?? 57);
    updateOffset();
    window.addEventListener('resize', updateOffset);
    return () => window.removeEventListener('resize', updateOffset);
  }, []);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updatePreference = () => {
      setReducedMotion(query.matches);
      if (query.matches) setPlaying(false);
    };
    updatePreference();
    setEnhanced(true);
    query.addEventListener('change', updatePreference);
    return () => query.removeEventListener('change', updatePreference);
  }, []);

  useEffect(() => {
    if (!enhanced || isStatic || !sequenceRef.current) return;
    return registerScrollScene(sequenceRef.current, {
      stepCount: beats.length,
      onUpdate: (next) => setFrame((current) => {
        if (current.activeStep === next.activeStep && Math.abs(current.storyTime - next.storyTime) < 0.0005 && Math.abs(current.time - next.time) < 0.016) return current;
        return { storyTime: next.storyTime, activeStep: next.activeStep, time: next.time };
      }),
    });
  }, [enhanced, isStatic]);

  const scrollToStep = useCallback((index: number) => {
    const sequence = sequenceRef.current;
    if (!sequence) return;
    const sticky = sequence.querySelector<HTMLElement>('[data-cinematic-sticky]');
    const stageHeight = sticky?.clientHeight || Math.max(1, window.innerHeight - headerOffset);
    const distance = Math.max(1, sequence.getBoundingClientRect().height - stageHeight);
    const documentTop = sequence.getBoundingClientRect().top + window.scrollY;
    const target = documentTop - headerOffset + distance * scrollFractionForStep(beats.length, index);
    window.scrollTo({ top: Math.max(0, target), behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [headerOffset, reducedMotion]);

  useEffect(() => {
    if (!enhanced || isStatic || !playing) return;
    const timer = window.setTimeout(() => scrollToStep((activeStep + 1) % beats.length), 3200);
    return () => window.clearTimeout(timer);
  }, [activeStep, enhanced, isStatic, playing, scrollToStep]);

  const chooseStep = (index: number) => {
    if (isStatic) return;
    setPlaying(false);
    setFrame((current) => ({ ...current, activeStep: index, storyTime: index }));
    scrollToStep(index);
  };

  const togglePlayback = () => {
    if (reducedMotion) return;
    if (staticMode) setStaticMode(false);
    setPlaying((current) => !current);
  };

  const controls = <div className="query-controls" aria-label="Query journey playback controls">
    <button type="button" className="button button-secondary button-small" onClick={togglePlayback} disabled={!enhanced || reducedMotion} aria-label={playing && !isStatic ? 'Pause sequence' : 'Play sequence'} aria-pressed={playing && !isStatic}>{playing && !isStatic ? 'Pause' : 'Play'}</button>
    <button type="button" className="button button-secondary button-small" onClick={() => { setStaticMode((current) => !current); setPlaying(false); }} disabled={!enhanced || reducedMotion} aria-label={staticMode ? 'Show animated view' : 'Show static view'} aria-pressed={staticMode}>{staticMode ? 'Animated' : 'Static'}</button>
    <span className="query-progress" aria-live={playing ? 'polite' : 'off'}>{isStatic ? 'Static view' : `Step ${activeStep + 1} of ${beats.length}`}</span>
    {reducedMotion && <span className="query-reduced-note">Reduced motion is on; the complete static story is shown.</span>}
  </div>;

  return <section className={`query-journey${isStatic ? ' is-static' : ''}`} data-cinematic-plate="query-journey" data-static={isStatic ? 'true' : 'false'} data-active-step={activeStep} aria-labelledby="query-journey-title" data-cinematic-surface="dark" onWheel={() => setPlaying(false)} onTouchStart={() => setPlaying(false)}>
    {isStatic ? <div className="query-static container">
      <header className="query-hero-copy">
        <span className="eyebrow">{beats[0].eyebrow}</span>
        <h1 id="query-journey-title">{beats[0].title}</h1>
        <p>{beats[0].detail}</p>
        <div className="button-row"><a className="button button-primary" href="/learn">Explore the chapters <span aria-hidden="true">→</span></a><a className="button button-secondary" href="/playground">Open SQL playground</a></div>
      </header>
      {controls}
      <QueryJourneyDiagram storyTime={5} activeStep={5} time={0} staticMode />
      <ol className="query-static-beats">{beats.map((item, index) => <li key={item.id}><span>0{index + 1}</span><div><strong>{item.title}</strong><p>{item.detail}</p><a className="text-link" href={item.href}>{item.linkLabel} →</a></div></li>)}</ol>
    </div> : <div ref={sequenceRef} className="query-sequence" style={{ height: `calc(100svh - var(--header-height) + ${beats.length * 58}vh)` } as CSSProperties}>
      <div className="query-sticky" data-cinematic-sticky data-cinematic-surface="dark">
        <div className="query-ambient" aria-hidden="true" />
        <div className="query-stage container" data-layout={activeStep % 2 === 0 ? 'forward' : 'reverse'}>
          <div className="query-copy">
            <span className="eyebrow">{beat.eyebrow}</span>
            {activeStep === 0 ? <h1 id="query-journey-title">{beat.title}</h1> : <h2 id="query-journey-title">{beat.title}</h2>}
            <p>{beat.detail}</p>
            <div className="button-row query-copy-actions">
              <a className="button button-primary" href={beat.href}>{beat.linkLabel} <span aria-hidden="true">→</span></a>
              {activeStep === 0 && <a className="button button-secondary" href="/playground">Open SQL playground</a>}
              {activeStep === beats.length - 1 && <a className="button button-secondary" href="/playground">Try the playground</a>}
            </div>
            {activeStep === 0 && <span className="query-offline-note">Offline-first · no account · real SQL in your browser</span>}
          </div>
          <QueryJourneyDiagram storyTime={frame.storyTime} activeStep={activeStep} time={frame.time} />
        </div>
        <div className="query-stage-footer container">
          <div className="query-step-rail" aria-label="Query journey steps">{beats.map((item, index) => <span className={`query-step-marker${activeStep === index ? ' is-active' : ''}`} data-query-step={index} key={item.id}><button type="button" onClick={() => chooseStep(index)} aria-label={`Step ${String(index + 1).padStart(2, '0')}: ${item.title}`} aria-pressed={activeStep === index}><span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span></button></span>)}</div>
          {controls}
          <div className="query-progress-track" aria-hidden="true"><span style={{ width: `${Math.max(0, Math.min(1, frame.storyTime / (beats.length - 1))) * 100}%` }} /></div>
        </div>
      </div>
    </div>}
  </section>;
}
