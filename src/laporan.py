def buat_laporan(statistik):
    return (
        "LAPORAN ANALISIS NILAI\n"
        "======================\n"
        f"Jumlah data : {statistik['jumlah']}\n"
        f"Total nilai : {statistik['total']:.2f}\n"
        f"Rata-rata   : {statistik['rata_rata']:.2f}\n"
        f"Nilai min   : {statistik['minimum']}\n"
        f"Nilai maks  : {statistik['maksimum']}\n"
    )