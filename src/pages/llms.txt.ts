import type { APIRoute } from 'astro';
import { MODELS_ON, REPO_URL, SITE } from '../config/site';
import { getEntry } from 'astro:content';
import { GUIDES } from '../data/guides';
import { MODELS, modelPaths } from '../data/models';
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
      `- [Source code, formulas and tests (MIT)](${REPO_URL})`,
      '',
    ].join('\n'),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
