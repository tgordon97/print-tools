import tulipTrio from './models/tulip-trio.json' with { type: 'json' };
import snailCableKeeper from './models/snail-cable-keeper.json' with { type: 'json' };
import type { Locale, LocalizedPaths } from '../i18n';

/**
 * Every printable model, the newest first. To add one: `npm run models:add -- "<folder of the model>"`, which
 * writes src/data/models/<id>.json, its line here and the web images. Pages, grid, sitemap and structured data follow.
 *
 * Paid files never go in this repository (see src/lib/modelFiles.ts).
 * Weight and time are what Bambu Studio estimates for a Bambu Lab A1, 0.4 mm nozzle, 0.2 mm layers.
 */
export interface ModelColor {
  hex: string;
  name: Record<Locale, string>;
}

export interface Model {
  id: string;
  name: string;
  /** What it is, for titles: "topographic coasters". */
  kind: Record<Locale, string>;
  blurb: Record<Locale, string>;
  about: Record<Locale, string[]>;
  pieces: number;
  piecesText: Record<Locale, string>;
  /** Largest piece, or the assembled model: width, depth, height. */
  sizeMm: [number, number, number];
  /** Tallest piece, when it is not the largest one. */
  heightMm?: number;
  /** Bottom to top: colors[0] is the base and colors[i + 1] starts above changeAtMm[i]. */
  colors: ModelColor[];
  changeAtMm: number[];
  changeNote?: Record<Locale, string>;
  grams: number;
  minutes: number;
  /** Alternative text of the render. */
  alt: Record<Locale, string>;
  /** Only on the free model: the file in public/models/. */
  freeFile?: string;
}

export const LAYER_MM = 0.2;
export const RENDER = { width: 1200, height: 1500, widths: [400, 800, 1200] };
export const PACK = {
  id: 'market-set-01',
  name: 'Market Set 01',
  alt: {
    en: 'The five models of Market Set 01 laid out on a light blue cloth: coasters, koi, bookmarks, heart box and tags',
    es: 'Los cinco modelos de Market Set 01 sobre una tela celeste: posavasos, koi, señaladores, caja corazón y etiquetas',
  } satisfies Record<Locale, string>,
};

const color = (hex: string, en: string, es: string): ModelColor => ({ hex, name: { en, es } });

/** One a week, the newest first. */
const WEEKLY = [snailCableKeeper, tulipTrio] as unknown as Model[];

export const MODELS: Model[] = [
  ...WEEKLY,
  {
    id: 'contour-coasters',
    name: 'Contour Coasters',
    kind: { en: 'topographic coasters', es: 'posavasos con relieve' },
    blurb: {
      en: 'Four coasters with small islands in relief, built up like a contour map.',
      es: 'Cuatro posavasos con pequeñas islas en relieve, armadas por niveles como un mapa.',
    },
    about: {
      en: [
        'Each coaster is a different group of islands. Sea, sand, forest and peaks sit one above the other in 0.8 mm steps, so the map can be felt as well as seen.',
        'The four coasters fit on one plate and are all different.',
      ],
      es: [
        'Cada posavasos es un grupo de islas distinto. Mar, arena, bosque y cumbres suben en escalones de 0,8 mm, así que el mapa se ve y también se siente al tacto.',
        'Los cuatro entran en una sola cama y ninguno se repite.',
      ],
    },
    pieces: 4,
    piecesText: { en: '4 coasters', es: '4 posavasos' },
    sizeMm: [94, 94, 5],
    colors: [
      color('#1F5FA8', 'Blue', 'Azul'),
      color('#E8C98A', 'Sand', 'Arena'),
      color('#4E9A57', 'Green', 'Verde'),
      color('#F7F5EF', 'White', 'Blanco'),
    ],
    changeAtMm: [2.6, 3.4, 4.2],
    grams: 72.9,
    minutes: 128,
    alt: {
      en: 'Four round blue coasters with sand, green and white islands on a wooden table, one of them under a teacup',
      es: 'Cuatro posavasos redondos azules con islas color arena, verde y blanco sobre una mesa de madera, uno debajo de una taza',
    },
  },
  {
    id: 'flexi-koi',
    name: 'Flexi Koi',
    kind: { en: 'articulated koi fish', es: 'pez koi articulado' },
    blurb: {
      en: 'A jointed koi that comes off the plate in one piece, with no assembly.',
      es: 'Un koi articulado que sale de la cama en una sola pieza, sin nada que armar.',
    },
    about: {
      en: [
        'The body is split into segments with joints that print already connected, so the fish bends from side to side. There is nothing to glue or snap together.',
        'The color patches are only on top: almost all the filament is the base color. The render shows two color versions; the file prints one fish.',
      ],
      es: [
        'El cuerpo está dividido en segmentos con uniones que se imprimen ya conectadas, así que el pez se curva hacia los lados. No hay nada que pegar ni encastrar.',
        'Las manchas de color están solo arriba: casi todo el filamento es del color base. El render muestra dos versiones de color; el archivo imprime un pez.',
      ],
    },
    pieces: 1,
    piecesText: { en: '1 fish, already jointed', es: '1 pez, ya articulado' },
    sizeMm: [178.4, 62, 11.6],
    colors: [color('#F6F2EA', 'White', 'Blanco'), color('#E8542A', 'Orange', 'Naranja'), color('#1E1E22', 'Black', 'Negro')],
    changeAtMm: [10, 10.8],
    grams: 24.3,
    minutes: 58,
    alt: {
      en: 'Two jointed koi fish on a wooden table, one white with orange patches and one orange with white patches',
      es: 'Dos peces koi articulados sobre una mesa de madera, uno blanco con manchas naranjas y otro naranja con manchas blancas',
    },
  },
  {
    id: 'retro-tags',
    name: 'Retro Tags',
    kind: { en: 'bag and key tags', es: 'llaveros y etiquetas' },
    blurb: {
      en: 'Four tags with seventies shapes: sun, mushroom, rainbow and flower.',
      es: 'Cuatro etiquetas con formas de los años setenta: sol, hongo, arcoíris y flor.',
    },
    about: {
      en: [
        'Small tags for bags, keys or gifts, with a loop for a cord or a ring. The cord in the render is not included.',
        'All four share the same four colors at the same heights, so one plate gives you the whole set.',
      ],
      es: [
        'Etiquetas pequeñas para bolsos, llaves o regalos, con un ojal para un cordón o una argolla. El cordón del render no viene incluido.',
        'Las cuatro usan los mismos colores a las mismas alturas, así que con una cama sale el juego completo.',
      ],
    },
    pieces: 4,
    piecesText: { en: '4 tags', es: '4 etiquetas' },
    sizeMm: [50, 57.6, 4.8],
    colors: [
      color('#23305A', 'Navy', 'Azul marino'),
      color('#F7EBD3', 'Cream', 'Crema'),
      color('#EE6A4D', 'Coral', 'Coral'),
      color('#F6BE3B', 'Yellow', 'Amarillo'),
    ],
    changeAtMm: [2.4, 3.2, 4],
    grams: 17.9,
    minutes: 48,
    alt: {
      en: 'Four tags with a navy outline on a blue cloth: a smiling sun, a mushroom, a rainbow and a flower',
      es: 'Cuatro etiquetas con borde azul marino sobre una tela celeste: un sol sonriente, un hongo, un arcoíris y una flor',
    },
  },
  {
    id: 'peek-bookmarks',
    name: 'Peek Bookmarks',
    kind: { en: 'animal bookmarks', es: 'señaladores de animales' },
    blurb: {
      en: 'A cat, a bear and a fox that look out over the page you left off on.',
      es: 'Un gato, un oso y un zorro que se asoman por la página donde quedaste.',
    },
    about: {
      en: [
        'Each bookmark has a tongue cut into the body: it slides over the page and the head stays outside the book.',
        'They are thin, 1 mm in the base color plus the details in relief.',
      ],
      es: [
        'Cada señalador tiene una lengüeta recortada en el cuerpo: se desliza sobre la hoja y la cabeza queda fuera del libro.',
        'Son finos: 1 mm en el color base más los detalles en relieve.',
      ],
    },
    pieces: 3,
    piecesText: { en: '3 bookmarks', es: '3 señaladores' },
    sizeMm: [40, 128.6, 2.2],
    colors: [color('#E08A3C', 'Orange', 'Naranja'), color('#FBF1DF', 'Cream', 'Crema'), color('#2A2220', 'Black', 'Negro')],
    changeAtMm: [1, 1.6],
    grams: 16,
    minutes: 41,
    alt: {
      en: 'Orange fox, cat and bear bookmarks on a wooden table; the fox peeks out of a closed book',
      es: 'Señaladores naranjas de zorro, gato y oso sobre una mesa de madera; el zorro se asoma de un libro cerrado',
    },
    freeFile: '04_Peek_Bookmarks.3mf',
  },
  {
    id: 'heart-keepsake-box',
    name: 'Heart Keepsake Box',
    kind: { en: 'heart-shaped gift box', es: 'caja de regalo corazón' },
    blurb: {
      en: 'A heart-shaped box with two lids to choose from: rings or “love you”.',
      es: 'Una caja con forma de corazón y dos tapas para elegir: anillos o “love you”.',
    },
    about: {
      en: [
        'The lid rests inside the rim, and a notch at the tip leaves room for a finger to lift it.',
        'You get one box and two lids, in two files: the box in one color and the lids in three.',
      ],
      es: [
        'La tapa apoya dentro del borde, y una muesca en la punta deja lugar para levantarla con el dedo.',
        'Vienen una caja y dos tapas, en dos archivos: la caja en un color y las tapas en tres.',
      ],
    },
    pieces: 3,
    piecesText: { en: '1 box and 2 lids', es: '1 caja y 2 tapas' },
    sizeMm: [80, 68.4, 31.4],
    colors: [color('#E4576B', 'Pink', 'Rosa'), color('#FBEFE6', 'Cream', 'Crema'), color('#A81E3A', 'Red', 'Rojo')],
    changeAtMm: [3, 3.8],
    changeNote: {
      en: 'Only the lids change color. The box prints in one color from start to finish.',
      es: 'Solo las tapas cambian de color. La caja se imprime en un solo color de principio a fin.',
    },
    grams: 43.2,
    minutes: 92,
    alt: {
      en: 'Two pink heart-shaped boxes on a pale blue cloth, one closed with a “love you” lid and one open, next to a striped lid',
      es: 'Dos cajas rosas con forma de corazón sobre una tela celeste, una cerrada con la tapa “love you” y otra abierta, junto a una tapa a rayas',
    },
  },
];

export const modelPaths = (m: Model): LocalizedPaths => ({ en: `/models/${m.id}/`, es: `/es/modelos/${m.id}/` });

/** First layer printed in the new color, when the one below ends at this height. */
export const changeLayer = (mm: number): number => Math.round(mm / LAYER_MM) + 1;

/** Opens the cost calculator with this model's weight and time. */
export const costQuery = (m: Model): string =>
  `?${new URLSearchParams({ g: String(m.grams), h: String(Math.floor(m.minutes / 60)), m: String(m.minutes % 60) })}`;

export const formatMinutes = (minutes: number): string => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return [h && `${h} h`, m && `${m} min`].filter(Boolean).join(' ');
};
