<script lang="ts">
  /** Ilustrasi beranda: dua siswa belajar peluang dengan dadu, koin, dan papan berisi 1/6. Statis. */
  import Character from './Character.svelte';
  import { PASTEL, sparkle } from './scenes';
</script>

<svg class="hero-art" viewBox="0 0 300 210" aria-hidden="true" focusable="false">
  <!-- latar lembut -->
  <ellipse cx="160" cy="118" rx="140" ry="88" fill="#ffffff" opacity="0.55" />
  <ellipse cx="160" cy="150" rx="110" ry="40" fill="#38bdf8" opacity="0.18" />
  <!-- papan tulis -->
  <g transform="translate(118 18)">
    <rect width="104" height="70" rx="10" fill="#fff" stroke={PASTEL.serenity} stroke-width="3" />
    <text x="16" y="30" font-family="Nunito, sans-serif" font-size="15" font-weight="800" fill="#6a55b0">P(3)</text>
    <text x="56" y="30" font-family="Nunito, sans-serif" font-size="15" font-weight="800" fill="#2b2d42">=</text>
    <text x="80" y="22" font-family="Nunito, sans-serif" font-size="13" font-weight="800" fill="#2b2d42" text-anchor="middle">1</text>
    <line x1="71" y1="27" x2="89" y2="27" stroke="#2b2d42" stroke-width="2.4" stroke-linecap="round" />
    <text x="80" y="42" font-family="Nunito, sans-serif" font-size="13" font-weight="800" fill="#2b2d42" text-anchor="middle">6</text>
    <!-- tabel tally kecil -->
    <path d="M16 52h72" stroke={PASTEL.serenitySoft} stroke-width="2" />
    <path d="M20 58v8M24 58v8M28 58v8M32 58v8M18 64l16-5" stroke="#2a7a73" stroke-width="1.8" stroke-linecap="round" />
    <path d="M52 58v8M56 58v8M60 58v8" stroke="#2a7a73" stroke-width="1.8" stroke-linecap="round" />
  </g>
  <!-- dadu & koin melayang -->
  <g transform="translate(250 96) rotate(14)">
    <rect x="-14" y="-14" width="28" height="28" rx="7" fill="#fff" stroke="#d9d0e2" stroke-width="2" />
    <circle cx="-6" cy="-6" r="2.4" fill="#2b2d42" /><circle cx="6" cy="-6" r="2.4" fill="#2b2d42" />
    <circle cx="-6" cy="6" r="2.4" fill="#2b2d42" /><circle cx="6" cy="6" r="2.4" fill="#2b2d42" />
  </g>
  <g transform="translate(96 30)">
    <circle r="13" fill="#f0d27a" stroke="#c9a24a" stroke-width="2.4" />
    <circle r="8" fill="none" stroke="#c9a24a" stroke-width="1.5" />
  </g>
  <!-- kilau -->
  <path class="tw" style="animation-delay: 0.35s" d={sparkle(232, 30, 9)} fill={PASTEL.roseDeep} />
  <path class="tw" style="animation-delay: 0.70s" d={sparkle(276, 56, 6)} fill={PASTEL.serenity} />
  <path class="tw" style="animation-delay: 1.05s" d={sparkle(30, 70, 7)} fill={PASTEL.lilac} />
  <path class="tw" style="animation-delay: 1.40s" d={sparkle(108, 70, 5)} fill={PASTEL.butter} />
  <!-- dua siswa -->
  <Character x={18} y={64} scale={0.92} hair="curtain" hairColor={PASTEL.hairLilac} outfit={PASTEL.serenitySoft} prop="dice" motion="hop" delay={0} />
  <Character x={150} y={64} scale={0.92} hair="swept" hairColor={PASTEL.hairPink} outfit={PASTEL.rose} prop="coin" wink motion="sway" delay={0.6} />
</svg>

<style>
  .hero-art { display: block; width: 100%; height: auto; }
</style>
