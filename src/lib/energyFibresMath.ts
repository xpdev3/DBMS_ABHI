export const ENERGY_SCROLL_KEYS = [0, 2.5, 3, 10.5, 11.1, 18] as const;
export const ENERGY_STORY_KEYS = [3.2, 5.7, 7, 14.5, 15.7, 22.6] as const;
export const ENERGY_SCROLL_UNITS = 18;
export const ENERGY_SCROLL_SCREEN_FRACTION = 0.22;
export const ENERGY_SMOOTHING_MS = 150;
export const ENERGY_SCRAMBLE_TICK_MS = 28;

export type EnergyKeyframe = readonly [time: number, value: number];

export interface EnergyBeat {
  id: string;
  label: string;
  start: number;
  end: number;
}

/** The eleven visual beats; reading captions are layered over these beats. */
export const ENERGY_BEATS: readonly EnergyBeat[] = [
  { id: 'push', label: 'Push into the hero fan', start: 3.2, end: 4.6 },
  { id: 'line', label: 'Grow the line and node', start: 4.15, end: 4.6 },
  { id: 'brush', label: 'Split into the brush', start: 4.6, end: 5.9 },
  { id: 'platform', label: 'Reveal the platform', start: 4.8, end: 7.9 },
  { id: 'camera', label: 'Pan into the main fan', start: 7, end: 9.8 },
  { id: 'beam', label: 'Form the beam', start: 9, end: 12 },
  { id: 'twist', label: 'Twist the hourglass', start: 12, end: 14.5 },
  { id: 'solution', label: 'Reveal the solution', start: 14, end: 16.45 },
  { id: 'collapse', label: 'Collapse into a tube', start: 15.7, end: 16.4 },
  { id: 'tube', label: 'Fly the satin tube past', start: 16, end: 18.6 },
  { id: 'iris', label: 'Open the iris and dashboard', start: 18.55, end: 22.6 },
] as const;

const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value));

/** Sample the exact piecewise-linear scroll-to-story control polygon. */
export function samplePiecewiseTrack(xs: readonly number[], ys: readonly number[], time: number): number {
  if (xs.length !== ys.length || xs.length === 0) return 0;
  if (xs.length === 1 || time <= xs[0]) return ys[0];
  const last = xs.length - 1;
  if (time >= xs[last]) return ys[last];
  let segment = 1;
  while (segment < last && time > xs[segment]) segment += 1;
  const index = segment - 1;
  const width = xs[segment] - xs[index];
  if (width <= 0) return ys[segment];
  const local = clamp((time - xs[index]) / width);
  return ys[index] + (ys[segment] - ys[index]) * local;
}

/**
 * Fritsch–Carlson monotone cubic tangents. Harmonic-mean interior tangents
 * prevent overshoot; zero end tangents give every track a soft start/settle.
 */
export function fritschCarlsonTangents(xs: readonly number[], ys: readonly number[]): number[] {
  if (xs.length !== ys.length || xs.length === 0) return [];
  if (xs.length === 1) return [0];
  const widths = xs.slice(1).map((x, index) => x - xs[index]);
  if (widths.some((width) => width <= 0)) throw new Error('Track times must be strictly increasing.');
  const secants = ys.slice(1).map((y, index) => (y - ys[index]) / widths[index]);
  const tangents = new Array<number>(xs.length).fill(0);
  for (let index = 1; index < xs.length - 1; index += 1) {
    const before = secants[index - 1];
    const after = secants[index];
    if (before * after <= 0) {
      tangents[index] = 0;
      continue;
    }
    const w1 = 2 * widths[index] + widths[index - 1];
    const w2 = widths[index] + 2 * widths[index - 1];
    tangents[index] = (w1 + w2) / (w1 / before + w2 / after);
  }
  return tangents;
}

/** Sample a monotone cubic track without allowing values to overshoot its keys. */
export function sampleMonotoneCubic(xs: readonly number[], ys: readonly number[], time: number): number {
  if (xs.length !== ys.length || xs.length === 0) return 0;
  if (xs.length === 1 || time <= xs[0]) return ys[0];
  const last = xs.length - 1;
  if (time >= xs[last]) return ys[last];
  let segment = 1;
  while (segment < last && time > xs[segment]) segment += 1;
  const index = segment - 1;
  const width = xs[segment] - xs[index];
  const local = clamp((time - xs[index]) / width);
  const tangents = fritschCarlsonTangents(xs, ys);
  const t2 = local * local;
  const t3 = t2 * local;
  const value = (2 * t3 - 3 * t2 + 1) * ys[index]
    + (t3 - 2 * t2 + local) * width * tangents[index]
    + (-2 * t3 + 3 * t2) * ys[segment]
    + (t3 - t2) * width * tangents[segment];
  return clamp(value, Math.min(ys[index], ys[segment]), Math.max(ys[index], ys[segment]));
}

export function createMonotoneTrack(keys: readonly EnergyKeyframe[]) {
  const xs = keys.map((key) => key[0]);
  const ys = keys.map((key) => key[1]);
  return (time: number) => sampleMonotoneCubic(xs, ys, time);
}

export function energyScrollDistance(viewportHeight: number): number {
  return ENERGY_SCROLL_UNITS * ENERGY_SCROLL_SCREEN_FRACTION * Math.max(1, viewportHeight);
}

export function energyTrackHeight(viewportHeight: number): number {
  return Math.max(1, viewportHeight) + energyScrollDistance(viewportHeight);
}

/** Exact exponential follow from the brief, in milliseconds. */
export function smoothEnergyScroll(current: number, target: number, deltaMs: number, reducedMotion = false): number {
  if (reducedMotion) return target;
  return target + (current - target) * Math.exp(-Math.max(0, deltaMs) / ENERGY_SMOOTHING_MS);
}

export function energyScrollUnitsAtScroll(scrollY: number, viewportHeight: number): number {
  const distance = ENERGY_SCROLL_SCREEN_FRACTION * Math.max(1, viewportHeight);
  return clamp(scrollY / distance, 0, ENERGY_SCROLL_UNITS);
}

/** Map native scrollY to the reversible story-time domain. */
export function energyStoryTimeAtScroll(scrollY: number, viewportHeight: number): number {
  const scrollUnit = energyScrollUnitsAtScroll(scrollY, viewportHeight);
  return samplePiecewiseTrack(ENERGY_SCROLL_KEYS, ENERGY_STORY_KEYS, scrollUnit);
}

export function energyStoryTimeAtScrollUnits(scrollUnit: number): number {
  return samplePiecewiseTrack(ENERGY_SCROLL_KEYS, ENERGY_STORY_KEYS, clamp(scrollUnit, 0, ENERGY_SCROLL_UNITS));
}

export function energyBeatAtStoryTime(storyTime: number): EnergyBeat {
  let current = ENERGY_BEATS[0];
  for (const beat of ENERGY_BEATS) {
    if (storyTime >= beat.start) current = beat;
  }
  return current;
}

/** A deterministic glyph source makes reverse scrolling visually repeatable. */
export function energyGlyph(index: number, tick: number): string {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  const value = Math.abs(Math.sin(index * 17.17 + tick * 3.13) * 43758.5453) % alphabet.length;
  return alphabet[Math.floor(value)];
}

/** Resolve each glyph at its own 28ms tick; unresolved glyphs stay at 45%. */
export function scrambleCharacter(original: string, index: number, elapsedMs: number, tick = 0): { glyph: string; resolved: boolean; visible: boolean } {
  if (original === ' ') return { glyph: original, resolved: true, visible: elapsedMs >= 0 };
  const resolved = elapsedMs >= (index + 1) * ENERGY_SCRAMBLE_TICK_MS;
  return {
    glyph: resolved ? original : energyGlyph(index, tick),
    resolved,
    visible: elapsedMs >= index * ENERGY_SCRAMBLE_TICK_MS,
  };
}
