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

test('learner can follow a lesson to module practice', async ({ page }) => {
  await page.goto('/atlas');
  await expect(page.getByRole('link', { name: /Start the first lesson/ })).toBeVisible();
  await page.getByLabel('Search lessons').fill('normalization');
  await expect(page.locator('.atlas-module-button')).toHaveCount(1);
  await expect(page.locator('.filter-bar .badge-accent')).toHaveText('1 module');
  await page.locator('.lesson-list-item').first().click();
  const practiceLink = page.getByRole('link', { name: /Practice M07/ });
  await expect(practiceLink).toBeVisible();
  await practiceLink.click();
  await expect(page).toHaveURL(/\/practice\?module=m07&question=q-m07-mcq-006/);
  await expect(page.getByRole('combobox', { name: 'Module', exact: true })).toHaveValue('m07');
  await expect(page.getByRole('heading', { name: /Which statement best describes the 3NF/ })).toBeVisible();
});

test('mobile atlas explains module list scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/atlas');
  await expect(page.getByText('Scroll the module list to browse all 14 modules.')).toBeVisible();
});

test('Module 07 pilot has authored interactive lessons', async ({ page }) => {
  for (const lessonId of ['m07-l01', 'm07-l02', 'm07-l03', 'm07-l04', 'm07-l05', 'm07-l06', 'm07-l07']) {
    await page.goto(`/learn/m07/${lessonId}`);
    await expect(page.locator('.lesson-content.is-interactive')).toBeVisible();
    await expect(page.getByText('CURRICULUM PREVIEW')).toHaveCount(0);
  }
});

test('non-pilot lessons keep their existing content mode', async ({ page }) => {
  await page.goto('/learn/m01/m01-l02');
  await expect(page.getByText('CURRICULUM PREVIEW', { exact: true })).toBeVisible();
  await expect(page.locator('.lesson-content.is-interactive')).toHaveCount(0);
  await page.goto('/learn/m02/m02-l01');
  await expect(page.getByText('DOCUMENTED ARCHITECTURE', { exact: true })).toBeVisible();
  await expect(page.locator('.lesson-content.is-interactive')).toHaveCount(0);
});

test('Module 07 example and quiz respond to learner input', async ({ page }) => {
  await page.goto('/learn/m07/m07-l02');
  await expect(page.getByText('Concept map', { exact: true })).toBeVisible();
  await expect(page.getByText('Worked example')).toBeVisible();
  await page.getByRole('button', { name: /Next step/ }).click();
  await expect(page.locator('.lesson-example-steps li')).toHaveCount(2);
  await page.locator('.lesson-quiz-option').filter({ hasText: '{A, B, C}' }).click();
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.getByText('Correct', { exact: true })).toBeVisible();
  await expect(page.getByText(/Start with A, add B/)).toBeVisible();
});
