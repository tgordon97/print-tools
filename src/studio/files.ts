import { meshToBinaryStl } from '../lib/geometry/stl';
import type { BuiltPiece } from './engine';
import { write3mf, type PlacedObject, type PlateFile } from './threemf';
import type { Bed, Plate } from './plates';
import { EDGE, GAP } from './plates';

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

/** The pieces of one design side by side, in the middle of the bed. */
export function single3mf(made: Made[], title: string, bed: Bed): Uint8Array<ArrayBuffer> {
  const colors = [...new Set(made.flatMap(colorsOf))];
  const total = made.reduce((s, m) => s + m.piece.size[1] + GAP, -GAP);
  let y = Math.max(EDGE, (bed.h - total) / 2);
  const objects = made.map((m) => {
    const o = toObject(m, colors, { x: bed.w / 2, y: y + m.piece.size[1] / 2, turned: false });
    y += m.piece.size[1] + GAP;
    return o;
  });
  return write3mf({ title, filaments: colors, objects });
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
