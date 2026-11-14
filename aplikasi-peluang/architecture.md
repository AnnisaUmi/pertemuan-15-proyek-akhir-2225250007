# Arsitektur — PeluangKu EmpirisTeoretis

> **Versi 0.2** · 14 November 2026 · Rujukan: [prd.md](prd.md), [api.md](api.md), [design.md](design.md)

## 1. Keputusan Utama

| Keputusan | Pilihan | Alasan |
|-----------|---------|--------|
| Platform | **Aplikasi hybrid**: web app dibungkus **Capacitor** menjadi APK Android | three.js berjalan di WebView (WebGL). Satu basis kode TypeScript. Bisa diuji di browser laptop. |
| Bahasa | **TypeScript** (mode `strict`) | Kesalahan tipe tertangkap lebih awal, penting untuk logika pecahan dan peluang. |
| Build tool | **Vite** | Cepat, mendukung code-splitting (three.js dimuat hanya saat dibutuhkan). |
| UI | **Svelte** | Hasil kompilasi kecil dan ringan untuk ponsel RAM rendah. Sintaksnya dekat dengan HTML. |
| 3D | **three.js** (versi dipin di `package.json`) | Sesuai permintaan. Ekosistem besar. |
| Penyimpanan lokal | **IndexedDB** via **Dexie** | Offline. Kapasitas cukup untuk log penelitian. |
| Pengujian | **Vitest** (unit), **Playwright** (E2E di browser) | Logika matematika diuji tanpa perangkat. |
| Backend | **Tidak ada di MVP** | Offline-first (NFR-01). Opsi sinkronisasi dijelaskan di [api.md §5](api.md). |

### Alternatif yang ditolak

- **Kotlin native + Jetpack Compose**: performa terbaik, tetapi three.js tidak berjalan native. Perlu WebView terpisah atau beralih ke SceneView/Filament, sehingga ada dua bahasa.
- **Flutter**: three.js tidak tersedia. Ilustrasi 3D harus memakai library lain.
- **PWA murni tanpa APK**: instalasi lebih rumit bagi siswa, dan sebagian sekolah memblokir browser.

## 2. Gambaran Sistem

```mermaid
flowchart TB
    subgraph Android["APK Android (Capacitor)"]
        subgraph WebView["WebView (Chromium)"]
            UI["Lapisan UI<br/>Svelte: layar & komponen"]
            APP["Lapisan Aplikasi<br/>LessonEngine · HintService · AnswerChecker · ResearchLogger"]
            DOM["Lapisan Domain (murni, tanpa UI)<br/>Fraction · ProbabilityEngine · SampleSpace · Rng"]
            V3D["Modul 3D (lazy)<br/>three.js: CoinScene · DiceScene · SampleSpaceScene"]
            DATA["Lapisan Data<br/>Dexie/IndexedDB · Content JSON"]
        end
        NATIVE["Plugin Capacitor<br/>Share · Filesystem · Haptics · App"]
    end
    UI --> APP --> DOM
    UI --> V3D
    V3D --> DOM
    APP --> DATA
    APP --> NATIVE
```

**Aturan dependensi** (diperiksa saat code review, lihat [agents.md](agents.md)):

- `domain/` tidak boleh mengimpor apa pun dari `ui/`, `three/`, atau `data/`.
- `three/` hanya menampilkan hasil. **Hasil acak ditentukan oleh `domain/rng`, bukan oleh simulasi fisika**, lalu animasi diarahkan ke muka yang sudah ditentukan.
- `ui/` tidak mengakses Dexie langsung, tetapi lewat repository di `app/`.

## 3. Struktur Folder

```text
aplikasi-peluang/
├── android/                    # dibuat oleh `npx cap add android`
├── public/
│   └── assets/                 # tekstur ringan (.webp), ikon
├── content/                    # materi sebagai data, bukan kode
│   ├── lessons/
│   │   ├── m0-prasyarat.json
│   │   ├── m1-empiris.json
│   │   ├── m2-teoretis.json
│   │   ├── m3-perbandingan.json
│   │   ├── m4-dua-benda.json
│   │   └── m5-literasi.json
│   ├── items/                  # bank soal (latihan, pretest, posttest)
│   └── questionnaires/         # Paas, CL (IL/EL/GL), SUS
├── src/
│   ├── domain/                 # logika matematika murni
│   │   ├── fraction.ts
│   │   ├── rng.ts
│   │   ├── probability.ts
│   │   └── sample-space.ts
│   ├── app/                    # use case & layanan
│   │   ├── lesson-engine.ts
│   │   ├── answer-checker.ts
│   │   ├── hint-service.ts
│   │   ├── research-logger.ts
│   │   └── repositories/
│   ├── data/
│   │   ├── db.ts               # skema Dexie
│   │   └── content-loader.ts
│   ├── three/
│   │   ├── renderer.ts         # satu renderer bersama, render on-demand
│   │   ├── coin-scene.ts
│   │   ├── dice-scene.ts
│   │   └── sample-space-scene.ts
│   ├── ui/
│   │   ├── screens/
│   │   ├── components/
│   │   └── tokens.css          # design tokens (lihat design.md)
│   └── main.ts
├── tests/
│   ├── unit/
│   └── e2e/
├── capacitor.config.ts
├── vite.config.ts
└── package.json
```

## 4. Model Data

### 4.1 Konten (JSON, dibundel ke APK)

```mermaid
erDiagram
    MODULE ||--o{ LESSON : berisi
    LESSON ||--o{ SEGMENT : "urutan tetap"
    SEGMENT ||--o| ITEM : "latihan (opsional)"
    ITEM ||--o{ HINT : "3 level"
    ITEM ||--o{ MISCONCEPTION : "umpan balik"
    MODULE { string id string title int order string prerequisite }
    LESSON { string id string moduleId string title }
    SEGMENT { string id string phase "pengertian|contoh|cara|latihan" string body string visual int fadeLevel }
    ITEM { string id string type string stem json answer string process string context int difficulty }
    HINT { int level string text string targetField }
    MISCONCEPTION { string code string matcher string feedback }
```

### 4.2 Data pengguna (IndexedDB)

| Tabel | Kunci | Isi |
|-------|-------|-----|
| `profile` | `studentCode` | `classCode`, `createdAt`, `lastActiveAt`, `settings` (mode ringan, ukuran teks, tema: `light` / `dark` / `system`, `sound` dan `haptics`: boolean, bawaan `false`), `sentAt` (waktu siswa mengonfirmasi data terkirim, FR-37). Maksimal 4 profil per ponsel (FR-32). |
| `progress` | `[lessonId+segmentId]` | `status`, `attempts`, `completedAt` |
| `attempts` | `++id` | `itemId`, `answer`, `correct`, `misconception`, `hintsUsed`, `durationMs`, `timestamp` |
| `simulations` | `++id` | `object` (koin/dadu/dua-dadu), `n`, `frequencies`, `prediction`, `timestamp` |
| `ratings` | `++id` | `lessonId`, `instrument` (paas/cl/sus), `responses`, `timestamp` |
| `tests` | `++id` | `kind` (pre/post), `itemScores`, `processScores`, `total`, `timestamp` |

Semua catatan memakai `studentCode`, **tidak ada nama asli** (NFR-06).

## 5. Alur Penting

### 5.1 Simulasi lempar dadu

```mermaid
sequenceDiagram
    actor S as Siswa
    participant UI as SimulatorScreen
    participant E as ProbabilityEngine
    participant R as Rng
    participant D as DiceScene (three.js)
    participant L as ResearchLogger
    S->>UI: Ketuk "Lempar 1×"
    UI->>E: simulate("dadu", 1)
    E->>R: nextInt(1, 6)
    R-->>E: 4
    E-->>UI: { outcomes:[4], frequencies }
    UI->>D: roll(4)
    D-->>UI: selesai (≈ 900 ms)
    UI->>UI: tambah baris tabel + perbarui grafik
    UI->>L: log(simulation)
```

Untuk 10×/100×/1000×, `DiceScene` tidak memutar animasi per lemparan. Tabel dan grafik langsung diperbarui (FR-16).

### 5.2 Memeriksa jawaban

```mermaid
flowchart LR
    A[Input siswa] --> B[parseAnswer: pecahan / desimal / persen]
    B -->|gagal parse| X[Umpan balik format]
    B --> C{0 ≤ nilai ≤ 1?}
    C -- Tidak --> Y[FR-23 Pengingat kewajaran]
    C -- Ya --> D{Senilai kunci?}
    D -- Ya --> E{Paling sederhana?}
    E -- Ya --> OK[Benar]
    E -- Tidak --> OK2[Benar + saran sederhanakan]
    D -- Tidak --> F[Cocokkan pola miskonsepsi]
    F --> G[Umpan balik spesifik + tawarkan petunjuk]
```

## 6. Desain Modul 3D

- **Satu `WebGLRenderer` bersama** untuk seluruh aplikasi. Scene diganti, renderer tidak dibuat ulang.
- **Render on-demand**: loop `requestAnimationFrame` hanya aktif saat ada animasi. Setelah dadu berhenti, render berhenti agar baterai hemat.
- `renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5))`. Anti-aliasing dimatikan di Mode Ringan.
- Geometri sederhana (`BoxGeometry` dengan sudut tumpul, `CylinderGeometry` untuk koin). Tekstur muka dadu digambar dengan `CanvasTexture` (tanpa file gambar besar).
- Animasi lemparan memakai **kurva yang sudah dihitung** (tween posisi dan rotasi menuju orientasi muka target), bukan mesin fisika. Hasilnya ringan dan selalu jatuh pada hasil yang ditentukan RNG.
- Semua geometri, material, dan tekstur di-`dispose()` saat layar ditutup.
- Pilihan 3D/2D ditentukan siswa (interview ronde 4, FR-20) dan disimpan di `profile.settings.lightMode`. Aplikasi **tidak** mengganti pilihan secara otomatis.
- Jika WebGL tidak tersedia sama sekali, Mode Ringan dipakai karena 3D tidak bisa tampil, dan pilihan 3D dinonaktifkan dengan keterangan.
- **Saran satu kali** (interview ronde 4 no. 4, disetujui): jika siswa memilih 3D dan FPS rata-rata < 24 selama 3 detik, muncul satu kali pesan dengan tombol **"Ganti sekarang"** dan **"Tetap 3D"**. "Ganti sekarang" langsung mengaktifkan Mode Ringan tanpa membuka Pengaturan, dan scene yang sedang tampil diganti versi 2D tanpa kehilangan progres. Flag `profile.settings.lowFpsHintShown` mencegah pesan muncul lagi.
- three.js dimuat dengan `import()` dinamis sehingga layar awal tidak menunggu paket 3D.

## 7. Anggaran Performa

| Aspek | Batas |
|-------|-------|
| Ukuran APK | ≤ 25 MB |
| Bundle JS awal (tanpa three.js) | ≤ 200 KB gzip |
| Chunk three.js + scene | ≤ 250 KB gzip |
| Cold start → layar utama | ≤ 3 detik (ponsel RAM 2 GB) |
| Animasi lemparan | ≥ 30 fps |
| Simulasi 1000× | ≤ 100 ms hingga tabel diperbarui |
| Memori puncak | ≤ 200 MB |

## 8. Keamanan dan Privasi

- **Izin INTERNET dihapus** dari `AndroidManifest.xml` (keputusan interview ronde 1: offline penuh). Font dan aset dibundel lokal. Ekspor lewat Share Sheet tetap berfungsi karena pengiriman dilakukan oleh aplikasi lain (WhatsApp/Drive).
- **Cadangan lokal** (interview ronde 4 no. 8, FR-39): file `peluangku-backup_<kodeSiswa>.json` ditulis ke `Download/PeluangKu/`.
  - Android 10+ (API 29+): ditulis lewat MediaStore, **tanpa izin**.
  - Android 8–9 (API 26–28): perlu `WRITE_EXTERNAL_STORAGE` dengan `android:maxSdkVersion="28"`. Izin diminta sekali, saat cadangan pertama, dengan penjelasan satu kalimat. Jika ditolak, aplikasi tetap berjalan dan menampilkan pengingat FR-38 lebih sering.
  - Setelah aplikasi dipasang ulang, Android tidak mengizinkan aplikasi membaca file lamanya secara otomatis. Karena itu "Pulihkan data" memakai **pemilih file sistem** (Storage Access Framework). Siswa memilih file cadangannya, dan cara ini tidak memerlukan izin.
  - File berisi data yang sama dengan ekspor (hanya `studentCode`, tanpa nama), ditambah `version` dan `checksum` (SHA-256) untuk mendeteksi file rusak. Satu file per profil, ditimpa setiap kali dicadangkan.
  - Catatan privasi: folder Download bisa dibuka orang lain yang memakai ponsel yang sama. Isinya hanya kode siswa dan jawaban latihan, dan hal ini perlu disebut di lembar persetujuan penelitian.
- Tidak ada SDK analitik pihak ketiga.
- Ekspor data hanya lewat Android Share Sheet atas tindakan siswa atau guru.
- Content Security Policy ketat di `index.html` (tanpa skrip eksternal).

## 9. Build dan Rilis

```text
npm run dev            # pengembangan di browser
npm run test           # Vitest
npm run build          # Vite → dist/
npx cap sync android   # salin dist/ ke proyek Android
npx cap open android   # buka di Android Studio → Build APK
```

### Distribusi lewat WhatsApp/Google Drive (keputusan interview)

- APK release ditandatangani dengan **satu keystore tetap**. Keystore disimpan di dua lokasi aman di luar repo. **Jika keystore hilang, APK versi baru tidak bisa memperbarui aplikasi lama, dan siswa harus uninstall sehingga data belajar hilang.**
- `versionCode` naik setiap rilis. Layar "Tentang" menampilkan versi agar guru bisa memastikan semua siswa memakai versi yang sama.
- Satu APK universal (bukan AAB), target ≤ 25 MB agar mudah dikirim lewat WhatsApp.
- Panduan instalasi bergambar (PDF 1 halaman) untuk siswa: unduh → izinkan instal dari WhatsApp/Drive → buka.
- Sebelum memperbarui versi, siswa diminta mengekspor data (cadangan).

## 10. Keputusan Arsitektur

| # | Pertanyaan | Keputusan (interview ronde 1) | Dampak |
|---|------------|-------------------------------|--------|
| A1 | Versi Android minimum | Perangkat campuran → `minSdkVersion 26` (Android 8). Mendukung WebGL1, memakai WebGL2 jika tersedia. | Android 8–9 dengan Android System WebView yang belum diperbarui bisa bermasalah, sehingga aplikasi memeriksa versi WebView dan menampilkan saran memperbarui lewat Play Store. |
| A2 | Dasbor guru daring | Tidak (offline penuh) | Tanpa backend. Data dikumpulkan lewat ekspor CSV. |
| A3 | Siapa yang memprogram | Pemilik produk + AI | Svelte tetap dipakai (komponen mudah dibaca). Setiap tugas dibuat kecil dan punya tes otomatis agar hasil AI bisa diverifikasi. |
| A4 | Ponsel dipakai bergantian | Mungkin (dipakai di rumah) | Tabel `profile` mendukung banyak baris. Semua tabel diberi kolom `studentCode`. |
| A5 | Peran guru (ronde 2–3) | Guru membuka modul secara klasikal dengan **kode buka offline**, lalu siswa berlatih mandiri. Urutan langkah di dalam modul tetap. | `UnlockService` (api.md §2.5). Kode dihitung dari kode kelas + ID modul, sehingga tidak butuh server. Tabel `profile` menyimpan daftar modul yang sudah dibuka. |
| A6 | Bentuk tes (ronde 2) | Campuran pilihan ganda + uraian singkat | Teks uraian disimpan lokal dan diekspor (`answer_text`). Aplikasi tidak menilai uraian. |
