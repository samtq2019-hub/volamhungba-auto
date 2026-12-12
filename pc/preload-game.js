'use strict';
// Chay trong trang game (contextIsolation=false) de gia lap AndroidBridge ma auto dang dung.
const { ipcRenderer } = require('electron');
function s(x) { return String(x == null ? '' : x); }
window.__vlmPcApp = true;
// Game goi window.close() sau khi Uy Thac (de dong tab trinh duyet). Trong app, lenh nay dong CA cua so 4 acc -> chan lai, chi bao cho app.
try {
  Object.defineProperty(window, 'close', { configurable: false, writable: false, value: function () { try { ipcRenderer.send('g:closeBlocked'); } catch (e) {} } });
} catch (e) {}   // danh dau dang chay trong app PC (script chi doi cach chay PC khi co co nay; mobile khong co)
window.AndroidBridge = {
  onExcessSellResult: function (i, tok, ok, n, m) { ipcRenderer.send('g:log', i, s(m)); },
  onGameLog: function (i, m) { ipcRenderer.send('g:log', i, s(m)); },
  onGameAlert: function (i, t, x) { ipcRenderer.send('g:alert', i, s(t), s(x)); },
  onBossDrop: function (i, t, gold, other) { ipcRenderer.send('g:boss', i, s(t), s(gold), s(other)); },
  onLiveTelemetry: function (i, j) { ipcRenderer.send('g:tele', i, s(j)); },
  onProbe: function (i, j) { ipcRenderer.send('g:probe', i, s(j)); },
  onGameStateScanned: function () {}
};
