/**
 * MotoPack — Luggage Management, Rear-Seat Stacking & Bag Detail Sheet
 */

import {
  POSITIONS,
  POSITION_MAP,
  LUGGAGE_TYPE_MAP,
  el,
  uid,
  getPositionLabel,
  getLuggageTypeLabel,
  formatWeight,
  showToast,
  showConfirm,
  openModal
} from './utils.js';
import { icon } from './icons.js';
import {
  mutate,
  getActiveTrip,
  getBagById,
  getBagsAtPosition,
  getSettings,
  uiState,
  updateUi
} from './state.js';
import { getBagProgress, getGroupProgress, getBagWeightInfo, getStatusLabel } from './progress.js';
import { renderStackSideDiagram } from './motorcycle.js';
import {
  openGroupFormModal,
  toggleGroupCollapse,
  openGroupActionsMenu
} from './groups.js';
import { openItemFormModal, renderItemRow } from './checklist.js';

/** Hitung posisi yang tersedia (belum terisi, atau rear_seat yang stackable) */
function getAvailablePositions(trip, currentBag = null) {
  const occupied = new Set(
    trip.bags
      .filter((b) => !currentBag || b.id !== currentBag.id)
      .filter((b) => !POSITION_MAP[b.position]?.stackable)
      .map((b) => b.position)
  );
  return POSITIONS.filter((p) => p.stackable || !occupied.has(p.id));
}

/** Modal / Bottom Sheet Tambah atau Edit Tas */
export function openBagFormModal({ position = null, existingBag = null, onSaved = null } = {}) {
  const trip = getActiveTrip();
  if (!trip) return;
  const isEdit = Boolean(existingBag);
  const availPositions = getAvailablePositions(trip, existingBag);
  if (!isEdit && availPositions.length === 0) {
    showToast('Semua posisi bagasi sudah terisi.', 'warning');
    return;
  }

  const defaultPos = existingBag?.position
    || (position && availPositions.some((p) => p.id === position) ? position : availPositions[0].id);

  const posSelect = el('select', { className: 'select' },
    availPositions.map((p) => {
      const extra = p.stackable ? ' (Bisa Ditumpuk)' : '';
      return el('option', { value: p.id, text: `${p.label}${extra}` });
    })
  );
  posSelect.value = defaultPos;

  const typeSelect = el('select', { className: 'select' });
  const nameInput = el('input', {
    className: 'input',
    type: 'text',
    required: true,
    maxlength: 60,
    value: existingBag?.name || '',
    placeholder: 'Contoh: Tank Bag / Tas Pakaian'
  });
  let nameDirty = isEdit;
  nameInput.addEventListener('input', () => { nameDirty = true; });

  const populateTypes = (posId, preferredType = null) => {
    while (typeSelect.firstChild) typeSelect.removeChild(typeSelect.firstChild);
    const meta = POSITION_MAP[posId];
    if (!meta) return;
    meta.allowedTypes.forEach((tid) => {
      typeSelect.appendChild(el('option', {
        value: tid,
        text: getLuggageTypeLabel(tid, posId)
      }));
    });
    if (preferredType && meta.allowedTypes.includes(preferredType)) {
      typeSelect.value = preferredType;
    } else {
      typeSelect.value = meta.allowedTypes[0];
    }
    if (!nameDirty) {
      const count = getBagsAtPosition(trip, posId).length;
      const base = getLuggageTypeLabel(typeSelect.value, posId);
      nameInput.value = posId === 'rear_seat' && count > 0 ? `${base} ${count + 1}` : base;
    }
  };
  populateTypes(defaultPos, existingBag?.type);

  posSelect.addEventListener('change', () => populateTypes(posSelect.value, null));
  typeSelect.addEventListener('change', () => {
    if (!nameDirty) {
      const posId = posSelect.value;
      const count = getBagsAtPosition(trip, posId).length;
      const base = getLuggageTypeLabel(typeSelect.value, posId);
      nameInput.value = posId === 'rear_seat' && count > 0 ? `${base} ${count + 1}` : base;
    }
  });

  const capInput = el('input', {
    className: 'input', type: 'number', min: 0, step: 0.5,
    value: existingBag?.capacityLiters ?? '', placeholder: 'Opsional (Liter)'
  });
  const emptyWeightInput = el('input', {
    className: 'input', type: 'number', min: 0, step: 1,
    value: existingBag?.emptyWeightGrams ?? '', placeholder: 'Opsional (gram)'
  });
  const notesInput = el('textarea', {
    className: 'textarea', placeholder: 'Catatan tas atau posisi pengikatan (opsional)'
  });
  notesInput.value = existingBag?.notes || '';

  openModal((close) =>
    el('form', {
      className: 'form-stack',
      onSubmit: (e) => {
        e.preventDefault();
        const name = nameInput.value.trim();
        const chosenPos = posSelect.value;
        const chosenType = typeSelect.value;
        if (!name) {
          showToast('Nama tas wajib diisi.', 'warning');
          nameInput.focus();
          return;
        }
        const capVal = capInput.value.trim() !== '' ? Number(capInput.value) : null;
        const wVal = emptyWeightInput.value.trim() !== '' ? Number(emptyWeightInput.value) : null;

        let targetBagId = existingBag?.id || uid('bag');

        mutate((s) => {
          const t = s.trips.find((x) => x.id === s.activeTripId);
          if (!t) return;

          if (isEdit) {
            const b = t.bags.find((x) => x.id === existingBag.id);
            if (!b) return;
            const prevPos = b.position;
            b.name = name;
            b.position = chosenPos;
            b.type = chosenType;
            b.capacityLiters = Number.isFinite(capVal) && capVal >= 0 ? capVal : null;
            b.emptyWeightGrams = Number.isFinite(wVal) && wVal >= 0 ? wVal : null;
            b.notes = notesInput.value;

            if (prevPos !== chosenPos) {
              if (chosenPos === 'rear_seat') {
                const others = t.bags.filter((x) => x.position === 'rear_seat' && x.id !== b.id);
                b.layer = others.length + 1;
              } else {
                b.layer = 1;
              }
              normalizeRearSeatLayers(t);
            }
          } else {
            const layer = chosenPos === 'rear_seat'
              ? t.bags.filter((x) => x.position === 'rear_seat').length + 1
              : 1;
            t.bags.push({
              id: targetBagId,
              position: chosenPos,
              type: chosenType,
              name,
              layer,
              capacityLiters: Number.isFinite(capVal) && capVal >= 0 ? capVal : null,
              emptyWeightGrams: Number.isFinite(wVal) && wVal >= 0 ? wVal : null,
              notes: notesInput.value,
              groups: [],
              items: []
            });
          }
        });

        updateUi({
          selectedPosition: chosenPos,
          selectedBagId: targetBagId,
          bagSheetOpen: window.innerWidth < 960
        });
        showToast(isEdit ? 'Bagasi diperbarui.' : `"${name}" dipasang di ${getPositionLabel(chosenPos)}.`, 'success');
        onSaved?.(targetBagId);
        close();
      }
    }, [
      el('h3', { className: 'modal-title', text: isEdit ? 'Edit Tas / Bagasi' : 'Pasang Tas Baru' }),
      el('div', { className: 'field' }, [el('label', { className: 'field-label', text: 'Posisi di Motor' }), posSelect]),
      el('div', { className: 'field' }, [el('label', { className: 'field-label', text: 'Jenis Tas' }), typeSelect]),
      el('div', { className: 'field' }, [el('label', { className: 'field-label', text: 'Nama Tas *' }), nameInput]),
      el('div', { className: 'form-row' }, [
        el('div', { className: 'field' }, [el('label', { className: 'field-label', text: 'Kapasitas (Liter)' }), capInput]),
        el('div', { className: 'field' }, [el('label', { className: 'field-label', text: 'Berat Kosong (gram)' }), emptyWeightInput])
      ]),
      el('div', { className: 'field' }, [el('label', { className: 'field-label', text: 'Catatan (opsional)' }), notesInput]),
      el('div', { className: 'modal-actions' }, [
        el('button', { type: 'button', className: 'btn btn-secondary', text: 'Batal', onClick: close }),
        el('button', { type: 'submit', className: 'btn btn-primary', text: isEdit ? 'Simpan' : 'Pasang Tas' })
      ])
    ])
  );
}

function normalizeRearSeatLayers(trip) {
  const rs = trip.bags
    .filter((b) => b.position === 'rear_seat')
    .sort((a, b) => a.layer - b.layer);
  rs.forEach((b, i) => { b.layer = i + 1; });
}

/** Pindahkan urutan lapis jok belakang (dir = -1 turun ke bawah, +1 naik ke atas) */
export function moveRearSeatLayer(bagId, direction) {
  mutate((s) => {
    const t = s.trips.find((x) => x.id === s.activeTripId);
    if (!t) return;
    const rs = t.bags
      .filter((b) => b.position === 'rear_seat')
      .sort((a, b) => a.layer - b.layer);
    const idx = rs.findIndex((b) => b.id === bagId);
    const nextIdx = idx + direction;
    if (idx < 0 || nextIdx < 0 || nextIdx >= rs.length) return;
    const tmp = rs[idx];
    rs[idx] = rs[nextIdx];
    rs[nextIdx] = tmp;
    rs.forEach((b, i) => { b.layer = i + 1; });
  });
}

/** Safe Delete Bag — jangan pernah menghapus item secara diam-diam */
export function openRemoveBagModal(bag) {
  const trip = getActiveTrip();
  if (!trip || !bag) return;
  const itemCount = bag.items.length;
  const otherBags = trip.bags.filter((b) => b.id !== bag.id);

  if (itemCount === 0) {
    showConfirm({
      title: `Hapus "${bag.name}"?`,
      description: 'Tas ini kosong dan tidak memiliki item.',
      confirmLabel: 'Hapus Tas',
      danger: true
    }).then((ok) => {
      if (!ok) return;
      mutate((s) => {
        const t = s.trips.find((x) => x.id === s.activeTripId);
        if (!t) return;
        t.bags = t.bags.filter((b) => b.id !== bag.id);
        normalizeRearSeatLayers(t);
      });
      const remainingAtPos = getBagsAtPosition(getActiveTrip(), bag.position);
      updateUi({
        selectedBagId: remainingAtPos[0]?.id || null,
        bagSheetOpen: remainingAtPos.length > 0 && window.innerWidth < 960
      });
      showToast(`"${bag.name}" dilepas dari motor.`, 'default');
    });
    return;
  }

  openModal((close) => {
    const destSelect = otherBags.length > 0
      ? el('select', { className: 'select' },
        otherBags.map((b) => {
          const l = b.position === 'rear_seat' ? ` (Lapis ${b.layer})` : '';
          return el('option', { value: b.id, text: `${b.name} — ${getPositionLabel(b.position)}${l}` });
        })
      )
      : null;

    const finishRemove = (mode) => {
      mutate((s) => {
        const t = s.trips.find((x) => x.id === s.activeTripId);
        if (!t) return;
        const src = t.bags.find((b) => b.id === bag.id);
        if (!src) return;
        if (mode === 'move-bag' && destSelect) {
          const dst = t.bags.find((b) => b.id === destSelect.value);
          if (dst) {
            const movedItems = src.items.map((it) => ({ ...it, groupId: null }));
            dst.items.push(...movedItems);
          }
        } else if (mode === 'unassigned') {
          const movedItems = src.items.map((it) => ({ ...it, groupId: null }));
          t.unassignedItems.push(...movedItems);
        }
        t.bags = t.bags.filter((b) => b.id !== bag.id);
        normalizeRearSeatLayers(t);
      });
      const remainingAtPos = getBagsAtPosition(getActiveTrip(), bag.position);
      updateUi({
        selectedBagId: remainingAtPos[0]?.id || null,
        bagSheetOpen: remainingAtPos.length > 0 && window.innerWidth < 960
      });
      close();
      if (mode === 'move-bag') showToast(`Tas dihapus. ${itemCount} item dipindahkan.`, 'success');
      else if (mode === 'unassigned') showToast(`Tas dihapus. ${itemCount} item masuk Belum Dialokasikan.`, 'success');
      else showToast(`Tas dan ${itemCount} item dihapus.`, 'default');
    };

    return el('div', { className: 'form-stack' }, [
      el('h3', { className: 'modal-title', text: `Hapus "${bag.name}"?` }),
      el('p', {
        className: 'modal-desc',
        style: { marginBottom: '4px' },
        text: `Tas ini masih berisi ${itemCount} barang. Pilih tindakan agar tidak ada data yang hilang tanpa sengaja.`
      }),
      otherBags.length > 0
        ? el('div', { className: 'card-secondary form-stack' }, [
          el('div', { className: 'field' }, [
            el('label', { className: 'field-label', text: 'Pindahkan semua barang ke tas lain:' }),
            destSelect
          ]),
          el('button', {
            type: 'button',
            className: 'btn btn-primary btn-sm',
            text: `Pindahkan ${itemCount} item & hapus tas`,
            onClick: () => finishRemove('move-bag')
          })
        ])
        : null,
      el('button', {
        type: 'button',
        className: 'menu-item-btn',
        onClick: () => finishRemove('unassigned')
      }, [icon('inbox', 17, 'text-accent'), el('span', { text: `Simpan ${itemCount} item ke "Belum Dialokasikan"` })]),
      el('button', {
        type: 'button',
        className: 'menu-item-btn danger',
        onClick: async () => {
          const ok = await showConfirm({
            title: 'Hapus Tas & Semua Isi?',
            description: `Tindakan ini menghapus "${bag.name}" beserta ${itemCount} barang secara permanen.`,
            confirmLabel: 'Hapus Semua',
            danger: true
          });
          if (ok) finishRemove('delete-all');
        }
      }, [icon('trash-2', 17), el('span', { text: `Hapus tas dan semua ${itemCount} item` })]),
      el('div', { className: 'modal-actions' }, [
        el('button', { type: 'button', className: 'btn btn-secondary', text: 'Batal', onClick: close })
      ])
    ]);
  });
}

/** Menu opsi tambahan tas */
function openBagMoreMenu(bag) {
  openModal((close) =>
    el('div', { className: 'form-stack' }, [
      el('h3', { className: 'modal-title', text: bag.name }),
      el('div', { className: 'menu-list' }, [
        el('button', {
          type: 'button',
          className: 'menu-item-btn',
          onClick: () => { close(); openBagFormModal({ existingBag: bag }); }
        }, [icon('pencil', 16), el('span', { text: 'Edit Informasi / Posisi Tas' })]),
        bag.position === 'rear_seat'
          ? el('button', {
            type: 'button',
            className: 'menu-item-btn',
            onClick: () => { close(); openBagFormModal({ position: 'rear_seat' }); }
          }, [icon('layers', 16, 'text-accent'), el('span', { text: 'Tambah Lapisan Baru di Jok Belakang' })])
          : null,
        bag.items.length > 0
          ? el('button', {
            type: 'button',
            className: 'menu-item-btn',
            onClick: () => {
              close();
              mutate((s) => {
                const t = s.trips.find((x) => x.id === s.activeTripId);
                const b = t?.bags.find((x) => x.id === bag.id);
                b?.items.forEach((it) => { it.packed = true; });
              });
              showToast('Semua item di tas ditandai selesai.', 'success');
            }
          }, [icon('check-check', 16, 'text-success'), el('span', { text: 'Tandai Semua Item Sudah Packing' })])
          : null,
        bag.items.length > 0
          ? el('button', {
            type: 'button',
            className: 'menu-item-btn',
            onClick: () => {
              close();
              mutate((s) => {
                const t = s.trips.find((x) => x.id === s.activeTripId);
                const b = t?.bags.find((x) => x.id === bag.id);
                b?.items.forEach((it) => { it.packed = false; });
              });
              showToast('Status item di tas direset.', 'default');
            }
          }, [icon('rotate-ccw', 16), el('span', { text: 'Reset Status Packing Tas Ini' })])
          : null,
        el('button', {
          type: 'button',
          className: 'menu-item-btn danger',
          onClick: () => { close(); openRemoveBagModal(bag); }
        }, [icon('trash-2', 16), el('span', { text: 'Hapus Tas dari Motor' })])
      ]),
      el('div', { className: 'modal-actions' }, [
        el('button', { type: 'button', className: 'btn btn-secondary', text: 'Tutup', onClick: close })
      ])
    ])
  );
}

/** Aktifkan SortableJS touch drag-and-drop bila tersedia */
function attachSortable(containerEl, bagId, groupId) {
  if (!window.Sortable || !containerEl || containerEl.children.length < 2) return;
  window.Sortable.create(containerEl, {
    handle: '.drag-handle',
    animation: 150,
    ghostClass: 'sortable-ghost',
    onEnd: () => {
      const ids = Array.from(containerEl.querySelectorAll('[data-item-id]')).map((n) => n.dataset.itemId);
      mutate((s) => {
        const t = s.trips.find((x) => x.id === s.activeTripId);
        const b = t?.bags.find((x) => x.id === bagId);
        if (!b) return;
        ids.forEach((id, idx) => {
          const it = b.items.find((x) => x.id === id);
          if (it) {
            it.groupId = groupId || null;
            it.sortOrder = idx;
          }
        });
      });
    }
  });
}

/** Bangun konten dalam Detail Tas (dipakai di Bottom Sheet Mobile & Panel Kanan Desktop) */
export function buildBagDetailInner(trip, bag, { isDesktop = false, onClose = null } = {}) {
  const settings = getSettings();
  const prog = getBagProgress(bag);
  const typeMeta = LUGGAGE_TYPE_MAP[bag.type];
  const isRearSeat = bag.position === 'rear_seat';
  const stackBags = isRearSeat ? getBagsAtPosition(trip, 'rear_seat') : [];
  const weightInfo = getBagWeightInfo(bag);

  // Header
  const subtitleParts = [getPositionLabel(bag.position), getLuggageTypeLabel(bag.type, bag.position)];
  if (isRearSeat) subtitleParts.push(`Lapis ${bag.layer}/${stackBags.length}`);
  if (bag.capacityLiters) subtitleParts.push(`${bag.capacityLiters} L`);

  const headerEl = el('div', { className: 'sheet-header' }, [
    el('div', { className: `bag-card-icon status-${prog.status}`, style: { width: '38px', height: '38px' } }, [
      icon(typeMeta?.icon || 'package', 18)
    ]),
    el('div', { className: 'sheet-title-wrap' }, [
      el('div', { className: 'sheet-title truncate', text: bag.name }),
      el('div', { className: 'sheet-subtitle', text: subtitleParts.join(' • ') })
    ]),
    el('button', {
      type: 'button',
      className: 'icon-btn sm plain',
      'aria-label': 'Edit tas',
      onClick: () => openBagFormModal({ existingBag: bag })
    }, [icon('pencil', 16)]),
    el('button', {
      type: 'button',
      className: 'icon-btn sm plain',
      'aria-label': 'Menu aksi tas',
      onClick: () => openBagMoreMenu(bag)
    }, [icon('more-vertical', 17)]),
    !isDesktop
      ? el('button', {
        type: 'button',
        className: 'icon-btn sm plain',
        'aria-label': uiState.bagSheetExpanded ? 'Perkecil panel' : 'Perluas panel',
        onClick: () => updateUi({ bagSheetExpanded: !uiState.bagSheetExpanded })
      }, [icon(uiState.bagSheetExpanded ? 'minimize-2' : 'maximize-2', 16)])
      : null,
    !isDesktop && onClose
      ? el('button', {
        type: 'button',
        className: 'icon-btn sm plain',
        'aria-label': 'Tutup detail tas',
        onClick: onClose
      }, [icon('x', 18)])
      : null
  ]);

  // Body
  const body = el('div', { className: 'sheet-body section-stack' });

  // Progress bar + weight info
  body.appendChild(
    el('div', { className: 'card-secondary' }, [
      el('div', { style: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', gap: '8px' } }, [
        el('span', { className: 'tabular', style: { fontSize: '0.82rem', fontWeight: 700 }, text: `${prog.packed}/${prog.total} barang (${prog.pct}%)` }),
        el('span', { className: `badge badge-${prog.status === 'packed' ? 'success' : prog.status === 'partial' ? 'warning' : prog.status === 'unpacked' ? 'danger' : 'neutral'}`, text: getStatusLabel(prog.status) })
      ]),
      el('div', { className: 'progress-track sm' }, [
        el('div', { className: `progress-fill status-${prog.status}`, style: { width: `${prog.pct}%` } })
      ]),
      settings.showWeight
        ? el('div', { className: 'field-hint', style: { marginTop: '6px' } }, [
          `Berat diketahui: ${weightInfo.hasAnyData ? formatWeight(weightInfo.totalKnownGrams) : 'Belum diisi'}`,
          weightInfo.isPartial ? ' (data parsial)' : ''
        ])
        : null,
      bag.notes
        ? el('div', { className: 'field-hint', style: { marginTop: '6px', color: 'var(--text-secondary)' }, text: bag.notes })
        : null
    ])
  );

  // Rear-seat stacking visual & layer cards
  if (isRearSeat) {
    const stackCard = el('div', { className: 'stack-visual-card' }, [
      el('div', { className: 'card-title-row', style: { marginBottom: '8px' } }, [
        el('span', { className: 'section-label', text: `Tumpukan Jok Belakang (${stackBags.length} Lapis)` }),
        el('button', {
          type: 'button',
          className: 'btn btn-sm btn-secondary',
          onClick: () => openBagFormModal({ position: 'rear_seat' })
        }, [icon('plus', 13), el('span', { text: 'Tambah Lapis' })])
      ]),
      el('div', { className: 'stack-diagram-row' }, [
        renderStackSideDiagram(stackBags, bag.id),
        el('div', { style: { fontSize: '0.75rem', color: 'var(--text-secondary)', lineHeight: 1.4 } }, [
          el('div', { style: { fontWeight: 700, color: 'var(--text-primary)', marginBottom: '2px' }, text: 'Urutan Lapisan' }),
          'Lapis 1 berada paling bawah di jok. Gunakan tombol panah untuk menukar posisi tumpukan. Visualisasi ini hanya untuk organisasi packing.'
        ])
      ])
    ]);

    const layerList = el('div', { className: 'stack-layer-list' });
    stackBags.forEach((lBag, idx) => {
      const lp = getBagProgress(lBag);
      const active = lBag.id === bag.id;
      layerList.appendChild(
        el('div', { className: `layer-card ${active ? 'active' : ''}` }, [
          el('button', {
            type: 'button',
            className: 'layer-card-select',
            onClick: () => updateUi({ selectedBagId: lBag.id, bagSearchQuery: '' })
          }, [
            el('span', { className: 'layer-badge', text: `L${lBag.layer}` }),
            el('div', { style: { minWidth: 0, flex: 1 } }, [
              el('div', { className: 'truncate', style: { fontSize: '0.82rem', fontWeight: 700 }, text: lBag.name }),
              el('div', { className: 'text-muted tabular', style: { fontSize: '0.7rem' }, text: `${lp.packed}/${lp.total} • ${lp.pct}%` })
            ])
          ]),
          el('div', { className: 'layer-card-controls' }, [
            el('button', {
              type: 'button',
              className: 'icon-btn sm plain',
              disabled: idx === stackBags.length - 1,
              'aria-label': `Naikkan ${lBag.name}`,
              onClick: () => moveRearSeatLayer(lBag.id, 1)
            }, [icon('chevron-up', 16)]),
            el('button', {
              type: 'button',
              className: 'icon-btn sm plain',
              disabled: idx === 0,
              'aria-label': `Turunkan ${lBag.name}`,
              onClick: () => moveRearSeatLayer(lBag.id, -1)
            }, [icon('chevron-down', 16)])
          ])
        ])
      );
    });
    stackCard.appendChild(layerList);
    body.appendChild(stackCard);
  }

  // Search within bag
  const searchInput = el('input', {
    className: 'input',
    type: 'search',
    placeholder: `Cari barang di ${bag.name}...`,
    value: uiState.bagSearchQuery,
    style: { minHeight: '40px' }
  });
  searchInput.addEventListener('input', () => {
    uiState.bagSearchQuery = searchInput.value;
    updateUi({ bagSearchQuery: searchInput.value }, 'bag-search');
  });
  body.appendChild(
    el('div', { className: 'input-icon-wrap' }, [
      el('span', { className: 'input-lead' }, [icon('search', 15)]),
      searchInput
    ])
  );

  // Filter items within bag
  const q = uiState.bagSearchQuery.trim().toLowerCase();
  const visibleItems = (bag.items || []).filter((it) => {
    if (settings.hidePackedItems && it.packed && !q) return false;
    if (q) {
      const hay = `${it.name} ${it.notes}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const sortedGroups = [...(bag.groups || [])].sort((a, b) => a.sortOrder - b.sortOrder);

  // Render groups
  if (sortedGroups.length === 0 && visibleItems.length === 0) {
    body.appendChild(
      el('div', { className: 'empty-state' }, [
        el('div', { className: 'empty-state-icon' }, [icon('list-plus', 22)]),
        el('div', { className: 'empty-state-title', text: 'Tas masih kosong' }),
        el('p', { className: 'empty-state-desc', text: 'Tambahkan barang langsung atau buat grup seperti Pakaian, Elektronik, dan Dokumen.' })
      ])
    );
  }

  sortedGroups.forEach((grp, gIdx) => {
    const grpItems = visibleItems
      .filter((it) => it.groupId === grp.id)
      .sort((a, b) => a.sortOrder - b.sortOrder);
    const totalGrpItems = bag.items.filter((it) => it.groupId === grp.id).length;
    const gp = getGroupProgress(bag, grp.id);

    // Saat sedang mencari, otomatis tampilkan isi grup yang cocok
    const isCollapsed = q ? false : Boolean(grp.collapsed);
    if (q && grpItems.length === 0) return;

    const block = el('div', { className: 'group-block' }, [
      el('div', { className: `group-header ${isCollapsed ? 'collapsed' : ''}` }, [
        el('button', {
          type: 'button',
          className: 'group-toggle',
          'aria-expanded': String(!isCollapsed),
          onClick: () => toggleGroupCollapse(bag.id, grp.id)
        }, [
          icon(isCollapsed ? 'chevron-right' : 'chevron-down', 16),
          el('span', { className: 'group-name truncate', text: grp.name })
        ]),
        el('span', { className: 'badge badge-neutral tabular', text: `${gp.packed}/${gp.total}` }),
        el('button', {
          type: 'button',
          className: 'icon-btn sm plain',
          'aria-label': `Tambah barang ke ${grp.name}`,
          onClick: () => openItemFormModal({ bagId: bag.id, defaultGroupId: grp.id })
        }, [icon('plus', 15)]),
        el('button', {
          type: 'button',
          className: 'icon-btn sm plain',
          'aria-label': `Aksi grup ${grp.name}`,
          onClick: () => openGroupActionsMenu(bag.id, grp, gIdx, sortedGroups.length, totalGrpItems)
        }, [icon('more-vertical', 15)])
      ])
    ]);

    if (!isCollapsed) {
      const itemsContainer = el('div', { className: 'group-items' });
      if (grpItems.length === 0) {
        itemsContainer.appendChild(
          el('div', {
            className: 'text-muted',
            style: { padding: '12px', fontSize: '0.78rem', textAlign: 'center' },
            text: totalGrpItems > 0 ? 'Semua item tersembunyi oleh filter.' : 'Belum ada barang di grup ini.'
          })
        );
      } else {
        grpItems.forEach((it, idx) => {
          itemsContainer.appendChild(
            renderItemRow({
              bagId: bag.id,
              item: it,
              showDragHandle: !q,
              allowReorder: !q,
              idx,
              total: grpItems.length
            })
          );
        });
        if (!q) {
          queueMicrotask(() => attachSortable(itemsContainer, bag.id, grp.id));
        }
      }
      block.appendChild(itemsContainer);
    }

    body.appendChild(block);
  });

  // Render Ungrouped items
  const ungrouped = visibleItems
    .filter((it) => !it.groupId || !bag.groups.some((g) => g.id === it.groupId))
    .sort((a, b) => a.sortOrder - b.sortOrder);

  if (ungrouped.length > 0) {
    const ugBlock = el('div', { className: 'group-block' }, [
      el('div', { className: 'group-header' }, [
        el('div', { className: 'group-toggle' }, [
          icon('list', 15, 'text-muted'),
          el('span', { className: 'group-name', text: 'Tanpa Grup' })
        ]),
        el('span', {
          className: 'badge badge-neutral tabular',
          text: `${ungrouped.filter((i) => i.packed).length}/${ungrouped.length}`
        })
      ])
    ]);
    const ugList = el('div', { className: 'group-items' });
    ungrouped.forEach((it, idx) => {
      ugList.appendChild(
        renderItemRow({
          bagId: bag.id,
          item: it,
          showDragHandle: !q,
          allowReorder: !q,
          idx,
          total: ungrouped.length
        })
      );
    });
    if (!q) {
      queueMicrotask(() => attachSortable(ugList, bag.id, null));
    }
    ugBlock.appendChild(ugList);
    body.appendChild(ugBlock);
  }

  // Footer Actions
  const footer = el('div', { className: 'sheet-footer' }, [
    el('button', {
      type: 'button',
      className: 'btn btn-secondary',
      style: { flex: 1 },
      onClick: () => openGroupFormModal(bag.id)
    }, [icon('folder-plus', 16), el('span', { text: 'Grup' })]),
    el('button', {
      type: 'button',
      className: 'btn btn-primary',
      style: { flex: 1.4 },
      onClick: () => openItemFormModal({ bagId: bag.id })
    }, [icon('plus', 16), el('span', { text: 'Tambah Barang' })])
  ]);

  return [headerEl, body, footer];
}

/** Render Desktop Right Pane */
export function renderDesktopBagPanel(trip) {
  const bag = getBagById(trip, uiState.selectedBagId);
  if (!bag) {
    return el('div', { className: 'card', style: { padding: '32px 24px' } }, [
      el('div', { className: 'empty-state', style: { border: 'none', background: 'transparent' } }, [
        el('div', { className: 'empty-state-icon' }, [icon('mouse-pointer-click', 24)]),
        el('div', { className: 'empty-state-title', text: 'Pilih Tas di Motor' }),
        el('p', {
          className: 'empty-state-desc',
          text: 'Klik tas yang terpasang pada ilustrasi motor di sebelah kiri untuk melihat dan mengatur checklist isinya.'
        })
      ])
    ]);
  }
  const panel = el('div', { className: 'desktop-bag-panel' },
    buildBagDetailInner(trip, bag, { isDesktop: true })
  );
  return panel;
}

/** Render Mobile Bottom Sheet jika terbuka */
export function syncBagBottomSheet(trip) {
  const sheetRoot = document.getElementById('sheet-root');
  if (!sheetRoot) return;

  const shouldShow = uiState.activeTab === 'motor' && uiState.bagSheetOpen && window.innerWidth < 960;
  const bag = shouldShow ? getBagById(trip, uiState.selectedBagId) : null;

  if (!shouldShow || !bag) {
    while (sheetRoot.firstChild) sheetRoot.removeChild(sheetRoot.firstChild);
    document.body.classList.remove('no-scroll');
    return;
  }

  document.body.classList.add('no-scroll');
  const close = () => updateUi({ bagSheetOpen: false, bagSheetExpanded: false, bagSearchQuery: '' });

  // Rebuild isi tanpa kehilangan fokus jika hanya search
  const existingPanel = sheetRoot.querySelector('.sheet-panel');
  const prevScroll = existingPanel?.querySelector('.sheet-body')?.scrollTop || 0;

  const handleBar = el('div', {
    className: 'sheet-handle-bar',
    title: 'Ketuk untuk memperluas atau memperkecil',
    onClick: () => updateUi({ bagSheetExpanded: !uiState.bagSheetExpanded })
  }, [el('div', { className: 'sheet-handle' })]);

  const panel = el('div', {
    className: `sheet-panel ${uiState.bagSheetExpanded ? 'expanded' : ''}`,
    role: 'dialog',
    'aria-modal': 'true',
    'aria-label': `Detail ${bag.name}`
  }, [handleBar, ...buildBagDetailInner(trip, bag, { isDesktop: false, onClose: close })]);

  const backdrop = el('div', {
    className: 'sheet-backdrop',
    onClick: (e) => {
      if (e.target === backdrop) close();
    }
  }, [panel]);

  while (sheetRoot.firstChild) sheetRoot.removeChild(sheetRoot.firstChild);
  sheetRoot.appendChild(backdrop);

  const nextBody = panel.querySelector('.sheet-body');
  if (nextBody && prevScroll > 0) nextBody.scrollTop = prevScroll;
}
