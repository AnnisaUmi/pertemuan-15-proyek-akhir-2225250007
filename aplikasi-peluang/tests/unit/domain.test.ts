import { describe, expect, it } from 'vitest';
import { Fraction, formatDecimal } from '../../src/domain/fraction';
import { createSeededRng, createCryptoRng } from '../../src/domain/rng';
import {
  Events,
  appendOutcomes,
  empiricalProbability,
  runningRelativeFrequency,
  sampleSpace,
  simulate,
  theoreticalProbability,
} from '../../src/domain/probability';

describe('Fraction', () => {
  it('menyederhanakan dan membandingkan berdasarkan nilai', () => {
    expect(new Fraction(6, 10).simplify().toString()).toBe('3/5');
    expect(new Fraction(6, 10).equals(new Fraction(3, 5))).toBe(true);
    expect(new Fraction(6, 10).isSimplest()).toBe(false);
    expect(new Fraction(3, -5).toString()).toBe('-3/5');
  });

  it('menolak penyebut 0', () => {
    expect(() => new Fraction(1, 0)).toThrow();
    expect(Fraction.parse('1/0')).toBeNull();
  });

  it('parse pecahan, desimal koma/titik, dan persen', () => {
    expect(Fraction.parse('6/10')!.equals(new Fraction(3, 5))).toBe(true);
    expect(Fraction.parse('0,6')!.equals(new Fraction(3, 5))).toBe(true);
    expect(Fraction.parse('0.6')!.equals(new Fraction(3, 5))).toBe(true);
    expect(Fraction.parse('60%')!.equals(new Fraction(3, 5))).toBe(true);
    expect(Fraction.parse('37,5%')!.equals(new Fraction(3, 8))).toBe(true);
    expect(Fraction.parse(' 1 / 6 ')!.equals(new Fraction(1, 6))).toBe(true);
    expect(Fraction.parse('abc')).toBeNull();
    expect(Fraction.parse('')).toBeNull();
  });

  it('format desimal Indonesia', () => {
    expect(formatDecimal(0.375)).toBe('0,375');
    expect(new Fraction(1, 3).toPercent()).toBe(33.3);
  });

  it('cocok dengan kunci instrumen-literasi.md', () => {
    expect(new Fraction(5, 15).equals(new Fraction(1, 3))).toBe(true);
    expect(new Fraction(4, 10).multiply(new Fraction(3, 9)).equals(new Fraction(2, 15))).toBe(true);
    expect(new Fraction(24, 120).equals(new Fraction(1, 5))).toBe(true);
    expect(new Fraction(3, 8).compare(new Fraction(5, 15))).toBeGreaterThan(0);
  });
});

describe('Rng', () => {
  it('seeded rng deterministik dan dalam rentang', () => {
    const a = createSeededRng(42);
    const b = createSeededRng(42);
    for (let i = 0; i < 100; i++) {
      const x = a.nextInt(1, 6);
      expect(x).toBe(b.nextInt(1, 6));
      expect(x).toBeGreaterThanOrEqual(1);
      expect(x).toBeLessThanOrEqual(6);
    }
  });

  it('crypto rng dalam rentang', () => {
    const r = createCryptoRng();
    for (let i = 0; i < 1000; i++) {
      const x = r.nextInt(0, 1);
      expect(x === 0 || x === 1).toBe(true);
    }
  });

  it('uji chi-kuadrat 60.000 lemparan dadu (p > 0,01)', () => {
    const r = createSeededRng(2026);
    const n = 60000;
    const counts = [0, 0, 0, 0, 0, 0];
    for (let i = 0; i < n; i++) counts[r.nextInt(1, 6) - 1]!++;
    const e = n / 6;
    const chi = counts.reduce((s, c) => s + (c - e) ** 2 / e, 0);
    // nilai kritis chi-kuadrat df = 5, alpha = 0,01 adalah 15,086
    expect(chi).toBeLessThan(15.086);
  });
});

describe('ProbabilityEngine', () => {
  it('ruang sampel', () => {
    expect(sampleSpace('koin')).toHaveLength(2);
    expect(sampleSpace('dadu')).toHaveLength(6);
    expect(sampleSpace('dua-dadu')).toHaveLength(36);
  });

  it('peluang teoretis', () => {
    expect(theoreticalProbability('dadu', Events.muncul('3')).toString()).toBe('1/6');
    expect(theoreticalProbability('dadu', Events.genap).equals(new Fraction(1, 2))).toBe(true);
    expect(theoreticalProbability('dua-dadu', Events.jumlahDuaDadu(7)).toString()).toBe('6/36');
    expect(theoreticalProbability('dua-dadu', Events.kembar).toString()).toBe('6/36');
    expect(theoreticalProbability('dadu', Events.prima).toString()).toBe('3/6');
  });

  it('simulasi menjumlah tepat n dan peluang empiris benar', () => {
    const res = simulate('dadu', 120, createSeededRng(7));
    expect(res.n).toBe(120);
    expect(Object.values(res.frequencies).reduce((a, b) => a + b, 0)).toBe(120);
    const p = empiricalProbability(res, Events.muncul('3'))!;
    expect(p.den).toBe(120);
    expect(p.num).toBe(res.frequencies['3']);
  });

  it('peluang empiris null jika belum ada percobaan', () => {
    expect(empiricalProbability(simulate('koin', 0, createSeededRng(1)), Events.muncul('G'))).toBeNull();
  });

  it('menambah hasil lemparan', () => {
    const r = createSeededRng(3);
    const a = simulate('koin', 10, r);
    const b = appendOutcomes(a, ['G', 'G']);
    expect(b.n).toBe(12);
    expect(b.frequencies.G).toBe(a.frequencies.G! + 2);
  });

  it('frekuensi relatif berjalan', () => {
    expect(runningRelativeFrequency(['G', 'A', 'G', 'G'], Events.muncul('G'))).toEqual([1, 0.5, 2 / 3, 0.75]);
  });

  it('empiris mendekati teoretis untuk n besar (hukum bilangan besar)', () => {
    const res = simulate('koin', 20000, createSeededRng(11));
    const p = empiricalProbability(res, Events.muncul('G'))!.toDecimal(3);
    expect(Math.abs(p - 0.5)).toBeLessThan(0.02);
  });
});
