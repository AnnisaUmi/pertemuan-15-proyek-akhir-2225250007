<script lang="ts">
  /** Layar "Pelajaran selesai": siswa melambai + bintang. Statis (tanpa confetti, design.md §6.3). */
  import Character from './Character.svelte';
  import { PASTEL, sparkle } from './scenes';
</script>

<svg class="celebrate" viewBox="0 0 220 150" aria-hidden="true" focusable="false">
  <ellipse cx="110" cy="80" rx="96" ry="64" fill={PASTEL.serenitySoft} opacity="0.45" />
  <path class="tw" style="animation-delay: 0.35s" d={sparkle(40, 36, 11)} fill={PASTEL.roseDeep} />
  <path class="tw" style="animation-delay: 0.70s" d={sparkle(186, 44, 9)} fill={PASTEL.lilac} />
  <path class="tw" style="animation-delay: 1.05s" d={sparkle(174, 112, 6)} fill={PASTEL.butter} />
  <path class="tw" style="animation-delay: 1.40s" d={sparkle(28, 104, 6)} fill={PASTEL.serenity} />
  <g transform="translate(146 74)">
    <circle r="20" fill="#2e7a47" opacity="0.15" />
    <path d="M-9 0 l6 6 l12 -13" fill="none" stroke="#2e7a47" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />
  </g>
  <Character x={44} y={10} scale={0.84} hair="swept" hairColor={PASTEL.hairPink} outfit={PASTEL.rose} prop="wave" motion="hop" />
</svg>

<style>
  .celebrate { display: block; width: min(100%, 240px); height: auto; margin: 0 auto; }
</style>
