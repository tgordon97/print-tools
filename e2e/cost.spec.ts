import { expect, test } from '@playwright/test';
import { open } from './ready';

const EN = '/3d-print-cost-calculator/';
const ES = '/es/calculadora-costo-impresion-3d/';

test.describe('cost calculator', () => {
  test('shows the worked example by default', async ({ page }) => {
    await open(page, EN);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('3D Print Cost Calculator');
    await expect(page.getByTestId('cost')).toHaveText('$7.90');
    await expect(page.getByTestId('price')).toHaveText('$11.85');
    await expect(page.getByTestId('part-labor')).toHaveText('$5.00');
  });

  test('updates as you type and writes the state to the URL', async ({ page }) => {
    await open(page, EN);
    await page.getByLabel('Filament used').fill('250');
    await page.getByLabel('Filament price').fill('24');
    await expect(page.getByTestId('part-material')).toHaveText('$6.00');
    await expect(page).toHaveURL(/g=250/);
    await expect(page).toHaveURL(/pk=24/);
  });

  test('a shared link restores the calculation', async ({ page }) => {
    await page.goto(`${EN}?g=400&pk=20&h=0&pp=0&mnt=0&lm=60&lr=10&fail=20&ex=1&mk=0`);
    // printing 8 → failures 2, labor 10, extras 1 → 21
    await expect(page.getByTestId('part-failures')).toHaveText('$2.00');
    await expect(page.getByTestId('cost')).toHaveText('$21.00');
  });

  test('state survives a reload through localStorage', async ({ page }) => {
    await open(page, EN);
    await page.getByLabel('Markup on cost').fill('100');
    await expect(page.getByTestId('price')).toHaveText('$15.79');
    await open(page, EN);
    await expect(page.getByLabel('Markup on cost')).toHaveValue('100');
  });

  test('imperial units convert the inputs and keep the result', async ({ page }) => {
    await open(page, EN);
    await page.getByText('Imperial', { exact: true }).click();
    await expect(page.getByLabel('Filament used')).toHaveValue('3.53');
    await expect(page.getByLabel('Filament price')).toHaveValue('9.07');
    // 3.53 oz × 9.07/lb → 2.00 within rounding
    await expect(page.getByTestId('part-material')).toHaveText('$2.00');
  });

  test('tax, quantity and currency', async ({ page }) => {
    await page.goto(`${EN}?g=0&h=0&pp=0&mnt=0&lm=0&ex=10&mk=50&tax=21&q=4&cur=EUR`);
    await expect(page.getByTestId('final')).toHaveText('€18.15');
    await expect(page.getByTestId('order-total')).toHaveText('€72.60');
  });

  test('flags text that is not a number and accepts a decimal comma', async ({ page }) => {
    await open(page, EN);
    const field = page.getByLabel('Electricity price');
    await field.fill('abc');
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await field.fill('0,17');
    await expect(field).toHaveAttribute('aria-invalid', 'false');
    await expect(page.getByTestId('part-electricity')).toHaveText('$0.10');
  });

  test('Spanish page', async ({ page }) => {
    await page.goto(ES);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Calculadora de costo de impresión 3D');
    await expect(page.getByTestId('cost')).toContainText('7,90');
    await expect(page.locator('html')).toHaveAttribute('lang', 'es');
  });

  test('no horizontal overflow and no console errors', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(String(e)));
    for (const path of [EN, ES, '/', '/es/', '/embed/3d-print-cost-calculator/']) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `horizontal overflow on ${path}`).toBeLessThanOrEqual(0);
    }
    expect(errors).toEqual([]);
  });

  test('screenshots', async ({ page }, info) => {
    for (const [name, path] of [['cost-en', EN], ['cost-es', ES], ['home-en', '/']] as const) {
      await page.goto(path);
      await page.screenshot({ path: `screenshots/${name}-${info.project.name}.png`, fullPage: true });
    }
    await open(page, EN);
    await page.screenshot({ path: `screenshots/cost-en-fold-${info.project.name}.png` });
  });
});

test.describe('SEO', () => {
  test('canonical, hreflang, single h1 and structured data', async ({ page }) => {
    for (const path of [EN, ES]) {
      await page.goto(path);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${path}$`));
      await expect(page.locator('link[rel="alternate"][hreflang="en"]')).toHaveAttribute('href', new RegExp(`${EN}$`));
      await expect(page.locator('link[rel="alternate"][hreflang="es"]')).toHaveAttribute('href', new RegExp(`${ES}$`));
      const types = await page
        .locator('script[type="application/ld+json"]')
        .evaluateAll((nodes) => nodes.map((n) => JSON.parse(n.textContent ?? '{}')['@type']));
      expect(types).toEqual(['WebApplication', 'FAQPage', 'BreadcrumbList']);
      const description = await page.locator('meta[name="description"]').getAttribute('content');
      expect(description!.length).toBeGreaterThan(110);
      expect(description!.length).toBeLessThanOrEqual(160);
    }
  });

  test('embed pages are not indexed', async ({ page }) => {
    await page.goto('/embed/3d-print-cost-calculator/');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/);
  });
});
