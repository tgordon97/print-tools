import type { Locale } from './index';

export interface CostLabels {
  locale: string;
  units: string;
  metric: string;
  imperial: string;
  currency: string;
  reset: string;
  share: string;
  shared: string;
  groups: { material: string; time: string; machine: string; labor: string; business: string };
  fields: {
    filament: string;
    filamentHint: string;
    filamentPrice: string;
    hours: string;
    minutes: string;
    printTime: string;
    watts: string;
    wattsHint: string;
    kwh: string;
    printerPrice: string;
    life: string;
    lifeHint: string;
    maintenance: string;
    laborMinutes: string;
    laborHint: string;
    laborRate: string;
    failure: string;
    failureHint: string;
    extras: string;
    extrasHint: string;
    markup: string;
    tax: string;
    quantity: string;
  };
  unit: { g: string; oz: string; perKg: string; perLb: string; h: string; min: string; w: string; perKwh: string; perHour: string; pct: string; pcs: string };
  results: {
    title: string;
    cost: string;
    price: string;
    finalPrice: string;
    profit: string;
    margin: string;
    perPart: string;
    total: string;
    breakdown: string;
    material: string;
    electricity: string;
    machine: string;
    labor: string;
    failures: string;
    extras: string;
    tax: string;
    order: string;
  };
  quote: {
    title: string;
    hint: string;
    business: string;
    client: string;
    part: string;
    notes: string;
    print: string;
    date: string;
    heading: string;
    qty: string;
    unitPrice: string;
    subtotal: string;
    totalDue: string;
    printTime: string;
    materialUsed: string;
  };
}

export const COST_LABELS: Record<Locale, CostLabels> = {
  en: {
    locale: 'en-US',
    units: 'Units',
    metric: 'Metric',
    imperial: 'Imperial',
    currency: 'Currency',
    reset: 'Reset to example values',
    share: 'Copy link to this calculation',
    shared: 'Link copied',
    groups: {
      material: 'Material',
      time: 'Print time and power',
      machine: 'Printer',
      labor: 'Your time',
      business: 'Pricing',
    },
    fields: {
      filament: 'Filament used',
      filamentHint: 'Your slicer shows it after slicing. Include supports and purge.',
      filamentPrice: 'Filament price',
      hours: 'Hours',
      minutes: 'Minutes',
      printTime: 'Print time',
      watts: 'Average printer power',
      wattsHint: 'Average while printing, not the power supply rating.',
      kwh: 'Electricity price',
      printerPrice: 'Printer price',
      life: 'Printer lifetime',
      lifeHint: 'Printing hours you expect before replacing it.',
      maintenance: 'Maintenance and wear parts',
      laborMinutes: 'Hands-on time per part',
      laborHint: 'Slicing, bed prep, removal, cleanup, packing.',
      laborRate: 'Labor rate',
      failure: 'Failed prints',
      failureHint: 'Out of 100 prints, how many end in the bin.',
      extras: 'Extras per part',
      extrasHint: 'Packaging, inserts, magnets, screws.',
      markup: 'Markup on cost',
      tax: 'Sales tax / VAT',
      quantity: 'Quantity',
    },
    unit: { g: 'g', oz: 'oz', perKg: '/kg', perLb: '/lb', h: 'h', min: 'min', w: 'W', perKwh: '/kWh', perHour: '/h', pct: '%', pcs: 'pcs' },
    results: {
      title: 'Result',
      cost: 'Cost to make',
      price: 'Suggested price',
      finalPrice: 'Price with tax',
      profit: 'Profit',
      margin: 'margin',
      perPart: 'per part',
      total: 'Total',
      breakdown: 'Where the cost goes',
      material: 'Material',
      electricity: 'Electricity',
      machine: 'Printer wear',
      labor: 'Labor',
      failures: 'Failed prints',
      extras: 'Extras',
      tax: 'Tax',
      order: 'Whole order',
    },
    quote: {
      title: 'Turn it into a quote',
      hint: 'Optional. These details stay on your device and are never part of the shared link.',
      business: 'Your name or business',
      client: 'Client',
      part: 'Part or job name',
      notes: 'Notes (material, color, delivery)',
      print: 'Print or save as PDF',
      date: 'Date',
      heading: 'Quote',
      qty: 'Qty',
      unitPrice: 'Unit price',
      subtotal: 'Subtotal',
      totalDue: 'Total',
      printTime: 'Print time per part',
      materialUsed: 'Material per part',
    },
  },
  es: {
    locale: 'es',
    units: 'Unidades',
    metric: 'Métrico',
    imperial: 'Imperial',
    currency: 'Moneda',
    reset: 'Volver a los valores de ejemplo',
    share: 'Copiar enlace a este cálculo',
    shared: 'Enlace copiado',
    groups: {
      material: 'Material',
      time: 'Tiempo de impresión y consumo',
      machine: 'Impresora',
      labor: 'Tu tiempo',
      business: 'Precio',
    },
    fields: {
      filament: 'Filamento usado',
      filamentHint: 'Lo muestra el laminador después de laminar. Incluye soportes y purga.',
      filamentPrice: 'Precio del filamento',
      hours: 'Horas',
      minutes: 'Minutos',
      printTime: 'Tiempo de impresión',
      watts: 'Consumo promedio de la impresora',
      wattsHint: 'Promedio mientras imprime, no la potencia de la fuente.',
      kwh: 'Precio de la electricidad',
      printerPrice: 'Precio de la impresora',
      life: 'Vida útil de la impresora',
      lifeHint: 'Horas de impresión que esperas antes de cambiarla.',
      maintenance: 'Mantenimiento y repuestos',
      laborMinutes: 'Tiempo de trabajo por pieza',
      laborHint: 'Laminar, preparar la cama, retirar, limpiar, embalar.',
      laborRate: 'Valor de tu hora',
      failure: 'Impresiones fallidas',
      failureHint: 'De cada 100 impresiones, cuántas terminan en la basura.',
      extras: 'Extras por pieza',
      extrasHint: 'Embalaje, insertos, imanes, tornillos.',
      markup: 'Recargo sobre el costo',
      tax: 'IVA / impuesto',
      quantity: 'Cantidad',
    },
    unit: { g: 'g', oz: 'oz', perKg: '/kg', perLb: '/lb', h: 'h', min: 'min', w: 'W', perKwh: '/kWh', perHour: '/h', pct: '%', pcs: 'u.' },
    results: {
      title: 'Resultado',
      cost: 'Costo de fabricación',
      price: 'Precio sugerido',
      finalPrice: 'Precio con impuestos',
      profit: 'Ganancia',
      margin: 'de margen',
      perPart: 'por pieza',
      total: 'Total',
      breakdown: 'En qué se va el costo',
      material: 'Material',
      electricity: 'Electricidad',
      machine: 'Desgaste de la impresora',
      labor: 'Mano de obra',
      failures: 'Impresiones fallidas',
      extras: 'Extras',
      tax: 'Impuestos',
      order: 'Pedido completo',
    },
    quote: {
      title: 'Conviértelo en presupuesto',
      hint: 'Opcional. Estos datos quedan en tu dispositivo y nunca viajan en el enlace compartido.',
      business: 'Tu nombre o negocio',
      client: 'Cliente',
      part: 'Nombre de la pieza o trabajo',
      notes: 'Notas (material, color, entrega)',
      print: 'Imprimir o guardar como PDF',
      date: 'Fecha',
      heading: 'Presupuesto',
      qty: 'Cant.',
      unitPrice: 'Precio unitario',
      subtotal: 'Subtotal',
      totalDue: 'Total',
      printTime: 'Tiempo de impresión por pieza',
      materialUsed: 'Material por pieza',
    },
  },
};
