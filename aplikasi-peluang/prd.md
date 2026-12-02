# PRD — Aplikasi Android "PeluangKu EmpirisTeoretis"

> Product Requirements Document · **Versi 0.2** · 14 November 2026 (v0.1: 13 November 2026)
> Pemilik produk: Annisa Umi Solihat (Pendidikan Matematika)
> Model pengembangan: ADDIE · Status: **Analysis: interview kebutuhan ronde 1–5 selesai. Design: berjalan, menunggu dokumen soal dari pemilik produk (§11.7)**

---

## 1. Ringkasan

PeluangKu EmpirisTeoretis adalah aplikasi Android untuk siswa SMP (kelas VIII–IX) yang mempelajari **peluang empiris dan peluang teoretis**. Aplikasi dirancang dengan prinsip **Cognitive Load Theory (CLT)**: kerumitan materi (intrinsic load) dipecah bertahap, gangguan penyajian (extraneous load) ditekan, dan kegiatan yang membangun pemahaman (germane load) diperbanyak. Ilustrasi 3D (koin, dadu, ruang sampel) dibuat dengan **three.js** dan hanya dipakai ketika visual 3D membantu pemahaman.

Kemampuan yang ingin ditingkatkan adalah **literasi matematika**: kemampuan siswa merumuskan, menerapkan, dan menafsirkan matematika dalam berbagai konteks (kerangka PISA; selaras dengan numerasi AKM).

## 2. Latar Belakang dan Masalah

Sumber: wawancara mendalam informan S01 (siswa kelas IX SMP), 8 November 2026.

> **Catatan validitas.** Bagian I dokumen wawancara menyebut jawaban disusun sebagai contoh/simulasi. Bagian J memuat foto bukti wawancara. Sebelum laporan penelitian ditulis, jawaban perlu dicocokkan dengan rekaman asli. Jika ada jawaban yang berbeda, matriks keterlacakan (§9) ikut diperbarui.

| # | Temuan | Kode | Jenis beban |
|---|--------|------|-------------|
| T1 | Siswa tertukar membedakan peluang empiris dan teoretis, termasuk kapan memakai masing-masing. | K03, IL01, IL05 | Intrinsic |
| T2 | Satu soal menuntut beberapa informasi sekaligus: yang ditanya, jumlah seluruh percobaan/kemungkinan, dan banyak kejadian. | IL02 | Intrinsic |
| T3 | Prasyarat: pecahan, pembagian, perbandingan, membilang. | IL03 | Intrinsic |
| T4 | Kesulitan naik ketika percobaan berulang, ada dua benda (dua dadu), atau soal cerita panjang. | IL04 | Intrinsic + Extraneous |
| T5 | Kalimat soal panjang membuat informasi penting sulit ditemukan. Siswa membaca dua kali lalu menandai angka. | EL01, EL05 | Extraneous |
| T6 | Gambar dan tabel membantu, teks panjang menyulitkan. | EL02 | Extraneous → Germane |
| T7 | Warna, tulisan, dan animasi yang tidak relevan mengganggu. | EL03, DS03 | Extraneous |
| T8 | Penjelasan terlalu cepat. Urutan yang disukai: pengertian → contoh → cara menghitung → latihan. Bagian tertentu perlu bisa diulang. | EL04 | Extraneous |
| T9 | Melempar koin/dadu sendiri dan mencatat hasil membuat siswa paham peluang empiris. | GL01 | Germane |
| T10 | Siswa memeriksa kewajaran jawaban: 0 ≤ P ≤ 1, pembilang ≤ penyebut. | GL02 | Germane |
| T11 | Bantuan yang efektif: contoh mudah → langkah → soal mirip tanpa jawaban → petunjuk bagian yang perlu diperiksa. | GL03, DS02 | Germane |
| T12 | Menjelaskan kepada teman memperkuat pemahaman. | GL04 | Germane |
| T13 | Transfer: mengenali "diketahui–ditanya" dan menentukan jenis soal (percobaan vs semua kemungkinan). | GL05 | Germane |
| T14 | Permintaan fitur: penjelasan singkat, visual koin/dadu, contoh soal, simulasi lempar dengan tabel otomatis, petunjuk saat salah, tampilan sederhana, rumus tidak muncul sekaligus. | DS01–DS03 | Semua |

**Pernyataan masalah.** Siswa SMP sering mencampuradukkan peluang empiris dan teoretis. Mereka juga kesulitan menyaring informasi dari soal cerita. Bahan ajar yang ada umumnya padat teks dan tidak memberi kesempatan bereksperimen berulang kali. Akibatnya, siswa bisa menghitung untuk soal yang sudah dikenal, tetapi belum mampu menerapkan dan menafsirkan peluang pada konteks baru. Kemampuan menerapkan dan menafsirkan ini adalah inti literasi matematika.

## 3. Tujuan dan Indikator Keberhasilan

### 3.1 Tujuan pembelajaran (capaian siswa)

1. Membedakan peluang empiris dan teoretis serta memilih yang tepat sesuai konteks.
2. Menentukan ruang sampel, titik sampel, dan kejadian, termasuk untuk dua benda.
3. Menghitung peluang empiris (frekuensi relatif) dan peluang teoretis dalam bentuk pecahan, desimal, dan persen.
4. Menjelaskan mengapa peluang empiris mendekati peluang teoretis jika percobaan diperbanyak.
5. Menafsirkan nilai peluang dalam konteks nyata (cuaca, undian, kualitas produk, permainan), termasuk menilai kewajaran klaim.

### 3.2 Indikator literasi matematika (proses PISA)

> **Diperbarui ronde 5:** instrumen pemilik produk ([instrumen-literasi.md](instrumen-literasi.md)) memakai **4 indikator**: Mathematical Reasoning, Formulating, Employing, dan Interpreting/Applying/Evaluating. Masing-masing bernilai skor maksimum 6, total 24. Baris *Bernalar* ditambahkan di bawah. Label `literacy.process` pada butir soal memakai keempat nilai ini.

| Proses | Indikator pada materi peluang |
|--------|-------------------------------|
| **Bernalar** (mathematical reasoning) | Mengidentifikasi hubungan matematis, membandingkan alternatif (misalnya dua kotak undian), memberi alasan, dan menentukan keputusan yang dapat dipertanggungjawabkan. |
| **Merumuskan** (formulate) | Mengubah soal cerita menjadi "diketahui–ditanya". Menentukan apakah konteks berupa data percobaan atau semua kemungkinan. Menuliskan ruang sampel. |
| **Menerapkan** (employ) | Menghitung frekuensi relatif dan peluang teoretis. Menyederhanakan pecahan. Mengubah ke desimal atau persen. |
| **Menafsirkan & mengevaluasi** (interpret) | Memaknai hasil ("1/6 artinya…"). Menilai kewajaran (0 ≤ P ≤ 1). Membandingkan hasil empiris dengan teoretis. Mengkritisi klaim ("dadu ini curang?"). |

Konteks soal mengikuti PISA: **pribadi, pekerjaan, sosial, ilmiah**.

### 3.3 Metrik keberhasilan produk

> Angka target di bawah adalah **usulan** berdasarkan kriteria umum di literatur. Angka ini **bukan** hasil wawancara dan perlu ditetapkan bersama dosen pembimbing.

| Metrik | Alat ukur | Target |
|--------|-----------|--------|
| Peningkatan literasi matematika | Pretest–posttest (instrumen-literasi.md: 4 indikator, skor maks. 24) | N-gain ≥ 0,30 (sedang) |
| Beban kognitif | Skala usaha mental Paas (1–9) per segmen; kuesioner Klepsch dkk. (2017) atau Leppink dkk. (2013) di akhir | Extraneous load rendah (rerata ≤ 3 dari 7); germane load tinggi |
| Kepraktisan | SUS (System Usability Scale) | ≥ 70 |
| Kevalidan | Validasi ahli materi dan ahli media | Kategori "valid" (≥ 3,2 dari 4) |
| Keterlibatan | Data penggunaan lokal | ≥ 80% siswa menyelesaikan Modul 1–3 |

## 4. Pengguna

| Persona | Deskripsi | Kebutuhan utama |
|---------|-----------|-----------------|
| **Siswa (utama)** | Kelas VIII–IX yang sudah/sedang mempelajari peluang (sumber: pedoman wawancara §B). Ponsel Android campuran, belum disurvei (interview ronde 1). *Asumsi desain yang belum diverifikasi: kuota terbatas dan ponsel dipakai bersama. Diverifikasi di task A7.* | Penjelasan singkat, contoh bertahap, simulasi, petunjuk saat salah, bisa offline. |
| **Guru (sekunder)** | Guru matematika yang memakai aplikasi di 2 pertemuan kelas (2 × 40 menit). | Membuka modul secara klasikal dengan kode buka dari Kartu Kode Guru (FR-34), lalu membiarkan siswa berlatih mandiri. Menerima file hasil siswa lewat WhatsApp/Drive (FR-33, FR-37). Tanpa dasbor daring. |
| **Peneliti** | Pemilik produk. | Data pretest/posttest, skor beban kognitif, log aktivitas, ekspor CSV. |

## 5. Ruang Lingkup

### 5.1 Termasuk (MVP)

- Modul 0: Cek prasyarat (pecahan, pembagian, perbandingan, desimal/persen) dengan materi penguat singkat.
- Modul 1: Peluang empiris (eksperimen koin → tabel → frekuensi relatif).
- Modul 2: Peluang teoretis (ruang sampel, titik sampel, kejadian).
- Modul 3: Empiris vs teoretis (simulasi n kali, grafik konvergensi).
- Modul 4: Dua benda (dua koin, dua dadu, tabel ruang sampel 6×6 dalam 3D/2D), ditambah segmen **"Ambil tanpa dikembalikan"**: dua pengambilan berurutan dari kantong bola, untuk mendukung soal 3 instrumen (interview ronde 5 no. 2).
- Modul 5: Literasi peluang dalam konteks nyata.
- Laboratorium simulasi bebas (koin, dadu, spinner).
- Pretest, posttest, kuesioner beban kognitif, ekspor data.

### 5.2 Tidak termasuk (MVP)

- Materi peluang SMA (kombinatorika, teori peluang bersyarat secara umum). **Pengecualian:** pengambilan dua kali berurutan tanpa pengembalian (Modul 4) dimasukkan karena diukur oleh soal 3 instrumen.
- Chat atau forum antarsiswa.
- Gamifikasi kompetitif (papan peringkat). Fitur ini berpotensi menambah extraneous load dan kecemasan.
- Versi iOS.

## 6. Kebutuhan Fungsional

Prioritas: **P0** = wajib MVP, **P1** = sebaiknya ada, **P2** = nanti.

### 6.1 Alur belajar dan penyajian (mengelola intrinsic dan extraneous load)

| ID | Kebutuhan | Prioritas | Asal |
|----|-----------|-----------|------|
| FR-01 | Setiap pelajaran mengikuti urutan tetap: **Pengertian → Contoh → Cara Menghitung → Latihan**. | P0 | T8 |
| FR-02 | Materi dipecah menjadi segmen pendek (≤ 1 layar, ≤ 60 kata). Siswa menekan "Lanjut" sendiri (learner-paced). Tidak ada perpindahan otomatis. | P0 | T8 |
| FR-03 | Setiap segmen dapat **diulang** dan ada tombol "Kembali ke langkah sebelumnya". | P0 | T8 |
| FR-04 | Rumus muncul **satu per satu**, hanya saat diperlukan. Tidak ada halaman berisi daftar rumus. | P0 | T14 |
| FR-05 | Kode warna konsisten: **empiris = hijau-teal**, **teoretis = ungu**, di seluruh aplikasi (signaling). | P0 | T1 |
| FR-06 | **Kartu Pembeda** "Empiris atau Teoretis?" berisi pertanyaan pemandu: "Apakah ada data hasil percobaan?" → Ya: empiris / Tidak: teoretis. | P0 | T1, T13 |
| FR-07 | Teks berada di dekat gambar atau tabel yang dijelaskan (spatial contiguity). Siswa tidak perlu menggulir bolak-balik. | P0 | T6 |
| FR-08 | Modul 0 menjadi gerbang adaptif. Siswa yang lolos cek prasyarat boleh melewatinya. Siswa yang belum lolos mendapat penguat singkat. | P0 | T3 |
| FR-09 | Tingkat kesulitan naik bertahap: satu koin → satu dadu → n percobaan → dua benda → soal cerita. | P0 | T4 |
| FR-10 | Tidak ada animasi dekoratif, maskot berbicara, musik, atau efek suara latar. Satu-satunya suara adalah bunyi objek pada simulasi (FR-36). | P0 | T7 |

### 6.2 Soal cerita dan literasi (merumuskan)

| ID | Kebutuhan | Prioritas | Asal |
|----|-----------|-----------|------|
| FR-11 | **Penanda Informasi**: siswa mengetuk kata atau angka pada soal untuk menandainya sebagai "Diketahui" atau "Ditanya". Hasilnya terkumpul di panel ringkas di bawah soal. | P0 | T5 |
| FR-12 | Soal cerita ditulis ringkas (kalimat ≤ 15 kata, ≤ 4 kalimat untuk level awal). Panjang soal bertambah bertahap. | P0 | T5 |
| FR-13 | Langkah terstruktur: (1) diketahui–ditanya, (2) jenis peluang, (3) n(A) dan n(S) atau frekuensi, (4) hitung, (5) tafsirkan. | P0 | T2, T13 |
| FR-14 | Setiap soal literasi diberi label proses (merumuskan/menerapkan/menafsirkan) dan konteks (pribadi/pekerjaan/sosial/ilmiah) dalam metadata. Label tidak ditampilkan kepada siswa. | P0 | §3.2 |

### 6.3 Simulasi dan 3D (germane load)

| ID | Kebutuhan | Prioritas | Asal |
|----|-----------|-----------|------|
| FR-15 | Simulasi lempar koin dan dadu 3D (three.js). Hasil **langsung tercatat di tabel frekuensi**. | P0 | T9, T14 |
| FR-16 | Mode lempar: 1×, 10×, 100×, 1000×. Lemparan ≥ 10× memakai mode cepat tanpa animasi per lemparan supaya siswa tidak menunggu. | P0 | T9 |
| FR-17 | Grafik frekuensi relatif terhadap jumlah percobaan, dengan garis peluang teoretis sebagai pembanding. | P0 | Tujuan 4 |
| FR-18 | Visual 3D ruang sampel dua dadu (grid 6×6). Siswa mengetuk sel untuk menandai kejadian, misalnya "jumlah = 7". n(A) dihitung otomatis. | P1 | T4 |
| FR-19 | Siswa **memprediksi** sebelum simulasi ("Menurutmu berapa kali muncul gambar dari 20 lemparan?"), lalu membandingkan prediksi dengan hasil. | P1 | Germane |
| FR-20 | Setiap visual 3D punya alternatif 2D statis (**Mode Ringan**). **Siswa memilih sendiri** saat pertama kali membuka aplikasi: "3D" atau "Gambar sederhana", disertai contoh kecil keduanya. Pilihan disimpan per profil dan bisa diubah di Pengaturan. Satu-satunya pengecualian: jika ponsel tidak mendukung WebGL sama sekali, Mode Ringan dipakai karena 3D tidak mungkin tampil. | P0 | NFR-03, Interview R4-3 |
| FR-20a | Jika siswa memakai 3D dan tampilan tersendat (FPS rata-rata < 24 selama 3 detik), muncul **satu kali** pesan "Gambarnya patah-patah? Ganti ke Gambar sederhana?" dengan tombol **Ganti sekarang** dan **Tetap 3D**. "Ganti sekarang" langsung beralih ke 2D di layar yang sama tanpa kehilangan progres. Pesan tidak muncul lagi untuk profil itu. | P1 | Interview R4-4 |
| FR-36 | **Suara dan getar simulasi**: bunyi pelan saat dadu/koin dilempar dan mendarat, serta getar singkat saat mendarat. Suara dan getar diatur **terpisah** di Pengaturan (per profil). Bawaan: **mati**. Pada mode cepat (≥ 10 lemparan) hanya satu bunyi di akhir, bukan per lemparan. Tidak ada suara di bagian lain aplikasi. | P1 | Interview R4-5 |
| FR-37 | **Kirim hasil ke guru**: setelah posttest, kuesioner, dan SUS selesai, layar terakhir hanya berisi satu tombol besar "Kirim hasil ke guru" yang membuka menu Bagikan Android (WhatsApp/Drive). Jika siswa belum menekan "Sudah dikirim", **pengingat muncul setiap kali aplikasi dibuka** dengan tombol yang sama. Pengingat berhenti setelah "Sudah dikirim" ditekan. | P0 | Interview R4-6 |
| FR-38 | **Pencegahan kehilangan data**: peringatan "Jangan hapus aplikasi sampai hasil dikirim ke guru" di layar pembuka pertama dan di panduan instalasi. | P0 | Interview R4-8 (A) |
| FR-39 | **Cadangan otomatis**: setelah setiap pelajaran, tes, atau kuesioner selesai, aplikasi menyimpan salinan data profil ke folder **Download/PeluangKu** di ponsel. Saat aplikasi baru dipasang (belum ada profil), tersedia tombol **"Pulihkan data"** untuk memilih file cadangan. Data dipulihkan lengkap, termasuk modul yang sudah dibuka dan status kirim. | P0 | Interview R4-8 (B) |
| FR-40 | **Isian jawaban pecahan**: bawaan berupa **kotak pecahan bertingkat** (pembilang di atas garis, penyebut di bawah) dengan **papan angka di layar**, tanpa keyboard Android. Tersedia tombol **"Ubah ke desimal/persen"** untuk soal yang meminta bentuk lain. Ketiga bentuk dinilai setara oleh pemeriksa jawaban (FR-26). Jawaban uraian tetap memakai keyboard Android. | P0 | Interview R4-9, IL05 |
| FR-41 | **Simulasi kantong bola tanpa pengembalian** (Modul 4): kantong 3D berisi bola berwarna. Siswa mengambil bola pertama, bola itu tetap terlihat di luar kantong, lalu jumlah bola di kantong diperbarui (misalnya 10 → 9) sebelum pengambilan kedua. Langkahnya mengikuti kisi-kisi soal 3: (1) total awal, (2) peluang pengambilan pertama, (3) sisa bola dan peluang pengambilan kedua, (4) kalikan. Siswa bisa membandingkan dengan mode "dikembalikan". Alternatif 2D tersedia (FR-20). | P0 | Interview R5-2, instrumen soal 3 |
| FR-42 | **Jawaban uraian per tahap** (pretest/posttest): setiap soal uraian menampilkan satu kotak isian untuk setiap tahap di kisi-kisi (soal 1: 5 kotak, soal 2: 6, soal 3: 4, soal 4: 6). Kotak berisi angka memakai `FractionInput` (FR-40), sedangkan kotak berisi kalimat memakai teks singkat. Label kotak **tidak boleh membocorkan jawaban**. Jawaban diekspor per tahap agar peneliti menilai sesuai skor per tahap. Tidak dinilai otomatis. | P0 | Interview R5-8, instrumen-literasi.md |

### 6.4 Bantuan, umpan balik, dan refleksi

| ID | Kebutuhan | Prioritas | Asal |
|----|-----------|-----------|------|
| FR-21 | **Petunjuk bertingkat 3 level**: (1) pertanyaan pemantik, (2) menunjuk bagian yang perlu diperiksa, (3) contoh sejenis yang sudah dikerjakan. Jawaban tidak langsung diberikan. | P0 | T11 |
| FR-22 | Umpan balik spesifik sesuai jenis kesalahan (salah n(S), salah n(A), jenis peluang tertukar, pecahan > 1, belum disederhanakan). | P0 | IL05 |
| FR-23 | **Cek kewajaran** otomatis: jika jawaban < 0 atau > 1, tampilkan pengingat "Peluang selalu antara 0 dan 1". | P0 | T10 |
| FR-24 | **Faded worked examples**: contoh lengkap → contoh dengan 1 langkah kosong → 2 langkah kosong → soal mandiri. | P0 | T11 |
| FR-25 | **Jelaskan ke Teman**: setelah satu sub-bab, siswa menyusun penjelasan dari **kepingan kalimat** menjadi urutan yang benar, dengan cara diseret atau diketuk. **Tanpa mengetik.** | P1 | T12, Interview R4-10 |
| FR-26 | Pemeriksa jawaban menerima pecahan senilai (6/10 = 3/5), desimal, dan persen. Jika belum disederhanakan, muncul saran tanpa dianggap salah. | P0 | Akurasi |

### 6.5 Penelitian dan data

| ID | Kebutuhan | Prioritas | Asal |
|----|-----------|-----------|------|
| FR-27 | Pretest dan posttest literasi peluang (paralel, setara), berbentuk **campuran pilihan ganda dan uraian singkat**. Pilihan ganda dinilai otomatis. Uraian diekspor lalu dinilai manual oleh peneliti. | P0 | §3.3, Interview R2-3 |
| FR-28 | Skala usaha mental Paas (1–9) muncul di akhir setiap pelajaran (1 ketukan). | P0 | §3.3 |
| FR-29 | Kuesioner beban kognitif (IL/EL/GL) dan SUS di akhir penggunaan. | P0 | §3.3 |
| FR-30 | Ekspor data penelitian ke CSV/JSON lewat menu Bagikan Android. Identitas memakai kode siswa, bukan nama. | P0 | Etika |
| FR-31 | Dasbor guru dan sinkronisasi daring. | P2 (di luar MVP) | Interview: offline |
| FR-32 | **Multi-profil** di satu ponsel (maks. 4 kode siswa) untuk ponsel yang dipakai bersama di rumah. Berganti profil cukup dengan memilih kode, tanpa kata sandi. | P1 | Interview: dipakai di kelas dan rumah |
| FR-33 | Guru mengumpulkan data lewat **ekspor CSV yang dikirim siswa ke guru** (WhatsApp/Drive). Disediakan skrip/lembar kerja penggabung CSV untuk peneliti. | P0 | Interview: offline |
| FR-34 | **Alur klasikal lalu mandiri**: di awal sesi guru membuka modul untuk seluruh kelas agar seirama. Setelah itu siswa berlatih mandiri sesuai kecepatannya, termasuk di rumah. Mekanisme: **kode buka dari guru** yang diketik siswa (bekerja offline), dikombinasikan dengan urutan langkah di dalam modul. Modul yang belum dibuka hanya menampilkan judul dan ikon kunci. Modul yang sudah dibuka bisa diulang bebas, termasuk di rumah. | P0 | Interview R2-4, R3-1 |
| FR-35 | **Pilihan tema** di Profil & Pengaturan: Terang / Gelap / Ikuti ponsel. Pilihan disimpan per profil, sehingga di ponsel bersama setiap siswa punya tema sendiri. Default: Ikuti ponsel. | P1 | Interview R4-2 |

## 7. Kebutuhan Non-Fungsional

| ID | Kebutuhan |
|----|-----------|
| NFR-01 | **Offline penuh**: semua materi, simulasi, dan penyimpanan berjalan tanpa internet. Aplikasi tidak meminta izin INTERNET. |
| NFR-02 | Android **8.0 (API 26)** ke atas. Perangkat siswa campuran, jadi aplikasi dirancang untuk yang terlemah (RAM 2 GB). Tampilan 3D atau 2D dipilih siswa (FR-20). |
| NFR-09 | **Distribusi APK lewat WhatsApp/Google Drive.** Tersedia panduan bergambar "izinkan instal dari sumber ini". Pembaruan APK wajib memakai keystore yang sama agar data siswa tidak hilang. |
| NFR-10 | **Lanjut dari posisi terakhir**: progres disimpan per segmen agar siswa bisa berhenti di kelas dan melanjutkan di rumah. |
| NFR-03 | Berjalan lancar di ponsel RAM 2–3 GB: animasi 3D ≥ 30 fps, cold start ≤ 3 detik, ukuran APK ≤ 25 MB. |
| NFR-04 | Aksesibilitas: teks ≥ 16 sp, kontras WCAG AA, target sentuh ≥ 48 dp, mengikuti pengaturan "kurangi animasi", tidak mengandalkan warna saja. |
| NFR-05 | Bahasa Indonesia baku sederhana setara SMP, tanpa istilah asing yang tidak perlu. |
| NFR-06 | Privasi: tidak ada iklan, pelacak pihak ketiga, atau pengumpulan data pribadi. Data disimpan lokal. Ekspor atas tindakan pengguna. |
| NFR-07 | Akurasi matematis: perhitungan peluang memakai pecahan eksak. RNG tidak bias dan teruji statistik (uji chi-kuadrat). |
| NFR-08 | Layar tegak (portrait) untuk semua bagian. Pengecualian: ruang sampel dua dadu (kotak 6 × 6) menampilkan ajakan **tidak wajib** "Miringkan ponsel agar lebih jelas", sehingga dadu tetap tampil pada ukuran yang terbaca. Jika siswa tidak memiringkan, kotak tetap bisa dipakai dalam posisi tegak (Interview R4-7). |

## 8. Alur Pengguna Utama

```mermaid
flowchart TD
    A[Buka aplikasi pertama kali] --> A1{Mulai baru atau Pulihkan data?}
    A1 -- Pulihkan --> P[Pilih file cadangan] --> F
    A1 -- Mulai baru --> B[Masukkan kode siswa + kode kelas]
    B --> B1[Peringatan: jangan hapus aplikasi]
    B1 --> B2[Pilih tampilan: 3D atau Gambar sederhana]
    B2 --> C[Pretest di rumah]
    C --> D{Cek prasyarat lolos?}
    D -- Tidak --> E[Modul 0: Penguat prasyarat]
    D -- Ya --> F[Peta Belajar]
    E --> F
    F --> U[Ketik kode buka dari guru]
    U --> G[Pelajaran: Pengertian → Contoh → Cara → Latihan]
    G --> H[Skala usaha mental 1–9]
    H --> F
    F --> I[Lab Simulasi bebas]
    F --> J[Modul 5 selesai + kode posttest]
    J --> K[Posttest + Kuesioner CL + SUS]
    K --> L[Kirim hasil ke guru]
    L -- belum dikirim --> R[Pengingat setiap aplikasi dibuka]
    R --> L
```

## 9. Matriks Keterlacakan (Interview → Fitur)

| Temuan | Fitur |
|--------|-------|
| T1 Empiris/teoretis tertukar | FR-05, FR-06, Modul 3 |
| T2 Banyak informasi sekaligus | FR-13, FR-24 |
| T3 Prasyarat | FR-08 (Modul 0) |
| T4 Kesulitan naik | FR-09, FR-18 |
| T5 Soal cerita panjang | FR-11, FR-12 |
| T6 Gambar dan tabel membantu | FR-07, FR-15 |
| T7 Distraksi visual | FR-10, design.md §Prinsip |
| T8 Kecepatan dan urutan | FR-01, FR-02, FR-03 |
| T9 Eksperimen | FR-15, FR-16, FR-19 |
| T10 Cek kewajaran | FR-23 |
| T11 Bantuan bertahap | FR-21, FR-24 |
| T12 Menjelaskan | FR-25 |
| T13 Transfer | FR-06, FR-13, Modul 5 |
| T14 Saran fitur | FR-04, FR-15, FR-21 |

### 9.1 Keputusan pemilik produk (interview kebutuhan) → Fitur

| Keputusan | Ronde | Fitur |
|-----------|-------|-------|
| Ponsel campuran, offline, APK via WA/Drive | 1 | NFR-01, NFR-02, NFR-09, FR-20 |
| Dipakai di kelas dan di rumah | 1 | NFR-10, FR-32 |
| 2 pertemuan × 2 × 40 menit + rumah; jadwal opsi A | 2, 3 | §11.6, FR-34 |
| One-group pretest–posttest, n ≈ 10 | 2 | §3.3, §10 |
| Tes campuran pilihan ganda + uraian; dua set paralel | 2, 5 | FR-27, FR-42, instrumen-literasi.md |
| Guru membuka modul secara klasikal, kode buka offline, siswa tertinggal tetap bisa ikut | 2, 3 | FR-34 |
| Nama "PeluangKu EmpirisTeoretis", soft color pink-biru | 2, 3, 4 | design.md §2.1 |
| Tema dipilih siswa | 4 | FR-35 |
| 3D/2D dipilih siswa + saran saat tersendat | 4 | FR-20, FR-20a |
| Suara pelan + getar, bisa dimatikan | 4 | FR-36 |
| Kirim hasil ke guru + pengingat | 4 | FR-37 |
| Layar tegak, kecuali kotak 6 × 6 | 4 | NFR-08 |
| Peringatan + cadangan otomatis | 4 | FR-38, FR-39 |
| Kotak pecahan bertingkat + ubah ke desimal/persen | 4 | FR-40 |
| Jelaskan ke Teman: susun kepingan | 4 | FR-25 |
| Materi tanpa pengembalian untuk soal 3 | 5 | FR-41 |
| Soal tes tidak dipakai di latihan | 5 | agents.md §5 |

## 10. Risiko

| Risiko | Dampak | Mitigasi |
|--------|--------|----------|
| 3D berat di ponsel murah | Lag, aplikasi ditutup | Mode Ringan 2D, render on-demand, batas pixel ratio |
| 3D menjadi distraksi (menambah extraneous load) | Pemahaman turun | 3D hanya untuk koin, dadu, dan ruang sampel. Tanpa dekorasi. Diuji di uji coba terbatas. |
| Data wawancara masih simulasi | Kebutuhan tidak valid | Verifikasi rekaman. Tambah informan S02–S0n. |
| Simulasi acak menghasilkan hasil "aneh" (misalnya 8 gambar dari 10) | Siswa mengira aplikasi salah | Hal ini justru dijadikan bahan diskusi variabilitas ("Apakah koinnya curang?") |
| Jumlah siswa uji coba sedikit (n ≈ 10, tanpa kelas kontrol) | Analisis statistik lemah, generalisasi terbatas | Usulan: uji nonparametrik + N-gain per siswa, dilengkapi data kualitatif (log, uraian). Ditetapkan bersama dosen pembimbing. |
| Waktu kelas hanya 2 × 80 menit | Modul tidak selesai di kelas | Progres tersimpan per segmen. Sebagian modul dilanjutkan di rumah. |
| Pretest dan posttest dikerjakan di rumah tanpa pengawasan (jadwal §11.6) | Siswa mungkin dibantu orang lain atau mencari jawaban, sehingga data kurang valid | Usulan: catat durasi pengerjaan per butir (`duration_ms`), minta siswa mengerjakan sendiri lewat instruksi di layar pembuka tes, dan cek keanehan pola. Dibahas dengan dosen pembimbing. |
| Tahapan uraian ditampilkan sebagai kotak (FR-42) | Siswa mendapat bantuan struktur langkah, sehingga skor indikator Formulating bisa lebih tinggi daripada jika menulis bebas | Dicatat sebagai keterbatasan penelitian. Struktur kotak sama persis di pretest dan posttest, sehingga perbandingan tetap adil. Label kotak dibuat netral. |
| Modul 5 (literasi) dipelajari di rumah tanpa bimbingan guru | Proses merumuskan dan menafsirkan kurang terbimbing | Petunjuk bertingkat (FR-21) dan contoh bertahap (FR-24) wajib lengkap di Modul 5. |

## 11. Hasil Interview Kebutuhan dan Pertanyaan Terbuka

### 11.1 Ronde 1 (13 Nov 2026): perangkat dan konteks penggunaan

| # | Pertanyaan | Jawaban | Dampak |
|---|------------|---------|--------|
| 1 | Spesifikasi ponsel siswa | Campuran, belum disurvei | Desain untuk perangkat terlemah. Survei perangkat masuk task A7. Mode Ringan wajib. |
| 2 | Distribusi dan internet | APK lewat WA/Drive, offline | NFR-01, NFR-09, FR-33. Tanpa backend. |
| 3 | Konteks penggunaan | Di kelas dan di rumah | NFR-10, FR-32 |
| 4 | Pengembang | Pemilik produk + AI (Claude) menulis sebagian besar kode | agents.md menjadi acuan utama. Tugas dipecah kecil dan bisa diverifikasi. Pemilik produk berperan sebagai peninjau pedagogi. |

### 11.2 Ronde 2 (14 Nov 2026): penggunaan di kelas dan penelitian

Jawaban pemilik produk dicatat apa adanya.

| # | Pertanyaan | Jawaban | Dampak |
|---|------------|---------|--------|
| 1 | Pertemuan dan alokasi waktu | "Digunakan dalam 2 kali pertemuan di kelas (masing-masing 2 × 40 menit), ditambah akses mandiri di rumah." | Total waktu kelas 160 menit untuk pretest, Modul 0–5, dan posttest. Sebagian modul harus selesai di rumah, jadi NFR-10 (lanjut dari posisi terakhir) dan FR-32 tetap penting. Pembagian modul per pertemuan diputuskan di ronde 3 (§11.3 no. 3, jadwal §11.6). |
| 2 | Desain penelitian | "Menggunakan satu kelompok (pretest-posttest design) tanpa kelas kontrol, dengan ukuran sampel sekitar 10 siswa." | One-group pretest–posttest, n ≈ 10. Sampel kecil: *usulan* analisis memakai N-gain dan uji Wilcoxon signed-rank (nonparametrik), ditetapkan bersama dosen pembimbing. |
| 3 | Bentuk tes literasi | "Bentuk tes campuran (pilihan ganda dan uraian singkat), dengan penilaian uraian yang diekspor dan dinilai secara manual." | FR-27 memakai butir `choice` dan `essay`. Teks jawaban uraian ikut diekspor (api.md §4, kolom `answer_text`). Aplikasi tidak menilai uraian. |
| 4 | Peran guru di kelas | "Guru mengontrol alur modul secara klasikal pada awal sesi, lalu dilanjutkan dengan latihan mandiri yang fleksibel bagi siswa." | FR-34: modul dibuka oleh guru di awal sesi, lalu latihan bebas sesuai kecepatan siswa. Cara membuka modul tanpa internet diputuskan di ronde 3 (§11.3 no. 1–2): kode buka guru. |
| 5 | Nama dan tampilan | "Nama 'PeluangKu EmpirisTeoritis' dengan tampilan antarmuka sederhana bernuansa ramah mata (soft color) untuk menjaga beban kognitif siswa." | Nama aplikasi diganti (ejaan disesuaikan menjadi "EmpirisTeoretis" di ronde 3 no. 4). Palet design.md §2.1 dilunakkan (soft color) dengan tetap memenuhi kontras WCAG AA (NFR-04). |

### 11.3 Ronde 3 (14 Nov 2026): mekanisme pembukaan modul

| # | Pertanyaan | Jawaban | Dampak |
|---|------------|---------|--------|
| 1 | Cara guru membuka modul tanpa internet. Pilihan: A kode buka dari guru · B tanpa penguncian · C terbuka otomatis berurutan · D lainnya | "A atau kombinasi dengan C." Alasan: "Menggunakan kode buka dari guru (unlock code) memberikan interaksi kelas yang baik, memastikan seluruh siswa membuka modul yang sama secara bersamaan di bawah bimbingan guru, dan mencegah siswa mengerjakan materi lain yang belum diajarkan (mengontrol extraneous cognitive load)." | FR-34 memakai **kode buka guru** (A) + **urutan** (C) di dalam modul. Modul yang belum dibuka tidak bisa diintip. Rancangan: api.md §2.5, design.md §4. |
| 2 | Siswa yang tertinggal (belum menyelesaikan modul sebelumnya). Pilihan: A kode tetap membuka · B modul sebelumnya wajib selesai · C terbuka dengan pengingat · D lainnya | "saya pilih yang C" | Kode guru tetap membuka modul baru. Muncul pengingat singkat bahwa modul sebelumnya belum selesai, dan modul itu ditandai di Peta Belajar. Siswa tetap seirama dengan kelas. |
| 3 | Pembagian modul per pertemuan. Pilihan: A pretest di rumah · B tes di kelas · C kelas untuk konsep inti · D lainnya | "Saya pilih opsi A karena sangat baik jika ingin memaksimalkan waktu tatap muka di kelas untuk penjelasan konsep inti dan bimbingan langsung, sementara latihan mandiri dilakukan di rumah." | Jadwal di §11.6. Pretest, posttest, dan kuesioner dikerjakan di rumah, sehingga perlu mitigasi validitas (§10). |
| 4 | Ejaan nama aplikasi ("Teoritis" vs bentuk baku KBBI "teoretis"). Pilihan: A ikuti istilah baku · B tetap "Teoritis" · C bentuk berspasi · D lainnya | "A, ikuti istilah baku di materi" | Nama final: **PeluangKu EmpirisTeoretis**. Istilah di nama dan materi seragam. |

### 11.4 Ronde 4 (14 Nov 2026): tampilan di layar Android

| # | Pertanyaan | Jawaban | Dampak |
|---|------------|---------|--------|
| 1 | Arah warna soft color. Pilihan: A krem hangat · B hijau-biru lembut · C putih netral + pastel · D lainnya | "D. Pink-biru soft lembut : Kesannya seperti warna fandom seventeen." | Palet design.md §2.1 berbasis rose + serenity, hanya untuk suasana. Warna makna empiris/teoretis tetap terpisah. Tanpa nama, logo, atau atribut grup. Kontras AA terverifikasi. |
| 2 | Tema gelap. Pilihan: A ikuti ponsel · B selalu terang · C siswa memilih sendiri · D lainnya | "C. Siswa dapat meilih sendiri tampilan nya" | Pengaturan tema Terang / Gelap / Ikuti ponsel di Profil & Pengaturan, tersimpan per profil (FR-35). |
| 3 | Aktivasi Mode Ringan (3D vs gambar 2D). Pilihan: A otomatis · B siswa memilih sendiri · C selalu 3D · D lainnya | "B. Siswa memilih sendiri tampilannya" | FR-20 diubah: saat pertama kali dibuka siswa memilih "3D" atau "Gambar sederhana". Bisa diubah kapan saja di Pengaturan. Aplikasi tidak mengganti pilihan siswa secara otomatis. |
| 4 | Saran jika 3D patah-patah. Pilihan: A saran satu kali · B tidak perlu · C saran + tombol langsung · D lainnya | "C. Setuju, dengan tombol langsung tanpa membuka pengaturan" | FR-20a: pesan satu kali dengan tombol "Ganti sekarang" / "Tetap 3D". Progres tidak hilang saat berganti. |
| 5 | Suara dan getar. Pilihan: A tanpa keduanya · B getar saja · C suara pelan + getar, bisa dimatikan · D lainnya | "C. Suara lempar dadu/koin yang pelan + getar, bisa dimatikan" | FR-36. FR-10 diperjelas: hanya bunyi objek simulasi, tanpa musik atau suara latar. Bawaan mati agar kelas tetap tenang. |
| 6 | Pengiriman data hasil belajar. Pilihan: A tombol setelah posttest · B seperti A + pengingat · C kirim bertahap · D lainnya | "B. Seperti A, ditambah pengiangat" | FR-37. Pengingat di dalam aplikasi (bukan notifikasi sistem), jadi tidak perlu izin notifikasi Android 13+. |
| 7 | Posisi layar. Pilihan: A selalu tegak · B tegak, kecuali kotak 6 × 6 · C bebas · D lainnya | "B. agar dadu tetap seperti ukuran nya" | NFR-08 dipertahankan dan diperjelas: ajakan memiringkan ponsel hanya di ruang sampel dua dadu, tidak wajib. |
| 8 | Jika data di ponsel hilang. Pilihan: A peringatan saja · B cadangan otomatis ke folder ponsel + Pulihkan data · C A + kirim bertahap · D lainnya | "Opsi A + B" | FR-38 (peringatan) + FR-39 (cadangan otomatis dan pemulihan). Android 8–9 perlu izin penyimpanan. Android 10+ tidak perlu izin. |
| 9 | Cara mengetik jawaban pecahan. Pilihan: A kotak bertingkat + papan angka · B satu kotak + keyboard Android · C A + tombol ubah ke desimal/persen · D lainnya | "Opsi C karena Bentuk kotak bertingkat sama persis dengan cara menulis di buku sekolah sehingga siswa tidak bingung membedakan pembilang dan penyebut. Tidak perlu repot mencari simbol garis miring (/) pada keyboard bawaan Android yang berbeda-beda tiap ponsel. Dilengkapi tombol untuk mengubah bentuk jawaban ke desimal atau persen, sesuai kebutuhan berbagai variasi soal SMP." | FR-40. Komponen `FractionInput` (design.md §5.5, api.md §3). |
| 10 | Kegiatan "Jelaskan ke Teman" di ponsel. Pilihan: A menyusun kepingan kalimat · B mengetik bebas · C A di modul awal, B di modul akhir · D lainnya | "opsi A" | FR-25: hanya menyusun kepingan, tanpa mengetik, di semua modul. Butir tipe `order`. |

### 11.5 Ronde 5 (14 Nov 2026): soal

| # | Pertanyaan | Jawaban | Dampak |
|---|------------|---------|--------|
| 1 | Konteks soal cerita yang dekat dengan siswa. Pilihan: A permainan/sehari-hari · B sekolah · C sosial/sains · D daerah | Pemilik produk menyerahkan dokumen "Kisi-Kisi Soal Mathematical Literacy Peluang SMP" (4 soal uraian: kotak undian, dadu dan koin, bola dalam kantong, permainan dadu berhadiah). | Instrumen disalin apa adanya ke [instrumen-literasi.md](instrumen-literasi.md). §3.2 memakai 4 indikator. Konteks pada instrumen termasuk jenis permainan (A). Catatan peninjauan ada di instrumen-literasi.md §3. |
| 2 | Soal 3 memakai pengambilan tanpa pengembalian, yang belum diajarkan di Modul 0–5. Pilihan: A tambah materi ke aplikasi · B sesuaikan soal · C tetap tanpa materi · D lainnya | "A. Tambah materi ke aplikasi" | Segmen baru di Modul 4 + FR-41 (simulasi kantong bola 3D). §5.2 diperbarui. Soal 3 tetap seperti aslinya. |
| 3 | Angka soal 4 (35 dari 120 menang, peluang ≈ 0,0005, sehingga tahap 3 "wajar" tidak tepat). Pilihan: A ubah ke 25 · B ubah ke 24 · C tetap 35 · D lainnya | "B. Ubah 24 kali" | Soal 4 dan kisi-kisi tahap 2–3 diperbarui di instrumen-literasi.md: P(E) = 24/120 = 1/5 = 20%. Skor tidak berubah. |
| 4 | Bagian pilihan ganda (ronde 2 memutuskan tes campuran, instrumen berisi 4 uraian). Pilihan: A uraian saja · B Claude membuat draf · C pemilik produk menyiapkan · D lainnya | "C. Anda yang menyiapkan soal pilihan ganda" (label opsi C: pemilik produk menyiapkan soal, Claude menunggu dokumennya) | Soal pilihan ganda **tidak** dibuat oleh Claude. Menunggu dokumen dari pemilik produk. Format butir `choice` sudah tersedia (api.md §3). |
| 5 | Soal pretest dan posttest. Pilihan: A soal sama · B dua set paralel, pemilik produk menyiapkan set kedua · C dua set paralel, Claude membuat draf · D lainnya | "B. dua set paralel" | Set 1 = instrumen-literasi.md (4 uraian). Set 2 (konteks dan langkah sama, angka berbeda) disiapkan pemilik produk. Pembagian set mana untuk pretest dan mana untuk posttest ditetapkan bersama dosen pembimbing. |
| 6 | Penyusun soal latihan per modul (± 8 soal × Modul 0–5). Pilihan: A Claude membuat draf · B pemilik produk menyusun semuanya · C dibagi · D lainnya | "B. Anda yang menyusun semuanya" (label opsi B: pemilik produk menyusun semua soal latihan, Claude memasukkannya ke format aplikasi) | Claude tidak membuat soal latihan. Templat isian disediakan di [templat-soal-latihan.md](templat-soal-latihan.md). Aturan soal tes tidak muncul di latihan dikonfirmasi di no. 7. |
| 7 | Aturan soal tes di dalam latihan. Pilihan: A setuju, latihan harus berbeda · B boleh mirip · C lainnya | "A. Setuju" | Aturan tetap: soal tes (set 1, set 2, pilihan ganda) tidak dipakai di latihan, termasuk versi yang hanya diganti angkanya. Konteks sejenis boleh. Diperiksa saat konten dimasukkan (agents.md §5, `validate:content`). |
| 8 | Cara menjawab soal uraian di ponsel. Pilihan: A kotak per tahap · B satu kotak teks bebas · C tulis di kertas lalu difoto · D lainnya | "opsi A" | FR-42: satu kotak isian per tahap kisi-kisi. Ekspor per tahap (`step`). Catatan: tahapan yang ditampilkan bersifat seperti petunjuk langkah, dan hal ini dicatat sebagai keterbatasan pengukuran indikator Formulating. Label kotak ditulis pemilik produk (no. 9). |
| 9 | Penulis label kotak tahap soal uraian (≈ 21 label per set). Pilihan: A Claude membuat draf · B pemilik produk menulis semua · C tanpa label · D lainnya | "B. Anda yang menulis semua label. Saya pilih opsi B" (label opsi B: pemilik produk menulis semua label, Claude menunggu dokumennya) | Claude tidak menulis label. Label set 1 dan set 2 disiapkan pemilik produk. Kolom label ditambahkan di instrumen-literasi.md. |

### 11.6 Jadwal penggunaan (keputusan ronde 3, opsi A)

| Tahap | Tempat | Isi | Kode guru yang dibagikan |
|-------|--------|-----|--------------------------|
| Sebelum pertemuan 1 | Rumah | Instal APK, isi kode siswa, **pretest** | Pretest terbuka tanpa kode |
| Pertemuan 1 (2 × 40 menit) | Kelas | Modul 0 (prasyarat), Modul 1 (empiris), Modul 2 (teoretis) | M0, M1, M2 |
| Antara pertemuan | Rumah | Latihan Modul 1–2 | – |
| Pertemuan 2 (2 × 40 menit) | Kelas | Modul 3 (empiris vs teoretis), Modul 4 (dua benda) | M3, M4 |
| Setelah pertemuan 2 | Rumah | Modul 5 (literasi), lalu **posttest**, kuesioner beban kognitif, dan SUS, kemudian ekspor data | M5 + kode posttest |

Agar posttest tidak dikerjakan sebelum materi selesai, posttest terkunci dengan kode guru tersendiri (memakai `UnlockService`).

### 11.6b Permintaan tampilan (14 Nov 2026)

| Permintaan pemilik produk | Penerapan |
|---------------------------|-----------|
| Ilustrasi edukatif kartun pastel: pada simulasi, siswa belajar di beranda, ikon di menu dan tombol, "dengan gaya grup K-pop Seventeen", SVG lokal | Karakter siswa **orisinal** bergaya idol K-pop (bukan member asli, tanpa nama/logo/atribut grup) dan ikon SVG lokal. Ilustrasi dibatasi di beranda, layar pembuka, panggung simulasi, dan layar selesai agar tidak menambah extraneous load (design.md §2.3). |

### 11.6c Permintaan tampilan dan musik (29 Nov 2026)

| Permintaan pemilik produk | Penerapan |
|---------------------------|-----------|
| Tambah lagu dari tautan YouTube, bisa dinyalakan/dimatikan | Fitur **Musik latar** (bawaan mati, tombol di pojok kanan atas + menu Saya). Lagu dari YouTube **tidak** diunduh atau disertakan (hak cipta, aturan YouTube, aplikasi offline). Aplikasi memutar file milik pemilik di `public/audio/musik-latar.mp3`. Mengubah FR-10: musik kini opsional. |
| Tema hitam-merah-biru seperti api membara | Token warna baru (design.md §2.1), kontras AA dihitung ulang. Menggantikan soft color pink-biru (ronde 2 & 4). |
| Animasi karakter dari gambar resmi Seventeen, terpisah per karakter dan bergerak | Gambar resmi (© PLEDIS/HYBE IM) **tidak** dipakai. Karakter **orisinal** aplikasi dianimasikan terpisah (lompat, goyang, angguk, kedip, lambai) dengan sakelar **Animasi karakter**. Di panggung simulasi, karakter hanya melompat sekali setiap lemparan. |
| Logo Seventeen di pojok kanan atas | Logo merek **tidak** dipakai. Logo orisinal PeluangKu (dadu + nyala api) dipasang di pojok kanan atas setiap layar. |

### 11.6d Permintaan 2 Des 2026: Tutor AI, PIN, tema, aset

| Permintaan pemilik produk | Penerapan |
|---------------------------|-----------|
| Integrasi Gemini API sebagai tutor matematika, API Key aman | Server perantara `server/ai-server.mjs` memegang key (tidak di frontend/APK). Panel "Kak Tutor" (tombol **Tutor** di header) dengan konteks pelajaran/soal, petunjuk bertahap, bahasa Indonesia, penanganan error. Bisa dimatikan di menu Saya. **Mengubah NFR-01**: Tutor AI butuh internet; fitur lain tetap offline. |
| Lockscreen PIN di awal | Layar kunci setiap aplikasi dibuka; PIN disimpan sebagai hash; jeda 30 dtk setelah 5 kali salah. |
| Tema biru langit-putih | Token warna baru (design.md §2.1), kontras AA dihitung ulang. |
| Musik, logo, karakter baru (karakter berupa video mp4) | Dukungan video ditambahkan; karakter 2 di Lab, karakter 5 di Profil. |

### 11.7 Masih terbuka

1. Dokumen soal pilihan ganda pretest/posttest dari pemilik produk (ronde 5 no. 4).
2. Set paralel kedua soal uraian dari pemilik produk (ronde 5 no. 5).
3. Soal latihan Modul 0–5 dari pemilik produk (ronde 5 no. 6), mengikuti templat-soal-latihan.md.
4. Label netral untuk setiap kotak tahap soal uraian set 1 dan set 2 dari pemilik produk (ronde 5 no. 9).
