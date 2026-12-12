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
  var DEFV = { dt: true, st: true, ldtMua: true, pd: true, pb: true, qua: true, khan: true, ttl: true, tt2: true,
    mailHour: 22, mailKeepKnb: 100, mailKnb: true, mailAnBang: true, mailGoi: true, goiMo: false, hbMo: true, bossTuan: false, mailDry: true,
    partyRole: 'OFF', thapAfterMode: 'NORMAL', thapNeDonStyle: 'AUTO', craftDry: true, craftMax: 10, craftLines: 6 };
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
  function card(title) { var c = el('div', 'card'); c.appendChild(el('h3', '', esc(title))); return c; }

  // ---- sidebar ----
  // Cap do + mon phai duoi ten acc (cap nhat theo du lieu auto gui ve)
  function lvText(i) {
    var tl = S.tele && S.tele[i], x = tl && tl.d && tl.d.x;
    if (!x || !(x.lvl > 0)) return '';
    return (x.ten ? x.ten + ' · ' : '') + 'Cấp ' + x.lvl + (x.cs > 0 ? ' · CS ' + x.cs : '') + (x.phai ? ' · ' + x.phai : '');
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
      c.onclick = function () { S.sel = i; renderAll(); showTab('game'); setTimeout(function () { try { reportLayout(); } catch (e) {} }, 60); };
      box.appendChild(c);
    });
    var add = el('button', 'btn', '＋ Thêm tài khoản');
    add.onclick = function () {
      if (S.config.accounts.length >= 40) { toast('Tối đa 40 tài khoản'); return; }
      var n = S.config.accounts.length;
      S.config.accounts.push({ name: 'Acc ' + (n + 1), url: 'https://hoainiemvl.com', user: '', pass: '', autoLogin: true, cfg: {} });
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
    r.appendChild(bOpen); r.appendChild(bRel); r.appendChild(bClose);
    if (S.sel === S.config.accounts.length - 1 && S.config.accounts.length > 1) {
      var bDel = el('button', 'btn bad', '🗑 Xóa tài khoản này');
      bDel.onclick = function () {
        if (S.running[S.sel]) { toast('Hãy đóng game của acc này trước'); return; }
        S.config.accounts.pop(); S.sel = Math.max(0, S.config.accounts.length - 1);
        API.saveConfig(S.config).then(function () { renderAll(); });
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
    tg.appendChild(tb('📜 Nhiệm Vụ', 'mode', 'Nhiệm Vụ')); tg.appendChild(tb('⚔️ Phó Bản', 'mode', 'Phó Bản')); tg.appendChild(tb('🔥 Luyện Công', 'mode', 'Luyện Công'));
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
    bCopyAll.title = 'Chép toàn bộ cài đặt auto của acc đang chọn sang mọi acc (giữ nguyên người nhận thư / nhóm của từng acc) rồi bật auto';
    bCopyAll.onclick = function () {
      var src = JSON.parse(JSON.stringify(curCfg())); var keep = ['mailTo', 'partyLeader', 'partyInvite'];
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
    var i2 = el('input'); i2.type = 'text'; i2.value = a.url; i2.onchange = function () { a.url = i2.value.trim() || 'https://hoainiemvl.com'; save(); }; f2.appendChild(i2);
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

    var c = card('Hoạt động hằng ngày');
    c.appendChild(grid([mkCheck('Dã Tẩu', 'dt'), mkCheck('Sát Thủ', 'st'), mkCheck('Mua Lệnh Bài Dã Tẩu (Kỳ Trân Các)', 'ldtMua'),
      mkCheck('Đổi Phúc Duyên', 'pd'), mkCheck('Phó Bản', 'pb'), mkCheck('Nhận quà Điểm danh + Mốc cấp', 'qua'),
      mkCheck('Khấn tượng mỗi ngày (+20% kinh nghiệm 8 giờ)', 'khan'),
      mkCheck('Mua 10 Lệnh Bài Dã Tẩu ở shop Bang', 'bangLbdt'), mkCheck('Đổi Gói 10 Phúc Duyên ở shop Bang', 'bangPd'),
      mkCheck('Góp Cống hiến Bang bằng vạn (tối đa 5000 vạn/ngày)', 'bangCh'), mkCheck('Góp Cống hiến Bang bằng KNB (tối đa 500 KNB/ngày)', 'bangChKnb')]));
    p.appendChild(c);

    c = card('Vật phẩm hỗ trợ');
    c.appendChild(grid([mkCheck('Tiên Thảo Lộ hết thì dùng trong túi', 'ttl'), mkCheck('… túi hết thì mua (20 KNB khóa)', 'ttlMua'),
      mkCheck('Tiên Thảo Lộ Đặc Biệt hết thì dùng trong túi', 'tt2'), mkCheck('… túi hết thì mua (300 KNB khóa)', 'tt2Mua'),
      mkCheck('Quế Hoa Tửu hết thì dùng trong túi', 'qht'), mkCheck('… túi hết thì mua (20 KNB khóa)', 'qhtMua'),
      mkCheck('Mua Thẻ Giao Dịch lúc 00:00:00 (200 KNB khóa)', 'theGiaoDich')]));
    p.appendChild(c);

    c = card('Mua / đổi mỗi ngày');
    c.appendChild(grid([mkNum('Đổi KNB → KNB khóa tối đa', 'k2k', 'KNB/ngày (0 = không đổi)', 100000),
      mkNum('Mua Lệnh Bài Sát Thủ', 'lbMua', 'cái/ngày (0 = không mua)', 100),
      mkNum('Săn Sát Thủ từ cấp', 'stMinLv', '0 = mọi cấp; dưới cấp này tắt Tự gọi Sát Thủ', 300),
      mkNum('Mua Kim Nguyên Bảo ở Kỳ Trân Các', 'knbMua', 'KNB/ngày (tối đa 1000)', 1000),
      mkNum('Giữ lại ít nhất', 'knbGiu', 'lượng', 10000000)]));
    p.appendChild(c);

    c = card('Sau khi hết hoạt động');
    c.appendChild(mkCheck('Ưu tiên sau khi hết hoạt động (Dã Tẩu, Phó Bản)', 'afterDailyEnabled'));
    c.appendChild(grid([mkCheck('Luyện Công', 'afterDailyFarm'), mkCheck('Leo Tháp', 'thap'), mkCheck('⚠ CHỈ Leo Tháp (bỏ qua Dã Tẩu, Phó Bản… – chỉ tick nếu muốn acc chỉ cày tháp)', 'thapNeDon')]));
    c.appendChild(mkSelect('Map luyện công', 'farmMap', [['', '(không chọn)'], ['Mạc Bắc Thảo Nguyên', 'Mạc Bắc Thảo Nguyên'], ['Vi sơn đảo', 'Vi sơn đảo']]));
    c.appendChild(mkSelect('Chế độ leo tháp (chọn Xa em ra = né đòn, dùng cho cả Leo Tháp sau hoạt động)', 'thapAfterMode', [['NORMAL', 'Bình thường'], ['ORBIT', 'Xa em ra']]));
    c.appendChild(mkSelect('Kiểu né đòn', 'thapNeDonStyle', [['AUTO', 'Tự nhận'], ['MELEE', 'Cận chiến'], ['RANGED', 'Tầm xa']]));
    c.appendChild(mkText('Võ công chính khi leo tháp (để trống = tự chọn)', 'thapMainSkill', ''));
    p.appendChild(c);

    c = card('Đổi nguyên liệu thừa ở Sự kiện / Tri Ân');
    var g = el('div', 'grid');
    EV_ITEMS.forEach(function (it) {
      var w = el('label', 'chk'); var i = el('input'); i.type = 'checkbox';
      var arr = Array.isArray(cfg.doiNguyenLieu) ? cfg.doiNguyenLieu : [];
      i.checked = arr.indexOf(it) >= 0;
      i.onchange = function () {
        var a = Array.isArray(curCfg().doiNguyenLieu) ? curCfg().doiNguyenLieu.slice() : [];
        var k = a.indexOf(it); if (i.checked && k < 0) a.push(it); if (!i.checked && k >= 0) a.splice(k, 1);
        curCfg().doiNguyenLieu = a; save();
      };
      w.appendChild(i); w.appendChild(el('span', '', 'Đổi ' + esc(it))); g.appendChild(w);
    });
    c.appendChild(g); p.appendChild(c);

    c = card('📨 Gửi thư về acc chính');
    c.appendChild(mkCheck('Bật gửi thư (KNB + đồ An Bang + gói mảnh Hoàng Kim)', 'mailOn'));
    c.appendChild(mkCheck('📦 Quét túi, tự mở gói mảnh (bấm Mở gói từng gói) — dùng cho acc chính nhận gói', 'goiMo'));
    c.appendChild(mkCheck('🧧 Tự mở Hồng bao / Đại hồng bao trong túi', 'hbMo'));
    c.appendChild(mkCheck('👹 Đánh Boss Tuần (đánh tối đa 2 lượt, đạt S thì nhận rương)', 'bossTuan'));
    var bb = el('button', 'btn pri', '⚔ Đánh Boss Tuần NGAY (ưu tiên trước mọi việc)');
    bb.style.marginTop = '6px';
    bb.onclick = function () { curCfg().bossTuanNowAt = Date.now(); save(); toast('Đã đặt: đánh Boss Tuần ngay khi acc rảnh (xem tab Nhật ký)'); };
    c.appendChild(bb);
    c.appendChild(mkText('Tên nhân vật acc chính (người nhận)', 'mailTo', 'VD: Age Sư Phụ'));
    c.appendChild(grid([mkNum('Giờ gửi mỗi ngày (GMT+7)', 'mailHour', '0–23', 23), mkNum('KNB chừa lại khi gửi', 'mailKeepKnb', 'thử gửi hết trước', 10000000)]));
    c.appendChild(grid([mkCheck('Gửi KNB', 'mailKnb'), mkCheck('Gửi đồ có tên An Bang (trong túi)', 'mailAnBang'),
      mkCheck('Đóng gói + gửi gói mảnh Hoàng Kim', 'mailGoi')]));
    var bm = el('button', 'btn pri', '📨 Gửi thư NGAY (bỏ qua giờ hẹn & "đã gửi hôm nay")');
    bm.style.marginTop = '8px';
    bm.onclick = function () { curCfg().mailNowAt = Date.now(); save(); toast('Đã đặt: gửi thư ngay khi acc rảnh (xem tab Nhật ký)'); };
    c.appendChild(bm);
    p.appendChild(c);

    c = card('Tổ đội');
    c.appendChild(mkSelect('Vai trò', 'partyRole', [['OFF', 'Tắt'], ['LEADER', 'Chủ tổ đội (mời người khác)'], ['MEMBER', 'Thành viên (tự đồng ý lời mời)']]));
    var role = gv(cfg, 'partyRole', 'text');
    if (role === 'LEADER') {
      // 7 dòng cho 7 người mời (tổ đội tối đa 8 người, gồm cả chủ tổ đội)
      c.appendChild(el('div', 'hint', 'Tên người cần mời (tối đa 7 người, mỗi dòng 1 tên):'));
      var invNames = String(cfg.partyInvite || '').split(/[,;\n]+/).map(function (x) { return x.trim(); }).filter(Boolean);
      var invSlots = []; for (var si = 0; si < 7; si++) invSlots.push(invNames[si] || '');
      invSlots.forEach(function (v, si) {
        var f = el('div', 'fld'); f.appendChild(el('label', '', 'Người ' + (si + 1)));
        var inp = el('input'); inp.type = 'text'; inp.value = v; inp.placeholder = 'Tên nhân vật';
        inp.onchange = function () { invSlots[si] = inp.value.replace(/[,;]/g, ' ').trim(); curCfg().partyInvite = invSlots.filter(Boolean).join(','); save(); };
        f.appendChild(inp); c.appendChild(f);
      });
    }
    if (role === 'MEMBER') c.appendChild(mkText('Tên chủ tổ đội (chỉ đồng ý lời mời từ người này)', 'partyLeader', 'VD: Age Ông Ngoại'));
    p.appendChild(c);

    c = card('🔨 Chế phôi Tím + khảm dòng');
    c.appendChild(mkCheck('Bật chế phôi (đồ trắng/xanh cấp 10, Huyền Tinh c5 → 6 dòng 100%)', 'craftOn'));
    c.appendChild(mkCheck('Chạy thử: chỉ ghi nhật ký, CHƯA tốn tài nguyên', 'craftDry'));
    c.appendChild(grid([mkNum('Số món chế tối đa mỗi ngày', 'craftMax', 'món', 100), mkNum('Số dòng cần khảm mỗi phôi', 'craftLines', '1–6', 6),
      mkNum('Trần yêu cầu Sức mạnh', 'craftCapStr', '0 = theo điểm tiềm năng', 100000), mkNum('Trần yêu cầu Thân pháp', 'craftCapAgi', '0 = theo điểm tiềm năng', 100000)]));
    c.appendChild(el('div', 'hint', 'Mỗi loại đồ: chọn hệ được chế và các dòng khảm theo thứ tự ưu tiên (bấm lần lượt, bấm lại để bỏ).'));
    CRAFT_TYPES.forEach(function (t) {
      var key = t[0];
      var box = el('div', 'craft-type'); box.appendChild(el('b', '', esc(t[1])));
      var elems = parseKv(cfg.craftElems), prefs = parseKv(cfg.craftPrefs);
      var ec = el('div', 'chips'); ec.appendChild(el('span', 'hint', 'Hệ: '));
      CRAFT_ELEMS.forEach(function (e) {
        var cp = el('span', 'chip' + ((elems[key] || '') === e[0] ? ' on' : ''), esc(e[1]));
        cp.onclick = function () { var m = parseKv(curCfg().craftElems); m[key] = (m[key] === e[0]) ? '' : e[0]; curCfg().craftElems = buildKv(m); save(); renderSettings(); };
        ec.appendChild(cp);
      });
      box.appendChild(ec);
      var list = (prefs[key] || '').split(',').filter(function (x) { return x; });
      var lc = el('div', 'chips'); lc.appendChild(el('span', 'hint', 'Dòng khảm: '));
      CRAFT_LINES.forEach(function (ln) {
        var idx = list.indexOf(ln[0]);
        var cp = el('span', 'chip' + (idx >= 0 ? ' on' : ''), (idx >= 0 ? (idx + 1) + '. ' : '') + esc(ln[1]));
        cp.onclick = function () {
          var m = parseKv(curCfg().craftPrefs); var a = (m[key] || '').split(',').filter(function (x) { return x; });
          var k = a.indexOf(ln[0]); if (k >= 0) a.splice(k, 1); else a.push(ln[0]);
          m[key] = a.join(','); curCfg().craftPrefs = buildKv(m); save(); renderSettings();
        };
        lc.appendChild(cp);
      });
      box.appendChild(lc); c.appendChild(box);
    });
    p.appendChild(c);
    p.scrollTop = keepScroll;
  }

  // ---- tab an & nhe may ----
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
    var st = String(x.stage || '').trim(), fl = x.floor ? ('tầng ' + x.floor) : '';
    if (x.noi === 'thap' && !x.tower) x.tower = true;
    if (x.boat || x.noi === 'thuyen') return badge('ok', '⛵ Đang đi thuyền (Phong Lăng Độ)');
    if (x.sat || x.noi === 'satthu') return badge('ok', '🗡 Đang đánh Sát Thủ' + ((x.lb || 0) > 0 ? ' · còn LB ' + x.lb : ''));
    if (x.noi === 'phoban') return badge('ok', '🏰 Trong Phó bản');
    if (x.tower) return badge('ok', '🗼 Đang leo tháp ' + esc(fl && st.indexOf(String(x.floor)) < 0 ? (fl + (st ? ' · ' + st : '')) : (st || fl || ''))) + (x.onlyTower ? ' <span class="hint">(chế độ CHỈ leo tháp)</span>' : '');
    if (x.dg || x.mode === 'dg') return badge('ok', '🏰 Trong Phó bản');
    if (x.mode === 'quest') return badge('ok', '📜 Làm nhiệm vụ' + (x.dtMax ? ' Dã Tẩu ' + x.dtToday + '/' + x.dtMax : ''));
    if (x.mode === 'farm') return badge('ok', '⚔ Luyện công' + (x.map ? ' · ' + esc(x.map) : ''));
    if (x.sat) return badge('ok', '🗡 Sát thủ');
    return badge('off', esc(x.mode || x.map || 'Đang chờ'));
  }
  function renderOverviewSoon() { if (S.tab !== 'ov' || ovT) return; ovT = setTimeout(function () { ovT = 0; renderOverview(); }, 400); }
  function fmtK(n) { n = Number(n) || 0; return n >= 1e9 ? (n / 1e9).toFixed(1) + 'tỷ' : n >= 1e6 ? (n / 1e6).toFixed(1) + 'tr' : n >= 1e3 ? Math.round(n / 1e3) + 'k' : String(Math.round(n)); }
  function quyToday(i) {   // dem thong bao loai 'do quy' cua acc trong ngay (gio VN)
    var d0 = new Date(Date.now() + 7 * 3600e3); d0.setUTCHours(0, 0, 0, 0); var start = d0.getTime() - 7 * 3600e3, n = 0;
    (S.notices || []).forEach(function (r) { if (r.i === i && r.ts >= start && nKind(r) === 'quy') n++; });
    return n;
  }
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
        h += '<td colspan="19" class="l hint">Chờ dữ liệu từ game… (đăng nhập vào game và bật Auto, thường sau vài chục giây)</td><td>' + (tl ? ago(tl.t) : '—') + '</td></tr>';
        rows.push(h); return;
      }
      h += '<td>' + (x.lvl ? x.lvl + (x.cs > 0 ? ' <span class="hint">CS ' + x.cs + '</span>' : '') : '—') + '</td>';
      h += '<td title="Kinh nghiệm mỗi giờ (game tự tính)' + (x.xpp != null ? ' · cấp hiện tại ' + x.xpp + '%' : '') + '">' + (x.xph != null ? '<b>' + fmtK(x.xph) + '</b>/h' + (x.xpp != null ? ' <span class="hint">' + x.xpp + '%</span>' : '') : '<span class="hint">—</span>') + '</td>';
      h += '<td class="l">' + whereNow(x) + '</td>';
      h += '<td>' + (x.towerMax ? ('<b>' + x.towerMax + '</b> <span class="hint">(+' + Math.max(0, x.towerMax - (x.towerStart || x.towerMax)) + ' hôm nay)</span>') : '<span class="hint">—</span>') + '</td>';
      h += '<td>' + (x.dtDu ? badge('ok', '✔ ' + x.dtToday + '/' + x.dtMax) : badge('no', x.dtToday + '/' + x.dtMax)) + '</td>';
      h += '<td>' + num(x.ldt) + '</td>';
      h += '<td>' + (x.bossHk >= 4 ? badge('ok', x.bossHk + '/4') : badge('no', (x.bossHk || 0) + '/4')) + '</td>';
      h += '<td>' + (x.pbMax ? (x.pbCon > 0 ? badge('no', 'Còn ' + x.pbCon + '/' + x.pbMax) : badge('ok', '✔ Hết lượt')) : yn(x.pbDone)) + '</td>';
      var pld = x.pld; h += '<td>' + (pld == null ? badge('off', '—') : (pld > 0 ? badge('no', 'Còn ' + pld) : badge('ok', '✔ Xong'))) + '</td>';
      h += '<td>' + (x.stDone ? ((x.lb || 0) > 0 ? '<span class="b no fixbtn" data-fix="' + i + '|stx" title="Game vẫn còn Lệnh Bài Sát Thủ trong túi. Bấm để bỏ đánh dấu xong và làm tiếp" style="cursor:pointer">Xong? còn LB ' + x.lb + ' ⟲</span>' : badge('ok', '✔ Xong')) : badge('no', 'LB ' + (x.lb || 0))) + '</td>';
      h += '<td>' + yn(x.quaDone) + '</td>';
      h += '<td>' + yn(x.khanDone) + '</td>';
      h += '<td>' + esc(d.daiHongBao || '—') + ' · ' + esc(d.hongBao || '—') + '</td>';
      h += '<td>' + esc(d.knbSummary || '—') + '</td>';
      h += '<td class="l" title="KNB · KNB khóa · lượng (vạn)">' + (x.knb != null || x.luong != null ? '<b>' + num(x.knb) + '</b> · 🔒 ' + num(x.knbk) + (x.luong != null ? ' · ' + num(x.luong) + ' vạn' : '') : '—') + '</td>';
      var qN = quyToday(i); h += '<td>' + (qN ? '<span class="b ok" title="Số lần nhặt đồ quý hôm nay (Hoàng Kim / Đồ phổ / đồ đặc biệt)">⭐ ' + qN + '</span>' : '<span class="hint">0</span>') + '</td>';
      h += '<td>' + (x.mailOn ? yn(x.mailDone, '✔ Đã gửi', '✘ Chưa') : badge('off', '—')) + '</td>';
      h += '<td class="act" title="' + esc(d.actionStatus || '') + '">' + esc((d.actionStatus || '').replace(/^🤖\s*/, '').slice(0, 70)) + '</td>';
      h += '<td>' + ago(tl.t) + '</td></tr>';
      rows.push(h);
    });
    p.innerHTML = '<div class="ovsum"><div class="card">Đang mở<br><b>' + openN + '</b> / ' + S.config.accounts.length + '</div><div class="card">Auto đang bật<br><b>' + autoN + '</b></div></div>' +
      (rows.length ? '<div class="ovwrap"><table class="ov"><thead><tr><th class="l">Tài khoản</th><th>Màn hình</th><th>Auto</th><th>Cấp</th><th title="Kinh nghiệm mỗi giờ">KN/giờ</th><th class="l">Đang ở / làm gì</th><th title="Tầng tháp cao nhất đã thấy · số tầng leo được trong ngày (tính từ tầng cuối hôm qua)">Tháp (tầng)</th><th>Dã Tẩu (nhiệm vụ)</th><th>Lệnh bài Dã Tẩu (túi)</th><th>Boss Hoàng Kim</th><th>Phó bản</th><th>Phong Lăng Độ</th><th>Sát Thủ</th><th>Quà</th><th>Khấn tượng</th><th>Đại HB · HB</th><th>KNB mua</th><th class="l">KNB · khóa · Lượng</th><th title="Đồ quý nhặt hôm nay">Đồ quý</th><th>Thư</th><th class="l">Đang làm</th><th>Cập nhật</th></tr></thead><tbody>' + rows.join('') + '</tbody></table></div>' :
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
    card2.appendChild(numSel('Giới hạn khung hình khi đang xem game (FPS) – thấp hơn = nhẹ CPU hơn', 'fpsActive', [[30, '30 FPS (khuyên dùng)'], [20, '20 FPS'], [15, '15 FPS (rất nhẹ)'], [60, '60 FPS'], [0, 'Không giới hạn']]));
    card2.appendChild(numSel('Giới hạn FPS các acc KHÔNG đang xem (chạy nền)', 'fpsBg', [[0, 'Mặc định (bằng acc đang xem – chạy thông suốt)'], [20, '20 FPS'], [12, '12 FPS (nhẹ hơn, game nền hơi chậm)'], [6, '6 FPS (nhẹ, game nền chạy chậm)']]));
    card2.appendChild(numSel('Ảnh thu nhỏ "sống" trong Tổng quan (thấy game có chạy không) – chỉ chụp khi đang mở tab Tổng quan', 'thumbSec', [[5, 'Mỗi 5 giây (khuyên dùng)'], [2, 'Mỗi 2 giây (mượt hơn)'], [10, 'Mỗi 10 giây (rất nhẹ)'], [0, 'Tắt']]));
    card2.appendChild(ck2('Xoá hiển thị bản đồ (như bản mobi): không vẽ nền bản đồ → giảm tải CPU/GPU, nhân vật & quái vẫn hiện', 'hideMap', false));
    card2.appendChild(ck2('Tiết kiệm RAM (cache nhỏ, gộp tiến trình, dọn rác 3 phút/lần) – cần khởi động lại app để áp dụng', 'lowRam', true));
    card2.appendChild(numSel('Tự tải lại acc không đang xem khi RAM vượt mức (acc tự đăng nhập lại; tối đa 3 giờ/lần)', 'ramLimitMB', [[0, 'Tắt'], [1500, '1500 MB'], [1200, '1200 MB'], [900, '900 MB'], [850, '850 MB (khuyên dùng)']]));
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
    API.onUpd(renderUpd);
    API.updState().then(renderUpd);
    API.onTele(function (r) { S.tele[r.i] = { t: r.t, d: r.d }; renderOverviewSoon(); try { var lv = document.querySelector('[data-lv="' + r.i + '"]'); if (lv) { var tx = lvText(r.i); if (lv.textContent !== tx) lv.textContent = tx; } } catch (e) {} });
    setInterval(function () { if (S.tab === 'ov') renderOverview(); }, 15000);
    // Dong ho dem nguoc Boss Hoang Kim (gio Viet Nam GMT+7): 12:00, 15:30, 19:30, 22:00
    var BHK = [[12, 0], [15, 30], [19, 30], [22, 0]];
    function p2(n) { return (n < 10 ? '0' : '') + n; }
    function renderBoss() {
      var b = $('#bossBox'); if (!b) return;
      var vn = new Date(Date.now() + 7 * 3600000);
      var cur = vn.getUTCHours() * 3600 + vn.getUTCMinutes() * 60 + vn.getUTCSeconds();
      var nx = -1, diff = 0;
      for (var i = 0; i < BHK.length; i++) { var t = BHK[i][0] * 3600 + BHK[i][1] * 60; if (t > cur) { nx = i; diff = t - cur; break; } }
      if (nx < 0) { nx = 0; diff = BHK[0][0] * 3600 + 86400 - cur; }
      var h = Math.floor(diff / 3600), m = Math.floor(diff % 3600 / 60), s = diff % 60;
      var txt = (h > 0 ? h + ':' : '') + p2(m) + ':' + p2(s);
      var sl = ''; for (var k = 0; k < BHK.length; k++) sl += '<span' + (k === nx ? ' class="nx"' : '') + '>' + p2(BHK[k][0]) + ':' + p2(BHK[k][1]) + '</span>';
      var sys = '';
      if (PF && PF.cores) {   // 09/12: CPU / RAM / GPU nhanh (giong ban Hung Le) - re chuot xem chi tiet
        var cpu = 0, ram = 0; (PF.rows || []).forEach(function (r) { cpu += r.cpu || 0; ram += r.ramMB || 0; });
        cpu += (PF.ui ? PF.ui.cpu : 0) + (PF.other ? PF.other.cpu : 0); ram += (PF.ui ? PF.ui.ramMB : 0) + (PF.other ? PF.other.ramMB : 0);
        var cpuP = Math.round(cpu / PF.cores), gpuP = Math.round((PF.gpu || 0) / PF.cores), sysP = PF.sysTotalMB ? Math.round(100 * (PF.sysTotalMB - PF.sysFreeMB) / PF.sysTotalMB) : 0;
        var tip = 'CPU, GPU: cả app (chia ' + PF.cores + ' nhân) · RAM: cả máy ' + sysP + '%, app dùng ' + (ram / 1024).toFixed(1) + ' GB · app đã chạy ' + (PF.upMin >= 60 ? Math.floor(PF.upMin / 60) + ' giờ ' : '') + (PF.upMin % 60) + ' phút';
        sys = '<span class="sys' + (cpuP >= 80 || sysP >= 90 ? ' hot' : '') + '" title="' + tip + '">CPU ' + cpuP + '% · RAM ' + sysP + '% · GPU ' + gpuP + '%</span>';
      }
      var html = '<span class="bt">🐲 Boss Hoàng Kim</span><span>Sắp tới ' + p2(BHK[nx][0]) + ':' + p2(BHK[nx][1]) + ' · còn</span><span class="cd">' + txt + '</span><div class="sl">' + sl + '</div>' + sys;
      if (b.dataset.h !== html) { b.dataset.h = html; b.innerHTML = html; }
      b.classList.toggle('soon', diff <= 600);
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
