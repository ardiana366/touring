/**
 * MotoPack — Trip Management & First-Time Welcome Screen
 */

import {
  el,
  uid,
  nowIso,
  formatDateId,
  getTripDurationLabel,
  showToast,
  showConfirm,
  openModal
} from './utils.js';
import { icon } from './icons.js';
import { getState, mutate, uiState, updateUi } from './state.js';
import { getTripProgress } from './progress.js';
import { createSampleTrip } from './sampleData.js';

/** Deep-clone trip dengan ID baru untuk fitur duplikasi / template */
export function cloneTripWithNewIds(sourceTrip, { newName, preservePacked = false } = {}) {
  const now = nowIso();
  const clonedBags = (sourceTrip.bags || []).map((bag) => {
    const groupIdMap = new Map();
    const groups = (bag.groups || []).map((g) => {
      const nextGid = uid('grp');
      groupIdMap.set(g.id, nextGid);
      return {
        ...g,
        id: nextGid,
        collapsed: false
      };
    });
    const items = (bag.items || []).map((it) => ({
      ...it,
      id: uid('item'),
      groupId: it.groupId && groupIdMap.has(it.groupId) ? groupIdMap.get(it.groupId) : null,
      packed: preservePacked ? Boolean(it.packed) : false
    }));
    return {
      ...bag,
      id: uid('bag'),
      groups,
      items
    };
  });

  const clonedUnassigned = (sourceTrip.unassignedItems || []).map((it) => ({
    ...it,
    id: uid('item'),
    groupId: null,
    packed: preservePacked ? Boolean(it.packed) : false
  }));

  return {
    ...sourceTrip,
    id: uid('trip'),
    name: newName || `${sourceTrip.name} (Salinan)`,
    archived: false,
    createdAt: now,
    updatedAt: now,
    bags: clonedBags,
    unassignedItems: clonedUnassigned
  };
}

/** Welcome screen saat aplikasi pertama kali dibuka (belum ada trip) */
export function renderWelcomeScreen(onTripCreated) {
  const nameInput = el('input', {
    className: 'input',
    type: 'text',
    required: true,
    maxlength: 80,
    placeholder: 'Contoh: Touring Bandung – Dieng'
  });
  const destInput = el('input', {
    className: 'input',
    type: 'text',
    maxlength: 100,
    placeholder: 'Contoh: Dieng, Wonosobo (opsional)'
  });
  const departInput = el('input', { className: 'input', type: 'date' });
  const returnInput = el('input', { className: 'input', type: 'date' });
  const motoInput = el('input', {
    className: 'input',
    type: 'text',
    maxlength: 60,
    placeholder: 'Contoh: Yamaha XSR 155 (opsional)'
  });

  const form = el('form', {
    className: 'card form-stack',
    onSubmit: (e) => {
      e.preventDefault();
      const name = nameInput.value.trim();
      if (!name) {
        nameInput.focus();
        showToast('Nama touring wajib diisi.', 'warning');
        return;
      }
      if (departInput.value && returnInput.value && returnInput.value < departInput.value) {
        showToast('Tanggal pulang tidak boleh sebelum berangkat.', 'warning');
        return;
      }
      const now = nowIso();
      const newTrip = {
        id: uid('trip'),
        name,
        destination: destInput.value.trim(),
        departureDate: departInput.value,
        returnDate: returnInput.value,
        motorcycleName: motoInput.value.trim(),
        notes: '',
        archived: false,
        createdAt: now,
        updatedAt: now,
        bags: [],
        unassignedItems: []
      };
      mutate((s) => {
        s.trips.push(newTrip);
        s.activeTripId = newTrip.id;
      }, { touchTrip: false, reason: 'trip-create' });
      showToast('Trip pertama dibuat! Tap slot motor untuk pasang tas.', 'success');
      onTripCreated?.();
    }
  }, [
    el('h2', { className: 'card-title', text: 'Buat Trip Touring Pertamamu' }),
    el('p', {
      className: 'text-muted',
      style: { fontSize: '0.8rem', marginBottom: '4px' },
      text: 'Mulai dengan motor kosong agar kamu bebas mengatur posisi & jenis bagasi sendiri.'
    }),
    el('div', { className: 'field' }, [
      el('label', { className: 'field-label', text: 'Nama Touring *' }),
      nameInput
    ]),
    el('div', { className: 'field' }, [
      el('label', { className: 'field-label', text: 'Tujuan (opsional)' }),
      destInput
    ]),
    el('div', { className: 'form-row' }, [
      el('div', { className: 'field' }, [
        el('label', { className: 'field-label', text: 'Tanggal Berangkat' }),
        departInput
      ]),
      el('div', { className: 'field' }, [
        el('label', { className: 'field-label', text: 'Tanggal Pulang' }),
        returnInput
      ])
    ]),
    el('div', { className: 'field' }, [
      el('label', { className: 'field-label', text: 'Nama Motor (opsional)' }),
      motoInput
    ]),
    el('button', { type: 'submit', className: 'btn btn-primary btn-block', style: { marginTop: '4px' } }, [
      icon('plus', 17),
      el('span', { text: 'Mulai Atur Bagasi Motor' })
    ]),
    el('div', { className: 'divider', style: { margin: '6px 0' } }),
    el('button', {
      type: 'button',
      className: 'btn btn-secondary btn-block',
      onClick: () => {
        const sample = createSampleTrip();
        mutate((s) => {
          s.trips.push(sample);
          s.activeTripId = sample.id;
        }, { touchTrip: false, reason: 'trip-sample' });
        showToast('Contoh trip dimuat untuk eksplorasi.', 'success');
        onTripCreated?.();
      }
    }, [
      icon('compass', 16),
      el('span', { text: 'Coba Contoh Trip' })
    ])
  ]);

  return el('div', { className: 'section-stack' }, [
    el('section', { className: 'welcome-hero' }, [
      el('div', { className: 'welcome-logo' }, [icon('bike', 34)]),
      el('h1', { className: 'welcome-title', text: 'MotoPack' }),
      el('p', {
        className: 'welcome-sub',
        text: 'Perencana packing touring motor berbasis visualisasi tampak atas. Atur posisi tas, lacak progres barang, dan temukan perlengkapanmu dalam hitungan detik — 100% offline.'
      })
    ]),
    form
  ]);
}

/** Modal Buat / Edit Trip */
export function openTripFormModal(existingTrip = null) {
  const isEdit = Boolean(existingTrip);
  const nameInput = el('input', {
    className: 'input', type: 'text', required: true, maxlength: 80,
    value: existingTrip?.name || '', placeholder: 'Contoh: Touring Dieng'
  });
  const destInput = el('input', {
    className: 'input', type: 'text', maxlength: 100,
    value: existingTrip?.destination || '', placeholder: 'Tujuan perjalanan (opsional)'
  });
  const departInput = el('input', { className: 'input', type: 'date', value: existingTrip?.departureDate || '' });
  const returnInput = el('input', { className: 'input', type: 'date', value: existingTrip?.returnDate || '' });
  const motoInput = el('input', {
    className: 'input', type: 'text', maxlength: 60,
    value: existingTrip?.motorcycleName || '', placeholder: 'Contoh: Yamaha XSR 155'
  });
  const notesInput = el('textarea', {
    className: 'textarea', placeholder: 'Catatan rute atau pengingat trip (opsional)'
  });
  notesInput.value = existingTrip?.notes || '';

  openModal((close) => {
    const form = el('form', {
      className: 'form-stack',
      onSubmit: (e) => {
        e.preventDefault();
        const name = nameInput.value.trim();
        if (!name) {
          showToast('Nama touring wajib diisi.', 'warning');
          nameInput.focus();
          return;
        }
        if (departInput.value && returnInput.value && returnInput.value < departInput.value) {
          showToast('Tanggal pulang tidak boleh sebelum berangkat.', 'warning');
          return;
        }
        if (isEdit) {
          mutate((s) => {
            const t = s.trips.find((x) => x.id === existingTrip.id);
            if (!t) return;
            t.name = name;
            t.destination = destInput.value.trim();
            t.departureDate = departInput.value;
            t.returnDate = returnInput.value;
            t.motorcycleName = motoInput.value.trim();
            t.notes = notesInput.value;
            t.updatedAt = nowIso();
          }, { touchTrip: false, reason: 'trip-edit' });
          showToast('Informasi trip diperbarui.', 'success');
        } else {
          const now = nowIso();
          const newTrip = {
            id: uid('trip'),
            name,
            destination: destInput.value.trim(),
            departureDate: departInput.value,
            returnDate: returnInput.value,
            motorcycleName: motoInput.value.trim(),
            notes: notesInput.value,
            archived: false,
            createdAt: now,
            updatedAt: now,
            bags: [],
            unassignedItems: []
          };
          mutate((s) => {
            s.trips.push(newTrip);
            s.activeTripId = newTrip.id;
          }, { touchTrip: false, reason: 'trip-create' });
          showToast('Trip baru dibuat.', 'success');
        }
        close();
      }
    }, [
      el('h3', { className: 'modal-title', text: isEdit ? 'Edit Informasi Trip' : 'Buat Trip Touring Baru' }),
      el('div', { className: 'field' }, [el('label', { className: 'field-label', text: 'Nama Touring *' }), nameInput]),
      el('div', { className: 'field' }, [el('label', { className: 'field-label', text: 'Tujuan' }), destInput]),
      el('div', { className: 'form-row' }, [
        el('div', { className: 'field' }, [el('label', { className: 'field-label', text: 'Berangkat' }), departInput]),
        el('div', { className: 'field' }, [el('label', { className: 'field-label', text: 'Pulang' }), returnInput])
      ]),
      el('div', { className: 'field' }, [el('label', { className: 'field-label', text: 'Nama Motor' }), motoInput]),
      el('div', { className: 'field' }, [el('label', { className: 'field-label', text: 'Catatan' }), notesInput]),
      el('div', { className: 'modal-actions' }, [
        el('button', { type: 'button', className: 'btn btn-secondary', text: 'Batal', onClick: close }),
        el('button', { type: 'submit', className: 'btn btn-primary', text: isEdit ? 'Simpan' : 'Buat Trip' })
      ])
    ]);
    return form;
  });
}

/** Modal Duplikasi Trip */
function openDuplicateModal(trip) {
  const nameInput = el('input', {
    className: 'input', type: 'text', required: true, value: `${trip.name} (Salinan)`
  });
  const keepCheck = el('input', { type: 'checkbox' });

  openModal((close) =>
    el('form', {
      className: 'form-stack',
      onSubmit: (e) => {
        e.preventDefault();
        const copy = cloneTripWithNewIds(trip, {
          newName: nameInput.value.trim() || `${trip.name} (Salinan)`,
          preservePacked: keepCheck.checked
        });
        mutate((s) => {
          s.trips.push(copy);
          s.activeTripId = copy.id;
        }, { touchTrip: false, reason: 'trip-duplicate' });
        showToast('Trip berhasil diduplikasi & diaktifkan.', 'success');
        close();
      }
    }, [
      el('h3', { className: 'modal-title', text: 'Duplikasi Trip sebagai Template' }),
      el('p', {
        className: 'modal-desc',
        style: { marginBottom: '4px' },
        text: 'Konfigurasi tas, grup, dan seluruh item akan disalin dengan ID independen baru.'
      }),
      el('div', { className: 'field' }, [
        el('label', { className: 'field-label', text: 'Nama Trip Baru' }),
        nameInput
      ]),
      el('label', { className: 'toggle-row', style: { cursor: 'pointer' } }, [
        el('div', { className: 'toggle-info' }, [
          el('div', { className: 'toggle-title', text: 'Pertahankan status sudah packing' }),
          el('div', { className: 'toggle-sub', text: 'Secara default semua item direset ke belum packing.' })
        ]),
        el('span', { className: 'switch' }, [keepCheck, el('span', { className: 'switch-track' })])
      ]),
      el('div', { className: 'modal-actions' }, [
        el('button', { type: 'button', className: 'btn btn-secondary', text: 'Batal', onClick: close }),
        el('button', { type: 'submit', className: 'btn btn-primary', text: 'Duplikasi' })
      ])
    ])
  );
}

/** Quick Trip Switcher Modal dari Header */
export function openTripSwitcherModal() {
  const state = getState();
  openModal((close) => {
    const list = el('div', { className: 'menu-list' });
    const sorted = [...state.trips].sort((a, b) => Number(a.archived) - Number(b.archived));
    for (const trip of sorted) {
      const p = getTripProgress(trip);
      const isActive = trip.id === state.activeTripId;
      list.appendChild(
        el('button', {
          type: 'button',
          className: 'menu-item-btn',
          style: isActive ? { borderColor: 'var(--accent)', background: 'var(--accent-soft)' } : {},
          onClick: () => {
            mutate((s) => {
              s.activeTripId = trip.id;
            }, { touchTrip: false, reason: 'trip-switch' });
            close();
            showToast(`Trip aktif: ${trip.name}`, 'default');
          }
        }, [
          icon(isActive ? 'check-circle-2' : 'compass', 17, isActive ? 'text-accent' : ''),
          el('div', { style: { flex: 1, minWidth: 0 } }, [
            el('div', { className: 'truncate', text: trip.name }),
            el('div', {
              className: 'text-muted',
              style: { fontSize: '0.7rem', fontWeight: 500 },
              text: `${trip.bags.length} tas • ${p.packed}/${p.total} (${p.pct}%)${trip.archived ? ' • Arsip' : ''}`
            })
          ])
        ])
      );
    }

    return el('div', { className: 'form-stack' }, [
      el('h3', { className: 'modal-title', text: 'Pilih Trip Touring' }),
      list,
      el('div', { className: 'modal-actions' }, [
        el('button', {
          type: 'button',
          className: 'btn btn-secondary',
          text: 'Tutup',
          onClick: close
        }),
        el('button', {
          type: 'button',
          className: 'btn btn-primary',
          onClick: () => {
            close();
            openTripFormModal(null);
          }
        }, [icon('plus', 15), el('span', { text: 'Trip Baru' })])
      ])
    ]);
  });
}

/** Render Tab Touring */
export function renderTripsView(onSwitchToMotor) {
  const state = getState();
  const activeTrips = state.trips.filter((t) => !t.archived);
  const archivedTrips = state.trips.filter((t) => t.archived);
  const listToShow = uiState.showArchivedTrips ? archivedTrips : activeTrips;

  const header = el('div', { className: 'page-head' }, [
    el('div', {}, [
      el('h1', { className: 'page-title', text: 'Daftar Touring' }),
      el('p', { className: 'page-sub', text: `${activeTrips.length} aktif • ${archivedTrips.length} arsip` })
    ]),
    el('button', {
      type: 'button',
      className: 'btn btn-primary btn-sm',
      onClick: () => openTripFormModal(null)
    }, [icon('plus', 15), el('span', { text: 'Trip Baru' })])
  ]);

  const tabs = el('div', { className: 'seg-tabs' }, [
    el('button', {
      type: 'button',
      className: `seg-tab ${!uiState.showArchivedTrips ? 'active' : ''}`,
      text: `Aktif (${activeTrips.length})`,
      onClick: () => updateUi({ showArchivedTrips: false })
    }),
    el('button', {
      type: 'button',
      className: `seg-tab ${uiState.showArchivedTrips ? 'active' : ''}`,
      text: `Arsip (${archivedTrips.length})`,
      onClick: () => updateUi({ showArchivedTrips: true })
    })
  ]);

  const cardsWrap = el('div', { className: 'section-stack' });
  if (listToShow.length === 0) {
    cardsWrap.appendChild(
      el('div', { className: 'empty-state' }, [
        el('div', { className: 'empty-state-icon' }, [icon(uiState.showArchivedTrips ? 'archive' : 'compass', 24)]),
        el('div', { className: 'empty-state-title', text: uiState.showArchivedTrips ? 'Belum ada trip diarsipkan' : 'Belum ada trip aktif' }),
        el('p', { className: 'empty-state-desc', text: uiState.showArchivedTrips ? 'Trip yang sudah selesai bisa diarsipkan agar daftar tetap rapi.' : 'Buat trip baru atau muat contoh trip untuk mulai.' }),
        !uiState.showArchivedTrips
          ? el('div', { style: { display: 'flex', gap: '8px', marginTop: '6px', flexWrap: 'wrap', justifyContent: 'center' } }, [
            el('button', { type: 'button', className: 'btn btn-primary btn-sm', text: 'Buat Trip Baru', onClick: () => openTripFormModal(null) }),
            el('button', {
              type: 'button',
              className: 'btn btn-secondary btn-sm',
              text: 'Coba Contoh Trip',
              onClick: () => {
                const sample = createSampleTrip();
                mutate((s) => {
                  s.trips.push(sample);
                  s.activeTripId = sample.id;
                }, { touchTrip: false });
                showToast('Contoh trip dimuat.', 'success');
              }
            })
          ])
          : null
      ])
    );
  } else {
    for (const trip of listToShow) {
      const p = getTripProgress(trip);
      const isActive = trip.id === state.activeTripId;
      const dur = getTripDurationLabel(trip.departureDate, trip.returnDate);
      const meta = [];
      if (trip.destination) meta.push(trip.destination);
      if (trip.departureDate) meta.push(formatDateId(trip.departureDate));
      if (dur) meta.push(dur);
      if (trip.motorcycleName) meta.push(trip.motorcycleName);

      cardsWrap.appendChild(
        el('article', {
          className: 'card',
          style: isActive ? { borderColor: 'var(--accent)' } : {}
        }, [
          el('div', { className: 'card-title-row' }, [
            el('div', { style: { minWidth: 0, flex: 1 } }, [
              el('div', { style: { display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' } }, [
                el('h2', { className: 'card-title', text: trip.name }),
                isActive ? el('span', { className: 'badge badge-accent', text: 'Aktif' }) : null,
                trip.archived ? el('span', { className: 'badge badge-neutral', text: 'Arsip' }) : null
              ]),
              meta.length
                ? el('div', { className: 'trip-summary-meta', style: { marginTop: '4px' } }, meta.map((m) => el('span', { text: m })))
                : null
            ]),
            el('div', { className: 'trip-summary-pct', style: { fontSize: '1.15rem' }, text: `${p.pct}%` })
          ]),
          el('div', { className: 'progress-track sm', style: { margin: '8px 0' } }, [
            el('div', { className: `progress-fill status-${p.status}`, style: { width: `${p.pct}%` } })
          ]),
          el('div', { className: 'trip-summary-stats', style: { marginBottom: '12px' } }, [
            el('span', { text: `${trip.bags.length} tas • ${p.packed}/${p.total} barang` }),
            trip.unassignedItems.length > 0
              ? el('span', { className: 'text-warning', text: `${trip.unassignedItems.length} belum dialokasikan` })
              : null
          ]),
          el('div', { style: { display: 'flex', flexWrap: 'wrap', gap: '6px' } }, [
            !isActive
              ? el('button', {
                type: 'button',
                className: 'btn btn-primary btn-sm',
                text: 'Aktifkan',
                onClick: () => {
                  mutate((s) => { s.activeTripId = trip.id; }, { touchTrip: false });
                  showToast(`Trip aktif: ${trip.name}`, 'success');
                  onSwitchToMotor?.();
                }
              })
              : el('button', {
                type: 'button',
                className: 'btn btn-secondary btn-sm',
                text: 'Buka Motor',
                onClick: () => onSwitchToMotor?.()
              }),
            el('button', {
              type: 'button',
              className: 'btn btn-secondary btn-sm',
              onClick: () => openTripFormModal(trip)
            }, [icon('pencil', 13), el('span', { text: 'Edit' })]),
            el('button', {
              type: 'button',
              className: 'btn btn-secondary btn-sm',
              onClick: () => openDuplicateModal(trip)
            }, [icon('copy', 13), el('span', { text: 'Duplikasi' })]),
            el('button', {
              type: 'button',
              className: 'btn btn-ghost btn-sm',
              onClick: async () => {
                const ok = await showConfirm({
                  title: 'Reset Status Packing?',
                  description: `Semua centang barang di "${trip.name}" akan dikembalikan ke Belum Packing.`,
                  confirmLabel: 'Reset Packing',
                  danger: true
                });
                if (!ok) return;
                mutate((s) => {
                  const t = s.trips.find((x) => x.id === trip.id);
                  if (!t) return;
                  t.bags.forEach((b) => b.items.forEach((i) => { i.packed = false; }));
                  t.unassignedItems.forEach((i) => { i.packed = false; });
                  t.updatedAt = nowIso();
                }, { touchTrip: false });
                showToast('Status packing direset.', 'default');
              }
            }, [icon('rotate-ccw', 13), el('span', { text: 'Reset' })]),
            el('button', {
              type: 'button',
              className: 'btn btn-ghost btn-sm',
              onClick: () => {
                mutate((s) => {
                  const t = s.trips.find((x) => x.id === trip.id);
                  if (t) {
                    t.archived = !t.archived;
                    t.updatedAt = nowIso();
                  }
                }, { touchTrip: false });
                showToast(trip.archived ? 'Trip dikembalikan ke aktif.' : 'Trip diarsipkan.', 'default');
              }
            }, [icon(trip.archived ? 'archive-restore' : 'archive', 13), el('span', { text: trip.archived ? 'Pulihkan' : 'Arsip' })]),
            el('button', {
              type: 'button',
              className: 'btn btn-danger btn-sm',
              onClick: async () => {
                const ok = await showConfirm({
                  title: 'Hapus Trip?',
                  description: `Trip "${trip.name}" beserta semua tas dan itemnya akan dihapus permanen.`,
                  confirmLabel: 'Hapus',
                  danger: true
                });
                if (!ok) return;
                mutate((s) => {
                  s.trips = s.trips.filter((x) => x.id !== trip.id);
                  if (s.activeTripId === trip.id) {
                    const next = s.trips.find((x) => !x.archived) || s.trips[0] || null;
                    s.activeTripId = next ? next.id : null;
                  }
                }, { touchTrip: false });
                showToast('Trip dihapus.', 'default');
              }
            }, [icon('trash-2', 13), el('span', { text: 'Hapus' })])
          ])
        ])
      );
    }
  }

  return el('div', { className: 'section-stack' }, [
    header,
    tabs,
    cardsWrap,
    activeTrips.length > 0 && !uiState.showArchivedTrips
      ? el('button', {
        type: 'button',
        className: 'btn btn-ghost btn-block',
        onClick: () => {
          const sample = createSampleTrip();
          mutate((s) => {
            s.trips.push(sample);
            s.activeTripId = sample.id;
          }, { touchTrip: false });
          showToast('Contoh trip ditambahkan.', 'success');
        }
      }, [icon('compass', 15), el('span', { text: 'Tambahkan Contoh Trip untuk Eksplorasi' })])
      : null
  ]);
}
