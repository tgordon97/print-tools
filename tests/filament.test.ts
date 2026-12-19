import { describe, expect, it } from 'vitest';
import {
  costOfWeight, crossSectionMm2, gramsPerMeter, lengthFromWeight, pricePerKg,
  spoolLeft, volumeFromWeight, weightFromLength,
} from '../src/lib/filament';

describe('filament — hand-verified cases', () => {
  it('cross-section of 1.75 mm = π × 0.875² = 2.40528 mm²', () => {
    expect(crossSectionMm2(1.75)).toBeCloseTo(2.405282, 5);
  });
  it('cross-section of 2.85 mm = π × 1.425² = 6.37940 mm²', () => {
    expect(crossSectionMm2(2.85)).toBeCloseTo(6.379397, 5);
  });
  it('PLA 1.75 mm weighs 2.98255 g per metre (2.40528 × 1.24)', () => {
    expect(gramsPerMeter(1.75, 1.24)).toBeCloseTo(2.98255, 4);
  });
  it('1 kg of PLA 1.75 mm is 335.3 m', () => {
    // 1000 ÷ 2.98255 = 335.284
    expect(lengthFromWeight(1000, 1.75, 1.24)).toBeCloseTo(335.28, 1);
  });
  it('1 kg of PETG 2.85 mm is 123.4 m', () => {
    // 6.379397 × 1.27 = 8.101834 g/m ; 1000 ÷ 8.101834 = 123.429
    expect(lengthFromWeight(1000, 2.85, 1.27)).toBeCloseTo(123.43, 1);
  });
  it('10 m of ABS 1.75 mm weighs 25.01 g', () => {
    // 2.405282 × 1.04 × 10 = 25.0149
    expect(weightFromLength(10, 1.75, 1.04)).toBeCloseTo(25.015, 2);
  });
  it('weight → length → weight round-trips', () => {
    const m = lengthFromWeight(137, 1.75, 1.21);
    expect(weightFromLength(m, 1.75, 1.21)).toBeCloseTo(137, 9);
  });
  it('volume: 124 g of PLA = 100 cm³', () => {
    expect(volumeFromWeight(124, 1.24)).toBeCloseTo(100, 9);
  });
  it('price per kg: 18 for a 750 g spool = 24/kg', () => {
    expect(pricePerKg(18, 750)).toBeCloseTo(24, 9);
  });
  it('cost: 85 g from a 25 / 1 kg spool = 2.125', () => {
    expect(costOfWeight(85, 25, 1000)).toBeCloseTo(2.125, 9);
  });
});

describe('spoolLeft', () => {
  const base = { emptySpoolGrams: 200, spoolNetGrams: 1000, spoolPrice: 20, diameterMm: 1.75, density: 1.24 };
  it('650 g on the scale, 200 g empty spool → 450 g, 45 %, 150.9 m, worth 9.00', () => {
    const r = spoolLeft({ ...base, grossGrams: 650, printGrams: 0 });
    expect(r.grams).toBe(450);
    expect(r.percent).toBeCloseTo(45, 9);
    expect(r.meters).toBeCloseTo(150.88, 1); // 450 ÷ 2.98255
    expect(r.value).toBeCloseTo(9, 9);
  });
  it('tells whether a print fits', () => {
    expect(spoolLeft({ ...base, grossGrams: 650, printGrams: 400 }).enough).toBe(true);
    expect(spoolLeft({ ...base, grossGrams: 650, printGrams: 400 }).afterPrint).toBe(50);
    expect(spoolLeft({ ...base, grossGrams: 650, printGrams: 500 }).enough).toBe(false);
    expect(spoolLeft({ ...base, grossGrams: 650, printGrams: 500 }).afterPrint).toBe(-50);
  });
  it('never goes negative or above 100 %', () => {
    expect(spoolLeft({ ...base, grossGrams: 100, printGrams: 0 }).grams).toBe(0);
    expect(spoolLeft({ ...base, grossGrams: 5000, printGrams: 0 }).percent).toBe(100);
  });
});

describe('robustness', () => {
  it('zero or invalid inputs give 0, never NaN or Infinity', () => {
    expect(lengthFromWeight(100, 0, 1.24)).toBe(0);
    expect(lengthFromWeight(100, 1.75, 0)).toBe(0);
    expect(lengthFromWeight(Number.NaN, 1.75, 1.24)).toBe(0);
    expect(weightFromLength(-5, 1.75, 1.24)).toBe(0);
    expect(pricePerKg(20, 0)).toBe(0);
    expect(volumeFromWeight(100, 0)).toBe(0);
  });
});
