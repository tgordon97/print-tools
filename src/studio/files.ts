import { zipSync } from 'fflate';
import { meshToBinaryStl } from '../lib/geometry/stl';
import type { BuiltPiece } from './engine';
import { write3mf, type PlacedObject, type PlateFile } from './threemf';
import { arrange, EDGE, fits, GAP, tower, type Bed, type Plate } from './plates';
import { DesignError } from './types';

export interface Made {
  piece: BuiltPiece;
  /** One color per slot of its product. */
  colors: string[];
  name: string;
}

export const colorsOf = (m: Made): string[] => [...new Set(m.piece.parts.map((p) => m.colors[p.slot]!))];

/** Parts with the same color become one filament. */
function toObject(m: Made, filaments: string[], at: { x: number; y: number; turned: boolean }): PlacedObject {
  return {
    name: m.name,
    parts: m.piece.parts.map((mesh, i) => ({ mesh, filament: filaments.indexOf(m.colors[mesh.slot]!), name: `${m.name} · ${i + 1}` })),
    ...at,
  };
}

export function plateFile(plate: Plate, made: Made[], title: string): PlateFile {
  return { title, filaments: plate.colors, objects: plate.placed.map((p) => toObject(made[p.id]!, plate.colors, p)) };
}

/** The pieces of one design: together in the middle of the bed when there is room, and off the prime tower. */
export function singlePlates(made: Made[], bed: Bed): Plate[] {
  const colors = [...new Set(made.flatMap(colorsOf))];
  const w = Math.max(...made.map((m) => m.piece.size[0]));
  const h = made.reduce((s, m) => s + m.piece.size[1] + GAP, -GAP);
  const t = colors.length > 1 ? tower(bed) : { w: 0, h: 0 };
  const spare = { x: (bed.w - w) / 2 - EDGE, y: (bed.h - h) / 2 - EDGE };
  if (spare.x >= 0 && spare.y >= 0) {
    const clear = (dx: number, dy: number) => (bed.w - w) / 2 + dx >= t.w + GAP || (bed.h + h) / 2 + dy <= bed.h - t.h - GAP || t.w === 0;
    // Away from the tower: to the right or to the front, whichever moves it less.
    const right = Math.max(0, t.w + GAP - (bed.w - w) / 2);
    const front = Math.max(0, (bed.h + h) / 2 - (bed.h - t.h - GAP));
    const move = [[0, 0], [right, 0], [0, -front]].filter(([x, y]) => clear(x!, y!) && x! <= spare.x && -y! <= spare.y).sort((p, q) => Math.abs(p[0]! + p[1]!) - Math.abs(q[0]! + q[1]!))[0];
    if (move) {
      let y = (bed.h - h) / 2 + move[1]!;
      const placed = made.map((m, id) => {
        const at = { id, x: bed.w / 2 + move[0]!, y: y + m.piece.size[1] / 2, turned: false };
        y += m.piece.size[1] + GAP;
        return at;
      });
      return [{ placed, colors }];
    }
  }
  const items = made.map((m, id) => ({ id, w: m.piece.size[0], h: m.piece.size[1], colors: colorsOf(m) }));
  const big = items.find((i) => !fits(bed, i));
  if (big) throw new DesignError('bed', `${Math.ceil(big.w)} × ${Math.ceil(big.h)} mm`);
  return arrange(bed, items);
}

/** One 3MF, or a ZIP with one per plate when the pieces do not fit together. */
export function singleFile(made: Made[], title: string, bed: Bed): { bytes: Uint8Array<ArrayBuffer>; ext: '3mf' | 'zip' } {
  const plates = singlePlates(made, bed).map((p) => write3mf(plateFile(p, made, title)));
  if (plates.length === 1) return { bytes: plates[0]!, ext: '3mf' };
  return { bytes: zipSync(Object.fromEntries(plates.map((p, i) => [`plate-${String(i + 1).padStart(2, '0')}.3mf`, p])), { level: 0 }) as Uint8Array<ArrayBuffer>, ext: 'zip' };
}

/** One piece in one color, as an STL: every part joined in the same file. */
export function pieceStl(piece: BuiltPiece): ArrayBuffer {
  const vertices = piece.parts.reduce((n, p) => n + p.vertProperties.length / p.numProp, 0);
  const vertProperties = new Float32Array(vertices * 3);
  const triVerts = new Uint32Array(piece.parts.reduce((n, p) => n + p.triVerts.length, 0));
  let v = 0;
  let t = 0;
  for (const p of piece.parts) {
    const start = v;
    for (let i = 0; i < p.vertProperties.length; i += p.numProp) vertProperties.set(p.vertProperties.subarray(i, i + 3), 3 * v++);
    for (const i of p.triVerts) triVerts[t++] = i + start;
  }
  return meshToBinaryStl({ numProp: 3, vertProperties, triVerts }).slice().buffer as ArrayBuffer;
}

/** File names that every system accepts. Accents stay. */
export const safeName = (s: string): string => s.replace(/[\\/:*?"<>|\u0000-\u001f]/g, ' ').replace(/\s+/g, '-').replace(/^[-.]+|[-.]+$/g, '').slice(0, 60) || 'piece';
