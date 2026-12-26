import opentype, { type Font } from 'opentype.js';
import { DesignError, type Kit, type Shape, type TextShape, type Wasm } from './types';
import { polygon } from './memory';
import { grow } from './shapes';

/** All of them under the SIL Open Font License 1.1 (see THIRD_PARTY.md). The files are in ./fonts, unchanged. */
export const FONTS = [
  { id: 'lilita', name: 'Lilita One', file: 'LilitaOne-Regular.ttf' },
  { id: 'pacifico', name: 'Pacifico', file: 'Pacifico-Regular.ttf' },
  { id: 'poppins', name: 'Poppins', file: 'Poppins-ExtraBold.ttf' },
  { id: 'righteous', name: 'Righteous', file: 'Righteous-Regular.ttf' },
  { id: 'alfa', name: 'Alfa Slab One', file: 'AlfaSlabOne-Regular.ttf' },
] as const;
export type FontId = (typeof FONTS)[number]['id'];

export const parseFont = (bytes: ArrayBuffer): Font => opentype.parse(bytes);

/** Accents typed as separate marks become one character, and runs of spaces become one. */
export const tidy = (text: string): string => text.normalize('NFC').replace(/\s+/g, ' ').trim();

/** The characters the font cannot draw, once each. */
export function missing(font: Font, text: string): string[] {
  // By what people see as one character, so an emoji made of several pieces is reported whole.
  const seen = [...new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text)].map((s) => s.segment);
  return [...new Set(seen.filter((g) => [...g].some((c) => c !== ' ' && font.charToGlyphIndex(c) <= 0)))];
}

const STEPS = 7;
type Point = [number, number];

/** The outlines of one glyph, counter-clockwise outside and clockwise inside. */
function contours(commands: { type: string; x?: number; y?: number; x1?: number; y1?: number; x2?: number; y2?: number }[]): Point[][] {
  const out: Point[][] = [];
  let ring: Point[] = [];
  let last: Point = [0, 0];
  const push = (x: number, y: number) => {
    // Fonts have y up and opentype.js has it down.
    const before = ring[ring.length - 1];
    if (!before || Math.hypot(before[0] - x, before[1] + y) > 1e-6) ring.push([x, -y]);
    last = [x, y];
  };
  for (const c of commands) {
    if (c.type === 'M') {
      if (ring.length > 2) out.push(ring);
      ring = [];
      push(c.x!, c.y!);
    } else if (c.type === 'L') push(c.x!, c.y!);
    else if (c.type === 'Q') {
      const [x0, y0] = last;
      for (let i = 1; i <= STEPS; i++) {
        const t = i / STEPS, u = 1 - t;
        push(u * u * x0 + 2 * u * t * c.x1! + t * t * c.x!, u * u * y0 + 2 * u * t * c.y1! + t * t * c.y!);
      }
    } else if (c.type === 'C') {
      const [x0, y0] = last;
      for (let i = 1; i <= STEPS; i++) {
        const t = i / STEPS, u = 1 - t;
        push(
          u ** 3 * x0 + 3 * u * u * t * c.x1! + 3 * u * t * t * c.x2! + t ** 3 * c.x!,
          u ** 3 * y0 + 3 * u * u * t * c.y1! + 3 * u * t * t * c.y2! + t ** 3 * c.y!,
        );
      }
    } else if (c.type === 'Z') {
      if (ring.length > 2) out.push(ring);
      ring = [];
    }
  }
  if (ring.length > 2) out.push(ring);
  const twice = out.reduce((sum, r) => sum + r.reduce((s, [x, y], i) => {
    const [x2, y2] = r[(i + 1) % r.length]!;
    return s + x * y2 - x2 * y;
  }, 0), 0);
  return twice < 0 ? out.map((r) => r.reverse()) : out;
}

/**
 * How much the strokes have to be thickened per side to be at least 1.2 mm wide, by height of the
 * capital letters. Measured on every letter of each font; tests/studio checks it again on real names.
 */
const BOLD = { minCap: 5, from: 9, most: 0.2 };
const SCRIPT = { minCap: 7, from: 16, most: 0.3 };

export function makeKit(wasm: Wasm, font: Font): Kit {
  const { Manifold, CrossSection } = wasm;
  // Height of the capital letters, as a fraction of the font size.
  const h = font.charToGlyph('H').getBoundingBox();
  const capRatio = (h.y2 - h.y1) / font.unitsPerEm;
  const joined = font.getEnglishName('fontFamily').startsWith('Pacifico');
  const limits = joined ? SCRIPT : BOLD;

  const draw = (line: string, cap: number, extra: number): Shape => {
    const by = Math.max(0, (limits.most * (limits.from - cap)) / (limits.from - limits.minCap));
    const glyphs = font.getPaths(line, 0, 0, cap / capRatio).map((p) => contours(p.commands as never)).filter((c) => c.length);
    if (glyphs.length === 0) throw new DesignError('empty');
    // What a stroke gains is given back as space between letters, except where they join up.
    const s = CrossSection.union(glyphs.map((c, i) => polygon(CrossSection, c).translate(joined ? 0 : i * (by * 2 + extra), 0))).simplify(0.01);
    return by > 0.01 ? grow(s, by).simplify(0.01) : s;
  };

  const text = (raw: string, cap: number, maxWidth: number, hardWidth = maxWidth, cutOut = false): TextShape => {
    const line = tidy(raw);
    if (line === '') throw new DesignError('empty');
    const lacking = missing(font, line);
    if (lacking.length) throw new DesignError('glyphs', lacking.join(' '));
    const widthOf = (s: Shape) => s.bounds().max[0] - s.bounds().min[0];
    const minCap = cutOut ? 12 : limits.minCap;
    let height = Math.max(cap, minCap);
    const extra = (h: number) => (cutOut ? Math.max(0, 1.2 - h * 0.05) : 0);
    let shape = draw(line, height, extra(height));
    for (let i = 0; i < 4 && widthOf(shape) > maxWidth && height > minCap; i++) {
      height = Math.max(minCap, height * (maxWidth / widthOf(shape)) * 0.995);
      shape = draw(line, height, extra(height));
    }
    if (widthOf(shape) > hardWidth) throw new DesignError('long');
    const b = shape.bounds();
    // Centred on the capital letters, so names with and without tails line up.
    const centred = shape.translate(-(b.min[0] + b.max[0]) / 2, -height / 2);
    return { shape: centred, cap: height, width: b.max[0] - b.min[0], height: b.max[1] - b.min[1] };
  };
  return { Manifold, CrossSection, text };
}
