/**
 * Gambar kustom milik pemilik (permintaan 29 Nov 2026). Aplikasi TIDAK menyertakan gambar pihak ketiga;
 * pemilik menaruh sendiri file di public/ilustrasi/ (lihat BACA-SAYA.txt). Jika tidak ada, dipakai
 * ilustrasi orisinal bawaan. Semua lokal, tanpa internet.
 */
export const art = $state({
  checked: false,
  logo: null as string | null,
  group: null as string | null,
  chars: [] as string[],
});

/** gambar atau video pendek (karakter boleh berupa video mp4/webm, diputar tanpa suara & berulang) */
const EXT = ['png', 'webp', 'jpg', 'jpeg', 'mp4', 'webm'];
const BASE = './ilustrasi/';

async function isMedia(url: string): Promise<boolean> {
  try {
    const r = await fetch(url, { method: 'HEAD', cache: 'no-store' });
    const type = r.headers.get('content-type') ?? '';
    return r.ok && (type.startsWith('image/') || type.startsWith('video/'));
  } catch {
    return false;
  }
}

/** Cek semua format sekaligus (paralel), ambil yang pertama ada sesuai urutan EXT. */
async function firstOf(name: string): Promise<string | null> {
  const urls = EXT.map((e) => `${BASE}${name}.${e}`);
  const ok = await Promise.all(urls.map(isMedia));
  return urls[ok.indexOf(true)] ?? null;
}

let checking: Promise<void> | null = null;

/** Semua file dicek serentak agar cepat; karakter dipakai berurutan dari karakter-1 sampai nomor terakhir yang ada. */
export function checkArt(): Promise<void> {
  checking ??= (async () => {
    const names = ['logo', 'karakter', ...Array.from({ length: 20 }, (_, i) => `karakter-${i + 1}`)];
    const [logo, group, ...each] = await Promise.all(names.map(firstOf));
    const chars: string[] = [];
    for (const u of each) {
      if (!u) break;
      chars.push(u);
    }
    art.logo = logo ?? null;
    art.chars = chars;
    art.group = chars.length ? null : (group ?? null);
    art.checked = true;
  })();
  return checking;
}


export function isVideo(src: string): boolean {
  return /\.(mp4|webm)$/i.test(src);
}
