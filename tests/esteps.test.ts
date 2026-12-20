import { describe, expect, it } from 'vitest';
import {
  extrudedFromMark, extrusionErrorPct, newESteps, newRotationDistance, rotationDistanceFromSteps,
} from '../src/lib/esteps';

describe('extruder calibration — hand-verified cases', () => {
  it('mark at 120 mm, 23 mm left → 97 mm went in', () => {
    expect(extrudedFromMark(120, 23)).toBe(97);
  });
  it('Marlin: 93 steps/mm, asked 100, got 97 → 93 × 100 ÷ 97 = 95.8763', () => {
    expect(newESteps(93, 100, 97)).toBeCloseTo(95.8763, 4);
  });
  it('Marlin over-extruding: 415 steps/mm, asked 100, got 104 → 415 × 100 ÷ 104 = 399.0385', () => {
    expect(newESteps(415, 100, 104)).toBeCloseTo(399.0385, 4);
  });
  it('Klipper: 33.5, asked 100, got 97 → 33.5 × 97 ÷ 100 = 32.495', () => {
    expect(newRotationDistance(33.5, 100, 97)).toBeCloseTo(32.495, 10);
  });
  it('Klipper, shorter test: mark 70, extrude 50, 22 left → 48 mm; 7.71 × 48 ÷ 50 = 7.4016', () => {
    const actual = extrudedFromMark(70, 22);
    expect(actual).toBe(48);
    expect(newRotationDistance(7.71, 50, actual)).toBeCloseTo(7.4016, 10);
  });
  it('error: asked 100, got 97 → −3 %; got 104 → +4 %', () => {
    expect(extrusionErrorPct(100, 97)).toBeCloseTo(-3, 10);
    expect(extrusionErrorPct(100, 104)).toBeCloseTo(4, 10);
  });
  it('exact extrusion changes nothing', () => {
    expect(newESteps(93, 100, 100)).toBe(93);
    expect(newRotationDistance(33.5, 100, 100)).toBe(33.5);
  });
  it('the two corrections are equivalent: steps × rotation distance stays constant', () => {
    // 200 full steps × 16 microsteps = 3200 microsteps per turn.
    const rdBefore = rotationDistanceFromSteps(93, 200, 16); // 3200 ÷ 93 = 34.4086
    expect(rdBefore).toBeCloseTo(34.4086, 4);
    const rdAfter = newRotationDistance(rdBefore, 100, 97);
    expect(rotationDistanceFromSteps(newESteps(93, 100, 97), 200, 16)).toBeCloseTo(rdAfter, 10);
  });
});

describe('robustness', () => {
  it('zero or invalid inputs give 0, never NaN or Infinity', () => {
    expect(newESteps(93, 100, 0)).toBe(0);
    expect(newESteps(Number.NaN, 100, 97)).toBe(0);
    expect(newRotationDistance(33.5, 0, 97)).toBe(0);
    expect(extrusionErrorPct(0, 97)).toBe(0);
    expect(rotationDistanceFromSteps(0, 200, 16)).toBe(0);
  });
  it('more left than the mark distance means nothing was extruded', () => {
    expect(extrudedFromMark(120, 130)).toBe(0);
    expect(extrudedFromMark(120, Number.NaN)).toBe(120);
  });
});
