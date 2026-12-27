import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { homepageScenes, type CinematicSceneDefinition } from './scenes';
import { renderScene } from './renderScene';

interface CinematicPlateProps {
  scene: CinematicSceneDefinition;
  compact?: boolean;
}

const clamp = (value: number) => Math.max(0, Math.min(1, value));

function SceneCanvas({ scene, progress, activeStep, isStatic }: {
  scene: CinematicSceneDefinition;
  progress: number;
  activeStep: number;
  isStatic: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const latest = useRef({ progress, activeStep, isStatic });
  latest.current = { progress, activeStep, isStatic };

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;
    const dpr = Math.min(window.devicePixelRatio || 1, rect.width < 600 ? 1.25 : 1.5);
    const pixelWidth = Math.round(rect.width * dpr);
    const pixelHeight = Math.round(rect.height * dpr);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const current = latest.current;
    renderScene(ctx, scene, current.isStatic ? 1 : current.progress, current.isStatic ? scene.steps.length - 1 : current.activeStep, rect.width, rect.height);
  }, [scene]);

  useEffect(() => {
    draw();
    const observer = typeof ResizeObserver !== 'undefined' && canvasRef.current
      ? new ResizeObserver(draw)
      : null;
    if (canvasRef.current) observer?.observe(canvasRef.current);
    window.addEventListener('resize', draw);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', draw);
    };
  }, [draw]);

  useEffect(() => draw(), [draw, progress, activeStep, isStatic]);

  return (
    <canvas
      ref={canvasRef}
      className="cinematic-canvas"
      data-mobile-diagram={scene.id}
      role="img"
      aria-label={scene.diagramDescription}
    />
  );
}

export default function CinematicPlate({ scene, compact = false }: CinematicPlateProps) {
  const [activeStep, setActiveStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [enhanced, setEnhanced] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [staticMode, setStaticMode] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [headerOffset, setHeaderOffset] = useState(76);
  const plateRef = useRef<HTMLElement>(null);
  const sequenceRef = useRef<HTMLDivElement>(null);
  const id = useId().replace(/:/g, '');
  const titleId = `cinematic-${id}-title`;
  const isStatic = !enhanced || reducedMotion || staticMode;
  const stickyOffset = headerOffset;
  const stepSize = compact ? 48 : 65;

  useEffect(() => {
    const updateOffset = () => {
      const header = document.querySelector<HTMLElement>('.site-header');
      setHeaderOffset(header?.getBoundingClientRect().height ?? 76);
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
    let frame = 0;
    const update = () => {
      frame = 0;
      const sequence = sequenceRef.current;
      if (!sequence) return;
      const rect = sequence.getBoundingClientRect();
      const stickyHeight = sequence.querySelector<HTMLElement>('.cinematic-sticky')?.clientHeight;
      const viewportHeight = Math.max(1, stickyHeight || window.innerHeight - stickyOffset);
      const distance = Math.max(1, rect.height - viewportHeight);
      const nextProgress = clamp((stickyOffset - rect.top) / distance);
      setProgress(nextProgress);
      const nextStep = Math.min(scene.steps.length - 1, Math.floor(nextProgress * scene.steps.length));
      setActiveStep((current) => current === nextStep ? current : nextStep);
    };
    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    return () => {
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [enhanced, isStatic, scene.steps.length, stickyOffset]);

  const scrollToStep = useCallback((index: number) => {
    const sequence = sequenceRef.current;
    if (!sequence) return;
    const rect = sequence.getBoundingClientRect();
    const stickyHeight = sequence.querySelector<HTMLElement>('.cinematic-sticky')?.clientHeight;
    const viewportHeight = Math.max(1, stickyHeight || window.innerHeight - stickyOffset);
    const distance = Math.max(1, rect.height - viewportHeight);
    const documentTop = rect.top + window.scrollY;
    const target = documentTop - stickyOffset + (distance * index) / scene.steps.length;
    window.scrollTo({ top: Math.max(0, target), behavior: reducedMotion ? 'auto' : 'smooth' });
  }, [reducedMotion, scene.steps.length, stickyOffset]);

  const chooseStep = (index: number) => {
    if (isStatic) return;
    setPlaying(false);
    setActiveStep(index);
    scrollToStep(index);
  };

  useEffect(() => {
    if (!enhanced || isStatic || !playing) return;
    const timer = window.setInterval(() => {
      const current = Number(plateRef.current?.dataset.activeStep ?? '0');
      const next = (current + 1) % scene.steps.length;
      setActiveStep(next);
      scrollToStep(next);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [enhanced, isStatic, playing, scene.steps.length, scrollToStep]);

  const togglePlayback = () => {
    if (reducedMotion) return;
    if (staticMode) setStaticMode(false);
    setPlaying((current) => !current);
  };

  const controls = (
    <div className="cinematic-controls" aria-label={`Playback controls for ${scene.title}`}>
      <button
        type="button"
        className="button button-secondary button-small cinematic-control"
        onClick={togglePlayback}
        disabled={!enhanced || reducedMotion}
        aria-pressed={playing && !isStatic}
      >
        {playing && !isStatic ? 'Pause sequence' : 'Play sequence'}
      </button>
      <button
        type="button"
        className="button button-secondary button-small cinematic-control"
        onClick={() => { setStaticMode((current) => !current); setPlaying(false); }}
        disabled={!enhanced || reducedMotion}
        aria-pressed={staticMode}
      >
        {staticMode ? 'Show animated view' : 'Show static view'}
      </button>
      <span className="cinematic-progress" aria-live={playing ? 'polite' : 'off'}>
        {isStatic ? 'Static view' : `Step ${activeStep + 1} of ${scene.steps.length}`}
      </span>
      {reducedMotion && <span className="cinematic-reduced-note">Reduced motion is on, so the complete static presentation is shown.</span>}
    </div>
  );

  return (
    <section
      ref={plateRef}
      className={`cinematic-plate${compact ? ' cinematic-plate--compact' : ''}`}
      data-cinematic-plate={scene.id}
      data-static={isStatic ? 'true' : 'false'}
      data-active-step={activeStep}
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
        <span className="cinematic-chapter-number" aria-hidden="true">{scene.chapter.slice(0, 2)}</span>
      </header>

      {isStatic ? (
        <div className="cinematic-static-layout container">
          {controls}
          <div className="cinematic-static-grid">
            <div className="cinematic-visual">
              <div className="cinematic-visual-topline"><span>ORIGINAL CANVAS SCENE</span><span>COMPLETE VIEW</span></div>
              <SceneCanvas scene={scene} progress={1} activeStep={scene.steps.length - 1} isStatic />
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
            height: `calc(var(--cinematic-stage-height) + ${scene.steps.length * stepSize}vh)`,
            '--cinematic-step-size': `${stepSize}vh`,
            '--cinematic-sticky-offset': `${stickyOffset}px`,
            '--cinematic-stage-height': `calc(100svh - ${stickyOffset}px)`,
          } as React.CSSProperties}
        >
          <div className="cinematic-sticky">
            <SceneCanvas scene={scene} progress={progress} activeStep={activeStep} isStatic={false} />
            <div className="cinematic-stage-shade" aria-hidden="true" />
            <div className="cinematic-stage-topline">
              <span>{scene.eyebrow}</span>
              <span>ORIGINAL SCENE · CANVAS 2D</span>
            </div>
            <div className="cinematic-active-copy" key={scene.steps[activeStep].title}>
              <span className="cinematic-active-number" aria-hidden="true">{String(activeStep + 1).padStart(2, '0')}</span>
              <div><h3>{scene.steps[activeStep].title}</h3><p className="cinematic-active-detail">{scene.steps[activeStep].detail}</p><a className="text-link cinematic-destination" href={scene.href}>{scene.linkLabel} <span aria-hidden="true">→</span></a></div>
            </div>
            <div className="cinematic-stage-controls">
              {controls}
              <div className="cinematic-progress-track" aria-hidden="true"><span style={{ width: `${progress * 100}%` }} /></div>
            </div>
            <span className="cinematic-scroll-hint" aria-hidden="true">SCROLL TO FOLLOW THE MECHANISM ↓</span>
          </div>
          <ol className="cinematic-steps" aria-label={`${scene.title} steps`}>
            {scene.steps.map((step, index) => (
              <li key={step.title} className={`cinematic-step${activeStep === index ? ' is-active' : ''}`} data-cinematic-step={index}>
                <button type="button" onClick={() => chooseStep(index)} aria-pressed={activeStep === index}>
                  <span className="cinematic-step-number" aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
                  <span className="cinematic-step-copy"><strong>{step.title}</strong><span className="sr-only cinematic-step-detail">{step.detail}</span></span>
                </button>
              </li>
            ))}
          </ol>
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
        <span className="eyebrow">A scroll story for the curious</span>
        <h2 id="cinematic-atlas-title">Follow the idea, not just the syntax.</h2>
        <p>Six original visual chapters turn core DBMS mechanisms into a reversible visual journey. Scroll to move through each scene, or choose the complete static reading view.</p>
        <div className="cinematic-atlas-note"><span className="badge badge-accent">NO VIDEO OR WEBGL</span><span>Lightweight Canvas 2D · keyboard controls · reduced-motion ready</span></div>
      </div>
      <div className="cinematic-atlas-list">
        {scenes.map((scene) => <CinematicPlate key={scene.id} scene={scene} />)}
      </div>
    </section>
  );
}
