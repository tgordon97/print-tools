/**
 * Volumetric flow maths for FDM printing. Pure functions, no DOM.
 * Lengths in mm, speeds in mm/s, flow in mm³/s.
 */

const pos = (n: number): number => (Number.isFinite(n) && n > 0 ? n : 0);

/** Simple extrusion cross-section: line width × layer height (mm²). */
export function areaRect(width: number, height: number): number {
  return pos(width) * pos(height);
}

/**
 * Cross-section used by Slic3r-family slicers: a rectangle with semicircular
 * ends, (w − h) × h + π × (h ÷ 2)². Falls back to the rectangle when the line
 * is not wider than it is tall, where the model does not apply.
 */
export function areaRounded(width: number, height: number): number {
  const w = pos(width);
  const h = pos(height);
  if (w <= h) return w * h;
  return (w - h) * h + Math.PI * (h / 2) ** 2;
}

/** Fastest print speed (mm/s) a given flow limit allows for a cross-section. */
export function maxSpeed(maxFlow: number, area: number): number {
  const a = pos(area);
  return a > 0 ? pos(maxFlow) / a : 0;
}

/** Flow (mm³/s) needed to print a cross-section at a speed. */
export function flowAt(speed: number, area: number): number {
  return pos(speed) * pos(area);
}

/** How fast the extruder pushes filament in (mm/s) for a given flow. */
export function filamentFeed(flow: number, filamentDiameter: number): number {
  const d = pos(filamentDiameter);
  const a = Math.PI * (d / 2) ** 2;
  return a > 0 ? pos(flow) / a : 0;
}

/** Plastic melted per hour (g/h) at a given flow and density (g/cm³). */
export function gramsPerHour(flow: number, density: number): number {
  return (pos(flow) / 1000) * pos(density) * 3600;
}

/** Common rule of thumb: keep the layer height at or below 80 % of the nozzle. */
export const MAX_LAYER_RATIO = 0.8;

export const NOZZLES = ['0.2', '0.25', '0.4', '0.5', '0.6', '0.8', '1'] as const;
export const LAYER_HEIGHTS = [0.08, 0.1, 0.12, 0.16, 0.2, 0.24, 0.28, 0.32, 0.4, 0.48, 0.56, 0.64, 0.8];

/** Layer heights worth tabulating for a nozzle: from 20 % to 80 % of its diameter. */
export function layerHeightsFor(nozzle: number): number[] {
  const n = pos(nozzle);
  return LAYER_HEIGHTS.filter((h) => h >= n * 0.2 - 1e-9 && h <= n * MAX_LAYER_RATIO + 1e-9);
}
