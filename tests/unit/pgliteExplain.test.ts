import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { PGlite } from '@electric-sql/pglite';

let db: PGlite;

beforeEach(async () => {
  db = new PGlite();
  await db.exec("CREATE TABLE items(id INT PRIMARY KEY, label TEXT); INSERT INTO items VALUES (1, 'one'), (2, 'two');");
});

afterEach(async () => {
  await db.close();
});

async function ids() {
  const result = await db.query<{ id: number }>('SELECT id FROM items ORDER BY id');
  return result.rows.map((row) => row.id);
}

describe('PGlite EXPLAIN verification', () => {
  it('returns a plan without changing table contents', async () => {
    const plan = await db.query('EXPLAIN SELECT * FROM items WHERE id = 1');
    expect(plan.rows.length).toBeGreaterThan(0);
    expect(JSON.stringify(plan.rows)).toMatch(/Seq Scan|Index Scan|Node Type/);
    expect(await ids()).toEqual([1, 2]);
  });

  it('does not execute a write that is only explained', async () => {
    await db.query("EXPLAIN INSERT INTO items VALUES (3, 'three')");
    expect(await ids()).toEqual([1, 2]);
    await db.query("INSERT INTO items VALUES (3, 'three')");
    expect(await ids()).toEqual([1, 2, 3]);
  });

  it('keeps EXPLAIN usable after an index is created', async () => {
    await db.exec('CREATE INDEX items_label_idx ON items(label)');
    const plan = await db.query("EXPLAIN SELECT * FROM items WHERE label = 'two'");
    expect(plan.rows.length).toBeGreaterThan(0);
    expect(await ids()).toEqual([1, 2]);
  });
});
