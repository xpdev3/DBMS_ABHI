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

  it('returns the rows described by the corrected teaching scenarios', () => {
    const university = openDataset('university_db');
    try {
      const division = university.exec(lessonStudyAids['m04-l03'].sql.query);
      expect(division[0].values.map((row) => row[0]).sort()).toEqual([1, 2]);
      const courses = university.exec(lessonStudyAids['m07-l02'].sql.query);
      expect(courses[0].values).toHaveLength(3);
    } finally {
      university.close();
    }

    const atlasmart = openDataset('atlasmart_db');
    try {
      const products = atlasmart.exec(lessonStudyAids['m01-l01'].sql.query);
      expect(products[0].values.map((row) => row[0])).toEqual(['Database Internals Guide', 'SQL Mastery Workbook']);
      const joins = atlasmart.exec(lessonStudyAids['m05-l04'].sql.query);
      expect(joins[0].values).toHaveLength(6);
      expect(joins[0].values).toContainEqual(['UltraLite Air', null]);
      const grouped = atlasmart.exec(lessonStudyAids['m05-l05'].sql.query);
      expect(grouped[0].values).toContainEqual(['TOTAL', 4]);
      const repeatedCity = atlasmart.exec(lessonStudyAids['m07-l01'].sql.query);
      expect(repeatedCity[0].values).toHaveLength(4);
      expect(repeatedCity[0].values.filter((row) => row[2] === 'Delhi')).toHaveLength(2);
    } finally {
      atlasmart.close();
    }
  });
});
