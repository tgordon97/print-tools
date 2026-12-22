import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { open } from './ready';

const EN = '/3d-print-cost-calculator/';
const ES = '/es/calculadora-costo-impresion-3d/';
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);
const GCODE = Buffer.from(
  'G1 X1\n; total filament used [g] = 60.00\n; estimated printing time (normal mode) = 3h 30m 0s\n',
);

/** Stands in for Polar: nothing in these tests reaches the real service. */
async function polar(page: Page, answers: { activate?: number; validate?: number } = {}): Promise<string[]> {
  const calls: string[] = [];
  await page.route('https://api.polar.sh/**', async (route) => {
    const action = route.request().url().split('/').pop()!;
    calls.push(action);
    const status = action === 'deactivate' ? 204 : ((answers as Record<string, number>)[action] ?? 200);
    await route.fulfill({
      status,
      headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' },
      ...(status === 204 ? {} : { json: { id: 'act-1' } }),
    });
  });
  return calls;
}

async function activate(page: Page): Promise<void> {
  await page.getByText('I already have a key').click();
  await page.getByLabel('License key').fill('TEST-KEY');
  await page.getByRole('button', { name: 'Activate' }).click();
  await expect(page.getByText('Pro is active on this device')).toBeVisible();
}

test('without a key: only an offer, and the free quote stays whole', async ({ page }) => {
  const calls = await polar(page);
  await open(page, EN);
  await expect(page.getByRole('heading', { name: 'Do you sell prints?' })).toBeVisible();
  await expect(page.getByText('Read weight and time from your slicer')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Print or save as PDF' })).toBeVisible();
  expect(calls).toEqual([]);
});

test('says why a key does not work', async ({ page }) => {
  await polar(page, { activate: 404 });
  await open(page, EN);
  await page.getByText('I already have a key').click();
  await page.getByLabel('License key').fill('NOPE');
  await page.getByRole('button', { name: 'Activate' }).click();
  await expect(page.getByRole('alert')).toContainText('does not exist');
});

test('fills weight and time from a slicer file, split by the parts on the plate', async ({ page }) => {
  await polar(page);
  await open(page, EN);
  await activate(page);
  await page.getByLabel('Choose a file').setInputFiles({ name: 'plate.gcode', mimeType: 'text/plain', buffer: GCODE });
  await expect(page.getByLabel('Filament used')).toHaveValue('60');
  await expect(page.locator('#f-h')).toHaveValue('3');
  await expect(page.locator('#f-m')).toHaveValue('30');
  await page.getByLabel('Parts in that file').fill('4');
  await expect(page.getByLabel('Filament used')).toHaveValue('15');
  await expect(page.locator('#f-h')).toHaveValue('0');
  await expect(page.locator('#f-m')).toHaveValue('53');
  await page
    .getByLabel('Choose a file')
    .setInputFiles({ name: 'x.gcode', mimeType: 'text/plain', buffer: Buffer.from('G1 X1\nG1 X2\nG1 X3\n') });
  await expect(page.getByText('There is no weight or print time in that file.')).toBeVisible();
});

test('saves a quote, prints it with the brand, reopens it and backs it up', async ({ page }, info) => {
  await polar(page);
  await open(page, EN);
  await activate(page);
  await page.getByLabel('Your name or business').fill('Print Shop');
  await page.getByLabel('Client', { exact: true }).fill('Ana');
  await page.getByLabel('Part or job name').fill('Bracket');
  await page.getByLabel('Client contact details').fill('ana@example.com');
  await page.getByLabel('Your contact details').fill('shop@example.com');
  await page.getByLabel('Add logo').setInputFiles({ name: 'logo.png', mimeType: 'image/png', buffer: PNG });
  await expect(page.getByAltText('Logo')).toBeVisible();
  await page.getByRole('button', { name: 'Save quote' }).click();
  const number = `${new Date().getFullYear()}-001`;
  await expect(page.getByText(`Saved as ${number}`)).toBeVisible();

  await page.emulateMedia({ media: 'print' });
  const sheet = page.locator('.quote-sheet');
  await expect(sheet).toContainText(number);
  await expect(sheet).toContainText('shop@example.com');
  await expect(sheet).toContainText('ana@example.com');
  await expect(sheet).toContainText('Valid until');
  await expect(sheet.locator('img')).toBeVisible();
  await page.screenshot({ path: `screenshots/pro-print-${info.project.name}.png` });
  await page.emulateMedia({ media: 'screen' });

  // The contact follows the client: it is never left on somebody else's quote.
  await page.getByLabel('Client', { exact: true }).fill('Bob');
  await expect(page.getByLabel('Client contact details')).toHaveValue('');
  await page.getByLabel('Client', { exact: true }).fill('Ana');
  await expect(page.getByLabel('Client contact details')).toHaveValue('ana@example.com');

  // A second one, then back to the first with its own numbers.
  await page.getByRole('button', { name: 'New quote' }).click();
  await page.getByLabel('Markup on cost').fill('100');
  await page.getByRole('button', { name: 'Save quote' }).click();
  await expect(page.getByTestId('history').locator('li')).toHaveCount(2);
  await page.getByRole('button', { name: `Open ${number}` }).click();
  await expect(page.getByLabel('Markup on cost')).toHaveValue('50');
  await expect(page.getByLabel('Client', { exact: true })).toHaveValue('Ana');

  const [file] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download a backup' }).click(),
  ]);
  const backup = await readFile(await file.path());
  page.on('dialog', (d) => void d.accept());
  await page.getByRole('button', { name: `Delete ${number}` }).click();
  await expect(page.getByTestId('history').locator('li')).toHaveCount(1);
  await page.getByLabel('Restore a backup').setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: backup });
  await expect(page.getByTestId('history').locator('li')).toHaveCount(2);
  await page.getByLabel('Search by client').fill('brack');
  await expect(page.getByTestId('history').locator('li')).toHaveCount(1);
  await page.screenshot({ path: `screenshots/pro-active-${info.project.name}.png`, fullPage: true });

  // Everything is still there after coming back, without asking Polar again the same day.
  await open(page, EN);
  await expect(page.getByTestId('history').locator('li')).toHaveCount(2);
});

test('a key that ended closes Pro but never the data; an outage does not', async ({ page }) => {
  const answers = { validate: 503 };
  const calls = await polar(page, answers);
  await open(page, EN);
  await activate(page);
  await page.getByRole('button', { name: 'Save quote' }).click();
  const age = (days: number) =>
    page.evaluate((d) => {
      const license = JSON.parse(localStorage.getItem('pro:license:v1')!);
      localStorage.setItem('pro:license:v1', JSON.stringify({ ...license, checkedAt: Date.now() - d * 86_400_000 }));
    }, days);

  await age(3);
  await open(page, EN);
  await expect.poll(() => calls.filter((c) => c === 'validate').length).toBe(1);
  await expect(page.getByText('Pro is active on this device')).toBeVisible();

  await age(15);
  await open(page, EN);
  await expect(page.getByText('14 days without a connection')).toBeVisible();

  answers.validate = 404;
  await open(page, EN);
  await expect(page.getByText('no longer active on this device')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Download a backup' })).toBeVisible();
});

test('removing Pro frees the device', async ({ page }) => {
  const calls = await polar(page);
  await open(page, EN);
  await activate(page);
  await page.getByRole('button', { name: 'Remove Pro from this device' }).click();
  await expect(page.getByRole('heading', { name: 'Do you sell prints?' })).toBeVisible();
  expect(calls).toEqual(['activate', 'deactivate']);
});

test('pages in both languages, without overflow or errors', async ({ page }, info) => {
  const errors: string[] = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(String(e)));
  await polar(page);
  for (const [path, name] of [['/pro/', 'en'], ['/es/pro/', 'es'], [ES, 'calc'], ['/privacy/', ''], ['/es/terminos/', '']]) {
    await page.goto(path);
    await expect(page.locator('h1')).toHaveCount(1);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
    const description = await page.locator('meta[name="description"]').getAttribute('content');
    if (path.includes('pro/')) expect(description!.length).toBeLessThanOrEqual(160);
    if (name) await page.screenshot({ path: `screenshots/pro-${name}-${info.project.name}.png`, fullPage: true });
  }
  expect(errors).toEqual([]);
});
