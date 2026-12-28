import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const routes = ['/', '/learn/m11/m11-l03', '/playground', '/labs/lab-aries-wal', '/labs/lab-rep-shard', '/labs/lab-distributed-cap'];

for (const route of routes) {
  test(`WCAG 2.2 AA scan: ${route}`, async ({ page }) => {
    await page.goto(route, { waitUntil: 'networkidle' });
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
    expect(results.violations.filter((violation) => ['critical', 'serious'].includes(violation.impact ?? 'unknown'))).toEqual([]);
  });
}
