import { useMemo } from 'preact/hooks';
import type { JSX } from 'preact';
import { beltTravel, fullStepDistance, fullStepLayers, screwTravel, stepsPerMm } from '../lib/steps';
import type { StepsLabels } from '../i18n/steps';
import { num, numberFormatter, NumField, SelectField, ShareReset, trim, useToolState } from './ui';

const MICROSTEPS = ['1', '2', '4', '8', '16', '32', '64', '128', '256'] as const;
/** The most common hobby parts: GT2 belt with 20 teeth, and a T8 screw with 4 starts. */
const DEFAULTS = { axis: 'belt', bp: '2', teeth: '20', sp: '2', starts: '4', motor: '200', micro: '16', gear: '1' };
const CHOICES = { axis: ['belt', 'screw'], motor: ['200', '400'], micro: MICROSTEPS } as const;

interface Props {
  labels: StepsLabels;
  embed?: boolean;
}

export default function StepsCalculator({ labels: L }: Props): JSX.Element {
  const [s, set, reset] = useToolState('steps:v1', DEFAULTS, CHOICES);
  const belt = s.axis === 'belt';

  const c = useMemo(() => {
    const travel = belt ? beltTravel(num(s.bp), num(s.teeth)) : screwTravel(num(s.sp), num(s.starts));
    const full = num(s.motor);
    const micro = num(s.micro);
    const gear = num(s.gear);
    const steps = stepsPerMm(travel, full, micro, gear);
    const fullStep = fullStepDistance(travel, full, gear);
    return { travel, steps, fullStep, microStep: micro > 0 ? fullStep / micro : 0, layers: belt ? [] : fullStepLayers(fullStep), valid: steps > 0 };
  }, [s, belt]);

  const n2 = useMemo(() => numberFormatter(L.locale, 2), [L.locale]);
  const n4 = useMemo(() => numberFormatter(L.locale, 4), [L.locale]);
  const n5 = useMemo(() => numberFormatter(L.locale, 5), [L.locale]);

  // Firmware values are always written with a decimal point, whatever the page language.
  const steps = trim(c.steps, 2);
  const marlin = `M92 ${belt ? `X${steps} Y${steps}` : `Z${steps}`}\nM500`;
  const klipper = [
    `rotation_distance: ${trim(c.travel, 4)}`,
    `microsteps: ${s.micro}`,
    ...(s.motor === '400' ? ['full_steps_per_rotation: 400'] : []),
    ...(num(s.gear) !== 1 ? [`gear_ratio: ${trim(num(s.gear), 4)}:1`] : []),
  ].join('\n');

  return (
    <div class="calc">
      <div class="calc-grid">
        <form class="calc-form" onSubmit={(e) => e.preventDefault()} noValidate>
          <fieldset class="group">
            <legend>{L.groups.axis}</legend>
            <div class="group-grid">
              <SelectField
                id="axis"
                label={L.axis}
                value={s.axis}
                onChange={(axis) => set({ axis })}
                options={[{ value: 'belt', label: L.belt }, { value: 'screw', label: L.screw }]}
              />
              {belt ? (
                <>
                  <NumField key="bp" id="bp" label={L.beltPitch} unit={L.unit.mm} hint={L.beltPitchHint} value={s.bp} onInput={(bp) => set({ bp })} />
                  <NumField key="teeth" id="teeth" label={L.teeth} unit={L.unit.teeth} hint={L.teethHint} value={s.teeth} onInput={(teeth) => set({ teeth })} />
                </>
              ) : (
                <>
                  <NumField key="sp" id="sp" label={L.screwPitch} unit={L.unit.mm} hint={L.screwPitchHint} value={s.sp} onInput={(sp) => set({ sp })} />
                  <NumField key="starts" id="starts" label={L.starts} unit={L.unit.threads} hint={L.startsHint} value={s.starts} onInput={(starts) => set({ starts })} />
                </>
              )}
            </div>
          </fieldset>

          <fieldset class="group">
            <legend>{L.groups.motor}</legend>
            <div class="group-grid">
              <SelectField
                id="motor"
                label={L.motor}
                value={s.motor}
                onChange={(motor) => set({ motor })}
                options={[{ value: '200', label: L.motor200 }, { value: '400', label: L.motor400 }]}
              />
              <SelectField
                id="micro"
                label={L.micro}
                value={s.micro}
                onChange={(micro) => set({ micro })}
                options={MICROSTEPS.map((m) => ({ value: m, label: m }))}
              />
              <NumField id="gear" label={L.gear} unit={L.unit.ratio} hint={L.gearHint} value={s.gear} onInput={(gear) => set({ gear })} />
            </div>
          </fieldset>

          <ShareReset share={L.share} shared={L.shared} reset={L.reset} onReset={reset} />
        </form>

        <div class="calc-sticky" aria-hidden="true">
          <span>{L.results.steps} <b>{c.valid ? steps : '—'}</b></span>
          <span>rotation_distance <b>{c.valid ? trim(c.travel, 4) : '—'}</b></span>
        </div>

        <section class="calc-result" aria-labelledby="result-title" aria-live="polite">
          <h2 id="result-title" class="result-title">{L.results.title}</h2>
          <dl class="headline">
            <div class="headline-main">
              <dt>{L.results.steps}</dt>
              <dd data-testid="steps">{c.valid ? `${n2(c.steps)} ${L.unit.steps}` : '—'}</dd>
            </div>
          </dl>
          <p class={`verdict ${c.valid ? 'is-ok' : 'is-bad'}`} data-testid="verdict">{c.valid ? L.results.ok : L.results.invalid}</p>

          {c.valid && (
            <>
              <table class="breakdown" style={{ marginTop: '0.9rem' }}>
                <tbody>
                  <tr><th scope="row">{L.results.rotation}</th><td data-testid="rotation">{n4(c.travel)} {L.unit.mm}</td></tr>
                  <tr><th scope="row">{L.results.full}</th><td data-testid="full">{n4(c.fullStep)} {L.unit.mm}</td></tr>
                  <tr><th scope="row">{L.results.micro}</th><td data-testid="micro">{n5(c.microStep)} {L.unit.mm}</td></tr>
                </tbody>
              </table>
              {c.layers.length > 0 && c.layers.length <= 10 && (
                <p class="result-note" data-testid="layers">{L.results.layers}: {c.layers.map(n4).join(' · ')} {L.unit.mm}</p>
              )}
              <h3 class="result-sub">{L.results.marlin}</h3>
              <pre class="formula" data-testid="marlin">{marlin}</pre>
              <h3 class="result-sub">{L.results.klipper}</h3>
              <pre class="formula" data-testid="klipper">{klipper}</pre>
            </>
          )}
        </section>
      </div>
    </div>
  );
}
