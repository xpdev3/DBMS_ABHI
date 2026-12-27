import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const routes = [
  '/',
  '/atlas/',
  '/learn/m01/m01-l01/',
  '/learn/m07/m07-l02/',
  '/labs/lab-normalization/',
  '/labs/lab-mvcc/',
  '/practice/',
  '/playground/',
];

for (const route of routes) {
  test(`accessible structure and contrast: ${route}`, async ({ page }) => {
    await page.goto(route, { waitUntil: 'networkidle' });
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    expect(results.violations.map((violation) => ({
      id: violation.id,
      impact: violation.impact,
      description: violation.description,
      nodes: violation.nodes.map((node) => ({ target: node.target, summary: node.failureSummary })),
    }))).toEqual([]);
  });
}

test('project progress exposes a valid progressbar', async ({ page }) => {
  await page.goto('/projects/library-management/', { waitUntil: 'networkidle' });
  const progress = page.getByRole('progressbar', { name: 'Project milestone progress' });
  await expect(progress).toHaveAttribute('aria-valuemin', '0');
  await expect(progress).toHaveAttribute('aria-valuemax', '100');
  await expect(progress).toHaveAttribute('aria-valuenow', '0');
});

test('mobile scrollable tables and tree visualizations are focusable', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/learn/m01/m01-l02/', { waitUntil: 'networkidle' });
  await expect(page.locator('.table-wrap').first()).toHaveAttribute('tabindex', '0');
  await page.goto('/labs/lab-bplustree/', { waitUntil: 'networkidle' });
  await expect(page.locator('.tree-visual')).toHaveAttribute('tabindex', '0');
});

test('interactive controls remain keyboard accessible', async ({ page }) => {
  await page.goto('/practice/', { waitUntil: 'networkidle' });
  await page.keyboard.press('Tab');
  const firstControl = page.locator(':focus');
  await expect(firstControl).toBeVisible();
  expect(await firstControl.evaluate((element) => ['A', 'BUTTON', 'INPUT', 'SELECT', 'TEXTAREA'].includes(element.tagName))).toBe(true);
});
