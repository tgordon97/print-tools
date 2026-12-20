import { useMemo } from 'preact/hooks';
import type { JSX } from 'preact';
import {
  extrudedFromMark, extrusionErrorPct, NEGLIGIBLE_PCT, newESteps, newRotationDistance, SUSPICIOUS_PCT,
} from '../lib/esteps';
import type { EstepsLabels } from '../i18n/esteps';
import { num, numberFormatter, NumField, SelectField, ShareReset, trim, useToolState } from './ui';

/** Example starting values, labelled as such in the form. */
const EXAMPLE = { marlin: '93', klipper: '33.5' } as const;
const DEFAULTS = { fw: 'marlin', cur: EXAMPLE.marlin as string, req: '100', mark: '120', rem: '23' };
const CHOICES = { fw: ['marlin', 'klipper'] } as const;

interface Props {
  labels: EstepsLabels;
  embed?: boolean;
}

export default function EstepsCalculator({ labels: L }: Props): JSX.Element {
  const [s, set, reset] = useToolState('esteps:v1', DEFAULTS, CHOICES);
  const klipper = s.fw === 'klipper';

  const c = useMemo(() => {
    const cur = num(s.cur);
    const req = num(s.req);
    const mark = num(s.mark);
    const actual = extrudedFromMark(mark, num(s.rem));
    const next = klipper ? newRotationDistance(cur, req, actual) : newESteps(cur, req, actual);
    return {
      actual,
      next,
      // Firmware values are always written with a decimal point, whatever the page language.
      nextText: trim(next, klipper ? 3 : 2),
      error: extrusionErrorPct(req, actual),
      changePct: cur > 0 ? ((next - cur) / cur) * 100 : 0,
      valid: actual > 0 && cur > 0 && req > 0,
      // Where the filament should stop when the test is repeated with the new value.
      expected: Math.max(0, mark - req),
    };
  }, [s, klipper]);

  const n1 = useMemo(() => numberFormatter(L.locale, 1), [L.locale]);
  const n2 = useMemo(() => numberFormatter(L.locale, 2), [L.locale]);
  const signed = (n: number) => `${n > 0 ? '+' : n < 0 ? '−' : ''}${n2(Math.abs(n))}`;

  const size = Math.abs(c.error);
  const verdict = !c.valid
    ? { bad: true, text: L.results.invalid }
    : size > SUSPICIOUS_PCT
      ? { bad: true, text: L.results.suspicious.replace('{x}', n1(size)) }
      : size < NEGLIGIBLE_PCT
        ? { bad: false, text: L.results.fine }
        : { bad: false, text: (c.error < 0 ? L.results.under : L.results.over).replace('{x}', n1(size)) };

  const newLabel = klipper ? L.results.newKlipper : L.results.newMarlin;
  const unit = klipper ? L.unit.mm : L.unit.steps;
  const command = klipper ? `rotation_distance: ${c.nextText}` : `M92 E${c.nextText}\nM500`;

  return (
    <div class="calc">
      <div class="calc-grid">
        <form class="calc-form" onSubmit={(e) => e.preventDefault()} noValidate>
          <fieldset class="group">
            <legend>{L.groups.firmware}</legend>
            <div class="group-grid">
              <SelectField
                id="fw"
                label={L.firmware}
                value={s.fw}
                onChange={(fw) => set({ fw, cur: fw === 'klipper' ? EXAMPLE.klipper : EXAMPLE.marlin })}
                options={[{ value: 'marlin', label: L.marlin }, { value: 'klipper', label: L.klipper }]}
              />
              <NumField
                id="cur"
                label={klipper ? L.currentKlipper : L.currentMarlin}
                unit={unit}
                hint={klipper ? L.currentHintKlipper : L.currentHintMarlin}
                value={s.cur}
                onInput={(cur) => set({ cur })}
              />
            </div>
          </fieldset>

          <fieldset class="group">
            <legend>{L.groups.test}</legend>
            <div class="group-grid">
              <NumField id="req" label={L.requested} unit={L.unit.mm} value={s.req} onInput={(req) => set({ req })} />
              <NumField id="mark" label={L.mark} unit={L.unit.mm} hint={L.markHint} value={s.mark} onInput={(mark) => set({ mark })} />
              <NumField id="rem" label={L.remaining} unit={L.unit.mm} value={s.rem} onInput={(rem) => set({ rem })} />
            </div>
          </fieldset>

          <ShareReset share={L.share} shared={L.shared} reset={L.reset} onReset={reset} />
        </form>

        <div class="calc-sticky" aria-hidden="true">
          <span>{newLabel} <b>{c.valid ? c.nextText : '—'}</b></span>
          <span>{L.results.error} <b>{signed(c.error)}%</b></span>
        </div>

        <section class="calc-result" aria-labelledby="result-title" aria-live="polite">
          <h2 id="result-title" class="result-title">{L.results.title}</h2>
          <dl class="headline">
            <div class="headline-main">
              <dt>{newLabel}</dt>
              <dd data-testid="next">{c.valid ? `${c.nextText} ${unit}` : '—'}</dd>
            </div>
          </dl>
          <p class={`verdict ${verdict.bad ? 'is-bad' : 'is-ok'}`} data-testid="verdict">{verdict.text}</p>

          <table class="breakdown" style={{ marginTop: '0.9rem' }}>
            <tbody>
              <tr><th scope="row">{L.results.actual}</th><td data-testid="actual">{n2(c.actual)} {L.unit.mm}</td></tr>
              <tr><th scope="row">{L.results.error}</th><td data-testid="error">{signed(c.error)}%</td></tr>
              <tr><th scope="row">{L.results.change}</th><td data-testid="change">{c.valid ? `${signed(c.changePct)}%` : '—'}</td></tr>
            </tbody>
          </table>

          {c.valid && (
            <>
              <h3 class="result-sub">{klipper ? L.results.applyKlipper : L.results.applyMarlin}</h3>
              <pre class="formula" data-testid="command">{command}</pre>
              <p class="result-note">{L.results.again.replace('{x}', n2(c.expected))}</p>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
