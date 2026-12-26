// Screenshot of local HTML files: node scripts/shot.mjs a.html b.html (writes a.png, b.png)
import { resolve } from 'node:path';
import { chromium } from '@playwright/test';
const browser = await chromium.launch();
await Promise.all(process.argv.slice(2).map(async (f) => {
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  await page.goto(`file:///${resolve(f).replaceAll('\\', '/')}`);
  await page.screenshot({ path: f.replace(/\.html$/, '.png'), fullPage: true });
}));
await browser.close();
