import { beforeAll, describe, expect, it } from 'vitest';
import Module from 'manifold-3d';
import { boxSize, buildBoxBody, buildBoxLid, buildBoxPlate, DEFAULT_BOX, normalizeBox, type BoxParams } from '../src/lib/geometry/box';
import { polygonArea, roundedRect, type M, type Solid } from '../src/lib/geometry/shapes';
import { inspectBinaryStl, meshToBinaryStl } from '../src/lib/geometry/stl';

let Manifold: M;
beforeAll(async () => {
  const wasm = await Module();
  wasm.setup();
  Manifold = wasm.Manifold;
});

const square: BoxParams = { ...DEFAULT_BOX, radius: 0 };
const cases: [string, BoxParams][] = [
  ['default', DEFAULT_BOX],
  ['square corners', square],
  ['tiny', { innerWidth: 5, innerDepth: 5, innerHeight: 5, wall: 0.8, floor: 0.6, radius: 0, clearance: 0.1, lipHeight: 1 }],
  ['huge', { innerWidth: 400, innerDepth: 300, innerHeight: 200, wall: 4, floor: 3, radius: 20, clearance: 0.4, lipHeight: 15 }],
  ['fully round ends', { ...DEFAULT_BOX, innerWidth: 60, innerDepth: 20, radius: 999 }],
  ['thick wall, thin box', { ...DEFAULT_BOX, innerWidth: 6, innerDepth: 6, wall: 3, radius: 2 }],
  ['out-of-range input', { innerWidth: -4, innerDepth: Number.NaN, innerHeight: 1e9, wall: 0, floor: 99, radius: -3, clearance: 7, lipHeight: 0 }],
];

function check(solid: Solid, size: [number, number, number]) {
  expect(solid.status()).toBe('NoError');
  expect(solid.isEmpty()).toBe(false);
  expect(solid.volume()).toBeGreaterThan(0);
  const stl = inspectBinaryStl(meshToBinaryStl(solid.getMesh()));
  expect(stl.watertight).toBe(true);
  expect(stl.volume).toBeCloseTo(solid.volume(), 0);
  for (let i = 0; i < 3; i++) expect(stl.max[i]! - stl.min[i]!).toBeCloseTo(size[i]!, 3);
  expect(stl.min[2]).toBeCloseTo(0, 5); // sits on the bed
  return stl;
}

describe('box generator', () => {
  for (const [name, params] of cases) {
    it(`${name}: body and lid are closed meshes with the requested size`, () => {
      const s = boxSize(params);
      const body = buildBoxBody(Manifold, params);
      const lid = buildBoxLid(Manifold, params);
      check(body, [s.outerWidth, s.outerDepth, s.bodyHeight]);
      check(lid, [s.outerWidth, s.outerDepth, s.lidHeight]);
      expect(body.genus()).toBe(0);
      const plate = buildBoxPlate(Manifold, params);
      check(plate, [s.outerWidth * 2 + 5, s.outerDepth, Math.max(s.bodyHeight, s.lidHeight)]);
      expect(plate.volume()).toBeCloseTo(body.volume() + lid.volume(), 3);
    });
  }

  it('square body volume matches the hand calculation', () => {
    // outer 83.2 × 53.2 = 4 426.24 ; × 31.2 = 138 098.688 ; cavity 80 × 50 × 30 = 120 000 → 18 098.688 mm³
    expect(buildBoxBody(Manifold, square).volume()).toBeCloseTo(18098.688, 2);
  });

  it('square lid volume matches the hand calculation', () => {
    // plate 83.2 × 53.2 × 1.2 = 5 311.488
    // lip   79.6 × 49.6 × 5 − 76.4 × 46.4 × 5 = 19 740.8 − 17 724.8 = 2 016
    expect(buildBoxLid(Manifold, square).volume()).toBeCloseTo(7327.488, 2);
  });

  it('rounded body volume matches the faceted cross-sections', () => {
    const p = DEFAULT_BOX;
    const outer = polygonArea(roundedRect(83.2, 53.2, 4)) * 31.2;
    const cavity = polygonArea(roundedRect(80, 50, 4 - 1.6)) * 30;
    expect(buildBoxBody(Manifold, p).volume()).toBeCloseTo(outer - cavity, 1);
  });

  it('the lid lip fits inside the body with the requested clearance on every side', () => {
    const p = normalizeBox(DEFAULT_BOX);
    const lid = buildBoxLid(Manifold, p);
    // Slice of the lid above the plate = the lip only.
    const lip = lid.subtract(Manifold.cube([1000, 1000, p.floor], false).translate(-500, -500, 0));
    const box = lip.boundingBox();
    expect(box.max[0]! - box.min[0]!).toBeCloseTo(p.innerWidth - 2 * p.clearance, 4);
    expect(box.max[1]! - box.min[1]!).toBeCloseTo(p.innerDepth - 2 * p.clearance, 4);
    // Closed box: lid flipped onto the body must not intersect it.
    const body = buildBoxBody(Manifold, p);
    const flipped = lid.rotate(180, 0, 0).translate(0, 0, p.innerHeight + 2 * p.floor);
    expect(body.intersect(flipped).volume()).toBeLessThan(1e-6);
  });

  it('normalizeBox clamps everything into a printable range', () => {
    const p = normalizeBox({ innerWidth: -4, innerDepth: Number.NaN, innerHeight: 1e9, wall: 0, floor: 99, radius: -3, clearance: 7, lipHeight: 0 });
    expect(p).toEqual({ innerWidth: 5, innerDepth: 5, innerHeight: 400, wall: 0.8, floor: 10, radius: 0, clearance: 1, lipHeight: 1 });
  });
});
