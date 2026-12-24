import { expect, test } from '@playwright/test';

test.use({ colorScheme: 'dark' });

const background = 'getComputedStyle(document.body).backgroundColor';
const LIGHT = 'rgb(247, 247, 245)';
const DARK = 'rgb(18, 19, 21)';

for (const [path, name, next] of [
  ['/', 'Dark mode', '/guides/'],
  ['/es/', 'Modo oscuro', '/es/guias/'],
] as const) {
  test(`${path} is light even on a dark device, and the switch is remembered`, async ({ page }) => {
    await page.goto(path);
    const toggle = page.getByRole('switch', { name });
    await expect(toggle).toHaveAttribute('aria-checked', 'false');
    expect(await page.evaluate(background)).toBe(LIGHT);

    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    expect(await page.evaluate(background)).toBe(DARK);
    await page.goto(next);
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    expect(await page.evaluate(background)).toBe(DARK);

    // A quote printed from dark mode still comes out in black on white.
    await page.emulateMedia({ media: 'print' });
    expect(await page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--ink')")).toMatch(/^#0{3}(0{3})?$/);
    await page.emulateMedia({ media: 'screen' });

    await toggle.press('Space');
    await expect(toggle).toHaveAttribute('aria-checked', 'false');
    await page.reload();
    expect(await page.evaluate(background)).toBe(LIGHT);
  });
}

test('the header fits on every width', async ({ page }) => {
  await page.goto('/es/');
  // The system font changes with the device: Verdana is wider than the ones of Linux and Android.
  await page.addStyleTag({ content: '.site-header * { font-family: Verdana, "DejaVu Sans", sans-serif !important; }' });
  for (const width of [320, 360, 390, 480, 560, 600, 680, 768]) {
    await page.setViewportSize({ width, height: 700 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), String(width)).toBeLessThanOrEqual(0);
    await expect(page.getByRole('switch')).toBeInViewport({ ratio: 1 });
  }
});
