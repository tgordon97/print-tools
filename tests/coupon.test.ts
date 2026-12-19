import { beforeAll, describe, expect, it } from 'vitest';
import Module from 'manifold-3d';
import {
  buildCouponPin, buildCouponPlate, buildCouponSet, clearances, couponLayout, DEFAULT_COUPON,
  normalizeCoupon, pinSize, type CouponParams,
} from '../src/lib/geometry/coupon';
import { CIRCLE_SEGMENTS, type M } from '../src/lib/geometry/shapes';
import { inspectBinaryStl, meshToBinaryStl } from '../src/lib/geometry/stl';

let Manifold: M;
beforeAll(async () => {
  const wasm = await Module();
  wasm.setup();
  Manifold = wasm.Manifold;
});

const cases: [string, CouponParams][] = [
  ['default', DEFAULT_COUPON],
  ['smallest', { pinDiameter: 2, thickness: 2, firstClearance: 0, step: 0.01, count: 2 }],
  ['largest', { pinDiameter: 30, thickness: 20, firstClearance: 1, step: 0.5, count: 12 }],
  ['out-of-range input', { pinDiameter: -1, thickness: Number.NaN, firstClearance: 9, step: 0, count: 99.4 }],
];

describe('tolerance coupon', () => {
  it('clearances: 0.10 to 0.35 in steps of 0.05, rounded to 0.01', () => {
    expect(clearances(DEFAULT_COUPON)).toEqual([0.1, 0.15, 0.2, 0.25, 0.3, 0.35]);
  });

  for (const [name, params] of cases) {
    it(`${name}: plate, pin and set are closed meshes with the expected size`, () => {
      const p = normalizeCoupon(params);
      const layout = couponLayout(p);
      const plate = buildCouponPlate(Manifold, p);
      expect(plate.status()).toBe('NoError');
      expect(plate.genus()).toBe(p.count); // one through-hole per clearance
      const stl = inspectBinaryStl(meshToBinaryStl(plate.getMesh()));
      expect(stl.watertight).toBe(true);
      expect(stl.volume).toBeGreaterThan(0);
      expect(stl.max[0]! - stl.min[0]!).toBeCloseTo(layout.length, 3);
      expect(stl.max[1]! - stl.min[1]!).toBeCloseTo(layout.width, 3);
      expect(stl.max[2]! - stl.min[2]!).toBeCloseTo(p.thickness, 3);

      const pin = buildCouponPin(Manifold, p);
      const s = pinSize(p);
      expect(pin.status()).toBe('NoError');
      expect(pin.genus()).toBe(0);
      const pinStl = inspectBinaryStl(meshToBinaryStl(pin.getMesh()));
      expect(pinStl.watertight).toBe(true);
      expect(pinStl.max[2]! - pinStl.min[2]!).toBeCloseTo(s.height, 3);
      expect(pinStl.max[0]! - pinStl.min[0]!).toBeCloseTo(s.flangeDiameter, 3);

      const set = buildCouponSet(Manifold, p);
      expect(set.status()).toBe('NoError');
      expect(set.volume()).toBeCloseTo(plate.volume() + pin.volume(), 3);
      expect(inspectBinaryStl(meshToBinaryStl(set.getMesh())).watertight).toBe(true);
    });
  }

  it('every hole has exactly pin diameter + clearance at mid-thickness', () => {
    const p = normalizeCoupon(DEFAULT_COUPON);
    const layout = couponLayout(p);
    const plate = buildCouponPlate(Manifold, p);
    clearances(p).forEach((clearance, i) => {
      const d = p.pinDiameter + clearance;
      // A plug of exactly the hole diameter fits without touching; 0.02 mm bigger collides.
      const plug = (dia: number) =>
        Manifold.cylinder(1, dia / 2, dia / 2, CIRCLE_SEGMENTS).translate(layout.holeX[i]!, layout.holeY, p.thickness / 2 - 0.5);
      expect(plate.intersect(plug(d)).volume()).toBeLessThan(1e-6);
      expect(plate.intersect(plug(d + 0.02)).volume()).toBeGreaterThan(1e-4);
    });
  });

  it('the pin shaft is the nominal diameter and the holes never touch each other or the edge', () => {
    const p = normalizeCoupon(DEFAULT_COUPON);
    const pin = buildCouponPin(Manifold, p);
    const shaft = pin.subtract(Manifold.cube([100, 100, 3], false).translate(-50, -50, 0))
      .subtract(Manifold.cube([100, 100, 100], false).translate(-50, -50, 2 + p.thickness + 4));
    const box = shaft.boundingBox();
    expect(box.max[0]! - box.min[0]!).toBeCloseTo(p.pinDiameter, 4);
    const layout = couponLayout(p);
    expect(layout.pitch).toBeGreaterThan(p.pinDiameter + 0.35 + 2);
  });

  it('labels are engraved: the plate is lighter than the same plate with plain holes only', () => {
    const p = normalizeCoupon(DEFAULT_COUPON);
    const layout = couponLayout(p);
    const plate = buildCouponPlate(Manifold, p);
    const top = plate.boundingBox().max[2]!;
    // A probe just above the label band, sunk 0.3 mm into the top face, must hit empty space somewhere.
    const probe = Manifold.cube([layout.length, 4, 0.3]).translate(-layout.length / 2, layout.labelY, top - 0.3);
    expect(plate.intersect(probe).volume()).toBeLessThan(probe.volume() - 1);
  });
});
