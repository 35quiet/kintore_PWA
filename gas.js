/* Googleドライブ自動保存(Google Apps Script経由)。URLと合言葉はこの端末だけに保存(設定ファイルには入れない) */
const GAS = { url: '', key: '', auto: false, last: 0, err: '', busy: false, dirty: false, t: 0 };
const GAS_LS = 'kintore-gas';
const GAS_CODE = `/* 筋トレ管理 Googleドライブ保存用 */
const KEY = '合言葉をここに入れる';   // アプリに入れる合言葉と同じにする
const FOLDER_ID = '';               // 保存先フォルダのID(空欄ならマイドライブ直下)
const NAME = '筋トレ管理設定.json';
function folder_() { return FOLDER_ID ? DriveApp.getFolderById(FOLDER_ID) : DriveApp.getRootFolder(); }
function out_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function doPost(e) {
  try {
    const p = JSON.parse(e.postData.contents);
    if (p.key !== KEY) return out_({ ok: false, error: '合言葉が違います' });
    const f = folder_(), it = f.getFilesByName(NAME), txt = JSON.stringify(p.data);
    if (it.hasNext()) it.next().setContent(txt); else f.createFile(NAME, txt, 'application/json');
    return out_({ ok: true });
  } catch (err) { return out_({ ok: false, error: String(err) }); }
}
function doGet(e) {
  try {
    if (e.parameter.key !== KEY) return out_({ ok: false, error: '合言葉が違います' });
    const it = folder_().getFilesByName(NAME);
    if (!it.hasNext()) return out_({ ok: false, error: 'ファイルがまだありません' });
    return ContentService.createTextOutput(it.next().getBlob().getDataAsString()).setMimeType(ContentService.MimeType.JSON);
  } catch (err) { return out_({ ok: false, error: String(err) }); }
}
`;
function gasLoad() { try { const o = JSON.parse(localStorage.getItem(GAS_LS) || '{}'); GAS.url = typeof o.url === 'string' ? o.url : ''; GAS.key = typeof o.key === 'string' ? o.key : ''; GAS.auto = !!o.auto; GAS.last = Number(o.last) || 0; } catch (e) {} }
function gasCfg() { try { localStorage.setItem(GAS_LS, JSON.stringify({ url: GAS.url, key: GAS.key, auto: GAS.auto, last: GAS.last })); } catch (e) {} }
const gasOk = () => /^https:\/\/script\.google\.com\/macros\/s\/[^\s?#]+\/exec$/.test(GAS.url) && GAS.key.length > 0;
async function gasPush(manual) { if (manual) busy(1); try { return await gasPush0(manual); } finally { if (manual) busy(0); } }
async function gasPush0(manual) {
  if (!gasOk()) { if (manual) toast('WebアプリのURLと合言葉を入れてください'); return false; }
  if (GAS.busy) return false;
  GAS.busy = true; GAS.dirty = false; if (manual) { toast('Googleドライブに保存中…', 'load'); render(); }
  try {
    const body = JSON.stringify({ key: GAS.key, name: fileName(), data: exportObj() });
    const r = await fetch(GAS.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body, redirect: 'follow', keepalive: body.length < 60000 });
    const j = await r.json();
    if (!j || !j.ok) throw new Error((j && j.error) || '保存に失敗しました');
    GAS.last = Date.now(); GAS.err = ''; gasCfg();
    try { S.settings.lastBackup = GAS.last; localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
    GAS.busy = false; if (manual) { toast('Googleドライブに保存しました'); render(); fxPlane(); } return true;
  } catch (e) {
    GAS.busy = false; GAS.dirty = true; GAS.err = String(e.message || e); if (manual) { toast('Googleドライブに保存できません: ' + GAS.err); render(); fxShake(document.querySelector('[data-i=gasKey]')); } return false;
  }
}
async function gasPull() {
  if (!gasOk()) { toast('WebアプリのURLと合言葉を入れてください'); return; }
  try {
    const r = await fetch(GAS.url + '?key=' + encodeURIComponent(GAS.key), { redirect: 'follow' }), o = await r.json();
    if (o && o.ok === false) throw new Error(o.error || '読み込めませんでした');
    if (!confirm('いまのデータを、Googleドライブの内容で置き換えます。よろしいですか?')) return;
    importObj(o); V.stack = []; render(); toast('Googleドライブから読み込みました');
  } catch (e) { toast('読み込めませんでした: ' + (e.message || e)); }
}
async function gasCopy() {
  try { await navigator.clipboard.writeText(GAS_CODE); toast('スクリプトをコピーしました'); }
  catch (e) { const ta = document.createElement('textarea'); ta.value = GAS_CODE; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast('スクリプトをコピーしました'); } catch (e2) { toast('コピーできませんでした'); } ta.remove(); }
}
(function () {
  gasLoad();
  const base = save;
  save = function () { base(); if (GAS.auto && gasOk()) { GAS.dirty = true; clearTimeout(GAS.t); GAS.t = setTimeout(() => gasPush(false), 5000); } };
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && GAS.auto && GAS.dirty && gasOk()) { clearTimeout(GAS.t); gasPush(false); } });
})();
