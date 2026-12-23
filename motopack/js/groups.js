/**
 * MotoPack — Checklist Group Management
 * Create, rename, reorder, collapse/expand, move between bags,
 * mark all packed/unpacked, and safe delete (preserve items option).
 */

import {
  el,
  uid,
  getPositionLabel,
  showToast,
  openModal
} from './utils.js';
import { icon } from './icons.js';
import { mutate, getActiveTrip } from './state.js';

const SUGGESTED_GROUPS = [
  'Pakaian',
  'Elektronik',
  'Dokumen',
  'Peralatan Motor',
  'Obat-obatan',
  'Camping Gear',
  'Toiletries',
  'Makanan & Minuman',
  'Perlengkapan Hujan'
];

export function openGroupFormModal(bagId, existingGroup = null) {
  const isEdit = Boolean(existingGroup);
  const nameInput = el('input', {
    className: 'input',
    type: 'text',
    required: true,
    maxlength: 60,
    value: existingGroup?.name || '',
    placeholder: 'Contoh: Elektronik'
  });

  const chips = !isEdit
    ? el('div', { className: 'chip-row', style: { marginTop: '4px' } },
      SUGGESTED_GROUPS.map((gName) =>
        el('button', {
          type: 'button',
          className: 'chip',
          text: gName,
          onClick: () => {
            nameInput.value = gName;
            nameInput.focus();
          }
        })
      )
    )
    : null;

  openModal((close) =>
    el('form', {
      className: 'form-stack',
      onSubmit: (e) => {
        e.preventDefault();
        const name = nameInput.value.trim();
        if (!name) {
          showToast('Nama grup wajib diisi.', 'warning');
          nameInput.focus();
          return;
        }
        mutate((s) => {
          const trip = s.trips.find((t) => t.id === s.activeTripId);
          const bag = trip?.bags.find((b) => b.id === bagId);
          if (!bag) return;
          if (isEdit) {
            const grp = bag.groups.find((g) => g.id === existingGroup.id);
            if (grp) grp.name = name;
          } else {
            const nextOrder = bag.groups.length
              ? Math.max(...bag.groups.map((g) => g.sortOrder || 0)) + 1
              : 0;
            bag.groups.push({
              id: uid('grp'),
              name,
              sortOrder: nextOrder,
              collapsed: false
            });
          }
        });
        showToast(isEdit ? 'Nama grup diperbarui.' : `Grup "${name}" ditambahkan.`, 'success');
        close();
      }
    }, [
      el('h3', { className: 'modal-title', text: isEdit ? 'Ganti Nama Grup' : 'Tambah Grup Baru' }),
      el('div', { className: 'field' }, [
        el('label', { className: 'field-label', text: 'Nama Grup *' }),
        nameInput,
        chips
      ]),
      el('div', { className: 'modal-actions' }, [
        el('button', { type: 'button', className: 'btn btn-secondary', text: 'Batal', onClick: close }),
        el('button', { type: 'submit', className: 'btn btn-primary', text: isEdit ? 'Simpan' : 'Tambah Grup' })
      ])
    ])
  );
}

export function toggleGroupCollapse(bagId, groupId) {
  mutate((s) => {
    const trip = s.trips.find((t) => t.id === s.activeTripId);
    const bag = trip?.bags.find((b) => b.id === bagId);
    const grp = bag?.groups.find((g) => g.id === groupId);
    if (grp) grp.collapsed = !grp.collapsed;
  });
}

export function markGroupAll(bagId, groupId, packed) {
  mutate((s) => {
    const trip = s.trips.find((t) => t.id === s.activeTripId);
    const bag = trip?.bags.find((b) => b.id === bagId);
    if (!bag) return;
    bag.items.forEach((it) => {
      if ((it.groupId || null) === (groupId || null)) {
        it.packed = packed;
      }
    });
  });
  showToast(packed ? 'Semua item di grup ditandai sudah packing.' : 'Semua item di grup ditandai belum packing.', 'default');
}

export function moveGroupOrder(bagId, groupId, direction) {
  mutate((s) => {
    const trip = s.trips.find((t) => t.id === s.activeTripId);
    const bag = trip?.bags.find((b) => b.id === bagId);
    if (!bag) return;
    const sorted = [...bag.groups].sort((a, b) => a.sortOrder - b.sortOrder);
    const idx = sorted.findIndex((g) => g.id === groupId);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= sorted.length) return;
    const tmp = sorted[idx];
    sorted[idx] = sorted[targetIdx];
    sorted[targetIdx] = tmp;
    sorted.forEach((g, i) => { g.sortOrder = i; });
  });
}

export function openMoveGroupModal(sourceBagId, group) {
  const trip = getActiveTrip();
  if (!trip) return;
  const targets = trip.bags.filter((b) => b.id !== sourceBagId);
  if (targets.length === 0) {
    showToast('Belum ada tas lain sebagai tujuan pemindahan.', 'warning');
    return;
  }
  const select = el('select', { className: 'select' },
    targets.map((b) => {
      const layerTxt = b.position === 'rear_seat' ? ` (Lapis ${b.layer})` : '';
      return el('option', { value: b.id, text: `${b.name} — ${getPositionLabel(b.position)}${layerTxt}` });
    })
  );

  openModal((close) =>
    el('form', {
      className: 'form-stack',
      onSubmit: (e) => {
        e.preventDefault();
        const destId = select.value;
        mutate((s) => {
          const t = s.trips.find((x) => x.id === s.activeTripId);
          const src = t?.bags.find((b) => b.id === sourceBagId);
          const dst = t?.bags.find((b) => b.id === destId);
          if (!src || !dst) return;
          const grpIdx = src.groups.findIndex((g) => g.id === group.id);
          if (grpIdx < 0) return;
          const [movedGrp] = src.groups.splice(grpIdx, 1);
          movedGrp.sortOrder = dst.groups.length
            ? Math.max(...dst.groups.map((g) => g.sortOrder || 0)) + 1
            : 0;
          dst.groups.push(movedGrp);
          const toMove = src.items.filter((it) => it.groupId === group.id);
          src.items = src.items.filter((it) => it.groupId !== group.id);
          dst.items.push(...toMove);
        });
        showToast(`Grup "${group.name}" dipindahkan.`, 'success');
        close();
      }
    }, [
      el('h3', { className: 'modal-title', text: 'Pindahkan Grup ke Tas Lain' }),
      el('p', { className: 'modal-desc', style: { marginBottom: '4px' }, text: `Semua item dalam grup "${group.name}" akan ikut pindah.` }),
      el('div', { className: 'field' }, [
        el('label', { className: 'field-label', text: 'Tas Tujuan' }),
        select
      ]),
      el('div', { className: 'modal-actions' }, [
        el('button', { type: 'button', className: 'btn btn-secondary', text: 'Batal', onClick: close }),
        el('button', { type: 'submit', className: 'btn btn-primary', text: 'Pindahkan' })
      ])
    ])
  );
}

/** Safe delete group: tawarkan opsi simpan item sebagai tanpa grup */
export function openDeleteGroupModal(bagId, group, itemCount) {
  openModal((close) => {
    const actions = el('div', { className: 'menu-list' });
    if (itemCount > 0) {
      actions.appendChild(
        el('button', {
          type: 'button',
          className: 'menu-item-btn',
          onClick: () => {
            mutate((s) => {
              const t = s.trips.find((x) => x.id === s.activeTripId);
              const bag = t?.bags.find((b) => b.id === bagId);
              if (!bag) return;
              bag.groups = bag.groups.filter((g) => g.id !== group.id);
              bag.items.forEach((it) => {
                if (it.groupId === group.id) it.groupId = null;
              });
            });
            showToast(`Grup dihapus. ${itemCount} item disimpan tanpa grup.`, 'success');
            close();
          }
        }, [icon('folder-minus', 17, 'text-accent'), el('span', { text: `Hapus grup saja (simpan ${itemCount} item tanpa grup)` })])
      );
      actions.appendChild(
        el('button', {
          type: 'button',
          className: 'menu-item-btn danger',
          onClick: () => {
            mutate((s) => {
              const t = s.trips.find((x) => x.id === s.activeTripId);
              const bag = t?.bags.find((b) => b.id === bagId);
              if (!bag) return;
              bag.groups = bag.groups.filter((g) => g.id !== group.id);
              bag.items = bag.items.filter((it) => it.groupId !== group.id);
            });
            showToast(`Grup dan ${itemCount} item di dalamnya dihapus.`, 'default');
            close();
          }
        }, [icon('trash-2', 17), el('span', { text: `Hapus grup beserta ${itemCount} item` })])
      );
    } else {
      actions.appendChild(
        el('button', {
          type: 'button',
          className: 'menu-item-btn danger',
          onClick: () => {
            mutate((s) => {
              const t = s.trips.find((x) => x.id === s.activeTripId);
              const bag = t?.bags.find((b) => b.id === bagId);
              if (!bag) return;
              bag.groups = bag.groups.filter((g) => g.id !== group.id);
            });
            showToast(`Grup "${group.name}" dihapus.`, 'default');
            close();
          }
        }, [icon('trash-2', 17), el('span', { text: 'Hapus Grup Kosong' })])
      );
    }

    return el('div', { className: 'form-stack' }, [
      el('h3', { className: 'modal-title', text: `Hapus Grup "${group.name}"?` }),
      el('p', {
        className: 'modal-desc',
        style: { marginBottom: '4px' },
        text: itemCount > 0
          ? `Grup ini berisi ${itemCount} item. Pilih cara menangani item di dalamnya.`
          : 'Grup ini tidak memiliki item.'
      }),
      actions,
      el('div', { className: 'modal-actions' }, [
        el('button', { type: 'button', className: 'btn btn-secondary', text: 'Batal', onClick: close })
      ])
    ]);
  });
}

/** Menu aksi grup */
export function openGroupActionsMenu(bagId, group, idx, totalGroups, itemCount) {
  openModal((close) => {
    const menu = el('div', { className: 'menu-list' }, [
      el('button', {
        type: 'button',
        className: 'menu-item-btn',
        onClick: () => { close(); openGroupFormModal(bagId, group); }
      }, [icon('pencil', 16), el('span', { text: 'Ganti Nama Grup' })]),
      itemCount > 0
        ? el('button', {
          type: 'button',
          className: 'menu-item-btn',
          onClick: () => { close(); markGroupAll(bagId, group.id, true); }
        }, [icon('check-check', 16, 'text-success'), el('span', { text: 'Tandai Semua Sudah Packing' })])
        : null,
      itemCount > 0
        ? el('button', {
          type: 'button',
          className: 'menu-item-btn',
          onClick: () => { close(); markGroupAll(bagId, group.id, false); }
        }, [icon('square', 16), el('span', { text: 'Tandai Semua Belum Packing' })])
        : null,
      idx > 0
        ? el('button', {
          type: 'button',
          className: 'menu-item-btn',
          onClick: () => { close(); moveGroupOrder(bagId, group.id, -1); }
        }, [icon('arrow-up', 16), el('span', { text: 'Geser Grup ke Atas' })])
        : null,
      idx < totalGroups - 1
        ? el('button', {
          type: 'button',
          className: 'menu-item-btn',
          onClick: () => { close(); moveGroupOrder(bagId, group.id, 1); }
        }, [icon('arrow-down', 16), el('span', { text: 'Geser Grup ke Bawah' })])
        : null,
      el('button', {
        type: 'button',
        className: 'menu-item-btn',
        onClick: () => { close(); openMoveGroupModal(bagId, group); }
      }, [icon('arrow-right-left', 16), el('span', { text: 'Pindahkan Grup ke Tas Lain' })]),
      el('button', {
        type: 'button',
        className: 'menu-item-btn danger',
        onClick: () => { close(); openDeleteGroupModal(bagId, group, itemCount); }
      }, [icon('trash-2', 16), el('span', { text: 'Hapus Grup' })])
    ]);

    return el('div', { className: 'form-stack' }, [
      el('h3', { className: 'modal-title', text: group.name }),
      menu,
      el('div', { className: 'modal-actions' }, [
        el('button', { type: 'button', className: 'btn btn-secondary', text: 'Tutup', onClick: close })
      ])
    ]);
  });
}
