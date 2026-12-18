'use strict';
(function () {
  // Truy cap api an toan: neu file preload-panel.js cu thieu ham nao thi bo qua ham do, KHONG lam hong ca bang dieu khien
  var API = new Proxy({}, { get: function (_t, k) {
    var f = window.api && window.api[k];
    if (typeof f === 'function') return f;
    return function () { return Promise.resolve(null); };
  } });
  window.addEventListener('error', function (e) {
    try { var b = document.getElementById('accList'); if (b) { var d = document.createElement('div'); d.style.cssText = 'color:#fca5a5;font-size:12px;padding:8px;word-break:break-all'; d.textContent = 'Loi giao dien: ' + (e.message || '') + ' (dong ' + (e.lineno || '?') + ')'; b.appendChild(d); } } catch (x) {}
  });
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var el = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };

  var S = { config: null, running: {}, hidden: false, hotkeyOk: false, sel: 0, logs: [], tab: 'game', ver: '', tele: {} };

  // Bao cho main biet vung hien game (de dat game dung cho trong tab Game)
  var lastLay = '';
  function reportLayout() {
    if (!S.config) return;
    var host = $('#gameHost'); var act = -1; var r = { x: 0, y: 0, width: 0, height: 0 };
    if (S.tab === 'game' && S.running[S.sel]) {
      var b = host.getBoundingClientRect();
      r = { x: b.left, y: b.top, width: b.width, height: b.height }; act = S.sel;
    }
    r.active = act;
    var key = [Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height), act].join(',');
    if (key === lastLay) return; lastLay = key;
    API.setLayout(r);
  }
  // ===== Tab "Nhieu acc": luoi 2 / 4 / 6 o hoac 4 cot doc (giong dien thoai) =====
  var GRID_MODES = [['2', '2 ô', 2, 1], ['4', '4 ô', 2, 2], ['6', '6 ô', 3, 2], ['8', '8 ô', 4, 2], ['9', '9 ô', 3, 3], ['12', '12 ô', 4, 3], ['doc', 'Dọc 4 cột', 4, 1], ['doc6', 'Dọc 6 cột', 6, 1]];
  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} }
  var GR = { mode: lsGet('vlm_grid_mode', '4'), cover: lsGet('vlm_grid_cover', '0') === '1', scale: lsGet('vlm_grid_scale', 'emu') === 'zoom' ? 'zoom' : 'emu', page: +lsGet('vlm_grid_page', '0') || 0, last: '' };
  function gridMode() { for (var k = 0; k < GRID_MODES.length; k++) if (GRID_MODES[k][0] === GR.mode) return GRID_MODES[k]; return GRID_MODES[1]; }
  function gridAccs() { var out = []; if (!S.config) return out; S.config.accounts.forEach(function (a, i) { if (S.running[i]) out.push(i); }); return out; }
  function renderGrid() {
    var bar = $('#gridBar'), host = $('#gridHost'); if (!bar || !host || !S.config) return;
    var md = gridMode(), per = md[2] * md[3], accs = gridAccs(), pages = Math.max(1, Math.ceil(accs.length / per));
    if (GR.page >= pages) GR.page = pages - 1;
    bar.innerHTML = '';
    GRID_MODES.forEach(function (m) {
      var b = el('button', 'btn sm' + (m[0] === GR.mode ? ' on' : ''), m[1]);
      b.onclick = function () { GR.mode = m[0]; GR.page = 0; lsSet('vlm_grid_mode', m[0]); lsSet('vlm_grid_page', 0); renderGrid(); };
      bar.appendChild(b);
    });
    if (pages > 1) {
      // Chia NHOM: nhom 1 = acc 1..N, nhom 2 = acc N+1..2N ... (N = so o cua bo cuc)
      var gw = el('span', 'gridgroups');
      for (var pg = 0; pg < pages; pg++) {
        (function (pg) {
          var a0 = accs[pg * per], a1 = accs[Math.min(accs.length, (pg + 1) * per) - 1];
          var nm0 = (S.config.accounts[a0] || {}).name || ('#' + (a0 + 1)), nm1 = (S.config.accounts[a1] || {}).name || ('#' + (a1 + 1));
          var gb = el('button', 'btn sm' + (pg === GR.page ? ' on' : ''), 'Nhóm ' + (pg + 1));
          gb.title = nm0 + (a1 !== a0 ? ' → ' + nm1 : '');
          gb.onclick = function () { GR.page = pg; lsSet('vlm_grid_page', pg); renderGrid(); };
          gw.appendChild(gb);
        })(pg);
      }
      bar.appendChild(gw);
    }
    var lb = el('label', ''); var cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = GR.cover;
    cb.onchange = function () { GR.cover = cb.checked; lsSet('vlm_grid_cover', GR.cover ? '1' : '0'); GR.last = ''; reportGrid(); toast(GR.cover ? 'Đã bật Che ô: rê chuột vào ô mới hiện hình' : 'Đã tắt Che ô'); };
    lb.appendChild(cb); lb.appendChild(el('span', '', '🕶 Che ô (rê chuột mới hiện)')); bar.appendChild(lb);
    var sc = el('button', 'btn sm', GR.scale === 'zoom' ? '🔍 Thu nhỏ: Zoom cũ' : '🔍 Thu nhỏ: Giống tab riêng');
    sc.title = 'Giống tab riêng: game vẽ đủ cảnh + hoạt ảnh như mở tab riêng rồi thu nhỏ vào ô. Zoom cũ: cách trước (nhẹ hơn chút nhưng cảnh game có thể bị tối).';
    sc.onclick = function () { GR.scale = GR.scale === 'zoom' ? 'emu' : 'zoom'; lsSet('vlm_grid_scale', GR.scale); GR.last = ''; renderGrid(); toast(GR.scale === 'zoom' ? 'Thu nhỏ kiểu Zoom cũ' : 'Thu nhỏ giống tab riêng'); };
    bar.appendChild(sc);
    bar.appendChild(el('span', 'hint', 'Bấm trực tiếp vào ô để chơi tay · "Mở riêng" = xem to ở tab Game'));
    host.innerHTML = '';
    var show = accs.slice(GR.page * per, GR.page * per + per);
    if (!show.length) {
      var em = el('div', 'gempty', 'Chưa có acc nào đang mở game. Mở game ở cột trái (▶ Mở game), acc sẽ tự hiện vào lưới.');
      host.appendChild(em); GR.cells = []; reportGrid(); return;
    }
    GR.cells = show;
    show.forEach(function (i, k) {
      var a = S.config.accounts[i] || {};
      var c = el('div', 'gcell'); c.dataset.i = String(i); c.dataset.k = String(k);
      var hd = el('div', 'ghead');
      hd.appendChild(el('b', '', esc(a.name || ('Acc ' + (i + 1)))));
      var sub = ''; try { sub = lvText(i) || ''; } catch (eLv) {}
      if (sub) hd.appendChild(el('span', 'hint', esc(sub)));
      var op = el('button', 'btn sm', 'Mở riêng'); op.onclick = function () { S.sel = i; showTab('game'); renderSide(); };
      hd.appendChild(op);
      c.appendChild(hd); c.appendChild(el('div', 'gbody', 'Đang tải game…'));
      host.appendChild(c);
    });
    layoutGridCells();
  }
  function layoutGridCells() {
    var host = $('#gridHost'); if (!host) return;
    var md = gridMode(), cols = md[2], rows = md[3], gap = 6;
    var W = host.clientWidth, H = host.clientHeight;
    var cw = (W - gap * (cols + 1)) / cols, ch = (H - gap * (rows + 1)) / rows;
    Array.prototype.forEach.call(host.querySelectorAll('.gcell'), function (c) {
      var k = +c.dataset.k, col = k % cols, row = Math.floor(k / cols);
      c.style.left = (gap + col * (cw + gap)) + 'px'; c.style.top = (gap + row * (ch + gap)) + 'px';
      c.style.width = cw + 'px'; c.style.height = ch + 'px';
    });
    reportGrid();
  }
  function reportGrid() {
    if (!API.setGrid) return;
    if (S.tab !== 'grid' || S.hidden) { if (GR.last !== 'off') { GR.last = 'off'; API.setGrid(null); } return; }
    var host = $('#gridHost'), md = gridMode(), out = [];
    Array.prototype.forEach.call(host ? host.querySelectorAll('.gcell') : [], function (c) {
      var i = +c.dataset.i, b = c.querySelector('.gbody').getBoundingClientRect();
      if (b.width < 20 || b.height < 20) return;
      // He so thu nho: o ngang ~ man PC 1100x700; o doc ~ man dien thoai 420x800
      var z = /^doc/.test(md[0]) ? Math.min(1, b.width / 420, b.height / 800) : Math.min(1, b.width / 1100, b.height / 700);
      out.push({ i: i, x: b.left, y: b.top, width: b.width, height: b.height, zoom: Math.max(0.3, Math.round(z * 100) / 100) });
    });
    var mob = /^doc/.test(md[0]);
    var key = JSON.stringify(out) + (GR.cover ? 'c' : '') + GR.scale + (mob ? 'm' : '');
    if (key === GR.last) return; GR.last = key;
    API.setGrid({ cells: out, cover: GR.cover, scale: GR.scale, mob: mob });
  }
  function renderGameMsg() {
    var m = $('#gameMsg'); var run = !!S.running[S.sel]; m.style.display = run ? 'none' : 'flex'; m.innerHTML = '';
    if (run) return;
    m.appendChild(el('div', '', '<b>' + esc(cur().name) + '</b> chưa mở game'));
    var b = el('button', 'btn pri', '▶ Mở game'); b.onclick = function () { API.openGame(S.sel).then(function () { setTimeout(function () { reportLayout(); }, 100); }); };
    m.appendChild(b);
    m.appendChild(el('div', 'hint', 'Game sẽ hiện ngay trong khung này. Chọn acc khác ở cột trái để chuyển tab.'));
  }

  // ---- gia tri mac dinh cua auto (khop voi ma auto) ----
  var DEFV = { main: 'quest', diemDanh: true, mocCap: true, linhKhi: true, ruongPd: false, ruongPdMin: 300, moHongBao: false, partyRole: 'OFF', partyLeader: '', partyInvite: '', uyThac: false, uyThacTu: 23, uyThacDen: 7, dtBoGold: true, dtGoldMax: 10, dtDoiLdt: true, dtVangTu: 0, dtLdtMoi: false, satThu: false, satThuCap: 90, satThuNgay: 3, satThuGiu: 0, ldtSo: 0, knbGiu: 0,
    pb: true, bossTuan: true, tongSu: true, bossHk: true, luaTrai: true, bossTg: true, tongKim: false, uuTien: 'tg,hk,lt', autoCs: false, pauseSec: 90, farmMap: -2, thapTu: 0, thapReset: false, thapResetMax: 50, thapResetTang: 0, chongKet: true, bossNoRide: true, hkBo: true, hkMaxPhut: 0, tuDangNhapLai: true, tatXoayChieu: true, pkAuto: false, pkBoQua: 'Age', pkChiYeu: true, csNhanh: false, csNhanhLv: 80, csNhanhPb: 'hsl', csNhanhSauDt: true, csNhanhKieu: 'pb', csNhanhSau: 'dt', pbGiuLuot: true, tuCongDiem: true, tnTuDat: false, tnDuDo: true, tnStr: 0, tnDex: 0, tnVit: 0, tnEng: 0, skTheoBang: false };
  var ZONES_VN = ['Dược Vương Cốc (1–10)', 'Hoa Sơn (10–20)', 'Kiếm Các Tây Bắc (20–30)', 'Thục Cương sơn (30–40)', 'Thanh Thành sơn (40–50)', 'Thiên Tâm động (50–60)', 'Hoành Sơn Phái (60–70)', 'Lâm Du Quan (70–80)', 'Chân núi Trường Bạch (80–90)', 'Sa Mạc 1 (90–100)', 'Sa Mạc 2 (100–110)', 'Tiến Cúc động (110–120)', 'Khoả Lang động (120–130)', 'Sa Mạc 3 (130–140)', 'Trường Bạch sơn Nam (140–150)', 'Trường Bạch sơn Bắc (150–160)', 'Phong Lăng độ (160–170)', 'Mạc Cao Quật (170–180)', 'Băng Hà động (180–190)', 'Dương Trung động (190–200)', 'Map Train Cấp 200 (200–250)', 'Map Train Cấp 300 (250–300)'];
  function gv(cfg, k, t) { if (cfg[k] !== undefined) return cfg[k]; if (DEFV[k] !== undefined) return DEFV[k]; return t === 'num' ? 0 : (t === 'text' ? '' : false); }

  var CRAFT_TYPES = [['vukhi', 'Vũ khí'], ['mu', 'Mũ'], ['ao', 'Áo'], ['giay', 'Giày'], ['baotay', 'Bao tay'], ['dailung', 'Đai lưng']];
  var CRAFT_ELEMS = [['ANY', 'Mọi hệ'], ['Kim', 'Kim'], ['Moc', 'Mộc'], ['Thuy', 'Thủy'], ['Hoa', 'Hỏa'], ['Tho', 'Thổ']];
  var CRAFT_LINES = [['noiLuc', 'Nội lực'], ['sinhLuc', 'Sinh lực'], ['theLuc', 'Thể lực'], ['phucHoi', 'Phục hồi sinh lực'], ['chuyenHoa', 'Chuyển hóa ST→nội lực'],
    ['khang', 'Kháng'], ['choang', 'TG choáng'], ['lamCham', 'Làm chậm'], ['doc', 'TG trúng độc'], ['thanPhap', 'Thân pháp'], ['tgPhucHoi', 'TG phục hồi'],
    ['tocDo', 'Tốc độ di chuyển'], ['tocDanh', 'Tốc độ đánh ngoại công'], ['satVatDiem', 'ST vật lý ngoại công (điểm)'], ['satVatPct', 'ST vật lý ngoại công (%)'], ['hutSinh', 'Hút sinh lực']];
  var EV_ITEMS = ['Đại Hồng Bao', 'Hồng Bao', 'Tiên Thảo Lộ Đặc Biệt', 'Tiên Thảo Lộ', 'Quế Hoa Tửu'];

  function parseKv(raw) { var o = {}; String(raw || '').split(';').forEach(function (p) { var i = p.indexOf('='); if (i > 0) o[p.slice(0, i).trim()] = p.slice(i + 1).trim(); }); return o; }
  function buildKv(o) { return Object.keys(o).filter(function (k) { return o[k]; }).map(function (k) { return k + '=' + o[k]; }).join(';'); }

  // ---- luu (tre 400ms) ----
  var saveT = 0;
  function save(msg) {
    clearTimeout(saveT);
    saveT = setTimeout(function () { API.saveConfig(S.config).then(function () { if (msg) toast(msg); }); }, 400);
  }
  function toast(t) { var x = $('#toast'); x.textContent = t; x.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { x.hidden = true; }, 1600); }
  function cur() { return S.config.accounts[S.sel]; }
  function curCfg() { var a = cur(); if (!a.cfg) a.cfg = {}; return a.cfg; }

  // ---- widgets ----
  function mkCheck(label, key, hint) {
    var cfg = curCfg();
    var w = el('label', 'chk');
    var i = el('input'); i.type = 'checkbox'; i.checked = !!gv(cfg, key, 'bool');
    i.onchange = function () { curCfg()[key] = i.checked; save(); if (key === 'on') renderAll(); };
    w.appendChild(i);
    w.appendChild(el('span', '', esc(label) + (hint ? ' <span class="hint">' + esc(hint) + '</span>' : '')));
    return w;
  }
  function mkNum(label, key, hint, max) {
    var cfg = curCfg();
    var f = el('div', 'fld'); f.appendChild(el('label', '', esc(label) + (hint ? ' – ' + esc(hint) : '')));
    var i = el('input'); i.type = 'number'; i.min = 0; if (max) i.max = max; i.value = gv(cfg, key, 'num');
    i.onchange = function () { var v = parseInt(i.value, 10); if (!isFinite(v) || v < 0) v = 0; if (max && v > max) v = max; i.value = v; curCfg()[key] = v; save(); };
    f.appendChild(i); return f;
  }
  function mkText(label, key, ph) {
    var cfg = curCfg();
    var f = el('div', 'fld'); f.appendChild(el('label', '', esc(label)));
    var i = el('input'); i.type = 'text'; i.value = gv(cfg, key, 'text'); i.placeholder = ph || '';
    i.onchange = function () { curCfg()[key] = i.value.trim(); save(); };
    f.appendChild(i); return f;
  }
  function mkSelect(label, key, opts) {
    var cfg = curCfg();
    var f = el('div', 'fld'); f.appendChild(el('label', '', esc(label)));
    var s = el('select');
    opts.forEach(function (o) { var op = el('option', '', esc(o[1])); op.value = o[0]; s.appendChild(op); });
    s.value = gv(cfg, key, 'text');
    s.onchange = function () { curCfg()[key] = s.value; save(); renderSettings(); };
    f.appendChild(s); return f;
  }
  // (0.9.39) 3 ô ưu tiên 1-2-3, mỗi ô chọn 1 trong Boss TG / Boss HK / Lửa Trại, không trùng: chọn món đang ở ô khác thì 2 ô đổi chỗ
  var PRIO_OPT = [['tg', '🌍 Boss Thế Giới'], ['hk', '👑 Boss Hoàng Kim'], ['lt', '🔥 Lửa Trại']];
  function prioArr(v) { var out = []; String(v || 'tg,hk,lt').split(',').forEach(function (k) { k = k.trim(); if (/^(tg|hk|lt)$/.test(k) && out.indexOf(k) < 0) out.push(k); }); ['tg', 'hk', 'lt'].forEach(function (k) { if (out.indexOf(k) < 0) out.push(k); }); return out; }
  function mkPrio() {
    var arr = prioArr(gv(curCfg(), 'uuTien', 'text'));
    var w = el('div', 'grid');
    arr.forEach(function (cur, i) {
      var f = el('div', 'fld'); f.appendChild(el('label', '', 'Ưu tiên ' + (i + 1)));
      var s = el('select');
      PRIO_OPT.forEach(function (o) { var j = arr.indexOf(o[0]); var op = el('option', '', esc(o[1] + (j !== i ? ' (đổi chỗ với ô ' + (j + 1) + ')' : ''))); op.value = o[0]; s.appendChild(op); });
      s.value = cur;
      s.onchange = function () { var a = prioArr(gv(curCfg(), 'uuTien', 'text')), j = a.indexOf(s.value); a[j] = a[i]; a[i] = s.value; curCfg().uuTien = a.join(','); save('Đã đổi thứ tự ưu tiên'); renderSettings(); };
      f.appendChild(s); w.appendChild(f);
    });
    return w;
  }
  function card(title) { var c = el('div', 'card'); c.appendChild(el('h3', '', esc(title))); return c; }

  // ---- sidebar ----
  // Cap do + mon phai duoi ten acc (cap nhat theo du lieu auto gui ve)
  function lvText(i) {
    var tl = S.tele && S.tele[i], x = tl && tl.d && tl.d.x;
    if (!x || !(x.lvl > 0)) return '';
    return (x.ten ? x.ten + ' · ' : '') + 'Cấp ' + x.lvl + (x.cs > 0 ? ' · CS ' + x.cs : '') + (x.phai ? ' · ' + x.phai : '') +
      (x.knb != null ? ' · ' + num(x.knb) + ' KNB' : '') + (x.gold != null ? ' · ' + vanK(x.gold) : '');
  }
  function renderSide() {
    var box = $('#accList'); box.innerHTML = '';
    S.config.accounts.forEach(function (a, i) {
      var run = !!S.running[i];
      var c = el('div', 'acc' + (i === S.sel ? ' sel' : ''));
      var auto = a.cfg && a.cfg.on;
      c.innerHTML = '<div class="nm"><span class="dot' + (run ? ' run' : '') + '"></span>' + esc(a.name) + '</div>' +
        '<div class="lv" data-lv="' + i + '">' + esc(lvText(i)) + '</div>' +
        '<div class="st">' + (run ? 'Đang mở' : 'Chưa mở') + ' · Auto ' + (auto ? 'BẬT' : 'tắt') + '</div>';
      // nút bật / tắt auto riêng cho từng acc ngay ở danh sách bên trái
      var tg = el('button', 'acctg ' + (auto ? 'on' : 'off'), auto ? '■ Tắt auto' : '⚡ Bật auto');
      tg.title = auto ? 'Đang BẬT auto cho acc này – bấm để tắt' : 'Auto đang tắt – bấm để bật cho acc này';
      tg.onclick = function (ev) {
        ev.stopPropagation();
        if (!a.cfg) a.cfg = {};
        a.cfg.on = !auto;
        API.saveConfig(S.config).then(function () { renderAll(); toast((a.cfg.on ? 'Đã BẬT auto: ' : 'Đã tắt auto: ') + a.name); });
      };
      c.appendChild(tg);
      c.onclick = function () { S.sel = i; renderAll(); showTab('game'); setTimeout(function () { try { reportLayout(); } catch (e) {} }, 60); };
      box.appendChild(c);
    });
    var add = el('button', 'btn', '＋ Thêm tài khoản');
    add.onclick = function () {
      if (S.config.accounts.length >= 40) { toast('Tối đa 40 tài khoản'); return; }
      var n = S.config.accounts.length;
      S.config.accounts.push({ name: 'Acc ' + (n + 1), url: 'https://play.volamhungba.io.vn/', user: '', pass: '', autoLogin: true, cfg: {} });
      S.sel = n;
      API.saveConfig(S.config).then(function () { renderAll(); });
    };
    box.appendChild(add);
    $('#btnHide').textContent = (S.hidden ? '👁 Hiện game ' : '🙈 Ẩn game ');
    var sp = el('span', 'hint', '(' + esc(S.config.hide.key) + ')'); $('#btnHide').appendChild(sp);
    $('#hkWarn').hidden = !!S.hotkeyOk;
    $('#ver').textContent = (S.appVer ? 'v' + S.appVer + ' · ' : '') + (S.build ? 'build ' + S.build + ' · ' : '') + (S.ver ? 'auto ' + S.ver : '');
    try { document.title = 'VL Hùng Bá ' + (S.appVer ? 'v' + S.appVer : '') + (S.build ? ' (build ' + S.build + ')' : '') + ' · Sáng lập: Thanh Tùng'; } catch (eT) {}
  }

  // ---- tab dieu khien ----
  function renderCtl() {
    var p = $('#tab-ctl'); p.innerHTML = '';
    var a = cur(), run = !!S.running[S.sel], on = !!(a.cfg && a.cfg.on);
    var c1 = card('Tài khoản: ' + a.name);
    var r = el('div', 'big');
    var bOpen = el('button', 'btn pri', run ? '🎮 Xem game' : '▶ Mở game'); bOpen.onclick = function () { API.openGame(S.sel).then(function () { showTab('game'); }); };
    var bRel = el('button', 'btn', '⟳ Tải lại'); bRel.onclick = function () { API.reloadGame(S.sel); };
    var bClose = el('button', 'btn bad', 'Đóng game'); bClose.onclick = function () { API.closeGame(S.sel); };
    // (18/12) Tải lại tất cả tab đang mở cùng lúc (cách nhau 2 giây cho máy chủ đỡ dồn), khỏi phải vào từng tab
    var bRelAll = el('button', 'btn', '⟳ Tải lại tất cả tab'); bRelAll.onclick = function () {
      var ds = []; S.config.accounts.forEach(function (x, k) { if (S.running[k]) ds.push(k); });
      if (!ds.length) { toast('Chưa có tab game nào đang mở'); return; }
      ds.forEach(function (k, j) { setTimeout(function () { API.reloadGame(k); }, j * 2000); });
      toast('Đang tải lại ' + ds.length + ' tab…');
    };
    r.appendChild(bOpen); r.appendChild(bRel); r.appendChild(bRelAll); r.appendChild(bClose);
    if (S.config.accounts.length > 1) {
      var bDel = el('button', 'btn bad', '🗑 Xóa tài khoản này');
      bDel.onclick = function () {
        var k = S.sel, nm = (S.config.accounts[k] || {}).name || ('Acc ' + (k + 1));
        if (!confirm('Xóa tài khoản "' + nm + '" khỏi app?\n(Game của acc này sẽ đóng, tài khoản + mật khẩu + cài đặt của acc này bị xóa. Các acc phía sau đang mở sẽ tự mở lại.)')) return;
        API.delAcc(k).then(function (ok) {
          if (!ok) { toast('Không xóa được'); return; }
          return API.getState().then(function (st) {
            S.config = st.config; S.running = st.running || {};
            S.sel = Math.min(k, S.config.accounts.length - 1);
            renderAll(); toast('Đã xóa ' + nm);
          });
        });
      };
      r.appendChild(bDel);
    }
    c1.appendChild(r);
    var r2 = el('div', 'row'); r2.style.marginTop = '12px';
    var bAuto = el('button', 'btn ' + (on ? 'bad' : 'pri'), on ? '■ TẮT Auto' : '⚡ BẬT Auto');
    bAuto.onclick = function () { curCfg().on = !on; API.saveConfig(S.config).then(function () { renderAll(); }); };
    r2.appendChild(bAuto);
    r2.appendChild(el('span', 'hint', on ? 'Auto đang chạy cho tài khoản này.' : 'Mở game, đăng nhập rồi bấm BẬT Auto.'));
    c1.appendChild(r2);
    p.appendChild(c1);

    var cT = card('Công cụ nhanh (như thanh công cụ bản mobi)');
    var tg = el('div', 'row'); tg.style.marginTop = '4px';
    function tb(label, kind, arg, tip) { var b = el('button', 'btn', label); b.title = tip || ''; b.onclick = function () { API.tool(S.sel, kind, arg).then(function (n) { toast(n ? 'Đã gửi cho acc đang xem' : 'Acc này chưa mở game'); }); }; return b; }
    function tba(label, kind, arg, tip) { var b = el('button', 'btn', label); b.title = tip || ''; b.onclick = function () { API.tool('all', kind, arg).then(function (n) { toast('Đã gửi cho ' + (n || 0) + ' acc đang mở'); }); }; return b; }
    cT.appendChild(el('div', 'hint', 'Đổi chế độ auto của game (acc đang chọn):'));
    tg.appendChild(tb('📜 Nhiệm Vụ', 'mode', 'Nhiệm Vụ')); tg.appendChild(tb('⚔️ Phó Bản', 'mode', 'Phó Bản')); tg.appendChild(tb('🔥 Luyện Công', 'mode', 'Luyện Công')); tg.appendChild(tb('🗼 Leo Tháp', 'mode', 'Leo Tháp'));
    cT.appendChild(tg);
    var tg2 = el('div', 'row'); tg2.style.marginTop = '8px';
    tg2.appendChild(tb('🌑 Bật màn hình đen', 'black', true)); tg2.appendChild(tb('☀️ Tắt màn hình đen', 'black', false));
    tg2.appendChild(tb('🧹 Bán đồ thừa', 'sell', undefined, 'Bán đồ theo cài đặt bán của game trong túi acc đang chọn'));
    cT.appendChild(tg2);
    var tg3 = el('div', 'row'); tg3.style.marginTop = '8px';
    tg3.appendChild(tba('Tất cả acc: 🌑 màn hình đen', 'black', true)); tg3.appendChild(tba('Tất cả acc: ☀️ tắt đen', 'black', false)); tg3.appendChild(tba('Tất cả acc: 🧹 bán đồ thừa', 'sell'));
    cT.appendChild(tg3);
    var tg4 = el('div', 'row'); tg4.style.marginTop = '8px';
    var bOnAll = el('button', 'btn', '▶ Bật auto tất cả acc');
    bOnAll.title = 'Bật công tắc auto cho mọi tài khoản (các acc chạy song song)';
    bOnAll.onclick = function () { S.config.accounts.forEach(function (x) { if (!x.cfg) x.cfg = {}; x.cfg.on = true; }); API.saveConfig(S.config).then(function () { renderAll(); toast('Đã bật auto cho ' + S.config.accounts.length + ' acc'); }); };
    var bCopyAll = el('button', 'btn', '📋 Dùng cài đặt acc này cho tất cả acc + bật auto');
    bCopyAll.title = 'Chép toàn bộ cài đặt auto của acc đang chọn sang mọi acc (giữ nguyên tổ đội, Phúc Duyên, Hồng Bao của từng acc) rồi bật auto';
    bCopyAll.onclick = function () {
      var src = JSON.parse(JSON.stringify(curCfg())); var keep = ['mailTo', 'partyRole', 'partyLeader', 'partyInvite', 'ruongPd', 'moHongBao', 'uyThac', 'uyThacTu', 'uyThacDen', 'farmMap'];
      S.config.accounts.forEach(function (x, k) { if (k === S.sel) { x.cfg.on = true; return; } var old = x.cfg || {}; var n = JSON.parse(JSON.stringify(src)); keep.forEach(function (q) { if (old[q] !== undefined) n[q] = old[q]; else delete n[q]; }); n.on = true; x.cfg = n; });
      API.saveConfig(S.config).then(function () { renderAll(); toast('Đã áp dụng cài đặt + bật auto cho ' + S.config.accounts.length + ' acc'); });
    };
    tg4.appendChild(bOnAll); tg4.appendChild(bCopyAll);
    cT.appendChild(tg4);
    cT.appendChild(el('div', 'hint', 'Cần mở game và đã vào nhân vật. Kết quả hiện trong tab Nhật ký.'));
    p.appendChild(cT);

    var c2 = card('Thông tin đăng nhập (tự đăng nhập lại khi bị ngắt)');
    var f1 = el('div', 'fld'); f1.appendChild(el('label', '', 'Tên gọi'));
    var i1 = el('input'); i1.type = 'text'; i1.value = a.name; i1.onchange = function () { a.name = i1.value.trim() || a.name; save(); renderSide(); }; f1.appendChild(i1);
    var f2 = el('div', 'fld'); f2.appendChild(el('label', '', 'Địa chỉ game'));
    var i2 = el('input'); i2.type = 'text'; i2.value = a.url; i2.onchange = function () { a.url = i2.value.trim() || 'https://play.volamhungba.io.vn/'; save(); }; f2.appendChild(i2);
    var f3 = el('div', 'fld'); f3.appendChild(el('label', '', 'Tài khoản'));
    var i3 = el('input'); i3.type = 'text'; i3.value = a.user || ''; i3.onchange = function () { a.user = i3.value.trim(); save(); }; f3.appendChild(i3);
    var f4 = el('div', 'fld'); f4.appendChild(el('label', '', 'Mật khẩu'));
    var i4 = el('input'); i4.type = 'password'; i4.value = a.pass || ''; i4.onchange = function () { a.pass = i4.value; save(); }; f4.appendChild(i4);
    c2.appendChild(f1); c2.appendChild(f2); c2.appendChild(f3); c2.appendChild(f4);
    var w = el('label', 'chk'); var ci = el('input'); ci.type = 'checkbox'; ci.checked = a.autoLogin !== false;
    ci.onchange = function () { a.autoLogin = ci.checked; save(); }; w.appendChild(ci); w.appendChild(el('span', '', 'Tự đăng nhập khi gặp màn hình đăng nhập'));
    c2.appendChild(w);
    c2.appendChild(el('div', 'hint', 'Mật khẩu lưu trong máy bạn (file cấu hình), không gửi đi đâu.'));
    p.appendChild(c2);
  }

  // ---- tab cai dat ----
  function grid(items) { var g = el('div', 'grid'); items.forEach(function (x) { g.appendChild(x); }); return g; }
  function renderSettings() {
    var p = $('#tab-set'); var keepScroll = p.scrollTop; p.innerHTML = '';
    var cfg = curCfg();
    var pc0 = card('🔎 Dò dữ liệu game (gửi cho Claude khi cần sửa auto)');
    pc0.appendChild(el('div', 'hint', 'Đọc dữ liệu nhân vật + các bảng / nút đã bấm, lưu ra file. Không ghi mật khẩu, che mã đăng nhập. Bấm <b>Dò ngay</b> rồi <b>Mở thư mục</b>, nén cả thư mục gửi Claude.'));
    var prow = el('div', 'row');
    var pb1 = el('button', 'btn pri', '🔎 Dò ngay (acc đang chọn)'); pb1.onclick = function () { API.probe(S.sel).then(function (r) { toast(r ? 'Đã dò: ' + r : 'Acc chưa mở game'); }); };
    var pb2 = el('button', 'btn', '📂 Mở thư mục dữ liệu dò'); pb2.onclick = function () { API.probeDir(); };
    prow.appendChild(pb1); prow.appendChild(pb2); pc0.appendChild(prow);
    pc0.appendChild(grid([mkCheck('Không ghi các lần bấm nút vào Nhật ký (vẫn lưu trong file dò)', 'noClickLog')]));
    p.appendChild(pc0);
    p.appendChild(el('div', 'hint', 'Cài đặt cho: <b>' + esc(cur().name) + '</b> (tự lưu, áp dụng ngay)'));
    p.lastChild.style.marginBottom = '10px';

    var c = card('Chế độ chính (khi không có hoạt động nào)');
    c.appendChild(grid([mkSelect('Chế độ', 'main', [['quest', '📜 Nhiệm Vụ (Dã Tẩu, Sát Thủ, Đi thuyền rồi luyện công)'], ['farm', '🔥 Luyện Công'], ['tower', '🗼 Leo Tháp']]),
      mkNum('Tạm dừng khi bạn tự bấm trong game (giây)', 'pauseSec', '', 600)]));
    c.appendChild(grid([mkSelect('🗺 Bãi Luyện Công', 'farmMap', [['-2', 'Giữ bãi đang chọn trong game'], ['-1', 'Theo cấp (bãi tốt nhất, tự đổi khi lên cấp)']].concat(ZONES_VN.map(function (n, i) { return [String(i), n]; }))),
      mkNum('Luyện công tới giờ này rồi Leo Tháp (0 = tắt)', 'thapTu', 'giờ VN, leo tới khi gục rồi về luyện công', 23)]));
    c.appendChild(grid([mkCheck('🗼 Reset Tháp về tầng 1 trước khi leo', 'thapReset', 'Mỗi ngày 1 lần, ngay trước giờ Leo Tháp: Reset về tầng 1 để leo lại và nhận lại thưởng các tầng boss (tầng chia hết cho 5). Phí theo kỷ lục: tới tầng 500 là 50 vạn, 501–999 là 100 vạn, 1000–1999 là 150 vạn, từ 2000 là 200 vạn.'),
      mkNum('Chỉ Reset khi phí không quá', 'thapResetMax', 'vạn lượng', 200),
      mkNum('Leo tới tầng này thì Reset (0 = Reset ngay trước khi leo)', 'thapResetTang', 'tầng; sau Reset leo lại từ tầng 1 tới khi gục', 25000)]));
    c.appendChild(grid([mkCheck('🧲 Chống kẹt', 'chongKet', 'Luyện Công hoặc Nhiệm Vụ mà đứng im 15–20 giây, bản đồ không có quái: (Nhiệm Vụ thì đổi sang Luyện Công trước) về Quảng Trường Ba Lăng rồi quay lại bãi cũ / chế độ cũ; vẫn kẹt thì tải lại trang (tối đa 20 phút/lần). Ở bãi còn quái mà đứng yên / 2 phút không hạ quái: bật lại Tự đánh → sang bãi bên cạnh rồi quay lại → tải lại trang. Auto bị treo quá 2 phút thì tự chạy lại'), mkCheck('🐎 Tắt Tự lên ngựa khi đánh Boss', 'bossNoRide', 'Lúc đánh Boss HK / Boss Thế Giới / Boss tuần / Tông Sư: tạm tắt "Tự lên ngựa khi di chuyển" của game (đỡ lên xuống ngựa liên tục làm trễ chiêu), đánh xong bật lại')]));
    c.appendChild(grid([mkCheck('⏱ Tự bỏ Boss HK khi đánh không kịp', 'hkBo', 'Boss Hoàng Kim là boss riêng, chỉ ở 25 phút, hết giờ chưa hạ = không thưởng. Đánh 2 phút để đo tốc độ trừ máu, tính không kịp hạ trước khi boss biến mất (hoặc 3 phút không trừ được máu) thì bỏ, về luyện công. Đang giờ Lửa Trại: đánh 1 phút để đo, kịp hạ trong 10 phút mới đánh tiếp, quá 11 phút thì bỏ, quay lại Lửa Trại'), mkNum('Đánh Boss HK tối đa (phút, 0 = không giới hạn)', 'hkMaxPhut', '', 25)]));
    c.appendChild(grid([mkCheck('🔄 Luôn tắt "Xoay chiêu" của Trợ Thủ', 'tatXoayChieu', 'Ô "Xoay chiêu" ở tab Kỹ năng của Trợ Thủ: bật lên là auto tắt lại (kiểm tra mỗi phút).')]));
    c.appendChild(grid([mkCheck('💀 Tự PK (Đồ Sát) người chơi cùng bản đồ', 'pkAuto', 'Đang luyện công / Nhiệm Vụ ngoài bãi: tự bật PK: Đồ Sát và đánh người chơi khác cùng bản đồ (cần cấp 80 hoặc đã CS; người yếu trước). Không đánh người cùng tổ đội và người có tên bắt đầu bằng chữ ở ô bên cạnh. Thua ai thì 30 phút không đánh lại người đó. Lưu ý: Đồ Sát làm tăng điểm PK (tối đa 10), còn điểm PK thì không về Hòa Bình được.'),
      mkText('Không PK người có tên bắt đầu bằng (cách nhau dấu phẩy)', 'pkBoQua', 'VD: Age')]));
    c.appendChild(grid([mkCheck('🛡 Chỉ PK người yếu hơn (CS thấp hơn, cùng CS thì cấp không cao hơn)', 'pkChiYeu', 'Nên bật: đánh người CS cao hơn thường thua, bị đưa về thành, mất thời gian luyện công / Dã Tẩu. Thua 3 lần trong 10 phút thì tạm dừng PK 30 phút.')]));
    c.appendChild(grid([mkCheck('🔁 Tự đăng nhập lại khi bị ngắt kết nối', 'tuDangNhapLai', 'Bị đăng nhập ở nơi khác / máy chủ ngắt kết nối → chờ 1 phút rồi tự bấm "Tải lại & Đăng nhập lại". Chỉ dừng khi bạn đăng xuất hoặc tắt app.')]));
    c.appendChild(el('div', 'hint', 'Xong mọi hoạt động (Lửa Trại, Boss, Phó bản, Tông Sư…) auto đưa nhân vật về đúng bãi này. Bãi chưa đủ cấp thì tạm luyện ở bãi tốt nhất.'));
    c.appendChild(el('div', 'hint', 'Phần đánh quái, mua thuốc, mặc / bán / sửa đồ, cộng điểm, trả – nhận Dã Tẩu: dùng bảng <b>Trợ Thủ</b> có sẵn của game. Auto này lo lịch hoạt động và chuyển chế độ.'));
    p.appendChild(c);

    c = card('Hoạt động theo giờ (ưu tiên cao nhất: bỏ ngay việc không mất lượt, về Luyện Công rồi đi)');
    c.appendChild(grid([mkCheck('🌍 Boss Thế Giới', 'bossTg', 'Theo lịch hệ thống: mỗi 30 phút (phút 00 và 30), ở tối đa 20 phút, top 10 sát thương có quà'),
      mkCheck('👑 Boss Hoàng Kim', 'bossHk', 'Theo lịch hệ thống: 4 tướng luân phiên mỗi 30 phút, mỗi tướng ở 25 phút, giờ tính riêng từng acc nên không hiện ở thanh giờ chung. Boss xuất hiện: chuyển Luyện Công + dịch chuyển tới đánh'),
      mkCheck('🔥 Lửa Trại', 'luaTrai', 'Theo lịch hệ thống: 00, 03, 06 … 21 giờ, kéo dài 30 phút. Đứng ở Quảng Trường Ba Lăng Huyện nhận kinh nghiệm, hết giờ thì về việc khác'),
      mkCheck('⚔ Tống Kim (cấp 100+)', 'tongKim', 'Theo lịch hệ thống: 00, 02, 04 … 22 giờ, 3 phút chuẩn bị + 15 phút khai chiến, 5 lượt/ngày. Chỉ vào được lúc mở trận nên đi trước boss / Lửa Trại, ở tới hết trận (phút 18) rồi mới đi boss. Nút vào trận còn khóa (chưa đủ cấp) thì bỏ qua')]));
    c.appendChild(el('div', 'hint', '<b>Thứ tự ưu tiên khi trùng giờ</b> (ô 1 đi trước; đang làm việc thấp hơn mà việc cao hơn tới giờ thì bỏ đi trước, xong quay lại). Chọn món đang ở ô khác thì 2 ô đổi chỗ. Tống Kim luôn đi trước cả 3.'));
    c.appendChild(mkPrio());
    c.appendChild(el('div', 'hint', 'Tới giờ: Phó bản, CS nhanh, Leo Tháp, Nhiệm Vụ bỏ ngay (không mất lượt). Sát Thủ, Boss tuần, Tông Sư đã trừ lượt nên đánh nốt (1–3 phút) rồi mới đi.'));
    p.appendChild(c);

    c = card('📜 Dã Tẩu – bỏ nhiệm vụ "Nộp … lượng" tốn nhiều tiền vạn');
    c.appendChild(grid([mkCheck('Tự đổi nhiệm vụ nộp tiền đắt', 'dtBoGold', 'Đổi ngay khi game vừa giao (trước khi game tự nộp); luôn giữ chuỗi, không bao giờ Hủy'),
      mkNum('Đổi khi phải nộp hơn (vạn lượng)', 'dtGoldMax', 'nộp ≤ mức này thì game tự nộp bằng tiền vạn', 100000)]));
    c.appendChild(grid([mkNum('Dùng 10 vạn lượng để đổi khi nhiệm vụ đòi hơn (vạn, 0 = không bao giờ)', 'dtVangTu', 'VD đặt 50: nhiệm vụ đòi 50 vạn trở xuống đổi bằng Lệnh Bài, đòi hơn 50 vạn mới trả 10 vạn để đổi. 0: không bao giờ dùng tiền vạn để đổi', 100000),
      mkCheck('Đổi bằng 1 Lệnh Bài Dã Tẩu', 'dtDoiLdt', 'Mỗi lần đổi tốn 1 Lệnh Bài (1 lệnh = +20 nhiệm vụ). Hết Lệnh Bài mà không được dùng tiền vạn thì auto để nguyên nhiệm vụ (không hủy, giữ chuỗi)')]));
    c.appendChild(grid([mkCheck('Gặp nhiệm vụ cần tiền vạn là đổi bằng Lệnh Bài', 'dtLdtMoi', 'Bật: mọi nhiệm vụ đòi nộp tiền vạn, kể cả nhiệm vụ rẻ, đều đổi bằng 1 Lệnh Bài, không để game tự nộp. Hết Lệnh Bài thì làm như các ô trên')]));
    p.appendChild(c);

    c = card('🗡 Sát Thủ – gọi bằng Lệnh Bài Sát Thủ, hạ trong 150 giây');
    c.appendChild(grid([mkCheck('Tự gọi Sát Thủ', 'satThu', 'Gọi lúc rảnh (không có boss / Lửa Trại / phó bản). Đang Nhiệm Vụ thì đổi sang Luyện Công để gọi, đánh xong đổi lại'),
      mkNum('Cấp Sát Thủ (20–90)', 'satThuCap', 'Trốn thoát 2 lần ở 1 cấp thì hôm đó hạ 1 bậc', 90),
      mkNum('Số lệnh dùng mỗi ngày', 'satThuNgay', '0 = dùng tới khi chỉ còn số lệnh giữ lại', 1000),
      mkNum('Luôn giữ lại (lệnh)', 'satThuGiu', '', 100000)]));
    p.appendChild(c);

    c = card('Hằng ngày');
    c.appendChild(grid([mkCheck('Nhận Điểm danh', 'diemDanh'), mkCheck('Nhận quà Mốc cấp', 'mocCap'), mkCheck('Nhận Linh khí (+kinh nghiệm 8 giờ)', 'linhKhi'),
      mkCheck('Phó bản (đi hết lượt trong ngày)', 'pb'), mkCheck('Tông Sư (đánh hết lượt miễn phí)', 'tongSu'), mkCheck('Boss tuần (3 lượt/tuần + nhận rương tuần)', 'bossTuan')]));
    p.appendChild(c);

    c = card('Tốn KNB / điểm');
    c.appendChild(grid([mkNum('Mua Lệnh Bài Dã Tẩu mỗi ngày (100 KNB/cái)', 'ldtSo', '0 = tắt, tối đa 5', 5), mkNum('Luôn giữ lại ít nhất (KNB)', 'knbGiu'),
      mkCheck('Tự nhận Phúc Duyên (mở hết rương Phúc Duyên)', 'ruongPd', 'Mặc định tắt – nên bật cho acc chính, tắt cho acc phụ'), mkNum('… khi Điểm Phúc Duyên từ', 'ruongPdMin'),
      mkCheck('Tự mở Hồng Bao (Tiểu Hồng Bao → vàng, Đại Hồng Bao → KNB)', 'moHongBao', 'Mặc định tắt – nên bật cho acc chính, tắt cho acc phụ')]));
    p.appendChild(c);

    c = card('🌙 Ủy Thác (game cho tối đa 12 giờ/ngày: 80% kinh nghiệm + bạc + 1 mảnh HKMP mỗi 3 giờ)');
    c.appendChild(grid([mkCheck('Tự Ủy Thác theo giờ', 'uyThac', 'Tới giờ bắt đầu thì Ủy Thác (đợi xong tầng phó bản / tháp); tới giờ kết thúc thì tự vào lại game nhận thưởng rồi chạy auto tiếp'),
      mkNum('Bắt đầu lúc (giờ, 0–23)', 'uyThacTu', '', 23), mkNum('Kết thúc lúc (giờ, 0–23)', 'uyThacDen', 'nên cách giờ bắt đầu ≤ 12 tiếng', 23)]));
    c.appendChild(el('div', 'hint', 'Ủy Thác bằng tay trong game cũng được: app không còn bị đóng cả cửa sổ và không tự tải lại acc đang Ủy Thác.'));
    p.appendChild(c);

    c = card('👥 Tổ đội (tối đa 4 người, mỗi người thêm +10% kinh nghiệm, tối đa +30%)');
    c.appendChild(grid([mkSelect('Vai trò của acc này', 'partyRole', [['OFF', 'Tắt'], ['LEADER', 'Chủ tổ đội (tự mời)'], ['MEMBER', 'Thành viên (tự đồng ý)']]),
      mkText('Chủ tổ đội: tên nhân vật cần mời (cách nhau bằng dấu phẩy, tối đa 3)', 'partyInvite', 'VD: Age Ông Ngoại, Age Bà Ngoại'),
      mkText('Thành viên: tên nhân vật của chủ tổ đội (chỉ đồng ý lời mời từ người này)', 'partyLeader', 'VD: Age Lạc Lối')]));
    c.appendChild(el('div', 'hint', 'Chủ tổ đội mời lại mỗi 90 giây cho tới khi đủ người. Auto không tự rời tổ đội đang có.'));
    p.appendChild(c);

    c = card('Chuyển Sinh');
    c.appendChild(grid([mkCheck('⚡ CS nhanh (sau Chuyển Sinh)', 'csNhanh', 'Cấp còn thấp sau CS: vào Phó bản cao nhất, đánh tới ải kế cuối (VD 6/7, 7/8) thì ra, không đánh ải cuối (game chỉ trừ lượt khi vượt qua phó bản → không mất lượt), vào lại liên tục tới cấp bên cạnh rồi về chế độ chính (Dã Tẩu / Luyện công / Lửa Trại) tới khi đủ cấp CS. Thua 3 lần/15 phút ở 1 phó bản thì xuống phó bản thấp hơn. Boss HK / Lửa Trại vẫn ưu tiên.'), mkNum('CS nhanh (Phó bản) tới cấp', 'csNhanhLv', 'rồi chạy Dã Tẩu hoặc Leo Tháp (chọn bên dưới) tới khi đủ cấp CS. 0 = cấp cần CS − 10', 300), mkSelect('Phó bản CS nhanh', 'csNhanhPb', [['hsl', 'Hoa Sơn 190 (nhiều kinh nghiệm nhất)'], ['mcb', 'Mạc Cao 170'], ['kct', 'Kiếm Các 140'], ['pdq', 'Phong Đô 110']])]));
    var ccs = curCfg(); if (ccs.csNhanhSau === undefined && ccs.csNhanhSauDt === false) ccs.csNhanhSau = 'main';   // cấu hình cũ: đã bỏ tích "CS nhanh xong → Dã Tẩu"
    c.appendChild(grid([mkSelect('⚡ CS nhanh kiểu', 'csNhanhKieu', [['pb', 'Phó bản – acc CS thấp (như cũ)'], ['thap', 'Leo Tháp – acc khoẻ (sau CS leo Thông Thiên Tháp tới cấp mốc, gục là vào lại; dưới cấp 10 đi PB cho đủ cấp vào tháp; 3 lượt liền gục < 90 giây không lên cấp → lần CS đó về kiểu Phó bản)']])]));
    c.appendChild(grid([mkSelect('📜 CS nhanh xong (đủ cấp dừng) → chạy tới khi đủ cấp CS', 'csNhanhSau', [['dt', '1. Dã Tẩu (chế độ Nhiệm Vụ, tự dùng Lệnh Bài Dã Tẩu khi hết lượt)'], ['thap', '2. Leo Tháp (chỉ leo tháp, gục là vào lại, giờ boss vẫn đi)'], ['main', 'Chế độ chính']]), mkCheck('🗓 Giữ lượt Phó bản cho CS nhanh, đi PB hằng ngày sát 24 giờ', 'pbGiuLuot', 'Vượt hết 2 lượt/ngày thì nút PB khóa → CS nhanh không vào được. Auto để dành lượt, tự tính thời gian để đi xong các PB còn lượt trước 24 giờ (qua ngày game làm mới)')]));
    c.appendChild(el('div', 'hint', '➕ Cộng điểm: auto dùng ô "Tự cộng điểm tiềm năng và võ công" của game (Trợ Thủ), nhánh tiềm năng "Tự nhận diện". Auto không tự cộng điểm nữa.'));
    c.appendChild(grid([mkCheck('Tự Chuyển Sinh khi đủ cấp', 'autoCs', 'CS 1–10: cấp 100 · 11–50: 150 · 51–100: 180 · 101–150: 200 · 151–200: 220 · 201–250: 250 · 251–300: 280 · 301+: 300')]));
    p.appendChild(c);
    // (18/12) Gom tiền về acc chính: các acc clone tự giao dịch gửi ngân lượng (và KNB nếu chọn) về 1 acc chính – không giao dịch với người ngoài
    c = card('💰 Gom tiền về acc chính (dùng chung cho tất cả acc)');
    var GS = S.config.gdSet || (S.config.gdSet = { main: -1, giu: 0, knb: false, tu: false, nguong: 100 });
    var tenOf = function (k) { var tl = S.tele && S.tele[k], x = tl && tl.d && tl.d.x; return (x && x.ten) || ''; };
    var gw = el('div', 'grid');
    var fMain = el('div', 'fld'); fMain.appendChild(el('label', '', 'Acc chính (nhận tiền)'));
    var sMain = el('select'); var o0 = el('option', '', '— Tắt gom tiền —'); o0.value = '-1'; sMain.appendChild(o0);
    S.config.accounts.forEach(function (x, k) { var op = el('option', '', esc((x.name || ('Acc ' + (k + 1))) + (tenOf(k) ? ' – ' + tenOf(k) : ' (chưa mở game)'))); op.value = String(k); sMain.appendChild(op); });
    sMain.value = String(GS.main); fMain.appendChild(sMain); gw.appendChild(fMain);
    var gNum = function (lb, key) { var f = el('div', 'fld'); f.appendChild(el('label', '', esc(lb))); var i = el('input'); i.type = 'number'; i.min = '0'; i.value = GS[key] || 0; i.onchange = function () { GS[key] = Math.max(0, +i.value || 0); gdApply(); }; f.appendChild(i); gw.appendChild(f); };
    gNum('Acc clone giữ lại (vạn lượng)', 'giu'); gNum('Tự gửi khi ngân lượng ≥ (vạn)', 'nguong');
    c.appendChild(gw);
    var gChk = function (lb, key, hint) { var w = el('label', 'chk'); var i = el('input'); i.type = 'checkbox'; i.checked = !!GS[key]; i.onchange = function () { GS[key] = i.checked; gdApply(); }; w.appendChild(i); w.appendChild(el('span', '', esc(lb) + (hint ? ' <span class="hint">' + esc(hint) + '</span>' : ''))); return w; };
    c.appendChild(grid([gChk('Acc clone tự gửi khi đủ ngưỡng', 'tu', 'Tối đa 30 phút / lần'), gChk('Gửi cả KNB', 'knb', 'Mặc định chỉ gửi ngân lượng')]));
    function gdApply(silent) {
      var m = GS.main | 0, mainTen = m >= 0 ? tenOf(m) : '';
      if (m >= 0 && !mainTen) { if (!silent) toast('Mở game acc chính trước để app biết tên nhân vật'); return false; }
      var clones = [];
      S.config.accounts.forEach(function (x, k) { if (k !== m && tenOf(k)) clones.push(tenOf(k)); });
      S.config.accounts.forEach(function (x, k) {
        var cf = x.cfg || (x.cfg = {});
        cf.gdAccChinh = mainTen;
        if (k === m) { cf.gdTuAcc = clones.join(', '); cf.gdTuGui = false; }
        else { cf.gdGiu = GS.giu || 0; cf.gdGuiKnb = !!GS.knb; cf.gdTuGui = !!GS.tu && m >= 0; cf.gdNguong = GS.nguong || 100; }
      });
      save(silent ? '' : (m >= 0 ? 'Đã đặt acc chính: ' + mainTen : 'Đã tắt gom tiền')); return true;
    }
    sMain.onchange = function () { GS.main = parseInt(sMain.value, 10); gdApply(); renderSettings(); };
    var gb = el('button', 'btn', '💸 Gom tiền về acc chính ngay'); gb.onclick = function () {
      if ((GS.main | 0) < 0) { toast('Chọn acc chính trước'); return; }
      if (!gdApply(true)) { toast('Mở game acc chính trước để app biết tên nhân vật'); return; }
      if (!confirm('Các acc clone đang mở sẽ gửi ngân lượng' + (GS.knb ? ' + KNB' : '') + ' (giữ lại ' + (GS.giu || 0) + ' vạn) về "' + tenOf(GS.main) + '"?')) return;
      var id = Date.now(), n = 0;
      S.config.accounts.forEach(function (x, k) { if (k !== GS.main && S.running[k]) { (x.cfg || (x.cfg = {})).gdLenh = { id: id + k }; n++; } });
      save('Đã ra lệnh gom tiền cho ' + n + ' acc clone – xem Nhật ký');
    };
    c.appendChild(gb);
    c.appendChild(el('div', 'hint', 'Acc clone mời acc chính → đặt tiền → Khóa → chờ acc chính khóa → Xác nhận. Acc chính tự nhận lần lượt từng clone, chỉ nhận vào (bên acc chính không đặt gì, không mất gì), không nhận lời mời của người ngoài. Acc chính bận thì clone mời lại, 10 phút không được thì dừng; 3 phút chưa xong thì hủy, tiền không mất.'));
    p.appendChild(c);
    p.scrollTop = keepScroll;
  }

  function renderHide() {
    var p = $('#tab-hid'); p.innerHTML = ''; var h = S.config.hide;
    var c = card('Ẩn game nhanh');
    var f = el('div', 'fld'); f.appendChild(el('label', '', 'Phím tắt ẩn / hiện (VD: Ctrl+Q, Ctrl+Shift+H, Alt+X)'));
    var i = el('input'); i.type = 'text'; i.value = h.key; i.onchange = function () { h.key = i.value.trim() || 'Ctrl+Q'; save('Đã đổi phím tắt'); setTimeout(function () { refresh(); }, 700); };
    f.appendChild(i); c.appendChild(f);
    var f2 = el('div', 'fld'); f2.appendChild(el('label', '', 'Cách ẩn'));
    var s = el('select'); [['hide', 'Ẩn hoàn toàn (trong suốt, ra khỏi thanh tác vụ, không bấm trúng)'], ['dim', 'Làm mờ (vẫn thấy mờ mờ)']].forEach(function (o) { var op = el('option', '', esc(o[1])); op.value = o[0]; s.appendChild(op); });
    s.value = h.mode; s.onchange = function () { h.mode = s.value; save(); }; f2.appendChild(s); c.appendChild(f2);
    var f3 = el('div', 'fld'); f3.appendChild(el('label', '', 'Độ mờ khi "làm mờ" (5–90 %)'));
    var n = el('input'); n.type = 'number'; n.min = 5; n.max = 90; n.value = Math.round((h.dim || 0.12) * 100);
    n.onchange = function () { var v = parseInt(n.value, 10); if (!isFinite(v)) v = 12; v = Math.max(5, Math.min(90, v)); n.value = v; h.dim = v / 100; save(); }; f3.appendChild(n); c.appendChild(f3);
    var f4 = el('div', 'fld'); f4.appendChild(el('label', '', 'Tự làm mờ khi không thao tác sau (giây, 0 = tắt)'));
    var n2 = el('input'); n2.type = 'number'; n2.min = 0; n2.max = 3600; n2.value = h.autoDimSec || 0;
    n2.onchange = function () { var v = parseInt(n2.value, 10); if (!isFinite(v) || v < 0) v = 0; h.autoDimSec = v; n2.value = v; save(); }; f4.appendChild(n2); c.appendChild(f4);
    function ck(label, key) {
      var w = el('label', 'chk'); var x = el('input'); x.type = 'checkbox'; x.checked = !!h[key];
      x.onchange = function () { h[key] = x.checked; save(); }; w.appendChild(x); w.appendChild(el('span', '', esc(label))); return w;
    }
    c.appendChild(ck('Tắt tiếng game khi ẩn', 'muteWhenHidden'));
    c.appendChild(ck('Vẫn hiện thông báo (boss rơi đồ vàng...) khi đang ẩn', 'notifyWhenHidden'));
    p.appendChild(c);

    c = card('Nhẹ máy');
    c.appendChild(ck('Khi ẩn game: giảm tải CPU/GPU (auto vẫn chạy)', 'lowGpu'));
    var fm = el('div', 'fld'); fm.appendChild(el('label', '', 'Cách giảm tải khi ẩn'));
    var sm = el('select'); [['fps', 'Giảm số khung hình – game VẪN chuyển động (khuyên dùng)'], ['off', 'Tắt hẳn vẽ hình & hoạt ảnh (nhẹ nhất, màn hình đứng im)']].forEach(function (o) { var op = el('option', '', esc(o[1])); op.value = o[0]; sm.appendChild(op); });
    sm.value = h.lowMode === 'off' ? 'off' : 'fps'; sm.onchange = function () { h.lowMode = sm.value; save('Đã lưu'); }; fm.appendChild(sm); c.appendChild(fm);
    var ff = el('div', 'fld'); ff.appendChild(el('label', '', 'Số khung hình/giây khi ẩn (chế độ giảm khung hình)'));
    var sf = el('select'); [[30, '30 FPS (thông suốt – khuyên dùng)'], [24, '24 FPS'], [15, '15 FPS'], [12, '12 FPS (nhẹ, game hơi chậm)'], [8, '8 FPS (rất nhẹ, chậm)']].forEach(function (o) { var op = el('option', '', esc(o[1])); op.value = String(o[0]); sf.appendChild(op); });
    sf.value = String(h.hiddenFps || 30); sf.onchange = function () { h.hiddenFps = parseInt(sf.value, 10); save('Đã lưu'); }; ff.appendChild(sf); c.appendChild(ff);
    c.appendChild(el('div', 'hint', 'Ứng dụng giữ máy không bị "treo ứng dụng" khi tắt màn hình. Nếu muốn máy chạy suốt đêm: Cài đặt Windows → Hệ thống → Nguồn → đặt "Ngủ (Sleep)" = Không bao giờ (vẫn được tắt màn hình).'));
    p.appendChild(c);
  }

  // ---- nhat ky ----
  function logLine(r) {
    var d = el('div'); var who = r.i >= 0 ? (S.config.accounts[r.i] ? S.config.accounts[r.i].name : ('#' + (r.i + 1))) : 'HT';
    d.innerHTML = '<span class="t">[' + esc(r.t) + '] ' + esc(who) + '</span> ' + esc(r.msg); d.dataset.i = r.i; return d;
  }
  function renderLogFilter() {
    var s = $('#logFilter'); var v = s.value; s.innerHTML = '<option value="all">Tất cả tài khoản</option>';
    S.config.accounts.forEach(function (a, i) { var o = el('option', '', esc(a.name)); o.value = String(i); s.appendChild(o); });
    s.value = v || 'all';
  }
  function renderLog() {
    var b = $('#logBox'); b.innerHTML = ''; var f = $('#logFilter').value;
    S.logs.slice(-300).forEach(function (r) { if (f === 'all' || String(r.i) === f) b.appendChild(logLine(r)); });
    b.scrollTop = b.scrollHeight;
  }
  function fmtTs(ts) { var d = new Date(ts), z = function (n) { return String(n).padStart(2, '0'); }; return z(d.getHours()) + ':' + z(d.getMinutes()) + ':' + z(d.getSeconds()) + ' ' + z(d.getDate()) + '/' + z(d.getMonth() + 1); }
  // ---- 09/12: TRUNG TAM THONG BAO (kieu ban VL-IDLE Manager): loc theo loai, gop tin trung, da doc / chua doc, phan trang ----
  var NK = [['quy', '⭐ Đồ quý'], ['loi', '⚠ Cần xử lý'], ['cap', '⬆ Cập nhật'], ['khac', '📌 Khác']];
  function nKind(r) {
    var t = String((r.title || '') + ' ' + (r.text || '')).toLowerCase();
    if ((r.i | 0) < 0 && /bản|build|cập nhật/.test(t)) return 'cap';
    if (/nhặt được|hoàng kim|hkmp|đồ phổ|đồ đặc biệt|thần mã|vô danh|càn khôn/.test(t)) return 'quy';
    if (/chưa |không |mất kết nối|lỗi|thất bại|đứng|trắng|chết|thiếu|bị /.test(t)) return 'loi';
    return 'khac';
  }
  var NS = { f: lsGet('vlm_noti_f', 'all'), page: 0, read: null };
  function nKinds() { try { var k = JSON.parse(lsGet('vlm_noti_kinds', '["quy","loi","cap"]')); return Array.isArray(k) ? k : ['quy', 'loi', 'cap']; } catch (e) { return ['quy', 'loi', 'cap']; } }
  function nKey(r) { return r.ts + '|' + r.i + '|' + r.title; }
  function nRead() { if (!NS.read) { try { NS.read = JSON.parse(lsGet('vlm_noti_read', '[]')) || []; } catch (e) { NS.read = []; } } return NS.read; }
  function nMarkRead(list) {
    var rd = nRead(), set = {}; rd.forEach(function (k) { set[k] = 1; });
    list.forEach(function (r) { var k = nKey(r); if (!set[k]) { set[k] = 1; rd.push(k); } });
    if (rd.length > 400) rd.splice(0, rd.length - 400);
    lsSet('vlm_noti_read', JSON.stringify(rd));
  }
  function nIsRead(r) { var k = nKey(r), rd = nRead(); for (var i = rd.length - 1; i >= 0; i--) if (rd[i] === k) return true; return r.ts < (S.notiBase || 0); }
  function nGroups(list) {   // gop tin trung: cung acc + cung tieu de + cung noi dung trong 60 phut -> 1 dong (xN)
    var out = [];
    list.forEach(function (r) {
      var g = null;
      for (var j = out.length - 1; j >= 0 && j >= out.length - 30; j--) { var o = out[j]; if (o.r.i === r.i && o.r.title === r.title && o.r.text === r.text && Math.abs(o.last - r.ts) < 3600e3) { g = o; break; } }
      if (g) { g.n++; g.last = r.ts; g.items.push(r); } else out.push({ r: r, n: 1, last: r.ts, items: [r] });
    });
    return out;
  }
  function renderNotices() {
    var b = $('#notBox'); if (!b) return; b.innerHTML = '';
    var all = S.notices || [], kinds = nKinds();
    var bar = el('div', 'nbar', '');
    var cnt = { all: all.length }; NK.forEach(function (k) { cnt[k[0]] = 0; }); all.forEach(function (r) { cnt[nKind(r)]++; });
    [['all', 'Tất cả']].concat(NK).forEach(function (k) {
      var c = el('button', 'chip' + (NS.f === k[0] ? ' on' : ''), k[1] + ' <small>' + (cnt[k[0]] || 0) + '</small>');
      c.onclick = function () { NS.f = k[0]; NS.page = 0; lsSet('vlm_noti_f', k[0]); renderNotices(); };
      bar.appendChild(c);
    });
    var rdAll = el('button', 'btn sm', '✓ Đã đọc tất cả'); rdAll.onclick = function () { nMarkRead(all); renderNotices(); }; bar.appendChild(rdAll);
    b.appendChild(bar);
    var kb = el('div', 'nkinds hint', 'Đếm số đỏ + nháy thanh taskbar + gửi Discord cho: ');
    NK.forEach(function (k) {
      var lb = el('label', 'chk', ''), cb = el('input', ''); cb.type = 'checkbox'; cb.checked = kinds.indexOf(k[0]) >= 0;
      cb.onchange = function () { var ks = nKinds().filter(function (x) { return x !== k[0]; }); if (cb.checked) ks.push(k[0]); lsSet('vlm_noti_kinds', JSON.stringify(ks)); try { if (S.config) { S.config.notiKinds = ks; API.saveConfig(S.config); } } catch (e) {} updNBadge(); };
      lb.appendChild(cb); lb.appendChild(el('span', '', k[1])); kb.appendChild(lb);
    });
    b.appendChild(kb);
    var list = NS.f === 'all' ? all : all.filter(function (r) { return nKind(r) === NS.f; });
    var groups = nGroups(list), PER = 25, pages = Math.max(1, Math.ceil(groups.length / PER));
    if (NS.page >= pages) NS.page = pages - 1;
    if (!groups.length) b.appendChild(el('div', 'hint', 'Chưa có thông báo nào.'));
    groups.slice(NS.page * PER, NS.page * PER + PER).forEach(function (g) {
      var r = g.r, a = S.config && S.config.accounts[r.i], unread = g.items.some(function (x) { return !nIsRead(x); });
      var d = el('div', 'nitem k-' + nKind(r) + (unread ? ' unread' : ''), '<span class="t">' + fmtTs(g.last) + '</span> <b>' + esc(a ? a.name : ((r.i | 0) < 0 ? 'Ứng dụng' : 'Tab ' + ((r.i | 0) + 1))) + '</b> · ' + esc(r.title) + (r.text ? ' — ' + esc(r.text) : '') + (g.n > 1 ? ' <span class="nx">×' + g.n + '</span>' : ''));
      d.title = 'Bấm để đánh dấu đã đọc';
      d.onclick = function () { nMarkRead(g.items); d.classList.remove('unread'); updNBadge(); };
      b.appendChild(d);
    });
    if (pages > 1) {
      var pg = el('div', 'npage', ''), pv = el('button', 'btn sm', '‹'), nx = el('button', 'btn sm', '›');
      pv.disabled = NS.page <= 0; nx.disabled = NS.page >= pages - 1;
      pv.onclick = function () { NS.page--; renderNotices(); }; nx.onclick = function () { NS.page++; renderNotices(); };
      pg.appendChild(pv); pg.appendChild(el('span', '', (NS.page + 1) + ' / ' + pages)); pg.appendChild(nx); b.appendChild(pg);
    }
    updNBadge();
  }
  function updNBadge() {
    var kinds = nKinds(), n = (S.notices || []).filter(function (r) { return kinds.indexOf(nKind(r)) >= 0 && !nIsRead(r); }).length;
    var bd = $('#nBadge'); if (!bd) return;
    bd.hidden = !n; bd.textContent = n > 99 ? '99+' : n;
  }
  function addLog(r) {
    S.logs.push(r); if (S.logs.length > 800) S.logs.shift();
    var f = $('#logFilter').value; if (f !== 'all' && String(r.i) !== f) return;
    var b = $('#logBox'); var atEnd = b.scrollTop + b.clientHeight >= b.scrollHeight - 30;
    b.appendChild(logLine(r)); while (b.childNodes.length > 400) b.removeChild(b.firstChild);
    if (atEnd) b.scrollTop = b.scrollHeight;
  }

  // ---- tab tong quan ----
  function badge(kind, text) { return '<span class="b ' + kind + '">' + text + '</span>'; }
  function yn(v, yes, no) { return v ? badge('ok', yes || '✔ Xong') : badge('no', no || '✘ Chưa'); }
  function ago(ms) { var s = Math.max(0, Math.round((Date.now() - ms) / 1000)); if (s < 60) return s + 's'; if (s < 3600) return Math.round(s / 60) + 'p'; return Math.round(s / 3600) + 'h'; }
  function num(n) { return (n == null) ? '—' : Number(n).toLocaleString('vi-VN'); }
  var THUMB = {};
  function hbDot(tl) { var age = tl ? (Date.now() - tl.t) / 1000 : 1e9; return '<span class="hb ' + (age < 45 ? '' : (age < 150 ? 'mid' : 'dead')) + '" title="' + (tl ? 'Dữ liệu mới nhất ' + Math.round(age) + ' giây trước' : 'Chưa có dữ liệu') + '"></span>'; }
  var ovT = 0, pfT = 0;
  function renderPerfSoon() { if (pfT) return; pfT = setTimeout(function () { pfT = 0; if (S.tab === 'perf') renderPerfTable(); }, 100); }
  function whereNow(x) {
    if (!x) return '';
    if (x.dead) return badge('bad', '💀 Đã chết');
    if (x.luaTrai) return badge('ok', '🔥 Lửa Trại');
    if (x.tongKim) return badge('ok', '⚔ Tống Kim');
    if (x.kicked) return badge('bad', '⛔ Bị ngắt kết nối' + (x.kickWhy ? ': ' + String(x.kickWhy).slice(0, 60) : '') + ' – xem nhật ký');
    if (x.uyThac) return badge('ok', '🌙 Đang Ủy Thác');
    if (x.bossHk) return badge('ok', '👑 Đánh Boss Hoàng Kim');
    if (x.bossTg) return badge('ok', '🌍 Đánh Boss Thế Giới');
    if (x.act === 'bossTuan') return badge('ok', '🐉 Boss tuần');
    if (x.act === 'tongSu') return badge('ok', '🥋 Tông Sư');
    var st = String(x.stage || '').trim(), fl = x.floor ? ('tầng ' + x.floor) : '';
    if (x.noi === 'thap' && !x.tower) x.tower = true;
    if (x.boat || x.noi === 'thuyen') return badge('ok', '⛵ Đang đi thuyền (Phong Lăng Độ)');
    if (x.sat || x.noi === 'satthu') return badge('ok', '🗡 Đang đánh Sát Thủ' + ((x.lb || 0) > 0 ? ' · còn LB ' + x.lb : ''));
    if (x.noi === 'phoban') return badge('ok', '🏰 Trong Phó bản');
    if (x.tower) return badge('ok', '🗼 Đang leo tháp ' + esc(fl && st.indexOf(String(x.floor)) < 0 ? (fl + (st ? ' · ' + st : '')) : (st || fl || ''))) + (x.onlyTower ? ' <span class="hint">(chế độ CHỈ leo tháp)</span>' : '');
    if (x.dg || x.mode === 'dg') return badge('ok', '🏰 Trong Phó bản');
    if (x.mode === 'quest') return badge('ok', '📜 Làm nhiệm vụ' + (x.dtMax ? ' Dã Tẩu ' + x.dtToday + '/' + x.dtMax : ''));
    if (x.mode === 'tower') return badge('ok', '🗼 Leo Tháp');
    if (x.mode === 'farm') return badge(x.bai === 'Thành' ? 'no' : 'ok', '⚔ Luyện công' + ((x.bai || x.map) ? ' · ' + esc(x.bai || x.map) : ''));
    if (x.sat) return badge('ok', '🗡 Sát thủ');
    return badge('off', esc(x.mode || x.map || 'Đang chờ'));
  }
  function renderOverviewSoon() { if (S.tab !== 'ov' || ovT) return; ovT = setTimeout(function () { ovT = 0; renderOverview(); }, 400); }
  function vanK(g0) { return Math.floor((Number(g0) || 0) / 1e4).toLocaleString('vi-VN') + ' vạn'; }
  function fmtK(n) { n = Number(n) || 0; return n >= 1e9 ? (n / 1e9).toFixed(1) + 'tỷ' : n >= 1e6 ? (n / 1e6).toFixed(1) + 'tr' : n >= 1e3 ? Math.round(n / 1e3) + 'k' : String(Math.round(n)); }
  function quyToday(i) {   // dem thong bao loai 'do quy' cua acc trong ngay (gio VN)
    var d0 = new Date(Date.now() + 7 * 3600e3); d0.setUTCHours(0, 0, 0, 0); var start = d0.getTime() - 7 * 3600e3, n = 0;
    (S.notices || []).forEach(function (r) { if (r.i === i && r.ts >= start && nKind(r) === 'quy') n++; });
    return n;
  }
  // quái hạ / giờ (đo 15 phút gần nhất từ số quái đã hạ của game)
  var KS = {};
  function killRate(i, x) {
    if (!x || x.kills == null) return null; var a = KS[i] || (KS[i] = []), now = Date.now();
    if (!a.length || now - a[a.length - 1].t > 20e3) a.push({ t: now, k: x.kills });
    while (a.length > 2 && now - a[0].t > 15 * 60e3) a.shift();
    if (a.length < 2 || x.kills < a[0].k) { if (x.kills < a[0].k) KS[i] = [{ t: now, k: x.kills }]; return null; }
    var dt = (a[a.length - 1].t - a[0].t) / 3600e3; return dt > 0.03 ? Math.round((a[a.length - 1].k - a[0].k) / dt) : null;
  }
  function mmss(ms) { if (ms <= 0) return 'đang có'; var m = Math.floor(ms / 60e3), sec = Math.floor(ms / 1000) % 60; return m >= 60 ? Math.floor(m / 60) + 'g' + String(m % 60).padStart(2, '0') : m + ':' + String(sec).padStart(2, '0'); }
  function nextLuaTrai() {
    var d = new Date(Date.now() + 7 * 3600e3), h = d.getUTCHours(), mi = d.getUTCMinutes();
    if (h % 3 === 0 && mi < 30) return 0;
    var n = new Date(d); n.setUTCMinutes(0, 0, 0); n.setUTCHours(h + (3 - h % 3)); return n - d;
  }
  function headCards() {
    // 15/12 (0.9.37): Boss HK tinh rieng tung acc -> bo o the chung, thay bang Boss The Gioi (phut 00/30, o 20 phut)
    var now = Date.now(), tgAt = now - now % (30 * 60e3), tgOn = now - tgAt < 20 * 60e3, tgNx = tgAt + 30 * 60e3;
    S.config.accounts.forEach(function (a, i) { var tl = S.tele[i], x = tl && tl.d && tl.d.x; if (!x || x.uyThac || now - tl.t > 60e3) return; if (x.tgNext > now && x.tgNext - now <= 31 * 60e3) tgNx = x.tgNext; });
    var h = '';
    h += '<div class="card">🌍 Boss Thế Giới<br><b>' + (tgOn ? 'Đang có' : mmss(tgNx - now)) + '</b></div>';
    var lt = nextLuaTrai(); h += '<div class="card">🔥 Lửa Trại<br><b>' + (lt === 0 ? 'Đang diễn ra' : mmss(lt)) + '</b></div>';
    if (PF) {
      var cpu = PF.ui.cpu + PF.other.cpu, ram = PF.ui.ramMB + PF.other.ramMB; PF.rows.forEach(function (r) { cpu += r.cpu; ram += r.ramMB; });
      var used = PF.sysTotalMB ? Math.round(100 * (PF.sysTotalMB - PF.sysFreeMB) / PF.sysTotalMB) : 0;
      h += '<div class="card" title="CPU % cả máy do app dùng · RAM app dùng / RAM máy đang dùng">💻 CPU <b>' + (cpu / (PF.cores || 1)).toFixed(0) + '%</b><br>RAM app <b>' + (ram / 1024).toFixed(1) + ' GB</b> · máy ' + used + '%</div>';
    }
    return h;
  }
  setInterval(function () { if (S.tab === 'ov') renderOverviewSoon(); }, 15e3);
  function renderOverview() {
    var p = $('#tab-ov'); if (!p || !S.config) return; var keep = (p.querySelector('.ovwrap') || {}).scrollLeft || 0;
    var rows = [], openN = 0, autoN = 0;
    S.config.accounts.forEach(function (a, i) {
      if (!S.running[i]) return; openN++;
      var tl = S.tele[i], d = tl && tl.d, x = (d && d.x) || null;
      var on = !!(a.cfg && a.cfg.on); if (on) autoN++;
      var stale = !tl || (Date.now() - tl.t > 5 * 60000);
      var h = '<tr class="' + (stale ? 'stale' : '') + '" data-i="' + i + '">';
      h += '<td class="l">' + hbDot(tl) + '<b>' + esc(a.name) + '</b>' + (x && x.ten ? '<div class="hint">' + esc(x.ten) + '</div>' : '') + '</td>';
      h += '<td>' + (THUMB[i] ? '<img class="th" data-th="' + i + '" src="' + THUMB[i] + '">' : '<span class="hint" data-thn="' + i + '">—</span>') + '</td>';
      h += '<td>' + (on ? badge('ok', 'BẬT') : badge('off', 'tắt')) + '</td>';
      if (!x) {
        h += '<td colspan="13" class="l hint">Chờ dữ liệu từ game… (đăng nhập vào game và bật Auto, thường sau vài chục giây)</td><td>' + (tl ? ago(tl.t) : '—') + '</td></tr>';
        rows.push(h); return;
      }
      h += '<td>' + (x.lvl ? x.lvl + (x.cs > 0 ? ' <span class="hint">CS ' + x.cs + '</span>' : '') + (x.csNeed && x.lvl >= x.csNeed ? ' ' + badge('ok', 'đủ CS') : '') : '—') + '</td>';
      h += '<td class="l">' + whereNow(x) + '</td>';
      var kr = killRate(i, x); h += '<td>' + (kr == null ? '<span class="hint">đang đo</span>' : (kr === 0 && x.mode === 'farm' && x.bai !== 'Thành' ? badge('bad', '0 – đứng yên?') : num(kr))) + '</td>';
      h += '<td>' + (x.dtToday >= x.dtMax ? badge('ok', '✔ ' + x.dtToday + '/' + x.dtMax) : badge('no', x.dtToday + '/' + x.dtMax)) + '</td>';
      h += '<td>' + num(x.ldt) + '</td>';
      h += '<td>' + (x.pbCon > 0 ? badge('no', 'Còn ' + x.pbCon) : badge('ok', '✔ Hết lượt')) + '</td>';
      h += '<td>' + yn(x.ts) + '</td><td>' + yn(x.bt) + '</td><td>' + yn(x.lk) + '</td><td>' + yn(x.dd) + '</td>';
      h += '<td>' + (x.towerBest || '—') + '</td>';
      h += '<td class="l"><b>' + num(x.knb) + '</b> · ' + fmtK(x.gold) + '</td>';
      h += '<td class="act" title="' + esc(d.actionStatus || '') + '">' + esc((d.actionStatus || '').replace(/^🤖\s*/, '').slice(0, 70)) + '</td>';
      h += '<td>' + ago(tl.t) + '</td></tr>';
      rows.push(h);
    });
    p.innerHTML = '<div class="ovsum"><div class="card">Đang mở<br><b>' + openN + '</b> / ' + S.config.accounts.length + '</div><div class="card">Auto đang bật<br><b>' + autoN + '</b></div>' + headCards() + '</div>' +
      (rows.length ? '<div class="ovwrap"><table class="ov"><thead><tr><th class="l">Tài khoản</th><th>Màn hình</th><th>Auto</th><th>Cấp</th><th class="l">Đang ở / làm gì</th><th title="Quái hạ mỗi giờ (đo 15 phút gần nhất)">Quái/giờ</th><th>Dã Tẩu</th><th>Lệnh bài Dã Tẩu</th><th>Phó bản</th><th>Tông Sư</th><th>Boss tuần</th><th>Linh khí</th><th>Điểm danh</th><th>Tháp (cao nhất)</th><th class="l">KNB · vàng</th><th class="l">Đang làm</th><th>Cập nhật</th></tr></thead><tbody>' + rows.join('') + '</tbody></table></div>' :
        '<div class="card">Chưa có acc nào đang mở. Vào tab <b>🎮 Game</b> hoặc <b>Điều khiển</b> để mở game.</div>') +
      '<div class="hint" style="margin-top:8px">Bấm vào một dòng để xem game của acc đó. Số liệu cập nhật tự động; dòng mờ = chưa có dữ liệu mới trong 5 phút.</div>';
    var w = p.querySelector('.ovwrap'); if (w) w.scrollLeft = keep;
    Array.prototype.forEach.call(p.querySelectorAll('[data-fix]'), function (b) { b.onclick = function (ev) { ev.stopPropagation(); var pr = b.dataset.fix.split('|'); API.fixFlag(parseInt(pr[0], 10), pr[1]); toast('Đã gửi lệnh làm lại'); }; });
    Array.prototype.forEach.call(p.querySelectorAll('tbody tr'), function (tr) { tr.style.cursor = 'pointer'; tr.onclick = function () { S.sel = parseInt(tr.dataset.i, 10); renderSide(); showTab('game'); }; });
  }

  // ---- tab hieu nang ----
  var PF = null;
  function bar(pct, cls) { pct = Math.max(0, Math.min(100, pct)); return '<div class="bar ' + (cls || '') + '"><i style="width:' + pct + '%"></i></div>'; }
  var METER_ST = { xem: 'đang xem', nen: 'chạy nền', an: 'ẩn game', thunho: 'thu nhỏ taskbar' };
  function meterCell(m) {
    if (!m) return '<span class="hint">đang đo…</span>';
    var cls = m.fps < 3 ? 'bad' : (m.fps < 10 ? 'no' : 'ok');
    return badge(cls, m.fps + ' khung/s') + ' <span class="hint">' + (METER_ST[m.st] || m.st) + (m.tmr < 0.8 ? ' · hẹn giờ chậm ' + m.tmr + '/s' : '') + '</span>';
  }
  function renderPerfTable() {
    var box = $('#pfTable'); if (!box) return;
    var d = PF, cores = d ? d.cores : 1;
    var html = '';
    if (!d) html += '<div class="card hint">Đang đo… (mở game ở tab Game rồi quay lại đây)</div>';
    else {
      var totCpu = d.ui.cpu + d.other.cpu, totRam = d.ui.ramMB + d.other.ramMB;
      var rows = '';
      d.rows.forEach(function (r) {
        var a = S.config.accounts[r.i]; var pc = r.cpu / cores; totCpu += r.cpu; totRam += r.ramMB;
        rows += '<tr><td><b>' + esc(a ? a.name : '#' + (r.i + 1)) + '</b>' + (r.i === S.sel && S.tab === 'game' ? ' <span class="hint">(đang xem)</span>' : '') + '</td>' +
          '<td>' + r.cpu.toFixed(1) + '% <span class="hint">(' + pc.toFixed(1) + '% cả máy)</span>' + bar(pc * 4, pc > 15 ? 'vhi' : (pc > 6 ? 'hi' : '')) + '</td>' +
          '<td>' + r.ramMB + ' MB' + bar(r.ramMB / 10, r.ramMB > 800 ? 'vhi' : (r.ramMB > 500 ? 'hi' : '')) + '</td>' +
          '<td>' + meterCell(r.meter) + '</td>' +
          '<td><button class="btn" data-rl="' + r.i + '">⟳ Tải lại (giải phóng RAM)</button></td></tr>';
      });
      rows += '<tr><td>Bảng điều khiển</td><td>' + d.ui.cpu.toFixed(1) + '%</td><td>' + d.ui.ramMB + ' MB</td><td></td><td></td></tr>';
      rows += '<tr><td>GPU / hệ thống chung</td><td>' + d.other.cpu.toFixed(1) + '%</td><td>' + d.other.ramMB + ' MB</td><td></td><td></td></tr>';
      rows += '<tr><td><b>TỔNG ứng dụng</b></td><td><b>' + totCpu.toFixed(1) + '%</b> <span class="hint">(' + (totCpu / cores).toFixed(1) + '% cả máy · ' + cores + ' lõi)</span></td><td><b>' + totRam + ' MB</b> <span class="hint">/ máy còn trống ' + d.sysFreeMB + ' MB trên ' + d.sysTotalMB + ' MB</span></td><td></td><td></td></tr>';
      html += '<div class="card"><h3>Mỗi acc đang chiếm bao nhiêu</h3><table class="pf"><thead><tr><th>Tài khoản</th><th>CPU (100% = 1 lõi)</th><th>RAM</th><th title="Số khung hình trình duyệt thật sự vẽ cho game mỗi giây. Gần 0 = game đang bị dừng vẽ (nhân vật có thể đứng im).">Khung hình thật</th><th></th></tr></thead><tbody>' + rows + '</tbody></table>' +
        '<div class="hint" style="margin-top:8px">Số liệu cập nhật mỗi 2 giây. Mẹo: acc nào RAM &gt; 800 MB thì bấm "Tải lại" để giải phóng.</div></div>';
    }
    box.innerHTML = html;
    Array.prototype.forEach.call(box.querySelectorAll('[data-rl]'), function (b) { b.onclick = function () { API.reloadGame(parseInt(b.dataset.rl, 10)); toast('Đã tải lại'); }; });
  }
  function renderPerf() {
    var p = $('#tab-perf'); if (!p || !S.config) return;
    var keep = p.scrollTop, h = S.config.hide;
    p.innerHTML = '<div id="pfTable"></div>';
    renderPerfTable();
    var card2 = card('Tối ưu nhẹ máy');
    function numSel(label, key, opts) {
      var f = el('div', 'fld'); f.appendChild(el('label', '', esc(label)));
      var s = el('select'); opts.forEach(function (o) { var op = el('option', '', esc(o[1])); op.value = String(o[0]); s.appendChild(op); });
      s.value = String(h[key] == null ? opts[0][0] : h[key]); s.onchange = function () { h[key] = parseInt(s.value, 10); save('Đã lưu'); }; f.appendChild(s); return f;
    }
    function ck2(label, key, def) {
      var w = el('label', 'chk'); var x = el('input'); x.type = 'checkbox'; x.checked = h[key] == null ? def : !!h[key];
      x.onchange = function () { h[key] = x.checked; save('Đã lưu'); }; w.appendChild(x); w.appendChild(el('span', '', esc(label))); return w;
    }
    card2.appendChild(numSel('Giới hạn khung hình khi đang xem game (FPS) – thấp hơn = nhẹ CPU hơn', 'fpsActive', [[0, 'Không giới hạn (khuyên dùng – game mượt như trên web)'], [60, '60 FPS'], [30, '30 FPS (game có thể chậm, giật)'], [20, '20 FPS'], [15, '15 FPS']]));
    card2.appendChild(numSel('Giới hạn FPS các acc KHÔNG đang xem (chạy nền)', 'fpsBg', [[0, 'Mặc định (bằng acc đang xem – chạy thông suốt)'], [20, '20 FPS'], [12, '12 FPS (nhẹ hơn, game nền hơi chậm)'], [6, '6 FPS (nhẹ, game nền chạy chậm)']]));
    card2.appendChild(numSel('Ảnh thu nhỏ "sống" trong Tổng quan (thấy game có chạy không) – chỉ chụp khi đang mở tab Tổng quan', 'thumbSec', [[5, 'Mỗi 5 giây (khuyên dùng)'], [2, 'Mỗi 2 giây (mượt hơn)'], [10, 'Mỗi 10 giây (rất nhẹ)'], [0, 'Tắt']]));
    card2.appendChild(ck2('Xoá hiển thị bản đồ (như bản mobi): không vẽ nền bản đồ → giảm tải CPU/GPU, nhân vật & quái vẫn hiện', 'hideMap', false));
    card2.appendChild(ck2('Chế độ máy yếu: bớt RAM thêm nữa nhưng game có thể vẽ chậm, giật (gộp tiến trình + dọn rác 3 phút/lần đã luôn bật) – cần khởi động lại app', 'lowRam', false));
    card2.appendChild(numSel('Tự tải lại acc không đang xem khi RAM vượt mức (acc tự đăng nhập lại; tối đa 3 giờ/lần)', 'ramLimitMB', [[0, 'Tắt'], [1500, '1500 MB'], [1200, '1200 MB (khuyên dùng)'], [900, '900 MB'], [850, '850 MB (máy ít RAM)']]));
    card2.appendChild(ck2('Khi Ẩn game: cho game tự chạy ngầm (không vẽ hình, nhẹ máy nhất). Khoá máy Win+L luôn dùng chế độ này để game vẫn chạy', 'bgGame', true));
    card2.appendChild(ck2('Tắt tiếng các acc không đang xem', 'muteBg', true));
    card2.appendChild(ck2('Ưu tiên CPU thấp cho game (máy vẫn mượt khi mở nhiều acc)', 'lowPriority', true));
    card2.appendChild(el('div', 'hint', 'Auto vẫn chạy bình thường ở mọi mức. Các acc không nằm ở tab Game chỉ chạy logic, không vẽ hình. Khi bấm Ẩn game, ứng dụng còn giảm tiếp (xem tab "Ẩn &amp; nhẹ máy").'));
    p.appendChild(card2);
    p.scrollTop = keep;
  }

  function renderAll() {
    [renderSide, renderGameMsg, renderCtl, renderSettings, renderHide, renderLogFilter, renderOverview, renderPerf].forEach(function (f) { try { f(); } catch (e) { try { console.error(e); } catch (x) {} } });
    lastLay = ''; try { reportLayout(); } catch (e2) {}
  }
  function showTab(t) {
    S.tab = t;
    Array.prototype.forEach.call(document.querySelectorAll('.tabs button'), function (b) { b.classList.toggle('on', b.dataset.tab === t); });
    Array.prototype.forEach.call(document.querySelectorAll('.pane'), function (p) { p.classList.toggle('on', p.id === 'tab-' + t); });
    if (t === 'log') renderLog();
    if (t === 'not') { S.noticeSeen = Date.now(); renderNotices(); }
    if (t === 'ov') renderOverview();
    try { API.setTab(t); } catch (e) {}
    if (t === 'perf') renderPerf();
    if (t === 'grid') { GR.last = ''; renderGrid(); } else reportGrid();
    renderGameMsg(); lastLay = ''; reportLayout();
  }
  function refresh() {
    return API.getState().then(function (st) {
      if (!st) return;
      S.config = st.config; S.running = st.running; S.hidden = st.hidden; S.hotkeyOk = st.hotkeyOk; S.ver = st.ver; S.appVer = st.appVer || ''; S.build = st.build || 0; S.logs = st.logs || []; S.tele = st.tele || {}; S.notices = st.notices || []; if (S.noticeSeen == null) S.noticeSeen = Date.now(); if (!S.notiBase) { S.notiBase = +lsGet('vlm_noti_base', 0) || 0; if (!S.notiBase) { S.notiBase = Date.now() - 1; lsSet('vlm_noti_base', S.notiBase); } }
      if (!S.dcFilled) { S.dcFilled = true; try { window.__dcFill && window.__dcFill(); } catch (e) {} }
      renderAll();
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    Array.prototype.forEach.call(document.querySelectorAll('.tabs button'), function (b) { b.onclick = function () { showTab(b.dataset.tab); }; });
    $('#btnHide').onclick = function () { API.toggleHide(); };
    $('#logFilter').onchange = renderLog;
    $('#logClear').onclick = function () { S.logs = []; renderLog(); };
    if ($('#logOpenDir')) $('#logOpenDir').onclick = function () { if (API.logDir) API.logDir(); };
    API.onLog(addLog);
    API.onNotice(function (r) { S.notices = S.notices || []; S.notices.unshift(r); if (S.notices.length > 100) S.notices.length = 100; if (S.tab === 'not') renderNotices(); else updNBadge(); });
    $('#notClear').onclick = function () { S.notices = []; NS.read = []; lsSet('vlm_noti_read', '[]'); API.clearNotices(); renderNotices(); };
    (function () {
      // S.config chi co sau refresh(): dien o Discord khi da co du lieu, khong doc S.config o day
      window.__dcFill = function () { var dc = (S.config && S.config.discord) || {}; $('#dcOn').checked = !!dc.on; $('#dcUrl').value = dc.url || ''; };
      function dcSaveCfg() { if (!S.config) return Promise.resolve(); S.config.discord = { on: $('#dcOn').checked, url: $('#dcUrl').value.trim() }; return API.saveConfig(S.config); }
      $('#dcOn').onchange = function () { dcSaveCfg().then(function () { toast($('#dcOn').checked ? 'Đã bật gửi Discord' : 'Đã tắt gửi Discord'); }); };
      $('#dcSave').onclick = function () { dcSaveCfg().then(function () { toast('Đã lưu link Discord'); }); };
      $('#dcTest').onclick = function () { dcSaveCfg().then(function () { return API.discordTest($('#dcUrl').value.trim()); }).then(function (r) { toast(r && r.ok ? 'Đã gửi thử – xem Discord' : 'Lỗi: ' + ((r && r.msg) || '')); }); };
    })();
    API.onThumb(function (r) {
      THUMB[r.i] = r.d || '';
      var im = document.querySelector('img[data-th="' + r.i + '"]');
      if (im && r.d) im.src = r.d;
      else if (r.d) { renderOverviewSoon(); }
    });
    API.onPerf(function (d) { PF = d; if (S.tab === 'perf') renderPerfSoon(); });
    function renderUpd(u) {
      var b = $('#updBox'); if (!b) return;
      u = u || { state: 'none' };
      var st = u.state || 'none', cur = u.cur ? 'build ' + esc(u.cur) : '';
      b.hidden = false;
      b.className = 'updbox' + (st === 'available' || st === 'downloading' || st === 'ready' ? ' new' : ' idle');
      b.innerHTML = '';
      if (st === 'available') {
        b.appendChild(el('div', 'ut', '🆕 Có bản PC mới <b>build ' + esc(u.ver) + '</b>'));
        b.appendChild(el('div', 'us', 'Đang dùng ' + (cur || '?')));
        if (u.msg) b.appendChild(el('div', 'ue', esc(u.msg)));
        var bt = el('button', 'btn pri', '⬆ Cập nhật ngay');
        bt.onclick = function () {
          if (!confirm('Tải bản mới rồi tự khởi động lại. Các game đang mở sẽ đăng nhập lại. Tiếp tục?')) return;
          bt.disabled = true; bt.textContent = 'Đang bắt đầu tải…'; API.updApply();
        };
        b.appendChild(bt);
        // Tim ban moi hon ban dang bao (vd dang bao 112 ma da co 113)
        var ck2 = el('button', 'btn sm', '⟳ Tìm bản mới nhất');
        ck2.style.marginTop = '6px';
        ck2.onclick = function () { ck2.disabled = true; ck2.textContent = 'Đang tìm…'; API.updCheck(); };
        b.appendChild(ck2);
        return;
      }
      if (st === 'downloading') {
        b.appendChild(el('div', 'ut', '⬇ Đang tải build ' + esc(u.ver) + '… ' + (u.pct | 0) + '%'));
        var bar = el('div', 'bar'); var fill = el('i'); fill.style.width = (u.pct | 0) + '%'; bar.appendChild(fill); b.appendChild(bar);
        return;
      }
      if (st === 'ready') { b.appendChild(el('div', 'ut', '✅ Đã tải xong, đang khởi động lại…')); return; }
      var line = st === 'latest' ? '✓ Đang là bản mới nhất' : st === 'checking' ? 'Đang kiểm tra…' : (st === 'error' || st === 'dev') ? esc(u.msg || 'Lỗi kiểm tra') : '';
      b.appendChild(el('div', 'us', 'Bản PC ' + (cur || '') + (line ? ' · ' + line : '')));
      var ck = el('button', 'btn sm', '⟳ Kiểm tra cập nhật');
      ck.disabled = st === 'checking';
      ck.onclick = function () { ck.disabled = true; API.updCheck(); };
      b.appendChild(ck);
    }
    // 14/12: co ban moi -> bat cua so noi giua man hinh (moi build hien 1 lan; bam "De sau" thi chi con o thanh ben trai)
    var updPopSeen = '';
    function updPopup(u) {
      var old = document.getElementById('updPop');
      if (!u || u.state !== 'available') { if (old && (!u || u.state !== 'downloading')) old.remove(); return; }
      if (old || updPopSeen === String(u.ver)) return;
      var ov = el('div', 'updpop'); ov.id = 'updPop';
      var bx = el('div', 'updpop-box');
      bx.appendChild(el('div', 'upt', '🆕 Có bản PC mới: build ' + esc(u.ver)));
      bx.appendChild(el('div', 'ups', 'Đang dùng build ' + esc(u.cur || '?') + '. Cập nhật xong app tự khởi động lại và mở lại các acc đang chạy (game sẽ đăng nhập lại).'));
      var row = el('div', 'row');
      var go = el('button', 'btn pri', '⬆ Cập nhật ngay');
      var later = el('button', 'btn', 'Để sau');
      go.onclick = function () { updPopSeen = String(u.ver); go.disabled = true; later.disabled = true; go.textContent = 'Đang bắt đầu tải…'; API.updApply(); setTimeout(function () { ov.remove(); }, 1500); };
      later.onclick = function () { updPopSeen = String(u.ver); ov.remove(); };
      row.appendChild(go); row.appendChild(later); bx.appendChild(row);
      ov.appendChild(bx); document.body.appendChild(ov);
    }
    // (14/12 chiều) bỏ cửa sổ nổi trong bảng: khi đang mở game, khung game (cửa sổ con) đè lên cửa sổ nổi nên không thấy nút, còn lớp nền mờ thì chặn hết các nút bên trái
    // → không bấm được "Cập nhật ngay" / "Kiểm tra" khi đang mở tab game. Giờ hộp hỏi cập nhật do app (main) bật bằng hộp thoại Windows, luôn nằm trên cùng.
    API.onUpd(function (u) { renderUpd(u); var o = document.getElementById('updPop'); if (o) o.remove(); });
    API.updState().then(function (u) { renderUpd(u); });
    API.onTele(function (r) { S.tele[r.i] = { t: r.t, d: r.d }; renderOverviewSoon(); try { var lv = document.querySelector('[data-lv="' + r.i + '"]'); if (lv) { var tx = lvText(r.i); if (lv.textContent !== tx) lv.textContent = tx; } } catch (e) {} });
    setInterval(function () { if (S.tab === 'ov') renderOverview(); }, 15000);
    // 15/12: thanh gio Boss The Gioi + Lua Trai (Boss HK tinh rieng tung acc, khong hien chung).
    // Lay gio tu game qua cac acc dang chay; chua co thi uoc theo moc phut quen thuoc (TG :29/:59, HK :19/:49).
    function p2(n) { return (n < 10 ? '0' : '') + n; }
    function cdTxt(ms) { var d = Math.max(0, Math.round(ms / 1000)), h = Math.floor(d / 3600), m = Math.floor(d % 3600 / 60), s = d % 60; return (h > 0 ? h + ':' : '') + p2(m) + ':' + p2(s); }
    function hhmm(t) { var v = new Date(t + 7 * 3600000); return p2(v.getUTCHours()) + ':' + p2(v.getUTCMinutes()); }
    function nextByMin(min0, sec0) { var now = Date.now(), d = new Date(now); d.setUTCSeconds(sec0 || 0, 0); d.setUTCMinutes(min0); var t = d.getTime(); while (t <= now) t += 30 * 60e3; while (t - 30 * 60e3 > now) t -= 30 * 60e3; return t; }
    // 15/12: lich he thong - Boss TG phut 00/30 (toi da 20 phut), Lua Trai 00,03..21 gio (30 phut).
    // Chi tin du lieu cua tab bao moi nhat (trong 60 giay), con lai tinh theo lich.
    function sinceSpawn(min0, sec0) { var n = nextByMin(min0, sec0); return Date.now() - (n - 30 * 60e3); }
    function bossInfo() {
      var now = Date.now(), best = null, bt = 0;
      ((S.config && S.config.accounts) || []).forEach(function (a, i) {
        var tl = S.tele[i], x = tl && tl.d && tl.d.x; if (!x || x.uyThac || now - tl.t > 60e3) return;
        if (tl.t > bt) { bt = tl.t; best = x; }
      });
      // 15/12 (0.9.37): Boss TG ra dung phut 00/30 theo gio game (ban truoc :29:10 bi nhanh ~50 giay).
      // Boss HK tinh rieng tung acc nen khong hien o thanh chung nua.
      var tgOn = !!(best && best.tgOn) && sinceSpawn(0, 0) < 21 * 60e3;
      var tgNext = (best && best.tgNext > now && best.tgNext - now <= 31 * 60e3) ? best.tgNext : nextByMin(0, 0);
      var lt = nextLuaTrai(), ltOn = lt === 0, ltNext, ltEnd = 0;
      if (ltOn) { var d = new Date(now + 7 * 3600e3); d.setUTCMinutes(30, 0, 0); ltEnd = d.getTime() - 7 * 3600e3; ltNext = ltEnd; } else ltNext = now + lt;
      return { tgOn: tgOn, tgNext: tgNext, ltOn: ltOn, ltNext: ltNext, ltEnd: ltEnd };
    }
    function bossPill(ic, ten, on, nx, endT) {
      var left = nx - Date.now(), soon = !on && left <= 5 * 60e3;
      return '<span class="bp' + (on ? ' on' : soon ? ' soon' : '') + '"><span class="bt">' + ic + ' ' + ten + '</span>' +
        (on ? '<span class="cd">Đang có' + (endT ? ' · còn ' + cdTxt(endT - Date.now()) : '') + '</span>' : '<span>' + hhmm(nx) + ' · còn</span><span class="cd">' + cdTxt(left) + '</span>') + '</span>';
    }
    function renderBoss() {
      var b = $('#bossBox'); if (!b) return;
      var bi = bossInfo();
      var sys = '';
      if (PF && PF.cores) {   // 09/12: CPU / RAM / GPU nhanh (giong ban Hung Le) - re chuot xem chi tiet
        var cpu = 0, ram = 0; (PF.rows || []).forEach(function (r) { cpu += r.cpu || 0; ram += r.ramMB || 0; });
        cpu += (PF.ui ? PF.ui.cpu : 0) + (PF.other ? PF.other.cpu : 0); ram += (PF.ui ? PF.ui.ramMB : 0) + (PF.other ? PF.other.ramMB : 0);
        var cpuP = Math.round(cpu / PF.cores), gpuP = Math.round((PF.gpu || 0) / PF.cores), sysP = PF.sysTotalMB ? Math.round(100 * (PF.sysTotalMB - PF.sysFreeMB) / PF.sysTotalMB) : 0;
        var tip = 'CPU, GPU: cả app (chia ' + PF.cores + ' nhân) · RAM: cả máy ' + sysP + '%, app dùng ' + (ram / 1024).toFixed(1) + ' GB · app đã chạy ' + (PF.upMin >= 60 ? Math.floor(PF.upMin / 60) + ' giờ ' : '') + (PF.upMin % 60) + ' phút';
        sys = '<span class="sys' + (cpuP >= 80 || sysP >= 90 ? ' hot' : '') + '" title="' + tip + '">CPU ' + cpuP + '% · RAM ' + sysP + '% · GPU ' + gpuP + '%</span>';
      }
      var html = bossPill('🌍', 'Boss Thế Giới', bi.tgOn, bi.tgNext) + bossPill('🔥', 'Lửa Trại', bi.ltOn, bi.ltNext, bi.ltEnd) + sys;
      if (b.dataset.h !== html) { b.dataset.h = html; b.innerHTML = html; }
      b.classList.toggle('soon', bi.tgOn || bi.ltOn || bi.tgNext - Date.now() <= 300e3);
    }
    renderBoss(); setInterval(renderBoss, 1000);
    API.onState(function (d) {
      var oldRun = JSON.stringify(S.running), oldHid = S.hidden;
      S.running = d.running; S.hidden = d.hidden; S.hotkeyOk = d.hotkeyOk; renderSide(); renderCtl(); renderGameMsg(); renderOverviewSoon(); reportLayout();
      if (S.tab === 'grid' && (oldRun !== JSON.stringify(S.running) || oldHid !== S.hidden)) { GR.last = ''; renderGrid(); }
    });
    window.addEventListener('resize', function () { reportLayout(); if (S.tab === 'grid') layoutGridCells(); });
    try { new ResizeObserver(function () { reportLayout(); }).observe($('#gameHost')); } catch (e) {}
    try { new ResizeObserver(function () { if (S.tab === 'grid') layoutGridCells(); }).observe($('#gridHost')); } catch (e) {}
    refresh();
    setTimeout(function () {
      if (!S.config) {
        var b = document.getElementById('accList');
        if (b) b.innerHTML = '<div style="color:#fca5a5;font-size:12px;padding:8px">Khong nhan duoc du lieu tu ung dung. Hay chac chan da up DU CA main.js va preload-panel.js moi nhat roi build lai.</div>';
      }
    }, 3000);
  });
})();
