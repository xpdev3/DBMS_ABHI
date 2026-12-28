import {
  ENERGY_SCRAMBLE_TICK_MS,
  createMonotoneTrack,
  energyBeatAtStoryTime,
  scrambleCharacter,
} from './energyFibresMath';

export interface EnergyDomFrame {
  storyTime: number;
  introTime: number;
  scrollY: number;
  trackHeight: number;
  reducedMotion: boolean;
}

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));
const ramp = (value: number, start: number, end: number) => clamp01((value - start) / Math.max(0.0001, end - start));
const dashboardTrack = createMonotoneTrack([[19.3, 0], [20.2, 0.45], [21.4, 0.85], [22.6, 1]] as const);

function setPanelVisibility(element: HTMLElement, opacity: number) {
  element.style.opacity = String(clamp01(opacity));
  element.style.visibility = opacity <= 0.001 ? 'hidden' : 'visible';
  element.style.pointerEvents = opacity > 0.65 ? 'auto' : 'none';
}

function updateScrambles(root: HTMLElement, storyTime: number, introTime: number, reducedMotion: boolean) {
  root.querySelectorAll<HTMLElement>('[data-scramble]').forEach((element) => {
    const source = element.dataset.source === 'intro' ? introTime : storyTime;
    const start = Number(element.dataset.start ?? 0);
    const elapsed = reducedMotion ? Number.POSITIVE_INFINITY : (source - start) * 1000;
    const tick = Math.floor(Math.max(0, elapsed) / ENERGY_SCRAMBLE_TICK_MS);
    const characters = element.querySelectorAll<HTMLElement>('[data-scramble-char]');
    characters.forEach((character, index) => {
      const original = character.dataset.original ?? character.textContent ?? '';
      if (reducedMotion) {
        character.textContent = original;
        character.style.opacity = '1';
        character.dataset.resolved = 'true';
        return;
      }
      const state = scrambleCharacter(original, index, elapsed, tick);
      character.textContent = state.glyph;
      character.style.opacity = elapsed < 0 ? '0' : state.resolved ? '1' : '0.45';
      character.dataset.resolved = String(state.resolved);
    });
    element.dataset.scrambleActive = String(elapsed >= 0 && !reducedMotion && elapsed < characters.length * ENERGY_SCRAMBLE_TICK_MS);
  });
}

/** Update all story DOM in the same frame as the WebGL uniforms. */
export function updateEnergyDom(root: HTMLElement, frame: EnergyDomFrame) {
  const { storyTime: tau, introTime, scrollY, trackHeight, reducedMotion } = frame;
  const portrait = root.ownerDocument.defaultView?.matchMedia('(max-width: 820px), (aspect-ratio < 1)').matches ?? false;
  const hero = root.querySelector<HTMLElement>('[data-energy-hero]');
  if (hero) {
    const enter = reducedMotion ? 1 : ramp(introTime, 0, 0.2);
    const exit = ramp(tau, 3.6, 3.95);
    const opacity = enter * (1 - exit);
    setPanelVisibility(hero, opacity);
    hero.style.transform = portrait
      ? `translate3d(0, ${-75 * exit}vh, 0)`
      : `translate3d(0, calc(-50% - ${75 * exit}vh), 0)`;
    hero.dataset.active = String(opacity > 0.5);
  }

  const platform = root.querySelector<HTMLElement>('[data-energy-platform]');
  if (platform) {
    const enter = reducedMotion ? ramp(tau, 4.8, 4.81) : ramp(tau, 4.8, 5.15);
    const exit = reducedMotion ? ramp(tau, 7.0, 7.01) : ramp(tau, 7, 7.9);
    const opacity = enter * (1 - exit);
    setPanelVisibility(platform, opacity);
    platform.style.transform = `translate3d(0, ${66 * (1 - enter) - 28 * exit}px, 0)`;
  }

  const solution = root.querySelector<HTMLElement>('[data-energy-solution]');
  if (solution) {
    const enter = reducedMotion ? ramp(tau, 14, 14.01) : ramp(tau, 14, 14.35);
    const exit = reducedMotion ? ramp(tau, 15.75, 15.76) : ramp(tau, 15.75, 16.45);
    const opacity = enter * (1 - exit);
    setPanelVisibility(solution, opacity);
    solution.style.transform = `translate3d(0, ${28 * (1 - enter) - 24 * exit}px, 0)`;
  }

  const dashboard = root.querySelector<HTMLElement>('[data-energy-dashboard]');
  if (dashboard) {
    const progress = reducedMotion ? (tau >= 22.6 ? 1 : dashboardTrack(tau)) : dashboardTrack(tau);
    const opacity = ramp(tau, 19.3, 20.2);
    setPanelVisibility(dashboard, opacity);
    dashboard.style.transform = `translate3d(var(--dashboard-x), ${(1 - progress) * 62}vh, 0) perspective(var(--dashboard-perspective)) rotateX(${(1 - progress) * 48}deg)`;
    dashboard.style.transformOrigin = 'top center';
    dashboard.dataset.progress = progress.toFixed(4);
  }

  const scrollCaption = root.querySelector<HTMLElement>('[data-energy-scroll-caption]');
  if (scrollCaption) {
    const opacity = 1 - ramp(tau, 17.8, 19.1);
    scrollCaption.style.opacity = String(opacity);
    scrollCaption.style.visibility = opacity <= 0.001 ? 'hidden' : 'visible';
  }

  const header = root.ownerDocument.querySelector<HTMLElement>('.site-header');
  if (header) header.style.opacity = reducedMotion ? '1' : String(ramp(introTime, 0.067, 0.13));
  const primaryCta = root.querySelector<HTMLElement>('[data-energy-primary-cta]');
  if (primaryCta) {
    const wipe = reducedMotion ? 1 : 1 - Math.pow(1 - ramp(introTime, 0.83, 1.13), 3);
    primaryCta.style.clipPath = `inset(0 ${100 * (1 - wipe)}% 0 0)`;
  }
  const subtitle = root.querySelector<HTMLElement>('[data-energy-hero-subtitle]');
  if (subtitle) subtitle.style.opacity = reducedMotion ? '1' : String(ramp(introTime, 0.97, 1.3));
  const secondaryCta = root.querySelector<HTMLElement>('[data-energy-secondary-cta]');
  if (secondaryCta) secondaryCta.style.opacity = reducedMotion ? '1' : String(ramp(introTime, 1.17, 1.3));

  updateScrambles(root, tau, introTime, reducedMotion);
  const stage = root.querySelector<HTMLElement>('#stage');
  if (stage) stage.dataset.active = String(scrollY <= trackHeight + 1);
  root.dataset.stageActive = String(scrollY <= trackHeight + 1);
  root.dataset.beat = energyBeatAtStoryTime(tau).id;
  root.dataset.storyTime = tau.toFixed(4);
  root.dataset.introTime = introTime.toFixed(3);
}
