import { strFromU8, unzipSync } from 'fflate';
import type { Font } from 'opentype.js';
import { beforeAll, describe, expect, it } from 'vitest';
import { assemblyCsv, assemblyHtml, assemblyLines, batchZip, designFor, makeBatch, type ListLabels } from '../../src/studio/batch';
import { build } from '../../src/studio/engine';
import { colorsOf, singlePlates, type Made } from '../../src/studio/files';
import { initial } from '../../src/studio/design';
import { guessColumns, parseTable, toOrders, type Order } from '../../src/studio/orders';
import { arrange, BEDS, EDGE, GAP, MAX_COLORS, tower, type Bed, type Plate, type PlateItem } from '../../src/studio/plates';
import { PRODUCTS } from '../../src/studio/products';
import type { Wasm } from '../../src/studio/types';
import { fonts, kernel } from './helpers';

let wasm: Wasm;
let F: Record<string, Font>;
beforeAll(async () => {
  wasm = await kernel();
  F = fonts();
});
const L: ListLabels = { title: 'Assembly list', order: 'Order', name: 'Name', line2: 'Second line', product: 'Product', piece: 'Piece', plate: 'Plate', done: 'Done', names: {} };
const orders = (text: string): Order[] => {
  const t = parseTable(text);
  return toOrders(t, guessColumns(t));
};

function checkPlates(bed: Bed, items: PlateItem[], plates: Plate[]) {
  const byId = new Map(items.map((i) => [i.id, i]));
  expect(plates.flatMap((p) => p.placed.map((x) => x.id)).sort((a, b) => a - b)).toEqual(items.map((i) => i.id).sort((a, b) => a - b));
  for (const plate of plates) {
    const boxes = plate.placed.map((p) => {
      const i = byId.get(p.id)!;
      const [w, h] = p.turned ? [i.h, i.w] : [i.w, i.h];
      for (const c of i.colors) expect(plate.colors).toContain(c);
      return { x0: p.x - w / 2, y0: p.y - h / 2, x1: p.x + w / 2, y1: p.y + h / 2 };
    });
    boxes.forEach((a, i) => {
      expect(Math.min(a.x0, a.y0)).toBeGreaterThanOrEqual(EDGE - 1e-6);
      expect(a.x1).toBeLessThanOrEqual(bed.w - EDGE + 1e-6);
      expect(a.y1).toBeLessThanOrEqual(bed.h - EDGE + 1e-6);
      const t = tower(bed);
      if (plate.colors.length > 1) expect(a.x0 >= t.w || a.y1 <= bed.h - t.h, 'on the prime tower').toBe(true);
      for (const b of boxes.slice(0, i)) {
        const apart = Math.max(a.x0 - b.x1, b.x0 - a.x1, a.y0 - b.y1, b.y0 - a.y1);
        expect(apart).toBeGreaterThanOrEqual(GAP - 1e-6);
      }
    });
  }
}

describe('plates', () => {
  it('keeps pieces apart, on the bed and off the prime tower', () => {
    for (const bed of [...BEDS, { w: 120, h: 300 }]) {
      const items = Array.from({ length: 90 }, (_, id) => ({
        id, w: 30 + ((id * 37) % 70), h: 18 + ((id * 13) % 20), colors: [['#111111', '#ffffff'], ['#222222', '#ffffff', '#333333'], ['#444444']][id % 3]!,
      }));
      checkPlates(bed, items, arrange(bed, items));
    }
  });
  it('groups by color and shares a plate only when the colors fit', () => {
    const items = Array.from({ length: 80 }, (_, id) => ({ id, w: 60, h: 25, colors: [`#00000${id % 8}`, '#ffffff'] }));
    for (const p of arrange({ w: 256, h: 256 }, items)) expect(p.colors.length).toBeLessThanOrEqual(MAX_COLORS);
  });
});

describe('batch', () => {
  it('makes 100 names, marks the bad rows and puts everything on plates', async () => {
    const base = ['Íñigo', 'Zoë', 'I', 'Maximiliana Bartholomew J', 'Sofia', 'Leo', 'Müller', 'Ana'];
    const names = Array.from({ length: 100 }, (_, i) => (i < base.length ? base[i] : `${base[i % base.length]!.slice(0, 12)} ${i}`));
    names[20] = 'Ana 😀';
    names[30] = '';
    const list = orders(`Name,Color,Order\n${names.map((n, i) => `${n},${['navy', 'red', ''][i % 3]},${1000 + i}`).join('\n')}`);
    const steps: number[] = [];
    const t0 = performance.now();
    const batch = await makeBatch(wasm, F.lilita!, initial('keychain'), list, { w: 256, h: 256 }, (n) => steps.push(n));
    expect(performance.now() - t0).toBeLessThan(120_000);
    expect(batch.orders.filter((o) => o.problem).map((o) => [o.row, o.problem, o.detail ?? ''])).toEqual([[21, 'glyphs', '😀'], [31, 'empty', '']]);
    expect(batch.copies).toHaveLength(98);
    expect(steps.at(-1)).toBe(100);
    checkPlates({ w: 256, h: 256 }, batch.copies.map((c, id) => ({ id, w: c.piece.size[0], h: c.piece.size[1], colors: [] })), batch.plates);
    const lines = assemblyLines(batch, initial('keychain'), L);
    expect(lines[0]).toMatchObject({ order: '1000', name: 'Íñigo' });
    expect(lines.every((l) => l.plate >= 1 && l.plate <= batch.plates.length)).toBe(true);

    const zip = unzipSync(batchZip(batch, initial('keychain'), L));
    expect(Object.keys(zip).filter((f) => f.endsWith('.3mf'))).toHaveLength(batch.plates.length);
    expect(strFromU8(zip['assembly-list.csv']!)).toContain('1000,Íñigo');
    const plate = unzipSync(zip['plate-01.3mf']!);
    const model = strFromU8(plate['3D/3dmodel.model']!);
    const settings = strFromU8(plate['Metadata/model_settings.config']!);
    expect(model.match(/<item /g)).toHaveLength(batch.plates[0]!.placed.length);
    // Every part names a filament that exists, and every filament has its color.
    const filaments = model.match(/displaycolor=/g)!.length;
    expect(filaments).toBe(batch.plates[0]!.colors.length);
    for (const m of settings.matchAll(/key="extruder" value="(\d+)"/g)) expect(Number(m[1])).toBeLessThanOrEqual(filaments);
  }, 200_000);

  it('repeats a piece by quantity and works with every product', async () => {
    for (const p of PRODUCTS) {
      const batch = await makeBatch(wasm, F.poppins!, initial(p.id), orders('name,qty\nSofia,3\nZoë,1'), { w: 256, h: 256 });
      expect(batch.orders.filter((o) => o.problem)).toEqual([]);
      expect(batch.copies).toHaveLength(p.id === 'lamp' ? 8 : 4);
    }
  });

  it('says when a piece is bigger than the bed', async () => {
    const batch = await makeBatch(wasm, F.poppins!, initial('sign'), orders('Sofia'), { w: 120, h: 120 });
    expect(batch.orders[0]).toMatchObject({ problem: 'bed' });
    expect(batch.plates).toEqual([]);
  });

  it('never makes letters of the color they sit on', () => {
    const base = initial('keychain');
    const [order] = orders('name,color\nAna,#f7f3e8');
    const d = designFor(base, order!);
    expect(d.colors[1]).not.toBe(d.colors[0]);
  });
});

it('the assembly list is safe to open', () => {
  const line = { order: '=1+1', name: '<b>"Ana"</b>', line2: '', product: 'a,b', piece: '', plate: 1 };
  expect(assemblyCsv([line], L)).toContain(`'=1+1,"<b>""Ana""</b>",,"a,b",,1`);
  expect(assemblyHtml([line], L)).toContain('&lt;b&gt;&quot;Ana&quot;&lt;/b&gt;');
});

describe('one design', () => {
  const made = (id: 'keychain' | 'sign' | 'lamp', text: string, change: object = {}): Made[] => {
    const d = { ...initial(id, text), ...change };
    return build(wasm, F[d.font]!, d).map((piece) => ({ piece, colors: d.colors, name: text }));
  };
  const items = (m: Made[]) => m.map((x, id) => ({ id, w: x.piece.size[0], h: x.piece.size[1], colors: colorsOf(x) }));
  it('stays on the bed, off the prime tower and with its pieces apart', () => {
    for (const bed of BEDS) {
      for (const [id, text, change] of [
        ['keychain', 'Zoë', {}], ['keychain', 'Maximiliana Bartholomew J', {}], ['sign', 'Sofia', { option: { frame: 'yes', mount: 'desk', motif: 'heart' } }],
        ...['marquee', 'arch', 'cloud'].flatMap((style) => ['halo', 'letters'].map((glow) => ['lamp', 'Íñigo', { style, option: { glow }, size: { width: 160, height: 38, depth: 36 } }] as const)),
      ] as const) {
        const m = made(id, text, change);
        checkPlates(bed, items(m), singlePlates(m, bed));
      }
    }
  });
  it('says so when it is bigger than the bed', () => {
    expect(() => singlePlates(made('lamp', 'Olivia'), { w: 180, h: 180 })).toThrow('bed');
  });
  it('the widest sign fits a 256 mm bed', () => {
    const m = made('sign', 'Sofia', { size: { width: 245, height: 26, base: 3, relief: 1.6 } });
    expect(singlePlates(m, { w: 256, h: 256 })).toHaveLength(1);
    expect(m[0]!.piece.size[0]).toBeCloseTo(245, 1);
  });
});
