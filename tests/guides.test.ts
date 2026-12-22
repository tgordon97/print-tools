import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GUIDES } from '../src/data/guides';
import { PAGES, TOOLS } from '../src/i18n';
import { calculateCost, DEFAULT_COST_INPUT } from '../src/lib/cost';
import { newESteps } from '../src/lib/esteps';
import { gramsPerMeter, lengthFromWeight, MATERIALS } from '../src/lib/filament';
import { areaRect, flowAt, maxSpeed } from '../src/lib/flow';

const LOCALES = ['en', 'es'] as const;
type L = (typeof LOCALES)[number];
const read = (l: L, id: string) => readFileSync(`src/content/guides/${l}/${id}.md`, 'utf8').replace(/\r\n/g, '\n');
const all = LOCALES.flatMap((l) => GUIDES.map((g) => ({ l, g, text: read(l, g.id) })));
const field = (text: string, k: string) => text.match(new RegExp(`^${k}: "(.*)"$`, 'm'))![1]!;
const body = (text: string) => text.split('\n---\n').slice(1).join('\n---\n');

describe('guides: structure', () => {
  it('every file is registered and every registered guide exists in both languages', () => {
    for (const l of LOCALES) {
      expect(readdirSync(`src/content/guides/${l}`).sort()).toEqual(GUIDES.map((g) => `${g.id}.md`).sort());
    }
  });

  it('titles and descriptions are unique and of a sensible length', () => {
    for (const k of ['title', 'description', 'h1']) {
      const values = all.map((x) => field(x.text, k));
      expect(new Set(values).size, k).toBe(values.length);
    }
    for (const x of all) {
      expect(field(x.text, 'title').length, `${x.l}/${x.g.id}`).toBeLessThanOrEqual(65);
      const d = field(x.text, 'description').length;
      expect(d >= 110 && d <= 160, `${x.l}/${x.g.id} description ${d}`).toBe(true);
    }
  });

  it('each guide is 1,200 to 2,000 words', () => {
    for (const x of all) {
      const words = x.text.split(/\s+/).length;
      expect(words >= 1200 && words <= 2000, `${x.l}/${x.g.id}: ${words}`).toBe(true);
    }
  });

  it('internal links exist and stay in the same language', () => {
    const paths = (l: L) =>
      new Set([...TOOLS.map((t) => t.paths[l]), ...GUIDES.map((g) => g.paths[l]), ...Object.values(PAGES).map((p) => p[l])]);
    for (const x of all) {
      const links = [...body(x.text).matchAll(/\]\((\/[^)?]*)(\?[^)]*)?\)/g)].map((m) => m[1]!);
      const own = links.filter((p) => TOOLS.some((t) => t.paths[x.l] === p));
      const guides = links.filter((p) => GUIDES.some((g) => g.paths[x.l] === p));
      for (const p of links) expect(paths(x.l).has(p), `${x.l}/${x.g.id} → ${p}`).toBe(true);
      expect(own.length, `${x.l}/${x.g.id} links to tools`).toBeGreaterThan(0);
      expect(guides.length, `${x.l}/${x.g.id} links to guides`).toBeGreaterThan(0);
    }
  });

  it('both languages have the same headings, tables and questions', () => {
    const shape = (t: string) => ({
      h2: t.match(/^## /gm)?.length, h3: t.match(/^### /gm)?.length, rows: t.match(/^\|/gm)?.length, q: t.match(/^  - q:/gm)?.length,
    });
    for (const g of GUIDES) expect(shape(read('es', g.id)), g.id).toEqual(shape(read('en', g.id)));
  });

  it('tool and guide ids referenced by the registry exist', () => {
    for (const g of GUIDES) {
      for (const t of g.tools) expect(TOOLS.some((x) => x.id === t), t).toBe(true);
      for (const r of g.related) expect(GUIDES.some((x) => x.id === r) && r !== g.id, r).toBe(true);
    }
    for (const t of TOOLS) expect(existsSync(`public/og/${t.id}-en.png`), t.id).toBe(true);
  });
});

/** Checks that a figure computed here is the one printed in both languages. */
const shows = (id: string, value: number, decimals: number) => {
  const en = value.toFixed(decimals);
  expect(read('en', id).replace(/,(?=\d{3})/g, ''), `en/${id} should show ${en}`).toContain(en);
  expect(read('es', id), `es/${id} should show ${en}`).toContain(en.replace('.', ','));
};
const rho = (id: string) => MATERIALS.find((m) => m.id === id)!.density;

describe('guides: worked numbers match the calculators', () => {
  const base = {
    ...DEFAULT_COST_INPUT, filamentGrams: 85, filamentPricePerKg: 24, printHours: 4.5, printerWatts: 110,
    electricityPerKwh: 0.2, printerPrice: 600, printerLifeHours: 4000, maintenancePerHour: 0.06,
    laborMinutes: 12, laborRatePerHour: 18, failureRatePct: 6, extrasPerPart: 0.4,
  };
  it('cost: example, what-if table and batch', () => {
    const c = calculateCost(base);
    for (const v of [c.material, c.electricity, c.machine, c.failures, c.labor, c.costPerPart]) shows('cost', v, 2);
    shows('cost', calculateCost({ ...base, filamentPricePerKg: 19.2 }).costPerPart, 2);
    shows('cost', calculateCost({ ...base, laborMinutes: 8 }).costPerPart, 2);
    shows('cost', calculateCost({ ...base, electricityPerKwh: 0.4 }).costPerPart, 2);
    shows('cost', calculateCost({ ...base, failureRatePct: 15 }).costPerPart, 2);
    shows('cost', calculateCost({ ...base, laborMinutes: 5 }).costPerPart, 2);
  });

  it('pricing: tiers, platform fee, discount', () => {
    const part = calculateCost({
      ...base, filamentGrams: 40, filamentPricePerKg: 22, printHours: 2, laborMinutes: 3, laborRatePerHour: 20,
      failureRatePct: 5, extrasPerPart: 0.25,
    }).costPerPart;
    shows('pricing', part, 2);
    for (const q of [1, 5, 20, 100]) {
      const total = part * q + 15;
      shows('pricing', total, 2);
      shows('pricing', total * 1.6, 2);
      shows('pricing', (total * 1.6) / q, 2);
    }
    const price = (part * 20 + 15) * 1.6;
    shows('pricing', price / 0.88, 2);
    shows('pricing', price * 1.12 * 0.88, 2);
    shows('pricing', price * 0.9, 2);
    shows('pricing', price * 0.9 - part * 20 - 15, 2);
  });

  it('materials: weight and length per material, TPU flow', () => {
    for (const id of ['pla', 'petg', 'tpu', 'abs']) {
      shows('materials', 50 * rho(id), 1);
      shows('materials', lengthFromWeight(1000, 1.75, rho(id)), 0);
    }
    const area = areaRect(0.45, 0.2);
    shows('materials', flowAt(20, area), 1);
    shows('materials', flowAt(30, area), 1);
    shows('materials', 50000 / 1.8 / 3600, 1);
    shows('materials', 50000 / 2.7 / 3600, 1);
  });

  it('calibration: E-steps, speed and flow ratio', () => {
    shows('calibration', newESteps(93, 100, 97), 2);
    shows('calibration', maxSpeed(16 * 0.85, areaRect(0.45, 0.2)), 0);
    shows('calibration', 0.45 / 0.475, 3);
    shows('calibration', (0.947 * 0.45) / 0.452, 3);
  });

  it('tolerances: polygon holes and clip strain', () => {
    for (const n of [16, 32, 64]) shows('tolerances', 8 * Math.cos(Math.PI / n), 2);
    shows('tolerances', (150 * 2) / 100, 1);
    shows('tolerances', (150 * 2) / 225, 1);
    shows('tolerances', (150 * 2) / 400, 2);
  });

  it('supports: overhang table and cost', () => {
    const share = (deg: number, h: number) => 100 * (1 - (h * Math.tan((deg * Math.PI) / 180)) / 0.45);
    for (const deg of [30, 45, 60]) {
      shows('supports', 0.2 * Math.tan((deg * Math.PI) / 180), 2);
      shows('supports', share(deg, 0.2), 0);
      shows('supports', share(deg, 0.1), 0);
    }
    const c = calculateCost({ ...DEFAULT_COST_INPUT, filamentGrams: 35, printHours: 1.5, laborMinutes: 10 });
    shows('supports', c.costPerPart, 2);
    shows('supports', c.electricity + c.machine, 2);
  });

  it('troubleshooting: flow example', () => {
    const area = areaRect(0.45, 0.28);
    shows('troubleshooting', flowAt(150, area), 1);
    shows('troubleshooting', maxSpeed(12, area), 0);
  });

  it('filament use: block estimate and variations', () => {
    const block = (x: number, y: number, z: number, walls: number, infill: number) => {
      const t = walls * 0.45;
      const inner = (x - 2 * t) * (y - 2 * t);
      const parts = [(x * y - inner) * z, inner * 2, inner * (z - 2) * infill].map((v) => v / 1000);
      return { parts, grams: parts.reduce((a, b) => a + b, 0) * 1.24 };
    };
    const b = block(80, 50, 30, 3, 0.15);
    for (const v of b.parts) {
      shows('filament-use', v, 1);
      shows('filament-use', v * 1.24, 1);
    }
    for (const g of [b.grams, block(80, 50, 30, 4, 0.15).grams, block(80, 50, 30, 3, 0.3).grams, block(120, 75, 45, 3, 0.15).grams]) {
      shows('filament-use', g, 1);
    }
    shows('filament-use', b.grams - block(80, 50, 30, 3, 0.1).grams, 1);
    shows('filament-use', lengthFromWeight(b.grams, 1.75, 1.24), 1);
    shows('filament-use', lengthFromWeight(450, 1.75, 1.24), 0);
    for (const id of ['pla', 'petg', 'tpu', 'abs']) shows('filament-use', gramsPerMeter(1.75, rho(id)), 2);
  });
});
