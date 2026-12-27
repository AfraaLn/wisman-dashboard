# Kunjungan Wisatawan Mancanegara ke Indonesia

## Tujuan Dashboard

Wisatawan mancanegara masuk ke Indonesia melalui jalur udara, laut, dan darat. Jumlahnya berbeda di setiap pintu masuk dan berubah setiap bulan. Pada 2025 tercatat 15.386.646 kunjungan, naik 10,8% dari 2024, dan hampir setengahnya masuk melalui Ngurah Rai.

Dashboard ini dibuat untuk menampilkan informasi tersebut dalam bentuk grafik yang mudah dipahami. Melalui dashboard ini, pengguna dapat mengetahui:

1. Perubahan jumlah kunjungan setiap bulan dari Januari 2024 sampai Oktober 2026.
2. Pintu masuk dengan kunjungan terbanyak.
3. Porsi kunjungan melalui jalur udara, laut, dan darat.
4. Bulan ramai dan sepi pada setiap jalur.

## Sumber dan Deskripsi Dataset

- Nama dataset: Jumlah Kunjungan Wisatawan Mancanegara per Bulan ke Indonesia Menurut Pintu Masuk, 2008 - sekarang
- Penerbit: Badan Pusat Statistik (BPS)
- Sumber: [Tabel statistik BPS](https://www.bps.go.id/id/statistics-table/2/MTE1MCMy/jumlah-kunjungan-wisatawan-mancanegara-per-bulan-ke-indonesia-menurut-pintu-masuk--2017---sekarang.html)
- Data yang digunakan: tahun 2024, 2025, dan 2026
- Satuan: kunjungan

Setiap tahun disimpan dalam satu file CSV di folder `data`. Isinya 29 baris pintu masuk yang terbagi menjadi 16 baris jalur udara, 7 baris jalur laut, dan 6 baris jalur darat, dengan jumlah kunjungan dari Januari sampai Desember.

Beberapa hal yang perlu diperhatikan saat membaca data:

- Data 2026 tersedia sampai Oktober. Perbandingan 2026 dengan 2025 hanya menghitung Januari sampai Oktober.
- Baris "Pintu Udara Lainnya", "Pintu Laut Lainnya", dan "Pintu Darat Lainnya" merupakan gabungan beberapa pintu masuk, sehingga tidak dimasukkan ke dalam peringkat.
- Total tahunan dihitung dari penjumlahan data bulanan. Pada 2024, hasilnya berbeda 41 kunjungan dari kolom Tahunan BPS untuk jalur laut dan darat, tetapi total keseluruhannya sama.

## Penjelasan Visualisasi

### 1. Line Chart: Kunjungan per Bulan

Grafik garis ini menunjukkan perubahan jumlah kunjungan setiap bulan. Tahun yang dipilih ditampilkan dengan garis tebal, sedangkan dua tahun lainnya menjadi pembanding. Menu "Pintu masuk" dapat digunakan untuk melihat satu jalur atau satu pintu masuk saja. Jika titik bulan diklik, akan muncul jumlah kunjungan dan perubahannya.

### 2. Pie Chart: Porsi Jalur Masuk

Grafik lingkaran ini menunjukkan porsi kunjungan melalui jalur udara, laut, dan darat. Pada 2025, jalur udara mencakup 70,3% kunjungan. Jika salah satu bagian diklik, akan muncul daftar pintu masuk pada jalur tersebut.

### 3. Bar Chart: Delapan Pintu Masuk Terbesar

Grafik batang ini membandingkan jumlah kunjungan pada delapan pintu masuk teratas. Warna batang menunjukkan jalurnya. Jika batang diklik, akan muncul jumlah kunjungan, peringkat, dan bulan teramai pintu masuk tersebut.

### 4. Radar Chart: Pola Ramai Tiap Jalur

Grafik radar ini membandingkan bulan ramai dan sepi pada ketiga jalur. Nilai 100 berarti sama dengan rata-rata bulanan jalur tersebut. Titik di luar garis 100 menunjukkan bulan yang lebih ramai dari rata-rata. Pada 2025, jalur udara paling ramai pada Agustus, sedangkan jalur laut dan darat pada Desember.

Semua grafik berubah sesuai tahun yang dipilih.

## Tampilan Dashboard

### Desktop

![Dashboard di desktop](screenshots/desktop.png)

### Smartphone

<img src="screenshots/smartphone.png" width="320" alt="Dashboard di smartphone">

## Link Deployment

Dashboard dapat diakses melalui: (isi dengan link Vercel setelah deploy)
