<script lang="ts">
  /** Layar kunci: muncul setiap kali aplikasi dibuka, sebelum layar lain. Bisa diisi dengan papan angka atau keyboard. */
  import { onDestroy } from 'svelte';
  import { COOLDOWN_MS, MAX_TRIES, PIN_LENGTH, checkPin, markUnlocked } from '../../app/lock';
  import AppLogo from '../components/AppLogo.svelte';
  import Icon from '../components/Icon.svelte';

  let { onunlock }: { onunlock: () => void } = $props();

  let pin = $state('');
  let error = $state('');
  let shake = $state(0);
  let tries = $state(0);
  let busy = $state(false);
  let waitUntil = $state(0);
  let now = $state(Date.now());
  const timer = setInterval(() => (now = Date.now()), 250);
  onDestroy(() => clearInterval(timer));

  const waiting = $derived(waitUntil > now);
  const secondsLeft = $derived(Math.ceil((waitUntil - now) / 1000));

  async function press(k: string) {
    if (busy || waiting) return;
    error = '';
    if (k === '⌫') {
      pin = pin.slice(0, -1);
      return;
    }
    if (pin.length >= PIN_LENGTH) return;
    pin += k;
    if (pin.length === PIN_LENGTH) await submit();
  }

  async function submit() {
    busy = true;
    const ok = await checkPin(pin);
    busy = false;
    if (ok) {
      markUnlocked();
      onunlock();
      return;
    }
    tries++;
    pin = '';
    shake++;
    if (tries >= MAX_TRIES) {
      waitUntil = Date.now() + COOLDOWN_MS;
      tries = 0;
      error = 'Terlalu banyak salah. Tunggu sebentar, ya.';
    } else {
      error = `PIN salah. Coba lagi (${MAX_TRIES - tries} kesempatan lagi).`;
    }
  }

  function onKey(e: KeyboardEvent) {
    if (/^\d$/.test(e.key)) void press(e.key);
    else if (e.key === 'Backspace') void press('⌫');
  }
</script>

<svelte:window onkeydown={onKey} />

<main class="lock" data-testid="lockscreen">
  <div class="top">
    <AppLogo size={72} />
    <h1>PeluangKu <span>EmpirisTeoretis</span></h1>
    <p class="muted">Masukkan PIN untuk membuka aplikasi</p>
  </div>

  {#key shake}
    <div class="dots" class:shake={shake > 0} role="img" aria-label="{pin.length} dari {PIN_LENGTH} angka terisi">
      {#each Array(PIN_LENGTH) as _, i (i)}
        <span class="dot" class:on={i < pin.length}></span>
      {/each}
    </div>
  {/key}

  <p class="msg" role="alert" aria-live="assertive" data-testid="pin-pesan">
    {#if waiting}<span class="pill">Coba lagi dalam {secondsLeft} detik.</span>{:else if error}<span class="pill">{error}</span>{/if}
  </p>

  <div class="pad">
    {#each ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', '⌫'] as k, i (i)}
      {#if k === ''}
        <span></span>
      {:else}
        <button type="button" class="key" class:fn={k === '⌫'} onclick={() => press(k)} disabled={waiting || busy}
          aria-label={k === '⌫' ? 'Hapus' : `Angka ${k}`} data-pin={k}>
          {#if k === '⌫'}<Icon name="arrow-left" size={22} />{:else}{k}{/if}
        </button>
      {/if}
    {/each}
  </div>
</main>

<style>
  .lock { min-height: 100vh; min-height: 100dvh; display: grid; align-content: center; justify-items: center; gap: 18px; padding: 32px 16px;
    background: var(--hero); color: var(--hero-ink); text-align: center; }
  .top { display: grid; justify-items: center; gap: 8px; }
  h1 { margin: 6px 0 0; font-size: 24px; line-height: 1.2; }
  h1 span { display: block; font-size: 17px; font-weight: 700; }
  .top p { margin: 0; color: var(--hero-ink); opacity: 0.8; }
  .dots { display: flex; gap: 14px; padding: 6px; }
  .dot { width: 16px; height: 16px; border-radius: 50%; border: 2px solid var(--primary); background: transparent; transition: background 0.12s; }
  .dot.on { background: var(--primary); }
  .shake { animation: shake 0.4s; }
  @keyframes shake { 0%, 100% { transform: translateX(0); } 20%, 60% { transform: translateX(-8px); } 40%, 80% { transform: translateX(8px); } }
  .msg { min-height: 2em; margin: 0; font-weight: 700; }
  .pill { display: inline-block; padding: 4px 14px; border-radius: 999px; background: var(--surface); color: var(--periksa); box-shadow: var(--shadow); }
  .pad { display: grid; grid-template-columns: repeat(3, 72px); gap: 14px; }
  .key { width: 72px; height: 72px; border-radius: 50%; border: 2px solid var(--border); background: var(--surface); color: var(--text);
    font-size: 26px; font-weight: 800; box-shadow: var(--shadow); display: grid; place-items: center; }
  .key:active:not(:disabled) { background: var(--primary); color: var(--on-primary); }
  .key:disabled { opacity: 0.45; }
  .key.fn { font-size: 16px; }
  @media (prefers-reduced-motion: reduce) { .shake { animation: none; } }
</style>
