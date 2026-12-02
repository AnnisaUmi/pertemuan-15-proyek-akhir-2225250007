/** Tema api, logo, animasi karakter, dan musik latar (nyala/mati). */
import { type Page } from '@playwright/test';
import { expect, test } from './fixtures';

/** WAV 1 detik nada 440 Hz, dibuat saat tes (tidak ada file lagu di proyek). */
function toneWav(): Buffer {
  const rate = 8000, n = rate;
  const buf = Buffer.alloc(44 + n * 2);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVE', 8);
  buf.write('fmt ', 12); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(1, 22);
  buf.writeUInt32LE(rate, 24); buf.writeUInt32LE(rate * 2, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
  buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) buf.writeInt16LE(Math.round(Math.sin((2 * Math.PI * 440 * i) / rate) * 3000), 44 + i * 2);
  return buf;
}

async function start(page: Page, withSong: boolean) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  // tes ini memeriksa ilustrasi orisinal: gambar kustom di public/ilustrasi disimulasikan tidak ada
  await page.route('**/ilustrasi/**', (r) => r.fulfill({ status: 404, contentType: 'text/plain', body: '' }));
  // file lagu asli di public/audio tidak dipakai saat tes: diganti nada buatan, atau 404 untuk kasus "tanpa lagu"
  await page.route('**/audio/musik-latar.mp3', (r) =>
    withSong ? r.fulfill({ status: 200, contentType: 'audio/wav', body: toneWav() }) : r.fulfill({ status: 404, contentType: 'text/plain', body: '' }),
  );
  await page.goto('/');
  await page.getByTestId('pilih-2d').click();
  return errors;
}

test('tanpa file lagu: tombol musik nonaktif dan ada penjelasan', async ({ page }) => {
  const errors = await start(page, false);
  await expect(page.getByRole('img', { name: 'Logo PeluangKu EmpirisTeoretis' })).toBeVisible();
  await expect(page.getByTestId('musik-cepat')).toBeDisabled();
  await page.getByTestId('nav-saya').click();
  await expect(page.getByTestId('musik')).toBeDisabled();
  await expect(page.getByText('Belum ada file lagu')).toBeVisible();
  expect(errors).toEqual([]);
});

test('dengan file lagu: bawaan nyala, bisa dimatikan & dinyalakan lagi, pengaturan tersimpan', async ({ page }) => {
  const errors = await start(page, true);
  const btn = page.getByTestId('musik-cepat');
  await expect(btn).toBeEnabled();
  // bawaan nyala: musik mulai setelah sentuhan pertama (aturan autoplay browser)
  await expect(btn).toHaveAttribute('aria-pressed', 'true');
  await page.mouse.click(5, 400);
  await expect(page.locator('html')).toHaveAttribute('data-music', 'playing');
  await btn.click(); // matikan
  await expect(btn).toHaveAttribute('aria-pressed', 'false');
  await expect(page.locator('html')).toHaveAttribute('data-music', 'off');

  await page.reload();
  await expect(page.getByTestId('musik-cepat')).toHaveAttribute('aria-pressed', 'false'); // tetap mati setelah dibuka ulang
  await page.getByTestId('nav-saya').click();
  await page.getByTestId('musik').check(); // nyalakan lagi dari menu Saya
  await expect(page.locator('html')).toHaveAttribute('data-music', 'playing');
  await expect(page.getByTestId('musik-cepat')).toHaveAttribute('aria-pressed', 'true');
  expect(errors).toEqual([]);
});

test('karakter penyemangat muncul di umpan balik latihan', async ({ page }) => {
  await start(page, false);
  await page.getByTestId('mulai-m2').click();
  while (!(await page.getByTestId('item-m2-i01').isVisible())) {
    while (await page.getByTestId('langkah-berikut').isVisible()) await page.getByTestId('langkah-berikut').click();
    await page.getByTestId('lanjut').click();
  }
  for (const k of ['1', 'swap', '6']) await page.locator(`[data-key="${k}"]`).click();
  await page.getByTestId('periksa').click();
  await expect(page.locator('[data-testid="feedback"] .react')).toHaveCount(1);
  for (let i = 0; i < 4; i++) await page.locator('[data-key="⌫"]').click();
  for (const k of ['3', 'swap', '6']) await page.locator(`[data-key="${k}"]`).click();
  await page.getByTestId('periksa').click();
  await expect(page.getByTestId('feedback')).toContainText('Benar');
  await expect(page.locator('[data-testid="feedback"] .react .tw')).toHaveCount(2); // kilau perayaan
});

test('animasi karakter berjalan dan bisa dimatikan; tema gelap memakai latar biru malam', async ({ page }) => {
  await start(page, false);
  const anim = page.locator('.hero-art .anim').first();
  await expect(anim).toBeVisible();
  expect(await anim.evaluate((el) => getComputedStyle(el).animationName)).not.toBe('none');
  expect(await page.locator('.hero-art .anim').count()).toBe(2); // tiap karakter beranimasi terpisah

  await page.getByTestId('nav-saya').click();
  await page.getByTestId('animasi').uncheck();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
  await page.getByTestId('tema-dark').click();
  await page.getByTestId('nav-belajar').click();
  expect(await page.locator('.hero-art .anim').first().evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(11, 23, 38)');
});
