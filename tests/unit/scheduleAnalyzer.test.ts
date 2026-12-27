import { describe, expect, it } from 'vitest';
import * as fc from 'fast-check';
import { analyzeSchedule, parseSchedule } from '../../src/engines/concurrency/scheduleAnalyzer';

describe('schedule analyzer conflicts and recovery-friendly prefixes', () => {
  it('does not create an edge for reads of the same item', () => {
    const result = analyzeSchedule('R1(A), R2(A), C1, C2');
    expect(result.conflicts).toHaveLength(0);
    expect(result.edges).toHaveLength(0);
    expect(result.conflictSerializable).toBe(true);
  });

  it('creates an edge for either write/read conflict direction', () => {
    const result = analyzeSchedule('W1(A), R2(A), W2(B), R1(B)');
    expect(result.conflicts.map((conflict) => [conflict.first.raw, conflict.second.raw])).toEqual([
      ['W1(A)', 'R2(A)'],
      ['W2(B)', 'R1(B)'],
    ]);
    expect(result.edges).toEqual([{ from: 'T1', to: 'T2' }, { from: 'T2', to: 'T1' }]);
    expect(result.hasCycle).toBe(true);
  });

  it('analyzes a visible prefix without changing operation identity', () => {
    const operations = parseSchedule('R1(A), W2(A), R2(B), W1(B), C1, C2');
    const prefix = analyzeSchedule(operations.slice(0, 3));
    expect(prefix.operations.map((operation) => operation.raw)).toEqual(['R1(A)', 'W2(A)', 'R2(B)']);
    expect(prefix.edges).toEqual([{ from: 'T1', to: 'T2' }]);
    expect(prefix.hasCycle).toBe(false);
    const complete = analyzeSchedule(operations);
    expect(complete.hasCycle).toBe(true);
  });

  it('rejects an empty schedule with an actionable message', () => {
    expect(() => parseSchedule('')).toThrow(/Enter operations/);
  });
});

describe('schedule analyzer property checks', () => {
  it('returns only valid serial orders for randomized small schedules', () => {
    const operation = fc.tuple(
      fc.constantFrom('R', 'W'),
      fc.integer({ min: 1, max: 4 }),
      fc.constantFrom('A', 'B'),
    ).map(([type, transaction, item]) => `${type}${transaction}(${item})`);
    fc.assert(fc.property(fc.array(operation, { minLength: 1, maxLength: 10 }), (operations) => {
      const result = analyzeSchedule(operations.join(', '));
      const transactions = [...new Set(result.operations.map((item) => item.transaction))].sort();
      if (result.hasCycle) {
        expect(result.conflictSerializable).toBe(false);
        expect(result.serialOrders).toEqual([]);
        return;
      }
      expect(result.conflictSerializable).toBe(true);
      expect(result.serialOrders.length).toBeGreaterThan(0);
      for (const order of result.serialOrders) {
        expect([...order].sort()).toEqual(transactions);
        for (const edge of result.edges) {
          expect(order.indexOf(edge.from)).toBeLessThan(order.indexOf(edge.to));
        }
      }
    }), { numRuns: 100 });
  });
});
