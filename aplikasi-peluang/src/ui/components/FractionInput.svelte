<script lang="ts">
  /**
   * Isian pecahan bertingkat + papan angka di layar (FR-40, design.md §5.5).
   * Tanpa keyboard Android. Bisa beralih ke desimal / persen.
   */
  import { untrack } from 'svelte';

  type Form = 'pecahan' | 'desimal' | 'persen';

  let {
    form = $bindable('pecahan' as Form),
    disabled = false,
    allowSwitch = true,
    onchange,
  }: {
    form?: Form;
    disabled?: boolean;
    allowSwitch?: boolean;
    onchange?: (raw: string) => void;
  } = $props();

  let num = $state('');
  let den = $state('');
  let dec = $state('');
  let active = $state<'num' | 'den'>('num');

  const raw = $derived(
    form === 'pecahan' ? (num || den ? `${num}/${den}` : '') : form === 'persen' ? (dec ? `${dec}%` : '') : dec,
  );

  // untrack: hanya `raw` yang memicu efek ini, bukan state yang dibaca di dalam callback induk
  $effect(() => {
    const r = raw;
    untrack(() => onchange?.(r));
  });

  export function clear() {
    num = den = dec = '';
    active = 'num';
  }

  function press(k: string) {
    if (disabled) return;
    if (form === 'pecahan') {
      if (k === '⌫') {
        if (active === 'den' && !den) active = 'num';
        else if (active === 'num') num = num.slice(0, -1);
        else den = den.slice(0, -1);
        return;
      }
      if (k === 'swap') {
        active = active === 'num' ? 'den' : 'num';
        return;
      }
      if (active === 'num' && num.length < 4) num += k;
      else if (active === 'den' && den.length < 4) den += k;
    } else {
      if (k === '⌫') dec = dec.slice(0, -1);
      else if (k === ',') {
        if (!dec.includes(',')) dec = (dec || '0') + ',';
      } else if (dec.replace(',', '').length < 6) dec += k;
    }
  }

  function setForm(f: Form) {
    form = f;
    clear();
  }

  const keys = $derived(
    form === 'pecahan'
      ? ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', 'swap']
      : ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', ','],
  );
</script>

<div class="fi" class:disabled>
  {#if form === 'pecahan'}
    <div class="stack" role="group" aria-label="Pecahan">
      <button
        type="button"
        class="box"
        class:active={active === 'num'}
        onclick={() => (active = 'num')}
        aria-label="Pembilang {num || 'kosong'}"
        data-testid="fi-num">{num || ' '}</button
      >
      <span class="lbl" class:on={active === 'num'}>pembilang</span>
      <div class="bar"></div>
      <button
        type="button"
        class="box"
        class:active={active === 'den'}
        onclick={() => (active = 'den')}
        aria-label="Penyebut {den || 'kosong'}"
        data-testid="fi-den">{den || ' '}</button
      >
      <span class="lbl" class:on={active === 'den'}>penyebut</span>
    </div>
  {:else}
    <div class="single">
      <div class="box wide active" aria-label="Jawaban {dec || 'kosong'}" data-testid="fi-dec">{dec || ' '}</div>
      {#if form === 'persen'}<span class="pct">%</span>{/if}
    </div>
  {/if}

  {#if allowSwitch}
    <div class="switch">
      {#if form === 'pecahan'}
        <button type="button" class="link" onclick={() => setForm('desimal')} {disabled}>Ubah ke desimal/persen</button>
      {:else}
        <button type="button" class="seg" class:on={form === 'desimal'} onclick={() => setForm('desimal')} {disabled}>Desimal</button>
        <button type="button" class="seg" class:on={form === 'persen'} onclick={() => setForm('persen')} {disabled}>Persen</button>
        <button type="button" class="link" onclick={() => setForm('pecahan')} {disabled}>Kembali ke pecahan</button>
      {/if}
    </div>
  {/if}

  <div class="pad">
    {#each keys as k (k)}
      <button type="button" class="key" class:fn={k === '⌫' || k === 'swap'} onclick={() => press(k)} {disabled} data-key={k}>
        {#if k === 'swap'}{active === 'num' ? '↓ Penyebut' : '↑ Pembilang'}{:else}{k}{/if}
      </button>
    {/each}
  </div>
</div>

<style>
  .fi { display: grid; gap: 12px; justify-items: center; }
  .fi.disabled { opacity: 0.7; }
  /* grid 3 kolom: kosong | kotak | label, agar pecahan tetap di tengah tanpa melebar di layar 320 px */
  .stack { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; column-gap: 10px; row-gap: 6px; width: 100%; }
  .stack .box, .stack .bar { grid-column: 2; }
  .stack .lbl { grid-column: 3; justify-self: start; }
  .box {
    min-width: 76px; height: 54px; padding: 0 12px;
    border: 2px solid var(--border); border-radius: 12px;
    background: var(--surface); font-size: 26px; font-weight: 800;
    display: grid; place-items: center; font-variant-numeric: tabular-nums;
  }
  .box.wide { min-width: 150px; }
  .box.active { border-color: var(--serenity); box-shadow: 0 0 0 3px color-mix(in srgb, var(--serenity) 30%, transparent); }
  .bar { width: 96px; height: 3px; border-radius: 2px; background: var(--text); justify-self: center; }
  .lbl { font-size: 13px; color: var(--text-muted); }
  .lbl.on { color: var(--primary); font-weight: 800; }
  .single { display: flex; align-items: center; gap: 8px; }
  .pct { font-size: 26px; font-weight: 800; }
  .switch { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
  .link { background: none; border: none; color: var(--primary); font-weight: 700; text-decoration: underline; min-height: 40px; }
  .seg { border: 2px solid var(--border); background: var(--surface); border-radius: 999px; padding: 4px 14px; min-height: 40px; font-weight: 700; }
  .seg.on { border-color: var(--primary); color: var(--primary); }
  .pad { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; width: 100%; max-width: 320px; }
  .key {
    min-height: 52px; border-radius: 12px; border: none;
    background: var(--surface-alt); font-size: 22px; font-weight: 800;
  }
  .key.fn { font-size: 15px; }
  .key:active { background: var(--rose); }
</style>
