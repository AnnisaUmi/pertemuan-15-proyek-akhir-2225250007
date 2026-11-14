/**
 * Mesin peluang (api.md §1.3–1.4). Murni: tanpa UI, three.js, atau penyimpanan.
 */
import { Fraction } from './fraction';
import type { Rng } from './rng';

export type RandomObject = 'koin' | 'dadu' | 'dua-dadu';
export type Outcome = string; // "G", "A", "4", "(3,5)"

export const OBJECT_LABEL: Record<RandomObject, string> = {
  koin: 'Uang logam',
  dadu: 'Dadu',
  'dua-dadu': 'Dua dadu',
};

export const OUTCOME_LABEL: Record<string, string> = { G: 'Gambar', A: 'Angka' };

export interface SimulationResult {
  object: RandomObject;
  outcomes: Outcome[];
  frequencies: Record<Outcome, number>;
  n: number;
}

export function sampleSpace(obj: RandomObject): Outcome[] {
  switch (obj) {
    case 'koin':
      return ['A', 'G'];
    case 'dadu':
      return ['1', '2', '3', '4', '5', '6'];
    case 'dua-dadu': {
      const out: Outcome[] = [];
      for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) out.push(`(${a},${b})`);
      return out;
    }
  }
}

export function rollOnce(obj: RandomObject, rng: Rng): Outcome {
  if (obj === 'koin') return rng.nextInt(0, 1) === 0 ? 'A' : 'G';
  if (obj === 'dadu') return String(rng.nextInt(1, 6));
  return `(${rng.nextInt(1, 6)},${rng.nextInt(1, 6)})`;
}

export function emptyFrequencies(obj: RandomObject): Record<Outcome, number> {
  return Object.fromEntries(sampleSpace(obj).map((o) => [o, 0]));
}

export function simulate(obj: RandomObject, n: number, rng: Rng): SimulationResult {
  if (!Number.isInteger(n) || n < 0) throw new Error('Banyak percobaan tidak valid');
  const frequencies = emptyFrequencies(obj);
  const outcomes: Outcome[] = [];
  for (let i = 0; i < n; i++) {
    const o = rollOnce(obj, rng);
    frequencies[o] = (frequencies[o] ?? 0) + 1;
    outcomes.push(o);
  }
  return { object: obj, outcomes, frequencies, n };
}

/** Gabungkan hasil lama dengan lemparan baru (untuk Lab: hasil terus bertambah). */
export function appendOutcomes(prev: SimulationResult, newOutcomes: Outcome[]): SimulationResult {
  const frequencies = { ...prev.frequencies };
  for (const o of newOutcomes) frequencies[o] = (frequencies[o] ?? 0) + 1;
  return {
    object: prev.object,
    outcomes: prev.outcomes.concat(newOutcomes),
    frequencies,
    n: prev.n + newOutcomes.length,
  };
}

export type EventFn = (o: Outcome) => boolean;

export function empiricalProbability(result: SimulationResult, event: EventFn): Fraction | null {
  if (result.n === 0) return null;
  let k = 0;
  for (const [o, f] of Object.entries(result.frequencies)) if (event(o)) k += f;
  return new Fraction(k, result.n);
}

export function theoreticalProbability(obj: RandomObject, event: EventFn): Fraction {
  const s = sampleSpace(obj);
  return new Fraction(s.filter(event).length, s.length);
}

/** Frekuensi relatif setelah setiap lemparan, untuk grafik konvergensi. */
export function runningRelativeFrequency(outcomes: Outcome[], event: EventFn): number[] {
  const out: number[] = [];
  let k = 0;
  outcomes.forEach((o, i) => {
    if (event(o)) k++;
    out.push(k / (i + 1));
  });
  return out;
}

export function parsePair(o: Outcome): [number, number] {
  const m = /^\((\d),(\d)\)$/.exec(o);
  if (!m) throw new Error(`Bukan pasangan dadu: ${o}`);
  return [Number(m[1]), Number(m[2])];
}

export const Events = {
  muncul: (v: Outcome): EventFn => (o) => o === v,
  genap: ((o) => Number(o) % 2 === 0) as EventFn,
  ganjil: ((o) => Number(o) % 2 === 1) as EventFn,
  prima: ((o) => ['2', '3', '5'].includes(o)) as EventFn,
  lebihDari: (k: number): EventFn => (o) => Number(o) > k,
  jumlahDuaDadu: (s: number): EventFn => (o) => {
    const [a, b] = parsePair(o);
    return a + b === s;
  },
  kembar: ((o) => {
    const [a, b] = parsePair(o);
    return a === b;
  }) as EventFn,
};
