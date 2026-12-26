import type { Font } from 'opentype.js';
import { normalize } from '../../src/studio/design';
import { pieces } from '../../src/studio/engine';
import { makeKit } from '../../src/studio/fonts';
import { scoped, track } from '../../src/studio/memory';
import type { Design, Wasm } from '../../src/studio/types';

/** The design seen from above, in its colors, as an SVG. Only to look at it. */
export function topView(wasm: Wasm, font: Font, input: Design, caption: string): string {
  const d = normalize(input);
  track(wasm);
  return scoped(() => {
    let y = 0;
    let width = 0;
    const out: string[] = [];
    for (const piece of pieces(makeKit(wasm, font), d)) {
      const boxes = piece.parts.map((p) => p.solid.boundingBox());
      const x0 = Math.min(...boxes.map((b) => b.min[0]));
      const x1 = Math.max(...boxes.map((b) => b.max[0]));
      const y0 = Math.min(...boxes.map((b) => b.min[1]));
      const y1 = Math.max(...boxes.map((b) => b.max[1]));
      const order = piece.parts.map((p, i) => ({ p, z: boxes[i]!.max[2] })).sort((a, b) => a.z - b.z);
      for (const { p, z } of order) {
        for (const cut of [p.solid.boundingBox().min[2] + 0.05, z - 0.05]) {
          const path = p.solid.slice(cut).toPolygons().map((r) => `M${r.map(([a, b]) => `${(a - x0).toFixed(2)} ${(y1 - b + y).toFixed(2)}`).join('L')}Z`).join('');
          out.push(`<path d="${path}" fill="${d.colors[p.slot]}" stroke="#0005" stroke-width=".25" fill-rule="evenodd"/>`);
        }
      }
      y += y1 - y0 + 5;
      width = Math.max(width, x1 - x0);
    }
    return `<figure><svg viewBox="-1 -1 ${width + 2} ${y + 1}">${out.join('')}</svg><figcaption>${caption}</figcaption></figure>`;
  });
}
