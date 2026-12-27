import { expect, test } from '@playwright/test';

async function hydratePlate(page: import('@playwright/test').Page, id: string) {
  const plate = page.locator(`[data-cinematic-plate="${id}"]`);
  await plate.scrollIntoViewIfNeeded();
  await expect(plate).toHaveAttribute('data-static', 'false');
  return plate;
}

test('cinematic story supports static and manual step controls', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const plate = await hydratePlate(page, 'architecture');
  await expect(plate.locator('[data-cinematic-step]')).toHaveCount(3);
  await plate.getByRole('button', { name: 'Show static view' }).click();
  await expect(plate).toHaveAttribute('data-static', 'true');
  await expect(plate.locator('.cinematic-step-detail')).toHaveCount(3);
  await plate.getByRole('button', { name: 'Show animated view' }).click();
  await plate.locator('[data-cinematic-step="1"] button').click();
  await expect(plate.locator('.cinematic-progress')).toHaveText('Step 2 of 3');
});

test('mobile cinematic diagrams stay readable without page overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'networkidle' });
  const plate = await hydratePlate(page, 'architecture');
  await expect(plate.locator('[data-mobile-diagram="architecture"]')).toBeVisible();
  await expect(plate.locator('.cinematic-svg--desktop')).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('reduced motion uses the complete static presentation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/', { waitUntil: 'networkidle' });
  const plate = page.locator('[data-cinematic-plate="architecture"]');
  await plate.scrollIntoViewIfNeeded();
  await expect(plate).toHaveAttribute('data-static', 'true');
  await expect(plate.locator('.cinematic-reduced-note')).toBeVisible();
  await expect(plate.getByRole('button', { name: 'Play sequence' })).toBeDisabled();
});

test('a relevant lesson includes its chapter without replacing the guide', async ({ page }) => {
  await page.goto('/learn/m09/m09-l02', { waitUntil: 'networkidle' });
  const plate = page.locator('.lesson-chapter-scene [data-cinematic-plate="indexing"]');
  await plate.scrollIntoViewIfNeeded();
  await expect(plate).toHaveAttribute('data-static', 'false');
  await expect(page.locator('.guide-experience')).toBeVisible();
});
