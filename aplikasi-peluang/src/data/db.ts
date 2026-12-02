/** Skema IndexedDB (architecture.md §4.2). Hanya kode siswa, tanpa nama asli (NFR-06). */
import Dexie, { type EntityTable } from 'dexie';

export interface Settings {
  theme: 'light' | 'dark' | 'system';
  lightMode: boolean; // true = Gambar sederhana (2D), false = 3D
  displayChosen: boolean; // siswa sudah memilih 3D/2D di layar pembuka (FR-20)
  sound: boolean;
  haptics: boolean;
  lowFpsHintShown: boolean;
  /** musik latar dari file lokal milik pengguna (public/audio/musik-latar.mp3); bawaan nyala (29 Nov 2026), bisa dimatikan */
  music: boolean;
  /** animasi karakter di beranda, layar pembuka, dan layar selesai */
  motion: boolean;
  /** tombol Tutor AI (Gemini lewat server tutor); guru bisa mematikannya, mis. saat tes */
  aiTutor: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  theme: 'system',
  lightMode: false,
  displayChosen: false,
  sound: false,
  haptics: false,
  lowFpsHintShown: false,
  music: true,
  motion: true,
  aiTutor: true,
};

export interface Profile {
  studentCode: string;
  createdAt: string;
  lastActiveAt: string;
  settings: Settings;
}

export interface ProgressRow {
  key: string; // `${lessonId}:${segmentId}`
  studentCode: string;
  lessonId: string;
  segmentId: string;
  status: 'dilihat' | 'selesai';
  updatedAt: string;
}

export interface AttemptRow {
  id?: number;
  studentCode: string;
  itemId: string;
  answer: string;
  answerForm: string;
  correct: boolean;
  misconception: string | null;
  hintsUsed: number;
  sawSolution: boolean;
  score: number;
  durationMs: number;
  timestamp: string;
}

export interface SimulationRow {
  id?: number;
  studentCode: string;
  object: string;
  n: number;
  frequencies: Record<string, number>;
  prediction: number | null;
  timestamp: string;
}

export class PeluangDb extends Dexie {
  profile!: EntityTable<Profile, 'studentCode'>;
  progress!: EntityTable<ProgressRow, 'key'>;
  attempts!: EntityTable<AttemptRow, 'id'>;
  simulations!: EntityTable<SimulationRow, 'id'>;

  constructor() {
    super('peluangku');
    this.version(1).stores({
      profile: 'studentCode',
      progress: 'key, studentCode, lessonId',
      attempts: '++id, studentCode, itemId, timestamp',
      simulations: '++id, studentCode, timestamp',
    });
  }
}

export const db = new PeluangDb();

/** Profil lokal sementara. Kode siswa dan multi-profil (FR-32) dibangun di tahap berikutnya. */
export const LOCAL_CODE = 'LOKAL';

export async function loadProfile(): Promise<Profile> {
  const now = new Date().toISOString();
  try {
    const p = await db.profile.get(LOCAL_CODE);
    if (p) {
      p.settings = { ...DEFAULT_SETTINGS, ...p.settings };
      await db.profile.update(LOCAL_CODE, { lastActiveAt: now });
      return p;
    }
    const fresh: Profile = { studentCode: LOCAL_CODE, createdAt: now, lastActiveAt: now, settings: { ...DEFAULT_SETTINGS } };
    await db.profile.put(fresh);
    return fresh;
  } catch {
    // IndexedDB tidak tersedia (mis. mode privat): aplikasi tetap jalan tanpa menyimpan
    return { studentCode: LOCAL_CODE, createdAt: now, lastActiveAt: now, settings: { ...DEFAULT_SETTINGS } };
  }
}

export async function saveSettings(settings: Settings): Promise<void> {
  try {
    await db.profile.update(LOCAL_CODE, { settings: toPlain(settings) });
  } catch {
    /* abaikan: penyimpanan tidak tersedia */
  }
}

/** Salinan objek biasa (proxy $state Svelte tidak bisa disimpan langsung ke IndexedDB). */
export function toPlain<T>(v: T): T {
  return JSON.parse(JSON.stringify(v)) as T;
}
