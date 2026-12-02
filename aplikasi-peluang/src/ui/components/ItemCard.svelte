<script lang="ts">
  /**
   * Kartu latihan interaktif: periksa → umpan balik spesifik (FR-22, FR-23)
   * → petunjuk 3 tingkat (FR-21) → pembahasan (setelah mencoba). Skor disimpan.
   */
  import type { Item, ItemResult } from '../../app/types';
  import { checkAnswer, type Verdict } from '../../app/answer-checker';
  import { canShowSolution, nextHint, scoreFor } from '../../app/hint-service';
  import { db, LOCAL_CODE } from '../../data/db';
  import { Fraction, formatDecimal } from '../../domain/fraction';
  import { rich } from '../util/rich';
  import FractionInput from './FractionInput.svelte';
  import Icon from './Icon.svelte';
  import ReactionArt from '../illustrations/ReactionArt.svelte';
  import { art } from '../../app/custom-art.svelte';

  let { item, onresult }: { item: Item; onresult?: (r: ItemResult) => void } = $props();

  let raw = $state('');
  // svelte-ignore state_referenced_locally (komponen dipasang ulang dengan {#key} saat props berubah)
  let form = $state<'pecahan' | 'desimal' | 'persen'>(item.type === 'fraction' ? (item.answerForm ?? 'pecahan') : 'pecahan');
  let attempts = $state(0);
  let hintsUsed = $state(0);
  let verdict = $state<Verdict | null>(null);
  let solved = $state(false);
  let sawSolution = $state(false);
  let showSolution = $state(false);
  let reported = false;
  const t0 = performance.now();

  const hints = $derived(item.hints.filter((h) => h.level <= hintsUsed));
  const finished = $derived(solved || sawSolution);
  const solutionAllowed = $derived(canShowSolution(attempts, hintsUsed, solved));

  function report() {
    if (reported) return;
    reported = true;
    onresult?.({ itemId: item.id, correct: solved, score: scoreFor(solved, hintsUsed, sawSolution), hintsUsed, sawSolution });
  }

  async function periksa() {
    if (finished) return;
    const v = checkAnswer(item, raw);
    verdict = v;
    if (v.kind === 'format') return; // jawaban kosong tidak dihitung sebagai percobaan
    attempts++;
    if (v.kind === 'benar') solved = true;
    try {
      await db.attempts.add({
        studentCode: LOCAL_CODE,
        itemId: item.id,
        answer: raw,
        answerForm: item.type === 'fraction' ? form : item.type,
        correct: v.kind === 'benar',
        misconception: v.kind === 'periksa' ? v.misconception : null,
        hintsUsed,
        sawSolution,
        score: v.kind === 'benar' ? scoreFor(true, hintsUsed, sawSolution) : 0,
        durationMs: Math.round(performance.now() - t0),
        timestamp: new Date().toISOString(),
      });
    } catch {
      /* penyimpanan tidak tersedia */
    }
    if (solved) report();
  }

  function minta() {
    if (nextHint(item, hintsUsed)) hintsUsed++;
  }

  function lihatPembahasan() {
    if (!solved) sawSolution = true;
    showSolution = true;
    report();
  }
  function choose(v: string) {
    if (finished) return;
    raw = v;
    verdict = null;
  }

  const answerText = $derived.by(() => {
    if (item.type === 'fraction') {
      const f = Fraction.parse(item.answer)!;
      const s = f.simplify();
      const base = f.equals(s) && f.toString() === s.toString() ? f.toString() : `${f} = ${s}`;
      return `${base} = ${formatDecimal(f.toDecimal(4), 4)} = ${formatDecimal(f.toPercent(1), 1)}%`;
    }
    if (item.type === 'choice') return `${item.answer}. ${item.options.find((o) => o.key === item.answer)?.text ?? ''}`;
    return `Peluang ${item.answer}`;
  });
</script>

<article class="item card" data-testid="item-{item.id}">
  {#if item.sementara}
    <p class="sementara">Soal contoh sementara. Nanti diganti soal dari guru/peneliti.</p>
  {/if}
  <div class="stem">{@html rich(item.stem)}</div>

  {#if item.type === 'fraction'}
    <FractionInput bind:form disabled={finished} onchange={(r) => { raw = r; if (verdict?.kind === 'format') verdict = null; }} />
  {:else if item.type === 'kind'}
    <div class="kinds">
      <button type="button" class="kind empiris" class:sel={raw === 'empiris'} onclick={() => choose('empiris')} disabled={finished}>
        <strong>Empiris</strong><span>dari hasil percobaan</span>
      </button>
      <button type="button" class="kind teoretis" class:sel={raw === 'teoretis'} onclick={() => choose('teoretis')} disabled={finished}>
        <strong>Teoretis</strong><span>dari semua kemungkinan</span>
      </button>
    </div>
  {:else}
    <div class="options" role="radiogroup">
      {#each item.options as o (o.key)}
        <button type="button" role="radio" aria-checked={raw === o.key} class="opt" class:sel={raw === o.key} onclick={() => choose(o.key)} disabled={finished}>
          <span class="key">{o.key}</span><span>{o.text}</span>
        </button>
      {/each}
    </div>
  {/if}

  {#if verdict}
    <div class="fb {verdict.kind}" role="status" aria-live="polite" data-testid="feedback">
      {#if verdict.kind === 'benar'}<span aria-hidden="true">✓</span>{:else}<span aria-hidden="true">!</span>{/if}
      <span>{verdict.feedback}</span>
      {#if verdict.kind !== 'format' && art.checked && !(art.chars.length || art.group)}
        {#key attempts}<ReactionArt kind={verdict.kind === 'benar' ? 'benar' : 'periksa'} />{/key}
      {/if}
    </div>
  {/if}

  {#each hints as h (h.level)}
    <div class="hint" data-testid="hint-{h.level}"><span class="hi"><Icon name="bulb" size={16} /></span><b>Petunjuk {h.level}</b> {h.text}</div>
  {/each}

  {#if showSolution}
    <div class="solution" data-testid="solution">
      <b>Pembahasan</b>
      <ol>{#each item.solution as s, i (i)}<li>{s}</li>{/each}</ol>
      <p class="ans">Jawaban: <strong>{answerText}</strong></p>
    </div>
  {/if}

  <div class="actions">
    {#if !finished}
      <button type="button" class="btn primary" onclick={periksa} data-testid="periksa"><Icon name="check" size={18} />Periksa</button>
      <button type="button" class="btn" onclick={minta} disabled={hintsUsed >= item.hints.length} data-testid="petunjuk">
        <Icon name="bulb" size={18} />Petunjuk {hintsUsed < item.hints.length ? `(${hintsUsed + 1}/3)` : '(habis)'}
      </button>
    {/if}
    {#if solutionAllowed && !showSolution}
      <button type="button" class="btn" onclick={lihatPembahasan} data-testid="pembahasan"><Icon name="book-open" size={18} />Lihat pembahasan</button>
    {/if}
  </div>
  {#if !finished && !solutionAllowed && attempts > 0}
    <p class="muted small">Pembahasan terbuka setelah kamu mencoba 2 kali dan membuka 3 petunjuk.</p>
  {/if}
  {#if finished}
    <p class="score" data-testid="score">Skor soal ini: <strong>{scoreFor(solved, hintsUsed, sawSolution)}</strong> dari 3</p>
  {/if}
</article>

<style>
  .item { display: grid; gap: 14px; }
  .sementara { margin: 0; font-size: 13px; color: var(--text-muted); background: var(--surface-alt); padding: 6px 10px; border-radius: 8px; }
  .stem :global(p) { margin: 0 0 6px; font-size: 18px; }
  .kinds { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .kind { display: grid; gap: 2px; padding: 14px 10px; border-radius: 14px; border: 2px solid var(--border); background: var(--surface); text-align: center; }
  .kind span { font-size: 14px; color: var(--text-muted); }
  .kind.empiris strong { color: var(--empiris); }
  .kind.teoretis strong { color: var(--teoretis); }
  .kind.empiris.sel { border-color: var(--empiris); background: color-mix(in srgb, var(--empiris) 10%, var(--surface)); }
  .kind.teoretis.sel { border-color: var(--teoretis); background: color-mix(in srgb, var(--teoretis) 10%, var(--surface)); }
  .options { display: grid; gap: 8px; }
  .opt { display: flex; gap: 12px; align-items: center; text-align: left; padding: 12px; min-height: 52px; border-radius: 12px; border: 2px solid var(--border); background: var(--surface); }
  .opt.sel { border-color: var(--primary); }
  .opt .key { flex: none; width: 30px; height: 30px; border-radius: 50%; background: var(--surface-alt); display: grid; place-items: center; font-weight: 800; }
  .opt.sel .key { background: var(--primary); color: var(--on-primary); }
  .fb { display: flex; gap: 10px; align-items: center; padding: 12px; border-radius: 12px; font-weight: 600; }
  .fb > span:first-child { flex: none; width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; color: var(--surface); font-weight: 800; }
  .fb.benar { background: color-mix(in srgb, var(--benar) 12%, var(--surface)); color: var(--benar); }
  .fb.benar > span:first-child { background: var(--benar); }
  .fb.periksa, .fb.tidak-wajar, .fb.format { background: color-mix(in srgb, var(--periksa) 12%, var(--surface)); color: var(--periksa); }
  .fb.periksa > span:first-child, .fb.tidak-wajar > span:first-child, .fb.format > span:first-child { background: var(--periksa); }
  .hi { color: var(--primary); margin-right: 4px; }
  .hint { padding: 10px 12px; border-left: 4px solid var(--serenity); background: var(--surface-alt); border-radius: 8px; }
  .solution { padding: 12px; border-radius: 12px; background: var(--surface-alt); }
  .solution ol { margin: 6px 0; padding-left: 22px; }
  .ans { margin: 0; }
  .actions { display: flex; flex-wrap: wrap; gap: 10px; }
  .actions .btn { flex: 1 1 140px; }
  .small { font-size: 14px; margin: 0; }
  .score { margin: 0; font-weight: 700; }
</style>
