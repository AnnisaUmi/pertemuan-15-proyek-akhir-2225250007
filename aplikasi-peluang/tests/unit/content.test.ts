/** Validasi konten (agents.md §5–6): skema, kunci bisa di-parse, 0 ≤ jawaban ≤ 1, kemiripan dengan soal tes. */
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { Fraction } from '../../src/domain/fraction';
import { checkAnswer } from '../../src/app/answer-checker';
import { items, lessons, getItem } from '../../src/data/content-loader';

describe('konten pelajaran', () => {
  it('setiap pelajaran mengikuti urutan Pengertian → Contoh → Cara → Latihan (FR-01)', () => {
    const order = ['pengertian', 'contoh', 'cara', 'latihan'];
    for (const l of lessons) {
      const idx = l.segments.map((s) => order.indexOf(s.phase));
      expect(idx.every((v) => v >= 0)).toBe(true);
      expect([...idx].sort((a, b) => a - b)).toEqual(idx);
    }
  });

  it('teks segmen ≤ 60 kata (FR-02)', () => {
    for (const l of lessons)
      for (const s of l.segments) {
        const words = [s.body ?? '', ...(s.steps ?? [])].join(' ').split(/\s+/).filter(Boolean).length;
        expect(words, `${l.id}/${s.id}`).toBeLessThanOrEqual(60);
      }
  });

  it('setiap itemId latihan ada di bank soal', () => {
    for (const l of lessons) for (const s of l.segments) if (s.itemId) expect(getItem(s.itemId), s.itemId).toBeDefined();
  });
});

describe('bank soal', () => {
  it('id unik dan punya 3 petunjuk + pembahasan', () => {
    expect(new Set(items.map((i) => i.id)).size).toBe(items.length);
    for (const i of items) {
      expect(i.hints.map((h) => h.level), i.id).toEqual([1, 2, 3]);
      expect(i.solution.length, i.id).toBeGreaterThan(0);
    }
  });

  it('kunci jawaban valid dan diterima pemeriksa', () => {
    for (const i of items) {
      if (i.type === 'fraction') {
        const f = Fraction.parse(i.answer);
        expect(f, i.id).not.toBeNull();
        expect(f!.num >= 0 && f!.compare(new Fraction(1, 1)) <= 0, i.id).toBe(true);
        expect(i.distractors.length, i.id).toBeGreaterThan(0);
        for (const d of i.distractors) expect(Fraction.parse(d.answer)!.equals(f!), `${i.id} distraktor = kunci`).toBe(false);
      }
      if (i.type === 'choice') expect(i.options.some((o) => o.key === i.answer), i.id).toBe(true);
      expect(checkAnswer(i, i.answer).kind, i.id).toBe('benar');
    }
  });

  it('soal latihan tidak memakai konteks soal tes instrumen (ronde 5 no. 7)', () => {
    const banned = ['kotak undian', 'kotak a', 'kantong', 'bola merah', 'siti', 'kelompok andi', '120 kali'];
    for (const i of items) {
      const t = i.stem.toLowerCase();
      for (const b of banned) expect(t.includes(b), `${i.id} memuat "${b}"`).toBe(false);
    }
  });

  it('file soal sementara tetap ditandai', () => {
    const raw = JSON.parse(readFileSync('content/items/latihan-sementara.json', 'utf8'));
    for (const i of raw.items) expect(i.sementara, i.id).toBe(true);
  });
});
