import { expect, test } from '@playwright/test';
import { MODELS_ON, PRO_ON, PUBLISHER_ID, SITE } from '../src/config/site';
import { GUIDES } from '../src/data/guides';
import { PAGES, TOOLS } from '../src/i18n';

const LOCALES = ['en', 'es'] as const;

for (const locale of LOCALES) {
  for (const guide of GUIDES) {
    test(`guide ${guide.id} (${locale})`, async ({ page }) => {
      const path = guide.paths[locale];
      expect((await page.goto(path))!.status()).toBe(200);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('link[rel=canonical]')).toHaveAttribute('href', `https://extrudekit.com${path}`);
      for (const l of LOCALES) {
        await expect(page.locator(`link[hreflang=${l}]`)).toHaveAttribute('href', `https://extrudekit.com${guide.paths[l]}`);
      }

      // Headings never skip a level.
      const levels = await page.locator('h1, h2, h3, h4').evaluateAll((hs) => hs.map((h) => Number(h.tagName[1])));
      levels.reduce((prev, cur) => {
        expect(cur - prev, levels.join(' ')).toBeLessThanOrEqual(1);
        return cur;
      });

      // Every entry of the table of contents points at a heading.
      const toc = await page.locator('.toc a').evaluateAll((as) => as.map((a) => decodeURIComponent(a.getAttribute('href')!)));
      expect(toc.length).toBeGreaterThan(4);
      for (const href of toc) await expect(page.locator(`[id="${href.slice(1)}"]`)).toHaveCount(1);

      const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
      const ld = blocks.flatMap((b) => JSON.parse(b));
      const types = ld.map((x) => x['@type']);
      for (const type of ['Article', 'FAQPage', 'BreadcrumbList']) expect(types).toContain(type);
      const faq = ld.find((x) => x['@type'] === 'FAQPage').mainEntity;
      for (const q of faq) await expect(page.getByText(q.name, { exact: true })).toHaveCount(1);

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);

      const image = await page.locator('meta[property="og:image"]').getAttribute('content');
      expect((await page.request.get(new URL(image!).pathname)).status()).toBe(200);
    });
  }

  test(`home and guide index list everything, each with a drawing (${locale})`, async ({ page }) => {
    await page.goto(PAGES.home[locale]);
    for (const x of [...TOOLS, ...GUIDES]) {
      const link = page.locator(`main a.card[href="${x.paths[locale]}"]`);
      await expect(link).toHaveCount(1);
      await expect(link.locator('svg.art')).toBeVisible();
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await page.locator(`header a[href="${PAGES.guides[locale]}"]`).click();
    await expect(page.locator('main a.card')).toHaveCount(GUIDES.length);
  });

  test(`menu fits a 360 px screen (${locale})`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(PAGES.home[locale]);
    const right = await page.locator('.site-nav a').last().evaluate((a) => a.getBoundingClientRect().right);
    expect(right).toBeLessThanOrEqual(360 - 14);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  });

  test(`improvement link opens the issue template (${locale})`, async ({ page }) => {
    await page.goto(TOOLS[0]!.paths[locale]);
    const href = await page.locator('footer a[href*="issues/new"]').getAttribute('href');
    const q = new URL(href!).searchParams;
    expect(q.get('template')).toBe('improvement.yml');
    expect(q.get('page')).toBe(`https://extrudekit.com${TOOLS[0]!.paths[locale]}`);
  });

  test(`ads are off and privacy covers advertising cookies (${locale})`, async ({ page }) => {
    const requests: string[] = [];
    page.on('request', (r) => requests.push(r.url()));
    await page.goto(PAGES.privacy[locale]);
    await expect(page.locator('main')).toContainText('Google');
    await expect(page.locator('a[href="https://www.google.com/settings/ads"]')).toHaveCount(1);
    await expect(page.locator('meta[name="google-adsense-account"]')).toHaveAttribute('content', `ca-${PUBLISHER_ID}`);
    await page.goto(GUIDES[0]!.paths[locale]);
    await expect(page.locator('ins.adsbygoogle')).toHaveCount(0);
    expect(requests.filter((u) => !u.startsWith('http://localhost'))).toEqual([]);
  });
}

test('ads.txt names Google with the publisher ID', async ({ request }) => {
  const text = await (await request.get('/ads.txt')).text();
  expect(PUBLISHER_ID).toMatch(/^pub-\d{16}$/);
  expect(text.trim()).toBe(`google.com, ${PUBLISHER_ID}, DIRECT, f08c47fec0942fa0`);
});

test('nothing about the paid plan is published while it is off', async ({ page, request }) => {
  test.skip(PRO_ON, 'Pro is on sale');
  expect((await request.get('/pro/')).status()).toBe(404);
  await page.goto('/3d-print-cost-calculator/');
  await expect(page.locator('.pro-box')).toHaveCount(0);
  await expect(page.locator('a[href*="/pro/"]')).toHaveCount(0);
});

test('nothing about the models is published while they are off', async ({ page, request }) => {
  test.skip(MODELS_ON, 'The models are published');
  for (const path of [PAGES.models.en, PAGES.models.es, PAGES.modelsLicense.en, '/models/04_Peek_Bookmarks.3mf', '/models/img/flexi-koi-400.webp']) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
  for (const path of ['/', '/es/', '/pro/', '/es/pro/', '/terms/', '/es/terminos/']) {
    await page.goto(path);
    await expect(page.locator('a[href*="/models/"], a[href*="/modelos/"]')).toHaveCount(0);
  }
  for (const path of ['/sitemap-0.xml', '/_redirects', '/llms.txt']) {
    const response = await request.get(path);
    if (response.ok()) expect(await response.text(), path).not.toMatch(/\/(models|modelos)\b/);
  }
});

test('while Pro is on sale, both languages offer it with the real checkout', async ({ page }) => {
  test.skip(!PRO_ON, 'Pro is off');
  for (const path of ['/pro/', '/es/pro/']) {
    await page.goto(path);
    await expect(page.locator(`a[href="${SITE.pro.checkoutUrl}"]`).first()).toBeVisible();
    await expect(page.locator('main')).toContainText(`USD ${SITE.pro.pricePerMonth} ${path === '/pro/' ? 'per month' : 'por mes'}`);
  }
});
