import { beforeAll, describe, expect, it } from 'vitest';
import initSqlJs, { type Database, type SqlJsStatic } from 'sql.js';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { allLessons } from '../../src/data/curriculum';
import { datasets } from '../../src/data/datasets';
import { lessonStudyAids } from '../../src/data/lessonStudyAids';

let SQL: SqlJsStatic;
beforeAll(async () => {
  SQL = await initSqlJs({ locateFile: (file) => join(process.cwd(), 'node_modules/sql.js/dist', file) });
});

function openDataset(slug: string): Database {
  const database = new SQL.Database();
  database.exec(readFileSync(join(process.cwd(), 'public/datasets', `${slug}.sql`), 'utf8'));
  return database;
}

describe('lesson study aids', () => {
  it('covers every curriculum lesson exactly once', () => {
    const lessonIds = allLessons.map((lesson) => lesson.id);
    expect(Object.keys(lessonStudyAids).sort()).toEqual([...lessonIds].sort());
    expect(lessonIds).toHaveLength(79);
  });

  it.each(Object.entries(lessonStudyAids))('%s has a valid, read-only SQLite example', (lessonId, aid) => {
    expect(datasets.some((dataset) => dataset.slug === aid.sql.dataset)).toBe(true);
    expect(aid.formal.trim().length).toBeGreaterThan(0);
    expect(aid.sql.note.trim().length).toBeGreaterThan(0);
    expect(aid.sql.query.trim()).toMatch(/^(SELECT|EXPLAIN QUERY PLAN|WITH RECURSIVE)\b/i);
    expect(aid.sql.query).not.toMatch(/\b(INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|PRAGMA|ATTACH|DETACH|VACUUM|REINDEX)\b/i);
    const database = openDataset(aid.sql.dataset);
    try {
      expect(() => database.exec(aid.sql.query)).not.toThrow();
    } catch (error) {
      throw new Error(`${lessonId} query failed against ${aid.sql.dataset}: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      database.close();
    }
  });
});
