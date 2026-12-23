/**
 * MotoPack — Optional Sample Touring Trip
 * Hanya dimuat jika pengguna memilih "Coba Contoh Trip" secara eksplisit.
 */

import { uid, nowIso } from './utils.js';

export function createSampleTrip() {
  const now = nowIso();

  const tankDocGrp = uid('grp');
  const tankElecGrp = uid('grp');

  const frontLeftRainGrp = uid('grp');

  const rlToolsGrp = uid('grp');
  const rlLubeGrp = uid('grp');

  const rrMedGrp = uid('grp');
  const rrToiletGrp = uid('grp');

  const rs1ClothGrp = uid('grp');
  const rs2CampGrp = uid('grp');

  const topGearGrp = uid('grp');

  return {
    id: uid('trip'),
    name: 'Contoh: Bandung – Jogja (4H/3M)',
    destination: 'Wonosobo • Sleman • Gunung Kidul',
    motorcycleName: 'Yamaha XSR 155',
    departureDate: '2026-12-26',
    returnDate: '2026-12-29',
    notes: 'Contoh konfigurasi packing touring jarak menengah. Bebas diubah atau dihapus.',
    archived: false,
    createdAt: now,
    updatedAt: now,
    bags: [
      {
        id: uid('bag'),
        position: 'tank',
        type: 'tankbag',
        name: 'Tank Bag',
        layer: 1,
        capacityLiters: 7,
        emptyWeightGrams: 520,
        notes: 'Barang cepat akses saat isi bensin & berhenti di jalan.',
        groups: [
          { id: tankDocGrp, name: 'Dokumen', sortOrder: 0, collapsed: false },
          { id: tankElecGrp, name: 'Elektronik', sortOrder: 1, collapsed: false }
        ],
        items: [
          { id: uid('item'), groupId: tankDocGrp, name: 'SIM C, STNK & e-KTP', quantity: 1, packed: true, essential: true, weightGrams: 40, notes: 'Simpan di pouch tahan air.', sortOrder: 0 },
          { id: uid('item'), groupId: tankDocGrp, name: 'Uang Tunai', quantity: 1, packed: true, essential: true, weightGrams: 30, notes: 'Untuk parkir, bensin & retribusi pantai.', sortOrder: 1 },
          { id: uid('item'), groupId: tankElecGrp, name: 'Power Bank', quantity: 2, packed: false, essential: true, weightGrams: 250, notes: 'Isi daya penuh sebelum berangkat.', sortOrder: 2 },
          { id: uid('item'), groupId: tankElecGrp, name: 'Kabel USB-C & Charger', quantity: 1, packed: false, essential: true, weightGrams: 120, notes: '', sortOrder: 3 }
        ]
      },
      {
        id: uid('bag'),
        position: 'front_left',
        type: 'sidebag',
        name: 'Sidebag Depan Kiri',
        layer: 1,
        capacityLiters: 6,
        emptyWeightGrams: 380,
        notes: 'Akses cepat perlengkapan hujan.',
        groups: [
          { id: frontLeftRainGrp, name: 'Perlengkapan Hujan', sortOrder: 0, collapsed: false }
        ],
        items: [
          { id: uid('item'), groupId: frontLeftRainGrp, name: 'Jas Hujan Setelan', quantity: 1, packed: true, essential: true, weightGrams: 650, notes: 'Hindari model ponco.', sortOrder: 0 },
          { id: uid('item'), groupId: frontLeftRainGrp, name: 'Sarung Sepatu Anti Air', quantity: 1, packed: false, essential: false, weightGrams: 220, notes: '', sortOrder: 1 }
        ]
      },
      {
        id: uid('bag'),
        position: 'rear_left',
        type: 'hardcase_side',
        name: 'Hardcase Kiri',
        layer: 1,
        capacityLiters: 22,
        emptyWeightGrams: 3200,
        notes: 'Fokus peralatan motor & darurat.',
        groups: [
          { id: rlToolsGrp, name: 'Peralatan Motor', sortOrder: 0, collapsed: false },
          { id: rlLubeGrp, name: 'Perawatan & Tali', sortOrder: 1, collapsed: false }
        ],
        items: [
          { id: uid('item'), groupId: rlToolsGrp, name: 'Toolkit Standar & Kunci L', quantity: 1, packed: true, essential: true, weightGrams: 780, notes: '', sortOrder: 0 },
          { id: uid('item'), groupId: rlToolsGrp, name: 'Tire Repair Kit & Pompa Mini', quantity: 1, packed: false, essential: true, weightGrams: 620, notes: '', sortOrder: 1 },
          { id: uid('item'), groupId: rlLubeGrp, name: 'Chain Lube', quantity: 1, packed: true, essential: true, weightGrams: 320, notes: 'Semprot ulang di Hari 3.', sortOrder: 2 },
          { id: uid('item'), groupId: rlLubeGrp, name: 'Tali Bungee & Kabel Ties', quantity: 1, packed: true, essential: false, weightGrams: 180, notes: '', sortOrder: 3 }
        ]
      },
      {
        id: uid('bag'),
        position: 'rear_right',
        type: 'sidebag',
        name: 'Sidebag Kanan',
        layer: 1,
        capacityLiters: 20,
        emptyWeightGrams: 1400,
        notes: 'Obat-obatan, toiletries, dan bekal.',
        groups: [
          { id: rrMedGrp, name: 'Obat-obatan', sortOrder: 0, collapsed: false },
          { id: rrToiletGrp, name: 'Toiletries', sortOrder: 1, collapsed: false }
        ],
        items: [
          { id: uid('item'), groupId: rrMedGrp, name: 'Obat Pribadi & Plester', quantity: 1, packed: true, essential: true, weightGrams: 180, notes: '', sortOrder: 0 },
          { id: uid('item'), groupId: rrMedGrp, name: 'Sunscreen SPF 50', quantity: 1, packed: true, essential: false, weightGrams: 95, notes: 'Penting untuk JLS Gunung Kidul.', sortOrder: 1 },
          { id: uid('item'), groupId: rrToiletGrp, name: 'Sikat Gigi & Sabun Travel', quantity: 1, packed: true, essential: false, weightGrams: 210, notes: '', sortOrder: 2 }
        ]
      },
      {
        id: uid('bag'),
        position: 'rear_seat',
        type: 'duffelbag',
        name: 'Tas Pakaian',
        layer: 1,
        capacityLiters: 30,
        emptyWeightGrams: 900,
        notes: 'Lapisan bawah di jok belakang.',
        groups: [
          { id: rs1ClothGrp, name: 'Pakaian', sortOrder: 0, collapsed: false }
        ],
        items: [
          { id: uid('item'), groupId: rs1ClothGrp, name: 'Kaos Quick Dry', quantity: 4, packed: true, essential: false, weightGrams: 160, notes: '', sortOrder: 0 },
          { id: uid('item'), groupId: rs1ClothGrp, name: 'Celana Panjang Santai', quantity: 2, packed: true, essential: false, weightGrams: 350, notes: '', sortOrder: 1 },
          { id: uid('item'), groupId: rs1ClothGrp, name: 'Pakaian Dalam & Kaos Kaki', quantity: 4, packed: false, essential: true, weightGrams: 70, notes: '', sortOrder: 2 }
        ]
      },
      {
        id: uid('bag'),
        position: 'rear_seat',
        type: 'drybag',
        name: 'Dry Bag Camping',
        layer: 2,
        capacityLiters: 20,
        emptyWeightGrams: 620,
        notes: 'Tumpukan atas diikat pakai strap silang.',
        groups: [
          { id: rs2CampGrp, name: 'Camping Gear', sortOrder: 0, collapsed: false }
        ],
        items: [
          { id: uid('item'), groupId: rs2CampGrp, name: 'Hammock & Tali Webbing', quantity: 1, packed: false, essential: false, weightGrams: 480, notes: '', sortOrder: 0 },
          { id: uid('item'), groupId: rs2CampGrp, name: 'Jaket Windbreaker Cadangan', quantity: 1, packed: true, essential: false, weightGrams: 420, notes: 'Untuk hawa dingin Wonosobo.', sortOrder: 1 }
        ]
      },
      {
        id: uid('bag'),
        position: 'rear_top',
        type: 'topbox',
        name: 'Top Box',
        layer: 1,
        capacityLiters: 36,
        emptyWeightGrams: 3400,
        notes: 'Ruang simpan helm cadangan & kamera.',
        groups: [
          { id: topGearGrp, name: 'Dokumentasi & Riding', sortOrder: 0, collapsed: false }
        ],
        items: [
          { id: uid('item'), groupId: topGearGrp, name: 'Action Cam & Memori Cadangan', quantity: 1, packed: false, essential: false, weightGrams: 310, notes: '', sortOrder: 0 },
          { id: uid('item'), groupId: topGearGrp, name: 'Visor Clear Cadangan', quantity: 1, packed: true, essential: true, weightGrams: 190, notes: 'Bantu visibilitas saat hujan sore.', sortOrder: 1 }
        ]
      }
    ],
    unassignedItems: [
      {
        id: uid('item'),
        groupId: null,
        name: 'Botol Minum 750ml',
        quantity: 1,
        packed: false,
        essential: false,
        weightGrams: 150,
        notes: 'Tentukan masuk Tank Bag atau Sidebag Kanan.',
        sortOrder: 0
      }
    ]
  };
}
