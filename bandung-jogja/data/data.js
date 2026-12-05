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
    "judul": "Touring Jogja",
    "subjudul": "Bandung – Jogja (4H/3M)",
    "rider": "Yamaha XSR 155",
    "durasiLabel": "4D / 3N",
    "motor": "Yamaha XSR 155",
    "startDate": "2026-12-24",
    "rangkumanRute": [
      ""
    ]
  },

  // ===== [EDIT 2] PARAMETER SIMULASI BIAYA & BBM =====
  "parameter": {
    "jumlahRider": 2,
    "kapasitasKamar": 2,
    "konsumsiBBM": 48,
    "hargaBBM": 15950,
    "danaDarurat": 0.1
  },

  // ===== [EDIT 3] RUNDOWN PERJALANAN PER HARI (TAMBAH/UBAH JADWAL DI SINI) =====
  "hari": [
    {
      "hari": 1,
      "judul": "Bandung → Wonosobo → Sleman",
      "fase": "Berangkat",
      "kegiatan": [
        {
          "waktu": "04:30 - 05:00",
          "durasi": "30 mnt",
          "aktivitas": "Persiapan, Briefing & Cek Motor",
          "lokasi": "Titik Kumpul SPBU Al-Masoem Cileunyi",
          "maps": "https://maps.app.goo.gl/T5hoghU68wYHoonj6",
          "foto": "https://maps.google.com/maps/api/staticmap?center=-6.9460716%2C107.7423628&zoom=12&size=900x900&language=en&sensor=false&key=AIzaSyBoYjeRtfVI0Jd8Q_9mnflo9i4sOYpShB0&signature=5dkiVsvmpevY2bqxzewxucTp6jA",
          "koordinat": "-6.9460716, 107.7423628",
          "kategori": "Briefing",
          "jarak": 0,
          "catatan": "Cek tekanan ban, rantai, dan isi BBM Pertamax full tank."
        },
        {
          "waktu": "05:00 - 06:30",
          "durasi": "Etape 1 (1,5 jam)",
          "aktivitas": "Riding Bandung -> Tasikmalaya",
          "lokasi": "Cileunyi - Nagreg - Limbangan - Malangbong - Gentong",
          "maps": "",
          "kategori": "Riding",
          "jarak": 62,
          "catatan": "Jalur pegunungan manfaatkan start pagi agar lolos macet Limbangan & Gentong."
        },
        {
          "waktu": "06:30 - 06:50",
          "durasi": "Rest (20 mnt)",
          "aktivitas": "Istirahat 1",
          "lokasi": "SPBU Gentong",
          "maps": "https://maps.app.goo.gl/vgaftk9TPv9SQ98f9",
          "foto": "https://maps.google.com/maps/api/staticmap?center=-7.1200416%2C108.1321692&zoom=17&size=900x900&language=en&sensor=false&key=AIzaSyBoYjeRtfVI0Jd8Q_9mnflo9i4sOYpShB0&signature=kTwowHpcw-6vPvDuIFxcjtMTj8I",
          "koordinat": "-7.1200416, 108.1321692",
          "kategori": "Istirahat",
          "jarak": 0,
          "catatan": "Peregangan bahu & punggung, cek ikatan sidebag/tailbag."
        },
        {
          "waktu": "06:50 - 08:20",
          "durasi": "Etape 2 (1,5 jam)",
          "aktivitas": "Riding Tasikmalaya -> Banjar",
          "lokasi": "Tasikmalaya - Ciamis - Banjar",
          "maps": "",
          "kategori": "Riding",
          "jarak": 72,
          "catatan": "Lanjut gas lagi sampai perbatasan Jawa Barat - Jawa Tengah"
        },
        {
          "waktu": "08:20 - 08:50",
          "durasi": "Rest (30 mnt)",
          "aktivitas": "Istirahat 2, Sarapan Bubur",
          "lokasi": "SPBU Panulisan (Perbatasan Jabar - Jateng)",
          "maps": "https://maps.app.goo.gl/fre69HnkZ2bcw5Jk8",
          "foto": "https://maps.google.com/maps/api/staticmap?center=-7.2733712%2C108.2213951&zoom=11&size=900x900&language=en&sensor=false&key=AIzaSyBoYjeRtfVI0Jd8Q_9mnflo9i4sOYpShB0&signature=NLgOA7_aWFGcYHKlsnjttHbZKXw",
          "koordinat": "-7.2733712, 108.2213951",
          "kategori": "Istirahat/Makan",
          "jarak": 0,
          "catatan": "Istirahat dan Sarapan Bubur"
        },
        {
          "waktu": "08:50 - 11:20",
          "durasi": "Etape 3 (2,5 jam)",
          "aktivitas": "Riding Banjar -> Banyumas",
          "lokasi": "Wangon - Ajibarang - Purwokerto - Purbalingga - Banjarnegara",
          "maps": "",
          "kategori": "Riding",
          "jarak": 109,
          "catatan": "Jalur tengah sejuk menyusuri lembah Sungai Serayu, bebas truk berat."
        },
        {
          "waktu": "11:20 - 12:00",
          "durasi": "Istirahat 3 (40 mnt)",
          "aktivitas": "Istirahat, Ngopi, isi Bensin",
          "lokasi": "Kopi Kardidjan",
          "maps": "https://maps.app.goo.gl/yCA6RbwjDc3DiULQ8",
          "foto": "https://maps.google.com/maps/api/staticmap?center=-7.5189605%2C109.2985419&zoom=14&size=900x900&language=en&sensor=false&key=AIzaSyBoYjeRtfVI0Jd8Q_9mnflo9i4sOYpShB0&signature=pla2RNkB2xRWsiuVcaxjrWBNa8c",
          "koordinat": "-7.5189605, 109.2985419",
          "kategori": "Istirahat",
          "jarak": 0,
          "catatan": "Istirahat cukup & pendinginan mesin sebelum tanjakan menuju Wonosobo."
        },
        {
          "waktu": "12:50 - 14:20",
          "durasi": "Etape 4 (1,5 jam)",
          "aktivitas": "Riding Banyumas -> Wonosobo",
          "lokasi": "Banjarnegara - Serayu - Kota Wonosobo",
          "maps": "",
          "kategori": "Riding",
          "jarak": 79,
          "catatan": "Udara mulai dingin & jalan berkelok; siapkan jas hujan di akses cepat."
        },
        {
          "waktu": "14:20 - 15:00",
          "durasi": "Istirahat 4 (40 mnt)",
          "aktivitas": "Istirahat 4 makan Mie Ongklok",
          "lokasi": "Mie Ongklok Mendolo",
          "maps": "https://maps.app.goo.gl/wmtic5BdDntQR2J56",
          "foto": "https://maps.google.com/maps/api/staticmap?center=-7.3660746%2C109.9206487&zoom=17&size=900x900&language=en&sensor=false&key=AIzaSyBoYjeRtfVI0Jd8Q_9mnflo9i4sOYpShB0&signature=0vXb8qEl4BUprm9Esu3p0vCgIH0",
          "koordinat": "-7.3660746, 109.9206487",
          "kategori": "Istirahat/Makan",
          "jarak": 0,
          "catatan": "Nikmati Mie Ongklok hangat khas Wonosobo & isi tenaga untuk etape terakhir."
        },
        {
          "waktu": "15:00 - 17:00",
          "durasi": "Etape 5 (2 jam)",
          "aktivitas": "Riding Wonosobo -> Magelang -> Sleman",
          "lokasi": "Wonosobo - Sapuran - Salaman - Borobudur - Sleman",
          "maps": "",
          "kategori": "Riding",
          "jarak": 80,
          "catatan": "Rute via Kepil-Salaman pemandangannya asri & jalan cukup sepi."
        },
        {
          "waktu": "17:00 - 19:00",
          "durasi": "Istirahat 5 (2 jam)",
          "aktivitas": "Check-in Penginapan & Istirahat",
          "lokasi": "Penginapan Omah Gito Gati (Jl. Gito Gati, Sleman)",
          "maps": "https://maps.app.goo.gl/cLusRZywhdLPZHNDA",
          "foto": "https://maps.google.com/maps/api/staticmap?center=-7.7193125%2C110.3676072&zoom=17&size=900x900&language=en&sensor=false&key=AIzaSyBoYjeRtfVI0Jd8Q_9mnflo9i4sOYpShB0&signature=GK0NGPWsei3Y8DeU-Ls6jsUAiXw",
          "koordinat": "-7.7193125, 110.3676072",
          "kategori": "Istirahat",
          "jarak": 0,
          "catatan": "Mandi dan Istirahat`."
        },
        {
          "waktu": "19:00 - 21:00",
          "durasi": "Makan Malam",
          "aktivitas": "Makan malam dan Ngopi",
          "lokasi": "Awan Mbengi",
          "maps": "https://maps.app.goo.gl/g5oAwHwWMWerdxFg8",
          "kategori": "Makan Malam",
          "jarak": 4,
          "catatan": "Makan malam dan Ngopi."
        },
        {
          "waktu": "21:00",
          "durasi": "Malam 1",
          "aktivitas": "Istirahat",
          "lokasi": "Penginapan Omah Gito Gati (Jl. Gito Gati, Sleman)",
          "maps": "https://maps.app.goo.gl/cLusRZywhdLPZHNDA",
          "foto": "https://maps.google.com/maps/api/staticmap?center=-7.7193125%2C110.3676072&zoom=17&size=900x900&language=en&sensor=false&key=AIzaSyBoYjeRtfVI0Jd8Q_9mnflo9i4sOYpShB0&signature=GK0NGPWsei3Y8DeU-Ls6jsUAiXw",
          "koordinat": "-7.7193125, 110.3676072",
          "kategori": "Menginap",
          "jarak": 0,
          "catatan": "Tidur dan Istirahat`."
        }
      ]
    },
    {
      "hari": 2,
      "judul": "Explore Sleman & Jogja",
      "fase": "Explore Sleman & Jogja",
      "kegiatan": [
        {
          "waktu": "06:00 - 08:00",
          "durasi": "2 jam",
          "aktivitas": "Sarapan Klasik & Kopi Pagi Sleman",
          "lokasi": "Waroeng Kopi Klotok",
          "maps": "https://maps.app.goo.gl/cPu2C5g41X8ypJ3k9",
          "foto": "https://maps.google.com/maps/api/staticmap?center=-7.6703429%2C110.4187258&zoom=17&size=900x900&language=en&sensor=false&key=AIzaSyBoYjeRtfVI0Jd8Q_9mnflo9i4sOYpShB0&signature=Zn5OD-BQyUzaWuJnxXCQvEjfYF8",
          "koordinat": "-7.6703429, 110.4187258",
          "kategori": "Explore",
          "jarak": 11,
          "catatan": "Berangkat pagibiar antrean belum terlalu panjang; nikmati kopi, pisang goreng & sayur lodeh."
        },
        {
          "waktu": "08:00 - 10:00",
          "durasi": "2 jam",
          "aktivitas": "Riding Lereng Merapi & Foto Motor",
          "lokasi": "Bukit Klangon",
          "maps": "https://maps.app.goo.gl/BkkQ9Mobsa3cigkm8",
          "foto": "https://maps.google.com/maps/api/staticmap?center=-7.5768666%2C110.4522508&zoom=17&size=900x900&language=en&sensor=false&key=AIzaSyBoYjeRtfVI0Jd8Q_9mnflo9i4sOYpShB0&signature=xbjqHvfYN9IrZYbJqazWssu9fYg",
          "koordinat": "-7.5768666, 110.4522508",
          "kategori": "Explore",
          "jarak": 17,
          "catatan": "Spot foto motor dengan latar gagah Gunung Merapi kalo langit cerah."
        },
        {
          "waktu": "10:00 - 12:30",
          "durasi": "2,5 jam",
          "aktivitas": "Ngadem di kaki gunung Merapi",
          "lokasi": "Tankaman Natural Park",
          "maps": "https://maps.app.goo.gl/4apuCceoML7SxuqH7",
          "kategori": "Explore",
          "jarak": 15,
          "catatan": "Suasana adem pegunungan; cocok untuk istirahat siang tanpa terburu-buru."
        },
        {
          "waktu": "12:30 - 14:00",
          "durasi": "1,5 jam",
          "aktivitas": "Makan Gudeg",
          "lokasi": "Gudeg Yu Jum",
          "maps": "https://maps.app.goo.gl/5NFgEfWvHmW8t5Rd8",
          "kategori": "Kuliner",
          "jarak": 21,
          "catatan": "Makan Gudeg legendaris Jogja"
        },
        {
          "waktu": "14:00 - 16:00",
          "durasi": "10 menit",
          "aktivitas": "Ngopi di pinggir jalan",
          "lokasi": "Warkop Koeta Gajah",
          "maps": "https://maps.app.goo.gl/H4jfPhbmEyAC5xAS8",
          "kategori": "Kuliner",
          "jarak": 2,
          "catatan": "Makan Gudeg legendaris Jogja"
        },
        {
          "waktu": "16:00 - 16:30",
          "durasi": "30 menit",
          "aktivitas": "Foto Depan Tugu Jogja",
          "lokasi": "Tugu Jogja",
          "maps": "https://maps.app.goo.gl/S8WDrS9eq1NKbekAA",
          "kategori": "Explore",
          "jarak": 4,
          "catatan": "Foto motor depan tugu jogja"
        },
        {
          "waktu": "16:30 - 18:00",
          "durasi": "1,5 jam",
          "aktivitas": "Ngopi dan Nongkrong di Angkringan",
          "lokasi": "Angkringan Kopi Jos",
          "maps": "https://maps.app.goo.gl/xPc6G4RPrFjsRFpT8",
          "kategori": "Explore",
          "jarak": 1,
          "catatan": "Nongkrong di Angkringan dan Ngopi Jos"
        },
        {
          "waktu": "18:00 - 20:00",
          "durasi": "2 jam",
          "aktivitas": "Jalan-jalan dan nyari oleh-oleh",
          "lokasi": "Malioboro",
          "maps": "https://maps.app.goo.gl/V65CTFcpfieAgeS96",
          "kategori": "Explore",
          "jarak": 1,
          "catatan": "Mencari oleh-oleh khas Jogja"
        },
        {
          "waktu": "20:00",
          "durasi": "Malam 2",
          "aktivitas": "Istirahat",
          "lokasi": "Penginapan Omah Gito Gati (Jl. Gito Gati, Sleman)",
          "maps": "https://maps.app.goo.gl/cLusRZywhdLPZHNDA",
          "foto": "https://maps.google.com/maps/api/staticmap?center=-7.7193125%2C110.3676072&zoom=17&size=900x900&language=en&sensor=false&key=AIzaSyBoYjeRtfVI0Jd8Q_9mnflo9i4sOYpShB0&signature=GK0NGPWsei3Y8DeU-Ls6jsUAiXw",
          "koordinat": "-7.7193125, 110.3676072",
          "kategori": "Menginap",
          "jarak": 13,
          "catatan": "Menginap malam kedua di penginapan yang sama (tanpa repot packing ulang)."
        }
      ]
    },
    {
      "hari": 3,
      "judul": "Explore Gunung Kidul",
      "fase": "Explore Gunung Kidul",
      "kegiatan": [
        {
          "waktu": "06:00 - 07:30",
          "durasi": "1,5 jam",
          "aktivitas": "Sarapan",
          "lokasi": "Pasar Ngasem",
          "maps": "https://maps.app.goo.gl/R5ZRscBF7gEjVBJ17",
          "kategori": "Explore",
          "jarak": 12,
          "catatan": "Sarapan dengan menu tradisional khas Jogja"
        },
        {
          "waktu": "07:30 - 10:00",
          "durasi": "Etape 1 (2,5 jam)",
          "aktivitas": "Riding Gunung Kidul to On The Rock",
          "lokasi": "On The Rock (Bukit Paralayang Watugupit)",
          "maps": "https://maps.app.goo.gl/B9vid6ZVfdwp7B6XA",
          "kategori": "Riding",
          "jarak": 103,
          "catatan": "Nikmati udara pagi perbukitan karst Gunung Kidul."
        },
        {
          "waktu": "10:00 - 12:00",
          "durasi": "2 jam",
          "aktivitas": "Foto foto di On The Rock",
          "lokasi": "On The Rock",
          "maps": "",
          "kategori": "Explore",
          "jarak": 0,
          "catatan": "Spot foto menarik"
        },
        {
          "waktu": "12:00 - 13:30",
          "durasi": "Riding (1,5 jam)",
          "aktivitas": "Riding ke Bukit Shoka",
          "lokasi": "Bukit Shoka",
          "maps": "",
          "kategori": "Riding",
          "jarak": 40,
          "catatan": "Riding ke Puncak Segoro"
        },
        {
          "waktu": "13:30 - 15:00",
          "durasi": "Istirahat (1,5 jam)",
          "aktivitas": "Nikmatin pemandangan pantai dari tebing",
          "lokasi": "Bukit Shoka",
          "maps": "https://maps.app.goo.gl/vcvmnvP6hW3u5fc57",
          "kategori": "Explore",
          "jarak": 0,
          "catatan": "Ngadem di Bukit dengan view Pantai"
        },
        {
          "waktu": "15:00 - 15:20",
          "durasi": "Riding (20 menit)",
          "aktivitas": "ke Sirkuit Balap Pinggir Pantai",
          "lokasi": "Ujung Landasan Pantai Depok",
          "maps": "",
          "kategori": "Riding",
          "jarak": 9,
          "catatan": "Nonton orang-orang balapan"
        },
        {
          "waktu": "15:20 - 16:40",
          "durasi": "Explore (2 jam)",
          "aktivitas": "nonton Balap Motor Pinggir Pantai",
          "lokasi": "Ujung Landasan Pantai Depok",
          "maps": "https://maps.app.goo.gl/8DEFya6SUEBtZd767",
          "kategori": "Explore",
          "jarak": 0,
          "catatan": "Nonton orang-orang balapan"
        },
        {
          "waktu": "16:40 - 17:10",
          "durasi": "Riding (30 menit)",
          "aktivitas": "Riding ke Gereja",
          "lokasi": "Gereja Katolik Hati Kudus Tuhan Yesus, Ganjuran",
          "maps": "",
          "kategori": "Riding",
          "jarak": 16,
          "catatan": "Explore sejarah"
        },
        {
          "waktu": "17:10 - 19:00",
          "durasi": "Explore (2 jam)",
          "aktivitas": "Explore Sejarah Katolik",
          "lokasi": "Gereja Katolik Hati Kudus Tuhan Yesus, Ganjuran",
          "maps": "https://maps.app.goo.gl/q2tuC563Ccvfawna6",
          "kategori": "Explore",
          "jarak": 0,
          "catatan": "Explore sejarah"
        },
        {
          "waktu": "19:00 - 19:30",
          "durasi": "Riding (30 menit)",
          "aktivitas": "ke Sate Klathak",
          "lokasi": "Sate Klathak Mak Adi",
          "maps": "",
          "kategori": "Riding",
          "jarak": 25,
          "catatan": "ke Sate Klathak"
        },
        {
          "waktu": "19:30 - 20:30",
          "durasi": "Makan (1 jam)",
          "aktivitas": "ke Sate Klathak",
          "lokasi": "Sate Klathak Mak Adi",
          "maps": "https://maps.app.goo.gl/2EBVz5xcbNPMeJdf8",
          "kategori": "Explore",
          "jarak": 0,
          "catatan": "ke Sate Klathak"
        },
        {
          "waktu": "20:30 - 21:00",
          "durasi": "Riding (30 menit)",
          "aktivitas": "Balik ke Penginapan",
          "lokasi": "Penginapan Gito Gati",
          "maps": "",
          "kategori": "Riding",
          "jarak": 20,
          "catatan": "ke Penginapan"
        },
        {
          "waktu": "21:00",
          "durasi": "Malam 3",
          "aktivitas": "Istirahat",
          "lokasi": "Penginapan Gito Gati",
          "maps": "https://maps.app.goo.gl/oZDn9HQxNesJs9KG8",
          "kategori": "Menginap",
          "jarak": 0,
          "catatan": "Lokasi strategis agar besok pagi langsung turun ke Jembatan Kretek 2 -> Wates -> Daendels."
        }
      ]
    },
    {
      "hari": 4,
      "judul": "Pulang via Wates → Daendels → BDG",
      "fase": "Pulang (Daendels)",
      "kegiatan": [
        {
          "waktu": "06:20 - 07:00",
          "durasi": "Riding (40 mnt)",
          "aktivitas": "Check-out",
          "lokasi": "Omah Gito Gati",
          "maps": "",
          "kategori": "Riding",
          "jarak": 25,
          "catatan": "Start pagi ke tempat sarapan."
        },
        {
          "waktu": "07:00 - 08:00",
          "durasi": "Sarapan (1 jam)",
          "aktivitas": "Sarapan dan Foto-foto",
          "lokasi": "Menoreh View",
          "maps": "https://maps.app.goo.gl/CWUwhSSqn78zH4T68",
          "kategori": "Sarapan",
          "jarak": 0,
          "catatan": "Sarapan prasmanan dengan view sawah hijau."
        },
        {
          "waktu": "08:00 - 10:30",
          "durasi": "Etape 1 (2,5 jam)",
          "aktivitas": "Riding 1, Daendels",
          "lokasi": "",
          "maps": "https://maps.app.goo.gl/HnAs2r8wQ4DYsmDPA",
          "kategori": "Riding",
          "jarak": 126,
          "catatan": "Lewat terowongan YIA dan trek lurus Daendels"
        },
        {
          "waktu": "10:30 - 11:00",
          "durasi": "Istirahat 1 (30 menit)",
          "aktivitas": "Minum Dawet Ireng",
          "lokasi": "",
          "maps": "https://maps.app.goo.gl/V17GTMuaZ1QdwAYf8",
          "kategori": "Istirahat",
          "jarak": 0,
          "catatan": "Dawet Ireng Khas Sumpiuh"
        },
        {
          "waktu": "11:00 - 12:00",
          "durasi": "Etape 2 (1 jam)",
          "aktivitas": "Riding 2, menuju Lumbir",
          "lokasi": "",
          "maps": "",
          "kategori": "Riding",
          "jarak": 46,
          "catatan": "Riding sampe Lumbir"
        },
        {
          "waktu": "12:00 - 13:00",
          "durasi": "Istirahat 2 (1 jam)",
          "aktivitas": "Makan Siang di Lumbir",
          "lokasi": "SPBU Lumbir",
          "maps": "https://maps.app.goo.gl/PDPaAAAy7vMaNZk48",
          "kategori": "Istirahat/Makan",
          "jarak": 0,
          "catatan": "Pertahankan ritme santai; isi BBM full saat masuk area Wangon / Majenang."
        },
        {
          "waktu": "13:00 - 14:30",
          "durasi": "Etape 3 (1,5 jam)",
          "aktivitas": "Riding ke Banjar",
          "lokasi": "Banjar",
          "maps": "",
          "kategori": "Riding",
          "jarak": 75,
          "catatan": "Riding ke Banjar"
        },
        {
          "waktu": "14:30 - 14:50",
          "durasi": "Istirahat 3 (30 menit)",
          "aktivitas": "Istirahat",
          "lokasi": "Banjar",
          "maps": "https://maps.app.goo.gl/2jw7f7RShtaxXRnQA",
          "kategori": "Istirahat",
          "jarak": 0,
          "catatan": "Peregangan dan istirahat sebentar"
        },
        {
          "waktu": "14:50 - 16:20",
          "durasi": "Etape 4 (1,5 jam)",
          "aktivitas": "Riding Banjar -> Tasikmalaya",
          "lokasi": "Tasikmalaya",
          "maps": "",
          "kategori": "Riding",
          "jarak": 67,
          "catatan": "Perhatikan kondisi aspal & lalu lintas lokal di area Ciamis - Tasikmalaya."
        },
        {
          "waktu": "16:20 - 16:50",
          "durasi": "Istirahat 4 (30 mnt)",
          "aktivitas": "Istirahat 4, Ngopi Sore & Cek Cuaca",
          "lokasi": "Kota Tasikmalaya",
          "maps": "https://maps.app.goo.gl/WrmD6Sc4GnyEtz7PA",
          "kategori": "Istirahat",
          "jarak": 0,
          "catatan": "Siapkan jas hujan karena jalur Gentong - Malangbong - Nagreg sering hujan sore."
        },
        {
          "waktu": "16:50 - 18:50",
          "durasi": "Etape 5 (2 jam)",
          "aktivitas": "Riding Final: Tasikmalaya -> Bandung",
          "lokasi": "Tasikmalaya - Malangbong - Limbangan - Nagreg - Bandung",
          "maps": "",
          "kategori": "Riding",
          "jarak": 60,
          "catatan": "Etape pamungkas! Waspada antrean kendaraan berat di tanjakan Gentong & turunan Nagreg."
        },
        {
          "waktu": "18:50 - 19:50",
          "durasi": "Istirahat 5 (1 jam)",
          "aktivitas": "Ngopi and Farewell",
          "lokasi": "Kota Bandung",
          "maps": "https://maps.app.goo.gl/1Umts4tncMkFikvW9",
          "kategori": "Istirahat",
          "jarak": 0,
          "catatan": "Alhamdulillah tiba di Bandung masih sore & aman. Cuci motor & cek kondisi pasca-touring."
        }
      ]
    }
  ],

  // ===== [EDIT 4] RENCANA ANGGARAN BIAYA (BBM GRUP A OTOMATIS DARI RUNDOWN) =====
  "rab": [
    {
      "kode": "A",
      "nama": "BBM Yamaha XSR 155",
      "ikon": "fuel",
      "auto": "bbm",
      "items": []
    },
    {
      "kode": "B",
      "nama": "Penginapan / Akomodasi (3 Malam)",
      "ikon": "bed",
      "items": [
        {
          "kode": "B.1",
          "uraian": "Penginapan: Omah Gito Gati",
          "volume": 3,
          "satuan": "Malam",
          "harga": 545800,
          "skema": "Share Kamar",
          "status": "Belum",
          "keterangan": "Area Jl. GitoGati; parkir motor aman & non-smoking"
        }
      ]
    },
    {
      "kode": "C",
      "nama": "Konsumsi (Makan, Ngopi & Kuliner)",
      "ikon": "coffee",
      "items": [
        {
          "kode": "C.1",
          "uraian": "Makan Utama Harian (3x sehari x 4 hari)",
          "volume": 12,
          "satuan": "Kali",
          "harga": 30000,
          "skema": "Per Rider",
          "status": "Bayar di Lokasi",
          "keterangan": "Sarapan, makan siang, makan malam standar touring"
        },
        {
          "kode": "C.2",
          "uraian": "Ngopi, Air Mineral, Isotonik & Camilan Rest Stop (per 2 jam)",
          "volume": 4,
          "satuan": "Hari",
          "harga": 35000,
          "skema": "Per Rider",
          "status": "Bayar di Lokasi",
          "keterangan": "Rehidrasi rutin di setiap rest stop antar etape"
        }
      ]
    },
    {
      "kode": "D",
      "nama": "Tiket Wisata & Parkir",
      "ikon": "ticket",
      "items": [
        {
          "kode": "D.1",
          "uraian": "Parkir Wisata, Coffee Shop & Rest Area",
          "volume": 4,
          "satuan": "Hari",
          "harga": 10000,
          "skema": "Per Rider",
          "status": "Bayar di Lokasi",
          "keterangan": "Estimasi parkir harian selama 4 hari"
        }
      ]
    },
    {
      "kode": "E",
      "nama": "Perawatan Motor (Yamaha XSR 155)",
      "ikon": "wrench",
      "items": [
        {
          "kode": "E.1",
          "uraian": "Servis Ringan & Ganti Oli Pra-Touring (Oli, Cek Rem, Rantai, Ban)",
          "volume": 1,
          "satuan": "Paket",
          "harga": 300000,
          "skema": "Per Rider",
          "status": "Belum",
          "keterangan": "Cukup 1x servis pra-trip (jarak total ~1.125 km tidak perlu ganti oli di jalan)"
        }
      ]
    },
    {
      "kode": "F",
      "nama": "Oleh-oleh",
      "ikon": "gift",
      "items": [
        {
          "kode": "F.1",
          "uraian": "Oleh-oleh Khas Jogja / Wonosobo (Bakpia, Carica, Kopi)",
          "volume": 1,
          "satuan": "Paket",
          "harga": 100000,
          "skema": "Per Rider",
          "status": "Bayar di Lokasi",
          "keterangan": "Opsional sesuai kapasitas sidebag/tailbag XSR 155"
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
      "item": "Uang Tunai",
      "prioritas": "Wajib",
      "catatan": "Uang tunai penting untuk isi bensin dan retribusi pantai Gunung Kidul, parkir & warung JLS/Daendels"
    },
    {
      "kategori": "Kondisi XSR 155",
      "item": "Ganti Oli Mesin & Cek Air Radiator (H-7)",
      "prioritas": "Wajib",
      "catatan": "XSR 155 berpendingin cairan; pastikan level coolant penuh sebelum tanjakan Wonosobo & Kaliurang"
    },
    {
      "kategori": "Kondisi XSR 155",
      "item": "Cek Kampas Rem Depan & Belakang + Minyak Rem",
      "prioritas": "Wajib",
      "catatan": "Krusial untuk turunan Gentong, Wonosobo, Candi Ijo, Patuk & JLS Gunung Kidul"
    },
    {
      "kategori": "Kondisi XSR 155",
      "item": "Cek Tekanan Ban (Depan/Belakang) & Kondisi Pentil Tubeless",
      "prioritas": "Wajib",
      "catatan": "Sesuaikan tekanan ban saat membawa beban sidebag/tailbag penuh"
    },
    {
      "kategori": "Kondisi XSR 155",
      "item": "Cek Ketegangan Rantai, Gir, Lampu LED & Klakson",
      "prioritas": "Wajib",
      "catatan": "Lumasi rantai sebelum berangkat & ulangi di Hari 3 sebelum susur JLS"
    },
    {
      "kategori": "Riding Gear & Safety",
      "item": "Helm Full-face / Retro Helmet + Visor/Kacamata Clear & Dark",
      "prioritas": "Wajib",
      "catatan": "Visor/Kacamata bening sangat membantu jika terkena hujan sore di Wonosobo atau Nagreg"
    },
    {
      "kategori": "Riding Gear & Safety",
      "item": "Jaket Touring (Protektor/Windproof) & Sarung Tangan",
      "prioritas": "Wajib",
      "catatan": "Wonosobo & lereng Merapi Sleman dingin; Daendels & JLS terik serta berangin"
    },
    {
      "kategori": "Riding Gear & Safety",
      "item": "Jas Hujan Setelan (Baju+Celana)",
      "prioritas": "Wajib",
      "catatan": "Hindari jas hujan ponco agar tidak tersangkut rantai"
    },
    {
      "kategori": "Riding Gear & Safety",
      "item": "Setup Bagasi (Sidebag / Tailbag) + Rain Cover",
      "prioritas": "Wajib",
      "catatan": "Pastikan distribusi bobot kiri-kanan seimbang agar manuver tikungan JLS tetap lincah"
    },
    {
      "kategori": "Tools & Darurat",
      "item": "Toolkit Standar",
      "prioritas": "Wajib",
      "catatan": "Antisipasi titik sepi di jalur Wonosobo-Kepil, JLS Gunung Kidul & Daendels"
    },
    {
      "kategori": "Tools & Darurat",
      "item": "Chain Lube, Tali Bungee/Cargo Net & Kabel Ties",
      "prioritas": "Wajib",
      "catatan": "Pengaman ekstra tas touring & perawatan ringan di jalan"
    },
    {
      "kategori": "Tools & Darurat",
      "item": "Obat Pribadi (Tolak Angin, Obat Masuk Angin, Plester)",
      "prioritas": "Wajib",
      "catatan": "Antisipasi pribadi"
    },
    {
      "kategori": "Tools & Darurat",
      "item": "Sunscreen",
      "prioritas": "Wajib",
      "catatan": "Menghindari kulit terbakar sinar UV"
    },
    {
      "kategori": "Navigasi & Dokumentasi",
      "item": "Phone Holder + Powerbank",
      "prioritas": "Disarankan",
      "catatan": "Download peta offline area Wonosobo, Gunung Kidul & Jalur Daendels"
    },
    {
      "kategori": "Navigasi & Dokumentasi",
      "item": "Action Cam / Kamera, Mic & Memori Cadangan",
      "prioritas": "Disarankan",
      "catatan": "Abadikan momen jalur Wonosobo, Merapi Klangon, JLS Gunung Kidul & sunset bukit pantai"
    }
  ]
};
