# Templat Soal Latihan — PeluangKu EmpirisTeoretis

> Untuk pemilik produk. Soal latihan Modul 0–5 disusun oleh pemilik produk (interview ronde 5 no. 6). Templat ini hanya berisi **kolom yang dibutuhkan aplikasi**, bukan contoh soal. Kolom bertanda * wajib diisi. Kolom lain boleh dikosongkan dan akan ditanyakan saat soal dimasukkan.

## Cara mengisi

Salin blok di bawah untuk setiap soal. Soal boleh ditulis di Word, Google Docs, atau langsung di file ini. Claude akan memindahkan isinya ke format aplikasi (`content/*.json`, lihat [api.md §3](api.md)), memeriksa kunci jawabannya, dan melaporkan temuan **tanpa mengubah soal**.

Pedoman dari wawancara siswa dan desain:

- Kalimat soal pendek, ≤ 15 kata per kalimat. Soal level awal ≤ 4 kalimat (FR-12, EL01, EL05).
- Soal disusun dari mudah ke sulit: satu koin → satu dadu → banyak percobaan → dua benda → soal cerita (FR-9, IL04).
- Petunjuk tidak langsung memberi jawaban (FR-21, GL03).
- **Soal latihan harus berbeda dari soal tes** (set 1, set 2, pilihan ganda), termasuk versi yang hanya diganti angkanya. Konteks sejenis (undian, dadu, kantong bola) boleh, asalkan situasi dan pertanyaannya berbeda (interview ronde 5 no. 7).

---

## Blok soal

```
Modul*            : (0 / 1 / 2 / 3 / 4 / 5)
Nomor urut*       : (1, 2, 3, ...)
Tingkat kesulitan*: (1 = mudah ... 5 = sulit)
Indikator literasi*: (Reasoning / Formulating / Employing / Interpreting)
Jenis peluang     : (empiris / teoretis / keduanya / tidak ada)
Konteks           : (misalnya permainan, sekolah, sehari-hari)

Bentuk soal*      : (isian pecahan / pilihan ganda / empiris-atau-teoretis /
                     tandai diketahui-ditanya / ketuk ruang sampel / susun kepingan)

Teks soal*        :

Jawaban benar*    : (untuk isian pecahan tulis misalnya 6/200; untuk pilihan ganda tulis hurufnya)
Bentuk jawaban    : (pecahan / desimal / persen; bawaan pecahan)

Pilihan jawaban   : (khusus pilihan ganda)
  A.
  B.
  C.
  D.

Jawaban salah yang sering muncul (minimal 1)*:
  - Jawaban:            Penyebab kesalahan:
  - Jawaban:            Penyebab kesalahan:

Petunjuk 1 (pertanyaan pemantik)*        :
Petunjuk 2 (menunjuk bagian yang dicek)* :
Petunjuk 3 (contoh sejenis)*             :

Khusus soal "tandai diketahui-ditanya":
  Bagian yang termasuk "Diketahui":
  Bagian yang termasuk "Ditanya"  :

Khusus "susun kepingan" (Jelaskan ke Teman, 3–4 kepingan, ≤ 8 kata):
  Urutan benar: 1)            2)            3)            4)

Pertanyaan lanjutan (menafsirkan hasil, opsional):
  Teks:                       Jawaban:
```

## Contoh kolom "penyebab kesalahan"

Kode berikut membantu aplikasi memberi umpan balik yang tepat (FR-22, IL05). Boleh ditulis dengan kata-kata sendiri, nanti dipetakan oleh Claude.

| Penyebab | Kode di aplikasi |
|----------|------------------|
| Pembilang dan penyebut tertukar | `TERBALIK` |
| Salah menghitung semua kemungkinan / total percobaan, n(S) | `NS_SALAH` |
| Salah menghitung kejadian yang ditanya, n(A) | `NA_SALAH` |
| Memakai peluang teoretis untuk data percobaan, atau sebaliknya | `JENIS_TERTUKAR` |
| Menghitung kejadian kebalikannya | `PAKAI_KOMPLEMEN` |
| Menganggap (1,2) dan (2,1) sama pada dua dadu | `URUTAN_DIABAIKAN` |

Hasil < 0 atau > 1 tidak perlu ditulis karena aplikasi sudah memeriksanya otomatis (FR-23).
