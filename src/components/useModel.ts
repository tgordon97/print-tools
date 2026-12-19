import { useEffect, useRef, useState } from 'preact/hooks';
import type { RefObject } from 'preact';
import type { M, Solid } from '../lib/geometry/shapes';
import { meshToBinaryStl, type TriMesh } from '../lib/geometry/stl';
import { downloadBytes, loadManifold } from './geometry';

export interface Model {
  mesh: TriMesh;
  /** mm³ */
  volume: number;
  triangles: number;
}
export type ModelStatus = 'loading' | 'ready' | 'failed';

function toMesh(solid: Solid): TriMesh {
  const mesh = solid.getMesh();
  // Copies: the originals may be views into WebAssembly memory.
  return { numProp: mesh.numProp, vertProperties: mesh.vertProperties.slice(), triVerts: mesh.triVerts.slice() };
}

/** True once the element has come near the viewport; stays true afterwards. */
export function useSeen(ref: RefObject<Element | null>): boolean {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setSeen(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { rootMargin: '150px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return seen;
}

/**
 * Rebuilds the preview model whenever `key` changes, shortly after the user stops typing.
 * Nothing is loaded or built while `active` is false, so the 3D engine costs nothing
 * until the preview is actually on screen.
 */
export function useModel(build: (m: M) => Solid, key: string, active = true): { model: Model | null; status: ModelStatus } {
  const [model, setModel] = useState<Model | null>(null);
  const [status, setStatus] = useState<ModelStatus>('loading');
  const latest = useRef(build);
  latest.current = build;

  useEffect(() => {
    if (!active) return;
    let cancelled = false;
    const timer = setTimeout(() => {
      loadManifold()
        .then((m) => {
          if (cancelled) return;
          const solid = latest.current(m);
          setModel({ mesh: toMesh(solid), volume: solid.volume(), triangles: solid.numTri() });
          solid.delete();
          setStatus('ready');
        })
        .catch(() => {
          if (!cancelled) setStatus('failed');
        });
    }, 120);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [key, active]);

  return { model, status };
}

export async function downloadStl(build: (m: M) => Solid, filename: string, header: string): Promise<void> {
  const m = await loadManifold();
  const solid = build(m);
  const bytes = meshToBinaryStl(toMesh(solid), header);
  solid.delete();
  downloadBytes(bytes, filename);
}
