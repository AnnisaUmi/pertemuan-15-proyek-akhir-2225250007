import { defineConfig } from '@playwright/test';

// Memakai Chrome yang terpasang (channel 'chrome'), layar seukuran ponsel Android.
export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  use: {
    baseURL: 'http://localhost:4173',
    channel: 'chrome',
    viewport: { width: 393, height: 851 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    locale: 'id-ID',
    screenshot: 'only-on-failure',
  },
  webServer: [
    {
      command: 'npx vite preview --port 4173 --strictPort',
      url: 'http://localhost:4173',
      reuseExistingServer: true,
      timeout: 60_000,
    },
    {
      // server tutor asli, sengaja TANPA API Key saat tes otomatis (tidak memanggil Gemini)
      command: 'node server/ai-server.mjs',
      url: 'http://localhost:8787/api/health',
      reuseExistingServer: true,
      timeout: 30_000,
      env: { GEMINI_API_KEY: '', TUTOR_NO_ENV_FILE: '1', PORT: '8787' },
    },
  ],
});
