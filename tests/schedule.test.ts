import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { addToList, due, isDate, isModelFile, open, seal, today, waiting } from '../scripts/lib/schedule.mjs';
import { withFilesOn, withName } from '../scripts/lib/polar.mjs';

const key = randomBytes(32).toString('base64');

describe('scheduled models', () => {
  it('a package opens only with its key and shows nothing without it', () => {
    const sealed: Buffer = seal({ id: 'secret-model' }, key);
    expect(open(sealed, key)).toEqual({ id: 'secret-model' });
    expect(sealed.includes('secret-model')).toBe(false);
    expect(() => open(sealed, randomBytes(32).toString('base64'))).toThrow();
    sealed[sealed.length - 1]! ^= 1;
    expect(() => open(sealed, key)).toThrow();
    expect(() => seal({}, '')).toThrow('key');
  });

  it('comes out on its day in Argentina, and the late ones too', () => {
    expect(today(new Date('2027-01-06T02:59:00Z'))).toBe('2027-01-05');
    const days = ['2026-12-30', '2027-01-06', '2027-01-13'];
    expect(due(days, new Date('2027-01-06T14:07:00Z'))).toEqual(['2026-12-30', '2027-01-06']);
    expect(due(days, new Date('2026-12-29T14:07:00Z'))).toEqual([]);
    expect(['2027-02-30', '2027-1-6', ''].map(isDate)).toEqual([false, false, false]);
  });

  it('only has files of that model, and never a 3MF', () => {
    const ok = ['src/data/models/a-b.json', 'public/models/img/a-b-400.avif', 'public/models/og/a-b-en.jpg', 'public/models/video/a-b.mp4'];
    const bad = ['src/data/models/c.json', 'public/models/a-b.3mf', 'public/models/img/a-b/../../x.webp', '.github/workflows/ci.yml'];
    expect([...ok, ...bad].filter((p) => isModelFile(p, 'a-b'))).toEqual(ok);
  });

  it('goes first in the list, once', () => {
    const source = readFileSync('src/data/models.ts', 'utf8');
    const next: string = addToList(source, 'new-one');
    expect(next).toMatch(/^import .*\n?/);
    expect(next).toContain("import newOne from './models/new-one.json'");
    expect(next).toMatch(/WEEKLY = \[newOne, tulipTrio|WEEKLY = \[newOne, \w+/);
    expect(() => addToList(next, 'new-one')).toThrow('already');
  });

  it('the names of the waiting files are only dates', () => {
    for (const day of waiting()) expect(isDate(day)).toBe(true);
  });
});

describe('Polar', () => {
  it('turns on the file of the model and leaves the others as they are', () => {
    const names = { 1: 'old.3mf', 2: 'now.3mf', 3: 'later.3mf' };
    expect(withFilesOn({ files: ['1', '2', '3'], archived: { 2: true, 3: true } }, names, ['now.3mf'])).toEqual({
      files: ['1', '2', '3'],
      archived: { 3: true },
    });
    expect(() => withFilesOn({ files: ['1'], archived: {} }, names, ['now.3mf'])).toThrow('upload it first');
  });

  it('names the new model first in the plan', () => {
    const next = withName('At least one. Today: Tulip Trio (new), Contour Coasters.', 'Snail');
    expect(next).toBe('At least one. Today: Snail (new), Tulip Trio, Contour Coasters.');
    expect(withName(next, 'Snail')).toBe(next);
    expect(() => withName('Other text', 'Snail')).toThrow();
  });
});
