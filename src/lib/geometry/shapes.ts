import type { ManifoldToplevel } from 'manifold-3d';

export type M = ManifoldToplevel['Manifold'];
export type Solid = InstanceType<M>;
export type Vec2 = [number, number];

export const clamp = (n: number, lo: number, hi: number): number =>
  Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : lo;

/** Number of segments in a full circle for every curved surface. */
export const CIRCLE_SEGMENTS = 96;

/**
 * Rounded rectangle centred on the origin, counter-clockwise.
 * A radius of 0 gives a plain rectangle; the radius is capped at half the short side.
 */
export function roundedRect(width: number, depth: number, radius: number): Vec2[] {
  const w = width / 2;
  const d = depth / 2;
  const r = clamp(radius, 0, Math.min(w, d));
  if (r < 1e-6) return [[-w, -d], [w, -d], [w, d], [-w, d]];
  const perCorner = CIRCLE_SEGMENTS / 4;
  const corners: [number, number, number][] = [
    [w - r, -d + r, -90],
    [w - r, d - r, 0],
    [-w + r, d - r, 90],
    [-w + r, -d + r, 180],
  ];
  const points: Vec2[] = [];
  for (const [cx, cy, start] of corners) {
    for (let i = 0; i <= perCorner; i++) {
      const a = ((start + (90 * i) / perCorner) * Math.PI) / 180;
      points.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
  }
  return points;
}

/** Area of the polygon returned by roundedRect (exact for the faceted shape). */
export function polygonArea(points: Vec2[]): number {
  let twice = 0;
  for (let i = 0; i < points.length; i++) {
    const [x1, y1] = points[i]!;
    const [x2, y2] = points[(i + 1) % points.length]!;
    twice += x1 * y2 - x2 * y1;
  }
  return Math.abs(twice) / 2;
}
