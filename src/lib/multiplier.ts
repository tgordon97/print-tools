/**
 * Flow ratio (extrusion multiplier) calibration. Pure functions, no DOM.
 * Ratios are decimals: 1 = 100 %.
 */

const pos = (n: number): number => (Number.isFinite(n) && n > 0 ? n : 0);

/** Slicers write the same setting as 0.98 or as 98 %. From 10 up it can only be a percentage. */
export function toRatio(value: number): number {
  const v = pos(value);
  return v >= 10 ? v / 100 : v;
}

/** Average of the readings that were filled in. */
export function averageReading(readings: number[]): number {
  const used = readings.map(pos).filter((r) => r > 0);
  return used.length ? used.reduce((a, b) => a + b, 0) / used.length : 0;
}

/** Single-wall print: new ratio = current × expected width ÷ measured width. */
export function ratioFromWall(current: number, expected: number, measured: number): number {
  const m = pos(measured);
  return m > 0 ? (pos(current) * pos(expected)) / m : 0;
}

/** OrcaSlicer pass 1 and pass 2: new ratio = current × (100 + modifier) ÷ 100. */
export function ratioFromPass(current: number, modifier: number): number {
  return Number.isFinite(modifier) ? pos((pos(current) * (100 + modifier)) / 100) : 0;
}

/** OrcaSlicer YOLO: new ratio = current + modifier. */
export function ratioFromYolo(current: number, modifier: number): number {
  const c = pos(current);
  return c > 0 && Number.isFinite(modifier) ? pos(c + modifier) : 0;
}

/** A smaller change than this is within what one spool varies. */
export const NEGLIGIBLE_CHANGE_PCT = 1;
/** Results outside this range usually point at another fault. */
export const USUAL_RANGE = [0.9, 1.1] as const;
