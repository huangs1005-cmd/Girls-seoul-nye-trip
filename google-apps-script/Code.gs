/**
 * SEOUL 2026→2027 首爾跨年慢旅網站 — Google Drive 私密通行碼保護同步 API
 *
 * 【啟用／更新步驟】
 * 1. 先在下方 ALLOWED_PASSCODES 填入你核准的私密通行碼（可全團共用 1 組，或每人各自 1 組以便單獨撤銷）
 * 2. 按 Ctrl/Cmd + S 儲存
 * 3. 點右上角「部署」→「管理部署作業」→ 點右上角「✏️ 編輯」：
 *    - 版本：選「建立新版本」
 *    - 執行身分：我
 *    - 誰可以存取：所有人（別擔心！外層僅為網路通道，真正門禁由下方 ALLOWED_PASSCODES 把關，沒密碼完全無法讀寫！）
 * 4. 按「部署」即生效（網址會維持同一個，不用重新改網站程式碼！）
 */

const FILE_ID = '1UQ1ChY5gPlXst1flDvsabp4yNEkqTDuG';
const FOLDER_ID = '1Jim2f3i3wJ1RCgkGqkdENoMr7oc1IdQ0';
const FILE_NAME = 'seoul-nye-2026-sync.json';

/**
 * ✅ 核准名單與私密通行碼（格式：'通行碼': '成員稱呼'）
 * - 只有輸入這裡列出的通行碼才能讀取或編輯行程；沒密碼會直接被拒絕存取。
 * - 想撤銷某位成員權限：只要刪掉她的那一行，再「管理部署作業 → 編輯 → 建立新版本 → 部署」，她就會立刻被鎖出！
 * ⚠️ 請務必將下方的範例密碼改成只有你和旅伴知道的私密密碼！
 */
const ALLOWED_PASSCODES = {
  'daphne-seoul-2027': 'Daphne（團長）',
  // 若想給每位旅伴各自專屬密碼，可像這樣新增（刪掉該行即可隨時撤銷該成員權限）：
  // 'amy-seoul-2027': 'Amy',
  // 'mina-seoul-2027': 'Mina',
};

function verifyPasscode_(code) {
  const clean = String(code || '').trim();
  const keys = Object.keys(ALLOWED_PASSCODES || {});
  if (!keys.length) {
    return { ok: true, memberLabel: '' };
  }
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
    const auth = verifyPasscode_(params.passcode);
    if (!auth.ok) {
      return jsonResponse_({
        ok: false,
        error: 'PASSCODE_REQUIRED',
        message: '私密通行碼不正確或已被團長停用，請向團長確認最新通行碼。'
      });
    }

    if (params.action === 'verify') {
      return jsonResponse_({ ok: true, memberLabel: auth.memberLabel });
    }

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

    const auth = verifyPasscode_(payload.passcode);
    if (!auth.ok) {
      return jsonResponse_({
        ok: false,
        error: 'PASSCODE_REQUIRED',
        message: '私密通行碼不正確或已被團長停用，無法寫入 Google Drive。'
      });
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
    const fallbackName = auth.memberLabel || '旅伴';
    const updatedBy = String(payload.updatedBy || fallbackName).slice(0, 30);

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
      memberLabel: auth.memberLabel,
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
