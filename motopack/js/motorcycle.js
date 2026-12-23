/**
 * MotoPack — Interactive Top-View Adventure Touring Motorcycle Visualization
 * 7 logical SVG layers:
 *   1. #layer-grid
 *   2. #layer-motorcycle
 *   3. #layer-slots
 *   4. #layer-luggage
 *   5. #layer-highlight
 *   6. #layer-indicators
 *   7. #layer-labels
 */

import {
  POSITIONS,
  LUGGAGE_TYPE_MAP,
  el,
  svgEl,
  getPositionLabel,
  getLuggageTypeLabel,
  getTripDurationLabel,
  formatDateId,
  formatWeight,
  shortenLabel
} from './utils.js';
import { icon } from './icons.js';
import {
  getTripProgress,
  getPositionProgress,
  getBagProgress,
  getTripWeightInfo,
  getStatusLabel
} from './progress.js';
import { getSettings, getBagsAtPosition } from './state.js';

/** Geometri setiap slot bagasi pada koordinat viewBox 360×500 (depan menghadap atas) */
const SLOT_RECTS = {
  tank: { x: 150, y: 150, w: 60, h: 68, cx: 180, cy: 184, rx: 14, labelY: 229 },
  front_left: { x: 60, y: 150, w: 58, h: 72, cx: 89, cy: 186, rx: 12, labelY: 233 },
  front_right: { x: 242, y: 150, w: 58, h: 72, cx: 271, cy: 186, rx: 12, labelY: 233 },
  rear_left: { x: 56, y: 286, w: 58, h: 100, cx: 85, cy: 336, rx: 10, labelY: 397 },
  rear_right: { x: 246, y: 286, w: 58, h: 100, cx: 275, cy: 336, rx: 10, labelY: 397 },
  rear_seat: { x: 128, y: 294, w: 104, h: 64, cx: 180, cy: 326, rx: 16, labelY: 369 },
  rear_top: { x: 138, y: 388, w: 84, h: 66, cx: 180, cy: 421, rx: 12, labelY: 465 }
};

/** Bentuk SVG khusus per jenis tas agar mudah dibedakan */
function buildLuggageShape(type, box, statusClass, stackCount = 1) {
  const { x, y, w, h, cx } = box;
  const g = svgEl('g', { class: `luggage-shape ${statusClass}` });

  // Efek tumpukan untuk rear_seat jika > 1 lapis
  if (stackCount > 1) {
    const layersToShow = Math.min(stackCount - 1, 3);
    for (let i = layersToShow; i >= 1; i -= 1) {
      const off = i * 4.5;
      g.appendChild(
        svgEl('rect', {
          x: x - off * 0.4,
          y: y - off,
          width: w + off * 0.8,
          height: h,
          rx: type === 'drybag' ? 22 : type === 'duffelbag' ? 14 : 10,
          class: 'luggage-body',
          opacity: i === 1 ? '0.78' : '0.52'
        })
      );
    }
  }

  if (type === 'tankbag') {
    // Teardrop / tapered adventure tank bag
    const d = `M${x + 8} ${y + 6} C${x + 8} ${y - 2} ${x + w - 8} ${y - 2} ${x + w - 8} ${y + 6} L${x + w - 2} ${y + h - 14} C${x + w - 4} ${y + h + 2} ${x + 4} ${y + h + 2} ${x + 2} ${y + h - 14} Z`;
    g.appendChild(svgEl('path', { d, class: 'luggage-body' }));
    // Clear map pouch window
    g.appendChild(svgEl('rect', { x: x + 11, y: y + 10, width: w - 22, height: 22, rx: 4, class: 'luggage-detail' }));
    // Zipper contour
    g.appendChild(svgEl('path', { d: `M${x + 8} ${y + 42} Q${cx} ${y + 48} ${x + w - 8} ${y + 42}`, class: 'luggage-detail', 'stroke-dasharray': '3 2.5' }));
  } else if (type === 'hardcase_side') {
    // Angular aluminum pannier with corner bumpers & ribs
    g.appendChild(svgEl('rect', { x, y, width: w, height: h, rx: 5, class: 'luggage-body' }));
    g.appendChild(svgEl('rect', { x: x + 5, y: y + 6, width: w - 10, height: h - 12, rx: 2, class: 'luggage-detail' }));
    // Diagonal reinforced corner guards
    g.appendChild(svgEl('path', {
      d: `M${x} ${y + 11} L${x + 11} ${y} M${x + w - 11} ${y} L${x + w} ${y + 11} M${x} ${y + h - 11} L${x + 11} ${y + h} M${x + w - 11} ${y + h} L${x + w} ${y + h - 11}`,
      class: 'luggage-detail',
      'stroke-width': 2.2
    }));
    // Latch bar
    g.appendChild(svgEl('rect', { x: x + w * 0.34, y: y + h * 0.44, width: w * 0.32, height: h * 0.12, rx: 2, class: 'luggage-detail' }));
    // Vertical structural ribs
    g.appendChild(svgEl('path', { d: `M${x + 12} ${y + 16} L${x + w - 12} ${y + 16} M${x + 12} ${y + h - 16} L${x + w - 12} ${y + h - 16}`, class: 'luggage-detail' }));
  } else if (type === 'sidebag') {
    // Contoured soft sidebag with roll-top / compression straps
    const isHorizontal = w > h;
    if (isHorizontal) {
      g.appendChild(svgEl('rect', { x, y, width: w, height: h, rx: 14, class: 'luggage-body' }));
      g.appendChild(svgEl('path', { d: `M${x + 22} ${y + 2} L${x + 22} ${y + h - 2} M${x + w - 22} ${y + 2} L${x + w - 22} ${y + h - 2}`, class: 'luggage-detail', 'stroke-width': 2.2 }));
      g.appendChild(svgEl('rect', { x: x + 16, y: y + h / 2 - 6, width: 12, height: 12, rx: 2, class: 'luggage-detail' }));
      g.appendChild(svgEl('rect', { x: x + w - 28, y: y + h / 2 - 6, width: 12, height: 12, rx: 2, class: 'luggage-detail' }));
    } else {
      const d = `M${x + 6} ${y + 8} C${x + 6} ${y} ${x + w - 6} ${y} ${x + w - 6} ${y + 8} L${x + w - 2} ${y + h - 10} C${x + w - 2} ${y + h} ${x + 2} ${y + h} ${x + 2} ${y + h - 10} Z`;
      g.appendChild(svgEl('path', { d, class: 'luggage-body' }));
      // Compression straps + buckles
      g.appendChild(svgEl('path', { d: `M${x + 4} ${y + h * 0.3} L${x + w - 4} ${y + h * 0.3} M${x + 4} ${y + h * 0.7} L${x + w - 4} ${y + h * 0.7}`, class: 'luggage-detail', 'stroke-width': 2 }));
      g.appendChild(svgEl('rect', { x: cx - 6, y: y + h * 0.3 - 5, width: 12, height: 10, rx: 2, class: 'luggage-detail' }));
      g.appendChild(svgEl('rect', { x: cx - 6, y: y + h * 0.7 - 5, width: 12, height: 10, rx: 2, class: 'luggage-detail' }));
    }
  } else if (type === 'drybag') {
    // Cylindrical roll-top dry bag
    g.appendChild(svgEl('rect', { x, y: y + 4, width: w, height: h - 8, rx: 24, class: 'luggage-body' }));
    // Roll-top ends
    g.appendChild(svgEl('path', {
      d: `M${x + 14} ${y + 7} L${x + 14} ${y + h - 7} M${x + w - 14} ${y + 7} L${x + w - 14} ${y + h - 7}`,
      class: 'luggage-detail',
      'stroke-width': 2
    }));
    // Tie-down webbing straps
    g.appendChild(svgEl('path', {
      d: `M${x + 28} ${y + 4} L${x + 28} ${y + h - 4} M${x + w - 28} ${y + 4} L${x + w - 28} ${y + h - 4}`,
      class: 'luggage-detail',
      'stroke-width': 2.5
    }));
  } else if (type === 'duffelbag') {
    // Structured expedition duffel bag with zipper & carry handles
    g.appendChild(svgEl('rect', { x, y: y + 2, width: w, height: h - 4, rx: 12, class: 'luggage-body' }));
    g.appendChild(svgEl('line', { x1: x + 10, y1: y + h / 2, x2: x + w - 10, y2: y + h / 2, class: 'luggage-detail', 'stroke-dasharray': '4 3', 'stroke-width': 2 }));
    // Dual arched handles
    g.appendChild(svgEl('path', {
      d: `M${x + 28} ${y + 4} C${x + 28} ${y + 18} ${x + w - 28} ${y + 18} ${x + w - 28} ${y + 4}`,
      class: 'luggage-detail'
    }));
    g.appendChild(svgEl('path', {
      d: `M${x + 28} ${y + h - 4} C${x + 28} ${y + h - 18} ${x + w - 28} ${y + h - 18} ${x + w - 28} ${y + h - 4}`,
      class: 'luggage-detail'
    }));
  } else {
    // Top Box chamfered touring case
    g.appendChild(svgEl('rect', { x, y, width: w, height: h, rx: 9, class: 'luggage-body' }));
    // Aerodynamic lid ridges
    g.appendChild(svgEl('line', { x1: x + 10, y1: y + 14, x2: x + w - 10, y2: y + 14, class: 'luggage-detail', 'stroke-width': 1.8 }));
    g.appendChild(svgEl('line', { x1: x + 10, y1: y + h / 2, x2: x + w - 10, y2: y + h / 2, class: 'luggage-detail', 'stroke-width': 1.8 }));
    g.appendChild(svgEl('line', { x1: x + 10, y1: y + h - 16, x2: x + w - 10, y2: y + h - 16, class: 'luggage-detail', 'stroke-width': 1.8 }));
    // Rear lock clasp
    g.appendChild(svgEl('rect', { x: cx - 9, y: y + h - 9, width: 18, height: 6, rx: 2, class: 'luggage-detail', 'stroke-width': 2 }));
    // Corner tie-down loops
    g.appendChild(svgEl('circle', { cx: x + 9, cy: y + 8, r: 2.2, class: 'luggage-detail' }));
    g.appendChild(svgEl('circle', { cx: x + w - 9, cy: y + 8, r: 2.2, class: 'luggage-detail' }));
  }

  return g;
}

/** Layer 1: Blueprint Grid */
function buildGridLayer() {
  const layer = svgEl('g', { id: 'layer-grid' });
  const patternSmall = svgEl('pattern', {
    id: 'mp-grid-small',
    width: 20,
    height: 20,
    patternUnits: 'userSpaceOnUse'
  }, [
    svgEl('path', {
      d: 'M 20 0 L 0 0 0 20',
      fill: 'none',
      stroke: 'var(--grid-line)',
      'stroke-width': 1
    })
  ]);
  const patternMajor = svgEl('pattern', {
    id: 'mp-grid-major',
    width: 60,
    height: 60,
    patternUnits: 'userSpaceOnUse'
  }, [
    svgEl('rect', { width: 60, height: 60, fill: 'url(#mp-grid-small)' }),
    svgEl('path', {
      d: 'M 60 0 L 0 0 0 60',
      fill: 'none',
      stroke: 'var(--grid-line-major)',
      'stroke-width': 1
    })
  ]);
  const defs = svgEl('defs', {}, [patternSmall, patternMajor]);
  layer.appendChild(defs);
  layer.appendChild(svgEl('rect', { x: 0, y: 0, width: 360, height: 500, rx: 14, fill: 'url(#mp-grid-major)' }));
  // Centerline blueprint reference
  layer.appendChild(svgEl('line', {
    x1: 180, y1: 10, x2: 180, y2: 490,
    stroke: 'var(--grid-line-major)',
    'stroke-width': 1,
    'stroke-dasharray': '6 6'
  }));
  return layer;
}

/** Layer 2: Base Adventure Touring Motorcycle (always recognizable even loaded) */
function buildMotorcycleBaseLayer() {
  const layer = svgEl('g', {
    id: 'layer-motorcycle',
    'stroke-linejoin': 'round',
    'stroke-linecap': 'round'
  });

  const bodyFill = 'var(--bg-card)';
  const darkFill = 'var(--bg-main)';
  const strokeMain = 'var(--border-strong)';
  const strokeBright = 'var(--text-secondary)';

  // Front wheel with tire treads
  layer.appendChild(svgEl('rect', { x: 166, y: 20, width: 28, height: 70, rx: 12, fill: darkFill, stroke: strokeBright, 'stroke-width': 1.8 }));
  [34, 46, 58, 70].forEach((ty) => {
    layer.appendChild(svgEl('line', { x1: 168, y1: ty, x2: 192, y2: ty, stroke: strokeMain, 'stroke-width': 1.2 }));
  });

  // Rear wheel (clearly visible beneath rear rack)
  layer.appendChild(svgEl('rect', { x: 160, y: 422, width: 40, height: 60, rx: 15, fill: darkFill, stroke: strokeBright, 'stroke-width': 1.8 }));
  [444, 456, 468].forEach((ty) => {
    layer.appendChild(svgEl('line', { x1: 163, y1: ty, x2: 197, y2: ty, stroke: strokeMain, 'stroke-width': 1.2 }));
  });

  // Exhaust muffler (rider right side)
  layer.appendChild(svgEl('path', {
    d: 'M208 308 L220 310 L226 402 L212 404 L206 328 Z',
    fill: 'var(--bg-elevated)',
    stroke: strokeMain,
    'stroke-width': 1.5
  }));
  layer.appendChild(svgEl('ellipse', { cx: 219, cy: 402, rx: 6, ry: 2.5, fill: darkFill, stroke: strokeMain }));

  // Crash bars / engine guards (frame hints)
  layer.appendChild(svgEl('path', {
    d: 'M148 164 L120 174 L120 202 L148 214',
    fill: 'none',
    stroke: strokeMain,
    'stroke-width': 3.5
  }));
  layer.appendChild(svgEl('path', {
    d: 'M212 164 L240 174 L240 202 L212 214',
    fill: 'none',
    stroke: strokeMain,
    'stroke-width': 3.5
  }));

  // Footpegs (rider & pillion)
  layer.appendChild(svgEl('rect', { x: 126, y: 266, width: 20, height: 6, rx: 3, fill: strokeMain }));
  layer.appendChild(svgEl('rect', { x: 214, y: 266, width: 20, height: 6, rx: 3, fill: strokeMain }));

  // Rear pannier rack tubes
  layer.appendChild(svgEl('rect', {
    x: 118, y: 300, width: 24, height: 74, rx: 4,
    fill: 'none', stroke: strokeMain, 'stroke-width': 2, 'stroke-dasharray': '4 3'
  }));
  layer.appendChild(svgEl('rect', {
    x: 218, y: 300, width: 24, height: 74, rx: 4,
    fill: 'none', stroke: strokeMain, 'stroke-width': 2, 'stroke-dasharray': '4 3'
  }));

  // Front fender & adventure beak
  layer.appendChild(svgEl('path', {
    d: 'M162 60 C162 46 198 46 198 60 L202 104 L158 104 Z',
    fill: 'var(--bg-elevated)', stroke: strokeMain, 'stroke-width': 1.5
  }));
  // Headlight fairing / windshield
  layer.appendChild(svgEl('path', {
    d: 'M148 94 C156 80 204 80 212 94 L216 134 L144 134 Z',
    fill: bodyFill, stroke: strokeBright, 'stroke-width': 1.6
  }));
  layer.appendChild(svgEl('path', {
    d: 'M160 88 C166 78 194 78 200 88 L196 108 L164 108 Z',
    fill: 'var(--accent-soft)', stroke: 'var(--accent)', 'stroke-width': 1.2, opacity: '0.75'
  }));

  // Front fork tubes & triple clamp
  layer.appendChild(svgEl('rect', { x: 154, y: 106, width: 52, height: 9, rx: 4, fill: 'var(--bg-elevated)', stroke: strokeMain }));
  layer.appendChild(svgEl('circle', { cx: 160, cy: 110.5, r: 5.5, fill: darkFill, stroke: strokeBright, 'stroke-width': 1.4 }));
  layer.appendChild(svgEl('circle', { cx: 200, cy: 110.5, r: 5.5, fill: darkFill, stroke: strokeBright, 'stroke-width': 1.4 }));

  // Handlebar swept bar
  layer.appendChild(svgEl('path', {
    d: 'M66 128 C104 116 140 112 180 112 C220 112 256 116 294 128',
    fill: 'none', stroke: strokeBright, 'stroke-width': 6.5
  }));
  // Left & Right handguards / grips
  layer.appendChild(svgEl('rect', {
    x: 56, y: 121, width: 28, height: 10, rx: 5,
    transform: 'rotate(-16 70 126)', fill: darkFill, stroke: 'var(--accent)', 'stroke-width': 1.4
  }));
  layer.appendChild(svgEl('rect', {
    x: 276, y: 121, width: 28, height: 10, rx: 5,
    transform: 'rotate(16 290 126)', fill: darkFill, stroke: 'var(--accent)', 'stroke-width': 1.4
  }));
  // Brake / clutch levers
  layer.appendChild(svgEl('path', { d: 'M74 114 L98 106', stroke: strokeMain, 'stroke-width': 2.2 }));
  layer.appendChild(svgEl('path', { d: 'M286 114 L262 106', stroke: strokeMain, 'stroke-width': 2.2 }));

  // Mirrors (stalks + aerodynamic housings)
  layer.appendChild(svgEl('line', { x1: 88, y1: 116, x2: 64, y2: 92, stroke: strokeBright, 'stroke-width': 2.5 }));
  layer.appendChild(svgEl('ellipse', {
    cx: 54, cy: 86, rx: 18, ry: 8, transform: 'rotate(-20 54 86)',
    fill: bodyFill, stroke: strokeBright, 'stroke-width': 1.6
  }));
  layer.appendChild(svgEl('line', { x1: 272, y1: 116, x2: 296, y2: 92, stroke: strokeBright, 'stroke-width': 2.5 }));
  layer.appendChild(svgEl('ellipse', {
    cx: 306, cy: 86, rx: 18, ry: 8, transform: 'rotate(20 306 86)',
    fill: bodyFill, stroke: strokeBright, 'stroke-width': 1.6
  }));

  // Main motorcycle body & sculpted fuel tank
  layer.appendChild(svgEl('path', {
    d: 'M144 134 C134 156 134 196 146 226 L214 226 C226 196 226 156 216 134 Z',
    fill: 'var(--bg-elevated)', stroke: strokeBright, 'stroke-width': 1.6
  }));
  layer.appendChild(svgEl('path', {
    d: 'M154 146 C148 164 148 196 155 218 L205 218 C212 196 212 164 206 146 Z',
    fill: bodyFill, stroke: 'var(--olive)', 'stroke-width': 1.4
  }));
  // Fuel cap hint
  layer.appendChild(svgEl('circle', { cx: 180, cy: 162, r: 7.5, fill: darkFill, stroke: strokeMain, 'stroke-width': 1.4 }));

  // Rider seat (contoured saddle)
  layer.appendChild(svgEl('path', {
    d: 'M150 226 C143 248 144 274 148 294 L212 294 C216 274 217 248 210 226 Z',
    fill: darkFill, stroke: strokeBright, 'stroke-width': 1.6
  }));
  layer.appendChild(svgEl('path', {
    d: 'M158 238 Q180 246 202 238',
    fill: 'none', stroke: strokeMain, 'stroke-width': 1.2, 'stroke-dasharray': '3 3'
  }));
  layer.appendChild(svgEl('text', {
    x: 180, y: 266, fill: 'var(--text-muted)', 'font-size': 8.5, 'font-weight': 700,
    'text-anchor': 'middle', 'letter-spacing': '0.08em', text: 'RIDER'
  }));

  // Passenger seat & tail fairing
  layer.appendChild(svgEl('path', {
    d: 'M148 294 L212 294 L208 364 C206 376 154 376 152 364 Z',
    fill: 'var(--bg-card)', stroke: strokeMain, 'stroke-width': 1.5
  }));
  // Pillion grab rails
  layer.appendChild(svgEl('path', {
    d: 'M142 308 L138 366 M218 308 L222 366',
    fill: 'none', stroke: strokeBright, 'stroke-width': 3
  }));

  // Rear luggage rack plate
  layer.appendChild(svgEl('path', {
    d: 'M144 378 L216 378 L212 442 L148 442 Z',
    fill: darkFill, stroke: strokeMain, 'stroke-width': 1.8
  }));
  [394, 410, 426].forEach((ry) => {
    layer.appendChild(svgEl('line', { x1: 150, y1: ry, x2: 210, y2: ry, stroke: strokeMain, 'stroke-width': 1.5 }));
  });

  // Tail light strip
  layer.appendChild(svgEl('rect', { x: 162, y: 448, width: 36, height: 6, rx: 3, fill: 'var(--danger)' }));

  return layer;
}

/**
 * Bangun elemen SVG interaktif lengkap.
 */
export function renderMotorcycleSvg(trip, selectedPosId, onSelectPosition) {
  const svg = svgEl('svg', {
    viewBox: '0 0 360 500',
    class: 'moto-svg',
    role: 'img',
    'aria-label': 'Visualisasi motor touring tampak atas dengan slot bagasi interaktif'
  });

  const gridLayer = buildGridLayer();
  const motoLayer = buildMotorcycleBaseLayer();
  const slotsLayer = svgEl('g', { id: 'layer-slots' });
  const luggageLayer = svgEl('g', { id: 'layer-luggage' });
  const highlightLayer = svgEl('g', { id: 'layer-highlight' });
  const indicatorsLayer = svgEl('g', { id: 'layer-indicators' });
  const labelsLayer = svgEl('g', { id: 'layer-labels' });

  for (const pos of POSITIONS) {
    const box = SLOT_RECTS[pos.id];
    const prog = getPositionProgress(trip, pos.id);
    const bags = getBagsAtPosition(trip, pos.id);
    const isSelected = selectedPosId === pos.id;

    const handleActivate = () => onSelectPosition(pos.id, bags);
    const handleKey = (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleActivate();
      }
    };

    if (!prog.installed) {
      // Slot kosong: outline putus-putus + ikon plus
      const slotGroup = svgEl('g', {
        class: 'svg-slot-group',
        role: 'button',
        tabindex: '0',
        'aria-label': `Slot kosong ${pos.label}. Ketuk untuk memasang tas.`,
        onClick: handleActivate,
        onKeydown: handleKey
      });

      slotGroup.appendChild(svgEl('rect', {
        x: box.x,
        y: box.y,
        width: box.w,
        height: box.h,
        rx: box.rx,
        class: 'slot-outline'
      }));

      // Plus icon di tengah slot
      slotGroup.appendChild(svgEl('line', {
        x1: box.cx - 8, y1: box.cy, x2: box.cx + 8, y2: box.cy, class: 'slot-plus'
      }));
      slotGroup.appendChild(svgEl('line', {
        x1: box.cx, y1: box.cy - 8, x2: box.cx, y2: box.cy + 8, class: 'slot-plus'
      }));

      slotsLayer.appendChild(slotGroup);

      // Label nama slot
      labelsLayer.appendChild(svgEl('text', {
        x: box.cx,
        y: box.labelY,
        class: 'slot-caption',
        text: pos.shortLabel
      }));
    } else {
      const topBag = bags[bags.length - 1];
      const statusClass = `status-${prog.status}`;
      const lugGroup = svgEl('g', {
        class: `svg-luggage-group ${statusClass}`,
        role: 'button',
        tabindex: '0',
        'aria-label': `${pos.label}: ${topBag.name}, progres ${prog.packed} dari ${prog.total} barang.`,
        onClick: handleActivate,
        onKeydown: handleKey
      });

      // Invisible hit target ring for accessible tap area
      lugGroup.appendChild(svgEl('rect', {
        x: box.x - 4,
        y: box.y - 4,
        width: box.w + 8,
        height: box.h + 8,
        rx: box.rx + 3,
        fill: 'transparent',
        class: 'luggage-hit-ring'
      }));

      lugGroup.appendChild(buildLuggageShape(topBag.type, box, statusClass, bags.length));
      luggageLayer.appendChild(lugGroup);

      // Selected lime-green dashed highlight
      if (isSelected) {
        const stackOff = bags.length > 1 ? Math.min(bags.length - 1, 3) * 4.5 : 0;
        highlightLayer.appendChild(svgEl('rect', {
          x: box.x - 5,
          y: box.y - 5 - stackOff,
          width: box.w + 10,
          height: box.h + 10 + stackOff,
          rx: box.rx + 4,
          class: 'selected-ring'
        }));
      }

      // Badge progres numerik (mis. "5/8") di dalam/tengah tas
      const pillW = prog.total >= 10 || prog.packed >= 10 ? 40 : 34;
      const pillH = 18;
      indicatorsLayer.appendChild(svgEl('rect', {
        x: box.cx - pillW / 2,
        y: box.cy - pillH / 2,
        width: pillW,
        height: pillH,
        rx: 9,
        class: `luggage-count-pill ${statusClass}`
      }));
      indicatorsLayer.appendChild(svgEl('text', {
        x: box.cx,
        y: box.cy,
        class: `luggage-count-text ${statusClass}`,
        text: `${prog.packed}/${prog.total}`
      }));

      // Indikator jumlah lapis jika rear_seat ditumpuk
      if (pos.id === 'rear_seat' && bags.length > 1) {
        indicatorsLayer.appendChild(svgEl('rect', {
          x: box.x + box.w - 38,
          y: box.y - 12,
          width: 42,
          height: 15,
          rx: 7.5,
          fill: 'var(--accent)',
          stroke: 'var(--bg-main)',
          'stroke-width': 1.2
        }));
        indicatorsLayer.appendChild(svgEl('text', {
          x: box.x + box.w - 17,
          y: box.y - 4.5,
          fill: 'var(--accent-ink)',
          'font-size': 8.5,
          'font-weight': 800,
          'text-anchor': 'middle',
          'dominant-baseline': 'central',
          text: `${bags.length} Lapis`
        }));
      }

      // Label nama tas singkat di bawah slot
      const labelText = pos.id === 'rear_seat' && bags.length > 1
        ? `${bags.length} Tas Jok`
        : shortenLabel(topBag.name, 12);
      const lblW = Math.max(54, labelText.length * 5.8 + 10);
      labelsLayer.appendChild(svgEl('rect', {
        x: box.cx - lblW / 2,
        y: box.labelY - 8,
        width: lblW,
        height: 15,
        rx: 7.5,
        class: 'luggage-label-bg'
      }));
      labelsLayer.appendChild(svgEl('text', {
        x: box.cx,
        y: box.labelY - 0.5,
        class: 'luggage-label-text',
        text: labelText
      }));
    }
  }

  svg.appendChild(gridLayer);
  svg.appendChild(motoLayer);
  svg.appendChild(slotsLayer);
  svg.appendChild(luggageLayer);
  svg.appendChild(highlightLayer);
  svg.appendChild(indicatorsLayer);
  svg.appendChild(labelsLayer);

  return svg;
}

/**
 * Diagram samping kecil untuk visualisasi tumpukan Jok Belakang (rear_seat).
 */
export function renderStackSideDiagram(stackBags, selectedBagId) {
  const svg = svgEl('svg', {
    viewBox: '0 0 112 82',
    class: 'stack-side-svg',
    'aria-label': 'Diagram samping tumpukan tas jok belakang'
  });

  // Garis jok belakang
  svg.appendChild(svgEl('path', {
    d: 'M12 66 L100 66',
    stroke: 'var(--border-strong)',
    'stroke-width': 3,
    'stroke-linecap': 'round'
  }));
  svg.appendChild(svgEl('text', {
    x: 56, y: 76, fill: 'var(--text-muted)', 'font-size': 7.5,
    'font-weight': 700, 'text-anchor': 'middle', text: 'JOK BELAKANG'
  }));

  const count = stackBags.length;
  const maxH = 52;
  const layerH = Math.min(18, Math.max(10, Math.floor((maxH - (count - 1) * 3) / Math.max(1, count))));
  stackBags.forEach((bag, idx) => {
    const y = 63 - (idx + 1) * layerH - idx * 3;
    const widthShrink = idx * 6;
    const x = 18 + widthShrink / 2;
    const w = 76 - widthShrink;
    const isActive = bag.id === selectedBagId;
    const p = getBagProgress(bag);
    const fill = isActive
      ? 'var(--accent-soft)'
      : p.status === 'packed'
        ? 'var(--success-soft)'
        : p.status === 'partial'
          ? 'var(--warning-soft)'
          : p.status === 'unpacked'
            ? 'var(--danger-soft)'
            : 'var(--bg-card)';
    const stroke = isActive ? 'var(--accent)' : 'var(--border-strong)';

    svg.appendChild(svgEl('rect', {
      x, y, width: w, height: layerH, rx: 4, fill, stroke, 'stroke-width': isActive ? 1.8 : 1.2
    }));
    svg.appendChild(svgEl('text', {
      x: 56, y: y + layerH / 2 + 0.5,
      fill: isActive ? 'var(--accent)' : 'var(--text-primary)',
      'font-size': 7.5, 'font-weight': 800,
      'text-anchor': 'middle', 'dominant-baseline': 'central',
      text: `L${bag.layer}`
    }));
  });

  return svg;
}

/**
 * Render layar utama Tab Motor (Trip Summary + SVG + Banners + Installed Luggage List).
 */
export function renderMotorView(trip, uiState, handlers) {
  const settings = getSettings();
  const tripProg = getTripProgress(trip);
  const weightInfo = getTripWeightInfo(trip);
  const durationLabel = getTripDurationLabel(trip.departureDate, trip.returnDate);

  const metaParts = [];
  if (trip.destination) metaParts.push(trip.destination);
  if (durationLabel) metaParts.push(durationLabel);
  else if (trip.departureDate) metaParts.push(formatDateId(trip.departureDate));
  if (trip.motorcycleName) metaParts.push(trip.motorcycleName);

  // 1. Trip Summary Card
  const summaryCard = el('section', { className: 'trip-summary-card' }, [
    el('div', { className: 'trip-summary-top' }, [
      el('div', { style: { minWidth: 0 } }, [
        el('div', { className: 'trip-summary-name truncate', text: trip.name }),
        metaParts.length
          ? el('div', { className: 'trip-summary-meta' }, metaParts.map((m) => el('span', { text: m })))
          : null
      ]),
      el('div', { className: 'trip-summary-pct', text: `${tripProg.pct}%` })
    ]),
    el('div', { className: 'progress-track' }, [
      el('div', {
        className: `progress-fill status-${tripProg.status}`,
        style: { width: `${tripProg.pct}%` }
      })
    ]),
    el('div', { className: 'trip-summary-stats' }, [
      el('span', { className: 'tabular', text: `${tripProg.packed}/${tripProg.total} barang terpacking` }),
      el('span', {
        className: 'tabular',
        text: tripProg.remaining > 0 ? `${tripProg.remaining} tersisa` : tripProg.total > 0 ? 'Semua siap' : 'Belum ada barang'
      })
    ])
  ]);

  // 2. Banner Status (Siap Touring / Barang Wajib Belum Packing / Belum Dialokasikan)
  const banners = [];
  if (tripProg.isReady) {
    banners.push(
      el('div', { className: 'status-banner ready', role: 'status' }, [
        icon('check-circle-2', 20, 'text-success'),
        el('div', {}, [
          el('div', { style: { fontWeight: 800 }, text: 'Siap Touring!' }),
          el('div', { className: 'text-muted', style: { fontSize: '0.78rem' }, text: `Semua ${tripProg.total} barang sudah terpacking dan teralokasi di bagasi.` })
        ])
      ])
    );
  } else if (tripProg.essentialRemaining > 0) {
    banners.push(
      el('div', { className: 'status-banner warning' }, [
        icon('alert-triangle', 18, 'text-warning'),
        el('div', { style: { flex: 1, fontSize: '0.8rem' } }, [
          el('strong', { text: `${tripProg.essentialRemaining} barang wajib belum dipacking.` }),
          ' Cek sebelum berangkat.'
        ])
      ])
    );
  }
  if (tripProg.unassignedCount > 0) {
    banners.push(
      el('div', { className: 'status-banner info' }, [
        icon('inbox', 18, 'text-accent'),
        el('div', { style: { flex: 1, fontSize: '0.8rem' }, text: `${tripProg.unassignedCount} barang belum dialokasikan ke tas.` }),
        el('button', {
          type: 'button',
          className: 'btn btn-sm btn-secondary',
          text: 'Lihat',
          onClick: handlers.onOpenUnassigned
        })
      ])
    );
  }

  // 3. Motorcycle Interactive Card
  const motoCard = el('section', { className: 'moto-card' }, [
    el('div', { className: 'moto-stage-head' }, [
      el('span', { className: 'moto-orientation' }, [
        icon('arrow-up', 12),
        el('span', { text: 'Depan' })
      ]),
      el('span', { className: 'text-muted', style: { fontSize: '0.7rem', fontWeight: 600 }, text: 'Tap slot untuk atur tas' }),
      el('span', { className: 'badge badge-neutral', text: `${trip.bags.length} Tas` })
    ]),
    el('div', { className: 'moto-svg-wrap' }, [
      renderMotorcycleSvg(trip, uiState.selectedPosition, handlers.onSelectPosition)
    ]),
    el('div', { className: 'rider-hint-bar' }, [
      el('span', { text: '← Kiri Rider' }),
      el('span', { text: 'Kanan Rider →' })
    ]),
    el('div', { className: 'moto-legend' }, [
      legendDot('empty', 'Kosong'),
      legendDot('idle', 'Tanpa item'),
      legendDot('unpacked', 'Belum'),
      legendDot('partial', 'Sebagian'),
      legendDot('packed', 'Selesai')
    ])
  ]);

  // 4. Optional Weight Summary (only when enabled in Pengaturan)
  const weightCard = settings.showWeight
    ? el('section', { className: 'card card-compact' }, [
      el('div', { className: 'card-title-row', style: { marginBottom: '8px' } }, [
        el('span', { className: 'section-label', text: 'Ringkasan Beban (Opsional)' }),
        weightInfo.isPartial
          ? el('span', { className: 'badge badge-warning', text: 'Parsial / Belum Lengkap' })
          : el('span', { className: 'badge badge-success', text: 'Lengkap' })
      ]),
      el('div', { className: 'weight-grid' }, [
        weightStat('Total Diketahui', weightInfo.hasAnyData ? formatWeight(weightInfo.totalGrams) : '—'),
        weightStat('Sisi Kiri', weightInfo.hasAnyData ? formatWeight(weightInfo.leftGrams) : '—'),
        weightStat('Sisi Kanan', weightInfo.hasAnyData ? formatWeight(weightInfo.rightGrams) : '—'),
        weightStat('Tengah', weightInfo.hasAnyData ? formatWeight(weightInfo.centerGrams) : '—')
      ]),
      weightInfo.isPartial
        ? el('p', {
          className: 'field-hint',
          style: { marginTop: '6px' },
          text: `${weightInfo.missingCount} data berat tas/item belum diisi. Kalkulasi ini bukan validasi keamanan beban motor.`
        })
        : el('p', {
          className: 'field-hint',
          style: { marginTop: '6px' },
          text: 'Hanya sebagai referensi organisasi packing, bukan validasi batas beban motor.'
        })
    ])
    : null;

  // 5. Compact Installed Luggage Summary List
  const installedSection = el('section', { className: 'section-stack' }, [
    el('div', { className: 'page-head' }, [
      el('span', { className: 'section-label', text: `Bagasi Terpasang (${trip.bags.length})` }),
      el('button', {
        type: 'button',
        className: 'btn btn-sm btn-secondary',
        onClick: handlers.onAddBag
      }, [icon('plus', 14), el('span', { text: 'Tambah Tas' })])
    ])
  ]);

  if (trip.bags.length === 0) {
    installedSection.appendChild(
      el('div', { className: 'empty-state' }, [
        el('div', { className: 'empty-state-icon' }, [icon('package-plus', 24)]),
        el('div', { className: 'empty-state-title', text: 'Belum ada tas terpasang' }),
        el('p', {
          className: 'empty-state-desc',
          text: 'Tap salah satu slot putus-putus (+) pada gambar motor di atas untuk memasang tas pertamamu.'
        }),
        el('button', {
          type: 'button',
          className: 'btn btn-primary btn-sm',
          style: { marginTop: '6px' },
          onClick: handlers.onAddBag
        }, [icon('plus', 15), el('span', { text: 'Pasang Tas Pertama' })])
      ])
    );
  } else {
    const orderedBags = [...trip.bags].sort((a, b) => {
      const pi = POSITIONS.findIndex((p) => p.id === a.position);
      const pj = POSITIONS.findIndex((p) => p.id === b.position);
      if (pi !== pj) return pi - pj;
      return a.layer - b.layer;
    });

    const listEl = el('div', { className: 'bag-list' });
    for (const bag of orderedBags) {
      const p = getBagProgress(bag);
      const typeMeta = LUGGAGE_TYPE_MAP[bag.type];
      const posLabel = getPositionLabel(bag.position);
      const isSelected = uiState.selectedBagId === bag.id;

      const metaSpans = [
        el('span', { text: posLabel }),
        el('span', { text: getLuggageTypeLabel(bag.type, bag.position) })
      ];
      if (bag.position === 'rear_seat') {
        metaSpans.push(el('span', { text: `Lapis ${bag.layer}` }));
      }
      if (bag.capacityLiters) {
        metaSpans.push(el('span', { text: `${bag.capacityLiters} L` }));
      }

      listEl.appendChild(
        el('button', {
          type: 'button',
          className: `bag-card ${isSelected ? 'is-selected' : ''}`,
          onClick: () => handlers.onOpenBag(bag.id)
        }, [
          el('div', { className: `bag-card-icon status-${p.status}` }, [
            icon(typeMeta?.icon || 'package', 20)
          ]),
          el('div', { className: 'bag-card-main' }, [
            el('div', { className: 'bag-card-title' }, [
              el('span', { className: 'truncate', text: bag.name })
            ]),
            el('div', { className: 'bag-card-sub' }, metaSpans),
            el('div', { className: 'progress-track sm', style: { marginTop: '6px' } }, [
              el('div', {
                className: `progress-fill status-${p.status}`,
                style: { width: `${p.pct}%` }
              })
            ])
          ]),
          el('div', { className: 'bag-card-right' }, [
            el('div', { className: 'bag-card-count', text: `${p.packed}/${p.total}` }),
            el('div', { className: 'text-muted', style: { fontSize: '0.7rem' }, text: getStatusLabel(p.status) })
          ])
        ])
      );
    }
    installedSection.appendChild(listEl);
  }

  const leftCol = el('div', { className: 'motor-left-col' }, [
    summaryCard,
    ...banners,
    motoCard,
    weightCard,
    installedSection
  ]);

  const rightCol = el('aside', {
    className: 'motor-right-col',
    id: 'desktop-bag-slot',
    'aria-label': 'Detail tas terpilih'
  });

  if (handlers.renderDesktopDetail) {
    rightCol.appendChild(handlers.renderDesktopDetail());
  }

  return el('div', { className: 'motor-layout' }, [leftCol, rightCol]);
}

function legendDot(cls, label) {
  return el('span', { className: 'legend-item' }, [
    el('span', { className: `legend-dot ${cls}` }),
    el('span', { text: label })
  ]);
}

function weightStat(label, value) {
  return el('div', { className: 'weight-stat' }, [
    el('div', { className: 'weight-stat-label', text: label }),
    el('div', { className: 'weight-stat-value', text: value })
  ]);
}
