import { describe, expect, it } from 'vitest';
import * as fc from 'fast-check';
import { attributeClosure, candidateKeys, parseDependencies } from '../../src/engines/normalization/fdEngine';
import { BPlusTree, type BPlusTreeNode } from '../../src/engines/storage/bplustree';
import { analyzeSchedule } from '../../src/engines/concurrency/scheduleAnalyzer';

describe('functional dependency engine', () => {
  it('computes closure and candidate keys', () => {
    const dependencies = parseDependencies('A -> B\nB -> C');
    expect([...attributeClosure(['A'], dependencies)].sort()).toEqual(['A', 'B', 'C']);
    expect(candidateKeys(['A', 'B', 'C'], dependencies)).toEqual([['A']]);
  });

  it('keeps attributes that never appear on a right side in every key', () => {
    const dependencies = parseDependencies('A -> B');
    expect(candidateKeys(['A', 'B', 'D'], dependencies)).toEqual([['A', 'D']]);
  });
});

function leafDepths(node: BPlusTreeNode, depth = 1): number[] {
  if (node.leaf) return [depth];
  return node.children.flatMap((child) => leafDepths(child, depth + 1));
}

describe('B+ tree engine', () => {
  it('preserves sorted leaf traversal and balanced leaves under randomized inserts', () => {
    fc.assert(fc.property(fc.array(fc.integer({ min: 0, max: 100 }), { minLength: 1, maxLength: 70 }), (keys) => {
      const tree = new BPlusTree(4);
      tree.insertMany(keys);
      const expected = [...new Set(keys)].sort((a, b) => a - b);
      expect(tree.sortedKeys()).toEqual(expected);
      expect(new Set(leafDepths(tree.root)).size).toBe(1);
      for (const key of expected) expect(tree.search(key)).toBe(true);
      expect(tree.rangeScan(10, 30)).toEqual(expected.filter((key) => key >= 10 && key <= 30));
    }), { numRuns: 100 });
  });

  it('ignores duplicate keys', () => {
    const tree = new BPlusTree(3, [4, 2, 4, 8, 2]);
    expect(tree.sortedKeys()).toEqual([2, 4, 8]);
  });
});

describe('schedule analyzer', () => {
  it('finds a precedence cycle', () => {
    const result = analyzeSchedule('R1(A), W2(A), R2(B), W1(B), C1, C2');
    expect(result.hasCycle).toBe(true);
    expect(result.conflictSerializable).toBe(false);
    expect(result.serialOrders).toEqual([]);
  });

  it('returns a serial order for an acyclic schedule', () => {
    const result = analyzeSchedule('R1(A), W1(B), R2(A), W2(B), C1, C2');
    expect(result.hasCycle).toBe(false);
    expect(result.serialOrders).toContainEqual(['T1', 'T2']);
  });
});
