<script lang="ts">
  /**
   * Menampilkan gambar kustom dari public/ilustrasi/ dengan animasi.
   * - karakter-1..N: tiap karakter bergerak TERPISAH (lompat / goyang / angguk bergantian, jeda berbeda).
   * - karakter (satu gambar grup): mengambang + bergoyang pelan.
   * - karakter tegak satu per satu (mis. 13 file): kartu foto kecil yang bergerak seperti gelombang;
   *   diketuk → berputar sambil melompat. HP: 2 baris, layar lebar: 1 baris.
   * Animasi mati jika sakelar "Animasi karakter" dimatikan atau reduced-motion.
   */
  import { art } from '../../app/custom-art.svelte';
  import { sparkle } from './scenes';
  import Media from '../components/Media.svelte';

  let { compact = false }: { compact?: boolean } = $props();
  const MOTIONS = ['hop', 'sway', 'nod', 'bob'];
  const cols = $derived(art.chars.length <= 3 ? art.chars.length : art.chars.length <= 8 ? 4 : 5);
  /** rasio lebar/tinggi tiap gambar; gambar lebar (> 1,6) = satu baris berisi beberapa karakter */
  let ratios = $state<Record<string, number>>({});
  const rows = $derived(art.chars.length > 0 && art.chars.every((s) => (ratios[s] ?? 1) > 1.6));
  const cards = $derived(art.chars.length > 0 && !rows);
  /** kolom: layar sempit dibagi 2 baris (mis. 7 + 6), layar lebar satu baris (maks. 13) */
  const colsNarrow = $derived(Math.max(1, Math.ceil(art.chars.length / (art.chars.length > 4 ? 2 : 1))));
  const colsWide = $derived(Math.min(art.chars.length, 13));
  const TILT = [-4, 3, -2, 4, -3, 2, -4, 3, -1, 4, -3, 2, -2];
  let tapped = $state<Record<number, number>>({});
  function tap(i: number) {
    tapped = { ...tapped, [i]: (tapped[i] ?? 0) + 1 };
  }
  /** ukur rasio gambar (naturalWidth) atau video (videoWidth) setelah termuat */
  function measure(e: Event, src: string) {
    const el = e.currentTarget as HTMLImageElement & HTMLVideoElement;
    const w = el.naturalWidth || el.videoWidth;
    const h = el.naturalHeight || el.videoHeight;
    if (h) ratios = { ...ratios, [src]: w / h };
  }
</script>

<div class="custom" class:compact aria-hidden="true">
  <svg class="sparks" viewBox="0 0 100 60" preserveAspectRatio="none" focusable="false">
    <path class="tw" d={sparkle(8, 10, 5)} fill="#ffd166" />
    <path class="tw" style="animation-delay: .5s" d={sparkle(94, 14, 4)} fill="#38bdf8" />
    <path class="tw" style="animation-delay: 1s" d={sparkle(90, 52, 3.5)} fill="#0ea5e9" />
  </svg>
  {#if cards}
    <div class="cards" style="--cn: {colsNarrow}; --cw: {colsWide}">
      {#each art.chars as src, i (src)}
        <span role="presentation" class="pc {MOTIONS[i % MOTIONS.length]}" style="animation-delay: {(i * 0.14).toFixed(2)}s; --tilt: {TILT[i % TILT.length]}deg" onpointerdown={() => tap(i)}>
          {#key tapped[i]}
            <Media {src} removeBg cls={tapped[i] ? 'ch spin' : 'ch'} onload={(e) => measure(e, src)} />
          {/key}
        </span>
      {/each}
    </div>
  {:else if art.chars.length}
    <div class="grid" class:rows style="--cols: {rows ? 1 : cols}">
      {#each art.chars as src, i (src)}
        <span class="rowwrap" style="z-index: {i + 1}"><Media {src} cls="ch {MOTIONS[i % MOTIONS.length]} d{i % 8}" onload={(e) => measure(e, src)} /></span>
      {/each}
    </div>
  {:else if art.group}
    <Media src={art.group} cls="group" />
  {/if}
</div>

<style>
  .custom { position: relative; width: 100%; container-type: inline-size; }

  /* ===== kartu foto per karakter ===== */
  .cards { display: grid; grid-template-columns: repeat(var(--cn), minmax(0, 1fr)); gap: 8px 6px; padding: 6px 2px 2px;
    max-width: calc(var(--cn) * 112px); margin: 0 auto; }
  @container (min-width: 560px) { .cards { max-width: calc(var(--cw) * 112px); } }
  @container (min-width: 560px) { .cards { grid-template-columns: repeat(var(--cw), minmax(0, 1fr)); } }
  .pc { display: block; transform-origin: 50% 100%; touch-action: manipulation; cursor: pointer; }
  /* tanpa bingkai/latar: karakter tampil bebas; cahaya putih lembut (tanpa garis hitam) */
  .pc :global(.ch) { display: block; width: 100%; height: auto; background: none; border: none; border-radius: 0; box-shadow: none;
    transform: rotate(var(--tilt)); filter: drop-shadow(0 0 1.5px rgba(255, 255, 255, 0.95)) drop-shadow(0 3px 5px rgba(14, 116, 168, 0.25)); }
  .pc.hop { animation: pc-hop 1.9s cubic-bezier(.3, 0, .3, 1) infinite; }
  .pc.sway { animation: pc-sway 2.2s ease-in-out infinite; }
  .pc.nod { animation: pc-nod 2s ease-in-out infinite; }
  .pc.bob { animation: pc-bob 1.7s ease-in-out infinite; }
  :global(.ch.spin) { animation: pc-spin 0.7s cubic-bezier(.3, 0, .3, 1) 1; }
  @keyframes pc-hop { 0%, 50%, 100% { transform: translateY(0) scale(1, 1); } 58% { transform: scale(1.06, .92); } 72% { transform: translateY(-11%) scale(.97, 1.04); } 86% { transform: scale(1.04, .95); } }
  @keyframes pc-sway { 0%, 100% { transform: rotate(-7deg); } 50% { transform: rotate(7deg); } }
  @keyframes pc-nod { 0%, 100% { transform: translateY(0) rotate(0); } 30% { transform: translateY(-10%) rotate(-5deg); } 65% { transform: rotate(5deg); } }
  @keyframes pc-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-12%); } }
  @keyframes -global-pc-spin { 0% { transform: rotate(var(--tilt)) scale(1); } 45% { transform: translateY(-30%) rotate(200deg) scale(1.15); } 100% { transform: rotate(calc(var(--tilt) + 360deg)) scale(1); } }
  :global(html[data-motion='off']) .pc, :global(html[data-motion='off'] .ch.spin) { animation: none; }
  @media (prefers-reduced-motion: reduce) { .pc, :global(.ch.spin) { animation: none; } }
  .sparks { position: absolute; inset: -6px; width: calc(100% + 12px); height: calc(100% + 12px); pointer-events: none; z-index: 2; }
  .grid { display: grid; grid-template-columns: repeat(var(--cols), minmax(0, 1fr)); gap: 2px; align-items: end; }
  /* baris-baris karakter ditumpuk sedikit bertindih, di atas panel putih (gambar JPG berlatar putih) */
  .grid.rows { gap: 0; background: #fff; border-radius: 16px; padding: 6px 4px 2px; box-shadow: 0 6px 18px rgba(0, 0, 0, 0.3); }
  .grid.rows .rowwrap { position: relative; display: block; margin-top: -9%; }
  .grid.rows .rowwrap:first-child { margin-top: 0; }
  .grid.rows :global(.ch) { filter: none; }
  .compact .grid.rows { max-width: 300px; margin: 0 auto; }
  /* baris lebar: gerakan diperkecil agar ujung baris tidak keluar panel, tetap bergerak sendiri-sendiri */
  .grid.rows :global(.ch.sway) { animation-name: sway-row; }
  .grid.rows :global(.ch.nod) { animation-name: nod-row; }
  .grid.rows :global(.ch.hop) { animation-name: hop-row; }
  @keyframes -global-sway-row { 0%, 100% { transform: rotate(-1.2deg) translateX(-1.5%); } 50% { transform: rotate(1.2deg) translateX(1.5%); } }
  @keyframes -global-nod-row { 0%, 100% { transform: translateY(0); } 30% { transform: translateY(-4%) rotate(-0.8deg); } 65% { transform: rotate(0.8deg); } }
  @keyframes -global-hop-row { 0%, 55%, 100% { transform: translateY(0) scale(1, 1); } 62% { transform: scale(1.01, .96); } 75% { transform: translateY(-9%) scale(.99, 1.02); } 88% { transform: scale(1.01, .98); } }
  .custom :global(.ch) { width: 100%; height: auto; display: block; transform-origin: 50% 100%; filter: drop-shadow(0 3px 4px rgba(0, 0, 0, 0.25)); }
  .custom :global(.group) { display: block; width: 100%; height: auto; max-height: 220px; object-fit: contain; border-radius: 16px; background: #fff;
    box-shadow: 0 6px 18px rgba(0, 0, 0, 0.3); animation: float 3.2s ease-in-out infinite; transform-origin: 50% 100%; }
  .custom :global(.ch.d0) { animation-delay: 0.00s; }
  .custom :global(.ch.d1) { animation-delay: 0.23s; }
  .custom :global(.ch.d2) { animation-delay: 0.46s; }
  .custom :global(.ch.d3) { animation-delay: 0.69s; }
  .custom :global(.ch.d4) { animation-delay: 0.92s; }
  .custom :global(.ch.d5) { animation-delay: 1.15s; }
  .custom :global(.ch.d6) { animation-delay: 1.38s; }
  .custom :global(.ch.d7) { animation-delay: 0.01s; }
  .compact :global(.group) { max-height: 170px; }

  .custom :global(.ch.hop) { animation: hop 1.8s cubic-bezier(.3, 0, .3, 1) infinite; }
  .custom :global(.ch.sway) { animation: sway 2.6s ease-in-out infinite; }
  .custom :global(.ch.nod) { animation: nod 2.4s ease-in-out infinite; }
  .custom :global(.ch.bob) { animation: bob 2.2s ease-in-out infinite; }

  @keyframes -global-float { 0%, 100% { transform: translateY(0) rotate(-1.2deg); } 50% { transform: translateY(-8px) rotate(1.2deg); } }
  @keyframes -global-hop { 0%, 55%, 100% { transform: translateY(0) scale(1, 1); } 62% { transform: scale(1.04, .95); } 75% { transform: translateY(-12%) scale(.98, 1.03); } 88% { transform: scale(1.03, .97); } }
  @keyframes -global-sway { 0%, 100% { transform: rotate(-5deg); } 50% { transform: rotate(5deg); } }
  @keyframes -global-nod { 0%, 100% { transform: rotate(0); } 30% { transform: rotate(-4deg) translateY(-3%); } 65% { transform: rotate(4deg); } }
  @keyframes -global-bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-6%); } }

  :global(html[data-motion='off'] .custom .ch), :global(html[data-motion='off'] .custom .group) { animation: none; }
  @media (prefers-reduced-motion: reduce) { .custom :global(.ch), .custom :global(.group) { animation: none; } }
</style>
