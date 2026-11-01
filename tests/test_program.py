import unittest

from src.analisis import analisis_nilai
from src.validasi import validasi_nilai


class TestAnalisisNilai(unittest.TestCase):

    def test_rata_rata(self):
        hasil = analisis_nilai([80, 75, 90])
        self.assertAlmostEqual(hasil["rata_rata"], 81.6666667, places=5)

    def test_data_kosong(self):
        hasil = analisis_nilai([])
        self.assertEqual(hasil["jumlah"], 0)
        self.assertEqual(hasil["rata_rata"], 0)

    def test_validasi_nilai(self):
        self.assertTrue(validasi_nilai(0))
        self.assertTrue(validasi_nilai(100))
        self.assertFalse(validasi_nilai(105))
        self.assertFalse(validasi_nilai(-1))


if __name__ == "__main__":
    unittest.main()