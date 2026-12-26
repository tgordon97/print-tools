import { backing, bounds, box, circle, close, frame, grow, open, parts, roundRect, slab, solid } from '../shapes';
import type { Design, Kit, Piece, Product, Shape } from '../types';

/** Plastic around the hole, mm. */
export const RING_WALL = 3;
/** Very long names may go past the length that was asked for, up to here, mm. */
const LONGEST = 170;

/** Adds a ring to the left of an outline, joined with a wide neck. Returns the outline with its hole. */
function withRing(kit: Kit, base: Shape, hole: number): Shape {
  const b = bounds(base);
  const r = hole / 2;
  // Where the outline is at the height of the ring.
  const y = Math.min(Math.max(0, b.y0 + r + RING_WALL), b.y1 - r - RING_WALL);
  const band = base.intersect(box(kit, b.x0 - 1, y - RING_WALL, b.x1 + 1, y + RING_WALL));
  const x = (band.isEmpty() ? b.x0 : bounds(band).x0) - r - 0.4;
  const joined = close(base.add(circle(kit, r + RING_WALL, x, y)), 2.5);
  return solid(kit, joined).subtract(circle(kit, r, x, y));
}

function build(kit: Kit, d: Design): Piece[] {
  const { height, length, base, relief, hole } = d.size as Record<string, number>;
  const top = base! + relief!;
  const pad = d.style === 'sticker' ? 4.4 : 2.8;
  const ring = hole! + 2 * RING_WALL;

  if (d.style === 'outline' || d.style === 'sticker') {
    // The ring and the margins count towards the total length.
    const t = kit.text(d.text, height!, length! - 2 * pad - ring, LONGEST - 2 * pad - ring);
    const outline = withRing(kit, backing(kit, t.shape, pad), hole!);
    if (d.style === 'outline') {
      return [{ id: 'keychain', parts: parts([
        { slot: 0, solid: slab(outline, 0, base!) },
        { slot: 1, solid: slab(t.shape, base!, top) },
      ]) }];
    }
    const halo = backing(kit, t.shape, 2);
    return [{ id: 'keychain', parts: parts([
      { slot: 0, solid: slab(outline, 0, base!) },
      { slot: 2, solid: slab(halo, base!, base! + 0.8) },
      { slot: 1, solid: slab(t.shape, base! + 0.8, base! + 0.8 + relief!) },
    ]) }];
  }

  // Plates: capsule and ticket.
  const side = d.style === 'ticket' ? 7.5 : 5.5;
  const t = kit.text(d.text, height!, length! - 2 * side - ring, LONGEST - 2 * side - ring);
  const b = bounds(t.shape);
  const h = Math.max(ring + 4, b.h + 2 * 5);
  const w = Math.max(b.w + 2 * side + ring, h * 1.45);
  const holeX = -w / 2 + (d.style === 'ticket' ? 5 : 3.4) + hole! / 2 + 1.6;
  const gap = circle(kit, hole! / 2, holeX, 0);
  // Centred in the room between the hole and the far edge.
  const text = t.shape.translate((holeX + hole! / 2 + w / 2 - (d.style === 'ticket' ? 3 : 1.5)) / 2, -(b.y0 + b.y1) / 2);
  let plate = d.style === 'ticket' ? roundRect(kit, w, h, 2.5) : roundRect(kit, w, h, h / 2);
  let border: Shape;
  if (d.style === 'ticket') {
    const bite = Math.min(3.2, h / 6);
    plate = open(plate.subtract(circle(kit, bite, -w / 2, 0)).subtract(circle(kit, bite, w / 2, 0)), 0.8);
    // Stitches along the two long sides.
    const inner = w - 9;
    const n = Math.max(3, Math.round(inner / 5));
    const dash = (inner / n) * 0.55;
    border = kit.CrossSection.union(
      Array.from({ length: n }, (_, i) => -inner / 2 + ((i + 0.5) * inner) / n).flatMap((x) =>
        [1, -1].map((s) => roundRect(kit, dash, 1.3, 0.6).translate(x, s * (h / 2 - 2.4)))),
    );
  } else {
    border = frame(plate, 1, 1.4);
  }
  // Neither the hole nor the letters may touch the decoration.
  const clear = grow(gap, RING_WALL - 1.4).add(grow(text, 0.8));
  return [{ id: 'keychain', parts: parts([
    { slot: 0, solid: slab(plate.subtract(gap), 0, base!) },
    { slot: 1, solid: slab(text, base!, top) },
    { slot: 2, solid: slab(open(border.subtract(clear), 0.55), base!, top) },
  ]) }];
}

export const keychain: Product = {
  id: 'keychain',
  styles: ['outline', 'sticker', 'capsule', 'ticket'],
  twoLines: false,
  sizes: [
    { id: 'height', min: 8, max: 40, step: 1, value: 15 },
    { id: 'length', min: 40, max: 170, step: 5, value: 100 },
    { id: 'base', min: 1.6, max: 5, step: 0.2, value: 2.4 },
    { id: 'relief', min: 0.8, max: 3, step: 0.2, value: 1.2 },
    { id: 'hole', min: 4, max: 10, step: 0.5, value: 5 },
  ],
  options: [],
  slots: [
    { id: 'base', color: '#1f3a5f' },
    { id: 'text', color: '#f7f3e8' },
    { id: 'accent', color: '#f2a65a' },
  ],
  uses: (style) => (style === 'outline' ? [0, 1] : [0, 1, 2]),
  build,
};
