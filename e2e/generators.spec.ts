import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { inspectBinaryStl } from '../src/lib/geometry/stl';

const BOX = '/parametric-box-generator/';
const BOX_ES = '/es/generador-de-cajas-parametricas/';
const TOL = '/tolerance-test-generator/';
const TOL_ES = '/es/generador-prueba-de-tolerancias/';

async function stl(page: Page, testid: string) {
  const [download] = await Promise.all([page.waitForEvent('download'), page.getByTestId(testid).click()]);
  const bytes = readFileSync(await download.path());
  return { name: download.suggestedFilename(), stats: inspectBinaryStl(new Uint8Array(bytes)) };
}
const size = (s: { min: number[]; max: number[] }) => s.max.map((v, i) => Math.round((v - s.min[i]!) * 1000) / 1000);

test.describe('box generator', () => {
  test('defaults: sizes, preview and three valid STL downloads', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(BOX);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Parametric Box Generator');
    await expect(page.getByTestId('outer')).toHaveText('83.2 × 53.2 × 32.4 mm');
    await expect(page.getByTestId('body')).toHaveText('83.2 × 53.2 × 31.2 mm');
    await expect(page.getByTestId('lid')).toHaveText('83.2 × 53.2 × 6.2 mm');
    await page.locator('.viewer canvas').scrollIntoViewIfNeeded();
    await expect(page.locator('.viewer canvas')).toHaveAttribute('data-ready', 'true');
    await expect(page.getByTestId('volume')).toContainText('cm³');
    await expect(page.getByTestId('adjusted')).toHaveCount(0);

    const body = await stl(page, 'dl-body');
    expect(body.name).toBe('box-80x50x30mm-body.stl');
    expect(body.stats.watertight).toBe(true);
    expect(size(body.stats)).toEqual([83.2, 53.2, 31.2]);

    const lid = await stl(page, 'dl-lid');
    expect(lid.stats.watertight).toBe(true);
    expect(size(lid.stats)).toEqual([83.2, 53.2, 6.2]);

    const both = await stl(page, 'dl-both');
    expect(both.stats.watertight).toBe(true);
    expect(size(both.stats)).toEqual([171.4, 53.2, 31.2]);
    expect(both.stats.volume).toBeCloseTo(body.stats.volume + lid.stats.volume, 0);
    expect(errors).toEqual([]);
  });

  test('editing a size changes the model; out-of-range values are adjusted and flagged', async ({ page }) => {
    await page.goto(BOX);
    await page.getByLabel('Width').fill('120');
    await page.getByLabel('Wall thickness').fill('2');
    await expect(page.getByTestId('outer')).toHaveText('124 × 54 × 32.4 mm');
    const body = await stl(page, 'dl-body');
    expect(size(body.stats)).toEqual([124, 54, 31.2]);
    await page.getByLabel('Height').fill('9999');
    await expect(page.getByTestId('adjusted')).toBeVisible();
    await expect(page.getByTestId('outer')).toHaveText('124 × 54 × 402.4 mm');
  });

  test('shared link and Spanish page', async ({ page }) => {
    await page.goto(`${BOX_ES}?w=40&d=40&h=20&r=0`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Generador de cajas paramétricas');
    await expect(page.getByTestId('outer')).toHaveText('43,2 × 43,2 × 22,4 mm');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${BOX_ES}$`));
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description!.length).toBeLessThanOrEqual(160);
  });
});

test.describe('tolerance test generator', () => {
  test('defaults: clearances, sizes and valid STL downloads', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(TOL);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tolerance Test Generator');
    await expect(page.getByTestId('clearances')).toHaveText('0.10 · 0.15 · 0.20 · 0.25 · 0.30 · 0.35 mm');
    await expect(page.getByTestId('plate')).toHaveText('71.4 × 20.85 × 5 mm');
    await expect(page.getByTestId('pin')).toHaveText('15 mm');
    await page.locator('.viewer canvas').scrollIntoViewIfNeeded();
    await expect(page.locator('.viewer canvas')).toHaveAttribute('data-ready', 'true');

    const plate = await stl(page, 'dl-plate');
    expect(plate.name).toBe('tolerance-test-8mm-plate.stl');
    expect(plate.stats.watertight).toBe(true);
    expect(size(plate.stats)).toEqual([71.4, 20.85, 5]);

    const pin = await stl(page, 'dl-pin');
    expect(pin.stats.watertight).toBe(true);
    expect(size(pin.stats)).toEqual([16, 16, 15]);

    const both = await stl(page, 'dl-both');
    expect(both.stats.watertight).toBe(true);
    expect(both.stats.volume).toBeCloseTo(plate.stats.volume + pin.stats.volume, 0);
    expect(errors).toEqual([]);
  });

  test('changing the steps updates the list; Spanish page and SEO', async ({ page }) => {
    await page.goto(TOL);
    await page.getByLabel('Step between holes').fill('0.1');
    await page.getByLabel('Number of holes').fill('4');
    await expect(page.getByTestId('clearances')).toHaveText('0.10 · 0.20 · 0.30 · 0.40 mm');
    await page.goto(`${TOL_ES}?d=5&n=3`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Generador de prueba de tolerancias');
    await expect(page.getByTestId('clearances')).toHaveText('0,10 · 0,15 · 0,20 mm');
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description!.length).toBeLessThanOrEqual(160);
  });
});

test('generators: no horizontal overflow, screenshots', async ({ page }, info) => {
  for (const [name, path] of [['box', BOX], ['tolerance', TOL], ['box-embed', '/embed/parametric-box-generator/']] as const) {
    await page.goto(path);
    await page.locator('.viewer canvas').scrollIntoViewIfNeeded();
    await expect(page.locator('.viewer canvas')).toHaveAttribute('data-ready', 'true');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, `horizontal overflow on ${path}`).toBeLessThanOrEqual(0);
    await page.waitForTimeout(600);
    await page.screenshot({ path: `screenshots/${name}-${info.project.name}.png` });
  }
});
