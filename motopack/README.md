# MotoPack — Interactive Motorcycle Touring Packing Planner

**MotoPack** adalah aplikasi web statis *mobile-first* dan *offline-first* (PWA) untuk merencanakan packing touring motor secara visual menggunakan ilustrasi motor adventure tampak atas (SVG interaktif).

Seluruh data tersimpan secara lokal di browser menggunakan `localStorage` tanpa backend, database, login, atau dependensi CDN saat runtime.

## Fitur Utama

- **Visualisasi Motor Interaktif (SVG Tampak Atas)**: 7 posisi bagasi terpisah (*Tangki, Depan Kiri/Kanan, Belakang Kiri/Kanan, Jok Belakang, Rak Belakang*) dengan bentuk SVG berbeda untuk *Tank Bag*, *Soft Sidebag*, *Hardcase Side*, *Dry Bag*, *Duffel Bag*, dan *Top Box*.
- **Indikator Status & Progres**: Kombinasi warna dan angka (`packed/total`) untuk slot kosong, tas tanpa item, belum packing, sebagian, selesai, dan tas terpilih.
- **Tumpukan Jok Belakang (`rear_seat`)**: Dukungan multi-lapis independen (Lapis 1, Lapis 2, dst.), diagram samping tumpukan, urutan naik/turun, dan progres gabungan.
- **Manajemen Grup & Checklist Lengkap**: Grup kustom opsional (buat, ganti nama, urutkan, lipat/buka, pindah antar tas, tandai semua, hapus aman), item dengan qty, status wajib (*essential*), berat opsional (gram), catatan, tambah cepat multiline, dan drag-and-drop sentuh (SortableJS) beserta alternatif tombol.
- **Checklist Global**: Filter (*Semua, Belum Packing, Sudah Packing, Barang Wajib, Belum Dialokasikan*), pengelompokan (*Per Tas, Per Grup, Tanpa Grup*), dan pengurutan (*Kustom, Alfabetis, Status, Prioritas*).
- **Find My Gear (Pencarian Global)**: Cari barang tanpa mengingat tasnya; hasil langsung mengarahkan ke tab Motor, menyorot tas/lapisan, membuka grup, menggulir ke item, dan memberi sorotan sementara.
- **Multi-Trip & Template**: Buat, edit, aktifkan, duplikasi (dengan ID independen baru), arsipkan, reset status packing, dan hapus trip.
- **Backup & Restore JSON**: Ekspor seluruh data atau satu trip (`motopack-backup-YYYY-MM-DD.json`), validasi ketat sebelum impor, preview, serta mode *Gabungkan* atau *Ganti Semua*.
- **Pelacakan Berat Opsional**: Kalkulasi berat diketahui total, sisi kiri, sisi kanan, dan tengah dengan label parsial yang jujur jika ada data berat kosong.
- **Progressive Web App (PWA)**: Dapat dipasang di perangkat dan digunakan offline setelah kunjungan pertama, dengan notifikasi pembaruan *Service Worker*.
- **Tema Gelap, Terang & Sistem**: Desain *Adventure Tactical* gelap secara default.
- **Integrasi Daftar Touring**: Tab **Checklist** pada halaman trip (`bandung-jogja/`, `satmori-majalengka/`, `wedding-purwakarta/`) mengarah ke `../motopack/index.html?from=<slug>` dan menampilkan tombol kembali `← Trip`.

## Struktur Proyek

```text
motopack/
├── index.html
├── manifest.json
├── sw.js
├── README.md
├── .nojekyll
├── assets/
│   ├── motorcycle/motorcycle-top.svg
│   ├── luggage/{tankbag,sidebag,hardcase-side,drybag,duffelbag,topbox}.svg
│   ├── icons/{icon.svg,icon-maskable.svg,icon-192.png,icon-512.png,icon-maskable-512.png}
│   └── vendor/{lucide.min.js,sortable.min.js}
├── css/
│   ├── variables.css
│   ├── base.css
│   ├── layout.css
│   ├── components.css
│   ├── motorcycle.css
│   └── responsive.css
└── js/
    ├── app.js
    ├── state.js
    ├── storage.js
    ├── router.js
    ├── icons.js
    ├── motorcycle.js
    ├── bags.js
    ├── groups.js
    ├── checklist.js
    ├── trips.js
    ├── search.js
    ├── progress.js
    ├── sampleData.js
    ├── backup.js
    ├── settings.js
    ├── pwa.js
    └── utils.js
```

## Pengembangan Lokal

Jangan membuka `index.html` langsung lewat `file://` karena ES Modules dan Service Worker membutuhkan HTTP server.

Jalankan server statis lokal dari root repositori:

```bash
python3 -m http.server 8099
```

Lalu buka:
- MotoPack: `http://127.0.0.1:8099/motopack/`
- Portal Touring: `http://127.0.0.1:8099/`

## Deployment ke GitHub Pages

1. Push folder `motopack/` (beserta file `.nojekyll`) ke branch publikasi (`main`).
2. Buka **Settings → Pages → Build and deployment → Deploy from a branch (`main` / `/ (root)`)**.
3. Semua path di `index.html`, `manifest.json`, `sw.js`, dan modul JS menggunakan path relatif (`./...`) sehingga langsung berjalan di subpath seperti `https://<username>.github.io/<repo>/motopack/`.

## Backup dan Restore Data

1. Buka tab **Pengaturan**.
2. Pilih **Ekspor Semua Data (JSON)** untuk menyimpan cadangan ke perangkat.
3. Untuk memulihkan atau memindahkan data ke perangkat lain, pilih **Impor File Backup (JSON)**, tinjau preview jumlah trip/tas/item, lalu pilih **Gabungkan** atau **Ganti semua data**.

## Keterbatasan yang Diketahui

- Data disimpan lokal pada `localStorage` di browser perangkat saat ini (key: `motopack.app.v1`) dan **tidak** tersinkronisasi otomatis antar perangkat atau browser.
- Perhitungan berat hanya menjumlahkan nilai berat yang diisi pengguna dan **bukan** validasi batas beban fisik atau keamanan pengikatan bagasi pada sepeda motor.
- Volume kapasitas (liter) tidak dihitung atau diestimasi otomatis dari jumlah/berat barang.
