import type { APIRoute } from 'astro';
import { REPO_URL, SITE } from '../config/site';
import { TOOLS } from '../i18n';

const abs = (path: string) => new URL(path, SITE.url).href;

export const GET: APIRoute = () =>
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
      '## Source',
      `- [Source code, formulas and tests (MIT)](${REPO_URL})`,
      '',
    ].join('\n'),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
