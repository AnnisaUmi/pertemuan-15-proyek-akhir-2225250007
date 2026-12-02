<script lang="ts">
  /** Layar pembuka: siswa memilih 3D atau Gambar sederhana (FR-20, interview ronde 4 no. 3). */
  import { app, updateSettings } from '../../app/state.svelte';
  import WelcomeArt from '../illustrations/WelcomeArt.svelte';
  import CustomArt from '../illustrations/CustomArt.svelte';
  import { art } from '../../app/custom-art.svelte';
  import AppLogo from '../components/AppLogo.svelte';

  function pilih(light: boolean) {
    updateSettings({ lightMode: light, displayChosen: true });
  }
</script>

<main class="ob">
  <span class="logo-r"><AppLogo size={44} /></span>
  {#if art.chars.length || art.group}<div class="ca"><CustomArt compact /></div>{:else if art.checked}<WelcomeArt />{:else}<div class="ca-wait"></div>{/if}
  <h1>Selamat datang di<br /><span>PeluangKu EmpirisTeoretis</span></h1>
  <p>Pilih tampilan simulasi yang kamu suka:</p>
  <div class="choices">
    <button type="button" class="card choice" onclick={() => pilih(false)} disabled={!app.webgl} data-testid="pilih-3d">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <polygon points="50,10 88,30 88,72 50,92 12,72 12,30" fill="#fbfaf7" stroke="#cfc8d2" stroke-width="3" />
        <polygon points="50,10 88,30 50,50 12,30" fill="#f0eef3" />
        <circle cx="50" cy="30" r="5" fill="#2b2d42" />
        <circle cx="30" cy="58" r="5" fill="#2b2d42" /><circle cx="70" cy="58" r="5" fill="#2b2d42" />
      </svg>
      <strong>3D</strong>
      <span class="muted">{app.webgl ? 'Dadu dan koin bisa berputar' : 'Ponsel ini belum mendukung 3D'}</span>
    </button>
    <button type="button" class="card choice" onclick={() => pilih(true)} data-testid="pilih-2d">
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <rect x="14" y="14" width="72" height="72" rx="14" fill="#fbfaf7" stroke="#cfc8d2" stroke-width="3" />
        <circle cx="34" cy="34" r="6" fill="#2b2d42" /><circle cx="50" cy="50" r="6" fill="#2b2d42" /><circle cx="66" cy="66" r="6" fill="#2b2d42" />
      </svg>
      <strong>Gambar sederhana</strong>
      <span class="muted">Ringan untuk semua ponsel</span>
    </button>
  </div>
  <p class="muted small">Bisa diganti nanti di menu Saya.</p>
</main>

<style>
  .logo-r { position: absolute; right: 16px; top: 16px; }
  .ca { width: min(100%, 360px); margin: 0 auto; }
  .ca-wait { height: 170px; }
  .ob { position: relative; min-height: 100vh; padding: 32px 16px; display: grid; align-content: center; gap: 16px; max-width: 520px; margin: 0 auto; text-align: center; }
  h1 { margin: 0; font-size: 22px; }
  h1 span { color: var(--primary); }
  p { margin: 0; }
  .choices { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
  .choice { display: grid; justify-items: center; gap: 6px; border: 2px solid var(--border); }
  .choice:hover:not(:disabled) { border-color: var(--serenity); }
  .choice:disabled { opacity: 0.5; }
  svg { width: 72px; height: 72px; }
  .choice span { font-size: 14px; }
  .small { font-size: 14px; }
</style>
