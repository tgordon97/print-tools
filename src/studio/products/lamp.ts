import { bounds, box, circle, close, FIT, frame, grow, open, parts, roundRect, slab, solid } from '../shapes';
import type { Design, Kit, Piece, Product, Shape } from '../types';

/** Outside wall, mm. The rim in front of the ledge is thinner. */
const WALL = 3.2;
const RIM = 1.4;
const FLOOR = 2;
/** Milky layer the light goes through, and the opaque layer on top of it. */
const DIFFUSER = 1.2;
const MASK = 1.2;
const FRONT = DIFFUSER + MASK;
/** Cable hole: wide enough for a USB-A plug. */
const CABLE = 8.5;
const WIDEST = 245;

function outline(kit: Kit, style: string, w: number, h: number): Shape {
  if (style === 'arch') {
    const rise = Math.min(h * 0.5, w / 2);
    return open(circle(kit, 1).scale([w / 2, rise]).translate(0, h / 2 - rise).add(box(kit, -w / 2, -h / 2, w / 2, h / 2 - rise)), 5);
  }
  if (style === 'cloud') {
    // Bumps around a core that always holds the text; the bottom is flat so it stands.
    const n = Math.max(3, Math.round(w / (h * 0.42)));
    const step = w / n;
    const bumps = Array.from({ length: n }, (_, i) => {
      const x = -w / 2 + (i + 0.5) * step;
      const mid = 1 - Math.abs((i + 0.5) / n - 0.5) * 2;
      return circle(kit, step * (0.62 + 0.16 * mid + (i % 2 ? 0.07 : 0)), x, h / 2 - step * 0.18);
    });
    const ends = [-1, 1].map((s) => circle(kit, h * 0.36, s * (w / 2), -h * 0.14));
    const all = kit.CrossSection.union([roundRect(kit, w, h, 8), ...bumps, ...ends]);
    return open(close(solid(kit, all), 2.5), 6).simplify(0.02);
  }
  return roundRect(kit, w, h, Math.min(16, h / 3.2));
}

function build(kit: Kit, d: Design): Piece[] {
  const { width, height, depth } = d.size as Record<string, number>;
  const inset = WALL + 8;
  const share = d.style === 'cloud' ? 0.8 : 1;
  // A very long name makes the lamp wider than asked rather than unreadable.
  const t = kit.text(d.text, height!, width! * share - 2 * inset, WIDEST * share - 2 * inset, d.option.glow === 'letters');
  const full = Math.max(width!, (t.width + 2 * inset) / share);
  const outer = full * share;
  const b = bounds(t.shape);
  const extra = d.style === 'arch' ? outer * 0.10 : 0;
  const h = b.h + 2 * inset + extra;
  let shape = outline(kit, d.style, outer, h);
  // The cloud is drawn around the text, so it is brought to the exact width at the end.
  const s0 = bounds(shape);
  if (d.style === 'cloud') shape = shape.scale([full / s0.w, 1]);
  const textAt = t.shape.translate(0, -extra / 2 - (b.y0 + b.y1) / 2);

  const deep = depth!;
  const inside = grow(shape, -WALL);
  const recess = grow(shape, -RIM);
  const step = deep - FRONT - 0.2;
  const low = bounds(inside);
  const cable = circle(kit, CABLE, 0, low.y0 + CABLE + 2);
  const body = slab(shape, 0, deep)
    .subtract(slab(inside, FLOOR, deep + 1))
    .subtract(slab(recess, step, deep + 1))
    .subtract(slab(cable, -1, FLOOR + 1));

  // Small ribs on the edge of the front hold it without glue; the rest has the normal gap.
  const panel = grow(recess, -FIT);
  const p = bounds(panel);
  const ribs = [-0.25, 0.25].map((f) => circle(kit, 0.9, f * p.w, p.y0 + 0.65));
  const plate = panel.add(kit.CrossSection.union(ribs));
  const face = d.option.glow === 'halo'
    ? open(textAt.add(frame(panel, 0, WALL - RIM + 1.4)), 0.55)
    : open(panel.subtract(textAt), 0.6);
  return [
    { id: 'body', parts: [{ slot: 0, solid: body }] },
    { id: 'front', parts: parts([
      { slot: 2, solid: slab(plate, 0, DIFFUSER) },
      { slot: 1, solid: slab(face, DIFFUSER, FRONT) },
    ]) },
  ];
}

export const lamp: Product = {
  id: 'lamp',
  styles: ['marquee', 'arch', 'cloud'],
  twoLines: false,
  sizes: [
    { id: 'width', min: 120, max: WIDEST, step: 5, value: 180 },
    { id: 'height', min: 18, max: 70, step: 1, value: 38 },
    { id: 'depth', min: 28, max: 70, step: 1, value: 36 },
  ],
  options: [{ id: 'glow', values: ['letters', 'halo'], value: 'letters' }],
  slots: [
    { id: 'body', color: '#23303f' },
    { id: 'front', color: '#23303f' },
    { id: 'diffuser', color: '#fdfaf2' },
  ],
  uses: () => [0, 1, 2],
  build,
};
