import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { calculateCost, LB_TO_KG, OZ_TO_G, type CostInput } from '../lib/cost';
import type { CostLabels } from '../i18n/cost';
import type { ProProps, SheetExtras } from './ProPanel';

type Units = 'metric' | 'imperial';
type Key =
  | 'g' | 'pk' | 'h' | 'm' | 'w' | 'kwh' | 'pp' | 'life' | 'mnt'
  | 'lm' | 'lr' | 'fail' | 'ex' | 'mk' | 'tax' | 'q';
type Raw = Record<Key, string>;

const DEFAULTS: Raw = {
  g: '100', pk: '20', h: '5', m: '0', w: '120', kwh: '0.17', pp: '400', life: '5000',
  mnt: '0.05', lm: '15', lr: '20', fail: '5', ex: '0', mk: '50', tax: '0', q: '1',
};
const KEYS = Object.keys(DEFAULTS) as Key[];
const CURRENCIES = [
  'USD', 'EUR', 'GBP', 'CAD', 'AUD', 'NZD', 'MXN', 'ARS', 'BRL', 'CLP', 'COP', 'PEN',
  'INR', 'JPY', 'CHF', 'SEK', 'NOK', 'DKK', 'PLN', 'ZAR',
];
const STORAGE_KEY = 'cost:v1';
const QUOTE_KEY = 'cost:quote:v1';

/** Parses "1.5", "1,5" or "" (→ 0). Returns null when the text is not a number. */
export function parseNum(text: string): number | null {
  const t = text.trim().replace(',', '.');
  if (t === '') return 0;
  if (!/^\d*\.?\d*$/.test(t) || t === '.') return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

const num = (text: string): number => parseNum(text) ?? 0;
const trim = (n: number, decimals: number): string => String(Number(n.toFixed(decimals)));

function toInput(raw: Raw, units: Units): CostInput {
  const imperial = units === 'imperial';
  return {
    filamentGrams: imperial ? num(raw.g) * OZ_TO_G : num(raw.g),
    filamentPricePerKg: imperial ? num(raw.pk) / LB_TO_KG : num(raw.pk),
    printHours: num(raw.h) + num(raw.m) / 60,
    printerWatts: num(raw.w),
    electricityPerKwh: num(raw.kwh),
    printerPrice: num(raw.pp),
    printerLifeHours: num(raw.life),
    maintenancePerHour: num(raw.mnt),
    laborMinutes: num(raw.lm),
    laborRatePerHour: num(raw.lr),
    failureRatePct: num(raw.fail),
    extrasPerPart: num(raw.ex),
    markupPct: num(raw.mk),
    taxPct: num(raw.tax),
    quantity: num(raw.q),
  };
}

function readStorage<T>(key: string): T | null {
  try {
    const text = localStorage.getItem(key);
    return text ? (JSON.parse(text) as T) : null;
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* private mode, blocked storage or a sandboxed iframe: the tool still works */
  }
}

interface Saved { raw?: Partial<Raw>; units?: Units; currency?: string }

function sanitize(saved: Saved | null): { raw: Raw; units: Units; currency: string } | null {
  if (!saved || typeof saved !== 'object') return null;
  const raw = { ...DEFAULTS };
  for (const k of KEYS) {
    const v = saved.raw?.[k];
    if (typeof v === 'string' && v.length <= 12 && parseNum(v) !== null) raw[k] = v;
  }
  return {
    raw,
    units: saved.units === 'imperial' ? 'imperial' : 'metric',
    currency: CURRENCIES.includes(saved.currency ?? '') ? (saved.currency as string) : 'USD',
  };
}

function fromUrl(): Saved | null {
  const params = new URLSearchParams(location.search);
  const raw: Partial<Raw> = {};
  let found = false;
  for (const k of KEYS) {
    const v = params.get(k);
    if (v !== null) {
      raw[k] = v;
      found = true;
    }
  }
  const units = params.get('u');
  const currency = params.get('cur');
  if (!found && !units && !currency) return null;
  return { raw, units: units === 'imperial' ? 'imperial' : 'metric', currency: currency ?? undefined };
}

function toQuery(raw: Raw, units: Units, currency: string): string {
  const params = new URLSearchParams();
  for (const k of KEYS) if (raw[k] !== DEFAULTS[k]) params.set(k, raw[k]);
  if (units !== 'metric') params.set('u', units);
  if (currency !== 'USD') params.set('cur', currency);
  const q = params.toString();
  return q ? `?${q}` : '';
}

interface Props {
  labels: CostLabels;
  /** Embedded in an iframe on another site: skip the quote section. */
  embed?: boolean;
  /** Set only while the paid plan is on. Its code is loaded apart, so the free tool stays light. */
  pro?: ProProps;
}

interface FieldProps {
  id: Key;
  label: string;
  unit: string;
  hint?: string;
  value: string;
  onInput: (key: Key, value: string) => void;
}

function Field({ id, label, unit, hint, value, onInput }: FieldProps): JSX.Element {
  const invalid = parseNum(value) === null;
  return (
    <div>
      <label class="field-label" for={`f-${id}`}>{label}</label>
      <div class="field-wrap">
        <input
          id={`f-${id}`}
          class="field-input"
          type="text"
          inputMode="decimal"
          autocomplete="off"
          maxLength={12}
          value={value}
          aria-invalid={invalid}
          aria-describedby={hint ? `h-${id}` : undefined}
          onInput={(e) => onInput(id, (e.currentTarget as HTMLInputElement).value)}
        />
        <span class="field-unit" aria-hidden="true">{unit}</span>
      </div>
      {hint && <p class="field-hint" id={`h-${id}`}>{hint}</p>}
    </div>
  );
}

export default function CostCalculator({ labels: L, embed = false, pro }: Props): JSX.Element {
  const [raw, setRaw] = useState<Raw>(DEFAULTS);
  const [units, setUnits] = useState<Units>('metric');
  const [currency, setCurrency] = useState('USD');
  const [quote, setQuote] = useState({ business: '', client: '', part: '', notes: '' });
  const [copied, setCopied] = useState(false);
  const [today, setToday] = useState('');
  const ready = useRef(false);
  const [proModule, setProModule] = useState<typeof import('./ProPanel') | null>(null);
  const [proActive, setProActive] = useState(false);
  const [sheet, setSheet] = useState<SheetExtras | null>(null);

  useEffect(() => {
    if (pro) import('./ProPanel').then((m) => setProModule(() => m)).catch(() => undefined);
  }, []);

  // Restore state: a shared link wins over what was saved on this device.
  useEffect(() => {
    const restored = sanitize(fromUrl()) ?? sanitize(readStorage<Saved>(STORAGE_KEY));
    // Anything typed before the script loaded is still in the DOM: keep it.
    const typed: Partial<Raw> = {};
    for (const k of KEYS) {
      const el = document.getElementById(`f-${k}`) as HTMLInputElement | null;
      if (el && el.value !== DEFAULTS[k] && parseNum(el.value) !== null) typed[k] = el.value;
    }
    if (restored || Object.keys(typed).length > 0) {
      setRaw({ ...(restored?.raw ?? DEFAULTS), ...typed });
      setUnits(restored?.units ?? 'metric');
      setCurrency(restored?.currency ?? 'USD');
    }
    const savedQuote = readStorage<typeof quote>(QUOTE_KEY);
    if (savedQuote && typeof savedQuote === 'object') {
      setQuote((q) => ({
        business: String(savedQuote.business ?? q.business).slice(0, 120),
        client: String(savedQuote.client ?? q.client).slice(0, 120),
        part: String(savedQuote.part ?? q.part).slice(0, 120),
        notes: String(savedQuote.notes ?? q.notes).slice(0, 500),
      }));
    }
    setToday(new Date().toLocaleDateString(L.locale));
    ready.current = true;
  }, []);

  // Layout effect: saved synchronously, so leaving the page right after typing loses nothing.
  useLayoutEffect(() => {
    if (!ready.current) return;
    writeStorage(STORAGE_KEY, { raw, units, currency });
    try {
      history.replaceState(null, '', location.pathname + toQuery(raw, units, currency) + location.hash);
    } catch {
      /* sandboxed iframe */
    }
  }, [raw, units, currency]);

  useLayoutEffect(() => {
    if (ready.current) writeStorage(QUOTE_KEY, quote);
  }, [quote]);

  const result = useMemo(() => calculateCost(toInput(raw, units)), [raw, units]);

  const money = useMemo(() => {
    try {
      const f = new Intl.NumberFormat(L.locale, { style: 'currency', currency });
      return (n: number) => f.format(n);
    } catch {
      return (n: number) => `${currency} ${n.toFixed(2)}`;
    }
  }, [currency, L.locale]);

  const onInput = (key: Key, value: string) => setRaw((r) => ({ ...r, [key]: value }));

  const switchUnits = (next: Units) => {
    if (next === units) return;
    setRaw((r) => {
      const g = num(r.g);
      const pk = num(r.pk);
      return next === 'imperial'
        ? { ...r, g: trim(g / OZ_TO_G, 2), pk: trim(pk * LB_TO_KG, 2) }
        : { ...r, g: trim(g * OZ_TO_G, 1), pk: trim(pk / LB_TO_KG, 2) };
    });
    setUnits(next);
  };

  const reset = () => {
    setRaw(DEFAULTS);
    setUnits('metric');
  };

  const share = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: the URL in the address bar is already shareable */
    }
  };

  const imperial = units === 'imperial';
  const parts: { key: string; label: string; value: number; color: string }[] = [
    { key: 'material', label: L.results.material, value: result.material, color: 'var(--c-1)' },
    { key: 'electricity', label: L.results.electricity, value: result.electricity, color: 'var(--c-2)' },
    { key: 'machine', label: L.results.machine, value: result.machine, color: 'var(--c-3)' },
    { key: 'failures', label: L.results.failures, value: result.failures, color: 'var(--c-4)' },
    { key: 'labor', label: L.results.labor, value: result.labor, color: 'var(--c-5)' },
    { key: 'extras', label: L.results.extras, value: result.extras, color: 'var(--c-6)' },
  ];
  const cost = result.costPerPart;
  const pct = (v: number) => (cost > 0 ? (v / cost) * 100 : 0);
  const hasTax = result.taxPerPart > 0;
  const many = result.quantity > 1;
  const field = (id: Key, label: string, unit: string, hint?: string) => (
    <Field id={id} label={label} unit={unit} hint={hint} value={raw[id]} onInput={onInput} />
  );
  const cur = (unit: string) => `${currency}${unit}`;

  return (
    <div class="calc">
      <div class="calc-screen no-print">
        <div class="calc-toolbar">
          <fieldset class="seg">
            <legend class="sr-only">{L.units}</legend>
            {(['metric', 'imperial'] as const).map((u) => (
              <label class={`seg-item ${units === u ? 'is-on' : ''}`}>
                <input
                  type="radio"
                  name="units"
                  class="sr-only"
                  checked={units === u}
                  onChange={() => switchUnits(u)}
                />
                {u === 'metric' ? L.metric : L.imperial}
              </label>
            ))}
          </fieldset>
          <label class="toolbar-select">
            <span>{L.currency}</span>
            <select
              value={currency}
              onChange={(e) => setCurrency((e.currentTarget as HTMLSelectElement).value)}
            >
              {CURRENCIES.map((c) => <option value={c}>{c}</option>)}
            </select>
          </label>
        </div>

        {pro && proModule && proActive && (
          <proModule.ProSlicer
            labels={pro.labels}
            onRead={({ grams, seconds }) =>
              setRaw((r) => ({
                ...r,
                ...(grams === null ? {} : { g: trim(units === 'imperial' ? grams / OZ_TO_G : grams, 2) }),
                ...(seconds === null
                  ? {}
                  : { h: String(Math.floor(Math.round(seconds / 60) / 60)), m: String(Math.round(seconds / 60) % 60) }),
              }))
            }
          />
        )}

        <div class="calc-grid">
          <form class="calc-form" onSubmit={(e) => e.preventDefault()} noValidate>
            <fieldset class="group">
              <legend>{L.groups.material}</legend>
              <div class="group-grid">
                {field('g', L.fields.filament, imperial ? L.unit.oz : L.unit.g, L.fields.filamentHint)}
                {field('pk', L.fields.filamentPrice, cur(imperial ? L.unit.perLb : L.unit.perKg))}
              </div>
            </fieldset>

            <fieldset class="group">
              <legend>{L.groups.time}</legend>
              <div class="group-grid">
                <div class="pair" role="group" aria-label={L.fields.printTime}>
                  {field('h', `${L.fields.printTime} — ${L.fields.hours}`, L.unit.h)}
                  {field('m', L.fields.minutes, L.unit.min)}
                </div>
                {field('w', L.fields.watts, L.unit.w, L.fields.wattsHint)}
                {field('kwh', L.fields.kwh, cur(L.unit.perKwh))}
              </div>
            </fieldset>

            <fieldset class="group">
              <legend>{L.groups.machine}</legend>
              <div class="group-grid">
                {field('pp', L.fields.printerPrice, currency)}
                {field('life', L.fields.life, L.unit.h, L.fields.lifeHint)}
                {field('mnt', L.fields.maintenance, cur(L.unit.perHour))}
                {field('fail', L.fields.failure, L.unit.pct, L.fields.failureHint)}
              </div>
            </fieldset>

            <fieldset class="group">
              <legend>{L.groups.labor}</legend>
              <div class="group-grid">
                {field('lm', L.fields.laborMinutes, L.unit.min, L.fields.laborHint)}
                {field('lr', L.fields.laborRate, cur(L.unit.perHour))}
              </div>
            </fieldset>

            <fieldset class="group">
              <legend>{L.groups.business}</legend>
              <div class="group-grid">
                {field('ex', L.fields.extras, currency, L.fields.extrasHint)}
                {field('mk', L.fields.markup, L.unit.pct)}
                {field('tax', L.fields.tax, L.unit.pct)}
                {field('q', L.fields.quantity, L.unit.pcs)}
              </div>
            </fieldset>

            <div class="calc-actions">
              <button type="button" class="btn" onClick={share}>
                {copied ? L.shared : L.share}
              </button>
              <button type="button" class="btn btn-quiet" onClick={reset}>{L.reset}</button>
            </div>
          </form>

          <div class="calc-sticky" aria-hidden="true">
            <span>{L.results.cost} <b>{money(cost)}</b></span>
            <span>{L.results.price} <b>{money(result.pricePerPart)}</b></span>
          </div>

          <section class="calc-result" aria-labelledby="result-title" aria-live="polite">
            <h2 id="result-title" class="result-title">{L.results.title}</h2>
            <dl class="headline">
              <div>
                <dt>{L.results.cost}</dt>
                <dd data-testid="cost">{money(cost)}</dd>
              </div>
              <div class="headline-main">
                <dt>{L.results.price}</dt>
                <dd data-testid="price">{money(result.pricePerPart)}</dd>
              </div>
              {hasTax && (
                <div>
                  <dt>{L.results.finalPrice}</dt>
                  <dd data-testid="final">{money(result.finalPricePerPart)}</dd>
                </div>
              )}
            </dl>
            <p class="result-note">
              {L.results.perPart} · {L.results.profit} {money(result.profitPerPart)} (
              {result.marginPct.toLocaleString(L.locale, { maximumFractionDigits: 1 })}% {L.results.margin})
            </p>

            <h3 class="result-sub">{L.results.breakdown}</h3>
            <div class="bar" role="img" aria-label={L.results.breakdown}>
              {parts.map((p) => (
                <span style={{ width: `${pct(p.value)}%`, background: p.color }} />
              ))}
            </div>
            <table class="breakdown">
              <tbody>
                {parts.map((p) => (
                  <tr>
                    <th scope="row">
                      <i style={{ background: p.color }} aria-hidden="true" />
                      {p.label}
                    </th>
                    <td data-testid={`part-${p.key}`}>{money(p.value)}</td>
                    <td class="pct">{pct(p.value).toFixed(0)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {many && (
              <>
                <h3 class="result-sub">{L.results.order} · {result.quantity} {L.unit.pcs}</h3>
                <table class="breakdown">
                  <tbody>
                    <tr><th scope="row">{L.results.cost}</th><td>{money(result.totalCost)}</td></tr>
                    <tr><th scope="row">{L.results.price}</th><td>{money(result.totalPrice)}</td></tr>
                    {hasTax && <tr><th scope="row">{L.results.tax}</th><td>{money(result.totalTax)}</td></tr>}
                    <tr class="strong">
                      <th scope="row">{L.results.total}</th>
                      <td data-testid="order-total">{money(result.totalFinalPrice)}</td>
                    </tr>
                  </tbody>
                </table>
              </>
            )}
          </section>
        </div>

        {!embed && (
          <section class="quote-form" aria-labelledby="quote-title">
            <h2 id="quote-title">{L.quote.title}</h2>
            <p class="field-hint">{L.quote.hint}</p>
            <div class="group-grid">
              {(['business', 'client', 'part'] as const).map((k) => (
                <div>
                  <label class="field-label" for={`q-${k}`}>{L.quote[k]}</label>
                  <input
                    id={`q-${k}`}
                    class="field-input"
                    type="text"
                    maxLength={120}
                    autocomplete={k === 'business' ? 'organization' : 'off'}
                    value={quote[k]}
                    onInput={(e) => setQuote({ ...quote, [k]: (e.currentTarget as HTMLInputElement).value })}
                  />
                </div>
              ))}
              <div>
                <label class="field-label" for="q-notes">{L.quote.notes}</label>
                <input
                  id="q-notes"
                  class="field-input"
                  type="text"
                  maxLength={500}
                  autocomplete="off"
                  value={quote.notes}
                  onInput={(e) => setQuote({ ...quote, notes: (e.currentTarget as HTMLInputElement).value })}
                />
              </div>
            </div>
            <button type="button" class="btn btn-primary" onClick={() => window.print()}>
              {L.quote.print}
            </button>
          </section>
        )}

        {pro && proModule && (
          <proModule.ProPanel
            {...pro}
            locale={L.locale}
            quote={quote}
            onQuote={setQuote}
            calculation={{ raw, units, currency, total: result.totalFinalPrice }}
            onOpen={(saved) => {
              const restored = sanitize({ ...saved, units: saved.units as Units });
              if (!restored) return;
              setRaw(restored.raw);
              setUnits(restored.units);
              setCurrency(restored.currency);
              setQuote(saved.text);
            }}
            onActive={setProActive}
            onSheet={setSheet}
          />
        )}
      </div>

      {!embed && (
        <section class="quote-sheet print-only" aria-hidden="true">
          <header>
            <span>
              {sheet?.logo && <img src={sheet.logo} alt="" />}
              <strong>{quote.business || ' '}</strong>
              {sheet?.businessContact && <small>{sheet.businessContact}</small>}
            </span>
            <span>{L.quote.heading}{sheet?.number && ` ${sheet.number}`}</span>
          </header>
          <p>
            {L.quote.date}: {today}
            {quote.client && <><br />{L.quote.client}: {quote.client}</>}
            {sheet?.clientContact && <><br />{sheet.clientContact}</>}
            {sheet?.validUntil && <><br />{sheet.validUntilLabel}: {sheet.validUntil}</>}
          </p>
          <table>
            <thead>
              <tr>
                <th>{L.quote.part}</th>
                <th>{L.quote.qty}</th>
                <th>{L.quote.unitPrice}</th>
                <th>{L.quote.subtotal}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{quote.part || '—'}</td>
                <td>{result.quantity}</td>
                <td>{money(result.pricePerPart)}</td>
                <td>{money(result.totalPrice)}</td>
              </tr>
            </tbody>
            <tfoot>
              {hasTax && (
                <tr>
                  <td colSpan={3}>{L.results.tax} ({trim(num(raw.tax), 2)}%)</td>
                  <td>{money(result.totalTax)}</td>
                </tr>
              )}
              <tr class="strong">
                <td colSpan={3}>{L.quote.totalDue}</td>
                <td>{money(result.totalFinalPrice)}</td>
              </tr>
            </tfoot>
          </table>
          <p>
            {L.quote.printTime}: {trim(num(raw.h), 0)} {L.unit.h} {trim(num(raw.m), 0)} {L.unit.min}
            <br />
            {L.quote.materialUsed}: {raw.g} {imperial ? L.unit.oz : L.unit.g}
          </p>
          {quote.notes && <p>{quote.notes}</p>}
        </section>
      )}
    </div>
  );
}
