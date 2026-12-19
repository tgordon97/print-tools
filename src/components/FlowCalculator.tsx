import { useMemo } from 'preact/hooks';
import type { JSX } from 'preact';
import {
  areaRect, areaRounded, filamentFeed, flowAt, gramsPerHour, layerHeightsFor, MAX_LAYER_RATIO, maxSpeed, NOZZLES,
} from '../lib/flow';
import { MATERIALS } from '../lib/filament';
import type { FlowLabels } from '../i18n/flow';
import { num, numberFormatter, NumField, SelectField, ShareReset, trim, useToolState } from './ui';

const DEFAULTS = { nz: '0.4', w: '0.45', h: '0.2', q: '12', v: '120', mat: 'pla', rho: '1.24', fd: '1.75' };
const CHOICES = {
  nz: NOZZLES,
  mat: [...MATERIALS.map((m) => m.id), 'custom'],
  fd: ['1.75', '2.85'],
} as const;

interface Props {
  labels: FlowLabels;
  embed?: boolean;
}

export default function FlowCalculator({ labels: L }: Props): JSX.Element {
  const [s, set, reset] = useToolState('flow:v1', DEFAULTS, CHOICES);

  const c = useMemo(() => {
    const w = num(s.w);
    const h = num(s.h);
    const q = num(s.q);
    const v = num(s.v);
    const nozzle = num(s.nz);
    const rect = areaRect(w, h);
    const used = flowAt(v, rect);
    return {
      rect,
      speed: maxSpeed(q, rect),
      speedRounded: maxSpeed(q, areaRounded(w, h)),
      used,
      usedPct: q > 0 ? (used / q) * 100 : 0,
      margin: q - used,
      tooTall: h > nozzle * MAX_LAYER_RATIO + 1e-9,
      rows: layerHeightsFor(nozzle).map((lh) => ({ lh, speed: maxSpeed(q, areaRect(w, lh)) })),
      feed: filamentFeed(q, num(s.fd)),
      gh: gramsPerHour(q, num(s.rho)),
    };
  }, [s]);

  const n0 = useMemo(() => numberFormatter(L.locale, 0), [L.locale]);
  const n1 = useMemo(() => numberFormatter(L.locale, 1), [L.locale]);
  const n2 = useMemo(() => numberFormatter(L.locale, 2), [L.locale]);
  const n3 = useMemo(() => numberFormatter(L.locale, 3), [L.locale]);

  const pickNozzle = (nz: string) => {
    const n = Number(nz);
    // Sensible starting line: width 112.5 % of the nozzle, layer half the nozzle.
    set({ nz, w: String(Math.round(Math.round(n * 1125) / 10) / 100), h: trim(n * 0.5, 2) });
  };
  const pickMaterial = (id: string) => {
    const mat = MATERIALS.find((x) => x.id === id);
    set(mat ? { mat: id, rho: String(mat.density) } : { mat: 'custom' });
  };
  const over = c.margin < 0;
  const hoursPerKg = c.gh > 0 ? 1000 / c.gh : 0;

  return (
    <div class="calc">
      <div class="calc-grid">
        <form class="calc-form" onSubmit={(e) => e.preventDefault()} noValidate>
          <fieldset class="group">
            <legend>{L.groups.line}</legend>
            <div class="group-grid">
              <SelectField
                id="nz"
                label={L.nozzle}
                value={s.nz}
                onChange={pickNozzle}
                options={NOZZLES.map((n) => ({ value: n, label: `${Number(n).toFixed(2)} ${L.unit.mm}` }))}
              />
              <NumField id="w" label={L.width} unit={L.unit.mm} value={s.w} onInput={(w) => set({ w })} />
              <NumField id="h" label={L.height} unit={L.unit.mm} value={s.h} onInput={(h) => set({ h })} />
            </div>
            {c.tooTall && <p class="verdict is-bad" data-testid="too-tall">{L.tooTall}</p>}
          </fieldset>

          <fieldset class="group">
            <legend>{L.groups.limit}</legend>
            <div class="group-grid">
              <NumField id="q" label={L.maxFlow} unit={L.unit.flow} hint={L.maxFlowHint} value={s.q} onInput={(q) => set({ q })} />
            </div>
          </fieldset>

          <fieldset class="group">
            <legend>{L.groups.check}</legend>
            <div class="group-grid">
              <NumField id="v" label={L.speed} unit={L.unit.mms} value={s.v} onInput={(v) => set({ v })} />
            </div>
          </fieldset>

          <fieldset class="group">
            <legend>{L.groups.material}</legend>
            <div class="group-grid">
              <SelectField
                id="mat"
                label={L.material}
                value={s.mat}
                onChange={pickMaterial}
                options={[...MATERIALS.map((m) => ({ value: m.id, label: m.name })), { value: 'custom', label: L.custom }]}
              />
              <NumField id="rho" label={L.density} unit={L.unit.density} value={s.rho} onInput={(rho) => set({ rho, mat: 'custom' })} />
              <SelectField
                id="fd"
                label={L.filament}
                value={s.fd}
                onChange={(fd) => set({ fd })}
                options={CHOICES.fd.map((d) => ({ value: d, label: `${d} ${L.unit.mm}` }))}
              />
            </div>
          </fieldset>

          <ShareReset share={L.share} shared={L.shared} reset={L.reset} onReset={reset} />
        </form>

        <div class="calc-sticky" aria-hidden="true">
          <span>{L.results.maxSpeed} <b>{n0(c.speed)} {L.unit.mms}</b></span>
          <span>{L.results.flowAtSpeed.replace('{v}', trim(num(s.v), 0))} <b>{n1(c.used)} {L.unit.flow}</b></span>
        </div>

        <section class="calc-result" aria-labelledby="result-title" aria-live="polite">
          <h2 id="result-title" class="result-title">{L.results.title}</h2>
          <dl class="headline">
            <div class="headline-main">
              <dt>{L.results.maxSpeed}</dt>
              <dd data-testid="speed">{n0(c.speed)} {L.unit.mms}</dd>
            </div>
          </dl>
          <p class="result-note">
            {L.results.rounded}: <span data-testid="speed-rounded">{n0(c.speedRounded)} {L.unit.mms}</span>
          </p>

          <h3 class="result-sub">{L.results.flowAtSpeed.replace('{v}', trim(num(s.v), 0))}</h3>
          <div class="bar" role="img" aria-label={`${n0(c.usedPct)}% ${L.results.ofLimit}`}>
            <span style={{ width: `${Math.min(100, c.usedPct)}%`, background: over ? 'var(--danger)' : 'var(--c-5)' }} />
          </div>
          <table class="breakdown">
            <tbody>
              <tr>
                <th scope="row">{L.results.flowAtSpeed.replace('{v}', trim(num(s.v), 0))}</th>
                <td data-testid="used">{n1(c.used)} {L.unit.flow}</td>
              </tr>
              <tr><th scope="row">{L.results.ofLimit}</th><td data-testid="used-pct">{n0(c.usedPct)}%</td></tr>
            </tbody>
          </table>
          <p class={`verdict ${over ? 'is-bad' : 'is-ok'}`} data-testid="verdict">
            {(over ? L.results.over : L.results.ok).replace('{x}', n1(Math.abs(c.margin)))}
          </p>

          <h3 class="result-sub">{L.results.table}</h3>
          <p class="field-hint">{L.results.tableHint}</p>
          <table class="breakdown">
            <thead class="sr-only">
              <tr><th>{L.results.layer}</th><th>{L.results.maxSpeed}</th></tr>
            </thead>
            <tbody>
              {c.rows.map((r) => (
                <tr>
                  <th scope="row">{n2(r.lh)} {L.unit.mm}</th>
                  <td data-testid={`row-${r.lh}`}>{n0(r.speed)} {L.unit.mms}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <table class="breakdown" style={{ marginTop: '0.9rem' }}>
            <tbody>
              <tr><th scope="row">{L.results.section}</th><td data-testid="area">{n3(c.rect)} {L.unit.mm2}</td></tr>
              <tr><th scope="row">{L.results.feed}</th><td data-testid="feed">{n2(c.feed)} {L.unit.mms}</td></tr>
              <tr><th scope="row">{L.results.perHour}</th><td data-testid="gh">{n1(c.gh)} {L.unit.gh}</td></tr>
              <tr><th scope="row">{L.results.spool}</th><td data-testid="spool">{n1(hoursPerKg)} {L.unit.h}</td></tr>
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
