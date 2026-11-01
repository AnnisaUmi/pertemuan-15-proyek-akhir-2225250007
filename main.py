from pathlib import Path

from src.data_io import baca_data
from src.analisis import analisis_nilai
from src.validasi import validasi_nilai
from src.laporan import buat_laporan


def main():
    file_path = Path(__file__).parent / "data" / "nilai_contoh.txt"

    try:
        nilai = baca_data(file_path)

        if not all(validasi_nilai(angka) for angka in nilai):
            raise ValueError("Terdapat nilai di luar rentang 0–100.")

        statistik = analisis_nilai(nilai)
        laporan = buat_laporan(statistik)

        print(laporan)

        folder_output = Path(__file__).parent / "output"
        folder_output.mkdir(exist_ok=True)

        (folder_output / "laporan.txt").write_text(
            laporan,
            encoding="utf-8"
        )

        print("Laporan berhasil disimpan.")

    except (OSError, ValueError) as error:
        print(f"Terjadi kesalahan: {error}")


if __name__ == "__main__":
    main()