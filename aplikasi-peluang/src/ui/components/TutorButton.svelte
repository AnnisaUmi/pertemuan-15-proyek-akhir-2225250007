<script lang="ts">
  /** Tombol pembuka Tutor AI di header (bukan tombol mengambang, agar tidak menutupi tombol/konten lain). */
  import { app } from '../../app/state.svelte';
  import { tutor } from '../../app/tutor.svelte';
  import Icon from './Icon.svelte';
</script>

{#if app.settings.aiTutor}
  <button type="button" class="tbtn" onclick={() => (tutor.open = true)} aria-label="Tanya Tutor AI" title="Tanya Tutor AI" data-testid="tutor-buka">
    <Icon name="sparkle" size={18} /><span>Tutor</span>
  </button>
{/if}

<style>
  .tbtn { display: inline-flex; align-items: center; gap: 4px; height: 44px; padding: 0 12px; border-radius: 999px; border: none;
    background: var(--primary); color: var(--on-primary); font-weight: 800; font-size: 14px; box-shadow: var(--shadow); flex: none; }
  /* layar sempit: ikon saja (label tetap dibaca pembaca layar lewat aria-label) */
  @media (max-width: 360px) { .tbtn { width: 44px; padding: 0; justify-content: center; } .tbtn span { display: none; } }
</style>
