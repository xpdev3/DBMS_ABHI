import { getCinematicEngine } from './cinematicEngine';

const parseColor = (value: string) => {
  const match = value.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:[,/\s]+([\d.]+))?\s*\)/i);
  if (!match) return null;
  return { r: Number(match[1]), g: Number(match[2]), b: Number(match[3]), a: match[4] === undefined ? 1 : Number(match[4]) };
};

const isDarkColor = (value: string) => {
  const color = parseColor(value);
  if (!color) return false;
  const luminance = (0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b) / 255;
  return luminance < 0.48;
};

/**
 * The header follows the actual surface below it rather than assuming that a
 * dark site always has a dark header. Mark cinematic scenes with
 * data-cinematic-surface="dark" (or "light") when their canvas is independent
 * of the reading theme.
 */
function surfaceBelowHeader(header: HTMLElement): 'dark' | 'light' {
  const bounds = header.getBoundingClientRect();
  const x = Math.min(window.innerWidth - 1, Math.max(1, window.innerWidth / 2));
  const y = Math.min(window.innerHeight - 1, bounds.bottom + 6);
  const elements = document.elementsFromPoint(x, y);

  for (const element of elements) {
    if (element === header || header.contains(element)) continue;
    const marked = element.closest<HTMLElement>('[data-cinematic-surface]');
    if (marked) return marked.dataset.cinematicSurface === 'light' ? 'light' : 'dark';

    let current: HTMLElement | null = element as HTMLElement;
    while (current && current !== document.body) {
      const background = getComputedStyle(current).backgroundColor;
      const color = parseColor(background);
      if (color && color.a > 0.35) return isDarkColor(background) ? 'dark' : 'light';
      current = current.parentElement;
    }
  }

  return document.documentElement.dataset.theme === 'light' || document.documentElement.dataset.theme === 'sepia' ? 'light' : 'dark';
}

let initialized = false;

export function initSiteChrome() {
  if (initialized || typeof document === 'undefined') return;
  initialized = true;
  const header = document.querySelector<HTMLElement>('.site-header');
  if (!header) return;

  const update = () => {
    const surface = surfaceBelowHeader(header);
    header.dataset.headerSurface = surface;
    document.documentElement.dataset.headerSurface = surface;
  };

  getCinematicEngine().setChromeListener(update);
  const themeObserver = new MutationObserver(update);
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  window.addEventListener('resize', update, { passive: true });
  update();
}
