/**
 * MotoPack — Packing Item Management & Global Checklist View
 */

import {
  el,
  uid,
  getPositionLabel,
  formatWeight,
  showToast,
  showConfirm,
  openModal
} from './utils.js';
import { icon } from './icons.js';
import {
  mutate,
  getActiveTrip,
  getSettings,
  uiState,
  updateUi
} from './state.js';
import { getTripProgress } from './progress.js';

/** Toggle status packing item di tas tertentu atau unassignedItems */
export function toggleItemPacked(bagId, itemId) {
  mutate((s) => {
    const trip = s.trips.find((t) => t.id === s.activeTripId);
    if (!trip) return;
    const list = bagId
      ? trip.bags.find((b) => b.id === bagId)?.items
      : trip.unassignedItems;
    const item = list?.find((it) => it.id === itemId);
    if (item) item.packed = !item.packed;
  });
}

export function duplicateItem(bagId, itemId) {
  mutate((s) => {
    const trip = s.trips.find((t) => t.id === s.activeTripId);
    if (!trip) return;
    const list = bagId
      ? trip.bags.find((b) => b.id === bagId)?.items
      : trip.unassignedItems;
    if (!list) return;
    const src = list.find((it) => it.id === itemId);
    if (!src) return;
    const nextOrder = list.length ? Math.max(...list.map((i) => i.sortOrder || 0)) + 1 : 0;
    list.push({
      ...src,
      id: uid('item'),
      name: `${src.name} (Salinan)`,
      packed: false,
      sortOrder: nextOrder
    });
  });
  showToast('Item diduplikasi.', 'default');
}

export function deleteItem(bagId, itemId) {
  mutate((s) => {
    const trip = s.trips.find((t) => t.id === s.activeTripId);
    if (!trip) return;
    if (bagId) {
      const bag = trip.bags.find((b) => b.id === bagId);
      if (bag) bag.items = bag.items.filter((it) => it.id !== itemId);
    } else {
      trip.unassignedItems = trip.unassignedItems.filter((it) => it.id !== itemId);
    }
  });
  showToast('Item dihapus.', 'default');
}

export function reorderItem(bagId, itemId, groupId, direction) {
  mutate((s) => {
    const trip = s.trips.find((t) => t.id === s.activeTripId);
    const bag = trip?.bags.find((b) => b.id === bagId);
    if (!bag) return;
    const scoped = bag.items
      .filter((it) => (it.groupId || null) === (groupId || null))
      .sort((a, b) => a.sortOrder - b.sortOrder);
    const idx = scoped.findIndex((it) => it.id === itemId);
    const nextIdx = idx + direction;
    if (idx < 0 || nextIdx < 0 || nextIdx >= scoped.length) return;
    const tmp = scoped[idx];
    scoped[idx] = scoped[nextIdx];
    scoped[nextIdx] = tmp;
    scoped.forEach((it, i) => { it.sortOrder = i; });
  });
}

/** Modal Tambah Item (Single & Bulk Multiline) atau Edit Item */
export function openItemFormModal({ bagId = null, defaultGroupId = null, existingItem = null } = {}) {
  const trip = getActiveTrip();
  if (!trip) return;
  const isEdit = Boolean(existingItem);
  let activeMode = 'single'; // 'single' | 'bulk'

  const targetBag = bagId ? trip.bags.find((b) => b.id === bagId) : null;

  // Selector tas (jika dari global checklist)
  const bagSelect = el('select', { className: 'select' }, [
    el('option', { value: '', text: 'Belum Dialokasikan' }),
    ...trip.bags.map((b) => {
      const layerTxt = b.position === 'rear_seat' ? ` (Lapis ${b.layer})` : '';
      return el('option', { value: b.id, text: `${b.name} — ${getPositionLabel(b.position)}${layerTxt}` });
    })
  ]);
  bagSelect.value = bagId || '';

  const groupSelect = el('select', { className: 'select' });
  const populateGroupOptions = (chosenBagId, preferredGroupId = null) => {
    while (groupSelect.firstChild) groupSelect.removeChild(groupSelect.firstChild);
    groupSelect.appendChild(el('option', { value: '', text: 'Tanpa Grup' }));
    const b = trip.bags.find((x) => x.id === chosenBagId);
    if (b) {
      [...b.groups].sort((a, c) => a.sortOrder - c.sortOrder).forEach((g) => {
        groupSelect.appendChild(el('option', { value: g.id, text: g.name }));
      });
    }
    groupSelect.value = preferredGroupId || '';
  };
  populateGroupOptions(bagSelect.value, existingItem?.groupId ?? defaultGroupId);
  bagSelect.addEventListener('change', () => populateGroupOptions(bagSelect.value, null));

  // Single fields
  const nameInput = el('input', {
    className: 'input', type: 'text', maxlength: 100,
    value: existingItem?.name || '', placeholder: 'Contoh: Power Bank'
  });
  const qtyInput = el('input', {
    className: 'input', type: 'number', min: 1, max: 999,
    value: existingItem?.quantity ?? 1
  });
  const weightInput = el('input', {
    className: 'input', type: 'number', min: 0, step: 1,
    value: existingItem?.weightGrams ?? '', placeholder: 'Opsional (gram/unit)'
  });
  const essentialCheck = el('input', { type: 'checkbox' });
  essentialCheck.checked = Boolean(existingItem?.essential);
  const packedCheck = el('input', { type: 'checkbox' });
  packedCheck.checked = Boolean(existingItem?.packed);
  const notesInput = el('textarea', {
    className: 'textarea', placeholder: 'Catatan barang (opsional)'
  });
  notesInput.value = existingItem?.notes || '';

  // Bulk multiline field
  const bulkInput = el('textarea', {
    className: 'textarea',
    style: { minHeight: '140px' },
    placeholder: 'Satu baris = satu item:\nKaos Quick Dry\nCelana Panjang\nKaos Kaki\nHanduk Microfiber'
  });

  openModal((close) => {
    const singleBox = el('div', { className: 'form-stack' }, [
      el('div', { className: 'field' }, [
        el('label', { className: 'field-label', text: 'Nama Barang *' }),
        nameInput
      ]),
      el('div', { className: 'form-row' }, [
        el('div', { className: 'field' }, [
          el('label', { className: 'field-label', text: 'Jumlah (Qty)' }),
          qtyInput
        ]),
        el('div', { className: 'field' }, [
          el('label', { className: 'field-label', text: 'Berat / Unit (gram)' }),
          weightInput
        ])
      ]),
      el('label', { className: 'toggle-row', style: { cursor: 'pointer' } }, [
        el('div', { className: 'toggle-info' }, [
          el('div', { className: 'toggle-title', text: 'Barang Wajib (Essential)' }),
          el('div', { className: 'toggle-sub', text: 'Tandai peringatan jika belum dipacking.' })
        ]),
        el('span', { className: 'switch' }, [essentialCheck, el('span', { className: 'switch-track' })])
      ]),
      isEdit
        ? el('label', { className: 'toggle-row', style: { cursor: 'pointer' } }, [
          el('div', { className: 'toggle-info' }, [
            el('div', { className: 'toggle-title', text: 'Sudah Dipacking' })
          ]),
          el('span', { className: 'switch' }, [packedCheck, el('span', { className: 'switch-track' })])
        ])
        : null,
      el('div', { className: 'field' }, [
        el('label', { className: 'field-label', text: 'Catatan (opsional)' }),
        notesInput
      ])
    ]);

    const bulkBox = el('div', { className: 'form-stack hidden' }, [
      el('div', { className: 'field' }, [
        el('label', { className: 'field-label', text: 'Daftar Barang (1 baris = 1 item)' }),
        bulkInput,
        el('span', { className: 'field-hint', text: 'Baris kosong akan dilewati otomatis.' })
      ])
    ]);

    const singleTabBtn = el('button', { type: 'button', className: 'seg-tab active', text: 'Satu Item' });
    const bulkTabBtn = el('button', { type: 'button', className: 'seg-tab', text: 'Tambah Cepat (Banyak)' });
    const modeTabs = !isEdit
      ? el('div', { className: 'seg-tabs' }, [singleTabBtn, bulkTabBtn])
      : null;

    singleTabBtn.addEventListener('click', () => {
      activeMode = 'single';
      singleTabBtn.classList.add('active');
      bulkTabBtn.classList.remove('active');
      singleBox.classList.remove('hidden');
      bulkBox.classList.add('hidden');
    });
    bulkTabBtn.addEventListener('click', () => {
      activeMode = 'bulk';
      bulkTabBtn.classList.add('active');
      singleTabBtn.classList.remove('active');
      bulkBox.classList.remove('hidden');
      singleBox.classList.add('hidden');
      bulkInput.focus();
    });

    const form = el('form', {
      className: 'form-stack',
      onSubmit: (e) => {
        e.preventDefault();
        const destBagId = bagSelect.value || null;
        const destGroupId = destBagId ? (groupSelect.value || null) : null;

        if (!isEdit && activeMode === 'bulk') {
          const lines = bulkInput.value
            .split(/\r?\n/)
            .map((l) => l.trim())
            .filter(Boolean);
          if (lines.length === 0) {
            showToast('Masukkan minimal satu baris nama barang.', 'warning');
            return;
          }
          mutate((s) => {
            const t = s.trips.find((x) => x.id === s.activeTripId);
            if (!t) return;
            const list = destBagId ? t.bags.find((b) => b.id === destBagId)?.items : t.unassignedItems;
            if (!list) return;
            let nextOrder = list.length ? Math.max(...list.map((i) => i.sortOrder || 0)) + 1 : 0;
            for (const line of lines) {
              list.push({
                id: uid('item'),
                groupId: destGroupId,
                name: line.slice(0, 100),
                quantity: 1,
                packed: false,
                essential: false,
                weightGrams: null,
                notes: '',
                sortOrder: nextOrder++
              });
            }
          });
          showToast(`${lines.length} barang ditambahkan.`, 'success');
          close();
          return;
        }

        const name = nameInput.value.trim();
        if (!name) {
          showToast('Nama barang wajib diisi.', 'warning');
          nameInput.focus();
          return;
        }
        const qty = Math.max(1, parseInt(qtyInput.value, 10) || 1);
        const wRaw = weightInput.value.trim();
        const weightGrams = wRaw !== '' && Number.isFinite(Number(wRaw)) && Number(wRaw) >= 0 ? Number(wRaw) : null;

        mutate((s) => {
          const t = s.trips.find((x) => x.id === s.activeTripId);
          if (!t) return;
          if (isEdit) {
            // Hapus dari lokasi lama bila pindah tas
            const oldList = bagId ? t.bags.find((b) => b.id === bagId)?.items : t.unassignedItems;
            const newList = destBagId ? t.bags.find((b) => b.id === destBagId)?.items : t.unassignedItems;
            if (!oldList || !newList) return;
            const idx = oldList.findIndex((i) => i.id === existingItem.id);
            if (idx < 0) return;
            const updated = {
              ...oldList[idx],
              name,
              quantity: qty,
              weightGrams,
              essential: essentialCheck.checked,
              packed: packedCheck.checked,
              notes: notesInput.value,
              groupId: destGroupId
            };
            if (oldList === newList) {
              oldList[idx] = updated;
            } else {
              oldList.splice(idx, 1);
              updated.sortOrder = newList.length ? Math.max(...newList.map((i) => i.sortOrder || 0)) + 1 : 0;
              newList.push(updated);
            }
          } else {
            const list = destBagId ? t.bags.find((b) => b.id === destBagId)?.items : t.unassignedItems;
            if (!list) return;
            const nextOrder = list.length ? Math.max(...list.map((i) => i.sortOrder || 0)) + 1 : 0;
            list.push({
              id: uid('item'),
              groupId: destGroupId,
              name,
              quantity: qty,
              packed: false,
              essential: essentialCheck.checked,
              weightGrams,
              notes: notesInput.value,
              sortOrder: nextOrder
            });
          }
        });
        showToast(isEdit ? 'Barang diperbarui.' : `"${name}" ditambahkan.`, 'success');
        close();
      }
    }, [
      el('h3', { className: 'modal-title', text: isEdit ? 'Edit Barang' : 'Tambah Barang Packing' }),
      modeTabs,
      !targetBag || isEdit
        ? el('div', { className: 'form-row' }, [
          el('div', { className: 'field' }, [el('label', { className: 'field-label', text: 'Tas / Bagasi' }), bagSelect]),
          el('div', { className: 'field' }, [el('label', { className: 'field-label', text: 'Grup' }), groupSelect])
        ])
        : el('div', { className: 'field' }, [
          el('label', { className: 'field-label', text: `Grup di ${targetBag.name}` }),
          groupSelect
        ]),
      singleBox,
      bulkBox,
      el('div', { className: 'modal-actions' }, [
        el('button', { type: 'button', className: 'btn btn-secondary', text: 'Batal', onClick: close }),
        el('button', { type: 'submit', className: 'btn btn-primary', text: isEdit ? 'Simpan' : 'Tambahkan' })
      ])
    ]);

    return form;
  });
}

/** Modal Pindahkan Item ke Tas / Lapis / Grup lain */
export function openMoveItemModal(sourceBagId, item) {
  const trip = getActiveTrip();
  if (!trip) return;

  const bagSelect = el('select', { className: 'select' }, [
    el('option', { value: '', text: 'Belum Dialokasikan' }),
    ...trip.bags.map((b) => {
      const layerTxt = b.position === 'rear_seat' ? ` (Lapis ${b.layer})` : '';
      return el('option', { value: b.id, text: `${b.name} — ${getPositionLabel(b.position)}${layerTxt}` });
    })
  ]);
  bagSelect.value = sourceBagId || '';

  const groupSelect = el('select', { className: 'select' });
  const fillGroups = (bId) => {
    while (groupSelect.firstChild) groupSelect.removeChild(groupSelect.firstChild);
    groupSelect.appendChild(el('option', { value: '', text: 'Tanpa Grup' }));
    const b = trip.bags.find((x) => x.id === bId);
    if (b) {
      [...b.groups].sort((a, c) => a.sortOrder - c.sortOrder).forEach((g) => {
        groupSelect.appendChild(el('option', { value: g.id, text: g.name }));
      });
    }
    groupSelect.value = bId === sourceBagId ? (item.groupId || '') : '';
  };
  fillGroups(bagSelect.value);
  bagSelect.addEventListener('change', () => fillGroups(bagSelect.value));

  openModal((close) =>
    el('form', {
      className: 'form-stack',
      onSubmit: (e) => {
        e.preventDefault();
        const destBagId = bagSelect.value || null;
        const destGroupId = destBagId ? (groupSelect.value || null) : null;
        mutate((s) => {
          const t = s.trips.find((x) => x.id === s.activeTripId);
          if (!t) return;
          const srcList = sourceBagId ? t.bags.find((b) => b.id === sourceBagId)?.items : t.unassignedItems;
          const dstList = destBagId ? t.bags.find((b) => b.id === destBagId)?.items : t.unassignedItems;
          if (!srcList || !dstList) return;
          const idx = srcList.findIndex((i) => i.id === item.id);
          if (idx < 0) return;
          const [moved] = srcList.splice(idx, 1);
          moved.groupId = destGroupId;
          moved.sortOrder = dstList.length ? Math.max(...dstList.map((i) => i.sortOrder || 0)) + 1 : 0;
          dstList.push(moved);
        });
        showToast(`"${item.name}" dipindahkan.`, 'success');
        close();
      }
    }, [
      el('h3', { className: 'modal-title', text: 'Pindahkan Barang' }),
      el('p', { className: 'modal-desc', style: { marginBottom: '4px' }, text: `Item: ${item.name}` }),
      el('div', { className: 'field' }, [el('label', { className: 'field-label', text: 'Tas / Lapis Tujuan' }), bagSelect]),
      el('div', { className: 'field' }, [el('label', { className: 'field-label', text: 'Grup Tujuan' }), groupSelect]),
      el('div', { className: 'modal-actions' }, [
        el('button', { type: 'button', className: 'btn btn-secondary', text: 'Batal', onClick: close }),
        el('button', { type: 'submit', className: 'btn btn-primary', text: 'Pindahkan' })
      ])
    ])
  );
}

/** Menu Aksi Item */
export function openItemActionsMenu(bagId, item, { allowReorder = false, idx = 0, total = 1 } = {}) {
  openModal((close) => {
    const menu = el('div', { className: 'menu-list' }, [
      el('button', {
        type: 'button',
        className: 'menu-item-btn',
        onClick: () => { close(); openItemFormModal({ bagId, existingItem: item }); }
      }, [icon('pencil', 16), el('span', { text: 'Edit Barang' })]),
      el('button', {
        type: 'button',
        className: 'menu-item-btn',
        onClick: () => { close(); openMoveItemModal(bagId, item); }
      }, [icon('arrow-right-left', 16), el('span', { text: 'Pindahkan ke Tas / Grup Lain' })]),
      el('button', {
        type: 'button',
        className: 'menu-item-btn',
        onClick: () => {
          close();
          mutate((s) => {
            const t = s.trips.find((x) => x.id === s.activeTripId);
            const list = bagId ? t?.bags.find((b) => b.id === bagId)?.items : t?.unassignedItems;
            const target = list?.find((i) => i.id === item.id);
            if (target) target.essential = !target.essential;
          });
        }
      }, [icon('star', 16, item.essential ? '' : 'text-warning'), el('span', { text: item.essential ? 'Hapus Status Barang Wajib' : 'Tandai sebagai Barang Wajib' })]),
      el('button', {
        type: 'button',
        className: 'menu-item-btn',
        onClick: () => { close(); duplicateItem(bagId, item.id); }
      }, [icon('copy', 16), el('span', { text: 'Duplikasi Barang' })]),
      allowReorder && idx > 0
        ? el('button', {
          type: 'button',
          className: 'menu-item-btn',
          onClick: () => { close(); reorderItem(bagId, item.id, item.groupId, -1); }
        }, [icon('arrow-up', 16), el('span', { text: 'Geser ke Atas' })])
        : null,
      allowReorder && idx < total - 1
        ? el('button', {
          type: 'button',
          className: 'menu-item-btn',
          onClick: () => { close(); reorderItem(bagId, item.id, item.groupId, 1); }
        }, [icon('arrow-down', 16), el('span', { text: 'Geser ke Bawah' })])
        : null,
      el('button', {
        type: 'button',
        className: 'menu-item-btn danger',
        onClick: async () => {
          close();
          const ok = await showConfirm({
            title: 'Hapus Barang?',
            description: `Hapus "${item.name}" dari checklist?`,
            confirmLabel: 'Hapus',
            danger: true
          });
          if (ok) deleteItem(bagId, item.id);
        }
      }, [icon('trash-2', 16), el('span', { text: 'Hapus Barang' })])
    ]);

    return el('div', { className: 'form-stack' }, [
      el('h3', { className: 'modal-title', text: item.name }),
      menu,
      el('div', { className: 'modal-actions' }, [
        el('button', { type: 'button', className: 'btn btn-secondary', text: 'Tutup', onClick: close })
      ])
    ]);
  });
}

/** Komponen satu baris item checklist (dipakai di Bag Detail & Global Checklist) */
export function renderItemRow({
  bagId,
  item,
  locationText = null,
  showDragHandle = false,
  allowReorder = false,
  idx = 0,
  total = 1,
  onLocationClick = null
}) {
  const settings = getSettings();
  const isHighlighted = uiState.highlightItemId === item.id;

  const metaParts = [];
  if (locationText) {
    metaParts.push(
      onLocationClick
        ? el('button', {
          type: 'button',
          className: 'item-location',
          onClick: onLocationClick
        }, [icon('map-pin', 12), el('span', { text: locationText })])
        : el('span', { className: 'item-location', text: locationText })
    );
  }
  if (settings.showWeight && item.weightGrams !== null && item.weightGrams !== undefined) {
    const totalW = Number(item.weightGrams) * (Number(item.quantity) || 1);
    metaParts.push(el('span', { className: 'tabular', text: formatWeight(totalW) }));
  }
  if (item.notes) {
    metaParts.push(el('span', { text: item.notes }));
  }

  return el('div', {
    className: `item-row ${item.packed ? 'packed' : ''} ${isHighlighted ? 'highlight-flash' : ''}`,
    dataset: { itemId: item.id }
  }, [
    showDragHandle
      ? el('span', { className: 'drag-handle', title: 'Seret untuk mengurutkan', 'aria-label': 'Seret item' }, [icon('grip-vertical', 16)])
      : null,
    el('button', {
      type: 'button',
      className: `item-check-btn ${item.packed ? 'checked' : ''}`,
      'aria-label': item.packed ? `Batalkan packing ${item.name}` : `Tandai ${item.name} sudah packing`,
      'aria-pressed': String(Boolean(item.packed)),
      onClick: () => toggleItemPacked(bagId, item.id)
    }, item.packed ? [icon('check', 16)] : []),
    el('div', { className: 'item-body' }, [
      el('div', { className: 'item-name-line' }, [
        el('span', { className: 'item-name', text: item.name }),
        item.quantity > 1
          ? el('span', { className: 'badge badge-neutral tabular', text: `×${item.quantity}` })
          : null,
        item.essential
          ? el('span', { className: 'badge badge-warning', text: 'Wajib' })
          : null
      ]),
      metaParts.length > 0 ? el('div', { className: 'item-meta' }, metaParts) : null
    ]),
    el('div', { className: 'item-actions' }, [
      el('button', {
        type: 'button',
        className: 'icon-btn sm plain',
        'aria-label': `Aksi untuk ${item.name}`,
        onClick: () => openItemActionsMenu(bagId, item, { allowReorder, idx, total })
      }, [icon('more-vertical', 17)])
    ])
  ]);
}

/** Render Tab Global Checklist */
export function renderGlobalChecklistView(trip, onLocateInMotor) {
  const settings = getSettings();
  const prog = getTripProgress(trip);

  // Kumpulkan semua entri (dari semua tas + unassignedItems)
  const allEntries = [];
  for (const bag of trip.bags) {
    const groupMap = new Map(bag.groups.map((g) => [g.id, g.name]));
    const layerLabel = bag.position === 'rear_seat' ? ` (L${bag.layer})` : '';
    for (const item of bag.items) {
      const grpName = item.groupId ? (groupMap.get(item.groupId) || null) : null;
      allEntries.push({
        bagId: bag.id,
        bagName: `${bag.name}${layerLabel}`,
        position: bag.position,
        groupName: grpName,
        item
      });
    }
  }
  for (const item of trip.unassignedItems || []) {
    allEntries.push({
      bagId: null,
      bagName: 'Belum Dialokasikan',
      position: null,
      groupName: null,
      item
    });
  }

  // Filter
  const q = uiState.checklistSearch.trim().toLowerCase();
  const filtered = allEntries.filter((entry) => {
    const { item, bagId, bagName, groupName } = entry;
    if (settings.hidePackedItems && item.packed && uiState.checklistFilter !== 'packed') return false;
    if (uiState.checklistFilter === 'unpacked' && item.packed) return false;
    if (uiState.checklistFilter === 'packed' && !item.packed) return false;
    if (uiState.checklistFilter === 'essential' && !item.essential) return false;
    if (uiState.checklistFilter === 'unassigned' && bagId !== null) return false;
    if (q) {
      const hay = `${item.name} ${item.notes} ${bagName} ${groupName || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  // Sort
  const sorted = [...filtered].sort((a, b) => {
    if (uiState.checklistSortBy === 'alpha') return a.item.name.localeCompare(b.item.name, 'id');
    if (uiState.checklistSortBy === 'status') {
      if (a.item.packed !== b.item.packed) return Number(a.item.packed) - Number(b.item.packed);
      return a.item.name.localeCompare(b.item.name, 'id');
    }
    if (uiState.checklistSortBy === 'priority') {
      if (a.item.essential !== b.item.essential) return Number(b.item.essential) - Number(a.item.essential);
      return a.item.name.localeCompare(b.item.name, 'id');
    }
    return (a.item.sortOrder || 0) - (b.item.sortOrder || 0);
  });

  // Controls
  const head = el('div', { className: 'page-head' }, [
    el('div', {}, [
      el('h1', { className: 'page-title', text: 'Checklist Global' }),
      el('p', { className: 'page-sub tabular', text: `${prog.packed}/${prog.total} terpacking (${prog.pct}%)` })
    ]),
    el('button', {
      type: 'button',
      className: 'btn btn-primary btn-sm',
      onClick: () => openItemFormModal({ bagId: uiState.checklistFilter === 'unassigned' ? null : (trip.bags[0]?.id || null) })
    }, [icon('plus', 15), el('span', { text: 'Tambah' })])
  ]);

  const progressCard = el('div', { className: 'card card-compact' }, [
    el('div', { className: 'progress-track' }, [
      el('div', { className: `progress-fill status-${prog.status}`, style: { width: `${prog.pct}%` } })
    ])
  ]);

  const searchInput = el('input', {
    className: 'input',
    type: 'search',
    placeholder: 'Filter barang di checklist...',
    value: uiState.checklistSearch
  });
  searchInput.addEventListener('input', () => {
    uiState.checklistSearch = searchInput.value;
    updateUi({ checklistSearch: searchInput.value }, 'checklist-search');
  });

  const filters = [
    { id: 'all', label: `Semua (${allEntries.length})` },
    { id: 'unpacked', label: `Belum Packing (${prog.remaining})` },
    { id: 'packed', label: `Sudah Packing (${prog.packed})` },
    { id: 'essential', label: `Barang Wajib (${prog.essentialTotal})` },
    { id: 'unassigned', label: `Belum Dialokasikan (${prog.unassignedCount})` }
  ];

  const filterRow = el('div', { className: 'chip-row' },
    filters.map((f) =>
      el('button', {
        type: 'button',
        className: `chip ${uiState.checklistFilter === f.id ? 'active' : ''}`,
        text: f.label,
        onClick: () => updateUi({ checklistFilter: f.id })
      })
    )
  );

  const groupSelect = el('select', {
    className: 'select',
    style: { minHeight: '38px', fontSize: '0.8rem' },
    'aria-label': 'Kelompokkan berdasarkan'
  }, [
    el('option', { value: 'bag', text: 'Grup: Per Tas' }),
    el('option', { value: 'group', text: 'Grup: Nama Grup' }),
    el('option', { value: 'none', text: 'Tanpa Pengelompokan' })
  ]);
  groupSelect.value = uiState.checklistGroupBy;
  groupSelect.addEventListener('change', () => updateUi({ checklistGroupBy: groupSelect.value }));

  const sortSelect = el('select', {
    className: 'select',
    style: { minHeight: '38px', fontSize: '0.8rem' },
    'aria-label': 'Urutkan berdasarkan'
  }, [
    el('option', { value: 'custom', text: 'Urut: Kustom' }),
    el('option', { value: 'alpha', text: 'Urut: Alfabetis' }),
    el('option', { value: 'status', text: 'Urut: Status Packing' }),
    el('option', { value: 'priority', text: 'Urut: Prioritas' })
  ]);
  sortSelect.value = uiState.checklistSortBy;
  sortSelect.addEventListener('change', () => updateUi({ checklistSortBy: sortSelect.value }));

  const contentWrap = el('div', { className: 'section-stack' });

  if (sorted.length === 0) {
    contentWrap.appendChild(
      el('div', { className: 'empty-state' }, [
        el('div', { className: 'empty-state-icon' }, [icon('check-square', 24)]),
        el('div', { className: 'empty-state-title', text: 'Tidak ada barang yang cocok' }),
        el('p', {
          className: 'empty-state-desc',
          text: allEntries.length === 0
            ? 'Tambahkan barang di tas atau langsung melalui tombol Tambah di atas.'
            : 'Coba ubah filter atau kata kunci pencarian.'
        })
      ])
    );
  } else if (uiState.checklistGroupBy === 'none') {
    const list = el('div', { className: 'group-block' });
    for (const entry of sorted) {
      const loc = entry.bagId
        ? `${entry.bagName}${entry.groupName ? ` → ${entry.groupName}` : ''}`
        : 'Belum Dialokasikan';
      list.appendChild(
        renderItemRow({
          bagId: entry.bagId,
          item: entry.item,
          locationText: loc,
          onLocationClick: entry.bagId ? () => onLocateInMotor(entry.bagId, entry.item) : () => openMoveItemModal(null, entry.item)
        })
      );
    }
    contentWrap.appendChild(list);
  } else {
    const buckets = new Map();
    for (const entry of sorted) {
      const key = uiState.checklistGroupBy === 'bag'
        ? entry.bagName
        : (entry.groupName || 'Tanpa Grup');
      if (!buckets.has(key)) buckets.set(key, []);
      buckets.get(key).push(entry);
    }
    for (const [bucketName, entries] of buckets.entries()) {
      const packedCount = entries.filter((e) => e.item.packed).length;
      const block = el('div', { className: 'group-block' }, [
        el('div', { className: 'group-header' }, [
          el('div', { className: 'group-toggle' }, [
            icon(uiState.checklistGroupBy === 'bag' ? 'package' : 'folder', 15, 'text-accent'),
            el('span', { className: 'group-name truncate', text: bucketName })
          ]),
          el('span', { className: 'badge badge-neutral tabular', text: `${packedCount}/${entries.length}` })
        ])
      ]);
      const itemsBox = el('div', { className: 'group-items' });
      for (const entry of entries) {
        const loc = uiState.checklistGroupBy === 'bag'
          ? (entry.groupName || null)
          : entry.bagName;
        itemsBox.appendChild(
          renderItemRow({
            bagId: entry.bagId,
            item: entry.item,
            locationText: loc,
            onLocationClick: entry.bagId ? () => onLocateInMotor(entry.bagId, entry.item) : () => openMoveItemModal(null, entry.item)
          })
        );
      }
      block.appendChild(itemsBox);
      contentWrap.appendChild(block);
    }
  }

  return el('div', { className: 'section-stack' }, [
    head,
    progressCard,
    el('div', { className: 'input-icon-wrap' }, [
      el('span', { className: 'input-lead' }, [icon('search', 16)]),
      searchInput
    ]),
    filterRow,
    el('div', { className: 'form-row' }, [groupSelect, sortSelect]),
    contentWrap
  ]);
}
