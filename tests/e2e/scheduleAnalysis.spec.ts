import { expect, test } from '@playwright/test';

test('schedule lab explains blind writes and the recovery hierarchy', async ({ page }) => {
  await page.goto('/labs/lab-serializability', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Blind-write preset', exact: true }).click();
  await expect(page.locator('textarea')).toHaveValue('W1(A), R2(A), W1(A), C1, C2');

  await page.getByRole('button', { name: 'Check View Serializability (Blind Writes)', exact: true }).click();
  await expect(page.locator('#view-serializability-analysis')).toContainText('VIEW-SERIALIZABLE');
  await expect(page.locator('#view-serializability-analysis')).toContainText('conflict graph has a cycle');

  await page.getByRole('button', { name: 'Check Recoverable / ACA / Strict', exact: true }).click();
  await expect(page.locator('#recoverability-analysis')).toContainText('Recoverable: YES');
  await expect(page.locator('#recoverability-analysis')).toContainText('ACA: NO');
  await expect(page.locator('#recoverability-analysis')).toContainText('Strict: NO');

  await page.locator('textarea').fill('W1(A), R2(A), C2, C1');
  await expect(page.locator('#recoverability-analysis')).toContainText('Recoverable: NO');
  await expect(page.locator('#recoverability-analysis')).toContainText('commits before');
});
