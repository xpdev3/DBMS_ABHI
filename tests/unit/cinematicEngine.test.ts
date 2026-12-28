import { describe, expect, it } from 'vitest';
import { makeReadingCurve, samplePiecewiseCurve, scrollFractionForStep, smoothScrollPosition } from '../../src/lib/cinematicEngine';

describe('cinematic scroll engine math', () => {
  it('holds flat while reading and glides between story steps', () => {
    const curve = makeReadingCurve(6);
    expect(samplePiecewiseCurve(curve, 0)).toBe(0);
    expect(samplePiecewiseCurve(curve, 0.45)).toBe(0);
    expect(samplePiecewiseCurve(curve, 0.85)).toBe(1);
    expect(samplePiecewiseCurve(curve, 1.1)).toBe(1);
    expect(samplePiecewiseCurve(curve, 1.45)).toBe(1);
    expect(samplePiecewiseCurve(curve, 1.85)).toBe(2);
    expect(samplePiecewiseCurve(curve, 6)).toBe(6);
    for (let index = 1; index < curve.length; index += 1) {
      expect(curve[index][0]).toBeGreaterThan(curve[index - 1][0]);
      expect(curve[index][1]).toBeGreaterThanOrEqual(curve[index - 1][1]);
    }
  });

  it('uses the craft exponential follow and bypasses it for reduced motion', () => {
    expect(smoothScrollPosition(0, 1, 120)).toBeCloseTo(1 - Math.exp(-1), 8);
    expect(smoothScrollPosition(0.25, 0.75, 16)).toBeCloseTo(0.25 + 0.5 * (1 - Math.exp(-16 / 120)), 8);
    expect(smoothScrollPosition(0.25, 0.75, 16, true)).toBe(0.75);
  });

  it('lands manual controls inside the intended reading hold', () => {
    expect(scrollFractionForStep(6, 0)).toBe(0);
    expect(scrollFractionForStep(6, 2)).toBe(2 / 6);
    expect(scrollFractionForStep(6, 99)).toBe(5 / 6);
    const curve = makeReadingCurve(6);
    expect(samplePiecewiseCurve(curve, scrollFractionForStep(6, 2) * 6)).toBe(2);
  });
});
