import { describe, expect, it } from 'vitest';
import { beltTravel, fullStepDistance, fullStepLayers, screwTravel, stepsPerMm } from '../src/lib/steps';

describe('steps per mm — hand-verified cases', () => {
  it('2 mm belt, 20 teeth → 40 mm per turn; 200 × 16 ÷ 40 = 80', () => {
    expect(beltTravel(2, 20)).toBe(40);
    expect(stepsPerMm(40, 200, 16)).toBe(80);
  });
  it('16 teeth: 3200 ÷ 32 = 100', () => {
    expect(stepsPerMm(beltTravel(2, 16), 200, 16)).toBe(100);
  });
  it('0.9° motor: 400 × 16 ÷ 40 = 160', () => {
    expect(stepsPerMm(40, 400, 16)).toBe(160);
  });
  it('T8, pitch 2, 4 threads → lead 8; 3200 ÷ 8 = 400', () => {
    expect(screwTravel(2, 4)).toBe(8);
    expect(stepsPerMm(8, 200, 16)).toBe(400);
  });
  it('M8 threaded rod: 3200 ÷ 1.25 = 2560', () => {
    expect(stepsPerMm(screwTravel(1.25, 1), 200, 16)).toBe(2560);
  });
  it('80:16 reduction (5:1) on a 40 mm pulley: 80 × 5 = 400', () => {
    expect(stepsPerMm(40, 200, 16, 5)).toBe(400);
  });
  it('one full step: 8 ÷ 200 = 0.04 mm; 40 ÷ 200 = 0.2 mm; with 5:1, 0.04 mm', () => {
    expect(fullStepDistance(8, 200)).toBeCloseTo(0.04, 10);
    expect(fullStepDistance(40, 200)).toBeCloseTo(0.2, 10);
    expect(fullStepDistance(40, 200, 5)).toBeCloseTo(0.04, 10);
  });
  it('layers on full steps for a T8 screw: multiples of 0.04 from 0.08 to 0.32', () => {
    expect(fullStepLayers(0.04)).toEqual([0.08, 0.12, 0.16, 0.2, 0.24, 0.28, 0.32]);
  });
});

describe('robustness', () => {
  it('zero or invalid inputs give 0 or nothing', () => {
    expect(stepsPerMm(0, 200, 16)).toBe(0);
    expect(stepsPerMm(40, Number.NaN, 16)).toBe(0);
    expect(fullStepDistance(8, 0)).toBe(0);
    expect(fullStepLayers(0)).toEqual([]);
    expect(fullStepLayers(1)).toEqual([]);
  });
});
