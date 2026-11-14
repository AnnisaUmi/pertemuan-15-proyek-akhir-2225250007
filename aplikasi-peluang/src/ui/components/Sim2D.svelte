<script lang="ts">
  /** Mode Ringan (FR-20): koin/dadu sebagai SVG statis, isi sama dengan 3D. */
  let { object, outcome, tick }: { object: 'koin' | 'dadu'; outcome: string | null; tick: number } = $props();

  const PIPS: Record<string, [number, number][]> = {
    '1': [[50, 50]],
    '2': [[28, 28], [72, 72]],
    '3': [[28, 28], [50, 50], [72, 72]],
    '4': [[28, 28], [72, 28], [28, 72], [72, 72]],
    '5': [[28, 28], [72, 28], [50, 50], [28, 72], [72, 72]],
    '6': [[28, 26], [72, 26], [28, 50], [72, 50], [28, 74], [72, 74]],
  };
</script>

<div class="wrap" aria-hidden="true">
  {#key tick}
    <svg viewBox="0 0 100 100" class="pop">
      {#if object === 'koin'}
        <circle cx="50" cy="50" r="44" fill="#e8c76a" stroke="#b8913a" stroke-width="4" />
        {#if outcome === 'G'}
          {#each [0, 1, 2, 3, 4, 5] as i (i)}
            <circle cx={50 + Math.cos((i / 6) * Math.PI * 2) * 11} cy={44 + Math.sin((i / 6) * Math.PI * 2) * 11} r="7" fill="#5c4512" />
          {/each}
          <text x="50" y="76" text-anchor="middle" font-size="10" font-weight="800" fill="#5c4512">GAMBAR</text>
        {:else}
          <text x="50" y="54" text-anchor="middle" font-size="26" font-weight="800" fill="#5c4512">500</text>
          <text x="50" y="74" text-anchor="middle" font-size="10" font-weight="800" fill="#5c4512">ANGKA</text>
        {/if}
      {:else}
        <rect x="8" y="8" width="84" height="84" rx="16" fill="#fbfaf7" stroke="#cfc8d2" stroke-width="3" />
        {#each PIPS[outcome ?? '1'] ?? [] as [x, y], i (i)}
          <circle cx={x} cy={y} r="8" fill="#2b2d42" />
        {/each}
      {/if}
    </svg>
  {/key}
</div>

<style>
  .wrap { display: grid; place-items: center; height: 100%; }
  svg { width: 120px; height: 120px; }
  .pop { animation: pop 0.35s ease-out; }
  @keyframes pop {
    from { transform: scale(0.6) rotate(-20deg); opacity: 0.3; }
    to { transform: none; opacity: 1; }
  }
</style>
