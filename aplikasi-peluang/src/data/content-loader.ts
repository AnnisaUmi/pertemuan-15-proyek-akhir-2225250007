/** Memuat materi dan soal dari content/*.json (dibundel ke aplikasi, offline). */
import type { Item, Lesson } from '../app/types';
import m1 from '../../content/lessons/m1-empiris.json';
import m2 from '../../content/lessons/m2-teoretis.json';
import m3 from '../../content/lessons/m3-perbandingan.json';
import latihan from '../../content/items/latihan-sementara.json';

export const lessons: Lesson[] = ([m1, m2, m3] as unknown as Lesson[]).sort((a, b) => a.order - b.order);

export const items: Item[] = (latihan as unknown as { items: Item[] }).items;

const itemById = new Map(items.map((i) => [i.id, i]));

export function getLesson(id: string): Lesson | undefined {
  return lessons.find((l) => l.id === id);
}

export function getItem(id: string): Item | undefined {
  return itemById.get(id);
}

export function itemsOfLesson(lesson: Lesson): Item[] {
  return lesson.segments.flatMap((s) => (s.itemId ? [getItem(s.itemId)!] : []));
}
