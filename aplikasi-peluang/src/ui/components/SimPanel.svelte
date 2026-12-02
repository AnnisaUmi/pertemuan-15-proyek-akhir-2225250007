<script lang="ts">
  /**
   * Simulasi lempar koin/dadu (FR-15–FR-20a): 3D three.js atau 2D (Mode Ringan),
   * 1×/10×/100×/1000×, tabel frekuensi otomatis, grafik konvergensi, prediksi.
   */
  import { onDestroy } from 'svelte';
  import {
    Events,
    OUTCOME_LABEL,
    appendOutcomes,
    empiricalProbability,
    rollOnce,
    runningRelativeFrequency,
    sampleSpace,
    simulate,
    theoreticalProbability,
    type SimulationResult,
  } from '../../domain/probability';
  import { createCryptoRng } from '../../domain/rng';
  import { formatDecimal } from '../../domain/fraction';
  import { app, updateSettings } from '../../app/state.svelte';
  import { playLand, playThrow } from '../../app/feedback-fx';
  import { db, LOCAL_CODE } from '../../data/db';
  import Sim2D from './Sim2D.svelte';
  import ConvergenceChart from './ConvergenceChart.svelte';
  import Icon from './Icon.svelte';
  import StageArt from '../illustrations/StageArt.svelte';
  import CharSticker from '../illustrations/CharSticker.svelte';
  import type { SimScene3D } from '../../three/sim-scene';

  let {
    object,
    event: initialEvent,
    showTheory = false,
    allowPrediction = false,
    buddy = 0,
  }: { object: 'koin' | 'dadu'; event?: string; showTheory?: boolean; allowPrediction?: boolean; buddy?: number } = $props();
  /** teman karakter di panggung (Lab): melompat tiap lemparan, berputar gembira setelah 100× / 1000× */
  let throws = $state(0);
  let cheers = $state(0);

  const rng = createCryptoRng();
  const space = $derived(sampleSpace(object));
  // svelte-ignore state_referenced_locally (komponen dipasang ulang dengan {#key} saat props berubah)
  let result = $state<SimulationResult>(simulate(object, 0, rng));
  let last = $state<string | null>(null);
  let tick = $state(0);
  let busy = $state(false);
  // svelte-ignore state_referenced_locally (komponen dipasang ulang dengan {#key} saat props berubah)
  let event = $state(initialEvent ?? (object === 'koin' ? 'G' : '3'));
  let announce = $state('');
  let lowFps = $state(false);

  // prediksi (FR-19)
  const PRED_N = 20;
  // svelte-ignore state_referenced_locally (komponen dipasang ulang dengan {#key} saat props berubah)
  let prediction = $state(Math.round(PRED_N / (object === 'koin' ? 2 : 6)));
  let predResult = $state<{ pred: number; actual: number } | null>(null);

  const label = (o: string) => (object === 'koin' ? OUTCOME_LABEL[o] : `Mata ${o}`);
  const eventLabel = $derived(object === 'koin' ? `muncul ${OUTCOME_LABEL[event]?.toLowerCase()}` : `muncul mata ${event}`);
  const theory = $derived(theoreticalProbability(object, Events.muncul(event)));
  const running = $derived(runningRelativeFrequency(result.outcomes, Events.muncul(event)));

  // ---- 3D (lazy) ----
  let host = $state<HTMLDivElement>();
  let scene: SimScene3D | null = null;
  const use3D = $derived(!app.settings.lightMode && app.webgl);

  $effect(() => {
    if (use3D && host && !scene) {
      const el = host;
      import('../../three/sim-scene').then(({ SimScene3D }) => {
        if (!use3D || scene || !el.isConnected) return;
        scene = new SimScene3D(el, object);
        scene.onLowFps = () => {
          if (!app.settings.lowFpsHintShown) lowFps = true;
        };
        if (last) void scene.show(last, true);
      });
    }
    if (!use3D && scene) {
      scene.dispose();
      scene = null;
    }
  });
  onDestroy(() => scene?.dispose());

  async function lempar(n: number) {
    if (!busy) {
      throws++;
      if (n >= 100) cheers++;
    }
    if (busy) return;
    busy = true;
    predResult = null;
    if (n === 1) {
      const o = rollOnce(object, rng); // hasil ditentukan dulu oleh RNG
      playThrow();
      if (scene) await scene.show(o);
      result = appendOutcomes(result, [o]);
      last = o;
      tick++;
      playLand();
      announce = `Hasil: ${label(o)}. Total ${result.n} lemparan.`;
    } else {
      // mode cepat: tanpa animasi per lemparan, satu bunyi di akhir (FR-16, FR-36)
      const batch = simulate(object, n, rng);
      result = appendOutcomes(result, batch.outcomes);
      last = batch.outcomes[batch.outcomes.length - 1] ?? null;
      tick++;
      if (scene && last) await scene.show(last, true);
      playLand();
      announce = `${n} lemparan selesai. Total ${result.n} lemparan.`;
    }
    busy = false;
    void simpan();
    return;
  }

  async function lemparPrediksi() {
    const before = result.frequencies[event] ?? 0;
    await lempar(PRED_N);
    predResult = { pred: prediction, actual: (result.frequencies[event] ?? 0) - before };
  }

  function ulang() {
    result = simulate(object, 0, rng);
    last = null;
    tick++;
    predResult = null;
    announce = 'Hasil dihapus.';
  }

  async function simpan() {
    try {
      await db.simulations.add({
        studentCode: LOCAL_CODE,
        object,
        n: result.n,
        frequencies: { ...result.frequencies },
        prediction: predResult ? predResult.pred : null,
        timestamp: new Date().toISOString(),
      });
    } catch {
      /* penyimpanan tidak tersedia */
    }
  }
</script>

<section class="sim card" data-testid="sim-{object}">
  <div class="stage">
    <StageArt {object} {tick} />
    {#if buddy}
      <span class="buddy"><CharSticker n={buddy} size={72} motion="sway" tilt={-6} tick={throws} cheer={cheers} /></span>
    {/if}
    {#if use3D}
      <div class="three" bind:this={host}></div>
    {:else}
      <Sim2D {object} outcome={last} {tick} />
    {/if}
    <div class="last" aria-hidden="true">
      {#if last}Hasil: <strong>{label(last)}</strong>{:else}Tekan Lempar{/if}
    </div>
  </div>
  <p class="sr" aria-live="polite">{announce}</p>

  <div class="throws">
    {#each [1, 10, 100, 1000] as n (n)}
      <button type="button" class="btn" class:primary={n === 1} disabled={busy} onclick={() => lempar(n)} data-testid="lempar-{n}">
        {#if n === 1}<Icon name={object === 'koin' ? 'coin' : 'dice'} size={18} />Lempar{:else}{n}×{/if}
      </button>
    {/each}
  </div>

  {#if allowPrediction}
    <div class="pred">
      <p><span class="pi"><Icon name="target" size={18} /></span> Tebak dulu: dari <strong>{PRED_N} lemparan</strong>, berapa kali <strong>{eventLabel}</strong>?</p>
      <div class="stepper">
        <button type="button" class="round" onclick={() => (prediction = Math.max(0, prediction - 1))} aria-label="Kurangi">−</button>
        <span class="pv" data-testid="prediksi">{prediction}</span>
        <button type="button" class="round" onclick={() => (prediction = Math.min(PRED_N, prediction + 1))} aria-label="Tambah">+</button>
        <button type="button" class="btn" disabled={busy} onclick={lemparPrediksi} data-testid="lempar-prediksi">Lempar {PRED_N}× dan bandingkan</button>
      </div>
      {#if predResult}
        <p class="pr" data-testid="hasil-prediksi">
          Tebakanmu <strong>{predResult.pred}</strong>, hasil nyata <strong>{predResult.actual}</strong>.
          {predResult.pred === predResult.actual ? 'Tepat sekali!' : 'Hasil percobaan bisa berbeda dari tebakan. Itu wajar.'}
        </p>
      {/if}
    </div>
  {/if}

  <div class="tablewrap">
    <table data-testid="tabel-hasil">
      <caption><Icon name="table" size={18} /> Tabel hasil percobaan ({result.n} lemparan)</caption>
      <thead>
        <tr>
          <th>Hasil</th><th>Banyak muncul</th><th class="emp">Peluang empiris</th>
          {#if showTheory}<th class="teo">Peluang teoretis</th>{/if}
        </tr>
      </thead>
      <tbody>
        {#each space as o (o)}
          {@const f = result.frequencies[o] ?? 0}
          {@const p = empiricalProbability(result, Events.muncul(o))}
          <tr class:hl={o === event}>
            <td>
              <button type="button" class="ev" onclick={() => (event = o)} aria-pressed={o === event} title="Tampilkan di grafik">{label(o)}</button>
            </td>
            <td class="num">{f}</td>
            <td class="num emp">{p ? `${p.num}/${p.den} ≈ ${formatDecimal(p.toDecimal(3))}` : '–'}</td>
            {#if showTheory}{@const t = theoreticalProbability(object, Events.muncul(o))}<td class="num teo">{t.num}/{t.den} ≈ {formatDecimal(t.toDecimal(3))}</td>{/if}
          </tr>
        {/each}
      </tbody>
      <tfoot>
        <tr><td>Jumlah</td><td class="num">{result.n}</td><td class="num emp">{result.n ? '1' : '–'}</td>{#if showTheory}<td class="num teo">1</td>{/if}</tr>
      </tfoot>
    </table>
  </div>

  {#if result.n > 0}
    <ConvergenceChart values={running} theory={showTheory ? theory.toDecimal(4) : null} label={eventLabel} />
    <p class="hintline muted">Ketuk nama hasil di tabel untuk mengganti kejadian di grafik.</p>
  {/if}

  <button type="button" class="link" onclick={ulang} disabled={busy || result.n === 0}><Icon name="trash" size={16} /> Hapus hasil dan mulai lagi</button>
</section>

{#if lowFps}
  <div class="sheet" role="dialog" aria-label="Saran tampilan">
    <p>Gambarnya patah-patah? Ganti ke Gambar sederhana?</p>
    <div class="row">
      <button type="button" class="btn primary" onclick={() => { updateSettings({ lightMode: true, lowFpsHintShown: true }); lowFps = false; }}>Ganti sekarang</button>
      <button type="button" class="btn" onclick={() => { updateSettings({ lowFpsHintShown: true }); lowFps = false; }}>Tetap 3D</button>
    </div>
  </div>
{/if}

<style>
  .sim { display: grid; gap: 14px; }
  .stage { position: relative; height: 220px; border-radius: 12px; background: var(--surface-alt); overflow: hidden; }
  .stage > :global(.wrap) { position: relative; z-index: 1; }
  .three { position: absolute; inset: 0; z-index: 1; }
  /* teman karakter (Lab): pojok kiri bawah, di atas kanvas agar bisa diketuk, jauh dari koin/dadu di tengah */
  .buddy { position: absolute; left: 10px; bottom: 8px; z-index: 3; }
  .three :global(canvas) { display: block; width: 100% !important; height: 100% !important; }
  /* label hasil di pojok kiri atas, di atas ilustrasi, agar selalu terbaca */
  .last { position: absolute; left: 8px; top: 8px; z-index: 2; padding: 4px 12px; border-radius: 999px; background: var(--surface); box-shadow: var(--shadow); font-size: 14px; }
  .pi { color: var(--primary); }
  .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
  /* Lempar selebar penuh, 10×/100×/1000× di bawahnya: muat di layar 320 px */
  .throws { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
  .throws .btn { padding: 0 6px; }
  .throws .btn:first-child { grid-column: 1 / -1; }
  .pred { background: var(--surface-alt); border-radius: 12px; padding: 12px; }
  .pred p { margin: 0 0 8px; }
  .stepper { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
  .round { width: 44px; height: 44px; border-radius: 50%; border: 2px solid var(--border); background: var(--surface); font-size: 22px; font-weight: 800; }
  .pv { min-width: 32px; text-align: center; font-size: 22px; font-weight: 800; }
  .pr { margin: 10px 0 0 !important; }
  .tablewrap { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; font-size: 15px; }
  caption { text-align: left; font-weight: 800; padding-bottom: 6px; }
  th, td { padding: 6px 8px; border-bottom: 1px solid var(--border); text-align: left; }
  th { font-size: 13px; color: var(--text-muted); }
  th.emp { color: var(--empiris); }
  th.teo { color: var(--teoretis); }
  td.num { font-variant-numeric: tabular-nums; }
  td.emp { color: var(--empiris); font-weight: 700; }
  td.teo { color: var(--teoretis); }
  tr.hl td { background: color-mix(in srgb, var(--rose) 35%, transparent); }
  tfoot td { font-weight: 800; border-bottom: none; }
  .ev { background: none; border: none; padding: 4px 0; text-decoration: underline dotted; text-underline-offset: 3px; font-weight: 700; }
  .hintline { margin: 0; font-size: 13px; }
  .link { background: none; border: none; color: var(--primary); text-decoration: underline; justify-self: start; min-height: 40px; padding: 0; }
  .link:disabled { opacity: 0.4; }
  .sheet {
    position: fixed; left: 12px; right: 12px; bottom: 76px; z-index: 30;
    background: var(--surface); box-shadow: var(--shadow); border: 1px solid var(--border);
    border-radius: 16px; padding: 14px;
  }
  .sheet p { margin: 0 0 10px; font-weight: 700; }
  .sheet .row { display: flex; gap: 10px; }
  .sheet .btn { flex: 1; }
</style>
