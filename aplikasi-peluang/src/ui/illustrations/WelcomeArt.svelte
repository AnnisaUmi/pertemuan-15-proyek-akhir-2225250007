<script lang="ts">
  /** Layar pembuka: tiga siswa menyambut dengan dadu, koin, dan buku catatan. */
  import Character from './Character.svelte';
  import { PASTEL, sparkle } from './scenes';
</script>

<svg class="welcome" viewBox="0 0 300 170" aria-hidden="true" focusable="false">
  <ellipse cx="150" cy="100" rx="140" ry="66" fill={PASTEL.rose} opacity="0.35" />
  <path d={sparkle(30, 30, 10)} fill={PASTEL.serenity} />
  <path d={sparkle(272, 26, 9)} fill={PASTEL.roseDeep} />
  <path d={sparkle(150, 14, 7)} fill={PASTEL.lilac} />
  <Character x={4} y={22} scale={0.88} hair="curtain" hairColor={PASTEL.hairLilac} outfit={PASTEL.serenitySoft} prop="dice" />
  <Character x={96} y={14} scale={0.92} hair="fluffy" hairColor={PASTEL.hairBlue} outfit={PASTEL.mint} prop="notebook" />
  <Character x={190} y={22} scale={0.88} hair="swept" hairColor={PASTEL.hairPink} outfit={PASTEL.rose} prop="coin" wink />
</svg>

<style>
  .welcome { display: block; width: min(100%, 360px); height: auto; margin: 0 auto; }
</style>
