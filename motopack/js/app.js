/**
 * MotoPack — Main Application Entry Point
 */

import {
  el,
  clearEl,
  getReturnTripSlug,
  openModal
} from './utils.js';
import { icon } from './icons.js';
import {
  initStore,
  subscribe,
  getActiveTrip,
  getBagsAtPosition,
  uiState,
  updateUi,
  unlockCorruptedStorage
} from './state.js';
import { createDefaultState, clearCorruptBackup } from './storage.js';
import { parseRoute, navigateTo, listenRoutes } from './router.js';
import { renderMotorView } from './motorcycle.js';
import {
  renderWelcomeScreen,
  renderTripsView,
  openTripSwitcherModal
} from './trips.js';
import {
  openBagFormModal,
  renderDesktopBagPanel,
  syncBagBottomSheet
} from './bags.js';
import { renderGlobalChecklistView } from './checklist.js';
import { openGlobalSearchModal, locateItemInMotor } from './search.js';
import { renderSettingsView } from './settings.js';
import { initPwa } from './pwa.js';

const NAV_ITEMS = [
  { id: 'motor', label: 'Motor', icon: 'bike' },
  { id: 'checklist', label: 'Checklist', icon: 'check-square' },
  { id: 'touring', label: 'Touring', icon: 'compass' },
  { id: 'pengaturan', label: 'Pengaturan', icon: 'settings' }
];

function showCorruptStorageModal(corruptedInfo) {
  openModal((close) =>
    el('div', { className: 'form-stack' }, [
      el('h3', { className: 'modal-title', text: 'Data Penyimpanan Rusak' }),
      el('p', {
        className: 'modal-desc',
        text: `MotoPack menemukan data LocalStorage yang tidak valid (${corruptedInfo.error}). Data asli sudah dicadangkan ke key terpisah agar tidak hilang diam-diam.`
      }),
      el('div', { className: 'modal-actions' }, [
        el('button', {
          type: 'button',
          className: 'btn btn-secondary',
          text: 'Unduh Data Mentah',
          onClick: () => {
            const blob = new Blob([corruptedInfo.raw || ''], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'motopack-corrupted-backup.txt';
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
          }
        }),
        el('button', {
          type: 'button',
          className: 'btn btn-danger-solid',
          text: 'Mulai Baru',
          onClick: () => {
            clearCorruptBackup();
            unlockCorruptedStorage(createDefaultState());
            close();
          }
        })
      ])
    ]),
    { dismissible: false }
  );
}

function renderHeader(activeTrip) {
  const header = document.getElementById('app-header');
  if (!header) return;
  clearEl(header);

  const left = el('div', { className: 'header-left' });

  // Back link ke folder trip asal jika dibuka lewat integrasi ?from=<slug>
  if (uiState.returnTripSlug) {
    left.appendChild(
      el('a', {
        className: 'trip-back-link',
        href: `../${uiState.returnTripSlug}/index.html#home`,
        'aria-label': 'Kembali ke rencana trip'
      }, [icon('arrow-left', 14), el('span', { text: 'Trip' })])
    );
  }

  left.appendChild(
    el('button', {
      type: 'button',
      className: 'header-brand',
      onClick: () => goTab('motor'),
      'aria-label': 'MotoPack Beranda'
    }, [
      el('span', { className: 'brand-mark' }, [icon('compass', 16)]),
      el('span', { className: 'brand-text', text: 'MotoPack' })
    ])
  );

  if (activeTrip) {
    left.appendChild(
      el('button', {
        type: 'button',
        className: 'header-trip-btn',
        title: activeTrip.name,
        onClick: () => openTripSwitcherModal()
      }, [
        el('span', { className: 'truncate', text: activeTrip.name }),
        icon('chevron-down', 15)
      ])
    );
  }

  const actions = el('div', { className: 'header-actions' });
  if (activeTrip) {
    actions.appendChild(
      el('button', {
        type: 'button',
        className: 'icon-btn sm',
        'aria-label': 'Cari barang (Find My Gear)',
        title: 'Cari Barang',
        onClick: () => openGlobalSearchModal(goTab)
      }, [icon('search', 18)])
    );
  }
  actions.appendChild(
    el('button', {
      type: 'button',
      className: 'icon-btn sm',
      'aria-label': 'Pengaturan',
      title: 'Pengaturan',
      onClick: () => goTab('pengaturan')
    }, [icon('settings', 18)])
  );

  header.appendChild(left);
  header.appendChild(actions);
}

function renderBottomNav(hasTrip) {
  const nav = document.getElementById('app-nav');
  if (!nav) return;
  clearEl(nav);

  if (!hasTrip && uiState.activeTab !== 'pengaturan') {
    nav.classList.add('hidden-nav');
    return;
  }
  nav.classList.remove('hidden-nav');

  for (const item of NAV_ITEMS) {
    const active = uiState.activeTab === item.id;
    nav.appendChild(
      el('button', {
        type: 'button',
        className: `nav-tab ${active ? 'active' : ''}`,
        'aria-current': active ? 'page' : null,
        onClick: () => goTab(item.id)
      }, [
        icon(item.icon, 20),
        el('span', { text: item.label })
      ])
    );
  }
}

function goTab(tab) {
  const safe = navigateTo(tab);
  updateUi({
    activeTab: safe,
    bagSheetOpen: safe === 'motor' ? uiState.bagSheetOpen : false
  });
  window.scrollTo({ top: 0, behavior: 'auto' });
}

function renderApp(reason = 'render') {
  const main = document.getElementById('app-main');
  if (!main) return;

  const activeTrip = getActiveTrip();
  renderHeader(activeTrip);
  renderBottomNav(Boolean(activeTrip));

  // Khusus update pencarian agar fokus input tidak hilang
  if (reason === 'bag-search') {
    const prevEl = document.activeElement;
    const selStart = prevEl?.selectionStart ?? null;
    const isDesktop = window.innerWidth >= 960;
    if (isDesktop) {
      const slot = document.getElementById('desktop-bag-slot');
      if (slot && activeTrip) {
        clearEl(slot);
        slot.appendChild(renderDesktopBagPanel(activeTrip));
        const nextInput = slot.querySelector('input[type="search"]');
        if (nextInput) {
          nextInput.focus();
          if (selStart !== null) nextInput.setSelectionRange(selStart, selStart);
        }
      }
    } else if (activeTrip) {
      syncBagBottomSheet(activeTrip);
      const nextInput = document.querySelector('#sheet-root input[type="search"]');
      if (nextInput) {
        nextInput.focus();
        if (selStart !== null) nextInput.setSelectionRange(selStart, selStart);
      }
    }
    return;
  }

  if (reason === 'checklist-search') {
    const prevEl = document.activeElement;
    const selStart = prevEl?.selectionStart ?? null;
    clearEl(main);
    if (activeTrip) {
      main.appendChild(
        renderGlobalChecklistView(activeTrip, (bagId, item) => locateItemInMotor(bagId, item, goTab))
      );
      const nextInput = main.querySelector('input[type="search"]');
      if (nextInput) {
        nextInput.focus();
        if (selStart !== null) nextInput.setSelectionRange(selStart, selStart);
      }
    }
    return;
  }

  // First-time Welcome Screen jika belum ada trip (kecuali di tab pengaturan)
  if (!activeTrip && uiState.activeTab !== 'pengaturan') {
    main.classList.add('welcome-mode');
    clearEl(main);
    syncBagBottomSheet(null);
    main.appendChild(renderWelcomeScreen(() => goTab('motor')));
    return;
  }

  main.classList.remove('welcome-mode');
  clearEl(main);

  if (uiState.activeTab === 'checklist') {
    main.appendChild(
      renderGlobalChecklistView(activeTrip, (bagId, item) => locateItemInMotor(bagId, item, goTab))
    );
    syncBagBottomSheet(null);
  } else if (uiState.activeTab === 'touring') {
    main.appendChild(renderTripsView(() => goTab('motor')));
    syncBagBottomSheet(null);
  } else if (uiState.activeTab === 'pengaturan') {
    main.appendChild(renderSettingsView());
    syncBagBottomSheet(null);
  } else {
    // Tab Motor (utama)
    main.appendChild(
      renderMotorView(activeTrip, uiState, {
        onSelectPosition: (posId, bags) => {
          if (!bags || bags.length === 0) {
            openBagFormModal({ position: posId });
          } else {
            // Untuk rear_seat tampilkan lapisan teratas default saat pertama dibuka
            const chosen = posId === 'rear_seat' ? bags[bags.length - 1] : bags[0];
            updateUi({
              selectedPosition: posId,
              selectedBagId: chosen.id,
              bagSheetOpen: window.innerWidth < 960,
              bagSearchQuery: ''
            });
          }
        },
        onOpenBag: (bagId) => {
          const bag = activeTrip.bags.find((b) => b.id === bagId);
          if (!bag) return;
          updateUi({
            selectedPosition: bag.position,
            selectedBagId: bag.id,
            bagSheetOpen: window.innerWidth < 960,
            bagSearchQuery: ''
          });
        },
        onAddBag: () => openBagFormModal({}),
        onOpenUnassigned: () => {
          updateUi({ checklistFilter: 'unassigned' });
          goTab('checklist');
        },
        renderDesktopDetail: () => renderDesktopBagPanel(activeTrip)
      })
    );
    syncBagBottomSheet(activeTrip);
  }
}

function bootstrap() {
  uiState.returnTripSlug = getReturnTripSlug();
  uiState.activeTab = parseRoute();

  const { corruptedInfo } = initStore();
  subscribe((_state, _ui, reason) => renderApp(reason));

  listenRoutes((nextTab) => {
    uiState.activeTab = nextTab;
    renderApp('route');
  });

  // Responsif terhadap resize mobile <-> desktop split view
  let wasDesktop = window.innerWidth >= 960;
  window.addEventListener('resize', () => {
    const isDesktop = window.innerWidth >= 960;
    if (isDesktop !== wasDesktop) {
      wasDesktop = isDesktop;
      if (isDesktop) uiState.bagSheetOpen = false;
      renderApp('resize');
    }
  });

  // Keyboard Escape menutup bottom sheet bila tidak ada modal terbuka
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const modalRoot = document.getElementById('modal-root');
      if (modalRoot && modalRoot.children.length > 0) return;
      if (uiState.bagSheetOpen) {
        updateUi({ bagSheetOpen: false, bagSheetExpanded: false, bagSearchQuery: '' });
      }
    }
  });

  // Update badge Online/Offline bila sedang di tab Pengaturan
  window.addEventListener('online', () => { if (uiState.activeTab === 'pengaturan') renderApp('online'); });
  window.addEventListener('offline', () => { if (uiState.activeTab === 'pengaturan') renderApp('offline'); });

  renderApp('init');
  if (corruptedInfo) {
    showCorruptStorageModal(corruptedInfo);
  }
  initPwa();
}

bootstrap();
