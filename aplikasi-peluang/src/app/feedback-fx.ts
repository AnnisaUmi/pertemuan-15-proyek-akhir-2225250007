/**
 * Suara dan getar simulasi (FR-36): hanya bunyi objek, pelan, bawaan mati.
 * Bunyi disintesis dengan Web Audio (tanpa file, offline).
 */
import { app } from './state.svelte';

let ctx: AudioContext | null = null;

function tone(freqs: number[], dur: number, gain: number): void {
  try {
    ctx ??= new AudioContext();
    const t0 = ctx.currentTime;
    const g = ctx.createGain();
    g.gain.setValueAtTime(gain, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    g.connect(ctx.destination);
    freqs.forEach((f, i) => {
      const o = ctx!.createOscillator();
      o.type = 'triangle';
      o.frequency.setValueAtTime(f, t0 + (i * dur) / freqs.length);
      o.connect(g);
      o.start(t0 + (i * dur) / freqs.length);
      o.stop(t0 + dur);
    });
  } catch {
    /* audio tidak tersedia */
  }
}

export function playThrow(): void {
  if (app.settings.sound) tone([520, 640, 760], 0.35, 0.05);
}

export function playLand(): void {
  if (app.settings.sound) tone([220], 0.25, 0.08);
  if (app.settings.haptics && 'vibrate' in navigator) navigator.vibrate(20);
}
