import type { Page } from '@playwright/test';

/** Opens a tool page and waits until its calculator is interactive (Astro drops the `ssr` attribute then). */
export async function open(page: Page, path: string): Promise<void> {
  await page.goto(path);
  await page.locator('astro-island:not([ssr])').first().waitFor({ state: 'attached' });
}
