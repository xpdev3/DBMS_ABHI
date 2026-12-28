import { expect, test, type Page } from '@playwright/test';

const energyRoot = '[data-energy-experience]';

async function scrollToStoryUnit(page: Page, unit: number) {
  await page.evaluate((nextUnit) => {
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo({ top: nextUnit * 0.22 * window.innerHeight, behavior: 'instant' });
  }, unit);
}

async function expectStoryTime(page: Page, expected: number) {
  await expect.poll(async () => {
    const value = await page.locator(energyRoot).getAttribute('data-story-time');
    return Math.abs(Number(value) - expected) < 0.05;
  }, { timeout: 10_000 }).toBe(true);
}

test('Energy Fibres supports reduced-motion navigation and the learning dashboard', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/', { waitUntil: 'networkidle' });
  const root = page.locator(energyRoot);
  await expect(root).toHaveAttribute('data-reduced-motion', 'true');
  await expect(page.locator('[data-energy-hero]')).toBeVisible();
  await expect(page.locator('[data-energy-dashboard]')).toBeHidden();

  await scrollToStoryUnit(page, 18);
  await expectStoryTime(page, 22.6);
  await expect(page.locator('[data-energy-dashboard]')).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Good to see you, builder.' })).toBeVisible();

  await scrollToStoryUnit(page, 0);
  await expectStoryTime(page, 3.2);
  await expect(page.locator('[data-energy-hero]')).toBeVisible();
  await expect(page.locator('[data-energy-dashboard]')).toBeHidden();
});

test('mobile Energy Fibres dashboard stays readable without page overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/', { waitUntil: 'networkidle' });
  await scrollToStoryUnit(page, 18);
  await expectStoryTime(page, 22.6);
  const dashboard = page.locator('[data-energy-dashboard]');
  await expect(dashboard).toBeVisible();
  const bounds = await dashboard.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds!.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.x + bounds!.width).toBeLessThanOrEqual(390);
  expect(bounds!.y).toBeGreaterThanOrEqual(0);
  expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(844);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('reduced motion keeps the complete story usable without WebGL', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = new Proxy(HTMLCanvasElement.prototype.getContext, {
      apply(target, thisArg, args) {
        if (args[0] === 'webgl2') return null;
        return Reflect.apply(target, thisArg, args);
      },
    });
  });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page.locator(energyRoot)).toHaveAttribute('data-webgl', 'fallback');
  await expect(page.locator('.energy-fallback-field')).toBeVisible();
  await expect(page.locator('.energy-canvas')).toBeHidden();
  await expect.poll(() => page.locator('[data-scramble-active="true"]').count()).toBe(0);
  await scrollToStoryUnit(page, 18);
  await expectStoryTime(page, 22.6);
  await expect(page.locator('[data-energy-dashboard]')).toBeVisible();
  expect(errors).toEqual([]);
});

test('a relevant lesson includes its chapter without replacing the guide', async ({ page }) => {
  await page.goto('/learn/m09/m09-l02', { waitUntil: 'networkidle' });
  const plate = page.locator('.lesson-chapter-scene [data-cinematic-plate="indexing"]');
  await plate.scrollIntoViewIfNeeded();
  await expect(plate).toHaveAttribute('data-static', 'false');
  await expect(page.locator('.guide-experience')).toBeVisible();
});

test('a generated lesson plate keeps static aids, glossary links, and continuation', async ({ page }) => {
  await page.goto('/learn/m01/m01-l01', { waitUntil: 'networkidle' });
  const plate = page.locator('[data-cinematic-plate="lesson-m01-l01"]');
  await expect(plate).toHaveAttribute('data-static', 'true');
  await expect(plate.locator('.cinematic-static-steps li')).toHaveCount(3);
  await expect(page.locator('.lesson-math-panel')).toBeVisible();
  await expect(page.locator('.lesson-glossary-card a[href^="/glossary#"]').first()).toBeVisible();
  await expect(page.locator('.lesson-pager a.next')).toHaveAttribute('href', '/learn/m01/m01-l02');
});

test('glossary anchors and the final curriculum continuation are deep-linkable', async ({ page }) => {
  await page.goto('/glossary#b-tree', { waitUntil: 'networkidle' });
  await expect(page.locator('#b-tree')).toBeVisible();
  await expect(page.locator('#b-tree')).toHaveAttribute('data-glossary-term', 'B+ tree');
  await page.goto('/learn/m14/m14-l06', { waitUntil: 'networkidle' });
  await expect(page.locator('.lesson-pager a.next')).toHaveAttribute('href', '/learn');
  await expect(page.locator('.lesson-pager a.next')).toContainText('Return to all chapters');
});

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 1280, height: 712 },
  { width: 390, height: 844 },
]) {
  test(`Energy Fibres scroll advances and reverses at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/', { waitUntil: 'networkidle' });
    const root = page.locator(energyRoot);
    await expect(root).toBeVisible();

    for (const [unit, storyTime, panel] of [
      [2.5, 5.7, '[data-energy-platform]'],
      [10.5, 14.5, '[data-energy-solution]'],
      [18, 22.6, '[data-energy-dashboard]'],
    ] as const) {
      await scrollToStoryUnit(page, unit);
      await expectStoryTime(page, storyTime);
      await expect(page.locator(panel)).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
      expect(await page.locator('.site-header').evaluate(element => element.getBoundingClientRect().height)).toBe(57);
    }

    await scrollToStoryUnit(page, 0);
    await expectStoryTime(page, 3.2);
    await expect(page.locator('[data-energy-hero]')).toBeVisible();
    await expect(page.locator('[data-energy-dashboard]')).toBeHidden();
    expect(errors).toEqual([]);
  });
}
