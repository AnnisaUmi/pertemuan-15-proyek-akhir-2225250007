def validasi_nilai(nilai):
    if not isinstance(nilai, (int, float)):
        return False

    return 0 <= nilai <= 100