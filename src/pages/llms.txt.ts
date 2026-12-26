import type { APIRoute } from 'astro';
import { MODELS_ON, REPO_URL, SITE } from '../config/site';
import { getEntry } from 'astro:content';
import { GUIDES } from '../data/guides';
import { MODELS, modelPaths } from '../data/models';
import { STUDIO_COPY, STUDIO_PAGES } from '../data/studio';
import { STUDIO_PATHS } from '../i18n/studio';
import { TOOLS, type Locale } from '../i18n';

const abs = (path: string) => new URL(path, SITE.url).href;

const guideLines = (locale: Locale) =>
  Promise.all(
    GUIDES.map(async (g) => {
      const { data } = (await getEntry('guides', `${locale}/${g.id}`))!;
      return `- [${data.h1}](${abs(g.paths[locale])}): ${data.blurb}`;
    }),
  );

export const GET: APIRoute = async () =>
  new Response(
    [
      `# ${SITE.name}`,
      '',
      '> Free tools for FDM 3D printing. Everything runs in the browser: no sign-up, no uploads. Every formula is shown on its page and covered by unit tests; the STL generators output closed (manifold) meshes in millimetres.',
      '',
      '## Tools',
      ...TOOLS.map((t) => `- [${t.name.en}](${abs(t.paths.en)}): ${t.blurb.en}`),
      '',
      '## Herramientas (español)',
      ...TOOLS.map((t) => `- [${t.name.es}](${abs(t.paths.es)}): ${t.blurb.es}`),
      '',
      '## Personalized products',
      ...STUDIO_PAGES.map((id) => `- [${STUDIO_COPY[id].en.name}](${abs(STUDIO_PATHS[id].en)}): ${STUDIO_COPY[id].en.blurb}`),
      'One piece at a time is free for personal use. Whole batches and selling the prints need ExtrudeKit Pro.',
      '',
      '## Productos personalizados (español)',
      ...STUDIO_PAGES.map((id) => `- [${STUDIO_COPY[id].es.name}](${abs(STUDIO_PATHS[id].es)}): ${STUDIO_COPY[id].es.blurb}`),
      '',
      '## Guides',
      ...(await guideLines('en')),
      '',
      '## Guías (español)',
      ...(await guideLines('es')),
      '',
      ...(MODELS_ON
        ? [
            '## Printable models',
            ...MODELS.map((m) => `- [${m.name}](${abs(modelPaths(m).en)}): ${m.blurb.en}${m.freeFile ? ' Free for personal use.' : ''}`),
            '',
          ]
        : []),
      '## Source',
      `- [Source code, formulas and tests (MIT, except Seller Studio)](${REPO_URL})`,
      '',
    ].join('\n'),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
