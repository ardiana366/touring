/**
 * MotoPack — "Find My Gear" Global Item Search
 * Case-insensitive, partial matching, langsung navigasi ke tas, lapis, grup & highlight item.
 */

import { el, getPositionLabel, openModal } from './utils.js';
import { icon } from './icons.js';
import { getActiveTrip, mutate, updateUi } from './state.js';

function findMatches(trip, query) {
  const q = query.trim().toLowerCase();
  if (!q || !trip) return [];
  const results = [];

  for (const bag of trip.bags) {
    const groupMap = new Map(bag.groups.map((g) => [g.id, g]));
    for (const item of bag.items) {
      const grp = item.groupId ? groupMap.get(item.groupId) : null;
      const hay = `${item.name} ${item.notes || ''} ${bag.name} ${grp?.name || ''}`.toLowerCase();
      if (hay.includes(q)) {
        results.push({
          type: 'bag',
          bag,
          group: grp,
          item
        });
      }
    }
  }

  for (const item of trip.unassignedItems || []) {
    const hay = `${item.name} ${item.notes || ''} belum dialokasikan`.toLowerCase();
    if (hay.includes(q)) {
      results.push({
        type: 'unassigned',
        bag: null,
        group: null,
        item
      });
    }
  }

  return results;
}

export function locateItemInMotor(bagId, item, onNavigate) {
  const trip = getActiveTrip();
  const bag = trip?.bags.find((b) => b.id === bagId);
  if (!bag) return;

  // Pastikan grup terkait terbuka (expanded)
  if (item.groupId) {
    const grp = bag.groups.find((g) => g.id === item.groupId);
    if (grp?.collapsed) {
      mutate((s) => {
        const t = s.trips.find((x) => x.id === s.activeTripId);
        const b = t?.bags.find((x) => x.id === bagId);
        const g = b?.groups.find((x) => x.id === item.groupId);
        if (g) g.collapsed = false;
      });
    }
  }

  updateUi({
    activeTab: 'motor',
    selectedPosition: bag.position,
    selectedBagId: bag.id,
    bagSheetOpen: window.innerWidth < 960,
    bagSheetExpanded: true,
    bagSearchQuery: '',
    highlightItemId: item.id
  });
  onNavigate?.('motor');

  // Scroll & flash item
  setTimeout(() => {
    const targetEl = document.querySelector(`[data-item-id="${CSS.escape(item.id)}"]`);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, 160);

  setTimeout(() => {
    updateUi({ highlightItemId: null }, 'clear-highlight');
  }, 2400);
}

export function openGlobalSearchModal(onNavigate) {
  const trip = getActiveTrip();
  if (!trip) return;

  openModal((close) => {
    const input = el('input', {
      className: 'input',
      type: 'search',
      placeholder: 'Cari barang, mis. "Power Bank", "Jas Hujan"...'
    });
    const resultsBox = el('div', {
      className: 'section-stack',
      style: { maxHeight: '55dvh', overflowY: 'auto', marginTop: '4px' }
    });

    const renderResults = () => {
      while (resultsBox.firstChild) resultsBox.removeChild(resultsBox.firstChild);
      const q = input.value.trim();
      if (!q) {
        resultsBox.appendChild(
          el('p', {
            className: 'text-muted',
            style: { fontSize: '0.8rem', padding: '12px 4px', textAlign: 'center' },
            text: 'Ketik nama barang untuk langsung menemukan posisi tas, lapis, dan grupnya.'
          })
        );
        return;
      }

      const hits = findMatches(trip, q);
      if (hits.length === 0) {
        resultsBox.appendChild(
          el('div', { className: 'empty-state', style: { padding: '20px' } }, [
            el('div', { className: 'empty-state-title', text: 'Barang tidak ditemukan' }),
            el('p', { className: 'empty-state-desc', text: `Tidak ada hasil untuk "${q}".` })
          ])
        );
        return;
      }

      for (const hit of hits.slice(0, 40)) {
        const { item, bag, group, type } = hit;
        const loc = type === 'bag'
          ? `${bag.name}${bag.position === 'rear_seat' ? ` (Lapis ${bag.layer})` : ''}${group ? ` → ${group.name}` : ''}`
          : 'Belum Dialokasikan';
        const posLabel = type === 'bag' ? getPositionLabel(bag.position) : 'Checklist Global';

        resultsBox.appendChild(
          el('button', {
            type: 'button',
            className: 'search-result-btn',
            onClick: () => {
              close();
              if (type === 'bag') {
                locateItemInMotor(bag.id, item, onNavigate);
              } else {
                updateUi({
                  activeTab: 'checklist',
                  checklistFilter: 'unassigned',
                  checklistSearch: '',
                  highlightItemId: item.id
                });
                onNavigate?.('checklist');
                setTimeout(() => {
                  const targetEl = document.querySelector(`[data-item-id="${CSS.escape(item.id)}"]`);
                  targetEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 160);
                setTimeout(() => updateUi({ highlightItemId: null }, 'clear-highlight'), 2400);
              }
            }
          }, [
            el('div', { style: { minWidth: 0, flex: 1 } }, [
              el('div', { style: { display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' } }, [
                el('span', { style: { fontWeight: 700, fontSize: '0.88rem' }, text: item.name }),
                item.quantity > 1 ? el('span', { className: 'badge badge-neutral', text: `×${item.quantity}` }) : null
              ]),
              el('div', { className: 'item-location', style: { fontSize: '0.75rem', marginTop: '3px' } }, [
                icon(type === 'bag' ? 'map-pin' : 'inbox', 12),
                el('span', { text: `${loc} • ${posLabel}` })
              ])
            ]),
            el('span', {
              className: `badge ${item.packed ? 'badge-success' : 'badge-danger'}`,
              text: item.packed ? 'Sudah' : 'Belum'
            })
          ])
        );
      }
    };

    input.addEventListener('input', renderResults);
    renderResults();
    setTimeout(() => input.focus(), 60);

    return el('div', { className: 'form-stack' }, [
      el('div', { style: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' } }, [
        el('h3', { className: 'modal-title', style: { marginBottom: 0 }, text: 'Cari Barang (Find My Gear)' }),
        el('button', { type: 'button', className: 'icon-btn sm plain', 'aria-label': 'Tutup pencarian', onClick: close }, [icon('x', 18)])
      ]),
      el('div', { className: 'input-icon-wrap' }, [
        el('span', { className: 'input-lead' }, [icon('search', 16)]),
        input
      ]),
      resultsBox
    ]);
  });
}
