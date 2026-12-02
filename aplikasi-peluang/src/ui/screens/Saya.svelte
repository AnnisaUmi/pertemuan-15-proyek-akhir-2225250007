<script lang="ts">
  /** Rapor latihan + pengaturan siswa (FR-20, FR-35, FR-36). */
  import { lessons, itemsOfLesson } from '../../data/content-loader';
  import { itemRecords, resetAll, type ItemRecord } from '../../app/progress';
  import { app, updateSettings } from '../../app/state.svelte';
  import { music, setMusic } from '../../app/music.svelte';
  import Icon, { type IconName } from '../components/Icon.svelte';
  import AppLogo from '../components/AppLogo.svelte';
  import CharSticker from '../illustrations/CharSticker.svelte';
  import MusicButton from '../components/MusicButton.svelte';
  import TutorButton from '../components/TutorButton.svelte';

  type Theme = 'light' | 'dark' | 'system';
  const THEMES: { v: Theme; t: string; icon: IconName }[] = [
    { v: 'light', t: 'Terang', icon: 'sun' },
    { v: 'dark', t: 'Gelap', icon: 'moon' },
    { v: 'system', t: 'Ikuti ponsel', icon: 'phone' },
  ];

  let recs = $state<Map<string, ItemRecord>>(new Map());
  let confirmReset = $state(false);
  let info = $state('');

  async function load() {
    recs = await itemRecords();
  }
  $effect(() => {
    void load();
  });

  const rows = $derived(
    lessons.map((l) => {
      const its = itemsOfLesson(l);
      const got = its.reduce((s, i) => s + (recs.get(i.id)?.best ?? 0), 0);
      const benar = its.filter((i) => recs.get(i.id)?.correct).length;
      return { l, got, max: its.length * 3, benar, n: its.length };
    }),
  );
  const totalGot = $derived(rows.reduce((s, r) => s + r.got, 0));
  const totalMax = $derived(rows.reduce((s, r) => s + r.max, 0));

  async function doReset() {
    await resetAll();
    confirmReset = false;
    info = 'Semua progres dan skor sudah dihapus.';
    await load();
  }
</script>

<header class="head light-bg"><div class="me"><h1>Saya</h1><CharSticker n={3} size={70} motion="nod" tilt={0} cheer={totalGot} /></div><div class="corner"><TutorButton /><MusicButton /><AppLogo /></div></header>

<main class="wrap">
  <section class="card" data-testid="rapor">
    <h2><span class="h-ic"><Icon name="chart" size={20} /></span> Rapor latihan</h2>
    <p class="total">Total skor <strong data-testid="rapor-total">{totalGot}</strong> dari {totalMax}</p>
    <table>
      <thead><tr><th>Modul</th><th>Benar</th><th>Skor</th></tr></thead>
      <tbody>
        {#each rows as r (r.l.id)}
          <tr><td>{r.l.order}. {r.l.title}</td><td>{r.benar}/{r.n}</td><td><strong>{r.got}</strong>/{r.max}</td></tr>
        {/each}
      </tbody>
    </table>
  </section>

  <section class="card settings">
    <h2><span class="h-ic"><Icon name="sparkle" size={20} /></span> Pengaturan</h2>

    <fieldset>
      <legend>Tema</legend>
      <div class="seg">
        {#each THEMES as { v, t, icon } (v)}
          <button type="button" class:on={app.settings.theme === v} aria-pressed={app.settings.theme === v} onclick={() => updateSettings({ theme: v })} data-testid="tema-{v}"><Icon name={icon} size={18} />{t}</button>
        {/each}
      </div>
    </fieldset>

    <fieldset>
      <legend>Tampilan simulasi</legend>
      <div class="seg">
        <button type="button" class:on={!app.settings.lightMode} aria-pressed={!app.settings.lightMode} disabled={!app.webgl} onclick={() => updateSettings({ lightMode: false })}><Icon name="cube" size={18} />3D</button>
        <button type="button" class:on={app.settings.lightMode} aria-pressed={app.settings.lightMode} onclick={() => updateSettings({ lightMode: true })} data-testid="mode-ringan"><Icon name="image" size={18} />Gambar sederhana</button>
      </div>
      {#if !app.webgl}<p class="muted small">Ponsel ini tidak mendukung 3D, jadi memakai Gambar sederhana.</p>{/if}
    </fieldset>

    <label class="sw">
      <span class="lbl"><Icon name="volume" size={20} /> Suara lempar koin/dadu</span>
      <input type="checkbox" checked={app.settings.sound} onchange={(e) => updateSettings({ sound: e.currentTarget.checked })} />
    </label>
    <label class="sw">
      <span class="lbl"><Icon name="vibrate" size={20} /> Getar saat mendarat</span>
      <input type="checkbox" checked={app.settings.haptics} onchange={(e) => updateSettings({ haptics: e.currentTarget.checked })} />
    </label>
    <label class="sw">
      <span class="lbl"><Icon name="music" size={20} /> Musik latar</span>
      <input type="checkbox" checked={app.settings.music && music.available} disabled={!music.available} onchange={(e) => setMusic(e.currentTarget.checked)} data-testid="musik" />
    </label>
    {#if music.checked && !music.available}
      <p class="muted small">Belum ada file lagu. Taruh lagu yang boleh kamu pakai di <code>public/audio/musik-latar.mp3</code>, lalu buka ulang aplikasi.</p>
    {/if}
    <label class="sw">
      <span class="lbl"><Icon name="motion" size={20} /> Animasi karakter</span>
      <input type="checkbox" checked={app.settings.motion} onchange={(e) => updateSettings({ motion: e.currentTarget.checked })} data-testid="animasi" />
    </label>
    <label class="sw">
      <span class="lbl"><Icon name="sparkle" size={20} /> Tutor AI (butuh internet)</span>
      <input type="checkbox" checked={app.settings.aiTutor} onchange={(e) => updateSettings({ aiTutor: e.currentTarget.checked })} data-testid="tutor-sakelar" />
    </label>
  </section>

  <section class="card">
    <h2>Data belajar</h2>
    {#if confirmReset}
      <p>Hapus semua progres dan skor di ponsel ini?</p>
      <div class="row">
        <button type="button" class="btn" onclick={() => (confirmReset = false)}>Batal</button>
        <button type="button" class="btn primary" onclick={doReset} data-testid="ya-hapus">Ya, hapus</button>
      </div>
    {:else}
      <button type="button" class="btn" onclick={() => (confirmReset = true)} data-testid="hapus-progres"><Icon name="trash" size={18} />Hapus progres</button>
    {/if}
    {#if info}<p class="muted" role="status">{info}</p>{/if}
  </section>
</main>

<style>
  .head { padding: 20px 16px 4px; max-width: 640px; margin: 0 auto; display: flex; justify-content: space-between; align-items: center; }
  .corner { display: flex; gap: 8px; align-items: center; }
  .me { display: flex; align-items: center; gap: 12px; }
  h1 { margin: 0; font-size: 24px; }
  .wrap { padding: 12px 16px; display: grid; gap: 12px; max-width: 640px; margin: 0 auto; }
  h2 { margin: 0 0 8px; font-size: 19px; }
  .total { margin: 0 0 8px; }
  table { width: 100%; border-collapse: collapse; font-size: 15px; }
  th, td { text-align: left; padding: 6px 4px; border-bottom: 1px solid var(--border); }
  th { font-size: 13px; color: var(--text-muted); }
  fieldset { border: none; padding: 0; margin: 0 0 14px; }
  legend { font-weight: 700; margin-bottom: 6px; }
  .seg { display: flex; background: var(--surface-alt); border-radius: 999px; padding: 4px; gap: 4px; }
  .h-ic { color: var(--primary); }
  .lbl { display: inline-flex; align-items: center; gap: 8px; }
  .seg button { display: inline-flex; align-items: center; justify-content: center; gap: 6px; flex: 1; border: none; background: none; border-radius: 999px; min-height: 44px; font-weight: 700; color: var(--text-muted); }
  .seg button { min-width: 0; padding: 4px 6px; }
  @media (max-width: 420px) {
    .seg button { flex-direction: column; gap: 2px; font-size: 13px; line-height: 1.2; min-height: 56px; }
  }
  .seg button.on { background: var(--surface); color: var(--primary); box-shadow: var(--shadow); }
  .seg button:disabled { opacity: 0.4; }
  .sw { display: flex; justify-content: space-between; align-items: center; min-height: 52px; border-top: 1px solid var(--border); }
  .sw input { width: 24px; height: 24px; accent-color: var(--primary); }
  .small { font-size: 13px; margin: 6px 0 0; }
  .row { display: flex; gap: 10px; }
  .row .btn { flex: 1; }
</style>
