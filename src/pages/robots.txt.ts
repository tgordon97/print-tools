import type { APIRoute } from 'astro';
import { SITE } from '../config/site';

export const GET: APIRoute = () =>
  new Response(
    [
      'User-agent: *',
      'Allow: /',
      'Disallow: /embed/',
      'Disallow: /es/embed/',
      'Disallow: /count/',
      '',
      `Sitemap: ${new URL('/sitemap-index.xml', SITE.url).href}`,
      '',
    ].join('\n'),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
