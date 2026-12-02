/**
 * Pengujian menyeluruh: semua pelajaran dan semua soal sampai ringkasan,
 * isian desimal/persen, navigasi, lemparan besar, dan layar sempit.
 */
import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { unlockContext } from './fixtures';
import { readFileSync } from 'node:fs';

const bank = JSON.parse(readFileSync('content/items/latihan-sementara.json', 'utf8')).items as {
  id: string;
  type: 'fraction' | 'choice' | 'kind';
  answer: string;
  answerForm?: string;
}[];

let context: BrowserContext;
let page: Page;
const errors: string[] = [];

test.describe.configure({ mode: 'serial' });

test.beforeAll(async ({ browser }) => {
  context = await browser.newContext({
    baseURL: 'http://localhost:4173',
    viewport: { width: 393, height: 851 },
    isMobile: true,
    hasTouch: true,
  });
  await unlockContext(context);
  page = await context.newPage();
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && !m.text().startsWith('Failed to load') && errors.push(m.text()));
  page.on('response', (r) => r.status() >= 400 && errors.push(`${r.status()} ${r.url()}`));
  await page.goto('/');
  await page.getByTestId('pilih-2d').click(); // kali ini mulai dengan Gambar sederhana
});

test.afterAll(() => context.close());
test.afterEach(() => expect(errors, 'error di konsol').toEqual([]));

async function keys(s: string) {
  for (const ch of s) await page.locator(`[data-key="${ch === '/' ? 'swap' : ch}"]`).click();
}

async function answer(id: string) {
  const it = bank.find((b) => b.id === id)!;
  if (it.type === 'kind') await page.getByRole('button', { name: new RegExp(it.answer, 'i') }).click();
  else if (it.type === 'choice') await page.getByRole('radio', { name: new RegExp(`^${it.answer}`) }).click();
  else if (it.answerForm === 'persen') {
    const [n, d] = it.answer.split('/').map(Number);
    await keys(String((n! / d!) * 100));
  } else await keys(it.answer);
  await page.getByTestId('periksa').click();
  await expect(page.getByTestId('feedback')).toContainText('Benar');
  await expect(page.getByTestId('score')).toContainText('3 dari 3');
}

for (const [mod, n] of [['m1', 4], ['m2', 4], ['m3', 4]] as const) {
  test(`pelajaran ${mod}: semua langkah dan ${n} soal sampai ringkasan, skor penuh`, async () => {
    await page.getByTestId('nav-belajar').click();
    await page.getByTestId(`mulai-${mod}`).click();
    let guard = 0;
    while (!(await page.getByTestId('ringkasan').isVisible())) {
      if (++guard > 40) throw new Error('pelajaran tidak berakhir');
      const item = page.locator('[data-testid^="item-"]');
      if (await item.isVisible()) {
        const id = (await item.getAttribute('data-testid'))!.slice(5);
        await answer(id);
      }
      while (await page.getByTestId('langkah-berikut').isVisible()) await page.getByTestId('langkah-berikut').click();
      await expect(page.getByTestId('lanjut')).toBeEnabled();
      await page.getByTestId('lanjut').click();
    }
    await expect(page.getByTestId('skor-total')).toHaveText(String(n * 3));
    await page.getByRole('button', { name: 'Ke Beranda', exact: true }).click();
    await expect(page.getByTestId(`modul-${mod}`)).toContainText(`Skor ${n * 3}/${n * 3}`);
  });
}

test('rapor menunjukkan skor penuh 36/36', async () => {
  await page.getByTestId('nav-saya').click();
  await expect(page.getByTestId('rapor-total')).toHaveText('36');
  await expect(page.getByTestId('rapor')).toContainText('4/4');
});

test('isian desimal dan persen diterima setara; kembali ke pecahan', async () => {
  await page.getByTestId('nav-belajar').click();
  await page.getByTestId('mulai-m2').click(); // sudah selesai → mulai dari awal
  while (!(await page.getByTestId('item-m2-i01').isVisible())) {
    while (await page.getByTestId('langkah-berikut').isVisible()) await page.getByTestId('langkah-berikut').click();
    await page.getByTestId('lanjut').click();
  }
  await page.getByRole('button', { name: 'Ubah ke desimal/persen' }).click();
  await keys('0,4');
  await expect(page.getByTestId('fi-dec')).toHaveText('0,4');
  await page.getByTestId('periksa').click();
  await expect(page.getByTestId('feedback')).toContainText('Coba cek lagi'); // 0,4 ≠ 1/2
  await page.locator('[data-key="⌫"]').click();
  await keys('5');
  await page.getByTestId('periksa').click();
  await expect(page.getByTestId('feedback')).toContainText('Benar'); // 0,5 = 3/6
});

test('Kembali dan Ulangi di pelajaran', async () => {
  await page.getByTestId('kembali').click();
  await expect(page.getByTestId('posisi')).toHaveText('Langkah 6 dari 10');
  await page.getByTestId('kembali').click();
  await expect(page.getByTestId('posisi')).toHaveText('Langkah 5 dari 10');
  await page.getByTestId('langkah-berikut').click();
  await expect(page.locator('.steps li')).toHaveCount(2);
  await page.getByTestId('ulangi').click();
  await expect(page.locator('.steps li')).toHaveCount(1); // langkah diulang dari awal
  await page.getByRole('button', { name: 'Kembali ke beranda' }).click();
  await expect(page.getByTestId('modul-m1')).toBeVisible();
});

test('Lab 2D: 1000× lemparan cepat, ganti kejadian di grafik, hapus hasil', async () => {
  await page.getByTestId('nav-lab').click();
  await page.getByTestId('tab-dadu').click();
  const t0 = Date.now();
  await page.getByTestId('lempar-1000').click();
  await expect(page.getByTestId('tabel-hasil')).toContainText('(1000 lemparan)');
  expect(Date.now() - t0).toBeLessThan(3000);
  const counts = await page.locator('[data-testid="tabel-hasil"] tbody td:nth-child(2)').allInnerTexts();
  expect(counts.reduce((s, c) => s + Number(c), 0)).toBe(1000);
  for (const c of counts) expect(Math.abs(Number(c) - 1000 / 6)).toBeLessThan(60); // wajar untuk n = 1000
  await page.getByRole('button', { name: 'Mata 5' }).click();
  await expect(page.locator('figcaption')).toContainText('muncul mata 5');
  await page.getByRole('button', { name: 'Hapus hasil dan mulai lagi' }).click();
  await expect(page.getByTestId('tabel-hasil')).toContainText('(0 lemparan)');
});

test('layar sempit 320 px: tidak ada geser horizontal di semua layar', async () => {
  await page.setViewportSize({ width: 320, height: 640 });
  const noOverflow = async (where: string) => {
    const w = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(w, where).toBeLessThanOrEqual(320);
  };
  await page.getByTestId('nav-belajar').click();
  await noOverflow('beranda');
  await page.getByTestId('nav-lab').click();
  await page.getByTestId('lempar-10').click();
  await noOverflow('lab');
  await page.getByTestId('nav-saya').click();
  await noOverflow('saya');
  await page.getByTestId('nav-belajar').click();
  await page.getByTestId('mulai-m1').click();
  while (!(await page.locator('[data-testid^="item-"]').isVisible())) {
    while (await page.getByTestId('langkah-berikut').isVisible()) await page.getByTestId('langkah-berikut').click();
    await noOverflow('pelajaran');
    await page.getByTestId('lanjut').click();
  }
  await noOverflow('latihan');
  await page.screenshot({ path: 'tests/e2e/screenshots/08-latihan-320px.png', fullPage: false });
});
