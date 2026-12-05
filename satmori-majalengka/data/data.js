/**
 * ============================================================================
 * DATA TOURING — SATU-SATUNYA FILE YANG PERLU DIEDIT!
 * ============================================================================
 * Cara edit (tanpa database, langsung untuk GitHub Pages):
 *   1. Ubah teks di dalam tanda kutip "..." atau angka tanpa titik/koma ribuan.
 *   2. JANGAN hapus tanda koma (,) di akhir baris atau tanda kurung { } [ ].
 *   3. Format waktu: "HH:MM - HH:MM" (contoh: "06:00 - 07:30").
 *   4. Kategori kegiatan yang didukung:
 *      "Briefing" | "Riding" | "Istirahat" | "Istirahat/Makan" | "Explore" | "Menginap"
 *   5. Skema biaya RAB yang didukung:
 *      "Per Rider" | "Share Kamar"
 *   6. Total jarak, estimasi liter BBM (jarak / konsumsiBBM), subtotal, dana
 *      darurat, biaya per rider, dan total rombongan DIHITUNG OTOMATIS oleh aplikasi!
 *   7. Jika ingin tanggal kalender asli muncul di halaman Rundown, isi
 *      startDate dengan format "YYYY-MM-DD" (contoh: "2026-12-06"). Kosongkan ""
 *      untuk menampilkan "Hari 1", "Hari 2", dst.
 *   8. Jika menambah titik "maps" baru, isi "foto": "URL_GAMBAR" untuk
 *      menampilkan thumbnail foto di halaman Detail, atau "koordinat": "lat, lng"
 *      untuk peta Google Maps otomatis.
 * ============================================================================
 */

window.TOURING_DATA = {
  // ===== [EDIT 1] INFO TRIP & PROFIL RIDER =====
  "trip": {
    "judul": "Satmori Majalengka",
    "subjudul": "Saturday Morning Ride",
    "rider": "Yamaha XSR 155",
    "durasiLabel": "1 Day Trip",
    "motor": "Yamaha XSR 155",
    "startDate": "2026-12-12",
    "rangkumanRute": []
  },

  // ===== [EDIT 2] PARAMETER SIMULASI BIAYA & BBM =====
  "parameter": {
    "jumlahRider": 6,
    "kapasitasKamar": 1,
    "konsumsiBBM": 48,
    "hargaBBM": 15950,
    "danaDarurat": 0.1
  },

  // ===== [EDIT 3] RUNDOWN PERJALANAN PER HARI (TAMBAH/UBAH JADWAL DI SINI) =====
  "hari": [
    {
      "hari": 1,
      "judul": "Titik Kumpul → Destinasi → Pulang",
      "fase": "Berangkat",
      "kegiatan": [
        {
          "waktu": "05:00 - 06:00",
          "durasi": "1 jam",
          "aktivitas": "Kumpul, Briefing & Cek Motor",
          "lokasi": "SPBU Al-Masoem Cileunyi",
          "maps": "https://maps.app.goo.gl/XTc7tAsDMMjSL4Mv6",
          "kategori": "Briefing",
          "jarak": 0,
          "catatan": "Cek tekanan ban, rem, rantai, dan isi BBM full tank."
        },
        {
          "waktu": "06:00 - 09:00",
          "durasi": "Etape 1 (2 jam)",
          "aktivitas": "Riding Menuju Bendungan Jatigede",
          "lokasi": "Cadas Pangeran - Cikoneng - Wado",
          "maps": "https://maps.app.goo.gl/rooJc3uG4cBP63mU7",
          "kategori": "Riding",
          "jarak": 54,
          "catatan": "Riding pagi nikmati pemandangan alam Sumedang"
        },
        {
          "waktu": "09:00 - 09:30",
          "durasi": "30 menit",
          "aktivitas": "Foto-foto di Bendungan",
          "lokasi": "Bendungan Jatigede",
          "maps": "https://maps.app.goo.gl/uuW8RVbSp53wPJPw5",
          "kategori": "Explore",
          "jarak": 0,
          "catatan": "Foto-foto di Bendungan Jatigede"
        },
        {
          "waktu": "09:30 - 11:30",
          "durasi": "Etape 2 (2 jam)",
          "aktivitas": "Riding Pulang",
          "lokasi": "Cimanuk - Cilimus - Blubur Limbangan",
          "maps": "https://maps.app.goo.gl/zjFeS5JPjkJNH8Du7",
          "kategori": "Riding",
          "jarak": 61,
          "catatan": "Pulang dengan jalur 360"
        }
      ]
    }
  ],

  // ===== [EDIT 4] RENCANA ANGGARAN BIAYA (BBM GRUP A OTOMATIS DARI RUNDOWN) =====
  "rab": [
    {
      "kode": "A",
      "nama": "BBM Perjalanan",
      "ikon": "fuel",
      "auto": "bbm",
      "items": []
    },
    {
      "kode": "B",
      "nama": "Konsumsi (Makan, Ngopi & Kuliner)",
      "ikon": "coffee",
      "items": [
        {
          "kode": "B.1",
          "uraian": "Ngopi, Air Mineral & Makan Siang",
          "volume": 1,
          "satuan": "Hari",
          "harga": 50000,
          "skema": "Per Rider",
          "status": "Bayar di Lokasi",
          "keterangan": "Estimasi konsumsi selama perjalanan"
        }
      ]
    }
  ],

  // ===== [EDIT 5] CHECKLIST PERSIAPAN TOURING =====
  "checklist": [
    {
      "kategori": "Dokumen & Keuangan",
      "item": "SIM C, STNK asli aktif & e-KTP",
      "prioritas": "Wajib",
      "catatan": "Simpan di pouch tahan air / saku dalam jaket"
    },
    {
      "kategori": "Dokumen & Keuangan",
      "item": "Uang Tunai Pecahan Kecil",
      "prioritas": "Wajib",
      "catatan": "Penting untuk BBM, parkir, warung lokal & retribusi wisata"
    },
    {
      "kategori": "Kondisi Motor",
      "item": "Cek Kampas Rem Depan & Belakang + Minyak Rem",
      "prioritas": "Wajib",
      "catatan": "Krusial untuk jalur berkelok & turunan curam"
    },
    {
      "kategori": "Kondisi Motor",
      "item": "Cek Tekanan Ban, Rantai, Lampu & Klakson",
      "prioritas": "Wajib",
      "catatan": "Lumasi rantai sebelum berangkat"
    },
    {
      "kategori": "Riding Gear & Safety",
      "item": "Helm + Visor/Kacamata Clear & Dark",
      "prioritas": "Wajib",
      "catatan": "Visor bening membantu saat hujan atau berkabut"
    },
    {
      "kategori": "Riding Gear & Safety",
      "item": "Jas Hujan Setelan (Baju+Celana)",
      "prioritas": "Wajib",
      "catatan": "Hindari model ponco agar tidak tersangkut rantai"
    },
    {
      "kategori": "Tools & Darurat",
      "item": "Toolkit Standar & Obat Pribadi (Tolak Angin, Plester)",
      "prioritas": "Wajib",
      "catatan": "Simpan di tas motor untuk antisipasi darurat di jalan"
    },
    {
      "kategori": "Navigasi & Dokumentasi",
      "item": "Phone Holder + Powerbank & HP Full Baterai",
      "prioritas": "Disarankan",
      "catatan": "Untuk navigasi Google Maps & dokumentasi perjalanan"
    }
  ]
};
