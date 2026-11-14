# API — PeluangKu EmpirisTeoretis

> **Versi 0.2** · 14 November 2026. MVP berjalan **offline tanpa server**, jadi "API" di dokumen ini berarti **kontrak antarmodul internal** (TypeScript) dan **format data** konten serta ekspor. API REST daring (§5) adalah rancangan opsional untuk fase 2.

## 1. Domain (`src/domain/`) — murni, tanpa efek samping

### 1.1 `Fraction`

Semua peluang disimpan sebagai pecahan eksak supaya tidak ada galat desimal (`0.1 + 0.2`).

```ts
export class Fraction {
  constructor(numerator: number, denominator: number); // throw jika denominator = 0
  readonly num: number;
  readonly den: number;                // selalu > 0
  simplify(): Fraction;                // 6/10 → 3/5
  isSimplest(): boolean;
  equals(other: Fraction): boolean;    // berdasarkan nilai: 6/10 equals 3/5 → true
  toDecimal(digits?: number): number;  // 3/5 → 0.6
  toPercent(digits?: number): number;  // 3/5 → 60
  toString(): string;                  // "6/10" (tidak otomatis disederhanakan)
  static parse(input: string): Fraction | null; // "6/10", "0,6", "60%", "0.6"
}
```

> Desimal Indonesia memakai koma. `parse("0,6")` dan `parse("0.6")` sama-sama diterima.

### 1.2 `Rng`

```ts
export interface Rng {
  nextInt(min: number, max: number): number; // inklusif, tidak bias (rejection sampling)
}
export function createCryptoRng(): Rng;          // crypto.getRandomValues, untuk siswa
export function createSeededRng(seed: number): Rng; // deterministik (mulberry32), untuk tes & contoh
```

### 1.3 `ProbabilityEngine`

```ts
export type RandomObject = 'koin' | 'dadu' | 'dua-koin' | 'dua-dadu' | { spinner: string[] };
export type Outcome = string;              // "G", "A", "4", "(3,5)"

export interface SimulationResult {
  object: RandomObject;
  outcomes: Outcome[];                      // panjang = n (dipangkas jika n > 1000)
  frequencies: Record<Outcome, number>;
  n: number;
}

export function sampleSpace(obj: RandomObject): Outcome[];
// koin → ["G","A"]; dadu → ["1".."6"]; dua-dadu → 36 pasangan berurutan

export function simulate(obj: RandomObject, n: number, rng: Rng): SimulationResult;

export function empiricalProbability(
  result: SimulationResult, event: (o: Outcome) => boolean
): Fraction;                                // frekuensi kejadian / n

export function theoreticalProbability(
  obj: RandomObject, event: (o: Outcome) => boolean
): Fraction;                                // n(A) / n(S)

export function runningRelativeFrequency(
  result: SimulationResult, event: (o: Outcome) => boolean
): number[];                                // untuk grafik konvergensi
```

### 1.4 Kejadian siap pakai

```ts
export const Events = {
  muncul: (v: Outcome) => (o: Outcome) => o === v,
  genap: (o: Outcome) => Number(o) % 2 === 0,
  lebihDari: (k: number) => (o: Outcome) => Number(o) > k,
  jumlahDuaDadu: (s: number) => (o: Outcome) => { const [a,b] = parsePair(o); return a + b === s; },
  kembar: (o: Outcome) => { const [a,b] = parsePair(o); return a === b; },
};
```

## 2. Aplikasi (`src/app/`)

### 2.1 `AnswerChecker`

```ts
export type Verdict =
  | { kind: 'benar'; simplest: boolean }
  | { kind: 'periksa'; misconception: MisconceptionCode | null; feedback: string }
  | { kind: 'format'; feedback: string }
  | { kind: 'tidak-wajar'; feedback: string };  // < 0 atau > 1 (FR-23)

export type MisconceptionCode =
  | 'JENIS_TERTUKAR'       // pakai n(A)/n(S) padahal soal empiris, atau sebaliknya
  | 'NS_SALAH'             // ruang sampel salah, mis. 2 dadu dianggap 12
  | 'NA_SALAH'             // banyak kejadian salah
  | 'TERBALIK'             // n(S)/n(A)
  | 'PAKAI_KOMPLEMEN'      // menghitung kejadian kebalikan
  | 'URUTAN_DIABAIKAN';    // (1,2) dan (2,1) dianggap sama

export function checkAnswer(item: Item, raw: string, ctx?: StepContext): Verdict;
```

Deteksi miskonsepsi memakai `item.distractors`: daftar jawaban salah yang sudah diantisipasi beserta kodenya (lihat §3.2).

### 2.2 `HintService`

```ts
export function nextHint(item: Item, used: number): Hint | null; // level 1 → 2 → 3, lalu null
export function canShowSolution(attempts: number, hintsUsed: number): boolean; // ≥2 && ≥3
```

### 2.3 `LessonEngine`

```ts
export interface LessonState {
  lessonId: string;
  segmentIndex: number;
  phase: 'pengertian' | 'contoh' | 'cara' | 'latihan';
  canGoNext: boolean;   // latihan wajib dicoba sebelum Lanjut
}
export function start(lessonId: string): Promise<LessonState>;
export function next(state: LessonState): Promise<LessonState>;
export function back(state: LessonState): LessonState;
export function replay(state: LessonState): LessonState;   // FR-03
export function isModuleUnlocked(moduleId: string): Promise<boolean>;
```

### 2.4 `ResearchLogger`

```ts
export function logAttempt(a: AttemptRecord): Promise<void>;
export function logSimulation(s: SimulationRecord): Promise<void>;
export function logRating(r: RatingRecord): Promise<void>;   // paas | cl | sus
export function logTest(t: TestRecord): Promise<void>;       // pre | post
export function exportData(format: 'csv' | 'json'): Promise<string>; // path file
export function shareToTeacher(): Promise<void>;   // exportData('csv') lalu Share Sheet Android (FR-37)
export function markSent(): Promise<void>;         // siswa menekan "Sudah dikirim"; menyimpan sentAt
export function needsSendReminder(p: Profile): boolean; // true jika posttest selesai && sentAt kosong
```

### 2.5 `UnlockService` (FR-34, interview ronde 3)

Membuka modul dengan **kode dari guru** tanpa internet. Kode bersifat deterministik: dihitung dari `classCode` + `moduleId` + garam rahasia yang dibundel di aplikasi. Peneliti mencetak **Kartu Kode Guru** (satu baris per modul per kelas) dengan skrip `scripts/generate-unlock-codes`.

```ts
export type UnlockResult =
  | { ok: true; moduleId: string }
  | { ok: false; reason: 'FORMAT' | 'TIDAK_COCOK' };

export function codeFor(classCode: string, moduleId: string): string; // contoh "M2-7413"
export function tryUnlock(profile: Profile, input: string): Promise<UnlockResult>; // tanpa batas percobaan
export function isUnlocked(profile: Profile, moduleId: string): boolean;
```

- Input dinormalisasi: huruf besar, spasi dan tanda hubung diabaikan (`m2 7413` = `M2-7413`).
- Pembukaan dicatat ke log (`record_type = unlock`) agar peneliti tahu kapan setiap modul mulai dipelajari.
- Kode ini mengatur alur kelas, **bukan** pengaman data. Siswa yang mengetahui kode dari teman tetap bisa membuka modul, dan hal ini diterima.
- **Siswa tertinggal** (interview ronde 3, pilihan C): kode yang benar **selalu** membuka modul, walaupun modul sebelumnya belum selesai. Jika ada modul sebelumnya yang belum selesai, `UnlockResult` membawa `unfinished: string[]`, lalu UI menampilkan pengingat satu kalimat dan menandai modul itu di Peta Belajar.

```ts
// perluasan UnlockResult sukses
{ ok: true; moduleId: string; unfinished: string[] } // contoh: ['m2']
```

### 2.6 `BackupService` (FR-39, interview ronde 4 no. 8)

```ts
export interface BackupFile {
  version: 1;
  studentCode: string;
  createdAt: string;          // ISO 8601
  profile: Profile;           // termasuk settings, modul terbuka, sentAt
  records: unknown[];         // semua tabel milik studentCode ini
  checksum: string;           // SHA-256 dari isi tanpa field checksum
}

export function backupNow(p: Profile): Promise<void>;      // dipanggil otomatis setelah pelajaran/tes/kuesioner selesai
export function pickAndRestore(): Promise<
  | { ok: true; studentCode: string }
  | { ok: false; reason: 'BATAL' | 'RUSAK' | 'VERSI' | 'SUDAH_ADA' }
>;
```

- `backupNow` tidak pernah memblokir UI. Kegagalan dicatat ke log dan dicoba lagi pada cadangan berikutnya.
- `SUDAH_ADA`: profil dengan kode yang sama sudah ada di ponsel. Siswa ditanya apakah datanya ingin diganti dengan isi cadangan.

## 3. Format Konten (JSON)

### 3.1 Pelajaran

```json
{
  "id": "m1-l1",
  "moduleId": "m1",
  "title": "Apa itu peluang empiris?",
  "segments": [
    { "id": "s1", "phase": "pengertian",
      "body": "Peluang empiris dihitung dari **hasil percobaan**.",
      "visual": { "type": "coin3d", "mode": "single" } },
    { "id": "s2", "phase": "contoh", "fadeLevel": 0,
      "body": "Koin dilempar 10 kali. Gambar muncul **6 kali**.",
      "visual": { "type": "table", "rows": [["Gambar", 6], ["Angka", 4]] },
      "formula": "empiris" },
    { "id": "s3", "phase": "cara", "steps": ["Hitung banyak kejadian", "Hitung banyak percobaan", "Bagi"] },
    { "id": "s4", "phase": "latihan", "itemId": "m1-i01" }
  ]
}
```

### 3.2 Butir soal

```json
{
  "id": "m5-i07",
  "type": "fraction",
  "stem": "Pabrik memeriksa 200 lampu. Ada 6 lampu rusak. Berapa peluang empiris lampu rusak?",
  "markable": ["200 lampu", "6 lampu rusak", "peluang empiris"],
  "expectedMarks": { "diketahui": ["200 lampu", "6 lampu rusak"], "ditanya": ["peluang empiris"] },
  "probabilityKind": "empiris",
  "answer": "6/200",
  "distractors": [
    { "answer": "200/6", "code": "TERBALIK" },
    { "answer": "194/200", "code": "PAKAI_KOMPLEMEN" }
  ],
  "hints": [
    { "level": 1, "text": "Apakah ada data hasil pemeriksaan?" },
    { "level": 2, "text": "Berapa lampu yang diperiksa seluruhnya?", "highlight": "200 lampu" },
    { "level": 3, "text": "Contoh: 50 telur diperiksa, 2 retak → 2/50." }
  ],
  "literacy": { "process": "menerapkan", "context": "pekerjaan" },
  "difficulty": 3,
  "followUp": { "type": "interpret",
    "stem": "Jika pabrik membuat 1000 lampu, kira-kira berapa yang rusak?", "answer": "30" }
}
```

Tipe butir: `fraction`, `choice`, `kind` (empiris/teoretis), `mark` (penanda informasi), `sampleSpace` (ketuk sel), `order` (menyusun penjelasan), `essay` (dinilai manual oleh peneliti).

**Butir `essay` per tahap** (FR-42, interview ronde 5 no. 8):

```json
{
  "id": "set1-u1",
  "type": "essay",
  "test": "set1",
  "literacy": { "process": "reasoning" },
  "stem": "Pemilihan Kotak Undian. …(teks soal dari instrumen-literasi.md)…",
  "steps": [
    { "step": 1, "label": "…(ditulis pemilik produk)…", "input": "pecahan", "maxScore": 1 },
    { "step": 2, "label": "…", "input": "pecahan", "maxScore": 2 },
    { "step": 5, "label": "…", "input": "teks", "maxScore": 1 }
  ]
}
```

- Banyak `steps` dan `maxScore` mengikuti kisi-kisi persis (total soal = 6).
- `label` tidak boleh memuat jawaban. Contoh label yang membocorkan: "Mengapa Kotak A lebih baik?". Label netral: "Kotak yang kamu pilih dan alasannya".
- Aplikasi tidak menilai butir ini. Setiap tahap diekspor sebagai satu baris CSV (`step`, `answer_text` atau pecahan).

**Bentuk isian untuk butir `fraction`** (FR-40, interview ronde 4 no. 9):

| Field | Nilai | Bawaan | Keterangan |
|-------|-------|--------|------------|
| `answerForm` | `"pecahan"` / `"desimal"` / `"persen"` | `"pecahan"` | Bentuk isian saat soal dibuka. Isi `"persen"` jika soal berbunyi "nyatakan dalam persen". |
| `allowFormSwitch` | boolean | `true` | Menampilkan tombol "Ubah ke desimal/persen". |

Apa pun bentuk yang dipakai siswa, jawaban diubah menjadi `Fraction` sebelum diperiksa (6/10 = 0,6 = 60%). Bentuk yang dipakai dicatat di log (`answer_form`), agar peneliti bisa melihat bentuk mana yang paling sering dipilih siswa.

## 4. Format Ekspor Data Penelitian

Nama file: `peluangku_<kodeSiswa>_<YYYYMMDD-HHmm>.csv`

| Kolom | Contoh | Keterangan |
|-------|--------|------------|
| `student_code` | S01 | Kode, bukan nama |
| `class_code` | 8A | |
| `record_type` | attempt / simulation / rating / test / unlock | |
| `item_id` | m5-i07 | |
| `literacy_process` | menerapkan | |
| `correct` | 1 | |
| `misconception` | TERBALIK | |
| `hints_used` | 2 | |
| `duration_ms` | 48200 | |
| `instrument` | paas | Untuk rating |
| `value` | 4 | Skor rating/tes. Kosong untuk butir uraian (dinilai manual). |
| `step` | 3 | Nomor tahap pada soal uraian (FR-42), sesuai kisi-kisi. Kosong untuk butir lain. |
| `answer_form` | pecahan | Bentuk isian yang dipakai siswa (pecahan/desimal/persen), FR-40 |
| `answer_text` | "Peluangnya 3/5 karena…" | Teks jawaban uraian singkat pretest/posttest, untuk dinilai manual oleh peneliti (interview R2-3). Diekspor dalam tanda kutip CSV. |
| `timestamp` | 2026-11-20T08:15:00+07:00 | |

## 5. API REST Opsional (Fase 2: dasbor guru)

> Hanya dibangun jika interview menyimpulkan guru memerlukan pemantauan daring. Basis: `https://<server>/api/v1`, autentikasi token kelas (guru) dan kode siswa.

| Metode | Endpoint | Fungsi |
|--------|----------|--------|
| `POST` | `/classes` | Guru membuat kelas → `classCode` |
| `POST` | `/classes/{classCode}/students` | Daftarkan kode siswa |
| `POST` | `/sync` | Kirim batch catatan (attempt, rating, test) sejak sinkron terakhir |
| `GET` | `/classes/{classCode}/progress` | Ringkasan progres per siswa |
| `GET` | `/classes/{classCode}/export.csv` | Ekspor seluruh kelas |

Contoh `POST /sync`:

```json
{
  "studentCode": "S01",
  "classCode": "8A",
  "since": "2026-11-20T07:00:00+07:00",
  "records": [
    { "type": "attempt", "itemId": "m1-i01", "correct": true, "hintsUsed": 0,
      "durationMs": 21000, "timestamp": "2026-11-20T08:01:00+07:00" }
  ]
}
```

Respons: `200 { "accepted": 1, "serverTime": "..." }`. Sinkronisasi bersifat idempoten per `(studentCode, localId)`.
