export type CurvePoint = readonly [screens: number, time: number];

export interface CinematicFrame {
  /** Raw scroll through this sequence, from 0 to 1. */
  rawProgress: number;
  /** Smoothed story time in step units. */
  storyTime: number;
  /** Normalized story time, from 0 to 1. */
  progress: number;
  activeStep: number;
  /** Seconds since the engine started, or 0 for reduced motion. */
  time: number;
}

export interface ScrollSceneRegistration {
  stepCount: number;
  curve?: CurvePoint[];
  onUpdate: (frame: CinematicFrame) => void;
}

const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value));

/**
 * Sample a piecewise-linear [screens, story time] curve. Flat segments are
 * deliberate reading holds; steep segments are the transitions between them.
 */
export function samplePiecewiseCurve(points: CurvePoint[], screens: number): number {
  if (points.length === 0) return 0;
  if (screens <= points[0][0]) return points[0][1];
  const last = points[points.length - 1];
  if (screens >= last[0]) return last[1];

  for (let index = 1; index < points.length; index += 1) {
    const previous = points[index - 1];
    const next = points[index];
    if (screens > next[0]) continue;
    const distance = next[0] - previous[0];
    if (distance <= 0) return next[1];
    const local = clamp((screens - previous[0]) / distance);
    return previous[1] + (next[1] - previous[1]) * local;
  }
  return last[1];
}

/**
 * Exponential follow from craft.md. The time constant is deliberately in
 * milliseconds, so the motion feels the same at different refresh rates.
 */
export function smoothScrollPosition(current: number, goal: number, deltaMs: number, reducedMotion = false): number {
  if (reducedMotion) return goal;
  const delta = Math.max(0, deltaMs);
  return current + (goal - current) * (1 - Math.exp(-delta / 120));
}

/**
 * Each step gets a short glide followed by a flat reading window. The curve
 * is expressed in step units, which lets the same engine drive any number of
 * lesson plates as well as the homepage story.
 */
export function makeReadingCurve(stepCount: number): CurvePoint[] {
  const count = Math.max(1, Math.floor(stepCount));
  const points: CurvePoint[] = [[0, 0]];
  for (let step = 0; step < count; step += 1) {
    const transitionStart = step + 0.45;
    const transitionEnd = step + 0.85;
    const holdEnd = Math.min(count, step + 1.25);
    const previous = points[points.length - 1];
    if (transitionStart > previous[0]) points.push([transitionStart, step]);
    if (transitionEnd > previous[0]) points.push([transitionEnd, step + 1]);
    if (holdEnd > points[points.length - 1][0]) points.push([holdEnd, step + 1]);
  }
  if (points[points.length - 1][0] < count) points.push([count, count]);
  return points;
}

/** A control should land in the middle of a step's reading hold. */
export function scrollFractionForStep(stepCount: number, step: number): number {
  const count = Math.max(1, Math.floor(stepCount));
  const index = Math.max(0, Math.min(count - 1, Math.floor(step)));
  return index / count;
}

interface RegisteredScene {
  element: HTMLElement;
  options: ScrollSceneRegistration;
  current: number;
  initialized: boolean;
}

type ChromeListener = (time: number) => void;

class CinematicScrollEngine {
  private scenes = new Map<HTMLElement, RegisteredScene>();
  private chromeListener: ChromeListener | null = null;
  private frame = 0;
  private previousTime = 0;
  private startedAt = 0;
  private lastChromeUpdate = 0;
  private reducedMotion = false;
  private mediaQuery: MediaQueryList | null = null;

  get isReducedMotion() {
    return this.reducedMotion;
  }

  init() {
    if (typeof window === 'undefined') return;
    if (!this.mediaQuery) {
      this.mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      this.reducedMotion = this.mediaQuery.matches;
      this.mediaQuery.addEventListener('change', this.onMotionPreference);
    }
    this.start();
  }

  private onMotionPreference = (event: MediaQueryListEvent) => {
    this.reducedMotion = event.matches;
    for (const scene of this.scenes.values()) scene.initialized = false;
    this.start();
  };

  setChromeListener(listener: ChromeListener | null) {
    this.chromeListener = listener;
    this.init();
    listener?.(this.reducedMotion ? 0 : performance.now() / 1000);
  }

  register(element: HTMLElement, options: ScrollSceneRegistration): () => void {
    if (typeof window === 'undefined') return () => undefined;
    this.init();
    const existing = this.scenes.get(element);
    if (existing) existing.options = options;
    else this.scenes.set(element, { element, options, current: 0, initialized: false });
    this.start();
    return () => {
      this.scenes.delete(element);
      if (this.scenes.size === 0 && !this.chromeListener) this.stop();
    };
  }

  private start() {
    if (this.frame || typeof window === 'undefined') return;
    this.previousTime = 0;
    this.startedAt = performance.now();
    this.frame = window.requestAnimationFrame(this.tick);
  }

  private stop() {
    if (this.frame && typeof window !== 'undefined') window.cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private tick = (timestamp: number) => {
    this.frame = 0;
    const delta = this.previousTime ? Math.min(80, timestamp - this.previousTime) : 16;
    this.previousTime = timestamp;
    const time = this.reducedMotion ? 0 : (timestamp - this.startedAt) / 1000;
    const headerOffset = typeof document !== 'undefined'
      ? document.querySelector<HTMLElement>('.site-header')?.getBoundingClientRect().height ?? 57
      : 57;

    for (const scene of this.scenes.values()) {
      const { element, options } = scene;
      if (!element.isConnected) {
        this.scenes.delete(element);
        continue;
      }
      const sticky = element.querySelector<HTMLElement>('[data-cinematic-sticky]');
      const stageHeight = sticky?.clientHeight || Math.max(1, window.innerHeight - headerOffset);
      const distance = Math.max(1, element.getBoundingClientRect().height - stageHeight);
      const rect = element.getBoundingClientRect();
      const rawProgress = clamp((headerOffset - rect.top) / distance);
      const stepCount = Math.max(1, Math.floor(options.stepCount));
      const curve = options.curve ?? makeReadingCurve(stepCount);
      const goal = samplePiecewiseCurve(curve, rawProgress * stepCount);
      if (!scene.initialized || this.reducedMotion) {
        scene.current = goal;
        scene.initialized = true;
      } else {
        scene.current = smoothScrollPosition(scene.current, goal, delta, this.reducedMotion);
      }
      // Switch at the middle of a glide. Adding the half-step also avoids
      // getting stuck just below an integer as exponential smoothing settles.
      const activeStep = Math.min(stepCount - 1, Math.max(0, Math.floor(scene.current + 0.5)));
      const frame: CinematicFrame = {
        rawProgress,
        storyTime: scene.current,
        progress: clamp(scene.current / Math.max(1, stepCount - 1)),
        activeStep,
        time,
      };
      options.onUpdate(frame);
    }

    if (this.chromeListener && (this.lastChromeUpdate === 0 || timestamp - this.lastChromeUpdate > 80)) {
      // Keep surface sampling in this loop as well; siteChrome throttles its
      // layout reads without creating a second scroll-driven animation loop.
      this.lastChromeUpdate = timestamp;
      this.chromeListener(time);
    }

    if (this.scenes.size > 0 || this.chromeListener) this.frame = window.requestAnimationFrame(this.tick);
  };
}

const engineKey = Symbol.for('dbms-universe.cinematic-scroll-engine');
const globalEngine = globalThis as typeof globalThis & { [engineKey]?: CinematicScrollEngine };

export function getCinematicEngine(): CinematicScrollEngine {
  if (!globalEngine[engineKey]) globalEngine[engineKey] = new CinematicScrollEngine();
  return globalEngine[engineKey];
}

export function registerScrollScene(element: HTMLElement, options: ScrollSceneRegistration) {
  return getCinematicEngine().register(element, options);
}
