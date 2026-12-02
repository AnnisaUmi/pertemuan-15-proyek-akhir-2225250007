<script lang="ts">
  /** Layar pembuka: tiga siswa menyambut dengan dadu, koin, dan buku catatan. */
  import Character from './Character.svelte';
  import { PASTEL, sparkle } from './scenes';
</script>

<svg class="welcome" viewBox="0 0 300 170" aria-hidden="true" focusable="false">
  <ellipse cx="150" cy="100" rx="140" ry="66" fill={PASTEL.rose} opacity="0.35" />
  <path class="tw" style="animation-delay: 0.35s" d={sparkle(30, 30, 10)} fill={PASTEL.serenity} />
  <path class="tw" style="animation-delay: 0.70s" d={sparkle(272, 26, 9)} fill={PASTEL.roseDeep} />
  <path class="tw" style="animation-delay: 1.05s" d={sparkle(150, 14, 7)} fill={PASTEL.lilac} />
  <Character x={4} y={22} scale={0.88} hair="curtain" hairColor={PASTEL.hairLilac} outfit={PASTEL.serenitySoft} prop="dice" motion="hop" delay={0} />
  <Character x={96} y={14} scale={0.92} hair="fluffy" hairColor={PASTEL.hairBlue} outfit={PASTEL.mint} prop="notebook" motion="nod" delay={0.4} />
  <Character x={190} y={22} scale={0.88} hair="swept" hairColor={PASTEL.hairPink} outfit={PASTEL.rose} prop="coin" wink motion="bob" delay={0.9} />
</svg>

<style>
  .welcome { display: block; width: min(100%, 360px); height: auto; margin: 0 auto; }
</style>
