/**
 * MotoPack — Settings Screen
 * Tema, pelacakan berat opsional, sembunyikan item terpacking, backup/restore,
 * install PWA, status offline, info penyimpanan, dan reset data aman.
 */

import {
  APP_VERSION,
  el,
  formatBytes,
  showToast,
  showConfirm,
  openModal
} from './utils.js';
import { icon } from './icons.js';
import { getState, getActiveTrip, mutate } from './state.js';
import { createDefaultState, getStorageInfo, clearCorruptBackup } from './storage.js';
import { exportAllBackup, exportSingleTripBackup, triggerImportBackup } from './backup.js';
import { canPromptInstall, promptInstall, isStandaloneMode } from './pwa.js';

function showManualInstallGuide() {
  openModal((close) =>
    el('div', { className: 'form-stack' }, [
      el('h3', { className: 'modal-title', text: 'Cara Pasang MotoPack' }),
      el('div', { className: 'card-secondary form-stack', style: { gap: '8px', fontSize: '0.82rem' } }, [
        el('div', {}, [el('strong', { text: 'Android (Chrome): ' }), 'Tap menu ⋮ di pojok kanan atas → pilih "Tambahkan ke layar utama" atau "Instal aplikasi".']),
        el('div', {}, [el('strong', { text: 'iPhone / iPad (Safari): ' }), 'Tap ikon Bagikan (Share) → pilih "Tambah ke Layar Utama" (Add to Home Screen).']),
        el('div', {}, [el('strong', { text: 'Desktop (Chrome/Edge): ' }), 'Klik ikon instal di kanan bilah alamat browser.'])
      ]),
      el('div', { className: 'modal-actions' }, [
        el('button', { type: 'button', className: 'btn btn-primary', text: 'Mengerti', onClick: close })
      ])
    ])
  );
}

export function renderSettingsView() {
  const state = getState();
  const activeTrip = getActiveTrip();
  const storageInfo = getStorageInfo();
  const online = navigator.onLine;
  const swReady = 'serviceWorker' in navigator && Boolean(navigator.serviceWorker.controller);

  const head = el('div', { className: 'page-head' }, [
    el('div', {}, [
      el('h1', { className: 'page-title', text: 'Pengaturan' }),
      el('p', { className: 'page-sub', text: `MotoPack v${APP_VERSION}` })
    ]),
    el('span', {
      className: `badge ${online ? 'badge-success' : 'badge-warning'}`,
      text: online ? 'Online' : 'Offline'
    })
  ]);

  // 1. Tampilan & Preferensi
  const themeTabs = el('div', { className: 'seg-tabs' }, [
    { id: 'dark', label: 'Gelap' },
    { id: 'light', label: 'Terang' },
    { id: 'system', label: 'Sistem' }
  ].map((opt) =>
    el('button', {
      type: 'button',
      className: `seg-tab ${state.settings.theme === opt.id ? 'active' : ''}`,
      text: opt.label,
      onClick: () => mutate((s) => { s.settings.theme = opt.id; }, { touchTrip: false })
    })
  ));

  const weightToggle = el('input', { type: 'checkbox' });
  weightToggle.checked = Boolean(state.settings.showWeight);
  weightToggle.addEventListener('change', () => {
    mutate((s) => { s.settings.showWeight = weightToggle.checked; }, { touchTrip: false });
  });

  const hidePackedToggle = el('input', { type: 'checkbox' });
  hidePackedToggle.checked = Boolean(state.settings.hidePackedItems);
  hidePackedToggle.addEventListener('change', () => {
    mutate((s) => { s.settings.hidePackedItems = hidePackedToggle.checked; }, { touchTrip: false });
  });

  const displayCard = el('section', { className: 'card form-stack' }, [
    el('span', { className: 'section-label', text: 'Tampilan & Packing' }),
    el('div', { className: 'field' }, [
      el('label', { className: 'field-label', text: 'Tema Aplikasi' }),
      themeTabs
    ]),
    el('label', { className: 'toggle-row', style: { cursor: 'pointer' } }, [
      el('div', { className: 'toggle-info' }, [
        el('div', { className: 'toggle-title', text: 'Tampilkan pelacakan berat' }),
        el('div', { className: 'toggle-sub', text: 'Menampilkan estimasi berat diketahui (opsional).' })
      ]),
      el('span', { className: 'switch' }, [weightToggle, el('span', { className: 'switch-track' })])
    ]),
    el('label', { className: 'toggle-row', style: { cursor: 'pointer' } }, [
      el('div', { className: 'toggle-info' }, [
        el('div', { className: 'toggle-title', text: 'Sembunyikan item sudah packing' }),
        el('div', { className: 'toggle-sub', text: 'Fokus hanya pada item yang belum masuk tas.' })
      ]),
      el('span', { className: 'switch' }, [hidePackedToggle, el('span', { className: 'switch-track' })])
    ])
  ]);

  // 2. Backup & Restore
  const backupCard = el('section', { className: 'card form-stack' }, [
    el('span', { className: 'section-label', text: 'Backup & Restore (JSON)' }),
    el('p', {
      className: 'text-muted',
      style: { fontSize: '0.8rem', lineHeight: 1.45 },
      text: 'Semua data MotoPack disimpan secara lokal di browser perangkat ini dan tidak tersinkronisasi otomatis antar perangkat. Ekspor backup secara berkala.'
    }),
    el('button', {
      type: 'button',
      className: 'btn btn-secondary btn-block',
      onClick: () => exportAllBackup()
    }, [icon('download', 16), el('span', { text: 'Ekspor Semua Data (JSON)' })]),
    activeTrip
      ? el('button', {
        type: 'button',
        className: 'btn btn-ghost btn-block',
        onClick: () => exportSingleTripBackup(activeTrip)
      }, [icon('file-down', 16), el('span', { text: `Ekspor Trip Aktif: ${activeTrip.name}` })])
      : null,
    el('button', {
      type: 'button',
      className: 'btn btn-secondary btn-block',
      onClick: () => triggerImportBackup()
    }, [icon('upload', 16), el('span', { text: 'Impor File Backup (JSON)' })])
  ]);

  // 3. Aplikasi & Offline (PWA)
  const pwaCard = el('section', { className: 'card form-stack' }, [
    el('span', { className: 'section-label', text: 'Aplikasi & Offline (PWA)' }),
    el('div', { className: 'weight-grid' }, [
      el('div', { className: 'weight-stat' }, [
        el('div', { className: 'weight-stat-label', text: 'Mode Offline' }),
        el('div', { className: `weight-stat-value ${swReady ? 'text-success' : 'text-muted'}`, text: swReady ? 'Siap Offline' : 'Memuat Cache' })
      ]),
      el('div', { className: 'weight-stat' }, [
        el('div', { className: 'weight-stat-label', text: 'Versi' }),
        el('div', { className: 'weight-stat-value tabular', text: `v${APP_VERSION}` })
      ])
    ]),
    isStandaloneMode()
      ? el('div', { className: 'badge badge-success', text: 'Terpasang sebagai aplikasi' })
      : el('button', {
        type: 'button',
        className: 'btn btn-primary btn-block',
        onClick: async () => {
          if (canPromptInstall()) {
            const accepted = await promptInstall();
            if (accepted) showToast('MotoPack dipasang!', 'success');
          } else {
            showManualInstallGuide();
          }
        }
      }, [icon('smartphone', 16), el('span', { text: 'Instal Aplikasi MotoPack' })])
  ]);

  // 4. Informasi Penyimpanan & Zona Berbahaya
  const storageCard = el('section', { className: 'card form-stack' }, [
    el('span', { className: 'section-label', text: 'Penyimpanan Lokal' }),
    el('div', { className: 'weight-grid' }, [
      el('div', { className: 'weight-stat' }, [
        el('div', { className: 'weight-stat-label', text: 'Penggunaan Data' }),
        el('div', { className: 'weight-stat-value tabular', text: formatBytes(storageInfo.bytes) })
      ]),
      el('div', { className: 'weight-stat' }, [
        el('div', { className: 'weight-stat-label', text: 'Jumlah Trip' }),
        el('div', { className: 'weight-stat-value tabular', text: `${state.trips.length} trip` })
      ])
    ]),
    el('div', { className: 'field-hint mono', text: `Key: ${storageInfo.key}` }),
    el('div', { className: 'divider', style: { margin: '4px 0' } }),
    el('button', {
      type: 'button',
      className: 'btn btn-danger btn-block',
      onClick: async () => {
        const ok = await showConfirm({
          title: 'Reset Semua Data MotoPack?',
          description: 'Seluruh trip, tas, dan checklist di browser ini akan dihapus permanen. Pastikan kamu sudah mengekspor backup jika masih diperlukan.',
          confirmLabel: 'Hapus & Reset',
          danger: true
        });
        if (!ok) return;
        const fresh = createDefaultState();
        clearCorruptBackup();
        mutate((s) => {
          s.schemaVersion = fresh.schemaVersion;
          s.activeTripId = null;
          s.settings = fresh.settings;
          s.trips = [];
        }, { touchTrip: false, reason: 'reset-all' });
        showToast('Seluruh data aplikasi telah direset.', 'default');
      }
    }, [icon('trash-2', 16), el('span', { text: 'Reset Semua Data Aplikasi' })])
  ]);

  return el('div', { className: 'section-stack' }, [
    head,
    displayCard,
    backupCard,
    pwaCard,
    storageCard
  ]);
}
