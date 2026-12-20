/**
 * Extruder calibration maths. Pure functions, no DOM. Lengths in mm.
 *
 * Marlin stores steps per mm of filament (M92 E…): more steps → more filament.
 * Klipper stores rotation_distance, mm of filament per full turn of the motor
 * (after gearing): a larger value → less filament. So the two corrections are
 * the inverse of each other.
 */

const pos = (n: number): number => (Number.isFinite(n) && n > 0 ? n : 0);

/**
 * Filament that really went in, from a mark made at `markDistance` above the
 * extruder inlet and the distance left to that mark after extruding.
 */
export function extrudedFromMark(markDistance: number, remaining: number): number {
  const mark = pos(markDistance);
  const left = Number.isFinite(remaining) && remaining > 0 ? remaining : 0;
  return Math.max(0, mark - left);
}

/** Marlin: new E-steps/mm = current × requested ÷ actual. */
export function newESteps(current: number, requested: number, actual: number): number {
  const a = pos(actual);
  return a > 0 ? (pos(current) * pos(requested)) / a : 0;
}

/** Klipper: new rotation_distance = current × actual ÷ requested. */
export function newRotationDistance(current: number, requested: number, actual: number): number {
  const r = pos(requested);
  return r > 0 ? (pos(current) * pos(actual)) / r : 0;
}

/** Extrusion error in percent: negative = under-extruding, positive = over-extruding. */
export function extrusionErrorPct(requested: number, actual: number): number {
  const r = pos(requested);
  return r > 0 ? ((pos(actual) - r) / r) * 100 : 0;
}

/**
 * Klipper's conversion from a Marlin value:
 * rotation_distance = full steps per rotation × microsteps ÷ steps per mm.
 */
export function rotationDistanceFromSteps(stepsPerMm: number, fullSteps: number, microsteps: number): number {
  const s = pos(stepsPerMm);
  return s > 0 ? (pos(fullSteps) * pos(microsteps)) / s : 0;
}

/** Below this the difference is smaller than a ruler can reliably show over 100 mm. */
export const NEGLIGIBLE_PCT = 1;
/** Above this, suspect the measurement, the current value or the hardware before the calibration. */
export const SUSPICIOUS_PCT = 20;
