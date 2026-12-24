import { expect, test } from '@playwright/test';
import { SITE } from '../src/config/site';
import { MODELS, costQuery, modelPaths } from '../src/data/models';
import { PAGES, TOOLS } from '../src/i18n';
import { MODELS_UI } from '../src/i18n/models';
import { open } from './ready';

const LOCALES = ['en', 'es'] as const;

for (const locale of LOCALES) {
  const pages = [
    { name: 'index', paths: PAGES.models },
    { name: 'license', paths: PAGES.modelsLicense },
    ...MODELS.map((m) => ({ name: m.id, paths: modelPaths(m) })),
  ];
  for (const { name, paths } of pages) {
    test(`${name} (${locale})`, async ({ page }, info) => {
      const errors: string[] = [];
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      page.on('pageerror', (e) => errors.push(String(e)));
      expect((await page.goto(paths[locale]))!.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      for (const l of LOCALES) await expect(page.locator(`link[hreflang=${l}]`)).toHaveAttribute('href', `${SITE.url}${paths[l]}`);
      expect((await page.title()).length).toBeLessThanOrEqual(65);
      expect((await page.locator('meta[name="description"]').getAttribute('content'))!.length).toBeLessThanOrEqual(160);

      const levels = await page.locator('h1, h2, h3, h4').evaluateAll((hs) => hs.map((h) => Number(h.tagName[1])));
      levels.reduce((prev, cur) => {
        expect(cur - prev, levels.join(' ')).toBeLessThanOrEqual(1);
        return cur;
      });

      // Honest: no claim of a test print, and every picture says it is a render.
      expect(await page.locator('body').innerText()).not.toMatch(/\btested\b|\bprobad[oa]s?\b|review|reseña/i);
      const notice = page.locator('main').getByText(MODELS_UI[locale].renders);
      // On the grid: in the plan card and in the notes. On a model page: next to the button.
      await expect(notice).toHaveCount(name === 'index' ? 2 : name === 'license' ? 0 : 1);
      if (name === 'index') await expect(page.locator('.access-list li', { has: page.locator(`a[href="${SITE.models.checkoutUrl}"]`) }).getByText(MODELS_UI[locale].renders)).toBeVisible();
      else if (name !== 'license') await expect(page.locator('.model-get').getByText(MODELS_UI[locale].renders)).toBeVisible();
      const images = await page.locator('main img').count();
      const videos = page.locator('main video');
      await expect(page.locator('main .render-tag')).toHaveCount(images + (await videos.count()));
      for (const v of await videos.all()) {
        // Light, silent, and nothing downloaded until someone plays it.
        expect([await v.getAttribute('preload'), await v.getAttribute('muted')]).toEqual(['none', '']);
        const file = await page.request.get((await v.getAttribute('src'))!);
        expect(file.status()).toBe(200);
        expect((await file.body()).length).toBeLessThan(700_000);
        expect((await page.request.get((await v.getAttribute('poster'))!)).status()).toBe(200);
      }
      if (name !== 'license') {
        expect(images).toBeGreaterThan(0);
        await expect(page.getByText(locale === 'en' ? 'Designed with parametric code and AI assistance' : 'Diseñado con código paramétrico y asistencia de IA')).toBeVisible();
      }
      for (const img of await page.locator('main img').all()) {
        await img.scrollIntoViewIfNeeded();
        await expect.poll(() => img.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth)).toBeTruthy();
        expect([await img.getAttribute('width'), await img.getAttribute('height')]).toEqual(['1200', '1500']);
      }

      for (const block of await page.locator('script[type="application/ld+json"]').allTextContents()) JSON.parse(block);
      const og = await page.locator('meta[property="og:image"]').getAttribute('content');
      expect((await page.request.get(new URL(og!).pathname)).status()).toBe(200);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
      await page.evaluate(() => scrollTo(0, 0));
      await page.screenshot({ path: `screenshots/models-${name}-${locale}-${info.project.name}.png`, fullPage: true });
      expect(errors).toEqual([]);
    });
  }

  test(`the grid lists every model and the menu fits 360 px (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(PAGES.home[locale]);
    const right = await page.locator('.site-nav a').last().evaluate((a) => a.getBoundingClientRect().right);
    expect(right).toBeLessThanOrEqual(360 - 14);
    const tops = await page.locator('.site-nav a').evaluateAll((as) => as.map((a) => a.getBoundingClientRect().height));
    expect(Math.max(...tops)).toBeLessThan(55);
    await page.locator(`header a[href="${PAGES.models[locale]}"]`).click();
    for (const m of MODELS) await expect(page.locator(`main a.card[href="${modelPaths(m)[locale]}"]`)).toHaveCount(1);
  });

  test(`the cost calculator opens with the weight and time of the model (${locale})`, async ({ page }) => {
    const m = MODELS.find((x) => x.id === 'contour-coasters')!;
    await page.goto(modelPaths(m)[locale]);
    const href = TOOLS.find((t) => t.id === 'cost')!.paths[locale] + costQuery(m);
    await expect(page.locator(`main a[href="${href}"]`)).toHaveCount(1);
    await open(page, href);
    await expect(page.locator('#f-g')).toHaveValue('72.9');
    await expect(page.locator('#f-h')).toHaveValue('2');
    await expect(page.locator('#f-m')).toHaveValue('8');
  });

  test(`Pro keeps its promises and adds the models (${locale})`, async ({ page }) => {
    const weekly = locale === 'en' ? /at least one new (one|model) every week/ : /al menos un(o| modelo) nuevo por semana/;
    await page.goto(PAGES.models[locale]);
    await expect(page.locator('.access-list')).toContainText(weekly);
    await page.goto(PAGES.pro[locale]);
    await expect(page.locator('main')).toContainText(weekly);
    await expect(page.locator('main').getByText(MODELS_UI[locale].renders)).toBeVisible();
    await expect(page.locator('main > article > ul').first().locator('li')).toHaveCount(4);
    await expect(page.locator(`main a[href="${PAGES.modelsLicense[locale]}"]`)).toHaveCount(1);
  });
}

test('only the free model can be downloaded, and the plan has a button only with a checkout link', async ({ page, request }) => {
  for (const m of MODELS) {
    await page.goto(modelPaths(m).en);
    await expect(page.locator('main a[download]')).toHaveCount(m.freeFile ? 1 : 0);
    await expect(page.getByRole('link', { name: 'Subscribe' })).toHaveCount(!m.freeFile && SITE.models.checkoutUrl ? 1 : 0);
  }
  const file = await request.get('/models/04_Peek_Bookmarks.3mf');
  expect(file.status()).toBe(200);
  expect((await file.body()).subarray(0, 2).toString()).toBe('PK');
  const sitemap = await (await request.get('/sitemap-0.xml')).text();
  for (const m of MODELS) for (const l of LOCALES) expect(sitemap).toContain(`${SITE.url}${modelPaths(m)[l]}`);
});
