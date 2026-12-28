import { expect, test } from '@playwright/test';

test('home and curriculum routes render', async ({ page }) => {
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { name: /Learn the database/ })).toBeVisible();
  await page.goto('/atlas', { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { name: /Follow the ideas/ })).toBeVisible();
  await expect(page.getByText(/module index/i).first()).toBeVisible();
});

test('SQL playground loads a dataset and returns rows', async ({ page }) => {
  await page.goto('/playground', { waitUntil: 'networkidle' });
  await expect(page.getByRole('button', { name: /Run query/ })).toBeEnabled({ timeout: 15_000 });
  await page.getByRole('button', { name: /Run query/ }).click();
  await expect(page.getByText(/rows? returned/)).toBeVisible({ timeout: 15_000 });
});

test('lab prototype renders', async ({ page }) => {
  await page.goto('/labs/lab-bplustree', { waitUntil: 'networkidle' });
  await expect(page.getByRole('heading', { name: 'B+ Tree Laboratory' })).toBeVisible();
  await expect(page.getByText(/Teaching model/)).toBeVisible();
});

test('learner can follow a lesson to module practice', async ({ page }) => {
  await page.goto('/atlas', { waitUntil: 'networkidle' });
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

test('desktop lesson keeps a wide reading column beside its navigation', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/learn/m09/m09-l02', { waitUntil: 'networkidle' });
  const layout = await page.evaluate(() => {
    const rect = (selector: string) => {
      const bounds = document.querySelector(selector)?.getBoundingClientRect();
      return bounds ? { x: bounds.x, right: bounds.right, width: bounds.width } : null;
    };
    return { content: rect('.lesson-content'), sidebar: rect('.lesson-sidebar'), toolkit: rect('.lesson-toolkit') };
  });
  expect(layout.content?.width).toBeGreaterThanOrEqual(650);
  expect(layout.sidebar?.x).toBeGreaterThanOrEqual(layout.content!.right);
  expect(layout.toolkit?.x).toBeGreaterThanOrEqual(layout.sidebar!.right);
});

test('mobile atlas explains module list scrolling', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/atlas', { waitUntil: 'networkidle' });
  await expect(page.getByText('Scroll the module list to browse all 14 modules.')).toBeVisible();
});

test('Module 07 pilot has authored interactive lessons', async ({ page }) => {
  for (const lessonId of ['m07-l01', 'm07-l02', 'm07-l03', 'm07-l04', 'm07-l05', 'm07-l06', 'm07-l07']) {
    await page.goto(`/learn/m07/${lessonId}`, { waitUntil: 'networkidle' });
    await expect(page.locator('.lesson-content.is-interactive')).toBeVisible();
    await expect(page.getByText('CURRICULUM PREVIEW')).toHaveCount(0);
  }
});

test('authored guides render outside the Module 07 pilot', async ({ page }) => {
  await page.goto('/learn/m01/m01-l02', { waitUntil: 'networkidle' });
  await expect(page.getByText('AUTHORED GUIDE', { exact: true })).toBeVisible();
  await expect(page.locator('.guide-experience')).toBeVisible();
  await expect(page.getByText('CURRICULUM PREVIEW', { exact: true })).toHaveCount(0);
  await page.goto('/learn/m02/m02-l01', { waitUntil: 'networkidle' });
  await expect(page.getByText('AUTHORED GUIDE', { exact: true })).toBeVisible();
  await expect(page.locator('.lesson-content.is-interactive')).toBeVisible();
});

test('Module 07 example and quiz respond to learner input', async ({ page }) => {
  await page.goto('/learn/m07/m07-l02', { waitUntil: 'networkidle' });
  await expect(page.getByText('Concept map', { exact: true })).toBeVisible();
  await expect(page.getByText('Worked example')).toBeVisible();
  await page.getByRole('button', { name: /Next step/ }).click();
  await expect(page.locator('.lesson-example-steps li')).toHaveCount(2);
  await page.locator('.lesson-quiz-option').filter({ hasText: '{A, B, C}' }).click();
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.getByText('Correct', { exact: true })).toBeVisible();
  await expect(page.getByText(/Start with A, add B/)).toBeVisible();
});

test('authored guide reveals a complete solved problem', async ({ page }) => {
  await page.goto('/learn/m08/m08-l02', { waitUntil: 'networkidle' });
  await expect(page.locator('.guide-math')).toBeVisible();
  await page.getByRole('button', { name: /Reveal next step/ }).click();
  await page.getByRole('button', { name: /Reveal next step/ }).click();
  await expect(page.locator('.guide-solved-answer')).toBeVisible();
  await expect(page.locator('.guide-solved-answer')).toContainText('4546');
});

test('labs respond to learner controls', async ({ page }) => {
  await page.goto('/labs/lab-normalization', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Analyze & decompose' }).click();
  await expect(page.locator('.lab-output').last()).toContainText('1 partial');
  await page.goto('/labs/lab-index-bench', { waitUntil: 'networkidle' });
  await page.getByRole('button', { name: 'Run indexed vs non-indexed A/B' }).click();
  await expect(page.getByText('Without secondary index', { exact: true })).toBeVisible({ timeout: 120_000 });
  await expect(page.getByText('With category index', { exact: true })).toBeVisible();
  await page.goto('/labs/lab-locking-deadlock', { waitUntil: 'networkidle' });
  for (let step = 0; step < 3; step += 1) await page.getByRole('button', { name: /Next operation/ }).click();
  await expect(page.getByText('DEADLOCK', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Abort victim & retry' }).click();
  await expect(page.getByText('RECOVERED', { exact: true })).toBeVisible();
});

test('practice filters compose and show an accurate empty state', async ({ page }) => {
  await page.goto('/practice/', { waitUntil: 'networkidle' });
  const combo = (name: string) => page.getByRole('combobox', { name, exact: true });
  await combo('Module').selectOption('m02');
  await combo('Format').selectOption('MCQ');
  await combo('Exam track').selectOption('GATE');
  await expect(page.getByText('No questions match these filters.', { exact: true })).toBeVisible();
  await expect(page.locator('.question-detail')).toHaveCount(0);
  await combo('Exam track').selectOption('UNIVERSITY');
  await expect(page.locator('.question-list > button')).toHaveCount(1);
  await expect(page.locator('.question-detail')).toBeVisible();
});

test('authored guide practice links select the guide-specific question', async ({ page }) => {
  await page.goto('/learn/m08/m08-l02/', { waitUntil: 'networkidle' });
  await page.locator('.guide-footer').getByRole('link', { name: /Practice M08/ }).click();
  await expect(page).toHaveURL(/\/practice\?module=m08&lesson=m08-l02/);
  await expect(page.locator('.question-detail .mono.faint')).toHaveText('q-guide-m08-l02');
});

test('practice center checks MCQs and stores local attempts', async ({ page }) => {
  await page.goto('/practice?question=q-exam-m02-er-junction', { waitUntil: 'networkidle' });
  await page.locator('.lesson-quiz-option').nth(1).click();
  await page.getByRole('button', { name: 'Check answer' }).click();
  await expect(page.locator('.solution-panel .lab-verdict')).toContainText('CORRECT');
  const attempts = await page.evaluate(() => JSON.parse(localStorage.getItem('dbms-question-attempts') || '[]'));
  expect(attempts).toHaveLength(1);
});

test('mobile layout exposes a navigation drawer and reading content first', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/', { waitUntil: 'networkidle' });
  await expect(page.getByRole('button', { name: 'Search DBMS Universe' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Toggle serif reading' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Open navigation' })).toBeVisible();
  await page.getByRole('button', { name: 'Open navigation' }).click();
  const drawer = page.getByRole('dialog', { name: 'Site navigation' });
  await expect(drawer).toBeVisible();
  const navigation = await drawer.locator('nav a').evaluateAll((links) => links.map((link) => {
    const rect = link.getBoundingClientRect();
    return { left: rect.left, right: rect.right };
  }));
  expect(navigation).toHaveLength(6);
  expect(await page.locator('.mobile-drawer a[href="/search"]').count()).toBe(1);
  for (const link of navigation) {
    expect(link.left).toBeGreaterThanOrEqual(0);
    expect(link.right).toBeLessThanOrEqual(390);
  }
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);

  await page.goto('/learn/m03/m03-l01', { waitUntil: 'networkidle' });
  const positions = await page.evaluate(() => ({
    content: document.querySelector('.lesson-content')?.getBoundingClientRect().top ?? Infinity,
    sidebar: document.querySelector('.lesson-sidebar')?.getBoundingClientRect().top ?? -Infinity,
  }));
  expect(positions.content).toBeLessThan(positions.sidebar);
});
