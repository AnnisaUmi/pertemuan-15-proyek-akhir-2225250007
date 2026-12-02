<script lang="ts">
  /**
   * Karakter penyemangat kecil di kotak umpan balik latihan.
   * benar → melompat gembira + kilau; periksa → mengangguk "ayo cek lagi". Tidak menghakimi.
   */
  import Character from './Character.svelte';
  import { PASTEL, sparkle } from './scenes';

  let { kind }: { kind: 'benar' | 'periksa' } = $props();
</script>

<svg class="react anim-pop" viewBox="0 0 120 160" aria-hidden="true" focusable="false">
  {#if kind === 'benar'}
    <path class="tw" d={sparkle(14, 30, 12)} fill={PASTEL.butter} />
    <path class="tw" style="animation-delay: .4s" d={sparkle(108, 22, 10)} fill={PASTEL.roseDeep} />
    <Character hair="swept" hairColor={PASTEL.hairPink} outfit={PASTEL.rose} prop="wave" motion="hop" wink />
  {:else}
    <Character hair="fluffy" hairColor={PASTEL.hairBlue} outfit={PASTEL.serenitySoft} prop="notebook" motion="nod" />
  {/if}
</svg>

<style>
  .react { flex: none; width: 56px; height: auto; margin: -6px -4px -8px auto; }
  .anim-pop { animation: pop-in 0.35s cubic-bezier(.2, .9, .3, 1.3) both; transform-origin: 50% 100%; }
  @keyframes pop-in { from { transform: scale(0.4); opacity: 0; } to { transform: none; opacity: 1; } }
  @media (prefers-reduced-motion: reduce) { .anim-pop { animation: none; } }
</style>
