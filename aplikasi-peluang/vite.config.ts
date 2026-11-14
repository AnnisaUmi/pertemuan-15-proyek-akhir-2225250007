import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// base './' agar aset bisa dimuat dari file:// di WebView Capacitor (offline penuh, NFR-01)
export default defineConfig({
  base: './',
  plugins: [svelte()],
  build: { target: 'es2020', chunkSizeWarningLimit: 800 },
  test: { include: ['tests/unit/**/*.test.ts'], environment: 'node' },
});
