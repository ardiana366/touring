/**
 * MotoPack — Hash Router (kompatibel dengan GitHub Pages subpath)
 */

const VALID_TABS = new Set(['motor', 'checklist', 'touring', 'pengaturan']);

export function parseRoute() {
  const raw = (window.location.hash || '#motor').replace(/^#/, '').split('/')[0].toLowerCase();
  if (VALID_TABS.has(raw)) return raw;
  return 'motor';
}

export function navigateTo(tab) {
  const safeTab = VALID_TABS.has(tab) ? tab : 'motor';
  const nextHash = `#${safeTab}`;
  if (window.location.hash !== nextHash) {
    window.location.hash = nextHash;
  }
  return safeTab;
}

export function listenRoutes(onChange) {
  window.addEventListener('hashchange', () => {
    onChange(parseRoute());
  });
}
