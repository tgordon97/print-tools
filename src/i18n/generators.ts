import type { Locale } from './index';
import { COST_LABELS } from './cost';

const common = (l: Locale) => {
  const c = COST_LABELS[l];
  return { locale: c.locale, units: c.units, metric: c.metric, imperial: c.imperial, reset: c.reset, share: c.share, shared: c.shared };
};

const en = {
  ...common('en'),
  viewerHint: 'Drag to rotate, scroll or pinch to zoom. Grid squares are 10 mm.',
  loading: 'Preparing the 3D engine…',
  failed: 'The 3D engine could not start in this browser. Try a current version of Chrome, Firefox, Edge or Safari.',
  adjusted: 'Some values were out of range and were adjusted to the nearest printable value.',
  download: 'Download STL',
  stlNote: 'Binary STL in millimetres, checked to be a closed (manifold) mesh.',
  result: 'Model',
  triangles: 'Triangles',
  volume: 'Plastic volume (solid)',
  unit: { mm: 'mm', in: 'in', cm3: 'cm³', pcs: 'holes' },
  box: {
    groups: { inside: 'Inside space', shell: 'Walls', lid: 'Lid' },
    width: 'Width',
    depth: 'Depth',
    height: 'Height',
    insideHint: 'The space you need for what goes in the box. The outside is bigger by the walls.',
    wall: 'Wall thickness',
    wallHint: 'A multiple of your line width prints cleanest: 1.6 mm is four 0.4 mm lines.',
    floor: 'Floor and lid thickness',
    radius: 'Corner radius',
    clearance: 'Lid clearance',
    clearanceHint: 'Gap between the lid lip and the wall, per side. Use the value your printer gives a snug fit with.',
    lip: 'Lid lip depth',
    outer: 'Outside size, closed',
    bodyLabel: 'Body',
    lidLabel: 'Lid',
    files: { both: 'Body + lid', body: 'Body only', lid: 'Lid only' },
    preview: '3D preview of the box body and lid, side by side as they print',
  },
  coupon: {
    groups: { pin: 'Pin', holes: 'Holes' },
    pin: 'Pin diameter',
    pinHint: 'Use the size of the fits you actually design: 8 mm for general parts, smaller for fine work.',
    thickness: 'Plate thickness',
    first: 'Smallest clearance',
    step: 'Step between holes',
    count: 'Number of holes',
    clearanceHint: 'Clearance here is on the diameter: hole diameter minus pin diameter.',
    holes: 'Clearances',
    plateSize: 'Plate size',
    pinSize: 'Pin height',
    files: { both: 'Plate + pin', plate: 'Plate only', pin: 'Pin only' },
    preview: '3D preview of the tolerance test plate with its holes, and the test pin',
  },
};

export type GeneratorLabels = typeof en;

const es: GeneratorLabels = {
  ...common('es'),
  viewerHint: 'Arrastra para girar; rueda o pellizco para acercar. Cada cuadro de la cuadrícula mide 10 mm.',
  loading: 'Preparando el motor 3D…',
  failed: 'El motor 3D no pudo iniciar en este navegador. Prueba con una versión actual de Chrome, Firefox, Edge o Safari.',
  adjusted: 'Algunos valores estaban fuera de rango y se ajustaron al valor imprimible más cercano.',
  download: 'Descargar STL',
  stlNote: 'STL binario en milímetros, verificado como malla cerrada (manifold).',
  result: 'Modelo',
  triangles: 'Triángulos',
  volume: 'Volumen de plástico (macizo)',
  unit: { mm: 'mm', in: 'in', cm3: 'cm³', pcs: 'agujeros' },
  box: {
    groups: { inside: 'Espacio interior', shell: 'Paredes', lid: 'Tapa' },
    width: 'Ancho',
    depth: 'Fondo',
    height: 'Alto',
    insideHint: 'El espacio que necesitas para lo que va adentro. Por fuera la caja es más grande por las paredes.',
    wall: 'Espesor de pared',
    wallHint: 'Un múltiplo del ancho de línea imprime más limpio: 1,6 mm son cuatro líneas de 0,4 mm.',
    floor: 'Espesor de piso y tapa',
    radius: 'Radio de las esquinas',
    clearance: 'Holgura de la tapa',
    clearanceHint: 'Espacio entre el borde de la tapa y la pared, por lado. Usa el valor con el que tu impresora da un encastre firme.',
    lip: 'Profundidad del borde de la tapa',
    outer: 'Medida exterior, cerrada',
    bodyLabel: 'Cuerpo',
    lidLabel: 'Tapa',
    files: { both: 'Cuerpo + tapa', body: 'Solo el cuerpo', lid: 'Solo la tapa' },
    preview: 'Vista previa 3D del cuerpo y la tapa de la caja, lado a lado como se imprimen',
  },
  coupon: {
    groups: { pin: 'Perno', holes: 'Agujeros' },
    pin: 'Diámetro del perno',
    pinHint: 'Usa el tamaño de los encastres que diseñas de verdad: 8 mm para piezas generales, menos para trabajos finos.',
    thickness: 'Espesor de la placa',
    first: 'Holgura más pequeña',
    step: 'Paso entre agujeros',
    count: 'Cantidad de agujeros',
    clearanceHint: 'Aquí la holgura es sobre el diámetro: diámetro del agujero menos diámetro del perno.',
    holes: 'Holguras',
    plateSize: 'Medida de la placa',
    pinSize: 'Alto del perno',
    files: { both: 'Placa + perno', plate: 'Solo la placa', pin: 'Solo el perno' },
    preview: 'Vista previa 3D de la placa de prueba de tolerancias con sus agujeros y el perno de prueba',
  },
};

export const GENERATOR_LABELS: Record<Locale, GeneratorLabels> = { en, es };
