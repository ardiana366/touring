/**
 * ============================================================================
 * LOGIKA APLIKASI & PERHITUNGAN OTOMATIS (TIDAK PERLU DIEDIT)
 * Untuk mengubah jadwal, biaya, atau checklist, cukup edit file: data/data.js
 * ============================================================================
 */
(function (root) {
  'use strict';

  var STORAGE_CHECKLIST = 'xsr155_touring_checklist_v2';

  /**
   * Hitung seluruh jarak harian, estimasi liter BBM, subtotal kategori,
   * dana darurat, biaya per rider, dan total rombongan dari window.TOURING_DATA.
   */
  function hitungRAB(data) {
    var param = (data && data.parameter) || {};
    var jumlahRider = Number(param.jumlahRider) || 1;
    var kapasitasKamar = Math.max(1, Number(param.kapasitasKamar) || 1);
    var konsumsiBBM = Math.max(1, Number(param.konsumsiBBM) || 48);
    var hargaBBM = Number(param.hargaBBM) || 0;
    var danaDaruratPct = Number(param.danaDarurat) || 0;

    // 1. Hitung jarak per hari dari rundown
    var jarakPerHari = (data.hari || []).map(function (h) {
      var totalKm = (h.kegiatan || []).reduce(function (sum, k) {
        return sum + (Number(k.jarak) || 0);
      }, 0);
      var liter = Math.round((totalKm / konsumsiBBM) * 10) / 10;
      return {
        hari: h.hari,
        judul: h.judul,
        fase: h.fase,
        jarak: totalKm,
        liter: liter
      };
    });

    var totalJarak = jarakPerHari.reduce(function (s, h) { return s + h.jarak; }, 0);
    var totalLiter = Math.round(jarakPerHari.reduce(function (s, h) { return s + h.liter; }, 0) * 10) / 10;

    // 2. Hitung item per grup RAB (Grup A otomatis dari rundown)
    var groups = (data.rab || []).filter(function (grp) {
      return !grp.disabled;
    }).map(function (grp) {
      var items;
      if (grp.auto === 'bbm') {
        items = jarakPerHari.map(function (jh) {
          var perRider = Math.round(jh.liter * hargaBBM);
          return {
            kode: grp.kode + '.' + jh.hari,
            uraian: 'BBM Hari ' + jh.hari + ': ' + jh.judul,
            volume: jh.liter,
            satuan: 'Liter',
            harga: hargaBBM,
            skema: 'Per Rider',
            status: 'Bayar di Lokasi',
            keterangan: 'Otomatis dari jarak ' + jh.jarak + ' km / ' + konsumsiBBM + ' km/L',
            perRider: perRider,
            rombongan: perRider * jumlahRider
          };
        });
      } else {
        items = (grp.items || []).map(function (it) {
          var vol = Number(it.volume) || 0;
          var hrg = Number(it.harga) || 0;
          var base = vol * hrg;
          var isShare = String(it.skema || '').toLowerCase().indexOf('share') !== -1;
          var perRider = isShare ? Math.round(base / kapasitasKamar) : Math.round(base);
          var rombongan = isShare
            ? Math.ceil(jumlahRider / kapasitasKamar) * Math.round(base)
            : perRider * jumlahRider;
          return Object.assign({}, it, {
            perRider: perRider,
            rombongan: rombongan
          });
        });
      }

      var subPerRider = items.reduce(function (s, i) { return s + i.perRider; }, 0);
      var subRombongan = items.reduce(function (s, i) { return s + i.rombongan; }, 0);

      return {
        kode: grp.kode,
        nama: grp.nama,
        ikon: grp.ikon || 'wallet',
        items: items,
        subPerRider: subPerRider,
        subRombongan: subRombongan
      };
    });

    var operasionalPerRider = groups.reduce(function (s, g) { return s + g.subPerRider; }, 0);
    var operasionalRombongan = groups.reduce(function (s, g) { return s + g.subRombongan; }, 0);

    var daruratPerRider = Math.round(operasionalPerRider * danaDaruratPct);
    var daruratRombongan = Math.round(operasionalRombongan * danaDaruratPct);

    var grandPerRider = operasionalPerRider + daruratPerRider;
    var grandRombongan = operasionalRombongan + daruratRombongan;

    // 3. Proporsi tiap kategori (A..F + G)
    var proporsi = groups.map(function (g) {
      return {
        kode: g.kode,
        nama: g.nama,
        perRider: g.subPerRider,
        rombongan: g.subRombongan,
        persen: grandPerRider > 0 ? (g.subPerRider / grandPerRider) * 100 : 0
      };
    });
    proporsi.push({
      kode: 'G',
      nama: 'Dana Darurat (' + Math.round(danaDaruratPct * 100) + '%)',
      perRider: daruratPerRider,
      rombongan: daruratRombongan,
      persen: grandPerRider > 0 ? (daruratPerRider / grandPerRider) * 100 : 0
    });

    return {
      jarakPerHari: jarakPerHari,
      totalJarak: totalJarak,
      totalLiter: totalLiter,
      groups: groups,
      operasionalPerRider: operasionalPerRider,
      operasionalRombongan: operasionalRombongan,
      daruratPerRider: daruratPerRider,
      daruratRombongan: daruratRombongan,
      grandPerRider: grandPerRider,
      grandRombongan: grandRombongan,
      proporsi: proporsi
    };
  }

  root.TouringCalc = { hitungRAB: hitungRAB };

  if (typeof document === 'undefined') {
    return; // Selesai jika dijalankan di Node.js untuk verifikasi
  }

  // ===== HELPERS UI =====
  var nfId = new Intl.NumberFormat('id-ID');
  function rp(n) { return 'Rp ' + nfId.format(Math.round(Number(n) || 0)); }
  function num(n) { return nfId.format(Number(n) || 0); }

  function esc(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatArrow(str) {
    return String(str || '').replace(/->/g, '→');
  }

  function catClass(kategori) {
    var k = String(kategori || '').toLowerCase();
    if (k.indexOf('brief') !== -1) return 'cat-briefing';
    if (k.indexOf('makan') !== -1) return 'cat-makan';
    if (k.indexOf('istirahat') !== -1) return 'cat-istirahat';
    if (k.indexOf('explore') !== -1) return 'cat-explore';
    if (k.indexOf('menginap') !== -1) return 'cat-menginap';
    return 'cat-riding';
  }

  function mapsHref(kegiatan) {
    if (kegiatan.maps) return kegiatan.maps;
    var q = encodeURIComponent(kegiatan.lokasi || kegiatan.aktivitas || 'Jogja');
    return 'https://www.google.com/maps/search/?api=1&query=' + q;
  }

  function extractCoords(kegiatan) {
    var raw = String((kegiatan && kegiatan.koordinat) || '').trim();
    var m = raw.match(/(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)/);
    if (m) return { lat: m[1], lng: m[2] };

    var url = String((kegiatan && kegiatan.maps) || '');
    m = url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/) ||
      url.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) ||
      url.match(/[?&]q=(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (m) return { lat: m[1], lng: m[2] };
    return null;
  }

  function mapPinEmbedUrl(coords) {
    return 'https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1s' +
      encodeURIComponent(coords.lat + ',' + coords.lng) + '!6i15';
  }

  function dayLabelParts(trip, hariNum) {
    if (trip.startDate) {
      var d = new Date(trip.startDate + 'T00:00:00');
      if (!isNaN(d.getTime())) {
        d.setDate(d.getDate() + (hariNum - 1));
        var months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'];
        return { top: String(d.getDate()), sub: months[d.getMonth()] };
      }
    }
    return { top: String(hariNum), sub: 'Hari' };
  }

  function initials(name) {
    var parts = String(name || 'XR').trim().split(/\s+/);
    return ((parts[0] || 'X')[0] + (parts[1] ? parts[1][0] : '')).toUpperCase();
  }

  function loadChecklistState() {
    try {
      var raw = localStorage.getItem(STORAGE_CHECKLIST);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveChecklistState(map) {
    try {
      localStorage.setItem(STORAGE_CHECKLIST, JSON.stringify(map));
    } catch (e) { /* abaikan jika storage diblokir */ }
  }

  // ===== STATE =====
  var data = root.TOURING_DATA;
  var calc = hitungRAB(data);
  var checkState = loadChecklistState();
  var state = {
    view: 'home',
    hari: 1,
    idx: 0,
    openRab: { A: true, B: true, C: false, D: false, E: false, F: false },
    searchOpen: false,
    searchQuery: ''
  };

  function parseHash() {
    var raw = (location.hash || '#home').replace(/^#/, '');
    var parts = raw.split('/');
    var v = parts[0] || 'home';
    if (v === 'rundown') {
      state.view = 'rundown';
      var h = parseInt(parts[1], 10);
      if (h >= 1 && h <= data.hari.length) state.hari = h;
    } else if (v === 'detail') {
      state.view = 'detail';
      var dh = parseInt(parts[1], 10) || 1;
      var di = parseInt(parts[2], 10) || 0;
      state.hari = Math.min(Math.max(1, dh), data.hari.length);
      var maxIdx = (data.hari[state.hari - 1].kegiatan.length || 1) - 1;
      state.idx = Math.min(Math.max(0, di), maxIdx);
    } else if (v === 'rab') {
      state.view = 'rab';
    } else if (v === 'checklist') {
      location.replace('../motopack/index.html?from=wedding-purwakarta');
      state.view = 'home';
    } else {
      state.view = 'home';
    }
  }

  function go(hash) {
    if (location.hash === hash) {
      parseHash();
      render();
    } else {
      location.hash = hash;
    }
  }

  // ===== ICONS (inline SVG ringan) =====
  var ICONS = {
    grid: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
    search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg>',
    pin: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>',
    clock: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    nav: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><polygon points="3 11 22 2 13 21 11 13 3 11"/></svg>',
    dayIcons: [
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><circle cx="5.5" cy="17.5" r="3.5"/><circle cx="18.5" cy="17.5" r="3.5"/><path d="M15 6h-4l-3 7h8l2-4"/><path d="M12 13l-2 4.5"/></svg>',
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="m8 3 4 8 5-5 5 15H2L8 3z"/></svg>',
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M2 16c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/><circle cx="12" cy="8" r="4"/></svg>',
      '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12h18"/><path d="m14 5 7 7-7 7"/></svg>'
    ]
  };

  // ===== RENDER SHARED HEADER & NAV =====
  function renderTopHeader() {
    return (
      '<header class="topbar">' +
      '<div class="profile-chip">' +
      '<div class="avatar-circle">' + esc(initials(data.trip.rider)) + '</div>' +
      '<div style="min-width:0">' +
      '<div class="greeting-small">Halo! • ' + esc(data.trip.subjudul) + '</div>' +
      '<div class="greeting-name">' + esc(data.trip.rider) + '</div>' +
      '</div>' +
      '</div>' +
      '<div class="topbar-actions">' +
      '<a class="icon-btn" href="../index.html" aria-label="Menu Utama" title="Daftar Touring">' + ICONS.grid + '</a>' +
      '<button class="icon-btn" type="button" data-action="open-search" aria-label="Cari">' + ICONS.search + '</button>' +
      '</div>' +
      '</header>' +
      '<nav class="pill-nav">' +
      '<button class="pill-tab ' + (state.view === 'home' ? 'active' : '') + '" type="button" data-nav="#home">Ringkasan</button>' +
      '<button class="pill-tab ' + (state.view === 'rundown' ? 'active' : '') + '" type="button" data-nav="#rundown/' + state.hari + '">Rundown</button>' +
      '<button class="pill-tab ' + (state.view === 'rab' ? 'active' : '') + '" type="button" data-nav="#rab">RAB</button>' +
      '<a class="pill-tab" href="../motopack/index.html?from=wedding-purwakarta">Checklist</a>' +
      '</nav>'
    );
  }

  // ===== VIEW 1: HOME (LIGHT THEME, STACKED OVERLAPPING CARDS) =====
  function renderHome() {
    var cardsHtml = data.hari.map(function (h, idx) {
      var kList = h.kegiatan || [];
      var firstTime = kList.length ? kList[0].waktu.split(' - ')[0] : '';
      var lastTime = kList.length ? (kList[kList.length - 1].waktu.split(' - ')[1] || kList[kList.length - 1].waktu) : '';
      var timeRange = firstTime && lastTime ? (firstTime + ' – ' + lastTime + ' WIB') : (kList.length + ' kegiatan');
      var dayKm = calc.jarakPerHari[idx] ? calc.jarakPerHari[idx].jarak : 0;
      var isLast = idx === data.hari.length - 1;

      var expandedHtml = '';
      if (isLast) {
        var routeLines = (data.trip.rangkumanRute || []).map(function (r) {
          return '<li>• ' + esc(formatArrow(r)) + '</li>';
        }).join('');
        expandedHtml =
          '<div class="stack-expanded">' +
          '<ul class="stack-route-list">' + routeLines + '</ul>' +
          '<div class="stack-footer">' +
          '<div class="mini-tag-row">' +
          '<span class="mini-white-pill"><span class="dot" style="background:#22A06B"></span>' + esc(data.trip.durasiLabel) + '</span>' +
          '<span class="mini-white-pill"><span class="dot" style="background:#5B6EE1"></span>' + esc(data.trip.motor) + '</span>' +
          '</div>' +
          '<div class="rider-stack"><span class="rider-badge">' + esc(data.parameter.jumlahRider) + ' Rider</span></div>' +
          '</div>' +
          '</div>';
      }

      return (
        '<div class="day-stack-card tone-' + (idx % 4) + '" data-nav="#rundown/' + h.hari + '">' +
        '<div class="stack-row">' +
        '<div class="stack-icon">' + ICONS.dayIcons[idx % 4] + '</div>' +
        '<div class="stack-main">' +
        '<div class="stack-title">Hari ' + h.hari + ': ' + esc(formatArrow(h.judul)) + '</div>' +
        '<div class="stack-sub">' + esc(timeRange) + ' • ' + num(dayKm) + ' km • ' + kList.length + ' agenda</div>' +
        '</div>' +
        '<div class="stack-arrow">›</div>' +
        '</div>' +
        expandedHtml +
        '</div>'
      );
    }).join('');

    return {
      hero:
        renderTopHeader() +
        '<h1 class="hero-title">Cek jadwal<br>touring kamu</h1>',
      body:
        '<div class="stat-grid">' +
        '<div class="stat-chip"><div class="stat-label">Durasi & Motor</div><div class="stat-value">' + esc(data.trip.durasiLabel) + ' • XSR 155</div></div>' +
        '<div class="stat-chip"><div class="stat-label">Estimasi Jarak Total</div><div class="stat-value">' + num(calc.totalJarak) + ' km (' + calc.totalLiter + ' L)</div></div>' +
        '<div class="stat-chip"><div class="stat-label">Biaya / Rider</div><div class="stat-value">' + rp(calc.grandPerRider) + '</div></div>' +
        '<div class="stat-chip"><div class="stat-label">Total Rombongan (' + data.parameter.jumlahRider + ')</div><div class="stat-value">' + rp(calc.grandRombongan) + '</div></div>' +
        '</div>' +
        '<section class="stacked-days">' + cardsHtml + '</section>'
    };
  }

  // ===== VIEW 2: RUNDOWN (DARK NAVY THEME, SPLIT DAY RAIL + WHITE CARDS) =====
  function renderRundown() {
    var activeDayObj = data.hari[state.hari - 1] || data.hari[0];
    var dayInfo = calc.jarakPerHari[state.hari - 1] || { jarak: 0, liter: 0 };

    var railHtml = data.hari.map(function (h) {
      var lbl = dayLabelParts(data.trip, h.hari);
      var isAct = h.hari === state.hari;
      return (
        '<button type="button" class="day-tile ' + (isAct ? 'active' : '') + '" data-nav="#rundown/' + h.hari + '">' +
        (isAct ? '<span class="day-tile-dot"></span>' : '') +
        '<span class="day-tile-num">' + esc(lbl.top) + '</span>' +
        '<span class="day-tile-sub">' + esc(lbl.sub) + '</span>' +
        '</button>'
      );
    }).join('');

    var eventsHtml = (activeDayObj.kegiatan || []).map(function (k, idx) {
      var dotCls = catClass(k.kategori);
      var mapsBtn = k.maps
        ? '<a class="maps-mini-btn" href="' + esc(k.maps) + '" target="_blank" rel="noopener" data-stop-card="1" aria-label="Buka Google Maps" title="Buka Google Maps">' + ICONS.nav + '</a>'
        : '';

      return (
        '<article class="event-card" data-nav="#detail/' + activeDayObj.hari + '/' + idx + '">' +
        '<div class="event-head">' +
        '<span class="dot ' + dotCls + '"></span>' +
        '<div class="event-title">' + esc(formatArrow(k.aktivitas)) + '</div>' +
        '</div>' +
        '<div class="event-loc">' + ICONS.pin + '<span>' + esc(formatArrow(k.lokasi)) + '</span></div>' +
        '<div class="event-meta">' +
        '<div class="event-badges">' +
        '<span class="cat-pill">' + esc(k.kategori) + '</span>' +
        '<span class="dur-text">' + esc(k.durasi) + (k.jarak > 0 ? ' • ' + num(k.jarak) + ' km' : '') + '</span>' +
        '</div>' +
        '<div class="event-right">' +
        '<span class="time-label">' + esc(k.waktu) + '</span>' +
        mapsBtn +
        '</div>' +
        '</div>' +
        '</article>'
      );
    }).join('');

    return {
      hero:
        renderTopHeader() +
        '<h1 class="hero-title">Cek jadwal<br>touring kamu</h1>' +
        '<div class="day-summary-bar">' +
        '<div><strong>Hari ' + activeDayObj.hari + ':</strong> <span>' + esc(formatArrow(activeDayObj.judul)) + '</span></div>' +
        '<strong>' + num(dayInfo.jarak) + ' km</strong>' +
        '</div>',
      body:
        '<div class="rundown-grid">' +
        '<aside class="day-rail">' + railHtml + '</aside>' +
        '<section class="event-list">' + eventsHtml + '</section>' +
        '</div>'
    };
  }

  // ===== VIEW 3: DETAIL KEGIATAN (PHONE 3 DARK NAVY + ROUTE CARD) =====
  function renderDetail() {
    var dayObj = data.hari[state.hari - 1] || data.hari[0];
    var list = dayObj.kegiatan || [];
    var k = list[state.idx] || list[0];
    var hasPrev = state.idx > 0;
    var hasNext = state.idx < list.length - 1;
    var mapUrl = mapsHref(k);
    var coords = k.maps ? extractCoords(k) : null;

    var previewHtml;
    if (k.foto) {
      previewHtml =
        '<a class="gmaps-thumb-box" href="' + esc(mapUrl) + '" target="_blank" rel="noopener">' +
          '<img class="gmaps-thumb-img" src="' + esc(k.foto) + '" alt="Thumbnail ' + esc(k.lokasi) + '" loading="lazy">' +
          '<span class="gmaps-thumb-badge">Google Maps</span>' +
        '</a>';
    } else if (coords) {
      previewHtml =
        '<div class="gmaps-thumb-box">' +
          '<iframe class="streetview-frame" src="' + esc(mapPinEmbedUrl(coords)) + '" loading="lazy" allowfullscreen referrerpolicy="no-referrer-when-downgrade" title="Peta ' + esc(k.lokasi) + '"></iframe>' +
        '</div>';
    } else {
      previewHtml =
        '<div class="map-svg-box">' +
          '<svg viewBox="0 0 360 126" width="100%" height="100%" preserveAspectRatio="none">' +
            '<rect width="360" height="126" fill="#F2F4F8"/>' +
            '<path d="M0 30 L360 45 M0 95 L360 80 M90 0 L110 126 M240 0 L225 126" stroke="#E3E7F0" stroke-width="6"/>' +
            '<path d="M46 78 C95 45, 130 98, 185 62 C230 34, 268 88, 312 52" fill="none" stroke="#2B3A55" stroke-width="4" stroke-linecap="round"/>' +
            '<circle cx="46" cy="78" r="7" fill="#FF8A50" stroke="#FFFFFF" stroke-width="3"/>' +
            '<circle cx="312" cy="52" r="7" fill="#E53E3E" stroke="#FFFFFF" stroke-width="3"/>' +
          '</svg>' +
        '</div>';
    }

    return {
      hero:
        '<div class="detail-topbar">' +
        '<button type="button" class="back-btn" data-nav="#rundown/' + dayObj.hari + '" aria-label="Kembali">‹</button>' +
        '<div class="detail-header-title">Detail</div>' +
        '<div class="day-badge-pill">H' + dayObj.hari + ' • ' + (state.idx + 1) + '/' + list.length + '</div>' +
        '</div>',
      body:
        '<span class="detail-cat-tag">' + esc(k.kategori) + '</span>' +
        '<h1 class="detail-title">' + esc(formatArrow(k.aktivitas)) + '</h1>' +
        '<div class="detail-meta-row">' +
        '<span>' + ICONS.clock + ' ' + esc(k.waktu) + ' WIB</span>' +
        '<span>• ' + esc(k.durasi) + '</span>' +
        '</div>' +
        '<p class="detail-notes">' + esc(k.catatan || 'Nikmati perjalanan dengan ritme santai dan jaga jarak aman rombongan.') + '</p>' +

        '<div class="detail-phase-card">' +
        '<div class="phase-left">' +
        '<div class="phase-icon">🏍️</div>' +
        '<div style="min-width:0">' +
        '<div class="phase-name">' + esc(dayObj.fase) + '</div>' +
        '<div class="phase-sub">Hari ' + dayObj.hari + ' • ' + esc(data.trip.motor) + '</div>' +
        '</div>' +
        '</div>' +
        '<a class="btn-orange-circle" href="' + esc(mapUrl) + '" target="_blank" rel="noopener" aria-label="Navigasi Maps">' + ICONS.nav + '</a>' +
        '</div>' +

        '<div class="section-label-white">Lokasi & Rute</div>' +
        '<p class="detail-location-text">' + esc(formatArrow(k.lokasi)) + '</p>' +

        '<div class="map-preview-card">' +
        '<div class="map-stats-row">' +
        '<div><div class="map-stat-lbl">Jarak Segmen</div><div class="map-stat-val">' + (k.jarak > 0 ? num(k.jarak) + ' km' : 'Titik Stop / 0 km') + '</div></div>' +
        '<div><div class="map-stat-lbl">Durasi / Etape</div><div class="map-stat-val">' + esc(k.durasi) + '</div></div>' +
        '</div>' +
        previewHtml +
        '<a class="map-open-btn" href="' + esc(mapUrl) + '" target="_blank" rel="noopener">' + ICONS.nav + '<span>' + (k.maps ? 'Buka Pin Google Maps' : 'Cari Lokasi di Google Maps') + '</span></a>' +
        '</div>' +

        '<div class="detail-bottom-actions">' +
        '<button type="button" class="circle-action-dark" ' + (hasPrev ? 'data-nav="#detail/' + dayObj.hari + '/' + (state.idx - 1) + '"' : 'disabled') + ' aria-label="Kegiatan Sebelumnya">‹</button>' +
        '<a class="circle-action-dark" href="' + esc(mapUrl) + '" target="_blank" rel="noopener" aria-label="Buka Google Maps">' + ICONS.pin + '</a>' +
        '<button type="button" class="circle-action-dark" ' + (hasNext ? 'data-nav="#detail/' + dayObj.hari + '/' + (state.idx + 1) + '"' : 'disabled') + ' aria-label="Kegiatan Berikutnya">›</button>' +
        '</div>'
    };
  }

  // ===== VIEW 4: RAB =====
  function renderRAB() {
    var barColors = ['#2B3A55', '#9A5B5B', '#FF7B47', '#5B6EE1', '#38B2AC', '#E6A23C', '#8C96AA'];
    var propHtml = calc.proporsi.map(function (p, i) {
      return (
        '<div>' +
        '<div class="prop-top"><span>' + esc(p.kode + '. ' + p.nama) + '</span><span>' + rp(p.perRider) + ' (' + p.persen.toFixed(1) + '%)</span></div>' +
        '<div class="prop-track"><div class="prop-fill" style="width:' + Math.min(100, p.persen).toFixed(1) + '%;background:' + barColors[i % barColors.length] + '"></div></div>' +
        '</div>'
      );
    }).join('');

    var groupsHtml = calc.groups.map(function (g) {
      var isOpen = !!state.openRab[g.kode];
      var itemsHtml = g.items.map(function (it) {
        var st = String(it.status || 'Belum');
        var stCls = st.toLowerCase().indexOf('lunas') !== -1 ? 'status-lunas'
          : (st.toLowerCase().indexOf('lokasi') !== -1 ? 'status-lokasi' : 'status-belum');
        return (
          '<div class="rab-item">' +
          '<div class="rab-item-top">' +
          '<span><strong>' + esc(it.kode) + '</strong> • ' + esc(formatArrow(it.uraian)) + '</span>' +
          '<strong style="white-space:nowrap">' + rp(it.perRider) + '</strong>' +
          '</div>' +
          '<div class="rab-item-desc">' + esc(it.volume) + ' ' + esc(it.satuan) + ' × ' + rp(it.harga) + ' • Total rombongan: <strong>' + rp(it.rombongan) + '</strong></div>' +
          (it.keterangan ? '<div class="rab-item-desc">' + esc(it.keterangan) + '</div>' : '') +
          '<div class="rab-item-tags">' +
          '<span class="cat-pill">' + esc(it.skema) + '</span>' +
          '<span class="status-pill ' + stCls + '">' + esc(st) + '</span>' +
          '</div>' +
          '</div>'
        );
      }).join('');

      return (
        '<div class="rab-group-card">' +
        '<button type="button" class="rab-group-head" data-toggle-rab="' + esc(g.kode) + '">' +
        '<div class="rab-group-left">' +
        '<div class="rab-kode">' + esc(g.kode) + '</div>' +
        '<div>' +
        '<div class="rab-group-name">' + esc(g.nama) + '</div>' +
        '<div class="rab-group-sub">' + g.items.length + ' item • Rombongan ' + rp(g.subRombongan) + '</div>' +
        '</div>' +
        '</div>' +
        '<div class="rab-group-right">' +
        '<div class="rab-group-total">' + rp(g.subPerRider) + '</div>' +
        '<div class="rab-group-sub">' + (isOpen ? 'Tutup ▲' : 'Detail ▼') + '</div>' +
        '</div>' +
        '</button>' +
        (isOpen ? '<div class="rab-group-body">' + itemsHtml + '</div>' : '') +
        '</div>'
      );
    }).join('');

    return {
      hero:
        renderTopHeader() +
        '<h1 class="hero-title">Rencana Anggaran<br>Biaya Touring</h1>',
      body:
        '<div class="rab-hero-card">' +
        '<div class="rab-hero-grid">' +
        '<div><div class="rab-hero-lbl">Biaya / Rider</div><div class="rab-hero-num accent">' + rp(calc.grandPerRider) + '</div></div>' +
        '<div><div class="rab-hero-lbl">Total Rombongan</div><div class="rab-hero-num">' + rp(calc.grandRombongan) + '</div></div>' +
        '</div>' +
        '<div class="param-pills">' +
        '<span class="param-pill">' + data.parameter.jumlahRider + ' Rider</span>' +
        '<span class="param-pill">' + data.parameter.kapasitasKamar + ' Org/Kamar</span>' +
        '<span class="param-pill">BBM ' + data.parameter.konsumsiBBM + ' km/L</span>' +
        '<span class="param-pill">' + rp(data.parameter.hargaBBM) + '/L</span>' +
        '<span class="param-pill">Darurat ' + Math.round(data.parameter.danaDarurat * 100) + '%</span>' +
        '</div>' +
        '</div>' +
        '<div class="white-card">' +
        '<div class="card-heading"><span>Proporsi Biaya / Rider</span><span>100%</span></div>' +
        '<div class="prop-list">' + propHtml + '</div>' +
        '</div>' +
        groupsHtml +
        '<div class="rab-group-card">' +
        '<div class="rab-group-head" style="cursor:default">' +
        '<div class="rab-group-left">' +
        '<div class="rab-kode">G</div>' +
        '<div>' +
        '<div class="rab-group-name">Dana Darurat / Kontingensi (' + Math.round(data.parameter.danaDarurat * 100) + '%)</div>' +
        '<div class="rab-group-sub">Dari operasional ' + rp(calc.operasionalPerRider) + '/rider • Rombongan ' + rp(calc.daruratRombongan) + '</div>' +
        '</div>' +
        '</div>' +
        '<div class="rab-group-right"><div class="rab-group-total">' + rp(calc.daruratPerRider) + '</div></div>' +
        '</div>' +
        '</div>' +
        '<div class="rab-grand-card">' +
        '<div><div style="font-size:12px;opacity:.9">Grand Total Anggaran</div><div style="font-size:18px;font-weight:800">' + rp(calc.grandPerRider) + ' / rider</div></div>' +
        '<div style="text-align:right"><div style="font-size:11px;opacity:.9">Rombongan (' + data.parameter.jumlahRider + ' Motor)</div><div style="font-size:16px;font-weight:800">' + rp(calc.grandRombongan) + '</div></div>' +
        '</div>'
    };
  }

  // ===== VIEW 5: CHECKLIST =====
  function renderChecklist() {
    var list = data.checklist || [];
    var doneCount = list.reduce(function (c, _, idx) { return c + (checkState[idx] ? 1 : 0); }, 0);
    var pct = list.length ? Math.round((doneCount / list.length) * 100) : 0;

    var grouped = {};
    var order = [];
    list.forEach(function (it, idx) {
      if (!grouped[it.kategori]) {
        grouped[it.kategori] = [];
        order.push(it.kategori);
      }
      grouped[it.kategori].push({ item: it, idx: idx });
    });

    var bodyHtml = order.map(function (kat) {
      var rows = grouped[kat].map(function (entry) {
        var isDone = !!checkState[entry.idx];
        var isWajib = String(entry.item.prioritas).toLowerCase() === 'wajib';
        return (
          '<div class="check-card ' + (isDone ? 'done' : '') + '" data-toggle-check="' + entry.idx + '">' +
          '<div class="check-box">' + (isDone ? '✓' : '') + '</div>' +
          '<div style="flex:1;min-width:0">' +
          '<div class="check-title">' + esc(entry.item.item) +
          '<span class="prio-pill ' + (isWajib ? 'prio-wajib' : 'prio-saran') + '">' + esc(entry.item.prioritas) + '</span>' +
          '</div>' +
          (entry.item.catatan ? '<div class="check-note">' + esc(entry.item.catatan) + '</div>' : '') +
          '</div>' +
          '</div>'
        );
      }).join('');
      return '<div class="check-cat-title">' + esc(kat) + '</div>' + rows;
    }).join('');

    return {
      hero:
        renderTopHeader() +
        '<h1 class="hero-title">Checklist<br>Persiapan Touring</h1>' +
        '<div class="progress-card">' +
        '<div class="progress-top">' +
        '<span>Selesai ' + doneCount + ' dari ' + list.length + ' item (' + pct + '%)</span>' +
        '<button type="button" class="reset-btn" data-action="reset-check">Reset</button>' +
        '</div>' +
        '<div class="progress-track"><div class="progress-fill" style="width:' + pct + '%"></div></div>' +
        '</div>',
      body: bodyHtml
    };
  }

  // ===== SEARCH MODAL =====
  function renderSearchModal() {
    if (!state.searchOpen) return '';
    var q = state.searchQuery.trim().toLowerCase();
    var hits = [];

    if (q) {
      data.hari.forEach(function (h) {
        h.kegiatan.forEach(function (k, idx) {
          var hay = (k.aktivitas + ' ' + k.lokasi + ' ' + k.catatan + ' ' + k.kategori).toLowerCase();
          if (hay.indexOf(q) !== -1) {
            hits.push({
              tag: 'Rundown • Hari ' + h.hari + ' (' + k.waktu + ')',
              title: formatArrow(k.aktivitas),
              sub: formatArrow(k.lokasi),
              nav: '#detail/' + h.hari + '/' + idx
            });
          }
        });
      });
      calc.groups.forEach(function (g) {
        g.items.forEach(function (it) {
          var hay = (it.kode + ' ' + it.uraian + ' ' + it.keterangan).toLowerCase();
          if (hay.indexOf(q) !== -1) {
            hits.push({
              tag: 'RAB • ' + g.nama,
              title: it.kode + ' — ' + formatArrow(it.uraian),
              sub: rp(it.perRider) + '/rider',
              nav: '#rab'
            });
          }
        });
      });
      data.checklist.forEach(function (c) {
        var hay = (c.kategori + ' ' + c.item + ' ' + c.catatan).toLowerCase();
        if (hay.indexOf(q) !== -1) {
          hits.push({
            tag: 'Checklist • ' + c.kategori,
            title: c.item,
            sub: c.catatan,
            nav: '../motopack/index.html?from=wedding-purwakarta'
          });
        }
      });
    }

    var resultsHtml = !q
      ? '<div class="search-hit-sub" style="padding:8px 4px">Ketik kata kunci: misal <em>Wonosobo</em>, <em>Klotok</em>, <em>BBM</em>, atau <em>Jas Hujan</em>.</div>'
      : (hits.length
        ? hits.slice(0, 20).map(function (hit) {
          return (
            '<button type="button" class="search-hit" data-search-nav="' + esc(hit.nav) + '">' +
            '<div class="search-hit-tag">' + esc(hit.tag) + '</div>' +
            '<div class="search-hit-title">' + esc(hit.title) + '</div>' +
            '<div class="search-hit-sub">' + esc(hit.sub) + '</div>' +
            '</button>'
          );
        }).join('')
        : '<div class="search-hit-sub" style="padding:8px 4px">Tidak ada hasil untuk "' + esc(state.searchQuery) + '".</div>');

    return (
      '<div class="search-backdrop" data-action="close-search-bg">' +
      '<div class="search-modal">' +
      '<div class="search-input-row">' +
      ICONS.search +
      '<input id="search-box" class="search-input" type="search" placeholder="Cari jadwal, lokasi, RAB, checklist..." value="' + esc(state.searchQuery) + '">' +
      '<button type="button" class="icon-btn" style="width:28px;height:28px" data-action="close-search" aria-label="Tutup">✕</button>' +
      '</div>' +
      '<div class="search-results">' + resultsHtml + '</div>' +
      '</div>' +
      '</div>'
    );
  }

  // ===== MAIN RENDER & EVENTS =====
  function render(preserveScroll) {
    var app = document.getElementById('app');
    if (!app) return;

    var prevScroll = 0;
    if (preserveScroll) {
      var oldBody = app.querySelector('.scroll-body');
      if (oldBody) prevScroll = oldBody.scrollTop;
    }

    var isDark = state.view !== 'home';
    app.className = 'app-shell' + (isDark ? ' theme-dark' : '');

    var metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', isDark ? '#25324B' : '#EEF0F4');

    var viewData;
    if (state.view === 'rundown') viewData = renderRundown();
    else if (state.view === 'detail') viewData = renderDetail();
    else if (state.view === 'rab') viewData = renderRAB();
    else if (state.view === 'checklist') viewData = renderChecklist();
    else viewData = renderHome();

    var html =
      '<div class="hero-fixed">' + viewData.hero + '</div>' +
      '<div class="scroll-body">' +
      viewData.body +
      '<footer class="footer-credit">' + esc(data.trip.judul) + '</footer>' +
      '</div>' +
      renderSearchModal();

    app.innerHTML = html;

    if (preserveScroll) {
      var newBody = app.querySelector('.scroll-body');
      if (newBody) newBody.scrollTop = prevScroll;
    }

    if (state.searchOpen) {
      var input = document.getElementById('search-box');
      if (input) {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }
    }
  }

  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-stop-card]')) {
      return;
    }

    var navEl = e.target.closest('[data-nav]');
    if (navEl) {
      go(navEl.getAttribute('data-nav'));
      return;
    }

    var rabBtn = e.target.closest('[data-toggle-rab]');
    if (rabBtn) {
      var k = rabBtn.getAttribute('data-toggle-rab');
      state.openRab[k] = !state.openRab[k];
      render(true);
      return;
    }

    var chkEl = e.target.closest('[data-toggle-check]');
    if (chkEl) {
      var idx = chkEl.getAttribute('data-toggle-check');
      checkState[idx] = !checkState[idx];
      saveChecklistState(checkState);
      render(true);
      return;
    }

    var sNav = e.target.closest('[data-search-nav]');
    if (sNav) {
      state.searchOpen = false;
      var targetNav = sNav.getAttribute('data-search-nav');
      if (targetNav && targetNav.indexOf('#') !== 0) {
        location.href = targetNav;
      } else {
        go(targetNav);
      }
      return;
    }

    var actEl = e.target.closest('[data-action]');
    if (actEl) {
      var act = actEl.getAttribute('data-action');
      if (act === 'open-search') {
        state.searchOpen = true;
        render(true);
      } else if (act === 'close-search') {
        state.searchOpen = false;
        render(true);
      } else if (act === 'close-search-bg' && e.target === actEl) {
        state.searchOpen = false;
        render(true);
      } else if (act === 'reset-check') {
        checkState = {};
        saveChecklistState(checkState);
        render(true);
      }
    }
  });

  document.addEventListener('input', function (e) {
    if (e.target && e.target.id === 'search-box') {
      state.searchQuery = e.target.value;
      var modal = document.querySelector('.search-results');
      if (modal) {
        // Re-render hanya list hasil agar fokus input tidak hilang
        var tmp = document.createElement('div');
        tmp.innerHTML = renderSearchModal();
        var nextResults = tmp.querySelector('.search-results');
        if (nextResults) modal.innerHTML = nextResults.innerHTML;
      }
    }
  });

  root.addEventListener('hashchange', function () {
    parseHash();
    render();
    var sb = document.querySelector('.scroll-body');
    if (sb) sb.scrollTop = 0;
  });

  parseHash();
  render();
})(typeof window !== 'undefined' ? window : global);
