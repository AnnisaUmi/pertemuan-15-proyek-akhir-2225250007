import { defineConfig, loadEnv, type Plugin } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

// Server tutor AI (server/ai-server.mjs) memegang API Key; frontend hanya memanggil /api.
// Saat pengembangan, Vite meneruskan /api ke server tutor di localhost:8787.
const aiProxy = { '/api': { target: 'http://localhost:8787', changeOrigin: false } };

/** Izinkan aplikasi menghubungi server tutor (CSP connect-src). Alamat diambil dari VITE_AI_URL. */
function aiCsp(aiUrl: string): Plugin {
  let origin = '';
  try {
    origin = aiUrl ? new URL(aiUrl).origin : '';
  } catch {
    origin = '';
  }
  return {
    name: 'ai-csp',
    transformIndexHtml: (html) => html.replace('%AI_ORIGIN%', origin),
  };
}

// base './' agar aset bisa dimuat dari file:// di WebView Capacitor (offline penuh, NFR-01)
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  return {
    base: './',
    plugins: [svelte(), aiCsp(env.VITE_AI_URL ?? '')],
    server: { proxy: aiProxy },
    preview: { proxy: aiProxy },
    build: { target: 'es2020', chunkSizeWarningLimit: 800 },
    test: { include: ['tests/unit/**/*.test.ts'], environment: 'node' },
  };
});
