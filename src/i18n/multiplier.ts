import type { Locale } from './index';
import { COST_LABELS } from './cost';

const common = (l: Locale) => {
  const c = COST_LABELS[l];
  return { locale: c.locale, reset: c.reset, share: c.share, shared: c.shared };
};

const en = {
  ...common('en'),
  groups: { start: 'Starting point', wall: 'Wall readings', block: 'Best block' },
  method: 'Test you printed',
  methods: { wall: 'Single wall and caliper', pass: 'OrcaSlicer pass 1 or 2', yolo: 'OrcaSlicer YOLO' },
  current: 'Flow ratio used in the test',
  currentHint: 'Type it as 0.98 or as 98.',
  expected: 'Line width in the slicer',
  expectedHint: 'Example value. Read the outer wall line width in your slicer.',
  reading: 'Reading {n}',
  sign: 'Sign of the modifier',
  plus: 'Plus (+)',
  minus: 'Minus (−)',
  modifier: 'Number on the best block',
  modifierHintPass: 'Without the sign. Pass 2 goes from −9 to 0.',
  modifierHintYolo: 'Without the sign, for example 0.01.',
  results: {
    title: 'Result',
    next: 'New flow ratio',
    percent: 'The same as a percentage',
    average: 'Average wall',
    change: 'Change to the setting',
    ok: 'Save it in the filament profile, print the test again and check.',
    fine: 'The change is under 1%: the spool itself varies about as much. You can stop here.',
    range: 'Outside the usual 0.9 to 1.1. Before saving, check the filament diameter in the slicer, the E-steps and that the nozzle is not partly clogged.',
    invalid: 'Fill in the current flow and at least one reading.',
    where: 'Where it goes',
  },
  unit: { mm: 'mm', ratio: '× or %' },
};

export type MultiplierLabels = typeof en;

const es: MultiplierLabels = {
  ...common('es'),
  groups: { start: 'Punto de partida', wall: 'Lecturas de la pared', block: 'Mejor bloque' },
  method: 'Prueba que imprimiste',
  methods: { wall: 'Pared simple y calibre', pass: 'OrcaSlicer, pasada 1 o 2', yolo: 'OrcaSlicer YOLO' },
  current: 'Flujo usado en la prueba',
  currentHint: 'Escríbelo como 0,98 o como 98.',
  expected: 'Ancho de línea en el laminador',
  expectedHint: 'Valor de ejemplo. Lee en tu laminador el ancho de línea de la pared exterior.',
  reading: 'Lectura {n}',
  sign: 'Signo del modificador',
  plus: 'Más (+)',
  minus: 'Menos (−)',
  modifier: 'Número del mejor bloque',
  modifierHintPass: 'Sin el signo. La pasada 2 va de −9 a 0.',
  modifierHintYolo: 'Sin el signo, por ejemplo 0,01.',
  results: {
    title: 'Resultado',
    next: 'Flujo nuevo',
    percent: 'Lo mismo en porcentaje',
    average: 'Pared promedio',
    change: 'Cambio en el ajuste',
    ok: 'Guárdalo en el perfil del filamento, repite la prueba y comprueba.',
    fine: 'El cambio es menor que el 1 %: la propia bobina varía más o menos eso. Puedes parar aquí.',
    range: 'Fuera del rango habitual de 0,9 a 1,1. Antes de guardarlo, revisa el diámetro de filamento en el laminador, los E-steps y que la boquilla no esté parcialmente tapada.',
    invalid: 'Completa el flujo actual y al menos una lectura.',
    where: 'Dónde va',
  },
  unit: { mm: 'mm', ratio: '× o %' },
};

export const MULTIPLIER_LABELS: Record<Locale, MultiplierLabels> = { en, es };
