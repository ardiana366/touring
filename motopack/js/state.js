/**
 * MotoPack — Centralized Application State Store
 * Satu sumber kebenaran untuk data persisten & UI state sementara.
 */

import {
  createDefaultState,
  loadFromStorage,
  saveToStorage,
  listenCrossTabSync
} from './storage.js';
import { nowIso } from './utils.js';

let appState = createDefaultState();
let storageBlocked = false;
let corruptedInfo = null;

/** Transient UI state (tidak disimpan ke LocalStorage) */
export const uiState = {
  activeTab: 'motor', // 'motor' | 'checklist' | 'touring' | 'pengaturan'
  selectedPosition: null,
  selectedBagId: null,
  bagSheetOpen: false,
  bagSheetExpanded: false,
  bagSearchQuery: '',
  highlightItemId: null,
  checklistFilter: 'all', // 'all' | 'unpacked' | 'packed' | 'essential' | 'unassigned'
  checklistGroupBy: 'bag', // 'bag' | 'group' | 'none'
  checklistSortBy: 'custom', // 'custom' | 'alpha' | 'status' | 'priority'
  checklistSearch: '',
  showArchivedTrips: false,
  returnTripSlug: null
};

const listeners = new Set();

export function initStore() {
  const result = loadFromStorage();
  appState = result.state;
  if (result.corruptedRaw !== null) {
    storageBlocked = true;
    corruptedInfo = {
      raw: result.corruptedRaw,
      error: result.error
    };
  }
  applyTheme();

  listenCrossTabSync((nextState) => {
    appState = nextState;
    applyTheme();
    ensureValidSelection();
    emit('sync');
  });

  // Dengarkan perubahan preferensi tema OS jika mode 'system'
  if (window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener?.('change', () => {
      if (appState.settings.theme === 'system') applyTheme();
    });
  }

  return { corruptedInfo };
}

export function isStorageBlocked() {
  return storageBlocked;
}

export function unlockCorruptedStorage(nextState) {
  storageBlocked = false;
  corruptedInfo = null;
  appState = nextState || createDefaultState();
  saveToStorage(appState);
  applyTheme();
  ensureValidSelection();
  emit('reset');
}

export function getState() {
  return appState;
}

export function getSettings() {
  return appState.settings;
}

export function getActiveTrip() {
  if (!appState.activeTripId) return null;
  return appState.trips.find((t) => t.id === appState.activeTripId) || null;
}

export function getBagById(trip, bagId) {
  if (!trip || !bagId) return null;
  return trip.bags.find((b) => b.id === bagId) || null;
}

export function getBagsAtPosition(trip, posId) {
  if (!trip) return [];
  const list = trip.bags.filter((b) => b.position === posId);
  if (posId === 'rear_seat') {
    list.sort((a, b) => a.layer - b.layer);
  }
  return list;
}

export function ensureValidSelection() {
  const trip = getActiveTrip();
  if (!trip) {
    uiState.selectedBagId = null;
    uiState.selectedPosition = null;
    uiState.bagSheetOpen = false;
    return;
  }
  if (uiState.selectedBagId) {
    const found = trip.bags.find((b) => b.id === uiState.selectedBagId);
    if (!found) {
      uiState.selectedBagId = null;
      uiState.bagSheetOpen = false;
    } else {
      uiState.selectedPosition = found.position;
    }
  }
}

export function applyTheme() {
  const pref = appState.settings?.theme || 'dark';
  let resolved = pref;
  if (pref === 'system') {
    resolved = window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches
      ? 'light'
      : 'dark';
  }
  document.documentElement.setAttribute('data-theme', resolved);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', resolved === 'light' ? '#EEF1EA' : '#151916');
  }
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function emit(reason = 'update') {
  for (const fn of listeners) {
    fn(appState, uiState, reason);
  }
}

/**
 * Lakukan mutasi pada state persisten, tandai updatedAt trip aktif,
 * simpan ke LocalStorage, lalu beritahu subscriber.
 */
export function mutate(mutator, { touchTrip = true, reason = 'mutate' } = {}) {
  if (storageBlocked) return false;
  const activeBefore = getActiveTrip();
  mutator(appState);
  if (touchTrip) {
    const trip = getActiveTrip() || activeBefore;
    if (trip && appState.trips.includes(trip)) {
      trip.updatedAt = nowIso();
    }
  }
  ensureValidSelection();
  applyTheme();
  saveToStorage(appState);
  emit(reason);
  return true;
}

export function updateUi(patch, reason = 'ui') {
  Object.assign(uiState, patch);
  emit(reason);
}
