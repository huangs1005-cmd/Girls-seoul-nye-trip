// 清新風格首爾點到點互動 SVG 向量地圖元件（真實座標投影＋動態路線＋外部導航）

import { HOTEL_BASE } from '../data/itinerary.js';

const MAP_W = 640;
const MAP_H = 380;

// 基準首爾市區投影範圍（經緯度）
const SEOUL_BOUNDS = {
  minLng: 126.885,
  maxLng: 127.135,
  minLat: 37.492,
  maxLat: 37.602
};

// 含金浦機場的擴展範圍
const GIMPO_BOUNDS = {
  minLng: 126.770,
  maxLng: 127.050,
  minLat: 37.505,
  maxLat: 37.608
};

function isSkiCorridorCoord(lat, lng) {
  return lng > 127.30 && lat > 37.68;
}

function projectPoint(lat, lng, bounds) {
  // 若是江原道滑雪場（超出首爾東北部甚遠），以東北側滑雪走廊座標呈現，避免市區過度縮小
  if (isSkiCorridorCoord(lat, lng)) {
    return { x: 562, y: 66, isCorridor: true };
  }
  const padX = 44;
  const padY = 38;
  const usableW = MAP_W - padX * 2;
  const usableH = MAP_H - padY * 2;
  const nx = (lng - bounds.minLng) / (bounds.maxLng - bounds.minLng);
  const ny = 1 - (lat - bounds.minLat) / (bounds.maxLat - bounds.minLat);
  return {
    x: Math.max(24, Math.min(MAP_W - 24, padX + nx * usableW)),
    y: Math.max(24, Math.min(MAP_H - 24, padY + ny * usableH)),
    isCorridor: false
  };
}

function getBoundsForDay(day, activeLeg) {
  const allPoints = [];
  for (const l of day.legs || []) {
    if (l.from) allPoints.push(l.from);
    if (l.to) allPoints.push(l.to);
  }
  if (activeLeg?.from) allPoints.push(activeLeg.from);
  if (activeLeg?.to) allPoints.push(activeLeg.to);

  const hasGimpo = allPoints.some((p) => p.district === 'gimpo');
  const base = hasGimpo ? { ...GIMPO_BOUNDS } : { ...SEOUL_BOUNDS };

  // 若含自定義座標或大首爾圈外圍商圈（如仁川機場、江南南側等），自動擴展視角範圍
  for (const p of allPoints) {
    if (typeof p.lat !== 'number' || typeof p.lng !== 'number') continue;
    if (isSkiCorridorCoord(p.lat, p.lng)) continue;
    if (p.lat < 37.20 || p.lat > 37.80 || p.lng < 126.30 || p.lng > 127.35) continue;
    if (p.lng < base.minLng) base.minLng = p.lng - 0.018;
    if (p.lng > base.maxLng) base.maxLng = p.lng + 0.018;
    if (p.lat < base.minLat) base.minLat = p.lat - 0.012;
    if (p.lat > base.maxLat) base.maxLat = p.lat + 0.012;
  }
  return base;
}

function buildPolylinePath(coords, bounds) {
  return coords
    .map(([lat, lng], idx) => {
      const p = projectPoint(lat, lng, bounds);
      return `${idx === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    })
    .join(' ');
}

function buildCurvePath(p1, p2, bend = 0.2) {
  const dx = p2.x - p1.x;
  const dy = p2.y - p1.y;
  const dist = Math.hypot(dx, dy);
  if (dist < 1) return `M${p1.x},${p1.y} L${p2.x},${p2.y}`;
  const mx = (p1.x + p2.x) / 2;
  const my = (p1.y + p2.y) / 2;
  const offset = Math.min(64, Math.max(18, dist * bend));
  const nx = -dy / dist;
  const ny = dx / dist;
  const cx = mx + nx * offset;
  const cy = my + ny * offset;
  return `M${p1.x.toFixed(1)},${p1.y.toFixed(1)} Q${cx.toFixed(1)},${cy.toFixed(1)} ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`;
}

// 漢江真實走向點列（西至東）
const HAN_RIVER_COORDS = [
  [37.588, 126.780],
  [37.575, 126.825],
  [37.562, 126.872],
  [37.548, 126.905],
  [37.535, 126.925],
  [37.523, 126.948],
  [37.516, 126.976],
  [37.522, 127.005],
  [37.536, 127.032],
  [37.535, 127.058],
  [37.522, 127.082],
  [37.526, 127.115],
  [37.542, 127.145]
];

const LANDMARKS = [
  { label: '北村・安國', lat: 37.582, lng: 126.985 },
  { label: '光化門', lat: 37.574, lng: 126.973 },
  { label: '東大門', lat: 37.568, lng: 127.012 },
  { label: '南山公園', lat: 37.551, lng: 126.989, isPark: true },
  { label: '延南・弘大', lat: 37.560, lng: 126.922 },
  { label: '汝矣島', lat: 37.526, lng: 126.926 },
  { label: '漢南洞', lat: 37.536, lng: 127.002 },
  { label: '聖水・首爾林', lat: 37.545, lng: 127.052, isPark: true },
  { label: '狎鷗亭', lat: 37.526, lng: 127.038 },
  { label: '蠶室・石村湖', lat: 37.510, lng: 127.102 }
];

export function buildNaverMapUrl(place) {
  const q = encodeURIComponent(place.ko || place.name);
  return `https://map.naver.com/p/search/${q}`;
}

export function buildGoogleMapsRouteUrl(from, to) {
  return `https://www.google.com/maps/dir/?api=1&origin=${from.lat},${from.lng}&destination=${to.lat},${to.lng}&travelmode=driving`;
}

export function renderPointToPointMap(day, activeLegIndex, zoomLevel = 1) {
  const legs = day.legs || [];
  const activeLeg = legs[activeLegIndex] || legs[0];
  const bounds = getBoundsForDay(day, activeLeg);
  const hasSkiCorridor = legs.some((l) => l.from.district === 'gangwon-ski' || l.to.district === 'gangwon-ski');

  const riverPath = buildPolylinePath(HAN_RIVER_COORDS, bounds);
  const namsan = projectPoint(37.5512, 126.9882, bounds);
  const seoulForest = projectPoint(37.5444, 127.0375, bounds);
  const yeouido = projectPoint(37.526, 126.926, bounds);
  const seokchon = projectPoint(37.5085, 127.102, bounds);
  const hotelPos = projectPoint(HOTEL_BASE.lat, HOTEL_BASE.lng, bounds);

  // 縮放中心為目前路線中點
  let focusX = MAP_W / 2;
  let focusY = MAP_H / 2;
  if (activeLeg) {
    const pf = projectPoint(activeLeg.from.lat, activeLeg.from.lng, bounds);
    const pt = projectPoint(activeLeg.to.lat, activeLeg.to.lng, bounds);
    focusX = (pf.x + pt.x) / 2;
    focusY = (pf.y + pt.y) / 2;
  }

  const vw = MAP_W / zoomLevel;
  const vh = MAP_H / zoomLevel;
  const vx = Math.max(0, Math.min(MAP_W - vw, focusX - vw / 2));
  const vy = Math.max(0, Math.min(MAP_H - vh, focusY - vh / 2));

  // 背景路段路徑
  const inactivePathsHtml = legs
    .map((leg, idx) => {
      if (idx === activeLegIndex) return '';
      const p1 = projectPoint(leg.from.lat, leg.from.lng, bounds);
      const p2 = projectPoint(leg.to.lat, leg.to.lng, bounds);
      const d = buildCurvePath(p1, p2, idx % 2 === 0 ? 0.16 : -0.16);
      return `<path d="${d}" fill="none" stroke="#9CB9C4" stroke-width="2" stroke-dasharray="5 5" opacity="0.65" class="map-leg-inactive" data-leg-index="${idx}" />`;
    })
    .join('');

  // 啟用路段路徑與動畫
  let activePathHtml = '';
  let activePinsHtml = '';
  const occupiedBoxes = [];

  function measureLabelWidth(str) {
    let w = 0;
    for (const ch of str) {
      w += /[\u3000-\u9fff\uff00-\uffef]/.test(ch) ? 10.6 : 6.4;
    }
    return Math.max(66, Math.round(w + 22));
  }

  function shortMapLabel(name) {
    const clean = name.replace(/（.*?）/g, '').replace(/・.*/g, '').trim();
    if (clean.includes('The Hyundai Seoul')) return 'The Hyundai Seoul';
    if (clean.includes('UH Continental')) return 'UH Continental';
    if (clean.includes('東大門歷史文化公園站')) return '東大門歷史公園站';
    return clean.length > 14 ? `${clean.slice(0, 13)}…` : clean;
  }

  if (activeLeg) {
    const p1 = projectPoint(activeLeg.from.lat, activeLeg.from.lng, bounds);
    const p2 = projectPoint(activeLeg.to.lat, activeLeg.to.lng, bounds);
    const curveD = buildCurvePath(p1, p2, 0.22);
    const isShuttle = activeLeg.fareKrw === 0;
    const strokeMain = isShuttle ? '#3E836D' : '#2F7D9E';
    const routePathId = `active-route-${day.id}-${activeLegIndex}`;

    // 智慧上下分開避讓：南側點放下方、北側點放上方，確保近距離兩點絕不互撞
    const closePair = Math.hypot(p1.x - p2.x, p1.y - p2.y) < 120;
    let label1Y, label2Y;
    if (closePair) {
      if (p1.y >= p2.y) {
        label1Y = Math.min(MAP_H - 18, p1.y + 27);
        label2Y = Math.max(20, p2.y - 23);
      } else {
        label1Y = Math.max(20, p1.y - 23);
        label2Y = Math.min(MAP_H - 18, p2.y + 27);
      }
    } else {
      label1Y = p1.y < 54 ? p1.y + 26 : p1.y - 21;
      label2Y = p2.y < 54 ? p2.y + 26 : p2.y - 21;
    }

    activePathHtml = `
      <path d="${curveD}" fill="none" stroke="${strokeMain}" stroke-width="8" stroke-linecap="round" opacity="0.14" />
      <path id="${routePathId}" d="${curveD}" fill="none" stroke="${strokeMain}" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="8 6" class="map-route-animated" />
      <g class="map-moving-dot">
        <circle r="6.5" fill="#FFFFFF" stroke="${strokeMain}" stroke-width="2.5"></circle>
        <circle r="2.8" fill="#C27D46"></circle>
        <animateMotion dur="3.6s" repeatCount="indefinite" rotate="auto">
          <mpath href="#${routePathId}" />
        </animateMotion>
      </g>
    `;

    const shortFrom = shortMapLabel(activeLeg.from.name);
    const shortTo = shortMapLabel(activeLeg.to.name);
    const bw1 = measureLabelWidth(shortFrom);
    const bw2 = measureLabelWidth(shortTo);
    const lx1 = Math.max(bw1 / 2 + 8, Math.min(MAP_W - bw1 / 2 - 8, p1.x));
    const lx2 = Math.max(bw2 / 2 + 8, Math.min(MAP_W - bw2 / 2 - 8, p2.x));

    occupiedBoxes.push(
      { x: lx1, y: label1Y, hw: bw1 / 2 + 24, hh: 20 },
      { x: lx2, y: label2Y, hw: bw2 / 2 + 24, hh: 20 },
      { x: p1.x, y: p1.y, hw: 28, hh: 22 },
      { x: p2.x, y: p2.y, hw: 28, hh: 22 }
    );

    activePinsHtml = `
      <!-- 起點 A -->
      <g class="map-pin-group">
        <circle cx="${p1.x.toFixed(1)}" cy="${p1.y.toFixed(1)}" r="13" fill="#3E836D" opacity="0.16" />
        <circle cx="${p1.x.toFixed(1)}" cy="${p1.y.toFixed(1)}" r="8.5" fill="#3E836D" stroke="#FFFFFF" stroke-width="2.5" />
        <text x="${p1.x.toFixed(1)}" y="${(p1.y + 3.5).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFFFFF">起</text>
        <rect x="${(lx1 - bw1 / 2).toFixed(1)}" y="${(label1Y - 11).toFixed(1)}" width="${bw1}" height="22" rx="11" fill="#FFFFFF" stroke="#3E836D" stroke-width="1.2" opacity="0.97" />
        <text x="${lx1.toFixed(1)}" y="${(label1Y + 3.2).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="600" fill="#1C2B33">${escapeSvg(shortFrom)}</text>
      </g>

      <!-- 終點 B -->
      <g class="map-pin-group">
        <circle cx="${p2.x.toFixed(1)}" cy="${p2.y.toFixed(1)}" r="15" fill="#C27D46" opacity="0.18" />
        <circle cx="${p2.x.toFixed(1)}" cy="${p2.y.toFixed(1)}" r="9" fill="#C27D46" stroke="#FFFFFF" stroke-width="2.5" />
        <text x="${p2.x.toFixed(1)}" y="${(p2.y + 3.5).toFixed(1)}" text-anchor="middle" font-size="9.5" font-weight="700" fill="#FFFFFF">終</text>
        <rect x="${(lx2 - bw2 / 2).toFixed(1)}" y="${(label2Y - 11).toFixed(1)}" width="${bw2}" height="22" rx="11" fill="#1C2B33" opacity="0.94" />
        <text x="${lx2.toFixed(1)}" y="${(label2Y + 3.2).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="600" fill="#FFFFFF">${escapeSvg(shortTo)}</text>
      </g>
    `;
  }

  // 非啟用站點圓點（可點擊切換路段）
  const stopDotsHtml = legs
    .map((leg, idx) => {
      if (idx === activeLegIndex) return '';
      const p = projectPoint(leg.to.lat, leg.to.lng, bounds);
      occupiedBoxes.push({ x: p.x, y: p.y, hw: 44, hh: 18 });
      return `
        <g class="map-clickable-stop" data-leg-index="${idx}" style="cursor:pointer;">
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="6" fill="#FFFFFF" stroke="#5A8394" stroke-width="2" />
          <text x="${p.x.toFixed(1)}" y="${(p.y + 3).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="700" fill="#3B6272">${idx + 1}</text>
        </g>
      `;
    })
    .join('');

  // 區域底圖標註（自動隱藏與啟用路線標籤重疊之背景文字）
  const landmarksHtml = LANDMARKS.map((lm) => {
    const p = projectPoint(lm.lat, lm.lng, bounds);
    if (p.x < 35 || p.x > MAP_W - 35 || p.y < 30 || p.y > MAP_H - 25) return '';
    const overlapsActive = occupiedBoxes.some(
      (b) => Math.abs(p.x - b.x) < b.hw && Math.abs(p.y - b.y) < b.hh
    );
    if (overlapsActive) return '';
    return `<text x="${p.x.toFixed(1)}" y="${p.y.toFixed(1)}" text-anchor="middle" font-size="10" fill="${lm.isPark ? '#5D8C78' : '#7E959E'}" font-weight="500" opacity="0.82">${lm.label}</text>`;
  }).join('');

  const skiCorridorHtml = hasSkiCorridor
    ? `
      <g>
        <rect x="486" y="24" width="136" height="72" rx="14" fill="#EEF6FA" stroke="#B7D6E4" stroke-width="1.2" stroke-dasharray="4 3" />
        <path d="M506,76 L526,46 L544,76 Z" fill="#D4E8F0" />
        <path d="M532,76 L556,38 L580,76 Z" fill="#C4DFEC" />
        <path d="M549,49 L556,38 L563,49 L558,47 L556,51 L553,47 Z" fill="#FFFFFF" />
        <text x="554" y="89" text-anchor="middle" font-size="9.5" font-weight="600" fill="#2F7D9E">江原道滑雪・草莓走廊 (72km)</text>
      </g>
    `
    : '';

  const naverUrl = activeLeg ? buildNaverMapUrl(activeLeg.to) : 'https://map.naver.com/';
  const googleUrl = activeLeg ? buildGoogleMapsRouteUrl(activeLeg.from, activeLeg.to) : 'https://maps.google.com/';

  return `
    <div class="map-card card">
      <div class="map-header">
        <div>
          <div class="section-eyebrow">點到點移動地圖</div>
          <h3 class="map-title">${activeLeg ? `${escapeHtml(activeLeg.from.name)} → ${escapeHtml(activeLeg.to.name)}` : '尚未安排路段'}</h3>
        </div>
        <div class="map-zoom-controls" aria-label="地圖縮放控制">
          <button type="button" class="icon-btn" data-map-zoom="in" title="放大地圖">＋</button>
          <button type="button" class="icon-btn" data-map-zoom="out" title="縮小地圖">－</button>
          <button type="button" class="icon-btn" data-map-zoom="reset" title="重設視角">↺</button>
        </div>
      </div>

      <div class="map-viewport">
        <svg viewBox="${vx.toFixed(1)} ${vy.toFixed(1)} ${vw.toFixed(1)} ${vh.toFixed(1)}" class="seoul-svg-map" role="img" aria-label="首爾點到點行程地圖">
          <defs>
            <linearGradient id="bg-land" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#F3F9F7" />
              <stop offset="100%" stop-color="#ECF4F6" />
            </linearGradient>
            <linearGradient id="river-grad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stop-color="#C6E4F1" />
              <stop offset="50%" stop-color="#B9DDEC" />
              <stop offset="100%" stop-color="#CCE7F3" />
            </linearGradient>
          </defs>

          <!-- 地圖基底 -->
          <rect x="0" y="0" width="${MAP_W}" height="${MAP_H}" fill="url(#bg-land)" />

          <!-- 山林綠地輪廓 -->
          <ellipse cx="${namsan.x.toFixed(1)}" cy="${namsan.y.toFixed(1)}" rx="32" ry="18" fill="#DCEEE4" opacity="0.85" />
          <ellipse cx="${seoulForest.x.toFixed(1)}" cy="${seoulForest.y.toFixed(1)}" rx="24" ry="14" fill="#DCEEE4" opacity="0.8" />
          <ellipse cx="${seokchon.x.toFixed(1)}" cy="${seokchon.y.toFixed(1)}" rx="18" ry="8" fill="#C6E4F1" opacity="0.9" />

          <!-- 漢江水系 -->
          <path d="${riverPath}" fill="none" stroke="url(#river-grad)" stroke-width="26" stroke-linecap="round" stroke-linejoin="round" />
          <path d="${riverPath}" fill="none" stroke="#E4F4FA" stroke-width="4" stroke-dasharray="10 14" opacity="0.7" />
          <!-- 汝矣島沙洲 -->
          <ellipse cx="${yeouido.x.toFixed(1)}" cy="${(yeouido.y + 4).toFixed(1)}" rx="22" ry="8" fill="#F4FAF8" stroke="#B9DDEC" stroke-width="1.5" />

          <!-- 江原道滑雪走廊 (Day 2) -->
          ${skiCorridorHtml}

          <!-- 區域文字 -->
          ${landmarksHtml}

          <!-- 基地飯店標記 -->
          <g opacity="0.9">
            <rect x="${(hotelPos.x - 9).toFixed(1)}" y="${(hotelPos.y - 9).toFixed(1)}" width="18" height="18" rx="5" fill="#FFFFFF" stroke="#2F7D9E" stroke-width="1.5" />
            <text x="${hotelPos.x.toFixed(1)}" y="${(hotelPos.y + 3.5).toFixed(1)}" text-anchor="middle" font-size="10" fill="#2F7D9E">⌂</text>
          </g>

          <!-- 當日其他路段與站點 -->
          ${inactivePathsHtml}
          ${stopDotsHtml}

          <!-- 當前選中路段 -->
          ${activePathHtml}
          ${activePinsHtml}
        </svg>

        ${activeLeg ? `
          <div class="map-floating-pill">
            <span>${activeLeg.fareKrw === 0 ? '🚌 一日遊專車' : '🚕 計程車預估'}</span>
            <strong>${activeLeg.distanceKm} km · 約 ${activeLeg.durationMin} 分</strong>
          </div>
        ` : ''}
      </div>

      ${legs.length > 1 ? `
        <div class="map-leg-switcher">
          ${legs.map((l, idx) => `
            <button type="button" class="leg-chip ${idx === activeLegIndex ? 'active' : ''}" data-leg-index="${idx}">
              <span class="leg-chip-num">${idx + 1}</span>
              <span>${escapeHtml(l.time)} ${escapeHtml(l.to.name.replace(/（.*?）/g, '').slice(0, 9))}</span>
            </button>
          `).join('')}
        </div>
      ` : ''}

      <div class="map-actions">
        <a href="${naverUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-soft-green">
          <span>開啟 Naver Map 導航</span>
          <span aria-hidden="true">↗</span>
        </a>
        <a href="${googleUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-soft-blue">
          <span>Google Maps 點到點路線</span>
          <span aria-hidden="true">↗</span>
        </a>
      </div>
    </div>
  `;
}

function escapeSvg(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function escapeHtml(str) {
  return escapeSvg(str).replace(/'/g, '&#39;');
}
