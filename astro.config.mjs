import { writeFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { SITE } from './src/config/site.ts';

/**
 * Cloudflare answers a missing trailing slash with a temporary 307. One explicit 301 per page tells
 * search engines that the address with the slash is the only one.
 */
const permanentRedirects = {
  name: 'permanent-redirects',
  hooks: {
    'astro:build:done': ({ dir, pages }) => {
      const rules = pages
        .map((p) => `/${p.pathname}`)
        .filter((p) => p.endsWith('/') && p !== '/' && !p.startsWith('/404'))
        .map((p) => `${p.slice(0, -1)} ${p} 301`);
      writeFileSync(new URL('_redirects', dir), ['/sitemap.xml /sitemap-index.xml 301', ...rules, ''].join('\n'));
    },
  },
};

export default defineConfig({
  site: SITE.url,
  trailingSlash: 'always',
  integrations: [
    preact(),
    permanentRedirects,
    sitemap({
      filter: (page) => !page.includes('/embed/') && !page.includes('/404'),
      i18n: { defaultLocale: 'en', locales: { en: 'en', es: 'es' } },
    }),
  ],
  markdown: { syntaxHighlight: false },
  vite: { plugins: [tailwindcss()] },
});
