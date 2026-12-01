# Daftar Touring (GitHub Pages)

Portal mobile-first statis (tanpa database) untuk menampilkan daftar perjalanan touring beserta **Rundown**, **RAB**, dan **Checklist Persiapan**.

## Struktur Folder

- `index.html` — **Menu Utama** (pilihan daftar perjalanan touring).
- `bandung-jogja/` — Subdirektori perjalanan **Touring Bandung – Jogja (4H/3M)**:
  - `bandung-jogja/data/data.js` — Satu-satunya file data yang perlu diedit untuk trip ini.
  - `bandung-jogja/assets/` — CSS & logika kalkulasi otomatis.

## Cara Menambah Trip Baru

1. Duplikasi folder `bandung-jogja/` menjadi nama rute baru (misal: `bandung-pangandaran/`).
2. Edit `bandung-pangandaran/data/data.js` sesuai jadwal & biaya baru.
3. Buka `index.html` di folder utama, cari bagian `// [EDIT] DAFTAR MENU TOURING`, lalu tambahkan entri baru ke array `TOURING_MENU`.

## GitHub Pages

Aktifkan GitHub Pages di **Settings → Pages → Deploy from a branch (`main` / `/ (root)`)**:
- Menu Utama: `https://ardiana366.github.io/touring/`
- Bandung – Jogja: `https://ardiana366.github.io/touring/bandung-jogja/`
