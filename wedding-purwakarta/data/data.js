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
    "rangkumanRute": []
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
          "aktivitas": "Tikum 1",
          "lokasi": "Kantor Cipunagara",
          "maps": "https://maps.app.goo.gl/2SRFxMTu4tjjYEyL9",
          "kategori": "Briefing",
          "jarak": 0,
          "catatan": "Cek tekanan ban, rem & jas hujan."
        },
        {
          "waktu": "07:00 - 07:30",
          "durasi": "30 menit",
          "aktivitas": "Riding ke Tikum 2",
          "lokasi": "Tikum 1 ke Tikum 2",
          "maps": "",
          "kategori": "Riding",
          "jarak": 22,
          "catatan": ""
        },
        {
          "waktu": "07:30 - 07:15",
          "durasi": "15 menit",
          "aktivitas": "Tikum 2",
          "lokasi": "Shell KBP",
          "maps": "https://maps.app.goo.gl/jmJg5L6LJt5TRfWKA",
          "kategori": "Briefing",
          "jarak": 0,
          "catatan": ""
        },
        {
          "waktu": "07:15 - 09:00",
          "durasi": "Etape 1 (1 jam 45 menit)",
          "aktivitas": "Riding KBP -> Plered (Purwakarta)",
          "lokasi": "Cikalongwetan - Plered, Purwakarta",
          "maps": "",
          "kategori": "Riding",
          "jarak": 39,
          "catatan": "Start tepat pagi agar udara masih segar dan jalur Padalarang–Cikalongwetan lancar; waspada kendaraan besar di jalur utama."
        },
        {
          "waktu": "09:00 - 10:30",
          "durasi": "Hajatan (1,5 jam)",
          "aktivitas": "Tim Kondangan di Plered",
          "lokasi": "UPTD PENGEMBANGAN SENTRA KERAMIK (LITBANG)",
          "maps": "https://maps.app.goo.gl/7VcVfuL35FykuvL2A",
          "kategori": "Istirahat/Makan",
          "jarak": 0,
          "catatan": "Sarapan ringan, rapikan pakaian acara & isi tenaga"
        },
        {
          "waktu": "09:00 - 10:30",
          "durasi": "Istirahat (1,5 jam)",
          "aktivitas": "Tim Sate Maranggi di Plered",
          "lokasi": "Sate Maranggi Saung Nyumput",
          "maps": "https://maps.app.goo.gl/xwAo8NEbX3duX7SY7",
          "kategori": "Istirahat/Makan",
          "jarak": 0,
          "catatan": "Makan Sate Maranggi Khas Purwakarta"
        },
        {
          "waktu": "10:30 - 11:30",
          "durasi": "Etape 2 (1 jam)",
          "aktivitas": "Riding Purwakarta - Sawit",
          "lokasi": "Plered - Sawacibitung - Paratag",
          "maps": "",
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
          "catatan": "Ngopi dulu, sholat, ngadem dan Farewell"
        }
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
          "kode": "B.1",
          "uraian": "Ngopi, Air Mineral & Camilan Rest Stop (Cijengkol & Lembang)",
          "volume": 1,
          "satuan": "Hari",
          "harga": 35000,
          "skema": "Per Rider",
          "status": "Bayar di Lokasi",
          "keterangan": "Rehidrasi & ngopi santai saat mampir di Lembang"
        },
        {
          "kode": "B.2",
          "uraian": "Makan di Sate Maranggi",
          "volume": 1,
          "satuan": "Paket",
          "harga": 50000,
          "skema": "Per Rider",
          "status": "Bayar di Lokasi",
          "keterangan": "Opsi yang mau makan di Sate Maranggi"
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
