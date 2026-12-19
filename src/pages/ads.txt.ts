import type { APIRoute } from 'astro';
import { SITE } from '../config/site';

/** ads.txt: lists Google as an authorised seller once an AdSense client ID is configured. */
export const GET: APIRoute = () => {
  const publisher = SITE.ads.adsenseClient.replace(/^ca-/, '');
  const body = publisher
    ? `google.com, ${publisher}, DIRECT, f08c47fec0942fa0\n`
    : '# No advertising partners yet.\n';
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
