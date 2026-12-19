import { clamp, roundedRect, type M, type Solid } from './shapes';

export interface BoxParams {
  /** Usable space inside the box, mm. */
  innerWidth: number;
  innerDepth: number;
  innerHeight: number;
  /** Wall thickness, mm. */
  wall: number;
  /** Floor thickness, mm. The lid plate uses the same thickness. */
  floor: number;
  /** Outer corner radius, mm. 0 = square corners. */
  radius: number;
  /** Gap between the lid lip and the inside of the wall, per side, mm. */
  clearance: number;
  /** How far the lid lip reaches into the box, mm. */
  lipHeight: number;
}

export const BOX_LIMITS = {
  inner: [5, 400],
  wall: [0.8, 10],
  floor: [0.6, 10],
  clearance: [0, 1],
  lip: [1, 30],
} as const;

/** Brings every value into a printable range so the geometry is always valid. */
export function normalizeBox(p: BoxParams): BoxParams {
  const innerWidth = clamp(p.innerWidth, ...BOX_LIMITS.inner);
  const innerDepth = clamp(p.innerDepth, ...BOX_LIMITS.inner);
  const innerHeight = clamp(p.innerHeight, ...BOX_LIMITS.inner);
  const wall = clamp(p.wall, ...BOX_LIMITS.wall);
  const floor = clamp(p.floor, ...BOX_LIMITS.floor);
  const outerShort = Math.min(innerWidth, innerDepth) + 2 * wall;
  return {
    innerWidth,
    innerDepth,
    innerHeight,
    wall,
    floor,
    radius: clamp(p.radius, 0, outerShort / 2),
    clearance: clamp(p.clearance, ...BOX_LIMITS.clearance),
    lipHeight: clamp(p.lipHeight, BOX_LIMITS.lip[0], Math.min(BOX_LIMITS.lip[1], innerHeight)),
  };
}

export interface BoxSize {
  outerWidth: number;
  outerDepth: number;
  bodyHeight: number;
  lidHeight: number;
  /** Height of the closed box. */
  closedHeight: number;
}

export function boxSize(raw: BoxParams): BoxSize {
  const p = normalizeBox(raw);
  return {
    outerWidth: p.innerWidth + 2 * p.wall,
    outerDepth: p.innerDepth + 2 * p.wall,
    bodyHeight: p.innerHeight + p.floor,
    lidHeight: p.floor + p.lipHeight,
    closedHeight: p.innerHeight + 2 * p.floor,
  };
}

/** Open-top body, floor on the bed. Prints without supports. */
export function buildBoxBody(Manifold: M, raw: BoxParams): Solid {
  const p = normalizeBox(raw);
  const s = boxSize(p);
  const outer = Manifold.extrude(roundedRect(s.outerWidth, s.outerDepth, p.radius), s.bodyHeight);
  const cavity = Manifold.extrude(
    roundedRect(p.innerWidth, p.innerDepth, Math.max(0, p.radius - p.wall)),
    p.innerHeight + 1,
  ).translate(0, 0, p.floor);
  return outer.subtract(cavity);
}

/**
 * Lid printed upside down: flat plate on the bed and the lip pointing up,
 * so it also prints without supports.
 */
export function buildBoxLid(Manifold: M, raw: BoxParams): Solid {
  const p = normalizeBox(raw);
  const s = boxSize(p);
  const plate = Manifold.extrude(roundedRect(s.outerWidth, s.outerDepth, p.radius), p.floor);
  const lipW = p.innerWidth - 2 * p.clearance;
  const lipD = p.innerDepth - 2 * p.clearance;
  const lipR = Math.max(0, p.radius - p.wall - p.clearance);
  let lip = Manifold.extrude(roundedRect(lipW, lipD, lipR), p.lipHeight);
  // Hollow lip when there is room for it; a small lid keeps a solid plug.
  const holeW = lipW - 2 * p.wall;
  const holeD = lipD - 2 * p.wall;
  if (holeW >= 2 && holeD >= 2) {
    const hole = Manifold.extrude(roundedRect(holeW, holeD, Math.max(0, lipR - p.wall)), p.lipHeight + 2)
      .translate(0, 0, -1);
    lip = lip.subtract(hole);
  }
  return plate.add(lip.translate(0, 0, p.floor));
}

/** Body and lid side by side on the bed, 5 mm apart, ready to print together. */
export function buildBoxPlate(Manifold: M, raw: BoxParams): Solid {
  const s = boxSize(raw);
  const shift = s.outerWidth / 2 + 2.5;
  return Manifold.union(
    buildBoxBody(Manifold, raw).translate(-shift, 0, 0),
    buildBoxLid(Manifold, raw).translate(shift, 0, 0),
  );
}

export const DEFAULT_BOX: BoxParams = {
  innerWidth: 80,
  innerDepth: 50,
  innerHeight: 30,
  wall: 1.6,
  floor: 1.2,
  radius: 4,
  clearance: 0.2,
  lipHeight: 5,
};
