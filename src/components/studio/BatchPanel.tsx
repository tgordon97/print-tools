import type { JSX } from 'preact';
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { count } from '../../lib/measure';
import type { StudioLabels } from '../../i18n/studio';
import { safeName } from '../../studio/files';
import { guessColumns, parseTable, ROLES, toOrders, type Columns, type Order } from '../../studio/orders';
import type { Bed } from '../../studio/plates';
import type { Design } from '../../studio/types';
import type { Answer } from '../../studio/worker';
import type { ProProps } from '../ProPanel';
import { LicenseKey, LicenseNotice, type Access } from '../License';
import { SelectField } from '../ui';
import PlateMap from './PlateMap';
import { saveFile } from './save';
import { StudioError, useStudio } from './useStudio';

type Result = Extract<Answer, { type: 'batch' }>;
const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w)\}/g, (all, k: string) => String(values[k] ?? all));
export const problemText = (L: StudioLabels, problem: string, detail = ''): string => fill(L.problems[problem] ?? L.problems.failed!, { x: detail });

const EXAMPLE = 'Order ID,Quantity,Variations\n2101,1,"Primary color:Navy,Personalization:Sofia"\n2102,2,"Primary color:Terracotta,Personalization:Íñigo"\n2103,1,"Primary color:Forest green,Personalization:Zoë"\n2104,1,"Primary color:Navy,Personalization:Mateo"\n2105,1,"Primary color:Terracotta,Personalization:Olivia"\n2106,1,"Primary color:Forest green,Personalization:Noah"\n2107,1,"Primary color:Navy,Personalization:Maximiliana Rose"\n2108,1,"Primary color:Navy,Personalization:"';
const SHOWN_ROWS = 12;

interface Props {
  labels: StudioLabels;
  design: Design;
  bed: Bed;
  access: Access;
  pro: ProProps & { checkoutUrl: string; price: number };
  licenseUrl: string;
}

export default function BatchPanel({ labels: L, design, bed, access, pro, licenseUrl }: Props): JSX.Element {
  const B = L.batch;
  const studio = useStudio();
  const [text, setText] = useState('');
  const [header, setHeader] = useState<boolean | undefined>(undefined);
  const [chosen, setChosen] = useState<Partial<Columns>>({});
  const [result, setResult] = useState<{ data: Result; key: string; bed: Bed } | null>(null);
  const [progress, setProgress] = useState<{ text: string; done: number; total: number } | null>(null);
  const [message, setMessage] = useState('');
  const [paying, setPaying] = useState(false);
  const payBox = useRef<HTMLDivElement>(null);
  const outcome = useRef<HTMLHeadingElement>(null);

  const table = useMemo(() => parseTable(text, header), [text, header]);
  const columns: Columns = useMemo(() => ({ ...guessColumns(table), ...chosen }), [table, chosen]);
  const orders = useMemo(() => toOrders(table, columns), [table, columns]);
  // The name on the "one piece" tab does not change the batch.
  const key = JSON.stringify([{ ...design, text: '' }, bed, orders]);
  const fresh = result?.key === key;
  // What the batch found (letters the font lacks, pieces that do not fit) shows next to its row.
  const rows: Order[] = fresh ? result!.data.orders : orders;
  const bad = rows.filter((o) => o.problem);
  // The rows to fix go first when they would be hidden.
  const visible = rows.length > SHOWN_ROWS ? [...bad, ...rows.filter((o) => !o.problem)].slice(0, Math.max(SHOWN_ROWS, Math.min(bad.length, 60))) : rows;

  const load = (value: string) => {
    setText(value);
    setHeader(undefined);
    setChosen({});
    setMessage('');
    if (value.trim()) count('studio-list');
  };
  useEffect(() => {
    if (access.status === 'active') setPaying(false);
  }, [access.status]);

  const run = async () => {
    setMessage('');
    setPaying(false);
    setProgress({ text: fill(B.building, { a: 0, b: orders.length }), done: 0, total: orders.length });
    try {
      const data = await studio.ask<'batch'>({ type: 'batch', design, orders, bed }, (done, total) =>
        setProgress({ text: fill(B.building, { a: Math.min(done + 1, total), b: total }), done, total }));
      setResult({ data, key, bed });
      if (data.pieces === 0) setMessage(B.nothing);
      requestAnimationFrame(() => outcome.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }));
    } catch (e) {
      setMessage(e instanceof StudioError && e.problem === 'cancelled' ? B.cancelled : problemText(L, 'failed'));
    }
    setProgress(null);
  };
  const cancel = () => {
    studio.stop();
    // The worker that held the plates is gone, so they have to be arranged again.
    setResult(null);
  };

  const download = async () => {
    if (access.status !== 'active') {
      setPaying(true);
      requestAnimationFrame(() => payBox.current?.scrollIntoView({ block: 'center', behavior: 'smooth' }));
      return;
    }
    setProgress({ text: L.downloading, done: 0, total: 1 });
    try {
      const { bytes } = await studio.ask<'file'>({ type: 'zip', labels: { ...L.list, names: L.names } }, (done, total) =>
        setProgress({ text: fill(B.zipping, { a: done + 1, b: total }), done, total }));
      saveFile(bytes, `${safeName(L.names[design.product]!).toLowerCase()}-${new Date().toISOString().slice(0, 10)}.zip`, 'application/zip');
    } catch (e) {
      if (!(e instanceof StudioError && e.problem === 'cancelled')) setMessage(problemText(L, 'failed'));
    }
    setProgress(null);
  };

  const pick = (role: string) => (value: string) => setChosen((c) => ({ ...c, [role]: Number(value) }));
  const plates = result?.data.plates ?? [];

  return (
    <div class="studio-batch" id="orders">
      <fieldset class="group">
        <legend>{B.list}</legend>
        <p class="field-hint" id="list-hint">{B.intro}</p>
        <textarea
          class="field-input studio-list"
          rows={6}
          aria-label={B.list}
          aria-describedby="list-hint"
          placeholder={B.placeholder}
          spellcheck={false}
          autocomplete="off"
          value={text}
          onInput={(e) => load((e.currentTarget as HTMLTextAreaElement).value)}
        />
        <div class="pro-row">
          <label class="btn file-btn">
            {B.file}
            <input
              type="file"
              class="sr-only"
              accept=".csv,.tsv,.txt,text/csv,text/plain"
              onChange={(e) => {
                const input = e.currentTarget as HTMLInputElement;
                const file = input.files?.[0];
                input.value = '';
                if (file) void readText(file).then(load);
              }}
            />
          </label>
          <button type="button" class="btn btn-quiet" onClick={() => load(EXAMPLE)}>{B.example}</button>
        </div>
        <p class="field-hint">{B.private}</p>
      </fieldset>

      {table.rows.length > 0 && (
        <fieldset class="group">
          <legend>{B.columns}</legend>
          <label class="check-row">
            <input type="checkbox" checked={table.hasHeader} onChange={(e) => { setHeader((e.currentTarget as HTMLInputElement).checked); setChosen({}); }} />
            {B.header}
          </label>
          {table.headers.length > 1 && (
            <div class="group-grid" style="margin-top:.75rem">
              {ROLES.filter((r) => r !== 'line2' || design.product === 'sign').map((role) => (
                <SelectField
                  id={`col-${role}`}
                  label={B.roles[role]!}
                  value={String(columns[role])}
                  options={[...(role === 'name' ? [] : [{ value: '-1', label: B.none }]), ...table.headers.map((h, i) => ({ value: String(i), label: /^\d+$/.test(h) ? `${h}: ${table.rows[0]?.[i] ?? ''}` : h }))]}
                  onChange={pick(role)}
                />
              ))}
            </div>
          )}
          <div class="table-scroll" role="region" aria-label={B.table} tabIndex={0}>
            <table class="breakdown studio-table">
              <thead>
                <tr><th>{B.row}</th><th>{B.roles.name}</th><th>{B.roles.quantity}</th><th>{B.roles.color}</th>{columns.order >= 0 && <th>{B.roles.order}</th>}</tr>
              </thead>
              <tbody>
                {visible.map((o) => (
                  <tr key={o.row} class={o.problem ? 'is-bad' : ''}>
                    <td>{o.row}</td>
                    <td class="wrap">{o.name}{design.product === 'sign' && o.line2 && <small> · {o.line2}</small>}
                      {o.problem && <span class="state">{problemText(L, o.problem === 'empty' ? 'noName' : o.problem, o.detail)}</span>}
                    </td>
                    <td>{o.quantity}</td>
                    <td>{(o.colors.length ? o.colors : design.colors.slice(0, 1)).map((c) => <i class="dot" style={{ background: c }} />)}</td>
                    {columns.order >= 0 && <td class="wrap">{o.order}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {rows.length > visible.length && <p class="field-hint">{fill(B.more, { n: rows.length - visible.length })}</p>}
          <div class="pro-row">
            <button type="button" class="btn btn-primary" disabled={progress !== null || orders.every((o) => o.problem)} onClick={run}>{B.build}</button>
            {progress && <button type="button" class="btn" onClick={cancel}>{B.cancel}</button>}
          </div>
          {progress && (
            <div class="studio-progress">
              <progress max={progress.total || 1} value={progress.done} aria-label={progress.text} />
              <span>{progress.text}</span>
            </div>
          )}
        </fieldset>
      )}
      <div role="status">{message && <p class="verdict is-bad">{message}</p>}</div>

      {result && plates.length > 0 && (
        <section class={`group studio-result ${fresh ? '' : 'is-stale'}`} aria-labelledby="plates-title">
          <h2 id="plates-title" ref={outcome}>
            {fill(plates.length === 1 ? B.result1 : B.result, { p: result.data.pieces, n: plates.length })}
          </h2>
          {!fresh && <p class="verdict is-bad">{B.stale}</p>}
          {fresh && bad.length > 0 && <p class="field-hint">{bad.length === 1 ? B.skipped1 : fill(B.skipped, { n: bad.length })}</p>}
          {result.data.cut && <p class="verdict is-bad">{B.cut}</p>}
          <p class="field-hint">{B.swap}</p>
          <div class="plate-grid">
            {plates.map((plate, i) => (
              <figure key={i}>
                <PlateMap plate={plate} drawings={result.data.drawings} bed={result.bed} label={`${B.plate} ${i + 1}: ${fill(B.result1, { p: plate.placed.length })}`} />
                <figcaption>
                  <strong>{B.plate} {i + 1}</strong>
                  <span>{plate.colors.map((c) => <i class="dot" style={{ background: c }} />)}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <div class="pro-row">
            <button type="button" class="btn btn-primary" disabled={!fresh || progress !== null} onClick={download}>{B.download}</button>
          </div>
          <p class="field-hint">{B.ready}</p>
          {paying && (
            <div class="pro-box" ref={payBox} aria-labelledby="pay-title" role="region">
              <h2 id="pay-title">{L.pay.title}</h2>
              <p class="field-hint">{L.pay.text}</p>
              <ul class="pay-points">{L.pay.points.map((p) => <li>{p}</li>)}</ul>
              <p class="pay-price">{fill(L.pay.price, { n: pro.price })}</p>
              <LicenseNotice labels={pro.labels} access={access} />
              <p class="pro-row">
                <a class="btn btn-primary" href={pro.checkoutUrl} target="_blank" rel="noopener" onClick={() => count('studio-pro-click')}>{L.pay.buy}</a>
                <a href={licenseUrl}>{L.license}</a>
              </p>
              <p class="field-hint">{L.pay.keep}</p>
              <LicenseKey labels={pro.labels} access={access} portalUrl={pro.portalUrl} onActivated={() => count('studio-activated')} />
            </div>
          )}
        </section>
      )}
    </div>
  );
}

/** Older spreadsheets save CSV files in the Windows encoding, where accents would turn into odd signs. */
async function readText(file: File): Promise<string> {
  const bytes = await file.slice(0, 5 * 1024 * 1024).arrayBuffer();
  const view = new Uint8Array(bytes);
  if (view[0] === 0xff && view[1] === 0xfe) return new TextDecoder('utf-16le').decode(bytes);
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder('windows-1252').decode(bytes);
  }
}
