import { zipSync, strToU8, type Zippable } from 'fflate';
import type { Font } from 'opentype.js';
import { normalize } from './design';
import { build, type BuiltPiece } from './engine';
import { colorsOf, plateFile, type Made } from './files';
import type { Order, RowProblem } from './orders';
import { arrange, fits, type Bed, type Plate } from './plates';
import { product } from './products';
import { write3mf } from './threemf';
import { DesignError, type Design, type Wasm } from './types';

export const MAX_PIECES = 600;

/** One copy of one piece of an order. */
export interface Copy extends Made {
  order: Order;
}
export interface Batch {
  copies: Copy[];
  plates: Plate[];
  orders: Order[];
  /** More pieces were asked for than what one batch makes. */
  cut: boolean;
}

export function designFor(base: Design, order: Order): Design {
  const colors = base.colors.map((c, i) => order.colors[i] ?? c);
  // A color that makes the letters disappear would be a wasted print.
  if (order.colors.length === 1 && colors[1] === colors[0] && product(base.product).slots[1]?.id === 'text') {
    colors[1] = base.colors[0] === colors[0] ? '#f7f5ef' : base.colors[0]!;
  }
  // The body and the front of a lamp share their color.
  if (base.product === 'lamp' && order.colors.length === 1) colors[1] = colors[0]!;
  return normalize({ ...base, text: order.name, text2: order.line2 || base.text2, colors });
}

/** Builds every order. Those that cannot be made are marked and the rest goes on. */
export async function makeBatch(
  wasm: Wasm,
  font: Font,
  base: Design,
  list: Order[],
  bed: Bed,
  onProgress: (done: number, total: number) => void = () => {},
): Promise<Batch> {
  const orders = list.map((o) => ({ ...o }));
  const copies: Copy[] = [];
  const known = new Map<string, BuiltPiece[]>();
  let cut = false;
  for (const [i, order] of orders.entries()) {
    onProgress(i, orders.length);
    if (order.problem) continue;
    const design = designFor(base, order);
    const key = JSON.stringify([design.text, design.text2]);
    try {
      // The same name in other colors has the same shape.
      let list = known.get(key);
      if (!list) known.set(key, (list = build(wasm, font, design)));
      if (list.some((p) => !fits(bed, { w: p.size[0], h: p.size[1], colors: colorsOf({ piece: p, colors: design.colors, name: '' }) }))) {
        order.problem = 'bed';
        order.detail = list.map((p) => `${Math.ceil(p.size[0])} × ${Math.ceil(p.size[1])} mm`).join(', ');
        continue;
      }
      if (copies.length + list.length * order.quantity > MAX_PIECES) {
        cut = true;
        break;
      }
      for (let q = 0; q < order.quantity; q++) for (const piece of list) copies.push({ piece, colors: design.colors, name: order.name, order });
    } catch (error) {
      order.problem = error instanceof DesignError ? (error.problem as RowProblem) : 'failed';
      order.detail = error instanceof DesignError ? error.detail : '';
    }
  }
  const plates = arrange(bed, copies.map((c, id) => ({ id, w: c.piece.size[0], h: c.piece.size[1], colors: colorsOf(c) })));
  onProgress(orders.length, orders.length);
  return { copies, plates, orders, cut };
}

export interface ListLabels {
  title: string;
  order: string;
  name: string;
  line2: string;
  product: string;
  piece: string;
  plate: string;
  done: string;
  /** Names of the products and of the pieces, by id. */
  names: Record<string, string>;
}
interface Line {
  order: string;
  name: string;
  line2: string;
  product: string;
  piece: string;
  plate: number;
}

/** What to pick from each plate, in the order of the list that was loaded. */
export function assemblyLines(batch: Batch, base: Design, labels: ListLabels): Line[] {
  const plateOf = new Map(batch.plates.flatMap((p, i) => p.placed.map((x) => [x.id, i + 1] as const)));
  return batch.copies.map((c, id) => ({
    order: c.order.order,
    name: c.order.name,
    line2: c.order.line2,
    product: labels.names[base.product] ?? base.product,
    piece: labels.names[c.piece.id] ?? c.piece.id,
    plate: plateOf.get(id)!,
  }));
}

/** Spreadsheets run a cell that starts like a formula, and a name comes from a stranger. */
const csvCell = (s: string): string => {
  const safe = /^[=+\-@\t]/.test(s) ? `'${s}` : s;
  return /[",\n;]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
};
export const assemblyCsv = (lines: Line[], L: ListLabels): string =>
  `\uFEFF${[[L.order, L.name, L.line2, L.product, L.piece, L.plate], ...lines.map((l) => [l.order, l.name, l.line2, l.product, l.piece, String(l.plate)])]
    .map((r) => r.map(csvCell).join(',')).join('\r\n')}\r\n`;

const html = (s: string): string => s.replace(/[<>&"]/g, (c) => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' })[c]!);
export const assemblyHtml = (lines: Line[], L: ListLabels): string => `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${html(L.title)}</title><style>
body{font:14px system-ui,sans-serif;margin:24px;color:#111}table{border-collapse:collapse;width:100%}th,td{text-align:left;padding:6px 8px;border-bottom:1px solid #bbb}thead th{border-bottom:2px solid #111}td.b{width:24px}td.b::before{content:"";display:inline-block;width:14px;height:14px;border:1.5px solid #111;border-radius:3px}tr{break-inside:avoid}
</style></head><body><h1>${html(L.title)}</h1><table><thead><tr><th>${html(L.done)}</th>${[L.order, L.name, L.line2, L.product, L.piece, L.plate].map((h) => `<th>${html(h)}</th>`).join('')}</tr></thead><tbody>
${lines.map((l) => `<tr><td class="b"></td>${[l.order, l.name, l.line2, l.product, l.piece, String(l.plate)].map((c) => `<td>${html(c)}</td>`).join('')}</tr>`).join('\n')}
</tbody></table></body></html>`;

/** Everything in one ZIP: a 3MF per plate and the list of what is on each one. */
export function batchZip(batch: Batch, base: Design, labels: ListLabels, onProgress: (done: number, total: number) => void = () => {}): Uint8Array<ArrayBuffer> {
  const files: Zippable = {};
  batch.plates.forEach((plate, i) => {
    onProgress(i, batch.plates.length);
    const title = `${labels.plate} ${i + 1}`;
    // A 3MF is already compressed.
    files[`plate-${String(i + 1).padStart(2, '0')}.3mf`] = [write3mf(plateFile(plate, batch.copies, title)), { level: 0 }];
  });
  const lines = assemblyLines(batch, base, labels);
  files['assembly-list.csv'] = strToU8(assemblyCsv(lines, labels));
  files['assembly-list.html'] = strToU8(assemblyHtml(lines, labels));
  return zipSync(files) as Uint8Array<ArrayBuffer>;
}
