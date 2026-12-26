import { polygon } from '../memory';
import { bounds, box, FIT, frame, grow, heart, moon, open, parts, paw, roundRect, slab, star, circle } from '../shapes';
import type { Design, Kit, Piece, Product, Shape } from '../types';

/** How deep the sign sits in its stand, mm. */
const SLOT_DEPTH = 9;
const MOTIFS = { star, heart, paw, moon };

function plate(kit: Kit, style: string, w: number, h: number): Shape {
  if (style === 'arch') {
    // Straight sides and a round top.
    const rise = Math.min(h * 0.45, w / 2);
    const top = circle(kit, 1).scale([w / 2, rise]).translate(0, h / 2 - rise);
    return open(top.add(box(kit, -w / 2, -h / 2, w / 2, h / 2 - rise)), 3);
  }
  if (style === 'plaque') {
    // Corners scooped inwards, like an old house plate.
    const bite = Math.min(9, h / 5);
    let s = roundRect(kit, w, h, 0.5);
    for (const x of [-1, 1]) for (const y of [-1, 1]) s = s.subtract(circle(kit, bite, (x * w) / 2, (y * h) / 2));
    return open(s, 1);
  }
  if (style === 'banner') {
    // Swallow-tailed ribbon.
    const cut = Math.min(h * 0.28, 16);
    const notch = (x: number) => polygon(kit.CrossSection, [x < 0
      ? [[x - 1, h * 0.36], [x - 1, -h * 0.36], [x + cut, 0]]
      : [[x + 1, -h * 0.36], [x + 1, h * 0.36], [x - cut, 0]]]);
    return open(roundRect(kit, w, h, 1.5).subtract(notch(-w / 2)).subtract(notch(w / 2)), 1.2);
  }
  return roundRect(kit, w, h, Math.min(14, h / 3));
}

function build(kit: Kit, d: Design): Piece[] {
  const { width, height, base, relief } = d.size as Record<string, number>;
  const w = width!;
  const framed = d.option.frame !== 'no';
  const desk = d.option.mount === 'desk';
  const holes = d.option.mount === 'holes';
  const motif = d.style === 'arch' ? MOTIFS[d.option.motif as keyof typeof MOTIFS] : undefined;
  const side = (d.style === 'banner' ? 24 : 11) + (holes ? 8 : 0);
  const room = w - 2 * side;

  const one = kit.text(d.text, height!, room);
  const two = d.text2.trim() ? kit.text(d.text2, Math.max(7, Math.min(height! * 0.45, one.cap * 0.6)), room) : null;
  const a = bounds(one.shape);
  const gap = Math.max(5, one.cap * 0.28);
  // Lines are stacked from their real outlines, so tails and accents never touch.
  let block = one.shape;
  if (two) block = block.add(two.shape.translate(0, a.y0 - gap - bounds(two.shape).y1));
  const b = bounds(block);
  const crest = motif ? Math.max(6, Math.min(12, w * 0.055)) : 0;
  const padTop = 9 + (motif ? crest * 2 + 5 : 0) + (d.style === 'arch' ? w * 0.05 : 0);
  // Behind the stand there is nothing to read.
  const padBottom = 9 + (desk ? SLOT_DEPTH - 2 : 0);
  const h = b.h + padTop + padBottom;
  const shape = plate(kit, d.style, w, h);
  const textAt = block.translate(0, -h / 2 + padBottom - b.y0);

  let art = framed ? frame(shape, 2.4, 1.8) : null;
  let body = shape;
  if (holes) {
    // On an arch the sides near the top are already curved, so the holes go lower.
    const hx = d.style === 'banner' ? w / 2 - Math.min(h * 0.28, 16) - 8 : w / 2 - 9.5;
    const hy = d.style === 'arch' ? -h / 2 + h * 0.5 : 0;
    for (const x of [-hx, hx]) {
      body = body.subtract(circle(kit, 2.25, x, hy));
      art = art?.subtract(circle(kit, 2.25 + 1.8, x, hy)) ?? null;
    }
  }
  const crestShape = motif ? motif(kit, crest).translate(0, h / 2 - (framed ? 7.5 : 5) - crest - w * 0.02) : null;
  const top = base! + relief!;
  const accents = [art, crestShape].filter((s): s is Shape => s !== null).map((s) => {
    // Never closer to the letters than what a nozzle can leave open.
    return { slot: 2, solid: slab(open(s.subtract(grow(textAt, 1.2)), 0.55), base!, top) };
  });
  const pieces: Piece[] = [{ id: 'sign', parts: parts([
    { slot: 0, solid: slab(body, 0, base!) },
    { slot: 1, solid: slab(textAt, base!, top) },
    ...accents,
  ]) }];

  if (desk) {
    const thick = (framed ? top : base!) + 2 * FIT;
    const length = Math.min(w * 0.55, 140);
    const deep = Math.max(34, Math.min(60, h * 0.55));
    const tall = SLOT_DEPTH + 3;
    const foot = roundRect(kit, length, deep, 6);
    const stand = slab(foot, 0, tall - 1)
      .add(slab(grow(foot, -1), tall - 1, tall))
      .subtract(kit.Manifold.cube([length + 20, thick, SLOT_DEPTH + 1], true).translate(0, 0, tall - SLOT_DEPTH / 2 + 0.5));
    pieces.push({ id: 'stand', parts: [{ slot: 0, solid: stand }] });
  }
  return pieces;
}

export const sign: Product = {
  id: 'sign',
  styles: ['arch', 'plaque', 'soft', 'banner'],
  twoLines: true,
  sizes: [
    { id: 'width', min: 80, max: 250, step: 5, value: 160 },
    { id: 'height', min: 10, max: 60, step: 1, value: 26 },
    { id: 'base', min: 2, max: 6, step: 0.2, value: 3 },
    { id: 'relief', min: 0.8, max: 4, step: 0.2, value: 1.6 },
  ],
  options: [
    { id: 'frame', values: ['yes', 'no'], value: 'yes' },
    { id: 'mount', values: ['flat', 'holes', 'desk'], value: 'flat' },
    { id: 'motif', values: ['heart', 'star', 'moon', 'paw', 'none'], value: 'heart', styles: ['arch'] },
  ],
  slots: [
    { id: 'base', color: '#f5ede0' },
    { id: 'text', color: '#2f4b3c' },
    { id: 'accent', color: '#c8734f' },
  ],
  uses: () => [0, 1, 2],
  build,
};
