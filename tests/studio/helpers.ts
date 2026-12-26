import { readFileSync } from 'node:fs';
import Module from 'manifold-3d';
import type { Font } from 'opentype.js';
import { FONTS, parseFont } from '../../src/studio/fonts';
import type { Wasm } from '../../src/studio/types';

export async function kernel(): Promise<Wasm> {
  const wasm = await Module();
  wasm.setup();
  return wasm;
}
export function fonts(): Record<string, Font> {
  return Object.fromEntries(FONTS.map((f) => {
    const b = readFileSync(new URL(`../../src/studio/fonts/${f.file}`, import.meta.url));
    return [f.id, parseFont(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength) as ArrayBuffer)];
  }));
}
