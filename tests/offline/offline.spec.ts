import { expect, test } from '@playwright/test';

test.setTimeout(300_000);

async function waitForEngine(page: import('@playwright/test').Page, engine: 'pglite' | 'duckdb') {
  await expect(page.getByLabel('SQL engine')).toHaveValue(engine);
  const params = new URL(page.url()).searchParams;
  if (params.get('dataset')) await expect(page.getByLabel('Practice database')).toHaveValue(params.get('dataset')!);
  if (params.get('scale')) await expect(page.getByLabel('Dataset scale')).toHaveValue(params.get('scale')!);
  await expect(page.locator('.query-status')).toContainText(engine === 'pglite' ? 'PGlite' : 'DuckDB', { timeout: 120_000 });
  await expect(page.getByRole('button', { name: /Run query/ })).toBeEnabled({ timeout: 120_000 });
}

async function waitForOfflineCache(page: import('@playwright/test').Page) {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    const cacheName = (await caches.keys()).find((name) => name.startsWith('dbms-universe-') && !name.endsWith('__PRECACHE_VERSION__'));
    if (!cacheName) throw new Error('The versioned offline cache is missing.');
    const cache = await caches.open(cacheName);
    if ((await cache.keys()).length < 100) throw new Error('The offline precache is incomplete.');
  });
}

test('production precache supports offline lessons, labs, datasets, and SQLite', async ({ page, context }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await waitForOfflineCache(page);
  const manifest = await page.evaluate(async () => {
    const response = await fetch('/precache-manifest.json');
    return await response.json() as { files: string[] };
  });
  expect(manifest.files.filter((url) => url.endsWith('/index.html'))).toEqual([]);
  await context.setOffline(true);

  await page.goto('/learn/m11/m11-l03', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: /Recoverability/ }).first()).toBeVisible();
  await page.goto('/learn/m11/m11-l03/index.html', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: /Recoverability/ }).first()).toBeVisible();
  await page.goto('/labs/lab-locking-deadlock', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Locking & Deadlock Simulator' })).toBeVisible();
  for (let step = 0; step < 3; step += 1) await page.getByRole('button', { name: /Next operation/ }).click();
  await expect(page.getByText('DEADLOCK', { exact: true })).toBeVisible();

  await page.goto('/playground', { waitUntil: 'domcontentloaded' });
  const run = page.getByRole('button', { name: /Run query/ });
  await expect(run).toBeEnabled({ timeout: 60_000 });
  await run.click();
  await expect(page.getByText(/rows? returned|Statement executed/).first()).toBeVisible({ timeout: 60_000 });
  await expect(page.locator('[data-pwa-status]')).toContainText('Offline');
  expect(errors).toEqual([]);
});

test('production precache supports PGlite and DuckDB queries offline', async ({ page, context }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await waitForOfflineCache(page);
  await context.setOffline(true);

  for (const engine of ['pglite', 'duckdb'] as const) {
    await page.goto('/playground?dataset=atlasmart_db&scale=teaching', { waitUntil: 'domcontentloaded' });
    await page.getByLabel('SQL engine').selectOption(engine);
    await expect(page.locator('.query-status')).toContainText(engine === 'pglite' ? 'PGlite' : 'DuckDB', { timeout: 120_000 });
    const run = page.getByRole('button', { name: /Run query/ });
    await expect(run).toBeEnabled({ timeout: 120_000 });
    await page.getByRole('textbox', { name: 'SQL query editor' }).fill('SELECT 1 AS offline_probe;');
    await run.click();
    await expect(page.getByText('offline_probe', { exact: true })).toBeVisible({ timeout: 120_000 });
  }
  expect(errors).toEqual([]);
});

test('PGlite IndexedDB and DuckDB OPFS sessions survive reload and Reset', async ({ page }) => {
  for (const engine of ['pglite', 'duckdb'] as const) {
    const table = `persistence_probe_${engine}`;
    const value = `durable-${engine}`;
    await page.goto('/playground?dataset=atlasmart_db&scale=teaching', { waitUntil: 'domcontentloaded' });
    await page.getByLabel('SQL engine').selectOption(engine);
    const toggle = page.getByRole('checkbox', { name: new RegExp(`Save ${engine === 'pglite' ? 'PGlite' : 'DuckDB'} session in`) });
    await toggle.check();
    await waitForEngine(page, engine);
    // Make repeated local test runs deterministic even after an interrupted run.
    await page.getByRole('button', { name: 'Reset', exact: true }).click();
    await waitForEngine(page, engine);
    const editor = page.getByRole('textbox', { name: 'SQL query editor' });
    const run = page.getByRole('button', { name: /Run query/ });
    await editor.fill(`CREATE TABLE ${table} (id INTEGER PRIMARY KEY, value TEXT); INSERT INTO ${table} VALUES (1, '${value}');`);
    await run.click();
    await expect(page.getByText(/Statement executed|rows? returned/).first()).toBeVisible({ timeout: 120_000 });

    await page.reload({ waitUntil: 'domcontentloaded' });
    await waitForEngine(page, engine);
    await expect(toggle).toBeChecked();
    await editor.fill(`SELECT value FROM ${table};`);
    await run.click();
    await expect(page.getByText(value, { exact: true })).toBeVisible({ timeout: 120_000 });

    await page.getByRole('button', { name: 'Reset', exact: true }).click();
    await waitForEngine(page, engine);
    await editor.fill(`SELECT value FROM ${table};`);
    await run.click();
    await expect(page.locator('.query-status')).toContainText(/does not exist|no such table/i, { timeout: 120_000 });
  }
});

test('PGlite and DuckDB isolate dataset/scale sessions and scope Reset', async ({ page }) => {
  for (const engine of ['pglite', 'duckdb'] as const) {
    const engineName = engine === 'pglite' ? 'PGlite' : 'DuckDB';
    const table = `isolation_probe_${engine}`;
    const editor = page.getByRole('textbox', { name: 'SQL query editor' });
    const run = page.getByRole('button', { name: /Run query/ });
    const open = async (url: string) => {
      await page.goto(url, { waitUntil: 'domcontentloaded' });
      await page.getByLabel('SQL engine').selectOption(engine);
      const toggle = page.getByRole('checkbox', { name: new RegExp(`Save ${engineName} session in`) });
      await expect(toggle).toBeEnabled();
      if (!(await toggle.isChecked())) await toggle.check();
      await waitForEngine(page, engine);
    };
    const execute = async (sql: string) => {
      await editor.fill(sql);
      await run.click();
      await expect(page.locator('.query-status')).toContainText(/Statement executed|rows? returned|does not exist|no such table/i, { timeout: 120_000 });
    };

    await open('/playground?dataset=atlasmart_db&scale=teaching');
    await execute(`CREATE TABLE ${table} (id INTEGER PRIMARY KEY, value TEXT); INSERT INTO ${table} VALUES (1, 'teaching-${engine}');`);
    await open('/playground?dataset=atlasmart_db&scale=1k');
    await execute(`CREATE TABLE ${table} (id INTEGER PRIMARY KEY, value TEXT); INSERT INTO ${table} VALUES (1, 'scaled-${engine}');`);

    await open('/playground?dataset=bank_db&scale=teaching');
    await execute(`SELECT value FROM ${table};`);
    await expect(page.locator('.query-status')).toContainText(/does not exist|no such table/i);

    await open('/playground?dataset=atlasmart_db&scale=teaching');
    await execute(`SELECT value FROM ${table};`);
    await expect(page.getByText(`teaching-${engine}`, { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Reset', exact: true }).click();
    await waitForEngine(page, engine);
    await execute(`SELECT value FROM ${table};`);
    await expect(page.locator('.query-status')).toContainText(/does not exist|no such table/i);

    await open('/playground?dataset=atlasmart_db&scale=1k');
    await execute(`SELECT value FROM ${table};`);
    await expect(page.getByText(`scaled-${engine}`, { exact: true })).toBeVisible();
  }
});

test('SQLite OPFS session survives a reload and Reset clears only the opted-in session', async ({ page }) => {
  await page.goto('/playground?dataset=bank_db&scale=teaching', { waitUntil: 'domcontentloaded' });
  const toggle = page.getByRole('checkbox', { name: 'Save SQLite session in OPFS' });
  const run = page.getByRole('button', { name: /Run query/ });
  await expect(run).toBeEnabled({ timeout: 60_000 });
  await toggle.check();
  await expect(page.getByText(/SQLite session saved to OPFS|SQLite session restored from OPFS/)).toBeVisible({ timeout: 60_000 });
  const editor = page.getByRole('textbox', { name: 'SQL query editor' });
  await editor.fill("CREATE TABLE persistence_probe (id INTEGER PRIMARY KEY, value TEXT); INSERT INTO persistence_probe VALUES (1, 'saved');");
  await run.click();
  await expect(page.getByText(/Statement executed|rows returned/).first()).toBeVisible({ timeout: 60_000 });
  await expect(page.getByText('SQLite changes saved to OPFS.', { exact: true })).toBeVisible();

  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(run).toBeEnabled({ timeout: 60_000 });
  await expect(toggle).toBeChecked();
  await editor.fill('SELECT value FROM persistence_probe;');
  await run.click();
  await expect(page.getByText('saved', { exact: true })).toBeVisible({ timeout: 60_000 });

  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(run).toBeEnabled({ timeout: 60_000 });
  await editor.fill('SELECT value FROM persistence_probe;');
  await run.click();
  await expect(page.locator('.query-status')).toContainText(/no such table|could not be executed/i);
});

test.describe('storage-unavailable fallback', () => {
  test.use({ serviceWorkers: 'block' });

  test('all SQL engines warn and remain usable in memory when durable storage is unavailable', async ({ page }) => {
    // Fault-inject the worker global, not just the page global: Web Workers have
    // their own navigator and indexedDB bindings.
    await page.route(/worker/, async (route) => {
      const response = await route.fetch();
      const body = await response.text();
      await route.fulfill({
        response,
        body: `try{Object.defineProperty(globalThis,'indexedDB',{configurable:true,value:undefined})}catch{}\ntry{Object.defineProperty(navigator,'storage',{configurable:true,value:undefined})}catch{}\n${body}`,
      });
    });

    for (const engine of ['sqlite', 'pglite', 'duckdb'] as const) {
      await page.goto('/playground?dataset=atlasmart_db&scale=teaching', { waitUntil: 'domcontentloaded' });
      if (engine !== 'sqlite') await page.getByLabel('SQL engine').selectOption(engine);
      await page.getByRole('checkbox', { name: /Save .* session in/ }).check();
      await expect(page.locator('.query-status')).toContainText(engine === 'sqlite' ? 'SQLite' : engine === 'pglite' ? 'PGlite' : 'DuckDB', { timeout: 120_000 });
      await expect(page.getByRole('button', { name: /Run query/ })).toBeEnabled({ timeout: 120_000 });
      await expect(page.locator('[role="status"]').filter({ hasText: /could not be used|unavailable/ }).first()).toBeVisible();
      await page.getByRole('textbox', { name: 'SQL query editor' }).fill('SELECT 1 AS fallback_probe;');
      await page.getByRole('button', { name: /Run query/ }).click();
      await expect(page.getByText('fallback_probe', { exact: true })).toBeVisible({ timeout: 120_000 });
    }
  });
});
