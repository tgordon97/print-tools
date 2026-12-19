import type { JSX } from 'preact';
import { useRef } from 'preact/hooks';
import { SITE } from '../config/site';
import type { GeneratorLabels } from '../i18n/generators';
import { boxSize, buildBoxBody, buildBoxLid, buildBoxPlate, normalizeBox, type BoxParams } from '../lib/geometry/box';
import type { M, Solid } from '../lib/geometry/shapes';
import StlViewer from './StlViewer';
import { num, NumField, ShareReset, useToolState } from './ui';
import { downloadStl, useModel, useSeen } from './useModel';

const DEFAULTS = { w: '80', d: '50', h: '30', t: '1.6', f: '1.2', r: '4', c: '0.2', l: '5' };

interface Props {
  labels: GeneratorLabels;
  embed?: boolean;
}

export default function BoxGenerator({ labels: L }: Props): JSX.Element {
  const [s, set, reset] = useToolState('box:v1', DEFAULTS);
  const B = L.box;
  const typed: BoxParams = {
    innerWidth: num(s.w), innerDepth: num(s.d), innerHeight: num(s.h), wall: num(s.t),
    floor: num(s.f), radius: num(s.r), clearance: num(s.c), lipHeight: num(s.l),
  };
  const p = normalizeBox(typed);
  const adjusted = (Object.keys(p) as (keyof BoxParams)[]).some((k) => Math.abs(p[k] - typed[k]) > 1e-9);
  const size = boxSize(p);
  const view = useRef<HTMLElement>(null);
  const seen = useSeen(view);
  const { model, status } = useModel((m) => buildBoxPlate(m, p), JSON.stringify(p), seen);

  const fmt = (n: number) => n.toLocaleString(L.locale, { maximumFractionDigits: 2 });
  const dims = (a: number, b: number, c: number) => `${fmt(a)} × ${fmt(b)} × ${fmt(c)} ${L.unit.mm}`;
  const name = `box-${p.innerWidth}x${p.innerDepth}x${p.innerHeight}mm`;
  const save = (part: string, build: (m: M) => Solid) => () =>
    void downloadStl(build, `${name}-${part}.stl`, `${SITE.name} box ${part}`);

  return (
    <div class="calc">
      <div class="calc-grid">
        <form class="calc-form" onSubmit={(e) => e.preventDefault()} noValidate>
          <fieldset class="group">
            <legend>{B.groups.inside}</legend>
            <div class="group-grid">
              <NumField id="w" label={B.width} unit={L.unit.mm} value={s.w} onInput={(w) => set({ w })} />
              <NumField id="d" label={B.depth} unit={L.unit.mm} value={s.d} onInput={(d) => set({ d })} />
              <NumField id="h" label={B.height} unit={L.unit.mm} hint={B.insideHint} value={s.h} onInput={(h) => set({ h })} />
            </div>
          </fieldset>
          <fieldset class="group">
            <legend>{B.groups.shell}</legend>
            <div class="group-grid">
              <NumField id="t" label={B.wall} unit={L.unit.mm} hint={B.wallHint} value={s.t} onInput={(t) => set({ t })} />
              <NumField id="f" label={B.floor} unit={L.unit.mm} value={s.f} onInput={(f) => set({ f })} />
              <NumField id="r" label={B.radius} unit={L.unit.mm} value={s.r} onInput={(r) => set({ r })} />
            </div>
          </fieldset>
          <fieldset class="group">
            <legend>{B.groups.lid}</legend>
            <div class="group-grid">
              <NumField id="c" label={B.clearance} unit={L.unit.mm} hint={B.clearanceHint} value={s.c} onInput={(c) => set({ c })} />
              <NumField id="l" label={B.lip} unit={L.unit.mm} value={s.l} onInput={(l) => set({ l })} />
            </div>
          </fieldset>
          <ShareReset share={L.share} shared={L.shared} reset={L.reset} onReset={reset} />
        </form>

        <section class="calc-result" aria-labelledby="result-title" ref={view}>
          <h2 id="result-title" class="result-title">{L.result}</h2>
          <StlViewer mesh={model?.mesh ?? null} label={B.preview} hint={L.viewerHint} />
          {status === 'loading' && <p class="status" role="status">{L.loading}</p>}
          {status === 'failed' && <p class="verdict is-bad" role="alert">{L.failed}</p>}
          {adjusted && <p class="verdict is-bad" data-testid="adjusted">{L.adjusted}</p>}
          <table class="breakdown" style={{ marginTop: '0.9rem' }}>
            <tbody>
              <tr><th scope="row">{B.outer}</th><td data-testid="outer">{dims(size.outerWidth, size.outerDepth, size.closedHeight)}</td></tr>
              <tr><th scope="row">{B.bodyLabel}</th><td data-testid="body">{dims(size.outerWidth, size.outerDepth, size.bodyHeight)}</td></tr>
              <tr><th scope="row">{B.lidLabel}</th><td data-testid="lid">{dims(size.outerWidth, size.outerDepth, size.lidHeight)}</td></tr>
              <tr><th scope="row">{L.volume}</th><td data-testid="volume">{model ? `${fmt(model.volume / 1000)} ${L.unit.cm3}` : '…'}</td></tr>
              <tr><th scope="row">{L.triangles}</th><td data-testid="triangles">{model ? model.triangles.toLocaleString(L.locale) : '…'}</td></tr>
            </tbody>
          </table>
          <div class="download-row">
            <button type="button" class="btn btn-primary" data-testid="dl-both" disabled={status === 'failed'} onClick={save('body-and-lid', (m) => buildBoxPlate(m, p))}>
              {L.download}: {B.files.both}
            </button>
            <button type="button" class="btn" data-testid="dl-body" disabled={status === 'failed'} onClick={save('body', (m) => buildBoxBody(m, p))}>
              {L.download}: {B.files.body}
            </button>
            <button type="button" class="btn" data-testid="dl-lid" disabled={status === 'failed'} onClick={save('lid', (m) => buildBoxLid(m, p))}>
              {L.download}: {B.files.lid}
            </button>
          </div>
          <p class="field-hint">{L.stlNote}</p>
        </section>
      </div>
    </div>
  );
}
