import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { homepageScenes, type CinematicSceneDefinition } from './scenes';
import SceneDiagram from './SceneDiagram';
import { registerScrollScene, scrollFractionForStep } from '../../lib/cinematicEngine';

interface CinematicPlateProps {
  scene: CinematicSceneDefinition;
  compact?: boolean;
  /** Lesson plates use the complete static view instead of a scroll sequence. */
  staticOnly?: boolean;
}

interface FrameState {
  storyTime: number;
  progress: number;
  activeStep: number;
}

export default function CinematicPlate({ scene, compact = false, staticOnly = false }: CinematicPlateProps) {
  const [frame, setFrame] = useState<FrameState>({ storyTime: 0, progress: 0, activeStep: 0 });
  const [enhanced, setEnhanced] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [staticMode, setStaticMode] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [headerOffset, setHeaderOffset] = useState(57);
  const sequenceRef = useRef<HTMLDivElement>(null);
  const id = useId().replace(/:/g, '');
  const titleId = `cinematic-${id}-title`;
  const isStatic = !enhanced || reducedMotion || staticMode || staticOnly;
  const stepCount = scene.steps.length;
  const activeStep = frame.activeStep;

  useEffect(() => {
    const updateOffset = () => {
      const header = document.querySelector<HTMLElement>('.site-header');
      setHeaderOffset(header?.getBoundingClientRect().height ?? 57);
    };
    updateOffset();
    const header = document.querySelector<HTMLElement>('.site-header');
    const observer = typeof ResizeObserver !== 'undefined' && header ? new ResizeObserver(updateOffset) : null;
    if (header) observer?.observe(header);
    window.addEventListener('resize', updateOffset);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', updateOffset);
    };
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
      stepCount,
      onUpdate: (next) => {
        setFrame((current) => {
          if (current.activeStep === next.activeStep && Math.abs(current.storyTime - next.storyTime) < 0.0005) return current;
          return { storyTime: next.storyTime, progress: next.progress, activeStep: next.activeStep };
        });
      },
    });
  }, [enhanced, isStatic, stepCount]);

  const scrollToStep = useCallback((index: number) => {
    const sequence = sequenceRef.current;
    if (!sequence) return;
    const sticky = sequence.querySelector<HTMLElement>('[data-cinematic-sticky]');
    const stageHeight = sticky?.clientHeight || Math.max(1, window.innerHeight - headerOffset);
    const distance = Math.max(1, sequence.getBoundingClientRect().height - stageHeight);
    const documentTop = sequence.getBoundingClientRect().top + window.scrollY;
    const target = documentTop - headerOffset + distance * scrollFractionForStep(stepCount, index);
    window.scrollTo({ top: Math.max(0, target), behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [headerOffset, reducedMotion, stepCount]);

  useEffect(() => {
    if (!enhanced || isStatic || !playing) return;
    const timer = window.setTimeout(() => {
      const next = (activeStep + 1) % stepCount;
      scrollToStep(next);
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [activeStep, enhanced, isStatic, playing, scrollToStep, stepCount]);

  const chooseStep = (index: number) => {
    if (isStatic) return;
    setPlaying(false);
    setFrame((current) => ({ ...current, activeStep: index, storyTime: index, progress: index / Math.max(1, stepCount - 1) }));
    scrollToStep(index);
  };

  const togglePlayback = () => {
    if (reducedMotion || staticOnly) return;
    if (staticMode) setStaticMode(false);
    setPlaying((current) => !current);
  };

  const controls = (
    <div className="cinematic-controls" aria-label={`Playback controls for ${scene.title}`}>
      <button
        type="button"
        className="button button-secondary button-small cinematic-control"
        onClick={togglePlayback}
        disabled={!enhanced || reducedMotion || staticOnly}
        aria-pressed={playing && !isStatic}
        aria-label={playing && !isStatic ? 'Pause sequence' : 'Play sequence'}
      >
        {playing && !isStatic ? 'Pause' : 'Play'}
      </button>
      <button
        type="button"
        className="button button-secondary button-small cinematic-control"
        onClick={() => { setStaticMode((current) => !current); setPlaying(false); }}
        disabled={!enhanced || reducedMotion || staticOnly}
        aria-pressed={staticMode}
        aria-label={staticMode ? 'Show animated view' : 'Show static view'}
      >
        {staticMode ? 'Animated' : 'Static'}
      </button>
      <span className="cinematic-progress" aria-live={playing ? 'polite' : 'off'}>
        {isStatic ? 'Static view' : `Step ${activeStep + 1} of ${stepCount}`}
      </span>
      {reducedMotion && <span className="cinematic-reduced-note">Reduced motion is on, so the complete static presentation is shown.</span>}
    </div>
  );

  return (
    <section
      className={`cinematic-plate${compact ? ' cinematic-plate--compact' : ''}${staticOnly ? ' cinematic-plate--static-only' : ''}`}
      data-cinematic-plate={scene.id}
      data-static={isStatic ? 'true' : 'false'}
      data-active-step={activeStep}
      data-layout={activeStep % 2 === 0 ? 'forward' : 'reverse'}
      aria-labelledby={titleId}
      onWheel={() => setPlaying(false)}
      onTouchStart={() => setPlaying(false)}
    >
      <header className="cinematic-plate-heading">
        <div className="container">
          <span className="eyebrow">{scene.chapter}</span>
          <h2 id={titleId}>{scene.title}</h2>
          <p>{scene.summary}</p>
        </div>
      </header>

      {isStatic ? (
        <div className="cinematic-static-layout container">
          {controls}
          <div className="cinematic-static-grid">
            <div className="cinematic-visual">
              <SceneDiagram scene={scene} activeStep={stepCount - 1} staticMode progress={1} />
              <p className="cinematic-visual-caption">{scene.diagramDescription}</p>
            </div>
            <ol className="cinematic-static-steps">
              {scene.steps.map((step, index) => (
                <li key={step.title}>
                  <span className="cinematic-step-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                  <div><strong>{step.title}</strong><p className="cinematic-step-detail">{step.detail}</p></div>
                </li>
              ))}
            </ol>
          </div>
          <a className="text-link cinematic-destination" href={scene.href}>{scene.linkLabel} <span aria-hidden="true">→</span></a>
        </div>
      ) : (
        <div
          ref={sequenceRef}
          className="cinematic-sequence"
          style={{
            height: `calc(var(--cinematic-stage-height) + ${stepCount * 64}vh)`,
            '--cinematic-step-size': '64vh',
            '--cinematic-sticky-offset': 'var(--header-height)',
            '--cinematic-stage-height': 'calc(100svh - var(--header-height))',
          } as React.CSSProperties}
        >
          <div className="cinematic-sticky" data-cinematic-sticky data-cinematic-surface="dark">
            <div className="cinematic-stage-grid container">
              <div className="cinematic-visual">
                <SceneDiagram scene={scene} activeStep={activeStep} staticMode={false} progress={frame.progress} />
              </div>
              <div className="cinematic-active-copy">
                <span className="cinematic-active-number" aria-hidden="true">{String(activeStep + 1).padStart(2, '0')}</span>
                <div>
                  <span className="eyebrow">{scene.eyebrow}</span>
                  <h3>{scene.steps[activeStep].title}</h3>
                  <p className="cinematic-active-detail">{scene.steps[activeStep].detail}</p>
                  <a className="text-link cinematic-destination" href={scene.href}>{scene.linkLabel} <span aria-hidden="true">→</span></a>
                </div>
              </div>
            </div>
            <div className="cinematic-stage-footer container">
              {controls}
              <div className="cinematic-step-rail" aria-label={`${scene.title} steps`}>
                {scene.steps.map((step, index) => (
                  <span className={`cinematic-step-marker${activeStep === index ? ' is-active' : ''}`} data-cinematic-step={index} key={step.title}>
                    <button type="button" onClick={() => chooseStep(index)} aria-pressed={activeStep === index} aria-label={`Step ${String(index + 1).padStart(2, '0')}: ${step.title}`}>
                      <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                    </button>
                  </span>
                ))}
              </div>
              <div className="cinematic-progress-track" aria-hidden="true"><span style={{ width: `${frame.progress * 100}%` }} /></div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

interface CinematicAtlasProps {
  scenes?: CinematicSceneDefinition[];
}

export function CinematicAtlas({ scenes = homepageScenes }: CinematicAtlasProps) {
  return (
    <section className="cinematic-atlas" aria-labelledby="cinematic-atlas-title">
      <div className="container cinematic-atlas-intro">
        <span className="eyebrow">A visual language for the curious</span>
        <h2 id="cinematic-atlas-title">Follow the idea, not just the syntax.</h2>
        <p>Reversible visual chapters turn core DBMS mechanisms into a connected journey. Choose a step, play the sequence, or read the complete static view.</p>
      </div>
      <div className="cinematic-atlas-list">
        {scenes.map((scene) => <CinematicPlate key={scene.id} scene={scene} />)}
      </div>
    </section>
  );
}
