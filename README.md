# KilatKita (Tahap 1)

Marketplace digital + reseller. HTML5, CSS3, JavaScript vanilla. Berjalan tanpa backend memakai data demo.

## Struktur
```
KilatKita/
├── index.html                  Beranda
├── pages/catalog.html          Katalog + pencarian
├── pages/product.html          Detail produk (?id=...)
└── assets/
    ├── css/style.css, responsive.css
    ├── js/config.js            Konfigurasi terpusat (data, tema, banner)
    ├── js/storage.js           Penyimpanan lokal
    ├── js/services.js          Ikon SVG
    ├── js/products.js          Katalog dari config
    ├── js/navigation.js        Header dan navigasi bawah
    ├── js/app.js               Logika halaman
    ├── images/logo.svg, favicon.svg
    ├── icons/, banners/        Untuk aset kustom
```

## Pasang di SPCK
1. Salin folder KilatKita ke penyimpanan HP.
2. Buka folder di SPCK, buka `index.html`, tekan Run/Preview.

## Pasang di GitHub Pages
1. Buat repository, unggah seluruh isi folder (index.html di root).
2. Settings, Pages, Source: branch `main`, folder `/ (root)`.
3. Buka `https://USERNAME.github.io/NAMA-REPO/`.

Semua path relatif, jadi folder bisa dipindah ke domain sendiri tanpa ubah kode.

## Ubah konten
Edit `assets/js/config.js`: nama, logo, tema, banner, layanan, kategori, produk, harga tampilan.

## Status fitur
Berfungsi: beranda, carousel banner, layanan, produk populer/rekomendasi, promo, katalog, pencarian, filter kategori, detail produk, validasi form, modal, toast, skeleton, empty state, notifikasi demo, tema dari config.
Demo: saldo (Rp 250.000 bukan uang sungguhan), harga produk (contoh), notifikasi.
Belum aktif (tahap berikutnya, tombol menampilkan toast jelas): Top up/Transfer/Riwayat saldo, Pesanan, Dompet, Profil, pendaftaran reseller (Tahap 4); panel admin dan upload gambar (Tahap 2-3); checkout, pembayaran, distributor, login (Tahap 5, butuh backend).

Catatan: `localStorage` hanya menyimpan data di browser/perangkat ini. Untuk data permanen dan dibagikan antar pengguna, perlu backend dan storage server.
