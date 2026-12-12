(function () {
  'use strict';
  // ===== Auto Võ Lâm Hùng Bá – bản 0.1 (DÒ DỮ LIỆU) =====
  // Chạy trong trang game. Chưa tự làm gì trong game: chỉ đọc dữ liệu (S, R, NET, W…), ghi nhật ký,
  // ghi lại các bảng/nút người dùng bấm để học giao diện. Không đọc / không gửi mật khẩu, không gửi NET.token.
  var VER = '__VER__', TAB = __TAB__;
  if (window.__vlmProbeOn) return; window.__vlmProbeOn = true;
  var B = window.AndroidBridge || {};
  function log(m) { try { B.onGameLog && B.onGameLog(TAB, String(m)); } catch (e) {} }
  function alertU(t, x) { try { B.onGameAlert && B.onGameAlert(TAB, String(t), String(x || '')); } catch (e) {} }
  // Biến toàn cục của game là const cấp trên cùng: đọc bằng tên, không có trên window
  function g(name) { try { return (0, eval)('typeof ' + name + "!=='undefined'?" + name + ':undefined'); } catch (e) { return undefined; } }
  var cfg0 = __CFG__ || {};
  function C() { return (window.__vlmAuto && window.__vlmAuto.cfgNow && window.__vlmAuto.cfgNow()) || cfg0; }

  // ---------- tóm tắt giá trị (giới hạn độ sâu / độ dài) ----------
  var SECRET = /token|pass|pwd|secret|sig|cookie|auth/i;
  function brief(v, depth, key) {
    if (key && SECRET.test(key)) return '***';
    var t = typeof v;
    if (v == null || t === 'number' || t === 'boolean') return v;
    if (t === 'string') return v.length > 160 ? v.slice(0, 160) + '…(' + v.length + ')' : v;
    if (t === 'function') return 'fn/' + v.length;
    if (depth <= 0) return Array.isArray(v) ? '[arr ' + v.length + ']' : '{obj ' + Object.keys(v).length + '}';
    if (Array.isArray(v)) {
      var a = v.slice(0, 4).map(function (x) { return brief(x, depth - 1); });
      if (v.length > 4) a.push('…+' + (v.length - 4));
      return a;
    }
    if (v instanceof HTMLElement) return '<' + v.tagName + (v.id ? '#' + v.id : '') + '>';
    var o = {}, ks = Object.keys(v), n = 0;
    for (var i = 0; i < ks.length; i++) {
      if (n++ >= 60) { o['…'] = '+' + (ks.length - 60) + ' khóa'; break; }
      try { o[ks[i]] = brief(v[ks[i]], depth - 1, ks[i]); } catch (e) { o[ks[i]] = '!err'; }
    }
    return o;
  }

  // ---------- biến toàn cục riêng của game ----------
  var BASE = null;
  function baseKeys() {
    if (BASE) return BASE;
    BASE = {};
    try { var f = document.createElement('iframe'); f.style.display = 'none'; document.documentElement.appendChild(f); Object.keys(f.contentWindow).forEach(function (k) { BASE[k] = 1; }); f.remove(); } catch (e) {}
    return BASE;
  }
  function gameGlobals() {
    var b = baseKeys(), out = { fn: [], obj: [], val: [] };
    Object.keys(window).forEach(function (k) {
      if (b[k] || /^(on|webkit|__vlm|AndroidBridge|__)/.test(k)) return;
      var v; try { v = window[k]; } catch (e) { return; }
      var t = typeof v;
      if (t === 'function') out.fn.push(k + '/' + v.length); else if (v && t === 'object') out.obj.push(k); else out.val.push(k + '=' + String(v).slice(0, 40));
    });
    return out;
  }
  function fnSrc(names, max) {
    var o = {};
    names.forEach(function (n) { var f = window[n] || g(n); if (typeof f === 'function') { var s = ''; try { s = Function.prototype.toString.call(f); } catch (e) {} o[n] = s.length > max ? s.slice(0, max) + '…(' + s.length + ')' : s; } });
    return o;
  }
  function visibleUi() {
    var out = [];
    try {
      document.querySelectorAll('button,[role=button],input,select,.tab,[data-tab]').forEach(function (e) {
        if (!e.offsetWidth || out.length >= 400) return;
        out.push(e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).slice(0, 3).join('.') : '') +
          (e.type === 'password' ? ' [mật khẩu]' : ' "' + (e.value && e.tagName === 'INPUT' ? '' : (e.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40)) + '"'));
      });
    } catch (e) {}
    return out;
  }
  function panels() {   // khung đang mở có id (bảng nhiệm vụ, phó bản, túi…)
    var out = [];
    try {
      document.querySelectorAll('[id]').forEach(function (e) {
        if (out.length >= 120 || !e.offsetWidth || e.offsetWidth < 180 || e.offsetHeight < 120) return;
        var cs = getComputedStyle(e); if (cs.position !== 'fixed' && cs.position !== 'absolute') return;
        out.push('#' + e.id + ' ' + e.offsetWidth + 'x' + e.offsetHeight + ' "' + (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 200) + '"');
      });
    } catch (e) {}
    return out;
  }

  // ---------- DÒ DỮ LIỆU ----------
  function probe(why) {
    var S = g('S'), R = g('R'), NET = g('NET'), W = g('W');
    var gl = gameGlobals();
    var netFns = gl.fn.map(function (x) { return x.split('/')[0]; }).filter(function (n) { return /^net|^redeem|^claim|^open|^start|^auto|Tick$|^do[A-Z]|^go[A-Z]|^enter|^buy|^sell|^use[A-Z]|^equip/.test(n); });
    var d = {
      why: why || 'tay', ver: VER, at: new Date().toISOString(), url: location.href, size: innerWidth + 'x' + innerHeight,
      S: brief(S, 3), R: brief(R, 2), NET: brief(NET, 2),
      W: W ? { keys: Object.keys(W), zones: brief(W.zones, 2), town: brief(W.town, 2) } : null,
      STAGES: g('STAGES'),
      zone: (function () { try { var z = g('zoneOf'); return S && z ? brief(z(S.stage), 2) : null; } catch (e) { return String(e); } })(),
      globals: gl, fnSrc: fnSrc(netFns, 1500), ui: visibleUi(), panels: panels(), clicks: CLICKS.slice(-80)
    };
    var j = '';
    try { j = JSON.stringify(d); } catch (e) { j = JSON.stringify({ why: why, err: String(e) }); }
    try { if (B.onProbe) B.onProbe(TAB, j); else log('[Dò] ' + j.slice(0, 3000)); } catch (e) {}
    log('[Dò dữ liệu] ' + (why || '') + ' – ' + Math.round(j.length / 1024) + ' KB' + (S && S.name ? ' · ' + S.name + ' cấp ' + S.lvl : ''));
    return j.length;
  }

  // ---------- ghi lại thao tác bấm (để học bảng / nút) ----------
  var CLICKS = [];
  function idsVisible() { var m = {}; try { document.querySelectorAll('[id]').forEach(function (e) { if (e.offsetWidth > 0) m[e.id] = 1; }); } catch (e) {} return m; }
  document.addEventListener('click', function (ev) {
    try {
      var t = ev.target && ev.target.closest ? ev.target.closest('button,[role=button],a,[id],[data-tab],li,.tab') || ev.target : ev.target;
      if (!t || (t.closest && t.closest('#agPass'))) return;
      var label = (t.tagName || '').toLowerCase() + (t.id ? '#' + t.id : '') + (typeof t.className === 'string' && t.className ? '.' + t.className.trim().split(/\s+/).slice(0, 3).join('.') : '') +
        ' "' + (t.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 50) + '"';
      var before = idsVisible();
      setTimeout(function () {
        var after = idsVisible(), opened = [];
        Object.keys(after).forEach(function (k) { if (!before[k]) opened.push(k); });
        var rec = new Date().toTimeString().slice(0, 8) + ' bấm ' + label + (opened.length ? ' → mở #' + opened.slice(0, 8).join(' #') : '');
        CLICKS.push(rec); if (CLICKS.length > 300) CLICKS.shift();
        if (!C().noClickLog) log('[Bấm] ' + rec);
      }, 700);
    } catch (e) {}
  }, true);

  // ---------- theo dõi trạng thái + số liệu cho bảng Tổng quan ----------
  var wasIn = false, lastProbe = 0;
  function inGame() { var S = g('S'), NET = g('NET'); return !!(S && S.name && NET && NET.user); }
  function tele() {
    var S = g('S'), R = g('R'), NET = g('NET');
    if (!S) return;
    var d = { name: S.name, fac: S.fac, lvl: S.lvl, xp: S.xp, gold: S.gold, knb: S.knb, knbV: S.knbV, stage: S.stage, maxStage: S.maxStage, kills: S.totalKills,
      life: R && R.life, mana: R && R.mana, online: !!(NET && NET.wsConnected), on: !!C().on };
    if (window.__vlmAuto && window.__vlmAuto.tick) return;   // lõi auto (Hoài Niệm) tự gửi số liệu
    try { B.onLiveTelemetry && B.onLiveTelemetry(TAB, JSON.stringify(d)); } catch (e) {}
  }
  function tick() {
    var nowIn = inGame();
    if (nowIn && !wasIn) { var S = g('S'); log('[Vào game] ' + S.name + ' · cấp ' + S.lvl + ' · phái ' + S.fac + ' · bãi ' + S.stage + '/' + S.maxStage); setTimeout(function () { probe('vào game'); lastProbe = Date.now(); }, 4000); }
    if (!nowIn && wasIn) log('[Thoát game] Mất trạng thái đăng nhập');
    wasIn = nowIn;
    if (nowIn && Date.now() - lastProbe > 15 * 60e3 && lastProbe) { lastProbe = Date.now(); probe('định kỳ 15 phút'); }
    tele();
  }
  setInterval(tick, 5000);
  setTimeout(tick, 1500);

  if (window.__vlmAuto) { window.__vlmAuto.probe = probe; window.__vlmAuto.get = g; }
  else window.__vlmAuto = { ver: VER, tab: TAB, setCfg: function (c) { cfg0 = c || {}; }, tick: tick, probe: probe, uiReset: function () {}, get: g };
  log('[Dò dữ liệu] Đã bật (ghi lại bảng / nút bấm, tự dò khi vào game)');
})();
