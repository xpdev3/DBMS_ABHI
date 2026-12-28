import { describe, expect, it } from 'vitest';
import { analyzeSchedule } from '../../src/engines/concurrency/scheduleAnalyzer';
import { analyzeRecoverability, analyzeViewSerializability } from '../../src/engines/concurrency/viewRecovery';

describe('view serializability with blind writes', () => {
  it('finds a view-equivalent serial order despite a conflict cycle', () => {
    const schedule = 'W1(A), R2(A), W1(A), C1, C2';
    expect(analyzeSchedule(schedule).hasCycle).toBe(true);
    const result = analyzeViewSerializability(schedule);
    expect(result.viewSerializable).toBe(true);
    expect(result.equivalentSerialOrders).toEqual([['T1', 'T2']]);
  });

  it('rejects a schedule when no serial order preserves the views', () => {
    const result = analyzeViewSerializability('R1(A), W2(A), R2(B), W1(B), C1, C2');
    expect(result.viewSerializable).toBe(false);
    expect(result.equivalentSerialOrders).toEqual([]);
  });

  it('preserves read-from relations across multiple reads and blind writes', () => {
    const schedule = 'W1(A), R2(A), R2(B), W2(B), W1(A), C1, C2';
    const result = analyzeViewSerializability(schedule);
    expect(result.viewSerializable).toBe(true);
    expect(result.equivalentSerialOrders).toContainEqual(['T1', 'T2']);
  });

  it('explains when a complete committed schedule is required', () => {
    const result = analyzeViewSerializability('W1(A), R2(A)');
    expect(result.viewSerializable).toBe(false);
    expect(result.unsupportedReason).toMatch(/COMMIT/);
  });
});

describe('recoverability hierarchy', () => {
  it('accepts a strict schedule', () => {
    const result = analyzeRecoverability('W1(A), C1, R2(A), W2(A), C2');
    expect(result).toMatchObject({ recoverable: true, aca: true, strict: true, complete: true, violations: [] });
  });

  it('distinguishes ACA from strict when writes overlap before commit', () => {
    const result = analyzeRecoverability('W1(A), W2(A), C1, C2');
    expect(result.recoverable).toBe(true);
    expect(result.aca).toBe(true);
    expect(result.strict).toBe(false);
    expect(result.violations.some((violation) => violation.kind === 'strict')).toBe(true);
  });

  it('distinguishes recoverable from ACA when a reader commits after its writer', () => {
    const result = analyzeRecoverability('W1(A), R2(A), C1, C2');
    expect(result.recoverable).toBe(true);
    expect(result.aca).toBe(false);
    expect(result.strict).toBe(false);
    expect(result.violations.some((violation) => violation.kind === 'aca')).toBe(true);
  });

  it('rejects a commit that precedes the writer it read from', () => {
    const result = analyzeRecoverability('W1(A), R2(A), C2, C1');
    expect(result.recoverable).toBe(false);
    expect(result.aca).toBe(false);
    expect(result.strict).toBe(false);
    expect(result.violations.some((violation) => violation.kind === 'recoverable')).toBe(true);
  });

  it('ignores rolled-back writes when checking later accesses', () => {
    const result = analyzeRecoverability('W1(A), A1, R2(A), W2(A), C2');
    expect(result).toMatchObject({ recoverable: true, aca: true, strict: true, complete: true, violations: [] });
  });

  it('reports unfinished transactions without inventing a commit violation', () => {
    const result = analyzeRecoverability('W1(A), R2(A)');
    expect(result.complete).toBe(false);
    expect(result.incompleteTransactions).toEqual(['T1', 'T2']);
    expect(result.violations.some((violation) => violation.kind === 'recoverable')).toBe(false);
  });
});
