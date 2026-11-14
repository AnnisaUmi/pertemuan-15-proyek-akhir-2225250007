<script lang="ts">
  /** Grafik frekuensi relatif vs banyak percobaan, dengan garis peluang teoretis (FR-17). */
  import { formatDecimal } from '../../domain/fraction';

  let { values, theory, label }: { values: number[]; theory: number | null; label: string } = $props();

  const W = 320;
  const H = 170;
  const P = { l: 34, r: 10, t: 10, b: 26 };
  const iw = W - P.l - P.r;
  const ih = H - P.t - P.b;

  const pts = $derived.by(() => {
    const n = values.length;
    if (n === 0) return '';
    const step = Math.max(1, Math.floor(n / 300)); // maks. ±300 titik
    const out: string[] = [];
    for (let i = 0; i < n; i += step) out.push(`${P.l + (n === 1 ? 0 : (i / (n - 1)) * iw)},${P.t + (1 - values[i]!) * ih}`);
    out.push(`${P.l + iw},${P.t + (1 - values[n - 1]!) * ih}`);
    return out.join(' ');
  });
  const ty = $derived(theory === null ? null : P.t + (1 - theory) * ih);
</script>

<figure class="chart">
  <svg viewBox="0 0 {W} {H}" role="img" aria-label="Grafik {label}. {values.length} percobaan.">
    {#each [0, 0.5, 1] as g (g)}
      <line x1={P.l} x2={P.l + iw} y1={P.t + (1 - g) * ih} y2={P.t + (1 - g) * ih} class="grid" />
      <text x={P.l - 6} y={P.t + (1 - g) * ih + 4} text-anchor="end" class="ax">{formatDecimal(g, 1)}</text>
    {/each}
    <text x={P.l} y={H - 6} class="ax">1</text>
    <text x={P.l + iw} y={H - 6} text-anchor="end" class="ax">{values.length || ''}</text>
    <text x={P.l + iw / 2} y={H - 6} text-anchor="middle" class="ax">banyak percobaan</text>
    {#if ty !== null}
      <line x1={P.l} x2={P.l + iw} y1={ty} y2={ty} class="theory" />
    {/if}
    {#if pts}<polyline points={pts} class="line" />{/if}
  </svg>
  <figcaption>
    <span class="key emp"></span> peluang empiris {label}
    {#if theory !== null}<span class="key teo"></span> peluang teoretis ({formatDecimal(theory, 3)}){/if}
  </figcaption>
</figure>

<style>
  .chart { margin: 0; }
  svg { width: 100%; height: auto; display: block; }
  .grid { stroke: var(--border); stroke-width: 1; }
  .ax { font-size: 10px; fill: var(--text-muted); }
  .line { fill: none; stroke: var(--empiris); stroke-width: 2.5; stroke-linejoin: round; }
  .theory { stroke: var(--teoretis); stroke-width: 2; stroke-dasharray: 6 4; }
  figcaption { font-size: 13px; color: var(--text-muted); display: flex; flex-wrap: wrap; gap: 6px 12px; align-items: center; }
  .key { display: inline-block; width: 18px; height: 3px; border-radius: 2px; vertical-align: middle; margin-right: -6px; }
  .key.emp { background: var(--empiris); }
  .key.teo { background: repeating-linear-gradient(90deg, var(--teoretis) 0 5px, transparent 5px 8px); }
</style>
