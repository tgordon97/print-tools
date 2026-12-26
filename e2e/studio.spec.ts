import { readFile } from 'node:fs/promises';
import { strFromU8, unzipSync } from 'fflate';
import { expect, test, type Page } from '@playwright/test';
import { STUDIO_PATHS } from '../src/i18n/studio';
import { open } from './ready';

const EN = STUDIO_PATHS.studio.en;
const canvas = (page: Page) => page.locator('.viewer canvas');
const ready = (page: Page) => expect(canvas(page)).toHaveAttribute('data-ready', 'true', { timeout: 30_000 });
const NAMES = 'Íñigo\nZoë\nSofia';

async function openStudio(page: Page, path: string): Promise<string[]> {
  const sent: string[] = [];
  page.on('request', (r) => sent.push(`${r.url()} ${r.postData() ?? ''}`));
  await open(page, path);
  await ready(page);
  return sent;
}
async function polar(page: Page): Promise<void> {
  await page.route('https://api.polar.sh/**', (route) =>
    route.fulfill({ status: 200, headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' }, json: { id: 'act-1' } }));
}
const list = (page: Page) => page.getByText('A list of orders', { exact: true }).click();

for (const [id, paths] of Object.entries(STUDIO_PATHS)) {
  for (const locale of ['en', 'es'] as const) {
    test(`${id} ${locale}: shows the piece, fits the screen and has no errors`, async ({ page }, info) => {
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
      await openStudio(page, paths[locale]);
      await expect(page.locator('.studio .status')).toContainText('mm');
      await expect(page.locator('.studio .verdict')).toHaveCount(0);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
      const text = await page.locator('body').innerText();
      expect(text).not.toMatch(/print-tested|test[- ]printed|probado en impresora/i);
      await page.waitForTimeout(300);
      await page.screenshot({ path: `screenshots/studio-${id}-${locale}-${info.project.name}.png`, fullPage: true });
    });
  }
}

test('free: one piece as color 3MF and as STL, and the name never leaves the page', async ({ page }) => {
  const sent = await openStudio(page, STUDIO_PATHS.keychain.en);
  await page.getByLabel('Name or text').fill('Íñigo Zq');
  await page.waitForTimeout(600);
  for (const [button, ending] of [['Download 3MF in color', '.3mf'], ['Download STL', '.stl']] as const) {
    const wait = page.waitForEvent('download');
    await page.getByRole('button', { name: button }).click();
    const file = await wait;
    expect(file.suggestedFilename()).toBe(`Íñigo-Zq-keychain${ending}`);
    const bytes = new Uint8Array(await readFile(await file.path()));
    if (ending === '.3mf') {
      const zip = unzipSync(bytes);
      expect(strFromU8(zip['3D/3dmodel.model']!).match(/displaycolor=/g)).toHaveLength(2);
      expect(strFromU8(zip['Metadata/model_settings.config']!)).toContain('key="extruder" value="2"');
    } else expect(new DataView(bytes.buffer, bytes.byteOffset).getUint32(80, true)).toBe((bytes.length - 84) / 50);
  }
  expect(page.url()).not.toContain('Zq');
  expect(sent.filter((x) => /Zq|%C3%8D|I%CC%81/i.test(x))).toEqual([]);
  expect(await page.evaluate(() => JSON.stringify(localStorage))).not.toContain('Zq');
  // The link to report a problem says which design it was, not whose name.
  const report = await page.getByRole('link', { name: 'Report a print problem' }).getAttribute('href');
  expect(report).toContain('mailto:contact@extrudekit.com');
  expect(decodeURIComponent(report!)).toContain('outline');
  expect(decodeURIComponent(report!)).not.toContain('Zq');
});

test('warns about letters the font lacks and about empty and endless names', async ({ page }) => {
  await openStudio(page, STUDIO_PATHS.keychain.en);
  const name = page.getByLabel('Name or text');
  const download = page.getByRole('button', { name: 'Download 3MF in color' });
  await name.fill('Ana 😀');
  await expect(page.locator('.verdict')).toContainText('😀');
  await expect(download).toBeDisabled();
  await name.fill('');
  await expect(page.locator('.verdict')).toContainText('Write a name');
  await name.fill('M'.repeat(60));
  await expect(page.locator('.verdict')).toContainText('Too long');
  await name.fill('Zoë');
  await expect(page.locator('.verdict')).toHaveCount(0);
  await expect(download).toBeEnabled();
});

test('a batch is free to see, and Pro downloads it', async ({ page }, info) => {
  await polar(page);
  const sent = await openStudio(page, EN);
  await list(page);
  await page.getByLabel('Your list').fill(`Order,Name,Qty,Color\n77,Qwilliam,2,navy\n78,Zoë,1,red\n79,,1,red\n80,Bob 😀,1,red\n81,Liam,1,mauve-ish`);
  await expect(page.locator('.studio-table')).toContainText('mauve-ish');
  await page.getByRole('button', { name: 'Arrange on plates' }).click();
  await expect(page.getByRole('heading', { name: '3 pieces on 1 plate' })).toBeVisible({ timeout: 30_000 });
  await expect(page.locator('.studio-table')).toContainText('This font does not have: 😀');
  await expect(page.getByText('3 rows were left out')).toBeVisible();
  // Something was drawn on the plate.
  expect(await page.locator('.plate-map').first().evaluate((c: HTMLCanvasElement) => c.getContext('2d')!.getImageData(0, 0, c.width, c.height).data.some((v) => v > 0))).toBe(true);
  await expect(page.getByText('Download the whole batch with Pro')).toHaveCount(0);

  await page.getByRole('button', { name: 'Download plates and assembly list' }).click();
  await expect(page.getByRole('heading', { name: 'Download the whole batch with Pro' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Get Pro' })).toHaveAttribute('href', /^https:\/\/buy\.polar\.sh\//);
  await page.waitForTimeout(500);
  await page.screenshot({ path: `screenshots/studio-pay-${info.project.name}.png`, fullPage: true });

  await page.getByText('I already have a key').click();
  await page.getByLabel('License key').fill('TEST-KEY');
  await page.getByRole('button', { name: 'Activate' }).click();
  await expect(page.getByRole('heading', { name: 'Download the whole batch with Pro' })).toHaveCount(0);
  const wait = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download plates and assembly list' }).click();
  const file = await wait;
  expect(file.suggestedFilename()).toMatch(/^name-keychain-\d{4}-\d\d-\d\d\.zip$/);
  const zip = unzipSync(new Uint8Array(await readFile(await file.path())));
  expect(Object.keys(zip).sort()).toEqual(['assembly-list.csv', 'assembly-list.html', 'plate-01.3mf']);
  expect(strFromU8(zip['assembly-list.csv']!)).toContain('77,Qwilliam,,Name keychain,Name keychain,1');
  expect(sent.filter((x) => x.includes('Qwilliam'))).toEqual([]);
  // Changing the design makes the plates out of date.
  await page.getByText('Capsule', { exact: true }).click();
  await expect(page.getByText('Arrange again to update the plates')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Download plates and assembly list' })).toBeDisabled();
});

test('100 names, with progress and a cancel button that works', async ({ page }, info) => {
  await openStudio(page, EN);
  await list(page);
  const rows = Array.from({ length: 100 }, (_, i) => `${['Íñigo', 'Zoë', 'I', 'Maximiliana Bartholomew'][i % 4]}${i > 3 ? ` ${i}` : ''}`);
  await page.getByLabel('Your list').fill(rows.join('\n'));
  const arrange = page.getByRole('button', { name: 'Arrange on plates' });
  await arrange.click();
  await page.getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByText('Cancelled.')).toBeVisible();
  await arrange.click();
  await expect(page.getByRole('progressbar')).toBeVisible();
  await expect(page.getByRole('heading', { name: /^100 pieces on \d+ plates$/ })).toBeVisible({ timeout: 60_000 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: `screenshots/studio-100-${info.project.name}.png`, fullPage: true });
});

test('reads a CSV file with the names inside a column of options, and any column can be chosen', async ({ page }) => {
  await openStudio(page, EN);
  await list(page);
  const csv = 'Sale Date,Item Name,Quantity,Variations,Order ID\n12/20/26,Keychain,2,"Primary color:Navy,Personalization:Íñigo",3301\n12/20/26,Keychain,1,"Primary color:Red,Personalization:Ana, Leo",3302\n';
  await page.locator('input[type=file]').setInputFiles({ name: 'orders.csv', mimeType: 'text/csv', buffer: Buffer.from(csv) });
  const table = page.locator('.studio-table');
  await expect(table).toContainText('Ana, Leo');
  await expect(table).toContainText('3301');
  await page.locator('#f-col-name').selectOption({ label: 'Item Name' });
  await expect(table.locator('tbody tr').first()).toContainText('Keychain');
  // A file saved with the older Windows encoding keeps its accents.
  await page.locator('input[type=file]').setInputFiles({ name: 'old.csv', mimeType: 'text/csv', buffer: Buffer.from('Nombre;Cantidad\nÍñigo;2\n', 'latin1') });
  await expect(table).toContainText('Íñigo');
});

test('counts visits with a file of this site and respects the wish not to be tracked', async ({ page, context }) => {
  const sent = await openStudio(page, EN);
  await expect.poll(() => sent.filter((x) => x.includes('/count/')).length).toBeGreaterThan(0);
  expect(sent.filter((x) => x.includes('/count/')).every((x) => /\/count\/studio-[a-z-]+\.txt $/.test(x))).toBe(true);
  expect((await page.request.get('/count/studio-visit.txt')).status()).toBe(200);
  const quiet = await context.newPage();
  await quiet.addInitScript(() => Object.defineProperty(navigator, 'globalPrivacyControl', { value: true }));
  const none = await openStudio(quiet, EN);
  await quiet.getByLabel('Name or text').fill('Ana');
  await quiet.waitForTimeout(500);
  expect(none.filter((x) => x.includes('/count/'))).toEqual([]);
});

test('the home page, the footer and the Pro page lead to it', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.studio-banner')).toHaveAttribute('href', EN);
  await expect(page.locator(`footer a[href="${EN}"]`)).toBeVisible();
  await page.goto('/pro/');
  await expect(page.locator(`main a[href="${EN}"]`)).toBeVisible();
});
