/**
 * Steps per mm for belt and lead-screw axes. Pure functions, no DOM. Lengths in mm.
 * `gearRatio` is motor turns per turn of the pulley or screw (1 = direct).
 */

const pos = (n: number): number => (Number.isFinite(n) && n > 0 ? n : 0);

/** Travel per turn of the pulley: belt pitch × teeth. */
export const beltTravel = (pitch: number, teeth: number): number => pos(pitch) * pos(teeth);

/** Travel per turn of the screw (its lead): pitch × number of separate threads. */
export const screwTravel = (pitch: number, starts: number): number => pos(pitch) * pos(starts);

/** steps/mm = full steps × microsteps × gear ratio ÷ travel per turn. */
export function stepsPerMm(travel: number, fullSteps: number, microsteps: number, gearRatio = 1): number {
  const t = pos(travel);
  return t > 0 ? (pos(fullSteps) * pos(microsteps) * pos(gearRatio)) / t : 0;
}

/** Distance the axis moves in one full motor step. */
export function fullStepDistance(travel: number, fullSteps: number, gearRatio = 1): number {
  const d = pos(fullSteps) * pos(gearRatio);
  return d > 0 ? pos(travel) / d : 0;
}

/** Layer heights between `min` and `max` that are a whole number of full steps, in mm. */
export function fullStepLayers(step: number, min = 0.08, max = 0.32): number[] {
  const s = pos(step);
  if (s < 0.005) return [];
  const out: number[] = [];
  for (let n = Math.max(1, Math.ceil(min / s - 1e-9)); n * s <= max + 1e-9; n++) out.push(Number((n * s).toFixed(4)));
  return out;
}
