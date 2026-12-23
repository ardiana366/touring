/**
 * MotoPack — Utility Functions, Constants, Toast, Confirm Dialog & Sheet Helpers
 * Semua manipulasi teks user menggunakan textContent / DOM aman (anti XSS).
 */

export const APP_VERSION = '1.0.0';
export const STORAGE_KEY = 'motopack.app.v1';
export const CORRUPT_BACKUP_KEY = 'motopack.app.v1.corrupted';
export const SCHEMA_VERSION = 1;

/** Posisi bagasi resmi pada visualisasi motor tampak atas */
export const POSITIONS = [
  {
    id: 'tank',
    label: 'Tangki',
    shortLabel: 'Tangki',
    stackable: false,
    side: 'center',
    allowedTypes: ['tankbag']
  },
  {
    id: 'front_left',
    label: 'Depan Kiri',
    shortLabel: 'Depan Ki',
    stackable: false,
    side: 'left',
    allowedTypes: ['sidebag']
  },
  {
    id: 'front_right',
    label: 'Depan Kanan',
    shortLabel: 'Depan Ka',
    stackable: false,
    side: 'right',
    allowedTypes: ['sidebag']
  },
  {
    id: 'rear_left',
    label: 'Belakang Kiri',
    shortLabel: 'Blkg Ki',
    stackable: false,
    side: 'left',
    allowedTypes: ['sidebag', 'hardcase_side']
  },
  {
    id: 'rear_right',
    label: 'Belakang Kanan',
    shortLabel: 'Blkg Ka',
    stackable: false,
    side: 'right',
    allowedTypes: ['sidebag', 'hardcase_side']
  },
  {
    id: 'rear_seat',
    label: 'Jok Belakang',
    shortLabel: 'Jok Blkg',
    stackable: true,
    side: 'center',
    allowedTypes: ['drybag', 'duffelbag', 'sidebag']
  },
  {
    id: 'rear_top',
    label: 'Rak Belakang',
    shortLabel: 'Rak Blkg',
    stackable: false,
    side: 'center',
    allowedTypes: ['topbox', 'hardcase_side']
  }
];

export const POSITION_MAP = Object.fromEntries(POSITIONS.map((p) => [p.id, p]));

/** Jenis tas / bagasi yang didukung */
export const LUGGAGE_TYPES = [
  { id: 'tankbag', label: 'Tank Bag', icon: 'compass' },
  { id: 'sidebag', label: 'Soft Sidebag / Tas Ikat', icon: 'briefcase' },
  { id: 'hardcase_side', label: 'Hardcase / Box', icon: 'box' },
  { id: 'drybag', label: 'Dry Bag', icon: 'package' },
  { id: 'duffelbag', label: 'Duffel Bag', icon: 'luggage' },
  { id: 'topbox', label: 'Top Box', icon: 'archive' }
];

export const LUGGAGE_TYPE_MAP = Object.fromEntries(LUGGAGE_TYPES.map((t) => [t.id, t]));

export function getPositionLabel(posId) {
  return POSITION_MAP[posId]?.label || posId;
}

export function getLuggageTypeLabel(typeId, posId) {
  if (posId === 'rear_seat' && typeId === 'sidebag') return 'Tas Ikat';
  if (posId === 'rear_top' && typeId === 'hardcase_side') return 'Hardcase Belakang';
  if ((posId === 'front_left' || posId === 'front_right') && typeId === 'sidebag') return 'Sidebag Depan';
  return LUGGAGE_TYPE_MAP[typeId]?.label || typeId;
}

/** Generate UUID unik dengan fallback aman */
export function uid(prefix = '') {
  let raw = '';
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    raw = crypto.randomUUID();
  } else {
    raw = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      const v = c === 'x' ? r : (r & 0x3) | 0x8;
      return v.toString(16);
    });
  }
  return prefix ? `${prefix}_${raw}` : raw;
}

/** Safe DOM element creator */
export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  if (attrs) {
    for (const [key, val] of Object.entries(attrs)) {
      if (val === undefined || val === null || val === false) continue;
      if (key === 'className' || key === 'class') {
        node.className = String(val);
      } else if (key === 'text') {
        node.textContent = String(val);
      } else if (key === 'dataset' && typeof val === 'object') {
        for (const [dk, dv] of Object.entries(val)) {
          if (dv !== undefined && dv !== null) node.dataset[dk] = String(dv);
        }
      } else if (key === 'style' && typeof val === 'object') {
        Object.assign(node.style, val);
      } else if (key.startsWith('on') && typeof val === 'function') {
        node.addEventListener(key.slice(2).toLowerCase(), val);
      } else if (val === true) {
        node.setAttribute(key, '');
      } else {
        node.setAttribute(key, String(val));
      }
    }
  }
  const list = Array.isArray(children) ? children : [children];
  for (const child of list) {
    appendSafe(node, child);
  }
  return node;
}

export function appendSafe(parent, child) {
  if (child === null || child === undefined || child === false) return;
  if (Array.isArray(child)) {
    for (const c of child) appendSafe(parent, c);
  } else if (child instanceof Node) {
    parent.appendChild(child);
  } else {
    parent.appendChild(document.createTextNode(String(child)));
  }
}

export function clearEl(node) {
  if (!node) return;
  while (node.firstChild) node.removeChild(node.firstChild);
}

/** SVG element helper */
export function svgEl(tag, attrs = {}, children = []) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [key, val] of Object.entries(attrs)) {
    if (val === undefined || val === null) continue;
    if (key === 'text') {
      node.textContent = String(val);
    } else if (key.startsWith('on') && typeof val === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), val);
    } else {
      node.setAttribute(key, String(val));
    }
  }
  const list = Array.isArray(children) ? children : [children];
  for (const c of list) {
    if (c instanceof Node) node.appendChild(c);
  }
  return node;
}

/** Format tanggal Indonesia singkat */
export function formatDateId(isoDate) {
  if (!isoDate) return '';
  const d = new Date(isoDate.length === 10 ? `${isoDate}T00:00:00` : isoDate);
  if (Number.isNaN(d.getTime())) return isoDate;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  }).format(d);
}

/** Hitung durasi hari dari tanggal berangkat & pulang */
export function getTripDurationLabel(start, end) {
  if (!start || !end) return '';
  const d1 = new Date(`${start}T00:00:00`);
  const d2 = new Date(`${end}T00:00:00`);
  if (Number.isNaN(d1.getTime()) || Number.isNaN(d2.getTime()) || d2 < d1) return '';
  const days = Math.round((d2 - d1) / (1000 * 60 * 60 * 24)) + 1;
  return `${days} hari`;
}

export function formatWeight(grams) {
  if (grams === null || grams === undefined || Number.isNaN(Number(grams))) return '—';
  const g = Number(grams);
  if (g >= 1000) {
    const kg = g / 1000;
    return `${kg.toFixed(kg >= 10 ? 1 : 2).replace(/\.?0+$/, '').replace('.', ',')} kg`;
  }
  return `${Math.round(g)} g`;
}

export function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function debounce(fn, ms = 180) {
  let timer = null;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  };
}

export function todayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function nowIso() {
  return new Date().toISOString();
}

export function shortenLabel(text, max = 10) {
  const s = String(text || '').trim();
  if (s.length <= max) return s;
  return `${s.slice(0, max - 1)}…`;
}

/** Toast notification */
export function showToast(message, variant = 'default', options = {}) {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const duration = options.duration ?? 3200;
  const toast = el('div', { className: `toast ${variant}`, role: 'status' }, [
    el('span', { text: message })
  ]);
  if (options.actionLabel && typeof options.onAction === 'function') {
    toast.appendChild(
      el('button', {
        type: 'button',
        className: 'toast-action',
        text: options.actionLabel,
        onClick: () => {
          toast.remove();
          options.onAction();
        }
      })
    );
  }
  root.appendChild(toast);
  if (root.children.length > 3) {
    root.firstElementChild?.remove();
  }
  if (duration > 0) {
    setTimeout(() => {
      toast.remove();
    }, duration);
  }
}

/** Dialog konfirmasi / pilihan modal */
export function showConfirm({
  title,
  description,
  confirmLabel = 'Konfirmasi',
  cancelLabel = 'Batal',
  danger = false
}) {
  return new Promise((resolve) => {
    const root = document.getElementById('modal-root');
    if (!root) {
      resolve(false);
      return;
    }
    const close = (result) => {
      backdrop.remove();
      document.removeEventListener('keydown', onKey);
      resolve(result);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') close(false);
    };
    const backdrop = el('div', {
      className: 'modal-backdrop',
      role: 'dialog',
      'aria-modal': 'true',
      onClick: (e) => {
        if (e.target === backdrop) close(false);
      }
    }, [
      el('div', { className: 'modal-card' }, [
        el('h3', { className: 'modal-title', text: title }),
        el('p', { className: 'modal-desc', text: description }),
        el('div', { className: 'modal-actions' }, [
          el('button', {
            type: 'button',
            className: 'btn btn-secondary',
            text: cancelLabel,
            onClick: () => close(false)
          }),
          el('button', {
            type: 'button',
            className: `btn ${danger ? 'btn-danger-solid' : 'btn-primary'}`,
            text: confirmLabel,
            onClick: () => close(true)
          })
        ])
      ])
    ]);
    root.appendChild(backdrop);
    document.addEventListener('keydown', onKey);
  });
}

/** Custom modal helper */
export function openModal(buildContent, { dismissible = true } = {}) {
  const root = document.getElementById('modal-root');
  if (!root) return { close: () => {} };
  const close = () => {
    backdrop.remove();
    document.removeEventListener('keydown', onKey);
  };
  const onKey = (e) => {
    if (dismissible && e.key === 'Escape') close();
  };
  const card = el('div', { className: 'modal-card' });
  const content = buildContent(close);
  if (content) appendSafe(card, content);

  const backdrop = el('div', {
    className: 'modal-backdrop',
    role: 'dialog',
    'aria-modal': 'true',
    onClick: (e) => {
      if (dismissible && e.target === backdrop) close();
    }
  }, [card]);
  root.appendChild(backdrop);
  if (dismissible) document.addEventListener('keydown', onKey);
  return { close, backdrop, card };
}

/** Parse ?from= trip folder slug dengan validasi ketat */
export function getReturnTripSlug() {
  try {
    const params = new URLSearchParams(window.location.search);
    const q = params.get('from');
    if (q && /^[a-z0-9-]+$/i.test(q)) {
      sessionStorage.setItem('motopack.fromTrip', q);
      return q;
    }
    const saved = sessionStorage.getItem('motopack.fromTrip');
    if (saved && /^[a-z0-9-]+$/i.test(saved)) return saved;
  } catch {
    // abaikan jika sessionStorage diblokir
  }
  return null;
}

/** Trigger download file JSON */
export function downloadJson(filename, dataObj) {
  const json = JSON.stringify(dataObj, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
