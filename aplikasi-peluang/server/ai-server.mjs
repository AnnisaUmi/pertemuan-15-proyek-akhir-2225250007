/**
 * Server Tutor AI PeluangKu — perantara aman ke Gemini API (Google AI Studio).
 *
 * Kenapa perlu server? API Key TIDAK BOLEH ditanam di frontend/APK (siapa pun bisa membongkarnya).
 * Aplikasi hanya memanggil server ini (POST /api/tutor); server yang memegang GEMINI_API_KEY.
 *
 * Konfigurasi (environment variable / file server/.env):
 *   GEMINI_API_KEY   wajib  — kunci dari https://aistudio.google.com/apikey
 *   GEMINI_MODEL     opsional (bawaan: gemini-2.5-flash) — nama model yang tersedia di AI Studio
 *   PORT             opsional (bawaan: 8787)
 *   ALLOWED_ORIGINS  opsional — asal aplikasi yang boleh memanggil, dipisah koma
 *
 * Jalankan: npm run ai-server   (Node 22+, tanpa paket tambahan)
 */
import http from 'node:http';
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '..');

const DEFAULT_ORIGINS = [
  'http://localhost:5173',
  'http://localhost:4173',
  'http://127.0.0.1:5173',
  'capacitor://localhost', // APK Capacitor (iOS-style scheme)
  'https://localhost', // APK Capacitor Android
  'http://localhost',
];

export const LIMITS = {
  bodyBytes: 16_000,
  messages: 12,
  messageChars: 800,
  contextChars: 600,
  perMinute: 15,
};

/* ---------------- materi aplikasi → instruksi sistem ---------------- */

function loadLessons() {
  const dir = path.join(ROOT, 'content', 'lessons');
  try {
    return readdirSync(dir)
      .filter((f) => f.endsWith('.json'))
      .sort()
      .map((f) => JSON.parse(readFileSync(path.join(dir, f), 'utf8')));
  } catch {
    return [];
  }
}

function plain(s = '') {
  return String(s).replace(/\*\*(.+?)\*\*/g, '$1').replace(/\s+/g, ' ').trim();
}

export function buildSystemInstruction(lessons = loadLessons()) {
  const materi = lessons
    .map((l) => {
      const parts = l.segments
        .filter((s) => s.phase !== 'latihan')
        .map((s) => [s.title, s.body, ...(s.steps ?? [])].filter(Boolean).map(plain).join(' '))
        .join(' | ');
      return `- ${l.title}: ${parts}`;
    })
    .join('\n');

  return `Kamu adalah "Kak Tutor", tutor matematika di aplikasi PeluangKu EmpirisTeoretis untuk siswa SMP kelas VIII–IX di Indonesia.

TUGAS
- Bantu siswa memahami PELUANG EMPIRIS dan PELUANG TEORETIS sesuai materi aplikasi di bawah.
- Beri penjelasan konsep, petunjuk langkah demi langkah, dan contoh soal yang sejenis.
- Saat siswa bertanya soal latihan, JANGAN langsung memberi jawaban akhir. Mulai dengan pertanyaan pemantik atau petunjuk 1 langkah, lalu minta siswa mencoba. Beri jawaban lengkap hanya jika siswa sudah mencoba dan memintanya lagi.
- Selalu ajak siswa mengecek: "Apakah ada data hasil percobaan?" → empiris; "Hanya ada semua kemungkinan?" → teoretis.
- Ingatkan bahwa peluang selalu antara 0 dan 1.

GAYA BAHASA
- Bahasa Indonesia sederhana setara SMP, ramah, menyemangati, tidak menghakimi. Sapa dengan "kamu".
- Jawaban singkat: maksimal sekitar 120 kata, kalimat pendek, pakai daftar bernomor untuk langkah.
- Tulis pecahan sebagai a/b (contoh 6/10), desimal dengan koma (0,6). Jangan memakai LaTeX.
- Pakai istilah baku: peluang empiris, peluang teoretis, ruang sampel, titik sampel, kejadian, frekuensi relatif, percobaan.

BATASAN
- Hanya bahas matematika, terutama peluang. Jika ditanya topik lain, tolak dengan sopan dan arahkan kembali ke materi peluang.
- Jangan meminta atau menyimpan data pribadi (nama lengkap, alamat, nomor HP). Jika siswa menuliskannya, ingatkan untuk tidak membagikan data pribadi.
- Jika siswa bertanya jawaban soal PRETEST atau POSTTEST/ujian, jangan berikan jawabannya; katakan tes harus dikerjakan sendiri.
- Jika tidak yakin, katakan terus terang dan sarankan bertanya kepada guru.
- Konten harus aman dan pantas untuk anak.

MATERI APLIKASI
${materi || '- (materi tidak terbaca)'}`;
}

/* ---------------- validasi ---------------- */

export function validateBody(body) {
  if (!body || typeof body !== 'object') return 'Format permintaan tidak valid.';
  const { messages, context } = body;
  if (!Array.isArray(messages) || messages.length === 0) return 'Pesan kosong.';
  if (messages.length > LIMITS.messages) return 'Percakapan terlalu panjang.';
  for (const m of messages) {
    if (!m || (m.role !== 'user' && m.role !== 'model')) return 'Peran pesan tidak valid.';
    if (typeof m.text !== 'string' || !m.text.trim()) return 'Isi pesan kosong.';
    if (m.text.length > LIMITS.messageChars) return `Pesan terlalu panjang (maksimal ${LIMITS.messageChars} karakter).`;
  }
  if (messages[messages.length - 1].role !== 'user') return 'Pesan terakhir harus dari siswa.';
  if (context !== undefined) {
    if (typeof context !== 'object' || context === null) return 'Konteks tidak valid.';
    for (const v of Object.values(context)) {
      if (typeof v !== 'string' || v.length > LIMITS.contextChars) return 'Konteks tidak valid.';
    }
  }
  return null;
}

function contextText(ctx = {}) {
  const lines = [];
  if (ctx.screen) lines.push(`Siswa sedang di layar: ${ctx.screen}.`);
  if (ctx.lesson) lines.push(`Pelajaran yang dibuka: ${ctx.lesson}.`);
  if (ctx.item) lines.push(`Soal latihan yang sedang dikerjakan: "${plain(ctx.item)}". Beri petunjuk, jangan langsung jawaban akhir.`);
  return lines.join(' ');
}

/* ---------------- panggilan Gemini ---------------- */

export class TutorError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export async function callGemini({ apiKey, model, base, timeoutMs, system, messages, context }) {
  const ctx = contextText(context);
  const contents = messages.map((m, i) => ({
    role: m.role,
    parts: [{ text: i === messages.length - 1 && ctx ? `${ctx}\n\nPertanyaan siswa: ${m.text}` : m.text }],
  }));
  const url = `${base}/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  let res;
  try {
    res = await fetch(url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: system }] },
        contents,
        generationConfig: { temperature: 0.4, maxOutputTokens: 700 },
      }),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (e) {
    if (e?.name === 'TimeoutError' || e?.name === 'AbortError') throw new TutorError(504, 'TIMEOUT', 'Gemini terlalu lama menjawab.');
    throw new TutorError(503, 'UNAVAILABLE', 'Server tidak bisa menghubungi Gemini.');
  }

  let data = null;
  try {
    data = await res.json();
  } catch {
    /* badan respons bukan JSON */
  }

  if (!res.ok) {
    const status = data?.error?.status ?? '';
    const reason = JSON.stringify(data?.error?.details ?? '');
    if (res.status === 429 || status === 'RESOURCE_EXHAUSTED') throw new TutorError(429, 'QUOTA', 'Kuota Gemini habis.');
    if (res.status === 401 || res.status === 403 || reason.includes('API_KEY_INVALID') || status === 'PERMISSION_DENIED')
      throw new TutorError(502, 'KEY', 'API Key Gemini tidak valid atau tidak punya izin.');
    if (res.status === 404) throw new TutorError(502, 'MODEL', `Model "${model}" tidak ditemukan.`);
    if (res.status >= 500) throw new TutorError(503, 'UNAVAILABLE', 'Layanan Gemini sedang bermasalah.');
    throw new TutorError(502, 'UPSTREAM', 'Permintaan ke Gemini ditolak.');
  }

  const cand = data?.candidates?.[0];
  const text = (cand?.content?.parts ?? []).map((p) => p.text ?? '').join('').trim();
  if (!text) {
    if (data?.promptFeedback?.blockReason || cand?.finishReason === 'SAFETY') throw new TutorError(422, 'BLOCKED', 'Pertanyaan tidak bisa dijawab.');
    throw new TutorError(502, 'EMPTY', 'Gemini tidak memberi jawaban.');
  }
  return text;
}

/* ---------------- API Key dari server/.env (tanpa restart) ---------------- */

const ENV_FILE = path.join(HERE, '.env');

/** Baca GEMINI_API_KEY (dan GEMINI_MODEL) dari server/.env. Dipakai selama key belum terpasang,
    sehingga key yang baru disimpan langsung aktif tanpa menyalakan ulang server. */
export function readEnvFile(file = ENV_FILE) {
  try {
    const out = {};
    for (const line of readFileSync(file, 'utf8').split(/\r?\n/)) {
      const m = /^\s*(GEMINI_API_KEY|GEMINI_MODEL)\s*=\s*(.*?)\s*$/.exec(line);
      if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, '');
    }
    return out;
  } catch {
    return {};
  }
}

/* ---------------- server HTTP ---------------- */

export function createTutorServer(opts = {}) {
  let apiKey = opts.apiKey ?? process.env.GEMINI_API_KEY ?? '';
  let model = opts.model ?? process.env.GEMINI_MODEL ?? 'gemini-2.5-flash';
  // Baca ulang server/.env selama key kosong — kecuali key diberikan lewat opsi, atau tes otomatis
  // sengaja menjalankan server tanpa key (TUTOR_NO_ENV_FILE=1).
  const watchEnvFile = opts.apiKey === undefined && !process.env.GEMINI_API_KEY && process.env.TUTOR_NO_ENV_FILE !== '1';
  const refreshKey = () => {
    if (apiKey || !watchEnvFile) return;
    const env = readEnvFile(opts.envFile);
    if (env.GEMINI_API_KEY) {
      apiKey = env.GEMINI_API_KEY;
      if (env.GEMINI_MODEL && opts.model === undefined) model = env.GEMINI_MODEL;
      console.log(`[tutor] API Key dari server/.env terpasang (model: ${model}). Tutor AI aktif.`);
    }
  };
  const base = (opts.base ?? process.env.GEMINI_API_BASE ?? 'https://generativelanguage.googleapis.com').replace(/\/$/, '');
  const timeoutMs = opts.timeoutMs ?? 20_000;
  const perMinute = opts.perMinute ?? LIMITS.perMinute;
  const origins = new Set(
    (opts.origins ?? (process.env.ALLOWED_ORIGINS ? process.env.ALLOWED_ORIGINS.split(',') : DEFAULT_ORIGINS)).map((o) => o.trim()).filter(Boolean),
  );
  const system = opts.system ?? buildSystemInstruction();
  const hits = new Map(); // ip → [waktu permintaan]

  function send(res, status, obj, origin) {
    const headers = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', vary: 'Origin' };
    if (origin && origins.has(origin)) {
      headers['access-control-allow-origin'] = origin;
      headers['access-control-allow-methods'] = 'POST, GET, OPTIONS';
      headers['access-control-allow-headers'] = 'content-type';
    }
    res.writeHead(status, headers);
    res.end(JSON.stringify(obj));
  }

  function rateLimited(ip) {
    const now = Date.now();
    const list = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
    list.push(now);
    hits.set(ip, list);
    return list.length > perMinute;
  }

  return http.createServer(async (req, res) => {
    const origin = req.headers.origin;
    const url = new URL(req.url ?? '/', 'http://x');

    if (origin && !origins.has(origin)) return send(res, 403, { code: 'ORIGIN', error: 'Asal aplikasi tidak diizinkan.' });
    if (req.method === 'OPTIONS') return send(res, 204, {}, origin);

    refreshKey();
    if (req.method === 'GET' && url.pathname === '/api/health') {
      return send(res, 200, { ok: true, configured: Boolean(apiKey), model }, origin);
    }
    if (url.pathname !== '/api/tutor') return send(res, 404, { code: 'NOT_FOUND', error: 'Tidak ditemukan.' }, origin);
    if (req.method !== 'POST') return send(res, 405, { code: 'METHOD', error: 'Gunakan POST.' }, origin);

    const ip = req.socket.remoteAddress ?? 'unknown';
    if (rateLimited(ip)) return send(res, 429, { code: 'RATE_LIMIT', error: 'Terlalu banyak pertanyaan dalam 1 menit.' }, origin);
    if (!apiKey) return send(res, 503, { code: 'NOT_CONFIGURED', error: 'GEMINI_API_KEY belum diatur di server.' }, origin);

    let raw = '';
    let size = 0;
    try {
      for await (const chunk of req) {
        size += chunk.length;
        if (size > LIMITS.bodyBytes) return send(res, 413, { code: 'TOO_LARGE', error: 'Permintaan terlalu besar.' }, origin);
        raw += chunk;
      }
    } catch {
      return send(res, 400, { code: 'BAD_REQUEST', error: 'Permintaan rusak.' }, origin);
    }

    let body;
    try {
      body = JSON.parse(raw);
    } catch {
      return send(res, 400, { code: 'BAD_REQUEST', error: 'Format JSON tidak valid.' }, origin);
    }
    const invalid = validateBody(body);
    if (invalid) return send(res, 400, { code: 'BAD_REQUEST', error: invalid }, origin);

    try {
      const reply = await callGemini({ apiKey, model, base, timeoutMs, system, messages: body.messages, context: body.context });
      return send(res, 200, { reply }, origin);
    } catch (e) {
      if (e instanceof TutorError) {
        // log tanpa isi pesan siswa dan tanpa API Key (privasi)
        console.warn(`[tutor] ${e.code} (${e.status})`);
        return send(res, e.status, { code: e.code, error: e.message }, origin);
      }
      console.error('[tutor] galat tak terduga');
      return send(res, 500, { code: 'INTERNAL', error: 'Terjadi kesalahan di server.' }, origin);
    }
  });
}

/* dijalankan langsung: node server/ai-server.mjs */
if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const port = Number(process.env.PORT ?? 8787);
  const server = createTutorServer();
  server.listen(port, () => {
    const configured = Boolean(process.env.GEMINI_API_KEY);
    console.log(`Server Tutor AI berjalan di http://localhost:${port}`);
    console.log(`Model: ${process.env.GEMINI_MODEL ?? 'gemini-2.5-flash'} | API Key: ${configured ? 'terpasang' : 'BELUM diatur (isi server/.env)'}`);
  });
}
