# PeluangKu EmpirisTeoretis

Aplikasi Android untuk siswa SMP mempelajari **peluang empiris dan peluang teoretis**. Aplikasi ini dirancang berdasarkan **Cognitive Load Theory** dan bertujuan meningkatkan **literasi matematika**. Ilustrasi 3D koin, dadu, dan ruang sampel dibuat dengan **three.js**.

> Status: **Versi 0.2 (14 November 2026)**, tahap desain (ADDIE: Analysis → Design). Interview kebutuhan ronde 1–5 selesai (prd.md §11). **Kode belum dibuat.** Menunggu dokumen soal dari pemilik produk (prd.md §11.7).

**Pengembang:** Annisa Umi Solihat (NIM 2225250007), Pendidikan Matematika

## Mengapa aplikasi ini?

Wawancara dengan siswa kelas IX (informan S01) menunjukkan bahwa siswa:

- sering **tertukar** antara peluang empiris dan teoretis,
- kesulitan **menemukan informasi penting** dalam soal cerita panjang,
- lebih paham ketika **mencoba sendiri** melempar koin atau dadu dan melihat tabel hasil,
- terbantu oleh **contoh bertahap dan petunjuk**, bukan jawaban langsung,
- terganggu oleh tampilan yang **terlalu ramai**.

## Fitur Utama

| Fitur | Mengelola beban kognitif |
|-------|--------------------------|
| Pelajaran per langkah: Pengertian → Contoh → Cara → Latihan | Intrinsic & extraneous: segmentasi, siswa mengatur kecepatan |
| Kode warna tetap: empiris = teal, teoretis = ungu | Extraneous: penandaan |
| Penanda "Diketahui/Ditanya" pada soal cerita | Extraneous: menyaring informasi |
| Simulasi 3D koin dan dadu + tabel dan grafik otomatis | Germane: eksplorasi aktif |
| Ruang sampel dua dadu 3D (grid 6×6) | Intrinsic: konsep abstrak menjadi konkret |
| Petunjuk 3 tingkat + umpan balik spesifik miskonsepsi | Germane: bantuan bertingkat |
| Contoh yang dikerjakan dengan langkah dikosongkan bertahap | Germane: dari contoh ke mandiri |
| Soal literasi dengan konteks nyata | Literasi: 4 indikator (Reasoning, Formulating, Employing, Interpreting) |
| Kode buka modul dari guru (offline), siswa tertinggal tetap bisa ikut | Extraneous: seluruh kelas fokus pada materi yang sama |
| Kotak pecahan bertingkat + papan angka di layar | Extraneous: tidak perlu mencari simbol di keyboard; pembilang/penyebut tidak tertukar |
| Simulasi kantong bola tanpa pengembalian (3D) | Intrinsic: "sisa bola" menjadi konkret |
| Jelaskan ke Teman dengan menyusun kepingan kalimat | Germane: self-explanation tanpa beban mengetik |
| Tema, 3D/2D, suara, dan getar dipilih siswa | Siswa mengatur tampilan sesuai kenyamanannya |
| Pretest/posttest (uraian per tahap + pilihan ganda), skala usaha mental, kirim hasil ke guru + pengingat, cadangan otomatis | Data penelitian aman |
| Mode Ringan 2D dan offline penuh | Cocok untuk ponsel lemah dan tanpa internet |

## Dokumen

| File | Isi |
|------|-----|
| [prd.md](prd.md) | Kebutuhan produk: masalah, tujuan, indikator literasi, kebutuhan fungsional, keterlacakan wawancara → fitur |
| [design.md](design.md) | Prinsip CLT, warna, tipografi, gaya bahasa, wireframe, spesifikasi scene 3D |
| [instrumen-literasi.md](instrumen-literasi.md) | Soal dan kisi-kisi jawaban Mathematical Literacy dari pemilik produk (4 indikator, skor maks. 24) |
| [templat-soal-latihan.md](templat-soal-latihan.md) | Templat isian soal latihan Modul 0–5 untuk pemilik produk |
| [architecture.md](architecture.md) | Teknologi, lapisan, struktur folder, model data, anggaran performa |
| [api.md](api.md) | Kontrak modul internal, format konten JSON, format ekspor, API daring opsional |
| [agents.md](agents.md) | Aturan untuk agen AI dan kontributor: aturan wajib, checklist CLT, aturan three.js |
| [task.md](task.md) | Daftar tugas per tahap ADDIE dan sprint pengembangan |

## Teknologi

Capacitor (Android) · Vite · TypeScript · Svelte · three.js · Dexie (IndexedDB) · Vitest · Playwright

## Menjalankan

Prasyarat: **Node.js LTS** (sudah diuji dengan Node 26). Untuk membuat APK: Android Studio (SDK Android) dan JDK, belum terpasang di komputer pengembang saat versi ini dibuat.

```bash
npm install
npm run dev              # buka di browser: http://localhost:5173 (gunakan mode ponsel di DevTools)
npm run test             # tes unit + validasi konten (Vitest)
npm run lint             # pemeriksaan tipe TypeScript/Svelte
npm run test:e2e         # build + tes alur aplikasi di Chrome (Playwright, layar seukuran ponsel)
npm run build            # hasil di dist/ (± 0,9 MB)
```

Membuat APK (setelah Android Studio terpasang):

```bash
npm install --save-exact @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npm run build && npx cap sync android
npx cap open android     # Build > Build APK di Android Studio
```

### Status implementasi (v0.3, 14 Nov 2026)

| Sudah berfungsi | Belum (tahap berikutnya) |
|-----------------|--------------------------|
| Beranda/Peta Belajar dengan progres dan skor per modul | Kode siswa, multi-profil (FR-32) |
| Modul 1 Empiris, Modul 2 Teoretis, Modul 3 Empiris atau Teoretis? (Pengertian → Contoh → Cara → Latihan) | Modul 0, 4 (termasuk kantong bola, FR-41), 5 |
| Rumus muncul satu per satu, langkah "Cara" bertahap, Kartu Pembeda | Kode buka guru (FR-34) |
| Simulasi koin dan dadu 3D (three.js) atau 2D, 1×/10×/100×/1000×, prediksi | Pretest/posttest, kuesioner beban kognitif, skala Paas |
| Tabel hasil otomatis + grafik konvergensi + peluang teoretis | Kirim hasil ke guru, cadangan otomatis (FR-37–39) |
| Latihan: kotak pecahan bertingkat, desimal/persen, umpan balik miskonsepsi, cek kewajaran, petunjuk 3 tingkat, pembahasan, skor | Ruang sampel dua dadu 6 × 6 (FR-18), Jelaskan ke Teman (FR-25) |
| Rapor latihan, tema, 3D/2D, suara/getar, hapus progres; data tersimpan offline (IndexedDB) | Build APK Android |

> **Soal latihan saat ini adalah soal contoh sementara** (`content/items/latihan-sementara.json`, bertanda "sementara" di layar) agar fitur dapat diuji. Sesuai interview ronde 5 no. 6, soal ini diganti soal dari pemilik produk.

## Struktur Rencana

```text
aplikasi-peluang/
├── content/     # materi & bank soal (JSON)
├── src/
│   ├── domain/  # pecahan, RNG, peluang (murni, teruji)
│   ├── app/     # mesin pelajaran, pemeriksa jawaban, petunjuk, logger
│   ├── data/    # IndexedDB
│   ├── three/   # scene 3D
│   └── ui/      # layar & komponen
├── tests/
└── android/
```

## Privasi

Tidak ada iklan, pelacak, atau akun. Data belajar disimpan di ponsel dengan **kode siswa** (bukan nama). Data hanya keluar dari ponsel jika pengguna mengekspornya sendiri.

## Referensi Utama

- Klepsch, M., Schmitz, F., & Seufert, T. (2017). *Frontiers in Psychology*, 8, 1997.
- Leppink, J., dkk. (2013). *Behavior Research Methods*, 45, 1058–1072.
- Paas, F. (1992). *Journal of Educational Psychology*, 84(4), 429–434.
- OECD. (2023). *PISA 2022 Assessment and Analytical Framework* (kerangka literasi matematika).
- Tohir, M., dkk. (2021). *Matematika untuk SMP/MTs Kelas VIII*. Kemendikbudristek.

## Riwayat Versi

| Versi | Tanggal | Perubahan |
|-------|---------|-----------|
| 0.1 | 13 Nov 2026 | Draf awal 7 dokumen dari hasil wawancara siswa S01 + interview ronde 1 (perangkat, distribusi, konteks, pengembang). |
| 0.2 | 14 Nov 2026 | Interview ronde 2–5: jadwal 2 pertemuan, one-group n ≈ 10, kode buka guru, nama final, palet pink-biru soft, pilihan tema/3D/suara oleh siswa, kirim hasil + pengingat, cadangan otomatis, kotak pecahan, instrumen literasi 4 indikator (soal 4 diubah ke 24 kali), materi tanpa pengembalian. FR-34–FR-42 baru. Dokumen baru: instrumen-literasi.md, templat-soal-latihan.md. |
