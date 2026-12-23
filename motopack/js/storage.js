/**
 * MotoPack — LocalStorage Persistence, Validation, Migration & Cross-Tab Sync
 * Single namespaced key: motopack.app.v1
 */

import {
  STORAGE_KEY,
  CORRUPT_BACKUP_KEY,
  SCHEMA_VERSION,
  POSITION_MAP,
  LUGGAGE_TYPE_MAP,
  uid,
  showToast
} from './utils.js';

export function createDefaultState() {
  return {
    schemaVersion: SCHEMA_VERSION,
    activeTripId: null,
    settings: {
      theme: 'dark', // 'dark' | 'light' | 'system'
      showWeight: false,
      hidePackedItems: false
    },
    trips: []
  };
}

function isPlainObject(v) {
  return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function toOptionalNumber(v) {
  if (v === null || v === undefined || v === '') return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function toPositiveInt(v, fallback = 1) {
  const n = parseInt(v, 10);
  return Number.isFinite(n) && n >= 1 ? n : fallback;
}

/**
 * Validasi & normalisasi satu item packing.
 */
export function sanitizeItem(raw, validGroupIds, fallbackOrder = 0) {
  if (!isPlainObject(raw)) return null;
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  if (!name) return null;
  const groupId = raw.groupId && validGroupIds?.has(raw.groupId) ? String(raw.groupId) : null;
  return {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : uid('item'),
    groupId,
    name,
    quantity: toPositiveInt(raw.quantity, 1),
    packed: Boolean(raw.packed),
    essential: Boolean(raw.essential),
    weightGrams: toOptionalNumber(raw.weightGrams),
    notes: typeof raw.notes === 'string' ? raw.notes : '',
    sortOrder: Number.isFinite(Number(raw.sortOrder)) ? Number(raw.sortOrder) : fallbackOrder
  };
}

/**
 * Validasi & normalisasi satu bagasi beserta groups dan items.
 */
export function sanitizeBag(raw, fallbackLayer = 1) {
  if (!isPlainObject(raw)) return null;
  const posId = typeof raw.position === 'string' && POSITION_MAP[raw.position] ? raw.position : null;
  if (!posId) return null;
  const posMeta = POSITION_MAP[posId];
  let typeId = typeof raw.type === 'string' && LUGGAGE_TYPE_MAP[raw.type] ? raw.type : posMeta.allowedTypes[0];
  if (!posMeta.allowedTypes.includes(typeId)) {
    typeId = posMeta.allowedTypes[0];
  }
  const name = typeof raw.name === 'string' && raw.name.trim() ? raw.name.trim() : posMeta.label;

  const groupsRaw = Array.isArray(raw.groups) ? raw.groups : [];
  const groups = [];
  const seenGroupIds = new Set();
  groupsRaw.forEach((g, idx) => {
    if (!isPlainObject(g)) return;
    const gName = typeof g.name === 'string' ? g.name.trim() : '';
    if (!gName) return;
    let gid = typeof g.id === 'string' && g.id.trim() ? g.id.trim() : uid('grp');
    if (seenGroupIds.has(gid)) gid = uid('grp');
    seenGroupIds.add(gid);
    groups.push({
      id: gid,
      name: gName,
      sortOrder: Number.isFinite(Number(g.sortOrder)) ? Number(g.sortOrder) : idx,
      collapsed: Boolean(g.collapsed)
    });
  });

  const itemsRaw = Array.isArray(raw.items) ? raw.items : [];
  const items = [];
  const seenItemIds = new Set();
  itemsRaw.forEach((it, idx) => {
    const clean = sanitizeItem(it, seenGroupIds, idx);
    if (!clean) return;
    if (seenItemIds.has(clean.id)) clean.id = uid('item');
    seenItemIds.add(clean.id);
    items.push(clean);
  });

  return {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : uid('bag'),
    position: posId,
    type: typeId,
    name,
    layer: posMeta.stackable ? toPositiveInt(raw.layer, fallbackLayer) : 1,
    capacityLiters: toOptionalNumber(raw.capacityLiters),
    emptyWeightGrams: toOptionalNumber(raw.emptyWeightGrams),
    notes: typeof raw.notes === 'string' ? raw.notes : '',
    groups,
    items
  };
}

/**
 * Validasi & normalisasi satu trip touring.
 */
export function sanitizeTrip(raw) {
  if (!isPlainObject(raw)) return null;
  const name = typeof raw.name === 'string' ? raw.name.trim() : '';
  if (!name) return null;

  const bagsRaw = Array.isArray(raw.bags) ? raw.bags : [];
  const bags = [];
  const occupied = new Set();
  const seenBagIds = new Set();
  let rearSeatLayerCounter = 1;

  for (const b of bagsRaw) {
    const clean = sanitizeBag(b, rearSeatLayerCounter);
    if (!clean) continue;
    const posMeta = POSITION_MAP[clean.position];
    if (!posMeta.stackable) {
      if (occupied.has(clean.position)) continue;
      occupied.add(clean.position);
      clean.layer = 1;
    } else {
      rearSeatLayerCounter += 1;
    }
    if (seenBagIds.has(clean.id)) clean.id = uid('bag');
    seenBagIds.add(clean.id);
    bags.push(clean);
  }

  // Normalisasi urutan layer rear_seat mulai dari 1..N
  const rearSeatBags = bags
    .filter((b) => b.position === 'rear_seat')
    .sort((a, b) => a.layer - b.layer);
  rearSeatBags.forEach((b, idx) => {
    b.layer = idx + 1;
  });

  const unassignedRaw = Array.isArray(raw.unassignedItems) ? raw.unassignedItems : [];
  const unassignedItems = [];
  const seenUnassignedIds = new Set();
  unassignedRaw.forEach((it, idx) => {
    const clean = sanitizeItem(it, new Set(), idx);
    if (!clean) return;
    clean.groupId = null;
    if (seenUnassignedIds.has(clean.id)) clean.id = uid('item');
    seenUnassignedIds.add(clean.id);
    unassignedItems.push(clean);
  });

  const now = new Date().toISOString();
  return {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id.trim() : uid('trip'),
    name,
    destination: typeof raw.destination === 'string' ? raw.destination.trim() : '',
    motorcycleName: typeof raw.motorcycleName === 'string' ? raw.motorcycleName.trim() : '',
    departureDate: typeof raw.departureDate === 'string' ? raw.departureDate.trim() : '',
    returnDate: typeof raw.returnDate === 'string' ? raw.returnDate.trim() : '',
    notes: typeof raw.notes === 'string' ? raw.notes : '',
    archived: Boolean(raw.archived),
    createdAt: typeof raw.createdAt === 'string' && raw.createdAt ? raw.createdAt : now,
    updatedAt: typeof raw.updatedAt === 'string' && raw.updatedAt ? raw.updatedAt : now,
    bags,
    unassignedItems
  };
}

/**
 * Migrasi dan validasi dokumen state keseluruhan.
 */
export function migrateAndValidateState(raw) {
  if (!isPlainObject(raw)) {
    throw new Error('Struktur data tidak valid.');
  }
  const version = Number(raw.schemaVersion);
  if (!Number.isFinite(version) || version < 1 || version > SCHEMA_VERSION) {
    throw new Error(`Versi skema tidak didukung: ${raw.schemaVersion}`);
  }

  const settingsRaw = isPlainObject(raw.settings) ? raw.settings : {};
  const theme = ['dark', 'light', 'system'].includes(settingsRaw.theme) ? settingsRaw.theme : 'dark';

  const tripsRaw = Array.isArray(raw.trips) ? raw.trips : [];
  const trips = [];
  const seenTripIds = new Set();
  for (const t of tripsRaw) {
    const clean = sanitizeTrip(t);
    if (!clean) continue;
    if (seenTripIds.has(clean.id)) clean.id = uid('trip');
    seenTripIds.add(clean.id);
    trips.push(clean);
  }

  let activeTripId = typeof raw.activeTripId === 'string' ? raw.activeTripId : null;
  if (activeTripId && !trips.some((t) => t.id === activeTripId)) {
    activeTripId = null;
  }
  if (!activeTripId && trips.length > 0) {
    const nonArchived = trips.find((t) => !t.archived);
    activeTripId = (nonArchived || trips[0]).id;
  }

  return {
    schemaVersion: SCHEMA_VERSION,
    activeTripId,
    settings: {
      theme,
      showWeight: Boolean(settingsRaw.showWeight),
      hidePackedItems: Boolean(settingsRaw.hidePackedItems)
    },
    trips
  };
}

/**
 * Muat data dari LocalStorage tanpa pernah menimpa data rusak secara diam-diam.
 * Mengembalikan { state, corruptedRaw, error }.
 */
export function loadFromStorage() {
  try {
    const rawStr = localStorage.getItem(STORAGE_KEY);
    if (!rawStr) {
      return { state: createDefaultState(), corruptedRaw: null, error: null };
    }
    const parsed = JSON.parse(rawStr);
    const validated = migrateAndValidateState(parsed);
    return { state: validated, corruptedRaw: null, error: null };
  } catch (err) {
    let rawStr = null;
    try {
      rawStr = localStorage.getItem(STORAGE_KEY);
      if (rawStr) {
        localStorage.setItem(CORRUPT_BACKUP_KEY, rawStr);
      }
    } catch {
      // abaikan jika backup gagal
    }
    return {
      state: createDefaultState(),
      corruptedRaw: rawStr,
      error: err instanceof Error ? err.message : 'Data LocalStorage rusak'
    };
  }
}

/**
 * Simpan state ke LocalStorage dengan deteksi QuotaExceededError dan keamanan write.
 */
export function saveToStorage(stateObj) {
  try {
    const serialized = JSON.stringify(stateObj);
    localStorage.setItem(STORAGE_KEY, serialized);
    return { ok: true, bytes: serialized.length };
  } catch (err) {
    const isQuota =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.code === 22 || err.code === 1014);
    showToast(
      isQuota
        ? 'Penyimpanan browser penuh! Hapus trip lama atau ekspor backup.'
        : 'Gagal menyimpan data ke LocalStorage.',
      'danger',
      { duration: 6000 }
    );
    return { ok: false, error: err };
  }
}

export function getStorageInfo() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || '';
    const hasCorruptBackup = Boolean(localStorage.getItem(CORRUPT_BACKUP_KEY));
    return {
      key: STORAGE_KEY,
      bytes: new Blob([raw]).size,
      available: true,
      hasCorruptBackup
    };
  } catch {
    return {
      key: STORAGE_KEY,
      bytes: 0,
      available: false,
      hasCorruptBackup: false
    };
  }
}

export function clearCorruptBackup() {
  try {
    localStorage.removeItem(CORRUPT_BACKUP_KEY);
  } catch {
    // abaikan
  }
}

export function listenCrossTabSync(onExternalUpdate) {
  window.addEventListener('storage', (event) => {
    if (event.key !== STORAGE_KEY || !event.newValue) return;
    try {
      const parsed = JSON.parse(event.newValue);
      const validated = migrateAndValidateState(parsed);
      onExternalUpdate(validated);
      showToast('Data diperbarui dari tab browser lain.', 'default');
    } catch {
      // jangan timpa state aktif bila data tab lain rusak
    }
  });
}
