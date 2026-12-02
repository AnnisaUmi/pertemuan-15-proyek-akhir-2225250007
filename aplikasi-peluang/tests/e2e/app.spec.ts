import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { unlockContext } from './fixtures';

// Satu halaman dipakai bersama agar IndexedDB (progres, skor, pengaturan) terbawa antar-tes,
// seperti siswa yang memakai aplikasi yang sama berulang kali.
let context: BrowserContext;
let page: Page;
let errors: string[] = [];

const SHOTS = 'tests/e2e/screenshots';

/** Gagal jika ada error JavaScript di konsol. */
function watchErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) errors.push(m.text());
  });
  page.on('response', (r) => {
    if (r.status() >= 400) errors.push(`${r.status()} ${r.url()}`);
  });
  return errors;
}

async function tapKeys(page: Page, s: string) {
  for (const ch of s) {
    if (ch === '/') await page.locator('[data-key="swap"]').click();
    else await page.locator(`[data-key="${ch}"]`).click();
  }
}

async function clearFraction(page: Page) {
  for (let i = 0; i < 10; i++) await page.locator('[data-key="⌫"]').click();
}

test.describe.configure({ mode: 'serial' });

test.beforeAll(async ({ browser }) => {
  context = await browser.newContext({
    baseURL: 'http://localhost:4173',
    viewport: { width: 393, height: 851 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    locale: 'id-ID',
  });
  await unlockContext(context);
  page = await context.newPage();
  errors = watchErrors(page);
});

test.afterAll(async () => {
  await context.close();
});

test.afterEach(() => {
  expect(errors, 'error JavaScript di konsol').toEqual([]);
});

test('onboarding → pilih 3D → beranda menampilkan 3 modul', async () => {
  await page.goto('/');
  await expect(page.getByTestId('pilih-3d')).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/01-onboarding.png` });
  await page.getByTestId('pilih-3d').click();
  await expect(page.getByTestId('modul-m1')).toBeVisible();
  await expect(page.getByTestId('modul-m2')).toBeVisible();
  await expect(page.getByTestId('modul-m3')).toBeVisible();
  await page.screenshot({ path: `${SHOTS}/02-beranda.png`, fullPage: true });
});

test('Modul 1: materi, simulasi 3D, rumus, cara bertahap, latihan + umpan balik + skor', async () => {
  await page.goto('/');
  await page.getByTestId('mulai-m1').click();
  await expect(page.getByTestId('posisi')).toHaveText('Langkah 1 dari 9');

  // segmen 2: simulasi koin 3D
  await page.getByTestId('lanjut').click();
  await expect(page.getByTestId('sim-koin')).toBeVisible();
  await expect(page.locator('[data-testid="sim-koin"] canvas')).toBeVisible();
  await page.getByTestId('lempar-1').click();
  await expect(page.getByTestId('tabel-hasil')).toContainText('(1 lemparan)');
  await page.getByTestId('lempar-10').click();
  await expect(page.getByTestId('tabel-hasil')).toContainText('(11 lemparan)');
  await page.screenshot({ path: `${SHOTS}/03-simulasi-koin-3d.png`, fullPage: true });

  // segmen 3–4: contoh tabel lalu rumus
  await page.getByTestId('lanjut').click();
  await expect(page.getByText('Hasil 10 kali lemparan koin')).toBeVisible();
  await page.getByTestId('lanjut').click();
  await expect(page.getByTestId('formula')).toBeVisible();
  await page.getByRole('button', { name: 'Masukkan angkanya' }).click();
  await expect(page.getByTestId('formula-example')).toContainText('6');
  await expect(page.getByTestId('formula-example')).toContainText('0,6');

  // segmen 5: cara, langkah muncul satu per satu; Lanjut terkunci sampai semua langkah terbuka
  await page.getByTestId('lanjut').click();
  await expect(page.getByTestId('lanjut')).toBeDisabled();
  for (let i = 0; i < 3; i++) await page.getByTestId('langkah-berikut').click();
  await expect(page.getByTestId('lanjut')).toBeEnabled();

  // segmen 6: latihan m1-i01 (kunci 9/20)
  await page.getByTestId('lanjut').click();
  await expect(page.getByTestId('item-m1-i01')).toBeVisible();
  await expect(page.getByTestId('lanjut')).toBeDisabled();

  await page.getByTestId('periksa').click();
  await expect(page.getByTestId('feedback')).toContainText('Isi pembilang');

  await tapKeys(page, '20/9');
  await expect(page.getByTestId('fi-num')).toHaveText('20');
  await expect(page.getByTestId('fi-den')).toHaveText('9');
  await page.getByTestId('periksa').click();
  await expect(page.getByTestId('feedback')).toContainText('Peluang selalu antara 0 dan 1');

  await clearFraction(page);
  await tapKeys(page, '11/20');
  await page.getByTestId('periksa').click();
  await expect(page.getByTestId('feedback')).toContainText('kejadian yang lain');

  await page.getByTestId('petunjuk').click();
  await expect(page.getByTestId('hint-1')).toBeVisible();

  await clearFraction(page);
  await tapKeys(page, '9/20');
  await page.getByTestId('periksa').click();
  await expect(page.getByTestId('feedback')).toContainText('Benar');
  await expect(page.getByTestId('score')).toContainText('2');
  await page.getByTestId('pembahasan').click();
  await expect(page.getByTestId('solution')).toContainText('9/20');
  await page.screenshot({ path: `${SHOTS}/04-latihan-benar.png`, fullPage: true });
  await expect(page.getByTestId('lanjut')).toBeEnabled();
});

test('latihan: pembahasan hanya terbuka setelah 2 percobaan + 3 petunjuk, skor 0', async () => {
  await page.goto('/');
  await page.getByTestId('mulai-m2').click();
  // lompat ke latihan pertama Modul 2 (segmen 7)
  while (!(await page.getByTestId('item-m2-i01').isVisible())) {
    if (await page.getByTestId('langkah-berikut').isVisible()) await page.getByTestId('langkah-berikut').click();
    else await page.getByTestId('lanjut').click();
  }
  await tapKeys(page, '1/6');
  await page.getByTestId('periksa').click();
  await expect(page.getByTestId('feedback')).toContainText('pembilangnya');
  await page.getByTestId('periksa').click();
  await expect(page.getByTestId('pembahasan')).toHaveCount(0);
  for (let i = 0; i < 3; i++) await page.getByTestId('petunjuk').click();
  await expect(page.getByTestId('hint-3')).toBeVisible();
  await page.getByTestId('pembahasan').click();
  await expect(page.getByTestId('solution')).toContainText('3/6');
  await expect(page.getByTestId('score')).toContainText('0');
});

test('soal jenis peluang dan pilihan ganda (Modul 3)', async () => {
  await page.goto('/');
  await page.getByTestId('mulai-m3').click();
  await page.getByRole('button', { name: /Ya/ }).first().click();
  await expect(page.getByText('Pakai peluang empiris')).toBeVisible();
  while (!(await page.getByTestId('item-m3-i01').isVisible())) {
    if (await page.getByTestId('langkah-berikut').isVisible()) await page.getByTestId('langkah-berikut').click();
    else await page.getByTestId('lanjut').click();
  }
  await page.getByRole('button', { name: /Teoretis/ }).click();
  await page.getByTestId('periksa').click();
  await expect(page.getByTestId('feedback')).toContainText('jenis peluangnya');
  await page.getByRole('button', { name: /Empiris/ }).click();
  await page.getByTestId('periksa').click();
  await expect(page.getByTestId('feedback')).toContainText('Benar');
  await page.getByTestId('lanjut').click();

  await expect(page.getByTestId('item-m3-i02')).toBeVisible();
  await page.getByRole('radio', { name: /300 kali/ }).click();
  await page.getByTestId('periksa').click();
  await expect(page.getByTestId('feedback')).toContainText('setengah');
  await page.getByRole('radio', { name: /100 kali/ }).click();
  await page.getByTestId('periksa').click();
  await expect(page.getByTestId('feedback')).toContainText('Benar');
});

test('Lab: dadu 100×, tabel menjumlah 100, grafik, prediksi', async () => {
  await page.goto('/');
  await page.getByTestId('nav-lab').click();
  await page.getByTestId('tab-dadu').click();
  await page.getByTestId('lempar-100').click();
  const table = page.getByTestId('tabel-hasil');
  await expect(table).toContainText('(100 lemparan)');
  const counts = await table.locator('tbody tr td:nth-child(2)').allInnerTexts();
  expect(counts).toHaveLength(6);
  expect(counts.reduce((s, c) => s + Number(c), 0)).toBe(100);
  await expect(page.locator('figure.chart svg polyline')).toHaveCount(1);
  await expect(table).toContainText('1/6');

  await page.getByTestId('lempar-prediksi').click();
  await expect(page.getByTestId('hasil-prediksi')).toContainText('Tebakanmu');
  await expect(table).toContainText('(120 lemparan)');
  await page.screenshot({ path: `${SHOTS}/05-lab-dadu.png`, fullPage: true });
});

test('Saya: rapor, tema gelap, mode ringan 2D, data tersimpan setelah reload', async () => {
  await page.goto('/');
  await page.getByTestId('nav-saya').click();
  await expect(page.getByTestId('rapor-total')).not.toHaveText('0'); // skor dari tes sebelumnya tersimpan
  await page.getByTestId('tema-dark').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByTestId('mode-ringan').click();
  await page.screenshot({ path: `${SHOTS}/06-saya-gelap.png`, fullPage: true });

  await page.reload();
  await expect(page.getByTestId('modul-m1')).toBeVisible(); // onboarding tidak muncul lagi
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByTestId('nav-lab').click();
  await expect(page.locator('[data-testid="sim-koin"] canvas')).toHaveCount(0);
  await expect(page.locator('[data-testid="sim-koin"] svg').first()).toBeVisible();
  await page.getByTestId('lempar-1').click();
  await expect(page.getByTestId('tabel-hasil')).toContainText('(1 lemparan)');
  await page.screenshot({ path: `${SHOTS}/07-lab-2d-gelap.png`, fullPage: true });

  // lanjut dari posisi terakhir (NFR-10)
  await page.getByTestId('nav-belajar').click();
  await expect(page.getByTestId('mulai-m1')).toHaveText('Lanjutkan');

  await page.getByTestId('nav-saya').click();
  await page.getByTestId('hapus-progres').click();
  await page.getByTestId('ya-hapus').click();
  await expect(page.getByTestId('rapor-total')).toHaveText('0');
});
