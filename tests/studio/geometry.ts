import type { Font } from 'opentype.js';
import { beforeAll, describe, expect, it } from 'vitest';
import { inspectBinaryStl, meshToBinaryStl } from '../../src/lib/geometry/stl';
import { initial, normalize } from '../../src/studio/design';
import { build } from '../../src/studio/engine';
import { FONTS } from '../../src/studio/fonts';
import { product } from '../../src/studio/products';
import type { Design, ProductId, Wasm } from '../../src/studio/types';
import { NAMES, problems, variants } from './checks';
import { fonts, kernel } from './helpers';

/** The same checks for every product, so a new one only needs a file with one line. */
export function checkProduct(id: ProductId, styles?: string[]): void {
  const p = product(id);
  describe(`${id} ${styles ?? ''}`, () => {
    let wasm: Wasm;
    let F: Record<string, Font>;
    beforeAll(async () => {
      wasm = await kernel();
      F = fonts();
    });
    const wrong = (d: Design) => problems(wasm, F[d.font]!, d).map((x) => `${d.style} ${Object.values(d.option)} ${d.font} ${d.text}: ${x}`);

    it('is one solid piece per object, thick enough, with nothing in the air', () => {
      const bad: string[] = [];
      let n = 0;
      for (const v of variants(p).filter((x) => !styles || styles.includes(x.style))) {
        for (const text of NAMES.slice(n % 2, 7).filter((_, i) => i % 2 === 0)) {
          const d = { ...v, text, font: FONTS[n++ % FONTS.length]!.id, text2: p.twoLines && n % 2 ? 'Est. 2026' : '' };
          // Too long for its width is an answer, not a mistake.
          bad.push(...wrong(d).filter((x) => !/: Error: long$/.test(x)));
        }
      }
      expect(bad).toEqual([]);
    }, 300_000);

    it('holds at the ends of every size', () => {
      const bad: string[] = [];
      for (const style of styles ?? p.styles) {
        for (const f of p.sizes) for (const value of [f.min, f.max]) {
          const d = initial(id, 'Zoë');
          bad.push(...wrong({ ...d, style, size: { ...d.size, [f.id]: value } }).map((x) => `${f.id}=${value} ${x}`));
        }
      }
      expect(bad).toEqual([]);
    }, 300_000);

    it('gives closed meshes that rest on the bed', () => {
      for (const style of styles ?? p.styles) {
        for (const piece of build(wasm, F.lilita!, normalize({ ...initial(id, 'Íñigo'), style }))) {
          const all = piece.parts.map((x) => inspectBinaryStl(meshToBinaryStl(x)));
          for (const s of all) {
            expect(s.watertight).toBe(true);
            expect(s.volume).toBeGreaterThan(0);
          }
          expect(Math.min(...all.map((s) => s.min[2]))).toBeCloseTo(0, 4);
          expect(Math.max(...all.map((s) => s.max[0]))).toBeCloseTo(piece.size[0] / 2, 3);
        }
      }
    });
  });
}
