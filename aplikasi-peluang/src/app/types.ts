/** Tipe konten (api.md §3). Materi dan soal disimpan sebagai JSON di content/. */
import type { RandomObject } from '../domain/probability';

export type Phase = 'pengertian' | 'contoh' | 'cara' | 'latihan';
export type LiteracyProcess = 'reasoning' | 'formulating' | 'employing' | 'interpreting';

export type MisconceptionCode =
  | 'JENIS_TERTUKAR'
  | 'NS_SALAH'
  | 'NA_SALAH'
  | 'TERBALIK'
  | 'PAKAI_KOMPLEMEN'
  | 'URUTAN_DIABAIKAN';

export type Visual =
  | { type: 'table'; caption?: string; head: [string, string]; rows: [string, string | number][] }
  | { type: 'formula'; kind: 'empiris' | 'teoretis'; top: string; bottom: string; example?: { top: number; bottom: number } }
  | { type: 'sim'; object: RandomObject; event?: string; showTheory?: boolean }
  | { type: 'compare' };

export interface Segment {
  id: string;
  phase: Phase;
  title?: string;
  body?: string; // teks pendek; **tebal** didukung
  visual?: Visual;
  steps?: string[]; // fase "cara": langkah dimunculkan satu per satu
  itemId?: string; // fase "latihan"
}

export interface Lesson {
  id: string;
  moduleId: string;
  order: number;
  title: string;
  kind: 'empiris' | 'teoretis' | 'keduanya';
  summary: string;
  segments: Segment[];
}

export interface Hint {
  level: 1 | 2 | 3;
  text: string;
}

interface ItemBase {
  id: string;
  moduleId: string;
  stem: string;
  hints: Hint[];
  solution: string[]; // pembahasan langkah demi langkah
  literacy: { process: LiteracyProcess; context: string };
  difficulty: number;
  /** true = soal contoh sementara buatan pengembang; diganti soal pemilik produk (prd.md §11.5 no. 6) */
  sementara?: boolean;
}

export interface FractionItem extends ItemBase {
  type: 'fraction';
  probabilityKind: 'empiris' | 'teoretis';
  answer: string; // "6/10"
  answerForm?: 'pecahan' | 'desimal' | 'persen';
  distractors: { answer: string; code: MisconceptionCode }[];
}

export interface ChoiceItem extends ItemBase {
  type: 'choice';
  options: { key: string; text: string; code?: MisconceptionCode; feedback?: string }[];
  answer: string; // key
}

export interface KindItem extends ItemBase {
  type: 'kind';
  answer: 'empiris' | 'teoretis';
}

export type Item = FractionItem | ChoiceItem | KindItem;

export interface ItemResult {
  itemId: string;
  correct: boolean;
  score: number;
  hintsUsed: number;
  sawSolution: boolean;
}
