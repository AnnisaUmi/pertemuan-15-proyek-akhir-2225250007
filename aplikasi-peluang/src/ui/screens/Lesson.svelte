<script lang="ts">
  /**
   * Pelajaran per segmen (FR-01–FR-03): satu konsep per layar, siswa menekan Lanjut sendiri,
   * bisa Kembali dan Ulangi. Langkah "Cara" muncul satu per satu (FR-04).
   */
  import { getItem, getLesson, itemsOfLesson } from '../../data/content-loader';
  import { onDestroy } from 'svelte';
  import { tutorCtx } from '../../app/tutor.svelte';
  import { lessonProgress, markSeen } from '../../app/progress';
  import { go } from '../../app/state.svelte';
  import type { ItemResult, Phase } from '../../app/types';
  import { rich } from '../util/rich';
  import ItemCard from '../components/ItemCard.svelte';
  import Visual from '../components/Visual.svelte';
  import Icon from '../components/Icon.svelte';
  import CelebrateArt from '../illustrations/CelebrateArt.svelte';
  import CustomArt from '../illustrations/CustomArt.svelte';
  import { art } from '../../app/custom-art.svelte';
  import AppLogo from '../components/AppLogo.svelte';
  import TutorButton from '../components/TutorButton.svelte';

  let { lessonId }: { lessonId: string } = $props();
  // svelte-ignore state_referenced_locally (komponen dipasang ulang dengan {#key} saat props berubah)
  const lesson = getLesson(lessonId)!;

  let index = $state(0);
  let loaded = $state(false);
  let replayKey = $state(0);
  let revealed = $state(1);
  let results = $state<Record<string, ItemResult>>({});
  let finished = $state(false);

  $effect(() => {
    void lessonProgress(lesson).then((p) => {
      index = p.seen >= p.total ? 0 : p.lastIndex; // lanjut dari posisi terakhir (NFR-10)
      loaded = true;
    });
  });

  const seg = $derived(lesson.segments[index]!);
  const item = $derived(seg.itemId ? getItem(seg.itemId) : undefined);

  // konteks untuk Tutor AI: pelajaran yang dibuka + soal latihan yang sedang dikerjakan
  $effect(() => {
    tutorCtx.screen = 'Pelajaran';
    tutorCtx.lesson = lesson.title;
    tutorCtx.item = item ? item.stem : '';
  });
  onDestroy(() => {
    tutorCtx.lesson = '';
    tutorCtx.item = '';
  });
  const canNext = $derived(
    seg.phase === 'latihan' ? !!results[seg.itemId!] : seg.phase === 'cara' && seg.steps ? revealed >= seg.steps.length : true,
  );

  $effect(() => {
    if (loaded) void markSeen(lesson, index);
  });

  const PHASES: { id: Phase; label: string }[] = [
    { id: 'pengertian', label: 'Pengertian' },
    { id: 'contoh', label: 'Contoh' },
    { id: 'cara', label: 'Cara' },
    { id: 'latihan', label: 'Latihan' },
  ];

  function move(to: number) {
    index = to;
    revealed = 1;
    replayKey++;
    window.scrollTo({ top: 0 });
  }
  function next() {
    if (index < lesson.segments.length - 1) move(index + 1);
    else finished = true;
  }

  const allItems = itemsOfLesson(lesson);
  const total = $derived(allItems.reduce((s, i) => s + (results[i.id]?.score ?? 0), 0));
</script>

<div class="lesson">
  <header class="top">
    <button type="button" class="back" onclick={() => go({ name: 'home' })} aria-label="Kembali ke beranda"><Icon name="arrow-left" size={22} /></button>
    <div>
      <span class="tag {lesson.kind}">{lesson.kind === 'keduanya' ? 'Empiris & Teoretis' : `Peluang ${lesson.kind}`}</span>
      <h1>{lesson.title}</h1>
    </div>
    <span class="logo-r"><TutorButton /><AppLogo size={36} /></span>
  </header>

  {#if !loaded}
    <p class="pad muted">Memuat…</p>
  {:else if finished}
    <main class="pad" data-testid="ringkasan">
      <div class="card done">
        {#if art.chars.length || art.group}<CustomArt compact />{:else if art.checked}<CelebrateArt />{/if}
        <h2>Pelajaran selesai!</h2>
        <p>Skor latihanmu: <strong class="big" data-testid="skor-total">{total}</strong> dari {allItems.length * 3}</p>
        <ul class="res">
          {#each allItems as it, i (it.id)}
            {@const r = results[it.id]}
            <li>
              <span class="mark" class:ok={r?.correct}>{r?.correct ? '✓' : r ? '•' : '–'}</span>
              Soal {i + 1}: {r ? (r.correct ? `benar, skor ${r.score}` : 'melihat pembahasan, skor 0') : 'belum dikerjakan'}
              {#if r && r.hintsUsed > 0}<span class="muted"> ({r.hintsUsed} petunjuk)</span>{/if}
            </li>
          {/each}
        </ul>
        <p class="muted small">Skor per soal: 3 jika benar tanpa petunjuk, 2 dengan 1 petunjuk, 1 dengan 2–3 petunjuk, 0 jika melihat pembahasan dulu.</p>
        <div class="row">
          <button type="button" class="btn" onclick={() => { finished = false; results = {}; move(lesson.segments.findIndex((s) => s.phase === 'latihan')); }}><Icon name="rotate" size={18} />Ulangi latihan</button>
          <button type="button" class="btn primary" onclick={() => go({ name: 'home' })}><Icon name="home" size={18} />Ke Beranda</button>
        </div>
      </div>
    </main>
  {:else}
    <nav class="phases" aria-label="Tahap pelajaran">
      {#each PHASES as p (p.id)}
        <span class="ph" class:on={seg.phase === p.id} aria-current={seg.phase === p.id ? 'step' : undefined}>{p.label}</span>
      {/each}
    </nav>
    <p class="count muted" data-testid="posisi">Langkah {index + 1} dari {lesson.segments.length}</p>

    <main class="pad seg">
      {#key `${index}-${replayKey}`}
        {#if seg.title}<h2>{seg.title}</h2>{/if}
        {#if seg.body}<div class="body">{@html rich(seg.body)}</div>{/if}

        {#if seg.steps}
          <ol class="steps">
            {#each seg.steps.slice(0, revealed) as s, i (i)}
              <li>{@html rich(s)}</li>
            {/each}
          </ol>
          {#if revealed < seg.steps.length}
            <button type="button" class="btn" onclick={() => revealed++} data-testid="langkah-berikut"><Icon name="arrow-right" size={18} />Langkah berikutnya ({revealed + 1}/{seg.steps.length})</button>
          {/if}
        {/if}

        {#if seg.visual}<Visual visual={seg.visual} />{/if}

        {#if item}
          <h2>Latihan {allItems.indexOf(item) + 1} dari {allItems.length}</h2>
          <ItemCard {item} onresult={(r) => (results = { ...results, [r.itemId]: r })} />
        {/if}
      {/key}
    </main>

    <footer class="nav">
      <button type="button" class="btn" onclick={() => move(index - 1)} disabled={index === 0} data-testid="kembali"><Icon name="arrow-left" size={18} />Kembali</button>
      <button type="button" class="btn" onclick={() => move(index)} data-testid="ulangi" aria-label="Ulangi langkah ini"><Icon name="rotate" size={18} />Ulangi</button>
      <button type="button" class="btn primary" onclick={next} disabled={!canNext} data-testid="lanjut">
        {index === lesson.segments.length - 1 ? 'Selesai' : 'Lanjut'}
        <Icon name={index === lesson.segments.length - 1 ? 'check' : 'arrow-right'} size={18} />
      </button>
    </footer>
    {#if !canNext && seg.phase === 'latihan'}
      <p class="gate muted">Kerjakan soal ini dulu. Jika sulit, buka petunjuk.</p>
    {/if}
  {/if}
</div>

<style>
  .lesson { max-width: 640px; margin: 0 auto; padding-bottom: 96px; }
  .top { display: flex; gap: 10px; align-items: center; padding: 12px 16px; background: var(--surface); border-bottom: 1px solid var(--border); position: sticky; top: 0; z-index: 5; }
  .logo-r { margin-left: auto; display: flex; align-items: center; gap: 6px; }
  .back { flex: none; width: 44px; height: 44px; border-radius: 50%; border: none; background: var(--surface-alt); display: grid; place-items: center; }
  h1 { margin: 2px 0 0; font-size: 19px; }
  .phases { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; padding: 12px 16px 0; }
  .ph { text-align: center; font-size: 13px; font-weight: 700; padding: 6px 2px; border-radius: 999px; background: var(--surface-alt); color: var(--text-muted); }
  .ph.on { background: var(--rose); color: var(--text); }
  .count { margin: 6px 16px 0; font-size: 13px; }
  .pad { padding: 12px 16px; }
  .seg { display: grid; gap: 14px; }
  h2 { margin: 0; font-size: 21px; }
  .body :global(p) { margin: 0 0 8px; font-size: 18px; }
  .steps { margin: 0; padding-left: 0; list-style: none; display: grid; gap: 8px; counter-reset: s; }
  .steps li { counter-increment: s; display: flex; gap: 10px; background: var(--surface); box-shadow: var(--shadow); border-radius: 12px; padding: 10px 12px; }
  .steps li::before { content: counter(s); flex: none; width: 26px; height: 26px; border-radius: 50%; background: var(--primary); color: var(--on-primary); display: grid; place-items: center; font-weight: 800; font-size: 14px; }
  .steps :global(p) { margin: 0; }
  .nav { position: fixed; left: 0; right: 0; bottom: 0; display: grid; grid-template-columns: 1fr 1fr 1.4fr; gap: 8px; padding: 10px 16px calc(10px + env(safe-area-inset-bottom)); background: var(--surface); border-top: 1px solid var(--border); z-index: 10; max-width: 640px; margin: 0 auto; }
  .nav .btn { padding: 0 8px; gap: 6px; }
  .gate { text-align: center; font-size: 14px; margin: 0 16px; }
  .done { display: grid; gap: 10px; }
  .done h2 { color: var(--benar); text-align: center; }
  .big { font-size: 28px; }
  .res { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; }
  .mark { display: inline-grid; place-items: center; width: 24px; height: 24px; border-radius: 50%; background: var(--surface-alt); margin-right: 6px; font-weight: 800; }
  .mark.ok { background: var(--benar); color: var(--surface); }
  .small { font-size: 13px; margin: 0; }
  .row { display: flex; gap: 10px; flex-wrap: wrap; }
  .row .btn { flex: 1 1 140px; white-space: nowrap; }
</style>
