'use strict';
const { app, BrowserWindow, WebContentsView, ipcMain, globalShortcut, powerSaveBlocker, powerMonitor, Notification, shell, net, Tray, Menu, nativeImage, session, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

// Chay nen van muot: khong cho Chromium lam cham trang khi cua so bi che / an
app.commandLine.appendSwitch('disable-renderer-backgrounding');
app.commandLine.appendSwitch('disable-background-timer-throttling');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');
// (Build 67-68 tung them disable-features=CalculateNativeWinOcclusion -> nghi gay trang xoa cua so; da go, tam giu nhu build 66)

if (!app.requestSingleInstanceLock()) { app.quit(); }

const MAX_ACC = 40;   // tran cung; so acc thuc te tu them/xoa trong bang dieu khien
const nAcc = () => (config && config.accounts ? config.accounts.length : 0);
const newAcc = (i) => ({ name: 'Acc ' + (i + 1), url: GAME_URL, user: '', pass: '', autoLogin: true, cfg: {} });
const GAME_URL = 'https://play.volamhungba.io.vn/';
let BOOT = '', LOGIN = '', VER = '', APPVER = '';
let config = null;
let panel = null;            // cua so chinh (bang dieu khien + cac tab game ben trong)
const games = {};            // i -> { view, lastInput }
let gameBounds = { x: 0, y: 0, width: 0, height: 0 };
// Tab "Nhieu acc" (luoi): danh sach o {i, x, y, width, height, zoom}; null = khong o che do luoi
let gridCells = null, gridCover = false, gridScale = 'emu', gridMob = false;
const zoomed = {};
const emuSig = {};   // o luoi: ve game o kich thuoc that roi thu nho (gia lap man hinh) thay vi doi zoom trang
const UI_RESET_JS = 'try{window.__vlmAuto&&window.__vlmAuto.uiReset&&window.__vlmAuto.uiReset()}catch(e){}';
// Doc giao dien dang hien: PC (>=5 icon vn-n21) hay mobi (#tabs) -> ghi log; dong thoi bao script doc lai ngay (isPcUi nho 15s)
const UI_DIAG_JS = "(function(){var n=0;try{document.querySelectorAll('button.vn-n21').forEach(function(b){if(b.offsetWidth>0)n++})}catch(e){}var t=document.querySelector('#tabs'),tv=!!(t&&t.offsetWidth>0);" + UI_RESET_JS + "return innerWidth+'x'+innerHeight+' dpr '+devicePixelRatio+' | giao dien '+(n>=5?'PC':(tv?'MOBI':'chua ro'))+' (icon PC '+n+', thanh mobi '+(tv?'hien':'an')+')'})()";
function setZoomTrue(i, v, z) {
  zoomed[i] = z;
  try { const cur = v.webContents.getZoomFactor(); if (Math.abs(cur - z) > 0.001) v.webContents.setZoomFactor(z); } catch (e) {}
}
function emuOff(i, v) { if (!emuSig[i]) return; emuSig[i] = ''; try { v.webContents.disableDeviceEmulation(); } catch (e) {} setTimeout(() => runJs(i, UI_RESET_JS), 800); }
let activeGame = -1;         // acc dang hien trong tab Game (-1 = khong hien)
let lastInputAll = Date.now();
let savedPanelBounds = null;
let panelDimmed = false;
const notices = [];         // trung tam thong bao trong app (chuong)
const logBuf = [];           // vong nho nhat ky
let hidden = false;
let hotkeyOk = false;
let psbId = -1;


// ---------- tiet kiem RAM (phai dat truoc khi app san sang; doi xong can khoi dong lai app) ----------
(function earlyRamSwitches() {
  // Hung Ba: mac dinh TAT che do may yeu (enable-low-end-device-mode lam game ve cham, giat). Chi bat khi nguoi dung tu bat lai sau ban 0.9 (perfHB1).
  let lowRam = false, noOcc = true;
  try {
    const j = JSON.parse(fs.readFileSync(path.join(app.getPath('userData'), 'config.json'), 'utf8'));
    if (j && j.hide && j.hide.perfHB1 && j.hide.lowRam === true) lowRam = true;
    if (j && j.hide && j.hide.noOcclusion === false) noOcc = false;
  } catch (e) {}
  // 08/12 log build 118: an game / khay van 1 khung/giay du cua so giu tai cho (opacity 0.01) -> Windows van coi cua so bi che.
  // Tat bo tinh 'bi che' cua Chromium (cach chuan cua Electron). Co tu chua trang xoa (whiteCheck). config.hide.noOcclusion=false de tat.
  const feats = [];
  if (noOcc) feats.push('CalculateNativeWinOcclusion');
  // Hung Ba 0.9.6: LUON gop tien trinh khung nhung + cho don rac JS (khong anh huong do muot). Ban 0.9 tat ca hai theo lowRam -> RAM tang.
  feats.push('IsolateOrigins', 'site-per-process');
  app.commandLine.appendSwitch('disable-features', feats.join(','));
  app.commandLine.appendSwitch('js-flags', '--expose-gc');               // cho phep don rac JS dinh ky (gcAll 3 phut/lan)
  app.commandLine.appendSwitch('disk-cache-size', String(50 * 1024 * 1024));
  if (!lowRam) return;
  app.commandLine.appendSwitch('enable-low-end-device-mode');            // che do may yeu: it RAM hon nhung game ve cham / giat -> mac dinh TAT
})();

// ---------- cau hinh ----------
const cfgPath = () => path.join(app.getPath('userData'), 'config.json');
function defConfig() {
  const accs = [newAcc(0), newAcc(1)];
  return {
    accounts: accs,
    hide: { lowRam: false, perfHB1: true, perfHB2: true, ramLimitMB: 1200, lowMode: 'fps', hiddenFps: 30, thumbSec: 5, fpsActive: 0, fpsBg: 0, muteBg: true, lowPriority: false, perfV3: true, key: 'Ctrl+Q', mode: 'hide', dim: 0.12, autoDimSec: 0, lowGpu: true, muteWhenHidden: true, hidePanel: true, notifyWhenHidden: false }
    , discord: { on: false, url: '' }
  };
}
function loadConfig() {
  const d = defConfig();
  try {
    const j = JSON.parse(fs.readFileSync(cfgPath(), 'utf8'));
    if (Array.isArray(j.accounts) && j.accounts.length) {
      d.accounts = j.accounts.slice(0, MAX_ACC).map((a, i) => Object.assign(newAcc(i), a));
    }
    if (j.hide) d.hide = Object.assign(d.hide, j.hide);
    if (j.discord && typeof j.discord === 'object') d.discord = Object.assign(d.discord, j.discord);
    // v3: uu tien chay THONG SUOT — acc nen / an game / do uu tien deu nhu acc dang xem (nguoi dung van chinh lai duoc trong tab Hieu nang)
    if (j.hide && !j.hide.perfV3) { d.hide.hiddenFps = 30; d.hide.fpsBg = 0; d.hide.lowMode = 'fps'; d.hide.lowPriority = false; d.hide.perfV3 = true; }
    // Hung Ba 0.9: game cap nhat nhan vat theo tung khung hinh -> gioi han 30 FPS lam game cham + giat (web khong bi). Bo gioi han + tat che do may yeu.
    if (j.hide && !j.hide.perfHB1) { d.hide.fpsActive = 0; d.hide.fpsBg = 0; d.hide.lowRam = false; d.hide.perfHB1 = true; }
    // Hung Ba 0.9.6: game ro bo nho theo gio -> mac dinh tu tai lai acc khi vuot 1200 MB (da chay >= 2 gio, ngoai gio Lua Trai, khong phai acc dang xem)
    if (j.hide && !j.hide.perfHB2) { if (!(Number(j.hide.ramLimitMB) > 0)) d.hide.ramLimitMB = 1200; d.hide.perfHB2 = true; }
    if (j.towerLog && typeof j.towerLog === 'object') d.towerLog = j.towerLog;
  } catch (e) {}
  ensurePids(d.accounts);
  return d;
}
// Moi acc co 1 "ngan luu" rieng (cookie / dang nhap) theo pid co dinh -> xoa acc o giua danh sach khong lam acc sau dung nham phien cua acc da xoa
function ensurePids(list) {
  const used = new Set(list.filter((a) => Number.isInteger(a.pid)).map((a) => a.pid));
  list.forEach((a, i) => {
    if (Number.isInteger(a.pid)) return;
    let p = i; while (used.has(p)) p++;
    a.pid = p; used.add(p);
  });
}
const pidOf = (i) => (config.accounts[i] && Number.isInteger(config.accounts[i].pid) ? config.accounts[i].pid : i);
function saveConfig() {
  try { fs.mkdirSync(path.dirname(cfgPath()), { recursive: true }); fs.writeFileSync(cfgPath(), JSON.stringify(config, null, 2)); } catch (e) {}
}

// ---------- tien ich ----------
function alive(i) { return !!(games[i] && games[i].view && !games[i].view.webContents.isDestroyed()); }
function wc(i) { return games[i].view.webContents; }
function sendPanel(ch, d) { try { if (panel && !panel.isDestroyed()) panel.webContents.send(ch, d); } catch (e) {} }
function pushState() {
  const running = {};
  for (let i = 0; i < nAcc(); i++) running[i] = !!alive(i);
  sendPanel('p:statechg', { running, hidden, hotkeyOk });
}
// ---------- Nhật ký ra FILE + ghi lý do app tắt (để biết vì sao app "tắt hẳn" lúc đêm) ----------
let fileLogQ = [], fileLogT = null;
function logDir() { const d = path.join(app.getPath('userData'), 'nhat-ky'); try { fs.mkdirSync(d, { recursive: true }); } catch (e) {} return d; }
function dayStr(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
function flushFileLog() {
  clearTimeout(fileLogT); fileLogT = null; if (!fileLogQ.length) return;
  try { fs.appendFileSync(path.join(logDir(), 'nhat-ky-' + dayStr(new Date()) + '.txt'), fileLogQ.join('\n') + '\n'); } catch (e) {}
  fileLogQ = [];
}
function sessFile() { return path.join(app.getPath('userData'), 'phien-chay.json'); }
let sessStart = Date.now(), quitWhy = '';
function writeSess(clean) { try { fs.writeFileSync(sessFile(), JSON.stringify({ start: sessStart, alive: Date.now(), clean: clean || '', ver: VER, build: (function () { try { return localBuild(); } catch (e) { return 0; } })() })); } catch (e) {} }
function hm(t) { const d = new Date(t); return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ' ' + String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0'); }
function checkLastExit() {
  let prev = null; try { prev = JSON.parse(fs.readFileSync(sessFile(), 'utf8')); } catch (e) {}
  if (prev && !prev.clean && prev.alive) {
    const boot = Date.now() - require('os').uptime() * 1000;
    let why;
    if (boot > prev.alive) why = 'MÁY TÍNH ĐÃ KHỞI ĐỘNG LẠI lúc ' + hm(boot) + ' (Windows Update tự khởi động lại / mất điện / tắt máy) → app tắt theo';
    else why = 'app bị đóng đột ngột (không phải bấm Thoát, máy KHÔNG khởi động lại) – có thể Windows / phần mềm diệt virus / thiếu RAM đóng app, hoặc app lỗi';
    const m = 'Lần trước app tắt lúc khoảng ' + hm(prev.alive) + ': ' + why + '. Nhật ký lần đó: ' + path.join(logDir(), 'nhat-ky-' + dayStr(new Date(prev.alive)) + '.txt');
    addLog(-1, '[App] ' + m); addNotice(-1, 'App bị tắt lúc ' + hm(prev.alive), m);
  } else if (prev && prev.clean) addLog(-1, '[App] Lần trước app tắt lúc ' + hm(prev.alive) + ' (' + prev.clean + ')');
  try { const old = Date.now() - 7 * 864e5; fs.readdirSync(logDir()).forEach((f) => { const fp = path.join(logDir(), f); try { if (fs.statSync(fp).mtimeMs < old) fs.unlinkSync(fp); } catch (e) {} }); } catch (e) {}
  writeSess('');
  setInterval(() => writeSess(''), 30000);
}
process.on('uncaughtException', (e) => { try { addLog(-1, '[App] Lỗi trong app (đã chặn, app chạy tiếp): ' + (e && e.stack ? String(e.stack).split('\n').slice(0, 3).join(' | ') : e)); flushFileLog(); } catch (e2) {} });
process.on('unhandledRejection', (e) => { try { addLog(-1, '[App] Lỗi bất đồng bộ: ' + (e && e.message ? e.message : String(e)).slice(0, 200)); } catch (e2) {} });

function addLog(i, msg) {
  const d = new Date();
  const t = String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0') + ':' + String(d.getSeconds()).padStart(2, '0');
  const rec = { i, t, msg };
  fileLogQ.push(t + ' [' + (i < 0 ? 'app' : 'acc' + (i + 1)) + '] ' + msg); if (!fileLogT) fileLogT = setTimeout(flushFileLog, 3000);
  logBuf.push(rec);
  if (logBuf.length > 800) logBuf.splice(0, logBuf.length - 800);
  sendPanel('p:log', rec);
}
function addNotice(i, title, text) {
  const rec = { i, ts: Date.now(), title: String(title || ''), text: String(text || '') };
  notices.unshift(rec);
  if (notices.length > 100) notices.length = 100;
  sendPanel('p:notice', rec);
  // 09/12: loai thong bao (giong bang panel) -> chi nhay taskbar / gui Discord cho loai user chon (mac dinh: do quy, can xu ly, cap nhat)
  const tx = (rec.title + ' ' + rec.text).toLowerCase();
  const kind = (i < 0 && /bản|build|cập nhật/.test(tx)) ? 'cap' : /nhặt được|hoàng kim|hkmp|đồ phổ|đồ đặc biệt|thần mã|vô danh|càn khôn/.test(tx) ? 'quy'
    : /chưa |không |mất kết nối|lỗi|thất bại|đứng|trắng|chết|thiếu|bị /.test(tx) ? 'loi' : 'khac';
  const kinds = Array.isArray(config.notiKinds) ? config.notiKinds : ['quy', 'loi', 'cap'];
  if (!kinds.includes(kind)) return;
  try { if (panel && !panel.isDestroyed() && !panel.isFocused()) panel.flashFrame(true); } catch (eF) {}
  try {
    const a = config.accounts[i];
    const t = rec.title.replace(/^\[Tab \d+\]\s*/, '');
    discordPush('[Hùng Bá] ' + t + ' — ' + (a && a.name ? a.name : 'Tab ' + (i + 1)) + (rec.text ? ': ' + rec.text.replace(/\s*\n+\s*/g, ' · ') : ''));
  } catch (e) {}
}
// ---------- gui thong bao ve Discord (webhook) ----------
const dcQueue = []; let dcBusy = false;
function dcValid(u) { return /^https:\/\/([a-z]+\.)?(discord|discordapp)\.com\/api(\/v\d+)?\/webhooks\/\d+\/[\w-]+\/?(\?.*)?$/i.test(String(u || '').trim()); }
function dcPost(url, content) {
  return fetch(String(url).trim(), { method: 'POST', headers: { 'Content-Type': 'application/json', 'User-Agent': 'VoLamHungBa-PC/1.0' }, body: JSON.stringify({ content: String(content).slice(0, 1900), username: 'VL Hùng Bá' }) });
}
function discordPush(text) {
  const d = config && config.discord;
  if (!d || !d.on || !dcValid(d.url)) return;
  dcQueue.push(text); if (dcQueue.length > 50) dcQueue.shift();
  dcPump();
}
async function dcPump() {
  if (dcBusy) return; dcBusy = true;
  try {
    while (dcQueue.length) {
      const t = dcQueue.shift();
      try { const r = await dcPost(config.discord.url, t); if (r.status === 429) { dcQueue.unshift(t); await new Promise((res) => setTimeout(res, 1500)); } } catch (e) {}
      await new Promise((res) => setTimeout(res, 400));
    }
  } finally { dcBusy = false; }
}
ipcMain.handle('p:discordTest', async (e, url) => {
  if (!dcValid(url)) return { ok: false, msg: 'Link webhook không đúng định dạng' };
  try { const r = await dcPost(url, '[Hùng Bá] Gửi thử — kết nối Discord OK'); return { ok: r.status >= 200 && r.status < 300, msg: 'Discord trả mã ' + r.status }; }
  catch (err) { return { ok: false, msg: String(err && err.message || err) }; }
});
ipcMain.handle('p:noticeClear', () => { notices.length = 0; return true; });
function vnNow() { return new Date(Date.now() + 7 * 3600e3); }

// ---------- nap ma auto vao trang game ----------
function bootstrapFor(i) {
  const acc = config.accounts[i];
  const cfg = JSON.stringify(acc.cfg || {});
  const imm = acc.cfg && acc.cfg.on ? 'true' : 'false';
  return BOOT.split('__TAB__').join(String(i)).split('__CFG__').join(cfg)
    .split('__TOUCH__').join('0').split('__IMMEDIATE__').join(imm).split('__VER__').join(VER);
}
function runJs(i, code) {
  if (!alive(i)) return Promise.resolve(null);
  return wc(i).executeJavaScript(code, true).catch(() => null);
}
async function ensureInjected(i) {
  if (!alive(i)) return;
  const url = wc(i).getURL();
  if (!url || url === 'about:blank') return;
  const ok = await runJs(i, "!!(window.__vlmAuto && window.__vlmAuto.ver === '" + VER + "')");
  if (!ok) { await runJs(i, bootstrapFor(i)); }
}
function pushCfg(i) {
  if (!alive(i)) return;
  const cfg = JSON.stringify(config.accounts[i].cfg || {});
  runJs(i, "(function(){try{var a=window.__vlmAuto;if(a&&a.ver==='" + VER + "'){a.setCfg(" + cfg + ",0,true);" +
    "if(a.orbitTick)try{a.orbitTick();}catch(e){}if(a.tick)a.tick();}}catch(e){}})();");
}
const LOGIN_PROBE =
  "(function(){try{if(document.querySelector('input[type=\"password\"]')||document.getElementById('csGo'))return true;" +
  "var b=document.querySelectorAll('button');for(var i=0;i<b.length&&i<80;i++){" +
  "var t=(b[i].textContent||'').toLowerCase();if(t.indexOf('trò chơi')>=0&&t.indexOf('bắt đầu')>=0)return true;}}catch(e){}return false;})()";
async function loginStep(i) {
  if (!alive(i)) return;
  const acc = config.accounts[i];
  if (!acc.autoLogin || !acc.user || !acc.pass) return;
  const need = await runJs(i, LOGIN_PROBE);
  if (!need) return;
  const code = LOGIN.split('__TAB__').join(String(i)).split('__USER__').join(JSON.stringify(acc.user)).split('__PASS__').join(JSON.stringify(acc.pass));
  await runJs(i, code);
}

// ---------- game nam trong cua so chinh (moi acc 1 tab) ----------

// ---------- anh thu nho "song" trong tab Tong quan (de biet game dang chay) ----------
let panelTab = 'game';
ipcMain.handle('p:tab', (e, t) => { panelTab = String(t || 'game'); if (panelTab === 'ov') setTimeout(captureThumbs, 300); return true; });
let thumbBusy = false;
async function captureThumbs() {
  if (thumbBusy || panelTab !== 'ov' || hidden || !panel || panel.isDestroyed() || panel.isMinimized()) return;
  thumbBusy = true;
  try {
    for (let i = 0; i < nAcc(); i++) {
      if (!alive(i)) continue;
      try {
        const img = await wc(i).capturePage();
        if (!img || img.isEmpty()) { sendPanel('p:thumb', { i, d: '' }); continue; }
        const sz = img.getSize();
        const small = img.resize({ width: 220, height: Math.max(40, Math.round(220 * sz.height / Math.max(1, sz.width))), quality: 'good' });
        sendPanel('p:thumb', { i, d: 'data:image/jpeg;base64,' + small.toJPEG(55).toString('base64') });
      } catch (e) {}
    }
  } finally { thumbBusy = false; }
}
let thumbLast = 0;
setInterval(() => {
  const s = Number(config && config.hide && config.hide.thumbSec);
  if (!(s > 0) || Date.now() - thumbLast < s * 1000 - 200) return;
  thumbLast = Date.now(); captureThumbs();
}, 1000);

// ---------- hieu nang tung acc + toi uu ----------
function fpsCapJs(fps) {
  // gioi han toc do ve hinh (requestAnimationFrame) cua game; 0 = khong gioi han
  return "(function(){try{var F=" + (fps | 0) + ";window.__vlmFps=F;if(!window.__vlmRaf){window.__vlmRaf=window.requestAnimationFrame.bind(window);" +
    "var last=0;window.requestAnimationFrame=function(cb){var F2=window.__vlmFps|0;if(!F2)return window.__vlmRaf(cb);" +
    "var gap=1000/F2;var h=function(t){var n=performance.now();if(n-last>=gap-2){last=n;cb(t);}else{window.__vlmRaf(h);}};return window.__vlmRaf(h);};}}catch(e){}})();";
}
function applyPerf(i) {
  if (!alive(i)) return;
  const h = config.hide || {};
  const active = (i === activeGame) && !hidden;
  const hf = (h.lowMode === 'off') ? 5 : (Number(h.hiddenFps) || 30);   // khi an: van chuyen dong, chi giam so khung hinh
  const fps = needsRender(i) ? (Number(h.fpsActive) || 0) : (hidden && h.lowGpu !== false) ? hf : (active || hidden ? (Number(h.fpsActive) || 0) : ((h.keepBgRender !== false) ? (Number(h.fpsBg) > 0 ? Number(h.fpsBg) : (Number(h.fpsActive) || 30)) : (Number(h.fpsBg) || 0)));
  runJs(i, fpsCapJs(fps));
  try { wc(i).setAudioMuted((hidden && !!h.muteWhenHidden) || (!active && !!h.muteBg)); } catch (e) {}
  try {
    const pid = wc(i).getOSProcessId();
    if (pid) os.setPriority(pid, h.lowPriority === false ? os.constants.priority.PRIORITY_NORMAL : os.constants.priority.PRIORITY_BELOW_NORMAL);
  } catch (e) {}
}
function applyPerfAll() { for (let i = 0; i < nAcc(); i++) applyPerf(i); }
function samplePerf() {
  if (!panel || panel.isDestroyed()) return;
  let metrics = [];
  try { metrics = app.getAppMetrics(); } catch (e) { return; }
  const byPid = {};
  metrics.forEach((m) => { byPid[m.pid] = m; });
  const rows = [];
  const used = new Set();
  for (let i = 0; i < nAcc(); i++) {
    if (!alive(i)) continue;
    let pid = 0; try { pid = wc(i).getOSProcessId(); } catch (e) {}
    const m = byPid[pid];
    if (m) used.add(pid);
    rows.push({ i, cpu: m ? m.cpu.percentCPUUsage : 0, ramMB: m ? Math.round(m.memory.workingSetSize / 1024) : 0, meter: meter[i] || null });
  }
  let other = { cpu: 0, ramMB: 0 }, ui = { cpu: 0, ramMB: 0 }, gpu = 0;
  metrics.forEach((m) => { if (m.type === 'GPU') gpu += m.cpu.percentCPUUsage; });
  const panelPid = (() => { try { return panel.webContents.getOSProcessId(); } catch (e) { return 0; } })();
  metrics.forEach((m) => {
    if (used.has(m.pid)) return;
    const t = (m.pid === panelPid || m.type === 'Browser') ? ui : other;
    t.cpu += m.cpu.percentCPUUsage; t.ramMB += Math.round(m.memory.workingSetSize / 1024);
  });
  sendPanel('p:perf', { rows, ui, other, gpu, upMin: Math.round(process.uptime() / 60), cores: os.cpus().length, sysFreeMB: Math.round(os.freemem() / 1048576), sysTotalMB: Math.round(os.totalmem() / 1048576) });
}
setInterval(samplePerf, 2000);

// ---------- DO FPS THAT tung acc (chi do, KHONG doi cach chay) ----------
// Dem so khung hinh trinh duyet that su ve cho trang (requestAnimationFrame goc, truoc bo gioi han FPS) va nhip hen gio 1s.
// Muc dich: xac nhan acc nen / cua so thu nho co bi dung ve hinh khong (nghi van game dung khi khong duoc ve).
const METER_JS = "(function(){try{if(window.__vlmMeter)return;var m=window.__vlmMeter={f:0,t:0};" +
  "var raw=window.__vlmRaf||window.requestAnimationFrame.bind(window);var loop=function(){m.f++;raw(loop);};raw(loop);" +
  "setInterval(function(){m.t++;},1000);}catch(e){}})();";
const meterPrev = {}, meter = {}, meterLogAt = {}, meterLastSt = {};
let screenLocked = false;
function meterState(i) {
  if (screenLocked) return 'khoa';
  if (hidden) return 'an';
  if (minTrayMode && hidden) return 'thunho';
  if (gridCells && gridCells.some((c) => c.i === i)) return hidden ? 'an' : 'luoi';
  try { if (panel && !panel.isDestroyed() && panel.isMinimized()) return 'thunho'; } catch (e) {}
  return (i === activeGame && gameBounds.width > 10 && gameBounds.height > 10) ? 'xem' : 'nen';
}
const METER_ST_TXT = { khoa: 'MAY DANG KHOA (Win+L)', xem: 'dang xem', nen: 'chay nen (khong xem)', an: 'an game', thunho: 'cua so thu nho (vao khay)', luoi: 'o luoi Nhieu acc' };
async function sampleMeter() {
  for (let i = 0; i < nAcc(); i++) {
    if (!alive(i)) { delete meter[i]; delete meterPrev[i]; continue; }
    const r = await runJs(i, "(function(){var m=window.__vlmMeter;return m?{f:m.f,t:m.t,n:performance.now()}:null;})()");
    // Chi gan bo dem SAU KHI script auto da chay trong trang (da vao game), khong dung vao luc tai trang / dang nhap
    if (!r) { if (await runJs(i, "!!(window.__vlmAuto && document.readyState === 'complete')")) runJs(i, METER_JS); continue; }
    const p = meterPrev[i]; meterPrev[i] = r;
    if (!p || r.n <= p.n || r.f < p.f) continue;
    const sec = (r.n - p.n) / 1000;
    const st = meterState(i), stable = meter[i] && meter[i].st === st;   // chi ghi log khi trang thai giu nguyen ca chu ky do (so lieu khong bi tron 2 trang thai)
    meter[i] = { fps: Math.round((r.f - p.f) / sec), tmr: Math.round((r.t - p.t) / sec * 10) / 10, st, at: Date.now() };
    const now = Date.now();
    if (stable && (meterLastSt[i] !== st || now - (meterLogAt[i] || 0) > 120000)) {
      meterLastSt[i] = st; meterLogAt[i] = now;
      addLog(i, '[Do FPS] ' + METER_ST_TXT[st] + ': ve ' + meter[i].fps + ' khung/giay | nhip hen gio ' + meter[i].tmr + '/giay');
    }
  }
}
setInterval(() => { sampleMeter().catch(() => {}); }, 5000);

// Acc dang leo thap che do "Xa em ra" (ne don): auto can ve hinh game lien tuc de tinh quy dao -> phai giu view "dang hien" (dat ngoai man hinh), khong duoc an/giam FPS
function needsRender(i) {
  try {
    const a = config.accounts[i]; const c = (a && a.cfg) || {};
    if (!c.on || c.thapAfterMode !== 'ORBIT') return false;
    if (!(c.thapNeDon || (c.afterDailyEnabled && c.thap && !c.afterDailyFarm))) return false;
    const x = tele[i] && tele[i].d && tele[i].d.x;
    return !!(x && x.tower);
  } catch (e) { return false; }
}
let lastRenderSig = '';
function renderSig() { let s = ''; for (let i = 0; i < nAcc(); i++) s += (alive(i) && needsRender(i)) ? '1' : '0'; return s; }
function applyLayout() {
  const gb = (gameBounds.width > 10 && gameBounds.height > 10) ? gameBounds : { x: 0, y: 0, width: 1000, height: 700 };
  let cw = 1280, ch = 820;
  try { const cb = panel.getContentBounds(); cw = cb.width; ch = cb.height; } catch (e) {}
  lastRenderSig = renderSig();
  for (let i = 0; i < nAcc(); i++) {
    if (!alive(i)) continue;
    const v = games[i].view;
    const show = i === activeGame && gameBounds.width > 10 && gameBounds.height > 10;
    const cell = gridCells ? gridCells.find((c) => c.i === i) : null;
    try {
      if (cell) {
        v.setBounds({ x: Math.round(cell.x), y: Math.round(cell.y), width: Math.max(10, Math.round(cell.width)), height: Math.max(10, Math.round(cell.height)) });
        v.setVisible(true);
        const z = Math.max(0.3, Math.min(1, Number(cell.zoom) || 1));
        if (gridScale === 'emu') {
          // 08/12: zoom trang < 1 lam devicePixelRatio < 1 -> canh game (canvas) ve sai (toi/den, mat hoat anh) du nut van hien.
          // Gia lap: trang van rong nhu tab rieng (dpr goc, zoom 1), chi thu nho hinh ra o -> game ve y nhu khi mo tab rieng.
          setZoomTrue(i, v, 1);   // zoom cu (ban 116-117) duoc Chromium LUU theo acc -> log 118 'dpr 0.58': luon kiem tra zoom that
          if (z >= 0.999 && !gridMob) emuOff(i, v);
          else {
            const vw = Math.round(cell.width / z), vh = Math.round(cell.height / z), sig = vw + 'x' + vh + '@' + z + (gridMob ? 'm' : '');
            if (emuSig[i] !== sig) {
              const first = !emuSig[i]; emuSig[i] = sig;
              try {
                v.webContents.enableDeviceEmulation({ screenPosition: 'desktop',   // o Doc: trang rong ~420px (nhu dien thoai) -> game tu doi sang giao dien mobi (da thu Electron 33: 420x980, bam dung toa do)
                 screenSize: { width: vw, height: vh }, viewPosition: { x: 0, y: 0 }, deviceScaleFactor: 0, viewSize: { width: vw, height: vh }, scale: z });
              } catch (eE) { addLog(i, '[Luoi] gia lap loi: ' + (eE && eE.message)); }
              setTimeout(() => { runJs(i, UI_DIAG_JS).then((r) => { if (r) addLog(i, '[Luoi] o ' + Math.round(cell.width) + 'x' + Math.round(cell.height) + (gridMob ? ' (doc, kieu mobi)' : '') + ' -> game ve ' + r + ' thu ' + z); }); }, 2000);
            }
          }
        } else {
          emuOff(i, v);
          setZoomTrue(i, v, z);
        }
        continue;
      }
      setZoomTrue(i, v, 1);
      emuOff(i, v);
      if (show) { v.setBounds(gameBounds); v.setVisible(true); }
      // Acc khong dang xem van phai "dang hien" (dat ngoai man hinh, giam FPS) de game tiep tuc chay (chuyen map, hoi sinh...) — neu an han thi Chromium dung ve hinh va game dung hinh den khi bam chuot vao
      // Acc nen: dat ra ngoai HAN cua so thi vai phut sau Chromium ha con ~1 khung/giay (do duoc) -> nhan vat dung.
      // Nay de DUNG 1 diem anh cua acc nen nam trong goc duoi-phai cua so (gan nhu khong thay) de van duoc coi la dang hien.
      else if (needsRender(i) || ((config.hide || {}).keepBgRender !== false)) { v.setBounds({ x: cw - 1, y: ch - 1, width: gb.width, height: gb.height }); v.setVisible(true); }
      else { v.setVisible(false); }
    } catch (e) {}
  }
  applyPerfAll();
}
// Danh thuc dinh ky cac game dang chay nen (tranh tab dung im sau khi chet / bi day ra khoi thap, chi chay lai khi bam vao)
setInterval(() => {
  try {
    for (let i = 0; i < nAcc(); i++) {
      if (!alive(i)) continue;
      const w = games[i].view.webContents;
      if (w.isDestroyed() || w.isLoading()) continue;
      try { w.sendInputEvent({ type: 'mouseMove', x: 3, y: 3 }); } catch (e) {}
      try { w.invalidate(); } catch (e) {}
    }
  } catch (e) {}
}, 20000);
function openGame(i) {
  if (i < 0 || i >= nAcc()) return;
  if (alive(i)) { applyLayout(); return; }
  const acc = config.accounts[i];
  const view = new WebContentsView({
    webPreferences: {
      partition: 'persist:acc' + pidOf(i), preload: path.join(__dirname, 'preload-game.js'),
      contextIsolation: false, nodeIntegration: false, sandbox: false, backgroundThrottling: false
    }
  });
  try { view.setBackgroundColor('#000000'); } catch (e) {}
  games[i] = { view, lastInput: Date.now() };
  panel.contentView.addChildView(view);
  view.setVisible(false);
  const w = view.webContents;
  w.setWindowOpenHandler(({ url }) => { try { shell.openExternal(url); } catch (e) {} return { action: 'deny' }; });
  // Loi mang / may chu bao tri: khong bao gio bo cuoc, tu tai lai (nhanh 5 lan dau, sau do moi phut)
  const retryLoad = (code, desc) => {
    if (!alive(i) || games[i].view.webContents !== w) return;
    const g = games[i];
    g.failN = (g.failN | 0) + 1;
    if (g.failN === 6) addNotice(i, 'Tab ' + (i + 1) + ': không vào được game', 'Máy chủ không phản hồi hoặc mất mạng (' + desc + ') — app tự tải lại mỗi phút cho tới khi vào được');
    const delay = code === -105 ? 30000 : (g.failN > 5 ? 60000 : 2500 * g.failN);
    clearTimeout(g.retryT);
    g.retryT = setTimeout(() => { try { if (alive(i) && games[i] === g) w.loadURL(config.accounts[i].url || GAME_URL); } catch (e) {} }, delay);
    addLog(i, 'Tai game that bai (' + desc + ') -> thu lai sau ' + Math.round(delay / 1000) + 's');
  };
  w.on('did-fail-load', (ev, code, desc, url, isMain) => {
    if (!isMain || code === -3) return;
    retryLoad(code, desc);
  });
  // (18/12) Cloudflare 520–527 (VD 522 Connection timed out), 502/503/504: trang lỗi vẫn "tải xong" nên did-fail-load không chạy → tự tải lại
  w.on('did-navigate', (ev, url, httpCode) => {
    if ((httpCode | 0) >= 500) { if (games[i]) games[i].httpErr = true; retryLoad(httpCode, 'HTTP ' + httpCode + ' – máy chủ game không phản hồi'); }
    else if (games[i]) games[i].httpErr = false;
  });
  w.on('did-finish-load', () => { try { if (games[i]) games[i].loadAt = Date.now(); } catch (eL) {} try { if (games[i] && !games[i].httpErr && !String(w.getURL()).startsWith('chrome-error')) games[i].failN = 0; } catch (e) {}
    // (18/12) kẹt màn "Đang nạp giao diện & tính năng…" 2 phút (tài nguyên game lỗi 522): chưa có dữ liệu game (S) và không có ô đăng nhập → tải lại
    try { const g0 = games[i], at = g0 && g0.loadAt; setTimeout(() => { try { if (!alive(i) || games[i] !== g0 || g0.loadAt !== at || g0.view.webContents !== w) return; w.executeJavaScript("(function(){try{return (typeof S!=='undefined'&&!!S)||!!document.querySelector('#agPass')}catch(e){return false}})()").then((ok) => { if (!ok && alive(i) && games[i] === g0 && g0.loadAt === at) { addLog(i, '[App] Trang game ket o man tai qua 2 phut (may chu chap chon) -> tu tai lai'); retryLoad(-522, 'kẹt màn tải'); } }).catch(() => {}); } catch (e2) {} }, 120000); } catch (eS) {} setTimeout(() => ensureInjected(i), 1500); applyLowGpu(i); setTimeout(() => { applyHideMap(i); applyPerf(i); }, 2500); setTimeout(() => { try { applyLayout(); } catch (eAL) {} }, 1200); });
  w.on('before-input-event', () => noteInput());
  w.on('render-process-gone', (_e, d) => {
    const why = (d && d.reason) || '?';
    addLog(i, '[App] Trang game bị sập (' + why + (why === 'oom' ? ' – hết bộ nhớ' : '') + ', mã ' + ((d && d.exitCode) || 0) + ') → tự mở lại sau 5 giây');
    flushFileLog();
    setTimeout(() => { try { if (alive(i) && games[i].view.webContents === w) w.loadURL(config.accounts[i].url || GAME_URL); } catch (e) {} }, 5000);
  });
  w.on('unresponsive', () => addLog(i, '[App] Trang game không phản hồi (treo)'));
  // Giu trang game luon "dang hien thi + co focus" de khong bi dung timer/rAF khi o nen hoac sau khi chet/bi day ra khoi thap
  // Hung Ba: mac dinh bao game "dang hien" (de game ve + chay binh thuong khi cua so bi che). Khi KHOA MAY (Win+L) hoac An game (tuy chon)
  // thi bao "dang an" (window.__vlmSetHidden(true)) -> game TU chay bang Worker 50 ms (bgWorkerStart, simulateFrame) khong can ve -> van chay khi Win+L, nhe may.
  // 0.9.16: KHÔNG giấu trạng thái ẩn THẬT nữa (thu nhỏ cửa sổ app / ô bị ẩn → game tự chạy ngầm bằng Worker như trên web).
  // Trước đây luôn báo "đang hiện" → thu nhỏ app thì rAF dừng mà game không bật chạy ngầm → quái/bãi đứng, nhân vật đứng im.
  const keepAliveJs = "(function(){try{if(window.__vlmVis)return;window.__vlmVis=2;var d=document,P=Document.prototype,dh=Object.getOwnPropertyDescriptor(P,'hidden'),dv=Object.getOwnPropertyDescriptor(P,'visibilityState');var realH=function(){try{return !!dh.get.call(d)}catch(e){return false}};var isH=function(){return !!window.__vlmForceHidden||realH()};Object.defineProperty(d,'hidden',{configurable:true,get:isH});Object.defineProperty(d,'visibilityState',{configurable:true,get:function(){return isH()?'hidden':'visible'}});d.hasFocus=function(){return !isH()};window.addEventListener('blur',function(e){if(e.isTrusted&&!isH())e.stopImmediatePropagation()},true);var lastH=isH();d.addEventListener('visibilitychange',function(e){var h=isH();if(e.isTrusted&&h===lastH)e.stopImmediatePropagation();lastH=h},true);window.__vlmSetHidden=function(on){on=!!on;if(!!window.__vlmForceHidden===on)return;window.__vlmForceHidden=on;var h=isH();if(h!==lastH){try{d.dispatchEvent(new Event('visibilitychange'))}catch(e){}}};}catch(e){}})();";
  w.on('dom-ready', () => { try { w.executeJavaScript(keepAliveJs).catch(() => {}); } catch (e) {} setTimeout(() => applyBgMode(i), 2000); });
  w.loadURL(acc.url || GAME_URL);
  if (hidden && config.hide.muteWhenHidden) w.setAudioMuted(true);
  applyLayout();
  pushState();
  addLog(i, 'Da mo game (' + acc.name + ')');
}
function closeGame(i) {
  delete tele[i];
  if (alive(i)) {
    try { panel.contentView.removeChildView(games[i].view); } catch (e) {}
    try { games[i].view.webContents.close(); } catch (e) {}
  }
  delete games[i];
  pushState();
}
function noteInput() {
  lastInputAll = Date.now();
  if (panelDimmed && !hidden) { panelDimmed = false; try { panel.setOpacity(1); } catch (e) {} }
}

// ---------- an / mo / lam mo ----------
const CSS_LOW = "canvas{visibility:hidden!important}*{animation:none!important;transition:none!important}";
let RENDER = '';
const TOOLS = {};
ipcMain.handle('p:tool', (e, target, kind, arg) => {
  const src = TOOLS[kind]; if (!src) return false;
  const list = target === 'all' ? Array.from({ length: nAcc() }, (_, k) => k) : [target | 0];
  let n = 0;
  list.forEach((i) => {
    if (!alive(i)) return;
    let code = src;
    if (kind === 'mode') code = code.split('__MODE__').join(JSON.stringify(String(arg)));
    else if (kind === 'black') code = code.split('__BLACK__').join(arg ? 'true' : 'false');
    else if (kind === 'sell') code = code.split('__TAB__').join(String(i));
    runJs(i, code); n++;
  });
  addLog(-1, 'Cong cu "' + kind + (arg !== undefined ? ' ' + arg : '') + '" -> ' + n + ' acc dang mo');
  return n;
});
function applyHideMap(i) {
  if (!alive(i) || !RENDER) return;
  const on = !!config.hide.hideMap;
  const g = games[i];
  if (!on && !(g && g.mapInjected)) return;   // chua tung bat -> khong can lam gi
  if (g) g.mapInjected = true;
  runJs(i, RENDER.split('__HIDEMAP__').join(on ? 'true' : 'false'));
}
function applyLowGpu(i) {
  if (!alive(i)) return;
  const on = hidden && config.hide.lowGpu && config.hide.lowMode === 'off' && !needsRender(i);   // chi che hinh khi chon "tat han ve hinh"
  runJs(i, "(function(){try{var id='__vlm_lowgpu',e=document.getElementById(id);" +
    (on ? "if(!e){e=document.createElement('style');e.id=id;e.textContent=" + JSON.stringify(CSS_LOW) + ";(document.head||document.documentElement).appendChild(e);}"
        : "if(e)e.remove();") + "}catch(x){}})();");
}
let tray = null;
function updateTray(on) {
  try {
    if (on && (config.hide.mode !== 'dim' || minTrayMode)) {
      if (!tray) {
        let img = nativeImage.createFromPath(path.join(__dirname, 'build', 'icon.png'));
        try { img = img.resize({ width: 16, height: 16 }); } catch (e) {}
        tray = new Tray(img);
        tray.setToolTip('VL Hung Ba — đang chạy ẩn (bấm để hiện)');
        tray.on('click', () => setHidden(false));
        tray.setContextMenu(Menu.buildFromTemplate([
          { label: 'Hiện cửa sổ', click: () => setHidden(false) },
          { label: 'Thoát', click: () => { quitWhy = 'bấm Thoát ở khay'; try { app.quit(); } catch (e) {} } }
        ]));
      }
    } else if (tray) {
      try { tray.destroy(); } catch (e) {}
      tray = null;
    }
  } catch (e) {}
}
function applyHiddenWindow(on) {
  if (!panel || panel.isDestroyed()) return;
  updateTray(on);
  try {
    if (on) {
      if (!savedPanelBounds) savedPanelBounds = panel.getBounds();
      if (config.hide.mode === 'dim' && !minTrayMode) {
        panel.setOpacity(Math.max(0.03, Math.min(0.9, Number(config.hide.dim) || 0.12)));
        panel.setSkipTaskbar(false);
      } else {
        panel.setOpacity(config.hide.offscreen === true ? 0 : 0.01);   // 0.01: gan nhu vo hinh; opacity 0 -> Windows coi la khong hien -> game 1 khung/giay (log build 111)
        panel.setSkipTaskbar(true);
        panel.setIgnoreMouseEvents(true);
        // GOC LOI an lau -> trang xoa + 1 khung/giay: dua cua so ra -32000 (ngoai man hinh) thi Windows/Chromium coi la bi che,
        // ha con 1 khung/giay va lau dan bo luon be mat ve (GPU) -> hien lai trang. Nay GIU cua so tai cho, chi trong suot 100%
        // + chuot xuyen qua + bo focus: van "dang hien" voi he dieu hanh nen game ve binh thuong. config.hide.offscreen=true de dung lai cach cu.
        if (config.hide.offscreen === true) panel.setPosition(-32000, -32000);
        else { try { panel.blur(); } catch (eB) {} }
      }
    } else {
      panel.setIgnoreMouseEvents(false);
      if (savedPanelBounds) { panel.setBounds(savedPanelBounds); savedPanelBounds = null; }
      panel.setOpacity(1);
      panel.setSkipTaskbar(false);
      panelDimmed = false;
    }
  } catch (e) {}
}
// Ve lai toan bo cua so (sau khi hien lai tu che do an / sau khi tien trinh ve hinh GPU sap): tranh trang xoa
function repaintAll(why) {
  try {
    if (panel && !panel.isDestroyed()) {
      panel.webContents.invalidate();
      if (!panel.isMaximized() && !panel.isFullScreen() && !hidden) {
        const b = panel.getBounds();
        panel.setBounds({ x: b.x, y: b.y, width: b.width + 1, height: b.height });
        setTimeout(() => { try { if (panel && !panel.isDestroyed()) panel.setBounds(b); } catch (e) {} }, 80);
      }
    }
  } catch (e) {}
  for (let i = 0; i < nAcc(); i++) { try { if (alive(i)) games[i].view.webContents.invalidate(); } catch (e) {} }
  try { applyLayout(); } catch (e) {}
  if (why) addLog(-1, 'Ve lai cua so (' + why + ')');
}
// Tu phat hien man TRANG XOA (bang dieu khien hoac o game dang hien) -> ve lai; van trang -> tai lai phan do (game tu dang nhap lai)
const whiteHit = {};
async function isWhite(w) {
  try {
    const img = await w.capturePage();
    if (!img || img.isEmpty()) return false;
    const sz = img.getSize();
    if (sz.width < 50 || sz.height < 50) return false;
    const bm = img.resize({ width: 48, height: Math.max(8, Math.round(48 * sz.height / sz.width)) }).toBitmap();
    let n = 0, wh = 0;
    for (let k = 0; k + 3 < bm.length; k += 4) { n++; if (bm[k] > 232 && bm[k + 1] > 232 && bm[k + 2] > 232) wh++; }
    return n > 0 && wh / n > 0.97;
  } catch (e) { return false; }
}
let whiteBusy = false;
async function whiteCheck(why) {
  if (whiteBusy || hidden || !panel || panel.isDestroyed() || panel.isMinimized()) return;
  whiteBusy = true;
  try {
    const targets = [];
    targets.push({ key: 'p', w: panel.webContents, name: 'Bang dieu khien' });
    for (let i = 0; i < nAcc(); i++) {
      if (!alive(i)) continue;
      let b = null; try { b = games[i].view.getBounds(); } catch (e) {}
      if (b && b.width > 50 && b.height > 50 && Date.now() - (games[i].loadAt || 0) > 60000) targets.push({ key: 'g' + i, w: wc(i), name: 'Game acc ' + (i + 1), i });
    }
    for (const t of targets) {
      if (!(await isWhite(t.w))) { whiteHit[t.key] = 0; continue; }
      whiteHit[t.key] = (whiteHit[t.key] || 0) + 1;
      if (whiteHit[t.key] === 1) { try { t.w.invalidate(); } catch (e) {} repaintAll(''); continue; }   // lan 1: ve lai, kiem tra lai lan sau
      whiteHit[t.key] = 0;
      addLog(t.i == null ? -1 : t.i, t.name + ' bi TRANG XOA (' + why + ') -> tu tai lai');
      try { if (t.i == null) panel.reload(); else { games[t.i].loadAt = Date.now(); t.w.reload(); } } catch (e) {}
    }
  } finally { whiteBusy = false; }
}
setInterval(() => whiteCheck('kiem tra dinh ky'), 45000);
// Che do chay ngam cua game (Worker): bat khi khoa may, hoac khi An game neu bat tuy chon hide.bgGame (mac dinh bat)
function bgWanted() { return screenLocked || (hidden && (config.hide || {}).bgGame !== false); }
function applyBgMode(i) {
  if (!alive(i)) return;
  runJs(i, "(function(){try{if(window.__vlmSetHidden)window.__vlmSetHidden(" + (bgWanted() ? 'true' : 'false') + ");}catch(e){}})();");
}
let bgLast = false;
function applyBgModeAll(why) {
  const on = bgWanted();
  for (let i = 0; i < nAcc(); i++) applyBgMode(i);
  if (on !== bgLast) { bgLast = on; addLog(-1, on ? '[Chạy ngầm] ' + why + ' → game tự chạy ngầm (không cần vẽ hình), auto vẫn chạy' : '[Chạy ngầm] ' + why + ' → game vẽ lại bình thường'); }
}
function setHidden(on, fromMinimize) {
  if (!on) minTrayMode = false;
  if (on && !hotkeyOk && !fromMinimize) { addLog(-1, 'Khong the an: phim tat "' + config.hide.key + '" chua dang ky duoc (bi trung?). Doi phim khac o tab An game.'); return; }
  hidden = !!on;
  for (let i = 0; i < nAcc(); i++) {
    if (!alive(i)) continue;
    try { wc(i).setAudioMuted(hidden && !!config.hide.muteWhenHidden); } catch (e) {}
    applyLowGpu(i);
  }
  applyPerfAll();
  applyHiddenWindow(hidden);
  applyBgModeAll(hidden ? 'Ẩn game' : 'Hiện game');
  pushState();
  if (!hidden) {
    setTimeout(() => repaintAll(''), 350);
    setTimeout(() => whiteCheck('sau khi hien lai'), 2500);
    setTimeout(() => whiteCheck('sau khi hien lai'), 6000);
  }   // hien lai: ep ve lai (tranh trang xoa sau khi an + mat mang)
}
function registerHotkey() {
  try { globalShortcut.unregisterAll(); } catch (e) {}
  hotkeyOk = false;
  try { hotkeyOk = globalShortcut.register(config.hide.key || 'Ctrl+Q', () => setHidden(!hidden)); } catch (e) { hotkeyOk = false; }
  pushState();
}
// Tu lam mo khi ban khong thao tac
setInterval(() => {
  const sec = Number(config && config.hide && config.hide.autoDimSec) || 0;
  if (!sec || hidden || !panel || panel.isDestroyed()) return;
  if (!panelDimmed && Date.now() - lastInputAll > sec * 1000 && !panel.isFocused()) {
    panelDimmed = true;
    try { panel.setOpacity(Math.max(0.05, Math.min(0.9, Number(config.hide.dim) || 0.12))); } catch (e) {}
  }
}, 2000);

// ---------- dinh ky: giu auto + dang nhap + qua ngay moi ----------
setInterval(() => { for (let i = 0; i < nAcc(); i++) { ensureInjected(i); if (gridCells) applyGridCover(i); } }, 20000);
setInterval(() => { for (let i = 0; i < nAcc(); i++) loginStep(i); }, 5000);
setInterval(() => { if (bgWanted()) for (let i = 0; i < nAcc(); i++) applyBgMode(i); }, 30000);
let lastMid = '', lastNew = '';
setInterval(() => {
  const v = vnNow();
  const key = v.getUTCFullYear() + '-' + v.getUTCMonth() + '-' + v.getUTCDate();
  const h = v.getUTCHours(), m = v.getUTCMinutes(), s = v.getUTCSeconds();
  if (h === 0 && m === 0 && s === 0 && lastMid !== key) {
    lastMid = key;
    for (let i = 0; i < nAcc(); i++) {
      const c = config.accounts[i].cfg || {};
      if (alive(i) && c.on && c.theGiaoDich) runJs(i, "(function(){try{var a=window.__vlmAuto;if(a&&a.onMidnight000000)a.onMidnight000000(" + JSON.stringify(c) + ");}catch(e){}})();");
    }
  }
  if (h === 0 && m === 0 && s >= 1 && s <= 5 && lastNew !== key) {
    lastNew = key;
    for (let i = 0; i < nAcc(); i++) {
      const c = config.accounts[i].cfg || {};
      if (alive(i) && c.on) runJs(i, "(function(){try{var a=window.__vlmAuto;if(a&&a.onNewVnDay)a.onNewVnDay(" + JSON.stringify(c) + ");}catch(e){}})();");
    }
  }
}, 500);

// ---------- IPC tu trang game ----------
function notify(title, body) {
  if (hidden && !config.hide.notifyWhenHidden) return;
  try { if (Notification.isSupported()) new Notification({ title, body }).show(); } catch (e) {}
}
ipcMain.on('g:log', (e, i, m) => addLog(i, m));
// ---------- Dò dữ liệu: lưu ảnh chụp dữ liệu game ra file (thư mục userData/do-du-lieu) ----------
const probeDir = () => path.join(app.getPath('userData'), 'do-du-lieu');
ipcMain.on('g:closeBlocked', (e) => {
  for (let i = 0; i < nAcc(); i++) {
    if (alive(i) && games[i].view.webContents === e.sender) { addLog(i, '[Ủy Thác] Game xin đóng cửa sổ – app đã chặn (các acc khác vẫn chạy). Acc này đang Ủy Thác, app không tự tải lại.'); break; }
  }
});
ipcMain.on('g:probe', (e, i, j) => {
  try {
    fs.mkdirSync(probeDir(), { recursive: true });
    const a = config.accounts[i] || {};
    const name = 'acc' + (i + 1) + '-' + String(a.name || '').replace(/[^\w-]+/g, '_').slice(0, 20) + '-' + vnNow().toISOString().slice(0, 19).replace(/[:T]/g, '-') + '.json';
    fs.writeFileSync(path.join(probeDir(), name), j);
    addLog(i, '[Dò dữ liệu] Đã lưu ' + name + ' (' + Math.round(j.length / 1024) + ' KB)');
  } catch (err) { addLog(i, '[Dò dữ liệu] Lỗi lưu file: ' + err.message); }
});
ipcMain.handle('p:probe', async (e, i) => {
  if (!alive(i)) return '';
  await ensureInjected(i);
  const n = await runJs(i, "(window.__vlmAuto&&window.__vlmAuto.probe)?window.__vlmAuto.probe('bấm tay'):0");
  return n ? Math.round(n / 1024) + ' KB' : '';
});
ipcMain.handle('p:logDir', () => { try { flushFileLog(); shell.openPath(logDir()); } catch (e) {} return true; });
ipcMain.handle('p:probeDir', () => {
  try {
    fs.mkdirSync(probeDir(), { recursive: true });
    // kèm nhật ký gần nhất để gửi cùng
    fs.writeFileSync(path.join(probeDir(), 'nhat-ky.txt'), logBuf.map((r) => r.t + ' [acc' + (r.i + 1) + '] ' + r.msg).join('\n'));
    shell.openPath(probeDir());
  } catch (err) {}
  return true;
});
ipcMain.on('g:alert', (e, i, t, x) => { addNotice(i, t, x); });
ipcMain.on('g:boss', (e, i, t, gold, other) => {
  // Đồ vàng / HKMP đã được báo 1 lần lúc nhặt (g:alert) -> chỉ ghi nhật ký ở đây, không báo trùng
  if (gold) addLog(i, '[Boss] ' + t + ' — vàng: ' + gold + (other ? ' | khác: ' + other : ''));
  else if (other) addLog(i, '[Boss] ' + t + ': ' + other);
});
const tele = {};            // i -> { t, d }
const teleLastPush = {};
ipcMain.on('g:tele', (e, i, j) => {
  let d = null;
  try { d = JSON.parse(j); } catch (x) { return; }
  try {   // Ghi so tang thap theo ngay (gio VN): dau ngay = tang cao nhat hom qua
    const x = d && d.x;
    if (x && x.tower && x.floor > 0) {
      const day = vnNow().toISOString().slice(0, 10);
      config.towerLog = config.towerLog || {};
      const key = String(i);
      let r = config.towerLog[key];
      if (!r) r = config.towerLog[key] = { d: day, start: x.floor, max: x.floor };
      if (r.d !== day) { r = config.towerLog[key] = { d: day, start: r.max, max: Math.max(r.max, x.floor) }; saveConfig(); }
      if (x.floor > r.max) { r.max = x.floor; r.t = Date.now(); if (!r.sv || Date.now() - r.sv > 60000) { r.sv = Date.now(); saveConfig(); } }
    }
    const r2 = config.towerLog && config.towerLog[String(i)];
    if (x && r2) { x.towerMax = r2.max; x.towerStart = r2.start; x.towerDay = r2.d; }
  } catch (eT) {}
  tele[i] = { t: Date.now(), d };
  try { if (renderSig() !== lastRenderSig) applyLayout(); } catch (eR) {}
  const now = Date.now();
  if (now - (teleLastPush[i] || 0) < 1200) return;   // gui cho bang dieu khien toi da ~1 lan/giay/acc
  teleLastPush[i] = now;
  sendPanel('p:tele', { i, t: tele[i].t, d });
});

// ---------- IPC tu bang dieu khien ----------
ipcMain.handle('p:state', () => {
  const running = {};
  for (let i = 0; i < nAcc(); i++) running[i] = !!alive(i);
  return { config, running, hidden, hotkeyOk, ver: VER, appVer: APPVER, build: localBuild(), logs: logBuf.slice(-300), tele, notices };
});
ipcMain.handle('p:save', (e, c) => {
  if (c && Array.isArray(c.accounts)) {
    const oldKey = config.hide.key;
    const oldN = nAcc();
    const incoming = c.accounts.slice(0, MAX_ACC);
    // Chi day cau hinh lai cho acc nao THAT SU doi cau hinh auto (giong ban mobi). Truoc day moi lan luu deu day lai cho TAT CA acc -> setCfg(imm) xoa cooldown + ngat vong dang chay -> cac acc khac dang lam (thap/DT) bi nhay sang viec khac.
    const oldCfgJson = config.accounts.map((a) => JSON.stringify((a && a.cfg) || {}));
    config.accounts = incoming.map((a, i) => Object.assign(config.accounts[i] || newAcc(i), a));
    ensurePids(config.accounts);
    for (let i = nAcc(); i < oldN; i++) closeGame(i);   // acc bi xoa -> dong cua so
    if (c.hide) config.hide = Object.assign(config.hide, c.hide);
    if (c.discord) config.discord = { on: !!c.discord.on, url: String(c.discord.url || '').trim() };
    if (c.gdSet && typeof c.gdSet === 'object') config.gdSet = { main: c.gdSet.main | 0, giu: Math.max(0, +c.gdSet.giu || 0), knb: !!c.gdSet.knb, tu: !!c.gdSet.tu, nguong: Math.max(1, +c.gdSet.nguong || 100) };   // (18/12) gom tiền về acc chính
    if (Array.isArray(c.notiKinds)) config.notiKinds = c.notiKinds.filter((k) => ['quy', 'loi', 'cap', 'khac'].includes(k));
    saveConfig();
    for (let i = 0; i < nAcc(); i++) { if (i >= oldN || oldCfgJson[i] !== JSON.stringify(config.accounts[i].cfg || {})) pushCfg(i); }
    if (oldKey !== config.hide.key) registerHotkey();
    if (hidden) applyHiddenWindow(true);
    for (let i = 0; i < nAcc(); i++) applyHideMap(i);
    applyLayout();
    pushState();
  }
  return true;
});
// Xoa 1 acc bat ky: dong game cua acc do + cac acc phia sau (chi so bi doi), xoa du lieu dang nhap cua acc do, roi mo lai cac acc phia sau dang chay
ipcMain.handle('p:delAcc', (e, i) => {
  i = i | 0;
  if (i < 0 || i >= nAcc() || nAcc() <= 1) return false;
  const reopen = [];
  for (let k = nAcc() - 1; k >= i; k--) { if (k > i && alive(k)) reopen.push(k - 1); closeGame(k); }
  const dead = config.accounts.splice(i, 1)[0];
  try { session.fromPartition('persist:acc' + (Number.isInteger(dead.pid) ? dead.pid : i)).clearStorageData(); } catch (eS) {}
  saveConfig();
  addLog(i, 'Da xoa tai khoan ' + (dead.name || ''));
  pushState();
  setTimeout(() => { reopen.forEach((k) => { try { openGame(k); } catch (eO) {} }); }, 800);
  return true;
});
ipcMain.handle('p:open', (e, i) => { openGame(i | 0); return true; });
ipcMain.handle('p:close', (e, i) => { closeGame(i | 0); return true; });
ipcMain.handle('p:reload', (e, i) => { if (alive(i | 0)) wc(i | 0).reloadIgnoringCache(); return true; });
ipcMain.handle('p:layout', (e, d) => {
  if (d && typeof d === 'object') {
    gameBounds = { x: Math.round(d.x) | 0, y: Math.round(d.y) | 0, width: Math.round(d.width) | 0, height: Math.round(d.height) | 0 };
    activeGame = (typeof d.active === 'number') ? d.active : -1;
    applyLayout();
  }
  return true;
});
ipcMain.handle('p:hide', () => { setHidden(!hidden); return hidden; });
ipcMain.handle('p:grid', (e, d) => {
  if (d && Array.isArray(d.cells)) { gridCells = d.cells.map((c) => ({ i: c.i | 0, x: +c.x || 0, y: +c.y || 0, width: +c.width || 0, height: +c.height || 0, zoom: +c.zoom || 1 })); gridCover = !!d.cover; gridScale = d.scale === 'zoom' ? 'zoom' : 'emu'; gridMob = !!d.mob; }
  else { gridCells = null; gridCover = false; }
  applyLayout();
  for (let i = 0; i < nAcc(); i++) applyGridCover(i);
  return true;
});
// "Che o": lop den chi de che (khong bat chuot, khong doi cach game chay), re chuot vao trang thi tu an
// (08/12 anh user: lop den chi che duoc canh game, cac nut/khung chat cua game co z-index cao van noi len tren -> trong nhu 'mat hoat anh'.
//  Nay lam mo TOAN BO trang (body opacity 0, nen den) khi chuot khong nam tren o; re chuot vao la hien lai het. Game van chay/ve nhu cu.)
const COVER_CSS = 'html{background:#000!important}html:not(:hover) body{opacity:0!important}#__vlmCov{display:none}';
function applyGridCover(i) {
  if (!alive(i)) return;
  const on = !!(gridCells && gridCover && gridCells.some((c) => c.i === i));
  runJs(i, "(function(){try{var s=document.getElementById('__vlmCovS'),d=document.getElementById('__vlmCov');" +
    (on ? "if(!s){s=document.createElement('style');s.id='__vlmCovS';s.textContent=" + JSON.stringify(COVER_CSS) + ";(document.head||document.documentElement).appendChild(s);}" +
          "if(!d){d=document.createElement('div');d.id='__vlmCov';(document.body||document.documentElement).appendChild(d);}"
        : "if(s)s.remove();if(d)d.remove();") + "}catch(e){}})();");
}

// ---------- khoi dong ----------
function createPanel() {
  panel = new BrowserWindow({
    width: 1280, height: 820, minWidth: 980, minHeight: 640, title: 'VL Hung Ba', icon: path.join(__dirname, 'build', 'icon.png'), backgroundColor: '#0f1419', autoHideMenuBar: true,
    webPreferences: { preload: path.join(__dirname, 'preload-panel.js'), contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  panel.setMenuBarVisibility(false);
  panel.loadFile(path.join(__dirname, 'panel', 'index.html'));
  panel.webContents.on('before-input-event', () => noteInput());
  panel.on('close', () => { if (!quitWhy) quitWhy = 'đóng cửa sổ app'; });
  panel.on('closed', () => { panel = null; app.quit(); });
  // Bang dieu khien bi sap / treo -> ghi log + tu tai lai (tranh cua so trang xoa)
  panel.webContents.on('render-process-gone', (_e, d) => {
    const why = (d && d.reason) || '?';
    addLog(-1, 'Bang dieu khien bi sap (' + why + ') -> tu tai lai');
    setTimeout(() => { try { if (panel && !panel.isDestroyed()) panel.reload(); } catch (e) {} }, 800);
  });
  panel.on('unresponsive', () => addLog(-1, 'Bang dieu khien khong phan hoi (treo)'));
  // Doi kich thuoc cua so -> dat lai acc nen dung goc duoi-phai (1 diem anh trong cua so)
  let rzT = null;
  const relayout = () => { clearTimeout(rzT); rzT = setTimeout(() => { try { applyLayout(); } catch (e) {} }, 150); };
  panel.on('resize', relayout); panel.on('maximize', relayout); panel.on('unmaximize', relayout);
  panel.on('responsive', () => addLog(-1, 'Bang dieu khien phan hoi lai'));
  // Thu nho: Windows dung ve CA cua so khi thu nho that (do duoc 0-1 khung/giay -> nhan vat dung im).
  // Cach cu "thu nho gia" (build 67-68) lam cua so trang xoa -> BO. Nay: thu nho = chuyen sang che do "An game" san co
  // (da do 30 khung/giay, chay on), cua so vao KHAY HE THONG; bam bieu tuong HN o khay hoac phim tat de hien lai.
  panel.on('minimize', () => {
    if (!panel || panel.isDestroyed() || hidden || (config.hide || {}).minToTray === false) return;
    try { savedPanelBounds = panel.getNormalBounds(); panel.setOpacity(0); panel.restore(); } catch (e) {}
    minTrayMode = true;
    setHidden(true, true);
    if (!minTrayNoted) { minTrayNoted = true; addLog(-1, 'Thu nho: app vao khay he thong (canh dong ho) va VAN CHAY game. Bam bieu tuong HN o khay hoac ' + (config.hide.key || 'Ctrl+Q') + ' de hien lai.'); }
  });
}
let minTrayMode = false, minTrayNoted = false;

const os = require('os');

// ---------- don RAM dinh ky + tu tai lai khi qua nang ----------
const ramReloadAt = {};
function gcAll() {
  for (let i = 0; i < nAcc(); i++) {
    if (!alive(i)) continue;
    runJs(i, "(function(){try{if(window.gc)window.gc();}catch(e){}})();");
    try { wc(i).session.clearCodeCaches({}).catch(() => {}); } catch (e) {}
  }
}
function ramGuard() {
  const h = (config && config.hide) || {};
  gcAll();
  const lim = Number(h.ramLimitMB) || 0;
  if (!lim) return;
  let metrics = []; try { metrics = app.getAppMetrics(); } catch (e) { return; }
  for (let i = 0; i < nAcc(); i++) {
    if (!alive(i)) continue;
    let pid = 0; try { pid = wc(i).getOSProcessId(); } catch (e) {}
    const m = metrics.find((x) => x.pid === pid);
    const mb = m ? Math.round(m.memory.workingSetSize / 1024) : 0;
    // 09/12 (giong ban Vo Lam Luoi): game ro bo nho theo gio (400 -> 900+ MB sau ~6 gio). Chi tai lai khi acc da chay >= 2 gio, ngoai khung Boss HK
    // (12:00 / 15:30 / 19:30 / 22:00, truoc 5 phut - sau 40 phut), moi lan quet (3 phut) toi da 1 acc -> cac acc khong tai lai cung luc.
    const vn = new Date(Date.now() + 7 * 3600e3), mi = vn.getUTCHours() * 60 + vn.getUTCMinutes();
    const bossWin = (Math.floor(mi / 60) % 3 === 0 && mi % 60 < 35) || (Math.floor(mi / 60) % 3 === 2 && mi % 60 >= 55);   // khung Lửa Trại (00,03,…,21h, 30 phút)
    const kicked = !!(tele[i] && tele[i].d && tele[i].d.x && tele[i].d.x.kicked);   // acc dang dang nhap noi khac: khong tai lai (se tu dang nhap -> da nguoi kia ra)
    const uyThac = !!(tele[i] && tele[i].d && tele[i].d.x && tele[i].d.x.uyThac);   // dang Uy Thac: tai lai trang = huy Uy Thac
    if (kicked || uyThac) continue;
    const ranLong = Date.now() - ((games[i] && games[i].loadAt) || 0) >= 2 * 3600e3;
    if (mb > lim && ranLong && !bossWin && Date.now() - (ramReloadAt[i] || 0) > 3 * 3600e3 && i !== activeGame) {
      ramReloadAt[i] = Date.now();
      addLog(i, 'RAM ' + mb + ' MB > ' + lim + ' MB (da chay ' + Math.round((Date.now() - games[i].loadAt) / 3600e3) + ' gio) -> tu tai lai de giai phong (acc se tu dang nhap lai)');
      try { games[i].loadAt = Date.now(); wc(i).reloadIgnoringCache(); } catch (e) {}
      break;
    }
  }
}
setInterval(ramGuard, 3 * 60 * 1000);

// ---------- tu cap nhat: kiem tra GitHub Releases, bao len bang + chuong, nguoi dung bam "Cap nhat ngay" moi tai & khoi dong lai ----------
const REPO = 'samtq2019-hub/volamhungba-auto';
function localBuild() { const m = /(\d+)\s*$/.exec(app.getVersion() || ''); return m ? parseInt(m[1], 10) : 0; }
// state: none | checking | latest | available | downloading | ready | error | dev
const updState = { state: 'none', ver: '', cur: String(localBuild()), pct: 0, msg: '', url: '', size: 0, file: '' };
let updNotified = '';
function pushUpd() { sendPanel('p:upd', updState); }
function updSet(st, msg, backMs) {
  updState.state = st; updState.msg = msg || ''; pushUpd();
  if (backMs) setTimeout(() => { if (updState.state === st) { updState.state = 'none'; updState.msg = ''; pushUpd(); } }, backMs);
}
async function checkUpdate(manual) {
  updState.cur = String(localBuild());
  if (!app.isPackaged || !process.env.PORTABLE_EXECUTABLE_FILE) { if (manual) updSet('dev', 'Chỉ cập nhật được khi chạy file VoLamHungBaPC.exe', 8000); return; }
  if (updState.state === 'downloading' || updState.state === 'ready' || updState.state === 'checking') return;
  const wasAvail = updState.state === 'available';
  if (manual) updSet('checking');
  try {
    // Doc so build tu file pc-build.txt dinh kem ban phat hanh (link tai truc tiep, KHONG bi gioi han 60 lan/gio nhu api.github.com -> loi HTTP 403).
    // Ban phat hanh cu chua co file nay thi moi hoi API.
    const base = 'https://github.com/' + REPO + '/releases/download/pc-latest/';
    let remote = 0, asset = null;
    try {
      const t = await net.fetch(base + 'pc-build.txt', { headers: { 'User-Agent': 'VoLamHungBaPC' }, cache: 'no-store' });
      if (t.ok) {
        remote = parseInt(String(await t.text()).trim().replace(/[^\d]/g, ''), 10) || 0;
        if (remote) asset = { browser_download_url: base + 'VoLamHungBaPC.exe', size: 0 };
      }
    } catch (eT) {}
    if (!remote) {
      const r = await net.fetch('https://api.github.com/repos/' + REPO + '/releases/tags/pc-latest', { headers: { 'User-Agent': 'VoLamHungBaPC', Accept: 'application/vnd.github+json' } });
      if (!r.ok) throw new Error(r.status === 403 || r.status === 429 ? 'GitHub tạm chặn vì kiểm tra quá nhiều lần (HTTP ' + r.status + '), vài phút sau thử lại' : r.status === 404 ? 'Đang có bản mới được tạo, thử lại sau 1–2 phút' : 'HTTP ' + r.status);
      const j = await r.json();
      remote = parseInt(String(j.body || '').trim().replace(/[^\d]/g, ''), 10) || 0;
      asset = (j.assets || []).find((x) => /\.exe$/i.test(x.name));
    }
    if (!asset || !remote) throw new Error('Bản phát hành chưa có file exe');
    if (remote <= localBuild()) {
      if (manual) { updSet('latest', '', 8000); addLog(-1, 'Dang la ban moi nhat (build ' + localBuild() + ')'); }
      else if (!wasAvail) updSet('none');
      return;
    }
    updState.ver = String(remote); updState.url = asset.browser_download_url; updState.size = asset.size || 0;
    updSet('available');
    if (updNotified !== updState.ver) {
      updNotified = updState.ver;
      addLog(-1, 'Co ban PC moi build ' + remote + ' (dang dung build ' + localBuild() + '). Bam "Cap nhat ngay" o thanh ben trai.');
      const rec = { i: -1, ts: Date.now(), title: 'Có bản PC mới (build ' + remote + ')', text: 'Bấm "Cập nhật ngay" ở thanh bên trái để cập nhật' };
      notices.unshift(rec); if (notices.length > 100) notices.length = 100;
      sendPanel('p:notice', rec);
      updAlert(remote);
    }
  } catch (e) {
    const m = e && e.message ? e.message : String(e);
    if (manual) { updSet('error', 'Kiểm tra lỗi: ' + m, 15000); addLog(-1, 'Kiem tra cap nhat loi: ' + m); }
    else if (wasAvail) updSet('available');
  }
}
// 14/12: co ban moi -> bao noi ra ngoai cho de thay: thong bao Windows (bam vao mo app), nhay taskbar; bang tu bat cua so popup (p:upd)
function showPanelFront() {
  try { if (hidden) setHidden(false); } catch (eH) {}
  try { if (panel && !panel.isDestroyed()) { if (panel.isMinimized()) panel.restore(); panel.show(); panel.focus(); } } catch (eP) {}
}
let updAsking = false;
function updAsk(remote) {   // hộp thoại Windows (luôn nằm trên khung game) hỏi cập nhật ngay
  if (updAsking || !panel || panel.isDestroyed()) return;
  updAsking = true;
  dialog.showMessageBox(panel, {
    type: 'info', title: 'Võ Lâm Hùng Bá – có bản PC mới',
    message: 'Có bản PC mới build ' + remote + ' (đang dùng build ' + localBuild() + ').',
    detail: 'Cập nhật xong app tự khởi động lại và mở lại các acc đang chạy (game đăng nhập lại).',
    buttons: ['⬆ Cập nhật ngay', 'Để sau'], defaultId: 0, cancelId: 1, noLink: true
  }).then((r) => { updAsking = false; if (r && r.response === 0) downloadAndApply(); }).catch(() => { updAsking = false; });
}
function updAlert(remote) {
  try { if (panel && !panel.isDestroyed() && !panel.isFocused()) panel.flashFrame(true); } catch (eF) {}
  if (!hidden) updAsk(remote);
  if (hidden && !(config.hide && config.hide.notifyWhenHidden)) return;
  try {
    if (!Notification.isSupported()) return;
    const n = new Notification({ title: 'Võ Lâm Hùng Bá: có bản PC mới (build ' + remote + ')', body: 'Bấm vào đây để mở app và cập nhật ngay.' });
    n.on('click', showPanelFront);
    n.show();
  } catch (eN) {}
}
async function downloadAndApply() {
  if (updState.state === 'ready') return applyUpdate();
  // Kiem tra lai ngay truoc khi tai: luon lay build MOI NHAT (tranh hien build 112 trong khi da co 113 -> phai cap nhat 2 lan)
  if (updState.state === 'available') { try { await checkUpdate(false); } catch (eC) {} }
  if (updState.state !== 'available' || !updState.url) return false;
  updState.pct = 0; updSet('downloading');
  addLog(-1, 'Dang tai ban PC moi build ' + updState.ver + '...');
  try {
    const dl = await net.fetch(updState.url, { headers: { 'User-Agent': 'VoLamHungBaPC' } });
    if (!dl.ok) throw new Error('HTTP ' + dl.status);
    const total = Number(dl.headers.get('content-length')) || updState.size || 0;
    const reader = dl.body.getReader();
    const chunks = []; let got = 0, lastPush = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      chunks.push(Buffer.from(value)); got += value.length;
      const now = Date.now();
      if (total && now - lastPush > 400) { lastPush = now; updState.pct = Math.min(99, Math.floor(got * 100 / total)); pushUpd(); }
    }
    const buf = Buffer.concat(chunks);
    if (buf.length < 20 * 1024 * 1024) throw new Error('File tải về quá nhỏ (' + buf.length + ' byte)');
    const out = path.join(app.getPath('temp'), 'VoLamHungBaPC-new-' + updState.ver + '.exe');
    fs.writeFileSync(out, buf);
    updState.file = out; updState.pct = 100; updSet('ready');
    addLog(-1, 'Da tai xong build ' + updState.ver + ', dang khoi dong lai...');
    setTimeout(applyUpdate, 1200);
    return true;
  } catch (e) {
    const m = e && e.message ? e.message : String(e);
    addLog(-1, 'Tai ban moi loi: ' + m);
    updSet('available', 'Tải lỗi: ' + m + ' — bấm lại để thử');
    return false;
  }
}
// Ghi nho cac acc dang mo de mo lai sau khi cap nhat xong
function reopenFile() { return path.join(app.getPath('userData'), 'reopen-after-update.json'); }
function saveReopen() {
  try { const ids = []; for (let i = 0; i < nAcc(); i++) if (alive(i)) ids.push(i); fs.writeFileSync(reopenFile(), JSON.stringify({ t: Date.now(), ids })); } catch (e) {}
}
function restoreReopen() {
  let d = null;
  try { d = JSON.parse(fs.readFileSync(reopenFile(), 'utf8')); } catch (e) { return; }
  try { fs.unlinkSync(reopenFile()); } catch (e) {}
  if (!d || !Array.isArray(d.ids) || Date.now() - (d.t || 0) > 15 * 60000) return;
  const ids = d.ids.filter((i) => i >= 0 && i < nAcc());
  if (!ids.length) return;
  addLog(-1, 'Da cap nhat xong (build ' + localBuild() + ') -> tu mo lai ' + ids.length + ' acc dang chay truoc do');
  ids.forEach((i, k) => setTimeout(() => { try { openGame(i); } catch (e) {} }, 2500 + k * 3000));
}
function webContents_all() { try { return require('electron').webContents.getAllWebContents(); } catch (e) { return []; } }
function applyUpdate() {
  if (updState.state !== 'ready' || !fs.existsSync(updState.file)) return false;
  const cur = process.env.PORTABLE_EXECUTABLE_FILE;
  if (!cur) return false;
  saveReopen();
  const bat = path.join(app.getPath('temp'), 'volamhungba-update.bat');
  const script = [
    '@echo off', 'set N=0', 'ping 127.0.0.1 -n 3 >nul', ':retry',
    'move /y "' + updState.file + '" "' + cur + '" >nul 2>&1',
    'if errorlevel 1 (', '  set /a N+=1', '  if %N% GTR 60 goto fail', '  ping 127.0.0.1 -n 2 >nul', '  goto retry', ')',
    'start "" "' + cur + '"', 'del "%~f0"', 'exit',
    // Khong thay duoc file (bi khoa / thu muc chi doc): van mo lai ban cu de khong mat app
    ':fail', 'start "" "' + cur + '"', 'del "%~f0"', ''
  ].join('\r\n');
  fs.writeFileSync(bat, script);
  require('child_process').spawn('cmd.exe', ['/c', bat], { detached: true, stdio: 'ignore', windowsHide: true }).unref();
  quitWhy = 'cập nhật bản mới';
  // trang game có thể chặn đóng (beforeunload) → app không tắt, file exe bị khóa, cập nhật thất bại → phải tắt tay. Bỏ qua chặn + ép thoát sau 4 giây
  try { webContents_all().forEach((wc) => { try { wc.on('will-prevent-unload', (ev) => ev.preventDefault()); } catch (e1) {} }); } catch (e0) {}
  setTimeout(() => { try { flushFileLog(); } catch (e2) {} app.exit(0); }, 4000);
  app.quit();
  return true;
}
ipcMain.handle('p:fix', (e, i, key) => {
  i = i | 0; if (!alive(i)) return false;
  if (!/^(stx|stxIdle|pbx|knbDone|khanDone|pldx)$/.test(String(key))) return false;
  runJs(i, "(function(){try{var a=window.__vlmAuto;if(a&&a.clearDay)a.clearDay(" + JSON.stringify(String(key)) + ");}catch(e){}})();");
  return true;
});
ipcMain.handle('p:updState', () => updState);
ipcMain.handle('p:updCheck', () => { checkUpdate(true); return true; });
ipcMain.handle('p:updApply', () => downloadAndApply());

app.whenReady().then(() => {
  try {
    BOOT = fs.readFileSync(path.join(__dirname, 'gen', 'bootstrap.js'), 'utf8');
    LOGIN = fs.readFileSync(path.join(__dirname, 'gen', 'login.js'), 'utf8');
    try { RENDER = fs.readFileSync(path.join(__dirname, 'gen', 'render.js'), 'utf8'); } catch (e2) {}
    ['mode', 'black', 'sell'].forEach((k) => { try { TOOLS[k] = fs.readFileSync(path.join(__dirname, 'gen', 'tool-' + k + '.js'), 'utf8'); } catch (e3) {} });
    const META = JSON.parse(fs.readFileSync(path.join(__dirname, 'gen', 'meta.json'), 'utf8')); VER = META.ver; APPVER = META.appVer || '';
  } catch (e) { console.error('Thieu file gen/*: chay "npm run extract" truoc', e); }
  config = loadConfig();
  try { checkLastExit(); } catch (eX) {}
  psbId = powerSaveBlocker.start('prevent-app-suspension');   // tat man hinh van chay
  // Win+L (khoa may): ghi lai de do FPS trong luc khoa; mo khoa -> ve lai + kiem tra trang xoa
  try {
    powerMonitor.on('lock-screen', () => { screenLocked = true; applyBgModeAll('Máy vừa KHOÁ (Win+L)'); });
    powerMonitor.on('unlock-screen', () => {
      screenLocked = false; applyBgModeAll('Máy đã MỞ KHOÁ');
      setTimeout(() => { try { repaintAll(''); } catch (e) {} }, 500);
      setTimeout(() => { try { whiteCheck('sau khi mo khoa may'); } catch (e) {} }, 3000);
    });
    powerMonitor.on('suspend', () => { addLog(-1, 'May vao che do NGU (sleep): game se dung cho toi khi may thuc'); flushFileLog(); });
    powerMonitor.on('shutdown', () => { quitWhy = 'Windows tắt máy / khởi động lại'; addLog(-1, '[App] Windows đang tắt máy / khởi động lại'); flushFileLog(); writeSess(quitWhy); });
    powerMonitor.on('resume', () => { addLog(-1, 'May thuc day -> tai lai trang thai'); setTimeout(() => { try { repaintAll(''); whiteCheck('sau khi may thuc'); } catch (e) {} }, 3000); });
  } catch (ePm) {}
  createPanel();
  registerHotkey();
  setTimeout(restoreReopen, 1500);
  setTimeout(() => checkUpdate(false), 15000);
  setInterval(() => checkUpdate(false), 15 * 60 * 1000);
});
app.on('second-instance', () => { if (hidden) setHidden(false); if (panel) { if (panel.isMinimized()) panel.restore(); panel.show(); panel.focus(); } });
app.on('before-quit', () => { try { addLog(-1, '[App] Đang tắt app (' + (quitWhy || 'thoát') + ')'); flushFileLog(); writeSess(quitWhy || 'thoát'); } catch (e) {} });
app.on('will-quit', () => { try { globalShortcut.unregisterAll(); if (psbId >= 0) powerSaveBlocker.stop(psbId); } catch (e) {} });
app.on('window-all-closed', () => app.quit());
// Tien trinh ve hinh (GPU) / tien trinh khac bi sap -> ghi log de biet nguyen nhan cua so trang
app.on('child-process-gone', (_e, d) => {
  try { addLog(-1, 'Tien trinh ' + ((d && d.type) || '?') + ' bi sap (' + ((d && d.reason) || '?') + ', ma ' + ((d && d.exitCode) || 0) + ')'); } catch (e) {}
  // GPU sap -> Chromium tu dung lai GPU nhung cua so co the giu man trang -> ep ve lai (neu dang an thi ve lai khi hien)
  if (d && d.type === 'GPU') setTimeout(() => { if (!hidden) repaintAll('sau khi GPU sap'); }, 1500);
});
