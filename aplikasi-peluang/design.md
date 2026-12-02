# Desain — PeluangKu EmpirisTeoretis

> **Versi 0.2** · 14 November 2026 · Pedoman UI/UX, konten, dan ilustrasi 3D
> Rujukan: [prd.md](prd.md) (FR-xx), [architecture.md](architecture.md)

## 1. Prinsip Desain dari Cognitive Load Theory

Setiap keputusan desain harus bisa dikaitkan ke salah satu prinsip di bawah. Jika sebuah elemen tidak membantu pemahaman, elemen itu dihapus.

| # | Prinsip | Jenis beban | Wujud di aplikasi | Asal wawancara |
|---|---------|-------------|-------------------|----------------|
| P1 | **Segmentasi & kendali siswa** | Intrinsic/Extraneous | Satu konsep per layar, tombol "Lanjut" dan "Ulangi" | EL04 |
| P2 | **Pra-latihan** (pre-training) | Intrinsic | Modul 0 prasyarat, istilah "ruang sampel/titik sampel" dikenalkan sebelum dipakai | IL03 |
| P3 | **Urutan sederhana → kompleks** | Intrinsic | 1 koin → 1 dadu → n kali → 2 benda → soal cerita | IL04 |
| P4 | **Koherensi** (buang yang tidak perlu) | Extraneous | Tanpa ilustrasi dekoratif, musik, atau maskot | EL03, DS03 |
| P5 | **Penandaan** (signaling) | Extraneous | Warna empiris/teoretis konsisten, angka penting ditebalkan | EL05 |
| P6 | **Kedekatan ruang** (spatial contiguity) | Extraneous | Label menempel pada gambar, tabel tepat di bawah simulasi | EL02 |
| P7 | **Tanpa redundansi** | Extraneous | Teks tidak membacakan ulang isi tabel | EL01 |
| P8 | **Contoh yang dikerjakan + fading** | Germane | Contoh lengkap → langkah dikosongkan bertahap | GL03 |
| P9 | **Eksplorasi aktif & prediksi** | Germane | Prediksi → simulasi → bandingkan | GL01 |
| P10 | **Self-explanation** | Germane | "Jelaskan ke Teman" | GL04 |
| P11 | **Variasi konteks** | Germane | Langkah sama, cerita berbeda | GL05 |

## 2. Identitas Visual

### 2.1 Warna (design tokens)

> **Diperbarui 2 Des 2026:** tema aktif sekarang **biru langit-putih** (`src/ui/tokens.css`; empiris = biru, teoretis = ungu, periksa = oranye, benar = hijau; kontras ≥ 4,5:1). Catatan lama:
>
> **Diperbarui 29 Nov 2026 (permintaan pemilik produk):** tema **hitam-merah-biru "api membara"** menggantikan palet pink-biru di bawah. Nilai aktif ada di `src/ui/tokens.css`. Makna tetap: empiris = biru, teoretis = merah koral, periksa = oranye, benar = hijau, tombol utama = merah. Banner beranda selalu gelap dengan teks putih. Semua pasangan teks–latar ≥ 4,5:1 (dihitung ulang).

Palet sengaja dibatasi. Warna hanya dipakai untuk **makna**, bukan hiasan.

> **Keputusan interview (14 Nov 2026):** ronde 2: tampilan sederhana bernuansa **ramah mata (soft color)** untuk menjaga beban kognitif. Ronde 4: nuansa **pink-biru soft lembut** ("kesannya seperti warna fandom Seventeen"). Palet terinspirasi pasangan warna *rose quartz* dan *serenity*. Aplikasi **tidak** memakai nama, logo, foto, atau atribut grup tersebut, hanya nuansa warnanya.

Cara pakai nuansa pink-biru tanpa menambah beban kognitif:

- **Pink (rose) dan biru (serenity) dipakai sebagai suasana**, yaitu latar, kartu, pita judul, dan keadaan terpilih. Keduanya **tidak** membawa makna matematis.
- **Warna makna tetap terpisah**: teal untuk empiris, ungu untuk teoretis. Saturasinya diturunkan agar serasi dengan latar pink-biru, tetapi tetap mudah dibedakan.
- Rose dan serenity muda tidak dipakai untuk teks. Teks selalu memakai `--text` atau `--text-muted`.

Kontras dihitung dengan rumus WCAG 2.1 (task D1.11). Semua pasangan teks–latar di bawah ≥ 4,5:1 (AA).

| Token | Terang | Gelap | Makna | Kontras terendah (terang / gelap) |
|-------|--------|-------|-------|----------|
| `--bg` | `#FBF4F6` (rose sangat muda) | `#1D1C25` | Latar | – |
| `--surface` | `#FFFFFF` | `#272633` | Kartu | – |
| `--surface-alt` | `#EEF2FA` (serenity sangat muda) | `#232634` | Kartu sekunder, area simulasi | – |
| `--rose` | `#F7CAC9` | `#7A4F5C` | Pita judul, keadaan terpilih (tanpa teks di atasnya kecuali `--text`, 9,15:1) | – |
| `--serenity` | `#92A8D1` | `#4A5A80` | Garis tepi aktif, indikator langkah | – |
| `--text` | `#2B2D42` | `#EEEBF3` | Teks utama | 12,02 / 12,62 |
| `--text-muted` | `#5A5D74` | `#B5B1C6` | Teks sekunder | 5,75 / 7,13 |
| `--primary` | `#4A62A6` (serenity tua) | `#A9BCE6` | Tombol aksi utama (teks tombol putih 5,85 / gelap 8,85) | 5,22 / 7,81 |
| `--empiris` | `#2A7A73` | `#6FCFC4` | **Semua hal tentang peluang empiris** | 4,53 / 8,08 |
| `--teoretis` | `#6A55B0` | `#BCA9F2` | **Semua hal tentang peluang teoretis** | 5,29 / 7,15 |
| `--benar` | `#2E7A47` | `#82D49C` | Jawaban benar (selalu disertai ikon ✓) | 4,69 / 8,39 |
| `--periksa` | `#9E5410` | `#F2B46C` | Perlu diperiksa (bukan merah, agar tidak menghakimi) | 5,02 / 8,16 |
| `--tanda-diketahui` | `#FFF0C7` | `#5A4B00` | Sorotan penanda "Diketahui" | – |
| `--tanda-ditanya` | `#DCE4F4` | `#2E3F66` | Sorotan penanda "Ditanya" | – |

Aturan:

- Maksimal **3 warna makna** dalam satu layar.
- Warna tidak pernah menjadi satu-satunya penanda. Selalu ada label teks atau ikon (aksesibilitas buta warna).
- Kesalahan memakai oranye "Periksa lagi", bukan merah "SALAH" (wawancara: bahasa ramah, tidak menghakimi).

### 2.2 Tipografi

- Font: **Nunito** (dibundel, open source). Cadangan: `system-ui, Roboto, sans-serif`.
- Ukuran: isi 17 sp, judul 22 sp, angka penting 20 sp tebal. Minimum 16 sp.
- Pecahan ditulis **bertingkat** (pembilang di atas garis), bukan `6/10` sebaris, termasuk di kolom isian jawaban (FR-40).
- Panjang baris maksimal sekitar 45 karakter di layar ponsel.

### 2.3 Ikon dan ilustrasi

- Ikon garis sederhana, satu gaya, SVG lokal (`src/ui/components/Icon.svelte`). Ikon selalu menemani teks, tidak menggantikannya, dan `aria-hidden`.
- Ilustrasi objek matematis: koin, dadu, spinner, tabel, diagram batang.
- **Ilustrasi karakter siswa** (permintaan pemilik produk, 14 Nov 2026): karakter **orisinal** bergaya chibi idol K-pop (rambut pastel, poni curtain/side-swept, hoodie), palet rose quartz + serenity. **Bukan** gambar member grup mana pun: tanpa wajah, nama, logo, atau atribut grup (sejalan dengan ronde 4 no. 1). Disimpan sebagai SVG lokal di `src/ui/illustrations/`.
- Aturan agar ilustrasi tidak menambah extraneous load (EL03, DS03, mengubah P4):
  - Hanya di **beranda, layar pembuka, panggung simulasi, dan layar "Pelajaran selesai"**. Tidak di tengah teks materi atau soal.
  - Statis: tanpa animasi berulang. Tidak menutupi teks, koin/dadu, atau tombol (diletakkan di pojok/belakang).
  - Setiap karakter memegang benda matematika (dadu, koin, catatan tally) atau tampil bersama papan P(3) = 1/6.
  - Teks di atas ilustrasi memakai `--text` agar kontras ≥ 4,5:1 di tema terang dan gelap.
- 3D: lihat §6.

## 3. Pedoman Penulisan (Microcopy)

| Aturan | Contoh baik | Hindari |
|--------|-------------|---------|
| Kalimat ≤ 15 kata | "Peluang empiris dihitung dari hasil percobaan." | Kalimat panjang dengan anak kalimat bertingkat |
| Satu ide per kalimat | "Lempar koin 10 kali. Catat hasilnya." | "Lemparlah koin sebanyak 10 kali dan catatlah setiap hasil yang muncul ke dalam tabel yang tersedia di bawah ini." |
| Sapaan "kamu" | "Coba kamu hitung…" | "Siswa diharapkan…" |
| Umpan balik menunjuk bagian | "Periksa lagi: berapa banyak sisi dadu?" | "Jawaban salah." |
| Istilah konsisten | Selalu "titik sampel" | Bergantian "titik sampel / anggota / hasil" |
| Angka dengan satuan konteks | "6 kali dari 10 lemparan" | "6 dari 10" tanpa konteks |

Rumus muncul **satu kali saat dibutuhkan** dan berwarna sesuai jenisnya:

- Empiris: **P(A) = banyak kejadian A muncul ÷ banyak percobaan**
- Teoretis: **P(A) = n(A) ÷ n(S)**

## 4. Struktur Navigasi

```mermaid
flowchart TD
    Home[Beranda / Peta Belajar] --> M0[Modul 0 Prasyarat]
    Home --> M1[Modul 1 Empiris]
    Home --> M2[Modul 2 Teoretis]
    Home --> M3[Modul 3 Empiris vs Teoretis]
    Home --> M4[Modul 4 Dua Benda]
    Home --> M5[Modul 5 Literasi]
    Home --> Lab[Lab Simulasi]
    Home --> Prof[Profil & Pengaturan]
    Prof --> Exp[Ekspor Data]
```

- Bottom navigation hanya 3 item: **Belajar**, **Lab**, **Saya**.
- **Modul dibuka dengan kode guru** (interview ronde 3, FR-34). Modul terkunci hanya menampilkan judul, ikon kunci, dan teks "Tunggu kode dari gurumu". Isinya tidak bisa diintip, agar siswa tidak mengerjakan materi yang belum diajarkan.
- Ketuk modul terkunci → kotak isian kode (satu kolom, huruf besar, keyboard angka). Kode salah → pesan oranye "Kodenya belum cocok. Coba cek lagi di papan tulis." Tanpa batas percobaan dan tanpa nada menyalahkan.
- **Siswa tertinggal** (interview ronde 3): kode tetap membuka modul baru. Jika ada modul sebelumnya yang belum selesai, muncul satu pesan singkat bernada netral: "Modul 2 belum selesai. Lanjutkan di rumah, ya." Pesan ditutup dengan tombol "Oke". Di Peta Belajar, modul itu diberi tanda titik oranye dan label "Belum selesai" (tidak hanya warna).
- Di dalam modul yang sudah terbuka, langkah berjalan berurutan (Pengertian → Contoh → Cara → Latihan). Langkah yang sudah dilewati bisa diulang kapan saja, termasuk di rumah.

## 5. Wireframe Layar Kunci

### 5.1 Segmen pelajaran (fase "Contoh")

```text
┌──────────────────────────────┐
│ ←  Peluang Empiris     2 / 4 │  ← progres segmen, bukan timer
│ ● ● ○ ○  Contoh              │
├──────────────────────────────┤
│                              │
│   [ 3D: koin dilempar ]      │  ← visual tepat di atas teks
│                              │
│ Koin dilempar 10 kali.       │
│ Gambar muncul **6 kali**.    │
│                              │
│ ┌──────────┬──────┐          │
│ │ Hasil    │ Kali │          │
│ │ Gambar   │  6   │          │
│ │ Angka    │  4   │          │
│ └──────────┴──────┘          │
│                              │
│ P(gambar) =  6  ← muncul     │  (teal = empiris)
│             ──               │
│             10  ← percobaan  │
├──────────────────────────────┤
│  ↺ Ulangi        Lanjut  →   │
└──────────────────────────────┘
```

### 5.2 Soal cerita dengan Penanda Informasi (FR-11)

```text
┌──────────────────────────────┐
│ Soal 3                 💡 0/3 │  ← petunjuk tersisa
├──────────────────────────────┤
│ Rina melempar dadu [30 kali].│  ← ketuk = sorot kuning
│ Angka 5 muncul [4 kali].     │
│ Berapa [peluang empiris]     │  ← ketuk 2× = sorot biru
│ muncul angka 5?              │
├──────────────────────────────┤
│ Diketahui: 30 kali, 4 kali   │
│ Ditanya: peluang empiris (5) │
├──────────────────────────────┤
│ Jenis:  ( Empiris ) ( Teoretis )
│ Jawab:  [   ] / [   ]        │
│                              │
│ [ Periksa ]                  │
└──────────────────────────────┘
```

### 5.3 Lab Simulasi

```text
┌──────────────────────────────┐
│ Lab · Dadu         ⚙ Ringan  │
├──────────────────────────────┤
│      [ 3D dadu ]             │
│ Tebakanmu: angka 6 muncul    │
│ [ 3 ] kali dari 20.          │
├──────────────────────────────┤
│ [1×] [10×] [100×] [1000×]    │
├──────────────────────────────┤
│ Angka │ Kali │ Frek. relatif │
│   1   │  3   │ 3/20          │
│  ...  │      │               │
│   6   │  5   │ 5/20          │
├──────────────────────────────┤
│ Grafik: frek. relatif angka 6│
│ ── garis teoretis 1/6 (ungu) │
│ ~~ hasil percobaan (teal)    │
├──────────────────────────────┤
│ ↺ Mulai ulang                │
└──────────────────────────────┘
```

### 5.4 Petunjuk bertingkat (FR-21)

| Level | Isi | Contoh (soal dadu 30 kali) |
|-------|-----|----------------------------|
| 1 Pemantik | Pertanyaan yang mengarahkan | "Soal ini memakai data percobaan atau semua kemungkinan?" |
| 2 Tunjuk bagian | Menyorot bagian soal atau langkah yang keliru | Menyorot "30 kali" + "Ini banyak percobaan. Letakkan di mana?" |
| 3 Contoh sejenis | Contoh lengkap dengan angka berbeda | "Koin dilempar 20 kali, gambar 12 kali → 12/20." |

Jawaban akhir **tidak pernah** ditampilkan otomatis. Setelah 3 petunjuk dan 2 kali mencoba, siswa ditawari "Lihat pembahasan".

### 5.5 Isian jawaban pecahan `FractionInput` (interview ronde 4 no. 9, FR-40)

```
┌───────────────────────────────┐
│  Peluang muncul gambar =      │
│        ┌─────┐                │
│        │  6  │  ← pembilang   │
│        ├─────┤  (aktif: tepi  │
│        │ 10  │   --serenity)  │
│        └─────┘  ← penyebut    │
│  [ Ubah ke desimal/persen ]   │
├───────────────────────────────┤
│   1     2     3               │
│   4     5     6               │
│   7     8     9               │
│   ⌫     0     ↓ Penyebut      │
│ [        Periksa          ]   │
└───────────────────────────────┘
```

- **Bawaan: kotak bertingkat.** Kotak yang aktif diberi tepi `--serenity` dan label kecil "pembilang"/"penyebut" di sampingnya, sehingga siswa tahu angka sedang masuk ke bagian mana (IL05).
- **Papan angka di layar**, bukan keyboard Android. Tampilannya sama di semua ponsel dan tidak menutupi soal. Tombol: 0–9, ⌫ (hapus), dan **↓ Penyebut / ↑ Pembilang** untuk berpindah kotak. Siswa juga bisa mengetuk kotaknya langsung. Setiap tombol ≥ 48 dp.
- **"Ubah ke desimal/persen"** mengganti isian menjadi satu kotak dengan pilihan kecil **Desimal | Persen**. Papan angka mendapat tombol **,** (koma desimal). Mode persen menampilkan "%" tetap di kanan kotak, jadi siswa tidak perlu mengetiknya. Tombol **"Kembali ke pecahan"** tersedia.
- Jika soal meminta bentuk tertentu ("nyatakan dalam persen"), isian langsung dibuka dalam bentuk itu (`item.answerForm`).
- Penyebut 0: tombol Periksa tetap aktif. Umpan balik oranye "Penyebut tidak boleh 0. Coba cek lagi." (cek kewajaran, FR-23).
- Jawaban **uraian** (pretest/posttest) memakai kotak teks biasa dengan keyboard Android.

### 5.6 Jelaskan ke Teman (interview ronde 4 no. 10, FR-25)

```
┌───────────────────────────────┐
│ Bantu temanmu memahami caranya│
│ Susun langkahnya:             │
│  1 [ Hitung semua kemungkinan ]│
│  2 [ ........................ ]│
│  3 [ ........................ ]│
├───────────────────────────────┤
│ Kepingan:                     │
│ ( bandingkan keduanya )       │
│ ( hitung hasil yang ditanya ) │
│ [        Periksa          ]   │
└───────────────────────────────┘
```

- Siswa **mengetuk** kepingan untuk mengisi slot kosong berikutnya, atau **menyeret** kepingan ke slot tertentu. Mengetuk kepingan di slot mengembalikannya ke bawah. Cara ketuk disediakan karena menyeret sulit di layar kecil dan untuk pengguna TalkBack.
- 3–4 kepingan per kegiatan, setiap kepingan ≤ 8 kata. Tidak ada keyboard.
- Umpan balik menunjuk **posisi** yang perlu diperiksa ("Coba cek langkah ke-2."), bukan langsung menampilkan urutan benar (FR-21).
- Kepingan memakai istilah baku (*ruang sampel*, *kejadian*, *frekuensi*) sehingga siswa terbiasa dengan bahasa matematika.

### 5.7 Soal uraian per tahap (interview ronde 5 no. 8, FR-42)

- Teks soal di bagian atas, bisa diciutkan menjadi satu baris agar kotak isian tetap terlihat. Penanda Diketahui/Ditanya (FR-11) **tidak** tersedia di tes.
- Di bawahnya ada kartu bernomor ①–⑥, satu kartu per tahap kisi-kisi. Setiap kartu berisi label netral dan satu kotak isian: `FractionInput` untuk angka, atau kotak teks pendek (maksimal 2 baris, keyboard Android) untuk kalimat.
- Tidak ada petunjuk, umpan balik, atau tanda benar/salah selama tes.
- Tahap boleh dikosongkan. Tombol "Selesai" menampilkan ringkasan "3 dari 5 kotak terisi. Kirim jawaban?" dengan tombol **Periksa lagi** / **Kirim**.
- Jawaban tersimpan setiap kali kotak ditinggalkan, sehingga tidak hilang jika aplikasi tertutup (NFR-10).

## 6. Ilustrasi 3D dengan three.js

### 6.1 Kapan memakai 3D

3D dipakai **hanya jika dimensi ketiga atau gerak menambah makna**:

| Ilustrasi | 3D? | Alasan |
|-----------|-----|--------|
| Lempar koin | ✓ | Gerak berputar menunjukkan hasil tidak dapat ditebak |
| Lempar dadu | ✓ | Siswa melihat 6 muka dan bahwa satu muka mendarat di atas |
| Ruang sampel 2 dadu (grid 6×6 berisi pasangan dadu mini) | ✓ | Siswa bisa memutar dan mengetuk sel. Sel kejadian "terangkat" |
| Kantong bola tanpa pengembalian (Modul 4, FR-41) | ✓ | Perubahan isi kantong (10 → 9 bola) langsung terlihat. Konsep "sisa bola" menjadi konkret |
| Diagram batang frekuensi | ✗ 2D | Batang 3D menyulitkan membaca nilai |
| Grafik konvergensi | ✗ 2D | Garis 2D lebih presisi |
| Tabel | ✗ 2D | — |

### 6.2 Spesifikasi scene

**CoinScene**
- Koin silinder pipih. Sisi gambar memakai bunga sederhana + tulisan "GAMBAR" (bukan lambang mata uang asli), sisi angka "500" + "ANGKA". Label hasil tampil di pojok kiri atas panggung.
- Animasi 0,8–1,0 detik: naik → berputar → mendarat → label hasil.
- Kamera tetap, sedikit dari atas (30°). Latar polos `--bg`.

**DiceScene**
- Dadu kubus dengan sudut tumpul, titik (pip) standar: sisi berseberangan berjumlah 7.
- Animasi ≤ 1 detik, berakhir dengan muka hasil menghadap kamera.
- Mode dua dadu: dua warna netral berbeda (putih dan krem) agar pasangan (a, b) bisa dibedakan urutannya.

**SampleSpaceScene** (Modul 4)
- Grid 6×6 di bidang datar. Sumbu x = dadu 1, sumbu z = dadu 2, label angka di tepi.
- **Posisi layar** (interview ronde 4 no. 7, NFR-08): saat ruang sampel dibuka dalam posisi tegak, muncul ajakan kecil sekali tampil "Miringkan ponsel agar lebih jelas" dengan ikon ponsel berputar (statis, bukan animasi berulang). Tidak wajib. Saat dimiringkan, kamera menyesuaikan agar setiap dadu mini tetap tampil pada ukuran yang terbaca, dengan target sentuh sel ≥ 48 dp. Progres dan sel yang sudah ditandai tidak hilang saat ponsel diputar. Layar lain tetap terkunci tegak.
- Ketuk sel → sel terangkat dan berwarna `--teoretis` → n(A) bertambah di panel.
- Mode tantangan "jumlah = 7": siswa mengetuk sel, lalu sistem memeriksa.
- Gestur: putar (1 jari), zoom dibatasi (pinch). Tombol "Kembali ke tampilan awal".

**BagScene** (Modul 4, interview ronde 5 no. 2, FR-41)
- Kantong kain sederhana (setengah transparan, low-poly), berisi bola merah, kuning, dan hijau sesuai soal. Warna bola memakai warna netral objek, **bukan** token makna `--empiris`/`--teoretis`, dan setiap bola punya huruf (M/K/H) agar tidak bergantung pada warna saja.
- Ketuk "Ambil bola" → satu bola keluar ke **baki "Sudah diambil"** di samping kantong (≤ 1 detik). Bola tetap terlihat di baki dan tidak hilang.
- Panel angka di bawah kantong: "Di kantong: **9** bola (kuning: **3**)". Angka yang berubah diberi sorotan singkat.
- Sakelar **Dikembalikan / Tidak dikembalikan**. Pada "Dikembalikan", bola kembali ke kantong sebelum pengambilan kedua, sehingga siswa bisa membandingkan 3/10 dan 3/9.
- Langkah di layar mengikuti kisi-kisi soal 3: total awal → peluang pertama → sisa bola → peluang kedua → kalikan. Setiap langkah memakai `FractionInput` (§5.5).
- Mode Ringan: kantong dan bola sebagai SVG, dengan baki dan panel angka yang sama.

### 6.3 Aturan gerak

- Tidak ada animasi yang berjalan terus (idle spinning, partikel, confetti).
- Durasi animasi ≤ 1 detik. Siswa bisa mengetuk untuk langsung melihat hasil.
- Mengikuti `prefers-reduced-motion`: animasi diganti fade 150 ms.
- Mode cepat (≥ 10 lemparan): tidak ada animasi per lemparan, hanya tabel dan grafik yang diperbarui.
- Mode Ringan: semua 3D diganti SVG statis. Isi dan urutan materi sama persis, hanya bentuk gambarnya yang berbeda.
- **Pilihan siswa** (interview ronde 4): layar pembuka setelah kode siswa menampilkan dua kartu berdampingan, "3D" dan "Gambar sederhana", masing-masing dengan contoh kecil dadu. Satu ketukan untuk memilih. Teks bantu: "Bisa diganti nanti di Pengaturan."
- **Saran saat 3D tersendat** (interview ronde 4 no. 4, FR-20a): lembar bawah (bottom sheet) kecil, satu kalimat "Gambarnya patah-patah? Ganti ke Gambar sederhana?", dua tombol berdampingan: **Ganti sekarang** (`--primary`) dan **Tetap 3D** (garis tepi). Muncul satu kali per profil, tidak menutupi soal, dan tidak memakai warna `--periksa` karena ini bukan kesalahan siswa.

### 6.4 Pencahayaan dan material

- `HemisphereLight` + satu `DirectionalLight`. Tanpa bayangan real-time di Mode Ringan. Bayangan statis (blob shadow) di mode normal.
- `MeshStandardMaterial` dengan roughness tinggi. Tidak mengilap, tidak ada efek bloom.

## 7. Umpan Balik dan Keadaan

| Keadaan | Tampilan |
|---------|----------|
| Benar | Ikon ✓ hijau + kalimat penegas singkat ("Tepat. 4 dari 30 percobaan → 4/30 = 2/15.") |
| Benar, belum sederhana | ✓ + saran oranye "Bisa disederhanakan menjadi 2/15." |
| Periksa lagi | Ikon ! oranye + umpan balik spesifik + tombol petunjuk |
| Jawaban > 1 atau < 0 | "Peluang selalu antara 0 dan 1. Periksa pembilang dan penyebut." |
| Kosong | Tombol "Periksa" nonaktif |
| Tanpa WebGL | Banner kecil "Mode Ringan aktif" |

**Menjaga data tetap aman** (interview ronde 4 no. 8, FR-38, FR-39):

- Layar pembuka pertama (sebelum memasukkan kode siswa) menampilkan dua tombol: **Mulai baru** dan **Pulihkan data**. "Pulihkan data" membuka pemilih file Android untuk memilih file `peluangku-backup_<kode>.json` dari folder Download/PeluangKu.
- Setelah kode siswa dimasukkan, muncul satu kartu peringatan: "Jangan hapus aplikasi ini sampai hasilmu dikirim ke guru." Tombol: **Mengerti**. Peringatan yang sama tercantum di panduan instalasi.
- Cadangan berjalan diam-diam setelah setiap pelajaran, tes, atau kuesioner, tanpa pesan yang mengganggu. Status kecil "Cadangan terakhir: 20 Nov, 08.15" ditampilkan di Profil & Pengaturan.
- Android 8–9: saat cadangan pertama, muncul penjelasan satu kalimat sebelum dialog izin sistem: "Izinkan menyimpan cadangan agar hasil belajarmu tidak hilang."

**Kirim hasil ke guru** (interview ronde 4 no. 6, FR-37):

- Layar penutup setelah posttest: judul "Terima kasih, kamu sudah selesai!", satu kalimat "Kirim hasilmu ke guru lewat WhatsApp atau Drive.", dan **satu tombol besar** "Kirim hasil ke guru". Tidak ada elemen lain.
- Setelah kembali dari menu Bagikan, muncul pertanyaan "Sudah terkirim?" dengan tombol **Sudah dikirim** dan **Kirim lagi**. Android tidak bisa memastikan file benar-benar terkirim, jadi siswa sendiri yang mengonfirmasi.
- **Pengingat**: selama belum dikonfirmasi, kartu berwarna `--rose` muncul di atas Peta Belajar setiap kali aplikasi dibuka: "Hasilmu belum dikirim ke guru." + tombol "Kirim sekarang". Kartu tidak menghalangi siswa memakai aplikasi.
- Pengingat ditampilkan di dalam aplikasi, bukan sebagai notifikasi sistem, sehingga tidak perlu izin notifikasi.

**Suara dan getar** (interview ronde 4 no. 5, FR-36):

- Hanya **bunyi objek**: koin/dadu dilempar (≤ 0,4 detik) dan mendarat (≤ 0,3 detik), volume pelan. Tanpa musik, suara tombol, atau bunyi benar/salah, agar tidak menambah extraneous load dan tidak menghakimi.
- **Getar** singkat (≈ 20 ms) saat dadu/koin mendarat.
- Pengaturan: dua sakelar terpisah, **Suara** dan **Getar**. Bawaan keduanya **mati**. Siswa menyalakannya sendiri, misalnya saat belajar di rumah.
- Mode cepat (10×, 100×, 1000×): satu bunyi di akhir, bukan per lemparan.
- Mengikuti mode senyap ponsel: jika ponsel senyap, bunyi tidak diputar.

## 8. Aksesibilitas

- Kontras teks ≥ 4,5:1. Target sentuh ≥ 48×48 dp.
- Semua scene 3D punya deskripsi teks untuk TalkBack ("Dadu mendarat. Muka atas: 4").
- Ukuran teks bisa diperbesar (100% / 115% / 130%) di Pengaturan.
- **Tema** (interview ronde 4, FR-35): siswa memilih sendiri **Terang / Gelap / Ikuti ponsel** di Pengaturan. Default "Ikuti ponsel". Pilihan langsung berlaku tanpa memulai ulang aplikasi. Scene 3D ikut memakai warna latar tema (`--surface-alt`).
- Di kelas, guru menyebut tombol dengan **nama dan letaknya** ("tombol Lanjut di bawah"), bukan warnanya, karena tema siswa bisa berbeda-beda.

## 9. Skala Usaha Mental (Paas) di Akhir Pelajaran

```text
Seberapa besar usahamu memahami pelajaran tadi?
 1   2   3   4   5   6   7   8   9
sangat              sangat
ringan               berat
```

Muncul sebagai satu baris tombol. Satu ketukan, tanpa layar tambahan.
