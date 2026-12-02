// Menjalankan server tutor AI + aplikasi (Vite) sekaligus.
//   npm run dev:all   → hanya di laptop (http://localhost:5173)
//   npm run dev:hp    → juga bisa dibuka dari HP di Wi-Fi yang sama (http://<IP-laptop>:5173)
import { spawn } from 'node:child_process';
import { networkInterfaces } from 'node:os';

const host = process.argv.includes('--host');
const run = (args) => spawn(process.execPath, args, { stdio: 'inherit' });

const ai = run(['--env-file-if-exists=server/.env', 'server/ai-server.mjs']);
const web = run(['node_modules/vite/bin/vite.js', ...(host ? ['--host', '0.0.0.0'] : [])]);

if (host) {
  const ips = Object.values(networkInterfaces())
    .flat()
    .filter((n) => n && n.family === 'IPv4' && !n.internal)
    .map((n) => `http://${n.address}:5173`);
  console.log('');
  console.log('Buka dari HP (Wi-Fi yang sama): ' + ips.join('  atau  '));
  console.log('');
}

const stop = () => {
  ai.kill();
  web.kill();
  process.exit(0);
};
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
