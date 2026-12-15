// 首爾跨年 6 天 5 夜（12/30–01/04）旅遊網站核心互動邏輯與 localStorage 狀態管理

import {
  HOTEL_BASE,
  SEOUL_DISTRICTS,
  CUSTOM_DISTRICT_OPTION,
  HYUNDAI_CHRISTMAS_INFO,
  INITIAL_DAYS,
  INITIAL_FLEX_POOL,
  INITIAL_PACKING_LIST,
  INITIAL_JOURNAL
} from './data/itinerary.js';

import { renderPointToPointMap, buildNaverMapUrl } from './components/map.js';
import { APP_VERSION, DRIVE_SYNC_DEFAULTS, APPS_SCRIPT_CODE } from './sync-config.js?v=20261215c';

const STORAGE_KEY = 'seoul_nye_2026_state_v2';
const SYNC_META_KEY = 'seoul_nye_2026_drive_sync_meta';

function deepClone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function getDefaultState() {
  return {
    days: deepClone(INITIAL_DAYS),
    flexPool: deepClone(INITIAL_FLEX_POOL),
    packing: deepClone(INITIAL_PACKING_LIST),
    journal: deepClone(INITIAL_JOURNAL),
    reminders: {
      checkNoticeIso: HYUNDAI_CHRISTMAS_INFO.defaultReminders.checkNoticeIso,
      bookingAlarmIso: HYUNDAI_CHRISTMAS_INFO.defaultReminders.bookingAlarmIso,
      browserAlertEnabled: false
    },
    settings: {
      currency: 'both',
      krwPerTwd: 43
    },
    activeTab: 'overview',
    activeLegByDay: { day1: 0, day2: 0, day3: 0, day4: 0, day5: 0, day6: 0 },
    mapZoomByDay: { day1: 1, day2: 1, day3: 1, day4: 1, day5: 1, day6: 1 }
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw);
    const def = getDefaultState();
    return {
      ...def,
      ...parsed,
      reminders: { ...def.reminders, ...(parsed.reminders || {}) },
      settings: { ...def.settings, ...(parsed.settings || {}) },
      activeLegByDay: { ...def.activeLegByDay, ...(parsed.activeLegByDay || {}) },
      mapZoomByDay: { ...def.mapZoomByDay, ...(parsed.mapZoomByDay || {}) }
    };
  } catch {
    return getDefaultState();
  }
}

function loadSyncMeta() {
  const base = {
    syncUrl: DRIVE_SYNC_DEFAULTS.syncUrl || '',
    passcode: '',
    editorName: '旅伴',
    revision: null,
    updatedAt: null,
    updatedBy: '',
    unlocked: false,
    status: 'idle',
    errorMsg: '',
    conflict: null
  };
  try {
    const raw = localStorage.getItem(SYNC_META_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      Object.assign(base, saved);
      base.unlocked = false;
      if (!base.syncUrl && DRIVE_SYNC_DEFAULTS.syncUrl) {
        base.syncUrl = DRIVE_SYNC_DEFAULTS.syncUrl;
      }
    }
  } catch {
    // ignore storage errors
  }

  // 支援透過網址 ?sync=<AppsScriptUrl> 綁定同步端點（為維護安全，不從網址讀取通行碼）
  try {
    const params = new URLSearchParams(window.location.search);
    const urlSync = params.get('sync');
    if (urlSync && /^https:\/\/script\.google\.com\//i.test(urlSync.trim())) {
      base.syncUrl = urlSync.trim();
      localStorage.setItem(SYNC_META_KEY, JSON.stringify({
        syncUrl: base.syncUrl,
        passcode: base.passcode,
        editorName: base.editorName,
        revision: base.revision,
        updatedAt: base.updatedAt,
        updatedBy: base.updatedBy
      }));
      params.delete('sync');
      params.delete('passcode');
      const cleanSearch = params.toString();
      const cleanUrl = `${window.location.pathname}${cleanSearch ? `?${cleanSearch}` : ''}${window.location.hash}`;
      window.history.replaceState({}, '', cleanUrl);
    }
  } catch {
    // ignore URL parsing errors in sandboxed iframes
  }

  base.status = base.syncUrl ? 'synced' : 'idle';
  return base;
}

let state = loadState();
let syncMeta = loadSyncMeta();
let toastTimer = null;
let cloudPushTimer = null;
let isSyncBusy = false;

function persistSyncMeta() {
  try {
    localStorage.setItem(
      SYNC_META_KEY,
      JSON.stringify({
        syncUrl: syncMeta.syncUrl,
        passcode: syncMeta.passcode,
        editorName: syncMeta.editorName,
        revision: syncMeta.revision,
        updatedAt: syncMeta.updatedAt,
        updatedBy: syncMeta.updatedBy
      })
    );
  } catch {
    // ignore storage errors
  }
}

function extractSharedState() {
  return {
    days: state.days,
    flexPool: state.flexPool,
    packing: state.packing,
    journal: state.journal,
    reminders: state.reminders,
    settings: state.settings
  };
}

function applySharedState(remoteState) {
  if (!remoteState || typeof remoteState !== 'object') return false;
  const def = getDefaultState();
  state = {
    ...state,
    days: Array.isArray(remoteState.days) && remoteState.days.length ? remoteState.days : def.days,
    flexPool: Array.isArray(remoteState.flexPool) ? remoteState.flexPool : def.flexPool,
    packing: Array.isArray(remoteState.packing) ? remoteState.packing : def.packing,
    journal: remoteState.journal ? { ...def.journal, ...remoteState.journal } : def.journal,
    reminders: remoteState.reminders ? { ...def.reminders, ...remoteState.reminders } : def.reminders,
    settings: remoteState.settings ? { ...def.settings, ...remoteState.settings } : def.settings
  };
  return true;
}

function formatSyncTime(isoStr) {
  if (!isoStr) return '尚未同步';
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return '剛剛';
  const diffSec = Math.floor((Date.now() - d.getTime()) / 1000);
  if (diffSec < 15) return '剛剛';
  if (diffSec < 60) return `${diffSec} 秒前`;
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)} 分鐘前`;
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  const hh = String(d.getHours()).padStart(2, '0');
  const mi = String(d.getMinutes()).padStart(2, '0');
  return `${mm}/${dd} ${hh}:${mi}`;
}

function updateSyncPillUI() {
  const pill = document.getElementById('btnOpenSyncModal');
  const textEl = document.getElementById('syncPillText');
  const verEl = document.getElementById('appVersionBadge');
  if (verEl) verEl.textContent = `v${APP_VERSION}`;
  if (!pill || !textEl) return;

  pill.classList.remove('idle', 'syncing', 'synced', 'error', 'conflict');
  if (!syncMeta.syncUrl) {
    pill.classList.add('idle');
    textEl.textContent = '連結 Drive 同步';
    return;
  }
  if (syncMeta.status === 'syncing') {
    pill.classList.add('syncing');
    textEl.textContent = 'Drive 同步中…';
  } else if (syncMeta.status === 'conflict') {
    pill.classList.add('conflict');
    textEl.textContent = 'Drive 有新版衝突';
  } else if (syncMeta.status === 'error') {
    pill.classList.add('error');
    textEl.textContent = 'Drive 連線異常';
  } else {
    pill.classList.add('synced');
    textEl.textContent = syncMeta.revision ? `Drive 已同步 v${syncMeta.revision}` : 'Drive 已連線';
  }
}

function renderDriveSyncModal() {
  const card = document.getElementById('driveSyncStatusCard');
  const form = document.getElementById('driveSyncForm');
  const details = document.getElementById('driveSetupDetails');
  if (!card || !form) return;

  form.elements.editorName.value = syncMeta.editorName || '旅伴';
  form.elements.passcode.value = syncMeta.passcode || '';
  form.elements.syncUrl.value = syncMeta.syncUrl || '';
  if (details) {
    details.open = !syncMeta.syncUrl;
  }

  card.classList.remove('connected', 'conflict');
  if (!syncMeta.syncUrl) {
    card.innerHTML = `
      <div class="sync-status-top">
        <strong>📂 尚未連結 Google Drive 同步網址（目前僅存於本機瀏覽器）</strong>
        <a href="${DRIVE_SYNC_DEFAULTS.folderUrl}" target="_blank" rel="noopener" style="color:var(--sky-600);font-weight:600;">開啟 Drive 資料夾 ↗</a>
      </div>
      <div class="sync-meta-line">
        <span>照下方 30 秒教學部署 Google Apps Script 後，你與旅伴在任何手機／電腦的修改都會即時同步到你的 Google Drive！</span>
      </div>
    `;
    return;
  }

  if (syncMeta.conflict) {
    card.classList.add('conflict');
    card.innerHTML = `
      <div class="sync-status-top">
        <strong>⚠️ 偵測到 Google Drive 上有較新的旅伴版本（v${syncMeta.conflict.revision}）</strong>
        <span>最後編輯：${escapeHtml(syncMeta.conflict.updatedBy || '旅伴')}（${formatSyncTime(syncMeta.conflict.updatedAt)}）</span>
      </div>
      <div class="sync-meta-line">
        <span>為避免覆蓋旅伴剛改好的內容，請選擇要保留哪一個版本：</span>
      </div>
      <div class="sync-actions-grid">
        <button type="button" class="btn btn-soft-blue" id="btnResolvePull" style="padding:6px 11px;font-size:12px;">⬇️ 採用 Drive 最新版（v${syncMeta.conflict.revision}）</button>
        <button type="button" class="btn btn-danger-soft" id="btnResolveForcePush" style="padding:6px 11px;font-size:12px;">⬆️ 用我目前的畫面覆蓋 Drive</button>
      </div>
    `;
    return;
  }

  if (syncMeta.status === 'error') {
    card.classList.add('conflict');
    card.innerHTML = `
      <div class="sync-status-top">
        <strong>⚠️ Google Drive 同步暫時無法連線</strong>
        <a href="${DRIVE_SYNC_DEFAULTS.fileUrl}" target="_blank" rel="noopener" style="color:var(--sky-600);font-weight:600;">檢視 Drive 檔案 ↗</a>
      </div>
      <div class="sync-meta-line">
        <span>錯誤訊息：${escapeHtml(syncMeta.errorMsg || '請確認 Apps Script 網址是否正確，且部署權限已設為「所有人」。')}</span>
      </div>
    `;
    return;
  }

  card.classList.add('connected');
  card.innerHTML = `
    <div class="sync-status-top">
      <strong>✅ 已連線 Google Drive 自動雙向同步</strong>
      <a href="${DRIVE_SYNC_DEFAULTS.fileUrl}" target="_blank" rel="noopener" style="color:var(--sage-600);font-weight:700;">檢視 Drive 雲端檔 ↗</a>
    </div>
    <div class="sync-meta-line">
      <span>目前雲端版本：<strong>v${syncMeta.revision || 1}</strong></span>
      <span>最後同步：<strong>${formatSyncTime(syncMeta.updatedAt)}</strong></span>
      <span>最後編輯者：<strong>${escapeHtml(syncMeta.updatedBy || '尚未紀錄')}</strong></span>
    </div>
  `;
}

function isGateRequired() {
  return Boolean(DRIVE_SYNC_DEFAULTS.requirePasscode && syncMeta.syncUrl);
}

function setPasscodeGateMessage(msg = '', type = '') {
  const el = document.getElementById('passcodeGateMsg');
  if (!el) return;
  if (!msg) {
    el.hidden = true;
    el.textContent = '';
    el.classList.remove('error', 'info');
    return;
  }
  el.hidden = false;
  el.textContent = msg;
  el.classList.remove('error', 'info');
  if (type) el.classList.add(type);
}

function showPasscodeGate(message = '', type = '') {
  const overlay = document.getElementById('passcodeGateOverlay');
  const form = document.getElementById('passcodeGateForm');
  if (form) {
    form.elements.passcode.value = '';
    if (syncMeta.editorName && syncMeta.editorName !== '旅伴') {
      form.elements.editorName.value = syncMeta.editorName;
    }
  }
  setPasscodeGateMessage(message, type);
  if (overlay) overlay.hidden = false;
}

function hidePasscodeGate() {
  const overlay = document.getElementById('passcodeGateOverlay');
  if (overlay) overlay.hidden = true;
  setPasscodeGateMessage('', '');
}

function lockDeviceWithReason(reason = '已鎖定此裝置，請重新輸入團長核准的私密通行碼。') {
  clearTimeout(cloudPushTimer);
  cloudPushTimer = null;
  syncMeta.passcode = '';
  syncMeta.unlocked = false;
  syncMeta.conflict = null;
  syncMeta.status = 'idle';
  persistSyncMeta();
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore storage errors
  }
  const root = document.getElementById('appRoot');
  if (root) root.innerHTML = '';
  const nav = document.getElementById('mainNav');
  if (nav) nav.innerHTML = '';
  closeModal('driveSyncModalBackdrop');
  updateSyncPillUI();
  showPasscodeGate(reason, 'error');
}

function openDriveSyncModal() {
  renderDriveSyncModal();
  const bd = document.getElementById('driveSyncModalBackdrop');
  if (bd) bd.hidden = false;
}

function buildDriveRequestUrl(action) {
  const base = (syncMeta.syncUrl || '').trim();
  const sep = base.includes('?') ? '&' : '?';
  const params = new URLSearchParams({ action, _t: String(Date.now()) });
  if (syncMeta.passcode) params.set('passcode', syncMeta.passcode);
  return `${base}${sep}${params.toString()}`;
}

async function pullFromDrive({ silent = false, fromGate = false } = {}) {
  if (!syncMeta.syncUrl) return false;
  if (isSyncBusy) return false;
  isSyncBusy = true;
  syncMeta.status = 'syncing';
  syncMeta.errorMsg = '';
  updateSyncPillUI();
  renderDriveSyncModal();

  const unlockBtn = document.getElementById('btnUnlockGate');
  if (fromGate && unlockBtn) {
    unlockBtn.disabled = true;
    unlockBtn.textContent = '🔄 驗證通行碼並載入最新行程…';
  }

  try {
    const res = await fetch(buildDriveRequestUrl('read'), { method: 'GET', cache: 'no-store' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    if (data.error === 'PASSCODE_REQUIRED') {
      const msg = data.message || '私密通行碼不正確或已被團長停用，請向團長確認最新通行碼。';
      lockDeviceWithReason(msg);
      return false;
    }
    if (!data.ok) throw new Error(data.message || data.error || '讀取失敗');

    if (data.memberLabel && (!syncMeta.editorName || syncMeta.editorName === '旅伴')) {
      syncMeta.editorName = data.memberLabel;
    }

    if (data.state && typeof data.state === 'object') {
      applySharedState(data.state);
      syncMeta.revision = Number(data.revision) || 1;
      syncMeta.updatedAt = data.updatedAt || new Date().toISOString();
      syncMeta.updatedBy = data.updatedBy || 'Google Drive';
      syncMeta.conflict = null;
      syncMeta.unlocked = true;
      syncMeta.status = 'synced';
      persistSyncMeta();
      saveState({ skipCloudPush: true });
      hidePasscodeGate();
      renderApp();
      updateSyncPillUI();
      renderDriveSyncModal();
      if (!silent) {
        showToast(`☁️ 驗證通過，已載入 Google Drive 最新行程（v${syncMeta.revision}）`);
      }
      return true;
    } else {
      syncMeta.unlocked = true;
      hidePasscodeGate();
      isSyncBusy = false;
      renderApp();
      return await pushToDrive({ force: true, silent });
    }
  } catch (err) {
    syncMeta.status = 'error';
    const rawMsg = String(err?.message || err);
    const friendlyMsg =
      rawMsg.includes('Failed to fetch') || rawMsg.includes('Unexpected token') || rawMsg.includes('JSON')
        ? '目前無法連上 Google Apps Script（請團長確認已於 Apps Script「管理部署作業」將「誰可以存取」設為「所有人」，並建立新版本部署）。'
        : rawMsg;
    syncMeta.errorMsg = friendlyMsg;
    updateSyncPillUI();
    renderDriveSyncModal();
    if (isGateRequired() && !syncMeta.unlocked) {
      showPasscodeGate(`⚠️ ${friendlyMsg}`, 'error');
    } else if (!silent) {
      showToast(`Google Drive 同步失敗：${friendlyMsg}`);
    }
    return false;
  } finally {
    isSyncBusy = false;
    if (unlockBtn) {
      unlockBtn.disabled = false;
      unlockBtn.textContent = '🔓 驗證通行碼並進入行程';
    }
  }
}

async function pushToDrive({ force = false, silent = false } = {}) {
  if (!syncMeta.syncUrl) return false;
  if (isGateRequired() && !syncMeta.unlocked) return false;
  if (isSyncBusy) {
    clearTimeout(cloudPushTimer);
    cloudPushTimer = setTimeout(() => pushToDrive({ force, silent }), 1200);
    return false;
  }
  isSyncBusy = true;
  syncMeta.status = 'syncing';
  syncMeta.errorMsg = '';
  updateSyncPillUI();

  try {
    // 使用 text/plain 避免 Google Apps Script CORS preflight (OPTIONS) 問題
    const res = await fetch(syncMeta.syncUrl.trim(), {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'write',
        passcode: syncMeta.passcode || '',
        baseRevision: force ? null : syncMeta.revision,
        force: Boolean(force),
        updatedBy: (syncMeta.editorName || '旅伴').trim() || '旅伴',
        state: extractSharedState()
      })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();

    if (data.error === 'PASSCODE_REQUIRED') {
      lockDeviceWithReason(data.message || '私密通行碼已被團長更新或停用，請重新輸入。');
      return false;
    }

    if (data.conflict) {
      syncMeta.status = 'conflict';
      syncMeta.conflict = data;
      updateSyncPillUI();
      renderDriveSyncModal();
      showToast(`⚠️ Drive 上已有「${data.updatedBy || '旅伴'}」的新版（v${data.revision}），請點右上角處理`);
      return false;
    }

    if (!data.ok) throw new Error(data.message || data.error || '寫入失敗');

    syncMeta.revision = Number(data.revision) || (syncMeta.revision || 0) + 1;
    syncMeta.updatedAt = data.updatedAt || new Date().toISOString();
    syncMeta.updatedBy = data.updatedBy || syncMeta.editorName || '旅伴';
    syncMeta.conflict = null;
    syncMeta.status = 'synced';
    persistSyncMeta();
    updateSyncPillUI();
    renderDriveSyncModal();
    if (!silent) {
      showToast(`☁️ 已同步儲存至 Google Drive（v${syncMeta.revision}）`);
    }
    return true;
  } catch (err) {
    syncMeta.status = 'error';
    syncMeta.errorMsg = String(err?.message || err);
    updateSyncPillUI();
    renderDriveSyncModal();
    if (!silent) {
      showToast(`上傳至 Google Drive 失敗：${syncMeta.errorMsg}`);
    }
    return false;
  } finally {
    isSyncBusy = false;
  }
}

async function checkDriveRevision() {
  if (!syncMeta.syncUrl || isSyncBusy || cloudPushTimer || document.hidden || syncMeta.conflict) return;
  if (isGateRequired() && !syncMeta.unlocked) return;
  try {
    const res = await fetch(buildDriveRequestUrl('meta'), { method: 'GET', cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    if (data.error === 'PASSCODE_REQUIRED') {
      lockDeviceWithReason(data.message || '此組通行碼已被團長停用，已自動鎖定畫面。');
      return;
    }
    if (data.ok && typeof data.revision === 'number' && data.revision > (syncMeta.revision || 0)) {
      await pullFromDrive({ silent: false });
    }
  } catch {
    // 靜默略過背景輪詢偶發網路波動
  }
}

function scheduleCloudPush() {
  if (!syncMeta.syncUrl) return;
  clearTimeout(cloudPushTimer);
  syncMeta.status = 'syncing';
  updateSyncPillUI();
  cloudPushTimer = setTimeout(() => {
    cloudPushTimer = null;
    pushToDrive({ force: false, silent: true });
  }, 900);
}

function saveState({ skipCloudPush = false } = {}) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage quota errors
  }
  if (!skipCloudPush && syncMeta.syncUrl) {
    scheduleCloudPush();
  }
}

function exportStateJson() {
  const doc = {
    schemaVersion: 2,
    revision: syncMeta.revision || 1,
    updatedAt: new Date().toISOString(),
    updatedBy: syncMeta.editorName || '手動匯出',
    state: extractSharedState()
  };
  const blob = new Blob([JSON.stringify(doc, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `seoul-nye-2026-backup-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  showToast('已下載行程 JSON 備份檔');
}

function importStateJsonFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result || '{}'));
      const incoming = parsed.state || parsed;
      if (!Array.isArray(incoming.days) || !incoming.days.length) {
        throw new Error('JSON 檔格式不符');
      }
      applySharedState(incoming);
      saveState();
      renderApp();
      renderDriveSyncModal();
      showToast('已成功匯入行程備份！');
    } catch (err) {
      showToast(`匯入失敗：${err?.message || '請確認檔案格式'}`);
    }
  };
  reader.readAsText(file, 'utf-8');
}

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatKrw(amount) {
  return `₩${Math.round(amount).toLocaleString('en-US')}`;
}

function krwToTwd(amount) {
  const rate = Math.max(1, Number(state.settings.krwPerTwd) || 43);
  return Math.round(amount / rate);
}

function formatMoney(krwAmount) {
  const { currency } = state.settings;
  const twd = krwToTwd(krwAmount);
  if (currency === 'krw') return formatKrw(krwAmount);
  if (currency === 'twd') return `NT$${twd.toLocaleString('en-US')}`;
  return `${formatKrw(krwAmount)}（約 NT$${twd.toLocaleString('en-US')}）`;
}

function formatMoneyCompact(krwAmount) {
  const { currency } = state.settings;
  const twd = krwToTwd(krwAmount);
  if (currency === 'krw') return formatKrw(krwAmount);
  if (currency === 'twd') return `NT$${twd.toLocaleString('en-US')}`;
  return `${formatKrw(krwAmount)} / NT$${twd.toLocaleString('en-US')}`;
}

function getDayTaxiTotal(day) {
  return (day.legs || []).reduce((sum, l) => sum + (Number(l.fareKrw) || 0), 0);
}

function getTripTaxiTotal() {
  return state.days.reduce((sum, d) => sum + getDayTaxiTotal(d), 0);
}

function getDistrictById(id) {
  return SEOUL_DISTRICTS.find((d) => d.id === id) || SEOUL_DISTRICTS[0];
}

function buildDistrictSelectOptionsHtml(selectedId = '') {
  const groups = new Map();
  for (const d of SEOUL_DISTRICTS) {
    const g = d.group || '首爾商圈與區域';
    if (!groups.has(g)) groups.set(g, []);
    groups.get(g).push(d);
  }
  const groupedHtml = Array.from(groups.entries())
    .map(
      ([groupName, list]) =>
        `<optgroup label="${escapeHtml(groupName)}">${list
          .map(
            (d) =>
              `<option value="${d.id}" ${d.id === selectedId ? 'selected' : ''}>${escapeHtml(d.label)}</option>`
          )
          .join('')}</optgroup>`
    )
    .join('');

  const customOpt = `<option value="${CUSTOM_DISTRICT_OPTION.id}" ${selectedId === CUSTOM_DISTRICT_OPTION.id ? 'selected' : ''}>${escapeHtml(CUSTOM_DISTRICT_OPTION.label)}</option>`;
  return `${groupedHtml}${customOpt}`;
}

function haversineKm(lat1, lng1, lat2, lng2) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function findNearestDistrict(lat, lng) {
  let nearest = SEOUL_DISTRICTS[0];
  let minKm = Infinity;
  for (const d of SEOUL_DISTRICTS) {
    const km = haversineKm(lat, lng, d.lat, d.lng);
    if (km < minKm) {
      minKm = km;
      nearest = d;
    }
  }
  return { district: nearest, distanceKm: minKm };
}

function parseCoordinateText(raw) {
  const text = String(raw || '').trim();
  if (!text) return null;
  // 支援 Google Maps URL (@37.5636,126.9827) 或純數字 (37.5636, 126.9827 / 37.5636 126.9827)
  const atMatch = text.match(/@(-?\d+(?:\.\d+)?)\s*[,，]\s*(-?\d+(?:\.\d+)?)/);
  if (atMatch) {
    const lat = Number(atMatch[1]);
    const lng = Number(atMatch[2]);
    if (isValidLatLng(lat, lng)) return { lat, lng };
  }
  const pairMatch = text.match(/(-?\d+(?:\.\d+)?)\s*[,，\s/|]+\s*(-?\d+(?:\.\d+)?)/);
  if (pairMatch) {
    const a = Number(pairMatch[1]);
    const b = Number(pairMatch[2]);
    if (isValidLatLng(a, b)) return { lat: a, lng: b };
  }
  return null;
}

function isValidLatLng(lat, lng) {
  return (
    Number.isFinite(lat) &&
    Number.isFinite(lng) &&
    lat >= -90 &&
    lat <= 90 &&
    lng >= -180 &&
    lng <= 180
  );
}

function describeCustomCoords(lat, lng) {
  if (!isValidLatLng(lat, lng)) {
    return { valid: false, message: '⚠️ 座標格式不正確：緯度須介於 -90～90，經度須介於 -180～180。' };
  }
  const { district, distanceKm } = findNearestDistrict(lat, lng);
  const inKorea = lat >= 33 && lat <= 39 && lng >= 124 && lng <= 132;
  const distText = distanceKm < 1 ? `${Math.round(distanceKm * 1000)} m` : `${distanceKm.toFixed(1)} km`;
  if (!inKorea) {
    return {
      valid: true,
      nearest: district,
      distanceKm,
      message: `✓ 座標 (${lat.toFixed(4)}, ${lng.toFixed(4)}) 已讀取（非韓國常見範圍，仍將投影於地圖邊緣並支援導航連結）。`
    };
  }
  return {
    valid: true,
    nearest: district,
    distanceKm,
    message: `✓ 已識別位置：鄰近「${district.label}」（直線約 ${distText}），自動套用該區微氣候並精準標記於地圖。`
  };
}

function estimateSeoulTaxiFromCoords(lat1, lng1, lat2, lng2, fareType = '日間標準') {
  if (fareType === '一日遊專車') {
    const roadKm = Math.max(1, Number((haversineKm(lat1, lng1, lat2, lng2) * 1.28).toFixed(1)));
    return { distanceKm: roadKm, durationMin: Math.max(15, Math.round(roadKm * 1.4)), fareKrw: 0 };
  }
  const straightKm = haversineKm(lat1, lng1, lat2, lng2);
  const roadKm = Math.max(0.5, Number((straightKm * 1.28).toFixed(1)));
  const durationMin = Math.max(5, Math.round(roadKm * 2.7 + 4));
  let baseFare = 4800;
  let extraKm = Math.max(0, roadKm - 1.6);
  // 首爾一般計程車估算：起跳 ₩4,800 (1.6km)，之後約 ₩1,000/km + 低速時間費
  let rawFare = baseFare + extraKm * 1050 + Math.max(0, durationMin - roadKm * 1.8) * 160;
  if (fareType.includes('+20%')) rawFare *= 1.2;
  else if (fareType.includes('+40%')) rawFare *= 1.4;
  else if (fareType.includes('跨年')) rawFare *= 1.15;
  const fareKrw = Math.max(4800, Math.round(rawFare / 100) * 100);
  return { distanceKm: roadKm, durationMin, fareKrw };
}

function copyText(text, successMsg = '已複製到剪貼簿') {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(
      () => showToast(successMsg),
      () => fallbackCopy(text, successMsg)
    );
  } else {
    fallbackCopy(text, successMsg);
  }
}

function fallbackCopy(text, successMsg) {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
    showToast(successMsg);
  } catch {
    showToast('無法自動複製，請手動選取文字');
  }
  document.body.removeChild(ta);
}

// ==================== 天氣 SVG 圖示 ====================
function renderWeatherIcon(iconType) {
  const map = {
    sunny: `<svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true"><circle cx="14" cy="14" r="5.5" fill="#E3A857"/><g stroke="#E3A857" stroke-width="1.8" stroke-linecap="round"><line x1="14" y1="3" x2="14" y2="5.5"/><line x1="14" y1="22.5" x2="14" y2="25"/><line x1="3" y1="14" x2="5.5" y2="14"/><line x1="22.5" y1="14" x2="25" y2="14"/><line x1="6.2" y1="6.2" x2="8" y2="8"/><line x1="20" y1="20" x2="21.8" y2="21.8"/><line x1="21.8" y1="6.2" x2="20" y2="8"/><line x1="8" y1="20" x2="6.2" y2="21.8"/></g></svg>`,
    'partly-cloudy': `<svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="4.5" fill="#E3A857"/><path d="M9.5 21H20.5C22.4 21 24 19.4 24 17.5C24 15.7 22.6 14.2 20.8 14C20.2 11.7 18.1 10 15.6 10C12.7 10 10.3 12.3 10.2 15.2C8.4 15.5 7 17 7 18.8C7 20 8.1 21 9.5 21Z" fill="#CFE4EE" stroke="#6B9BB2" stroke-width="1.4"/></svg>`,
    cloudy: `<svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M7.5 20.5H20.5C22.7 20.5 24.5 18.7 24.5 16.5C24.5 14.5 23 12.8 21 12.6C20.3 9.9 17.9 8 15 8C11.7 8 9 10.6 8.8 13.8C6.6 14.1 5 15.9 5 18.1C5 19.4 6.1 20.5 7.5 20.5Z" fill="#D4E4EC" stroke="#6E93A4" stroke-width="1.5"/></svg>`,
    'clear-night': `<svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M18.8 17.8C14.7 17.8 11.4 14.5 11.4 10.4C11.4 8.6 12 7 13.1 5.7C9.1 6.3 6 9.8 6 14C6 18.6 9.8 22.4 14.4 22.4C17.8 22.4 20.7 20.3 22 17.3C21 17.6 19.9 17.8 18.8 17.8Z" fill="#5D8BA3"/><circle cx="20.5" cy="8.5" r="1.3" fill="#E3A857"/><circle cx="17.5" cy="6" r="1" fill="#E3A857"/></svg>`,
    wind: `<svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M4 11H18.5C20.4 11 22 9.6 22 7.8C22 6 20.5 4.8 18.8 4.8C17.3 4.8 16.1 5.8 15.8 7.1" stroke="#3989AA" stroke-width="1.9" stroke-linecap="round"/><path d="M4 15.5H21.5C23.1 15.5 24.5 16.8 24.5 18.4C24.5 20 23.1 21.3 21.5 21.3C20.1 21.3 19 20.4 18.7 19.2" stroke="#5EA3BD" stroke-width="1.9" stroke-linecap="round"/><path d="M4 20H13.5" stroke="#85B8CB" stroke-width="1.9" stroke-linecap="round"/></svg>`,
    snow: `<svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true"><path d="M7.5 17H20C22 17 23.5 15.5 23.5 13.6C23.5 11.8 22.1 10.3 20.3 10.1C19.7 7.8 17.6 6 15 6C12 6 9.6 8.3 9.5 11.2C7.5 11.5 6 13.1 6 15C6 16.1 6.7 17 7.5 17Z" fill="#DCECF4" stroke="#5E95AE" stroke-width="1.4"/><circle cx="10" cy="21" r="1.4" fill="#3989AA"/><circle cx="14.5" cy="22.8" r="1.4" fill="#3989AA"/><circle cx="19" cy="21" r="1.4" fill="#3989AA"/></svg>`
  };
  return map[iconType] || map['partly-cloudy'];
}

// ==================== 行事曆提醒 (.ics 與 Google Calendar) ====================
function parseTaiwanLocalToDate(localIso) {
  if (!localIso) return new Date('2026-12-17T09:45:00+08:00');
  const normalized = localIso.length === 16 ? `${localIso}:00+08:00` : `${localIso}+08:00`;
  const d = new Date(normalized);
  return Number.isNaN(d.getTime()) ? new Date('2026-12-17T09:45:00+08:00') : d;
}

function toIcsUtcString(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    date.getUTCFullYear() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    'T' +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    'Z'
  );
}

function buildGoogleCalendarUrl({ title, startDate, durationMin = 30, details, location }) {
  const endDate = new Date(startDate.getTime() + durationMin * 60000);
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: `${toIcsUtcString(startDate)}/${toIcsUtcString(endDate)}`,
    details,
    location
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function downloadHyundaiIcsFile() {
  const d1 = parseTaiwanLocalToDate(state.reminders.checkNoticeIso);
  const d1End = new Date(d1.getTime() + 20 * 60000);
  const d2 = parseTaiwanLocalToDate(state.reminders.bookingAlarmIso);
  const d2End = new Date(d2.getTime() + 30 * 60000);
  const nowStamp = toIcsUtcString(new Date());

  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Seoul NYE 2026-2027 Travel Guide//ZH',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:hyundai-check-2026@seoul-nye-guide`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${toIcsUtcString(d1)}`,
    `DTEND:${toIcsUtcString(d1End)}`,
    'SUMMARY:🎄 確認現代百貨聖誕村第4梯搶票公告 (@thehyundai_seoul)',
    'DESCRIPTION:上官方 IG (https://www.instagram.com/thehyundai_seoul/) 確認第4梯 12/24-12/31 開搶時間，先登入 Klook 或 더현대Hi 帳號準備！',
    'LOCATION:The Hyundai Seoul 5F Sounds Forest',
    'BEGIN:VALARM',
    'TRIGGER:-PT15M',
    'ACTION:DISPLAY',
    'DESCRIPTION:準備查看現代百貨聖誕村官方搶票公告',
    'END:VALARM',
    'END:VEVENT',
    'BEGIN:VEVENT',
    `UID:hyundai-book-2026@seoul-nye-guide`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${toIcsUtcString(d2)}`,
    `DTEND:${toIcsUtcString(d2End)}`,
    'SUMMARY:🔔 搶票！2026 現代百貨聖誕村 12/31 入場門票',
    'DESCRIPTION:外國旅客 Klook 通道：https://www.klook.com/activity/182181-fast-track-the-hyundai-seoul-christmas-market-ticket/ \\n官方 IG：https://www.instagram.com/thehyundai_seoul/ \\n若沒搶到，12/31 11:25 前到 6F 服務台抽現場候補！',
    'LOCATION:The Hyundai Seoul 5F Sounds Forest',
    'BEGIN:VALARM',
    'TRIGGER:-PT15M',
    'ACTION:DISPLAY',
    'DESCRIPTION:15分鐘後開搶現代百貨聖誕村門票！',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([icsLines], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'hyundai-christmas-village-2026-reminder.ics';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showToast('已下載 .ics 行事曆提醒檔（含 15 分鐘前鬧鐘）');
}

// ==================== 導覽列渲染 ====================
function renderNav() {
  const nav = document.getElementById('mainNav');
  if (!nav) return;

  const tabs = [
    { id: 'overview', label: '總覽', date: '行前＆提醒' },
    ...state.days.map((d) => ({
      id: d.id,
      label: `Day ${d.dayNumber}`,
      date: d.date,
      isNye: d.date === '12/31'
    })),
    { id: 'flex-journal', label: '備案＆感想', date: `${state.flexPool.length} 備案` }
  ];

  nav.innerHTML = tabs
    .map(
      (t) => `
      <button type="button" class="nav-tab ${state.activeTab === t.id ? 'active' : ''} ${t.isNye ? 'nye-tab' : ''}" data-nav="${t.id}">
        <span>${t.label}</span>
        <span class="nav-date">${t.date}</span>
      </button>
    `
    )
    .join('');

  const curSel = document.getElementById('currencySelect');
  if (curSel) curSel.value = state.settings.currency;
}

// ==================== 現代百貨聖誕村提醒卡片元件 ====================
function renderHyundaiChristmasCard(compact = false) {
  const info = HYUNDAI_CHRISTMAS_INFO;
  const checkDate = parseTaiwanLocalToDate(state.reminders.checkNoticeIso);
  const alarmDate = parseTaiwanLocalToDate(state.reminders.bookingAlarmIso);

  const gcalCheckUrl = buildGoogleCalendarUrl({
    title: '🎄 確認現代百貨聖誕村第4梯搶票公告 (@thehyundai_seoul)',
    startDate: checkDate,
    durationMin: 20,
    details: '檢查 @thehyundai_seoul IG 限動確認 12/24-12/31 開放搶票時間，並提前登入 Klook / 더현대Hi 帳號。',
    location: 'The Hyundai Seoul 5F Sounds Forest'
  });

  const gcalAlarmUrl = buildGoogleCalendarUrl({
    title: '🔔 開搶！2026 現代百貨聖誕村 12/31 門票',
    startDate: alarmDate,
    durationMin: 30,
    details: '外國旅客 Klook 通道：https://www.klook.com/activity/182181-fast-track-the-hyundai-seoul-christmas-market-ticket/\n官方 IG：https://www.instagram.com/thehyundai_seoul/\n備案：12/31 11:25 前至 6F 服務台登記現場候補。',
    location: 'The Hyundai Seoul 5F Sounds Forest'
  });

  return `
    <section class="card hyundai-card" id="hyundaiReminderSection">
      <div class="hyundai-top">
        <div>
          <div class="section-eyebrow amber">排隊抽號＆搶票提醒必看</div>
          <h2>🎄 ${escapeHtml(info.title)}</h2>
          <div style="font-size:13px;color:var(--ink-700);">${escapeHtml(info.subtitle)} ｜ ${escapeHtml(info.period)}（${escapeHtml(info.hours)}）</div>
        </div>
        <span class="hyundai-alert-pill">⚠️ ${escapeHtml(info.keyAlert)}</span>
      </div>

      <div class="hyundai-grid">
        <div>
          <div style="font-size:12.5px;font-weight:700;color:var(--ink-900);">預約梯次與最終第 4 梯開搶預測</div>
          <div class="rounds-list">
            ${info.rounds
              .map(
                (r) => `
              <div class="round-item ${r.status}">
                <div class="round-item-head">
                  <span>${escapeHtml(r.label)}</span>
                  <span class="status-tag ${r.status}">${r.status === 'closed' ? '已結束' : '重點目標'}</span>
                </div>
                <div>開搶：${escapeHtml(r.open)}</div>
                <div style="color:var(--ink-500);">參觀：${escapeHtml(r.visit)}</div>
              </div>
            `
              )
              .join('')}
          </div>

          <div style="font-size:12.5px;font-weight:700;color:var(--ink-900);margin-bottom:8px;">官方登記與查詢網址</div>
          <div class="official-links-grid">
            ${info.links
              .map(
                (lk) => `
              <a href="${lk.url}" target="_blank" rel="noopener noreferrer" class="official-link-card">
                <div class="official-link-top">
                  <span>${escapeHtml(lk.name)}</span>
                  <span class="link-badge">${escapeHtml(lk.tag)}</span>
                </div>
                <small>${escapeHtml(lk.desc)} ↗</small>
              </a>
            `
              )
              .join('')}
          </div>

          ${
            !compact
              ? `
            <div class="walkin-box">
              <strong>🎫 沒搶到線上票？當日現場抽號碼動線（外國旅客重點！）</strong>
              <ul>
                ${info.walkInGuide.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}
              </ul>
            </div>
          `
              : ''
          }
        </div>

        <div class="reminder-panel">
          <div class="reminder-countdown-strip">
            <div>
              <div style="font-size:11px;font-weight:700;color:var(--amber-600);">距離設定搶票提醒還剩</div>
              <strong id="hyundaiCountdownText" class="tabular">計算中...</strong>
            </div>
            <span style="font-size:22px;" aria-hidden="true">⏰</span>
          </div>

          <div class="reminder-row">
            <label for="inputCheckNotice">提醒 ① 查官方 IG 公告＆預先登入帳號（台灣時間）</label>
            <div class="reminder-input-group">
              <input type="datetime-local" id="inputCheckNotice" value="${escapeHtml(state.reminders.checkNoticeIso)}" />
              <a href="${gcalCheckUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-soft-blue" style="padding:6px 10px;font-size:12px;">📅 加 Google 行事曆</a>
            </div>
          </div>

          <div class="reminder-row">
            <label for="inputBookingAlarm">提醒 ② 第 4 梯開搶前 15 分鐘鬧鐘（台灣時間）</label>
            <div class="reminder-input-group">
              <input type="datetime-local" id="inputBookingAlarm" value="${escapeHtml(state.reminders.bookingAlarmIso)}" />
              <a href="${gcalAlarmUrl}" target="_blank" rel="noopener noreferrer" class="btn btn-soft-amber" style="padding:6px 10px;font-size:12px;">🔔 加 Google 行事曆</a>
            </div>
          </div>

          <div class="reminder-actions">
            <button type="button" class="btn btn-amber" id="btnDownloadIcs" style="flex:1;">⬇️ 下載 .ics 手機鬧鐘提醒檔</button>
            <button type="button" class="btn ${state.reminders.browserAlertEnabled ? 'btn-sage' : 'btn-ghost'}" id="btnToggleBrowserAlert">
              ${state.reminders.browserAlertEnabled ? '✓ 網頁提醒已開啟' : '🔔 開啟網頁提醒'}
            </button>
          </div>
          <small style="font-size:11.5px;color:var(--ink-500);">提示：若官方 IG 公布確切第 4 梯日期有微調，直接修改上方時間欄位即可即時重新產生行事曆與倒數。</small>
        </div>
      </div>
    </section>
  `;
}

// ==================== 首頁總覽渲染 ====================
function renderOverview() {
  const tripTotal = getTripTaxiTotal();
  const maxDayTaxi = Math.max(1, ...state.days.map((d) => getDayTaxiTotal(d)));

  const doneCount = state.packing.filter((p) => p.checked).length;
  const packPct = state.packing.length ? Math.round((doneCount / state.packing.length) * 100) : 0;
  const packCategories = [...new Set(state.packing.map((p) => p.category))];

  return `
    <section class="hero-banner">
      <div>
        <div class="section-eyebrow">2026.12.30 — 2027.01.04 · 6 DAYS IN SEOUL</div>
        <h1 class="hero-title">首爾冬日跨年慢旅指南</h1>
        <p class="hero-desc">
          每天早上 11:30 從容出發、不趕場的首爾跨年行程。每一頁都配有<strong>點到點互動首爾地圖</strong>、<strong>搭計程車預算試算</strong>、<strong>起終點兩地天氣溫差對照</strong>，以及每日 14:00 &amp; 19:15 <strong>舒適餐廳 2 選 1（支援自訂調整）</strong>。
        </p>
        <div class="hotel-strip">
          <div class="hotel-strip-info">
            <strong>🏠 固定下榻基地：${escapeHtml(HOTEL_BASE.name)}（${escapeHtml(HOTEL_BASE.area)}）</strong>
            <span>${escapeHtml(HOTEL_BASE.address)}</span>
          </div>
          <button type="button" class="btn btn-soft-blue" data-copy-text="${escapeHtml(HOTEL_BASE.address)}" data-copy-msg="已複製飯店韓文地址，可直接給計程車司機看！">
            複製韓文地址
          </button>
          <a href="${buildNaverMapUrl({ ko: HOTEL_BASE.address, name: HOTEL_BASE.name })}" target="_blank" rel="noopener noreferrer" class="btn btn-soft-green">
            Naver Map ↗
          </a>
        </div>
      </div>

      <div class="countdown-box">
        <div class="countdown-label">
          <span>✨ 2027 首爾跨年倒數（韓國時間 KST）</span>
          <span class="tabular" id="kstClockNow">--:--</span>
        </div>
        <div class="countdown-grid tabular">
          <div class="cd-cell"><span class="cd-num" id="cdDays">--</span><span class="cd-unit">天</span></div>
          <div class="cd-cell"><span class="cd-num" id="cdHours">--</span><span class="cd-unit">時</span></div>
          <div class="cd-cell"><span class="cd-num" id="cdMins">--</span><span class="cd-unit">分</span></div>
          <div class="cd-cell"><span class="cd-num" id="cdSecs">--</span><span class="cd-unit">秒</span></div>
        </div>
        <div class="airport-mini-note">
          <span>✈️ <strong>12/30 17:00 抵金浦</strong>｜1/4 返金浦機場</span>
          <strong class="tabular">單趟約 ${formatMoneyCompact(26500)}</strong>
        </div>
      </div>
    </section>

    ${renderHyundaiChristmasCard(false)}

    <section class="overview-grid-2">
      <div class="card section-card">
        <div class="section-header-row">
          <div>
            <div class="section-eyebrow sage">6 天 5 夜悠閒行程總覽</div>
            <h2>點擊任一天查看點到點地圖、天氣與餐廳</h2>
          </div>
          <button type="button" class="btn btn-soft-blue" data-nav="flex-journal">🔄 彈性備案池（${state.flexPool.length}）＆ 感想牆 →</button>
        </div>

        <div class="days-card-grid">
          ${state.days
            .map((day) => {
              const dayFare = getDayTaxiTotal(day);
              const temps = day.legs.flatMap((l) => [l.from.weather.temp, l.to.weather.temp]);
              const minT = temps.length ? Math.min(...temps) : -3;
              const maxT = temps.length ? Math.max(...temps) : 0;
              const selectedRestaurants = (day.meals || [])
                .map((m) => {
                  const chosen = m.options.find((o) => o.id === m.selectedId) || m.options[0];
                  return chosen ? `${m.time} ${chosen.name}` : '';
                })
                .filter(Boolean);

              return `
                <button type="button" class="day-summary-card ${day.date === '12/31' ? 'nye' : ''}" data-nav="${day.id}">
                  <div class="day-card-top">
                    <span class="day-pill ${day.themeColor}">Day ${day.dayNumber} · ${day.date} (${day.weekday})</span>
                    <span class="tabular" style="font-size:12px;color:var(--ink-500);">${minT}°C ~ ${maxT}°C</span>
                  </div>
                  <h3>${escapeHtml(day.title)}</h3>
                  <div class="day-summary-meta">
                    <span>📍 ${day.legs.length} 段移動｜${escapeHtml(day.departNote.split('｜')[0])}</span>
                    <span>🍽️ ${escapeHtml(selectedRestaurants.join(' / ') || '彈性用餐')}</span>
                  </div>
                  <div class="day-summary-footer">
                    <span>當日計程車預估</span>
                    <strong class="tabular">${formatMoneyCompact(dayFare)}</strong>
                  </div>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>

      <div class="card section-card">
        <div class="section-eyebrow">6 日計程車總預算</div>
        <div class="budget-total-big tabular">${formatKrw(tripTotal)}</div>
        <div style="font-size:13px;color:var(--ink-500);margin-top:4px;" class="tabular">約 NT$${krwToTwd(tripTotal).toLocaleString('en-US')}（已含去回程金浦機場計程車）</div>

        <div class="budget-bars">
          ${state.days
            .map((d) => {
              const t = getDayTaxiTotal(d);
              const pct = Math.max(6, Math.round((t / maxDayTaxi) * 100));
              return `
                <div class="budget-bar-row">
                  <div class="budget-bar-head">
                    <span>Day ${d.dayNumber}（${d.date}）</span>
                    <strong class="tabular">${formatKrw(t)}</strong>
                  </div>
                  <div class="budget-bar-track">
                    <div class="budget-bar-fill" style="width:${pct}%"></div>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>

        <div class="rate-row">
          <label for="rateInput">參考匯率（1 TWD = KRW）</label>
          <input type="number" id="rateInput" min="20" max="80" step="0.5" value="${state.settings.krwPerTwd}" />
        </div>
      </div>
    </section>

    <section class="card section-card">
      <div class="section-header-row">
        <div>
          <div class="section-eyebrow sage">冬季首爾保暖與行前準備</div>
          <h2>🧳 跨年行李 Check-list（已完成 ${doneCount} / ${state.packing.length} 項・${packPct}%）</h2>
        </div>
      </div>

      <div class="packing-progress-track">
        <div class="packing-progress-fill" style="width:${packPct}%"></div>
      </div>

      <div class="packing-grid">
        ${packCategories
          .map(
            (cat) => `
          <div class="packing-group">
            <h4>${escapeHtml(cat)}</h4>
            ${state.packing
              .filter((p) => p.category === cat)
              .map(
                (item) => `
              <label class="packing-item ${item.checked ? 'done' : ''}">
                <input type="checkbox" data-pack-id="${item.id}" ${item.checked ? 'checked' : ''} />
                <span>${escapeHtml(item.text)}</span>
              </label>
            `
              )
              .join('')}
          </div>
        `
          )
          .join('')}
      </div>

      <form class="inline-add-form" id="addPackingForm">
        <select name="category" aria-label="行李分類">
          <option value="極寒保暖穿搭">極寒保暖穿搭</option>
          <option value="滑雪與跨年裝備">滑雪與跨年裝備</option>
          <option value="交通預約與 App">交通預約與 App</option>
          <option value="證件與重要確認">證件與重要確認</option>
          <option value="自訂清單">自訂清單</option>
        </select>
        <input type="text" name="text" placeholder="新增行李或行前待辦項目（例如：滑雪鏡、轉接頭）..." required />
        <button type="submit" class="btn btn-soft-green">＋ 加入清單</button>
      </form>
    </section>
  `;
}

// ==================== 每日行程頁渲染 ====================
function renderWeatherCard(leg) {
  if (!leg) {
    return `<div class="card weather-card"><div class="section-eyebrow">起終點兩地天氣</div><p style="font-size:13px;color:var(--ink-500);">請先選擇或新增一段行程。</p></div>`;
  }
  const wFrom = leg.from.weather;
  const wTo = leg.to.weather;
  const delta = wTo.temp - wFrom.temp;
  let deltaClass = 'same';
  let deltaText = '溫差相近';
  if (delta <= -2) {
    deltaClass = 'colder';
    deltaText = `Δ ${delta}°C\n終點較冷`;
  } else if (delta >= 2) {
    deltaClass = 'warmer';
    deltaText = `Δ +${delta}°C\n終點較暖`;
  } else if (delta !== 0) {
    deltaText = `Δ ${delta > 0 ? '+' : ''}${delta}°C\n微幅變化`;
  }

  return `
    <div class="card weather-card">
      <div class="section-eyebrow">點到點兩地天氣對照（跨年冬日微氣候）</div>
      <div class="weather-pair">
        <div class="weather-box">
          <div class="weather-role">起點區域 · ORIGIN</div>
          <div class="weather-loc" title="${escapeHtml(leg.from.name)}">${escapeHtml(leg.from.name)}</div>
          <div class="weather-temp-row">
            ${renderWeatherIcon(wFrom.icon)}
            <div>
              <div class="weather-temp tabular">${wFrom.temp}°C</div>
              <div class="weather-cond">${escapeHtml(wFrom.cond)}</div>
            </div>
          </div>
          <div class="weather-metrics tabular">
            <span>體感溫度：${wFrom.feels}°C</span>
            <span>風速 ${wFrom.wind} km/h · 降雨雪 ${wFrom.precip}%</span>
          </div>
        </div>

        <div class="weather-delta-pill ${deltaClass}">${escapeHtml(deltaText).replace('\n', '<br/>')}</div>

        <div class="weather-box dest">
          <div class="weather-role">終點區域 · DESTINATION</div>
          <div class="weather-loc" title="${escapeHtml(leg.to.name)}">${escapeHtml(leg.to.name)}</div>
          <div class="weather-temp-row">
            ${renderWeatherIcon(wTo.icon)}
            <div>
              <div class="weather-temp tabular">${wTo.temp}°C</div>
              <div class="weather-cond">${escapeHtml(wTo.cond)}</div>
            </div>
          </div>
          <div class="weather-metrics tabular">
            <span>體感溫度：${wTo.feels}°C</span>
            <span>風速 ${wTo.wind} km/h · 降雨雪 ${wTo.precip}%</span>
          </div>
        </div>
      </div>

      <div class="clothing-tip">
        <strong>🧣 移動穿搭提醒：</strong>${escapeHtml(leg.clothingTip || '冬日首爾室內外溫差大，建議洋蔥式穿搭。')}
      </div>
    </div>
  `;
}

function renderTaxiCard(day, leg) {
  const dayTotal = getDayTaxiTotal(day);
  const tripTotal = getTripTaxiTotal();

  if (!leg) {
    return `<div class="card taxi-card"><div class="section-eyebrow">搭計程車預算</div><p style="font-size:13px;color:var(--ink-500);">今日尚無計程車路段。</p></div>`;
  }

  const legFare = Number(leg.fareKrw) || 0;
  const pctOfTrip = tripTotal > 0 ? Math.round((dayTotal / tripTotal) * 100) : 0;

  return `
    <div class="card taxi-card">
      <div class="taxi-top">
        <div>
          <div class="section-eyebrow sage">前往搭計程車預算（選中路段）</div>
          <div class="taxi-price-main tabular">${legFare === 0 ? '一日遊專車（₩0）' : formatMoney(legFare)}</div>
          <div class="taxi-price-sub tabular">
            ${legFare === 0 ? '已包含於滑雪草莓團費內' : `距離約 ${leg.distanceKm} km · 車程約 ${leg.durationMin} 分鐘`}
          </div>
        </div>
        <span class="leg-fare-chip ${legFare === 0 ? 'shuttle' : leg.fareType.includes('加成') ? 'surcharge' : ''}">
          ${escapeHtml(leg.fareType)}
        </span>
      </div>

      <div class="taxi-breakdown">
        <strong>費率明細：</strong>${escapeHtml(leg.fareBreakdown || `約 ${leg.distanceKm} km / ${leg.durationMin} 分鐘`)}
      </div>

      <div class="taxi-day-compare tabular">
        <span>當日計程車合計：<strong>${formatMoneyCompact(dayTotal)}</strong></span>
        <span>佔 6 日總車資 ${pctOfTrip}%</span>
      </div>
    </div>
  `;
}

function renderMealsSection(day) {
  const meals = day.meals || [];
  const statusOptions = ['未訂位', '建議提前訂位', '跨年夜必先訂位', '建議確認元旦營業', '視團方安排', '依班機彈性', '已訂位完成 ✓', '現場候位'];

  return `
    <div class="meals-section">
      <div class="section-header-row" style="margin-bottom:4px;">
        <div>
          <div class="section-eyebrow amber">行程周邊舒適美食（可自由調整／新增）</div>
          <h2 style="font-size:18px;">🍽️ 當日用餐推薦與偏好設定</h2>
        </div>
        <button type="button" class="btn btn-soft-amber" data-add-meal="${day.id}" style="padding:6px 11px;font-size:12px;">＋ 新增一餐時段</button>
      </div>

      ${meals
        .map((meal) => {
          const isBooked = meal.bookingStatus.includes('已訂位');
          return `
            <div class="card meal-block">
              <div class="meal-header">
                <div>
                  <div class="meal-title-row">
                    <input type="time" class="meal-time-input tabular" value="${escapeHtml(meal.time)}" data-meal-time="${day.id}::${meal.id}" aria-label="修改用餐時間" />
                    <h3>${escapeHtml(meal.slotLabel)}</h3>
                    <span class="mini-tag">${escapeHtml(meal.area)}</span>
                  </div>
                </div>
                <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                  <select class="booking-status-select ${isBooked ? 'booked' : ''}" data-meal-status="${day.id}::${meal.id}" aria-label="修改訂位狀態">
                    ${statusOptions
                      .map((st) => `<option value="${st}" ${meal.bookingStatus === st ? 'selected' : ''}>${st}</option>`)
                      .join('')}
                  </select>
                  <button type="button" class="btn btn-soft-green" style="padding:5px 10px;font-size:12px;" data-open-rest-modal="add" data-day-id="${day.id}" data-meal-id="${meal.id}">
                    ＋ 新增候選餐廳
                  </button>
                </div>
              </div>

              <p class="meal-note">${escapeHtml(meal.note)}</p>

              <div class="restaurant-grid">
                ${meal.options
                  .map((opt, idx) => {
                    const isSelected = opt.id === meal.selectedId;
                    const letter = String.fromCharCode(65 + idx);
                    const naverRestUrl = buildNaverMapUrl({ ko: opt.koName || opt.name, name: opt.name });
                    return `
                      <article class="rest-card ${isSelected ? 'selected' : ''}">
                        <div class="rest-top">
                          <span class="cuisine-badge cuisine-${escapeHtml(opt.cuisine)}">選項 ${letter} · ${escapeHtml(opt.cuisine)}</span>
                          <button type="button" class="rest-pick-btn" data-select-rest="${day.id}::${meal.id}::${opt.id}">
                            ${isSelected ? '✓ 已選這家' : '選這家'}
                          </button>
                        </div>

                        <h4 class="rest-name">${escapeHtml(opt.name)} <span style="font-size:12px;font-weight:600;color:var(--amber-600);">${escapeHtml(opt.rating || '')}</span></h4>

                        ${
                          opt.koName
                            ? `
                          <div class="rest-ko-row">
                            <span>${escapeHtml(opt.koName)}</span>
                            <button type="button" class="rest-copy-ko" data-copy-text="${escapeHtml(opt.koName)}" data-copy-msg="已複製韓文店名：${escapeHtml(opt.koName)}">複製韓文</button>
                          </div>
                        `
                            : ''
                        }

                        <p class="rest-desc">${escapeHtml(opt.comfort)}</p>
                        <div class="rest-sig"><strong>必點：</strong>${escapeHtml(opt.signature)}</div>
                        <div style="font-size:11.5px;color:var(--ink-500);">
                          💰 ${escapeHtml(opt.priceRange || '依現場菜單')} ｜ 📌 ${escapeHtml(opt.bookingNote || '無特別備註')}
                        </div>

                        <div class="rest-footer">
                          <a href="${naverRestUrl}" target="_blank" rel="noopener noreferrer" style="color:var(--sky-600);font-weight:600;">Naver Map ↗</a>
                          <div class="rest-footer-actions">
                            <button type="button" class="btn-ghost-sm" data-open-rest-modal="edit" data-day-id="${day.id}" data-meal-id="${meal.id}" data-option-id="${opt.id}">✏️ 調整餐廳</button>
                          </div>
                        </div>
                      </article>
                    `;
                  })
                  .join('')}
              </div>
            </div>
          `;
        })
        .join('')}
    </div>
  `;
}

function renderDayView(day) {
  const legs = day.legs || [];
  let activeIdx = state.activeLegByDay[day.id] || 0;
  if (activeIdx >= legs.length) activeIdx = Math.max(0, legs.length - 1);
  state.activeLegByDay[day.id] = activeIdx;

  const activeLeg = legs[activeIdx] || null;
  const zoomLevel = state.mapZoomByDay[day.id] || 1;
  const dayFare = getDayTaxiTotal(day);
  const otherDays = state.days.filter((d) => d.id !== day.id);

  return `
    <section class="card day-hero ${day.date === '12/31' ? 'nye' : ''}">
      <div class="day-hero-left">
        <div class="section-eyebrow ${day.themeColor === 'champagne' ? 'amber' : day.themeColor === 'sage' ? 'sage' : ''}">
          DAY ${day.dayNumber} · ${escapeHtml(day.fullDate)}
        </div>
        <h1>${escapeHtml(day.title)}</h1>
        <p class="day-hero-sub">${escapeHtml(day.subtitle)}</p>
        <span class="depart-pill">🕒 ${escapeHtml(day.departNote)}</span>
      </div>

      <div class="day-hero-right">
        <div class="day-budget-badge tabular">
          <small>當日計程車預估總計</small>
          <strong>${formatMoney(dayFare)}</strong>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary" data-open-leg-modal="add" data-day-id="${day.id}">＋ 新增景點／路段</button>
          <button type="button" class="btn btn-soft-green" data-nav="flex-journal">從備案池挑點</button>
        </div>
      </div>
    </section>

    ${day.showHyundaiCard ? renderHyundaiChristmasCard(true) : ''}

    <div class="day-layout">
      <div>
        <div class="section-header-row" style="margin-bottom:10px;">
          <div>
            <div class="section-eyebrow">點到點移動時間軸（點擊切換地圖與天氣）</div>
            <h2 style="font-size:18px;">🚕 今日路線與行程安排</h2>
          </div>
          <span style="font-size:12px;color:var(--ink-500);">共 ${legs.length} 段移動</span>
        </div>

        <div class="timeline-stack">
          ${
            legs.length === 0
              ? `
            <div class="card" style="padding:22px;text-align:center;color:var(--ink-500);">
              這天目前沒有安排路段，可以點擊右上角「＋ 新增景點／路段」或從備案池移入！
            </div>
          `
              : legs
                  .map((leg, idx) => {
                    const isActive = idx === activeIdx;
                    const isShuttle = Number(leg.fareKrw) === 0;
                    return `
                  <article class="leg-card ${isActive ? 'active' : ''}" data-select-leg="${day.id}::${idx}">
                    <div class="leg-card-top">
                      <div class="leg-time-badge tabular">
                        <span class="leg-num-dot">${idx + 1}</span>
                        <span>${escapeHtml(leg.time)}</span>
                        <span style="color:var(--ink-500);font-weight:500;">· ${escapeHtml(leg.title)}</span>
                      </div>
                      <span class="leg-fare-chip tabular ${isShuttle ? 'shuttle' : leg.fareType.includes('加成') ? 'surcharge' : ''}">
                        ${isShuttle ? '🚌 專車接送' : `🚕 ${formatMoneyCompact(leg.fareKrw)}`}
                      </span>
                    </div>

                    <div class="leg-route-line">
                      <span>${escapeHtml(leg.from.name)}</span>
                      <span class="route-arrow">→</span>
                      <span>${escapeHtml(leg.to.name)}</span>
                    </div>

                    <p class="leg-activity">${escapeHtml(leg.activity)}</p>

                    <div class="leg-meta-row">
                      <span class="tabular">
                        📏 ${leg.distanceKm} km · 約 ${leg.durationMin} 分 ｜ 🌡️ ${leg.from.weather.temp}°C → ${leg.to.weather.temp}°C
                      </span>

                      <div class="leg-card-actions" data-stop-propagation="true">
                        <button type="button" class="btn-ghost-sm" data-open-leg-modal="edit" data-day-id="${day.id}" data-leg-id="${leg.id}">✏️ 編輯</button>
                        <button type="button" class="btn-ghost-sm" data-move-to-flex="${day.id}::${leg.id}" title="當天沒去到？先收進備案池">📦 移至備案</button>
                        <select class="move-day-select" data-move-leg-day="${day.id}::${leg.id}" aria-label="將此路段移至其他天">
                          <option value="">📅 挪到...</option>
                          ${otherDays.map((od) => `<option value="${od.id}">移到 Day ${od.dayNumber} (${od.date})</option>`).join('')}
                        </select>
                      </div>
                    </div>
                  </article>
                `;
                  })
                  .join('')
          }
        </div>

        ${renderMealsSection(day)}
      </div>

      <aside class="day-right-sticky">
        ${renderPointToPointMap(day, activeIdx, zoomLevel)}
        ${renderTaxiCard(day, activeLeg)}
        ${renderWeatherCard(activeLeg)}
      </aside>
    </div>
  `;
}

// ==================== 彈性備案與旅伴感想頁 ====================
function renderFlexAndJournalView() {
  return `
    <section class="card day-hero" style="margin-bottom:20px;">
      <div class="day-hero-left">
        <div class="section-eyebrow sage">FLEXIBLE SCHEDULE &amp; TRIP MEMORIES</div>
        <h1>🔄 彈性備案挪動池 ＆ ✍️ 旅伴感想留言板</h1>
        <p class="day-hero-sub">當天沒去到的景點可以一鍵收回備案池或改挪到別天；走完行程也記得在右側寫下大家的跨年感想與遺珠清單！</p>
      </div>
      <div class="day-hero-right">
        <button type="button" class="btn btn-primary" id="btnCopySummaryTop">📋 一鍵複製完整行程＆回憶摘要</button>
      </div>
    </section>

    <div class="flex-journal-grid">
      <section class="card section-card">
        <div class="section-header-row">
          <div>
            <div class="section-eyebrow">若當天沒去到或有空檔可隨時挪動</div>
            <h2>📦 彈性備案口袋名單（${state.flexPool.length}）</h2>
          </div>
        </div>

        <div class="flex-list">
          ${
            state.flexPool.length === 0
              ? `<p style="font-size:13px;color:var(--ink-500);">備案池目前是空的！可以從下方新增想去的口袋名單，或在每日行程中按「📦 移至備案」。</p>`
              : state.flexPool
                  .map((item) => {
                    const isCustom = item.district === CUSTOM_DISTRICT_OPTION.id && isValidLatLng(Number(item.customLat), Number(item.customLng));
                    const distLabel = isCustom
                      ? `自定義座標 (${Number(item.customLat).toFixed(4)}, ${Number(item.customLng).toFixed(4)})`
                      : getDistrictById(item.district).label;
                    return `
                  <article class="flex-item">
                    <div class="flex-item-top">
                      <div>
                        <h4>${escapeHtml(item.title)}</h4>
                        <div style="font-size:12px;color:var(--ink-500);margin-top:2px;">
                          📍 ${escapeHtml(distLabel)} ｜ 🚕 從飯店約 ${formatMoneyCompact(item.estimatedFareFromHotel)}（${item.estimatedMin} 分）
                        </div>
                      </div>
                      <button type="button" class="icon-btn" data-delete-flex="${item.id}" title="移除備案">✕</button>
                    </div>

                    <p style="margin:0;font-size:13px;color:var(--ink-700);">${escapeHtml(item.note)}</p>

                    <div class="flex-controls">
                      <div class="flex-tags">
                        ${(item.tags || []).map((tg) => `<span class="mini-tag">${escapeHtml(tg)}</span>`).join('')}
                      </div>
                      <div style="display:flex;gap:6px;align-items:center;">
                        <select class="move-day-select" id="flexTarget-${item.id}" aria-label="選擇要排入的天數">
                          ${state.days.map((d) => `<option value="${d.id}">排入 Day ${d.dayNumber} (${d.date})</option>`).join('')}
                        </select>
                        <button type="button" class="btn btn-soft-green" style="padding:5px 10px;font-size:12px;" data-promote-flex="${item.id}">排入行程</button>
                      </div>
                    </div>
                  </article>
                `;
                  })
                  .join('')
          }
        </div>

        <form id="addFlexForm" style="border-top:1px solid var(--border);padding-top:14px;display:flex;flex-direction:column;gap:9px;">
          <div style="font-size:13px;font-weight:700;color:var(--ink-900);">＋ 新增彈性備案景點</div>
          <div class="form-row-2">
            <input type="text" name="title" placeholder="景點名稱（例如：清溪川夜景咖啡）" required style="padding:8px 10px;border-radius:9px;border:1px solid var(--border-strong);font-size:13px;" />
            <select name="district" id="flexDistrictSelect" style="padding:8px 10px;border-radius:9px;border:1px solid var(--border-strong);font-size:13px;background:#fff;">
              ${buildDistrictSelectOptionsHtml()}
            </select>
          </div>
          <div class="custom-coord-box" id="flexCustomCoordBox" hidden>
            <div class="custom-coord-head">
              <strong>📍 自定義備案座標識別</strong>
              <span>貼上 Google / Naver 座標自動計算車資與地圖位置</span>
            </div>
            <input type="text" name="flexCoordQuick" placeholder="快速貼上座標，例如：37.5636, 126.9827" autocomplete="off" style="padding:7px 9px;border-radius:8px;border:1px solid var(--border-strong);font-size:12.5px;background:#fff;" />
            <div class="form-row-2">
              <input type="number" name="flexLat" step="any" min="-90" max="90" placeholder="緯度 Lat（例如 37.5636）" style="padding:7px 9px;border-radius:8px;border:1px solid var(--border-strong);font-size:12.5px;background:#fff;" />
              <input type="number" name="flexLng" step="any" min="-180" max="180" placeholder="經度 Lng（例如 126.9827）" style="padding:7px 9px;border-radius:8px;border:1px solid var(--border-strong);font-size:12.5px;background:#fff;" />
            </div>
            <div class="coord-status" id="flexCoordStatus">請輸入緯度與經度，排入行程後將精準標記於點到點地圖。</div>
          </div>
          <input type="text" name="note" placeholder="想去的原因、順路餐廳或備註..." style="padding:8px 10px;border-radius:9px;border:1px solid var(--border-strong);font-size:13px;" />
          <div>
            <button type="submit" class="btn btn-soft-blue">＋ 加入備案池</button>
          </div>
        </form>
      </section>

      <section class="card section-card">
        <div class="section-header-row">
          <div>
            <div class="section-eyebrow amber">寫下這趟跨年的心情與遺珠</div>
            <h2>✍️ 旅伴旅遊感想＆回憶牆</h2>
          </div>
          <span style="font-size:11.5px;color:var(--sage-600);font-weight:600;">● 自動存於瀏覽器</span>
        </div>

        <label class="field" style="margin-bottom:4px;">
          <span>旅程總心得＆下次再訪備忘錄</span>
          <textarea id="journalSummaryInput" class="journal-textarea" placeholder="寫下這次首爾跨年的整體感想、哪些地方沒去到下次補齊...">${escapeHtml(state.journal.summaryNote)}</textarea>
        </label>

        <div style="font-size:13px;font-weight:700;margin-bottom:8px;">旅伴簽名留言（${state.journal.entries.length} 則）</div>
        <div class="journal-entries">
          ${state.journal.entries
            .map(
              (entry) => `
            <article class="journal-entry-card">
              <div class="journal-entry-head">
                <div style="display:flex;align-items:center;gap:6px;">
                  <strong style="color:var(--ink-900);">${escapeHtml(entry.author)}</strong>
                  <span class="mini-tag">${escapeHtml(entry.tag)}</span>
                  <span style="color:var(--ink-400);">${escapeHtml(entry.date)}</span>
                </div>
                <button type="button" class="btn-ghost-sm" style="padding:2px 6px;font-size:11px;" data-delete-journal="${entry.id}">刪除</button>
              </div>
              <p>${escapeHtml(entry.text)}</p>
            </article>
          `
            )
            .join('')}
        </div>

        <form id="addJournalForm" style="border-top:1px solid var(--border);padding-top:14px;display:flex;flex-direction:column;gap:9px;">
          <div style="font-size:13px;font-weight:700;color:var(--ink-900);">＋ 留下一則旅伴感想</div>
          <div class="form-row-2">
            <input type="text" name="author" placeholder="你的名字／暱稱" required style="padding:8px 10px;border-radius:9px;border:1px solid var(--border-strong);font-size:13px;" />
            <select name="tag" style="padding:8px 10px;border-radius:9px;border:1px solid var(--border-strong);font-size:13px;background:#fff;">
              <option value="最愛美食">🍽️ 最愛美食</option>
              <option value="最美夜景">✨ 最美夜景</option>
              <option value="滑雪趣事">⛷️ 滑雪趣事</option>
              <option value="聖誕市集">🎄 聖誕市集</option>
              <option value="下次必去">📌 下次必去</option>
              <option value="跨年回憶">🎆 跨年回憶</option>
            </select>
          </div>
          <textarea name="text" rows="2" placeholder="寫下今天最難忘的瞬間、覺得超好吃的菜，或想跟大家說的話..." required style="padding:8px 10px;border-radius:9px;border:1px solid var(--border-strong);font-size:13px;resize:vertical;"></textarea>
          <div>
            <button type="submit" class="btn btn-sage">✍️ 張貼感想</button>
          </div>
        </form>
      </section>
    </div>
  `;
}

// ==================== 主渲染函數 ====================
function renderApp() {
  renderNav();
  const root = document.getElementById('appRoot');
  if (!root) return;

  if (state.activeTab === 'overview') {
    root.innerHTML = renderOverview();
  } else if (state.activeTab === 'flex-journal') {
    root.innerHTML = renderFlexAndJournalView();
  } else {
    const day = state.days.find((d) => d.id === state.activeTab) || state.days[0];
    root.innerHTML = renderDayView(day);
  }

  updateLiveCountdowns();
}

// ==================== 即時倒數計時 ====================
function updateLiveCountdowns() {
  const now = new Date();

  const kstEl = document.getElementById('kstClockNow');
  if (kstEl) {
    try {
      kstEl.textContent = `KST ${now.toLocaleTimeString('zh-TW', {
        timeZone: 'Asia/Seoul',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      })}`;
    } catch {
      kstEl.textContent = 'KST UTC+9';
    }
  }

  const nyeTarget = new Date('2027-01-01T00:00:00+09:00');
  const diffNye = Math.max(0, nyeTarget.getTime() - now.getTime());
  const dDays = document.getElementById('cdDays');
  if (dDays) {
    const days = Math.floor(diffNye / 86400000);
    const hours = Math.floor((diffNye % 86400000) / 3600000);
    const mins = Math.floor((diffNye % 3600000) / 60000);
    const secs = Math.floor((diffNye % 60000) / 1000);
    dDays.textContent = String(days).padStart(2, '0');
    document.getElementById('cdHours').textContent = String(hours).padStart(2, '0');
    document.getElementById('cdMins').textContent = String(mins).padStart(2, '0');
    document.getElementById('cdSecs').textContent = String(secs).padStart(2, '0');
  }

  const hyundaiCd = document.getElementById('hyundaiCountdownText');
  if (hyundaiCd) {
    const target = parseTaiwanLocalToDate(state.reminders.bookingAlarmIso);
    const diff = target.getTime() - now.getTime();
    if (diff <= 0) {
      hyundaiCd.textContent = '已到設定提醒時間！快打開連結搶票！';
    } else {
      const dd = Math.floor(diff / 86400000);
      const hh = Math.floor((diff % 86400000) / 3600000);
      const mm = Math.floor((diff % 3600000) / 60000);
      const ss = Math.floor((diff % 60000) / 1000);
      hyundaiCd.textContent = `${dd} 天 ${String(hh).padStart(2, '0')} 時 ${String(mm).padStart(2, '0')} 分 ${String(ss).padStart(2, '0')} 秒`;
    }
  }
}

// ==================== Modal 管理 ====================
function populateDistrictSelects() {
  const opts = buildDistrictSelectOptionsHtml();
  const s1 = document.getElementById('legFromDistrict');
  const s2 = document.getElementById('legToDistrict');
  if (s1) s1.innerHTML = opts;
  if (s2) s2.innerHTML = opts;
}

function updateCoordStatus(prefix) {
  const isFlex = prefix === 'flex';
  const form = document.getElementById(isFlex ? 'addFlexForm' : 'legForm');
  const statusEl = document.getElementById(`${prefix}CoordStatus`);
  if (!form || !statusEl) return;

  const latStr = form.elements[`${prefix}Lat`]?.value?.trim() || '';
  const lngStr = form.elements[`${prefix}Lng`]?.value?.trim() || '';
  statusEl.classList.remove('valid', 'invalid');

  if (!latStr && !lngStr) {
    statusEl.textContent = isFlex
      ? '請輸入緯度與經度，排入行程後將精準標記於點到點地圖。'
      : '請輸入緯度與經度，系統將自動識別位置並投影於地圖上。';
    return;
  }

  const lat = Number(latStr);
  const lng = Number(lngStr);
  if (!latStr || !lngStr || !isValidLatLng(lat, lng)) {
    statusEl.classList.add('invalid');
    statusEl.textContent = '⚠️ 請同時填寫正確的緯度（如 37.5636）與經度（如 126.9827）。';
    return;
  }

  const info = describeCustomCoords(lat, lng);
  statusEl.classList.add(info.valid ? 'valid' : 'invalid');
  statusEl.textContent = info.message;
}

function syncCustomCoordBox(prefix) {
  const isFlex = prefix === 'flex';
  const form = document.getElementById(isFlex ? 'addFlexForm' : 'legForm');
  const box = document.getElementById(`${prefix}CustomCoordBox`);
  if (!form || !box) return;

  const selectName = isFlex ? 'district' : `${prefix}District`;
  const isCustom = form.elements[selectName]?.value === CUSTOM_DISTRICT_OPTION.id;
  box.hidden = !isCustom;

  const latInput = form.elements[`${prefix}Lat`];
  const lngInput = form.elements[`${prefix}Lng`];
  if (latInput) latInput.required = isCustom;
  if (lngInput) lngInput.required = isCustom;

  if (isCustom) {
    updateCoordStatus(prefix);
  }
}

function handleCoordQuickInput(prefix, rawValue) {
  const isFlex = prefix === 'flex';
  const form = document.getElementById(isFlex ? 'addFlexForm' : 'legForm');
  if (!form) return;
  const parsed = parseCoordinateText(rawValue);
  if (parsed) {
    form.elements[`${prefix}Lat`].value = Number(parsed.lat.toFixed(6));
    form.elements[`${prefix}Lng`].value = Number(parsed.lng.toFixed(6));
  }
  updateCoordStatus(prefix);
}

function resolveLegEndpoint(form, prefix, fallbackName) {
  const distId = form.elements[`${prefix}District`].value;
  const name = form.elements[`${prefix}Name`].value.trim() || fallbackName;
  if (distId === CUSTOM_DISTRICT_OPTION.id) {
    const quickRaw = form.elements[`${prefix}CoordQuick`]?.value?.trim() || '';
    let latStr = form.elements[`${prefix}Lat`]?.value?.trim() || '';
    let lngStr = form.elements[`${prefix}Lng`]?.value?.trim() || '';
    if ((!latStr || !lngStr) && quickRaw) {
      const parsed = parseCoordinateText(quickRaw);
      if (parsed) {
        latStr = String(parsed.lat);
        lngStr = String(parsed.lng);
      }
    }
    const lat = Number(latStr);
    const lng = Number(lngStr);
    if (!latStr || !lngStr || !isValidLatLng(lat, lng)) {
      return { error: `請為「${prefix === 'from' ? '起點' : '終點'}」輸入正確的自定義緯度與經度（例如：37.5636, 126.9827）` };
    }
    const { district: nearest } = findNearestDistrict(lat, lng);
    return {
      endpoint: {
        name,
        ko: name,
        district: CUSTOM_DISTRICT_OPTION.id,
        lat: Number(lat.toFixed(6)),
        lng: Number(lng.toFixed(6)),
        weather: {
          temp: nearest.temp,
          feels: nearest.feels,
          cond: nearest.cond,
          wind: nearest.wind,
          precip: nearest.precip,
          icon: nearest.icon
        }
      }
    };
  }

  const dist = getDistrictById(distId);
  return {
    endpoint: {
      name,
      ko: dist.ko,
      district: dist.id,
      lat: dist.lat,
      lng: dist.lng,
      weather: {
        temp: dist.temp,
        feels: dist.feels,
        cond: dist.cond,
        wind: dist.wind,
        precip: dist.precip,
        icon: dist.icon
      }
    }
  };
}

function estimateRouteInLegForm() {
  const form = document.getElementById('legForm');
  if (!form) return;
  const fromRes = resolveLegEndpoint(form, 'from', '起點');
  if (fromRes.error) {
    showToast(fromRes.error);
    return;
  }
  const toRes = resolveLegEndpoint(form, 'to', '終點');
  if (toRes.error) {
    showToast(toRes.error);
    return;
  }
  const est = estimateSeoulTaxiFromCoords(
    fromRes.endpoint.lat,
    fromRes.endpoint.lng,
    toRes.endpoint.lat,
    toRes.endpoint.lng,
    form.elements.fareType.value
  );
  form.elements.distanceKm.value = est.distanceKm;
  form.elements.durationMin.value = est.durationMin;
  form.elements.fareKrw.value = est.fareKrw;
  showToast(`已依座標估算：約 ${est.distanceKm} km・${est.durationMin} 分・${formatMoneyCompact(est.fareKrw)}`);
}

function openLegModal(mode, dayId, legId = null) {
  const backdrop = document.getElementById('legModalBackdrop');
  const form = document.getElementById('legForm');
  const titleEl = document.getElementById('legModalTitle');
  const delBtn = document.getElementById('btnDeleteLeg');
  const day = state.days.find((d) => d.id === dayId);
  if (!day || !backdrop || !form) return;

  if (!document.getElementById('legFromDistrict')?.options.length) {
    populateDistrictSelects();
  }

  form.reset();
  form.elements.dayId.value = dayId;

  if (mode === 'edit' && legId) {
    const leg = day.legs.find((l) => l.id === legId);
    if (!leg) return;
    titleEl.textContent = `編輯 Day ${day.dayNumber} 點到點路段`;
    delBtn.hidden = false;
    form.elements.legId.value = leg.id;
    form.elements.time.value = leg.time;
    form.elements.fareType.value = leg.fareType;
    form.elements.title.value = leg.title;
    form.elements.fromName.value = leg.from.name;
    form.elements.fromDistrict.value = leg.from.district || 'sogong';
    if (leg.from.district === CUSTOM_DISTRICT_OPTION.id && isValidLatLng(leg.from.lat, leg.from.lng)) {
      form.elements.fromLat.value = leg.from.lat;
      form.elements.fromLng.value = leg.from.lng;
      form.elements.fromCoordQuick.value = `${leg.from.lat}, ${leg.from.lng}`;
    }
    form.elements.toName.value = leg.to.name;
    form.elements.toDistrict.value = leg.to.district || 'sogong';
    if (leg.to.district === CUSTOM_DISTRICT_OPTION.id && isValidLatLng(leg.to.lat, leg.to.lng)) {
      form.elements.toLat.value = leg.to.lat;
      form.elements.toLng.value = leg.to.lng;
      form.elements.toCoordQuick.value = `${leg.to.lat}, ${leg.to.lng}`;
    }
    form.elements.fareKrw.value = leg.fareKrw;
    form.elements.distanceKm.value = leg.distanceKm;
    form.elements.durationMin.value = leg.durationMin;
    form.elements.activity.value = leg.activity || '';
    form.elements.clothingTip.value = leg.clothingTip || '';
  } else {
    titleEl.textContent = `新增 Day ${day.dayNumber} 景點／計程車路段`;
    delBtn.hidden = true;
    form.elements.legId.value = '';
    const lastLeg = day.legs[day.legs.length - 1];
    form.elements.time.value = '15:30';
    form.elements.fareType.value = '日間標準';
    form.elements.fromName.value = lastLeg ? lastLeg.to.name : HOTEL_BASE.name;
    form.elements.fromDistrict.value = lastLeg ? (lastLeg.to.district || 'sogong') : 'sogong';
    if (lastLeg?.to?.district === CUSTOM_DISTRICT_OPTION.id && isValidLatLng(lastLeg.to.lat, lastLeg.to.lng)) {
      form.elements.fromLat.value = lastLeg.to.lat;
      form.elements.fromLng.value = lastLeg.to.lng;
      form.elements.fromCoordQuick.value = `${lastLeg.to.lat}, ${lastLeg.to.lng}`;
    }
    form.elements.toName.value = '';
    form.elements.toDistrict.value = 'seongsu';
    form.elements.fareKrw.value = 9500;
    form.elements.distanceKm.value = 5.5;
    form.elements.durationMin.value = 18;
  }

  syncCustomCoordBox('from');
  syncCustomCoordBox('to');
  backdrop.hidden = false;
}

function openRestaurantModal(mode, dayId, mealId, optionId = null) {
  const backdrop = document.getElementById('restaurantModalBackdrop');
  const form = document.getElementById('restaurantForm');
  const titleEl = document.getElementById('restaurantModalTitle');
  const delBtn = document.getElementById('btnDeleteRestaurant');
  const day = state.days.find((d) => d.id === dayId);
  const meal = day?.meals?.find((m) => m.id === mealId);
  if (!meal || !backdrop || !form) return;

  form.reset();
  form.elements.dayId.value = dayId;
  form.elements.mealId.value = mealId;

  if (mode === 'edit' && optionId) {
    const opt = meal.options.find((o) => o.id === optionId);
    if (!opt) return;
    titleEl.textContent = `調整餐廳：${opt.name}`;
    delBtn.hidden = meal.options.length <= 1;
    form.elements.optionId.value = opt.id;
    form.elements.name.value = opt.name || '';
    form.elements.koName.value = opt.koName || '';
    form.elements.cuisine.value = opt.cuisine || '韓食';
    form.elements.rating.value = opt.rating || '';
    form.elements.priceRange.value = opt.priceRange || '';
    form.elements.comfort.value = opt.comfort || '';
    form.elements.signature.value = opt.signature || '';
    form.elements.bookingNote.value = opt.bookingNote || '';
  } else {
    titleEl.textContent = `新增候選餐廳（${meal.slotLabel}）`;
    delBtn.hidden = true;
    form.elements.optionId.value = '';
    form.elements.cuisine.value = '韓食';
    form.elements.rating.value = '4.5★';
    form.elements.priceRange.value = '₩30,000–45,000 / 人';
  }

  backdrop.hidden = false;
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.hidden = true;
}

// ==================== 匯出 LINE 友善行程與感想摘要 ====================
function copyCompleteSummary() {
  const totalKrw = getTripTaxiTotal();
  const lines = [
    '❄️ SEOUL 2026/12/30→2027/01/04 首爾跨年 6 天 5 夜最終行程＆回憶摘要',
    `🏠 下榻基地：${HOTEL_BASE.name}（${HOTEL_BASE.address}）`,
    `🚕 6 日計程車預估總預算：${formatKrw(totalKrw)}（約 NT$${krwToTwd(totalKrw).toLocaleString('en-US')}）`,
    ''
  ];

  state.days.forEach((d) => {
    lines.push(`【Day ${d.dayNumber} · ${d.fullDate}】${d.title}`);
    d.legs.forEach((l) => {
      lines.push(`  • ${l.time} ${l.from.name} → ${l.to.name}（${l.fareKrw === 0 ? '專車' : formatKrw(l.fareKrw)}）`);
    });
    (d.meals || []).forEach((m) => {
      const chosen = m.options.find((o) => o.id === m.selectedId) || m.options[0];
      if (chosen) {
        lines.push(`  🍽️ ${m.time} ${m.slotLabel}：${chosen.name}（${chosen.cuisine}｜${m.bookingStatus}）`);
      }
    });
    lines.push('');
  });

  if (state.flexPool.length) {
    lines.push('📦 彈性備案／未去清單：');
    state.flexPool.forEach((f) => lines.push(`  - ${f.title}`));
    lines.push('');
  }

  lines.push('✍️ 旅程總心得：');
  lines.push(state.journal.summaryNote || '（尚未填寫）');
  if (state.journal.entries.length) {
    lines.push('');
    lines.push('💬 旅伴留言：');
    state.journal.entries.forEach((e) => {
      lines.push(`  • [${e.tag}] ${e.author}（${e.date}）：${e.text}`);
    });
  }

  copyText(lines.join('\n'), '已複製完整行程、選定餐廳與旅遊感想摘要，可直接貼到 LINE！');
}

// ==================== 全域事件綁定 ====================
function bindEvents() {
  document.addEventListener('click', (e) => {
    const target = e.target;

    const copyBtn = target.closest('[data-copy-text]');
    if (copyBtn) {
      e.stopPropagation();
      copyText(copyBtn.dataset.copyText, copyBtn.dataset.copyMsg || '已複製');
      return;
    }

    if (target.closest('#btnOpenSyncModal') || target.closest('#btnOpenSyncFooter') || target.closest('#btnOpenSyncFromGate')) {
      openDriveSyncModal();
      return;
    }

    if (target.closest('#btnLockDevice')) {
      lockDeviceWithReason('已登出並清除此裝置快取，重新輸入通行碼即可進入。');
      showToast('已鎖定此裝置');
      return;
    }

    if (target.closest('#btnCopyAppsScript')) {
      copyText(APPS_SCRIPT_CODE, '已複製新版私密通行碼程式碼（請記得修改 ALLOWED_PASSCODES）！');
      return;
    }

    if (target.closest('#btnPullFromDrive')) {
      if (!syncMeta.syncUrl) {
        showToast('請先貼上 Google Apps Script 同步網址並按「儲存並驗證連線」');
        return;
      }
      pullFromDrive({ silent: false });
      return;
    }

    if (target.closest('#btnPushToDrive')) {
      if (!syncMeta.syncUrl) {
        showToast('請先貼上 Google Apps Script 同步網址並按「儲存並驗證連線」');
        return;
      }
      pushToDrive({ force: false, silent: false });
      return;
    }

    if (target.closest('#btnResolvePull')) {
      pullFromDrive({ silent: false });
      return;
    }

    if (target.closest('#btnResolveForcePush')) {
      pushToDrive({ force: true, silent: false });
      return;
    }

    if (target.closest('#btnCopySyncShareLink')) {
      const shareBase = `${window.location.origin}${window.location.pathname}`;
      copyText(shareBase, '已複製網站網址！請另外私訊告知旅伴「核准通行碼」（網址不含密碼更安全）');
      return;
    }

    if (target.closest('#btnExportJson')) {
      exportStateJson();
      return;
    }

    const navBtn = target.closest('[data-nav]');
    if (navBtn) {
      state.activeTab = navBtn.dataset.nav;
      saveState({ skipCloudPush: true });
      renderApp();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    const closeBtn = target.closest('[data-close-modal]');
    if (closeBtn) {
      closeModal(closeBtn.dataset.closeModal);
      return;
    }
    if (target.classList.contains('modal-backdrop')) {
      target.hidden = true;
      return;
    }

    const zoomBtn = target.closest('[data-map-zoom]');
    if (zoomBtn) {
      const dayId = state.activeTab;
      const cur = state.mapZoomByDay[dayId] || 1;
      const act = zoomBtn.dataset.mapZoom;
      if (act === 'in') state.mapZoomByDay[dayId] = Math.min(2.1, Number((cur + 0.3).toFixed(2)));
      if (act === 'out') state.mapZoomByDay[dayId] = Math.max(1, Number((cur - 0.3).toFixed(2)));
      if (act === 'reset') state.mapZoomByDay[dayId] = 1;
      renderApp();
      return;
    }

    const mapLegEl = target.closest('[data-leg-index]');
    if (mapLegEl && state.activeTab.startsWith('day')) {
      state.activeLegByDay[state.activeTab] = Number(mapLegEl.dataset.legIndex);
      saveState({ skipCloudPush: true });
      renderApp();
      return;
    }

    const openLegBtn = target.closest('[data-open-leg-modal]');
    if (openLegBtn) {
      e.stopPropagation();
      openLegModal(openLegBtn.dataset.openLegModal, openLegBtn.dataset.dayId, openLegBtn.dataset.legId);
      return;
    }

    const flexMoveBtn = target.closest('[data-move-to-flex]');
    if (flexMoveBtn) {
      e.stopPropagation();
      const [dayId, legId] = flexMoveBtn.dataset.moveToFlex.split('::');
      const day = state.days.find((d) => d.id === dayId);
      const idx = day?.legs.findIndex((l) => l.id === legId) ?? -1;
      if (idx >= 0) {
        const [removed] = day.legs.splice(idx, 1);
        const flexEntry = {
          id: `flex-${Date.now()}`,
          title: `${removed.to.name}（原 Day ${day.dayNumber}）`,
          district: removed.to.district || 'sogong',
          time: removed.time,
          durationNote: '彈性調整',
          estimatedFareFromHotel: removed.fareKrw || 8000,
          estimatedDistKm: removed.distanceKm || 4.5,
          estimatedMin: removed.durationMin || 15,
          note: removed.activity || `${removed.from.name} → ${removed.to.name}`,
          tags: [`原 Day ${day.dayNumber}`, '待改期']
        };
        if (removed.to.district === CUSTOM_DISTRICT_OPTION.id && isValidLatLng(removed.to.lat, removed.to.lng)) {
          flexEntry.customLat = removed.to.lat;
          flexEntry.customLng = removed.to.lng;
        }
        state.flexPool.unshift(flexEntry);
        saveState();
        renderApp();
        showToast(`已將「${removed.to.name}」移至彈性備案池，隨時可排入別天！`);
      }
      return;
    }

    if (!target.closest('[data-stop-propagation]')) {
      const legCard = target.closest('[data-select-leg]');
      if (legCard) {
        const [dayId, idxStr] = legCard.dataset.selectLeg.split('::');
        state.activeLegByDay[dayId] = Number(idxStr);
        saveState({ skipCloudPush: true });
        renderApp();
        return;
      }
    }

    const pickRestBtn = target.closest('[data-select-rest]');
    if (pickRestBtn) {
      const [dayId, mealId, optId] = pickRestBtn.dataset.selectRest.split('::');
      const meal = state.days.find((d) => d.id === dayId)?.meals?.find((m) => m.id === mealId);
      if (meal) {
        meal.selectedId = optId;
        const chosen = meal.options.find((o) => o.id === optId);
        saveState();
        renderApp();
        showToast(`已選定：${chosen?.name || ''}`);
      }
      return;
    }

    const openRestBtn = target.closest('[data-open-rest-modal]');
    if (openRestBtn) {
      openRestaurantModal(
        openRestBtn.dataset.openRestModal,
        openRestBtn.dataset.dayId,
        openRestBtn.dataset.mealId,
        openRestBtn.dataset.optionId
      );
      return;
    }

    const addMealBtn = target.closest('[data-add-meal]');
    if (addMealBtn) {
      const day = state.days.find((d) => d.id === addMealBtn.dataset.addMeal);
      if (day) {
        const newMealId = `meal-${Date.now()}`;
        const newOptId = `opt-${Date.now()}`;
        day.meals.push({
          id: newMealId,
          slotLabel: '自訂用餐／下午茶時段',
          time: '16:00',
          area: '行程周邊',
          note: '點擊「調整餐廳」可自訂店名、菜系與訂位備註。',
          bookingStatus: '未訂位',
          selectedId: newOptId,
          options: [
            {
              id: newOptId,
              name: '自訂口袋餐廳 A',
              koName: '',
              cuisine: '咖啡輕食',
              rating: '4.5★',
              priceRange: '₩20,000 / 人',
              comfort: '點擊右下方「調整餐廳」填寫你喜歡的店家特色！',
              signature: '招牌甜點與咖啡',
              bookingNote: '自由安排'
            }
          ]
        });
        saveState();
        renderApp();
        showToast('已新增用餐時段，可點擊「調整餐廳」或「＋ 新增候選餐廳」');
      }
      return;
    }

    if (target.closest('#btnDownloadIcs')) {
      downloadHyundaiIcsFile();
      return;
    }

    if (target.closest('#btnToggleBrowserAlert')) {
      state.reminders.browserAlertEnabled = !state.reminders.browserAlertEnabled;
      saveState();
      if (state.reminders.browserAlertEnabled && 'Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission().catch(() => {});
      }
      renderApp();
      showToast(state.reminders.browserAlertEnabled ? '已開啟現代百貨搶票網頁提醒！' : '已關閉網頁提醒');
      return;
    }

    const promoteBtn = target.closest('[data-promote-flex]');
    if (promoteBtn) {
      const flexId = promoteBtn.dataset.promoteFlex;
      const idx = state.flexPool.findIndex((f) => f.id === flexId);
      const sel = document.getElementById(`flexTarget-${flexId}`);
      const targetDayId = sel?.value;
      const day = state.days.find((d) => d.id === targetDayId);
      if (idx >= 0 && day) {
        const [item] = state.flexPool.splice(idx, 1);
        const isCustom = item.district === CUSTOM_DISTRICT_OPTION.id && isValidLatLng(Number(item.customLat), Number(item.customLng));
        const destLat = isCustom ? Number(item.customLat) : getDistrictById(item.district).lat;
        const destLng = isCustom ? Number(item.customLng) : getDistrictById(item.district).lng;
        const destDist = isCustom ? findNearestDistrict(destLat, destLng).district : getDistrictById(item.district);
        const cleanTitle = item.title.replace(/（原 Day \d）/, '');
        const prevLeg = day.legs[day.legs.length - 1];
        const fromInfo = prevLeg
          ? deepClone(prevLeg.to)
          : {
              name: HOTEL_BASE.name,
              ko: HOTEL_BASE.koName,
              district: 'sogong',
              lat: HOTEL_BASE.lat,
              lng: HOTEL_BASE.lng,
              weather: { temp: -2, feels: -5, cond: '晴時多雲', wind: 11, precip: 10, icon: 'partly-cloudy' }
            };
        day.legs.push({
          id: `leg-${Date.now()}`,
          time: item.time || '15:30',
          title: item.title,
          from: fromInfo,
          to: {
            name: cleanTitle,
            ko: isCustom ? cleanTitle : destDist.ko,
            district: isCustom ? CUSTOM_DISTRICT_OPTION.id : destDist.id,
            lat: destLat,
            lng: destLng,
            weather: {
              temp: destDist.temp,
              feels: destDist.feels,
              cond: destDist.cond,
              wind: destDist.wind,
              precip: destDist.precip,
              icon: destDist.icon
            }
          },
          distanceKm: item.estimatedDistKm || 5.0,
          durationMin: item.estimatedMin || 18,
          fareKrw: item.estimatedFareFromHotel || 9000,
          fareType: '日間標準',
          fareBreakdown: '自備案池排入之預估計程車費用（可點擊編輯微調）',
          clothingTip: '外出移動請依兩地體感溫差攜帶圍巾與保暖手套。',
          activity: item.note
        });
        state.activeTab = day.id;
        state.activeLegByDay[day.id] = day.legs.length - 1;
        saveState();
        renderApp();
        showToast(`已排入 Day ${day.dayNumber}（${day.date}）並更新地圖與計程車預算！`);
      }
      return;
    }

    const delFlexBtn = target.closest('[data-delete-flex]');
    if (delFlexBtn) {
      state.flexPool = state.flexPool.filter((f) => f.id !== delFlexBtn.dataset.deleteFlex);
      saveState();
      renderApp();
      showToast('已從備案池移除');
      return;
    }

    const delJournalBtn = target.closest('[data-delete-journal]');
    if (delJournalBtn) {
      state.journal.entries = state.journal.entries.filter((j) => j.id !== delJournalBtn.dataset.deleteJournal);
      saveState();
      renderApp();
      showToast('已刪除該則留言');
      return;
    }

    if (target.closest('#btnCopyTripSummary') || target.closest('#btnCopySummaryTop')) {
      copyCompleteSummary();
      return;
    }

    if (target.closest('#btnResetAll')) {
      if (confirm('確定要還原所有行程、餐廳、行李與提醒設定為預設值嗎？（旅伴感想會一併重設）')) {
        state = getDefaultState();
        saveState();
        renderApp();
        showToast('已還原全部預設行程與餐廳設定');
      }
    }
  });

  document.addEventListener('change', (e) => {
    const target = e.target;

    if (target.id === 'legFromDistrict') {
      syncCustomCoordBox('from');
      return;
    }

    if (target.id === 'legToDistrict') {
      syncCustomCoordBox('to');
      return;
    }

    if (target.id === 'flexDistrictSelect') {
      syncCustomCoordBox('flex');
      return;
    }

    if (target.id === 'currencySelect') {
      state.settings.currency = target.value;
      saveState();
      renderApp();
      return;
    }

    if (target.id === 'rateInput') {
      const val = Number(target.value);
      if (val >= 20 && val <= 80) {
        state.settings.krwPerTwd = val;
        saveState();
        renderApp();
      }
      return;
    }

    if (target.dataset.packId) {
      const item = state.packing.find((p) => p.id === target.dataset.packId);
      if (item) {
        item.checked = target.checked;
        saveState();
        renderApp();
      }
      return;
    }

    if (target.id === 'inputCheckNotice') {
      state.reminders.checkNoticeIso = target.value;
      saveState();
      renderApp();
      showToast('已更新「查公告」提醒時間與行事曆連結');
      return;
    }
    if (target.id === 'inputBookingAlarm') {
      state.reminders.bookingAlarmIso = target.value;
      saveState();
      renderApp();
      showToast('已更新「搶票鬧鐘」倒數與行事曆連結');
      return;
    }

    if (target.dataset.moveLegDay && target.value) {
      const [fromDayId, legId] = target.dataset.moveLegDay.split('::');
      const toDayId = target.value;
      const fromDay = state.days.find((d) => d.id === fromDayId);
      const toDay = state.days.find((d) => d.id === toDayId);
      const idx = fromDay?.legs.findIndex((l) => l.id === legId) ?? -1;
      if (idx >= 0 && toDay) {
        const [moved] = fromDay.legs.splice(idx, 1);
        toDay.legs.push(moved);
        saveState();
        renderApp();
        showToast(`已將「${moved.to.name}」挪至 Day ${toDay.dayNumber}（${toDay.date}）！`);
      }
      return;
    }

    if (target.dataset.mealTime) {
      const [dayId, mealId] = target.dataset.mealTime.split('::');
      const meal = state.days.find((d) => d.id === dayId)?.meals?.find((m) => m.id === mealId);
      if (meal && target.value) {
        meal.time = target.value;
        saveState();
        showToast(`已調整用餐時間為 ${meal.time}`);
      }
      return;
    }

    if (target.dataset.mealStatus) {
      const [dayId, mealId] = target.dataset.mealStatus.split('::');
      const meal = state.days.find((d) => d.id === dayId)?.meals?.find((m) => m.id === mealId);
      if (meal) {
        meal.bookingStatus = target.value;
        saveState();
        renderApp();
        showToast(`訂位狀態已更新為「${meal.bookingStatus}」`);
      }
    }
  });

  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.id === 'journalSummaryInput') {
      state.journal.summaryNote = t.value;
      saveState();
      return;
    }
    if (t.name === 'fromCoordQuick') {
      handleCoordQuickInput('from', t.value);
      return;
    }
    if (t.name === 'toCoordQuick') {
      handleCoordQuickInput('to', t.value);
      return;
    }
    if (t.name === 'flexCoordQuick') {
      handleCoordQuickInput('flex', t.value);
      return;
    }
    if (t.name === 'fromLat' || t.name === 'fromLng') {
      updateCoordStatus('from');
      return;
    }
    if (t.name === 'toLat' || t.name === 'toLng') {
      updateCoordStatus('to');
      return;
    }
    if (t.name === 'flexLat' || t.name === 'flexLng') {
      updateCoordStatus('flex');
    }
  });

  document.addEventListener('submit', (e) => {
    const form = e.target;

    if (form.id === 'addPackingForm') {
      e.preventDefault();
      const cat = form.elements.category.value;
      const text = form.elements.text.value.trim();
      if (!text) return;
      state.packing.push({ id: `pk-${Date.now()}`, category: cat, text, checked: false });
      saveState();
      renderApp();
      showToast('已加入冬季行李清單');
      return;
    }

    if (form.id === 'legForm') {
      e.preventDefault();
      const dayId = form.elements.dayId.value;
      const legId = form.elements.legId.value;
      const day = state.days.find((d) => d.id === dayId);
      if (!day) return;

      const fromRes = resolveLegEndpoint(form, 'from', HOTEL_BASE.name);
      if (fromRes.error) {
        showToast(fromRes.error);
        return;
      }
      const toRes = resolveLegEndpoint(form, 'to', '自訂地點');
      if (toRes.error) {
        showToast(toRes.error);
        return;
      }

      const newLegData = {
        id: legId || `leg-${Date.now()}`,
        time: form.elements.time.value,
        title: form.elements.title.value.trim(),
        from: fromRes.endpoint,
        to: toRes.endpoint,
        distanceKm: Number(form.elements.distanceKm.value) || 2.0,
        durationMin: Number(form.elements.durationMin.value) || 10,
        fareKrw: Number(form.elements.fareKrw.value) || 0,
        fareType: form.elements.fareType.value,
        fareBreakdown: `距離約 ${form.elements.distanceKm.value} km · 車程約 ${form.elements.durationMin.value} 分（${form.elements.fareType.value}）`,
        activity: form.elements.activity.value.trim(),
        clothingTip: form.elements.clothingTip.value.trim() || '請依兩地體感溫差適時增減圍巾與保暖衣物。'
      };

      if (legId) {
        const idx = day.legs.findIndex((l) => l.id === legId);
        if (idx >= 0) {
          if (day.legs[idx].from.district === fromRes.endpoint.district && fromRes.endpoint.district !== CUSTOM_DISTRICT_OPTION.id) {
            newLegData.from.weather = day.legs[idx].from.weather;
          }
          if (day.legs[idx].to.district === toRes.endpoint.district && toRes.endpoint.district !== CUSTOM_DISTRICT_OPTION.id) {
            newLegData.to.weather = day.legs[idx].to.weather;
          }
          day.legs[idx] = newLegData;
          state.activeLegByDay[dayId] = idx;
        }
      } else {
        day.legs.push(newLegData);
        state.activeLegByDay[dayId] = day.legs.length - 1;
      }

      saveState();
      closeModal('legModalBackdrop');
      renderApp();
      showToast(legId ? '已更新路段與預算' : '已新增景點路段至當日行程');
      return;
    }

    if (form.id === 'restaurantForm') {
      e.preventDefault();
      const dayId = form.elements.dayId.value;
      const mealId = form.elements.mealId.value;
      const optionId = form.elements.optionId.value;
      const meal = state.days.find((d) => d.id === dayId)?.meals?.find((m) => m.id === mealId);
      if (!meal) return;

      const restData = {
        id: optionId || `rest-${Date.now()}`,
        name: form.elements.name.value.trim(),
        koName: form.elements.koName.value.trim(),
        cuisine: form.elements.cuisine.value,
        rating: form.elements.rating.value.trim(),
        priceRange: form.elements.priceRange.value.trim(),
        comfort: form.elements.comfort.value.trim(),
        signature: form.elements.signature.value.trim(),
        bookingNote: form.elements.bookingNote.value.trim()
      };

      if (optionId) {
        const idx = meal.options.findIndex((o) => o.id === optionId);
        if (idx >= 0) meal.options[idx] = restData;
      } else {
        meal.options.push(restData);
        meal.selectedId = restData.id;
      }

      saveState();
      closeModal('restaurantModalBackdrop');
      renderApp();
      showToast(optionId ? `已更新餐廳「${restData.name}」` : `已新增並選定餐廳「${restData.name}」`);
      return;
    }

    if (form.id === 'addFlexForm') {
      e.preventDefault();
      const title = form.elements.title.value.trim();
      const district = form.elements.district.value;
      const note = form.elements.note.value.trim();
      if (!title) return;

      let targetLat, targetLng;
      const flexItem = {
        id: `flex-${Date.now()}`,
        title,
        district,
        time: '15:00',
        durationNote: '彈性安排',
        note: note || '旅伴自訂口袋備案景點',
        tags: ['自訂口袋名單']
      };

      if (district === CUSTOM_DISTRICT_OPTION.id) {
        const quickRaw = form.elements.flexCoordQuick?.value?.trim() || '';
        let latStr = form.elements.flexLat?.value?.trim() || '';
        let lngStr = form.elements.flexLng?.value?.trim() || '';
        if ((!latStr || !lngStr) && quickRaw) {
          const parsed = parseCoordinateText(quickRaw);
          if (parsed) {
            latStr = String(parsed.lat);
            lngStr = String(parsed.lng);
          }
        }
        const lat = Number(latStr);
        const lng = Number(lngStr);
        if (!latStr || !lngStr || !isValidLatLng(lat, lng)) {
          showToast('請填寫正確的自定義緯度與經度（例如：37.5636, 126.9827）');
          return;
        }
        targetLat = Number(lat.toFixed(6));
        targetLng = Number(lng.toFixed(6));
        flexItem.customLat = targetLat;
        flexItem.customLng = targetLng;
        flexItem.tags.push('自定義座標');
      } else {
        const dObj = getDistrictById(district);
        targetLat = dObj.lat;
        targetLng = dObj.lng;
      }

      const est = estimateSeoulTaxiFromCoords(HOTEL_BASE.lat, HOTEL_BASE.lng, targetLat, targetLng);
      flexItem.estimatedFareFromHotel = est.fareKrw;
      flexItem.estimatedDistKm = est.distanceKm;
      flexItem.estimatedMin = est.durationMin;

      state.flexPool.unshift(flexItem);
      saveState();
      renderApp();
      showToast(`已將「${title}」加入彈性備案池`);
      return;
    }

    if (form.id === 'passcodeGateForm') {
      e.preventDefault();
      const passcode = (form.elements.passcode.value || '').trim();
      const editorName = (form.elements.editorName.value || '').trim();
      if (!passcode) {
        setPasscodeGateMessage('請輸入團長提供的私密通行碼。', 'error');
        return;
      }
      syncMeta.passcode = passcode;
      if (editorName) syncMeta.editorName = editorName;
      syncMeta.conflict = null;
      persistSyncMeta();
      setPasscodeGateMessage('🔄 正在向 Google Drive 驗證通行碼並載入最新行程…', 'info');
      pullFromDrive({ silent: false, fromGate: true });
      return;
    }

    if (form.id === 'driveSyncForm') {
      e.preventDefault();
      const rawUrl = (form.elements.syncUrl.value || '').trim();
      const editorName = (form.elements.editorName.value || '').trim() || '旅伴';
      const passcode = (form.elements.passcode.value || '').trim();

      if (rawUrl && !/^https:\/\/script\.google\.com\//i.test(rawUrl)) {
        showToast('請填入有效的 Google Apps Script 網址（https://script.google.com/macros/s/.../exec）');
        return;
      }

      syncMeta.syncUrl = rawUrl;
      syncMeta.editorName = editorName;
      syncMeta.passcode = passcode;
      syncMeta.conflict = null;
      syncMeta.errorMsg = '';
      syncMeta.status = rawUrl ? 'syncing' : 'idle';
      persistSyncMeta();
      updateSyncPillUI();
      renderDriveSyncModal();

      if (rawUrl) {
        pullFromDrive({ silent: false });
      } else {
        syncMeta.unlocked = true;
        hidePasscodeGate();
        renderApp();
        showToast('已解除 Google Drive 連線，改為僅存本機瀏覽器');
      }
      return;
    }

    if (form.id === 'addJournalForm') {
      e.preventDefault();
      const author = form.elements.author.value.trim();
      const tag = form.elements.tag.value;
      const text = form.elements.text.value.trim();
      if (!author || !text) return;
      const now = new Date();
      const dateStr = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}/${String(now.getDate()).padStart(2, '0')}`;
      state.journal.entries.unshift({
        id: `j-${Date.now()}`,
        author,
        tag,
        date: dateStr,
        text
      });
      saveState();
      renderApp();
      showToast('已張貼旅伴跨年感想！');
    }
  });

  document.getElementById('inputImportJson')?.addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) {
      importStateJsonFile(file);
      e.target.value = '';
    }
  });

  document.getElementById('btnEstimateRoute')?.addEventListener('click', () => {
    estimateRouteInLegForm();
  });

  document.getElementById('btnDeleteLeg')?.addEventListener('click', () => {
    const form = document.getElementById('legForm');
    const dayId = form.elements.dayId.value;
    const legId = form.elements.legId.value;
    const day = state.days.find((d) => d.id === dayId);
    if (!day) return;
    day.legs = day.legs.filter((l) => l.id !== legId);
    state.activeLegByDay[dayId] = 0;
    saveState();
    closeModal('legModalBackdrop');
    renderApp();
    showToast('已刪除該路段');
  });

  document.getElementById('btnDeleteRestaurant')?.addEventListener('click', () => {
    const form = document.getElementById('restaurantForm');
    const dayId = form.elements.dayId.value;
    const mealId = form.elements.mealId.value;
    const optionId = form.elements.optionId.value;
    const meal = state.days.find((d) => d.id === dayId)?.meals?.find((m) => m.id === mealId);
    if (!meal || meal.options.length <= 1) return;
    meal.options = meal.options.filter((o) => o.id !== optionId);
    if (meal.selectedId === optionId) meal.selectedId = meal.options[0].id;
    saveState();
    closeModal('restaurantModalBackdrop');
    renderApp();
    showToast('已移除該候選餐廳');
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && syncMeta.syncUrl) {
      checkDriveRevision();
    }
  });
}

function init() {
  populateDistrictSelects();
  bindEvents();
  updateSyncPillUI();
  setInterval(updateLiveCountdowns, 1000);

  if (isGateRequired()) {
    if (syncMeta.passcode) {
      showPasscodeGate('🔄 正在驗證通行碼並載入 Google Drive 最新行程…', 'info');
      pullFromDrive({ silent: true, fromGate: true });
    } else {
      showPasscodeGate('', '');
    }
  } else {
    renderApp();
    if (syncMeta.syncUrl) {
      pullFromDrive({ silent: true });
    }
  }

  setInterval(() => {
    if (syncMeta.syncUrl) checkDriveRevision();
  }, DRIVE_SYNC_DEFAULTS.pollIntervalMs || 25000);
}

init();
