import { describe, expect, it } from 'vitest';
import { averageReading, ratioFromPass, ratioFromWall, ratioFromYolo, toRatio } from '../src/lib/multiplier';

describe('flow ratio — hand-verified cases', () => {
  it('readings 0.47, 0.48, 0.47, 0.48 → 1.90 ÷ 4 = 0.475', () => {
    expect(averageReading([0.47, 0.48, 0.47, 0.48])).toBeCloseTo(0.475, 10);
  });
  it('empty readings are left out: 0.44 and 0.46 → 0.45', () => {
    expect(averageReading([0.44, 0, 0.46, 0])).toBeCloseTo(0.45, 10);
  });
  it('wall: 1 × 0.45 ÷ 0.475 = 0.947368', () => {
    expect(ratioFromWall(1, 0.45, 0.475)).toBeCloseTo(0.947368, 6);
  });
  it('wall too thin: 0.95 × 0.45 ÷ 0.43 = 0.994186', () => {
    expect(ratioFromWall(0.95, 0.45, 0.43)).toBeCloseTo(0.994186, 6);
  });
  // The three examples in the OrcaSlicer wiki.
  it('OrcaSlicer pass 1: 0.98 × 105 ÷ 100 = 1.029', () => {
    expect(ratioFromPass(0.98, 5)).toBeCloseTo(1.029, 10);
  });
  it('OrcaSlicer pass 2: 1.029 × 94 ÷ 100 = 0.96726', () => {
    expect(ratioFromPass(1.029, -6)).toBeCloseTo(0.96726, 10);
  });
  it('OrcaSlicer YOLO: 0.98 + 0.01 = 0.99', () => {
    expect(ratioFromYolo(0.98, 0.01)).toBeCloseTo(0.99, 10);
    expect(ratioFromYolo(0.98, -0.03)).toBeCloseTo(0.95, 10);
  });
  it('98 is read as 98 %, 0.98 stays', () => {
    expect(toRatio(98)).toBeCloseTo(0.98, 10);
    expect(toRatio(0.98)).toBe(0.98);
  });
});

describe('robustness', () => {
  it('invalid inputs give 0, never NaN, Infinity or a negative ratio', () => {
    expect(averageReading([])).toBe(0);
    expect(averageReading([Number.NaN, -1])).toBe(0);
    expect(ratioFromWall(1, 0.45, 0)).toBe(0);
    expect(ratioFromPass(1, -150)).toBe(0);
    expect(ratioFromPass(Number.NaN, 5)).toBe(0);
    expect(ratioFromYolo(0, 0.05)).toBe(0);
    expect(ratioFromYolo(0.5, -1)).toBe(0);
    expect(toRatio(Number.NaN)).toBe(0);
  });
});
