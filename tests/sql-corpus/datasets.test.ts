import { beforeAll, describe, expect, it } from 'vitest';
import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { datasets } from '../../src/data/datasets';
import { questions } from '../../src/data/questions';
import { projects } from '../../src/data/projects';

let SQL: SqlJsStatic;

beforeAll(async () => {
  SQL = await initSqlJs({
    locateFile: (file) => join(process.cwd(), 'node_modules/sql.js/dist', file),
  });
});

function openDataset(slug: string): Database {
  const database = new SQL.Database();
  const seed = readFileSync(join(process.cwd(), 'public/datasets', `${slug}.sql`), 'utf8');
  database.exec(seed);
  return database;
}

describe('SQL practice corpus', () => {
  it.each(datasets.map((dataset) => dataset.slug))('loads %s and runs its starter query', (slug) => {
    const dataset = datasets.find((item) => item.slug === slug)!;
    const database = openDataset(slug);
    try {
      const tables = database.exec("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'");
      expect(tables[0]?.values.length).toBeGreaterThan(0);
      const result = database.exec(dataset.defaultQuery);
      expect(result.length).toBeGreaterThan(0);
      expect(result[0].columns.length).toBeGreaterThan(0);
    } finally {
      database.close();
    }
  });

  it('executes every project starter query against its authored dataset', () => {
    const sqlProjects = projects.filter((project) => project.dataset && project.starterQuery);
    expect(sqlProjects.length).toBeGreaterThan(0);
    for (const project of sqlProjects) {
      const database = openDataset(project.dataset!);
      try {
        const result = database.exec(project.starterQuery!);
        // An empty result is meaningful for invariant checks such as the
        // balanced-ledger query; execution must still succeed.
        if (result.length > 0) expect(result[0].columns.length, project.slug).toBeGreaterThan(0);
      } catch (error) {
        throw new Error(`${project.slug} starter SQL failed against ${project.dataset}: ${error instanceof Error ? error.message : String(error)}`);
      } finally {
        database.close();
      }
    }
  });

  it('executes project verification queries and checks the library assertions', () => {
    const verificationProjects = projects.filter((project) => project.dataset && project.verification?.length);
    expect(verificationProjects.length).toBeGreaterThan(0);
    for (const project of verificationProjects) {
      const database = openDataset(project.dataset!);
      try {
        for (const verification of project.verification!) {
          const result = database.exec(verification.query);
          expect(result.length, `${project.slug} verification query`).toBeGreaterThan(0);
          expect(result[0].columns.length).toBeGreaterThan(0);
        }
      } catch (error) {
        throw new Error(`${project.slug} verification SQL failed against ${project.dataset}: ${error instanceof Error ? error.message : String(error)}`);
      } finally {
        database.close();
      }
    }

    const library = projects.find((project) => project.slug === 'library-management')!;
    const database = openDataset(library.dataset!);
    try {
      const activeLoans = database.exec(library.verification![0].query)[0];
      expect(activeLoans.values).toEqual([['Riya', 'Database System Concepts', '2026-04-10']]);
      const availableCopies = database.exec(library.verification![1].query)[0];
      expect(availableCopies.values).toEqual([
        ['978-0078022159', 2, 'A-12'],
        ['978-1492040316', 1, 'B-04'],
      ]);
    } finally {
      database.close();
    }
  });

  it('executes every SQLite-linked question reference SQL', () => {
    const linkedQuestions = questions.filter((question) => question.sql && question.dataset);
    expect(linkedQuestions.length).toBeGreaterThan(0);
    for (const question of linkedQuestions) {
      const database = openDataset(question.dataset!);
      try {
        database.exec(question.sql!);
      } catch (error) {
        throw new Error(`${question.id} reference SQL failed against ${question.dataset}: ${error instanceof Error ? error.message : String(error)}`);
      } finally {
        database.close();
      }
    }
  });

  it('uses valid dataset slugs for every linked question', () => {
    for (const question of questions.filter((item) => item.dataset)) {
      expect(datasets.some((dataset) => dataset.slug === question.dataset), question.id).toBe(true);
    }
  });

  it('enforces the AtlasMart stock constraint', () => {
    const database = openDataset('atlasmart_db');
    try {
      expect(() => database.exec("UPDATE products SET stock_qty = -1 WHERE product_id = 101")).toThrow();
    } finally {
      database.close();
    }
  });

  it('enforces the railway confirmed-seat uniqueness rule', () => {
    const database = openDataset('railgrid_db');
    try {
      expect(() => database.exec("INSERT INTO bookings VALUES ('PNR-DUP', 12302, '2026-05-10', 1, 'Duplicate', 'CONFIRMED', '2026-04-02T10:00:00Z')")).toThrow();
    } finally {
      database.close();
    }
  });
});
