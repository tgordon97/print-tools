import type { Font } from 'opentype.js';
import { initial, normalize } from '../../src/studio/design';
import { pieces } from '../../src/studio/engine';
import { scoped, track } from '../../src/studio/memory';
import { makeKit } from '../../src/studio/fonts';
import { MIN_WALL, thinnest } from '../../src/studio/shapes';
import type { Design, Product, Wasm } from '../../src/studio/types';

export const NAMES = ['Íñigo', 'Zoë', 'I', 'Müller', 'Sofia', 'Maximiliana Bartholomew J', 'Ana & Leo'];

/** Every style with every option that applies to it. */
export const variants = (p: Product): Design[] =>
  p.styles.flatMap((style) => {
    let list: Design[] = [{ ...initial(p.id), style }];
    for (const o of p.options.filter((q) => !q.styles || q.styles.includes(style))) {
      list = list.flatMap((d) => o.values.map((v) => ({ ...d, option: { ...d.option, [o.id]: v } })));
    }
    return list;
  });


/** Everything that is wrong with a design, in words. Empty = good. */
export function problems(wasm: Wasm, font: Font, input: Design): string[] {
  const d = normalize(input);
  track(wasm);
  return scoped(() => {
    const out: string[] = [];
    let list;
    try {
      list = pieces(makeKit(wasm, font), d);
    } catch (e) {
      return [String(e)];
    }
    for (const piece of list) {
      const whole = wasm.Manifold.union(piece.parts.map((x) => x.solid));
      if (whole.status() !== 'NoError') out.push(`${piece.id}: ${whole.status()}`);
      const bodies = whole.decompose().length;
      if (bodies !== 1) out.push(`${piece.id}: ${bodies} loose bodies`);
      for (let i = 0; i < piece.parts.length; i++) {
        for (let j = 0; j < i; j++) {
          const v = piece.parts[i]!.solid.intersect(piece.parts[j]!.solid).volume();
          if (v > 0.01) out.push(`${piece.id}: colors ${i} and ${j} overlap ${v.toFixed(2)} mm³`);
        }
      }
      for (const part of piece.parts) {
        const b = part.solid.boundingBox();
        for (const f of [0.2, 0.8]) {
          const thin = thinnest(part.solid.slice(b.min[2] + (b.max[2] - b.min[2]) * f));
          if (thin > 0.6) out.push(`${piece.id} slot ${part.slot}: ${thin.toFixed(2)} mm² thinner than ${MIN_WALL}`);
        }
      }
      // Every layer must rest on the one below: nothing starts in the air.
      const b = whole.boundingBox();
      let below = whole.slice(b.min[2] + 0.1);
      for (let z = b.min[2] + 0.3; z < b.max[2]; z += 0.2) {
        const now = whole.slice(z);
        const air = now.subtract(below.offset(0.25, 'Round', 2, 16)).area();
        if (air > 0.05) out.push(`${piece.id}: ${air.toFixed(2)} mm² in the air at ${z.toFixed(1)}`);
        below = now;
      }
    }
    return out;
  });
}
