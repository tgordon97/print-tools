/** Arranges pieces on the bed, keeping the same colors together so the printer changes filament less. */

export interface Bed {
  w: number;
  h: number;
}
export const BEDS = [
  { id: '256', w: 256, h: 256 },
  { id: '220', w: 220, h: 220 },
  { id: '180', w: 180, h: 180 },
] as const;
export const BED_LIMITS = { min: 100, max: 500 };

/** Free space around the bed and between two pieces, mm. */
export const EDGE = 5;
export const GAP = 4;
/**
 * Back left corner, where Bambu Studio and OrcaSlicer put the prime tower. It is kept free when a
 * plate has two colors or more. On beds shorter than 250 mm they pull it towards the middle.
 */
export const tower = (bed: Bed): Bed => ({ w: 66, h: bed.h >= 250 ? 68 : 82 });
/** Most printers with a filament changer take four. */
export const MAX_COLORS = 4;

export interface PlateItem {
  /** Position in the list that was given. */
  id: number;
  w: number;
  h: number;
  /** Colors the piece needs (#rrggbb). */
  colors: string[];
}
export interface Placed {
  id: number;
  /** Centre of the piece. */
  x: number;
  y: number;
  turned: boolean;
}
export interface Plate {
  placed: Placed[];
  colors: string[];
}

interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Keeps the free rectangles of one bed ("maximal rectangles"). */
class Sheet {
  free: Rect[];
  placed: Placed[] = [];
  colors: Set<string>;
  constructor(bed: Bed, colors: Set<string>) {
    this.colors = colors;
    this.free = [{ x: EDGE, y: EDGE, w: bed.w - 2 * EDGE + GAP, h: bed.h - 2 * EDGE + GAP }];
    // Bambu Lab X1 and P1 printers cannot print in the front left corner.
    if (bed.w === 256 && bed.h === 256) this.cut({ x: 0, y: 0, w: 18 + GAP, h: 28 + GAP });
    if (colors.size > 1) {
      const t = tower(bed);
      this.cut({ x: 0, y: bed.h - t.h - GAP, w: t.w + GAP, h: t.h + 2 * GAP });
    }
  }
  cut(r: Rect): void {
    const next: Rect[] = [];
    for (const f of this.free) {
      if (r.x >= f.x + f.w || r.x + r.w <= f.x || r.y >= f.y + f.h || r.y + r.h <= f.y) {
        next.push(f);
        continue;
      }
      if (r.x > f.x) next.push({ ...f, w: r.x - f.x });
      if (r.x + r.w < f.x + f.w) next.push({ ...f, x: r.x + r.w, w: f.x + f.w - r.x - r.w });
      if (r.y > f.y) next.push({ ...f, h: r.y - f.y });
      if (r.y + r.h < f.y + f.h) next.push({ ...f, y: r.y + r.h, h: f.y + f.h - r.y - r.h });
    }
    this.free = next.filter((a, i) => !next.some((b, j) =>
      i !== j && a.x >= b.x && a.y >= b.y && a.x + a.w <= b.x + b.w && a.y + a.h <= b.y + b.h && (j < i || a.w !== b.w || a.h !== b.h || a.x !== b.x || a.y !== b.y)));
  }
  /** Puts the piece in the tightest free space. */
  add(item: PlateItem): boolean {
    let best: { x: number; y: number; w: number; h: number; turned: boolean; score: number } | null = null;
    for (const turned of [false, true]) {
      const w = (turned ? item.h : item.w) + GAP;
      const h = (turned ? item.w : item.h) + GAP;
      for (const f of this.free) {
        if (w > f.w + 1e-6 || h > f.h + 1e-6) continue;
        const score = Math.min(f.w - w, f.h - h) * 1000 + f.y;
        if (!best || score < best.score) best = { x: f.x, y: f.y, w, h, turned, score };
      }
    }
    if (!best) return false;
    this.cut(best);
    this.placed.push({ id: item.id, x: best.x + (best.w - GAP) / 2, y: best.y + (best.h - GAP) / 2, turned: best.turned });
    return true;
  }
}

const biggestFirst = (a: PlateItem, b: PlateItem) => Math.max(b.w, b.h) - Math.max(a.w, a.h) || b.w * b.h - a.w * a.h || a.id - b.id;

function fill(bed: Bed, items: PlateItem[], colors: Set<string>): Sheet[] {
  const sheets: Sheet[] = [];
  for (const item of [...items].sort(biggestFirst)) {
    if (sheets.some((s) => s.add(item))) continue;
    const s = new Sheet(bed, colors);
    if (!s.add(item)) throw new Error('fits() must be checked first');
    sheets.push(s);
  }
  return sheets;
}

/** Whether a piece fits on an empty bed. */
export const fits = (bed: Bed, item: Omit<PlateItem, 'id'>): boolean => new Sheet(bed, new Set(item.colors)).add({ ...item, id: 0 });

export function arrange(bed: Bed, items: PlateItem[]): Plate[] {
  const groups = new Map<string, PlateItem[]>();
  for (const item of items) {
    const key = [...new Set(item.colors)].sort().join();
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  const byId = new Map(items.map((i) => [i.id, i]));
  const full: Sheet[] = [];
  // The last plate of each group is usually half empty: those are shared when the colors allow it.
  const rest: { items: PlateItem[]; colors: Set<string> }[] = [];
  for (const [key, group] of groups) {
    const colors = new Set(key.split(','));
    const sheets = fill(bed, group, colors);
    const last = sheets.pop()!;
    full.push(...sheets);
    rest.push({ items: last.placed.map((p) => byId.get(p.id)!), colors });
  }
  rest.sort((a, b) => b.items.length - a.items.length);
  const shared: { sheet: Sheet; items: PlateItem[] }[] = [];
  for (const r of rest) {
    let done = false;
    for (const s of shared) {
      const colors = new Set([...s.sheet.colors, ...r.colors]);
      if (colors.size > Math.max(MAX_COLORS, s.sheet.colors.size)) continue;
      const together = [...s.items, ...r.items];
      const sheets = fill(bed, together, colors);
      if (sheets.length === 1) {
        s.sheet = sheets[0]!;
        s.items = together;
        done = true;
        break;
      }
    }
    if (!done) shared.push({ sheet: fill(bed, r.items, r.colors)[0]!, items: r.items });
  }
  return [...full, ...shared.map((s) => s.sheet)].map((s) => ({ placed: s.placed, colors: [...s.colors] }));
}
