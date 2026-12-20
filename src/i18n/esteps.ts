import type { Locale } from './index';
import { COST_LABELS } from './cost';

const common = (l: Locale) => {
  const c = COST_LABELS[l];
  return { locale: c.locale, reset: c.reset, share: c.share, shared: c.shared };
};

const en = {
  ...common('en'),
  groups: { firmware: 'Firmware', test: 'Extrusion test' },
  firmware: 'Firmware',
  marlin: 'Marlin (E-steps/mm)',
  klipper: 'Klipper (rotation_distance)',
  currentMarlin: 'Current E-steps',
  currentKlipper: 'Current rotation_distance',
  currentHintMarlin: 'Example value. Send M503 and read the E value on the M92 line, or look under Control > Motion > Steps/mm.',
  currentHintKlipper: 'Example value. Use the rotation_distance in the [extruder] section of your printer.cfg.',
  requested: 'Length you asked for',
  mark: 'Mark distance before extruding',
  markHint: 'Measured from the extruder inlet up along the filament.',
  remaining: 'Distance to the mark after extruding',
  results: {
    title: 'Result',
    newMarlin: 'New E-steps',
    newKlipper: 'New rotation_distance',
    actual: 'Filament actually extruded',
    error: 'Extrusion error',
    change: 'Change to the setting',
    under: 'Your extruder pushes {x}% less filament than asked. Use the new value.',
    over: 'Your extruder pushes {x}% more filament than asked. Use the new value.',
    fine: 'Within 1%: closer than a ruler can show over this length. No change needed.',
    suspicious: 'A {x}% error is unusually large. Before saving, repeat the measurement and check the current value, the extruder tension and that the nozzle is not partly clogged.',
    invalid: 'The distance to the mark after extruding has to be smaller than the mark distance.',
    applyMarlin: 'Send these commands to save it',
    applyKlipper: 'Set this in the [extruder] section of printer.cfg, then restart',
    again: 'Then repeat the test: the filament should now stop {x} mm from the mark.',
  },
  unit: { mm: 'mm', steps: 'steps/mm' },
};

export type EstepsLabels = typeof en;

const es: EstepsLabels = {
  ...common('es'),
  groups: { firmware: 'Firmware', test: 'Prueba de extrusión' },
  firmware: 'Firmware',
  marlin: 'Marlin (E-steps/mm)',
  klipper: 'Klipper (rotation_distance)',
  currentMarlin: 'E-steps actuales',
  currentKlipper: 'rotation_distance actual',
  currentHintMarlin: 'Valor de ejemplo. Envía M503 y lee el valor E de la línea M92, o búscalo en Control > Movimiento > Pasos/mm.',
  currentHintKlipper: 'Valor de ejemplo. Usa el rotation_distance de la sección [extruder] de tu printer.cfg.',
  requested: 'Longitud que pediste',
  mark: 'Distancia de la marca antes de extruir',
  markHint: 'Medida desde la entrada del extrusor hacia arriba, sobre el filamento.',
  remaining: 'Distancia a la marca después de extruir',
  results: {
    title: 'Resultado',
    newMarlin: 'E-steps nuevos',
    newKlipper: 'rotation_distance nuevo',
    actual: 'Filamento realmente extruido',
    error: 'Error de extrusión',
    change: 'Cambio en el ajuste',
    under: 'Tu extrusor empuja un {x} % menos de filamento del pedido. Usa el valor nuevo.',
    over: 'Tu extrusor empuja un {x} % más de filamento del pedido. Usa el valor nuevo.',
    fine: 'Dentro del 1 %: menos de lo que una regla puede mostrar en esta longitud. No hace falta cambiar nada.',
    suspicious: 'Un error del {x} % es inusualmente grande. Antes de guardar, repite la medición y revisa el valor actual, la tensión del extrusor y que la boquilla no esté parcialmente tapada.',
    invalid: 'La distancia a la marca después de extruir tiene que ser menor que la distancia de la marca.',
    applyMarlin: 'Envía estos comandos para guardarlo',
    applyKlipper: 'Pon esto en la sección [extruder] de printer.cfg y reinicia',
    again: 'Después repite la prueba: el filamento debería quedar a {x} mm de la marca.',
  },
  unit: { mm: 'mm', steps: 'pasos/mm' },
};

export const ESTEPS_LABELS: Record<Locale, EstepsLabels> = { en, es };
