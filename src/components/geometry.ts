import type { M } from '../lib/geometry/shapes';

let pending: Promise<M> | null = null;

/** Loads the geometry kernel (WebAssembly) once, the first time a generator needs it. */
export function loadManifold(): Promise<M> {
  pending ??= (async () => {
    const [{ default: Module }, { default: wasmUrl }] = await Promise.all([
      import('manifold-3d'),
      import('manifold-3d/manifold.wasm?url'),
    ]);
    const wasm = await Module({ locateFile: () => wasmUrl });
    wasm.setup();
    return wasm.Manifold;
  })();
  return pending;
}

export function downloadBytes(bytes: Uint8Array, filename: string): void {
  const blob = new Blob([bytes as BlobPart], { type: 'model/stl' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
