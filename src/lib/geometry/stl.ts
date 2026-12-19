/** Binary STL export. Pure, no DOM: usable in the browser and in tests. */

export interface TriMesh {
  numProp: number;
  vertProperties: Float32Array;
  triVerts: Uint32Array;
}

/** Bytes of a binary STL: 80-byte header, uint32 count, then 50 bytes per triangle. */
export function meshToBinaryStl(mesh: TriMesh, header = 'Binary STL'): Uint8Array {
  const tris = mesh.triVerts.length / 3;
  const buffer = new ArrayBuffer(84 + tris * 50);
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < Math.min(79, header.length); i++) bytes[i] = header.charCodeAt(i) & 0x7f;
  view.setUint32(80, tris, true);
  const p = mesh.vertProperties;
  const n = mesh.numProp;
  let o = 84;
  for (let t = 0; t < tris; t++) {
    const a = mesh.triVerts[t * 3]! * n;
    const b = mesh.triVerts[t * 3 + 1]! * n;
    const c = mesh.triVerts[t * 3 + 2]! * n;
    const ax = p[a]!, ay = p[a + 1]!, az = p[a + 2]!;
    const ux = p[b]! - ax, uy = p[b + 1]! - ay, uz = p[b + 2]! - az;
    const vx = p[c]! - ax, vy = p[c + 1]! - ay, vz = p[c + 2]! - az;
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const len = Math.hypot(nx, ny, nz) || 1;
    nx /= len; ny /= len; nz /= len;
    view.setFloat32(o, nx, true); view.setFloat32(o + 4, ny, true); view.setFloat32(o + 8, nz, true);
    o += 12;
    for (const v of [a, b, c]) {
      view.setFloat32(o, p[v]!, true); view.setFloat32(o + 4, p[v + 1]!, true); view.setFloat32(o + 8, p[v + 2]!, true);
      o += 12;
    }
    view.setUint16(o, 0, true);
    o += 2;
  }
  return bytes;
}

export interface StlStats {
  triangles: number;
  min: [number, number, number];
  max: [number, number, number];
  /** Signed volume from the divergence theorem: positive when normals face outwards. */
  volume: number;
  /** True when every edge is shared by exactly two triangles, in opposite directions. */
  watertight: boolean;
}

/** Reads a binary STL back and checks it, independently of the library that made it. */
export function inspectBinaryStl(bytes: Uint8Array): StlStats {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const triangles = view.getUint32(80, true);
  if (bytes.byteLength !== 84 + triangles * 50) throw new Error('STL size does not match its triangle count');
  const min: [number, number, number] = [Infinity, Infinity, Infinity];
  const max: [number, number, number] = [-Infinity, -Infinity, -Infinity];
  const edges = new Map<string, number>();
  let volume = 0;
  for (let t = 0; t < triangles; t++) {
    const o = 84 + t * 50 + 12;
    const v: number[][] = [];
    for (let k = 0; k < 3; k++) {
      const x = view.getFloat32(o + k * 12, true);
      const y = view.getFloat32(o + k * 12 + 4, true);
      const z = view.getFloat32(o + k * 12 + 8, true);
      v.push([x, y, z]);
      min[0] = Math.min(min[0], x); min[1] = Math.min(min[1], y); min[2] = Math.min(min[2], z);
      max[0] = Math.max(max[0], x); max[1] = Math.max(max[1], y); max[2] = Math.max(max[2], z);
    }
    const [a, b, c] = v as [number[], number[], number[]];
    volume +=
      (a[0]! * (b[1]! * c[2]! - b[2]! * c[1]!) -
        a[1]! * (b[0]! * c[2]! - b[2]! * c[0]!) +
        a[2]! * (b[0]! * c[1]! - b[1]! * c[0]!)) / 6;
    const key = (p: number[]) => `${p[0]},${p[1]},${p[2]}`;
    const ks = [key(a), key(b), key(c)];
    for (let k = 0; k < 3; k++) {
      const from = ks[k]!, to = ks[(k + 1) % 3]!;
      const forward = `${from}>${to}`;
      const backward = `${to}>${from}`;
      if (edges.has(backward)) {
        const left = edges.get(backward)! - 1;
        if (left === 0) edges.delete(backward); else edges.set(backward, left);
      } else {
        edges.set(forward, (edges.get(forward) ?? 0) + 1);
      }
    }
  }
  return { triangles, min, max, volume, watertight: edges.size === 0 };
}
