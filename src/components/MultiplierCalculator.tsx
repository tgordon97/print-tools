import { useMemo } from 'preact/hooks';
import type { JSX } from 'preact';
import {
  averageReading, NEGLIGIBLE_CHANGE_PCT, ratioFromPass, ratioFromWall, ratioFromYolo, toRatio, USUAL_RANGE,
} from '../lib/multiplier';
import type { MultiplierLabels } from '../i18n/multiplier';
import { num, numberFormatter, NumField, SelectField, ShareReset, trim, useToolState } from './ui';

/** Example starting values, labelled as such in the form. */
const DEFAULTS = {
  m: 'wall', cur: '1', exp: '0.45', w1: '0.47', w2: '0.48', w3: '0.47', w4: '0.48', sign: 'minus', mod: '5',
};
const CHOICES = { m: ['wall', 'pass', 'yolo'], sign: ['plus', 'minus'] } as const;
const READINGS = ['w1', 'w2', 'w3', 'w4'] as const;

/** Where each slicer keeps the setting, and how it writes it. */
const SLICERS = [
  { name: 'OrcaSlicer, Bambu Studio', setting: 'Flow ratio', percent: false },
  { name: 'PrusaSlicer', setting: 'Extrusion multiplier', percent: false },
  { name: 'Cura', setting: 'Flow', percent: true },
];

interface Props {
  labels: MultiplierLabels;
  embed?: boolean;
}

export default function MultiplierCalculator({ labels: L }: Props): JSX.Element {
  const [s, set, reset] = useToolState('multiplier:v1', DEFAULTS, CHOICES);
  const wall = s.m === 'wall';
  const yolo = s.m === 'yolo';

  const c = useMemo(() => {
    const cur = toRatio(num(s.cur));
    const average = averageReading(READINGS.map((k) => num(s[k])));
    const mod = num(s.mod) * (s.sign === 'minus' ? -1 : 1);
    const next = s.m === 'wall' ? ratioFromWall(cur, num(s.exp), average) : s.m === 'pass' ? ratioFromPass(cur, mod) : ratioFromYolo(cur, mod);
    return { average, next, changePct: cur > 0 ? (next / cur - 1) * 100 : 0, valid: next > 0 };
  }, [s]);

  const n1 = useMemo(() => numberFormatter(L.locale, 1), [L.locale]);
  const n3 = useMemo(() => numberFormatter(L.locale, 3), [L.locale]);
  const signed = (n: number) => {
    const text = n1(Math.abs(n));
    return `${text === '0' ? '' : n > 0 ? '+' : '−'}${text}`;
  };

  const verdict = !c.valid
    ? { bad: true, text: L.results.invalid }
    : c.next < USUAL_RANGE[0] || c.next > USUAL_RANGE[1]
      ? { bad: true, text: L.results.range }
      : Math.abs(c.changePct) < NEGLIGIBLE_CHANGE_PCT
        ? { bad: false, text: L.results.fine }
        : { bad: false, text: L.results.ok };

  // Slicer values are always written with a decimal point, whatever the page language.
  const ratio = trim(c.next, 3);
  const percent = trim(c.next * 100, 1);

  return (
    <div class="calc">
      <div class="calc-grid">
        <form class="calc-form" onSubmit={(e) => e.preventDefault()} noValidate>
          <fieldset class="group">
            <legend>{L.groups.start}</legend>
            <div class="group-grid">
              <SelectField
                id="m"
                label={L.method}
                value={s.m}
                onChange={(m) => set({ m, mod: m === 'yolo' ? '0.01' : '5' })}
                options={CHOICES.m.map((value) => ({ value, label: L.methods[value] }))}
              />
              <NumField id="cur" label={L.current} unit={L.unit.ratio} hint={L.currentHint} value={s.cur} onInput={(cur) => set({ cur })} />
              {wall && (
                <NumField id="exp" label={L.expected} unit={L.unit.mm} hint={L.expectedHint} value={s.exp} onInput={(exp) => set({ exp })} />
              )}
            </div>
          </fieldset>

          {wall ? (
            <fieldset class="group">
              <legend>{L.groups.wall}</legend>
              <div class="group-grid">
                {READINGS.map((k, i) => (
                  <NumField key={k} id={k} label={L.reading.replace('{n}', String(i + 1))} unit={L.unit.mm} value={s[k]} onInput={(v) => set({ [k]: v })} />
                ))}
              </div>
            </fieldset>
          ) : (
            <fieldset class="group">
              <legend>{L.groups.block}</legend>
              <div class="group-grid">
                <SelectField
                  id="sign"
                  label={L.sign}
                  value={s.sign}
                  onChange={(sign) => set({ sign })}
                  options={[{ value: 'plus', label: L.plus }, { value: 'minus', label: L.minus }]}
                />
                <NumField
                  id="mod"
                  label={L.modifier}
                  unit={yolo ? '' : '%'}
                  hint={yolo ? L.modifierHintYolo : L.modifierHintPass}
                  value={s.mod}
                  onInput={(mod) => set({ mod })}
                />
              </div>
            </fieldset>
          )}

          <ShareReset share={L.share} shared={L.shared} reset={L.reset} onReset={reset} />
        </form>

        <div class="calc-sticky" aria-hidden="true">
          <span>{L.results.next} <b>{c.valid ? ratio : '—'}</b></span>
          <span>{L.results.change} <b>{c.valid ? `${signed(c.changePct)}%` : '—'}</b></span>
        </div>

        <section class="calc-result" aria-labelledby="result-title" aria-live="polite">
          <h2 id="result-title" class="result-title">{L.results.title}</h2>
          <dl class="headline">
            <div class="headline-main">
              <dt>{L.results.next}</dt>
              <dd data-testid="next">{c.valid ? ratio : '—'}</dd>
            </div>
          </dl>
          <p class={`verdict ${verdict.bad ? 'is-bad' : 'is-ok'}`} data-testid="verdict">{verdict.text}</p>

          <table class="breakdown" style={{ marginTop: '0.9rem' }}>
            <tbody>
              <tr><th scope="row">{L.results.percent}</th><td data-testid="percent">{c.valid ? `${n1(c.next * 100)}%` : '—'}</td></tr>
              {wall && <tr><th scope="row">{L.results.average}</th><td data-testid="average">{n3(c.average)} {L.unit.mm}</td></tr>}
              <tr><th scope="row">{L.results.change}</th><td data-testid="change">{c.valid ? `${signed(c.changePct)}%` : '—'}</td></tr>
            </tbody>
          </table>

          {c.valid && (
            <>
              <h3 class="result-sub">{L.results.where}</h3>
              <table class="breakdown" data-testid="slicers">
                <tbody>
                  {SLICERS.map((x) => (
                    <tr><th scope="row">{x.name}: {x.setting}</th><td>{x.percent ? `${percent}%` : ratio}</td></tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
