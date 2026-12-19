/**
 * Filament maths: weight ↔ length ↔ cost, and what is left on a spool.
 * Pure functions, no DOM.
 */

export interface Material {
  id: string;
  name: string;
  /** Typical density in g/cm³. Brands differ: the spool's datasheet is the real value. */
  density: number;
}

/**
 * Typical densities as published in manufacturer technical datasheets
 * (e.g. Prusament PLA 1.24, PETG 1.27, ASA 1.07; generic ABS/HIPS 1.04).
 * Filled and blended filaments (CF, wood, silk) differ: use the custom density.
 */
export const MATERIALS: Material[] = [
  { id: 'pla', name: 'PLA', density: 1.24 },
  { id: 'petg', name: 'PETG', density: 1.27 },
  { id: 'abs', name: 'ABS', density: 1.04 },
  { id: 'asa', name: 'ASA', density: 1.07 },
  { id: 'tpu', name: 'TPU', density: 1.21 },
  { id: 'pa', name: 'Nylon (PA6)', density: 1.14 },
  { id: 'pc', name: 'PC', density: 1.2 },
  { id: 'hips', name: 'HIPS', density: 1.04 },
  { id: 'pva', name: 'PVA', density: 1.23 },
];

export const G_PER_OZ = 28.349523125;
export const G_PER_LB = 453.59237;
export const M_PER_FT = 0.3048;

const pos = (n: number): number => (Number.isFinite(n) && n > 0 ? n : 0);

/** Cross-section of the filament in mm². */
export function crossSectionMm2(diameterMm: number): number {
  const d = pos(diameterMm);
  return Math.PI * (d / 2) ** 2;
}

/** Grams of filament in one metre. */
export function gramsPerMeter(diameterMm: number, density: number): number {
  // mm² × 1000 mm = mm³ ; ÷ 1000 → cm³ ; × g/cm³ → g
  return crossSectionMm2(diameterMm) * pos(density);
}

export function lengthFromWeight(grams: number, diameterMm: number, density: number): number {
  const gpm = gramsPerMeter(diameterMm, density);
  return gpm > 0 ? pos(grams) / gpm : 0;
}

export function weightFromLength(meters: number, diameterMm: number, density: number): number {
  return pos(meters) * gramsPerMeter(diameterMm, density);
}

/** Volume in cm³ of a given weight of filament. */
export function volumeFromWeight(grams: number, density: number): number {
  const rho = pos(density);
  return rho > 0 ? pos(grams) / rho : 0;
}

export function pricePerKg(spoolPrice: number, spoolNetGrams: number): number {
  const net = pos(spoolNetGrams);
  return net > 0 ? (pos(spoolPrice) / net) * 1000 : 0;
}

export function costOfWeight(grams: number, spoolPrice: number, spoolNetGrams: number): number {
  return (pos(grams) / 1000) * pricePerKg(spoolPrice, spoolNetGrams);
}

export interface SpoolLeft {
  /** Filament left, grams (never negative). */
  grams: number;
  meters: number;
  /** Share of a full spool, 0–100. */
  percent: number;
  /** Value of what is left. */
  value: number;
  /** Grams left after the planned print; negative when it does not fit. */
  afterPrint: number;
  enough: boolean;
}

export function spoolLeft(args: {
  grossGrams: number;
  emptySpoolGrams: number;
  spoolNetGrams: number;
  spoolPrice: number;
  diameterMm: number;
  density: number;
  printGrams: number;
}): SpoolLeft {
  const grams = Math.max(0, pos(args.grossGrams) - pos(args.emptySpoolGrams));
  const net = pos(args.spoolNetGrams);
  const afterPrint = grams - pos(args.printGrams);
  return {
    grams,
    meters: lengthFromWeight(grams, args.diameterMm, args.density),
    percent: net > 0 ? Math.min(100, (grams / net) * 100) : 0,
    value: costOfWeight(grams, args.spoolPrice, net),
    afterPrint,
    enough: afterPrint >= 0,
  };
}
