/** Saved quotes, clients and business details of Pro. They live only on the user's device. */
export interface Client {
  name: string;
  contact: string;
}
export interface QuoteText {
  business: string;
  client: string;
  part: string;
  notes: string;
}
export interface SavedQuote {
  /** Never changes, so a backup recognizes a quote even after it was edited or renumbered. */
  id: string;
  number: string;
  /** ISO date and time of the last save. */
  savedAt: string;
  text: QuoteText;
  /** Contact details of the client when the quote was saved. */
  clientContact: string;
  raw: Record<string, string>;
  units: string;
  currency: string;
  total: number;
}
export interface ProData {
  /** PNG data URL, or empty. */
  logo: string;
  businessContact: string;
  /** Days the offer stands. Empty = not shown. */
  validDays: string;
  clients: Client[];
  quotes: SavedQuote[];
}

export const EMPTY: ProData = { logo: '', businessContact: '', validDays: '15', clients: [], quotes: [] };
export const MAX_QUOTES = 1000;
export const MAX_CLIENTS = 1000;

const isObject = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const text = (x: unknown, max: number): string => (typeof x === 'string' ? x.slice(0, max) : '');
const list = (x: unknown): unknown[] => (Array.isArray(x) ? x : []);

/** Accepts anything (old versions, edited backups) and returns only well-formed data. */
export function sanitize(input: unknown): ProData {
  if (!isObject(input)) return EMPTY;
  const logo = text(input.logo, 1_500_000);
  return {
    logo: /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(logo) ? logo : '',
    businessContact: text(input.businessContact, 200),
    validDays: /^\d{1,3}$/.test(text(input.validDays, 4)) ? text(input.validDays, 3) : '',
    clients: list(input.clients)
      .filter(isObject)
      .map((c) => ({ name: text(c.name, 120).trim(), contact: text(c.contact, 200) }))
      .filter((c) => c.name !== '')
      .slice(0, MAX_CLIENTS),
    quotes: list(input.quotes)
      .filter(isObject)
      .filter((q) => text(q.number, 20) !== '' && !Number.isNaN(Date.parse(text(q.savedAt, 40))))
      .map((q) => {
        const t = isObject(q.text) ? q.text : {};
        return {
          id: text(q.id, 40) || text(q.savedAt, 40),
          number: text(q.number, 20),
          savedAt: text(q.savedAt, 40),
          text: {
            business: text(t.business, 120),
            client: text(t.client, 120),
            part: text(t.part, 120),
            notes: text(t.notes, 500),
          },
          clientContact: text(q.clientContact, 200),
          raw: Object.fromEntries(
            Object.entries(isObject(q.raw) ? q.raw : {})
              .filter((e): e is [string, string] => typeof e[1] === 'string')
              .slice(0, 40)
              .map(([k, v]) => [k, v.slice(0, 12)]),
          ),
          units: text(q.units, 10),
          currency: text(q.currency, 3),
          total: typeof q.total === 'number' && Number.isFinite(q.total) ? q.total : 0,
        };
      })
      .slice(0, MAX_QUOTES),
  };
}

/** Next number of the year: 2026-001, 2026-002… */
export function nextNumber(quotes: SavedQuote[], year: number): string {
  const last = quotes.reduce((max, q) => {
    const match = new RegExp(`^${year}-(\\d+)$`).exec(q.number);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `${year}-${String(last + 1).padStart(3, '0')}`;
}

const same = (a: string, b: string) => a.trim().toLocaleLowerCase() === b.trim().toLocaleLowerCase();
export const findClient = (clients: Client[], name: string): Client | undefined =>
  name.trim() === '' ? undefined : clients.find((c) => same(c.name, name));

/** Adds the client or updates the contact of the one with the same name. */
export function upsertClient(clients: Client[], client: Client): Client[] {
  const name = client.name.trim();
  if (name === '') return clients;
  return [...clients.filter((c) => !same(c.name, name)), { name, contact: client.contact.trim() }].sort((a, b) =>
    a.name.localeCompare(b.name),
  );
}

/** Newest first. Saving an existing quote replaces it. */
export const upsertQuote = (quotes: SavedQuote[], quote: SavedQuote): SavedQuote[] => [
  quote,
  ...quotes.filter((q) => q.id !== quote.id),
];

/** Restores a backup on top of what is already here: nothing on the device is lost. */
export function merge(current: ProData, backup: ProData): ProData {
  let quotes = current.quotes;
  for (const quote of [...backup.quotes].reverse()) {
    const mine = quotes.find((q) => q.id === quote.id);
    if (mine) {
      if (quote.savedAt > mine.savedAt) quotes = upsertQuote(quotes, { ...quote, number: mine.number });
      continue;
    }
    // Two devices used the same number for different quotes: keep both.
    const clash = quotes.some((q) => q.number === quote.number);
    const number = clash ? nextNumber(quotes, new Date(quote.savedAt).getFullYear()) : quote.number;
    quotes = [{ ...quote, number }, ...quotes];
  }
  return {
    logo: current.logo || backup.logo,
    businessContact: current.businessContact || backup.businessContact,
    validDays: current.validDays,
    clients: current.clients.reduce(upsertClient, backup.clients.reduce(upsertClient, [] as Client[])),
    quotes: [...quotes].sort((a, b) => b.savedAt.localeCompare(a.savedAt)),
  };
}
