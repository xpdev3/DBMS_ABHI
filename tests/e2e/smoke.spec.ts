import { expect, test } from '@playwright/test';

test('home and curriculum routes render', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: /Learn the database/ })).toBeVisible();
  await page.goto('/atlas');
  await expect(page.getByRole('heading', { name: /Follow the ideas/ })).toBeVisible();
  await expect(page.getByText(/module index/i).first()).toBeVisible();
});

test('SQL playground loads a dataset and returns rows', async ({ page }) => {
  await page.goto('/playground');
  await expect(page.getByRole('button', { name: /Run query/ })).toBeEnabled({ timeout: 15_000 });
  await page.getByRole('button', { name: /Run query/ }).click();
  await expect(page.getByText(/rows? returned/)).toBeVisible({ timeout: 15_000 });
});

test('lab prototype renders', async ({ page }) => {
  await page.goto('/labs/lab-bplustree');
  await expect(page.getByRole('heading', { name: 'B+ Tree Laboratory' })).toBeVisible();
  await expect(page.getByText(/Teaching model/)).toBeVisible();
});
