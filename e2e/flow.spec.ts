import { expect, test } from '@playwright/test';
import { open } from './ready';

const EN = '/volumetric-flow-calculator/';
const ES = '/es/calculadora-caudal-volumetrico/';

test.describe('flow calculator', () => {
  test('defaults: 12 mm³/s through 0.45 × 0.2 → 133 mm/s', async ({ page }) => {
    await open(page, EN);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Volumetric Flow & Max Speed Calculator');
    await expect(page.getByTestId('speed')).toHaveText('133 mm/s');
    await expect(page.getByTestId('speed-rounded')).toHaveText('147 mm/s');
    await expect(page.getByTestId('area')).toHaveText('0.09 mm²');
    await expect(page.getByTestId('used')).toHaveText('10.8 mm³/s');
    await expect(page.getByTestId('verdict')).toHaveText('Within the limit, with 1.2 mm³/s to spare.');
    await expect(page.getByTestId('feed')).toHaveText('4.99 mm/s');
    await expect(page.getByTestId('gh')).toHaveText('53.6 g/h');
    await expect(page.getByTestId('row-0.2')).toHaveText('133 mm/s');
    await expect(page.getByTestId('row-0.1')).toHaveText('267 mm/s');
  });

  test('a speed over the limit is flagged', async ({ page }) => {
    await open(page, EN);
    await page.getByLabel('Print speed to check').fill('200');
    await expect(page.getByTestId('used')).toHaveText('18 mm³/s');
    await expect(page.getByTestId('used-pct')).toHaveText('150%');
    await expect(page.getByTestId('verdict')).toHaveText('Over the limit by 6 mm³/s. Expect under-extrusion.');
  });

  test('changing the nozzle proposes a line and a layer height', async ({ page }) => {
    await open(page, EN);
    await page.getByLabel('Nozzle diameter').selectOption('0.6');
    await expect(page.getByLabel('Line width')).toHaveValue('0.68');
    await expect(page.getByLabel('Layer height', { exact: true })).toHaveValue('0.3');
    // 12 ÷ (0.68 × 0.3) = 58.8
    await expect(page.getByTestId('speed')).toHaveText('59 mm/s');
    await expect(page.getByTestId('row-0.48')).toBeVisible();
  });

  test('warns about a layer taller than 80 % of the nozzle', async ({ page }) => {
    await open(page, EN);
    await expect(page.getByTestId('too-tall')).toHaveCount(0);
    await page.getByLabel('Layer height', { exact: true }).fill('0.36');
    await expect(page.getByTestId('too-tall')).toBeVisible();
  });

  test('shared link, Spanish page, SEO and layout', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(`${EN}?nz=0.6&w=0.68&h=0.3&q=24`);
    await expect(page.getByTestId('speed')).toHaveText('118 mm/s');
    for (const path of [EN, ES, '/embed/volumetric-flow-calculator/']) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `horizontal overflow on ${path}`).toBeLessThanOrEqual(0);
    }
    await page.goto(`${ES}?nz=0.4&w=0.45&h=0.2&q=12`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Calculadora de caudal volumétrico y velocidad máxima');
    await expect(page.getByTestId('area')).toHaveText('0,09 mm²');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${ES}$`));
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description!.length).toBeLessThanOrEqual(160);
    expect(errors).toEqual([]);
  });

  test('screenshots', async ({ page }, info) => {
    await open(page, EN);
    await page.screenshot({ path: `screenshots/flow-en-${info.project.name}.png`, fullPage: true });
  });
});
