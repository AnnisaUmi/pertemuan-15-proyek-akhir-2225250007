/** Petunjuk bertingkat 3 level (api.md §2.2, FR-21). */
import type { Hint, Item } from './types';

export function nextHint(item: Item, used: number): Hint | null {
  return item.hints.find((h) => h.level === used + 1) ?? null;
}

/**
 * Pembahasan lengkap baru boleh dilihat setelah siswa mencoba dan memakai petunjuk
 * (agents.md §3): minimal 2 kali mencoba dan 3 petunjuk, atau sudah benar.
 */
export function canShowSolution(attempts: number, hintsUsed: number, solved: boolean): boolean {
  return solved || (attempts >= 2 && hintsUsed >= 3);
}

/** Skor latihan: penuh jika benar tanpa petunjuk, berkurang jika memakai petunjuk. */
export function scoreFor(correct: boolean, hintsUsed: number, sawSolution: boolean): number {
  if (!correct || sawSolution) return 0;
  return Math.max(1, 3 - hintsUsed); // 3, 2, 1
}
