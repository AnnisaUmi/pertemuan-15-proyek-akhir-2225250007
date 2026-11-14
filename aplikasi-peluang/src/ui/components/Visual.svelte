<script lang="ts">
  /** Visual segmen materi: tabel, rumus (satu per satu, FR-04), Kartu Pembeda (FR-06), simulasi. */
  import type { Visual } from '../../app/types';
  import { Fraction, formatDecimal } from '../../domain/fraction';
  import SimPanel from './SimPanel.svelte';

  let { visual }: { visual: Visual } = $props();
  let showExample = $state(false);
  let answer = $state<'ya' | 'tidak' | null>(null);
</script>

{#if visual.type === 'table'}
  <div class="card">
    <table>
      {#if visual.caption}<caption>{visual.caption}</caption>{/if}
      <thead><tr><th>{visual.head[0]}</th><th>{visual.head[1]}</th></tr></thead>
      <tbody>
        {#each visual.rows as [a, b], i (i)}
          <tr class:sum={a === 'Jumlah'}><td>{a}</td><td class="num">{b}</td></tr>
        {/each}
      </tbody>
    </table>
  </div>
{:else if visual.type === 'formula'}
  <div class="formula card {visual.kind}" data-testid="formula">
    <span class="tag {visual.kind}">Peluang {visual.kind}</span>
    <div class="frac">
      <span>{visual.top}</span>
      <span class="line"></span>
      <span>{visual.bottom}</span>
    </div>
    {#if visual.example}
      {@const f = new Fraction(visual.example.top, visual.example.bottom)}
      {#if showExample}
        <div class="example" data-testid="formula-example">
          <span class="eq">=</span>
          <span class="frac big"><span>{f.num}</span><span class="line"></span><span>{f.den}</span></span>
          <span class="eq">≈ {formatDecimal(f.toDecimal(3))}</span>
        </div>
      {:else}
        <button type="button" class="btn" onclick={() => (showExample = true)}>Masukkan angkanya</button>
      {/if}
    {/if}
  </div>
{:else if visual.type === 'compare'}
  <div class="compare card" data-testid="compare">
    <p class="q">Apakah ada <strong>data hasil percobaan</strong>?</p>
    <div class="two">
      <button type="button" class="opt empiris" class:sel={answer === 'ya'} onclick={() => (answer = 'ya')}>
        <strong>Ya</strong><span>dilempar sekian kali, muncul sekian kali</span>
      </button>
      <button type="button" class="opt teoretis" class:sel={answer === 'tidak'} onclick={() => (answer = 'tidak')}>
        <strong>Tidak</strong><span>hanya benda dan semua kemungkinannya</span>
      </button>
    </div>
    {#if answer === 'ya'}
      <p class="res empiris">→ Pakai <strong>peluang empiris</strong>: muncul ÷ seluruh percobaan.</p>
    {:else if answer === 'tidak'}
      <p class="res teoretis">→ Pakai <strong>peluang teoretis</strong>: n(A) ÷ n(S).</p>
    {/if}
  </div>
{:else if visual.type === 'sim' && visual.object !== 'dua-dadu'}
  <SimPanel object={visual.object} event={visual.event} showTheory={visual.showTheory} />
{/if}

<style>
  table { width: 100%; border-collapse: collapse; }
  caption { text-align: left; font-weight: 800; padding-bottom: 6px; }
  th, td { padding: 8px; border-bottom: 1px solid var(--border); text-align: left; }
  th { font-size: 14px; color: var(--text-muted); }
  .num { font-weight: 800; font-variant-numeric: tabular-nums; }
  tr.sum td { border-bottom: none; font-weight: 800; }
  .formula { display: grid; gap: 12px; justify-items: center; text-align: center; border-top: 5px solid var(--primary); }
  .formula.empiris { border-top-color: var(--empiris); }
  .formula.teoretis { border-top-color: var(--teoretis); }
  .frac { display: inline-grid; justify-items: center; gap: 4px; font-weight: 700; }
  .frac .line { width: 100%; min-width: 40px; height: 3px; background: var(--text); border-radius: 2px; }
  .frac.big { font-size: 28px; font-weight: 800; }
  .example { display: flex; align-items: center; gap: 10px; }
  .eq { font-size: 24px; font-weight: 800; }
  .compare .q { margin: 0 0 12px; font-size: 18px; }
  .two { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .opt { display: grid; gap: 4px; padding: 14px 10px; border-radius: 14px; border: 2px solid var(--border); background: var(--surface); }
  .opt span { font-size: 14px; color: var(--text-muted); }
  .opt.empiris strong { color: var(--empiris); }
  .opt.teoretis strong { color: var(--teoretis); }
  .opt.empiris.sel { border-color: var(--empiris); }
  .opt.teoretis.sel { border-color: var(--teoretis); }
  .res { margin: 12px 0 0; padding: 10px; border-radius: 10px; background: var(--surface-alt); }
  .res.empiris strong { color: var(--empiris); }
  .res.teoretis strong { color: var(--teoretis); }
</style>
