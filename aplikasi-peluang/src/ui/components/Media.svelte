<script lang="ts" module>
  /** Penjadwal bersama: satu requestAnimationFrame untuk semua video yang latarnya dihapus. */
  type Job = { step: () => boolean; last: number };
  const jobs = new Set<Job>();
  const PER_FRAME = 2; // maks. video diproses per frame layar
  const INTERVAL = 66; // ±15 fps per video
  let rafId = 0;
  function tickAll(t: number) {
    rafId = jobs.size ? requestAnimationFrame(tickAll) : 0;
    const due = [...jobs].filter((j) => t - j.last >= INTERVAL).sort((a, b) => a.last - b.last);
    let done = 0;
    for (const j of due) {
      if (done >= PER_FRAME) break;
      j.last = t;
      if (j.step()) done++;
    }
  }
  export function register(j: Job) {
    jobs.add(j);
    if (!rafId) rafId = requestAnimationFrame(tickAll);
  }
  export function unregister(j: Job) {
    jobs.delete(j);
  }

  /* ---------- Penghapus latar di GPU (satu konteks WebGL untuk semua karakter) ----------
     Di ZONA LATAR (masker flood fill, sedikit diperlebar): alfa mengikuti kecerahan piksel
     (hitam → transparan, halus di tepi), lalu warna "dibersihkan" dari campuran hitam
     (un-premultiply) sehingga tidak ada halo gelap. Di luar zona (mata, garis wajah) piksel utuh. */
  const VS = `attribute vec2 p; varying vec2 uv; void main(){ uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }`;
  const FS = `precision mediump float; varying vec2 uv; uniform sampler2D vid; uniform sampler2D msk;
    void main(){
      vec3 c = texture2D(vid, uv).rgb;
      vec4 m = texture2D(msk, uv);
      float bg = m.r;                                        // 1 = zona latar
      float wh = m.g;                                        // 1 = sisa latar hitam → putih
      float lum = dot(c, vec3(0.299, 0.587, 0.114));
      float a = mix(1.0, smoothstep(0.05, 0.32, lum), bg);  // hitam → 0
      vec3 clean = clamp(c / max(a, 0.06), 0.0, 1.0);        // hapus campuran hitam di tepi
      vec3 col = mix(c, clean, bg);
      col = mix(col, vec3(1.0), wh * (1.0 - smoothstep(0.08, 0.40, lum))); // hitam tersisa → putih
      gl_FragColor = vec4(col, a);
    }`;
  type GL = { gl: WebGLRenderingContext; canvas: HTMLCanvasElement; vid: WebGLTexture; msk: WebGLTexture };
  let glState: GL | null | undefined;
  const GL_SIDE = 256;

  function initGL(): GL | null {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: false, preserveDrawingBuffer: true, antialias: false });
      if (!gl) return null;
      const sh = (type: number, src: string) => {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error('shader');
        return s;
      };
      const prog = gl.createProgram()!;
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'p');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const tex = (unit: number, name: string) => {
        const t = gl.createTexture()!;
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.uniform1i(gl.getUniformLocation(prog, name), unit);
        return t;
      };
      const vid = tex(0, 'vid');
      const msk = tex(1, 'msk');
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      return { gl, canvas, vid, msk };
    } catch {
      return null;
    }
  }

  /** gambar bingkai video berlatar transparan ke kanvas 2D `out`. false = WebGL tidak tersedia. */
  export function keyWithGL(video: HTMLVideoElement, mask: HTMLCanvasElement, out: HTMLCanvasElement): boolean {
    if (glState === undefined) glState = initGL();
    if (!glState) return false;
    const { gl, canvas, vid, msk } = glState;
    // kanvas GL berukuran tetap (tidak diubah tiap karakter → tidak ada alokasi ulang GPU per bingkai)
    if (canvas.width < out.width || canvas.height < out.height) {
      canvas.width = Math.max(canvas.width, out.width, GL_SIDE);
      canvas.height = Math.max(canvas.height, out.height, GL_SIDE);
    }
    gl.viewport(0, 0, out.width, out.height); // pojok kiri-bawah kanvas GL
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, vid);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, video);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, msk);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, mask);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    const g = out.getContext('2d')!;
    g.clearRect(0, 0, out.width, out.height);
    g.drawImage(canvas, 0, canvas.height - out.height, out.width, out.height, 0, 0, out.width, out.height);
    return true;
  }
</script>

<script lang="ts">
  /**
   * Menampilkan gambar ATAU video pendek dari public/ilustrasi/.
   * Video: tanpa suara (musik latar tetap terdengar), berulang, otomatis, inline (tidak layar penuh di HP).
   * Jika sakelar "Animasi karakter" dimatikan, video dijeda di bingkai saat itu.
   *
   * removeBg (video berlatar hitam): setiap bingkai digambar ke kanvas, lalu HANYA area gelap yang
   * tersambung ke tepi gambar dibuat transparan (flood fill dari pinggir). Mata & garis di dalam wajah
   * tidak tersambung ke tepi, jadi tetap utuh. Diproses pada resolusi kecil dan dibatasi ±24 fps.
   */
  import { onDestroy } from 'svelte';
  import { app } from '../../app/state.svelte';
  import { isVideo } from '../../app/custom-art.svelte';

  let {
    src,
    cls = '',
    onload,
    removeBg = false,
    maxSide = 200,
  }: { src: string; cls?: string; onload?: (e: Event) => void; removeBg?: boolean; maxSide?: number } = $props();

  let video = $state<HTMLVideoElement>();
  let canvas = $state<HTMLCanvasElement>();

  $effect(() => {
    const v = video;
    if (!v) return;
    if (app.settings.motion) void v.play().catch(() => {});
    else v.pause();
  });

  /* ---------- penghapus latar hitam (dioptimasi untuk HP) ----------
     1. Bingkai video diperkecil ke ±72 px → flood fill dari tepi (murah: ±4.000 piksel).
     2. Hasilnya jadi MASKER alfa, diperbesar & diterapkan di GPU (destination-in) ke bingkai tajam.
     3. Satu penjadwal bersama untuk semua video: maks. 2 video diproses per frame layar, tiap video ±15 fps. */
  const THRESHOLD = 60; // luminansi (0–255) di bawah ini dianggap latar bila tersambung ke tepi
  const MASK_SIDE = 96;
  let mask: HTMLCanvasElement | null = null;
  let small: HTMLCanvasElement | null = null;
  let visited: Uint8Array | null = null;
  let queue: Int32Array | null = null;
  let drewPaused = false;

  function setup(v: HTMLVideoElement, c: HTMLCanvasElement) {
    const big = Math.min(1, maxSide / Math.max(v.videoWidth, v.videoHeight));
    c.width = Math.max(1, Math.round(v.videoWidth * big));
    c.height = Math.max(1, Math.round(v.videoHeight * big));
    const sm = MASK_SIDE / Math.max(v.videoWidth, v.videoHeight);
    const w = Math.max(2, Math.round(v.videoWidth * sm));
    const h = Math.max(2, Math.round(v.videoHeight * sm));
    small = document.createElement('canvas');
    small.width = w;
    small.height = h;
    mask = document.createElement('canvas');
    mask.width = w;
    mask.height = h;
    visited = new Uint8Array(w * h);
    queue = new Int32Array(w * h);
  }

  function key(v: HTMLVideoElement, c: HTMLCanvasElement) {
    if (!small || !mask || !visited || !queue) return;
    const w = small.width;
    const h = small.height;
    const sg = small.getContext('2d', { willReadFrequently: true })!;
    sg.drawImage(v, 0, 0, w, h);
    const img = sg.getImageData(0, 0, w, h);
    const d = img.data;
    visited.fill(0);
    let head = 0;
    let tail = 0;
    const seed = (p: number) => {
      if (visited![p]) return;
      const i = p * 4;
      if (d[i]! * 0.299 + d[i + 1]! * 0.587 + d[i + 2]! * 0.114 < THRESHOLD) {
        visited![p] = 1;
        queue![tail++] = p;
      }
    };
    for (let x = 0; x < w; x++) {
      seed(x);
      seed((h - 1) * w + x);
    }
    for (let y = 0; y < h; y++) {
      seed(y * w);
      seed(y * w + w - 1);
    }
    while (head < tail) {
      const p = queue[head++]!;
      const x = p % w;
      if (x > 0) seed(p - 1);
      if (x < w - 1) seed(p + 1);
      if (p >= w) seed(p - w);
      if (p < w * (h - 1)) seed(p + w);
    }
    // Area gelap TERTUTUP yang luas (≥ 1,5% gambar, mis. celah di antara tubuh/telinga/efek "zz")
    // juga latar. Mata & garis wajah lebih kecil, jadi tetap utuh.
    const minBlob = Math.max(30, Math.round(w * h * 0.015));
    const whiteMin = Math.max(12, Math.round(w * h * 0.0035));
    const isDark = (q: number) => {
      const i = q * 4;
      return d[i]! * 0.299 + d[i + 1]! * 0.587 + d[i + 2]! * 0.114 < THRESHOLD;
    };
    for (let start = 0; start < w * h; start++) {
      if (visited[start] || !isDark(start)) continue;
      // labeli satu komponen gelap (ditandai 2 sementara)
      let a = 0;
      let b = 0;
      queue[b++] = start;
      visited[start] = 2;
      while (a < b) {
        const q = queue[a++]!;
        const x = q % w;
        const nb = [x > 0 ? q - 1 : -1, x < w - 1 ? q + 1 : -1, q >= w ? q - w : -1, q < w * (h - 1) ? q + w : -1];
        for (const r of nb) {
          if (r >= 0 && !visited[r] && isDark(r)) {
            visited[r] = 2;
            queue[b++] = r;
          }
        }
      }
      // 1 = latar (transparan), 4 = sisa latar sempit/tak beraturan (diputihkan), 3 = mata/garis wajah (utuh)
      let mark = 3;
      if (b >= minBlob) mark = 1;
      else if (b >= whiteMin) {
        let x0 = w, x1 = 0, y0 = h, y1 = 0;
        for (let k = 0; k < b; k++) {
          const q = queue[k]!;
          const x = q % w;
          const y = (q / w) | 0;
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
        const bw = x1 - x0 + 1;
        const bh = y1 - y0 + 1;
        const aspect = Math.max(bw, bh) / Math.min(bw, bh);
        const fill = b / (bw * bh);
        if (aspect >= 2.5 || fill < 0.45) mark = 4; // mata: padat & bulat lonjong → tidak tersentuh
      }
      for (let k = 0; k < b; k++) visited[queue[k]!] = mark;
    }
    for (let q = 0; q < w * h; q++) if (visited[q] === 3) visited[q] = 0;
    // (nilai 4 dibiarkan: dipakai kanal hijau masker)
    // zona latar diperlebar 1 piksel agar tepi gelap karakter ikut diproses halus di GPU
    for (let p = 0; p < w * h; p++) {
      const x = p % w;
      const zone =
        visited[p] === 1 || (x > 0 && visited[p - 1] === 1) || (x < w - 1 && visited[p + 1] === 1) || (p >= w && visited[p - w] === 1) || (p < w * (h - 1) && visited[p + w] === 1);
      const i = p * 4;
      d[i] = zone ? 255 : 0; // R = zona latar
      d[i + 1] = visited[p] === 4 ? 255 : 0; // G = sisa latar → putih
      d[i + 2] = 0;
      d[i + 3] = 255;
    }
    mask.getContext('2d')!.putImageData(img, 0, 0);
    if (keyWithGL(v, mask, c)) return;

    // cadangan tanpa WebGL: masker dibalik (latar transparan) lalu diterapkan dengan destination-in
    for (let p = 0; p < w * h; p++) d[p * 4 + 3] = visited[p] === 1 ? 0 : 255;
    mask.getContext('2d')!.putImageData(img, 0, 0);
    const g = c.getContext('2d')!;
    g.globalCompositeOperation = 'copy';
    g.drawImage(v, 0, 0, c.width, c.height);
    g.globalCompositeOperation = 'destination-in';
    g.imageSmoothingEnabled = true;
    g.drawImage(mask, 0, 0, c.width, c.height);
    g.globalCompositeOperation = 'source-over';
  }

  /** dipanggil penjadwal bersama; mengembalikan true jika bingkai diproses */
  function step(): boolean {
    const v = video;
    const c = canvas;
    if (!v || !c || v.readyState < 2) return false;
    if (!small) setup(v, c);
    if (v.paused) {
      if (drewPaused) return false; // dijeda: cukup gambar bingkai terakhir sekali
      drewPaused = true;
    } else drewPaused = false;
    key(v, c);
    return true;
  }

  const job = { step, last: 0 };
  $effect(() => {
    if (removeBg && isVideo(src) && canvas && video) {
      register(job);
      return () => unregister(job);
    }
  });
  onDestroy(() => unregister(job));
</script>

{#if isVideo(src) && removeBg}
  <!-- video tersembunyi sebagai sumber; yang tampil kanvas berlatar transparan -->
  <video bind:this={video} class="src-video" {src} muted loop playsinline autoplay preload="auto" disablepictureinpicture
    onloadeddata={onload} aria-hidden="true"></video>
  <canvas bind:this={canvas} class={cls} aria-hidden="true" data-keyed="1"></canvas>
{:else if isVideo(src)}
  <video bind:this={video} class={cls} {src} muted loop playsinline autoplay preload="auto" disablepictureinpicture
    onloadeddata={onload} aria-hidden="true"></video>
{:else}
  <img class={cls} {src} alt="" draggable="false" {onload} />
{/if}

<style>
  /* tetap "terlihat" bagi browser agar terus diputar, tetapi tidak tampil */
  .src-video { position: absolute; width: 1px; height: 1px; opacity: 0; pointer-events: none; }
</style>
