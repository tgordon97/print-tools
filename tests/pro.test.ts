import { describe, expect, it, vi } from 'vitest';
import { activate, check, deactivate, needsCheck, withinGrace, type License } from '../src/lib/license';
import { EMPTY, findClient, merge, nextNumber, sanitize, upsertClient, upsertQuote, type SavedQuote } from '../src/lib/quotes';
import { PRO_LABELS } from '../src/i18n/pro';

const ORG = '00000000-0000-4000-8000-000000000000';
const DAY = 86_400_000;
const license: License = { key: 'K', activationId: 'A', checkedAt: 100 * DAY };
const answer = (status: number, body: unknown = {}) =>
  vi.fn(async () => new Response(status === 204 ? null : JSON.stringify(body), { status })) as unknown as typeof fetch;
const offline = vi.fn(async () => Promise.reject(new TypeError('offline'))) as unknown as typeof fetch;

describe('licence keys', () => {
  it('activates and keeps the activation of this device', async () => {
    const fetcher = answer(200, { id: 'act-1' });
    expect(await activate('KEY', ORG, 5, fetcher)).toEqual({
      ok: true,
      license: { key: 'KEY', activationId: 'act-1', checkedAt: 5 },
    });
    const [url, init] = vi.mocked(fetcher).mock.calls[0];
    expect(url).toBe('https://api.polar.sh/v1/customer-portal/license-keys/activate');
    expect(JSON.parse(String(init?.body))).toEqual({ key: 'KEY', organization_id: ORG, label: 'Web browser' });
  });
  it('tells apart an unknown key, a refused one and a failed connection', async () => {
    expect(await activate('K', ORG, 0, answer(404))).toEqual({ ok: false, problem: 'notFound' });
    expect(await activate('K', ORG, 0, answer(403))).toEqual({ ok: false, problem: 'refused' });
    expect(await activate('K', ORG, 0, answer(500))).toEqual({ ok: false, problem: 'network' });
    expect(await activate('K', ORG, 0, offline)).toEqual({ ok: false, problem: 'network' });
  });
  it('an outage never counts as an invalid key', async () => {
    expect(await check(license, ORG, answer(200))).toBe('valid');
    expect(await check(license, ORG, answer(404))).toBe('invalid');
    expect(await check(license, ORG, answer(503))).toBe('unknown');
    expect(await check(license, ORG, offline)).toBe('unknown');
  });
  it('frees the device', async () => {
    expect(await deactivate(license, ORG, answer(204))).toBe(true);
    expect(await deactivate(license, ORG, answer(404))).toBe(true);
    expect(await deactivate(license, ORG, offline)).toBe(false);
  });
  it('checks once a day and allows 14 days offline', () => {
    expect(needsCheck(license, 100.5 * DAY)).toBe(false);
    expect(needsCheck(license, 102 * DAY)).toBe(true);
    expect(withinGrace(license, 113 * DAY)).toBe(true);
    expect(withinGrace(license, 115 * DAY)).toBe(false);
    // A clock moved back does not extend it for ever.
    expect(withinGrace(license, 50 * DAY)).toBe(false);
  });
});

const quote = (number: string, savedAt: string, total = 10, id = number): SavedQuote => ({
  id, number, savedAt, total, clientContact: '', units: 'metric', currency: 'USD', raw: { g: '10' },
  text: { business: 'B', client: 'C', part: 'P', notes: '' },
});

describe('saved quotes', () => {
  it('numbers by year', () => {
    expect(nextNumber([], 2026)).toBe('2026-001');
    expect(nextNumber([quote('2026-009', '2026-01-01'), quote('2025-050', '2025-01-01')], 2026)).toBe('2026-010');
  });
  it('replaces a quote that was saved before', () => {
    const list = upsertQuote([quote('2026-001', '2026-01-01', 1)], quote('2026-001', '2026-01-02', 2));
    expect(list.map((q) => q.total)).toEqual([2]);
  });
  it('keeps one client per name', () => {
    let clients = upsertClient([], { name: 'Zoe', contact: '1' });
    clients = upsertClient(clients, { name: 'Ana', contact: '2' });
    clients = upsertClient(clients, { name: ' zoe ', contact: '3' });
    expect(clients).toEqual([{ name: 'Ana', contact: '2' }, { name: 'zoe', contact: '3' }]);
    expect(findClient(clients, 'ANA')?.contact).toBe('2');
    expect(findClient(clients, '')).toBeUndefined();
  });
  it('survives a round trip and rejects junk and unsafe logos', () => {
    const data = { ...EMPTY, quotes: [quote('2026-001', '2026-01-01T00:00:00.000Z')], clients: [{ name: 'A', contact: '' }] };
    expect(sanitize(JSON.parse(JSON.stringify(data)))).toEqual(data);
    expect(sanitize('x')).toEqual(EMPTY);
    expect(sanitize({ logo: 'data:image/svg+xml;base64,AAAA', quotes: [null, { number: '' }], clients: [{}] })).toMatchObject({
      logo: '', quotes: [], clients: [],
    });
  });
  it('restoring a backup keeps the newest version and never loses a quote', () => {
    const here = { ...EMPTY, quotes: [quote('2026-001', '2026-02-01', 1, 'a')] };
    const other = { ...EMPTY, quotes: [quote('2026-001', '2026-03-01', 2, 'b')] };
    const merged = merge(here, other);
    expect(merged.quotes.map((q) => [q.number, q.total])).toEqual([['2026-002', 2], ['2026-001', 1]]);
    expect(merge(merged, other).quotes).toHaveLength(2);
    const older = { ...EMPTY, quotes: [quote('2026-001', '2026-01-01', 9, 'a')] };
    expect(merge(here, older).quotes.map((q) => q.total)).toEqual([1]);
  });
});

it('both languages have the same labels', () => {
  const keys = (o: object): string[] =>
    Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v).map((x) => `${k}.${x}`) : [k]));
  expect(keys(PRO_LABELS.es)).toEqual(keys(PRO_LABELS.en));
});
