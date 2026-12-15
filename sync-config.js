// Google Drive 雲端同步設定檔（私密通行碼保護模式）

export const APP_VERSION = '2026.12.15-passcode';

export const DRIVE_SYNC_DEFAULTS = {
  // 已部署的 Google Apps Script Web App 網址（外層僅為網路通道，實際存取權限由 Apps Script 內的私密通行碼把關）
  syncUrl: 'https://script.google.com/macros/s/AKfycbxT4CN2i2R47_nwCDDELTp7tUKXjTXHvNTfBxnl8JJUWqRZ00jacP8K3mPYRtnXilmw/exec',
  // 啟用私密通行碼門禁：未輸入正確通行碼前不會顯示任何行程內容，也無法讀寫 Google Drive
  requirePasscode: true,
  folderId: '1Jim2f3i3wJ1RCgkGqkdENoMr7oc1IdQ0',
  folderUrl: 'https://drive.google.com/drive/folders/1Jim2f3i3wJ1RCgkGqkdENoMr7oc1IdQ0',
  fileId: '1UQ1ChY5gPlXst1flDvsabp4yNEkqTDuG',
  fileName: 'seoul-nye-2026-sync.json',
  fileUrl: 'https://drive.google.com/file/d/1UQ1ChY5gPlXst1flDvsabp4yNEkqTDuG/view',
  pollIntervalMs: 25000
};

export const APPS_SCRIPT_CODE = `const FILE_ID = '1UQ1ChY5gPlXst1flDvsabp4yNEkqTDuG';
const FOLDER_ID = '1Jim2f3i3wJ1RCgkGqkdENoMr7oc1IdQ0';
const FILE_NAME = 'seoul-nye-2026-sync.json';

// ✅ 請改成只有你和核准旅伴知道的私密通行碼（可共用 1 組，或每人 1 組以便單獨撤銷）
const ALLOWED_PASSCODES = {
  'daphne-seoul-2027': 'Daphne（團長）',
  // 'amy-seoul-2027': 'Amy',
};

function verifyPasscode_(code) {
  const clean = String(code || '').trim();
  const keys = Object.keys(ALLOWED_PASSCODES || {});
  if (!keys.length) return { ok: true, memberLabel: '' };
  if (!clean || !Object.prototype.hasOwnProperty.call(ALLOWED_PASSCODES, clean)) {
    return { ok: false, memberLabel: '' };
  }
  return { ok: true, memberLabel: String(ALLOWED_PASSCODES[clean] || '') };
}

function getSyncFile_() {
  if (FILE_ID) {
    try {
      const f = DriveApp.getFileById(FILE_ID);
      if (f && !f.isTrashed()) return f;
    } catch (err) {}
  }
  const folder = DriveApp.getFolderById(FOLDER_ID);
  const files = folder.getFilesByName(FILE_NAME);
  if (files.hasNext()) return files.next();
  return folder.createFile(FILE_NAME, JSON.stringify({ schemaVersion: 2, revision: 0, updatedAt: new Date().toISOString(), updatedBy: '初始化', state: null }, null, 2), MimeType.PLAIN_TEXT);
}

function readSyncDoc_(file) {
  try { return JSON.parse(file.getBlob().getDataAsString('UTF-8') || '{}'); }
  catch (err) { return { schemaVersion: 2, revision: 0, updatedAt: null, updatedBy: '', state: null }; }
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  try {
    const params = (e && e.parameter) || {};
    const auth = verifyPasscode_(params.passcode);
    if (!auth.ok) {
      return jsonResponse_({ ok: false, error: 'PASSCODE_REQUIRED', message: '私密通行碼不正確或已被團長停用，請向團長確認最新通行碼。' });
    }
    if (params.action === 'verify') return jsonResponse_({ ok: true, memberLabel: auth.memberLabel });
    const file = getSyncFile_();
    const doc = readSyncDoc_(file);
    const meta = {
      ok: true,
      memberLabel: auth.memberLabel,
      revision: Number(doc.revision) || 0,
      updatedAt: doc.updatedAt || file.getLastUpdated().toISOString(),
      updatedBy: doc.updatedBy || '',
      fileId: file.getId(),
      fileName: file.getName(),
      fileUrl: file.getUrl()
    };
    if (params.action === 'meta') return jsonResponse_(meta);
    return jsonResponse_({ ...meta, state: doc.state || null });
  } catch (err) {
    return jsonResponse_({ ok: false, error: 'READ_FAILED', message: String(err && err.message ? err.message : err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    const payload = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const auth = verifyPasscode_(payload.passcode);
    if (!auth.ok) {
      return jsonResponse_({ ok: false, error: 'PASSCODE_REQUIRED', message: '私密通行碼不正確或已被團長停用，無法寫入 Google Drive。' });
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
        message: 'Google Drive 上已有旅伴的新版本'
      });
    }
    const nextRev = currentRev + 1;
    const nowIso = new Date().toISOString();
    const updatedBy = String(payload.updatedBy || auth.memberLabel || '旅伴').slice(0, 30);
    file.setContent(JSON.stringify({ schemaVersion: 2, revision: nextRev, updatedAt: nowIso, updatedBy: updatedBy, state: payload.state }, null, 2));
    return jsonResponse_({ ok: true, memberLabel: auth.memberLabel, revision: nextRev, updatedAt: nowIso, updatedBy: updatedBy, fileId: file.getId(), fileUrl: file.getUrl() });
  } catch (err) {
    return jsonResponse_({ ok: false, error: 'WRITE_FAILED', message: String(err && err.message ? err.message : err) });
  } finally {
    try { lock.releaseLock(); } catch (ignore) {}
  }
}`;
