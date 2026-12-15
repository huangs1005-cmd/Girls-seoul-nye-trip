/**
 * SEOUL 2026→2027 首爾跨年慢旅網站 — Google Drive 多人即時同步 API
 *
 * 【30 秒部署步驟】
 * 1. 前往 https://script.google.com/home/start 點選「新專案」
 * 2. 將此檔案全部內容貼上並覆蓋原本的 Code.gs，按 Ctrl/Cmd+S 儲存（專案可命名為 Seoul NYE Sync）
 * 3. 點選右上角「部署」→「新增部署作業」→ 齒輪選擇「網頁應用程式」
 *    - 執行身分：我（你的 Google 帳號）
 *    - 誰可以存取：所有人
 * 4. 點選「部署」並完成 Google 權限授權（點「進階」→「前往未安全專案」→「允許」）
 * 5. 複製產生的「網頁應用程式網址（https://script.google.com/macros/s/.../exec）」
 *    貼回網站右上角「☁️ Google Drive 同步」或貼到 sync-config.js 即可永久全自動同步！
 */

const FILE_ID = '1UQ1ChY5gPlXst1flDvsabp4yNEkqTDuG';
const FOLDER_ID = '1Jim2f3i3wJ1RCgkGqkdENoMr7oc1IdQ0';
const FILE_NAME = 'seoul-nye-2026-sync.json';

// 選填：若想設定編輯通行碼（例如 'seoul2027'），填在下方引號內；留空代表旅伴開啟連結即可直接共同編輯
const OPTIONAL_PASSCODE = '';

function getSyncFile_() {
  if (FILE_ID) {
    try {
      const f = DriveApp.getFileById(FILE_ID);
      if (f && !f.isTrashed()) return f;
    } catch (err) {
      // Fallback to folder lookup below
    }
  }
  const folder = DriveApp.getFolderById(FOLDER_ID);
  const files = folder.getFilesByName(FILE_NAME);
  if (files.hasNext()) {
    return files.next();
  }
  const initialDoc = {
    schemaVersion: 2,
    revision: 0,
    updatedAt: new Date().toISOString(),
    updatedBy: 'Google Drive 初始化',
    state: null
  };
  return folder.createFile(FILE_NAME, JSON.stringify(initialDoc, null, 2), MimeType.PLAIN_TEXT);
}

function readSyncDoc_(file) {
  const raw = file.getBlob().getDataAsString('UTF-8');
  if (!raw || !raw.trim()) {
    return { schemaVersion: 2, revision: 0, updatedAt: null, updatedBy: '', state: null };
  }
  try {
    return JSON.parse(raw);
  } catch (err) {
    return { schemaVersion: 2, revision: 0, updatedAt: null, updatedBy: '', state: null };
  }
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  try {
    const params = (e && e.parameter) || {};
    if (OPTIONAL_PASSCODE && params.passcode !== OPTIONAL_PASSCODE) {
      return jsonResponse_({ ok: false, error: 'PASSCODE_REQUIRED', message: '通行碼不正確或尚未輸入' });
    }
    const file = getSyncFile_();
    const doc = readSyncDoc_(file);
    const meta = {
      ok: true,
      revision: Number(doc.revision) || 0,
      updatedAt: doc.updatedAt || file.getLastUpdated().toISOString(),
      updatedBy: doc.updatedBy || '',
      fileId: file.getId(),
      fileName: file.getName(),
      fileUrl: file.getUrl()
    };
    if (params.action === 'meta') {
      return jsonResponse_(meta);
    }
    return jsonResponse_({
      ...meta,
      state: doc.state || null
    });
  } catch (err) {
    return jsonResponse_({ ok: false, error: 'READ_FAILED', message: String(err && err.message ? err.message : err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '{}';
    const payload = JSON.parse(rawBody);

    if (OPTIONAL_PASSCODE && payload.passcode !== OPTIONAL_PASSCODE) {
      return jsonResponse_({ ok: false, error: 'PASSCODE_REQUIRED', message: '通行碼不正確，無法寫入 Google Drive' });
    }
    if (!payload.state || typeof payload.state !== 'object') {
      return jsonResponse_({ ok: false, error: 'INVALID_STATE', message: '缺少有效的行程資料內容' });
    }

    const file = getSyncFile_();
    const current = readSyncDoc_(file);
    const currentRev = Number(current.revision) || 0;
    const baseRev = typeof payload.baseRevision === 'number' ? payload.baseRevision : null;

    if (!payload.force && baseRev !== null && currentRev > baseRev) {
      return jsonResponse_({
        ok: false,
        conflict: true,
        revision: currentRev,
        updatedAt: current.updatedAt || file.getLastUpdated().toISOString(),
        updatedBy: current.updatedBy || '其他旅伴',
        state: current.state || null,
        message: 'Google Drive 上已有旅伴的新版本，請先確認是否拉取最新版或覆蓋'
      });
    }

    const nextRev = currentRev + 1;
    const nowIso = new Date().toISOString();
    const updatedBy = String(payload.updatedBy || '旅伴').slice(0, 30);

    const nextDoc = {
      schemaVersion: 2,
      revision: nextRev,
      updatedAt: nowIso,
      updatedBy: updatedBy,
      state: payload.state
    };

    file.setContent(JSON.stringify(nextDoc, null, 2));

    return jsonResponse_({
      ok: true,
      revision: nextRev,
      updatedAt: nowIso,
      updatedBy: updatedBy,
      fileId: file.getId(),
      fileUrl: file.getUrl()
    });
  } catch (err) {
    return jsonResponse_({ ok: false, error: 'WRITE_FAILED', message: String(err && err.message ? err.message : err) });
  } finally {
    try {
      lock.releaseLock();
    } catch (ignore) {}
  }
}
