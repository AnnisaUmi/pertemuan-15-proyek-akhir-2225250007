# AGENTS.md — Panduan untuk Agen AI dan Kontributor

File ini dibaca oleh asisten pemrograman AI (Claude Code, Copilot, Cursor, dan sejenisnya) serta kontributor manusia sebelum mengubah kode PeluangKu EmpirisTeoretis.

## 1. Konteks Proyek dalam 30 Detik

- Aplikasi Android (Capacitor + Vite + TypeScript + Svelte + three.js) untuk siswa SMP belajar **peluang empiris dan teoretis**.
- Tujuan pedagogis: meningkatkan **literasi matematika** sambil **mengelola beban kognitif** (intrinsic, extraneous, germane).
- Proyek penelitian pengembangan **ADDIE**. Data penggunaan dipakai dalam skripsi, jadi akurasi dan privasi data penting.
- Dokumen sumber kebenaran: [prd.md](prd.md) → [design.md](design.md) → [architecture.md](architecture.md) → [api.md](api.md) → [task.md](task.md).

## 2. Aturan yang Tidak Boleh Dilanggar

1. **Matematika eksak.** Peluang selalu memakai `Fraction`, bukan `number`. Desimal hanya untuk tampilan atau grafik.
2. **Hasil acak berasal dari `domain/rng`**, bukan dari simulasi fisika three.js. Animasi 3D hanya menampilkan hasil yang sudah ditentukan.
3. **RNG tidak bias.** Jangan memakai `Math.floor(Math.random() * 6)`. Gunakan `rng.nextInt(1, 6)`.
4. **Lapisan `domain/` murni**: tanpa import dari `ui/`, `three/`, `data/`, atau Capacitor.
5. **Tanpa data pribadi.** Hanya `studentCode`. Jangan menambahkan pengumpulan nama, lokasi, kontak, atau ID perangkat.
6. **Tanpa SDK pihak ketiga** untuk analitik, iklan, atau pelacakan.
7. **Offline-first.** Fitur inti tidak boleh membutuhkan internet.

## 3. Checklist Cognitive Load untuk Setiap Perubahan UI

Sebelum membuat PR yang menyentuh `ui/`, `three/`, atau `content/`, pastikan:

- [ ] Satu layar = satu konsep. Teks segmen ≤ 60 kata, kalimat ≤ 15 kata.
- [ ] Tidak ada animasi yang berjalan terus, dekorasi, maskot, musik, atau suara selain bunyi objek simulasi (FR-36, bawaan mati).
- [ ] Warna dipakai sesuai token makna (`--empiris`, `--teoretis`, `--periksa`, …). Tidak ada warna baru tanpa memperbarui design.md.
- [ ] Label dan teks berada dekat dengan visual yang dijelaskan.
- [ ] Siswa yang mengendalikan kecepatan: tidak ada auto-advance atau timer.
- [ ] Ada tombol ulangi atau kembali.
- [ ] Rumus muncul hanya saat dibutuhkan, satu per satu.
- [ ] Umpan balik menunjuk bagian yang perlu diperiksa, bukan sekadar "salah".
- [ ] Jawaban akhir tidak diberikan sebelum siswa mencoba dan memakai petunjuk.
- [ ] Ada alternatif 2D untuk setiap visual 3D (Mode Ringan).

## 4. Aturan three.js

- Gunakan renderer bersama dari `src/three/renderer.ts`. **Jangan** membuat `WebGLRenderer` baru per layar.
- Render on-demand: hentikan loop saat tidak ada animasi.
- `dispose()` geometri, material, dan tekstur di `onDestroy`.
- Pixel ratio maksimum 1,5. Tanpa post-processing (bloom, SSAO, dan sejenisnya).
- Import three.js secara dinamis (`await import('three')`) agar tidak masuk bundle awal.
- Hormati `prefers-reduced-motion` dan pengaturan Mode Ringan.
- Setiap scene wajib punya teks `aria-live` yang mengumumkan hasil.

## 5. Bahasa dan Konten

- UI dan konten memakai **Bahasa Indonesia** sederhana setara SMP. Kode, nama variabel, dan komentar boleh berbahasa Inggris, kecuali istilah domain yang lebih jelas dalam bahasa Indonesia (`empiris`, `teoretis`, `ruangSampel`).
- Istilah baku: *peluang empiris*, *peluang teoretis*, *ruang sampel*, *titik sampel*, *kejadian*, *frekuensi relatif*, *percobaan*. Jangan diganti sinonim.
- Desimal ditampilkan dengan koma (`0,6`).
- Materi disimpan di `content/*.json`, bukan di-hardcode di komponen.
- **Soal tes tidak boleh masuk latihan** (interview ronde 5 no. 7). Butir tes di `content/items/` (pretest/posttest: set 1, set 2, pilihan ganda) tidak boleh disalin, diparafrase, atau hanya diganti angkanya menjadi butir latihan untuk `content/lessons/`. Konteks sejenis boleh, tetapi situasi dan pertanyaannya harus berbeda. Jika ragu, tanyakan kepada pemilik produk.
- Setiap butir soal baru wajib punya: `literacy.process`, `literacy.context`, `difficulty`, 3 `hints`, dan minimal 1 `distractors`.

## 6. Pengujian

| Perubahan | Tes wajib |
|-----------|-----------|
| `domain/fraction.ts` | Unit: simplify, equals, parse (koma/titik/persen), pembagi nol |
| `domain/rng.ts` | Uji chi-kuadrat 60.000 lemparan dadu (p > 0,01) dengan seed tetap |
| `domain/probability.ts` | Ruang sampel 2 dadu = 36, P(jumlah 7) = 6/36 |
| `app/answer-checker.ts` | Setiap kode miskonsepsi minimal 1 kasus |
| `content/` | Validasi skema JSON + jawaban kunci bisa di-parse + 0 ≤ jawaban ≤ 1 + peringatan jika teks butir latihan sangat mirip dengan butir tes (R5-7) |
| UI alur utama | Playwright: pretest → pelajaran M1 → Paas → ekspor |

Perintah:

```bash
npm run lint
npm run test
npm run test:e2e
npm run validate:content
```

## 7. Konvensi Git

- Branch: `feat/…`, `fix/…`, `content/…`, `docs/…`.
- Commit: Conventional Commits berbahasa Indonesia, misalnya `feat: menambahkan simulasi dua dadu`.
- Satu PR = satu fitur atau satu modul konten. Sertakan tangkapan layar untuk perubahan UI.
- Jangan meng-commit `android/app/release/`, keystore, atau data ekspor siswa (`*.csv` di luar `tests/fixtures/`).

## 8. Saat Ragu

- Keputusan pedagogis (urutan materi, jenis petunjuk, bahasa soal) → tanyakan kepada pemilik produk. Jangan menebak.
- Konflik antara "lebih menarik" dan "lebih sedikit beban kognitif" → pilih yang lebih sedikit beban kognitif.
- Keputusan interview tercatat di prd.md §11.1–11.5. Hal yang belum diputuskan ada di prd.md §11.7. Keputusan arsitektur ada di architecture.md §10.
- **Soal, kunci jawaban, label kotak tahap, dan petunjuk ditulis oleh pemilik produk** (interview ronde 5). Agen AI hanya memasukkan ke format aplikasi, memeriksa, dan melaporkan temuan. Agen AI tidak menulis atau mengubah isi soal.
