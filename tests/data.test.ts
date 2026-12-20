import { describe, expect, it } from 'vitest';
import data from '../src/data/materials.json';
import { MATERIALS } from '../src/lib/filament';

/** Checks community-edited data files. Mirrors src/data/materials.schema.json. */
describe('materials.json', () => {
  const list = data.materials as unknown[];

  it('has only the documented top-level keys', () => {
    expect(Object.keys(data).sort()).toEqual(['$schema', 'materials']);
    expect(list.length).toBeGreaterThan(0);
  });

  it('every material has exactly id, name, density and source, with sane values', () => {
    for (const item of list) {
      const m = item as Record<string, unknown>;
      const where = JSON.stringify(m);
      expect(Object.keys(m).sort(), where).toEqual(['density', 'id', 'name', 'source']);
      expect(m.id, where).toMatch(/^[a-z0-9-]{2,16}$/);
      expect(m.id, where).not.toBe('custom');
      expect(typeof m.name === 'string' && m.name.length >= 2 && m.name.length <= 30, where).toBe(true);
      expect(typeof m.density === 'number' && m.density >= 0.5 && m.density <= 10, where).toBe(true);
      expect(typeof m.source === 'string' && m.source.trim().length >= 10, where).toBe(true);
    }
  });

  it('ids and names are unique', () => {
    const ids = MATERIALS.map((m) => m.id);
    const names = MATERIALS.map((m) => m.name.toLowerCase());
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(names).size).toBe(names.length);
  });

  it('keeps the ids that shared links already use', () => {
    const ids = MATERIALS.map((m) => m.id);
    for (const id of ['pla', 'petg', 'abs', 'asa', 'tpu', 'pa', 'pc', 'hips', 'pva']) expect(ids).toContain(id);
  });

  it('PLA is first and 1.24 g/cm³ (the default the calculators start with)', () => {
    expect(MATERIALS[0]).toMatchObject({ id: 'pla', density: 1.24 });
  });
});
