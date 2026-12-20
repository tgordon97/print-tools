import { expect, test } from '@playwright/test';
import { open } from './ready';

const EN = '/filament-calculator/';
const ES = '/es/calculadora-de-filamento/';

test.describe('filament calculator', () => {
  test('defaults: 100 g of 1.75 mm PLA is 33.5 m and costs $2.00', async ({ page }) => {
    await open(page, EN);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Filament Calculator');
    await expect(page.getByTestId('main')).toHaveText('33.5 m');
    await expect(page.getByTestId('cost')).toHaveText('$2.00');
    await expect(page.getByTestId('gpm')).toHaveText('2.98 g');
    await expect(page.getByTestId('left-weight')).toHaveText('450 g');
    await expect(page.getByTestId('left-pct')).toHaveText('45%');
  });

  test('1 kg spool lengths by material and diameter', async ({ page }) => {
    await open(page, EN);
    await page.getByLabel('Weight', { exact: true }).fill('1000');
    await expect(page.getByTestId('length')).toHaveText('335.3 m');
    await page.getByLabel('Material').selectOption('abs');
    await expect(page.getByLabel('Density')).toHaveValue('1.04');
    await expect(page.getByTestId('length')).toHaveText('399.8 m');
    await page.getByLabel('Diameter').selectOption('2.85');
    await expect(page.getByTestId('length')).toHaveText('150.7 m');
  });

  test('typing a length drives the weight', async ({ page }) => {
    await open(page, EN);
    await page.getByLabel('Length', { exact: true }).fill('10');
    await expect(page.getByTestId('main')).toHaveText('29.8 g');
    await expect(page.getByLabel('Weight', { exact: true })).toHaveValue('29.83');
    await expect(page).toHaveURL(/by=m/);
  });

  test('editing the density switches the material to custom', async ({ page }) => {
    await open(page, EN);
    await page.getByLabel('Density').fill('1.3');
    await expect(page.getByLabel('Material')).toHaveValue('custom');
  });

  test('tells whether the next print fits', async ({ page }) => {
    await page.goto(`${EN}?pg=400`);
    await expect(page.getByTestId('verdict')).toHaveText('Enough for the print, with 50 g to spare.');
    await page.getByLabel('Next print needs').fill('500');
    await expect(page.getByTestId('verdict')).toHaveText('Not enough: the print needs 50 g more.');
  });

  test('imperial units', async ({ page }) => {
    await open(page, EN);
    await page.getByText('Imperial', { exact: true }).click();
    await expect(page.getByLabel('Weight', { exact: true })).toHaveValue('3.53');
    await expect(page.getByTestId('main')).toContainText('ft');
    await expect(page.getByTestId('cost')).toHaveText('$2.00');
  });

  test('shared link and reload', async ({ page }) => {
    await page.goto(`${EN}?mat=petg&rho=1.27&d=2.85&g=1000`);
    await expect(page.getByTestId('length')).toHaveText('123.4 m');
    await open(page, EN);
    await expect(page.getByLabel('Material')).toHaveValue('petg');
  });

  test('Spanish page, SEO and layout', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(String(e)));
    for (const path of [EN, ES, '/embed/filament-calculator/']) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `horizontal overflow on ${path}`).toBeLessThanOrEqual(0);
    }
    await page.goto(ES);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Calculadora de filamento');
    await expect(page.getByTestId('main')).toHaveText('33,5 m');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${ES}$`));
    await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', new RegExp(`${EN}$`));
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description!.length).toBeLessThanOrEqual(160);
    expect(errors).toEqual([]);
  });

  test('screenshots', async ({ page }, info) => {
    await open(page, EN);
    await page.screenshot({ path: `screenshots/filament-en-${info.project.name}.png`, fullPage: true });
    await page.screenshot({ path: `screenshots/filament-en-fold-${info.project.name}.png` });
  });
});
