/**
 * MotoPack — JSON Backup & Restore
 * Validasi ketat sebelum impor, preview, pilihan Gabungkan vs Ganti Semua,
 * dan penyelesaian konflik ID dengan aman.
 */

import {
  SCHEMA_VERSION,
  el,
  todayIso,
  downloadJson,
  showToast,
  openModal
} from './utils.js';
import { icon } from './icons.js';
import { getState, getActiveTrip, mutate } from './state.js';
import { migrateAndValidateState, sanitizeTrip } from './storage.js';
import { cloneTripWithNewIds } from './trips.js';

export function exportAllBackup() {
  const state = getState();
  const payload = {
    app: 'MotoPack',
    exportedAt: new Date().toISOString(),
    ...state
  };
  downloadJson(`motopack-backup-${todayIso()}.json`, payload);
  showToast('Backup seluruh data berhasil diunduh.', 'success');
}

export function exportSingleTripBackup(trip) {
  const target = trip || getActiveTrip();
  if (!target) {
    showToast('Tidak ada trip aktif untuk diekspor.', 'warning');
    return;
  }
  const state = getState();
  const payload = {
    app: 'MotoPack',
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    activeTripId: target.id,
    settings: state.settings,
    trips: [target]
  };
  downloadJson(`motopack-trip-${todayIso()}.json`, payload);
  showToast(`Trip "${target.name}" berhasil diekspor.`, 'success');
}

/** Validasi teks JSON backup tanpa mengeksekusi kode apa pun */
export function parseAndValidateBackup(jsonText) {
  let raw;
  try {
    raw = JSON.parse(jsonText);
  } catch {
    throw new Error('File bukan JSON yang valid.');
  }

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Format isi backup tidak dikenali.');
  }
  if (!('schemaVersion' in raw)) {
    throw new Error('Field schemaVersion tidak ditemukan.');
  }
  if (!Array.isArray(raw.trips)) {
    throw new Error('Field trips harus berupa daftar.');
  }

  const validated = migrateAndValidateState(raw);
  if (validated.trips.length === 0) {
    throw new Error('File backup tidak memiliki trip yang valid.');
  }

  // Hitung ringkasan preview
  let bagCount = 0;
  let itemCount = 0;
  for (const t of validated.trips) {
    bagCount += t.bags.length;
    itemCount += t.unassignedItems.length;
    for (const b of t.bags) itemCount += b.items.length;
  }

  return {
    data: validated,
    summary: {
      tripCount: validated.trips.length,
      bagCount,
      itemCount,
      tripNames: validated.trips.map((t) => t.name)
    }
  };
}

/** Buka pemilih file JSON dan tampilkan modal preview + konfirmasi */
export function triggerImportBackup() {
  const fileInput = document.createElement('input');
  fileInput.type = 'file';
  fileInput.accept = 'application/json,.json';
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      showToast('Ukuran file terlalu besar (maks 10 MB).', 'danger');
      return;
    }
    try {
      const text = await file.text();
      const parsed = parseAndValidateBackup(text);
      openImportPreviewModal(file.name, parsed);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Gagal membaca file backup.', 'danger', { duration: 5000 });
    }
  });
  fileInput.click();
}

function openImportPreviewModal(filename, { data, summary }) {
  let mode = 'merge'; // 'merge' | 'replace'

  openModal((close) => {
    const mergeRadio = el('input', { type: 'radio', name: 'import-mode', value: 'merge', checked: true });
    const replaceRadio = el('input', { type: 'radio', name: 'import-mode', value: 'replace' });
    const backupBeforeBox = el('div', { className: 'status-banner warning hidden' });

    const confirmBtn = el('button', {
      type: 'button',
      className: 'btn btn-primary',
      text: 'Konfirmasi Impor',
      onClick: () => {
        mutate((s) => {
          if (mode === 'replace') {
            s.schemaVersion = SCHEMA_VERSION;
            s.settings = { ...data.settings };
            s.trips = data.trips.map((t) => sanitizeTrip(t)).filter(Boolean);
            s.activeTripId = data.activeTripId || s.trips[0]?.id || null;
          } else {
            const existingIds = new Set(s.trips.map((t) => t.id));
            let lastId = s.activeTripId;
            for (const incoming of data.trips) {
              const safeTrip = cloneTripWithNewIds(incoming, {
                newName: incoming.name,
                preservePacked: true
              });
              s.trips.push(safeTrip);
              existingIds.add(safeTrip.id);
              lastId = safeTrip.id;
            }
            s.activeTripId = lastId;
          }
        }, { touchTrip: false, reason: 'import' });
        close();
        showToast(
          mode === 'replace'
            ? 'Seluruh data berhasil diganti dari backup.'
            : `${summary.tripCount} trip berhasil digabungkan.`,
          'success'
        );
      }
    });

    const syncMode = () => {
      mode = replaceRadio.checked ? 'replace' : 'merge';
      backupBeforeBox.classList.toggle('hidden', mode !== 'replace');
      confirmBtn.className = `btn ${mode === 'replace' ? 'btn-danger-solid' : 'btn-primary'}`;
    };
    mergeRadio.addEventListener('change', syncMode);
    replaceRadio.addEventListener('change', syncMode);

    backupBeforeBox.appendChild(icon('alert-triangle', 18, 'text-warning'));
    backupBeforeBox.appendChild(
      el('div', { style: { flex: 1, fontSize: '0.78rem' } }, [
        el('div', { text: 'Semua trip saat ini akan diganti.' }),
        el('button', {
          type: 'button',
          className: 'btn btn-sm btn-secondary',
          style: { marginTop: '6px' },
          text: 'Unduh Backup Saat Ini Dulu',
          onClick: () => exportAllBackup()
        })
      ])
    );

    return el('div', { className: 'form-stack' }, [
      el('h3', { className: 'modal-title', text: 'Preview Impor Backup' }),
      el('div', { className: 'card-secondary form-stack', style: { gap: '6px' } }, [
        el('div', { style: { fontSize: '0.78rem', fontWeight: 700 }, className: 'truncate', text: filename }),
        el('div', { className: 'text-muted', style: { fontSize: '0.78rem' }, text: `${summary.tripCount} trip • ${summary.bagCount} tas • ${summary.itemCount} barang` }),
        el('ul', { style: { fontSize: '0.76rem', color: 'var(--text-secondary)', paddingLeft: '14px', listStyle: 'disc' } },
          summary.tripNames.slice(0, 6).map((name) => el('li', { text: name }))
        )
      ]),
      el('label', { className: 'card-secondary', style: { display: 'flex', gap: '10px', cursor: 'pointer', alignItems: 'flex-start' } }, [
        mergeRadio,
        el('div', {}, [
          el('div', { style: { fontWeight: 700, fontSize: '0.84rem' }, text: 'Gabungkan dengan data saat ini' }),
          el('div', { className: 'text-muted', style: { fontSize: '0.74rem' }, text: 'Trip yang diimpor ditambahkan sebagai trip baru tanpa menghapus trip lama.' })
        ])
      ]),
      el('label', { className: 'card-secondary', style: { display: 'flex', gap: '10px', cursor: 'pointer', alignItems: 'flex-start' } }, [
        replaceRadio,
        el('div', {}, [
          el('div', { style: { fontWeight: 700, fontSize: '0.84rem' }, text: 'Ganti semua data aplikasi' }),
          el('div', { className: 'text-muted', style: { fontSize: '0.74rem' }, text: 'Menimpa seluruh trip dan pengaturan dengan isi file backup.' })
        ])
      ]),
      backupBeforeBox,
      el('div', { className: 'modal-actions' }, [
        el('button', { type: 'button', className: 'btn btn-secondary', text: 'Batal', onClick: close }),
        confirmBtn
      ])
    ]);
  });
}
