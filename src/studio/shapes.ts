import { polygon } from './memory';
import type { Kit, Part, Shape, Solid } from './types';

/** Nothing on a piece is thinner than this, mm: three lines of a 0.4 mm nozzle. */
export const MIN_WALL = 1.2;
/** Gap between two parts that fit together, per side, mm. */
export const FIT = 0.3;
const ROUND = 48;

export const grow = (s: Shape, by: number): Shape => s.offset(by, 'Round', 2, ROUND);
/** Joins what is closer than 2 × r and rounds inner corners. */
export const close = (s: Shape, r: number): Shape => grow(grow(s, r), -r);
/** Drops whatever is thinner than 2 × r and rounds outer corners. */
export const open = (s: Shape, r: number): Shape => grow(grow(s, -r), r);

type Ring = [number, number][];
const area = (ring: Ring): number =>
  ring.reduce((sum, [x, y], i) => {
    const [x2, y2] = ring[(i + 1) % ring.length]!;
    return sum + (x * y2 - x2 * y) / 2;
  }, 0);

/** The same outline without its holes. */
export const solid = (kit: Kit, s: Shape): Shape =>
  polygon(kit.CrossSection, (s.toPolygons() as Ring[]).filter((ring) => area(ring) > 0));

/** One connected outline without holes: the gaps between letters, dots and accents are bridged. */
export function backing(kit: Kit, s: Shape, margin: number): Shape {
  let base = solid(kit, grow(s, margin));
  for (let r = 1; base.decompose().length > 1 && r < 40; r += 1) base = solid(kit, close(base, r));
  return base;
}

/** The biggest patch thinner than `width`, mm². Sharp corners always lose a little on their own: up to about 0.5. */
export function thinnest(s: Shape, width = MIN_WALL): number {
  const lost = open(s.subtract(open(s, width / 2 - 0.05)), 0.1);
  return lost.isEmpty() ? 0 : Math.max(...lost.decompose().map((x) => x.area()));
}
export const isSturdy = (s: Shape): boolean => thinnest(s) < 0.5;

export function roundRect(kit: Kit, w: number, h: number, r: number): Shape {
  const radius = Math.max(0.01, Math.min(r, w / 2 - 0.01, h / 2 - 0.01));
  return grow(kit.CrossSection.square([w - 2 * radius, h - 2 * radius], true), radius);
}
export const circle = (kit: Kit, r: number, x = 0, y = 0): Shape => kit.CrossSection.circle(r, ROUND * 2).translate(x, y);
export const box = (kit: Kit, x0: number, y0: number, x1: number, y1: number): Shape =>
  kit.CrossSection.square([x1 - x0, y1 - y0]).translate(x0, y0);

/** A flat slab of `s` between two heights. */
export const slab = (s: Shape, z0: number, z1: number): Solid => s.extrude(z1 - z0).translate(0, 0, z0);

/** A band that follows the outline, `inset` mm from it. */
export const frame = (s: Shape, inset: number, width: number): Shape => grow(s, -inset).subtract(grow(s, -inset - width));

export const bounds = (s: Shape): { x0: number; y0: number; x1: number; y1: number; w: number; h: number } => {
  const { min, max } = s.bounds();
  return { x0: min[0], y0: min[1], x1: max[0], y1: max[1], w: max[0] - min[0], h: max[1] - min[1] };
};

/** Leaves out empty parts and joins the parts that share a color. */
export function parts(list: { slot: number; solid: Solid }[]): Part[] {
  const bySlot = new Map<number, Solid>();
  for (const { slot, solid: s } of list) {
    if (s.isEmpty()) continue;
    const before = bySlot.get(slot);
    bySlot.set(slot, before ? before.add(s) : s);
  }
  return [...bySlot].sort(([a], [b]) => a - b).map(([slot, s]) => ({ slot, solid: s }));
}

export function star(kit: Kit, r: number): Shape {
  const points: Ring = Array.from({ length: 10 }, (_, i) => {
    const a = Math.PI / 2 + (i * Math.PI) / 5;
    const q = i % 2 ? r * 0.5 : r;
    return [q * Math.cos(a), q * Math.sin(a)];
  });
  return open(close(polygon(kit.CrossSection, [points]), 0.3), 0.6);
}
export function heart(kit: Kit, r: number): Shape {
  const points: Ring = Array.from({ length: 96 }, (_, i) => {
    const t = -(i / 96) * 2 * Math.PI;
    return [(16 * Math.sin(t) ** 3 * r) / 16, ((13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 2) * r) / 16];
  });
  return open(polygon(kit.CrossSection, [points]), 0.6);
}
export const paw = (kit: Kit, r: number): Shape =>
  kit.CrossSection.union([
    circle(kit, r * 0.5).scale([1.12, 0.9]).translate(0, -r * 0.35),
    ...([[-0.78, 0.12, 0.2], [-0.3, 0.62, 0.22], [0.3, 0.62, 0.22], [0.78, 0.12, 0.2]] as const).map(([x, y, q]) =>
      circle(kit, Math.max(0.65, r * q)).scale([1, 1.25]).translate(x * r, y * r)),
  ]);
export const moon = (kit: Kit, r: number): Shape => open(circle(kit, r).subtract(circle(kit, r * 0.86, r * 0.48, r * 0.22)), 0.6);
