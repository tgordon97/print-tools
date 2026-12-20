import { useLayoutEffect, useRef, useState } from 'preact/hooks';
import type { JSX } from 'preact';

/** Parses "1.5", "1,5" or "" (→ 0). Returns null when the text is not a number. */
export function parseNum(text: string): number | null {
  const t = text.trim().replace(',', '.');
  if (t === '') return 0;
  if (!/^\d*\.?\d*$/.test(t) || t === '.') return null;
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

export const num = (text: string): number => parseNum(text) ?? 0;
export const trim = (n: number, decimals: number): string =>
  Number.isFinite(n) ? String(Number(n.toFixed(decimals))) : '0';

function readStorage(key: string): unknown {
  try {
    const text = localStorage.getItem(key);
    return text ? JSON.parse(text) : null;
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

type State = Record<string, string>;

/**
 * Tool state as short string values, restored from (in order of priority)
 * what was typed before the script loaded, the shared link, and localStorage;
 * then kept in sync with both. Keys listed in `choices` must be one of the
 * given options; every other key must parse as a number.
 */
export function useToolState<T extends State>(
  storageKey: string,
  defaults: T,
  choices: Partial<Record<keyof T, readonly string[]>> = {},
): [T, (patch: Partial<T>) => void, () => void] {
  const [state, setState] = useState<T>(defaults);
  const ready = useRef(false);
  const keys = Object.keys(defaults) as (keyof T & string)[];

  const valid = (k: keyof T & string, v: unknown): v is string => {
    if (typeof v !== 'string' || v.length > 16) return false;
    const options = choices[k];
    return options ? options.includes(v) : parseNum(v) !== null;
  };

  // Layout effect: runs before the browser handles any input, so an early click or selection
  // is applied on top of the restored state instead of being overwritten by it.
  useLayoutEffect(() => {
    const next: State = { ...defaults };
    const params = new URLSearchParams(location.search);
    const fromUrl = keys.some((k) => params.has(k));
    const saved = fromUrl ? null : (readStorage(storageKey) as State | null);
    for (const k of keys) {
      const v = fromUrl ? params.get(k) : saved?.[k];
      if (valid(k, v)) next[k] = v;
    }
    // Anything typed before the script loaded is still in the DOM: keep it.
    for (const k of keys) {
      if (choices[k]) continue;
      const el = document.getElementById(`f-${k}`) as HTMLInputElement | null;
      if (el && !el.readOnly && el.value !== defaults[k] && valid(k, el.value)) next[k] = el.value;
    }
    setState(next as T);
    ready.current = true;
  }, []);

  // Layout effect: saved synchronously, so leaving the page right after typing loses nothing.
  useLayoutEffect(() => {
    // `state === defaults` is only true before the restore above has been applied.
    if (!ready.current || state === defaults) return;
    writeStorage(storageKey, state);
    const params = new URLSearchParams();
    for (const k of keys) if (state[k] !== defaults[k]) params.set(k, state[k]);
    const q = params.toString();
    try {
      history.replaceState(null, '', location.pathname + (q ? `?${q}` : '') + location.hash);
    } catch {
      /* sandboxed iframe */
    }
  }, [state]);

  const patch = (p: Partial<T>) => setState((s) => ({ ...s, ...p }));
  const reset = () => setState({ ...defaults });
  return [state, patch, reset];
}

interface NumFieldProps {
  id: string;
  label: string;
  unit: string;
  hint?: string;
  value: string;
  onInput: (value: string) => void;
}

export function NumField({ id, label, unit, hint, value, onInput }: NumFieldProps): JSX.Element {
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
          onInput={(e) => onInput((e.currentTarget as HTMLInputElement).value)}
        />
        <span class="field-unit" aria-hidden="true">{unit}</span>
      </div>
      {hint && <p class="field-hint" id={`h-${id}`}>{hint}</p>}
    </div>
  );
}

interface SelectFieldProps {
  id: string;
  label: string;
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
}

export function SelectField({ id, label, value, options, onChange }: SelectFieldProps): JSX.Element {
  return (
    <div>
      <label class="field-label" for={`f-${id}`}>{label}</label>
      <select
        id={`f-${id}`}
        class="field-input"
        value={value}
        onChange={(e) => onChange((e.currentTarget as HTMLSelectElement).value)}
      >
        {options.map((o) => <option value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

export const CURRENCIES = [
  'USD', 'EUR', 'GBP', 'CAD', 'AUD', 'NZD', 'MXN', 'ARS', 'BRL', 'CLP', 'COP', 'PEN',
  'INR', 'JPY', 'CHF', 'SEK', 'NOK', 'DKK', 'PLN', 'ZAR',
] as const;

export function moneyFormatter(locale: string, currency: string): (n: number) => string {
  try {
    const f = new Intl.NumberFormat(locale, { style: 'currency', currency });
    return (n) => f.format(n);
  } catch {
    return (n) => `${currency} ${n.toFixed(2)}`;
  }
}

export function numberFormatter(locale: string, decimals: number): (n: number) => string {
  const f = new Intl.NumberFormat(locale, { maximumFractionDigits: decimals });
  return (n) => f.format(n);
}

interface ToolbarProps {
  labels: { units: string; metric: string; imperial: string; currency?: string };
  units: string;
  onUnits: (u: 'metric' | 'imperial') => void;
  currency?: string;
  onCurrency?: (c: string) => void;
}

export function Toolbar({ labels, units, onUnits, currency, onCurrency }: ToolbarProps): JSX.Element {
  return (
    <div class="calc-toolbar">
      <fieldset class="seg">
        <legend class="sr-only">{labels.units}</legend>
        {(['metric', 'imperial'] as const).map((u) => (
          <label class={`seg-item ${units === u ? 'is-on' : ''}`}>
            <input type="radio" name="units" class="sr-only" checked={units === u} onChange={() => onUnits(u)} />
            {u === 'metric' ? labels.metric : labels.imperial}
          </label>
        ))}
      </fieldset>
      {currency && onCurrency && (
        <label class="toolbar-select">
          <span>{labels.currency}</span>
          <select value={currency} onChange={(e) => onCurrency((e.currentTarget as HTMLSelectElement).value)}>
            {CURRENCIES.map((c) => <option value={c}>{c}</option>)}
          </select>
        </label>
      )}
    </div>
  );
}

export function ShareReset({ share, shared, reset }: { share: string; shared: string; reset: string } & { onReset?: never }): JSX.Element;
export function ShareReset(props: { share: string; shared: string; reset: string; onReset: () => void }): JSX.Element;
export function ShareReset(props: { share: string; shared: string; reset: string; onReset?: () => void }): JSX.Element {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked: the URL in the address bar is already shareable */
    }
  };
  return (
    <div class="calc-actions">
      <button type="button" class="btn" onClick={copy}>{copied ? props.shared : props.share}</button>
      {props.onReset && (
        <button type="button" class="btn btn-quiet" onClick={props.onReset}>{props.reset}</button>
      )}
    </div>
  );
}
