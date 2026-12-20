import { expect, test } from '@playwright/test';
import { open } from './ready';

const EN = '/e-steps-calculator/';
const ES = '/es/calculadora-e-steps/';

test.describe('e-steps calculator', () => {
  test('defaults: 93 steps/mm, 100 asked, 97 extruded → 95.88', async ({ page }) => {
    await open(page, EN);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('E-Steps & Rotation Distance Calculator');
    await expect(page.getByTestId('next')).toHaveText('95.88 steps/mm');
    await expect(page.getByTestId('actual')).toHaveText('97 mm');
    await expect(page.getByTestId('error')).toHaveText('−3%');
    await expect(page.getByTestId('change')).toHaveText('+3.09%');
    await expect(page.getByTestId('command')).toHaveText('M92 E95.88 M500');
    await expect(page.getByTestId('verdict')).toHaveText('Your extruder pushes 3% less filament than asked. Use the new value.');
  });

  test('Klipper uses the inverse correction', async ({ page }) => {
    await open(page, EN);
    await page.getByLabel('Firmware').selectOption('klipper');
    await expect(page.getByLabel('Current rotation_distance')).toHaveValue('33.5');
    await expect(page.getByTestId('next')).toHaveText('32.495 mm');
    await expect(page.getByTestId('command')).toHaveText('rotation_distance: 32.495');
    await expect(page.getByTestId('change')).toHaveText('−3%');
  });

  test('over-extrusion, a negligible error, a suspicious one and an impossible one', async ({ page }) => {
    await open(page, EN);
    const left = page.getByLabel('Distance to the mark after extruding');
    await page.getByLabel('Current E-steps').fill('415');
    await left.fill('16'); // 104 mm went in → 415 × 100 ÷ 104 = 399.04
    await expect(page.getByTestId('next')).toHaveText('399.04 steps/mm');
    await expect(page.getByTestId('verdict')).toContainText('4% more filament');
    await left.fill('20.5');
    await expect(page.getByTestId('verdict')).toContainText('No change needed');
    await left.fill('50');
    await expect(page.getByTestId('verdict')).toContainText('unusually large');
    await left.fill('120');
    await expect(page.getByTestId('next')).toHaveText('—');
    await expect(page.getByTestId('verdict')).toContainText('has to be smaller');
    await expect(page.getByTestId('command')).toHaveCount(0);
  });

  test('shared link, Spanish page, SEO and layout', async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
    page.on('pageerror', (e) => errors.push(String(e)));
    await page.goto(`${EN}?fw=klipper&cur=7.71&req=50&mark=70&rem=22`);
    await expect(page.getByTestId('next')).toHaveText('7.402 mm');
    for (const path of [EN, ES, '/embed/e-steps-calculator/', '/es/embed/calculadora-e-steps/']) {
      await page.goto(path);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(overflow, `horizontal overflow on ${path}`).toBeLessThanOrEqual(0);
    }
    await page.goto(`${ES}?rem=23`);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Calculadora de E-steps y rotation distance');
    await expect(page.getByTestId('next')).toHaveText('95.88 pasos/mm');
    await expect(page.getByTestId('change')).toHaveText('+3,09%');
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${ES}$`));
    for (const path of [EN, ES]) {
      await page.goto(path);
      const description = await page.locator('meta[name="description"]').getAttribute('content');
      expect(description!.length, path).toBeLessThanOrEqual(160);
      const title = await page.title();
      expect(title.length, path).toBeLessThanOrEqual(65);
    }
    expect(errors).toEqual([]);
  });

  test('community pages render', async ({ page }) => {
    await page.goto('/credits/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Credits');
    await expect(page.getByRole('cell', { name: 'PLA', exact: true })).toBeVisible();
    await page.goto('/es/creditos/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Créditos');
    await page.goto('/suggest-a-tool/');
    await expect(page.getByRole('heading', { name: 'Already planned' })).toBeVisible();
  });

  test('screenshots', async ({ page }, info) => {
    await open(page, EN);
    await page.screenshot({ path: `screenshots/esteps-en-${info.project.name}.png`, fullPage: true });
  });
});
