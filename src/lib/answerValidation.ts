import type { SqlResult } from './sqlWorker';

export function validateNatAnswer(input: string, expected: string, tolerance = 0): boolean {
  const cleanInput = input.trim().replaceAll(',', '').replace(/%$/, '');
  const cleanExpected = expected.trim().replaceAll(',', '').replace(/%$/, '');
  const actualNumber = Number(cleanInput);
  const expectedNumber = Number(cleanExpected);
  if (cleanInput !== '' && cleanExpected !== '' && Number.isFinite(actualNumber) && Number.isFinite(expectedNumber)) {
    return Math.abs(actualNumber - expectedNumber) <= Math.max(0, tolerance);
  }
  return cleanInput.toLowerCase() === cleanExpected.toLowerCase();
}

function numericValue(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value;
  if (typeof value === 'string' && value.trim() !== '') {
    const number = Number(value);
    if (Number.isFinite(number)) return number;
  }
  return null;
}

function stableValue(value: unknown): string {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'object') {
    try { return JSON.stringify(value); } catch { return String(value); }
  }
  return String(value);
}

function valuesEqual(actual: unknown, expected: unknown, tolerance: number): boolean {
  if (actual === null || actual === undefined || expected === null || expected === undefined) {
    return (actual === null || actual === undefined) && (expected === null || expected === undefined);
  }
  const actualNumber = numericValue(actual);
  const expectedNumber = numericValue(expected);
  if (actualNumber !== null && expectedNumber !== null) return Math.abs(actualNumber - expectedNumber) <= tolerance;
  return stableValue(actual) === stableValue(expected);
}

function rowsEqual(actual: unknown[], expected: unknown[], tolerance: number): boolean {
  return actual.length === expected.length && actual.every((value, index) => valuesEqual(value, expected[index], tolerance));
}

/** Compare SQL rows as a multiset by default, or in sequence when ORDER BY is required. */
export function compareSqlResults(actual: SqlResult[], expected: SqlResult[], strictOrder = false, tolerance = 0.0001): boolean {
  if (actual.length !== expected.length || tolerance < 0) return false;
  return actual.every((result, resultIndex) => {
    const reference = expected[resultIndex];
    if (result.columns.length !== reference.columns.length || result.values.length !== reference.values.length) return false;
    if (strictOrder) return result.values.every((row, index) => rowsEqual(row, reference.values[index], tolerance));
    const unmatched = reference.values.map((_, index) => index);
    return result.values.every((row) => {
      const match = unmatched.findIndex((index) => rowsEqual(row, reference.values[index], tolerance));
      if (match < 0) return false;
      unmatched.splice(match, 1);
      return true;
    });
  });
}
