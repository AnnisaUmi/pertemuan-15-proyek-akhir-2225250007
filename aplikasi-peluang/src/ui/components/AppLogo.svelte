<script lang="ts">
  /**
   * Logo orisinal PeluangKu EmpirisTeoretis: dadu di dalam nyala api merah-biru.
   * Bukan logo merek/grup mana pun. Dipasang di pojok kanan atas layar utama.
   */
  import { art } from '../../app/custom-art.svelte';
  import Media from './Media.svelte';

  let { size = 40 }: { size?: number } = $props();
  const uid = `lg${Math.random().toString(36).slice(2, 8)}`;
</script>

<span class="logo" style="--s: {size}px" role="img" aria-label="Logo PeluangKu EmpirisTeoretis">
  {#if art.logo || !art.checked}
    {#if art.logo}<Media src={art.logo} cls="custom" />{/if}
  {:else}
  <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="{uid}-f" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stop-color="#0ea5e9" />
        <stop offset=".55" stop-color="#7dd3fc" />
        <stop offset="1" stop-color="#ffffff" />
      </linearGradient>
      <linearGradient id="{uid}-b" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#1c1a24" />
        <stop offset="1" stop-color="#0b0a0f" />
      </linearGradient>
    </defs>
    <rect width="64" height="64" rx="16" fill="url(#{uid}-b)" />
    <!-- nyala api -->
    <path class="flame" d="M32 6c3 8 12 12 12 24a12 12 0 0 1-24 0c0-6 3-9 5-12 1 4 3 6 5 6-2-7 0-13 2-18z" fill="url(#{uid}-f)" />
    <!-- dadu -->
    <g transform="translate(20 30) rotate(-8 12 12)">
      <rect width="24" height="24" rx="6" fill="#fff" />
      <circle cx="7" cy="7" r="2.3" fill="#15131a" />
      <circle cx="12" cy="12" r="2.3" fill="#c8261c" />
      <circle cx="17" cy="17" r="2.3" fill="#1b5fc0" />
    </g>
  </svg>
  {/if}
</span>

<style>
  .logo { display: inline-grid; width: var(--s); height: var(--s); border-radius: 28%; box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.6), 0 4px 14px rgba(14, 165, 233, 0.35); flex: none; }
  svg { width: 100%; height: 100%; display: block; }
  .logo :global(.custom) { width: 100%; height: 100%; object-fit: contain; border-radius: 28%; background: #fff; display: block; animation: logo-bob 2.6s ease-in-out infinite; }
  @keyframes -global-logo-bob { 0%, 100% { transform: rotate(-4deg); } 50% { transform: rotate(4deg) scale(1.04); } }
  :global(html[data-motion='off'] .logo .custom) { animation: none; }
  @media (prefers-reduced-motion: reduce) { .logo :global(.custom) { animation: none; } }
  .flame { transform-box: fill-box; transform-origin: 50% 100%; animation: flicker 1.6s ease-in-out infinite alternate; }
  @keyframes flicker { from { transform: scale(1, 1); } to { transform: scale(1.05, 0.94) skewX(-3deg); } }
  :global(html[data-motion='off']) .flame { animation: none; }
  @media (prefers-reduced-motion: reduce) { .flame { animation: none; } }
</style>
