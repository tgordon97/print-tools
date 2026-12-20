// Renders the 1200 × 630 sharing images into public/og/. Run with: npm run og
// Reads names and pitches from the built site, so run `npm run build` first.
import { mkdirSync, readFileSync, existsSync } from 'node:fs';
import { chromium } from '@playwright/test';

const pages = [
  ['home', 'en', 'index.html'],
  ['home', 'es', 'es/index.html'],
  ['cost', 'en', '3d-print-cost-calculator/index.html'],
  ['cost', 'es', 'es/calculadora-costo-impresion-3d/index.html'],
  ['filament', 'en', 'filament-calculator/index.html'],
  ['filament', 'es', 'es/calculadora-de-filamento/index.html'],
  ['flow', 'en', 'volumetric-flow-calculator/index.html'],
  ['flow', 'es', 'es/calculadora-caudal-volumetrico/index.html'],
  ['esteps', 'en', 'e-steps-calculator/index.html'],
  ['esteps', 'es', 'es/calculadora-e-steps/index.html'],
  ['tolerance', 'en', 'tolerance-test-generator/index.html'],
  ['tolerance', 'es', 'es/generador-prueba-de-tolerancias/index.html'],
  ['box', 'en', 'parametric-box-generator/index.html'],
  ['box', 'es', 'es/generador-de-cajas-parametricas/index.html'],
];

const pick = (html, re) => (html.match(re)?.[1] ?? '').replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const card = ({ site, heading, lede, tag }) => `<!doctype html><meta charset="utf-8"><style>
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; padding: 72px 80px; display: flex; flex-direction: column;
    font-family: "Segoe UI", system-ui, sans-serif; background: #121315; color: #f2f2ef; }
  .top { display: flex; align-items: center; justify-content: space-between; font-size: 30px; font-weight: 700; }
  .tag { font-size: 22px; font-weight: 600; color: #121315; background: #7fb0ff; padding: 8px 18px; border-radius: 999px; }
  h1 { margin-top: auto; font-size: 76px; line-height: 1.06; letter-spacing: -0.02em; font-weight: 800; max-width: 1000px; }
  p { margin-top: 26px; font-size: 30px; line-height: 1.35; color: #b9bdc4; max-width: 960px;
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .bar { margin-top: 44px; height: 8px; width: 160px; background: #7fb0ff; border-radius: 4px; }
</style><div class="top"><span>${esc(site)}</span><span class="tag">${esc(tag)}</span></div>
<h1>${esc(heading)}</h1><p>${esc(lede)}</p><div class="bar"></div>`;

if (!existsSync('dist/index.html')) throw new Error('Build the site first: npm run build');
mkdirSync('public/og', { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const [id, locale, file] of pages) {
  const html = readFileSync(`dist/${file}`, 'utf8');
  const site = pick(html, /property="og:site_name" content="([^"]*)"/);
  const heading = id === 'home' ? pick(html, /<h1[^>]*>([^<]*)</) : pick(html, /<h1[^>]*>([^<]*)</);
  const lede = pick(html, /<p class="lede"[^>]*>([^<]*)</);
  const tag = locale === 'es' ? 'Gratis · sin registro' : 'Free · no sign-up';
  await page.setContent(card({ site, heading, lede, tag }));
  await page.screenshot({ path: `public/og/${id}-${locale}.png` });
  console.log(`og/${id}-${locale}.png  ${heading}`);
}
await browser.close();
