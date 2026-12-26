import type { JSX } from 'preact';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'preact/hooks';
import { SITE } from '../../config/site';
import { STUDIO_LABELS } from '../../i18n/studio';
import { count } from '../../lib/measure';
import { initial, normalize } from '../../studio/design';
import { safeName } from '../../studio/files';
import { FONTS } from '../../studio/fontList';
import { BED_LIMITS, BEDS, type Bed } from '../../studio/plates';
import { PRODUCTS, product } from '../../studio/products';
import type { Design, ProductId } from '../../studio/types';
import type { ProProps } from '../ProPanel';
import { useLicense } from '../License';
import { num, NumField, parseNum, SelectField, trim } from '../ui';
import { useSeen } from '../useModel';
import BatchPanel, { problemText } from './BatchPanel';
import ColorViewer, { type Shown } from './ColorViewer';
import { saveFile } from './save';
import { StudioError, useStudio } from './useStudio';

interface Props {
  locale: 'en' | 'es';
  /** Product chosen when the page opens. */
  start: ProductId;
  pro: (ProProps & { checkoutUrl: string; price: number }) | null;
  licenseUrl: string;
}
const STORE = 'studio:v1';
type Raw = Record<string, string>;
interface BedChoice {
  id: string;
  w: string;
  h: string;
}

/** The design without the names, which are never stored. */
function restore(start: ProductId): { design: Design; bed: BedChoice } | null {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) ?? 'null') as { designs?: Record<string, Design>; bed?: BedChoice } | null;
    if (!saved) return null;
    const d = saved.designs?.[start];
    const bed = saved.bed && typeof saved.bed.id === 'string' ? saved.bed : { id: '256', w: '256', h: '256' };
    return { design: normalize({ ...initial(start), ...d, product: start, text: '', text2: '' }), bed: { id: String(bed.id), w: String(bed.w), h: String(bed.h) } };
  } catch {
    return null;
  }
}
function store(design: Design, bed: BedChoice): void {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) ?? '{}') as { designs?: object };
    localStorage.setItem(STORE, JSON.stringify({ designs: { ...saved.designs, [design.product]: { ...design, text: '', text2: '' } }, bed }));
  } catch {
    /* blocked storage: the tool still works */
  }
}

export default function SellerStudio({ locale, start, pro, licenseUrl }: Props): JSX.Element {
  const L = STUDIO_LABELS[locale];
  const demo = locale === 'es' ? 'Sofía' : 'Olivia';
  const root = useRef<HTMLDivElement>(null);
  const seen = useSeen(root);
  const studio = useStudio();
  const access = useLicense(pro?.organizationId ?? '');
  const [tab, setTab] = useState<'one' | 'batch'>('one');
  const [design, setDesign] = useState<Design>(() => initial(start, demo));
  const [sizes, setSizes] = useState<Raw>({});
  const [bed, setBed] = useState<BedChoice>({ id: '256', w: '256', h: '256' });
  const [shown, setShown] = useState<Shown | null>(null);
  const [problem, setProblem] = useState('');
  const [busy, setBusy] = useState(false);
  const p = product(design.product);
  const sizeText = (id: string) => sizes[id] ?? trim(design.size[id]!, 2);

  useLayoutEffect(() => {
    const saved = restore(start);
    // Whatever was typed before the script loaded is kept.
    const typed = (document.getElementById('s-text') as HTMLInputElement | null)?.value;
    if (saved) setBed(saved.bed);
    if (saved || typed !== demo) setDesign((d) => ({ ...(saved?.design ?? d), text: typed ?? demo }));
    count('studio-visit');
  }, []);

  const change = (patch: Partial<Design>) => setDesign((d) => normalizeKeepingText({ ...d, ...patch }));
  const choose = (id: ProductId) => {
    if (id === design.product) return;
    const saved = restore(id)?.design ?? initial(id);
    setSizes({});
    setDesign({ ...saved, text: design.text, text2: saved.text2 });
  };
  const setSize = (id: string) => (value: string) => {
    setSizes((s) => ({ ...s, [id]: value }));
    const field = p.sizes.find((f) => f.id === id)!;
    const n = parseNum(value);
    // Half-typed numbers wait: only values inside the limits change the piece.
    if (n !== null && n >= field.min && n <= field.max) change({ size: { ...design.size, [id]: n } });
  };

  const key = JSON.stringify(design);
  const isFirst = useRef(true);
  useEffect(() => {
    if (!seen) return;
    let old = false;
    const timer = setTimeout(async () => {
      try {
        const { pieces } = await studio.ask<'built'>({ type: 'build', design });
        if (old) return;
        setShown({ design, pieces });
        setProblem('');
        if (!isFirst.current) {
          count('studio-piece');
          store(design, bed);
        }
        isFirst.current = false;
      } catch (e) {
        if (!old) setProblem(e instanceof StudioError ? problemText(L, e.problem, e.detail) : problemText(L, 'failed'));
      }
    }, 150);
    return () => {
      old = true;
      clearTimeout(timer);
    };
  }, [key, seen]);
  useEffect(() => {
    if (!isFirst.current) store(design, bed);
  }, [bed]);

  const bedSize: Bed = useMemo(() => {
    const preset = BEDS.find((b) => b.id === bed.id);
    const clamp = (t: string) => Math.min(BED_LIMITS.max, Math.max(BED_LIMITS.min, num(t) || 220));
    return preset ? { w: preset.w, h: preset.h } : { w: clamp(bed.w), h: clamp(bed.h) };
  }, [bed]);

  const download = (format: '3mf' | 'stl') => async () => {
    setBusy(true);
    try {
      const name = [design.text, design.text2].filter(Boolean).join(' ') || L.names[design.product]!;
      const { bytes, ext } = await studio.ask<'file'>({ type: 'file', design, format, bed: bedSize, name });
      saveFile(bytes, `${safeName(name)}-${design.product}.${ext}`, ext === 'zip' ? 'application/zip' : ext === '3mf' ? 'model/3mf' : 'model/stl');
      count('studio-piece');
    } catch (e) {
      setProblem(e instanceof StudioError ? problemText(L, e.problem, e.detail) : problemText(L, 'failed'));
    }
    setBusy(false);
  };

  const report = `mailto:${SITE.contactEmail}?subject=${encodeURIComponent(`${L.reportSubject}: ${L.names[design.product]}`)}&body=${encodeURIComponent(
    `${L.reportBody}\n${[design.product, design.style, design.font, ...Object.entries(design.option).map(([k, v]) => `${k}: ${v}`), ...Object.entries(design.size).map(([k, v]) => `${k}: ${v} mm`)].join('\n')}`,
  )}`;
  const uses = p.uses(design.style);
  const ready = shown !== null && problem === '';

  return (
    <div class="calc studio" ref={root}>
      <div class="studio-top">
        <fieldset class="studio-products">
          <legend class="sr-only">{L.product}</legend>
          {PRODUCTS.map((x) => (
            <label class={`seg-item ${x.id === design.product ? 'is-on' : ''}`}>
              <input type="radio" name="product" class="sr-only" checked={x.id === design.product} onChange={() => choose(x.id)} />
              {L.names[x.id]}
            </label>
          ))}
        </fieldset>
        {pro && (
          <fieldset class="seg">
            <legend class="sr-only">{L.tabsLabel}</legend>
            {(['one', 'batch'] as const).map((t) => (
              <label class={`seg-item ${tab === t ? 'is-on' : ''}`}>
                <input type="radio" name="mode" class="sr-only" checked={tab === t} onChange={() => setTab(t)} />
                {L.tabs[t]}
              </label>
            ))}
          </fieldset>
        )}
      </div>

      <div class="calc-grid studio-grid">
        <section class="calc-result" aria-label={L.preview}>
          <ColorViewer shown={shown} label={L.preview} hint={L.previewHint} />
          <div role="status">
            {problem ? <p class="verdict is-bad">{problem}</p> : (
              <p class="status">
                {shown ? `${L.size}: ${shown.pieces.map((x) => `${x.id === design.product ? '' : `${L.names[x.id]} `}${x.size.map((n) => trim(n, 0)).join(' × ')} mm`).join(' · ')}` : L.loading}
              </p>
            )}
          </div>
          {tab === 'one' && (
            <>
              <div class="download-row studio-downloads">
                <button type="button" class="btn btn-primary" disabled={!ready || busy} onClick={download('3mf')}>{busy ? L.downloading : L.download3mf}</button>
                <button type="button" class="btn" disabled={!ready || busy} onClick={download('stl')}>{L.downloadStl}</button>
              </div>
              {pro && (
                <p class="studio-many">
                  <button type="button" class="btn btn-quiet" onClick={() => {
                    setTab('batch');
                    requestAnimationFrame(() => document.getElementById('orders')?.scrollIntoView({ behavior: 'smooth' }));
                  }}>{L.many} →</button>
                </p>
              )}
              <p class="field-hint">
                {access.status === 'active' ? L.commercial : L.personal} <a href={licenseUrl}>{L.license}</a>
              </p>
            </>
          )}
          {design.product === 'lamp' && <p class="field-hint"><strong>{L.lamp}</strong></p>}
          <p class="field-hint">{L.sliced} <a href={report}>{L.report}</a></p>
        </section>

        <form class="calc-form" onSubmit={(e) => e.preventDefault()}>
          <fieldset class="group">
            <legend>{L.names[design.product]}</legend>
            <div class="group-grid">
              <div>
                <label class="field-label" for="s-text">{L.text}</label>
                <input id="s-text" class="field-input" type="text" autocomplete="off" maxLength={60} value={design.text} aria-invalid={problem !== ''} onInput={(e) => change({ text: (e.currentTarget as HTMLInputElement).value })} />
              </div>
              {p.twoLines && (
                <div>
                  <label class="field-label" for="s-text2">{L.text2}</label>
                  <input id="s-text2" class="field-input" type="text" autocomplete="off" maxLength={60} value={design.text2} onInput={(e) => change({ text2: (e.currentTarget as HTMLInputElement).value })} />
                </div>
              )}
              <SelectField id="font" label={L.font} value={design.font} options={FONTS.map((f) => ({ value: f.id, label: f.name }))} onChange={(font) => change({ font })} />
            </div>
            <p class="field-label" id="style-label" style="margin-top:.75rem">{L.style}</p>
            <div class="chips" role="radiogroup" aria-labelledby="style-label">
              {p.styles.map((s) => (
                <label class={`seg-item ${design.style === s ? 'is-on' : ''}`}>
                  <input type="radio" name="style" class="sr-only" checked={design.style === s} onChange={() => change({ style: s })} />
                  {L.styles[s]}
                </label>
              ))}
            </div>
            <p class="field-label" style="margin-top:.75rem">{L.colors}</p>
            <div class="swatches">
              {p.slots.map((slot, i) => uses.includes(i) && (
                <label>
                  <input type="color" value={design.colors[i]} onInput={(e) => change({ colors: design.colors.map((c, j) => (j === i ? (e.currentTarget as HTMLInputElement).value : c)) })} />
                  {L.slots[slot.id]}
                </label>
              ))}
            </div>
          </fieldset>
          <details class="group studio-sizes">
            <summary>{L.sizes}</summary>
            <div class="group-grid">
              {p.options.filter((o) => !o.styles || o.styles.includes(design.style)).map((o) => (
                <SelectField id={`o-${o.id}`} label={L.options[o.id]!.label!} value={design.option[o.id]!} options={o.values.map((v) => ({ value: v, label: L.options[o.id]![v]! }))} onChange={(v) => change({ option: { ...design.option, [o.id]: v } })} />
              ))}
              {p.sizes.map((f) => (
                <NumField id={`z-${f.id}`} label={L.fields[f.id]!} unit="mm" hint={`${f.min}–${f.max}`} value={sizeText(f.id)} onInput={setSize(f.id)} />
              ))}
            </div>
          </details>
          <fieldset class="group">
            <legend>{L.bed}</legend>
            <div class="group-grid studio-bed">
              <SelectField id="bed" label={L.bed} value={bed.id} options={[...BEDS.map((b) => b.id), 'custom'].map((id) => ({ value: id, label: L.beds[id]! }))} onChange={(id) => setBed({ ...bed, id })} />
              {bed.id === 'custom' && (
                <>
                  <NumField id="bedw" label={L.bedW} unit="mm" hint={`${BED_LIMITS.min}–${BED_LIMITS.max}`} value={bed.w} onInput={(w) => setBed({ ...bed, w })} />
                  <NumField id="bedh" label={L.bedH} unit="mm" hint={`${BED_LIMITS.min}–${BED_LIMITS.max}`} value={bed.h} onInput={(h) => setBed({ ...bed, h })} />
                </>
              )}
            </div>
          </fieldset>
        </form>
      </div>
      {pro && tab === 'batch' && <BatchPanel labels={L} design={design} bed={bedSize} access={access} pro={pro} licenseUrl={licenseUrl} />}
    </div>
  );
}

/** Limits everything but the words, which are kept exactly as they are typed. */
function normalizeKeepingText(d: Design): Design {
  return { ...normalize(d), text: d.text, text2: product(d.product).twoLines ? d.text2 : '' };
}
