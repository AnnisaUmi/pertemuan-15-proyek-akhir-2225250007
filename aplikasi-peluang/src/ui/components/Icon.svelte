<script lang="ts" module>
  /** Ikon garis sederhana, satu gaya (design.md §2.3). SVG lokal, tanpa internet. Selalu aria-hidden. */
  export type IconName =
    | 'book' | 'flask' | 'user' | 'play' | 'arrow-left' | 'arrow-right' | 'rotate' | 'check'
    | 'bulb' | 'book-open' | 'trash' | 'dice' | 'coin' | 'chart' | 'sparkle' | 'sun' | 'moon'
    | 'phone' | 'volume' | 'vibrate' | 'cube' | 'image' | 'scale' | 'table' | 'home' | 'target'
    | 'music' | 'music-off' | 'motion' | 'close';
</script>

<script lang="ts">
  let { name, size = 20 }: { name: IconName; size?: number } = $props();
</script>

<svg
  class="icon"
  width={size}
  height={size}
  viewBox="0 0 24 24"
  fill="none"
  stroke="currentColor"
  stroke-width="2"
  stroke-linecap="round"
  stroke-linejoin="round"
  aria-hidden="true"
  focusable="false"
>
  {#if name === 'book'}
    <path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z" /><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5" /><path d="M8 7h8" />
  {:else if name === 'home'}
    <path d="M3 11 12 4l9 7" /><path d="M5 10v10h14V10" /><path d="M10 20v-5h4v5" />
  {:else if name === 'flask'}
    <path d="M9 3h6" /><path d="M10 3v6L4.5 18.5A2 2 0 0 0 6.2 21.5h11.6a2 2 0 0 0 1.7-3L14 9V3" /><path d="M7 15h10" />
  {:else if name === 'user'}
    <circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
  {:else if name === 'play'}
    <path d="M7 4.5v15l12-7.5z" />
  {:else if name === 'arrow-left'}
    <path d="M19 12H5" /><path d="m11 6-6 6 6 6" />
  {:else if name === 'arrow-right'}
    <path d="M5 12h14" /><path d="m13 6 6 6-6 6" />
  {:else if name === 'rotate'}
    <path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 3v6h6" />
  {:else if name === 'check'}
    <path d="m4.5 12.5 5 5L20 7" />
  {:else if name === 'bulb'}
    <path d="M9 18h6" /><path d="M10 21h4" /><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" />
  {:else if name === 'book-open'}
    <path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z" /><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z" />
  {:else if name === 'trash'}
    <path d="M4 7h16" /><path d="M10 11v6M14 11v6" /><path d="M6 7l1 13h10l1-13" /><path d="M9 7V4h6v3" />
  {:else if name === 'dice'}
    <rect x="3.5" y="3.5" width="17" height="17" rx="4" /><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" /><circle cx="12" cy="12" r="1.2" fill="currentColor" /><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor" />
  {:else if name === 'coin'}
    <circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5.5" /><path d="M12 9.5v5" />
  {:else if name === 'chart'}
    <path d="M3 3v18h18" /><path d="m7 15 4-5 3 3 5-7" />
  {:else if name === 'sparkle'}
    <path d="M12 3c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7z" />
  {:else if name === 'sun'}
    <circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  {:else if name === 'moon'}
    <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
  {:else if name === 'phone'}
    <rect x="6.5" y="2.5" width="11" height="19" rx="2.5" /><path d="M11 18.5h2" />
  {:else if name === 'volume'}
    <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" /><path d="M15.5 9a4 4 0 0 1 0 6" /><path d="M18 6.5a7.5 7.5 0 0 1 0 11" />
  {:else if name === 'vibrate'}
    <rect x="8" y="4" width="8" height="16" rx="2" /><path d="M4 8v8M20 8v8M2 10v4M22 10v4" />
  {:else if name === 'cube'}
    <path d="m12 2.5 8.5 4.7v9.6L12 21.5l-8.5-4.7V7.2z" /><path d="M3.5 7.2 12 12l8.5-4.8" /><path d="M12 12v9.5" />
  {:else if name === 'image'}
    <rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="9" cy="10" r="2" /><path d="m21 16-5-5-9 9" />
  {:else if name === 'scale'}
    <path d="M12 3v18" /><path d="M7 21h10" /><path d="M5 7h14" /><path d="m5 7-3 7a3.5 3.5 0 0 0 6 0z" /><path d="m19 7-3 7a3.5 3.5 0 0 0 6 0z" />
  {:else if name === 'table'}
    <rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 10h18M3 15h18M10 4v16" />
  {:else if name === 'music'}
    <path d="M9 18V5l11-2v13" /><circle cx="6" cy="18" r="3" /><circle cx="17" cy="16" r="3" />
  {:else if name === 'music-off'}
    <path d="M9 18V9M9 5.5V5l11-2v10" /><circle cx="6" cy="18" r="3" /><path d="M3 3l18 18" />
  {:else if name === 'motion'}
    <circle cx="12" cy="7" r="3" /><path d="M8 21l2-7 4 1 2 6" /><path d="M5 12c2-2 4-2 7-2s5 1 7 3" />
  {:else if name === 'close'}
    <path d="M6 6l12 12M18 6 6 18" />
  {:else if name === 'target'}
    <circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.5" fill="currentColor" />
  {/if}
</svg>

<style>
  .icon { flex: none; display: inline-block; vertical-align: -0.2em; }
</style>
