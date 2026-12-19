import { useMemo } from 'preact/hooks';
import type { JSX } from 'preact';
import {
  costOfWeight, G_PER_LB, G_PER_OZ, gramsPerMeter, lengthFromWeight, M_PER_FT, MATERIALS,
  pricePerKg, spoolLeft, volumeFromWeight, weightFromLength,
} from '../lib/filament';
import type { FilamentLabels } from '../i18n/filament';
import {
  moneyFormatter, num, numberFormatter, NumField, SelectField, ShareReset, Toolbar, trim, useToolState,
} from './ui';

const DEFAULTS = {
  mat: 'pla', rho: '1.24', d: '1.75', by: 'g', g: '100', m: '33.53',
  sp: '20', sn: '1000', gw: '650', ew: '200', pg: '0', cur: 'USD', u: 'metric',
};
const CHOICES = {
  mat: [...MATERIALS.map((m) => m.id), 'custom'],
  by: ['g', 'm'],
  u: ['metric', 'imperial'],
  cur: ['USD', 'EUR', 'GBP', 'CAD', 'AUD', 'NZD', 'MXN', 'ARS', 'BRL', 'CLP', 'COP', 'PEN', 'INR', 'JPY', 'CHF', 'SEK', 'NOK', 'DKK', 'PLN', 'ZAR'],
  d: ['1.75', '2.85', '3'],
} as const;

interface Props {
  labels: FilamentLabels;
  embed?: boolean;
}

export default function FilamentCalculator({ labels: L }: Props): JSX.Element {
  const [s, set, reset] = useToolState('filament:v1', DEFAULTS, CHOICES);
  const imperial = s.u === 'imperial';
  // Factors from the displayed unit to grams / metres.
  const wUnit = imperial ? G_PER_OZ : 1;
  const lUnit = imperial ? M_PER_FT : 1;
  const netUnit = imperial ? G_PER_LB : 1;

  const calc = useMemo(() => {
    const density = num(s.rho);
    const d = num(s.d);
    const grams = s.by === 'g' ? num(s.g) * wUnit : weightFromLength(num(s.m) * lUnit, d, density);
    const meters = s.by === 'm' ? num(s.m) * lUnit : lengthFromWeight(grams, d, density);
    const net = num(s.sn) * netUnit;
    const price = num(s.sp);
    const gpm = gramsPerMeter(d, density);
    return {
      grams,
      meters,
      volume: volumeFromWeight(grams, density),
      cost: costOfWeight(grams, price, net),
      gpm,
      costPerMeter: costOfWeight(gpm, price, net),
      perKg: pricePerKg(price, net),
      left: spoolLeft({
        grossGrams: num(s.gw) * wUnit,
        emptySpoolGrams: num(s.ew) * wUnit,
        spoolNetGrams: net,
        spoolPrice: price,
        diameterMm: d,
        density,
        printGrams: num(s.pg) * wUnit,
      }),
    };
  }, [s]);

  const money = useMemo(() => moneyFormatter(L.locale, s.cur), [L.locale, s.cur]);
  const n1 = useMemo(() => numberFormatter(L.locale, 1), [L.locale]);
  const n2 = useMemo(() => numberFormatter(L.locale, 2), [L.locale]);
  const wLabel = imperial ? L.unit.oz : L.unit.g;
  const lLabel = imperial ? L.unit.ft : L.unit.m;
  const showW = (grams: number) => `${n1(grams / wUnit)} ${wLabel}`;
  const showL = (meters: number) => `${n1(meters / lUnit)} ${lLabel}`;

  const switchUnits = (next: 'metric' | 'imperial') => {
    if (next === s.u) return;
    const toImp = next === 'imperial';
    const w = (v: string) => trim(toImp ? num(v) / G_PER_OZ : num(v) * G_PER_OZ, toImp ? 2 : 1);
    set({
      u: next,
      g: w(s.g), gw: w(s.gw), ew: w(s.ew), pg: w(s.pg),
      m: trim(toImp ? num(s.m) / M_PER_FT : num(s.m) * M_PER_FT, 2),
      sn: trim(toImp ? num(s.sn) / G_PER_LB : num(s.sn) * G_PER_LB, toImp ? 3 : 0),
    });
  };

  const pickMaterial = (id: string) => {
    const mat = MATERIALS.find((x) => x.id === id);
    set(mat ? { mat: id, rho: String(mat.density) } : { mat: 'custom' });
  };

  const weightValue = s.by === 'g' ? s.g : trim(calc.grams / wUnit, 2);
  const lengthValue = s.by === 'm' ? s.m : trim(calc.meters / lUnit, 2);
  const hasPrint = num(s.pg) > 0;
  const spare = showW(Math.abs(calc.left.afterPrint));

  return (
    <div class="calc">
      <Toolbar
        labels={L}
        units={s.u}
        onUnits={switchUnits}
        currency={s.cur}
        onCurrency={(cur) => set({ cur })}
      />
      <div class="calc-grid">
        <form class="calc-form" onSubmit={(e) => e.preventDefault()} noValidate>
          <fieldset class="group">
            <legend>{L.groups.filament}</legend>
            <div class="group-grid">
              <SelectField
                id="mat"
                label={L.material}
                value={s.mat}
                onChange={pickMaterial}
                options={[...MATERIALS.map((m) => ({ value: m.id, label: m.name })), { value: 'custom', label: L.custom }]}
              />
              <SelectField
                id="d"
                label={L.diameter}
                value={s.d}
                onChange={(d) => set({ d })}
                options={CHOICES.d.map((d) => ({ value: d, label: `${Number(d).toFixed(2)} ${L.unit.mm}` }))}
              />
              <NumField
                id="rho"
                label={L.density}
                unit={L.unit.density}
                hint={L.densityHint}
                value={s.rho}
                onInput={(rho) => set({ rho, mat: 'custom' })}
              />
            </div>
          </fieldset>

          <fieldset class="group">
            <legend>{L.groups.amount}</legend>
            <div class="group-grid">
              <NumField id="g" label={L.weight} unit={wLabel} value={weightValue} onInput={(g) => set({ g, by: 'g' })} />
              <NumField id="m" label={L.length} unit={lLabel} value={lengthValue} onInput={(m) => set({ m, by: 'm' })} />
            </div>
            <p class="field-hint">{L.amountHint}</p>
          </fieldset>

          <fieldset class="group">
            <legend>{L.groups.price}</legend>
            <div class="group-grid">
              <NumField id="sp" label={L.spoolPrice} unit={s.cur} value={s.sp} onInput={(sp) => set({ sp })} />
              <NumField
                id="sn"
                label={L.spoolNet}
                unit={imperial ? L.unit.lb : L.unit.g}
                value={s.sn}
                onInput={(sn) => set({ sn })}
              />
            </div>
          </fieldset>

          <fieldset class="group">
            <legend>{L.groups.spool}</legend>
            <div class="group-grid">
              <NumField id="gw" label={L.gross} unit={wLabel} hint={L.grossHint} value={s.gw} onInput={(gw) => set({ gw })} />
              <NumField id="ew" label={L.empty} unit={wLabel} hint={L.emptyHint} value={s.ew} onInput={(ew) => set({ ew })} />
              <NumField id="pg" label={L.printNeeds} unit={wLabel} hint={L.printHint} value={s.pg} onInput={(pg) => set({ pg })} />
            </div>
          </fieldset>

          <ShareReset share={L.share} shared={L.shared} reset={L.reset} onReset={reset} />
        </form>

        <div class="calc-sticky" aria-hidden="true">
          <span>{L.results.weight} <b>{showW(calc.grams)}</b></span>
          <span>{L.results.length} <b>{showL(calc.meters)}</b></span>
        </div>

        <section class="calc-result" aria-labelledby="result-title" aria-live="polite">
          <h2 id="result-title" class="result-title">{L.results.title}</h2>
          <dl class="headline">
            <div class="headline-main">
              <dt>{s.by === 'g' ? L.results.length : L.results.weight}</dt>
              <dd data-testid="main">{s.by === 'g' ? showL(calc.meters) : showW(calc.grams)}</dd>
            </div>
            <div>
              <dt>{L.results.cost}</dt>
              <dd data-testid="cost">{money(calc.cost)}</dd>
            </div>
          </dl>
          <table class="breakdown">
            <tbody>
              <tr><th scope="row">{L.results.weight}</th><td data-testid="weight">{showW(calc.grams)}</td></tr>
              <tr><th scope="row">{L.results.length}</th><td data-testid="length">{showL(calc.meters)}</td></tr>
              <tr><th scope="row">{L.results.volume}</th><td data-testid="volume">{n1(calc.volume)} {L.unit.cm3}</td></tr>
              <tr>
                <th scope="row">{imperial ? L.results.perFoot : L.results.perMeter}</th>
                <td data-testid="gpm">{n2((calc.gpm * lUnit) / wUnit)} {wLabel}</td>
              </tr>
              <tr>
                <th scope="row">{imperial ? L.results.costPerFoot : L.results.costPerMeter}</th>
                <td>{money(calc.costPerMeter * lUnit)}</td>
              </tr>
              <tr>
                <th scope="row">{imperial ? L.results.pricePerLb : L.results.pricePerKg}</th>
                <td data-testid="perkg">{money(imperial ? (calc.perKg * G_PER_LB) / 1000 : calc.perKg)}</td>
              </tr>
            </tbody>
          </table>

          <h3 class="result-sub">{L.results.left}</h3>
          <div class="bar" role="img" aria-label={`${n1(calc.left.percent)}% ${L.results.ofSpool}`}>
            <span style={{ width: `${calc.left.percent}%`, background: 'var(--c-1)' }} />
          </div>
          <table class="breakdown">
            <tbody>
              <tr>
                <th scope="row">{L.results.weight}</th>
                <td data-testid="left-weight">{showW(calc.left.grams)}</td>
              </tr>
              <tr>
                <th scope="row">{L.results.length}</th>
                <td data-testid="left-length">{showL(calc.left.meters)}</td>
              </tr>
              <tr>
                <th scope="row">{L.results.ofSpool}</th>
                <td data-testid="left-pct">{n1(calc.left.percent)}%</td>
              </tr>
              <tr><th scope="row">{L.results.worth}</th><td>{money(calc.left.value)}</td></tr>
            </tbody>
          </table>
          {hasPrint && (
            <p class={`verdict ${calc.left.enough ? 'is-ok' : 'is-bad'}`} data-testid="verdict">
              {(calc.left.enough ? L.results.enough : L.results.notEnough).replace('{x}', spare)}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
