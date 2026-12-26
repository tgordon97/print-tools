import type { Shape, Wasm } from './types';

type Disposable = { delete: () => void };
let scope: Disposable[] | null = null;
const wrapped = new WeakSet<object>();

/**
 * WebAssembly memory is not collected by the browser. This notes everything that is created
 * while a scope is open, so a batch of 100 names does not fill the memory of a phone.
 */
export function track(wasm: Wasm): void {
  if (wrapped.has(wasm)) return;
  wrapped.add(wasm);
  const note = (x: unknown): void => {
    if (!scope || typeof x !== 'object' || x === null) return;
    if (Array.isArray(x)) x.forEach(note);
    else if (typeof (x as Disposable).delete === 'function') scope.push(x as Disposable);
  };
  const patch = (target: object, skip: string[]) => {
    for (const name of Object.getOwnPropertyNames(target)) {
      const found = Object.getOwnPropertyDescriptor(target, name)!;
      if (skip.includes(name) || typeof found.value !== 'function' || !found.writable) continue;
      const original = found.value as (...args: unknown[]) => unknown;
      (target as Record<string, unknown>)[name] = function patched(this: unknown, ...args: unknown[]) {
        const result = original.apply(this, args);
        note(result);
        return result;
      };
    }
  };
  for (const kind of [wasm.Manifold, wasm.CrossSection]) {
    patch(kind, ['prototype', 'name', 'length', 'toString']);
    patch(kind.prototype, ['constructor', 'delete', 'deleteLater', 'isDeleted', 'isAliasOf', 'clone', 'getMesh', 'toPolygons', 'bounds', 'boundingBox']);
  }
}

export function scoped<T>(work: () => T): T {
  const before = scope;
  const mine: Disposable[] = [];
  scope = mine;
  try {
    return work();
  } finally {
    scope = before;
    for (const x of new Set(mine)) {
      try {
        x.delete();
      } catch {
        /* already released */
      }
    }
  }
}

/** `new` is not a method call, so shapes made from raw outlines are noted here. */
export function polygon(CrossSection: Wasm['CrossSection'], rings: [number, number][][]): Shape {
  const made = new CrossSection(rings);
  scope?.push(made);
  return made;
}
