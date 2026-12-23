/**
 * MotoPack — Derived Progress & Optional Weight Calculations
 * Tidak pernah disimpan di LocalStorage; selalu dihitung dari state saat ini.
 */

import { POSITION_MAP } from './utils.js';

function calcRatio(packed, total) {
  if (!total || total <= 0) return 0;
  return Math.round((packed / total) * 100);
}

export function getStatusKey(packed, total) {
  if (!total || total <= 0) return 'idle';
  if (packed === 0) return 'unpacked';
  if (packed >= total) return 'packed';
  return 'partial';
}

export function getStatusLabel(statusKey) {
  switch (statusKey) {
    case 'packed': return 'Selesai';
    case 'partial': return 'Sebagian';
    case 'unpacked': return 'Belum';
    default: return 'Kosong';
  }
}

/** Progres satu grup di dalam tas */
export function getGroupProgress(bag, groupId) {
  const items = (bag?.items || []).filter((it) => (it.groupId || null) === (groupId || null));
  const total = items.length;
  const packed = items.reduce((sum, it) => sum + (it.packed ? 1 : 0), 0);
  const essentialRemaining = items.reduce((sum, it) => sum + (it.essential && !it.packed ? 1 : 0), 0);
  return {
    total,
    packed,
    remaining: total - packed,
    essentialRemaining,
    pct: calcRatio(packed, total),
    status: getStatusKey(packed, total)
  };
}

/** Progres satu tas */
export function getBagProgress(bag) {
  const items = bag?.items || [];
  const total = items.length;
  const packed = items.reduce((sum, it) => sum + (it.packed ? 1 : 0), 0);
  const essentialRemaining = items.reduce((sum, it) => sum + (it.essential && !it.packed ? 1 : 0), 0);
  return {
    total,
    packed,
    remaining: total - packed,
    essentialRemaining,
    pct: calcRatio(packed, total),
    status: getStatusKey(packed, total)
  };
}

/** Progres gabungan tumpukan bagasi pada posisi tertentu (misal rear_seat) */
export function getPositionProgress(trip, posId) {
  const bags = (trip?.bags || []).filter((b) => b.position === posId);
  if (bags.length === 0) {
    return {
      installed: false,
      bagCount: 0,
      total: 0,
      packed: 0,
      remaining: 0,
      essentialRemaining: 0,
      pct: 0,
      status: 'empty'
    };
  }
  let total = 0;
  let packed = 0;
  let essentialRemaining = 0;
  for (const b of bags) {
    const p = getBagProgress(b);
    total += p.total;
    packed += p.packed;
    essentialRemaining += p.essentialRemaining;
  }
  return {
    installed: true,
    bagCount: bags.length,
    total,
    packed,
    remaining: total - packed,
    essentialRemaining,
    pct: calcRatio(packed, total),
    status: getStatusKey(packed, total)
  };
}

/** Progres keseluruhan trip termasuk unassignedItems */
export function getTripProgress(trip) {
  if (!trip) {
    return {
      total: 0,
      packed: 0,
      remaining: 0,
      essentialTotal: 0,
      essentialRemaining: 0,
      unassignedCount: 0,
      pct: 0,
      status: 'idle',
      isReady: false
    };
  }
  let total = 0;
  let packed = 0;
  let essentialTotal = 0;
  let essentialRemaining = 0;

  for (const b of trip.bags || []) {
    for (const it of b.items || []) {
      total += 1;
      if (it.packed) packed += 1;
      if (it.essential) {
        essentialTotal += 1;
        if (!it.packed) essentialRemaining += 1;
      }
    }
  }

  const unassigned = trip.unassignedItems || [];
  for (const it of unassigned) {
    total += 1;
    if (it.packed) packed += 1;
    if (it.essential) {
      essentialTotal += 1;
      if (!it.packed) essentialRemaining += 1;
    }
  }

  const unassignedCount = unassigned.length;
  const pct = calcRatio(packed, total);
  const isReady = total > 0 && packed === total && unassignedCount === 0;

  return {
    total,
    packed,
    remaining: total - packed,
    essentialTotal,
    essentialRemaining,
    unassignedCount,
    pct,
    status: getStatusKey(packed, total),
    isReady
  };
}

/** Kalkulasi berat opsional per tas (menandai data parsial dengan jujur) */
export function getBagWeightInfo(bag) {
  let itemGrams = 0;
  let itemsWithWeight = 0;
  let itemsWithoutWeight = 0;

  for (const it of bag?.items || []) {
    if (it.weightGrams !== null && it.weightGrams !== undefined && Number.isFinite(Number(it.weightGrams))) {
      itemGrams += Number(it.weightGrams) * (Number(it.quantity) || 1);
      itemsWithWeight += 1;
    } else {
      itemsWithoutWeight += 1;
    }
  }

  const hasBagWeight = bag?.emptyWeightGrams !== null && bag?.emptyWeightGrams !== undefined && Number.isFinite(Number(bag.emptyWeightGrams));
  const emptyGrams = hasBagWeight ? Number(bag.emptyWeightGrams) : 0;
  const totalKnownGrams = itemGrams + emptyGrams;
  const isPartial = itemsWithoutWeight > 0 || !hasBagWeight;
  const hasAnyData = itemsWithWeight > 0 || hasBagWeight;

  return {
    itemGrams,
    emptyGrams,
    hasBagWeight,
    totalKnownGrams,
    itemsWithWeight,
    itemsWithoutWeight,
    isPartial,
    hasAnyData
  };
}

/** Kalkulasi berat keseluruhan trip, kiri, kanan, tengah */
export function getTripWeightInfo(trip) {
  let totalGrams = 0;
  let leftGrams = 0;
  let rightGrams = 0;
  let centerGrams = 0;
  let missingCount = 0;
  let hasAnyData = false;

  for (const b of trip?.bags || []) {
    const info = getBagWeightInfo(b);
    if (info.hasAnyData) hasAnyData = true;
    totalGrams += info.totalKnownGrams;
    const side = POSITION_MAP[b.position]?.side || 'center';
    if (side === 'left') leftGrams += info.totalKnownGrams;
    else if (side === 'right') rightGrams += info.totalKnownGrams;
    else centerGrams += info.totalKnownGrams;
    missingCount += info.itemsWithoutWeight + (info.hasBagWeight ? 0 : 1);
  }

  return {
    totalGrams,
    leftGrams,
    rightGrams,
    centerGrams,
    missingCount,
    isPartial: missingCount > 0,
    hasAnyData
  };
}
