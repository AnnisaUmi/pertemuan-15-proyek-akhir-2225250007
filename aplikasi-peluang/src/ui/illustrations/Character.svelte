<svelte:options namespace="svg" />

<script lang="ts">
  /**
   * Karakter siswa orisinal bergaya chibi idol K-pop (rambut pastel, poni curtain/side-swept,
   * hoodie). BUKAN gambar orang nyata atau member grup mana pun: tanpa nama, logo, atau atribut grup
   * (keputusan interview ronde 4 no. 1). Selalu memegang benda matematika.
   * Kotak gambar: 120 × 160, dipakai di dalam <svg> induk.
   */
  type Hair = 'curtain' | 'swept' | 'fluffy';
  type Prop = 'dice' | 'coin' | 'notebook' | 'none' | 'wave';
  /** Gerakan karakter (masing-masing terpisah). Berhenti jika animasi dimatikan / reduced-motion. */
  type Motion = 'bob' | 'sway' | 'hop' | 'nod' | 'none';

  let {
    x = 0,
    y = 0,
    scale = 1,
    hair = 'curtain' as Hair,
    hairColor = '#8f7cc8',
    outfit = '#f7cac9',
    prop = 'none' as Prop,
    wink = false,
    flip = false,
    motion = 'bob' as Motion,
    delay = 0,
  }: {
    x?: number;
    y?: number;
    scale?: number;
    hair?: Hair;
    hairColor?: string;
    outfit?: string;
    prop?: Prop;
    wink?: boolean;
    flip?: boolean;
    motion?: Motion;
    delay?: number;
  } = $props();

  const SKIN = '#fde4d4';
  const INK = '#2b2d42';

  const HAIR: Record<Hair, string> = {
    curtain:
      'M23 70 C18 36 38 20 60 20 C82 20 102 36 97 70 C93 55 86 46 75 42 C71 51 65 55 60 57 C55 55 49 51 45 42 C34 46 27 55 23 70 Z',
    swept:
      'M23 68 C19 34 40 20 62 20 C85 20 101 38 97 68 C91 52 81 43 67 40 C57 49 41 53 31 51 C27 55 24 61 23 68 Z',
    fluffy:
      'M23 68 C18 34 39 18 60 18 C81 18 102 34 97 68 C95 57 91 50 87 47 C83 53 77 53 73 47 C69 53 63 53 59 47 C55 53 49 53 45 47 C41 53 35 53 31 47 C27 52 24 59 23 68 Z',
  };
</script>

<g transform="translate({x} {y}) scale({flip ? -scale : scale} {scale}) translate({flip ? -120 : 0} 0)">
  <!-- bayangan -->
  <ellipse class="shadow {motion}" style="animation-delay: {delay}s" cx="60" cy="158" rx="38" ry="4" fill={INK} opacity="0.08" />
  <g class="anim {motion}" style="animation-delay: {delay}s">
  <!-- hoodie -->
  <path d="M20 160 C20 124 37 106 60 106 C83 106 100 124 100 160 Z" fill={outfit} />
  <path d="M42 108 Q60 126 78 108" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity="0.7" />
  <path d="M53 118 v12 M67 118 v12" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity="0.8" />
  <!-- leher -->
  <rect x="53" y="92" width="14" height="18" rx="6" fill={SKIN} />
  <!-- rambut belakang -->
  <path d="M24 66 C22 84 26 94 34 98 L86 98 C94 94 98 84 96 66 Z" fill={hairColor} opacity="0.9" />
  <!-- telinga + anting kecil -->
  <circle cx="25" cy="70" r="7" fill={SKIN} />
  <circle cx="95" cy="70" r="7" fill={SKIN} />
  <circle cx="95" cy="79" r="2" fill="#fff" stroke="#c9b6e8" stroke-width="1" />
  <!-- kepala -->
  <ellipse cx="60" cy="66" rx="35" ry="33" fill={SKIN} />
  <!-- poni -->
  <path d={HAIR[hair]} fill={hairColor} />
  <path d="M40 30 Q52 24 62 26" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.45" />
  <!-- mata (berkedip) -->
  <g class="eyes" style="animation-delay: {delay * 1.7 + 0.8}s">
  <ellipse cx="47" cy="70" rx="4" ry="5" fill={INK} />
  <circle cx="48.4" cy="68" r="1.5" fill="#fff" />
  {#if wink}
    <path d="M68 71 Q73 66 78 71" fill="none" stroke={INK} stroke-width="2.6" stroke-linecap="round" />
  {:else}
    <ellipse cx="73" cy="70" rx="4" ry="5" fill={INK} />
    <circle cx="74.4" cy="68" r="1.5" fill="#fff" />
  {/if}
  </g>
  <!-- pipi + senyum -->
  <ellipse cx="39" cy="80" rx="6" ry="3.5" fill="#f4a3b5" opacity="0.55" />
  <ellipse cx="81" cy="80" rx="6" ry="3.5" fill="#f4a3b5" opacity="0.55" />
  <path d="M54 82 Q60 88 66 82" fill="none" stroke={INK} stroke-width="2.4" stroke-linecap="round" />

  <!-- benda matematika yang dipegang -->
  {#if prop === 'dice'}
    <g transform="rotate(-10 60 134)">
      <rect x="45" y="119" width="30" height="30" rx="7" fill="#fff" stroke="#d9d0e2" stroke-width="2" />
      <circle cx="53" cy="127" r="2.6" fill={INK} /><circle cx="60" cy="134" r="2.6" fill={INK} /><circle cx="67" cy="141" r="2.6" fill={INK} />
    </g>
    <circle cx="43" cy="140" r="6.5" fill={SKIN} /><circle cx="77" cy="137" r="6.5" fill={SKIN} />
  {:else if prop === 'coin'}
    <circle cx="60" cy="134" r="15" fill="#f0d27a" stroke="#c9a24a" stroke-width="2.5" />
    <circle cx="60" cy="134" r="9" fill="none" stroke="#c9a24a" stroke-width="1.6" />
    <text x="60" y="138" text-anchor="middle" font-size="11" font-weight="800" fill="#7a5a18" font-family="Nunito, sans-serif">A</text>
    <circle cx="44" cy="141" r="6.5" fill={SKIN} /><circle cx="76" cy="141" r="6.5" fill={SKIN} />
  {:else if prop === 'notebook'}
    <rect x="40" y="118" width="40" height="32" rx="4" fill="#fff" stroke="#c9d3ea" stroke-width="2" />
    <path d="M46 127h10M46 134h14M46 141h8" stroke="#92a8d1" stroke-width="2" stroke-linecap="round" />
    <path d="M64 124v8M67 124v8M70 124v8M73 124v8M62 130l13-4" stroke={INK} stroke-width="1.6" stroke-linecap="round" />
    <circle cx="40" cy="146" r="6.5" fill={SKIN} /><circle cx="80" cy="146" r="6.5" fill={SKIN} />
  {:else if prop === 'wave'}
    <g class="wave-arm" style="animation-delay: {delay}s">
    <path d="M92 118 Q104 100 108 86" stroke={outfit} stroke-width="13" stroke-linecap="round" fill="none" />
    <circle cx="109" cy="82" r="7.5" fill={SKIN} />
    </g>
  {/if}
  </g>
</g>

<style>
  /* Animasi per karakter. Mati jika html[data-motion='off'] atau prefers-reduced-motion. */
  .anim, .eyes, .wave-arm, .shadow { transform-box: fill-box; }
  .anim { transform-origin: 50% 100%; }
  .anim.bob { animation: bob 2.4s ease-in-out infinite; }
  .anim.sway { animation: sway 3s ease-in-out infinite; }
  .anim.hop { animation: hop 1.8s cubic-bezier(.3, 0, .3, 1) infinite; }
  .anim.nod { animation: nod 2.8s ease-in-out infinite; }
  .shadow { transform-origin: 50% 50%; }
  .shadow.hop { animation: shadow 1.8s cubic-bezier(.3, 0, .3, 1) infinite; }
  .eyes { transform-origin: 50% 50%; animation: blink 4.2s infinite; }
  .wave-arm { transform-origin: 0% 100%; animation: wave 1.1s ease-in-out infinite alternate; }

  @keyframes bob { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
  @keyframes sway { 0%, 100% { transform: rotate(-4deg); } 50% { transform: rotate(4deg); } }
  @keyframes hop {
    0%, 55%, 100% { transform: translateY(0) scale(1, 1); }
    62% { transform: translateY(0) scale(1.04, .95); }
    75% { transform: translateY(-14px) scale(.98, 1.03); }
    88% { transform: translateY(0) scale(1.03, .97); }
  }
  @keyframes shadow { 0%, 55%, 100% { transform: scale(1); } 75% { transform: scale(.7); } }
  @keyframes nod { 0%, 100% { transform: rotate(0); } 25% { transform: rotate(-3deg) translateY(-2px); } 60% { transform: rotate(3deg); } }
  @keyframes blink { 0%, 92%, 100% { transform: scaleY(1); } 95% { transform: scaleY(0.1); } }
  @keyframes wave { from { transform: rotate(-14deg); } to { transform: rotate(16deg); } }

  :global(html[data-motion='off']) .anim, :global(html[data-motion='off']) .eyes,
  :global(html[data-motion='off']) .wave-arm, :global(html[data-motion='off']) .shadow { animation: none; }
  @media (prefers-reduced-motion: reduce) {
    .anim, .eyes, .wave-arm, .shadow { animation: none; }
  }
</style>
