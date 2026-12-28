import { describe, expect, it } from 'vitest';
import { simulateRaftElection } from '../../src/engines/distributed/consensus';
import { analyzeReplicationLag } from '../../src/engines/distributed/replication';
import { assignConsistentKeys, measureConsistentResharding } from '../../src/engines/distributed/sharding';
import { analyzePartition } from '../../src/engines/labs/teachingLabs';

describe('distributed laboratory models', () => {
  it('builds a deterministic consistent-hash assignment and measures movement', () => {
    const keys = ['alpha', 'beta', 'gamma', 'delta'];
    expect(assignConsistentKeys(keys, 3)).toEqual(assignConsistentKeys(keys, 3));
    const movement = measureConsistentResharding(keys, 3, 4);
    expect(Object.keys(movement.after)).toHaveLength(keys.length);
    expect(movement.moved.every((key) => movement.before[key] !== movement.after[key])).toBe(true);
    expect(movement.movedPercent).toBeGreaterThanOrEqual(0);
    expect(movement.movedPercent).toBeLessThanOrEqual(100);
  });

  it('distinguishes leader reads from stale replica reads', () => {
    expect(analyzeReplicationLag(250, 'replica').staleReadPossible).toBe(true);
    expect(analyzeReplicationLag(250, 'leader').staleReadPossible).toBe(false);
    expect(analyzeReplicationLag(0, 'replica').staleReadPossible).toBe(false);
    expect(analyzeReplicationLag(-1).valid).toBe(false);
  });

  it('elects only a candidate with a reachable majority', () => {
    const majority = simulateRaftElection({ nodes: 5, isolatedNodes: 2, candidate: 'node-3' });
    expect(majority).toMatchObject({ votes: 3, majority: 3, leader: 'node-3', canElect: true });
    const minority = simulateRaftElection({ nodes: 5, isolatedNodes: 2, candidate: 'node-1' });
    expect(minority).toMatchObject({ votes: 2, majority: 3, leader: null, canElect: false });
    const tied = simulateRaftElection({ nodes: 4, isolatedNodes: 2, candidate: 'node-3' });
    expect(tied.canElect).toBe(false);
  });

  it('handles a connected cluster and a zero-isolation partition model', () => {
    const election = simulateRaftElection({ nodes: 5, isolatedNodes: 0, candidate: 'node-4' });
    expect(election).toMatchObject({ votes: 5, leader: 'node-4', canElect: true });
    expect(analyzePartition(5, 0)).toMatchObject({ isolated: 0, canElect: true });
    expect(analyzePartition(5, 5).canElect).toBe(false);
  });
});
