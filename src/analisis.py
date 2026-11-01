def analisis_nilai(nilai):
    if not nilai:
        return {
            "jumlah": 0,
            "total": 0,
            "rata_rata": 0,
            "minimum": None,
            "maksimum": None,
        }

    return {
        "jumlah": len(nilai),
        "total": sum(nilai),
        "rata_rata": sum(nilai) / len(nilai),
        "minimum": min(nilai),
        "maksimum": max(nilai),
    }