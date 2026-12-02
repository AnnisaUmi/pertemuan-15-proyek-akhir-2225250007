<script lang="ts">
  /**
   * Satu karakter kustom (public/ilustrasi/karakter-N) sebagai kartu foto kecil yang bergerak.
   * - motion: gerakan diam (idle) terus-menerus.
   * - tick: berubah → melompat sekali; cheer: berubah → berputar gembira sekali.
   * - diketuk → berputar sambil melompat.
   * Tidak tampil jika file karakter-N tidak ada. Animasi mati jika sakelar dimatikan / reduced-motion.
   */
  import { tick as nextTick, untrack } from 'svelte';
  import { art } from '../../app/custom-art.svelte';
  import Media from '../components/Media.svelte';

  let {
    n,
    size = 64,
    motion = 'sway',
    tilt = -4,
    tick = 0,
    cheer = 0,
  }: { n: number; size?: number; motion?: 'sway' | 'nod' | 'bob' | 'hop'; tilt?: number; tick?: number; cheer?: number } = $props();

  const src = $derived(art.chars[n - 1] ?? null);
  let taps = $state(0);

  /* Animasi lompat/putar diulang dengan mematikan lalu menyalakan kelas, TANPA memasang ulang
     elemen media → video karakter tidak berkedip atau mulai dari awal setiap lemparan. */
  let mode = $state<'' | 'jump' | 'cheer'>('');
  let actEl = $state<HTMLSpanElement>();
  async function play(m: 'jump' | 'cheer') {
    mode = '';
    await nextTick();
    void actEl?.offsetWidth; // paksa reflow agar animasi mulai lagi
    mode = m;
  }
  let prev = { tick: 0, cheer: 0, taps: 0 };
  $effect(() => {
    const t = tick, c = cheer, k = taps;
    untrack(() => {
      if (k > prev.taps || (c !== prev.cheer && c > 0)) void play('cheer');
      else if (t !== prev.tick && t > 0) void play('jump');
      prev = { tick: t, cheer: c, taps: k };
    });
  });
</script>

{#if src}
  <span class="sticker {motion}" style="--w: {size}px; --tilt: {tilt}deg" role="presentation" aria-hidden="true" onpointerdown={() => taps++} data-testid="sticker-{n}">
    <span class="act" bind:this={actEl} class:jump={mode === 'jump'} class:cheer={mode === 'cheer'}>
      <Media {src} removeBg cls="face" />
    </span>
  </span>
{/if}

<style>
  .sticker { display: inline-block; width: var(--w); flex: none; transform-origin: 50% 100%; cursor: pointer; touch-action: manipulation; }
  .act { display: block; transform-origin: 50% 100%; }
  /* tanpa bingkai/latar: karakter bebas dengan cahaya putih lembut */
  .act :global(.face) { display: block; width: 100%; height: auto; background: none; border: none; border-radius: 0;
    transform: rotate(var(--tilt)); filter: drop-shadow(0 0 1.5px rgba(255, 255, 255, 0.95)) drop-shadow(0 3px 5px rgba(14, 116, 168, 0.25)); }

  .sticker.sway { animation: s-sway 2.4s ease-in-out infinite; }
  .sticker.nod { animation: s-nod 2.2s ease-in-out infinite; }
  .sticker.bob { animation: s-bob 1.8s ease-in-out infinite; }
  .sticker.hop { animation: s-hop 1.9s cubic-bezier(.3, 0, .3, 1) infinite; }
  .act.jump { animation: s-jump 0.6s cubic-bezier(.3, 0, .3, 1) 1; }
  .act.cheer { animation: s-cheer 0.8s cubic-bezier(.3, 0, .3, 1) 1; }

  @keyframes s-sway { 0%, 100% { transform: rotate(-6deg); } 50% { transform: rotate(6deg); } }
  @keyframes s-nod { 0%, 100% { transform: translateY(0) rotate(0); } 30% { transform: translateY(-8%) rotate(-5deg); } 65% { transform: rotate(5deg); } }
  @keyframes s-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10%); } }
  @keyframes s-hop { 0%, 50%, 100% { transform: translateY(0) scale(1, 1); } 58% { transform: scale(1.06, .92); } 72% { transform: translateY(-20%) scale(.97, 1.04); } 86% { transform: scale(1.04, .95); } }
  @keyframes s-jump { 0%, 100% { transform: translateY(0); } 40% { transform: translateY(-26%) rotate(-6deg); } 70% { transform: translateY(0) scale(1.06, .94); } }
  @keyframes s-cheer { 0% { transform: rotate(0) scale(1); } 45% { transform: translateY(-30%) rotate(200deg) scale(1.15); } 100% { transform: rotate(360deg) scale(1); } }

  :global(html[data-motion='off']) .sticker, :global(html[data-motion='off']) .act { animation: none; }
  @media (prefers-reduced-motion: reduce) { .sticker, .act { animation: none; } }
</style>
