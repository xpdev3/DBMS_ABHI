import { describe, expect, it } from 'vitest';
import { allLessons } from '../../src/data/curriculum';
import { questions } from '../../src/data/questions';
import { BPlusTree } from '../../src/engines/storage/bplustree';
import { analyzePartition, analyzeQuorum, buildHashBuckets, estimateIndexCost, estimateResharding, estimateStorage, hashString } from '../../src/engines/labs/teachingLabs';

describe('teaching laboratory engines', () => {
  it('builds deterministic hash buckets and exposes collisions', () => {
    const buckets = buildHashBuckets(['alpha', 'beta', 'gamma', 'delta'], 2);
    expect(buckets).toHaveLength(2);
    expect(buckets.flatMap((bucket) => bucket.keys).sort()).toEqual(['alpha', 'beta', 'delta', 'gamma']);
    expect(hashString('alpha')).toBe(hashString('alpha'));
  });

  it('compares one-million-row equality and range access models', () => {
    const input = { records: 1000000, query: 'equality' as const };
    expect(estimateIndexCost({ ...input, method: 'linear' }).comparisons).toBe(500000);
    expect(estimateIndexCost({ ...input, method: 'hash' }).pageReads).toBe(1);
    expect(estimateIndexCost({ ...input, method: 'bplus' }).pageReads).toBeLessThan(10);
    expect(estimateIndexCost({ ...input, query: 'range', method: 'hash' }).comparisons).toBe(1000000);
  });

  it('calculates blocking factor and file blocks', () => {
    const result = estimateStorage({ blockSize: 4096, recordSize: 180, records: 100000, bufferFrames: 64, accessPattern: 'sequential' });
    expect(result.blockingFactor).toBe(22);
    expect(result.blocks).toBe(4546);
  });

  it('models quorum overlap, resharding, and partition majorities', () => {
    expect(analyzeQuorum({ n: 3, r: 2, w: 2, synchronous: false }).overlap).toBe(true);
    expect(estimateResharding(3, 4)).toMatchObject({ moduloMovedPercent: 75, consistentMovedPercent: 25 });
    expect(estimateResharding(3, 5)).toMatchObject({ moduloMovedPercent: 80, consistentMovedPercent: 40 });
    expect(estimateResharding(4, 6)).toMatchObject({ moduloMovedPercent: 66.7, consistentMovedPercent: 33.3 });
    expect(analyzeQuorum({ n: 3, r: 1, w: 1, synchronous: true }).readYourWrites).toBe(false);
    expect(analyzeQuorum({ n: 3, r: 2, w: 2, synchronous: true }).readYourWrites).toBe(true);
    expect(analyzeQuorum({ n: 3, r: 4, w: 2, synchronous: true }).valid).toBe(false);
    expect(analyzePartition(5, 2)).toMatchObject({ majority: 3, canElect: true });
    expect(analyzePartition(4, 2).canElect).toBe(false);
  });
});

describe('question bank and deterministic rendering', () => {
  it('has unique questions and at least one authored problem per lesson', () => {
    expect(new Set(questions.map((question) => question.id)).size).toBe(questions.length);
    for (const lesson of allLessons) expect(questions.some((question) => question.id === `q-guide-${lesson.id}`)).toBe(true);
    expect(questions.some((question) => question.type === 'MCQ' && question.options && question.correctIndex !== undefined)).toBe(true);
    expect(questions.some((question) => question.type === 'SQL' && question.sql)).toBe(true);
    expect(questions.some((question) => question.track === 'GATE')).toBe(true);
  });

  it('gives each B+ tree instance the same deterministic node IDs', () => {
    const first = new BPlusTree(4, [9, 3, 7, 1, 8, 5, 2, 6, 4]);
    const second = new BPlusTree(4, [9, 3, 7, 1, 8, 5, 2, 6, 4]);
    const ids = (tree: BPlusTree) => tree.leaves().flatMap((leaf) => [leaf.id, ...leaf.children.map((child) => child.id)]);
    expect(first.root.id).toBe(second.root.id);
    expect(ids(first)).toEqual(ids(second));
  });
});
