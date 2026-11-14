/**
 * Pemeriksa jawaban (api.md §2.1, FR-22, FR-23, FR-26).
 * Umpan balik menunjuk bagian yang perlu diperiksa, tidak sekadar "salah".
 */
import { Fraction } from '../domain/fraction';
import type { Item, MisconceptionCode } from './types';

export type Verdict =
  | { kind: 'benar'; simplest: boolean; feedback: string }
  | { kind: 'periksa'; misconception: MisconceptionCode | null; feedback: string }
  | { kind: 'format'; feedback: string }
  | { kind: 'tidak-wajar'; feedback: string };

export const MISCONCEPTION_FEEDBACK: Record<MisconceptionCode, string> = {
  JENIS_TERTUKAR:
    'Coba cek lagi jenis peluangnya. Apakah soal ini memakai data hasil percobaan, atau semua kemungkinan?',
  NS_SALAH: 'Coba cek lagi penyebutnya: berapa banyak semua kemungkinan atau semua percobaan?',
  NA_SALAH: 'Coba cek lagi pembilangnya: berapa banyak hasil yang sesuai dengan yang ditanyakan?',
  TERBALIK: 'Pembilang dan penyebutnya sepertinya tertukar. Yang ditanya ada di atas, semuanya di bawah.',
  PAKAI_KOMPLEMEN: 'Sepertinya kamu menghitung kejadian yang lain. Baca lagi: kejadian apa yang ditanyakan?',
  URUTAN_DIABAIKAN: 'Pada dua dadu, (1,2) dan (2,1) adalah dua hasil yang berbeda. Coba hitung lagi.',
};

export function checkAnswer(item: Item, raw: string): Verdict {
  if (item.type === 'choice') {
    if (raw === item.answer) return { kind: 'benar', simplest: true, feedback: 'Benar!' };
    const opt = item.options.find((o) => o.key === raw);
    if (!opt) return { kind: 'format', feedback: 'Pilih salah satu jawaban dulu.' };
    return {
      kind: 'periksa',
      misconception: opt.code ?? null,
      feedback: opt.feedback ?? (opt.code ? MISCONCEPTION_FEEDBACK[opt.code] : 'Coba baca soalnya sekali lagi.'),
    };
  }

  if (item.type === 'kind') {
    if (raw !== 'empiris' && raw !== 'teoretis') return { kind: 'format', feedback: 'Pilih empiris atau teoretis.' };
    if (raw === item.answer) return { kind: 'benar', simplest: true, feedback: 'Benar!' };
    return { kind: 'periksa', misconception: 'JENIS_TERTUKAR', feedback: MISCONCEPTION_FEEDBACK.JENIS_TERTUKAR };
  }

  // fraction
  if (/^\s*-?\d+\s*\/\s*0+\s*$/.test(raw)) {
    return { kind: 'tidak-wajar', feedback: 'Penyebut tidak boleh 0. Coba cek lagi.' };
  }
  const given = Fraction.parse(raw);
  if (!given) return { kind: 'format', feedback: 'Isi pembilang dan penyebutnya dulu, ya.' };

  if (given.num < 0 || given.compare(new Fraction(1, 1)) > 0) {
    return {
      kind: 'tidak-wajar',
      feedback: 'Peluang selalu antara 0 dan 1. Pembilang tidak boleh lebih besar dari penyebut.',
    };
  }

  const key = Fraction.parse(item.answer);
  if (!key) throw new Error(`Kunci jawaban ${item.id} tidak valid`);

  if (given.equals(key)) {
    // pecahan senilai diterima; jika belum sederhana hanya diberi saran (FR-26)
    const isFractionForm = raw.includes('/');
    const simplest = !isFractionForm || given.isSimplest();
    const s = key.simplify();
    return {
      kind: 'benar',
      simplest,
      feedback: simplest ? 'Benar!' : `Benar! Bentuk paling sederhananya ${s.num}/${s.den}.`,
    };
  }

  for (const d of item.distractors) {
    const df = Fraction.parse(d.answer);
    if (df && df.equals(given)) {
      return { kind: 'periksa', misconception: d.code, feedback: MISCONCEPTION_FEEDBACK[d.code] };
    }
  }

  // pembilang atau penyebut saja yang benar?
  if (raw.includes('/') && given.den === key.den && given.num !== key.num) {
    return { kind: 'periksa', misconception: 'NA_SALAH', feedback: MISCONCEPTION_FEEDBACK.NA_SALAH };
  }
  if (raw.includes('/') && given.num === key.num && given.den !== key.den) {
    return { kind: 'periksa', misconception: 'NS_SALAH', feedback: MISCONCEPTION_FEEDBACK.NS_SALAH };
  }
  return {
    kind: 'periksa',
    misconception: null,
    feedback: 'Belum tepat. Coba cek lagi yang ditanya dan banyak semua kemungkinannya.',
  };
}
