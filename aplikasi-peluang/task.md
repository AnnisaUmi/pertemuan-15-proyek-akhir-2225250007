# Daftar Tugas — PeluangKu EmpirisTeoretis (mengikuti ADDIE)

> **Versi 0.2** · 14 November 2026 · Status: `[x]` selesai · `[ ]` belum · `[~]` sedang berjalan
> Estimasi memakai satuan hari kerja untuk satu pengembang. Jadwal penggunaan di kelas sudah diputuskan (prd.md §11.6). Jadwal pengembangan disesuaikan dengan dosen pembimbing.

## A — Analysis (Analisis)

- [x] A1. Menyusun kisi-kisi dan pedoman wawancara (IL/EL/GL).
- [x] A2. Wawancara informan S01 (8 Nov 2026).
- [ ] A3. Mencocokkan jawaban di dokumen dengan rekaman asli S01 (dokumen menyebut jawaban sebagai simulasi).
- [ ] A4. Wawancara informan tambahan (S02–S05) agar temuan lebih kuat.
- [ ] A5. Wawancara guru matematika (kebutuhan kelas, kurikulum, waktu).
- [ ] A6. Analisis kurikulum: CP Fase D Kurikulum Merdeka (data dan peluang) → tujuan pembelajaran.
- [ ] A7. Survei perangkat siswa (versi Android, RAM, ruang kosong, ponsel pribadi/bersama, versi Android System WebView). Hasil interview: perangkat campuran, belum disurvei.
- [~] A8. Interview kebutuhan produk dengan pemilik produk (sesi Claude ↔ Annisa). Ronde 1 (13 Nov), ronde 2–3 (14 Nov) selesai, ronde 4 (tampilan dan penggunaan di Android, 10 pertanyaan) selesai: perangkat, distribusi, konteks, pengembang, pertemuan, desain penelitian, bentuk tes, peran guru, nama dan tampilan, pembukaan modul, jadwal, ejaan nama, warna, tema, Mode Ringan, suara/getar, kirim data, posisi layar, cadangan data, isian pecahan, Jelaskan ke Teman.

## D1 — Design (Desain)

- [x] D1.1 Draf PRD, desain, arsitektur, API, agents (v0.1, 13 Nov).
- [x] D1.1b Revisi v0.2 berdasarkan interview ronde 1–5 (14 Nov): FR-34–FR-42, instrumen-literasi.md, templat-soal-latihan.md.
- [~] D1.2 Finalisasi PRD. Interview ronde 1–5 selesai. Sisa: dokumen dari pemilik produk (prd.md §11.7) dan persetujuan dosen pembimbing.
- [ ] D1.3 Peta konsep dan urutan materi Modul 0–5, serta pembagian modul ke pertemuan 1, pertemuan 2, dan belajar di rumah (disetujui dosen pembimbing).
- [ ] D1.4 Menyusun naskah (storyboard) tiap segmen: teks ≤ 60 kata + visual.
- [ ] D1.5 Bank soal latihan Modul 0–5 (± 8 soal per modul) **disusun pemilik produk** (interview R5-6) memakai templat-soal-latihan.md. Claude: memasukkan ke `content/*.json`, memeriksa kunci jawaban, memeriksa kemiripan dengan soal tes (R5-7), dan melaporkan temuan tanpa mengubah soal.
- [~] D1.6 Pretest dan posttest literasi peluang. Instrumen uraian 4 soal diterima (instrumen-literasi.md, skor maks. 24). Soal 3: materi ditambah ke Modul 4 (FR-41). Soal 4: angka diubah menjadi 24. Menunggu dari pemilik produk: **dokumen soal pilihan ganda**, **set paralel kedua soal uraian**, dan **label kotak tahap** untuk set 1 dan set 2 (FR-42, R5-9).
- [ ] D1.7 Adaptasi instrumen beban kognitif (Klepsch dkk., 2017 / Leppink dkk., 2013) ke Bahasa Indonesia + skala Paas.
- [ ] D1.8 Wireframe resolusi rendah semua layar (Figma atau kertas).
- [ ] D1.9 Prototipe interaktif scene koin dan dadu three.js (spike teknis, uji di ponsel paling lemah).
- [ ] D1.10 Lembar validasi ahli materi dan ahli media.
- [x] D1.11 Revisi palet warna menjadi soft color pink-biru (interview R2-5, R4-1) + cek kontras WCAG AA semua token (design.md §2.1).
- [ ] D1.12 Kartu Kode Guru: skrip pembuat kode buka per kelas untuk M0–M5 dan posttest + lembar cetak untuk guru (FR-34, api.md §2.5, jadwal prd.md §11.6).

## D2 — Development (Pengembangan)

### Sprint 0: Fondasi (≈ 3 hari)
- [ ] Inisialisasi Vite + TypeScript + Svelte. Konfigurasi ESLint, Prettier, Vitest.
- [ ] Tambah Capacitor + platform Android. Build APK "Hello" di ponsel uji.
- [ ] Design tokens (`tokens.css`) sesuai design.md §2.
- [ ] Skema Dexie dan repository.

### Sprint 1: Domain matematika (≈ 3 hari)
- [ ] `Fraction` + tes (parse koma/titik/persen, simplify, equals).
- [ ] `Rng` crypto + seeded + uji chi-kuadrat.
- [ ] `ProbabilityEngine`: sampleSpace, simulate, empirical, theoretical, runningRelativeFrequency.
- [ ] `AnswerChecker` + kode miskonsepsi.

### Sprint 2: Mesin pelajaran (≈ 4 hari)
- [ ] `content-loader` + validasi skema JSON (`npm run validate:content`).
- [ ] `LessonEngine` (Pengertian → Contoh → Cara → Latihan, back/replay).
- [ ] Komponen: SegmentView, FractionDisplay (bertingkat), FractionInput, FormulaCard, KindPicker.
- [ ] `HintService` + panel petunjuk bertingkat.
- [ ] Skala Paas di akhir pelajaran.

### Sprint 3: 3D dan simulasi (≈ 5 hari)
- [ ] Renderer bersama + render on-demand + deteksi FPS → saran satu kali "Ganti sekarang" (FR-20a). Pilihan 3D/2D tetap milik siswa (FR-20).
- [ ] CoinScene (animasi menuju hasil).
- [ ] DiceScene (satu dan dua dadu).
- [ ] Layar Lab: prediksi, 1×/10×/100×/1000×, tabel frekuensi, grafik konvergensi 2D.
- [ ] SampleSpaceScene 6×6 (ketuk sel → n(A)).
- [ ] BagScene kantong bola, mode dikembalikan/tidak dikembalikan, baki "Sudah diambil", panel sisa bola (FR-41). Tes domain: 4/10 × 3/9 = 2/15.
- [ ] Konten segmen Modul 4 "Ambil tanpa dikembalikan" (Pengertian → Contoh → Cara → Latihan), langkah mengikuti kisi-kisi soal 3.
- [ ] Fallback SVG untuk semua scene.

### Sprint 4: Soal cerita dan literasi (≈ 4 hari)
- [ ] Komponen Penanda Informasi (ketuk → Diketahui/Ditanya).
- [ ] Langkah terstruktur 5 tahap (FR-13).
- [ ] Faded worked examples (fadeLevel 0–3).
- [ ] "Jelaskan ke Teman" (susun kepingan kalimat).
- [ ] Isi konten Modul 0–5.

### Sprint 5: Penelitian dan penyelesaian (≈ 3 hari)
- [ ] Alur kode siswa → pretest → … → posttest → kuesioner CL → SUS.
- [ ] `ResearchLogger` + ekspor CSV/JSON via Share Sheet.
- [ ] Pengaturan: ukuran teks, Mode Ringan, tema, haptic.
- [ ] Aksesibilitas: TalkBack, kontras, target sentuh.
- [ ] Uji performa di ponsel RAM 2 GB (anggaran di architecture.md §7).
- [ ] Multi-profil (FR-32) dan lanjut dari posisi terakhir (NFR-10).
- [ ] Hapus izin INTERNET dari manifest. Cek pemeriksaan versi WebView.
- [ ] Buat keystore release dan cadangkan di dua tempat. Build APK release bertanda tangan.
- [ ] Panduan instalasi APK bergambar untuk siswa (PDF 1 halaman), termasuk peringatan "Jangan hapus aplikasi sampai hasil dikirim ke guru" (FR-38).
- [ ] `BackupService`: cadangan otomatis ke Download/PeluangKu (MediaStore API 29+, izin penyimpanan API 26–28) + "Pulihkan data" via pemilih file + checksum. Uji: hapus aplikasi → pasang ulang → pulihkan → data identik (FR-39).
- [ ] Lembar/skrip penggabung CSV ekspor seluruh siswa (FR-33).

## I — Implementation (Implementasi / Uji Coba)

- [ ] I1. Validasi ahli materi (≥ 2 validator) → revisi.
- [ ] I2. Validasi ahli media (≥ 2 validator) → revisi.
- [ ] I3. Uji coba perorangan (one-to-one, 3 siswa): think-aloud, catat kebingungan.
- [ ] I4. Uji coba kelompok kecil (6–9 siswa): SUS, skala Paas, kuesioner CL.
- [ ] I5. Revisi berdasarkan I3–I4.
- [ ] I6. Uji coba lapangan (one-group pretest–posttest, ± 10 siswa) sesuai jadwal prd.md §11.6: pretest di rumah → pertemuan 1 (M0–M2) → latihan di rumah → pertemuan 2 (M3–M4) → M5 + posttest + kuesioner di rumah → ekspor CSV.

## E — Evaluation (Evaluasi)

- [ ] E1. Hitung kevalidan (rerata skor validator).
- [ ] E2. Hitung kepraktisan (SUS, angket respons siswa dan guru).
- [ ] E3. Hitung keefektifan: N-gain literasi matematika (total dan per proses PISA).
- [ ] E4. Analisis beban kognitif: IL/EL/GL per modul dan korelasinya dengan N-gain.
- [ ] E5. Analisis log: miskonsepsi tersering, penggunaan petunjuk, waktu per segmen.
- [ ] E6. Rekomendasi revisi produk dan penulisan laporan.

## Definisi Selesai (Definition of Done) untuk Setiap Fitur

1. Tes unit lulus dan lint bersih.
2. Lulus checklist cognitive load di [agents.md §3](agents.md).
3. Berjalan di ponsel uji paling lemah tanpa lag yang terasa.
4. Teks sudah dibaca ulang oleh pemilik produk (bahasa SMP).
5. Dokumen terkait diperbarui bila ada perubahan perilaku.
