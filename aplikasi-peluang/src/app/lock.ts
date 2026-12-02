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
  // crypto.subtle hanya ada di koneksi aman (localhost / HTTPS / APK). Saat dibuka dari HP lewat
  // Wi-Fi (http://192.168.x.x) dipakai cadangan SHA-256 JavaScript murni di bawah.
  if (globalThis.crypto?.subtle) {
    const digest = await crypto.subtle.digest('SHA-256', data);
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  return sha256Hex(data);
}

/** SHA-256 (FIPS 180-4) dalam JavaScript murni — cadangan untuk koneksi tidak aman. */
export function sha256Hex(msg: Uint8Array): string {
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
    0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
    0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
    0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const H = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
  const len = msg.length;
  const total = Math.ceil((len + 9) / 64) * 64;
  const buf = new Uint8Array(total);
  buf.set(msg);
  buf[len] = 0x80;
  const bits = len * 8;
  const view = new DataView(buf.buffer);
  view.setUint32(total - 8, Math.floor(bits / 2 ** 32));
  view.setUint32(total - 4, bits >>> 0);
  const W = new Uint32Array(64);
  const rotr = (x: number, n: number) => (x >>> n) | (x << (32 - n));
  for (let off = 0; off < total; off += 64) {
    for (let t = 0; t < 16; t++) W[t] = view.getUint32(off + t * 4);
    for (let t = 16; t < 64; t++) {
      const w15 = W[t - 15]!;
      const w2 = W[t - 2]!;
      const s0 = rotr(w15, 7) ^ rotr(w15, 18) ^ (w15 >>> 3);
      const s1 = rotr(w2, 17) ^ rotr(w2, 19) ^ (w2 >>> 10);
      W[t] = (W[t - 16]! + s0 + W[t - 7]! + s1) >>> 0;
    }
    let [a, b, c, d, e, f, g, h] = H as unknown as number[];
    for (let t = 0; t < 64; t++) {
      const S1 = rotr(e!, 6) ^ rotr(e!, 11) ^ rotr(e!, 25);
      const ch = (e! & f!) ^ (~e! & g!);
      const t1 = (h! + S1 + ch + K[t]! + W[t]!) >>> 0;
      const S0 = rotr(a!, 2) ^ rotr(a!, 13) ^ rotr(a!, 22);
      const maj = (a! & b!) ^ (a! & c!) ^ (b! & c!);
      const t2 = (S0 + maj) >>> 0;
      h = g; g = f; f = e; e = (d! + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    H[0] = (H[0]! + a!) >>> 0; H[1] = (H[1]! + b!) >>> 0; H[2] = (H[2]! + c!) >>> 0; H[3] = (H[3]! + d!) >>> 0;
    H[4] = (H[4]! + e!) >>> 0; H[5] = (H[5]! + f!) >>> 0; H[6] = (H[6]! + g!) >>> 0; H[7] = (H[7]! + h!) >>> 0;
  }
  return [...H].map((x) => x.toString(16).padStart(8, '0')).join('');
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
