/**
 * Counts what is used, without cookies, IDs or any detail: it asks for a tiny file of this same site,
 * one per kind of event, and Cloudflare's own traffic numbers say how many times each was served.
 */
export const EVENTS = ['studio-visit', 'studio-piece', 'studio-list', 'studio-pro-click', 'studio-activated'] as const;
export type CountedEvent = (typeof EVENTS)[number];

const done = new Set<CountedEvent>();
/** Once per visit to the page. Does nothing when the browser asks not to be tracked. */
export function count(event: CountedEvent): void {
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (done.has(event) || nav.globalPrivacyControl || nav.doNotTrack === '1') return;
  done.add(event);
  fetch(`/count/${event}.txt`, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', keepalive: true }).catch(() => {});
}
