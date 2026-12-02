<script lang="ts">
  /** Tombol musik nyala/mati di pojok kanan atas. Nonaktif jika file lagu belum ditaruh. */
  import { app } from '../../app/state.svelte';
  import { music, setMusic } from '../../app/music.svelte';
  import Icon from './Icon.svelte';

  const on = $derived(app.settings.music && music.available);
</script>

<button
  type="button"
  class="mbtn"
  class:on
  aria-pressed={on}
  disabled={!music.available}
  onclick={() => setMusic(!app.settings.music)}
  title={music.available ? (on ? 'Matikan musik' : 'Nyalakan musik') : 'Belum ada file musik'}
  aria-label={music.available ? (on ? 'Matikan musik' : 'Nyalakan musik') : 'Musik belum tersedia'}
  data-testid="musik-cepat"
>
  <Icon name={on ? 'music' : 'music-off'} size={20} />
</button>

<style>
  .mbtn { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; border: 2px solid var(--border); background: var(--surface); color: var(--primary); box-shadow: var(--shadow); }
  .mbtn.on { background: var(--primary); border-color: var(--primary); color: var(--on-primary); }
  .mbtn:disabled { opacity: 0.5; cursor: default; }
</style>
