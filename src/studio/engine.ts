import type { Font } from 'opentype.js';
import type { TriMesh } from '../lib/geometry/stl';
import { makeKit } from './fonts';
import { scoped, track } from './memory';
import { product } from './products';
import { DesignError, type Design, type Kit, type Piece, type Wasm } from './types';

export interface MeshPart extends TriMesh {
  slot: number;
  /** What it looks like from above, as closed outlines (x, y, x, y…). */
  outline: Float32Array[];
  /** Height of its top face, mm. */
  top: number;
}
/** One object as it comes off the bed: resting on z = 0 and centred on x and y. */
export interface BuiltPiece {
  id: string;
  parts: MeshPart[];
  size: [number, number, number];
  /** mm³ */
  volume: number;
}

/** Runs the drawing function and turns its solids into meshes. Everything else is released. */
export function build(wasm: Wasm, font: Font, design: Design): BuiltPiece[] {
  track(wasm);
  return scoped(() => {
    return pieces(makeKit(wasm, font), design).map(({ id, parts }) => finish(id, parts));
  });
}

/** The solids of a design, before they become meshes. Tests look at these. */
export function pieces(kit: Kit, design: Design): Piece[] {
  const list = product(design.product).build(kit, design);
  if (list.length === 0 || list.some((p) => p.parts.length === 0)) throw new DesignError('failed');
  return list;
}

function finish(id: string, parts: Piece['parts']): BuiltPiece {
  const boxes = parts.map((p) => p.solid.boundingBox());
  const min = [0, 1, 2].map((i) => Math.min(...boxes.map((b) => b.min[i]!)));
  const max = [0, 1, 2].map((i) => Math.max(...boxes.map((b) => b.max[i]!)));
  const cx = (min[0]! + max[0]!) / 2;
  const cy = (min[1]! + max[1]!) / 2;
  let volume = 0;
  const meshes = parts.map(({ slot, solid }) => {
    if (solid.status() !== 'NoError' || solid.isEmpty()) throw new DesignError('failed');
    volume += solid.volume();
    const placed = solid.translate(-cx, -cy, -min[2]!);
    const mesh = placed.getMesh();
    const { min: low, max: high } = placed.boundingBox();
    const outline = placed.slice(low[2] + 0.1).simplify(0.05).toPolygons().map((ring) => new Float32Array(ring.flat()));
    return { slot, outline, top: high[2], numProp: mesh.numProp, vertProperties: mesh.vertProperties.slice(), triVerts: mesh.triVerts.slice() };
  });
  return { id, parts: meshes, size: [max[0]! - min[0]!, max[1]! - min[1]!, max[2]! - min[2]!], volume };
}
