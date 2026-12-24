import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SITE } from '../src/config/site';
import { MODELS, PACK, RENDER, changeLayer, costQuery, formatMinutes } from '../src/data/models';
import { ALLOWED_MODEL_FILES, forbiddenModelFiles } from '../src/lib/modelFiles';

describe('paid model files never reach this public repository', () => {
  const list = (dir: string): string[] =>
    existsSync(dir) ? readdirSync(dir, { recursive: true }).map((f) => `${dir}/${String(f).replaceAll('\\', '/')}`) : [];

  it('knows a paid file when it sees one', () => {
    const paid = ['public/models/02_Flexi_Koi.3mf', 'src/koi.STL', 'dist/pack.zip', 'Fuente/build.py', 'launch/04_Peek_Bookmarks.3mf'];
    expect(forbiddenModelFiles([...paid, ...ALLOWED_MODEL_FILES, 'src/data/models.ts', 'public/models/img/flexi-koi-400.webp'])).toEqual(paid);
  });

  it('none is tracked by git or about to be', () => {
    const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { encoding: 'utf8' });
    expect(files.length).toBeGreaterThan(100);
    expect(forbiddenModelFiles(files.trim().split('\n'))).toEqual([]);
  });

  it('none is in public/ or in a build', () => {
    expect(forbiddenModelFiles(list('public'))).toEqual([]);
    for (const dir of ['dist', 'dist-pro', 'dist-models']) {
      expect(forbiddenModelFiles(list(dir).map((f) => f.replace(dir, 'public'))), dir).toEqual([]);
    }
  });

  it('the free file is Peek Bookmarks, byte by byte, and not another one with its name', () => {
    const hash = createHash('sha256').update(readFileSync('public/models/04_Peek_Bookmarks.3mf')).digest('hex');
    expect(hash).toBe('86492f3673d5bc9b5dc5d0d70acc6b9799ce6721837145e37ce4c01905b1a87d');
    expect(MODELS.filter((m) => m.freeFile).map((m) => [m.id, m.freeFile])).toEqual([['peek-bookmarks', '04_Peek_Bookmarks.3mf']]);
  });
});

describe('model data', () => {
  it('every model is complete and consistent', () => {
    expect(new Set(MODELS.map((m) => m.id)).size).toBe(MODELS.length);
    for (const m of MODELS) {
      expect(m.id).toMatch(/^[a-z0-9-]+$/);
      expect(m.changeAtMm, m.id).toHaveLength(m.colors.length - 1);
      expect([...m.changeAtMm].sort((a, b) => a - b), m.id).toEqual(m.changeAtMm);
      expect(m.changeAtMm.at(-1)!, m.id).toBeLessThan(m.heightMm ?? m.sizeMm[2]);
      expect(m.grams > 0 && m.minutes > 0, m.id).toBe(true);
    }
  });

  it('every render has its images', () => {
    for (const id of [...MODELS.map((m) => m.id), PACK.id]) {
      for (const w of RENDER.widths) for (const ext of ['avif', 'webp']) expect(existsSync(`public/models/img/${id}-${w}.${ext}`)).toBe(true);
      for (const locale of ['en', 'es']) expect(existsSync(`public/models/og/${id}-${locale}.jpg`)).toBe(true);
    }
  });

  it('turns heights into layers and minutes into hours', () => {
    // 2.6 mm at 0.2 mm are 13 whole layers, so the new color starts on number 14. 10 mm: 50 layers, 51.
    expect([2.6, 3.4, 4.2, 10, 10.8, 1, 1.6].map(changeLayer)).toEqual([14, 18, 22, 51, 55, 6, 9]);
    expect([128, 58, 120].map(formatMinutes)).toEqual(['2 h 8 min', '58 min', '2 h']);
    const query = (id: string) => costQuery(MODELS.find((m) => m.id === id)!);
    expect(query('contour-coasters')).toBe('?g=72.9&h=2&m=8');
    expect(query('flexi-koi')).toBe('?g=24.3&h=0&m=58');
  });

  it('a price goes with its checkout link', () => {
    expect(SITE.models.pricePerMonth).toBe(3);
    expect(SITE.models.checkoutUrl).toMatch(/^(https:\/\/buy\.polar\.sh\/\S+)?$/);
  });
});
