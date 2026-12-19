import { describe, expect, it } from 'vitest';
import { areaRect, areaRounded, filamentFeed, flowAt, gramsPerHour, layerHeightsFor, maxSpeed } from '../src/lib/flow';

describe('flow — hand-verified cases', () => {
  it('rectangle: 0.45 × 0.2 = 0.09 mm²', () => {
    expect(areaRect(0.45, 0.2)).toBeCloseTo(0.09, 12);
  });
  it('rounded: (0.45 − 0.2) × 0.2 + π × 0.1² = 0.05 + 0.0314159 = 0.0814159 mm²', () => {
    expect(areaRounded(0.45, 0.2)).toBeCloseTo(0.0814159, 6);
  });
  it('rounded falls back to the rectangle when width ≤ height', () => {
    expect(areaRounded(0.2, 0.3)).toBeCloseTo(0.06, 12);
  });
  it('12 mm³/s through 0.09 mm² → 133.33 mm/s', () => {
    expect(maxSpeed(12, 0.09)).toBeCloseTo(133.333, 2);
  });
  it('12 mm³/s through the rounded section → 147.39 mm/s', () => {
    expect(maxSpeed(12, areaRounded(0.45, 0.2))).toBeCloseTo(147.39, 1);
  });
  it('200 mm/s × 0.09 mm² = 18 mm³/s', () => {
    expect(flowAt(200, 0.09)).toBeCloseTo(18, 12);
  });
  it('0.6 nozzle: 0.68 × 0.3 at 24 mm³/s → 117.65 mm/s', () => {
    expect(maxSpeed(24, areaRect(0.68, 0.3))).toBeCloseTo(117.647, 2);
  });
  it('12 mm³/s of 1.75 mm filament is fed at 4.989 mm/s (12 ÷ 2.405282)', () => {
    expect(filamentFeed(12, 1.75)).toBeCloseTo(4.989, 3);
  });
  it('12 mm³/s of PLA = 0.012 cm³/s × 1.24 × 3600 = 53.568 g/h', () => {
    expect(gramsPerHour(12, 1.24)).toBeCloseTo(53.568, 9);
  });
});

describe('layerHeightsFor', () => {
  it('0.4 nozzle: 0.08 to 0.32', () => {
    expect(layerHeightsFor(0.4)).toEqual([0.08, 0.1, 0.12, 0.16, 0.2, 0.24, 0.28, 0.32]);
  });
  it('0.6 nozzle: 0.12 to 0.48', () => {
    expect(layerHeightsFor(0.6)).toEqual([0.12, 0.16, 0.2, 0.24, 0.28, 0.32, 0.4, 0.48]);
  });
});

describe('robustness', () => {
  it('zero or invalid inputs give 0, never NaN or Infinity', () => {
    expect(maxSpeed(12, 0)).toBe(0);
    expect(maxSpeed(Number.NaN, 0.09)).toBe(0);
    expect(flowAt(-5, 0.09)).toBe(0);
    expect(filamentFeed(12, 0)).toBe(0);
    expect(areaRounded(Number.POSITIVE_INFINITY, 0.2)).toBe(0);
  });
});
