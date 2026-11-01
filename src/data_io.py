from pathlib import Path


def baca_data(file_path):
    path = Path(file_path)

    with path.open("r", encoding="utf-8") as file:
        return [float(baris.strip()) for baris in file if baris.strip()]