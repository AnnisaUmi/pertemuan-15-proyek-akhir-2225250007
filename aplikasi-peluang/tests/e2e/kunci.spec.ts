/**
 * Layar kunci PIN — diuji TANPA fixture jalan pintas.
 * PIN asli TIDAK ditulis di repositori: tes yang butuh PIN membacanya dari variabel lingkungan APP_PIN
 * (contoh di PowerShell:  $env:APP_PIN="xxxxxx"; npm run test:e2e). Tanpa APP_PIN, tes itu dilewati.
 */
import { expect, test, type Page } from '@playwright/test';

const PIN = process.env.APP_PIN ?? '';
const needPin = () => test.skip(!PIN, 'APP_PIN belum diatur');

async function typePin(page: Page, pin: string) {
  for (const d of pin) await page.locator(`[data-pin="${d}"]`).click();
}

test('aplikasi terkunci saat dibuka; PIN salah ditolak; PIN benar (setelah koreksi ⌫) membuka aplikasi', async ({ page }) => {
  needPin();
  await page.goto('/');
  await expect(page.getByTestId('lockscreen')).toBeVisible();
  await expect(page.getByTestId('pilih-3d')).toHaveCount(0); // layar lain belum bisa diakses
  await expect(page.getByTestId('nav-belajar')).toHaveCount(0);

  await typePin(page, '123456');
  await expect(page.getByTestId('pin-pesan')).toContainText('PIN salah');
  await expect(page.getByTestId('lockscreen')).toBeVisible();

  await typePin(page, PIN.slice(0, 4));
  await typePin(page, '9'); // angka keliru (baru 5 angka, belum diperiksa)…
  await page.locator('[data-pin="⌫"]').click(); // …dihapus
  await typePin(page, PIN.slice(4)); // lalu dua angka terakhir yang benar
  await expect(page.getByTestId('lockscreen')).toHaveCount(0);
  await expect(page.getByTestId('pilih-3d')).toBeVisible(); // lanjut ke layar pembuka
});

test('PIN benar lewat papan angka membuka aplikasi', async ({ page }) => {
  needPin();
  await page.goto('/');
  await typePin(page, PIN);
  await expect(page.getByTestId('lockscreen')).toHaveCount(0);
  await expect(page.getByTestId('pilih-3d')).toBeVisible(); // lanjut ke layar pembuka
});

test('keyboard laptop juga bisa dipakai untuk PIN', async ({ page }) => {
  needPin();
  await page.goto('/');
  await expect(page.getByTestId('lockscreen')).toBeVisible();
  await page.keyboard.type(PIN);
  await expect(page.getByTestId('lockscreen')).toHaveCount(0);
});

test('5 kali salah → harus menunggu sebelum mencoba lagi', async ({ page }) => {
  await page.goto('/');
  for (let i = 0; i < 5; i++) await typePin(page, '000000');
  await expect(page.getByTestId('pin-pesan')).toContainText('detik');
  await expect(page.locator('[data-pin="3"]')).toBeDisabled();
});

test('membuka aplikasi lagi (sesi baru) → terkunci lagi', async ({ browser }) => {
  needPin();
  const c1 = await browser.newContext();
  const p1 = await c1.newPage();
  await p1.goto('http://localhost:4173/');
  await expect(p1.getByTestId('lockscreen')).toBeVisible();
  await p1.keyboard.type(PIN);
  await expect(p1.getByTestId('lockscreen')).toHaveCount(0);
  await c1.close();
  const c2 = await browser.newContext();
  const p2 = await c2.newPage();
  await p2.goto('http://localhost:4173/');
  await expect(p2.getByTestId('lockscreen')).toBeVisible();
  await c2.close();
});

test('PIN tidak tersimpan sebagai teks biasa di kode aplikasi', async ({ page }) => {
  needPin();
  const sources: string[] = [];
  page.on('response', async (r) => {
    if (r.url().endsWith('.js')) sources.push(await r.text().catch(() => ''));
  });
  await page.goto('/');
  await page.waitForLoadState('networkidle');
  expect(sources.length).toBeGreaterThan(0);
  expect(sources.join('\n')).not.toContain(PIN);
});
