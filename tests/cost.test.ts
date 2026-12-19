import { describe, expect, it } from 'vitest';
import { calculateCost, DEFAULT_COST_INPUT, type CostInput } from '../src/lib/cost';

const base: CostInput = {
  filamentGrams: 0,
  filamentPricePerKg: 0,
  printHours: 0,
  printerWatts: 0,
  electricityPerKwh: 0,
  printerPrice: 0,
  printerLifeHours: 0,
  maintenancePerHour: 0,
  laborMinutes: 0,
  laborRatePerHour: 0,
  failureRatePct: 0,
  extrasPerPart: 0,
  markupPct: 0,
  taxPct: 0,
  quantity: 1,
};

describe('calculateCost — hand-verified cases', () => {
  it('material: 250 g at 24/kg = 6.00', () => {
    const r = calculateCost({ ...base, filamentGrams: 250, filamentPricePerKg: 24 });
    expect(r.material).toBeCloseTo(6, 10);
    expect(r.costPerPart).toBeCloseTo(6, 10);
  });

  it('electricity: 150 W × 10 h × 0.20/kWh = 0.30', () => {
    const r = calculateCost({ ...base, printerWatts: 150, printHours: 10, electricityPerKwh: 0.2 });
    expect(r.electricity).toBeCloseTo(0.3, 10);
  });

  it('machine: 600 over 3000 h × 6 h = 1.20, plus 0.10/h maintenance = 1.80', () => {
    const r = calculateCost({
      ...base,
      printerPrice: 600,
      printerLifeHours: 3000,
      printHours: 6,
      maintenancePerHour: 0.1,
    });
    expect(r.machine).toBeCloseTo(1.8, 10);
  });

  it('labor: 30 min at 18/h = 9.00', () => {
    const r = calculateCost({ ...base, laborMinutes: 30, laborRatePerHour: 18 });
    expect(r.labor).toBeCloseTo(9, 10);
  });

  it('failure rate only inflates printing costs, not labor or extras', () => {
    // printing = 8 (material) ; 20 % failures → 8 / 0.8 = 10 → failures = 2
    const r = calculateCost({
      ...base,
      filamentGrams: 400,
      filamentPricePerKg: 20,
      laborMinutes: 60,
      laborRatePerHour: 10,
      extrasPerPart: 1,
      failureRatePct: 20,
    });
    expect(r.failures).toBeCloseTo(2, 10);
    expect(r.costPerPart).toBeCloseTo(8 + 2 + 10 + 1, 10);
  });

  it('markup 50 % on cost 10 → price 15, profit 5, margin 33.33 %', () => {
    const r = calculateCost({ ...base, extrasPerPart: 10, markupPct: 50 });
    expect(r.pricePerPart).toBeCloseTo(15, 10);
    expect(r.profitPerPart).toBeCloseTo(5, 10);
    expect(r.marginPct).toBeCloseTo(100 / 3, 10);
  });

  it('tax is applied on the price, after markup: 15 + 21 % = 18.15', () => {
    const r = calculateCost({ ...base, extrasPerPart: 10, markupPct: 50, taxPct: 21 });
    expect(r.taxPerPart).toBeCloseTo(3.15, 10);
    expect(r.finalPricePerPart).toBeCloseTo(18.15, 10);
  });

  it('quantity multiplies totals', () => {
    const r = calculateCost({ ...base, extrasPerPart: 10, markupPct: 50, taxPct: 21, quantity: 4 });
    expect(r.totalCost).toBeCloseTo(40, 10);
    expect(r.totalPrice).toBeCloseTo(60, 10);
    expect(r.totalTax).toBeCloseTo(12.6, 10);
    expect(r.totalFinalPrice).toBeCloseTo(72.6, 10);
    expect(r.totalProfit).toBeCloseTo(20, 10);
  });

  it('full worked example (the defaults shown on the page)', () => {
    // material    100 g × 20/kg                 = 2.0000
    // electricity 0.120 kW × 5 h × 0.17         = 0.1020
    // machine     400/5000 × 5 + 0.05 × 5       = 0.6500
    // printing                                  = 2.7520
    // failures    2.752 / 0.95 − 2.752          = 0.144842…
    // labor       15/60 × 20                    = 5.0000
    // cost                                      = 7.896842…
    // price ×1.5                                = 11.845263…
    const r = calculateCost(DEFAULT_COST_INPUT);
    expect(r.material).toBeCloseTo(2, 10);
    expect(r.electricity).toBeCloseTo(0.102, 10);
    expect(r.machine).toBeCloseTo(0.65, 10);
    expect(r.failures).toBeCloseTo(2.752 / 0.95 - 2.752, 10);
    expect(r.labor).toBeCloseTo(5, 10);
    expect(r.costPerPart).toBeCloseTo(7.8968421, 6);
    expect(r.pricePerPart).toBeCloseTo(11.8452632, 6);
  });
});

describe('calculateCost — robustness', () => {
  it('treats negative, NaN and Infinity as zero', () => {
    const r = calculateCost({
      ...base,
      filamentGrams: -50,
      filamentPricePerKg: Number.NaN,
      printHours: Number.POSITIVE_INFINITY,
      printerWatts: 100,
      electricityPerKwh: 1,
    });
    expect(r.costPerPart).toBe(0);
    expect(Number.isFinite(r.finalPricePerPart)).toBe(true);
  });

  it('never divides by zero: life hours 0 and failure rate 100 %', () => {
    const r = calculateCost({
      ...base,
      filamentGrams: 100,
      filamentPricePerKg: 10,
      printerPrice: 500,
      printerLifeHours: 0,
      printHours: 2,
      failureRatePct: 100,
    });
    expect(r.machine).toBe(0);
    expect(Number.isFinite(r.costPerPart)).toBe(true);
    // clamped to 99 % → 1 / 0.01 = 100 attempts
    expect(r.costPerPart).toBeCloseTo(100, 8);
  });

  it('quantity is at least 1 and an integer', () => {
    expect(calculateCost({ ...base, quantity: 0 }).quantity).toBe(1);
    expect(calculateCost({ ...base, quantity: 2.9 }).quantity).toBe(2);
    expect(calculateCost({ ...base, quantity: Number.NaN }).quantity).toBe(1);
  });
});
