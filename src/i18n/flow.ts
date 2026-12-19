import type { Locale } from './index';
import { COST_LABELS } from './cost';

const common = (l: Locale) => {
  const c = COST_LABELS[l];
  return { locale: c.locale, reset: c.reset, share: c.share, shared: c.shared };
};

const en = {
  ...common('en'),
  groups: { line: 'Line', limit: 'Hotend limit', check: 'Check a speed', material: 'Material' },
  nozzle: 'Nozzle diameter',
  width: 'Line width',
  height: 'Layer height',
  maxFlow: 'Max volumetric flow',
  maxFlowHint: 'Example value. Use the result of a flow test for your hotend and filament, or the value in your slicer’s filament profile.',
  speed: 'Print speed to check',
  material: 'Material',
  custom: 'Custom',
  density: 'Density',
  filament: 'Filament diameter',
  tooTall: 'This layer height is above 80% of the nozzle diameter. Layers that tall bond poorly.',
  results: {
    title: 'Result',
    maxSpeed: 'Max print speed',
    rounded: 'With the slicer’s rounded line profile',
    flowAtSpeed: 'Flow at {v} mm/s',
    ofLimit: 'of the limit',
    ok: 'Within the limit, with {x} mm³/s to spare.',
    over: 'Over the limit by {x} mm³/s. Expect under-extrusion.',
    table: 'Max speed by layer height',
    tableHint: 'For the line width and flow limit above.',
    layer: 'Layer height',
    feed: 'Filament feed rate at the limit',
    perHour: 'Plastic melted per hour at the limit',
    spool: 'Time to empty a 1 kg spool at the limit',
    section: 'Line cross-section',
  },
  unit: { mm: 'mm', mms: 'mm/s', flow: 'mm³/s', density: 'g/cm³', gh: 'g/h', h: 'h', mm2: 'mm²' },
};

export type FlowLabels = typeof en;

const es: FlowLabels = {
  ...common('es'),
  groups: { line: 'Línea', limit: 'Límite del hotend', check: 'Comprobar una velocidad', material: 'Material' },
  nozzle: 'Diámetro de la boquilla',
  width: 'Ancho de línea',
  height: 'Altura de capa',
  maxFlow: 'Caudal volumétrico máximo',
  maxFlowHint: 'Valor de ejemplo. Usa el resultado de una prueba de caudal con tu hotend y tu filamento, o el valor del perfil de filamento del laminador.',
  speed: 'Velocidad a comprobar',
  material: 'Material',
  custom: 'Personalizado',
  density: 'Densidad',
  filament: 'Diámetro del filamento',
  tooTall: 'Esta altura de capa supera el 80 % del diámetro de la boquilla. Capas tan altas se adhieren mal.',
  results: {
    title: 'Resultado',
    maxSpeed: 'Velocidad máxima de impresión',
    rounded: 'Con el perfil de línea redondeado del laminador',
    flowAtSpeed: 'Caudal a {v} mm/s',
    ofLimit: 'del límite',
    ok: 'Dentro del límite, con {x} mm³/s de margen.',
    over: 'Supera el límite por {x} mm³/s. Habrá subextrusión.',
    table: 'Velocidad máxima según la altura de capa',
    tableHint: 'Para el ancho de línea y el límite de caudal de arriba.',
    layer: 'Altura de capa',
    feed: 'Avance del filamento en el límite',
    perHour: 'Plástico fundido por hora en el límite',
    spool: 'Tiempo para vaciar una bobina de 1 kg en el límite',
    section: 'Sección de la línea',
  },
  unit: { mm: 'mm', mms: 'mm/s', flow: 'mm³/s', density: 'g/cm³', gh: 'g/h', h: 'h', mm2: 'mm²' },
};

export const FLOW_LABELS: Record<Locale, FlowLabels> = { en, es };
