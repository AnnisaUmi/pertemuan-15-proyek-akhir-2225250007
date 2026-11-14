/**
 * Scene koin dan dadu (design.md §6). Hasil SUDAH ditentukan oleh domain/rng;
 * animasi (≤ 1 detik) hanya menampilkannya (agents.md §2 aturan 2).
 * Render on-demand: loop berhenti saat tidak ada animasi.
 */
import {
  AmbientLight,
  BoxGeometry,
  CanvasTexture,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
} from 'three';
import { getRenderer } from './renderer';

type Obj = 'koin' | 'dadu';

const TAU = Math.PI * 2;

/** Rotasi akhir agar muka bernilai v menghadap kamera (+z). Urutan material Box: px,nx,py,ny,pz,nz = 3,4,5,2,1,6 */
const DIE_ROT: Record<string, [number, number]> = {
  '1': [0, 0],
  '6': [0, Math.PI],
  '3': [0, -Math.PI / 2],
  '4': [0, Math.PI / 2],
  '5': [Math.PI / 2, 0],
  '2': [-Math.PI / 2, 0],
};
const DIE_FACES = [3, 4, 5, 2, 1, 6];

const PIPS: Record<number, [number, number][]> = {
  1: [[0.5, 0.5]],
  2: [[0.27, 0.27], [0.73, 0.73]],
  3: [[0.27, 0.27], [0.5, 0.5], [0.73, 0.73]],
  4: [[0.27, 0.27], [0.73, 0.27], [0.27, 0.73], [0.73, 0.73]],
  5: [[0.27, 0.27], [0.73, 0.27], [0.5, 0.5], [0.27, 0.73], [0.73, 0.73]],
  6: [[0.27, 0.25], [0.73, 0.25], [0.27, 0.5], [0.73, 0.5], [0.27, 0.75], [0.73, 0.75]],
};

function canvasTex(draw: (g: CanvasRenderingContext2D, s: number) => void): CanvasTexture {
  const s = 256;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  draw(c.getContext('2d')!, s);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

function dieFace(v: number): CanvasTexture {
  return canvasTex((g, s) => {
    g.fillStyle = '#fbfaf7';
    g.fillRect(0, 0, s, s);
    g.fillStyle = '#2b2d42';
    for (const [x, y] of PIPS[v]!) {
      g.beginPath();
      g.arc(x * s, y * s, s * 0.085, 0, TAU);
      g.fill();
    }
  });
}

function coinFace(label: 'A' | 'G'): CanvasTexture {
  return canvasTex((g, s) => {
    g.fillStyle = '#e8c76a';
    g.fillRect(0, 0, s, s);
    g.strokeStyle = '#b8913a';
    g.lineWidth = 10;
    g.beginPath();
    g.arc(s / 2, s / 2, s * 0.42, 0, TAU);
    g.stroke();
    // tutup silinder memetakan UV 90° dari arah teks; putar kanvas agar teks tegak di kamera
    g.translate(s / 2, s / 2);
    g.rotate(label === 'A' ? -Math.PI / 2 : Math.PI / 2);
    g.translate(-s / 2, -s / 2);
    g.fillStyle = '#5c4512';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    if (label === 'A') {
      g.font = `800 ${s * 0.3}px Nunito, sans-serif`;
      g.fillText('500', s / 2, s * 0.45);
      g.font = `800 ${s * 0.11}px Nunito, sans-serif`;
      g.fillText('ANGKA', s / 2, s * 0.7);
    } else {
      // gambar: bunga sederhana (bukan lambang mata uang asli)
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        g.beginPath();
        g.arc(s / 2 + Math.cos(a) * s * 0.12, s * 0.43 + Math.sin(a) * s * 0.12, s * 0.08, 0, TAU);
        g.fill();
      }
      g.font = `800 ${s * 0.11}px Nunito, sans-serif`;
      g.fillText('GAMBAR', s / 2, s * 0.73);
    }
  });
}

const easeOut = (t: number) => 1 - (1 - t) ** 3;

export class SimScene3D {
  private scene = new Scene();
  private camera = new PerspectiveCamera(35, 1, 0.1, 50);
  private group = new Group();
  private mesh: Mesh;
  private disposables: { dispose(): void }[] = [];
  private raf = 0;
  private container: HTMLElement;
  private ro: ResizeObserver;
  private frameTimes: number[] = [];
  private animMs = 0;
  onLowFps: (() => void) | null = null;

  constructor(container: HTMLElement, readonly obj: Obj) {
    this.container = container;
    this.camera.position.set(0, 1.1, 5.2);
    this.camera.lookAt(0, 0, 0);
    this.scene.add(new HemisphereLight(0xffffff, 0xd8cfe0, 1.4));
    this.scene.add(new AmbientLight(0xffffff, 0.35));
    const dl = new DirectionalLight(0xffffff, 1.4);
    dl.position.set(2, 4, 5);
    this.scene.add(dl);

    if (obj === 'dadu') {
      const geo = new BoxGeometry(1.6, 1.6, 1.6);
      const mats = DIE_FACES.map((v) => {
        const t = dieFace(v);
        this.disposables.push(t);
        return new MeshStandardMaterial({ map: t, roughness: 0.55 });
      });
      this.mesh = new Mesh(geo, mats);
      this.disposables.push(geo, ...mats);
      this.setDie('1');
    } else {
      const geo = new CylinderGeometry(1.1, 1.1, 0.14, 48);
      const ta = coinFace('A');
      const tg = coinFace('G');
      const side = new MeshStandardMaterial({ color: 0xc9a24a, metalness: 0.5, roughness: 0.4 });
      const ma = new MeshStandardMaterial({ map: ta, metalness: 0.3, roughness: 0.45 });
      const mg = new MeshStandardMaterial({ map: tg, metalness: 0.3, roughness: 0.45 });
      this.mesh = new Mesh(geo, [side, ma, mg]); // top (+y) = Angka, bottom (−y) = Gambar
      this.disposables.push(geo, ta, tg, side, ma, mg);
      this.setCoin('A');
    }
    this.group.add(this.mesh);
    this.scene.add(this.group);

    const r = getRenderer();
    container.appendChild(r.domElement);
    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(container);
    this.resize();
  }

  private setDie(v: string): void {
    const [x, y] = DIE_ROT[v]!;
    this.mesh.rotation.set(x + 0.18, y - 0.22, 0, 'XYZ');
  }

  private setCoin(v: string): void {
    // +y (Angka) diputar ke +z: rotasi x = π/2; Gambar: tambah π
    this.mesh.rotation.set(Math.PI / 2 + (v === 'G' ? Math.PI : 0) - 0.25, 0, 0);
  }

  private resize(): void {
    const w = this.container.clientWidth || 300;
    const h = this.container.clientHeight || 200;
    const r = getRenderer();
    if (r.domElement.parentElement !== this.container) this.container.appendChild(r.domElement);
    r.setSize(w, h, true);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.render();
  }

  private render(): void {
    getRenderer().render(this.scene, this.camera);
  }

  /** Animasi menuju hasil yang sudah ditentukan. `fast` = tanpa animasi (mode ≥ 10×). */
  show(outcome: string, fast = false): Promise<void> {
    cancelAnimationFrame(this.raf);
    const end =
      this.obj === 'dadu'
        ? (() => {
            const [x, y] = DIE_ROT[outcome]!;
            return { x: x + 0.18, y: y - 0.22, z: 0 };
          })()
        : { x: Math.PI / 2 + (outcome === 'G' ? Math.PI : 0) - 0.25, y: 0, z: 0 };

    if (fast || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      this.mesh.rotation.set(end.x, end.y, end.z);
      this.group.position.y = 0;
      this.render();
      return Promise.resolve();
    }

    const turns = this.obj === 'dadu' ? { x: 2, y: 1, z: 1 } : { x: 4, y: 0, z: 0 };
    const start = { x: end.x - turns.x * TAU, y: end.y - turns.y * TAU, z: end.z - turns.z * TAU };
    const dur = 900;
    const t0 = performance.now();
    let last = t0;

    return new Promise((resolve) => {
      const step = (now: number) => {
        this.trackFps(now - last);
        last = now;
        const t = Math.min(1, (now - t0) / dur);
        const e = easeOut(t);
        this.mesh.rotation.set(start.x + (end.x - start.x) * e, start.y + (end.y - start.y) * e, start.z + (end.z - start.z) * e);
        this.group.position.y = Math.sin(Math.PI * t) * 0.9;
        this.render();
        if (t < 1) this.raf = requestAnimationFrame(step);
        else resolve();
      };
      this.raf = requestAnimationFrame(step);
    });
  }

  /** FR-20a: rata-rata FPS < 24 selama 3 detik animasi → panggil onLowFps sekali. */
  private trackFps(dt: number): void {
    if (dt <= 0 || dt > 1000) return;
    this.frameTimes.push(dt);
    this.animMs += dt;
    if (this.animMs >= 3000) {
      const avg = this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length;
      if (1000 / avg < 24) this.onLowFps?.();
      this.frameTimes = [];
      this.animMs = 0;
    }
  }

  dispose(): void {
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    for (const d of this.disposables) d.dispose();
    const r = getRenderer();
    if (r.domElement.parentElement === this.container) this.container.removeChild(r.domElement);
  }
}

