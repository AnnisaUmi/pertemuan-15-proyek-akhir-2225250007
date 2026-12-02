/**
 * Fixture bersama: lewati layar kunci di tes yang tidak menguji kunci itu sendiri
 * (menandai sesi sebagai sudah dibuka, sama seperti setelah PIN benar dimasukkan).
 * Layar kunci diuji terpisah di kunci.spec.ts TANPA jalan pintas ini.
 */
import { test as base, type BrowserContext } from '@playwright/test';

export const UNLOCK_SCRIPT = () => sessionStorage.setItem('peluangku-unlocked', '1');

export async function unlockContext(context: BrowserContext) {
  await context.addInitScript(UNLOCK_SCRIPT);
}

export const test = base.extend({
  page: async ({ page }, use) => {
    await page.addInitScript(UNLOCK_SCRIPT);
    await use(page);
  },
});
export { expect } from '@playwright/test';
