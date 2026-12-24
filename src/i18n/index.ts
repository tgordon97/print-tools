export const LOCALES = ['en', 'es'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';

export const HTML_LANG: Record<Locale, string> = { en: 'en', es: 'es' };
export const OG_LOCALE: Record<Locale, string> = { en: 'en_US', es: 'es_ES' };

/** A page that exists in both languages: its path in each one (with leading and trailing slash). */
export type LocalizedPaths = Record<Locale, string>;

export interface ToolMeta {
  id: string;
  paths: LocalizedPaths;
  embedPaths: LocalizedPaths;
  name: Record<Locale, string>;
  /** One-line pitch used on the home page and in "related tools". */
  blurb: Record<Locale, string>;
}

export const TOOLS: ToolMeta[] = [
  {
    id: 'cost',
    paths: { en: '/3d-print-cost-calculator/', es: '/es/calculadora-costo-impresion-3d/' },
    embedPaths: {
      en: '/embed/3d-print-cost-calculator/',
      es: '/es/embed/calculadora-costo-impresion-3d/',
    },
    name: { en: '3D Print Cost Calculator', es: 'Calculadora de costo de impresión 3D' },
    blurb: {
      en: 'Filament, electricity, machine wear, labor, failed prints and markup — the real cost of a print and what to charge for it.',
      es: 'Filamento, luz, desgaste de la máquina, mano de obra, fallas y margen: cuánto te cuesta imprimir una pieza y a cuánto venderla.',
    },
  },
  {
    id: 'filament',
    paths: { en: '/filament-calculator/', es: '/es/calculadora-de-filamento/' },
    embedPaths: { en: '/embed/filament-calculator/', es: '/es/embed/calculadora-de-filamento/' },
    name: { en: 'Filament Calculator', es: 'Calculadora de filamento' },
    blurb: {
      en: 'Convert filament weight to length and cost for any material and diameter, and find out how much is left on a spool.',
      es: 'Convierte peso de filamento a metros y costo para cualquier material y diámetro, y averigua cuánto queda en una bobina.',
    },
  },
  {
    id: 'flow',
    paths: { en: '/volumetric-flow-calculator/', es: '/es/calculadora-caudal-volumetrico/' },
    embedPaths: { en: '/embed/volumetric-flow-calculator/', es: '/es/embed/calculadora-caudal-volumetrico/' },
    name: { en: 'Volumetric Flow & Max Speed Calculator', es: 'Calculadora de caudal volumétrico y velocidad máxima' },
    blurb: {
      en: 'Find the fastest print speed your hotend can feed for a given nozzle, line width and layer height, and check whether a speed is over the limit.',
      es: 'Averigua la velocidad máxima que tu hotend puede alimentar según boquilla, ancho de línea y altura de capa, y comprueba si una velocidad supera el límite.',
    },
  },
  {
    id: 'esteps',
    paths: { en: '/e-steps-calculator/', es: '/es/calculadora-e-steps/' },
    embedPaths: { en: '/embed/e-steps-calculator/', es: '/es/embed/calculadora-e-steps/' },
    name: { en: 'E-Steps & Rotation Distance Calculator', es: 'Calculadora de E-steps y rotation distance' },
    blurb: {
      en: 'Calibrate your extruder: from a 100 mm extrusion test to the corrected E-steps for Marlin or rotation_distance for Klipper, with the commands to save it.',
      es: 'Calibra tu extrusor: de una prueba de extrusión de 100 mm a los E-steps corregidos para Marlin o el rotation_distance para Klipper, con los comandos para guardarlo.',
    },
  },
  {
    id: 'multiplier',
    paths: { en: '/flow-rate-calculator/', es: '/es/calculadora-de-flujo/' },
    embedPaths: { en: '/embed/flow-rate-calculator/', es: '/es/embed/calculadora-de-flujo/' },
    name: { en: 'Flow Rate & Extrusion Multiplier Calculator', es: 'Calculadora de flujo y multiplicador de extrusión' },
    blurb: {
      en: 'Correct the flow ratio of a filament from a measured wall or from the best block of the OrcaSlicer tests, written the way your slicer needs it.',
      es: 'Corrige el flujo de un filamento a partir de una pared medida o del mejor bloque de las pruebas de OrcaSlicer, escrito como lo pide tu laminador.',
    },
  },
  {
    id: 'steps',
    paths: { en: '/steps-per-mm-calculator/', es: '/es/calculadora-pasos-por-mm/' },
    embedPaths: { en: '/embed/steps-per-mm-calculator/', es: '/es/embed/calculadora-pasos-por-mm/' },
    name: { en: 'Steps per mm Calculator', es: 'Calculadora de pasos por mm' },
    blurb: {
      en: 'Steps per mm for Marlin and rotation_distance for Klipper from your belt and pulley or your lead screw, with the lines ready to paste.',
      es: 'Pasos por mm para Marlin y rotation_distance para Klipper a partir de tu correa y polea o de tu husillo, con las líneas listas para pegar.',
    },
  },
  {
    id: 'tolerance',
    paths: { en: '/tolerance-test-generator/', es: '/es/generador-prueba-de-tolerancias/' },
    embedPaths: { en: '/embed/tolerance-test-generator/', es: '/es/embed/generador-prueba-de-tolerancias/' },
    name: { en: 'Tolerance Test Generator', es: 'Generador de prueba de tolerancias' },
    blurb: {
      en: 'Generate a clearance test STL for your own pin size and steps, print it once and read off the clearance your printer needs for a snug or loose fit.',
      es: 'Genera un STL de prueba de holguras con tu diámetro y tus pasos, imprímelo una vez y lee qué holgura necesita tu impresora para un encastre firme o suelto.',
    },
  },
  {
    id: 'box',
    paths: { en: '/parametric-box-generator/', es: '/es/generador-de-cajas-parametricas/' },
    embedPaths: { en: '/embed/parametric-box-generator/', es: '/es/embed/generador-de-cajas-parametricas/' },
    name: { en: 'Parametric Box Generator', es: 'Generador de cajas paramétricas' },
    blurb: {
      en: 'Type the inside size you need and download a ready-to-print box with a fitted lid as STL. Rounded corners, your wall thickness, your lid clearance.',
      es: 'Escribe la medida interior que necesitas y descarga una caja con tapa a medida en STL, lista para imprimir. Esquinas redondeadas, tu espesor de pared y tu holgura de tapa.',
    },
  },
];

export const PAGES = {
  home: { en: '/', es: '/es/' },
  about: { en: '/about/', es: '/es/acerca/' },
  contact: { en: '/contact/', es: '/es/contacto/' },
  privacy: { en: '/privacy/', es: '/es/privacidad/' },
  terms: { en: '/terms/', es: '/es/terminos/' },
  guides: { en: '/guides/', es: '/es/guias/' },
  suggest: { en: '/suggest-a-tool/', es: '/es/sugerir-herramienta/' },
  credits: { en: '/credits/', es: '/es/creditos/' },
  /** Only exists while Pro is on (see PRO_ON). */
  pro: { en: '/pro/', es: '/es/pro/' },
  /** These two only exist while the models are on (see MODELS_ON). */
  models: { en: '/models/', es: '/es/modelos/' },
  modelsLicense: { en: '/models/license/', es: '/es/modelos/licencia/' },
} satisfies Record<string, LocalizedPaths>;

export const UI = {
  en: {
    tagline: 'Free, accurate tools for 3D printing',
    nav: { tools: 'Tools', guides: 'Guides', models: 'Models', about: 'About', github: 'GitHub' },
    footer: {
      about: 'About',
      contact: 'Contact',
      suggest: 'Suggest a tool',
      credits: 'Credits',
      ad: 'Advertisement',
      privacy: 'Privacy',
      terms: 'Terms',
      source: 'Open source on GitHub',
      rights: 'Free to use. No sign-up.',
      improve: 'Suggest an improvement',
    },
    darkMode: 'Dark mode',
    langSwitch: 'Español',
    langSwitchLabel: 'Ver esta página en español',
    home: 'Home',
    skip: 'Skip to the tool',
    related: 'Related tools',
    guides: 'Guides that go with this tool',
    improve: 'Suggest an improvement to this page',
    embedTitle: 'Embed this calculator on your site',
    embedText: 'Copy this code into your page. It is free; the only condition is keeping the credit link visible.',
    copy: 'Copy code',
    copied: 'Copied',
    poweredBy: 'Calculator by',
  },
  es: {
    tagline: 'Herramientas gratis y precisas para impresión 3D',
    nav: { tools: 'Herramientas', guides: 'Guías', models: 'Modelos', about: 'Acerca', github: 'GitHub' },
    footer: {
      about: 'Acerca',
      contact: 'Contacto',
      suggest: 'Sugerir una herramienta',
      credits: 'Créditos',
      ad: 'Publicidad',
      privacy: 'Privacidad',
      terms: 'Términos',
      source: 'Código abierto en GitHub',
      rights: 'Uso libre. Sin registro.',
      improve: 'Sugerir una mejora',
    },
    darkMode: 'Modo oscuro',
    langSwitch: 'English',
    langSwitchLabel: 'View this page in English',
    home: 'Inicio',
    skip: 'Ir a la herramienta',
    related: 'Herramientas relacionadas',
    guides: 'Guías que acompañan esta herramienta',
    improve: 'Sugerir una mejora para esta página',
    embedTitle: 'Inserta esta calculadora en tu sitio',
    embedText: 'Copia este código en tu página. Es gratis; la única condición es dejar visible el enlace de crédito.',
    copy: 'Copiar código',
    copied: 'Copiado',
    poweredBy: 'Calculadora de',
  },
} as const;

export const GUIDE_UI = {
  en: {
    guides: 'Guides',
    contents: 'In this guide',
    faq: 'Frequently asked questions',
    tools: 'Tools used in this guide',
    related: 'Keep reading',
    sources: 'Sources',
    updated: 'Updated',
    minutes: 'min read',
    indexTitle: '3D Printing Guides: Cost, Materials, Calibration, Design',
    indexDescription:
      'Practical 3D printing guides with worked numbers: real cost, quoting, materials, calibration, tolerances, support-free design and troubleshooting.',
    indexH1: '3D printing guides',
    indexLede:
      'Short, practical guides with real arithmetic in them. Each one explains a decision you make when you print, works through an example and links to the tool that does the math for you.',
  },
  es: {
    guides: 'Guías',
    contents: 'En esta guía',
    faq: 'Preguntas frecuentes',
    tools: 'Herramientas usadas en esta guía',
    related: 'Sigue leyendo',
    sources: 'Fuentes',
    updated: 'Actualizada el',
    minutes: 'min de lectura',
    indexTitle: 'Guías de impresión 3D: costos, materiales y calibración',
    indexDescription:
      'Guías prácticas de impresión 3D con números resueltos: costo real, presupuestos, materiales, calibración, tolerancias, diseño sin soportes y fallas.',
    indexH1: 'Guías de impresión 3D',
    indexLede:
      'Guías cortas y prácticas, con las cuentas a la vista. Cada una explica una decisión que tomas al imprimir, resuelve un ejemplo y enlaza la herramienta que hace el cálculo por ti.',
  },
} as const;
