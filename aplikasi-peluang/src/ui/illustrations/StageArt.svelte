<script lang="ts">
  /**
   * Ilustrasi panggung simulasi: meja, siswa pencatat dengan buku tally, dan kilau.
   * Diletakkan di BELAKANG kanvas 3D / gambar 2D, di pojok, sehingga tidak menutupi koin/dadu atau teks.
   */
  import Character from './Character.svelte';
  import { PASTEL, sparkle } from './scenes';

  let { object }: { object: 'koin' | 'dadu' } = $props();
</script>

<div class="stage-art" aria-hidden="true">
  <div class="desk"></div>
  <svg class="kid" viewBox="0 0 120 160" focusable="false">
    <Character hair={object === 'koin' ? 'fluffy' : 'curtain'} hairColor={object === 'koin' ? PASTEL.hairBlue : PASTEL.hairLilac} outfit={object === 'koin' ? PASTEL.rose : PASTEL.serenitySoft} prop="notebook" />
  </svg>
  <svg class="spark" viewBox="0 0 60 60" focusable="false">
    <path d={sparkle(40, 18, 11)} fill={PASTEL.roseDeep} opacity="0.85" />
    <path d={sparkle(18, 38, 7)} fill={PASTEL.serenity} opacity="0.85" />
  </svg>
</div>

<style>
  .stage-art { position: absolute; inset: 0; pointer-events: none; z-index: 0; }
  .desk {
    position: absolute; left: 0; right: 0; bottom: 0; height: 34%;
    background: linear-gradient(180deg, color-mix(in srgb, var(--rose) 55%, var(--surface-alt)), color-mix(in srgb, var(--rose) 35%, var(--surface-alt)));
    border-top: 3px solid color-mix(in srgb, var(--rose) 80%, var(--surface));
  }
  .kid { position: absolute; left: 6px; bottom: 2px; width: clamp(56px, 20%, 86px); height: auto; }
  .spark { position: absolute; right: 8px; top: 8px; width: 48px; height: 48px; }
</style>
