<script lang="ts">
  /**
   * Tutor AI (Gemini lewat server tutor). Tombol mengambang + lembar percakapan.
   * Fitur inti aplikasi tetap offline; hanya panel ini yang butuh internet.
   */
  import { tick } from 'svelte';
  import { MAX_CHARS, TUTOR_ERROR_TEXT, resetChat, send, tutor, tutorCtx } from '../../app/tutor.svelte';
  import { rich } from '../util/rich';
  import Icon from './Icon.svelte';

  let draft = $state('');
  let listEl = $state<HTMLDivElement>();
  let inputEl = $state<HTMLTextAreaElement>();

  const SUGGEST = [
    'Apa bedanya peluang empiris dan teoretis?',
    'Jelaskan ruang sampel dengan contoh dadu.',
    'Beri aku contoh soal peluang empiris.',
  ];
  const itemSuggest = 'Beri aku petunjuk untuk soal ini, jangan langsung jawabannya.';

  // fokus ke kotak pertanyaan setiap kali panel dibuka
  $effect(() => {
    if (tutor.open) void tick().then(() => inputEl?.focus());
  });

  async function submit(text = draft) {
    const q = text.trim();
    if (!q || tutor.loading) return;
    draft = '';
    await send(q);
    await scrollEnd();
  }

  async function retry() {
    await send('');
    await scrollEnd();
  }

  async function scrollEnd() {
    await tick();
    listEl?.scrollTo({ top: listEl.scrollHeight, behavior: 'smooth' });
  }

  $effect(() => {
    void tutor.messages.length;
    void tutor.loading;
    void scrollEnd();
  });

  function onKey(e: KeyboardEvent) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void submit();
    }
  }
</script>

<svelte:window onkeydown={(e) => tutor.open && e.key === 'Escape' && (tutor.open = false)} />

{#if tutor.open}
  <div class="scrim" role="presentation" onclick={() => (tutor.open = false)}></div>
  <div class="sheet" role="dialog" aria-modal="true" aria-label="Tutor AI" data-testid="tutor-panel">
    <header>
      <div class="title">
        <span class="badge"><Icon name="sparkle" size={18} /></span>
        <div>
          <h2>Kak Tutor <small>AI</small></h2>
          <p class="sub">Tanya soal peluang empiris &amp; teoretis</p>
        </div>
      </div>
      <div class="hbtn">
        {#if tutor.messages.length}
          <button type="button" class="icon" onclick={resetChat} aria-label="Mulai percakapan baru" title="Percakapan baru"><Icon name="rotate" size={18} /></button>
        {/if}
        <button type="button" class="icon" onclick={() => (tutor.open = false)} aria-label="Tutup Tutor AI" data-testid="tutor-tutup"><Icon name="close" size={18} /></button>
      </div>
    </header>

    <div class="list" bind:this={listEl} aria-live="polite">
      {#if !tutor.messages.length}
        <div class="intro">
          <p>Hai! Aku bisa menjelaskan konsep, memberi petunjuk langkah demi langkah, dan contoh soal. 😊</p>
          <p class="note">Jangan tulis nama lengkap, alamat, atau nomor HP. Jawaban AI bisa keliru, cek lagi dengan materi atau tanyakan guru.</p>
          <div class="chips">
            {#if tutorCtx.item}
              <button type="button" class="chip" onclick={() => submit(itemSuggest)} data-testid="tutor-saran-soal">{itemSuggest}</button>
            {/if}
            {#each SUGGEST as s (s)}
              <button type="button" class="chip" onclick={() => submit(s)}>{s}</button>
            {/each}
          </div>
        </div>
      {/if}
      {#each tutor.messages as m, i (i)}
        <div class="msg {m.role}" data-testid="tutor-pesan-{m.role}">
          {#if m.role === 'model'}{@html rich(m.text)}{:else}{m.text}{/if}
        </div>
      {/each}
      {#if tutor.loading}
        <div class="msg model typing" data-testid="tutor-memuat"><span></span><span></span><span></span></div>
      {/if}
      {#if tutor.error}
        <div class="err" role="alert" data-testid="tutor-error" data-code={tutor.error}>
          <p>{TUTOR_ERROR_TEXT[tutor.error]}</p>
          {#if tutor.messages.at(-1)?.role === 'user'}
            <button type="button" class="btn" onclick={retry} data-testid="tutor-coba-lagi"><Icon name="rotate" size={16} /> Coba lagi</button>
          {/if}
        </div>
      {/if}
    </div>

    <form class="input" onsubmit={(e) => { e.preventDefault(); void submit(); }}>
      <textarea bind:this={inputEl} bind:value={draft} onkeydown={onKey} rows="2" maxlength={MAX_CHARS}
        placeholder="Tulis pertanyaanmu…" aria-label="Pertanyaan untuk Tutor AI" data-testid="tutor-input"></textarea>
      <button type="submit" class="btn primary send" disabled={!draft.trim() || tutor.loading} aria-label="Kirim" data-testid="tutor-kirim">
        <Icon name="arrow-right" size={20} />
      </button>
    </form>
    <p class="count">{draft.length}/{MAX_CHARS}</p>
  </div>
{/if}

<style>
  .scrim { position: fixed; inset: 0; background: rgba(12, 42, 67, 0.35); z-index: 39; }
  .sheet { position: fixed; left: 0; right: 0; bottom: 0; z-index: 40; max-width: 640px; margin: 0 auto; height: min(82vh, 680px);
    display: grid; grid-template-rows: auto 1fr auto auto; background: var(--surface); border-radius: 20px 20px 0 0; box-shadow: 0 -8px 30px rgba(12, 42, 67, 0.25);
    padding-bottom: env(safe-area-inset-bottom); }
  header { display: flex; justify-content: space-between; align-items: center; padding: 12px 14px; border-bottom: 1px solid var(--border); }
  .title { display: flex; gap: 10px; align-items: center; }
  .badge { width: 38px; height: 38px; border-radius: 50%; display: grid; place-items: center; background: var(--surface-alt); color: var(--primary); }
  h2 { margin: 0; font-size: 18px; }
  h2 small { font-size: 12px; padding: 1px 6px; border-radius: 6px; background: var(--primary); color: var(--on-primary); vertical-align: 2px; }
  .sub { margin: 0; font-size: 13px; color: var(--text-muted); }
  .hbtn { display: flex; gap: 6px; }
  .icon { width: 40px; height: 40px; border-radius: 50%; border: 1px solid var(--border); background: var(--surface-alt); display: grid; place-items: center; color: var(--text); }
  .list { overflow-y: auto; padding: 12px 14px; display: flex; flex-direction: column; gap: 10px; }
  .intro p { margin: 0 0 8px; }
  .note { font-size: 13px; color: var(--text-muted); background: var(--surface-alt); padding: 8px 10px; border-radius: 10px; }
  .chips { display: flex; flex-wrap: wrap; gap: 8px; }
  .chip { text-align: left; border: 1px solid var(--border); background: var(--surface); color: var(--primary); border-radius: 14px; padding: 8px 12px; font-weight: 700; font-size: 14px; min-height: 40px; }
  .msg { max-width: 88%; padding: 10px 12px; border-radius: 14px; line-height: 1.5; word-wrap: break-word; }
  .msg :global(p) { margin: 0 0 6px; }
  .msg :global(p:last-child) { margin: 0; }
  .msg.user { align-self: flex-end; background: var(--primary); color: var(--on-primary); border-bottom-right-radius: 4px; white-space: pre-wrap; }
  .msg.model { align-self: flex-start; background: var(--surface-alt); color: var(--text); border-bottom-left-radius: 4px; }
  .typing { display: flex; gap: 5px; padding: 14px; }
  .typing span { width: 8px; height: 8px; border-radius: 50%; background: var(--text-muted); animation: blink 1.2s infinite; }
  .typing span:nth-child(2) { animation-delay: .2s; } .typing span:nth-child(3) { animation-delay: .4s; }
  @keyframes blink { 0%, 80%, 100% { opacity: .25; } 40% { opacity: 1; } }
  .err { border: 1px solid var(--periksa); background: color-mix(in srgb, var(--periksa) 10%, var(--surface)); color: var(--text); border-radius: 12px; padding: 10px 12px; }
  .err p { margin: 0 0 8px; font-weight: 600; }
  .input { display: flex; gap: 8px; padding: 10px 14px 4px; border-top: 1px solid var(--border); }
  textarea { flex: 1; resize: none; font: inherit; color: var(--text); background: var(--surface-alt); border: 2px solid var(--border); border-radius: 14px; padding: 8px 10px; }
  textarea:focus { outline: none; border-color: var(--serenity); }
  .send { width: 52px; min-width: 52px; padding: 0; border-radius: 14px; }
  .count { margin: 0 14px 8px; text-align: right; font-size: 12px; color: var(--text-muted); }
</style>
