import { mkdirSync, writeFileSync } from 'node:fs';
import { it } from 'vitest';
import { initial, normalize } from '../../src/studio/design';
import { build } from '../../src/studio/engine';
import { colorsOf, plateFile, singleFile, type Made } from '../../src/studio/files';
import { arrange } from '../../src/studio/plates';
import { PRODUCTS } from '../../src/studio/products';
import { write3mf } from '../../src/studio/threemf';
import type { Design } from '../../src/studio/types';
import { variants } from './checks';
import { fonts, kernel } from './helpers';

/** Not a test: writes the files that scripts/slice.mjs runs through the slicer. Run with SAMPLES=1. */
it.runIf(process.env.SAMPLES)('write sample files', async () => {
  const wasm = await kernel();
  const F = fonts();
  const out = '.studio-out/3mf';
  mkdirSync(out, { recursive: true });
  const make = (d: Design, name: string): Made[] => {
    const n = normalize(d);
    return build(wasm, F[n.font]!, n).map((piece) => ({ piece, colors: n.colors, name }));
  };
  const ids = Object.keys(F);
  let k = 0;
  const names = ['Íñigo', 'Sofia', 'Zoë', 'Maximiliana Bartholomew J', 'I'];
  for (const p of PRODUCTS) {
    for (const v of variants(p)) {
      const text = names[k % names.length]!;
      const d = { ...v, text, font: ids[k++ % ids.length]!, text2: k % 2 ? 'Est. 2026' : '' };
      const file = [p.id, v.style, ...Object.values(v.option)].join('_');
      try {
        writeFileSync(`${out}/${file}.3mf`, singleFile(make(d, text), text, { w: 256, h: 256 }).bytes);
      } catch {
        writeFileSync(`${out}/${file}.3mf`, singleFile(make({ ...d, text: 'Zoë' }, 'Zoë'), 'Zoë', { w: 256, h: 256 }).bytes);
      }
    }
  }
  const people = ['Íñigo', 'Zoë', 'Sofia', 'Leo', 'Müller', 'Ana', 'Bruno', 'Chloé'];
  for (const [w, count] of [[256, 40], [220, 30], [180, 20]] as const) {
    const made: Made[] = [];
    for (let i = 0; i < count; i++) {
      const p = PRODUCTS[i % 10 === 0 ? 1 : 0]!;
      const d = initial(p.id, people[i % people.length]);
      d.style = p.styles[i % p.styles.length]!;
      d.font = ids[i % ids.length]!;
      if (i % 3 === 0) d.colors = ['#c8734f', '#f7f3e8', '#1f3a5f'];
      if (w === 180) d.size.width = 150;
      made.push(...make(d, d.text));
    }
    if (w === 256) made.push(...make({ ...initial('lamp', 'Luna') }, 'Luna'));
    arrange({ w, h: w }, made.map((m, id) => ({ id, w: m.piece.size[0], h: m.piece.size[1], colors: colorsOf(m) }))).forEach((plate, i) => {
      writeFileSync(`${out}/plate-${w}-${i + 1}.3mf`, write3mf(plateFile(plate, made, `Plate ${i + 1}`)));
    });
  }
}, 100_000);
