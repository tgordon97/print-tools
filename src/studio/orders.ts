/** Turns a pasted list or a CSV file into rows to make. Nothing here leaves the device. */

export interface Table {
  /** The first line was taken as the names of the columns. */
  hasHeader: boolean;
  headers: string[];
  rows: string[][];
}
export const ROLES = ['name', 'line2', 'quantity', 'color', 'order'] as const;
export type Role = (typeof ROLES)[number];
/** Column of each role, or -1 when the list does not have it. */
export type Columns = Record<Role, number>;

export type RowProblem = 'empty' | 'quantity' | 'color' | 'glyphs' | 'long' | 'bed' | 'failed';
export interface Order {
  /** Line of the list, counted from 1 without the header. */
  row: number;
  name: string;
  line2: string;
  quantity: number;
  /** Colors asked for, in the order of the product's color slots. Empty = the colors of the design. */
  colors: string[];
  order: string;
  problem?: RowProblem;
  detail?: string;
}

export const MAX_ROWS = 1000;
export const MAX_QUANTITY = 200;

function split(text: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i]!;
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') {
        cell += '"';
        i++;
      } else quoted = false;
    } else if (c === '"' && cell.trim() === '') {
      quoted = true;
      cell = '';
    } else if (c === delimiter) {
      row.push(cell);
      cell = '';
    } else if (c === '\n') {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else cell += c;
  }
  row.push(cell);
  rows.push(row);
  return rows;
}

const ENTITIES: Record<string, string> = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: ' ' };
/** Shop exports sometimes carry web codes such as &#39; inside the text. */
const plain = (s: string): string =>
  s.replace(/&(#\d{1,6}|[a-z]+);/gi, (all, code: string) => {
    if (code[0] !== '#') return ENTITIES[code.toLowerCase()] ?? all;
    const n = Number(code.slice(1));
    return n > 31 && n < 0x110000 ? String.fromCodePoint(n) : ' ';
  }).replace(/\s+/g, ' ').trim();

const filled = (row: string[]): number => row.filter((c) => c.trim() !== '').length;

/** The delimiter that gives the most even rows with more than one column, or none for a simple list. */
function readRows(text: string): string[][] {
  let best: { rows: string[][]; score: number } | null = null;
  for (const d of ['\t', ';', ',', '|']) {
    const rows = split(text, d).filter((r) => filled(r) > 0);
    const widths = new Map<number, number>();
    for (const r of rows) widths.set(r.length, (widths.get(r.length) ?? 0) + 1);
    const [width, times] = [...widths].sort((a, b) => b[1] - a[1])[0] ?? [1, 0];
    if (width < 2 || times / rows.length < 0.8) continue;
    const score = (times / rows.length) * 10 + Math.min(width, 20) / 20;
    if (!best || score > best.score) best = { rows, score };
  }
  return best?.rows ?? text.split('\n').filter((l) => l.trim() !== '').map((l) => [l.trim().replace(/^"(.*)"$/, '$1')]);
}

const HEADER: Record<Role, RegExp> = {
  name: /^(name|names|nombres?|text|texto|line ?1|l[ií]nea ?1|title|t[ií]tulo|word|palabra|name to print|name on .*|nombre a .*|.*(personali[sz]|personaliza|custom (name|text)|engrav|grabado|inscription|wording).*)$/i,
  line2: /^(second line|line ?2|text ?2|subtitle|subt[ií]tulo|segunda l[ií]nea|l[ií]nea ?2|texto ?2|date|fecha|surname|apellido)$/i,
  quantity: /^(qty|quantity|cantidad|cant\.?|units|unidades|count|pieces|piezas|number of items|lineitem quantity|n[uú]mero de unidades)$/i,
  color: /^(.*\b)?(colou?rs?|colou?rway|filament)(\b.*)?$/i,
  order: /^(order|pedido|order ?(id|no\.?|number|#)|# ?(order|pedido)|n[°ºo.]* ?(de )?pedido|n[uú]mero de pedido|receipt( id)?|invoice)$/i,
};
/** Looks like a name, but is about the buyer or the listing. */
const NOT_NAME = /(ship|buyer|billing|full|first|last|user|item|product|listing|store|shop|customer|recipient|coupon|company|street|city|instructions)/i;

/**
 * "Primary color:Navy,Personalization:Ana" → one column per option. Etsy and other shops put
 * everything the buyer chose into a single column like that.
 */
function expandOptions(t: Table): Table {
  const headers = [...t.headers];
  const rows = t.rows.map((r) => [...r]);
  t.headers.forEach((h, col) => {
    const cells = t.rows.map((r) => r[col] ?? '').filter((c) => c.trim() !== '');
    if (cells.length === 0 || !/(variation|option|propert|personali|custom|variaci|opci)/i.test(h)) return;
    const parsed = t.rows.map((r) => pairs(r[col] ?? ''));
    if (parsed.filter((p) => p.size > 0).length < cells.length * 0.6) return;
    for (const key of new Set(parsed.flatMap((p) => [...p.keys()]))) {
      headers.push(key);
      rows.forEach((r, i) => {
        while (r.length < headers.length - 1) r.push('');
        r.push(parsed[i]!.get(key) ?? '');
      });
    }
  });
  return { ...t, headers, rows };
}
function pairs(cell: string): Map<string, string> {
  const out = new Map<string, string>();
  // A comma or a line break only separates when a new "label:" follows, so names may have commas.
  for (const bit of cell.split(/[,;|\n]\s*(?=[^,;|:\n]{1,40}:)/)) {
    const at = bit.indexOf(':');
    if (at < 1) continue;
    const key = plain(bit.slice(0, at));
    if (!out.has(key)) out.set(key, plain(bit.slice(at + 1)));
  }
  return out;
}

/** `header` says whether the first line has the names of the columns; without it, it is worked out. */
export function parseTable(input: string, header?: boolean): Table {
  const text = input.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  if (text.trim() === '') return { hasHeader: false, headers: [], rows: [] };
  const all = readRows(text);
  const width = Math.max(...all.map((r) => r.length));
  const first = all[0]!.map(plain);
  const known = first.filter((c) => Object.values(HEADER).some((re) => re.test(c))).length;
  // One known word is enough in a simple list; "Rose" must not be taken for a header, so words are matched whole.
  const hasHeader = header ?? (all.length > 1 && (width === 1 ? known === 1 : known >= 1 && !first.some((c) => /^\d+$/.test(c))));
  const headers = Array.from({ length: width }, (_, i) => (hasHeader && first[i]) || String(i + 1));
  const rows = (hasHeader ? all.slice(1) : all).slice(0, MAX_ROWS).map((r) => Array.from({ length: width }, (_, i) => r[i] ?? ''));
  const t = expandOptions({ hasHeader, headers, rows });
  return { hasHeader, headers: t.headers, rows: t.rows.map((r) => t.headers.map((_, i) => plain(r[i] ?? ''))) };
}

/** A first guess that the person can change. */
export function guessColumns(t: Table): Columns {
  const out: Columns = { name: -1, line2: -1, quantity: -1, color: -1, order: -1 };
  const taken = new Set<number>();
  const some = (i: number) => t.rows.some((r) => r[i] !== '');
  const take = (role: Role, i: number) => {
    if (i < 0) return;
    out[role] = i;
    taken.add(i);
  };
  // What the buyer typed is the best source; it is usually the last column that mentions it.
  const typed = t.headers.findLastIndex((h, i) => /(personali[sz]|personaliza|custom (name|text)|engrav|grabado)/i.test(h) && some(i));
  take('name', typed >= 0 ? typed : t.headers.findIndex((h, i) => HEADER.name.test(h) && !NOT_NAME.test(h) && some(i)));
  for (const role of ['order', 'quantity', 'color', 'line2'] as const) {
    take(role, t.headers.findIndex((h, i) => !taken.has(i) && HEADER[role].test(h) && some(i)));
  }
  if (out.name < 0) {
    // No header helped: the first free column with letters in most rows, and a column of small numbers as quantity.
    const share = (i: number, re: RegExp) => t.rows.filter((r) => re.test(r[i]!)).length / Math.max(1, t.rows.length);
    const free = t.headers.map((_, i) => i).filter((i) => !taken.has(i));
    take('name', free.find((i) => share(i, /\p{L}/u) >= 0.5) ?? free[0] ?? -1);
    if (out.quantity < 0) take('quantity', free.find((i) => !taken.has(i) && share(i, /^\d{1,3}$/) >= 0.8) ?? -1);
  }
  return out;
}

const NAMED: Record<string, string> = {
  black: '#1b1c1e', negro: '#1b1c1e', white: '#f7f5ef', blanco: '#f7f5ef', gray: '#8a8f98', grey: '#8a8f98', gris: '#8a8f98',
  silver: '#b9bdc4', plateado: '#b9bdc4', red: '#c8322b', rojo: '#c8322b', burgundy: '#6e1f2f', 'bordó': '#6e1f2f', bordo: '#6e1f2f',
  orange: '#f07f2e', naranja: '#f07f2e', terracotta: '#c8734f', terracota: '#c8734f', yellow: '#f4c430', amarillo: '#f4c430',
  gold: '#c79a3b', dorado: '#c79a3b', green: '#2f8f4e', verde: '#2f8f4e', 'forest green': '#2f4b3c', 'dark green': '#2f4b3c', 'verde oscuro': '#2f4b3c',
  sage: '#9caf88', salvia: '#9caf88', mint: '#9fd8c0', menta: '#9fd8c0', olive: '#6b6b3a', oliva: '#6b6b3a', teal: '#1f7a7a', turquoise: '#2bb8b3', turquesa: '#2bb8b3',
  blue: '#1f5fbf', azul: '#1f5fbf', navy: '#1f3a5f', 'navy blue': '#1f3a5f', 'dark blue': '#1f3a5f', 'azul oscuro': '#1f3a5f', 'azul marino': '#1f3a5f',
  'light blue': '#8ec5ee', 'sky blue': '#8ec5ee', celeste: '#8ec5ee', purple: '#6b4fa0', violeta: '#6b4fa0', morado: '#6b4fa0', violet: '#6b4fa0',
  lavender: '#b9a7dc', lila: '#b9a7dc', lilac: '#b9a7dc', pink: '#f29bb5', rosa: '#f29bb5', 'hot pink': '#e0457b', magenta: '#c42a78', fucsia: '#c42a78',
  brown: '#6f4a32', 'marrón': '#6f4a32', marron: '#6f4a32', beige: '#e6d8bf', cream: '#f5ede0', crema: '#f5ede0', ivory: '#f7f3e8', marfil: '#f7f3e8',
};

/** "Navy", "#1f3a5f" or "Navy / White". Null when a word is not a color. */
export function readColors(text: string): string[] | null {
  if (text.trim() === '') return [];
  const out: string[] = [];
  for (const bit of text.split(/\s*(?:\/|\+|&|,|\band\b|\sy\s|\bon\b)\s*/i).filter(Boolean)) {
    const word = bit.trim().toLowerCase().replace(/\s+/g, ' ');
    const short = /^#?([0-9a-f])([0-9a-f])([0-9a-f])$/.exec(word);
    const color = /^#?[0-9a-f]{6}$/.test(word)
      ? `#${word.replace('#', '')}`
      : short && word[0] === '#' ? `#${short.slice(1).map((c) => c + c).join('')}` : NAMED[word];
    if (!color) return null;
    out.push(color);
  }
  return out;
}

/** One order per row. Rows with a problem stay in the list, marked, and the rest goes on. Blank rows are left out. */
export function toOrders(t: Table, columns: Columns): Order[] {
  const cell = (r: string[], role: Role) => (columns[role] >= 0 ? (r[columns[role]] ?? '') : '');
  const orders: Order[] = [];
  t.rows.forEach((r, i) => {
    if (filled(r) === 0) return;
    const order: Order = { row: i + 1, name: cell(r, 'name'), line2: cell(r, 'line2'), quantity: 1, colors: [], order: cell(r, 'order') };
    const quantity = cell(r, 'quantity');
    const colors = readColors(cell(r, 'color'));
    if (order.name === '') order.problem = 'empty';
    if (quantity !== '') {
      const n = Number(quantity.replace(/[x×]/gi, '').trim());
      if (Number.isInteger(n) && n >= 1 && n <= MAX_QUANTITY) order.quantity = n;
      else Object.assign(order, { problem: 'quantity', detail: quantity });
    }
    if (colors) order.colors = colors;
    else if (!order.problem) Object.assign(order, { problem: 'color', detail: cell(r, 'color') });
    orders.push(order);
  });
  return orders;
}
