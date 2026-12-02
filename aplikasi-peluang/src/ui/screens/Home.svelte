<script lang="ts">
  import { lessons, itemsOfLesson } from '../../data/content-loader';
  import { itemRecords, lessonProgress, type ItemRecord, type LessonProgress } from '../../app/progress';
  import { go } from '../../app/state.svelte';
  import Icon, { type IconName } from '../components/Icon.svelte';
  import HeroScene from '../illustrations/HeroScene.svelte';
  import CustomArt from '../illustrations/CustomArt.svelte';
  import { art } from '../../app/custom-art.svelte';
  import AppLogo from '../components/AppLogo.svelte';
  import MusicButton from '../components/MusicButton.svelte';
  import TutorButton from '../components/TutorButton.svelte';

  const MOD_ICON: Record<string, IconName> = { empiris: 'coin', teoretis: 'dice', keduanya: 'scale' };

  let prog = $state<Record<string, LessonProgress>>({});
  let recs = $state<Map<string, ItemRecord>>(new Map());

  $effect(() => {
    void (async () => {
      const p: Record<string, LessonProgress> = {};
      for (const l of lessons) p[l.id] = await lessonProgress(l);
      prog = p;
      recs = await itemRecords();
    })();
  });

  function scoreOf(lessonId: string) {
    const l = lessons.find((x) => x.id === lessonId)!;
    const its = itemsOfLesson(l);
    return { got: its.reduce((s, i) => s + (recs.get(i.id)?.best ?? 0), 0), max: its.length * 3, done: its.filter((i) => recs.get(i.id)?.attempted).length, n: its.length };
  }
</script>

<header class="hero">
  <div class="corner"><TutorButton /><MusicButton /><AppLogo size={44} /></div>
  <div class="hero-in" class:stack={art.chars.length > 4}>
    <div class="hero-text">
      <p class="hello">Halo! Ayo belajar</p>
      <h1>PeluangKu <span>EmpirisTeoretis</span></h1>
      <p class="tagline">Peluang empiris &amp; teoretis, langkah demi langkah.</p>
    </div>
    <div class="hero-pic">{#if art.chars.length || art.group}<CustomArt />{:else if art.checked}<HeroScene />{/if}</div>
  </div>
</header>

<main class="wrap">
  <h2>Peta Belajar</h2>
  <ol class="modules">
    {#each lessons as l, i (l.id)}
      {@const p = prog[l.id]}
      {@const sc = scoreOf(l.id)}
      <li class="card mod rise" style="animation-delay: {i * 90}ms" data-testid="modul-{l.moduleId}">
        <div class="num" class:empiris={l.kind === 'empiris'} class:teoretis={l.kind === 'teoretis'}>
          <Icon name={MOD_ICON[l.kind] ?? 'book'} size={22} />
          <span class="ord">{l.order}</span>
        </div>
        <div class="body">
          <span class="tag {l.kind}">{l.kind === 'keduanya' ? 'Empiris & Teoretis' : `Peluang ${l.kind}`}</span>
          <h3>{l.title}</h3>
          <p class="muted">{l.summary}</p>
          {#if p}
            <div class="bar" aria-label="Progres {p.seen} dari {p.total} langkah"><span style="width:{(p.seen / p.total) * 100}%"></span></div>
            <p class="meta">
              {p.seen}/{p.total} langkah · Latihan {sc.done}/{sc.n} · Skor <strong>{sc.got}</strong>/{sc.max}
            </p>
          {/if}
          <button type="button" class="btn primary" onclick={() => go({ name: 'lesson', lessonId: l.id })} data-testid="mulai-{l.moduleId}">
            <Icon name={p && p.seen > 0 && p.seen < p.total ? 'arrow-right' : 'play'} size={18} />
            {p && p.seen > 0 ? (p.seen >= p.total ? 'Ulangi' : 'Lanjutkan') : 'Mulai'}
          </button>
        </div>
      </li>
    {/each}
  </ol>

  <button type="button" class="card lab rise" style="animation-delay: 300ms" onclick={() => go({ name: 'lab' })} data-testid="ke-lab">
    <span class="lab-ic"><Icon name="flask" size={26} /></span>
    <span class="lab-tx">
      <strong>Lab Simulasi</strong>
      <span class="muted">Lempar koin dan dadu sesukamu, lalu lihat tabel dan grafiknya.</span>
    </span>
  </button>
</main>

<style>
  /* var(--text): gelap di tema terang, terang di tema gelap → kontras ≥ 4,5:1 di kedua tema */
  .hero { position: relative; background: var(--hero); padding: 20px 16px 14px; color: var(--hero-ink); }
  /* teks di kiri, ilustrasi di kanan; ilustrasi tidak pernah menimpa teks */
  .hero-in { max-width: 640px; margin: 0 auto; display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr); align-items: center; gap: 8px; }
  /* baris pojok kanan atas: tombol musik + logo, di atas teks & ilustrasi (tidak menimpa) */
  .corner { max-width: 640px; margin: 0 auto 6px; display: flex; justify-content: flex-end; align-items: center; gap: 8px; }
  .hello { margin: 0; font-weight: 700; opacity: 0.85; }
  h1 { margin: 2px 0 0; font-size: clamp(22px, 6vw, 30px); line-height: 1.15; }
  h1 span { display: block; font-size: clamp(15px, 4.4vw, 20px); font-weight: 700; }
  .tagline { margin: 6px 0 0; font-size: 14px; opacity: 0.85; }
  .hero-pic { min-width: 0; }
  /* banyak karakter (mis. 13): deretan karakter di bawah teks, lebar penuh, agar cukup besar */
  .hero-in.stack { grid-template-columns: 1fr; gap: 10px; }
  .hero-in.stack .hero-pic { max-width: none; justify-self: stretch; margin-top: 22px; }
  @media (max-width: 340px) {
    .hero-in { grid-template-columns: 1fr; }
    .hero-pic { max-width: 230px; justify-self: center; }
  }
  .wrap { padding: 16px; display: grid; gap: 14px; max-width: 640px; margin: 0 auto; }
  h2 { margin: 4px 0 0; font-size: 20px; }
  .modules { list-style: none; margin: 0; padding: 0; display: grid; gap: 12px; }
  .mod { display: flex; gap: 14px; }
  .num { position: relative; flex: none; width: 46px; height: 46px; border-radius: 14px; display: grid; place-items: center; font-weight: 800; background: var(--surface-alt); color: var(--primary); }
  .ord { position: absolute; right: -6px; bottom: -6px; width: 20px; height: 20px; border-radius: 50%; display: grid; place-items: center; font-size: 12px; background: var(--rose); color: var(--text); }
  .num.empiris { color: var(--empiris); }
  .num.teoretis { color: var(--teoretis); }
  .body { flex: 1; display: grid; gap: 6px; justify-items: start; }
  h3 { margin: 0; font-size: 19px; }
  .body p { margin: 0; }
  .bar { width: 100%; height: 8px; border-radius: 4px; background: var(--surface-alt); overflow: hidden; }
  .bar span { display: block; height: 100%; background: linear-gradient(90deg, var(--primary), var(--serenity)); }
  .meta { font-size: 14px; color: var(--text-muted); }
  .lab { display: flex; gap: 14px; align-items: center; text-align: left; border: 2px dashed var(--serenity); }
  .lab-ic { flex: none; width: 46px; height: 46px; border-radius: 14px; display: grid; place-items: center; background: color-mix(in srgb, var(--serenity) 30%, var(--surface)); color: var(--primary); }
  .lab-tx { display: grid; gap: 2px; }
  .lab strong { font-size: 18px; }
</style>
