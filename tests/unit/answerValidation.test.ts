import { describe, expect, it, vi } from 'vitest';
import { compareSqlResults, validateNatAnswer } from '../../src/lib/answerValidation';
import { expandInsertStatements, splitSqlStatements } from '../../src/workers/sqlWorkerUtils';
import { gradeReviewCard, listDueReviewCards, reviewQuestion } from '../../src/lib/spacedRepetition';
import { hasTopLevelOrderBy } from '../../src/lib/sqlGrader';
import { calculateExpression } from '../../src/lib/calculator';

const result = (values: unknown[][], columns = ['value'] ) => ({ columns, values });

describe('answer validation', () => {
  it('validates numeric NAT answers with separators, percent signs, and tolerance', () => {
    expect(validateNatAnswer('1,500,000', '1500000')).toBe(true);
    expect(validateNatAnswer('75%', '75')).toBe(true);
    expect(validateNatAnswer('10.0004', '10', 0.001)).toBe(true);
    expect(validateNatAnswer('10.01', '10', 0.001)).toBe(false);
    expect(validateNatAnswer(' ABCD ', 'abcd')).toBe(true);
  });

  it('compares SQL rows as multisets and preserves duplicates and NULL semantics', () => {
    const actual = [result([[2], [1], [1], [null]])];
    const expected = [result([[null], [1], [2], [1]])];
    expect(compareSqlResults(actual, expected)).toBe(true);
    expect(compareSqlResults(actual, [result([[1], [1], [2], [0]])])).toBe(false);
    expect(compareSqlResults(actual, [result([[1], [1], [2]])])).toBe(false);
  });

  it('supports numeric tolerance, ignores aliases, and can enforce order', () => {
    expect(compareSqlResults([result([[1.00001]], ['actual'])], [result([[1]], ['reference'])] , false, 0.001)).toBe(true);
    expect(compareSqlResults([result([[1], [2]])], [result([[2], [1]])], true)).toBe(false);
    expect(compareSqlResults([result([[1], [2]])], [result([[1], [2]])], true)).toBe(true);
  });
});

describe('SQL script helpers', () => {
  it('does not split semicolons in strings or comments', () => {
    expect(splitSqlStatements("SELECT ';'; -- ;\n SELECT 2; /* ; */ SELECT 3;")).toHaveLength(3);
  });

  it('expands multi-row inserts without splitting nested values or escaped quotes', () => {
    const statements = expandInsertStatements(splitSqlStatements("INSERT INTO t VALUES (1, 'a;b'), (2, 'it''s'), (3, printf('%s', '('));"));
    expect(statements).toHaveLength(3);
    expect(statements[1]).toContain("'it''s'");
    expect(statements[2]).toContain("printf('%s', '(')");
  });

  it('distinguishes top-level ordering from window and subquery ordering', () => {
    expect(hasTopLevelOrderBy('SELECT * FROM t ORDER BY id')).toBe(true);
    expect(hasTopLevelOrderBy('SELECT ROW_NUMBER() OVER (PARTITION BY id ORDER BY id) FROM t')).toBe(false);
    expect(hasTopLevelOrderBy("SELECT 'ORDER BY' AS label")).toBe(false);
    expect(hasTopLevelOrderBy('SELECT * FROM (SELECT * FROM t ORDER BY id)')).toBe(false);
  });
});

describe('scientific calculator', () => {
  it('evaluates precedence, functions, and constants without eval', () => {
    expect(calculateExpression('sqrt(16) + 2^3')).toBe(12);
    expect(calculateExpression('2 + 3 * 4')).toBe(14);
    expect(calculateExpression('pi')).toBeCloseTo(Math.PI);
    expect(calculateExpression('log(100)')).toBe(2);
    expect(() => calculateExpression('1 / 0')).toThrow('Division by zero');
    expect(() => calculateExpression('2 +')).toThrow();
  });
});

describe('FSRS scheduling', () => {
  it('persists one scheduled card and returns it when due', async () => {
    const values = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => { values.set(key, String(value)); },
      removeItem: (key: string) => { values.delete(key); },
    });
    vi.stubGlobal('indexedDB', undefined);
    const now = new Date('2026-01-01T00:00:00.000Z');
    const card = await reviewQuestion('q-test', 'm01', 'm01-l01', true, now);
    expect(card.reps).toBe(1);
    expect(card.state).not.toBe('new');
    expect(new Date(card.dueDate).getTime()).toBeGreaterThan(now.getTime());
    expect(await listDueReviewCards(now)).toHaveLength(0);
    const due = await listDueReviewCards(new Date(card.dueDate));
    expect(due.map((item) => item.id)).toContain('q-test');
    const graded = await gradeReviewCard(card, 'easy', new Date(card.dueDate));
    expect(graded.reps).toBe(2);
    vi.unstubAllGlobals();
  });
});
