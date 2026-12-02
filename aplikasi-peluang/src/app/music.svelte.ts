/**
 * Musik latar (permintaan pemilik produk, 29 Nov 2026). Bawaan NYALA, bisa dimatikan di menu Saya / tombol pojok.
 * Lagu TIDAK disertakan di aplikasi: pemilik menaruh file lagu yang boleh ia pakai di
 * public/audio/musik-latar.mp3 (offline, tanpa YouTube). Jika file tidak ada, tombol musik nonaktif.
 */
import { app, updateSettings } from './state.svelte';

export const MUSIC_SRC = './audio/musik-latar.mp3';

export const music = $state({ available: false, playing: false, checked: false });

let audio: HTMLAudioElement | null = null;

let checking: Promise<void> | null = null;

export function checkMusic(): Promise<void> {
  checking ??= doCheck();
  return checking;
}

async function doCheck(): Promise<void> {
  try {
    const r = await fetch(MUSIC_SRC, { method: 'HEAD', cache: 'no-store' });
    const type = r.headers.get('content-type') ?? '';
    music.available = r.ok && !type.includes('text/html');
  } catch {
    music.available = false;
  }
  music.checked = true;
}

function ensureAudio(): HTMLAudioElement {
  if (!audio) {
    audio = new Audio(MUSIC_SRC);
    audio.loop = true;
    audio.volume = 0.35;
    const mark = (on: boolean) => {
      music.playing = on;
      document.documentElement.dataset.music = on ? 'playing' : 'off';
    };
    audio.addEventListener('pause', () => mark(false));
    audio.addEventListener('playing', () => mark(true));
  }
  return audio;
}

/** Browser hanya mengizinkan suara setelah siswa menyentuh layar; dipanggil dari tombol. */
export async function startMusic(): Promise<boolean> {
  if (!music.available) return false;
  try {
    await ensureAudio().play();
    return true;
  } catch {
    return false;
  }
}

export function stopMusic(): void {
  audio?.pause();
}

export async function setMusic(on: boolean): Promise<void> {
  updateSettings({ music: on });
  if (on) await startMusic();
  else stopMusic();
}

/**
 * Musik bawaan nyala: mulai pada sentuhan pertama (aturan autoplay browser).
 * Dipasang SEJAK aplikasi dibuka; menunggu pengecekan file bila belum selesai,
 * dan baru dilepas setelah musik benar-benar berbunyi (atau siswa mematikan musik).
 */
export function resumeOnFirstTouch(): void {
  const go = async () => {
    await checkMusic();
    if (!app.settings.music || !music.available) {
      if (music.checked) window.removeEventListener('pointerdown', go);
      return;
    }
    if (music.playing || (await startMusic())) window.removeEventListener('pointerdown', go);
  };
  window.addEventListener('pointerdown', go);
}

// Jeda saat aplikasi ditinggalkan (layar mati / pindah aplikasi), lanjut saat kembali.
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopMusic();
    else if (app.settings.music && music.available) void startMusic();
  });
}
