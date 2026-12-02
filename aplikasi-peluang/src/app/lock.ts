/**
 * Kunci layar dengan PIN (permintaan pemilik produk, 2 Des 2026).
 *
 * PIN TIDAK disimpan sebagai teks biasa: yang disimpan hanya hash SHA-256 dari "PeluangKu:<PIN>".
 * Catatan keamanan: ini kunci ringan di sisi aplikasi (mencegah orang lain sekadar membuka aplikasi),
 * BUKAN enkripsi data. Untuk mengganti PIN, hitung hash baru:
 *   printf '%s' "PeluangKu:PIN_BARU" | sha256sum
 * lalu ganti nilai PIN_HASH di bawah (atau set VITE_PIN_HASH saat build).
 */
export const PIN_LENGTH = 6;
const PIN_HASH: string =
  (import.meta.env.VITE_PIN_HASH as string | undefined) ??
  '37a961ebfeb2251712b16f4fb341716ccff843d4a383676292aea77d9afded2b';

const SESSION_KEY = 'peluangku-unlocked';
/** setelah 5 kali salah, tunggu 30 detik sebelum mencoba lagi */
export const MAX_TRIES = 5;
export const COOLDOWN_MS = 30_000;

export async function hashPin(pin: string): Promise<string> {
  const data = new TextEncoder().encode(`PeluangKu:${pin}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function checkPin(pin: string): Promise<boolean> {
  if (!/^\d+$/.test(pin) || pin.length !== PIN_LENGTH) return false;
  return (await hashPin(pin)) === PIN_HASH;
}

/** Terbuka hanya selama sesi aplikasi berjalan; setiap kali aplikasi dibuka ulang, layar terkunci lagi. */
export function isUnlocked(): boolean {
  try {
    return sessionStorage.getItem(SESSION_KEY) === '1';
  } catch {
    return false;
  }
}

export function markUnlocked(): void {
  try {
    sessionStorage.setItem(SESSION_KEY, '1');
  } catch {
    /* penyimpanan sesi tidak tersedia: tetap terbuka selama halaman tidak dimuat ulang */
  }
}
