import { describe, expect, it } from 'vitest';
import { simulateLocks, type LockEvent } from '../../src/engines/concurrency/lockManager';

const deadlock: LockEvent[] = [
  { tx: 'T1', resource: 'A', mode: 'S' },
  { tx: 'T2', resource: 'B', mode: 'S' },
  { tx: 'T1', resource: 'B', mode: 'X' },
  { tx: 'T2', resource: 'A', mode: 'X' },
];

describe('lock manager and wait-for graph', () => {
  it('points each wait-for edge from the waiter to the holder', () => {
    const result = simulateLocks(deadlock, 2);
    expect(result.edges).toEqual(['T1 → T2']);
    expect(result.cycle).toBe(false);
    expect(simulateLocks(deadlock, 3).cycle).toBe(true);
  });

  it('detects cycles longer than two transactions', () => {
    const events: LockEvent[] = [
      { tx: 'T1', resource: 'A', mode: 'X' },
      { tx: 'T2', resource: 'B', mode: 'X' },
      { tx: 'T3', resource: 'C', mode: 'X' },
      { tx: 'T1', resource: 'B', mode: 'X' },
      { tx: 'T2', resource: 'C', mode: 'X' },
      { tx: 'T3', resource: 'A', mode: 'X' },
    ];
    const result = simulateLocks(events, events.length - 1);
    expect(result.edges).toEqual(expect.arrayContaining(['T1 → T2', 'T2 → T3', 'T3 → T1']));
    expect(result.cycle).toBe(true);
  });

  it('releases locks on commit and grants a compatible waiter', () => {
    const events: LockEvent[] = [
      { tx: 'T1', resource: 'A', mode: 'X' },
      { tx: 'T2', resource: 'A', mode: 'S' },
      { tx: 'T1', commit: true },
    ];
    const result = simulateLocks(events, 2);
    expect(result.waits).toHaveLength(0);
    expect(result.locks).toContainEqual({ tx: 'T2', resource: 'A', mode: 'S' });
  });

  it('can model aborting a deadlock victim', () => {
    const result = simulateLocks(deadlock, 3, 'T2');
    expect(result.cycle).toBe(false);
    expect(result.locks.some((lock) => lock.tx === 'T2')).toBe(false);
  });
});
