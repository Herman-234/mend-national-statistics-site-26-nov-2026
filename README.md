# Statistika Nusantara — 38 Provinsi, 24 Indikator, 12 Tahun, 9 Kalkulator

[![make.fun](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/Herman-234/mend-national-statistics-site-26-nov-2026/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/Herman-234/mend-national-statistics-site-26-nov-2026/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539)

Situs statistik Indonesia yang berjalan sepenuhnya luring dari berkas statisnya sendiri — tanpa permintaan jaringan, tanpa pelacak, tanpa iklan. Dibuat untuk kompetisi make.fun [“Make the best national statistics site”](https://make.fun/bounty/best-national-statistics-site-20261126-0539).

## Sudut pandang: ketimpangan antar-provinsi

Rata-rata nasional menyembunyikan jurang yang lebar. Situs ini menaruh jurang itu di depan: IPM Papua Pegunungan 51,22 melawan DKI Jakarta 84,15; kepadatan DKI 16.076 jiwa/km² melawan Papua Selatan 4 jiwa/km²; kemiskinan 32% di Papua Pegunungan melawan 4% di Bali. Setiap halaman provinsi membandingkan angka daerahnya dengan rata-rata nasional, dan beranda membuka dengan tiga fakta yang mengejutkan.

## Isi situs

- **38 provinsi** — dari Aceh sampai Papua Pegunungan: penduduk, luas, kepadatan, IPM, harapan hidup, lama sekolah, pengangguran, kemiskinan, gini, PDRB per kapita, dan UMP 2025. Tabel bisa dicari, disaring per pulau, dan diurutkan per kolom; tiap provinsi punya halaman detail dengan perbandingan nasional.
- **24 indikator** — 12 indikator per provinsi dan 12 tren nasional, lengkap dengan provinsi tertinggi dan terendah tiap indikator.
- **Tren 12 tahun (2013–2024)** — delapan grafik SVG: IPM, kemiskinan, PDB per kapita, pengangguran, inflasi, pertumbuhan ekonomi, harapan hidup, dan lama sekolah.
- **9 kalkulator** — kepadatan penduduk, PDRB per kapita, laju pertumbuhan penduduk, rasio ketergantungan, jumlah penduduk miskin, inflasi kumulatif, UMP harian, proyeksi penduduk, dan perbandingan IPM dua provinsi.

## Menjalankan

```sh
node serve.ts        # lalu buka http://localhost:8080
```

Atau buka `app/index.html` langsung — situs ini berkas statis biasa tanpa build step. Semua grafik digambar dengan SVG/JS sendiri; tidak ada library dan tidak ada permintaan jaringan.

## Data

Angka ringkas dari publikasi Badan Pusat Statistik (BPS) 2024, dibulatkan untuk tampilan. Situs ini bukan publikasi resmi BPS; angka resmi terbaru ada di bps.go.id. Detail metodologi ada di halaman Tentang situs.

## Penyerahan (make.fun)

`main.ts` di root (Node 22, standard library only) menyalin `app/` dan `screenshots/` ke `/output` (atau `$MAKEFUN_OUTPUT_DIR`) dan menulis `/output/dossier.json` dengan `vendor/makefun-frontend.ts` dari kit, tanpa perubahan.

## Lisensi

MIT — lihat [LICENSE](LICENSE).
