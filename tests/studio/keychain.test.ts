import { expect, it } from 'vitest';
import { initial } from '../../src/studio/design';
import { build } from '../../src/studio/engine';
import { FONTS, missing } from '../../src/studio/fonts';
import { RING_WALL } from '../../src/studio/products/keychain';
import { DesignError } from '../../src/studio/types';
import { checkProduct } from './geometry';
import { fonts, kernel } from './helpers';

checkProduct('keychain');

it('the ring has the hole that was asked for and enough plastic around it', async () => {
  const wasm = await kernel();
  for (const style of ['outline', 'sticker', 'capsule', 'ticket']) {
    const d = { ...initial('keychain', 'Sofia'), style };
    const [piece] = build(wasm, fonts().lilita!, d);
    const base = new wasm.CrossSection(piece!.parts[0]!.outline.map((r) => Array.from({ length: r.length / 2 }, (_, i) => [r[2 * i]!, r[2 * i + 1]!] as [number, number])));
    const rings = base.toPolygons();
    expect(rings).toHaveLength(2);
    const area = (r: [number, number][]) => Math.abs(r.reduce((s, [x, y], i) => s + x * r[(i + 1) % r.length]![1] - r[(i + 1) % r.length]![0] * y, 0) / 2);
    const [hole, outer] = [...rings].sort((a, b) => area(a as never) - area(b as never)) as [number, number][][];
    expect(area(hole!)).toBeCloseTo(Math.PI * 2.5 ** 2, 0);
    const near = Math.min(...hole!.flatMap(([x, y]) => outer!.map(([a, b]) => Math.hypot(x - a, y - b))));
    expect(near, style).toBeGreaterThan(Math.min(RING_WALL, 1.6) - 0.05);
  }
});

it('knows what a font cannot draw', () => {
  const F = fonts();
  expect(missing(F.lilita!, 'Íñigo ü')).toEqual([]);
  expect(missing(F.lilita!, 'Ana 😀 👩‍🚀')).toEqual(['😀', '👩‍🚀']);
  // Spanish, German, French, Portuguese and English.
  const letters = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZabcdefghijklmnñopqrstuvwxyz0123456789ÁÉÍÓÚÜáéíóúüÄÖäößÇçÀÈàèÊêÔôÃãÕõËë&\'-.!';
  for (const f of FONTS) expect(missing(F[f.id]!, letters), f.id).toEqual([]);
});

it('says why a name cannot be made', async () => {
  const wasm = await kernel();
  const F = fonts();
  const problem = (text: string, size = {}) => {
    try {
      const d = initial('keychain', text);
      build(wasm, F.lilita!, { ...d, size: { ...d.size, ...size } });
      return 'none';
    } catch (e) {
      return e instanceof DesignError ? `${e.problem} ${e.detail}`.trim() : String(e);
    }
  };
  expect(problem('   ')).toBe('empty');
  expect(problem('Leo 🚀')).toBe('glyphs 🚀');
  expect(problem('M'.repeat(80))).toBe('long');
  expect(problem('Maximiliana Bartholomew J')).toBe('none');
});
