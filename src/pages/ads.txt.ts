import type { APIRoute } from 'astro';
import { PUBLISHER_ID, SITE } from '../config/site';

/** ads.txt: lists Google as an authorised seller. Commented out while the ID is a placeholder. */
export const GET: APIRoute = () => {
  const line = `google.com, ${SITE.ads.publisherId}, DIRECT, f08c47fec0942fa0\n`;
  const body = PUBLISHER_ID ? line : `# No advertising partners yet.\n# ${line}`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
