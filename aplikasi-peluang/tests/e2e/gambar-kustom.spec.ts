/** Gambar kustom dari public/ilustrasi/ (diuji dengan PNG buatan, bukan gambar pihak ketiga). */
import { type Page } from '@playwright/test';
import { expect, test } from './fixtures';

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGP4z8DwHwAFAAH/iZk9HQAAAABJRU5ErkJggg==',
  'base64',
);

async function serve(page: Page, files: string[]) {
  await page.route('**/ilustrasi/**', (route) => {
    const name = route.request().url().split('/ilustrasi/')[1]!;
    if (files.includes(name)) return route.fulfill({ status: 200, contentType: 'image/png', body: PNG });
    return route.fulfill({ status: 404, contentType: 'text/plain', body: '' });
  });
}

test('tanpa gambar kustom: ilustrasi orisinal dan logo bawaan tetap dipakai', async ({ page }) => {
  await serve(page, []);
  await page.goto('/');
  await page.getByTestId('pilih-2d').click();
  await expect(page.locator('.hero-art')).toBeVisible();
  await expect(page.locator('.custom')).toHaveCount(0);
});

test('karakter-1..3 + logo: tiap karakter beranimasi terpisah, logo diganti', async ({ page }) => {
  await serve(page, ['karakter-1.png', 'karakter-2.png', 'karakter-3.png', 'logo.png']);
  await page.goto('/');
  await page.getByTestId('pilih-2d').click();
  const chars = page.locator('.hero-pic .pc'); // kartu foto per karakter
  await expect(chars).toHaveCount(3);
  await expect(page.locator('.hero-pic .pc img')).toHaveCount(3);
  const anims = await chars.evaluateAll((els) => els.map((e) => getComputedStyle(e).animationName));
  expect(new Set(anims).size).toBe(3); // gerakan berbeda-beda: lompat, goyang, angguk
  expect(anims.every((a) => a !== 'none')).toBe(true);
  await expect(page.locator('.hero img.custom')).toHaveCount(1); // logo kustom di pojok
  await expect(page.locator('.hero-art')).toHaveCount(0);
  // ketuk karakter → berputar sambil melompat
  await chars.nth(1).dispatchEvent('pointerdown');
  expect(await chars.nth(1).locator('img').evaluate((e) => getComputedStyle(e).animationName)).toContain('spin');

  await page.getByTestId('nav-saya').click();
  await page.getByTestId('animasi').uncheck();
  await page.getByTestId('nav-belajar').click();
  expect(await page.locator('.hero-pic .pc').first().evaluate((e) => getComputedStyle(e).animationName)).toBe('none');
});

test('satu gambar grup: tampil dan mengambang', async ({ page }) => {
  await serve(page, ['karakter.png']);
  await page.goto('/');
  await page.getByTestId('pilih-2d').click();
  const g = page.locator('.hero-pic img.group');
  await expect(g).toHaveCount(1);
  expect(await g.evaluate((e) => getComputedStyle(e).animationName)).not.toBe('none');
});

test('Lab memakai karakter 2 dan Profil memakai karakter 3, bereaksi terhadap lemparan dan ketukan', async ({ page }) => {
  await serve(page, ['karakter-1.png', 'karakter-2.png', 'karakter-3.png', 'karakter-4.png', 'karakter-5.png']);
  await page.goto('/');
  await page.getByTestId('pilih-2d').click();
  const name = (s: string) => s.replace(/^svelte-\w+-/, '');

  await page.getByTestId('nav-lab').click();
  const lab = page.getByTestId('sticker-2');
  await expect(lab.locator('img')).toHaveAttribute('src', /karakter-2\.png$/);
  expect(name(await lab.evaluate((e) => getComputedStyle(e).animationName))).toBe('s-sway');
  await page.getByTestId('lempar-1').click();
  expect(name(await lab.locator('.act').evaluate((e) => getComputedStyle(e).animationName))).toBe('s-jump');
  await page.getByTestId('lempar-100').click();
  expect(name(await lab.locator('.act').evaluate((e) => getComputedStyle(e).animationName))).toBe('s-cheer');
  await expect(page.getByTestId('tabel-hasil')).toContainText('(101 lemparan)'); // simulasi tetap berfungsi

  await page.getByTestId('nav-saya').click();
  const me = page.getByTestId('sticker-3');
  await expect(me.locator('img')).toHaveAttribute('src', /karakter-3\.png$/);
  await me.dispatchEvent('pointerdown');
  expect(name(await me.locator('.act').evaluate((e) => getComputedStyle(e).animationName))).toBe('s-cheer');
  await page.getByTestId('animasi').uncheck();
  expect(await me.evaluate((e) => getComputedStyle(e).animationName)).toBe('none');
});

test('tanpa karakter 2/3: Lab dan Profil tetap normal tanpa kartu karakter', async ({ page }) => {
  await serve(page, ['karakter-1.png']);
  await page.goto('/');
  await page.getByTestId('pilih-2d').click();
  await page.getByTestId('nav-lab').click();
  await expect(page.getByTestId('sticker-2')).toHaveCount(0);
  await page.getByTestId('lempar-10').click();
  await expect(page.getByTestId('tabel-hasil')).toContainText('(10 lemparan)');
  await page.getByTestId('nav-saya').click();
  await expect(page.getByTestId('sticker-3')).toHaveCount(0);
});
