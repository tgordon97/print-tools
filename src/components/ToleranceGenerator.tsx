import type { JSX } from 'preact';
import { useRef } from 'preact/hooks';
import { SITE } from '../config/site';
import type { GeneratorLabels } from '../i18n/generators';
import {
  buildCouponPin, buildCouponPlate, buildCouponSet, clearances, couponLayout, normalizeCoupon, pinSize,
  type CouponParams,
} from '../lib/geometry/coupon';
import type { M, Solid } from '../lib/geometry/shapes';
import StlViewer from './StlViewer';
import { num, NumField, ShareReset, useToolState } from './ui';
import { downloadStl, useModel, useSeen } from './useModel';

const DEFAULTS = { d: '8', t: '5', c0: '0.1', st: '0.05', n: '6' };

interface Props {
  labels: GeneratorLabels;
  embed?: boolean;
}

export default function ToleranceGenerator({ labels: L }: Props): JSX.Element {
  const [s, set, reset] = useToolState('tolerance:v1', DEFAULTS);
  const C = L.coupon;
  const typed: CouponParams = {
    pinDiameter: num(s.d), thickness: num(s.t), firstClearance: num(s.c0), step: num(s.st), count: num(s.n),
  };
  const p = normalizeCoupon(typed);
  const adjusted = (Object.keys(p) as (keyof CouponParams)[]).some((k) => Math.abs(p[k] - typed[k]) > 1e-9);
  const layout = couponLayout(p);
  const pin = pinSize(p);
  const list = clearances(p);
  const view = useRef<HTMLElement>(null);
  const seen = useSeen(view);
  const { model, status } = useModel((m) => buildCouponSet(m, p), JSON.stringify(p), seen);

  const fmt = (n: number) => n.toLocaleString(L.locale, { maximumFractionDigits: 2 });
  const fixed = (n: number) => n.toLocaleString(L.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const name = `tolerance-test-${p.pinDiameter}mm`;
  const save = (part: string, build: (m: M) => Solid) => () =>
    void downloadStl(build, `${name}-${part}.stl`, `${SITE.name} tolerance test ${part}`);

  return (
    <div class="calc">
      <div class="calc-grid">
        <form class="calc-form" onSubmit={(e) => e.preventDefault()} noValidate>
          <fieldset class="group">
            <legend>{C.groups.pin}</legend>
            <div class="group-grid">
              <NumField id="d" label={C.pin} unit={L.unit.mm} hint={C.pinHint} value={s.d} onInput={(d) => set({ d })} />
              <NumField id="t" label={C.thickness} unit={L.unit.mm} value={s.t} onInput={(t) => set({ t })} />
            </div>
          </fieldset>
          <fieldset class="group">
            <legend>{C.groups.holes}</legend>
            <div class="group-grid">
              <NumField id="c0" label={C.first} unit={L.unit.mm} hint={C.clearanceHint} value={s.c0} onInput={(c0) => set({ c0 })} />
              <NumField id="st" label={C.step} unit={L.unit.mm} value={s.st} onInput={(st) => set({ st })} />
              <NumField id="n" label={C.count} unit={L.unit.pcs} value={s.n} onInput={(n) => set({ n })} />
            </div>
          </fieldset>
          <ShareReset share={L.share} shared={L.shared} reset={L.reset} onReset={reset} />
        </form>

        <section class="calc-result" aria-labelledby="result-title" ref={view}>
          <h2 id="result-title" class="result-title">{L.result}</h2>
          <StlViewer mesh={model?.mesh ?? null} label={C.preview} hint={L.viewerHint} />
          {status === 'loading' && <p class="status" role="status">{L.loading}</p>}
          {status === 'failed' && <p class="verdict is-bad" role="alert">{L.failed}</p>}
          {adjusted && <p class="verdict is-bad" data-testid="adjusted">{L.adjusted}</p>}
          <table class="breakdown" style={{ marginTop: '0.9rem' }}>
            <tbody>
              <tr><th scope="row">{C.holes}</th><td class="wrap" data-testid="clearances">{list.map(fixed).join(' · ')} {L.unit.mm}</td></tr>
              <tr><th scope="row">{C.plateSize}</th><td data-testid="plate">{fmt(layout.length)} × {fmt(layout.width)} × {fmt(p.thickness)} {L.unit.mm}</td></tr>
              <tr><th scope="row">{C.pinSize}</th><td data-testid="pin">{fmt(pin.height)} {L.unit.mm}</td></tr>
              <tr><th scope="row">{L.volume}</th><td data-testid="volume">{model ? `${fmt(model.volume / 1000)} ${L.unit.cm3}` : '…'}</td></tr>
              <tr><th scope="row">{L.triangles}</th><td data-testid="triangles">{model ? model.triangles.toLocaleString(L.locale) : '…'}</td></tr>
            </tbody>
          </table>
          <div class="download-row">
            <button type="button" class="btn btn-primary" data-testid="dl-both" disabled={status === 'failed'} onClick={save('plate-and-pin', (m) => buildCouponSet(m, p))}>
              {L.download}: {C.files.both}
            </button>
            <button type="button" class="btn" data-testid="dl-plate" disabled={status === 'failed'} onClick={save('plate', (m) => buildCouponPlate(m, p))}>
              {L.download}: {C.files.plate}
            </button>
            <button type="button" class="btn" data-testid="dl-pin" disabled={status === 'failed'} onClick={save('pin', (m) => buildCouponPin(m, p))}>
              {L.download}: {C.files.pin}
            </button>
          </div>
          <p class="field-hint">{L.stlNote}</p>
        </section>
      </div>
    </div>
  );
}
