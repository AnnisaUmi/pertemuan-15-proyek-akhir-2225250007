import { describe, expect, it } from 'vitest';
import { checkAnswer } from '../../src/app/answer-checker';
import { canShowSolution, nextHint, scoreFor } from '../../src/app/hint-service';
import type { ChoiceItem, FractionItem, KindItem } from '../../src/app/types';

const base = {
  moduleId: 'm1',
  stem: 's',
  solution: ['x'],
  literacy: { process: 'employing' as const, context: 'tes' },
  difficulty: 1,
  hints: [
    { level: 1 as const, text: 'h1' },
    { level: 2 as const, text: 'h2' },
    { level: 3 as const, text: 'h3' },
  ],
};

const frac: FractionItem = {
  ...base,
  id: 't1',
  type: 'fraction',
  probabilityKind: 'empiris',
  answer: '6/10',
  distractors: [
    { answer: '10/6', code: 'TERBALIK' },
    { answer: '4/10', code: 'PAKAI_KOMPLEMEN' },
    { answer: '1/2', code: 'JENIS_TERTUKAR' },
  ],
};

describe('checkAnswer pecahan', () => {
  it('menerima pecahan senilai, desimal, dan persen', () => {
    expect(checkAnswer(frac, '6/10')).toMatchObject({ kind: 'benar', simplest: false });
    expect(checkAnswer(frac, '3/5')).toMatchObject({ kind: 'benar', simplest: true });
    expect(checkAnswer(frac, '0,6').kind).toBe('benar');
    expect(checkAnswer(frac, '60%').kind).toBe('benar');
  });

  it('mengenali setiap kode miskonsepsi', () => {
    expect(checkAnswer(frac, '4/10')).toMatchObject({ kind: 'periksa', misconception: 'PAKAI_KOMPLEMEN' });
    expect(checkAnswer(frac, '1/2')).toMatchObject({ kind: 'periksa', misconception: 'JENIS_TERTUKAR' });
    expect(checkAnswer(frac, '2/10')).toMatchObject({ kind: 'periksa', misconception: 'NA_SALAH' });
    expect(checkAnswer(frac, '6/11')).toMatchObject({ kind: 'periksa', misconception: 'NS_SALAH' });
  });

  it('cek kewajaran: > 1, negatif, dan penyebut 0', () => {
    expect(checkAnswer(frac, '10/6').kind).toBe('tidak-wajar'); // > 1 dicegat sebelum TERBALIK
    expect(checkAnswer(frac, '-1/2').kind).toBe('tidak-wajar');
    expect(checkAnswer(frac, '3/0').kind).toBe('tidak-wajar');
  });

  it('format kosong', () => {
    expect(checkAnswer(frac, '').kind).toBe('format');
    expect(checkAnswer(frac, '/5').kind).toBe('format');
  });
});

describe('checkAnswer pilihan dan jenis', () => {
  const kind: KindItem = { ...base, id: 't2', type: 'kind', answer: 'teoretis' };
  const choice: ChoiceItem = {
    ...base,
    id: 't3',
    type: 'choice',
    answer: 'B',
    options: [
      { key: 'A', text: 'a', code: 'NS_SALAH' },
      { key: 'B', text: 'b' },
    ],
  };
  it('jenis peluang', () => {
    expect(checkAnswer(kind, 'teoretis').kind).toBe('benar');
    expect(checkAnswer(kind, 'empiris')).toMatchObject({ misconception: 'JENIS_TERTUKAR' });
  });
  it('pilihan ganda', () => {
    expect(checkAnswer(choice, 'B').kind).toBe('benar');
    expect(checkAnswer(choice, 'A')).toMatchObject({ kind: 'periksa', misconception: 'NS_SALAH' });
    expect(checkAnswer(choice, '').kind).toBe('format');
  });
});

describe('HintService', () => {
  it('petunjuk berurutan lalu habis', () => {
    expect(nextHint(frac, 0)!.text).toBe('h1');
    expect(nextHint(frac, 2)!.text).toBe('h3');
    expect(nextHint(frac, 3)).toBeNull();
  });
  it('pembahasan hanya setelah mencoba + petunjuk, atau sudah benar', () => {
    expect(canShowSolution(1, 3, false)).toBe(false);
    expect(canShowSolution(2, 2, false)).toBe(false);
    expect(canShowSolution(2, 3, false)).toBe(true);
    expect(canShowSolution(0, 0, true)).toBe(true);
  });
  it('skor berkurang jika memakai petunjuk', () => {
    expect(scoreFor(true, 0, false)).toBe(3);
    expect(scoreFor(true, 1, false)).toBe(2);
    expect(scoreFor(true, 3, false)).toBe(1);
    expect(scoreFor(true, 3, true)).toBe(0);
    expect(scoreFor(false, 0, false)).toBe(0);
  });
});
