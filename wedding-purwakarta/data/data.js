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
    "judul": "Touring Wedding Purwakarta",
    "subjudul": "Cimahi – Plered – Subang – Lembang (1H)",
    "rider": "Campuran",
    "durasiLabel": "1 Day to Pwk",
    "motor": "Campuran",
    "startDate": "2026-12-06",
    "rangkumanRute": [
    ]
  },

  // ===== [EDIT 2] PARAMETER SIMULASI BIAYA & BBM =====
  "parameter": {
    "jumlahRider": 2,
    "kapasitasKamar": 1,
    "konsumsiBBM": 48,
    "hargaBBM": 15950,
    "danaDarurat": 0.5
  },

  // ===== [EDIT 3] RUNDOWN PERJALANAN PER HARI (TAMBAH/UBAH JADWAL DI SINI) =====
  "hari": [
    {
      "hari": 1,
      "judul": "Cimahi → Plered → Subang → Lembang",
      "fase": "1 Day Trip (PP)",
      "kegiatan": [
        {
          "waktu": "06:00 - 07:00",
          "durasi": "1 jam",
          "aktivitas": "Kumpul, Briefing & Cek Motor",
          "lokasi": "Kantor Cipunagara",
          "maps": "https://maps.app.goo.gl/2SRFxMTu4tjjYEyL9",
          "kategori": "Briefing",
          "jarak": 0,
          "catatan": "Cek tekanan ban, rem & jas hujan."
        },
        {
          "waktu": "07:00 - 09:00",
          "durasi": "Etape 1 (2 jam)",
          "aktivitas": "Riding Cimahi -> Plered (Purwakarta)",
          "lokasi": "Cimahi - Padalarang - Cikalongwetan - Plered, Purwakarta",
          "maps": "",
          "kategori": "Riding",
          "jarak": 58,
          "catatan": "Start tepat jam 06:00 agar udara masih segar dan jalur Padalarang–Cikalongwetan lancar; waspada kendaraan besar di jalur utama."
        },
        {
          "waktu": "09:00 - 10:30",
          "durasi": "Hajatan (1,5 jam)",
          "aktivitas": "Istirahat & Sarapan Ringan Area Plered",
          "lokasi": "UPTD PENGEMBANGAN SENTRA KERAMIK (LITBANG)",
          "maps": "https://maps.app.goo.gl/7VcVfuL35FykuvL2A",
          "kategori": "Istirahat/Makan",
          "jarak": 0,
          "catatan": "Sarapan ringan, rapikan pakaian acara & isi tenaga"
        },
        {
          "waktu": "10:30 - 11:30",
          "durasi": "Etape 2 (1 jam)",
          "aktivitas": "Riding Purwakarta - Sawit",
          "lokasi": "Plered - Sawacibitung - Paratag",
          "maps": "",
          "koordinat": "",
          "kategori": "Riding",
          "jarak": 37,
          "catatan": "Riding ke Persawitan"
        },
        {
          "waktu": "11:30 - 12:00",
          "durasi": "Explore (30 mnt)",
          "aktivitas": "Explore Area Sawit",
          "lokasi": "Serangpanjang",
          "maps": "https://maps.app.goo.gl/n5zomTrV5XPpvjy76",
          "kategori": "Explore",
          "jarak": 0,
          "catatan": "Spot utama kebun Sawit di Serangpanjang. Siapkan kamera & motor diparkir dengan rapi."
        },
        {
          "waktu": "12:00 - 12:40",
          "durasi": "Etape 3 (40 mnt)",
          "aktivitas": "Riding ke Lembang",
          "lokasi": "Cicadas Subang - Ciater - Lembang",
          "maps": "",
          "koordinat": "",
          "kategori": "Riding",
          "jarak": 21,
          "catatan": "Jalur berkelok asri via Wanayasa menuju Subang. Nikmati udara pegunungan & jaga jarak aman rombongan."
        },
        {
          "waktu": "12:40 - 15:00",
          "durasi": "Istirahat (2 jam 20 mnt)",
          "aktivitas": "Ishoma",
          "lokasi": "Warung Kopi Gunung",
          "maps": "https://maps.app.goo.gl/3VNcJCoR3bYTvj1b7",
          "kategori": "Istirahat",
          "jarak": 0,
          "catatan": "Ngopi dulu, sholat, ngadem"
        },
        {
          "waktu": "15:00 - 15:40",
          "durasi": "Riding (40 mnt)",
          "aktivitas": "Riding ke Cipu",
          "lokasi": "Kantor Cipunagara",
          "maps": "",
          "kategori": "Riding",
          "jarak": 19,
          "catatan": "Menuju titik akhir."
        },
      ]
    }
  ],

  // ===== [EDIT 4] RENCANA ANGGARAN BIAYA (BBM GRUP A OTOMATIS DARI RUNDOWN) =====
  "rab": [
    {
      "kode": "A",
      "nama": "BBM Perjalanan (PP Cimahi - Plered - Subang - Lembang)",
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
          "kode": "C.2",
          "uraian": "Ngopi, Air Mineral & Camilan Rest Stop (Cijengkol & Lembang)",
          "volume": 1,
          "satuan": "Hari",
          "harga": 35000,
          "skema": "Per Rider",
          "status": "Bayar di Lokasi",
          "keterangan": "Rehidrasi & ngopi santai saat mampir di Lembang"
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
      "catatan": "Penting untuk BBM, parkir lokasi acara Plered, warung Cijengkol & Lembang"
    },
    {
      "kategori": "Kondisi Motor",
      "item": "Cek Kampas Rem Depan & Belakang + Minyak Rem",
      "prioritas": "Wajib",
      "catatan": "Krusial untuk jalur berkelok Wanayasa dan turunan curam Lembang–Cimahi"
    },
    {
      "kategori": "Kondisi Motor",
      "item": "Cek Tekanan Ban, Rantai, Lampu & Klakson",
      "prioritas": "Wajib",
      "catatan": "Lumasi rantai sebelum start jam 06:00 pagi"
    },
    {
      "kategori": "Riding Gear & Safety",
      "item": "Helm + Visor/Kacamata Clear & Dark",
      "prioritas": "Wajib",
      "catatan": "Visor bening sangat membantu saat berkabut/hujan sore di Ciater & Lembang"
    },
    {
      "kategori": "Riding Gear & Safety",
      "item": "Jaket Riding & Sarung Tangan + Pakaian Acara Rapi",
      "prioritas": "Wajib",
      "catatan": "Siapkan pakaian rapi untuk acara wedding di UPTD Sentra Keramik Plered"
    },
    {
      "kategori": "Riding Gear & Safety",
      "item": "Jas Hujan Setelan (Baju+Celana)",
      "prioritas": "Wajib",
      "catatan": "Antisipasi hujan sore di jalur Subang – Ciater – Lembang"
    },
    {
      "kategori": "Tools & Darurat",
      "item": "Toolkit Standar & Obat Pribadi (Tolak Angin, Plester)",
      "prioritas": "Wajib",
      "catatan": "Simpan di tas motor untuk antisipasi darurat di jalan"
    },
    {
      "kategori": "Navigasi & Dokumentasi",
      "item": "Phone Holder + Powerbank & Kamera/HP Full Baterai",
      "prioritas": "Disarankan",
      "catatan": "Untuk navigasi Cimahi–Plered–Cijengkol–Lembang dan dokumentasi"
    }
  ]
};
