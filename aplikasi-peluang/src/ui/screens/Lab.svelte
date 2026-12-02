<script lang="ts">
  import SimPanel from '../components/SimPanel.svelte';
  import Icon from '../components/Icon.svelte';
  import AppLogo from '../components/AppLogo.svelte';
  import MusicButton from '../components/MusicButton.svelte';
  import TutorButton from '../components/TutorButton.svelte';

  let object = $state<'koin' | 'dadu'>('koin');
  let showTheory = $state(true);
</script>

<header class="head light-bg">
  <div class="corner"><TutorButton /><MusicButton /><AppLogo /></div>
  <h1><span class="h-ic"><Icon name="flask" size={24} /></span> Lab Simulasi</h1>
  <p class="muted">Tebak dulu, lempar, lalu bandingkan hasilnya.</p>
</header>

<main class="wrap">
  <div class="tabs" role="tablist">
    <button type="button" role="tab" aria-selected={object === 'koin'} class:on={object === 'koin'} onclick={() => (object = 'koin')} data-testid="tab-koin"><Icon name="coin" size={18} /> Uang logam</button>
    <button type="button" role="tab" aria-selected={object === 'dadu'} class:on={object === 'dadu'} onclick={() => (object = 'dadu')} data-testid="tab-dadu"><Icon name="dice" size={18} /> Dadu</button>
  </div>
  <label class="toggle">
    <input type="checkbox" bind:checked={showTheory} />
    Tampilkan peluang teoretis sebagai pembanding
  </label>
  {#key `${object}-${showTheory}`}
    <SimPanel {object} {showTheory} allowPrediction buddy={2} />
  {/key}
</main>

<style>
  .head { position: relative; padding: 20px 16px 4px; max-width: 640px; margin: 0 auto; }
  .corner { position: absolute; right: 16px; top: 14px; display: flex; gap: 8px; align-items: center; }
  .head h1, .head p { padding-right: 0; }
  .head { padding-top: 70px; }
  h1 { margin: 0; font-size: 24px; }
  .head p { margin: 2px 0 0; }
  .wrap { padding: 12px 16px; display: grid; gap: 12px; max-width: 640px; margin: 0 auto; }
  .tabs { display: grid; grid-template-columns: 1fr 1fr; background: var(--surface-alt); border-radius: 999px; padding: 4px; }
  .h-ic { color: var(--primary); }
  .tabs button { display: inline-flex; align-items: center; justify-content: center; gap: 6px; border: none; background: none; border-radius: 999px; min-height: 44px; font-weight: 800; color: var(--text-muted); }
  .tabs button.on { background: var(--surface); color: var(--primary); box-shadow: var(--shadow); }
  .toggle { display: flex; gap: 10px; align-items: center; font-size: 15px; min-height: 44px; }
  .toggle input { width: 22px; height: 22px; accent-color: var(--primary); }
</style>
