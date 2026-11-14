/** Progres pelajaran (NFR-10: lanjut dari posisi terakhir) dan rapor latihan. */
import { db, LOCAL_CODE } from '../data/db';
import type { Lesson } from './types';

export async function markSeen(lesson: Lesson, index: number): Promise<void> {
  const seg = lesson.segments[index];
  if (!seg) return;
  try {
    await db.progress.put({
      key: `${lesson.id}:${seg.id}`,
      studentCode: LOCAL_CODE,
      lessonId: lesson.id,
      segmentId: seg.id,
      status: 'dilihat',
      updatedAt: new Date().toISOString(),
    });
  } catch {
    /* penyimpanan tidak tersedia */
  }
}

export interface LessonProgress {
  seen: number;
  total: number;
  lastIndex: number; // segmen terakhir yang dibuka
}

export async function lessonProgress(lesson: Lesson): Promise<LessonProgress> {
  try {
    const rows = await db.progress.where('lessonId').equals(lesson.id).toArray();
    const seenIds = new Set(rows.map((r) => r.segmentId));
    const latest = rows.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))[0];
    const lastIndex = latest ? lesson.segments.findIndex((s) => s.id === latest.segmentId) : 0;
    return { seen: lesson.segments.filter((s) => seenIds.has(s.id)).length, total: lesson.segments.length, lastIndex: Math.max(0, lastIndex) };
  } catch {
    return { seen: 0, total: lesson.segments.length, lastIndex: 0 };
  }
}

export interface ItemRecord {
  attempted: boolean;
  correct: boolean;
  best: number; // 0–3
  attempts: number;
}

export async function itemRecords(): Promise<Map<string, ItemRecord>> {
  const map = new Map<string, ItemRecord>();
  try {
    const rows = await db.attempts.where('studentCode').equals(LOCAL_CODE).toArray();
    for (const r of rows) {
      const cur = map.get(r.itemId) ?? { attempted: true, correct: false, best: 0, attempts: 0 };
      cur.attempts++;
      cur.correct ||= r.correct;
      cur.best = Math.max(cur.best, r.score);
      map.set(r.itemId, cur);
    }
  } catch {
    /* kosong */
  }
  return map;
}

export async function resetAll(): Promise<void> {
  await db.transaction('rw', db.progress, db.attempts, db.simulations, async () => {
    await db.progress.clear();
    await db.attempts.clear();
    await db.simulations.clear();
  });
}
