/**
 * Klien Tutor AI. TIDAK memegang API Key: hanya memanggil server tutor (server/ai-server.mjs)
 * di VITE_AI_URL (bawaan '/api', diteruskan Vite ke localhost:8787 saat pengembangan).
 * Percakapan hanya disimpan di memori (tidak ke IndexedDB) demi privasi siswa.
 */
export type ChatRole = 'user' | 'model';
export interface ChatMessage {
  role: ChatRole;
  text: string;
}

export type TutorErrorCode =
  | 'OFFLINE' | 'NETWORK' | 'TIMEOUT' | 'QUOTA' | 'RATE_LIMIT' | 'NOT_CONFIGURED'
  | 'KEY' | 'MODEL' | 'BLOCKED' | 'UNAVAILABLE' | 'BAD_REQUEST' | 'UNKNOWN';

export const TUTOR_ERROR_TEXT: Record<TutorErrorCode, string> = {
  OFFLINE: 'Kamu sedang offline. Tutor AI butuh internet. Materi, simulasi, dan latihan tetap bisa dipakai tanpa internet.',
  NETWORK: 'Tidak bisa terhubung ke server Tutor AI. Periksa internet, lalu coba lagi.',
  TIMEOUT: 'Tutor AI terlalu lama menjawab. Coba lagi sebentar lagi.',
  QUOTA: 'Kuota Tutor AI untuk saat ini sudah habis. Coba lagi nanti atau tanyakan kepada guru.',
  RATE_LIMIT: 'Pertanyaanmu terlalu cepat. Tunggu sekitar 1 menit, lalu coba lagi.',
  NOT_CONFIGURED: 'Tutor AI belum diaktifkan oleh guru/peneliti (API Key belum diatur di server).',
  KEY: 'Tutor AI belum bisa dipakai karena pengaturan kunci API bermasalah. Beri tahu guru/peneliti.',
  MODEL: 'Model AI yang diatur tidak tersedia. Beri tahu guru/peneliti.',
  BLOCKED: 'Pertanyaan itu tidak bisa dijawab. Coba tanyakan dengan kalimat lain tentang materi peluang.',
  UNAVAILABLE: 'Layanan AI sedang sibuk atau bermasalah. Coba lagi beberapa saat lagi.',
  BAD_REQUEST: 'Pertanyaannya belum bisa dikirim. Coba persingkat pertanyaanmu.',
  UNKNOWN: 'Terjadi kesalahan. Coba lagi.',
};

export const MAX_CHARS = 800;
const MAX_HISTORY = 12;
const TIMEOUT_MS = 30_000;

export function tutorBaseUrl(): string {
  const v = (import.meta.env.VITE_AI_URL as string | undefined)?.trim();
  return (v || '/api').replace(/\/$/, '');
}

export interface TutorContext {
  screen?: string;
  lesson?: string;
  item?: string;
}

/** konteks layar saat ini, diisi oleh layar Pelajaran/Lab agar jawaban sesuai materi yang sedang dibuka */
export const tutorCtx = $state<TutorContext>({});

export const tutor = $state({
  open: false,
  messages: [] as ChatMessage[],
  loading: false,
  error: null as TutorErrorCode | null,
});

type Result = { ok: true; reply: string } | { ok: false; code: TutorErrorCode };

export async function askTutor(messages: ChatMessage[], context: TutorContext, fetchImpl: typeof fetch = fetch): Promise<Result> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return { ok: false, code: 'OFFLINE' };
  const ctx: Record<string, string> = {};
  for (const [k, v] of Object.entries(context)) if (typeof v === 'string' && v) ctx[k] = v.slice(0, 600);
  let res: Response;
  try {
    res = await fetchImpl(`${tutorBaseUrl()}/tutor`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ messages: messages.slice(-MAX_HISTORY), context: ctx }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (e) {
    const name = (e as Error)?.name;
    if (name === 'TimeoutError' || name === 'AbortError') return { ok: false, code: 'TIMEOUT' };
    if (typeof navigator !== 'undefined' && navigator.onLine === false) return { ok: false, code: 'OFFLINE' };
    return { ok: false, code: 'NETWORK' };
  }
  let data: { reply?: string; code?: string } | null = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  if (res.ok && typeof data?.reply === 'string' && data.reply.trim()) return { ok: true, reply: data.reply.trim() };
  const code = data?.code as TutorErrorCode | undefined;
  if (code && code in TUTOR_ERROR_TEXT) return { ok: false, code };
  if (res.status === 429) return { ok: false, code: 'QUOTA' };
  if (res.status === 404 || res.status === 502 || res.status === 503 || res.status === 504) return { ok: false, code: res.status === 504 ? 'TIMEOUT' : 'UNAVAILABLE' };
  return { ok: false, code: 'UNKNOWN' };
}

/** kirim pertanyaan baru (atau ulangi yang terakhir jika text kosong dan ada error) */
export async function send(text: string): Promise<void> {
  const q = text.trim().slice(0, MAX_CHARS);
  if (tutor.loading) return;
  if (q) tutor.messages = [...tutor.messages, { role: 'user', text: q }];
  const last = tutor.messages[tutor.messages.length - 1];
  if (!last || last.role !== 'user') return;
  tutor.loading = true;
  tutor.error = null;
  const r = await askTutor($state.snapshot(tutor.messages) as ChatMessage[], $state.snapshot(tutorCtx) as TutorContext);
  tutor.loading = false;
  if (r.ok) tutor.messages = [...tutor.messages, { role: 'model', text: r.reply }];
  else tutor.error = r.code;
}

export function resetChat(): void {
  tutor.messages = [];
  tutor.error = null;
}
