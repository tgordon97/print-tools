// Turns the renders of the models into web images: npm run models:images -- "<folder with the PNG renders>"
// Only the models whose render (<id>.png, 1200 × 1500) is in that folder.
// Writes public/models/img (AVIF and WebP in several widths) and public/models/og (sharing images).
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { chromium } from '@playwright/test';
import sharp from 'sharp';
import { MODELS, PACK, RENDER, formatMinutes } from '../src/data/models.ts';
import { SITE } from '../src/config/site.ts';

const source = process.argv[2];
if (!source) throw new Error('Say where the renders are: npm run models:images -- "<folder>"');
mkdirSync('public/models/img', { recursive: true });
mkdirSync('public/models/og', { recursive: true });

const ids = [...MODELS.map((m) => m.id), PACK.id].filter((id) => existsSync(join(source, `${id}.png`)));
if (!ids.length) throw new Error(`No render of a known model in ${source}`);
await Promise.all(
  ids.map(async (id) => {
    const file = join(source, `${id}.png`);
    const { width, height } = await sharp(file).metadata();
    if (width !== RENDER.width || height !== RENDER.height) throw new Error(`${file} is ${width} × ${height}`);
    for (const w of RENDER.widths) {
      const image = sharp(file).resize(w);
      await image.clone().avif({ quality: 52 }).toFile(`public/models/img/${id}-${w}.avif`);
      await image.clone().webp({ quality: 74 }).toFile(`public/models/img/${id}-${w}.webp`);
    }
  }),
);

const T = {
  en: { tag: 'Printable model', all: 'Models to print', set: 'A new one every week', colors: 'colors' },
  es: { tag: 'Modelo para imprimir', all: 'Modelos para imprimir', set: 'Uno nuevo por semana', colors: 'colores' },
};
const card = ({ photo, tag, title, text }) => `<!doctype html><meta charset="utf-8"><style>
  * { box-sizing: border-box; margin: 0; }
  body { width: 1200px; height: 630px; display: flex; font-family: "Segoe UI", system-ui, sans-serif; background: #121315; color: #f2f2ef; }
  figure { position: relative; } img { display: block; width: 504px; height: 630px; }
  figcaption { position: absolute; left: 20px; bottom: 20px; font-size: 22px; font-weight: 600; color: #fff; background: rgb(0 0 0 / .72); padding: 6px 14px; border-radius: 999px; }
  div { flex: 1; padding: 64px; display: flex; flex-direction: column; } b { font-size: 30px; }
  h1 { margin-top: auto; font-size: 68px; line-height: 1.06; letter-spacing: -.02em; font-weight: 800; }
  p { margin-top: 24px; font-size: 30px; line-height: 1.35; color: #b9bdc4; }
  i { margin-top: 40px; height: 8px; width: 160px; background: #7fb0ff; border-radius: 4px; }
</style><figure><img src="${photo}"><figcaption>Render</figcaption></figure><div><b>${SITE.name}</b><h1>${title}</h1><p>${tag}<br>${text}</p><i></i></div>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const id of ids) {
  const photo = `data:image/jpeg;base64,${(await sharp(join(source, `${id}.png`)).resize(504, 630).jpeg({ quality: 92 }).toBuffer()).toString('base64')}`;
  const m = MODELS.find((x) => x.id === id);
  for (const locale of ['en', 'es']) {
    const t = T[locale];
    const text = m ? `${m.colors.length} ${t.colors} · ${m.grams.toLocaleString(locale)} g · ${formatMinutes(m.minutes)}` : t.set;
    await page.setContent(card({ photo, tag: m ? t.tag : '', title: m?.name ?? t.all, text }).replace('<p><br>', '<p>'));
    await page.screenshot({ path: `public/models/og/${id}-${locale}.jpg`, type: 'jpeg', quality: 84 });
  }
}
await browser.close();
console.log(`${ids.length} renders ready`);
