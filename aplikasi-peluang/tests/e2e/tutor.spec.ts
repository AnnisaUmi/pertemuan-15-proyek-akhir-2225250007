/** Tutor AI di aplikasi. Gemini TIDAK dipanggil di sini: /api/tutor ditiru, kecuali tes jalur nyata di akhir. */
import { expect, test } from './fixtures';
import type { Page, Route } from '@playwright/test';

async function start(page: Page) {
  await page.route('**/ilustrasi/**', (r) => r.fulfill({ status: 404, contentType: 'text/plain', body: '' }));
  await page.goto('/');
  await page.getByTestId('pilih-2d').click();
}

function mockTutor(page: Page, handler: (body: any, route: Route) => Promise<void> | void) {
  return page.route('**/api/tutor', async (route) => handler(JSON.parse(route.request().postData() ?? '{}'), route));
}

const json = (r: Route, status: number, obj: unknown) => r.fulfill({ status, contentType: 'application/json', body: JSON.stringify(obj) });

test('bertanya → jawaban tutor tampil; riwayat & konteks layar terkirim', async ({ page }) => {
  const bodies: any[] = [];
  await mockTutor(page, (b, r) => {
    bodies.push(b);
    return json(r, 200, { reply: '**Peluang empiris** dihitung dari hasil percobaan.\n\n1. Hitung percobaan\n2. Bagi' });
  });
  await start(page);
  await page.getByTestId('tutor-buka').click();
  await expect(page.getByTestId('tutor-panel')).toBeVisible();
  await page.getByTestId('tutor-input').fill('Apa itu peluang empiris?');
  await page.getByTestId('tutor-kirim').click();
  await expect(page.getByTestId('tutor-pesan-model')).toContainText('Peluang empiris');
  await expect(page.locator('[data-testid="tutor-pesan-model"] strong')).toHaveText('Peluang empiris');
  expect(bodies[0].messages).toEqual([{ role: 'user', text: 'Apa itu peluang empiris?' }]);
  expect(bodies[0].context.screen).toContain('Beranda');

  await page.getByTestId('tutor-input').fill('Beri contoh');
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('tutor-pesan-model')).toHaveCount(2);
  expect(bodies[1].messages).toHaveLength(3); // riwayat percakapan ikut terkirim
});

test('jawaban AI berisi HTML tidak dieksekusi (aman dari injeksi)', async ({ page }) => {
  await mockTutor(page, (_b, r) => json(r, 200, { reply: '<img src=x onerror="window.__xss=1">halo' }));
  await start(page);
  await page.getByTestId('tutor-buka').click();
  await page.getByTestId('tutor-input').fill('tes');
  await page.getByTestId('tutor-kirim').click();
  await expect(page.getByTestId('tutor-pesan-model')).toContainText('<img');
  expect(await page.evaluate(() => (window as any).__xss)).toBeUndefined();
});

test('di soal latihan: konteks soal terkirim dan ada saran "beri petunjuk"', async ({ page }) => {
  const bodies: any[] = [];
  await mockTutor(page, (b, r) => {
    bodies.push(b);
    return json(r, 200, { reply: 'Coba cek: berapa kali koin dilempar?' });
  });
  await start(page);
  await page.getByTestId('mulai-m1').click();
  while (!(await page.getByTestId('item-m1-i01').isVisible())) {
    while (await page.getByTestId('langkah-berikut').isVisible()) await page.getByTestId('langkah-berikut').click();
    await page.getByTestId('lanjut').click();
  }
  await page.getByTestId('tutor-buka').click();
  await page.getByTestId('tutor-saran-soal').click();
  await expect(page.getByTestId('tutor-pesan-model')).toContainText('berapa kali');
  expect(bodies[0].context.lesson).toBe('Peluang Empiris');
  expect(bodies[0].context.item).toContain('20 kali');
  await page.getByTestId('tutor-tutup').click();
  await expect(page.getByTestId('item-m1-i01')).toBeVisible(); // latihan tetap utuh
});

const ERRORS = [
  ['QUOTA', 429, 'Kuota'],
  ['NOT_CONFIGURED', 503, 'belum diaktifkan'],
  ['KEY', 502, 'kunci API'],
  ['TIMEOUT', 504, 'terlalu lama'],
  ['RATE_LIMIT', 429, 'terlalu cepat'],
] as const;

for (const [code, status, text] of ERRORS) {
  test(`error ${code} → pesan ramah + tombol Coba lagi`, async ({ page }) => {
    let fail = true;
    await mockTutor(page, (_b, r) => (fail ? json(r, status, { code, error: 'x' }) : json(r, 200, { reply: 'Berhasil setelah dicoba lagi.' })));
    await start(page);
    await page.getByTestId('tutor-buka').click();
    await page.getByTestId('tutor-input').fill('Halo');
    await page.getByTestId('tutor-kirim').click();
    await expect(page.getByTestId('tutor-error')).toContainText(text);
    fail = false;
    await page.getByTestId('tutor-coba-lagi').click();
    await expect(page.getByTestId('tutor-pesan-model')).toContainText('Berhasil');
    await expect(page.getByTestId('tutor-error')).toHaveCount(0);
  });
}

test('offline sungguhan → pesan butuh internet; fitur lain tetap jalan', async ({ page, context }) => {
  await start(page);
  await context.setOffline(true);
  await page.getByTestId('tutor-buka').click();
  await page.getByTestId('tutor-input').fill('Halo');
  await page.getByTestId('tutor-kirim').click();
  await expect(page.getByTestId('tutor-error')).toHaveAttribute('data-code', 'OFFLINE');
  await expect(page.getByTestId('tutor-error')).toContainText('butuh internet');
  await page.getByTestId('tutor-tutup').click();
  await page.getByTestId('nav-lab').click();
  await page.getByTestId('lempar-10').click();
  await expect(page.getByTestId('tabel-hasil')).toContainText('(10 lemparan)'); // simulasi tetap offline
  await context.setOffline(false);
});

test('server tidak bisa dihubungi → pesan jaringan', async ({ page }) => {
  await page.route('**/api/tutor', (r) => r.abort('connectionrefused'));
  await start(page);
  await page.getByTestId('tutor-buka').click();
  await page.getByTestId('tutor-input').fill('Halo');
  await page.getByTestId('tutor-kirim').click();
  await expect(page.getByTestId('tutor-error')).toHaveAttribute('data-code', 'NETWORK');
});

test('sakelar Tutor AI di menu Saya menyembunyikan tombol', async ({ page }) => {
  await start(page);
  await expect(page.getByTestId('tutor-buka')).toBeVisible();
  await page.getByTestId('nav-saya').click();
  await page.getByTestId('tutor-sakelar').uncheck();
  await expect(page.getByTestId('tutor-buka')).toHaveCount(0);
  await page.getByTestId('tutor-sakelar').check();
  await expect(page.getByTestId('tutor-buka')).toBeVisible();
});

test('JALUR NYATA: aplikasi → proxy Vite → server tutor (server/ai-server.mjs)', async ({ page }) => {
  await start(page);
  const health = await page.evaluate(async () => (await fetch('/api/health')).json());
  expect(health.ok).toBe(true);
  await page.getByTestId('tutor-buka').click();
  await page.getByTestId('tutor-input').fill('Apa bedanya peluang empiris dan teoretis?');
  await page.getByTestId('tutor-kirim').click();
  if (health.configured) {
    // API Key terpasang di server: jawaban berasal dari Gemini sungguhan
    await expect(page.getByTestId('tutor-pesan-model')).toBeVisible({ timeout: 30_000 });
  } else {
    // tes otomatis menjalankan server tanpa API Key → pesan "belum diaktifkan"
    await expect(page.getByTestId('tutor-error')).toHaveAttribute('data-code', 'NOT_CONFIGURED');
  }
});
