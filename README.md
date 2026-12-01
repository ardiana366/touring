# Touring Yamaha XSR 155: Bandung – Jogja (4H/3M)

Halaman web mobile-first statis (tanpa database) untuk menampilkan **Rundown Perjalanan**, **RAB Touring**, dan **Checklist Persiapan**, siap di-hosting langsung di **GitHub Pages** (`github.io`).

## Cara Edit Data (Tanpa Database)

Seluruh data tersimpan di **1 file saja**: [`data/data.js`](data/data.js).
Buka file tersebut (bisa langsung edit dari GitHub web dengan klik ikon pensil) dan cari bagian bertanda `[EDIT]`:

- **`[EDIT 1]` Info Trip & Profil Rider**: judul, nama rider, tanggal mulai (`startDate`), dan ringkasan rute.
- **`[EDIT 2]` Parameter Simulasi Biaya & BBM**: jumlah rider/motor, kapasitas kamar, konsumsi BBM (km/L), harga BBM, dan persentase dana darurat.
- **`[EDIT 3]` Rundown Perjalanan per Hari**: jam, durasi, aktivitas, lokasi, link Google Maps, kategori, jarak (km), dan catatan riding.
- **`[EDIT 4]` Rencana Anggaran Biaya (RAB)**: item pengeluaran grup B–F (grup A BBM otomatis dihitung dari total jarak rundown).
- **`[EDIT 5]` Checklist Persiapan**: item perlengkapan & kondisi motor.

> Semua total jarak, liter BBM, subtotal, dana darurat, biaya per rider, dan total rombongan **dihitung otomatis** oleh aplikasi.

## Cara Deploy ke GitHub Pages (`github.io`)

1. Buat repository baru di GitHub (misalnya `touring-jogja`).
2. Upload semua file (`index.html`, folder `assets/`, folder `data/`, dan `README.md`) ke branch `main`.
3. Buka **Settings → Pages → Build and deployment**.
4. Pilih **Deploy from a branch**, pilih branch **`main`** dan folder **`/ (root)`**, lalu klik **Save**.
5. Tunggu 1–2 menit, halaman siap diakses di `https://<username>.github.io/touring-jogja/`.

## Preview Lokal

Buka di browser melalui XAMPP: `http://localhost/touring/` (atau klik ganda `index.html` langsung di browser).
