import type { LocalizedPaths } from '../i18n';

export interface GuideMeta {
  /** File name in src/content/guides/{en,es}/. */
  id: string;
  paths: LocalizedPaths;
  /** Tool ids (src/i18n) this guide sends readers to. */
  tools: string[];
  /** Other guides worth reading next. */
  related: string[];
}

/** Every guide, in the order it is listed. */
export const GUIDES: GuideMeta[] = [
  {
    id: 'cost',
    paths: { en: '/guides/3d-print-cost/', es: '/es/guias/costo-impresion-3d/' },
    tools: ['cost', 'filament'],
    related: ['pricing', 'filament-use', 'troubleshooting'],
  },
  {
    id: 'pricing',
    paths: { en: '/guides/how-to-price-3d-prints/', es: '/es/guias/como-cotizar-impresion-3d/' },
    tools: ['cost'],
    related: ['cost', 'filament-use', 'supports'],
  },
  {
    id: 'materials',
    paths: { en: '/guides/pla-vs-petg-vs-tpu-vs-abs/', es: '/es/guias/pla-petg-tpu-abs/' },
    tools: ['filament', 'flow'],
    related: ['calibration', 'troubleshooting', 'tolerances'],
  },
  {
    id: 'calibration',
    paths: { en: '/guides/3d-printer-calibration/', es: '/es/guias/calibrar-impresora-3d/' },
    tools: ['esteps', 'flow', 'multiplier', 'tolerance'],
    related: ['troubleshooting', 'materials', 'tolerances'],
  },
  {
    id: 'tolerances',
    paths: { en: '/guides/3d-print-tolerances/', es: '/es/guias/tolerancias-impresion-3d/' },
    tools: ['tolerance', 'box'],
    related: ['calibration', 'supports', 'materials'],
  },
  {
    id: 'supports',
    paths: { en: '/guides/design-without-supports/', es: '/es/guias/disenar-sin-soportes/' },
    tools: ['box', 'cost'],
    related: ['tolerances', 'filament-use', 'troubleshooting'],
  },
  {
    id: 'troubleshooting',
    paths: { en: '/guides/3d-printing-problems/', es: '/es/guias/problemas-impresion-3d/' },
    tools: ['flow', 'esteps', 'multiplier'],
    related: ['calibration', 'materials', 'supports'],
  },
  {
    id: 'filament-use',
    paths: { en: '/guides/how-much-filament/', es: '/es/guias/cuanto-filamento/' },
    tools: ['filament', 'cost'],
    related: ['cost', 'supports', 'materials'],
  },
];

/** Last path segment, used as the route parameter. */
export const slugOf = (path: string): string => path.split('/').filter(Boolean).at(-1)!;
