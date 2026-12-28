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

function subtreeFirstKey(node: BPlusTreeNode): number {
  let current = node;
  while (!current.leaf) current = current.children[0];
  return current.keys[0];
}

function expectValidTree(tree: BPlusTree, expected: number[]) {
  const minimumLeafKeys = Math.ceil((tree.order - 1) / 2);
  const minimumInternalKeys = Math.ceil(tree.order / 2) - 1;
  const visit = (node: BPlusTreeNode, isRoot: boolean) => {
    expect(node.keys).toEqual([...node.keys].sort((a, b) => a - b));
    if (node.leaf) {
      if (!isRoot) expect(node.keys.length).toBeGreaterThanOrEqual(minimumLeafKeys);
      return;
    }
    expect(node.children.length).toBe(node.keys.length + 1);
    if (isRoot) expect(node.keys.length).toBeGreaterThan(0);
    else expect(node.keys.length).toBeGreaterThanOrEqual(minimumInternalKeys);
    node.keys.forEach((key, index) => expect(key).toBe(subtreeFirstKey(node.children[index + 1])));
    node.children.forEach((child) => visit(child, false));
  };
  visit(tree.root, true);
  expect(new Set(leafDepths(tree.root)).size).toBe(1);
  const leaves = tree.leaves();
  leaves.forEach((leaf, index) => expect(leaf.next).toBe(leaves[index + 1]));
  expect(tree.sortedKeys()).toEqual(expected);
}

describe('B+ tree engine', () => {
  it('preserves sorted leaf traversal and balanced leaves under randomized inserts', () => {
    fc.assert(fc.property(fc.array(fc.integer({ min: 0, max: 100 }), { minLength: 1, maxLength: 70 }), (keys) => {
      const tree = new BPlusTree(4);
      tree.insertMany(keys);
      const expected = [...new Set(keys)].sort((a, b) => a - b);
      expect(tree.sortedKeys()).toEqual(expected);
      expectValidTree(tree, expected);
      expect(new Set(leafDepths(tree.root)).size).toBe(1);
      for (const key of expected) expect(tree.search(key)).toBe(true);
      expect(tree.rangeScan(10, 30)).toEqual(expected.filter((key) => key >= 10 && key <= 30));
    }), { numRuns: 100 });
  });

  it('ignores duplicate keys', () => {
    const tree = new BPlusTree(3, [4, 2, 4, 8, 2]);
    expect(tree.sortedKeys()).toEqual([2, 4, 8]);
  });

  it('deletes keys while preserving sorted leaves and balanced depth', () => {
    fc.assert(fc.property(fc.integer({ min: 3, max: 7 }), fc.array(fc.integer({ min: 0, max: 45 }), { minLength: 1, maxLength: 55 }), fc.array(fc.integer({ min: 0, max: 45 }), { minLength: 1, maxLength: 55 }), (order, inserted, deleted) => {
      const tree = new BPlusTree(order);
      const expected = new Set<number>();
      inserted.forEach((key) => { tree.insert(key); expected.add(key); });
      deleted.forEach((key) => {
        expect(tree.delete(key)).toBe(expected.has(key));
        expected.delete(key);
        expect(tree.sortedKeys()).toEqual([...expected].sort((a, b) => a - b));
        expectValidTree(tree, [...expected].sort((a, b) => a - b));
        expect(new Set(leafDepths(tree.root)).size).toBe(1);
        for (const value of expected) expect(tree.search(value)).toBe(true);
        expect(tree.search(key)).toBe(false);
      });
      expect(tree.rangeScan(0, 45)).toEqual([...expected].sort((a, b) => a - b));
    }), { numRuns: 80 });
  });

  it('deletes every key through borrow, merge, and root collapse', () => {
    for (let order = 3; order <= 7; order += 1) {
      const insertionOrder = Array.from({ length: 61 }, (_, index) => (index * 17 + 11) % 61);
      const deletionOrder = Array.from({ length: 61 }, (_, index) => (index * 13 + 7) % 61);
      const tree = new BPlusTree(order, insertionOrder);
      const expected = new Set(insertionOrder);
      for (const key of deletionOrder) {
        expect(tree.delete(key)).toBe(true);
        expected.delete(key);
        expectValidTree(tree, [...expected].sort((a, b) => a - b));
      }
      expect(tree.root.leaf).toBe(true);
      expect(tree.sortedKeys()).toEqual([]);
    }
  });

  it('reports a missing key without changing the tree', () => {
    const tree = new BPlusTree(4, [1, 2, 3, 4, 5, 6]);
    const before = tree.sortedKeys();
    expect(tree.delete(99)).toBe(false);
    expect(tree.sortedKeys()).toEqual(before);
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
