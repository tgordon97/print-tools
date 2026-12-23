import { expect, test } from '@playwright/test';
import { open } from './ready';

const FLOW = '/flow-rate-calculator/';
const STEPS = '/steps-per-mm-calculator/';

test.describe('flow rate calculator', () => {
  test('defaults: average 0.475 mm → 0.947', async ({ page }) => {
    await open(page, FLOW);
    await expect(page.getByTestId('next')).toHaveText('0.947');
    await expect(page.getByTestId('percent')).toHaveText('94.7%');
    await expect(page.getByTestId('average')).toHaveText('0.475 mm');
    await expect(page.getByTestId('change')).toHaveText('−5.3%');
    await expect(page.getByTestId('slicers')).toContainText('94.7%');
    await page.getByLabel('Flow ratio used in the test').fill('100'); // the same value, as a percentage
    await expect(page.getByTestId('next')).toHaveText('0.947');
  });

  test('OrcaSlicer passes multiply and YOLO adds (examples from its wiki)', async ({ page }) => {
    await open(page, FLOW);
    await page.getByLabel('Test you printed').selectOption('pass');
    await page.getByLabel('Flow ratio used in the test').fill('0.98');
    await page.getByLabel('Sign of the modifier').selectOption('plus');
    await expect(page.getByTestId('next')).toHaveText('1.029');
    await page.getByLabel('Flow ratio used in the test').fill('1.029');
    await page.getByLabel('Sign of the modifier').selectOption('minus');
    await page.getByLabel('Number on the best block').fill('6');
    await expect(page.getByTestId('next')).toHaveText('0.967');
    await page.getByLabel('Test you printed').selectOption('yolo');
    await expect(page.getByLabel('Number on the best block')).toHaveValue('0.01');
    await page.getByLabel('Flow ratio used in the test').fill('0.98');
    await page.getByLabel('Sign of the modifier').selectOption('plus');
    await expect(page.getByTestId('next')).toHaveText('0.99');
  });

  test('verdicts: small change, unusual result, missing data', async ({ page }) => {
    await open(page, FLOW);
    const readings = [1, 2, 3, 4].map((n) => page.getByLabel(`Reading ${n}`));
    for (const r of readings) await r.fill('0.452');
    await expect(page.getByTestId('verdict')).toContainText('You can stop here');
    for (const r of readings) await r.fill('0.6');
    await expect(page.getByTestId('verdict')).toContainText('Outside the usual');
    for (const r of readings) await r.fill('');
    await expect(page.getByTestId('next')).toHaveText('—');
    await expect(page.getByTestId('verdict')).toContainText('at least one reading');
  });
});

test.describe('steps per mm calculator', () => {
  test('defaults: GT2 belt, 20 teeth → 80 steps/mm, rotation_distance 40', async ({ page }) => {
    await open(page, STEPS);
    await expect(page.getByTestId('steps')).toHaveText('80 steps/mm');
    await expect(page.getByTestId('rotation')).toHaveText('40 mm');
    await expect(page.getByTestId('full')).toHaveText('0.2 mm');
    await expect(page.getByTestId('micro')).toHaveText('0.0125 mm');
    await expect(page.getByTestId('marlin')).toHaveText('M92 X80 Y80 M500');
    await expect(page.getByTestId('klipper')).toHaveText('rotation_distance: 40 microsteps: 16');
  });

  test('T8 screw, 0.9° motor and gear reduction', async ({ page }) => {
    await open(page, STEPS);
    await page.getByLabel('Type of axis').selectOption('screw');
    await expect(page.getByTestId('steps')).toHaveText('400 steps/mm');
    await expect(page.getByTestId('marlin')).toHaveText('M92 Z400 M500');
    await expect(page.getByTestId('layers')).toContainText('0.12 · 0.16 · 0.2');
    await page.getByLabel('Motor', { exact: true }).selectOption('400');
    await page.getByLabel('Gear reduction').fill('5');
    await expect(page.getByTestId('steps')).toHaveText('4,000 steps/mm');
    await expect(page.getByTestId('klipper')).toHaveText(
      'rotation_distance: 8 microsteps: 16 full_steps_per_rotation: 400 gear_ratio: 5:1',
    );
    await page.getByLabel('Thread pitch').fill('0');
    await expect(page.getByTestId('steps')).toHaveText('—');
    await expect(page.getByTestId('marlin')).toHaveCount(0);
  });
});

test('both tools: shared links, Spanish, SEO and layout', async ({ page }) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto('/es/calculadora-de-flujo/?w1=0.47');
  await expect(page.getByTestId('percent')).toHaveText('94,7%');
  await expect(page.getByTestId('next')).toHaveText('0.947');
  await page.goto('/es/calculadora-pasos-por-mm/?teeth=16');
  await expect(page.getByTestId('steps')).toHaveText('100 pasos/mm');
  await page.goto(`${FLOW}?m=yolo&cur=0.98&sign=minus&mod=0.03`);
  await expect(page.getByTestId('next')).toHaveText('0.95');
  for (const path of [FLOW, STEPS, '/es/calculadora-de-flujo/', '/es/calculadora-pasos-por-mm/']) {
    const embed = path.startsWith('/es/') ? path.replace('/es/', '/es/embed/') : `/embed${path}`;
    for (const p of [path, embed]) {
      await page.goto(p);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, `horizontal overflow on ${p}`).toBeLessThanOrEqual(0);
    }
    await page.goto(path);
    await expect(page.locator('h1')).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', new RegExp(`${path}$`));
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    expect(description!.length, path).toBeLessThanOrEqual(160);
    expect((await page.title()).length, path).toBeLessThanOrEqual(65);
  }
  expect(errors).toEqual([]);
});

test('screenshots', async ({ page }, info) => {
  for (const [name, path] of [['multiplier-en', FLOW], ['steps-es', '/es/calculadora-pasos-por-mm/?axis=screw']] as const) {
    await open(page, path);
    await page.screenshot({ path: `screenshots/${name}-${info.project.name}.png`, fullPage: true });
  }
  await page.goto('/');
  await page.screenshot({ path: `screenshots/home-${info.project.name}.png`, fullPage: true });
});
