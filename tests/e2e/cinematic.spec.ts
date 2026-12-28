import { expect, test } from '@playwright/test';

test('continuous query story supports static and manual step controls', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  const plate = page.locator('[data-cinematic-plate="query-journey"]');
  await expect(plate).toHaveAttribute('data-static', 'false');
  await expect(plate.locator('[data-query-step]')).toHaveCount(6);
  await plate.getByRole('button', { name: 'Show static view' }).click();
  await expect(plate).toHaveAttribute('data-static', 'true');
  await expect(plate.locator('.query-static-beats li')).toHaveCount(6);
  await plate.getByRole('button', { name: 'Show animated view' }).click();
  await expect(plate).toHaveAttribute('data-static', 'false');
  await plate.locator('[data-query-step="2"] button').click();
  await expect(plate).toHaveAttribute('data-active-step', '2');
  await expect(plate.locator('.query-progress')).toHaveText('Step 3 of 6');
});

test('mobile query diagram stays readable without page overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'networkidle' });
  const plate = page.locator('[data-cinematic-plate="query-journey"]');
  await expect(plate).toHaveAttribute('data-static', 'false');
  await expect(plate.locator('[data-mobile-diagram="query-journey"]')).toBeVisible();
  await expect(plate.locator('.query-svg--desktop')).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('reduced motion uses the complete static presentation', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/', { waitUntil: 'networkidle' });
  const plate = page.locator('[data-cinematic-plate="query-journey"]');
  await expect(plate).toHaveAttribute('data-static', 'true');
  await expect(plate.locator('.query-reduced-note')).toBeVisible();
  await expect(plate.locator('.query-static-beats li')).toHaveCount(6);
  await expect(plate.getByRole('button', { name: 'Play sequence' })).toBeDisabled();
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
  test(`scroll story advances and reverses at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.setViewportSize(viewport);
    await page.goto('/', { waitUntil: 'networkidle' });
    const plate = page.locator('[data-cinematic-plate="query-journey"]');
    await expect(plate).toHaveAttribute('data-static', 'false');
    await page.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; });
    if (viewport.width > 800) {
      const labelBox = await plate.getByText('ONE PACKET · FIVE BOUNDARIES', { exact: true }).boundingBox();
      const packetBox = await plate.locator('.query-packet rect').boundingBox();
      if (!labelBox || !packetBox) throw new Error('The desktop packet label or packet is not visible');
      const overlaps = labelBox.x < packetBox.x + packetBox.width
        && labelBox.x + labelBox.width > packetBox.x
        && labelBox.y < packetBox.y + packetBox.height
        && labelBox.y + labelBox.height > packetBox.y;
      expect(overlaps).toBe(false);
    }
    const sequence = await page.locator('.query-sequence').evaluate(element => {
      const sticky = element.querySelector<HTMLElement>('[data-cinematic-sticky]');
      const stageHeight = sticky?.clientHeight || Math.max(1, window.innerHeight - 57);
      return {
        top: element.getBoundingClientRect().top + window.scrollY,
        distance: Math.max(1, element.getBoundingClientRect().height - stageHeight),
      };
    });

    for (const [fraction, activeStep] of [[0.18, 1], [0.36, 2], [0.54, 3], [0.72, 4], [0.9, 5]] as const) {
      await page.evaluate(({ top, distance, fraction }) => {
        window.scrollTo({ top: top - 57 + distance * fraction, behavior: 'instant' });
      }, { ...sequence, fraction });
      await expect(plate).toHaveAttribute('data-active-step', String(activeStep));
      if (viewport.width <= 800) {
        const diagramSize = await plate.locator('[data-mobile-diagram="query-journey"]').evaluate(element => ({
          clientHeight: element.clientHeight,
          scrollHeight: element.scrollHeight,
        }));
        expect(diagramSize.scrollHeight).toBeLessThanOrEqual(diagramSize.clientHeight + 1);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
      expect(await page.locator('.site-header').evaluate(element => element.getBoundingClientRect().height)).toBe(57);
    }

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await expect(plate).toHaveAttribute('data-active-step', '0');
    expect(errors).toEqual([]);
  });
}
