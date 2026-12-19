import type { Locale } from './index';
import { COST_LABELS } from './cost';

const common = (l: Locale) => {
  const c = COST_LABELS[l];
  return { locale: c.locale, units: c.units, metric: c.metric, imperial: c.imperial, currency: c.currency, reset: c.reset, share: c.share, shared: c.shared };
};

const en = {
  ...common('en'),
  groups: { filament: 'Filament', amount: 'Amount', price: 'Spool price', spool: 'How much is left on the spool' },
  material: 'Material',
  custom: 'Custom',
  density: 'Density',
  densityHint: 'Typical value. Your spool’s datasheet has the exact one.',
  diameter: 'Diameter',
  weight: 'Weight',
  length: 'Length',
  amountHint: 'Type in either field; the other one follows.',
  spoolPrice: 'Price of the spool',
  spoolNet: 'Filament on a full spool',
  gross: 'Spool on the scale',
  grossHint: 'Weigh the spool with whatever filament is left on it.',
  empty: 'Empty spool',
  emptyHint: 'Example value. Empty spools vary a lot by brand: weigh one when you finish it.',
  printNeeds: 'Next print needs',
  printHint: 'Optional. From your slicer.',
  results: {
    title: 'Result',
    length: 'Length',
    weight: 'Weight',
    cost: 'Cost',
    volume: 'Volume',
    perMeter: 'Weight per metre',
    perFoot: 'Weight per foot',
    costPerMeter: 'Cost per metre',
    costPerFoot: 'Cost per foot',
    pricePerKg: 'Price per kg',
    pricePerLb: 'Price per lb',
    left: 'Left on the spool',
    ofSpool: 'of a full spool',
    worth: 'Worth',
    enough: 'Enough for the print, with {x} to spare.',
    notEnough: 'Not enough: the print needs {x} more.',
  },
  unit: { g: 'g', oz: 'oz', m: 'm', ft: 'ft', mm: 'mm', kg: 'kg', lb: 'lb', density: 'g/cm³', cm3: 'cm³' },
};

export type FilamentLabels = typeof en;

const es: FilamentLabels = {
  ...common('es'),
  groups: { filament: 'Filamento', amount: 'Cantidad', price: 'Precio de la bobina', spool: 'Cuánto queda en la bobina' },
  material: 'Material',
  custom: 'Personalizado',
  density: 'Densidad',
  densityHint: 'Valor típico. El exacto está en la ficha técnica de tu bobina.',
  diameter: 'Diámetro',
  weight: 'Peso',
  length: 'Largo',
  amountHint: 'Escribe en cualquiera de los dos campos; el otro se calcula solo.',
  spoolPrice: 'Precio de la bobina',
  spoolNet: 'Filamento en una bobina llena',
  gross: 'Bobina en la balanza',
  grossHint: 'Pesa la bobina con el filamento que le quede.',
  empty: 'Bobina vacía',
  emptyHint: 'Valor de ejemplo. El carrete vacío cambia mucho según la marca: pesa uno cuando lo termines.',
  printNeeds: 'La próxima impresión necesita',
  printHint: 'Opcional. Lo indica el laminador.',
  results: {
    title: 'Resultado',
    length: 'Largo',
    weight: 'Peso',
    cost: 'Costo',
    volume: 'Volumen',
    perMeter: 'Peso por metro',
    perFoot: 'Peso por pie',
    costPerMeter: 'Costo por metro',
    costPerFoot: 'Costo por pie',
    pricePerKg: 'Precio por kg',
    pricePerLb: 'Precio por lb',
    left: 'Queda en la bobina',
    ofSpool: 'de una bobina llena',
    worth: 'Vale',
    enough: 'Alcanza para la impresión y sobran {x}.',
    notEnough: 'No alcanza: a la impresión le faltan {x}.',
  },
  unit: { g: 'g', oz: 'oz', m: 'm', ft: 'ft', mm: 'mm', kg: 'kg', lb: 'lb', density: 'g/cm³', cm3: 'cm³' },
};

export const FILAMENT_LABELS: Record<Locale, FilamentLabels> = { en, es };
