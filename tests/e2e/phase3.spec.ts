import { expect, test } from '@playwright/test';

test('Phase 3 schedule, locking, and recovery labs expose verified analysis', async ({ page }) => {
  await page.goto('/labs/lab-serializability', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Blind-write preset' }).click();
  await page.getByRole('button', { name: /Check View Serializability/ }).click();
  await expect(page.getByText('VIEW-SERIALIZABLE', { exact: true })).toBeVisible();

  await page.goto('/labs/lab-locking-deadlock', { waitUntil: 'networkidle' });
  for (let step = 0; step < 3; step += 1) await page.getByRole('button', { name: /Next operation/ }).click();
  await expect(page.getByText('DEADLOCK', { exact: true })).toBeVisible();
  await expect(page.getByText('T1 → T2', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('T2 → T1', { exact: true }).first()).toBeVisible();

  await page.goto('/labs/lab-aries-wal', { waitUntil: 'networkidle' });
  await page.getByLabel('Crash scenario').selectOption('undo-crash');
  await page.getByRole('button', { name: 'Inject crash after one write' }).click();
  await expect(page.getByText('CRASHED', { exact: true })).toBeVisible();
  await expect(page.getByText(/Recovery stopped after .* final balances are not claimed yet/)).toBeVisible();
  await expect(page.getByText('Final balances A=1000, B=500: the incomplete transfer was undone.')).not.toBeVisible();
  await page.getByRole('button', { name: 'Resume recovery' }).click();
  await expect(page.locator('.lab-verdict .badge').filter({ hasText: 'COMPLETE' })).toBeVisible();
  await expect(page.getByText('Final balances A=1000, B=500: the incomplete transfer was undone.')).toBeVisible();
});

test('distributed labs expose freshness, key movement, and Raft majority outcomes', async ({ page }) => {
  await page.goto('/labs/lab-rep-shard', { waitUntil: 'networkidle' });
  await expect(page.getByText('STALE READ POSSIBLE', { exact: true })).toBeVisible();
  await page.getByLabel('Read route').selectOption('leader');
  await expect(page.getByText('CURRENT IN MODEL', { exact: true })).toBeVisible();
  await expect(page.getByText(/sampled key movement/)).toBeVisible();

  await page.goto('/labs/lab-distributed-cap', { waitUntil: 'networkidle' });
  await page.getByLabel('Raft candidate').selectOption('node-1');
  await expect(page.getByText('NO LEADER', { exact: true })).toBeVisible();
  await page.getByLabel('Raft candidate').selectOption('node-3');
  await expect(page.locator('.lab-output .badge').filter({ hasText: 'node-3' })).toBeVisible();
  await expect(page.locator('.lab-telemetry').last()).toContainText('3/5');
});
