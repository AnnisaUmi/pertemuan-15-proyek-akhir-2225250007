<script lang="ts">
  import { app, go, initApp } from './app/state.svelte';
  import Home from './ui/screens/Home.svelte';
  import Lesson from './ui/screens/Lesson.svelte';
  import Lab from './ui/screens/Lab.svelte';
  import Saya from './ui/screens/Saya.svelte';
  import Onboarding from './ui/screens/Onboarding.svelte';
  import Icon from './ui/components/Icon.svelte';
  import { checkMusic, resumeOnFirstTouch } from './app/music.svelte';
  import { checkArt } from './app/custom-art.svelte';
  import LockScreen from './ui/screens/LockScreen.svelte';
  import TutorPanel from './ui/components/TutorPanel.svelte';
  import { tutorCtx } from './app/tutor.svelte';
  import { isUnlocked } from './app/lock';

  /** kunci layar: selalu muncul pertama setiap aplikasi dibuka (sebelum layar pembuka/beranda) */
  let unlocked = $state(isUnlocked());

  resumeOnFirstTouch();
  void initApp().then(() => Promise.all([checkMusic(), checkArt()]));

  const tab = $derived(app.screen.name === 'lesson' ? 'home' : app.screen.name);

  const SCREEN_NAME: Record<string, string> = { home: 'Beranda / Peta Belajar', lab: 'Lab Simulasi (lempar koin dan dadu)', saya: 'Profil dan rapor', lesson: 'Pelajaran' };
  $effect(() => {
    tutorCtx.screen = SCREEN_NAME[app.screen.name] ?? '';
  });
</script>

{#if !app.ready}
  <p class="loading">Memuat…</p>
{:else if !unlocked}
  <LockScreen onunlock={() => (unlocked = true)} />
{:else if !app.settings.displayChosen}
  <Onboarding />
{:else}
  {#if app.screen.name === 'home'}
    <Home />
  {:else if app.screen.name === 'lesson'}
    {#key app.screen.lessonId}<Lesson lessonId={app.screen.lessonId} />{/key}
  {:else if app.screen.name === 'lab'}
    <Lab />
  {:else}
    <Saya />
  {/if}

  {#if app.screen.name !== 'lesson'}
    <nav class="bottom" aria-label="Menu utama">
      <button type="button" class:on={tab === 'home'} onclick={() => go({ name: 'home' })} data-testid="nav-belajar"><span class="ic"><Icon name="book" size={22} /></span>Belajar</button>
      <button type="button" class:on={tab === 'lab'} onclick={() => go({ name: 'lab' })} data-testid="nav-lab"><span class="ic"><Icon name="flask" size={22} /></span>Lab</button>
      <button type="button" class:on={tab === 'saya'} onclick={() => go({ name: 'saya' })} data-testid="nav-saya"><span class="ic"><Icon name="user" size={22} /></span>Saya</button>
    </nav>
    <div class="spacer"></div>
  {/if}
  {#if app.settings.aiTutor}
    <TutorPanel />
  {/if}
{/if}

<style>
  .loading { text-align: center; padding: 40vh 0; color: var(--text-muted); }
  .bottom {
    position: fixed; left: 0; right: 0; bottom: 0; z-index: 20;
    display: grid; grid-template-columns: repeat(3, minmax(0, 200px)); justify-content: center;
    background: var(--surface); border-top: 1px solid var(--border);
    padding-bottom: env(safe-area-inset-bottom);
  }
  .bottom button { border: none; background: none; min-height: 60px; display: grid; justify-items: center; align-content: center; gap: 2px; font-size: 13px; font-weight: 700; color: var(--text-muted); }
  .bottom .ic { display: grid; place-items: center; width: 52px; height: 30px; border-radius: 999px; }
  .bottom button.on { color: var(--primary); }
  .bottom button.on .ic { background: color-mix(in srgb, var(--rose) 70%, transparent); animation: navpop 0.4s ease-out; }
  :global(html[data-motion='off']) .bottom button.on .ic { animation: none; }
  .spacer { height: 76px; }
</style>
