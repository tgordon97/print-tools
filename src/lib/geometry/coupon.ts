import { CIRCLE_SEGMENTS, clamp, roundedRect, type M, type Solid } from './shapes';

export interface CouponParams {
  /** Nominal pin diameter, mm. */
  pinDiameter: number;
  /** Plate thickness, mm. */
  thickness: number;
  /** Diametral clearance of the first hole, mm (hole diameter − pin diameter). */
  firstClearance: number;
  /** Clearance added from one hole to the next, mm. */
  step: number;
  /** Number of holes. */
  count: number;
}

export const COUPON_LIMITS = {
  pin: [2, 30],
  thickness: [2, 20],
  first: [0, 1],
  step: [0.01, 0.5],
  count: [2, 12],
} as const;

export function normalizeCoupon(p: CouponParams): CouponParams {
  return {
    pinDiameter: clamp(p.pinDiameter, ...COUPON_LIMITS.pin),
    thickness: clamp(p.thickness, ...COUPON_LIMITS.thickness),
    firstClearance: clamp(p.firstClearance, ...COUPON_LIMITS.first),
    step: clamp(p.step, ...COUPON_LIMITS.step),
    count: Math.round(clamp(p.count, ...COUPON_LIMITS.count)),
  };
}

/** Diametral clearance of each hole, rounded to 0.01 mm so the label matches the hole. */
export function clearances(raw: CouponParams): number[] {
  const p = normalizeCoupon(raw);
  return Array.from({ length: p.count }, (_, i) => Math.round((p.firstClearance + i * p.step) * 100) / 100);
}

const CHAMFER = 0.4;
const DIGIT_HEIGHT = 4;
const DIGIT_WIDTH = 2.2;
const STROKE = 0.6;
const DIGIT_GAP = 0.7;
const DOT = 0.7;
const ENGRAVE_DEPTH = 0.6;
const EDGE = 3;
const LABEL_BAND = DIGIT_HEIGHT + 2.5;

export interface CouponLayout {
  length: number;
  width: number;
  pitch: number;
  /** X of each hole centre and Y of the hole row, from the plate centre. */
  holeX: number[];
  holeY: number;
  labelY: number;
}

export function couponLayout(raw: CouponParams): CouponLayout {
  const p = normalizeCoupon(raw);
  const all = clearances(p);
  const maxHole = p.pinDiameter + all[all.length - 1]!;
  const labelWidth = 3 * DIGIT_WIDTH + 3 * DIGIT_GAP + DOT;
  const pitch = Math.max(maxHole + EDGE, labelWidth + 2);
  const length = p.count * pitch + EDGE;
  const width = maxHole + 2 * EDGE + LABEL_BAND;
  return {
    length,
    width,
    pitch,
    holeX: all.map((_, i) => -length / 2 + EDGE / 2 + pitch / 2 + i * pitch),
    holeY: width / 2 - EDGE - maxHole / 2,
    labelY: -width / 2 + 1.5,
  };
}

/*  Seven-segment digits:   aaa
                           f   b
                            ggg
                           e   c
                            ddd   */
const SEGMENTS: Record<string, string> = {
  '0': 'abcdef', '1': 'bc', '2': 'abged', '3': 'abgcd', '4': 'fgbc',
  '5': 'afgcd', '6': 'afgedc', '7': 'abc', '8': 'abcdefg', '9': 'abcdfg',
};

/** Boxes [x, y, w, h] of one digit, origin at its bottom-left corner. */
function digitBoxes(ch: string): [number, number, number, number][] {
  const W = DIGIT_WIDTH, H = DIGIT_HEIGHT, S = STROKE, half = (H - S) / 2;
  const seg: Record<string, [number, number, number, number]> = {
    a: [0, H - S, W, S],
    g: [0, half, W, S],
    d: [0, 0, W, S],
    f: [0, half, S, half + S],
    b: [W - S, half, S, half + S],
    e: [0, 0, S, half + S],
    c: [W - S, 0, S, half + S],
  };
  return [...(SEGMENTS[ch] ?? '')].map((k) => seg[k]!);
}

/** Solid of a label such as "0.15", starting at x = 0, y = 0, from z = 0 up to `depth`. */
function labelSolid(Manifold: M, text: string, depth: number): { solid: Solid; width: number } {
  const parts: Solid[] = [];
  let x = 0;
  for (const ch of text) {
    if (ch === '.') {
      parts.push(Manifold.cube([DOT, DOT, depth]).translate(x, 0, 0));
      x += DOT + DIGIT_GAP;
    } else {
      for (const [bx, by, bw, bh] of digitBoxes(ch)) {
        parts.push(Manifold.cube([bw, bh, depth]).translate(x + bx, by, 0));
      }
      x += DIGIT_WIDTH + DIGIT_GAP;
    }
  }
  return { solid: Manifold.union(parts), width: x - DIGIT_GAP };
}

/** Through-hole with a small chamfer on both faces, so elephant foot does not bias the fit. */
function holeCutter(Manifold: M, diameter: number, thickness: number): Solid {
  const r = diameter / 2;
  const c = Math.min(CHAMFER, thickness / 4);
  return Manifold.union([
    Manifold.cylinder(thickness + 2, r, r, CIRCLE_SEGMENTS).translate(0, 0, -1),
    Manifold.cylinder(c, r + c, r, CIRCLE_SEGMENTS),
    Manifold.cylinder(c, r, r + c, CIRCLE_SEGMENTS).translate(0, 0, thickness - c),
  ]);
}

/** Plate with one hole per clearance and the clearance engraved under each hole. */
export function buildCouponPlate(Manifold: M, raw: CouponParams): Solid {
  const p = normalizeCoupon(raw);
  const layout = couponLayout(p);
  const all = clearances(p);
  let plate = Manifold.extrude(roundedRect(layout.length, layout.width, 2), p.thickness);
  const cutters: Solid[] = [];
  all.forEach((clearance, i) => {
    const x = layout.holeX[i]!;
    cutters.push(holeCutter(Manifold, p.pinDiameter + clearance, p.thickness).translate(x, layout.holeY, 0));
    const label = labelSolid(Manifold, clearance.toFixed(2), ENGRAVE_DEPTH + 1);
    cutters.push(label.solid.translate(x - label.width / 2, layout.labelY, p.thickness - ENGRAVE_DEPTH));
  });
  plate = plate.subtract(Manifold.union(cutters));
  return plate;
}

export interface PinSize {
  flangeDiameter: number;
  flangeHeight: number;
  height: number;
}

export function pinSize(raw: CouponParams): PinSize {
  const p = normalizeCoupon(raw);
  return { flangeDiameter: p.pinDiameter + 8, flangeHeight: 2, height: 2 + p.thickness + 8 };
}

/** Test pin standing on a flange that doubles as a grip. Tip chamfered for easy entry. */
export function buildCouponPin(Manifold: M, raw: CouponParams): Solid {
  const p = normalizeCoupon(raw);
  const s = pinSize(p);
  const r = p.pinDiameter / 2;
  const tip = Math.min(0.6, r / 2);
  const shaft = s.height - s.flangeHeight - tip;
  return Manifold.union([
    Manifold.cylinder(s.flangeHeight, s.flangeDiameter / 2, s.flangeDiameter / 2, CIRCLE_SEGMENTS),
    Manifold.cylinder(shaft, r, r, CIRCLE_SEGMENTS).translate(0, 0, s.flangeHeight),
    Manifold.cylinder(tip, r, r - tip, CIRCLE_SEGMENTS).translate(0, 0, s.flangeHeight + shaft),
  ]);
}

/** Plate and pin together on the bed, 5 mm apart. */
export function buildCouponSet(Manifold: M, raw: CouponParams): Solid {
  const layout = couponLayout(raw);
  const s = pinSize(raw);
  return Manifold.union(
    buildCouponPlate(Manifold, raw),
    buildCouponPin(Manifold, raw).translate(0, -layout.width / 2 - 5 - s.flangeDiameter / 2, 0),
  );
}

export const DEFAULT_COUPON: CouponParams = {
  pinDiameter: 8,
  thickness: 5,
  firstClearance: 0.1,
  step: 0.05,
  count: 6,
};
