import type { Locale } from './index';
import { COST_LABELS } from './cost';

const common = (l: Locale) => {
  const c = COST_LABELS[l];
  return { locale: c.locale, reset: c.reset, share: c.share, shared: c.shared };
};

const en = {
  ...common('en'),
  groups: { axis: 'Axis', motor: 'Motor and driver' },
  axis: 'Type of axis',
  belt: 'Belt (usually X and Y)',
  screw: 'Lead screw (usually Z)',
  beltPitch: 'Belt pitch',
  beltPitchHint: 'GT2 belt: 2 mm.',
  teeth: 'Pulley teeth',
  teethHint: 'Count them on the motor pulley.',
  screwPitch: 'Thread pitch',
  screwPitchHint: 'Distance between neighbouring threads. T8 screw: 2 mm.',
  starts: 'Separate threads (starts)',
  startsHint: 'Count the thread ends at the tip. The common T8 has 4.',
  motor: 'Motor',
  motor200: '1.8° (200 steps)',
  motor400: '0.9° (400 steps)',
  micro: 'Microsteps',
  gear: 'Gear reduction',
  gearHint: 'Motor turns per pulley or screw turn. Direct: 1.',
  results: {
    title: 'Result',
    steps: 'Steps per mm',
    rotation: 'rotation_distance (Klipper)',
    full: 'One full step moves',
    micro: 'One microstep moves',
    layers: 'Layer heights on full steps',
    ok: 'Calculated from the parts, so it does not need trimming with a test print.',
    invalid: 'Fill in every field with a number above zero.',
    marlin: 'Marlin: send and save',
    klipper: 'Klipper: printer.cfg, then restart',
  },
  unit: { mm: 'mm', steps: 'steps/mm', teeth: 'teeth', threads: 'threads', ratio: ': 1' },
};

export type StepsLabels = typeof en;

const es: StepsLabels = {
  ...common('es'),
  groups: { axis: 'Eje', motor: 'Motor y driver' },
  axis: 'Tipo de eje',
  belt: 'Correa (en general X e Y)',
  screw: 'Husillo (en general Z)',
  beltPitch: 'Paso de la correa',
  beltPitchHint: 'Correa GT2: 2 mm.',
  teeth: 'Dientes de la polea',
  teethHint: 'Cuéntalos en la polea del motor.',
  screwPitch: 'Paso de la rosca',
  screwPitchHint: 'Distancia entre filetes vecinos. Husillo T8: 2 mm.',
  starts: 'Filetes separados (entradas)',
  startsHint: 'Cuenta los inicios de rosca en la punta. El T8 común tiene 4.',
  motor: 'Motor',
  motor200: '1,8° (200 pasos)',
  motor400: '0,9° (400 pasos)',
  micro: 'Micropasos',
  gear: 'Reducción',
  gearHint: 'Vueltas del motor por vuelta de la polea o el husillo. Directo: 1.',
  results: {
    title: 'Resultado',
    steps: 'Pasos por mm',
    rotation: 'rotation_distance (Klipper)',
    full: 'Un paso completo mueve',
    micro: 'Un micropaso mueve',
    layers: 'Alturas de capa en pasos completos',
    ok: 'Sale de las medidas de las piezas, así que no hace falta corregirlo con una impresión.',
    invalid: 'Completa todos los campos con un número mayor que cero.',
    marlin: 'Marlin: envía y guarda',
    klipper: 'Klipper: printer.cfg y reiniciar',
  },
  unit: { mm: 'mm', steps: 'pasos/mm', teeth: 'dientes', threads: 'filetes', ratio: ': 1' },
};

export const STEPS_LABELS: Record<Locale, StepsLabels> = { en, es };
