import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { JSX } from 'preact';
import { activate, check, deactivate, needsCheck, withinGrace, type License, type LicenseProblem } from '../lib/license';
import {
  EMPTY, findClient, merge, nextNumber, sanitize, upsertClient, upsertQuote,
  type ProData, type QuoteText, type SavedQuote,
} from '../lib/quotes';
import { readSlicerFile, SlicerFileError, type SlicerData, type SlicerError } from '../lib/slicer';
import type { ProLabels } from '../i18n/pro';

export interface ProProps {
  labels: ProLabels;
  organizationId: string;
  portalUrl: string;
  /** The page that explains Pro and sells it. */
  pageUrl: string;
}
/** What Pro adds to the printed quote. */
export interface SheetExtras {
  logo: string;
  businessContact: string;
  clientContact: string;
  number: string;
  validUntil: string;
  validUntilLabel: string;
}

const LICENSE_KEY = 'pro:license:v1';
const DATA_KEY = 'pro:data:v1';
const PAGE_SIZE = 10;

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}
function write(key: string, value: unknown): boolean {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
function readLicense(): License | null {
  const x = read(LICENSE_KEY) as License | null;
  return x && typeof x.key === 'string' && typeof x.activationId === 'string' && typeof x.checkedAt === 'number' ? x : null;
}

/** Any image → a PNG of at most 600 × 240 px, so it prints sharp and takes little room. */
async function toLogo(file: File): Promise<string> {
  if (!/^image\/(png|jpeg|webp|svg\+xml)$/.test(file.type) || file.size > 5 * 1024 * 1024) throw new Error('type');
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    // An SVG without a size of its own reports 0.
    const width = image.naturalWidth || 600;
    const height = image.naturalHeight || 240;
    const scale = Math.min(600 / width, 240 / height, file.type === 'image/svg+xml' ? Infinity : 1);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width * scale));
    canvas.height = Math.max(1, Math.round(height * scale));
    canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/png');
  } finally {
    URL.revokeObjectURL(url);
  }
}

interface FileButtonProps {
  label: string;
  accept: string;
  onFile: (file: File) => void;
}
function FileButton({ label, accept, onFile }: FileButtonProps): JSX.Element {
  return (
    <label class="btn file-btn">
      {label}
      <input
        type="file"
        class="sr-only"
        accept={accept}
        onChange={(e) => {
          const input = e.currentTarget as HTMLInputElement;
          const file = input.files?.[0];
          // Cleared so choosing the same file again (sliced anew) works.
          input.value = '';
          if (file) onFile(file);
        }}
      />
    </label>
  );
}

interface SlicerProps {
  labels: ProLabels;
  onRead: (data: { grams: number | null; seconds: number | null }) => void;
}
export function ProSlicer({ labels, onRead }: SlicerProps): JSX.Element {
  const L = labels.slicer;
  const [parts, setParts] = useState('1');
  const [state, setState] = useState<{ name: string; data: SlicerData } | { error: SlicerError } | null>(null);
  const count = (text: string) => Math.max(1, Math.min(10_000, Number.parseInt(text, 10) || 1));
  const apply = (data: SlicerData, n: number) =>
    onRead({ grams: data.grams === null ? null : data.grams / n, seconds: data.seconds === null ? null : data.seconds / n });

  const load = async (file: File) => {
    try {
      const data = await readSlicerFile(file);
      setState({ name: file.name, data });
      apply(data, count(parts));
    } catch (error) {
      setState({ error: error instanceof SlicerFileError ? error.code : 'format' });
    }
  };

  return (
    <section class="pro-box" aria-labelledby="slicer-title">
      <h2 id="slicer-title">{L.title}</h2>
      <p class="field-hint">{L.hint}</p>
      <div class="pro-row">
        <FileButton label={L.choose} accept=".gcode,.gco,.g,.bgcode,.3mf" onFile={load} />
        <label class="toolbar-select">
          <span>{L.parts}</span>
          <input
            class="field-input pro-count"
            type="text"
            inputMode="numeric"
            maxLength={5}
            value={parts}
            onInput={(e) => {
              const text = (e.currentTarget as HTMLInputElement).value;
              setParts(text);
              if (state && 'data' in state) apply(state.data, count(text));
            }}
          />
        </label>
      </div>
      <div role="status">
        {state && 'error' in state && <p class="verdict is-bad">{L.errors[state.error]}</p>}
        {state && 'data' in state && (
          <>
            <p class="verdict is-ok">
              {L.done} {state.name}
              {state.data.plates > 1 && ` (${state.data.plates} ${L.plates})`}
            </p>
            {(state.data.grams === null || state.data.seconds === null) && <p class="status">{L.partial}</p>}
            {state.data.gramsFromLength && <p class="status">{L.fromLength}</p>}
          </>
        )}
      </div>
    </section>
  );
}

interface PanelProps extends ProProps {
  locale: string;
  quote: QuoteText;
  onQuote: (quote: QuoteText) => void;
  calculation: Pick<SavedQuote, 'raw' | 'units' | 'currency' | 'total'>;
  onOpen: (quote: SavedQuote) => void;
  onActive: (active: boolean) => void;
  onSheet: (extras: SheetExtras | null) => void;
}

type Status = 'none' | 'active' | 'ended' | 'offline';

export function ProPanel(props: PanelProps): JSX.Element {
  const { labels: L, organizationId, portalUrl, pageUrl, onActive } = props;
  const [license, setLicense] = useState<License | null>(null);
  const [status, setStatus] = useState<Status>('none');
  const [key, setKey] = useState('');
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<LicenseProblem | 'release' | null>(null);
  const [data, setData] = useState<ProData>(EMPTY);

  const verify = async (current: License) => {
    const answer = await check(current, organizationId);
    if (answer === 'valid') {
      const next = { ...current, checkedAt: Date.now() };
      write(LICENSE_KEY, next);
      setLicense(next);
      setStatus('active');
    } else if (answer === 'invalid') setStatus('ended');
    else setStatus(withinGrace(current) ? 'active' : 'offline');
  };

  useEffect(() => {
    setData(sanitize(read(DATA_KEY)));
    const saved = readLicense();
    if (!saved) return;
    setLicense(saved);
    if (withinGrace(saved)) setStatus('active');
    if (needsCheck(saved)) void verify(saved);
  }, []);
  useEffect(() => onActive(status === 'active'), [status]);

  /** Reads what is stored first: another tab may have saved a quote since this one was opened. */
  const update = (change: (data: ProData) => ProData): boolean => {
    const next = change(sanitize(read(DATA_KEY)));
    if (!write(DATA_KEY, next)) return false;
    setData(next);
    return true;
  };

  const submit = async (e: Event) => {
    e.preventDefault();
    if (busy || key.trim() === '') return;
    setBusy(true);
    setProblem(null);
    const result = await activate(key.trim(), organizationId);
    setBusy(false);
    if (!result.ok) {
      setProblem(result.problem);
      return;
    }
    write(LICENSE_KEY, result.license);
    setLicense(result.license);
    setKey('');
    setStatus('active');
  };

  const release = async () => {
    if (!license || busy) return;
    setBusy(true);
    const done = await deactivate(license, organizationId);
    setBusy(false);
    setProblem(done ? null : 'release');
    if (!done) return;
    write(LICENSE_KEY, null);
    setLicense(null);
    setStatus('none');
  };

  if (status === 'active') {
    return (
      <ActivePanel {...props} data={data} update={update}>
        <p class="pro-foot">
          <span>{L.active}</span>
          <a href={portalUrl} rel="noopener">{L.account}</a>
          <button type="button" class="link-btn" disabled={busy} onClick={release}>{L.release}</button>
        </p>
        {problem === 'release' && <p class="verdict is-bad" role="alert">{L.releaseFailed}</p>}
      </ActivePanel>
    );
  }

  const hasData = data.quotes.length > 0 || data.clients.length > 0;
  return (
    <section class="pro-box" aria-labelledby="pro-title">
      <h2 id="pro-title">{L.promoTitle}</h2>
      <p class="field-hint">{L.promoText}</p>
      {status !== 'none' && (
        <p class="verdict is-bad" role="alert">
          {L.problems[status]}{' '}
          {status === 'offline' && license && (
            <button type="button" class="link-btn" onClick={() => void verify(license)}>{L.retry}</button>
          )}
        </p>
      )}
      <p class="pro-row">
        <a class="btn" href={pageUrl}>{L.see}</a>
        {hasData && <button type="button" class="btn btn-quiet" onClick={() => download(data)}>{L.backup}</button>}
      </p>
      <details class="pro-key" open={status === 'ended'}>
        <summary>{L.haveKey}</summary>
        <form class="pro-row" onSubmit={submit}>
          <label class="sr-only" for="pro-key">{L.key}</label>
          <input
            id="pro-key"
            class="field-input"
            type="text"
            autocomplete="off"
            spellcheck={false}
            maxLength={120}
            placeholder={L.key}
            value={key}
            onInput={(e) => setKey((e.currentTarget as HTMLInputElement).value)}
          />
          <button type="submit" class="btn" disabled={busy}>{busy ? L.activating : L.activate}</button>
        </form>
        {problem && problem !== 'release' && (
          <p class="verdict is-bad" role="alert">
            {L.problems[problem]}{' '}
            {problem === 'refused' && <a href={portalUrl} rel="noopener">{L.account}</a>}
          </p>
        )}
      </details>
    </section>
  );
}

function download(data: ProData): void {
  const url = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `extrudekit-pro-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

interface ActiveProps extends PanelProps {
  data: ProData;
  update: (change: (data: ProData) => ProData) => boolean;
  children: preact.ComponentChildren;
}

function ActivePanel({ labels: L, locale, quote, onQuote, calculation, onOpen, onSheet, data, update, children }: ActiveProps): JSX.Element {
  const [clientContact, setClientContact] = useState('');
  const [current, setCurrent] = useState<{ id: string; number: string } | null>(null);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [search, setSearch] = useState('');
  const [shown, setShown] = useState(PAGE_SIZE);
  const [logoError, setLogoError] = useState(false);
  /** The contact that belongs to the client on screen. If the user typed another one, it is theirs to keep. */
  const filled = useRef('');

  const validUntil = useMemo(() => {
    const days = Number(data.validDays);
    if (!days) return '';
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toLocaleDateString(locale);
  }, [data.validDays, locale]);

  useEffect(() => {
    onSheet({
      logo: data.logo,
      businessContact: data.businessContact,
      clientContact,
      number: current?.number ?? '',
      validUntil,
      validUntilLabel: L.validUntil,
    });
  }, [data.logo, data.businessContact, clientContact, current, validUntil]);
  // Without Pro the printed quote goes back to the free one.
  useEffect(() => () => onSheet(null), []);

  // Typing the name of a saved client brings its contact; changing to another name takes it away.
  useEffect(() => {
    if (clientContact !== '' && clientContact !== filled.current) return;
    filled.current = findClient(data.clients, quote.client)?.contact ?? '';
    setClientContact(filled.current);
  }, [quote.client, data.clients]);

  const set = (change: Partial<ProData>) => {
    if (!update((d) => ({ ...d, ...change }))) setMessage({ ok: false, text: L.saveFailed });
  };

  const save = () => {
    const now = new Date();
    let saved = current;
    const ok = update((d) => {
      saved ??= { id: `${now.getTime()}-${Math.random().toString(36).slice(2, 8)}`, number: nextNumber(d.quotes, now.getFullYear()) };
      return {
        ...d,
        clients: upsertClient(d.clients, { name: quote.client, contact: clientContact }),
        quotes: upsertQuote(d.quotes, { ...saved, savedAt: now.toISOString(), text: quote, clientContact, ...calculation }),
      };
    });
    if (ok) {
      setCurrent(saved);
      filled.current = clientContact.trim();
      setClientContact(filled.current);
    }
    setMessage(ok ? { ok, text: `${L.saved} ${saved!.number}` } : { ok, text: L.saveFailed });
  };

  const startNew = () => {
    setCurrent(null);
    setClientContact('');
    setMessage(null);
    onQuote({ ...quote, client: '', part: '', notes: '' });
  };

  const open = (q: SavedQuote) => {
    setCurrent({ id: q.id, number: q.number });
    filled.current = q.clientContact;
    setClientContact(q.clientContact);
    setMessage(null);
    onOpen(q);
    document.querySelector('.calc')?.scrollIntoView();
  };

  const remove = (q: SavedQuote) => {
    if (!confirm(L.confirmRemove.replace('{n}', q.number))) return;
    update((d) => ({ ...d, quotes: d.quotes.filter((x) => x.id !== q.id) }));
    if (current?.id === q.id) setCurrent(null);
  };

  const restore = async (file: File) => {
    try {
      const parsed: unknown = JSON.parse(await file.text());
      if (typeof parsed !== 'object' || parsed === null || !('quotes' in parsed)) throw new Error('not a backup');
      const ok = update((d) => merge(d, sanitize(parsed)));
      setMessage({ ok, text: ok ? L.restored : L.saveFailed });
    } catch {
      setMessage({ ok: false, text: L.restoreFailed });
    }
  };

  const needle = search.trim().toLocaleLowerCase();
  const matches = data.quotes.filter((q) =>
    `${q.number} ${q.text.client} ${q.text.part}`.toLocaleLowerCase().includes(needle),
  );
  const money = (q: SavedQuote) => {
    try {
      return new Intl.NumberFormat(locale, { style: 'currency', currency: q.currency }).format(q.total);
    } catch {
      return q.total.toFixed(2);
    }
  };
  const textField = (id: string, label: string, value: string, onInput: (v: string) => void, max = 200) => (
    <div>
      <label class="field-label" for={id}>{label}</label>
      <input
        id={id}
        class="field-input"
        type="text"
        autocomplete="off"
        maxLength={max}
        value={value}
        onInput={(e) => onInput((e.currentTarget as HTMLInputElement).value)}
      />
    </div>
  );

  return (
    <section class="pro-box" aria-labelledby="pro-title">
      <h2 id="pro-title">{L.clientTitle}</h2>
      <div class="group-grid">
        {data.clients.length > 0 && (
          <div>
            <label class="field-label" for="p-client">{L.clientPick}</label>
            <select
              id="p-client"
              class="field-input"
              value={findClient(data.clients, quote.client)?.name ?? ''}
              onChange={(e) => {
                const client = findClient(data.clients, (e.currentTarget as HTMLSelectElement).value);
                if (!client) return;
                onQuote({ ...quote, client: client.name });
                filled.current = client.contact;
                setClientContact(client.contact);
              }}
            >
              <option value="">{L.clientChoose}</option>
              {data.clients.map((c) => <option value={c.name}>{c.name}</option>)}
            </select>
          </div>
        )}
        {textField('p-contact', L.clientContact, clientContact, setClientContact)}
      </div>
      <div class="pro-row">
        <button type="button" class="btn btn-primary" onClick={save}>
          {current ? `${L.saveChanges} ${current.number}` : L.save}
        </button>
        <button type="button" class="btn btn-quiet" onClick={startNew}>{L.newQuote}</button>
      </div>
      <div role="status">
        {message && <p class={`verdict ${message.ok ? 'is-ok' : 'is-bad'}`}>{message.text}</p>}
      </div>

      <h3>{L.history}</h3>
      {data.quotes.length === 0 ? (
        <p class="field-hint">{L.none}</p>
      ) : (
        <>
          <label class="sr-only" for="p-search">{L.search}</label>
          <input
            id="p-search"
            class="field-input"
            type="search"
            placeholder={L.search}
            value={search}
            onInput={(e) => {
              setSearch((e.currentTarget as HTMLInputElement).value);
              setShown(PAGE_SIZE);
            }}
          />
          <ul class="pro-list" data-testid="history">
            {matches.slice(0, shown).map((q) => (
              <li key={q.id}>
                <div>
                  <strong>{q.text.client || L.noClient}</strong>
                  <span>{[q.number, q.text.part, new Date(q.savedAt).toLocaleDateString(locale)].filter(Boolean).join(' · ')}</span>
                </div>
                <b>{money(q)}</b>
                <button type="button" class="link-btn" aria-label={`${L.open} ${q.number}`} onClick={() => open(q)}>{L.open}</button>
                <button type="button" class="link-btn" aria-label={`${L.remove} ${q.number}`} onClick={() => remove(q)}>{L.remove}</button>
              </li>
            ))}
          </ul>
          {matches.length === 0 && <p class="field-hint">{L.noMatch}</p>}
          {matches.length > shown && (
            <button type="button" class="btn btn-quiet" onClick={() => setShown(shown + PAGE_SIZE * 2)}>{L.more}</button>
          )}
        </>
      )}

      <h3>{L.brand}</h3>
      <div class="group-grid">
        {textField('p-business', L.businessContact, data.businessContact, (v) => set({ businessContact: v }))}
        {textField('p-valid', L.validDays, data.validDays, (v) => set({ validDays: v.replace(/\D/g, '') }), 3)}
      </div>
      <div class="pro-row">
        {data.logo && <img class="pro-logo" src={data.logo} alt={L.logo} />}
        <FileButton
          label={data.logo ? L.logoChange : L.logoAdd}
          accept="image/png,image/jpeg,image/webp,image/svg+xml"
          onFile={(file) => {
            setLogoError(false);
            toLogo(file).then((logo) => set({ logo }), () => setLogoError(true));
          }}
        />
        {data.logo && <button type="button" class="btn btn-quiet" onClick={() => set({ logo: '' })}>{L.logoRemove}</button>}
      </div>
      {logoError && <p class="verdict is-bad" role="alert">{L.logoError}</p>}

      <p class="field-hint pro-storage">{L.storage}</p>
      <div class="pro-row">
        <button type="button" class="btn" onClick={() => download(data)}>{L.backup}</button>
        <FileButton label={L.restore} accept="application/json,.json" onFile={restore} />
      </div>
      {children}
    </section>
  );
}
