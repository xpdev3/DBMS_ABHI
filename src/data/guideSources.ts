import type { LessonSource } from './lessonTypes';

/** Official references for engine-specific claims; simulations remain labeled separately. */
export const guideSources: Record<string, LessonSource[]> = {
  'm01-l04': [
    { title: 'SQLite: EXPLAIN QUERY PLAN', url: 'https://www.sqlite.org/eqp.html' },
    { title: 'PostgreSQL: EXPLAIN', url: 'https://www.postgresql.org/docs/current/sql-explain.html' },
  ],
  'm03-l01': [
    { title: 'PostgreSQL: comparison functions and NULL semantics', url: 'https://www.postgresql.org/docs/current/functions-comparison.html' },
  ],
  'm09-l02': [
    { title: 'PostgreSQL: B-tree indexes', url: 'https://www.postgresql.org/docs/current/btree.html' },
  ],
  'm09-l05': [
    { title: 'SQLite: query planner overview', url: 'https://www.sqlite.org/optoverview.html' },
    { title: 'PostgreSQL: B-tree indexes', url: 'https://www.postgresql.org/docs/current/btree.html' },
  ],
  'm10-l07': [
    { title: 'PostgreSQL: EXPLAIN and ANALYZE', url: 'https://www.postgresql.org/docs/current/sql-explain.html' },
    { title: 'SQLite: EXPLAIN QUERY PLAN', url: 'https://www.sqlite.org/eqp.html' },
  ],
  'm11-l04': [
    { title: 'MySQL: InnoDB transaction isolation levels', url: 'https://dev.mysql.com/doc/refman/8.4/en/innodb-transaction-isolation-levels.html' },
  ],
  'm11-l08': [
    { title: 'PostgreSQL: heap-only updates (HOT)', url: 'https://www.postgresql.org/docs/current/storage-hot.html' },
    { title: 'PostgreSQL: B-tree indexes and MVCC', url: 'https://www.postgresql.org/docs/current/btree.html' },
  ],
  'm12-l02': [
    { title: 'PostgreSQL: Write-Ahead Logging', url: 'https://www.postgresql.org/docs/current/wal-intro.html' },
  ],
};
