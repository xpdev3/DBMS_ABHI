import { describe, expect, it } from 'vitest';
import { questions } from '../../src/data/questions';
import { emptySnapshot, moduleMastery } from '../../src/lib/learnerStore';
import { normalizeExplainPlan } from '../../src/lib/explainPlan';
import { analyzeNormalization, isLosslessJoin, parseDependencies } from '../../src/engines/normalization/fdEngine';
import { BPlusTree } from '../../src/engines/storage/bplustree';

describe('reported bug fixes', () => {
  it('scales assessment mastery by unique question coverage rather than attempt count', () => {
    const module = { id: 'm01', prerequisites: [], lessons: [{ id: 'm01-l01' }, { id: 'm01-l02' }] };
    const snapshot = { ...emptySnapshot(), attempts: [
      { questionId: 'q1', correct: true, attemptedAt: '2026-01-01T00:00:00Z' },
      { questionId: 'q1', correct: true, attemptedAt: '2026-01-02T00:00:00Z' },
    ] };
    const result = moduleMastery(module, snapshot, Array.from({ length: 10 }, (_, index) => `q${index + 1}`));
    expect(result.coveredQuestions).toBe(1);
    expect(result.assessmentCoverage).toBe(0.1);
    expect(result.score).toBe(6);
  });

  it('keeps every auto-rendered question label backed by real metadata', () => {
    for (const question of questions) {
      if (question.type === 'MCQ') {
        expect(question.options?.length, question.id).toBeGreaterThanOrEqual(2);
        expect(question.correctIndex, question.id).toBeGreaterThanOrEqual(0);
        expect(question.correctIndex!, question.id).toBeLessThan(question.options!.length);
      }
      if (question.type === 'MSQ') {
        expect(question.options?.length, question.id).toBeGreaterThanOrEqual(2);
        expect(question.correctIndexes?.length, question.id).toBeGreaterThan(0);
        for (const index of question.correctIndexes!) expect(index, question.id).toBeLessThan(question.options!.length);
      }
      if (question.type === 'SQL') {
        expect(question.dataset, question.id).toBeTruthy();
        expect(question.sql, question.id).toBeTruthy();
      }
    }
  });

  it('checks lossless join and dependency preservation independently', () => {
    const dependencies = parseDependencies('A, B -> C\nC -> A');
    const result = analyzeNormalization(['A', 'B', 'C'], dependencies);
    expect(result.losslessJoin).toBe(true);
    expect(result.dependencyPreserved).toBe(false);
    expect(result.decomposition).toEqual([['A', 'C'], ['B', 'C']]);
    expect(isLosslessJoin(['A', 'B', 'C'], [['A', 'B'], ['A', 'C']], [])).toBe(false);
  });

  it('generates anomaly text from custom relation attributes', () => {
    const result = analyzeNormalization(['OrderID', 'ProductID', 'Price'], parseDependencies('OrderID, ProductID -> Price'));
    expect(result.anomalies.join(' ')).toContain('OrderID');
    expect(result.anomalies.join(' ')).not.toContain('Instructor');
    expect(result.losslessJoin).toBe(true);
    expect(result.dependencyPreserved).toBe(true);
  });

  it('counts every root-to-leaf page read in a height-three B+ tree', () => {
    const tree = new BPlusTree(3, [9, 3, 7, 1, 8, 5, 2, 6, 4]);
    expect(tree.height()).toBe(3);
    expect(tree.search(6)).toBe(true);
    expect(tree.pageReads).toBe(3);
  });

  it('turns SQLite plan rows into explained, indented plan steps', () => {
    const plan = [{ columns: ['id', 'parent', 'notused', 'detail'], values: [
      [2, 0, 216, 'SCAN products'],
      [3, 0, 0, 'SEARCH products USING INDEX products_idx (id=?)'],
      [11, 0, 0, 'USE TEMP B-TREE FOR ORDER BY'],
    ] }];
    const nodes = normalizeExplainPlan(plan, 'sqlite');
    expect(nodes.map((node) => node.label)).toEqual(['TABLE SCAN', 'INDEX SEARCH', 'TEMPORARY B-TREE']);
    expect(nodes[0].explanation).toMatch(/full-table scan/i);
    expect(nodes[1].explanation).toMatch(/index/i);
    expect(nodes[2].explanation).toMatch(/temporary b-tree/i);
    expect(nodes[2].depth).toBe(1);
  });

  it('retains nested PostgreSQL plan children', () => {
    const plan = [{ 'QUERY PLAN': [{ Plan: {
      'Node Type': 'Nested Loop',
      Plans: [
        { 'Node Type': 'Seq Scan', 'Relation Name': 'items' },
        { 'Node Type': 'Index Scan', 'Relation Name': 'items', 'Index Name': 'items_idx' },
      ],
    } }] }];
    const nodes = normalizeExplainPlan(plan, 'pglite');
    expect(nodes).toHaveLength(1);
    expect(nodes[0].children).toHaveLength(2);
    expect(nodes[0].children[1].explanation).toMatch(/index/i);
    expect(nodes[0].children[1].depth).toBe(1);
  });

  it('normalizes a single DuckDB result and its multiline physical plan', () => {
    const plan = { columns: ['explain_key', 'explain_value'], values: [[
      'physical_plan',
      '┌──────────────┐\n│ TOP_N │\n│ HASH_JOIN │\n│ SEQ_SCAN │\n└──────────────┘',
    ]] };
    const nodes = normalizeExplainPlan(plan, 'duckdb');
    expect(nodes.map((node) => node.detail)).toEqual(expect.arrayContaining(['TOP_N', 'HASH_JOIN', 'SEQ_SCAN']));
    expect(JSON.stringify(nodes)).not.toContain('"columns"');
    expect(normalizeExplainPlan([], 'duckdb')).toEqual([]);
  });

  it('retains DuckDB JSON children, table details, and readable operation labels', () => {
    const plan = [{
      name: 'HASH_JOIN',
      extra_info: { 'Join Type': 'INNER' },
      children: [{ name: 'SEQ_SCAN', extra_info: { Table: 'products', Filters: 'id=1' } }],
    }];
    const nodes = normalizeExplainPlan(plan, 'duckdb');
    expect(nodes[0].label).toBe('HASH JOIN');
    expect(nodes[0].children[0].detail).toContain('on products');
    expect(nodes[0].children[0].depth).toBe(1);
  });
});
