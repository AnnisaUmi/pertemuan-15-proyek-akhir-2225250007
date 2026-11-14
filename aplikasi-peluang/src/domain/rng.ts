/**
 * Pengacak tidak bias (api.md §1.2, agents.md §2 aturan 3).
 * Jangan memakai Math.floor(Math.random() * n): gunakan rng.nextInt.
 */
export interface Rng {
  /** Bilangan bulat acak di [min, max], inklusif, tanpa bias. */
  nextInt(min: number, max: number): number;
}

function uniformInt(next32: () => number, min: number, max: number): number {
  const range = max - min + 1;
  if (!Number.isInteger(range) || range <= 0 || range > 2 ** 32) {
    throw new Error('Rentang tidak valid');
  }
  // rejection sampling: buang nilai di ujung agar setiap hasil berpeluang sama
  const limit = Math.floor(2 ** 32 / range) * range;
  let x: number;
  do {
    x = next32();
  } while (x >= limit);
  return min + (x % range);
}

/** Untuk siswa: memakai crypto.getRandomValues. */
export function createCryptoRng(): Rng {
  const buf = new Uint32Array(256);
  let i = buf.length;
  const next32 = () => {
    if (i >= buf.length) {
      crypto.getRandomValues(buf);
      i = 0;
    }
    return buf[i++]!;
  };
  return { nextInt: (min, max) => uniformInt(next32, min, max) };
}

/** Deterministik (mulberry32), untuk tes dan contoh. */
export function createSeededRng(seed: number): Rng {
  let a = seed >>> 0;
  const next32 = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (t ^ (t >>> 14)) >>> 0;
  };
  return { nextInt: (min, max) => uniformInt(next32, min, max) };
}
