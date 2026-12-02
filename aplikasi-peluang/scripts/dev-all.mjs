// Menjalankan server tutor AI + aplikasi (Vite) sekaligus: npm run dev:all
import { spawn } from 'node:child_process';
const run = (args) => spawn(process.execPath, args, { stdio: 'inherit' });
const ai = run(['--env-file-if-exists=server/.env', 'server/ai-server.mjs']);
const web = run(['node_modules/vite/bin/vite.js']);
const stop = () => { ai.kill(); web.kill(); process.exit(0); };
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
