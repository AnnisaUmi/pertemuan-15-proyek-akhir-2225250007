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
npm run ai-server        # server Tutor AI saja (port 8787)
npm run dev:all          # aplikasi + server Tutor AI sekaligus
npm run dev:hp           # sama, dan bisa dibuka dari HP lewat Wi-Fi
npm run apk              # membuat APK Android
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

## Menggunakan di HP

**Cara 1 — lewat Wi-Fi (cepat, tanpa instal):** HP dan laptop di Wi-Fi yang sama.

```bash
npm run dev:hp      # menampilkan alamat, mis. http://10.44.19.223:5173
```

Buka alamat itu di Chrome HP. Jika tidak terbuka, Wi-Fi mungkin memblokir antar-perangkat (umum di Wi-Fi kampus/umum) — pakai hotspot HP atau Cara 2.

**Cara 2 — file APK Android (untuk dibagikan ke siswa):**

```bash
npm run apk         # menghasilkan apk/PeluangKu-EmpirisTeoretis-debug.apk
```

Saat pertama kali, skrip menampilkan lisensi Android SDK: baca lalu ketik `y` jika setuju. Kirim APK ke HP (WhatsApp/Drive/USB), buka, izinkan "Instal aplikasi tidak dikenal". APK berjalan offline (materi, simulasi, latihan, musik, karakter). Tutor AI di APK butuh server tutor yang di-deploy (lihat bagian Tutor AI, `VITE_AI_URL`). APK debug cocok untuk uji coba; untuk rilis resmi buat APK bertanda tangan (keystore) dan simpan keystore baik-baik.

## Tutor AI (Gemini) — cara memasang API Key

Tutor AI ("Kak Tutor") menjawab pertanyaan siswa tentang peluang empiris & teoretis lewat **Gemini API** (Google AI Studio).
**API Key tidak pernah ditaruh di aplikasi/APK.** Aplikasi memanggil server kecil `server/ai-server.mjs`; hanya server itu yang memegang key.

```
Aplikasi (browser / APK) ──POST /api/tutor──► server/ai-server.mjs ──► Gemini API
                                               (GEMINI_API_KEY di server/.env)
```

1. Buat API Key di https://aistudio.google.com/apikey.
2. Salin `server/.env.example` menjadi `server/.env`, lalu isi `GEMINI_API_KEY=...` (file ini tidak ikut di-commit).
3. Jalankan aplikasi + server tutor sekaligus: `npm run dev:all`, lalu buka http://localhost:5173 (PIN: lihat pemilik aplikasi).
4. Cek server: buka http://localhost:8787/api/health → harus `"configured": true`.
5. Uji di aplikasi: tekan tombol **Tutor** di kanan atas → ketik pertanyaan. Di soal latihan, pilih "Beri aku petunjuk…".

Model bawaan `gemini-2.5-flash`; jika tidak tersedia di akun Anda, ganti `GEMINI_MODEL` di `server/.env` dengan nama model yang tercantum di AI Studio.

**Penanganan error** (pesan ramah untuk siswa): offline, server tak terjangkau, waktu habis (30 dtk), kuota Gemini habis (429), terlalu banyak pertanyaan per menit, API Key salah/belum diatur, model tidak ada, jawaban diblokir. Fitur lain (materi, simulasi, latihan) tetap jalan tanpa internet.

**Keamanan server:** key hanya dikirim ke Google lewat header, tidak pernah dikembalikan ke aplikasi; batas 800 karakter/pesan & 12 pesan riwayat; maks. 15 pertanyaan/menit per perangkat; hanya asal (origin) di `ALLOWED_ORIGINS` yang dilayani; isi pertanyaan siswa tidak dicatat di log.

**Untuk APK Android:** server tutor harus di-*deploy* ke hosting HTTPS (mis. Google Cloud Run, Render, Railway) dengan environment `GEMINI_API_KEY` dan `ALLOWED_ORIGINS=https://localhost,capacitor://localhost`. Lalu build aplikasi dengan `VITE_AI_URL=https://alamat-server-anda/api` (lihat `.env.example`). Tutor AI adalah satu-satunya fitur yang butuh internet, sehingga APK memerlukan izin INTERNET (mengubah keputusan "offline penuh" di architecture.md §8).

**Saat pretest/posttest**, matikan Tutor AI di menu **Saya → Tutor AI** agar tes dikerjakan mandiri (instruksi tutor juga menolak memberi jawaban tes).

## Layar kunci (PIN)

Aplikasi terkunci setiap kali dibuka. PIN disimpan sebagai hash SHA-256 (bukan teks biasa) di `src/app/lock.ts`. Ini kunci ringan untuk mencegah orang lain membuka aplikasi, bukan enkripsi data. Cara mengganti PIN ada di komentar file tersebut. Setelah 5 kali salah, harus menunggu 30 detik.

## Aset milik pemilik (musik, logo, karakter)

Taruh di `public/audio/musik-latar.mp3` dan `public/ilustrasi/` (`logo.*`, `karakter-1..20.*`). Karakter boleh **gambar (png/jpg/webp) atau video pendek (mp4/webm)**; video diputar tanpa suara dan berulang. Karakter 2 tampil di Lab Simulasi, karakter 3 di Profil. Aset ini tidak di-commit ke Git; pastikan Anda berhak memakai dan menyebarkannya.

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
