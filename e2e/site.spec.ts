import { expect, test } from '@playwright/test';

test.describe('sans JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('la page est lisible tout de suite, détails des projets compris', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.loader')).toBeHidden();
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.locator('#kelp-details')).toBeVisible();
  });
});

test('si le script ne se charge pas, l’entrée se retire toute seule', async ({ page }) => {
  await page.route('**/assets/*.js', (r) => r.abort());
  await page.goto('/');
  await expect(page.locator('.loader')).toBeHidden({ timeout: 8000 });
  await expect(page.locator('.hero-title')).toHaveCSS('opacity', '1');
});

test('un lien direct mène au projet sans passer par l’entrée', async ({ page }) => {
  await page.goto('/#kelp');
  await expect(page.locator('.loader')).toHaveCount(0);
  await expect(page.locator('#kelp')).toBeInViewport();
});

test('l’entrée retient le clavier, puis Échap la passe', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('main')).toHaveAttribute('inert', '');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'passer' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.locator('.loader')).toHaveCount(0);
  await expect(page.locator('main')).not.toHaveAttribute('inert');
  await expect(page.locator('#menu')).toHaveAttribute('inert');
});

test('le bouton pause fige vraiment une scène, et le choix survit au rechargement', async ({ page }) => {
  await page.goto('/#kelp');
  const canvas = page.locator('#kelp canvas');
  await expect(page.locator('#kelp .stage')).toHaveClass(/is-live/);
  const image = () => canvas.evaluate((c: HTMLCanvasElement) => c.toDataURL());
  const moving = await image();
  await expect.poll(image).not.toBe(moving);
  await page.getByRole('button', { name: 'mettre les animations en pause' }).click();
  await page.waitForTimeout(200);
  const still = await image();
  await page.waitForTimeout(500);
  expect(await image()).toBe(still);
  await page.reload();
  await expect(page.getByRole('button', { name: 'relancer les animations' })).toBeVisible();
});

test('le CV est servi, et rien ne déborde sur un petit téléphone', async ({ page, request }) => {
  const cv = await request.get('/cv-alexandre-guedes.pdf');
  expect(cv.headers()['content-type']).toContain('pdf');
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto('/#contact');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
});
