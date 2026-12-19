/**
 * 3D print cost model. Pure functions, no DOM, fully unit-tested.
 *
 * All money values are in the user's currency (no conversion is ever done).
 * All inputs are per ONE part unless stated otherwise.
 */

export interface CostInput {
  /** Filament used by one part, grams (including supports/purge). */
  filamentGrams: number;
  /** Filament price per kilogram. */
  filamentPricePerKg: number;
  /** Print time for one part, hours. */
  printHours: number;
  /** Average power draw of the printer while printing, watts. */
  printerWatts: number;
  /** Electricity price per kWh. */
  electricityPerKwh: number;
  /** Purchase price of the printer. */
  printerPrice: number;
  /** Expected useful life of the printer, in printing hours. */
  printerLifeHours: number;
  /** Maintenance and consumables (nozzles, plates, belts) per printing hour. */
  maintenancePerHour: number;
  /** Hands-on time per part: slicing, setup, removal, post-processing. Minutes. */
  laborMinutes: number;
  /** Labor rate per hour. */
  laborRatePerHour: number;
  /** Share of prints that fail, percent (0–99). */
  failureRatePct: number;
  /** Fixed extras per part: packaging, hardware, inserts. */
  extrasPerPart: number;
  /** Markup on cost, percent. */
  markupPct: number;
  /** Sales tax / VAT added on top of the price, percent. */
  taxPct: number;
  /** Number of identical parts in the order. */
  quantity: number;
}

export interface CostBreakdown {
  material: number;
  electricity: number;
  machine: number;
  labor: number;
  extras: number;
  /** Extra cost caused by failed prints (re-printing material, energy, machine time). */
  failures: number;
  /** Total cost of one good part. */
  costPerPart: number;
  /** Price before tax for one part. */
  pricePerPart: number;
  /** Profit per part (price before tax − cost). */
  profitPerPart: number;
  /** Profit as a share of the pre-tax price, percent. */
  marginPct: number;
  taxPerPart: number;
  /** Final price of one part including tax. */
  finalPricePerPart: number;
  quantity: number;
  totalCost: number;
  totalPrice: number;
  totalTax: number;
  totalFinalPrice: number;
  totalProfit: number;
}

const nonNeg = (n: number): number => (Number.isFinite(n) && n > 0 ? n : 0);

/** Clamp the failure rate so the divisor (1 − rate) never reaches zero. */
export const MAX_FAILURE_PCT = 99;

export function calculateCost(input: CostInput): CostBreakdown {
  const grams = nonNeg(input.filamentGrams);
  const hours = nonNeg(input.printHours);
  const lifeHours = nonNeg(input.printerLifeHours);
  const failRate = Math.min(nonNeg(input.failureRatePct), MAX_FAILURE_PCT) / 100;
  const quantity = Math.max(1, Math.floor(nonNeg(input.quantity)) || 1);

  const material = (grams / 1000) * nonNeg(input.filamentPricePerKg);
  const electricity = (nonNeg(input.printerWatts) / 1000) * hours * nonNeg(input.electricityPerKwh);
  const depreciation = lifeHours > 0 ? (nonNeg(input.printerPrice) / lifeHours) * hours : 0;
  const machine = depreciation + nonNeg(input.maintenancePerHour) * hours;
  const labor = (nonNeg(input.laborMinutes) / 60) * nonNeg(input.laborRatePerHour);
  const extras = nonNeg(input.extrasPerPart);

  // A failed print wastes material, energy and machine time, but not the
  // hands-on labor or the packaging. To get one good part you need on average
  // 1 / (1 − failRate) attempts.
  const printing = material + electricity + machine;
  const failures = printing / (1 - failRate) - printing;

  const costPerPart = printing + failures + labor + extras;
  const pricePerPart = costPerPart * (1 + nonNeg(input.markupPct) / 100);
  const profitPerPart = pricePerPart - costPerPart;
  const marginPct = pricePerPart > 0 ? (profitPerPart / pricePerPart) * 100 : 0;
  const taxPerPart = pricePerPart * (nonNeg(input.taxPct) / 100);
  const finalPricePerPart = pricePerPart + taxPerPart;

  return {
    material,
    electricity,
    machine,
    labor,
    extras,
    failures,
    costPerPart,
    pricePerPart,
    profitPerPart,
    marginPct,
    taxPerPart,
    finalPricePerPart,
    quantity,
    totalCost: costPerPart * quantity,
    totalPrice: pricePerPart * quantity,
    totalTax: taxPerPart * quantity,
    totalFinalPrice: finalPricePerPart * quantity,
    totalProfit: profitPerPart * quantity,
  };
}

/** Example starting values. Every one of them is editable in the UI. */
export const DEFAULT_COST_INPUT: CostInput = {
  filamentGrams: 100,
  filamentPricePerKg: 20,
  printHours: 5,
  printerWatts: 120,
  electricityPerKwh: 0.17,
  printerPrice: 400,
  printerLifeHours: 5000,
  maintenancePerHour: 0.05,
  laborMinutes: 15,
  laborRatePerHour: 20,
  failureRatePct: 5,
  extrasPerPart: 0,
  markupPct: 50,
  taxPct: 0,
  quantity: 1,
};

export const OZ_TO_G = 28.349523125;
export const LB_TO_KG = 0.45359237;
