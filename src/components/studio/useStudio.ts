import { useEffect, useRef } from 'preact/hooks';
import type { Answer, Ask } from '../../studio/worker';

type Unnumbered<T> = T extends { id: number } ? Omit<T, 'id'> : never;
export class StudioError extends Error {
  problem: string;
  detail: string;
  constructor(problem: string, detail: string) {
    super(problem);
    this.problem = problem;
    this.detail = detail;
  }
}
interface Waiting {
  resolve: (answer: Answer) => void;
  reject: (error: Error) => void;
  onProgress?: (done: number, total: number) => void;
}

/** Talks to the worker that does the geometry, so the page never stops responding. */
export class Studio {
  private worker: Worker | null = null;
  private waiting = new Map<number, Waiting>();
  private next = 1;

  private start(): Worker {
    if (this.worker) return this.worker;
    const worker = new Worker(new URL('../../studio/worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (event: MessageEvent<Answer>) => {
      const answer = event.data;
      const w = this.waiting.get(answer.id);
      if (!w) return;
      if (answer.type === 'progress') {
        w.onProgress?.(answer.done, answer.total);
        return;
      }
      this.waiting.delete(answer.id);
      if (answer.type === 'error') w.reject(new StudioError(answer.problem, answer.detail));
      else w.resolve(answer);
    };
    worker.onerror = () => this.stop('failed');
    return (this.worker = worker);
  }

  ask<T extends Answer['type']>(message: Unnumbered<Ask>, onProgress?: (done: number, total: number) => void): Promise<Extract<Answer, { type: T }>> {
    const id = this.next++;
    return new Promise((resolve, reject) => {
      this.waiting.set(id, { resolve: resolve as (a: Answer) => void, reject, onProgress });
      this.start().postMessage({ ...message, id });
    });
  }

  /** Ends whatever is running at once. The next request starts a new worker. */
  stop(problem = 'cancelled'): void {
    this.worker?.terminate();
    this.worker = null;
    for (const w of this.waiting.values()) w.reject(new StudioError(problem, ''));
    this.waiting.clear();
  }
}

/** Two workers: a long batch must not block the preview. */
export function useStudio(): Studio {
  const ref = useRef<Studio | null>(null);
  ref.current ??= new Studio();
  useEffect(() => () => ref.current?.stop(), []);
  return ref.current;
}
