import type { Font } from 'opentype.js';
import { batchZip, makeBatch, type Batch, type ListLabels } from './batch';
import { normalize } from './design';
import { build, type BuiltPiece } from './engine';
import { pieceStl, singleFile } from './files';
import { zipSync } from 'fflate';
import { FONTS, parseFont } from './fonts';
import type { Order } from './orders';
import type { Bed, Placed } from './plates';
import { DesignError, type Design, type DesignProblem, type Wasm } from './types';

/** The drawing of a piece from above: one filled outline per color, from the lowest to the highest. */
export interface Drawing {
  w: number;
  h: number;
  layers: { slot: number; rings: Float32Array[] }[];
}
export interface PlateView {
  placed: (Placed & { drawing: number; colors: string[] })[];
  colors: string[];
}
export type Ask =
  | { type: 'build'; id: number; design: Design }
  | { type: 'file'; id: number; design: Design; format: '3mf' | 'stl'; bed: Bed; name: string }
  | { type: 'batch'; id: number; design: Design; orders: Order[]; bed: Bed }
  | { type: 'zip'; id: number; labels: ListLabels };
export type Answer =
  | { type: 'progress'; id: number; done: number; total: number }
  | { type: 'built'; id: number; pieces: BuiltPiece[] }
  | { type: 'file'; id: number; bytes: ArrayBuffer; ext: '3mf' | 'stl' | 'zip' }
  | { type: 'batch'; id: number; orders: Order[]; plates: PlateView[]; drawings: Drawing[]; pieces: number; cut: boolean }
  | { type: 'error'; id: number; problem: DesignProblem; detail: string };

const files = import.meta.glob<string>('./fonts/*.ttf', { query: '?url', import: 'default', eager: true });
const fonts = new Map<string, Promise<Font>>();
function font(id: string): Promise<Font> {
  let found = fonts.get(id);
  if (!found) {
    const file = FONTS.find((f) => f.id === id)!.file;
    found = fetch(files[`./fonts/${file}`]!).then(async (r) => {
      if (!r.ok) throw new Error(`font ${r.status}`);
      return parseFont(await r.arrayBuffer());
    });
    // A failed download is tried again next time.
    found.catch(() => fonts.delete(id));
    fonts.set(id, found);
  }
  return found;
}
let kernel: Promise<Wasm> | null = null;
const wasm = (): Promise<Wasm> =>
  (kernel ??= (async () => {
    const [{ default: Module }, { default: url }] = await Promise.all([import('manifold-3d'), import('manifold-3d/manifold.wasm?url')]);
    const loaded = await Module({ locateFile: () => url });
    loaded.setup();
    return loaded;
  })().catch((e) => {
    kernel = null;
    throw e;
  }));

const post = (answer: Answer, transfer: Transferable[] = []) => (self as unknown as Worker).postMessage(answer, transfer);
let last: { batch: Batch; design: Design } | null = null;

function draw(piece: BuiltPiece): Drawing {
  return {
    w: piece.size[0],
    h: piece.size[1],
    layers: [...piece.parts].sort((a, b) => a.top - b.top).map((p) => ({ slot: p.slot, rings: p.outline })),
  };
}

async function answer(ask: Ask): Promise<void> {
  const { id } = ask;
  if (ask.type === 'zip') {
    if (!last) throw new Error('no batch');
    const zip = batchZip(last.batch, last.design, ask.labels, (done, total) => post({ type: 'progress', id, done, total }));
    post({ type: 'file', id, bytes: zip.buffer, ext: 'zip' }, [zip.buffer]);
    return;
  }
  const design = normalize(ask.design);
  const [engine, face] = await Promise.all([wasm(), font(design.font)]);
  if (ask.type === 'batch') {
    let shown = 0;
    const batch = await makeBatch(engine, face, design, ask.orders, ask.bed, (done, total) => {
      const now = performance.now();
      if (now - shown < 60 && done !== total) return;
      shown = now;
      post({ type: 'progress', id, done, total });
    });
    last = { batch, design };
    const index = new Map<BuiltPiece, number>();
    const drawings: Drawing[] = [];
    for (const { piece } of batch.copies) {
      if (index.has(piece)) continue;
      index.set(piece, drawings.length);
      drawings.push(draw(piece));
    }
    post({
      type: 'batch', id, orders: batch.orders, drawings, pieces: batch.copies.length, cut: batch.cut,
      plates: batch.plates.map((p) => ({
        colors: p.colors,
        placed: p.placed.map((x) => ({ ...x, drawing: index.get(batch.copies[x.id]!.piece)!, colors: batch.copies[x.id]!.colors })),
      })),
    });
    return;
  }
  const pieces = build(engine, face, design);
  if (ask.type === 'build') {
    post({ type: 'built', id, pieces }, pieces.flatMap((p) => p.parts.flatMap((m) => [m.vertProperties.buffer as ArrayBuffer, m.triVerts.buffer as ArrayBuffer])));
    return;
  }
  let bytes: ArrayBuffer;
  let ext: '3mf' | 'stl' | 'zip' = ask.format;
  if (ask.format === '3mf') {
    const file = singleFile(pieces.map((piece) => ({ piece, colors: design.colors, name: ask.name })), ask.name, ask.bed);
    bytes = file.bytes.buffer;
    ext = file.ext;
  } else if (pieces.length === 1) bytes = pieceStl(pieces[0]!);
  else {
    ext = 'zip';
    bytes = (zipSync(Object.fromEntries(pieces.map((p) => [`${p.id}.stl`, new Uint8Array(pieceStl(p))]))) as Uint8Array<ArrayBuffer>).buffer;
  }
  post({ type: 'file', id, bytes, ext }, [bytes]);
}

self.onmessage = (event: MessageEvent<Ask>) => {
  answer(event.data).catch((error) => {
    const known = error instanceof DesignError;
    post({ type: 'error', id: event.data.id, problem: known ? error.problem : 'failed', detail: known ? error.detail : '' });
  });
};
