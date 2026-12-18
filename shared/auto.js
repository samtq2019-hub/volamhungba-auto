(function () {
  'use strict';
  /* ===== Auto Võ Lâm Hùng Bá =====
     Chỉ bấm nút / dùng giao diện của game như người chơi. KHÔNG sửa dữ liệu nhân vật (game chống gian lận chặt).
     Đã thử trên tài khoản thật 12/12: đổi Chế Độ (#modeSw → [data-msw]), Boss Hoàng Kim (chế độ Luyện Công + #bGbTele: đứng lại đánh;
     chế độ Nhiệm Vụ thì bị kéo về Dã Tẩu), mua Lệnh Bài Dã Tẩu ([data-ktc=ldt], 100 KNB, tối đa 5/ngày), mở rương Phúc Duyên (#gChest). */
  var VER = '__VER__', TAB = __TAB__, CFG0 = __CFG__, IMM0 = __IMMEDIATE__;
  if (window.__vlmAuto && window.__vlmAuto.ver === VER) { try { window.__vlmAuto.setCfg(CFG0, 0, IMM0); } catch (e) {} return 'ok'; }
  if (window.__vlhbTimer) { clearInterval(window.__vlhbTimer); window.__vlhbTimer = 0; }
  var B = window.AndroidBridge || {};
  var sl = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  function g(n) { try { return (0, eval)('typeof ' + n + "!=='undefined'?" + n + ':undefined'); } catch (e) { return undefined; } }
  function log(m) { try { B.onGameLog && B.onGameLog(TAB, String(m)); } catch (e) {} }
  function alertU(t, x) { try { B.onGameAlert && B.onGameAlert(TAB, String(t), String(x || '')); } catch (e) {} }
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var vis = function (e) { return !!(e && e.offsetWidth > 0 && e.offsetHeight > 0); };
  var txt = function (e) { return e ? (e.innerText || e.textContent || '').replace(/\s+/g, ' ').trim() : ''; };

  // ---------- cấu hình ----------
  var DEF = {
    on: false, main: 'quest',               // chế độ chính khi rảnh: quest (Dã Tẩu, Sát Thủ, thuyền) | farm | tower
    diemDanh: true, mocCap: true, linhKhi: true,
    ruongPd: false, ruongPdMin: 300,
    moHongBao: false,                       // tự mở Tiểu Hồng Bao (vàng) + Đại Hồng Bao (KNB) trong túi – bật cho acc chính, tắt cho acc phụ         // mở rương Phúc Duyên khi điểm >= mức này
    ldtSo: 0, knbGiu: 0,                   // mua Lệnh Bài Dã Tẩu (100 KNB/cái, tối đa 5/ngày, mặc định 0 = tắt); giữ lại ít nhất knbGiu KNB
    pb: true, bossTuan: true, tongSu: true, bossHk: true, luaTrai: true, bossTg: true,
    tongKim: false,
    uuTien: 'tg,hk,lt',                     // (0.9.39) thứ tự ưu tiên khi trùng giờ: tg Boss Thế Giới, hk Boss Hoàng Kim, lt Lửa Trại (Tống Kim luôn đi trước)                         // Tống Kim (cấp 100+, 5 lượt/ngày): 00, 02 … 22 giờ, 3 phút chuẩn bị + 15 phút khai chiến; vào là ở tới hết trận
    autoCs: false,                          // tự Chuyển Sinh khi đủ cấp
    partyRole: 'OFF', partyLeader: '', partyInvite: '',
    uyThac: false, uyThacTu: 23, uyThacDen: 7,
    dtBoGold: true, dtGoldMax: 10, dtDoiLdt: true, dtVangTu: 0, dtLdtMoi: false,
    satThu: false, satThuCap: 90, satThuNgay: 3, satThuGiu: 0,   // Sát Thủ (tab Sát Thủ trong bảng Nhiệm vụ): gọi bằng Lệnh Bài, hạ trong 150 giây; satThuNgay 0 = dùng tới khi còn satThuGiu lệnh   // dtLdtMoi: nhiệm vụ cần tiền vạn nào cũng đổi bằng Lệnh Bài trước (hết Lệnh Bài thì như cũ)
      // Dã Tẩu: nhiệm vụ 'Nộp … lượng' ≤ dtGoldMax vạn thì để game nộp; đắt hơn thì đổi: bằng 10 vạn khi nhiệm vụ đòi hơn dtVangTu vạn (0 = không bao giờ dùng tiền vạn để đổi), còn lại bằng 1 Lệnh Bài (dtDoiLdt); luôn giữ chuỗi)   // tự Ủy Thác từ giờ uyThacTu tới giờ uyThacDen (giờ VN, tối đa 12 giờ/ngày theo luật game); hết giờ tự vào lại game nhận thưởng   // tổ đội: OFF | LEADER (mời partyInvite) | MEMBER (đồng ý lời mời của partyLeader)
    farmMap: -2,                            // bãi Luyện Công: -2 = giữ bãi đang chọn trong game, -1 = theo cấp (bãi tốt nhất), 0..21 = bãi cố định (ZONES của game)
    thapTu: 0,                              // Luyện công tới giờ này (giờ VN) rồi Leo Tháp tới khi gục; 0 = tắt
    thapReset: false, thapResetMax: 50, thapResetTang: 0,   // thapResetTang: leo tới tầng này thì Reset (0 = Reset ngay trước khi leo); trước khi Leo Tháp: Reset Tháp về tầng 1 (1 lần/ngày, phí 50–200 vạn theo kỷ lục) nếu phí ≤ thapResetMax vạn – leo lại để nhận lại thưởng tầng boss
    chongKet: true,
    bossNoRide: true,
    hkBo: true,                             // Boss HK đánh không kịp hạ trước khi boss biến mất (25 phút) → bỏ, về luyện công
    csNhanh: false,                         // CS nhanh: sau Chuyển Sinh (cấp thấp) vào Phó bản cao nhất, đánh tới ải kế cuối thì ra (chưa vượt = không mất lượt), vào lại – tới cấp csNhanhLv thì về chế độ chính
    csNhanhLv: 80,                          // CS nhanh (Phó bản) tới cấp này rồi chạy Dã Tẩu tới khi đủ cấp CS (mọi mốc CS); 0 = cấp cần CS − 10
    csNhanhSauDt: true,                     // (cũ) CS nhanh xong → Dã Tẩu; thay bằng csNhanhSau, chỉ dùng khi chưa có csNhanhSau
    gdAccChinh: '',                         // (18/12) Gom tiền về acc chính: tên nhân vật ACC CHÍNH. Acc có đúng tên này = acc nhận; acc khác = acc clone (gửi)
    gdTuAcc: '',                            // acc chính chỉ nhận lời mời của các tên này (cách nhau dấu phẩy; trống = nhận của bất kỳ ai, vẫn chỉ nhận vào)
    gdGiu: 0,                               // acc clone: giữ lại bao nhiêu vạn lượng khi gửi
    gdGuiKnb: false,                        // acc clone: gửi cả KNB (giữ lại 0)
    gdTuGui: false, gdNguong: 100,          // acc clone: tự gửi khi ngân lượng ≥ ngưỡng (vạn), tối đa 30 phút / lần
    gdLenh: null,                           // lệnh "Gom ngay" 1 lần: { id } – mỗi id làm đúng 1 lần
    csNhanhKieu: 'pb',                      // (18/12) CS nhanh kiểu: 'pb' Phó bản (acc CS thấp, như cũ) | 'thap' Leo Tháp ngay sau CS (acc khoẻ: 1–2 lượt tháp là qua mốc cấp)
    csNhanhSau: 'dt',                       // CS nhanh xong (đủ cấp dừng) → tới khi đủ cấp CS chạy: 'dt' Dã Tẩu (chế độ Nhiệm Vụ) | 'thap' chỉ Leo Tháp (gục là vào lại, xen kẽ boss) | 'main' chế độ chính
    pbGiuLuot: true,                        // đang dùng CS nhanh: giữ lượt Phó bản trong ngày (vượt hết lượt là nút PB khóa, CS nhanh không vào được) – tới gần 24 giờ mới đi cho kịp trước khi qua ngày
    csNhanhPb: 'hsl',                       // PB dùng cho CS nhanh (mặc định cao nhất Hoa Sơn 190 – nhiều kinh nghiệm nhất); thua 5 lần/10 phút mới tạm xuống 1 bậc
    tuCongDiem: true,                       // bật "Tự cộng điểm tiềm năng và võ công" (Trợ Thủ của game)
    tnTuDat: false, tnDuDo: true, tnStr: 0, tnDex: 0, tnVit: 0, tnEng: 0,   // tnDuDo: cộng đủ yêu cầu (sức mạnh / thân pháp…) của đồ đang mặc trước
      // tự đặt tiềm năng: số điểm mỗi cấp cho Sức mạnh / Thân pháp / Sinh khí / Nội công (chia theo tỉ lệ)
    skTheoBang: false,                      // kỹ năng: lưu bảng kỹ năng lúc đủ cấp CS, sau CS cộng lại theo bảng đó
    tatXoayChieu: true,                     // luôn tắt ô "Xoay chiêu" của Trợ Thủ (#tRot)
    pkAuto: false,                          // tự bật PK (Đồ Sát) và đánh người chơi khác cùng bản đồ khi đang luyện công / Nhiệm Vụ
    pkBoQua: 'Age',
    pkChiYeu: true,                         // chỉ PK người Chuyển Sinh thấp hơn mình (cùng CS thì cấp không cao hơn) – thử thật 13/12: CS5 đánh CS20–41 thua cả 5 trận                         // không đánh người có tên BẮT ĐẦU bằng các chữ này (cách nhau dấu phẩy), cùng tổ đội cũng không đánh
    tuDangNhapLai: true,                    // bị ngắt kết nối (đăng nhập nơi khác / máy chủ ngắt) → tự bấm "Tải lại & Đăng nhập lại" sau 1 phút
    hkMaxPhut: 0,                           // đánh Boss HK tối đa N phút (0 = không giới hạn)                       // tạm tắt "Tự lên ngựa khi di chuyển" của game lúc đánh Boss HK / Boss TG / Boss tuần / Tông Sư                         // chống kẹt: đứng ở bãi lâu không hạ được quái → bật lại Tự đánh / đổi bãi rồi quay lại / tải lại trang
    pauseSec: 90                            // người dùng vừa bấm trong game -> tạm dừng thao tác giao diện
  };
  var cfg = {};
  function setCfg(c) { cfg = Object.assign({}, DEF, c || {}); cfg.tnTuDat = false; cfg.skTheoBang = false; cfg.tuCongDiem = true; }  // 15/12 (Sam): bỏ tự cộng điểm cũ, chỉ dùng tự cộng của game + nhánh "Tự nhận diện"
  setCfg(CFG0);

  // ---------- thời gian VN (giờ máy chủ) ----------
  function vn() { var NET = g('NET'); return new Date(Date.now() + 7 * 3600e3 + ((NET && NET.serverTimeOffset) | 0)); }
  function vnDay() { var d = vn(); return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0'); }

  // ---------- trạng thái ----------
  var A = { busy: false, act: '', actT: 0, actKey: '', userT: 0, status: '', lastMainSet: 0, csT: 0, pdT: 0, mcLvl: -1, hkKey: '', tgKey: '', ltBack: false, kicked: 0, uiFail: {} };
  ['pointerdown', 'keydown', 'touchstart', 'wheel'].forEach(function (ev) {
    document.addEventListener(ev, function (e) { if (e.isTrusted) A.userT = Date.now(); }, true);
  });
  function userBusy() { return Date.now() - A.userT < (cfg.pauseSec | 0) * 1000; }
  function S() { return g('S'); }
  function inGame() { var s = S(), N = g('NET'); return !!(s && s.name && N && N.user && !vis($('#agPass'))); }
  function doneKey() { var s = S(); return 'vlhb_done_' + (s ? s.name : '') + '_' + vnDay(); }
  function done(k) { try { return !!JSON.parse(localStorage.getItem(doneKey()) || '{}')[k]; } catch (e) { return false; } }
  function setDone(k) { try { var o = JSON.parse(localStorage.getItem(doneKey()) || '{}'); o[k] = Date.now(); localStorage.setItem(doneKey(), JSON.stringify(o)); } catch (e) {} }
  function st(m) { if (A.status !== m) { var a = String(m).replace(/\d+/g, '#'); A.status = m; if (a !== A.stLog) { A.stLog = a; log('[Auto] ' + m); } } }

  // ---------- thao tác giao diện ----------
  async function closeModal() { var c = $('#mClose'); if (vis($('#modal')) && c) { c.click(); await sl(350); } }
  // Cửa sổ của game (Trợ Thủ Kiếm Hiệp, Nhân vật, Kỹ năng…: body.u20win, nút ✕ #u20wx). Auto mở cái gì thì làm xong phải đóng lại (14/12 user).
  function uiSnap() { return { win: document.body.classList.contains('u20win'), cur: g('u20Cur'), modal: vis($('#modal')) }; }
  async function uiRestore(u) {
    if (!u) return;
    if (!u.modal) await closeModal();
    if (!u.win && document.body.classList.contains('u20win')) { var x = $('#u20wx'); if (x) { x.click(); await sl(250); } }
  }
  async function openAct(name) {
    await closeModal();
    var b = $('#u20act'); if (!b) return false; b.click(); await sl(800);
    var t = Array.prototype.find.call(document.querySelectorAll('#actTabs > *'), function (x) { return txt(x).replace(/[●🏯🏰]/g, '').trim() === name; });
    if (!t) return false; t.click(); await sl(700); return true;
  }
  async function openGift(sub) {
    await closeModal();
    var b = $('#u20gift'); if (!b) return false; b.click(); await sl(800);
    if (sub) { var t = $('#mBody [data-g="' + sub + '"]'); if (!t) return false; t.click(); await sl(600); }
    return true;
  }
  async function setMode(m, why) {
    var s = S(); if (!s || s.mode === m) return true; var from = s.mode || 'chưa rõ';
    var sw = $('#modeSw'); if (!sw) return false;
    sw.click(); await sl(500);
    var b = $('#mswMenu [data-msw="' + m + '"]'); if (!b) { sw.click(); return false; }
    b.click(); await sl(1500); A.lastSetMode = m; A.inTower = m === 'tower' && S().mode === 'tower';   // inTower: auto vừa vào tháp được (sau đó ra khỏi tháp mà auto không đổi = bị gục)
    log('[Chế độ] ' + from + ' → ' + m + (why ? ' (' + why + ')' : ''));
    return S().mode === m;
  }
  // ---------- bãi Luyện Công (bảng "Bản đồ luyện công" của game: #u20zb → #u20zl .zrow[data-z]) ----------
  function zoneNow() { var s = S(), zi = g('zoneIdx'), ST = g('STAGES'); return s && typeof zi === 'function' ? zi(Math.min(s.stage | 0 || 1, ST || 1e9)) : -1; }
  function zoneOk(i) { var f = g('zoneOpen'); return typeof f === 'function' && !!f(i); }
  function zoneName(i) { var Z = g('ZONES'); return Z && Z[i] ? Z[i].n : 'bãi ' + i; }
  function bestZone() { var f = g('bestZoneIdx'); return typeof f === 'function' ? f() : -1; }
  // số lần trọng thương gần đây (game tự ghi R._fieldDeathTs; 3 lần / 60 giây thì game NGỪNG tự quay lại bãi, nhân vật đứng ở thành)
  function deathsIn(ms) { var R = g('R'), a = (R && R._fieldDeathTs) || [], n = Date.now(); return a.filter(function (t) { return n - t < ms; }).length; }
  function farmTarget() {
    var t = farmTarget0();
    if (A.downUntil > Date.now() && A.downZone >= 0 && t > A.downZone) return A.downZone;
    return t;
  }
  function farmTarget0() {
    var m = parseInt(cfg.farmMap, 10); if (isNaN(m)) m = -2;
    if (m === -2) {
      if (A.downUntil > Date.now() && A.downZone >= 0) return Math.min(zoneNow(), A.downZone);
      if (A.downFrom >= 0) { var f = A.downFrom; if (zoneNow() === f || !zoneOk(f)) { A.downFrom = -1; return zoneNow(); } return f; }   // hết 30 phút → về lại bãi cũ
      var zc = zoneNow(); if (zc >= 0 && !zoneOk(zc)) return bestZone();   // vd vừa Chuyển Sinh về cấp 1: bãi cũ quá cấp → bãi tốt nhất
      return zc;
    }
    if (m >= 0) { if (zoneOk(m)) return m; if (A.fmWarn !== m) { A.fmWarn = m; log('[Luyện công] Chưa đủ cấp vào ' + zoneName(m) + ' → tạm luyện ở ' + zoneName(bestZone()) + ' (bãi tốt nhất theo cấp)'); } }
    return bestZone();
  }
  async function zoneList(open) {
    var zb = $('#u20zb'), zl = $('#u20zl'); if (!zb || !zl) return false;
    var isOpen = !zl.classList.contains('hidden');
    if (isOpen !== open) { zb.click(); await sl(open ? 600 : 300); }
    return true;
  }
  async function setAutoMap(on) {
    var s = S(); if (!s || (s.autoMap !== false) === on) return;
    if (!(await zoneList(true))) return;
    var c = $('#u20za'); if (c && c.checked !== on) { c.click(); await sl(300); }
    await zoneList(false);
  }
  // bấm 1 dòng bãi như người chơi (game: rời thành nếu đang ở thành, đổi chế độ Nhiệm Vụ/Phó Bản → Luyện Công, tắt Tự đổi bãi)
  async function pickZone(i, keepAuto) {
    var s = S(), am = s && s.autoMap !== false;
    if (!(await zoneList(true))) return false;
    var row = $('#u20zl .zrow[data-z="' + i + '"]');
    if (!row || row.disabled) { await zoneList(false); return false; }
    row.click(); await sl(1500);
    if (keepAuto && am) await setAutoMap(true);
    return true;
  }
  async function goFarm(why) {
    var R = g('R'); if (!S() || (R && (R.dg || R.tower || R.tower2))) return false;
    await setMode('farm', why);
    R = g('R'); var t = farmTarget(), cur = zoneNow(), town = !!(R && R.town), m = parseInt(cfg.farmMap, 10);
    if (t >= 0 && (town || cur !== t)) {
      if (await pickZone(t, m === -2)) log('[Luyện công] ' + (town ? 'Rời thành → ' : '') + 'tới bãi ' + zoneName(t) + (why ? ' (' + why + ')' : ''));
      else log('[Luyện công] Không bấm được bãi ' + zoneName(t) + ' trong bảng Bản đồ luyện công');
    }
    if (A.downUntil > Date.now()) await setAutoMap(false);                      // đang tạm xuống bãi thấp: tắt Tự đổi bãi để game không kéo lên lại
    else if (m === -1) await setAutoMap(true); else if (m >= 0) await setAutoMap(false);
    else if (A.downAuto != null) { await setAutoMap(!!A.downAuto); A.downAuto = null; }
    A.farmT = Date.now(); return true;
  }
  function thapWant() {
    var s = S(), h = cfg.thapTu | 0, TL = g('TOWER_LV') || 10;
    return h > 0 && vn().getUTCHours() >= h && !done('thap') && s && (s.lvl | 0) >= TL;
  }
  function prioList() { var out = []; String(cfg.uuTien || 'tg,hk,lt').split(',').forEach(function (k) { k = k.trim(); if (/^(tg|hk|lt)$/.test(k) && out.indexOf(k) < 0) out.push(k); }); ['tg', 'hk', 'lt'].forEach(function (k) { if (out.indexOf(k) < 0) out.push(k); }); return out; }
  var PRIO_NAME = { tg: 'Boss Thế Giới', hk: 'Boss Hoàng Kim', lt: 'Lửa Trại' };
  function csnSau() { var v = cfg.csNhanhSau; return v === 'dt' || v === 'thap' || v === 'main' ? v : (cfg.csNhanhSauDt === false ? 'main' : 'dt'); }
  function csnSauPhase() { var s = S(); return cfg.csNhanh && s && rebOf(s) > 0 && (s.lvl | 0) >= csnLv() && (s.lvl | 0) < csReqLv(rebOf(s)) ? csnSau() : ''; }   // sau CS nhanh, còn chờ đủ cấp CS
  function csnDtPhase() { return csnSauPhase() === 'dt'; }
  function mainMode() { var p = csnSauPhase(); return p === 'dt' ? 'quest' : p === 'thap' ? 'tower' : cfg.main; }   // sau CS nhanh: Dã Tẩu (chế độ Nhiệm Vụ) hoặc chỉ Leo Tháp tới khi đủ cấp CS
  async function dtTogSync() {                // giai đoạn Dã Tẩu sau CS nhanh: bật "Dã Tẩu tự trả / nhận" + "Tự dùng Lệnh Bài Dã Tẩu khi hết lượt" (1 lệnh = +20 nhiệm vụ)
    if (!csnDtPhase()) return;
    var s = S(), key = rebOf(s) + ':' + vnDay(); if (A.dtTogKey === key || Date.now() - (A.dtTogT || 0) < 60e3) return; A.dtTogT = Date.now();
    var a = await ttSet('#tDt', true), b = await ttSet('#tLdt', true);
    if (a && b) { A.dtTogKey = key; log('[Dã Tẩu] Bật "Dã Tẩu tự trả / nhận" + "Tự dùng Lệnh Bài Dã Tẩu khi hết lượt" (còn ' + ((s.mats && s.mats.misc && s.mats.misc.ldt) | 0) + ' lệnh)'); }
  }
  // Reset Tháp (tab Tháp trong Hoạt Động, chỉ hiện khi đang ở ngoài tháp): game hỏi lại bằng hộp xác nhận → tạm cho "Đồng ý"
  function towerFloor() {                    // nút tên bản đồ khi ở trong tháp: "Thông Thiên Tháp · tầng N"
    var b = Array.prototype.find.call(document.querySelectorAll('button'), function (x) { return /Thông Thiên Tháp\s*·\s*tầng\s*\d+/.test(txt(x)); });
    var m = b && txt(b).match(/tầng\s*(\d+)/); return m ? +m[1] : 0;
  }
  async function thapReset(atFloor) {
    if (!cfg.thapReset || done('thapReset') || Date.now() < (A.thapResetWait || 0)) return;
    if ((cfg.thapResetTang | 0) > 0 && !atFloor) return;   // đặt tầng → chỉ Reset khi leo tới tầng đó
    var s = S(); if (!s || s.mode === 'tower') return;
    A.thapResetWait = Date.now() + 60 * 60e3;               // không được thì 1 giờ sau mới thử lại
    try {
      if (!(await openAct('Tháp'))) return;
      var b = bodyBtns(/Reset về Tầng 1/i)[0];
      if (!b) {
        var used = Array.prototype.some.call(document.querySelectorAll('#mBody button'), function (x) { return /Đã Reset hôm nay/i.test(txt(x)); });
        log('[Tháp] ' + (used ? 'Game báo hôm nay đã Reset (1/1)' : 'Không thấy nút Reset') + ' → leo tiếp, 1 giờ sau thử lại'); return;
      }
      var m = txt(b).match(/([\d.,]+)\s*vạn/), fee = m ? parseFloat(m[1].replace(',', '.')) : 0, gold0 = +s.gold || 0;
      setDone('thapReset');                                 // từ đây: 1 lần/ngày, dù được hay không
      if (!fee || fee > (+cfg.thapResetMax || 0)) { log('[Tháp] Phí Reset ' + (fee || '?') + ' vạn lượng > giới hạn ' + (+cfg.thapResetMax || 0) + ' vạn → không reset'); return; }
      if (gold0 < fee * 1e4) { log('[Tháp] Không đủ ' + fee + ' vạn lượng để Reset → leo tiếp'); return; }
      var oc = window.confirm; window.confirm = function () { return true; };
      try { b.click(); await sl(1500); } finally { window.confirm = oc; }
      var spent = gold0 - (+S().gold || 0);
      log(spent > 0 ? '[Tháp] Đã Reset Tháp về tầng 1 (−' + Math.round(spent / 1e4) + ' vạn lượng) → leo lại để nhận lại thưởng tầng boss' : '[Tháp] Bấm Reset nhưng tiền chưa đổi – kiểm tra lại trong tab Tháp');
    } finally { await closeModal(); }
  }
  async function goMain(why) {
    if (thapWant()) { A.thapRun = true; await thapReset(); return setMode('tower', 'tới giờ Leo Tháp'); }
    var mm = mainMode();
    if (mm === 'farm') return goFarm(why);
    if (mm !== cfg.main && A.mmLog !== mm) { A.mmLog = mm; log(mm === 'tower' ? '[CS nhanh] Đủ cấp dừng → chỉ Leo Tháp (gục là vào lại, giờ boss vẫn đi) tới khi đủ cấp Chuyển Sinh' : '[CS nhanh] Đủ cấp dừng → chạy Nhiệm Vụ / Dã Tẩu tới khi đủ cấp Chuyển Sinh'); }
    if (mm === 'tower') A.csnThapT = Date.now();
    return setMode(mm, why);
  }
  // Phó bản hằng ngày khi đang CS nhanh: để dành lượt, đi muộn cho kịp xong trước 24 giờ (qua ngày game làm mới lượt)
  function pbNeedSec() {
    var s = S(); if (!s) return 0; var L = g('DUNGEONS') || [], dg = s.dg || {}, runs = dg.day === vnDay() ? (dg.runs || {}) : {};
    var reb = rebOf(s), R = g('R'), skip = (R && R.dgSkip) || {}, sec = 0;
    DG.forEach(function (d) { if ((reb > 0 || (s.lvl | 0) >= d[1]) && !skip[d[0]]) { var dd = L.filter(function (x) { return x.id === d[0]; })[0]; sec += Math.max(0, 2 - (runs[d[0]] | 0)) * (((dd && dd.limit) | 0 || 300) + 40); } });
    return sec;
  }
  function pbDue() { return !!(cfg.pb && cfg.csNhanh && cfg.pbGiuLuot !== false && !done('pb') && pbLeft() > 0 && pbTimeOk()); }   // tới giờ đi Phó bản hằng ngày (ưu tiên hơn CS nhanh)
  function pbTimeOk() {
    if (!(cfg.csNhanh && cfg.pbGiuLuot !== false)) return true;
    var d = vn(), left = 24 * 3600 - (d.getUTCHours() * 3600 + d.getUTCMinutes() * 60 + d.getUTCSeconds());
    return left <= pbNeedSec() * 1.5 + 20 * 60;          // dư 50% + 20 phút cho Boss HK / Lửa Trại 21 giờ chen ngang
  }

  function bodyBtns(re) { return Array.prototype.filter.call(document.querySelectorAll('#mBody button'), function (x) { return vis(x) && !x.disabled && !x.closest('#actTabs') && re.test(txt(x)); }); }
  function toastTxt() { return Array.prototype.map.call(document.querySelectorAll('.toast,#toast,[class*=toast]'), txt).filter(Boolean).join(' · ').slice(0, 160); }

  // ---------- hoạt động hằng ngày ----------
  async function taskGift() {
    var s = S();
    if (cfg.diemDanh && !done('dd')) {
      if (await openGift('login')) {
        var bs = bodyBtns(/^(Nhận|Điểm danh|Nhận thưởng)/i).filter(function (x) { return !/Đã nhận/i.test(txt(x)); });
        for (var i = 0; i < bs.length && i < 8; i++) { bs[i].click(); await sl(900); }
        if (bs.length) log('[Quà] Điểm danh: bấm nhận ' + bs.length + ' mục · ' + toastTxt());
        setDone('dd');
      }
    }
    if (cfg.mocCap && A.mcLvl !== (s.lvl | 0)) {
      A.mcLvl = s.lvl | 0;
      if (await openGift('lvms')) {
        var bm = bodyBtns(/^Nhận/i).filter(function (x) { return !/Đã nhận/i.test(txt(x)); });
        for (var j = 0; j < bm.length && j < 10; j++) { bm[j].click(); await sl(900); }
        if (bm.length) log('[Quà] Mốc cấp: nhận ' + bm.length + ' mốc · ' + toastTxt());
      }
    }
    if (cfg.ruongPd && Date.now() - A.pdT > 3600e3) {
      A.pdT = Date.now();
      if (await openGift('chest')) {
        var m = txt($('#mBody')).match(/Điểm Phúc Duyên:\s*([\d.]+)/);
        var fd = m ? parseInt(m[1].replace(/\./g, ''), 10) : 0;
        if (fd >= (cfg.ruongPdMin | 0) && fd >= 10) {
          var all = $('#mBody [data-ch="999999"]');
          if (all && vis(all)) { all.click(); await sl(2500); log('[Quà] Mở hết rương Phúc Duyên (' + fd + ' điểm) · ' + toastTxt()); }
        }
      }
    }
    await closeModal();
  }
  // Hồng Bao: dùng bảng mở Hồng Bao của game (như bấm vật phẩm trong túi) → "Mở Hết" / "Mở 1 Cái"
  async function taskHongBao() {
    if (!cfg.moHongBao || Date.now() - (A.hbT || 0) < 10 * 60e3) return;
    A.hbT = Date.now();
    var openFn = g('openHongBaoModal'); if (typeof openFn !== 'function') return;
    var kinds = [['hb', 'Tiểu Hồng Bao'], ['dhb', 'Đại Hồng Bao']];
    for (var k = 0; k < kinds.length; k++) {
      var key = kinds[k][0], s = S(), have = (s.mats && s.mats.misc && s.mats.misc[key]) | 0;
      if (have <= 0) continue;
      await closeModal();
      try { openFn(key); } catch (e) { continue; }
      await sl(900);
      var b = $('#hbOpenAll') || Array.prototype.filter.call(document.querySelectorAll('#modal button, #mBody button'), function (x) { return vis(x) && !x.disabled && /^Mở 1 Cái/i.test(txt(x)); })[0];
      if (!b || !vis(b) || b.disabled) { log('[Hồng Bao] Không thấy nút mở ' + kinds[k][1]); await closeModal(); continue; }
      var gold0 = s.gold, knb0 = s.knb;
      b.click();
      for (var w = 0; w < 12; w++) { await sl(500); var nh = (S().mats && S().mats.misc && S().mats.misc[key]) | 0; if (nh < have) break; }
      var left = (S().mats && S().mats.misc && S().mats.misc[key]) | 0;
      if (left < have) log('[Hồng Bao] Mở ' + (have - left) + ' ' + kinds[k][1] + (key === 'hb' ? ' → +' + Math.max(0, Math.round(S().gold - gold0)).toLocaleString('vi-VN') + ' lượng' : ' → +' + Math.max(0, Math.round(S().knb - knb0)) + ' KNB'));
      else log('[Hồng Bao] Bấm mở ' + kinds[k][1] + ' nhưng số lượng chưa giảm – thử lại sau 10 phút');
      var c = $('#hbClose'); if (c && vis(c)) { c.click(); await sl(300); }
      await closeModal();
    }
  }
  async function taskLinhKhi() {
    if (!cfg.linhKhi || done('lk')) return;
    if (!(await openAct('Linh khí'))) return;
    var b = $('#bActLinhKhi');
    if (b && vis(b) && !b.disabled && !/Đã nhận/i.test(txt(b))) { b.click(); await sl(1200); log('[Linh Khí] Nhận +50% kinh nghiệm 8 giờ · ' + toastTxt()); }
    setDone('lk'); await closeModal();
  }
  async function taskLdt() {
    var want = Math.min(5, cfg.ldtSo | 0); if (want <= 0 || done('ldt')) return;
    await closeModal();
    var k = $('#u20ktc'); if (!k) return; k.click(); await sl(900);
    function rowInfo() {
      var b = $('#mBody [data-ktc="ldt"]'); if (!b) return null;
      var row = b.parentElement; for (var i = 0; i < 5 && row && !/Hôm nay/.test(txt(row)); i++) row = row.parentElement;
      var m = txt(row).match(/Hôm nay\s*(\d+)\s*\/\s*(\d+)/);
      return { b: b, bought: m ? +m[1] : -1, cap: m ? +m[2] : 5 };
    }
    for (var n = 0; n < 6; n++) {
      var r = rowInfo(); if (!r || r.bought < 0) { log('[KTC] Không đọc được số Lệnh Bài Dã Tẩu đã mua hôm nay'); setDone('ldt'); break; }
      if (r.bought >= Math.min(want, r.cap)) { setDone('ldt'); break; }
      var s = S(); if ((s.knb | 0) < 100 + (cfg.knbGiu | 0)) { log('[KTC] Không đủ KNB để mua Lệnh Bài Dã Tẩu (giữ ' + (cfg.knbGiu | 0) + ')'); setDone('ldt'); break; }
      var knb0 = s.knb;
      r.b.click();
      var ok = false;
      for (var w = 0; w < 10 && !ok; w++) { await sl(400); var r2 = rowInfo(); ok = (r2 && r2.bought > r.bought) || S().knb < knb0; }
      if (!ok) { log('[KTC] Bấm mua Lệnh Bài Dã Tẩu nhưng game không nhận – dừng hôm nay'); setDone('ldt'); break; }
      await sl(600);
      log('[KTC] Mua 1 Lệnh Bài Dã Tẩu (100 KNB) – hôm nay ' + (r.bought + 1) + '/' + r.cap);
    }
    await closeModal();
  }
  async function taskBossTuan() {
    if (!cfg.bossTuan || done('bt')) return false;
    if (!(await openAct('Boss tuần'))) return false;
    var cl = $('#wbClaim'); if (cl && vis(cl) && !cl.disabled && !/Đã nhận/i.test(txt(cl))) { cl.click(); await sl(1200); log('[Boss tuần] Nhận rương tuần · ' + toastTxt()); }
    var m = txt($('#mBody')).match(/Lượt còn\s*(\d+)\s*\/\s*(\d+)/), con = m ? +m[1] : 0;
    var go = $('#wbGo');
    if (con > 0 && go && vis(go) && !go.disabled) {
      await setMode('farm', 'đánh Boss tuần');
      go.click(); await sl(1500); await closeModal();
      startAct('bossTuan', 100e3); log('[Boss tuần] Khiêu chiến (còn ' + con + ' lượt tuần)');
      return true;
    }
    log('[Boss tuần] Hết lượt tuần này' + (con > 0 ? ' (nút không bấm được)' : '')); setDone('bt'); await closeModal(); return false;
  }
  async function taskTongSu() {
    if (!cfg.tongSu || done('ts')) return false;
    if (!(await openAct('Tông Sư'))) return false;
    var b = bodyBtns(/^Khiêu chiến/i)[0];
    if (b) { await setMode('farm', 'Tông Sư'); b.click(); await sl(1500); await closeModal(); startAct('tongSu', 60e3); log('[Tông Sư] Khiêu chiến'); return true; }
    log('[Tông Sư] Hết lượt khiêu chiến hôm nay'); setDone('ts'); await closeModal(); return false;
  }

  // ---------- sự kiện theo giờ ----------
  function luaTraiOn() { var d = vn(); return d.getUTCHours() % 3 === 0 && d.getUTCMinutes() < 30; }
  function luaTraiKey() { var d = vn(); return 'lt' + d.getUTCHours(); }
  // ---------- Tống Kim (tab "Tống Kim" trong Hoạt Động): 00, 02 … 22 giờ VN, 3 phút chuẩn bị + 15 phút khai chiến, cấp 100+, 5 lượt/ngày ----------
  function tkWin() { var d = vn(); return d.getUTCHours() % 2 === 0 && d.getUTCMinutes() < 15; }   // còn vào được tới phút 15 (game khóa nút thì thôi)
  function tkKey() { return 'tk' + vn().getUTCHours(); }
  // (16/12 thử trong game) tải lại trang giữa trận là nhân vật bị ra khỏi trận, bấm "Tham Gia" lại thì không mất thêm lượt → cho vào lại tối đa 3 lần
  function tkReN(k) { try { var o = JSON.parse(localStorage.getItem('vlhb_tkRe') || '{}'); return o.k === k ? (o.n | 0) : 0; } catch (e) { return 0; } }
  function tkReInc(k) { try { localStorage.setItem('vlhb_tkRe', JSON.stringify({ k: k, n: tkReN(k) + 1 })); } catch (e) {} }
  function tkWant(now) {
    var s = S(), k = tkKey(), d = vn();
    if (!(cfg.tongKim && s && (s.lvl | 0) >= 100 && A.act !== 'tongKim' && !done('tkHet') && now >= (A.tkNextT || 0))) return false;
    if (!done(k)) return tkWin();
    return d.getUTCHours() % 2 === 0 && d.getUTCMinutes() < 16 && !done(k + 'x') && tkReN(k) < 3;   // đã vào trận này mà bị ra (tải lại trang…) → vào lại
  }
  function tkInBattle() { return tkBtns(false, true).some(function (x) { return /Rời Trận/i.test(txt(x)); }); }
  function tkFrontBtn() { return Array.prototype.filter.call(document.querySelectorAll('button'), function (x) { return vis(x) && !x.disabled && /Ra tiền tuyến/i.test(txt(x)); })[0] || null; }
  function tkDiem() { var m = ((document.body && document.body.innerText) || '').match(/·\s*([\d.]+)\s*đ\s*\n\s*•?\s*Hạ Người/); return m ? parseInt(m[1].replace(/\./g, ''), 10) : -1; }
  function tkLuot() { var m = (txt($('#mBody')) || '').match(/Lượt hôm nay:\s*(\d+)\s*\/\s*(\d+)/); return m ? [parseInt(m[1], 10), parseInt(m[2], 10)] : null; }
  function tkBtns(all, keepOut) {                           // nút vào trận: bỏ thanh tab, nút "Đổi" của Tiệm Tống Kim Lệnh, "Xem Quân Ấn", "Rời Trận" (không bao giờ bấm)
    return Array.prototype.filter.call(document.querySelectorAll('#mBody button'), function (x) {
      var t = txt(x); return vis(x) && (all || !x.disabled) && !x.closest('#actTabs') && !/^Đổi$|Quân Ấn|Ra tiền tuyến|Chiến báo/.test(t) && (keepOut || !/Rời Trận/i.test(t));
    });
  }
  function tkEndN() { var b = document.body ? document.body.innerText : ''; return b.split('Tống Kim kết thúc').length - 1; }
  function tkPick() {
    var c = tkBtns(false);
    return c.filter(function (x) { return /Tham gia|Báo danh|Ghi danh|Tham chiến|Xuất chiến|Gia nhập|Vào/i.test(txt(x)); })[0] || (c.length === 1 ? c[0] : null);
  }
  async function taskTongKim(now) {
    A.tkNextT = now + 30e3;
    var key = tkKey(), went = false, why = '';
    try {
      // 1) xem trước: còn lượt không, nút vào trận có mở không (chưa mở thì không bỏ việc đang làm)
      if (!(await openAct('Tống Kim'))) { why = 'không mở được tab Tống Kim'; return false; }
      await sl(600);
      var l0 = tkLuot(), re = done(key);
      if (tkInBattle()) {                                   // game báo đang ở trong trận (nút "Rời Trận") → chỉ theo dõi, không bấm gì
        if (!re) setDone(key); A.tkEndN0 = tkEndN(); A.tkWaitLog = 0; log('[Tống Kim] Nhân vật đang ở trong trận → ở tới hết trận');
        went = true; return true;                           // startAct trong finally
      }
      if (!re && l0 && l0[0] >= l0[1]) { setDone('tkHet'); log('[Tống Kim] Hết lượt hôm nay (' + l0[0] + '/' + l0[1] + ')'); return false; }
      if (!tkPick()) {
        var c = tkBtns(false), off = tkBtns(true).filter(function (x) { return x.disabled; }).map(function (x) { return txt(x); });
        why = off.length ? 'nút đang khóa: "' + off.join('", "').slice(0, 80) + '"' : 'không thấy nút vào trận' + (c.length ? ' (nút đang có: ' + c.map(function (x) { return txt(x).slice(0, 25); }).join(' | ') + ')' : '');
        A.tkMiss = A.tkMiss && A.tkMiss.k === key ? A.tkMiss : { k: key, n: 0 };
        if (++A.tkMiss.n >= 6) { setDone(key); setDone(key + 'x'); why += ' – thử 6 lần (3 phút) không được, bỏ trận này'; }
        return false;
      }
      // 2) nút mở: bỏ việc không mất lượt (Phó bản, Tháp, Nhiệm Vụ…), về Luyện Công rồi vào trận
      await closeModal();
      if (!(await bossLeave('Tống Kim'))) { why = 'chưa đổi được sang Luyện công'; return false; }
      if (!(await openAct('Tống Kim'))) { why = 'không mở lại được tab Tống Kim'; return false; }
      await sl(600);
      var b = tkPick(); if (!b) { why = 'nút vào trận vừa khóa lại'; return false; }
      var t0 = txt(b), oc = window.confirm;
      window.confirm = function (m) { if (/Tống Kim|chiến trường|phe/i.test(String(m))) return true; return oc.apply(window, arguments); };
      try { b.click(); await sl(1800); } finally { window.confirm = oc; }
      var same = vis($('#modal')) && tkBtns(false).some(function (x) { return x === b && txt(x) === t0; });   // nút còn y nguyên = game không nhận
      went = !same;
      if (!went) why = 'bấm "' + t0 + '" nhưng game không đưa vào trận';
      else {
        if (re) tkReInc(key); else setDone(key);
        A.tkEndN0 = tkEndN(); A.tkWaitLog = 0; A.tkFrontT = 0; A.tkDiem0 = -1;
        log('[Tống Kim] ' + (re ? 'Nhân vật bị ra khỏi trận (có thể do tải lại trang) → vào lại, không mất thêm lượt' : 'Vào chiến trường') + ' (bấm "' + t0 + '"' + (l0 ? ', lượt hôm nay ' + l0[0] + '/' + l0[1] : '') + ') – ở tới hết trận');
      }
    } finally {
      if (vis($('#modal'))) await closeModal();
      if (!went && why && A.tkWhyKey !== key + why) { A.tkWhyKey = key + why; log('[Tống Kim] ' + why + (done(key) ? '' : ' – thử lại sau 30 giây')); }
      if (went) { startAct('tongKim', 21 * 60e3); A.tkFrontT = 0; A.tkDiem0 = -1; }
    }
    return went;
  }
  function bossHkActive() { var s = S(), gb = s && s.gbState && s.gbState.active; return gb && gb.hp > 0 ? gb : null; }
  // 15/12: nho luc Boss The Gioi xuat hien (de thanh gio boss tinh lan sau, chu ky 30 phut)
  function tgSeen() {
    var k = 'vlhb_tgSeen', v = +(localStorage.getItem(k) || 0), on = !!bossTgActive();
    try { if (on && (!v || Date.now() - v > 25 * 60e3)) { v = Date.now(); localStorage.setItem(k, String(v)); } } catch (e) {}
    return v;
  }
  function bossTgActive() { var s = S(), a = s && s.wb16 && s.wb16.active; return a && !(a.hp <= 0) && !a.dead ? a : null; }
  // ---------- Tắt "Tự lên ngựa khi di chuyển" lúc đánh Boss (game cứ lên/xuống ngựa liên tục cạnh boss → trễ chiêu) ----------
  var BOSS_ACTS = { bossHk: 1, bossTg: 1, bossTuan: 1, tongSu: 1 };
  function rideKey() { var s = S(); return 'vlhb_rideOff_' + (s ? s.name : ''); }
  async function rideSet(on) { var r = await ttSet('#tRide', on); var s = S(); return !!s && (s.autoRide !== false) === on || r; }
  async function rideSync() {
    var s = S(); if (!s) return;
    if (A.rideOff == null) { try { A.rideOff = localStorage.getItem(rideKey()) === '1'; } catch (e) { A.rideOff = false; } }
    var want = cfg.bossNoRide !== false && !!BOSS_ACTS[A.act];
    if (want && !A.rideOff) {
      if (s.autoRide === false) return;                     // người chơi đã tự tắt sẵn → không đụng
      if (await rideSet(false)) {
        A.rideOff = true; try { localStorage.setItem(rideKey(), '1'); } catch (e) {}
        var R = g('R'), tm = g('toggleMount'); if (R && R.mounted && typeof tm === 'function') { try { tm(); } catch (e) {} }
        log('[Ngựa] Đánh boss → tạm tắt "Tự lên ngựa khi di chuyển" (đỡ lên/xuống ngựa liên tục, trễ chiêu)');
      }
    } else if (!want && A.rideOff) {
      if (await rideSet(true) || s.autoRide !== false) { A.rideOff = false; try { localStorage.removeItem(rideKey()); } catch (e) {} log('[Ngựa] Xong boss → bật lại "Tự lên ngựa khi di chuyển"'); }
    }
  }
  // bật/tắt 1 ô trong bảng Trợ Thủ của game (chỉ bấm giao diện)
  async function ttSet(id, on) {
    var u0 = uiSnap();
    try { return await ttSet0(id, on); } finally { await uiRestore(u0); }   // mở Trợ Thủ để bấm thì bấm xong đóng lại
  }
  async function ttSet0(id, on) {
    var c = $(id), opened = false;
    if (!c || !document.body.classList.contains('u20win') || g('u20Cur') !== 'tt') { var b = $('#u20tt'); if (!b) return false; b.click(); await sl(700); opened = true; c = $(id); }
    var tabs = [], back = null;
    if (!c || !vis(c)) {                                   // Trợ Thủ chia tab (Cơ bản / Kỹ năng / Nhặt đồ / Khác): tìm tab chứa ô này
      var box = $('#t-more');
      tabs = box ? Array.prototype.filter.call(box.querySelectorAll('*'), function (x) { return !x.children.length && !x.id && /^(Cơ bản|Kỹ năng|Nhặt đồ|Khác)$/.test(txt(x)); }) : [];
      back = tabs.filter(function (x) { return /\bon\b/.test(x.className); })[0] || tabs[0];
      for (var i = 0; i < tabs.length && !(c && vis(c)); i++) { tabs[i].click(); await sl(350); c = $(id); }
    }
    if (!c) { if (back) { back.click(); await sl(200); } return false; }
    if (c.checked !== on) { c.click(); await sl(200); }
    if (back) { back.click(); await sl(200); }
    return c.checked === on;
  }
  // 15/12: "Tự cộng theo cài đặt game": auto cộng đủ yêu cầu đồ đang mặc trước (ô tự cộng của game tắt), xong mới bật ô tự cộng của game
  function eqFirst() { return false; }   // 15/12: bỏ – game tự gợi ý theo trang bị hiện tại
  function skHold() {   // 15/12: kỹ năng vẫn theo bảng đã lưu trước CS → còn điểm kỹ năng mà bảng chưa cộng đủ thì giữ ô tự cộng của game TẮT để game không cộng skill bừa
    if (!cfg.skTheoBang) return false; var s = S(), bang = skBang(); if (!s || !(s.skPts > 0) || !bang || !bang.sk) return false;
    return Object.keys(bang.sk).some(function (k) { return ((s.sk || {})[k] | 0) < bang.sk[k]; });
  }
  function ownPts() { return !!(cfg.tnTuDat || (cfg.tuCongDiem ? skHold() : cfg.skTheoBang) || eqFirst()); }
  // 15/12: chọn nhánh tiềm năng "Tự nhận diện" trong "Gợi ý cộng điểm" (Trợ Thủ → Kỹ năng) – game nhớ lựa chọn này; auto kiểm lại mỗi 6 giờ
  async function brSync() {
    if (Date.now() - (A.brT || 0) < 6 * 3600e3) return; A.brT = Date.now();
    var u0 = uiSnap(), ok = false;
    try {
      if (!document.body.classList.contains('u20win') || g('u20Cur') !== 'tt') { var b = $('#u20tt'); if (!b) return; b.click(); await sl(700); }
      var box = $('#t-more') || document;
      var tab = Array.prototype.filter.call(box.querySelectorAll('*'), function (x) { return !x.children.length && txt(x) === 'Kỹ năng'; })[0];
      if (tab) { tab.click(); await sl(350); }
      var gy = Array.prototype.filter.call(document.querySelectorAll('button'), function (x) { return txt(x) === 'Gợi ý cộng điểm' && vis(x); })[0];
      if (!gy) return; gy.click(); await sl(600);
      var grp = document.querySelector('[aria-label="Chọn nhánh tiềm năng"]');
      var tn = grp && Array.prototype.filter.call(grp.querySelectorAll('button'), function (x) { return txt(x) === 'Tự nhận diện'; })[0];
      if (tn) { tn.click(); await sl(300); ok = true; }
      var dlg = grp && (grp.closest('[role="dialog"]') || grp.closest('dialog'));
      var x = dlg && Array.prototype.filter.call(dlg.querySelectorAll('button'), function (y) { return txt(y) === '✕'; })[0];
      if (x) { x.click(); await sl(250); }
    } catch (e) { } finally { await uiRestore(u0); }
    if (ok) log('[Điểm] Chọn nhánh tiềm năng "Tự nhận diện" (Gợi ý cộng điểm)');
  }
  async function ptsSync() {
    var s = S(); if (!s) return;
    if (cfg.tuCongDiem && S() && S().autoPts === true) await brSync();
    var want = ownPts() ? false : cfg.tuCongDiem ? true : null;      // tự đặt → tắt ô tự cộng của game (không cộng chồng)
    if (want === null || (s.autoPts === true) === want) return;
    if (Date.now() - (A.ptsT || 0) < 60e3) return; A.ptsT = Date.now();
    if (await ttSet('#tPts', want)) log(want ? '[Điểm] Đã đủ yêu cầu đồ đang mặc → bật "Tự cộng điểm tiềm năng và võ công" của game' : (skHold() ? '[Điểm] Tắt "Tự cộng điểm" của game – còn điểm kỹ năng chờ cộng theo bảng đã lưu trước CS' : eqFirst() ? '[Điểm] Tắt "Tự cộng điểm" của game – auto cộng đủ yêu cầu đồ đang mặc trước' : '[Điểm] Tắt "Tự cộng điểm" của game – auto cộng theo bảng của bạn'));
  }
  // Tắt "Xoay chiêu" của Trợ Thủ (#tRot, S.rot) nếu bật tatXoayChieu
  // game coi Xoay chiêu BẬT khi S.rot !== false (mặc định chưa đặt = bật). Ưu tiên bấm nút "Xoay chiêu" cạnh ô Tự đánh (#rotBtn = toggleRot), không có nút thì bỏ tích #tRot trong Trợ Thủ
  async function rotSync() {
    var s = S(); if (!s || cfg.tatXoayChieu === false) return;
    function btnOn() { var x = $('#rotBtn'); return !!(x && /(^|\s)on(\s|$)/.test(x.className)); }
    function isOn() { return S().rot !== false || btnOn(); }      // game: S.rot chưa đặt = BẬT; nút #rotBtn có class "on" khi bật
    if (!isOn()) return;
    if (Date.now() - (A.rotT || 0) < 20e3) return; A.rotT = Date.now();
    var b = $('#rotBtn'), n = 0, how = '';
    for (var k = 0; k < 3 && isOn() && b && vis(b); k++) { b.click(); n++; await sl(400); b = $('#rotBtn'); }   // có máy phải bấm 2 lần mới tắt → bấm tới khi tắt (tối đa 3)
    if (n) how = 'bấm nút Xoay chiêu cạnh ô Tự đánh ' + n + ' lần';
    if (S().rot !== false) { await ttSet('#tRot', false); how += (how ? ' + ' : '') + 'bỏ tích trong Trợ Thủ'; }
    if (!isOn()) log('[Trợ Thủ] Tắt "Xoay chiêu" (' + how + ')');
    else if (Date.now() - (A.rotWarnT || 0) > 30 * 60e3) { A.rotWarnT = Date.now(); log('[Trợ Thủ] Chưa tắt được "Xoay chiêu" (S.rot=' + S().rot + ', nút ' + (btnOn() ? 'đang bật' : 'đang tắt') + ') – auto thử lại mỗi 20 giây'); }
  }

  // ---------- Cộng điểm theo bảng của bạn (bấm nút + của game) ----------
  var TN_K = ['str', 'dex', 'vit', 'eng'], TN_N = { str: 'Sức mạnh', dex: 'Thân pháp', vit: 'Sinh khí', eng: 'Nội công' };
  function skBangKey() { var s = S(); return 'vlhb_skBang_' + (s ? s.name : ''); }
  function skBang() { try { return JSON.parse(localStorage.getItem(skBangKey()) || 'null'); } catch (e) { return null; } }
  function skDesc(sk) { var T = g('SK') || {}; return Object.keys(sk || {}).filter(function (k) { return sk[k] > 0; }).sort(function (a, b) { return sk[b] - sk[a]; }).map(function (k) { return ((T[k] && T[k].n) || k) + ' ' + sk[k]; }).join(' · '); }
  function skSnap(why) {
    try {
      if (!cfg.skTheoBang) return; var s = S(); if (!s || !s.sk) return;
      var o = { sk: Object.assign({}, s.sk), main: s.main, attr: Object.assign({}, s.attr || {}), lvl: s.lvl | 0, cs: rebOf(s), t: Date.now() };
      localStorage.setItem(skBangKey(), JSON.stringify(o));
      log('[Kỹ năng] Lưu bảng kỹ năng lúc cấp ' + o.lvl + ' CS' + o.cs + (why ? ' (' + why + ')' : '') + ': ' + skDesc(o.sk));
    } catch (e) {}
  }
  async function tabGo(t) { var b = $('#tabs [data-t="' + t + '"]'); if (!b) return false; if (!/\bon\b/.test(b.className)) { b.click(); await sl(600); } return true; }
  function tabNow() { var b = $('#tabs [data-t].on'); return b ? b.dataset.t : ''; }
  // Tiềm năng tự đặt: 4 ô = CHỈ SỐ CẦN ĐẠT (tổng hiển thị = gốc của phái + điểm đã cộng), 0 = không cộng chỉ số đó.
  // Đủ yêu cầu đồ đang mặc trước (tnDuDo), rồi lấp chỉ số thiếu ít trước; đủ hết thì dừng, điểm dư để nguyên cho bạn tự cộng.
  function tnPlan() {
    var s = S(), only = false; if ((!cfg.tnTuDat && !only) || !s || !(s.attrPts > 0) || !s.attr) return null;
    var tg = { str: +cfg.tnStr || 0, dex: +cfg.tnDex || 0, vit: +cfg.tnVit || 0, eng: +cfg.tnEng || 0 };
    var RQ = g('ATTR_REQ') || { 32: 'str', 33: 'dex', 34: 'vit', 35: 'eng' };
    var hs = {}; try { var hf = g('heroStart'); hs = (typeof hf === 'function' && hf()) || {}; } catch (e) { hs = {}; }
    var sim = Object.assign({}, s.attr), pts = s.attrPts | 0, plan = { str: 0, dex: 0, vit: 0, eng: 0 }, n = 0;
    function put(k, d) { d = Math.min(pts, Math.max(0, d | 0)); if (d > 0) { plan[k] += d; sim[k] = (sim[k] | 0) + d; pts -= d; n += d; } }
    if (only || cfg.tnDuDo !== false) {
      var need = {}, eq = s.eq || {};
      Object.keys(eq).forEach(function (slot) { var it = eq[slot]; (it && it.req || []).forEach(function (r) { var k = RQ[r[0]]; if (k) need[k] = Math.max(need[k] || 0, (r[1] | 0) - (hs[k] | 0)); }); });
      TN_K.forEach(function (k) { put(k, (need[k] | 0) - (sim[k] | 0)); });
    }
    if (!only) TN_K.filter(function (k) { return tg[k] > 0; })
      .map(function (k) { return { k: k, d: tg[k] - ((hs[k] | 0) + (sim[k] | 0)) }; })
      .sort(function (a, b) { return a.d - b.d; })
      .forEach(function (x) { put(x.k, x.d); });
    return { plan: plan, n: n, left: pts, tg: tg, hs: hs };
  }
  async function tnSpend() {
    var P = tnPlan(); if (!P) return 0;
    if (!P.n) {                                             // đủ hết chỉ số đã đặt → dừng, không mở bảng nhân vật nữa
      if (!cfg.tnTuDat) return 0;
      if (Date.now() - (A.tnDoneT || 0) > 30 * 60e3) { A.tnDoneT = Date.now(); log('[Tiềm năng] Đã đủ chỉ số đặt (' + TN_K.filter(function (k) { return P.tg[k] > 0; }).map(function (k) { return TN_N[k] + ' ' + P.tg[k]; }).join(' · ') + ') → dừng, còn ' + (S().attrPts | 0) + ' điểm để bạn tự cộng'); }
      return 0;
    }
    await closeModal();
    if (!(await tabGo('char'))) return 0;
    var add = { str: 0, dex: 0, vit: 0, eng: 0 }, n = 0, plan = P.plan;
    for (var ki = 0; ki < TN_K.length; ki++) {
      var k = TN_K[ki], want = Math.min(plan[k], S().attrPts | 0); if (want <= 0) continue;
      var b = $('button.plus[data-a="' + k + '"]'); if (!b || b.disabled) break;
      var before = S().attrPts | 0; b.click(); await sl(500);
      var inp = $('#apN'), ok = $('#apOk');
      if (inp && ok) { inp.value = String(want); ok.click(); await sl(500); }
      else if (before === (S().attrPts | 0)) { log('[Tiềm năng] Không thấy ô nhập số điểm sau khi bấm + ' + TN_N[k]); await closeModal(); break; }
      var got = before - (S().attrPts | 0); if (got > 0) { add[k] += got; n += got; }
      if (vis($('#modal'))) { var no = $('#apNo'); if (no) { no.click(); await sl(300); } }
    }
    if (n) log('[Tiềm năng] Cộng ' + n + ' điểm: ' + TN_K.filter(function (k) { return add[k]; }).map(function (k) { return TN_N[k] + ' +' + add[k]; }).join(', ') + ' → ' + TN_K.map(function (k) { return TN_N[k] + ' ' + ((P.hs[k] | 0) + (S().attr[k] | 0)) + (P.tg[k] > 0 ? '/' + P.tg[k] : ''); }).join(' · ') + ((S().attrPts | 0) > 0 ? ' · còn ' + (S().attrPts | 0) + ' điểm để bạn tự cộng' : ''));
    return n;
  }
  async function skSpend() {
    var s = S(); if (!cfg.skTheoBang || !s || !(s.skPts > 0)) return 0;
    var bang = skBang();
    if (!bang || !bang.sk) { if (Date.now() - (A.skWarnT || 0) > 30 * 60e3) { A.skWarnT = Date.now(); log('[Kỹ năng] Chưa có bảng kỹ năng đã lưu – auto lưu lúc đủ cấp Chuyển Sinh; tới lúc đó điểm kỹ năng để nguyên cho bạn tự cộng'); } return 0; }
    var T = g('SK') || {}, main = String(bang.main || '');
    var order = Object.keys(bang.sk).filter(function (k) { return bang.sk[k] > 0; }).sort(function (a, b) {
      return (b === main) - (a === main) || bang.sk[b] - bang.sk[a] || (((T[a] || {}).req | 0) - ((T[b] || {}).req | 0));
    });
    var lv0 = s.lvl | 0, pend = order.filter(function (k) { return ((s.sk || {})[k] | 0) < bang.sk[k] && ((T[k] || {}).req | 0) <= lv0; });
    if (!pend.length) return 0;                            // bảng đã đủ / kỹ năng còn lại chưa tới cấp mở → để điểm chờ
    await closeModal();
    if (!(await tabGo('skill'))) return 0;
    var n = 0, guard = 0, stuck = {}, got = {}, br0 = $('#t-skill .u2sktab.on');   // nhớ nhánh đang xem (Kiếm / Cầm…) để trả lại
    while (S().skPts > 0 && guard++ < 600) {
      var cur = S().sk || {}, lv = S().lvl | 0;
      var id = order.filter(function (k) { return !stuck[k] && (cur[k] | 0) < bang.sk[k] && ((T[k] || {}).req | 0) <= lv; })[0];
      if (!id) break;
      var b = $('#t-skill .plus[data-id="' + id + '"]');
      if (!b) { var brs = document.querySelectorAll('#t-skill .u2sktab'); for (var i = 0; i < brs.length && !b; i++) { brs[i].click(); await sl(300); b = $('#t-skill .plus[data-id="' + id + '"]'); } }
      if (!b) { stuck[id] = 1; continue; }
      var bp = S().skPts, bl = (S().sk || {})[id] | 0; b.click(); await sl(80);
      if (((S().sk || {})[id] | 0) <= bl && S().skPts >= bp) { stuck[id] = 1; continue; }
      got[id] = (got[id] || 0) + 1; n++;
    }
    var brNow = $('#t-skill .u2sktab.on'); if (br0 && brNow && brNow.dataset.br !== br0.dataset.br) { var brBack = $('#t-skill .u2sktab[data-br="' + br0.dataset.br + '"]'); if (brBack) { brBack.click(); await sl(300); } }
    if (n) log('[Kỹ năng] Cộng ' + n + ' điểm theo bảng: ' + Object.keys(got).map(function (k) { return ((T[k] && T[k].n) || k) + ' → ' + ((S().sk || {})[k] | 0); }).join(' · ') + (S().skPts > 0 ? ' (còn ' + S().skPts + ' điểm chờ lên cấp mở kỹ năng)' : ''));
    return n;
  }
  function skPending() {
    var s = S(), bang = skBang(); if (!s || !bang || !bang.sk) return false; var T = g('SK') || {};
    return Object.keys(bang.sk).some(function (k) { return ((s.sk || {})[k] | 0) < bang.sk[k] && ((T[k] || {}).req | 0) <= (s.lvl | 0); });
  }
  async function ptsSpend(force) {
    var s = S(); if (!ownPts() || !s) return;
    var tp = (cfg.tnTuDat || cfg.tuCongDiem) && s.attrPts > 0 ? tnPlan() : null;
    var need = (tp && tp.n > 0) || (cfg.skTheoBang && s.skPts > 0 && skPending());
    if (tp && !tp.n) await tnSpend();                      // chỉ để ghi nhật ký "đã đủ" (không mở bảng)
    if (!need || userBusy()) return;
    if (!force && Date.now() - (A.ptsSpT || 0) < 8e3) return; A.ptsSpT = Date.now();
    var t0 = tabNow(), u0 = uiSnap();
    try { await tnSpend(); await skSpend(); } finally { if (t0 && tabNow() !== t0) await tabGo(t0); await uiRestore(u0); }
  }

  // ---------- (18/12) Gom tiền về acc chính qua Giao Dịch Trực Tiếp (🤝 #u20trade) – chỉ clone → acc chính, không giao dịch với người khác ----------
  // Clone: mời acc chính → đặt Lượng/KNB (#gdGoldIn/#gdKnbIn + "Đặt") → Khóa → khi acc chính đã khóa thì Xác nhận. Acc chính bận (đang nhận của clone khác) thì mời lại, tối đa 10 phút.
  // Acc chính: chấp nhận lời mời của clone, chỉ Khóa + Xác nhận khi bên mình trống (không đặt đồ / tiền) → không bao giờ mất gì.
  function gdUI() { return g('TRADE_UI'); }
  function gdSides() { var u = gdUI(), a = u && u.active, s = S(); if (!a || !a.a || !a.b || !s) return null; var me = a.a.name === s.name ? a.a : a.b.name === s.name ? a.b : null; if (!me) return null; return { t: a, me: me, op: me === a.a ? a.b : a.a }; }
  function gdEmpty(x) { return !((x.items || []).length || (+x.gold || 0) > 0 || (+x.knb || 0) > 0); }
  function gdModalOpen() { var f = g('isTradeModalOpen'); return typeof f === 'function' ? !!f() : !!$('#gdRoot'); }
  async function gdOpen() { if (gdModalOpen()) return true; await closeModal(); var b = $('#u20trade'); if (!b) return false; b.click(); await sl(1200); return gdModalOpen(); }
  function gdMain() { return String(cfg.gdAccChinh || '').trim(); }
  function gdNames(v) { return String(v || '').split(',').map(function (x) { return x.trim(); }).filter(Boolean); }
  function fmtTien(vang, knb) { return [vang ? (vang / 1e4).toLocaleString('vi-VN') + ' vạn lượng' : '', knb ? knb + ' KNB' : ''].filter(Boolean).join(' + '); }
  function gdAmount(s) { var vang = Math.max(0, Math.floor(((+s.gold || 0) - Math.max(0, +cfg.gdGiu || 0) * 1e4) / 1e4) * 1e4), knb = cfg.gdGuiKnb ? Math.max(0, (+s.knb || 0) | 0) : 0; return { vang: vang, knb: knb }; }
  async function gdTick(now) {                 // true = đang giao dịch, bỏ qua phần còn lại của nhịp
    var u = gdUI(), s = S(), main = gdMain(); if (!u || !s || !main) return false;
    if (main === s.name) return gdRecvStep(now);   // acc chính: nhận
    var G = A.gd;
    if (!G) {                                     // acc clone: có lệnh "Gom ngay" hoặc tới ngưỡng tự gửi?
      var why = '', L = cfg.gdLenh;
      if (L && L.id) {
        var dk = 'vlhb_gdDone_' + s.name + '_' + L.id, was = false; try { was = !!localStorage.getItem(dk); } catch (e) {}
        if (!was) { try { localStorage.setItem(dk, String(now)); } catch (e) {} if (Math.abs(now - (+L.id || 0)) <= 10 * 60e3) why = 'lệnh Gom ngay'; }   // lệnh cũ hơn 10 phút (lưu lại cấu hình / mở lại app) → không chạy lại
      }
      if (!why && cfg.gdTuGui && (+s.gold || 0) >= Math.max(1, +cfg.gdNguong || 0) * 1e4 && now - (A.gdAutoT || 0) > 30 * 60e3) { A.gdAutoT = now; why = 'đủ ngưỡng ' + (+cfg.gdNguong || 0) + ' vạn'; }
      if (!why) return false;
      var m = gdAmount(s);
      if (!m.vang && !m.knb) { log('[Gom tiền] ' + why + ': không có gì để gửi (giữ lại ' + (+cfg.gdGiu || 0) + ' vạn)'); return false; }
      if (u.active) { log('[Gom tiền] Đang có giao dịch khác chưa xong → để lần sau'); return false; }
      G = A.gd = { ten: main, vang: m.vang, knb: m.knb, step: 0, t: now, t0: now, g0: +s.gold || 0, k0: +s.knb || 0, n: 0 };
      log('[Gom tiền] ' + why + ' → gửi ' + fmtTien(m.vang, m.knb) + ' về acc chính "' + main + '"');
    }
    return gdSendStep(G, now);
  }
  async function gdSendStep(G, now) {
    var sd = gdSides(), s = S();
    function fail(why) { log('[Gom tiền] ' + why); A.gd = null; var c = $('#gdCancelBtn'); if (sd && c) c.click(); }
    if (G.step === 0) {                         // mời acc chính
      if (now - G.t0 > 10 * 60e3) { A.gd = null; await closeModal(); log('[Gom tiền] 10 phút acc chính "' + G.ten + '" chưa nhận (không online / đang bận / chưa bật auto) → dừng, tiền không mất'); return false; }
      if (now - (G.inv || 0) < 45e3) { st('Gom tiền: chờ acc chính "' + G.ten + '" nhận'); if (sd) G.step = 1; else return false; }   // chờ acc chính nhận: không chặn việc khác
      else {
        if (!(await gdOpen())) return true;
        var tn = $('#gdTargetName'), go = $('#gdInviteGo');
        if (!tn || !go) return true;
        tn.value = G.ten; go.click(); await sl(800); G.inv = now; G.n++;
        if (G.n === 1) log('[Gom tiền] Đã mời acc chính "' + G.ten + '", chờ nhận'); await closeModal(); return false;
      }
    }
    if (G.step === 1) {                         // acc chính đã nhận → đặt tiền
      if (!sd) { G.step = 0; return true; }
      if (sd.op.name !== G.ten) { fail('Đang giao dịch với "' + sd.op.name + '" chứ không phải acc chính → hủy'); return true; }
      var m = gdAmount(s); if (m.vang < G.vang) G.vang = m.vang; if (m.knb < G.knb) G.knb = m.knb;   // tiền vừa bị trừ bớt thì gửi phần còn lại
      if (!(await gdOpen())) return true;
      var gi = $('#gdGoldIn'), ki = $('#gdKnbIn'), ap = $('#gdApplyMoney');
      if (!gi || !ki || !ap) return true;
      gi.value = String(G.vang); ki.value = String(G.knb); ap.click(); await sl(1000);
      G.step = 2; G.t = now; return true;
    }
    if (!sd) {                                  // giao dịch đã đóng: xong hay bị hủy?
      var dg = G.g0 - (+s.gold || 0), dk = G.k0 - (+s.knb || 0);
      if (G.step >= 4 && (dg >= G.vang * 0.99 || dk >= G.knb) && (G.vang || G.knb)) log('[Gom tiền] ✅ Đã gửi ' + fmtTien(G.vang, G.knb) + ' về acc chính "' + G.ten + '"');
      else log('[Gom tiền] Giao dịch bị đóng / hủy trước khi xong (tiền không mất)');
      A.gd = null; await closeModal(); return false;
    }
    if (now - G.t > 180e3) { fail('Quá 3 phút acc chính chưa khóa / xác nhận → hủy giao dịch'); return true; }
    if (!(await gdOpen())) return true;
    if (G.step === 2) {                         // đúng số tiền rồi mới khóa
      if ((+sd.me.gold || 0) !== G.vang || (+sd.me.knb || 0) !== G.knb || (sd.me.items || []).length) { if (now - G.t > 15e3) G.step = 1; st('Gom tiền: đang đặt tiền'); return true; }
      if (!sd.me.locked) { var lb = $('#gdLockBtn'); if (lb) { lb.click(); await sl(800); } }
      G.step = 3; return true;
    }
    if (G.step === 3) {                         // cả 2 bên khóa → xác nhận
      if (!sd.me.locked) { G.step = 2; return true; }
      if (!sd.op.locked) { st('Gom tiền: chờ acc chính khóa'); return true; }
      var cb = $('#gdConfirmBtn'); if (cb && !cb.disabled) { cb.click(); await sl(800); G.step = 4; }
      return true;
    }
    st('Gom tiền: chờ acc chính xác nhận'); return true;
  }
  async function gdRecvStep(now) {             // acc chính
    var u = gdUI(), sd = gdSides(), ok = gdNames(cfg.gdTuAcc);
    if (!sd) {
      A.gdR = null;
      var inv = (u.invites || []).filter(function (x) { return !ok.length || ok.indexOf(String(x.fromName || '').trim()) >= 0; })[0];
      if (!inv || userBusy()) return false;
      if (!(await gdOpen())) return false;
      var acc = $('#mBody [data-gd-acc="' + inv.id + '"]') || $('#mBody [data-gd-acc]'); if (!acc) return false;
      acc.click(); await sl(1200); A.gdR = { t: Date.now(), from: inv.fromName }; log('[Gom tiền] Nhận giao dịch từ acc clone "' + inv.fromName + '" (bên mình không đặt gì, chỉ nhận)');
      return true;
    }
    if (ok.length && ok.indexOf(sd.op.name) < 0) return false;   // giao dịch với người ngoài danh sách: để bạn tự làm
    var R0 = A.gdR || (A.gdR = { t: now, from: sd.op.name });
    if (!gdEmpty(sd.me)) { if (!R0.warn) { R0.warn = 1; log('[Gom tiền] Bên mình đang đặt đồ / tiền → auto không tự khóa / xác nhận, để bạn tự làm'); } return false; }
    if (now - R0.t > 180e3) { log('[Gom tiền] "' + sd.op.name + '" quá 3 phút chưa khóa → hủy giao dịch'); if (await gdOpen()) { var c = $('#gdCancelBtn'); if (c) c.click(); } A.gdR = null; await closeModal(); return true; }
    if (!sd.op.locked) { st('Gom tiền: chờ "' + sd.op.name + '" đặt tiền & khóa'); return true; }
    if (!(await gdOpen())) return true;
    if (!sd.me.locked) { var lb = $('#gdLockBtn'); if (lb) { lb.click(); await sl(800); } return true; }
    if (!sd.me.confirmed) { var cb = $('#gdConfirmBtn'); if (cb && !cb.disabled) { cb.click(); await sl(800); log('[Gom tiền] Nhận ' + fmtTien(+sd.op.gold || 0, +sd.op.knb || 0) + ((sd.op.items || []).length ? ' + ' + sd.op.items.length + ' món đồ' : '') + ' từ "' + sd.op.name + '"'); } }
    return true;
  }

  // ---------- CS nhanh: Phó bản cao nhất, tới ải cuối thì ra (game chỉ trừ lượt khi vượt qua) rồi vào lại ----------
  var CSN = { fails: {}, id: '', selfOut: false, entered: false, outBusy: false, enterFail: 0, n: 0, lv0: 0 };
  function csnGoodKey() { var s = S(); return 'vlhb_csnPb_' + (s ? s.name : ''); }
  function rebOf(s) { return (s && s.rw && s.rw.stat && s.rw.stat.reborn) | 0; }
  function csnLv() { var s = S(), need = csReqLv(rebOf(s)), v = cfg.csNhanhLv | 0; return v >= 10 ? Math.min(v, need - 1) : need - 10; }
  function csnOn() { var s = S(); return !!(cfg.csNhanh && s && rebOf(s) > 0 && (s.lvl | 0) < csnLv() && Date.now() > (A.csnPauseUntil || 0)); }
  // (18/12) CS nhanh cho acc khoẻ: sau CS leo Thông Thiên Tháp (gục là vào lại) thay cho Phó bản. Tháp cần cấp TOWER_LV (10) → dưới 10 vẫn đi PB như cũ.
  // Acc chưa đủ khoẻ (3 lượt tháp liền nhau, mỗi lượt < 90 giây và lên < 1 cấp) → lần CS này quay về CS nhanh bằng Phó bản.
  function csnThap() { var s = S(); return !!(csnOn() && cfg.csNhanhKieu === 'thap' && (s.lvl | 0) >= (g('TOWER_LV') || 10) && A.csnThapBo !== rebOf(s)); }
  function csnThapRunEnd(s, why) {
    var m = A.csnTR; A.csnTR = null; if (!m || rebOf(s) !== m.reb) return;
    var sec = Math.round((Date.now() - m.t) / 1000), up = (s.lvl | 0) - m.lv;
    log('[CS nhanh – Tháp] ' + why + ': lượt này ' + Math.floor(sec / 60) + ' phút ' + (sec % 60) + ' giây, cấp ' + m.lv + ' → ' + (s.lvl | 0) + ' (+' + up + ')' + (towerBestOf(s) ? ', kỷ lục tầng ' + towerBestOf(s) : ''));
    if (why !== 'Gục ở tháp') return;
    if (sec < 90 && up < 1) A.csnThapYeu = (A.csnThapYeu | 0) + 1; else A.csnThapYeu = 0;
    if (A.csnThapYeu >= 3) { A.csnThapYeu = 0; A.csnThapBo = m.reb; log('[CS nhanh – Tháp] 3 lượt liền gục nhanh, không lên cấp → acc chưa đủ khoẻ cho Leo Tháp, lần CS này chuyển về CS nhanh bằng Phó bản'); }
  }
  function csnLvF(s) { var J = g('J'), E = J && J.exp, n = E && +E[(s.lvl | 0) - 1]; return (s.lvl | 0) + (n > 0 ? Math.min(0.999, (+s.xp || 0) / n) : 0); }   // cấp có phần lẻ
  function towerBestOf(s) { return (s && s.rw && s.rw.stat && s.rw.stat.towerBest) | 0; }
  async function csnThapGo(why) {             // vào tháp cho CS nhanh – kiểu Tháp
    var s = S(), ok = await setMode('tower', why); A.csnTW = null;   // đo tốc độ lại từ đầu mỗi lần vào tháp
    if (ok) { A.csnThapFail = 0; A.csnTR = { t: Date.now(), lv: s.lvl | 0, reb: rebOf(s) }; if (!A.csnTLv0) A.csnTLv0 = s.lvl | 0; }
    else if ((A.csnThapFail = (A.csnThapFail | 0) + 1) >= 3) { A.csnThapFail = 0; A.csnThapT = Date.now() + 52e3; log('[CS nhanh – Tháp] 3 lần chưa vào được tháp → 1 phút sau thử lại'); }
    return ok;
  }
  function dgName(id) { var L = g('DUNGEONS') || [], d = L.filter(function (x) { return x.id === id; })[0]; return d ? d.n : id; }
  function csnFailKey() { var s = S(); return 'vlhb_csnFails_' + (s ? s.name : ''); }
  function csnLoadFails() { if (CSN.loaded) return; CSN.loaded = true; try { CSN.fails = JSON.parse(localStorage.getItem(csnFailKey()) || '{}') || {}; } catch (e) { CSN.fails = {}; } }
  function csnFail(id) { csnLoadFails(); (CSN.fails[id] = CSN.fails[id] || []).push({ t: Date.now(), lv: S().lvl | 0 }); try { localStorage.setItem(csnFailKey(), JSON.stringify(CSN.fails)); } catch (e) {} }   // nhớ qua lần tải lại trang
  function csnSave() { try { localStorage.setItem(csnFailKey(), JSON.stringify(CSN.fails)); } catch (e) {} }
  function csnTot(s) { var J = g('J'), E = J && J.exp; if (!E || !s) return -1; var t = +s.xp || 0; for (var i = 0; i < (s.lvl | 0) - 1; i++) t += +E[i] || 0; return t; }   // tổng kinh nghiệm từ cấp 1
  function csnRates() { csnLoadFails(); return (CSN.fails._rate = CSN.fails._rate || {}); }
  function csnFresh(id, s, span) { var o = csnRates()[id]; return !!(o && o.reb === rebOf(s) && (s.lvl | 0) < o.lv + (span || 10)); }   // số đo còn dùng được trong N cấp
  // đo tốc độ lên kinh nghiệm của lượt vừa rồi (tính cả lúc chết / ra vào), gọi trước mỗi lần vào lại
  function csnMeasure() {
    var m = CSN.run; CSN.run = null; if (!m) return;
    var s = S(), dt = (Date.now() - m.t) / 1000; if (!s || dt < 3 || dt > 300 || rebOf(s) !== m.reb) return;
    var tot = csnTot(s); if (tot < 0 || m.x < 0) return;
    var r = Math.max(0, (tot - m.x) / dt), R = csnRates(), o = R[m.id];
    R[m.id] = { r: (csnFresh(m.id, s) && o) ? o.r * 0.5 + r * 0.5 : r, lv: s.lvl | 0, reb: m.reb };
    csnSave();
  }
  function fmtR(r) { return r >= 1e6 ? (r / 1e6).toFixed(1).replace('.', ',') + ' tr' : r >= 1e3 ? Math.round(r / 1e3) + 'k' : String(Math.round(r)); }
  // chọn PB lên kinh nghiệm nhanh nhất (leo dốc): chạy PB có tốc độ đo được cao nhất; cứ lên 5 cấp thử lại 1 lượt PB cao hơn 1 bậc, 10 cấp thử PB thấp hơn 1 bậc
  function csnPick() {
    var s = S(), reb = rebOf(s), R = csnRates();
    var dgs = s.dg || {}, runs = dgs.day === vnDay() && dgs.runs || {};
    var list = DG.filter(function (d) { return (reb > 0 || (s.lvl | 0) >= d[1]) && (runs[d[0]] | 0) < 2; }).map(function (d) { return d[0]; });   // PB đã vượt hết 2 lượt hôm nay thì nút khóa ("Hết lượt hôm nay") → bỏ
    if (!list.length) return '';
    var top = cfg.csNhanhPb || 'hsl', ti = list.indexOf(top);
    if (ti < 0) { var allIds = DG.map(function (d) { return d[0]; }), tIdx = allIds.indexOf(top); ti = -1; list.forEach(function (id, k) { if (allIds.indexOf(id) <= tIdx) ti = k; }); if (ti < 0) ti = list.length - 1; }
    var bi = -1, best = -1, i;
    for (i = 0; i <= ti; i++) if (csnFresh(list[i], s) && R[list[i]].r > best) { best = R[list[i]].r; bi = i; }
    if (bi < 0) return list[ti] || 'dvc';                                  // chưa đo gì: bắt đầu từ PB đã chọn (cao nhất)
    if (bi < ti && !csnFresh(list[bi + 1], s, 5)) return list[bi + 1];    // PB cao hơn 1 bậc: chưa đo / đo đã quá 5 cấp → thử 1 lượt
    if (bi > 0 && !csnFresh(list[bi - 1], s, 10)) return list[bi - 1];    // PB thấp hơn 1 bậc: thử để so
    return list[bi];
  }
  async function dgOut() {
    if (!(await openAct('Phó bản'))) { await closeModal(); return false; }
    var b = $('#dgOut'); if (b && vis(b)) { b.click(); await sl(800); }
    await closeModal(); var R = g('R'); return !(R && R.dg);
  }
  async function csnEnter() {
    csnMeasure(); var t0 = Date.now(), x0 = csnTot(S());
    var s0 = S(); if (ownPts() && (((cfg.tnTuDat || cfg.tuCongDiem) && s0.attrPts > 0) || (cfg.skTheoBang && s0.skPts > 0 && skPending()))) { await ptsSpend(true); }   // cộng điểm xong rồi mới vào PB
    var id = csnPick();
    if (!id) { A.csnPauseUntil = Date.now() + 30 * 60e3; log('[CS nhanh] Mọi phó bản đã hết lượt hôm nay → tạm dừng CS nhanh 30 phút, làm chế độ chính'); return false; }
    await setMode('farm', 'CS nhanh');
    if (!(await openAct('Phó bản'))) { await closeModal(); return false; }
    var b = $('#mBody [data-dg="' + id + '"]');
    var ok = false;
    var tmsg = '';
    if (b && vis(b) && !b.disabled) { b.click(); for (var w8 = 0; w8 < 20 && !ok; w8++) { await sl(300); var R = g('R'); ok = !!(R && R.dg && R.dg.id === id); var tt = toastTxt(); if (tt) tmsg = tt; } }   // game hỏi máy chủ, có khi > 2 giây
    if (!ok) { await sl(2000); var R2 = g('R'); ok = !!(R2 && R2.dg && R2.dg.id === id); var tt2 = toastTxt(); if (tt2) tmsg = tt2; }
    await closeModal();
    if (ok) {
      var s = S(), Rr = csnRates(); if (CSN.lastPick !== id) {
        CSN.lastPick = id;
        var cmp = DG.map(function (d) { return d[0]; }).filter(function (k) { return csnFresh(k, s); }).map(function (k) { return dgName(k) + ' ' + fmtR(Rr[k].r) + '/giây'; }).join(' · ');
        log('[CS nhanh] Chọn ' + dgName(id) + (csnFresh(id, s) ? '' : ' (thử để đo tốc độ)') + (cmp ? ' – kinh nghiệm đo được: ' + cmp : ''));
      }
      CSN.run = { id: id, t: t0, x: x0, reb: rebOf(s) };
      CSN.id = id; CSN.entered = true; CSN.selfOut = false; CSN.n++; CSN.enterFail = 0; if (!CSN.lv0) CSN.lv0 = s.lvl | 0;
      log('[CS nhanh] Lượt ' + CSN.n + ': vào ' + dgName(id) + ' (cấp ' + (s.lvl | 0) + ', đánh tới ải kế cuối thì ra – chưa vượt nên không mất lượt)');
    } else {
      csnFail(id); CSN.enterFail++;
      var Rd = g('R'); if (Rd && Rd.deadT > 0) CSN.enterFail--;   // đang trọng thương: chờ hồi, không tính là lỗi
      log('[CS nhanh] Không vào được ' + dgName(id) + (b ? ' (nút: ' + txt(b).slice(0, 30) + ')' : ' (không thấy nút)') + (tmsg ? ' · game báo: ' + tmsg : ''));
    }
    return ok;
  }
  // gọi mỗi 0,4 s: tới ải cuối là ra ngay (trước khi kịp hạ trùm cuối)
  function csnWatch() {
    try {
      if (A.act !== 'csn' || CSN.outBusy) return;
      var R = g('R'), d = R && R.dg; if (!d || d.kind !== 'dg' || !d.d) return;
      // ra ở ải KẾ CUỐI (VD 6/7, 7/8): acc khỏe hạ ải cuối chỉ vài giây, chờ tới ải cuối thì không kịp ra → vượt phó bản, mất lượt
      var rooms = d.d.rooms | 0; if (!rooms || (d.room | 0) < Math.max(1, rooms - 1)) return;
      CSN.outBusy = true; CSN.selfOut = true;
      var s = S(); log('[CS nhanh] Tới ải ' + d.room + '/' + rooms + ' → ra luôn, bỏ ải cuối (cấp ' + (s.lvl | 0) + '), vào lại');
      dgOut().then(function () { CSN.outBusy = false; }, function () { CSN.outBusy = false; });
    } catch (e) { CSN.outBusy = false; }
  }
  // ---------- Sát Thủ (14/12 user): thanh dưới "Nhiệm vụ" → tab "Sát Thủ" → nút "Cấp 20" … "Cấp 90" (1 Lệnh Bài, 150 giây) ----------
  function satKey() { var s = S(); return 'vlhb_sat_' + (s ? s.name : '') + '_' + vnDay(); }
  function satCount() { try { return parseInt(localStorage.getItem(satKey()) || '0', 10) || 0; } catch (e) { return 0; } }
  function satInc() { try { localStorage.setItem(satKey(), String(satCount() + 1)); } catch (e) {} }
  function satBtns(re) { return Array.prototype.filter.call(document.querySelectorAll('button'), function (x) { return vis(x) && re.test(txt(x)); }); }
  // (15/12) giao diện PC rộng ("deskland"): nút ở thanh dưới chỉ có hình, không có chữ → tìm theo title / aria-label / data-*,
  // không thấy thì rê chuột thử từng nút hình và đọc chữ nổi lên (rê chuột không bấm gì)
  function btnLbl(x) {
    var t = txt(x); if (t) return t;
    var v = x.getAttribute('title') || x.getAttribute('aria-label'); if (v && v.trim()) return v.trim();
    for (var i = 0; i < x.attributes.length; i++) { var a = x.attributes[i]; if (/^data-/.test(a.name) && a.value && /\s|[^\x00-\x7f]/.test(a.value)) return a.value.trim(); }
    return '';
  }
  function tipNow(re) { return Array.prototype.filter.call(document.querySelectorAll('div,span'), function (e) { return e.tagName !== 'BUTTON' && !e.closest('button') && !e.children.length && re.test(txt(e)) && vis(e); }).length; }
  function hov(x, on) { ['pointer' + (on ? 'over' : 'out'), 'mouse' + (on ? 'over' : 'out'), 'mouse' + (on ? 'enter' : 'leave')].forEach(function (n) { try { x.dispatchEvent(new MouseEvent(n, { bubbles: n.indexOf('enter') < 0 && n.indexOf('leave') < 0, view: window })); } catch (e) {} }); }
  async function navBtn(re) {
    var all = Array.prototype.filter.call(document.querySelectorAll('button'), vis), i, b;
    for (i = 0; i < all.length; i++) if (re.test(btnLbl(all[i]))) return all[i];
    if (A.navCache && A.navCache.re === String(re) && document.contains(A.navCache.b) && vis(A.navCache.b)) return A.navCache.b;
    var base = tipNow(re);                                           // chữ giống vậy đang hiện sẵn ở chỗ khác → so số lượng trước / sau khi rê
    var icons = all.filter(function (x) { return !btnLbl(x); }).slice(0, 40);
    for (i = 0; i < icons.length; i++) {
      b = icons[i]; hov(b, true); await sl(120);
      var hit = tipNow(re) > base; hov(b, false);
      if (hit) { A.navCache = { re: String(re), b: b }; await sl(80); return b; }
    }
    return null;
  }
  function satVal(label) {                                  // ô "Lệnh Bài Sát Thủ" / "Đã hạ" / "Trốn thoát": số nằm ở ô kế bên
    var e = Array.prototype.find.call(document.querySelectorAll('div,span,td,dt,b'), function (x) { return !x.children.length && txt(x) === label && vis(x); });
    var v = e && e.nextElementSibling ? txt(e.nextElementSibling) : ''; var m = v.match(/\d+/); return m ? parseInt(m[0], 10) : -1;
  }
  async function satOpen() {
    var t = satBtns(/^Sát Thủ$/)[0];
    if (!t) { var nv = await navBtn(/^Nhiệm vụ(\s|\(|$)/); if (!nv) return false; nv.click(); await sl(700); t = satBtns(/^Sát Thủ$/)[0]; }
    if (!t) return false; t.click(); await sl(600);
    return satVal('Lệnh Bài Sát Thủ') >= 0;
  }
  function satBusy() { return Array.prototype.some.call(document.querySelectorAll('div,span'), function (x) { return !x.children.length && /Đang truy sát/.test(txt(x)) && vis(x); }); }
  function satCap() { var c = Math.min(90, Math.max(20, Math.round((cfg.satThuCap | 0 || 90) / 10) * 10)); return Math.max(20, c - 10 * ((A.satDown || {})[vnDay()] | 0)); }
  async function taskSatThu(now) {
    if (!cfg.satThu || now < (A.satNextT || 0)) return false;
    var lim = cfg.satThuNgay | 0; if (lim > 0 && satCount() >= lim) return false;
    A.satNextT = now + 60e3;
    var u0 = uiSnap(), went = false;
    try {
      if (!(await satOpen())) { log('[Sát Thủ] Không mở được tab Sát Thủ (thanh dưới "Nhiệm vụ") – thử lại sau 1 phút'); return false; }
      var tok = satVal('Lệnh Bài Sát Thủ'), giu = Math.max(0, cfg.satThuGiu | 0);
      if (tok <= giu) { A.satNextT = now + 30 * 60e3; log('[Sát Thủ] Còn ' + tok + ' Lệnh Bài (giữ lại ' + giu + ') – không gọi'); return false; }
      if (satBusy()) { went = true; }
      else {
        var sm = S(); if (sm && sm.mode !== 'farm' && !(await setMode('farm', 'gọi Sát Thủ ở bãi luyện công'))) { log('[Sát Thủ] Chưa đổi được sang Luyện công – thử lại sau 1 phút'); return false; }
        if (!(await satOpen())) return false;
        var cap0 = satCap(), cap = cap0, b = null;            // (15/12) cấp đặt còn khóa (nhân vật chưa đủ cấp) → lấy cấp cao nhất đang mở
        for (; cap >= 20 && !b; cap -= 10) b = satBtns(new RegExp('^Cấp ' + cap + '$')).filter(function (x) { return !x.disabled; })[0];
        cap += 10;
        if (!b) { A.satNextT = now + 10 * 60e3; log('[Sát Thủ] Nút "Cấp ' + cap0 + '" và các cấp thấp hơn đều đang khóa – 10 phút sau xem lại'); return false; }
        if (cap !== cap0 && A.satLowLog !== cap) { A.satLowLog = cap; log('[Sát Thủ] "Cấp ' + cap0 + '" còn khóa (nhân vật chưa đủ cấp) → gọi "Cấp ' + cap + '"'); }
        A.satHa0 = satVal('Đã hạ'); A.satTron0 = satVal('Trốn thoát'); A.satCapNow = cap;
        b.click(); await sl(1200);
        went = satBusy() || satVal('Lệnh Bài Sát Thủ') === tok - 1;
        if (went) { satInc(); log('[Sát Thủ] Gọi Sát Thủ cấp ' + cap + ' (còn ' + (tok - 1) + ' Lệnh Bài, hôm nay lần ' + satCount() + (lim > 0 ? '/' + lim : '') + ')'); }
        else log('[Sát Thủ] Bấm "Cấp ' + cap + '" nhưng game không gọi Sát Thủ');
      }
    } finally { await uiRestore(u0); }
    if (went) { startAct('satThu', 170e3); A.satChkT = now; }
    return went;
  }
  async function satDone() {                                 // true khi trận Sát Thủ đã xong (hạ hoặc trốn)
    var u0 = uiSnap(), r = null;
    try { if (await satOpen() && !satBusy()) r = { ha: satVal('Đã hạ'), tron: satVal('Trốn thoát') }; } finally { await uiRestore(u0); }
    return r;
  }
  function startAct(k, ms) { A.act = k; A.actT = Date.now(); A.actMax = ms || 0; A.satWaitLog = 0; A.btWaitLog = 0; }
  // (14/12 user) đang đánh boss / Lửa Trại mà game chuyển về Nhiệm Vụ (Dã Tẩu tự chạy) → nhân vật bỏ boss đi làm nhiệm vụ. Đổi lại Luyện công.
  async function farmTry(why) { for (var i = 0; i < 3; i++) { if (await setMode('farm', why)) return true; await sl(800); } return false; }   // (0.9.33) đổi Luyện công trước khi dịch chuyển: thử 3 lần
  // 15/12 user: tới giờ boss / Lửa Trại thì việc gì bỏ không mất lượt (phó bản, CS nhanh, Tháp, Nhiệm Vụ) là bỏ ngay → về Luyện công → đi boss
  async function bossLeave(why) {
    var R = g('R'), s0 = S();
    if (s0 && s0.mode === 'tower') log('[' + why + '] Rời Tháp (không mất gì, lần sau leo tiếp từ kỷ lục − 4)');
    else if (R && R.dg) { log('[' + why + '] Rời phó bản đang đánh (phó bản chỉ trừ lượt khi qua hết ải, không mất lượt)'); try { await dgOut(); } catch (e) {} }
    return farmTry(why);
  }
  async function bossKeepFarm(tag, now) {
    var sm = S(); if (!sm || sm.mode === 'farm' || userBusy() || now - (A.bmT || 0) < 8e3) return false;
    A.bmT = now; var from = sm.mode;
    var ok = await setMode('farm', tag);
    log('[' + tag + '] Game đang ở chế độ ' + ({ quest: 'Nhiệm Vụ', dg: 'Phó bản', tower: 'Tháp' }[from] || from) + ' nên nhân vật bỏ đi → ' + (ok ? 'đổi lại Luyện công, quay lại đánh' : 'chưa đổi được sang Luyện công, thử lại sau 8 giây'));
    return true;
  }
  async function endAct(why) {
    var k = A.act; A.act = ''; A.actKey = '';
    A.stT = Date.now(); A.stStep = 0;
    if (k !== 'csn' && csnThap() && !pbDue() && !luaTraiOn()) {      // CS nhanh kiểu Tháp: xong boss / hoạt động → vào lại tháp ngay
      log('[Auto] Xong ' + k + (why ? ' (' + why + ')' : '') + ' → quay lại CS nhanh (Leo Tháp)');
      A.csnThapT = Date.now(); await csnThapGo('quay lại CS nhanh – Leo Tháp');
      return;
    }
    if (k !== 'csn' && csnOn() && !pbDue() && !luaTraiOn()) {        // đang CS nhanh: xong boss / hoạt động → vào lại PB ngay, không đi bãi
      log('[Auto] Xong ' + k + (why ? ' (' + why + ')' : '') + ' → quay lại CS nhanh');
      CSN.selfOut = true; if (await csnEnter()) startAct('csn');
      return;
    }
    log('[Auto] Xong ' + k + (why ? ' (' + why + ')' : '') + ' → về chế độ chính');
    await goMain('về chế độ chính');
  }

  // Phó bản: chế độ "Phó Bản" của game tự vào phó bản cao nhất còn lượt, đi hết rồi về Luyện Công
  var DG = [['dvc', 20], ['tbk', 50], ['lal', 80], ['pdq', 110], ['kct', 140], ['mcb', 170], ['hsl', 190]];
  function pbLeft() {
    var s = S(); if (!s) return 0; var dg = s.dg || {}, runs = dg.day === vnDay() ? (dg.runs || {}) : {};
    var reb = (s.rw && s.rw.stat && s.rw.stat.reborn) | 0, n = 0;
    var R = g('R'), skip = (R && R.dgSkip) || {};          // game đánh dấu PB vừa thua (dgSkip) → không tự vào lại
    DG.forEach(function (d) { if ((reb > 0 || (s.lvl | 0) >= d[1]) && !skip[d[0]]) n += Math.max(0, 2 - (runs[d[0]] | 0)); });
    return n;
  }

  // Chuyển Sinh: CS 1–10 cấp 100; 11–50: 150; 51–100: 180; 101–150: 200; 151–200: 220; 201–250: 250; 251–300: 280; 301–500: 300
  function csNeed(next) { return next <= 10 ? 100 : next <= 50 ? 150 : next <= 100 ? 180 : next <= 150 ? 200 : next <= 200 ? 220 : next <= 250 ? 250 : next <= 300 ? 280 : 300; }
  function csReqLv(reb) { var f = g('rebornReqLv'); if (typeof f === 'function') { try { var v = f(reb) | 0; if (v > 0) return v; } catch (e) {} } return csNeed(reb + 1); }
  function csReady() { var s = S(); if (!s) return false; var reb = (s.rw && s.rw.stat && s.rw.stat.reborn) | 0; return (s.lvl | 0) >= csReqLv(reb); }
  // Canh Chuyển Sinh NGAY (ngoài nhịp 5 s): 1 giây kiểm 1 lần, đủ cấp là gọi hàm chuyển sinh của game (như bấm nút "Chuyển sinh lần N" + OK)
  var CSW = { busy: false, tryT: 0 };
  function csWatch() {
    try {
      if (CSW.busy || !cfg.on || !cfg.autoCs || !inGame() || utStandby() || vis($('#vliKickOverlay')) || A.act === 'tongKim') return;
      var s = S(), reb = (s.rw && s.rw.stat && s.rw.stat.reborn) | 0, need = csReqLv(reb);
      if ((s.lvl | 0) < need) return;
      var R = g('R'); if (R && (R.dg || R.deadT > 0)) return;          // đang trong lượt Phó bản / trọng thương: đợi xong
      var fn = g('doReborn'); if (typeof fn !== 'function') return;     // game không có hàm → để nhịp 5 s bấm giao diện
      if (Date.now() - CSW.tryT < 20e3) return;
      CSW.tryT = Date.now(); CSW.busy = true;
      skSnap('trước khi Chuyển Sinh');
      var lv0 = s.lvl | 0, asked = false, oc = window.confirm;
      window.confirm = function (m) { if (/Chuyển sinh/i.test(String(m))) { asked = true; return true; } return oc.apply(window, arguments); };
      try { fn(); } catch (e) { log('[Chuyển Sinh] Lỗi khi chuyển sinh: ' + (e && e.message || e)); }
      finally { window.confirm = oc; }
      setTimeout(function () {
        CSW.busy = false;
        var s2 = S(), r2 = (s2 && s2.rw && s2.rw.stat && s2.rw.stat.reborn) | 0;
        if (r2 > reb) {
          log('[Chuyển Sinh] Vừa đủ cấp ' + need + ' → chuyển sinh NGAY: CS ' + reb + ' → ' + r2 + ' (cấp ' + lv0 + ' → ' + (s2.lvl | 0) + ')');
          alertU('Chuyển Sinh', 'Đã lên CS ' + r2); A.mcLvl = -1; A.farmT = 0; A.csT = Date.now();
        } else log('[Chuyển Sinh] Đủ cấp ' + need + ', đã gọi chuyển sinh' + (asked ? ' + OK' : ' (game không hỏi xác nhận)') + ' nhưng CS chưa tăng – thử lại sau 20 giây');
      }, 2500);
    } catch (e) { CSW.busy = false; }
  }
  async function taskCs() {
    var s = S(), reb = (s.rw && s.rw.stat && s.rw.stat.reborn) | 0, need = csReqLv(reb), lv0 = s.lvl | 0;
    if ((s.lvl | 0) < need) return false;
    if (!cfg.autoCs) { if (Date.now() - (A.csOffT || 0) > 30 * 60e3) { A.csOffT = Date.now(); log('[Chuyển Sinh] Đã đủ cấp ' + need + ' để lên CS ' + (reb + 1) + ' nhưng mục "Tự Chuyển Sinh" đang TẮT (bật trong Cài đặt)'); } return false; }
    if (typeof g('doReborn') === 'function') return false;   // bộ canh 1 giây (csWatch) lo Chuyển Sinh – không bấm nút song song (tránh "Cần cấp 100 (hiện cấp 1)")
    if (Date.now() - A.csT < 60e3) return false;
    A.csT = Date.now(); skSnap('trước khi Chuyển Sinh');
    log('[Chuyển Sinh] Đủ cấp (' + s.lvl + '/' + need + ') → Chuyển Sinh lần ' + (reb + 1));
    await closeModal();
    var t = $('#tabs [data-t="char"]'); if (t) { t.click(); await sl(900); } else log('[Chuyển Sinh] Không thấy tab Nhân vật');
    var b = $('#bReb');
    if (!b) b = Array.prototype.filter.call(document.querySelectorAll('button'), function (x) { return vis(x) && /^\W*Chuyển Sinh\b/i.test(txt(x)) && !/lần/i.test(txt(x)); })[0];
    if (!b || !vis(b) || b.disabled) { log('[Chuyển Sinh] Không bấm được nút "Chuyển Sinh" ở tab Nhân vật (' + (!b ? 'không thấy nút' : b.disabled ? 'nút đang mờ' : 'nút bị ẩn') + ') – thử lại sau 1 phút'); return true; }
    b.click(); await sl(1300);
    // Bảng "Chuyển sinh x/500 lần" → nút "Chuyển sinh lần N" → hộp xác nhận của trình duyệt (confirm) "… Tiếp tục?" → OK
    // nút trong bảng là #gReborn: chưa đủ cấp thì mờ và ghi "Cần cấp 100 (hiện cấp 18)", đủ cấp thì ghi "Chuyển sinh lần N"
    var gr = $('#gReborn');
    if (gr && vis(gr) && gr.disabled) { log('[Chuyển Sinh] Game chưa cho Chuyển Sinh: "' + txt(gr) + '"'); await closeModal(); return true; }
    var c = (gr && vis(gr) && !gr.disabled) ? gr : Array.prototype.filter.call(document.querySelectorAll('#modal button, #mBody button, [role=dialog] button'), function (x) { return vis(x) && !x.disabled && /Chuyển sinh lần\s*\d+/i.test(txt(x)); })[0];
    if (!c) { log('[Chuyển Sinh] Không thấy nút "Chuyển sinh lần …" (chưa đủ cấp?) · ' + txt($('#mBody')).slice(-160)); await closeModal(); return true; }
    var okConfirm = false, cf = window.confirm;
    window.confirm = function (msg) { if (/Chuyển sinh/i.test(String(msg))) { okConfirm = true; return true; } return cf.apply(window, arguments); };
    try { c.click(); } finally { setTimeout(function () { window.confirm = cf; }, 300); }
    await sl(3000);
    var reb2 = (S().rw && S().rw.stat && S().rw.stat.reborn) | 0;
    if (reb2 > reb) { log('[Chuyển Sinh] CS ' + reb + ' → ' + reb2 + ' (cấp ' + lv0 + ' → ' + S().lvl + ')'); alertU('Chuyển Sinh', 'Đã lên CS ' + reb2); A.mcLvl = -1; }
    else log('[Chuyển Sinh] Đã bấm "' + txt(c) + '"' + (okConfirm ? ' + OK' : ' (không thấy hộp xác nhận)') + ' nhưng CS chưa tăng – thử lại sau 1 phút');
    await closeModal();
    return true;
  }

  // ---------- báo trạng thái cho app Android (watchdog đọc postMessage vlm:'st') ----------
  // 15/12 (0.9.37): đủ 15 phái theo tên trong Wiki game (bản trước thiếu 5 phái nên hiện mã như xiaoyao, quanzhen)
  var PHAI = { shaolin: 'Thiếu Lâm phái', tianwang: 'Thiên Vương Bang', tangmen: 'Đường Môn', wudu: 'Ngũ Độc Giáo', emei: 'Nga My phái', cuiyan: 'Thúy Yên môn', gaibang: 'Cái Bang', tianren: 'Thiên Nhẫn Giáo', wudang: 'Võ Đang phái', kunlun: 'Côn Lôn phái',
    huashan: 'Hoa Sơn phái', xiaoyao: 'Tiêu Dao phái', yangmen: 'Dương Môn', quanzhen: 'Toàn Chân Giáo', wuhun: 'Vũ Hồn Đường', wuhuntang: 'Vũ Hồn Đường' };
  // Tên phái: lấy đúng chữ game hiện (màn chọn nhân vật "Môn phái", hoặc dòng đầu trang trong game), nhớ theo tên nhân vật
  var PHAI_RE = /^[A-Za-zÀ-ỹĐđ ]{3,24} (phái|Phái|Giáo|Môn|Đường|Bang|Cung|Cốc|Trang|Viện|Tông|Phủ|Sơn)$/;
  function phaiMem() { try { return JSON.parse(localStorage.getItem('vlhb_phai') || '{}') || {}; } catch (e) { return {}; } }
  function phaiSave(ten, ph) { if (!ten || !ph) return; var m = phaiMem(); if (m[ten] === ph) return; m[ten] = ph; try { localStorage.setItem('vlhb_phai', JSON.stringify(m)); } catch (e) {} }
  function phaiMenu() {                                   // màn chọn nhân vật: "Nhân vật" → tên, "Môn phái" → phái
    try {
      var ten = '', ph = '';
      Array.prototype.forEach.call(document.querySelectorAll('div,span'), function (e) {
        if (e.children.length) return; var t = (e.textContent || '').trim(), n = e.nextElementSibling;
        if (!n) return;
        if (t === 'Nhân vật') ten = (n.textContent || '').trim(); else if (t === 'Môn phái') ph = (n.textContent || '').trim();
      });
      if (ten && PHAI_RE.test(ph)) phaiSave(ten, ph);
    } catch (e) {}
  }
  function phaiHead() {                                   // trong game: chữ phái ở đầu trang (cạnh cấp)
    try {
      var h = document.querySelector('header') || document.querySelector('[role=banner]'); if (!h) return '';
      var els = h.querySelectorAll('div,span');
      for (var i = 0; i < els.length; i++) { var e = els[i]; if (e.children.length || (e.closest && e.closest('button'))) continue; var t = (e.textContent || '').trim(); if (PHAI_RE.test(t)) return t; }
    } catch (e) {}
    return '';
  }
  function phaiTen(f) {
    var s = S(), ten = s && s.name;
    var ph = (ten && phaiMem()[ten]) || '';
    if (!ph) { ph = phaiHead(); if (ph) phaiSave(ten, ph); }
    // 15/12 (0.9.37): ưu tiên bảng mã phái của auto (chắc chắn đúng) rồi mới tới chữ đọc trên màn hình
    var k = String(f || '').toLowerCase().replace(/[^a-z]/g, '');
    if (PHAI[k]) return PHAI[k];
    if (ph) return ph;
    var raw = String(f || '').trim();
    return /^[A-Za-z_ -]+$/.test(raw) ? raw.charAt(0).toUpperCase() + raw.slice(1) : raw;
  }
  function vanTxt(g0) { return Math.floor((+g0 || 0) / 1e4).toLocaleString('vi-VN') + ' vạn'; }
  function knbTxt(k) { return ((+k || 0) | 0).toLocaleString('vi-VN') + ' KNB'; }
  var stT = 0;
  function postSt() {
    if (Date.now() - stT < 2000) return; stT = Date.now();
    var st;
    if (vis($('#vliKickOverlay'))) st = { o: 'kicked' };
    else if (vis($('#agPass'))) st = { o: 'dangnhap' };
    else if (vis($('#csGo'))) { phaiMenu(); st = { o: 'menu' }; }
    else if (inGame()) {
      var s = S(), dt = s.dt || {}, dtF = dt.day === vnDay();
      st = { o: 'game', ten: s.name, phaiTen: phaiTen(s.fac), cap: s.lvl | 0, cs: (s.rw && s.rw.stat && s.rw.stat.reborn) | 0, knb: s.knb | 0, van: Math.floor((+s.gold || 0) / 1e4), dt: [dtF ? dt.today | 0 : 0, 40 + (dtF ? dt.extra | 0 : 0)] };
    } else return;
    try { window.postMessage({ vlm: 'st', st: st }, '*'); } catch (e) {}
  }

  // ---------- tổ đội (gọi hàm Tổ đội của game như khi người chơi bấm; tối đa 4 người) ----------
  var PTA = { t: 0, fetchT: 0, invT: {}, warn: {} };
  function normName(x) { return String(x || '').trim().toLowerCase(); }
  function ptWarn(k, m) { if (!PTA.warn[k] || Date.now() - PTA.warn[k] > 30 * 60e3) { PTA.warn[k] = Date.now(); log(m); } }
  async function taskParty() {
    var role = String(cfg.partyRole || 'OFF').toUpperCase();
    if (role !== 'LEADER' && role !== 'MEMBER') return;
    if (Date.now() - PTA.t < 15000) return; PTA.t = Date.now();
    var PT = g('PT'), s = S(); if (!PT || !s) return;
    var fetchState = g('partyFetchState');
    if (typeof fetchState === 'function' && Date.now() - PTA.fetchT > 60000) { PTA.fetchT = Date.now(); try { await fetchState(true); } catch (e) {} }
    var me = normName(s.name), myId = (g('NET') || {}).user && g('NET').user.id;
    var mems = Array.isArray(PT.mems) && PT.pid ? PT.mems : [];
    var memNames = mems.map(function (m) { return normName(m && (m.name || m.n)); });
    var max = g('PARTY_MAX') || 4;
    if (role === 'MEMBER') {
      var lead = normName(cfg.partyLeader);
      if (!lead) { ptWarn('nolead', '[Tổ đội] Chưa nhập tên chủ tổ đội – không đồng ý lời mời nào'); return; }
      if (mems.length > 1) {
        if (memNames.indexOf(lead) < 0) ptWarn('other', '[Tổ đội] Đang ở tổ đội khác (không có ' + cfg.partyLeader + ') – auto không tự rời đội');
        return;
      }
      var inv = (PT.invites || []).filter(function (v) { return normName(v && v.fromName) === lead; })[0];
      var ans = g('partyAnswerInvite');
      if (inv && typeof ans === 'function') {
        try { await ans(inv.id, true); log('[Tổ đội] Đồng ý lời mời của ' + inv.fromName); } catch (e) { log('[Tổ đội] Lỗi khi đồng ý lời mời: ' + (e && e.message || e)); }
      }
      return;
    }
    // LEADER
    if (mems.length > 1 && PT.leader && myId && PT.leader !== myId) { ptWarn('notlead', '[Tổ đội] Bạn đang là thành viên tổ đội của người khác – không mời được'); return; }
    if (mems.length >= max) return;
    var want = String(cfg.partyInvite || '').split(/[,;\n]+/).map(function (x) { return x.trim(); }).filter(Boolean)
      .filter(function (x) { return normName(x) !== me && memNames.indexOf(normName(x)) < 0; });
    var inviteFn = g('partyInviteByName');
    if (!want.length || typeof inviteFn !== 'function') return;
    for (var i = 0; i < want.length && mems.length + i < max; i++) {
      var k = normName(want[i]);
      if (PTA.invT[k] && Date.now() - PTA.invT[k] < 90000) continue;   // mỗi người mời lại tối đa 90 giây / lần
      PTA.invT[k] = Date.now();
      try { await inviteFn(want[i]); log('[Tổ đội] Mời ' + want[i]); } catch (e) { log('[Tổ đội] Không mời được ' + want[i] + ': ' + (e && e.message || e)); }
      await sl(1500);
    }
  }
  function partyInfo() {
    var PT = g('PT'); if (!PT || !PT.pid || !Array.isArray(PT.mems)) return '';
    return PT.mems.length + '/' + (g('PARTY_MAX') || 4) + ' · ' + PT.mems.map(function (m) { return m && (m.name || m.n); }).filter(Boolean).join(', ');
  }

  // ---------- Ủy Thác ----------
  // Game: "Kích Hoạt Ủy Thác" (uyThacConfirmModal → nút #bConfirmUyThac → executeUyThac) lưu mốc thời gian, hiện màn #uyThacStandbyOverlay
  // rồi gọi window.close() (app đã chặn). Mở lại game (tải lại trang) thì thưởng tự cộng. Tối đa 12 giờ/lần, quỹ 12 giờ/ngày.
  function utStandby() { return vis($('#uyThacStandbyOverlay')); }
  function utHour() { return vn().getUTCHours(); }
  function utInWin() {
    var tu = (cfg.uyThacTu | 0) % 24, den = (cfg.uyThacDen | 0) % 24, h = utHour();
    if (tu === den) return false;
    return tu < den ? (h >= tu && h < den) : (h >= tu || h < den);
  }
  function utKey() {   // khung ủy thác tính theo ngày bắt đầu
    var d = vn(); if (utHour() < ((cfg.uyThacTu | 0) % 24) && (cfg.uyThacTu | 0) % 24 > (cfg.uyThacDen | 0) % 24) d = new Date(d.getTime() - 86400e3);
    return 'ut' + d.getUTCFullYear() + '-' + (d.getUTCMonth() + 1) + '-' + d.getUTCDate();
  }
  async function utStart() {
    var fn = g('uyThacConfirmModal'); if (typeof fn !== 'function') { log('[Ủy Thác] Game không có chức năng Ủy Thác'); setDone(utKey()); return; }
    await closeModal();
    try { fn(); } catch (e) { log('[Ủy Thác] Lỗi mở bảng: ' + (e && e.message || e)); setDone(utKey()); return; }
    await sl(900);
    var info = txt($('#mBody')).match(/Quỹ còn hôm nay\s*([^/]+)\/\s*12 giờ/);
    var b = $('#bConfirmUyThac');
    if (!b || !vis(b)) { log('[Ủy Thác] Không thấy nút xác nhận Ủy Thác'); await closeModal(); setDone(utKey()); return; }
    setDone(utKey());
    log('[Ủy Thác] Bắt đầu Ủy Thác tới ' + (cfg.uyThacDen | 0) + 'h' + (info ? ' (quỹ còn hôm nay ' + info[1].trim() + ')' : ''));
    alertU('Ủy Thác', 'Đã Ủy Thác tới ' + (cfg.uyThacDen | 0) + ' giờ');
    b.click();
    await sl(4000);
  }
  function utTele() {
    var s = S(); if (!s) return;
    try { B.onLiveTelemetry && B.onLiveTelemetry(TAB, JSON.stringify({ x: { uyThac: true, ten: s.name, lvl: s.lvl, phai: phaiTen(s.fac), cs: (s.rw && s.rw.stat && s.rw.stat.reborn) | 0 }, actionStatus: 'Đang Ủy Thác' + (cfg.uyThac ? ' (tới ' + (cfg.uyThacDen | 0) + 'h)' : '') })); } catch (e) {}
    try { window.postMessage({ vlm: 'st', st: { o: 'uythac', ten: s.name } }, '*'); } catch (e) {}
  }

  // ---------- Dã Tẩu: bỏ nhiệm vụ nộp nhiều tiền vạn ----------
  // Game (khi bật "Tự trả / nhận") tự nộp tiền < 1 giây sau khi đủ tiền → canh riêng mỗi 0,4 giây.
  // Đổi bằng hàm của nút "Đổi NV (10 vạn)" (dtSwapGold, giữ chuỗi – ưu tiên) hoặc nút "Đổi (1 LB)" (dtSwap: khi không đủ 10 vạn / nhiệm vụ ≤ 10 vạn, giữ chuỗi). Không dùng "Hủy" (mất chuỗi).
  var DTW = { t: 0, warnT: 0, inSwap: false, hist: [] };
  function dtGoldCheck(fromHook) {
    try {
      if (DTW.inSwap || !cfg.on || !cfg.dtBoGold || !inGame() || utStandby() || vis($('#vliKickOverlay'))) return;
      if (!fromHook && Date.now() - DTW.t < 1500) return;
      var s = S(), dt = s.dt, task = dt && dt.task; if (!task || task.t !== 'gold') return;
      var lim = Math.max(0, +cfg.dtGoldMax || 0) * 10000, cost = +task.cost || 0;
      var ldtMoi = !!cfg.dtLdtMoi, ldt0 = (s.mats && s.mats.misc && s.mats.misc.ldt) | 0;
      if (cost <= 0) return;
      if (cost <= lim && !(ldtMoi && ldt0 > 0)) return;   // nhiệm vụ rẻ: để game tự nộp, trừ khi bật 'cần tiền vạn là đổi bằng Lệnh Bài' và còn Lệnh Bài
      var R = g('R'); if (R && (R.tkBattle || R.ctcBattle || R.dautruong || R.tyvo || R.pvpMatch || R.soloMatch)) return;
      var now = Date.now(); DTW.hist = DTW.hist.filter(function (t) { return now - t < 60e3; });
      if (DTW.hist.length >= 15) return;   // phòng lặp: tối đa 15 lần đổi / phút
      var ldt = (s.mats && s.mats.misc && s.mats.misc.ldt) | 0, swapL = g('dtSwap'), swapG = g('dtSwapGold'), SWAP_GOLD = g('DT_SWAP_GOLD') || 100000;
      DTW.t = now;
      var vanStr = (Math.round(cost / 1000) / 10).toLocaleString('vi-VN') + ' vạn', ok = false, how = '';
      DTW.inSwap = true;
      try {
        // (14/12 theo user) chỉ dùng tiền vạn để đổi khi nhiệm vụ đòi hơn mức user đặt (dtVangTu vạn; 0 = không bao giờ), còn lại đổi bằng Lệnh Bài
        var vangTu = Math.max(0, +cfg.dtVangTu || 0) * 10000;
        // (14/12 theo user) tùy chọn dtLdtMoi: gặp nhiệm vụ cần tiền vạn là đổi bằng Lệnh Bài trước
        if (ldtMoi && ldt > 0 && typeof swapL === 'function') { ok = !!swapL(); how = '1 Lệnh Bài (còn ' + (ldt - 1) + ', đang bật đổi bằng Lệnh Bài khi cần tiền vạn)'; }
        var canG = !ok && cost > lim && typeof swapG === 'function' && vangTu > 0 && cost > vangTu && cost > SWAP_GOLD && (s.gold || 0) >= SWAP_GOLD;
        if (canG) { ok = !!swapG(); how = '10 vạn lượng (nhiệm vụ đòi hơn ' + (vangTu / 10000) + ' vạn, giữ Lệnh Bài)'; }
        if (!ok && cost > lim && cfg.dtDoiLdt !== false && ldt > 0 && typeof swapL === 'function') { ok = !!swapL(); how = '1 Lệnh Bài (còn ' + (ldt - 1) + ')'; }
      } finally { DTW.inSwap = false; }
      if (ok) { DTW.hist.push(now); log('[Dã Tẩu] Bỏ nhiệm vụ nộp ' + vanStr + ' → đổi bằng ' + how + ', giữ chuỗi'); dtGoldCheck(true); return; }   // nhiệm vụ mới lại là nộp tiền đắt → đổi tiếp ngay (tối đa 15 lần/phút)
      if (cost <= lim) return;   // nhiệm vụ rẻ mà không đổi được: để game tự nộp như thường
      if (now - DTW.warnT > 30 * 60e3) { DTW.warnT = now; log('[Dã Tẩu] Nhiệm vụ nộp ' + vanStr + ' nhưng không đổi được (' + (cfg.dtDoiLdt === false ? 'tắt dùng Lệnh Bài' : 'hết Lệnh Bài') + (+cfg.dtVangTu > 0 ? ', nhiệm vụ không đòi hơn ' + (+cfg.dtVangTu) + ' vạn hoặc không đủ 10 vạn' : ', đang đặt không dùng tiền vạn để đổi') + ') – auto không hủy để giữ chuỗi'); }
    } catch (e) { DTW.inSwap = false; }
  }
  // Gắn ngay sau hàm giao nhiệm vụ mới của game (dtNew): nhiệm vụ nộp tiền đắt bị đổi trước khi game kịp tự nộp
  function dtHook() {
    try {
      var f = g('dtNew'); if (typeof f !== 'function' || f.__vlhb === VER) return;
      while (f.__vlhb && typeof f.__orig === 'function') f = f.__orig;   // bỏ móc của bản auto cũ (nạp lại auto không tải lại trang) – móc cũ vẫn dùng cài đặt cũ
      var orig = f, h = function () { var r = orig.apply(this, arguments); if (!DTW.inSwap) dtGoldCheck(true); return r; };
      h.__vlhb = VER; h.__orig = orig;
      window.dtNew = h;
    } catch (e) {}
  }
  // ---------- theo dõi tiền (chỉ đọc S.gold + R.logs, không đụng gì) ----------
  var GW = { g: -1, seq: -1, acc: 0, accT: 0, recent: [], sum: {}, inc: 0, sumT: 0 };
  function gwStrip(s) { return String(s || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim(); }
  function gwVan(n) { return (Math.round(n / 1e3) / 10).toLocaleString('vi-VN') + ' vạn'; }
  function gwCat(t) {
    if (/hút|rút \d+ món/i.test(t)) return 'Hút / rút phôi';
    if (/Dã Tẩu|nộp|Đổi nhiệm vụ/i.test(t)) return 'Dã Tẩu';
    if (/sửa|độ bền/i.test(t)) return 'Sửa đồ';
    if (/hợp|Huyền Tinh/i.test(t)) return 'Hợp Huyền Tinh';
    if (/cường hóa|cường hoá|khảm|ép|ghép|nâng cấp|luyện|tẩy|thức tỉnh|đúc/i.test(t)) return 'Cường hóa / ép đồ';
    if (/gửi|vào kho|rương bang|quỹ bang/i.test(t)) return 'Gửi kho / bang';
    if (/mua|thuốc|tiệm|cửa hàng/i.test(t)) return 'Mua đồ / thuốc';
    if (/tháp|làm mới|reset/i.test(t)) return 'Làm mới Tháp';
    return t ? 'Khác' : 'Không rõ';
  }
  function goldWatch() {
    try {
      if (!inGame()) return;
      var s = S(), r = g("R"); if (!s || !r) return;
      var now = Date.now(), gold = +s.gold || 0, seq = r._logSeq | 0, logs = r.logs || [];
      if (GW.g < 0) { GW.g = gold; GW.seq = seq; GW.sumT = now; return; }
      if (seq !== GW.seq) {
        var n = Math.min(30, Math.max(0, seq - GW.seq)); GW.seq = seq;
        for (var i = n - 1; i >= 0; i--) {
          var t = gwStrip(logs[i]);
          if (t && !/kinh nghiệm|^Nhặt được|Phúc Duyên|Đã lưu đồng bộ/i.test(t)) GW.recent.push({ t: now, m: t });
        }
      }
      GW.recent = GW.recent.filter(function (x) { return now - x.t < 4000; });
      var d = gold - GW.g; GW.g = gold;
      if (d > 0 && d < 5e7) GW.inc += d;
      if (d < 0) { GW.acc += -d; if (!GW.accT) GW.accT = now; }
      if (GW.acc > 0 && now - GW.accT > 1500) {
        var msgs = GW.recent.map(function (x) { return x.m; });
        var rel = msgs.filter(function (m) { return /lượng|vạn|mua|hút|rút|hợp|sửa|bền|cường|khảm|ép|ghép|nâng|đổi|nộp|Dã Tẩu|gửi|tháp/i.test(m); });
        var why = (rel.length ? rel : msgs).slice(-2).join(' | ').slice(0, 160);
        var cat = gwCat(why);
        GW.sum[cat] = (GW.sum[cat] || 0) + GW.acc;
        if (GW.acc >= 1e4) log('[Tiền] −' + gwVan(GW.acc) + ' (còn ' + gwVan(gold) + ') ← ' + cat + (why ? ': ' + why : ' (game không ghi thông báo)'));
        GW.acc = 0; GW.accT = 0; GW.recent = [];
      }
      if (now - GW.sumT > 60 * 60e3) {
        var tot = 0, parts = Object.keys(GW.sum).sort(function (a, b) { return GW.sum[b] - GW.sum[a]; }).map(function (k) { tot += GW.sum[k]; return k + ' ' + gwVan(GW.sum[k]); });
        if (tot > 0 || GW.inc > 0) log('[Tiền] 1 giờ qua: thu +' + gwVan(GW.inc) + ', tiêu −' + gwVan(tot) + (parts.length ? ' (' + parts.join(', ') + ')' : '') + ' · đang có ' + gwVan(gold));
        GW.sum = {}; GW.inc = 0; GW.sumT = now;
      }
    } catch (e) {}
  }
  window.__vlhbDtTimer && clearInterval(window.__vlhbDtTimer);
  var csWT = 0;
  window.__vlhbDtTimer = setInterval(function () { dtHook(); dtGoldCheck(false); goldWatch(); csnWatch(); if (Date.now() - csWT >= 1000) { csWT = Date.now(); csWatch(); } }, 400);

  // ---------- vòng chính ----------
  async function tick() {
    try { postSt(); } catch (e) {}
    if (A.busy) {
      // (0.9.38) chống treo: 1 bước của auto chờ mãi không xong thì cả auto đứng im, nhật ký không ghi gì → quá 2 phút thì chạy lại
      var hw = Date.now() - (A.busyT || 0);
      if (hw < 120e3) return;
      var hn = Date.now(); A.hangs = (A.hangs || []).filter(function (t) { return hn - t < 30 * 60e3; }); A.hangs.push(hn);
      log('[Chống kẹt] Auto bị treo ' + Math.round(hw / 1000) + ' giây ở bước "' + (A.status || '?') + '" → chạy lại' + (A.hangs.length >= 2 ? ' (lần ' + A.hangs.length + ' trong 30 phút)' : ''));
      if (A.hangs.length >= 2 && stuckReload('Auto bị treo ' + A.hangs.length + ' lần trong 30 phút')) return;
    }
    A.busy = true; A.busyT = Date.now(); var gen = A.gen = (A.gen | 0) + 1;
    var ui0 = uiSnap();   // cửa sổ / bảng đang mở trước nhịp này: auto mở thêm gì thì cuối nhịp đóng lại
    try {
      if (vis($('#vliKickOverlay')) || (g('NET') || {}).kicked) {
        var kNow = Date.now(), kWhy = kickReason();
        if (!A.kicked) {
          A.kicked = kNow; A.act = '';
          var kh = kickHist(kNow); A.kickWait = cfg.tuDangNhapLai === false ? 0 : kickDelay(kh.length);
          log('[Auto] Bị ngắt kết nối: ' + kWhy + (A.kickWait ? ' → tự đăng nhập lại sau ' + fmtWait(A.kickWait) + (kh.length > 1 ? ' (' + kh.length + ' lần trong 1 giờ)' : '') : ' – auto dừng (đang tắt "Tự đăng nhập lại")'));
          alertU('Bị ngắt kết nối', kWhy + (A.kickWait ? ' – auto tự đăng nhập lại sau ' + fmtWait(A.kickWait) : ''));
        }
        try { B.onLiveTelemetry && B.onLiveTelemetry(TAB, JSON.stringify({ x: { kicked: true, kickWhy: kWhy }, actionStatus: 'Bị ngắt kết nối' + (A.kickWait ? ' – tự đăng nhập lại sau ' + fmtWait(Math.max(0, A.kicked + A.kickWait - kNow)) : '') })); } catch (e) {}
        if (A.kickWait && kNow - A.kicked >= A.kickWait && !A.kickClicked) {
          var kb = $('#vliKickReloadBtn');
          if (kb && vis(kb)) { A.kickClicked = true; kickHist(kNow, true); log('[Auto] Tự đăng nhập lại (bấm "Tải lại & Đăng nhập lại")'); kb.click(); }
          else if (kNow - A.kicked > A.kickWait + 30e3) { A.kickClicked = true; kickHist(kNow, true); log('[Auto] Không thấy nút Tải lại → tải lại trang để đăng nhập lại'); setTimeout(function () { try { location.reload(); } catch (e) {} }, 500); }
        }
        return;
      }
      A.kickClicked = false;
      A.kicked = 0;
      if (utStandby()) {
        utTele();
        if (cfg.on && cfg.uyThac && !utInWin() && Date.now() - (A.utReloadT || 0) > 10 * 60e3) {
          A.utReloadT = Date.now(); log('[Ủy Thác] Hết giờ Ủy Thác → vào lại game nhận thưởng');
          setTimeout(function () { try { location.reload(); } catch (e) {} }, 1500);
        } else st('Đang Ủy Thác' + (cfg.uyThac ? ' – ' + (cfg.uyThacDen | 0) + 'h tự vào lại game' : ' (bạn tự Ủy Thác – auto không tự vào lại)'));
        return;
      }
      if (!inGame()) { st('Chờ vào game'); return; }
      tele();
      if (!cfg.on) { st('Auto đang tắt'); return; }
      try { await taskParty(); } catch (e) {}
      var s = S(), R = g('R');
      if (R && R.deadT > 0) { pkAfterDeath(); st('Nhân vật đang trọng thương – chờ'); return; }
      var now = Date.now();
      if (R && R.pvpMatch) { PKS.lastOpp = R.pvpMatch.oppUid; PKS.lastOppName = R.pvpMatch.oppName; PKS.matchT = now; st((R.pvpMatch.mode === 'kill' ? 'Đồ Sát' : 'Giao chiến') + ' với ' + (R.pvpMatch.oppName || 'người chơi')); return; }   // đang giao chiến: không chạy được về thành / đổi chế độ

      var busyMode = s.mode === 'dg' || s.mode === 'tower';
      var inDg = !!(R && R.dg);                  // đang ở trong 1 phó bản / tầng tháp: không ngắt giữa chừng
      var gbA = cfg.bossHk ? bossHkActive() : null;
      var tgA = cfg.bossTg ? bossTgActive() : null;
      // Lửa Trại: suốt 30 phút, hễ không đứng ở Quảng Trường (vừa vào lại game / tải lại trang / bị kéo đi) là quay lại
      var ltWant = cfg.luaTrai && luaTraiOn() && A.act !== 'luaTrai';
      var ltOn = cfg.luaTrai && luaTraiOn();
      function hkNew() { return gbA && A.hkKey !== 'hk' + (gbA.spawnTime || gbA.expireT || gbA.name); }
      function tgNew() { return !!tgA && A.tgKey !== 'tg' + (tgA.roundId || tgA.spawnAt || tgA.name) && !tgTooHigh(tgA); }
      // (0.9.39) thứ tự ưu tiên do người dùng chọn (mặc định Boss TG > Boss HK > Lửa Trại)
      var PR = prioList();
      function evWant(k) { return k === 'tg' ? tgNew() : k === 'hk' ? !!hkNew() : !!ltWant; }
      function higherWant(k) { for (var i = 0; i < PR.length && PR[i] !== k; i++) if (evWant(PR[i])) return PR[i]; return ''; }
      function firstWant() { for (var i = 0; i < PR.length; i++) if (evWant(PR[i])) return PR[i]; return ''; }

      // Ủy Thác theo giờ (đợi xong tầng phó bản / tháp)
      if (cfg.uyThac && utInWin() && !done(utKey()) && !inDg && !userBusy() && !ltOn && !hkNew() && !tgNew() && A.act !== 'bossHk' && A.act !== 'bossTg' && A.act !== 'tongKim') { await utStart(); return; }

      // Chuyển Sinh ưu tiên: đủ cấp là làm ngay (kể cả đang Lửa Trại / đánh boss), chỉ đợi khi đang ở trong phó bản / tầng tháp hoặc bạn đang thao tác
      if (cfg.autoCs && !inDg && !userBusy() && A.act !== 'tongKim' && csReady()) { if (await taskCs()) return; }

      // (18/12) Giao dịch chuyển tiền: đang giao dịch thì tạm bỏ qua việc khác (tối đa ~3 phút)
      try { if (await gdTick(now)) { if (!/^Gom tiền/.test(A.status)) st('Gom tiền: đang giao dịch'); return; } } catch (eG) { log('[Gom tiền] Lỗi: ' + (eG && eG.message || eG)); A.gd = null; }

      // việc đang làm
      try { await rideSync(); } catch (eR) {}
      try { await ptsSync(); } catch (eP) {}
      try { await rotSync(); } catch (eX) {}
      try { await ptsSpend(); } catch (eQ) {}
      try { await dtTogSync(); } catch (eD) {}
      if (await stuckAny(S() || s, now, inDg, ltOn)) return;   // (0.9.38) đứng im + bản đồ không có quái (Luyện Công / Nhiệm Vụ)
      // Tống Kim mở trận: bỏ boss / Lửa Trại / Phó bản / CS nhanh (không mất lượt) để vào, hết trận quay lại boss nếu boss còn
      if (/^(bossTg|bossHk|luaTrai|pb|csn)$/.test(A.act || '') && tkWant(now) && !(inDg && A.act === 'pb') && !(A.tkMiss && A.tkMiss.k === tkKey())) {   // lần đầu thử mà nút khóa thì thôi, không bỏ boss nữa
        log('[Tống Kim] Tới giờ mở trận → tạm bỏ ' + ({ bossTg: 'Boss Thế Giới', bossHk: 'Boss Hoàng Kim', luaTrai: 'Lửa Trại', pb: 'Phó bản', csn: 'CS nhanh' }[A.act]) + ', hết trận quay lại');
        if (A.act === 'bossTg') A.tgKey = ''; if (A.act === 'bossHk') A.hkKey = ''; if (A.act === 'csn') CSN.run = null;
        A.act = '';
      }
      if (A.act) {
        if (A.act === 'bossHk') {
          var hiH = higherWant('hk');
          if (hiH) { A.act = ''; A.hkKey = ''; log('[Boss HK] ' + (hiH === 'lt' ? 'Tới giờ Lửa Trại' : PRIO_NAME[hiH] + ' xuất hiện') + ' → đi ' + PRIO_NAME[hiH] + ' trước (ưu tiên cao hơn), xong quay lại'); }
          else if (!gbA) { A.hkKey = A.actKey; if (ltOn) { A.act = ''; A.ltBack = true; log('[Boss HK] Boss đã bị hạ → quay lại Lửa Trại'); } else { await endAct('Boss Hoàng Kim đã bị hạ / hết giờ'); return; } }
          else {
            if (await bossKeepFarm('Boss HK', now)) A.actT = 0;   // đổi lại Luyện công xong → dịch chuyển lại ngay bên dưới
            var H = g('H'); if (H && Math.hypot(H.x - gbA.x, H.y - gbA.y) > 900 && now - A.actT > 10e3 && !userBusy()) { A.actT = now; var Rh = g('R'); log('[Boss HK] ' + (Rh && Rh.town && deathsIn(120e3) ? 'Bị hạ về thành' : 'Đang ở xa boss') + ' → dịch chuyển lại tới ' + gbA.name); await openAct('Boss Hoàng Kim'); var tb = $('#bGbTele'); if (tb) tb.click(); await sl(1200); await closeModal(); }
            var hkWhy = hkGiveUp(gbA, now, ltOn);
            if (hkWhy) {
              A.hkKey = A.actKey; log('[Boss HK] ' + hkWhy + ' → bỏ boss, ' + (ltOn ? 'quay lại Lửa Trại' : 'về luyện công'));
              if (ltOn) { A.act = ''; A.ltBack = true; } else { await endAct('bỏ Boss Hoàng Kim (đánh không kịp)'); return; }
            } else { st('Đang đánh Boss Hoàng Kim ' + gbA.name + ' (' + Math.round(100 * gbA.hp / gbA.max) + '%)'); return; }
          }
        } else if (A.act === 'bossTg') {
          var Rb = g('R'), hiT = higherWant('tg');
          if (hiT) { A.act = ''; A.tgKey = ''; log('[Boss TG] ' + (hiT === 'lt' ? 'Tới giờ Lửa Trại' : PRIO_NAME[hiT] + ' xuất hiện') + ' → đi ' + PRIO_NAME[hiT] + ' trước (ưu tiên cao hơn), xong quay lại'); }
          else if (tgA && Rb && Rb.town && now - A.actT > (csnOn() ? 5e3 : 20e3) && deathsIn(120e3) >= (csnOn() ? 1 : 2)) {   // đang CS nhanh (cấp thấp): bị hạ 1 lần là bỏ, quay lại PB
            A.tgKey = A.actKey; A.tgDie = A.actKey; log('[Boss TG] Bị hạ gục liên tục ở ' + (tgA.zoneName || 'bãi boss') + ' – boss quá mạnh, bỏ qua lượt này');
            if (ltOn) { A.act = ''; A.ltBack = true; } else { await endAct('bỏ Boss Thế Giới'); return; }
          } else if (tgA && S().mode !== 'farm' && !userBusy() && now - (A.bmT || 0) >= 8e3) {
            await bossKeepFarm('Boss TG', now); A.tgTpT = now;
            if (await openAct('Boss Thế Giới')) { var tp2 = $('#wb16Tp'); if (vis(tp2) && !tp2.disabled) { tp2.click(); await sl(1500); } }
            await closeModal(); return;
          } else if (tgA && Rb && Rb.town && now - A.actT > 8e3 && now - (A.tgTpT || 0) > 12e3 && !userBusy()) {
            A.tgTpT = now; log('[Boss TG] Bị hạ về thành → quay lại đánh ' + (tgA.name || 'Boss Thế Giới'));
            if (await openAct('Boss Thế Giới')) { var tp = $('#wb16Tp'); if (vis(tp) && !tp.disabled) { tp.click(); await sl(1500); } }
            await closeModal(); return;
          } else if (!tgA || now - A.actT > 30 * 60e3) { A.tgKey = A.actKey; if (ltOn) { A.act = ''; A.ltBack = true; } else { await endAct('Boss Thế Giới đã bị hạ'); return; } }
          else { st('Đang đánh Boss Thế Giới ' + (tgA.name || tgA.bossName || '')); return; }
        } else if (A.act === 'luaTrai') {
          if (!ltOn) { A.ltBack = false; await endAct('hết giờ Lửa Trại'); return; }
          var hiL = higherWant('lt');
          if (!hiL) {
            var sL = S(); if (sL && sL.mode !== 'farm' && !userBusy() && now - (A.bmT || 0) >= 8e3) { A.bmT = now; A.act = ''; A.ltTryT = 0; log('[Lửa Trại] Game chuyển sang chế độ ' + sL.mode + ' (nhân vật bỏ đi) → quay lại Quảng Trường'); }
            else { st('Đang ở Lửa Trại'); return; }
          } else { A.act = ''; log('[Lửa Trại] ' + PRIO_NAME[hiL] + ' xuất hiện (ưu tiên cao hơn) → đi đánh rồi quay lại'); }
        } else if (A.act === 'pb') {
          var Rp = g('R');
          if (inDg) A.pbIdleT = 0; else if (!A.pbIdleT) A.pbIdleT = now;
          if (pbLeft() <= 0 || s.mode !== 'dg' || (!inDg && Rp && Rp.town && now - A.pbIdleT > 15e3)) {
            var sk = Object.keys((Rp && Rp.dgSkip) || {});
            setDone('pb'); A.pbIdleT = 0;
            await endAct(sk.length ? 'các Phó bản còn lại đánh thua (' + sk.join(', ') + ') – không mất lượt, dừng Phó bản hôm nay' : 'hết lượt phó bản'); return;
          }
          if (ltWant || hkNew() || tgNew()) { A.act = ''; log('[Phó bản] Dừng ' + (inDg ? 'ngay (bỏ lượt đang đánh)' : 'giữa 2 lượt') + ' để ưu tiên ' + PRIO_NAME[firstWant() || 'lt'] + ', làm tiếp sau'); }
          else { st('Đang đi phó bản (còn ' + pbLeft() + ' lượt)'); return; }
        } else if (A.act === 'csn') {
          if (CSN.outBusy) { st('CS nhanh: đang ra khỏi phó bản'); return; }
          if (csnThap()) {                    // kiểu Tháp: PB chỉ để lên cấp 10 (đủ cấp vào tháp)
            if (inDg) await dgOut();
            A.act = ''; CSN.run = null; CSN.n = 0; CSN.lv0 = 0; log('[CS nhanh] Đủ cấp ' + (g('TOWER_LV') || 10) + ' vào tháp → chuyển sang Leo Tháp (kiểu acc khoẻ)');
          } else if (!csnOn()) {
            if (inDg) await dgOut();
            var sv = S(); log('[CS nhanh] Xong: ' + CSN.n + ' lượt, cấp ' + CSN.lv0 + ' → ' + (sv.lvl | 0)); CSN.n = 0; CSN.lv0 = 0; CSN.run = null;
            await endAct('đạt cấp ' + csnLv()); return;
          }
          else if (tgNew() || hkNew() || ltWant || pbDue()) { if (inDg) await dgOut(); A.act = ''; CSN.run = null; log('[CS nhanh] Tạm dừng để ưu tiên ' + (firstWant() ? PRIO_NAME[firstWant()] : 'Phó bản hằng ngày (cho kịp trước 24 giờ)') + ', xong quay lại'); }
          else if (inDg && g('R') && g('R').dg) { var dd = g('R').dg; if (!CSN.entered && dd.kind === 'dg') { CSN.entered = true; CSN.id = dd.id; } st('CS nhanh: ' + dgName(dd.id) + ' ải ' + dd.room + '/' + ((dd.d && dd.d.rooms) || '?')); return; }
          else {
            if (CSN.entered && !CSN.selfOut) { csnFail(CSN.id); log('[CS nhanh] Bị hạ / hết giờ ở ' + dgName(CSN.id) + ' (không mất lượt) → vào lại'); }
            CSN.selfOut = false; CSN.entered = false;
            if (userBusy()) { st('Bạn đang thao tác – auto tạm chờ'); return; }
            if (!(await csnEnter()) && CSN.enterFail >= 3) { A.csnPauseUntil = now + 60e3; CSN.enterFail = 0; await endAct('CS nhanh: 3 lần không vào được phó bản, thử lại sau 1 phút'); }
            return;
          }
        } else if (A.act === 'tongKim') {
          var dK = vn(), kMin = dK.getUTCMinutes(), kEnd = tkEndN() > (A.tkEndN0 | 0);
          if (kEnd || dK.getUTCHours() % 2 !== 0 || kMin >= 19 || now - A.actT > A.actMax) { setDone(tkKey() + 'x'); await endAct(kEnd ? 'Tống Kim kết thúc' : 'hết giờ Tống Kim'); return; }
          // (16/12) khai chiến mà nhân vật còn đứng ở Đại doanh: bấm "Ra tiền tuyến" của game (lần đầu, rồi 90 giây/lần nếu điểm trận không tăng)
          var fb = kMin >= 3 && kMin < 18 ? tkFrontBtn() : null;
          if (fb && !userBusy()) {
            var dm = tkDiem();
            if (!A.tkFrontT || (now - A.tkFrontT >= 90e3 && dm === A.tkDiem0)) { A.tkFrontT = now; A.tkDiem0 = dm; fb.click(); log('[Tống Kim] Bấm "Ra tiền tuyến"' + (dm >= 0 ? ' (điểm trận ' + dm + ')' : '')); }
            else if (dm !== A.tkDiem0 && now - A.tkFrontT >= 90e3) { A.tkFrontT = now; A.tkDiem0 = dm; }
          }
          if ((tgNew() || hkNew() || ltWant) && !A.tkWaitLog) { A.tkWaitLog = 1; log('[Tống Kim] ' + (tgNew() ? 'Boss Thế Giới xuất hiện' : hkNew() ? 'Boss Hoàng Kim xuất hiện' : 'Tới giờ Lửa Trại') + ' → đánh hết trận Tống Kim rồi đi'); }
          st('Đang ở Tống Kim' + (kMin < 3 ? ' (chuẩn bị, khai chiến phút 03)' : ' (tới phút 18)')); return;
        } else if (A.act === 'satThu') {
          if (s.mode !== 'farm' && !userBusy() && now - (A.bmT || 0) >= 8e3) { A.bmT = now; await setMode('farm', 'đang đánh Sát Thủ'); }
          var satEnd = now - A.actT > 25e3 && now - (A.satChkT || 0) > 10e3 && !userBusy() ? (A.satChkT = now, await satDone()) : null;
          if (satEnd || now - A.actT > A.actMax) {
            var tron = satEnd && A.satTron0 >= 0 && satEnd.tron > A.satTron0, d = vnDay();
            if (tron) { A.satFail = A.satFail || {}; var fk = d + ':' + A.satCapNow; A.satFail[fk] = (A.satFail[fk] | 0) + 1;
              if (A.satFail[fk] >= 2 && A.satCapNow > 20) { A.satDown = A.satDown || {}; A.satDown[d] = (A.satDown[d] | 0) + 1; log('[Sát Thủ] Cấp ' + A.satCapNow + ' trốn thoát 2 lần → hôm nay gọi cấp ' + satCap()); } }
            await endAct(satEnd ? (tron ? 'Sát Thủ cấp ' + A.satCapNow + ' trốn thoát' : 'đã hạ Sát Thủ cấp ' + A.satCapNow) : 'hết 170 giây'); return;
          }
          if ((tgNew() || hkNew() || ltWant) && !A.satWaitLog) { A.satWaitLog = 1; log('[Sát Thủ] ' + (tgNew() ? 'Boss Thế Giới xuất hiện' : hkNew() ? 'Boss Hoàng Kim xuất hiện' : 'Tới giờ Lửa Trại') + ' → đánh nốt Sát Thủ (bỏ dở là mất Lệnh Bài) rồi đi ngay'); }
          st('Đang đánh Sát Thủ cấp ' + (A.satCapNow || '?') + ((tgNew() || hkNew() || ltWant) ? ' – xong là đi boss' : '')); return;
        } else if (A.act === 'bossTuan' || A.act === 'tongSu') {
          if ((tgNew() || hkNew() || ltWant) && !A.btWaitLog) { A.btWaitLog = 1; log('[Auto] ' + (tgNew() ? 'Boss Thế Giới xuất hiện' : hkNew() ? 'Boss Hoàng Kim xuất hiện' : 'Tới giờ Lửa Trại') + ' → đánh nốt ' + (A.act === 'bossTuan' ? 'Boss tuần' : 'Tông Sư') + ' (đã trừ lượt) rồi đi'); }
          if (now - A.actT > A.actMax) { await endAct(A.act === 'bossTuan' ? 'xong Boss tuần' : 'xong Tông Sư'); return; }
          else { st('Đang đánh ' + (A.act === 'bossTuan' ? 'Boss tuần' : 'Tông Sư')); return; }
        }
      }
      if (userBusy()) { st('Bạn đang thao tác – auto tạm chờ'); return; }
      var canLeave = !(busyMode && inDg);       // trong phó bản / tầng tháp đang đánh thì đợi xong tầng

      // 0a) Tống Kim (bật tongKim, cấp 100+): chỉ vào được lúc mở trận (00, 02 … 22 giờ) nên đi trước, hết trận (phút 18) mới đi boss / Lửa Trại
      if (tkWant(now) && canLeave) { if (await taskTongKim(now)) return; }
      // 0..2) Boss Thế Giới / Boss Hoàng Kim / Lửa Trại theo thứ tự ưu tiên người dùng chọn (cfg.uuTien, mặc định TG > HK > Lửa)
      for (var pi = 0; pi < PR.length; pi++) {
        var pk = PR[pi];
        // Boss Thế Giới: bỏ việc thấp hơn (kể cả phó bản đang đánh)
        if (pk === 'tg' && tgNew()) {
          A.actKey = 'tg' + (tgA.roundId || tgA.spawnAt || tgA.name); A.tgKey = A.actKey;
          if (!(await bossLeave('Boss TG'))) log('[Boss TG] 3 lần chưa đổi được sang Luyện công (đang ' + (S().mode || '?') + ') – vẫn dịch chuyển, sẽ đổi lại khi tới boss');
          var went = false;
          if (await openAct('Boss Thế Giới')) {
            var bt = $('#wb16Tp'); if (!vis(bt) || bt.disabled) bt = bodyBtns(/Dịch Chuyển|Tới|Đến|Tham chiến|Tham gia|Khiêu chiến|Vào/i).filter(function (x) { return x.id !== 'wb16OpenSummaryBtn'; })[0];
            if (bt) { bt.click(); await sl(1500); went = true; }
            else log('[Boss TG] Không thấy nút đi tới boss. Nút đang có: ' + Array.prototype.map.call(document.querySelectorAll('#mBody button'), function (x) { return (x.id || '') + ':' + txt(x).slice(0, 30); }).filter(function (x) { return !/Phó bản|Tống Kim|Phong Hỏa|Công Thành|Đi thuyền|Tháp|Tông Sư|Boss|Đấu Trường|Bang Hội|Đồng hành|Linh khí|Lửa Trại/.test(x); }).join(' | '));
          }
          await closeModal();
          if (went) { startAct('bossTg'); log('[Boss TG] Đi đánh ' + (tgA.name || tgA.bossName || 'Boss Thế Giới') + (tgA.zoneName ? ' tại ' + tgA.zoneName : '')); return; }
        }
        // Boss Hoàng Kim (mỗi 30 phút, tồn tại 25 phút)
        else if (pk === 'hk' && hkNew()) {
          A.actKey = 'hk' + (gbA.spawnTime || gbA.expireT || gbA.name); A.hkKey = A.actKey;
          if (!(await bossLeave('Boss HK'))) log('[Boss HK] 3 lần chưa đổi được sang Luyện công (đang ' + (S().mode || '?') + ') – vẫn dịch chuyển, sẽ đổi lại khi tới boss');
          if (await openAct('Boss Hoàng Kim')) { var tb2 = $('#bGbTele'); if (tb2) { tb2.click(); await sl(1500); } else log('[Boss HK] Không thấy nút Dịch Chuyển'); }
          await closeModal(); startAct('bossHk');
          log('[Boss HK] Dịch chuyển tới ' + gbA.name + (gbA.spawnName ? ' tại ' + gbA.spawnName : '')); return;
        }
        // Lửa Trại (00, 03, 06 … 21 giờ, 30 phút)
        else if (pk === 'lt' && ltWant) {
          if (Date.now() - (A.ltTryT || 0) < 45e3) { st('Chờ quay lại Lửa Trại'); return; }   // đang giờ Lửa Trại: không làm việc khác
          A.ltBack = false; A.ltTryT = Date.now();
          await bossLeave('Lửa Trại');
          if (await openAct('Lửa Trại')) { var lb = $('#bLuaTraiGo'); if (lb && vis(lb)) { lb.click(); await sl(1500); } else log('[Lửa Trại] Không thấy nút Tới Quảng Trường'); }
          await closeModal(); setDone(luaTraiKey()); startAct('luaTrai'); log('[Lửa Trại] Tới Quảng Trường Ba Lăng Huyện (tới phút 30)'); return;
        }
      }
      // 2b) Tự Đồ Sát người chơi cùng bản đồ (trừ tên bắt đầu bằng chữ trong pkBoQua), chỉ khi đang luyện công / Nhiệm Vụ ngoài bãi
      if (cfg.pkAuto && !A.act && !inDg && R && !R.town && !R.tower && !R.tower2 && (s.mode === 'farm' || s.mode === 'quest')) { if (await pkTick(now)) return; }
      // 4) Chuyển Sinh
      if (await taskCs()) return;
      // 5) việc một lần mỗi ngày
      await taskGift(); await taskHongBao(); await taskLinhKhi(); await taskLdt();
      if (await taskTongSu()) return;
      if (await taskBossTuan()) return;
      if (!inDg && !ltOn && !csnOn() && (s.mode === 'farm' || s.mode === 'quest') && await taskSatThu(now)) return;   // 5a) Sát Thủ
      // 5b-tháp) CS nhanh kiểu Leo Tháp (acc khoẻ): leo tháp tới mốc cấp, gục là vào lại; giờ Boss / Lửa Trại vẫn đi (ở trên) rồi quay lại
      if (A.csnTR && s.mode !== 'tower' && A.lastSetMode === 'tower') csnThapRunEnd(s, csnOn() ? 'Gục ở tháp' : 'Ra khỏi tháp');   // đang theo dõi 1 lượt tháp mà đã ra khỏi tháp
      if (A.csnTLv0 && !csnOn() && cfg.csNhanhKieu === 'thap') {       // đạt mốc cấp CS nhanh
        if (A.csnTR) csnThapRunEnd(s, 'Đạt mốc cấp CS nhanh');
        log('[CS nhanh – Tháp] Xong: cấp ' + A.csnTLv0 + ' → ' + (s.lvl | 0) + ' (mốc ' + csnLv() + ')'); A.csnTLv0 = 0;
        if (s.mode === 'tower' && csnSau() !== 'thap' && !inDg) { await goMain('CS nhanh (Tháp) đạt mốc cấp'); return; }   // ra tháp, chạy phần sau CS nhanh (Dã Tẩu…)
      }
      if (!csnOn()) A.csnTLv0 = 0;
      if (csnThap() && !inDg && !ltOn && !pbDue()) {
        if (s.mode === 'tower' && g('R') && g('R').tower) {   // đo tốc độ lên cấp trong tháp: 8 phút mà chưa lên nổi 1 cấp → tháp chậm hơn PB, lần CS này về CS nhanh bằng Phó bản
          var lf = csnLvF(s);
          if (!A.csnTW) A.csnTW = { t: now, f: lf };
          else if (now - A.csnTW.t >= 8 * 60e3) {
            var gain = lf - A.csnTW.f;
            if (gain < 1) { A.csnThapBo = rebOf(s); A.csnTW = null; A.csnTR = null; log('[CS nhanh – Tháp] 8 phút trong tháp chỉ lên ' + gain.toFixed(2) + ' cấp (quái tầng ' + towerFloor() + ' quá trâu) → tháp chậm hơn Phó bản, lần CS này chuyển về CS nhanh bằng Phó bản'); await setMode('farm', 'CS nhanh: tháp quá chậm → Phó bản'); return; }
            log('[CS nhanh – Tháp] 8 phút: +' + gain.toFixed(2) + ' cấp (tầng ' + towerFloor() + ')'); A.csnTW = { t: now, f: lf };
          }
        }   // gục trong tháp (game tự vào lại, R.tower trống vài giây) không đo lại từ đầu – chỉ đo lại khi auto vào tháp (csnThapGo)
        if (s.mode === 'tower') { if (!A.csnTR) A.csnTR = { t: now, lv: s.lvl | 0, reb: rebOf(s) }; st('CS nhanh – Leo Tháp: cấp ' + (s.lvl | 0) + '/' + csnLv() + (towerFloor() ? ', tầng ' + towerFloor() : '')); return; }
        if (now - (A.csnThapT || 0) >= 8e3) { A.csnThapT = now; await csnThapGo('CS nhanh – Leo Tháp (acc khoẻ)'); }
        return;
      }
      // 5b) CS nhanh (sau Chuyển Sinh, cấp còn thấp)
      if (csnOn() && !inDg && !pbDue()) {
        CSN.selfOut = true;
        if (await csnEnter()) { startAct('csn'); return; }
        if (CSN.enterFail >= 3) { A.csnPauseUntil = now + 60e3; CSN.enterFail = 0; log('[CS nhanh] 3 lần không vào được phó bản → thử lại sau 1 phút'); }
        return;
      }
      // 6) Phó bản
      if (cfg.pb && !done('pb') && pbLeft() > 0 && s.mode !== 'tower' && (!csnOn() || pbDue()) && pbTimeOk()) {
        await setMode('dg', 'đi phó bản'); startAct('pb'); log('[Phó bản] Bắt đầu – còn ' + pbLeft() + ' lượt'); return;
      }
      // 7a) Leo tới tầng thapResetTang → Reset Tháp (1 lần/ngày) rồi leo lại từ tầng 1 (nhận lại thưởng tầng boss)
      if (cfg.thapReset && (cfg.thapResetTang | 0) > 0 && s.mode === 'tower' && !done('thapReset') && now >= (A.thapResetWait || 0)) {
        var fl = towerFloor();
        if (fl >= (cfg.thapResetTang | 0)) {
          log('[Tháp] Đã leo tới tầng ' + fl + ' (đặt ' + (cfg.thapResetTang | 0) + ') → ra khỏi tháp để Reset về tầng 1');
          await setMode('farm', 'Reset Tháp'); await sl(1500);
          await thapReset(true);
          await setMode('tower', 'leo lại sau Reset'); return;
        }
      }
      // 7) Leo Tháp theo giờ (Luyện công tới giờ thapTu rồi Leo Tháp tới khi gục)
      if (A.thapRun && s.mode !== 'tower' && A.lastSetMode === 'tower' && !inDg) {
        A.thapRun = false; setDone('thap');
        if (csnSauPhase() !== 'thap') { log('[Tháp] Đã gục ở Tháp (kỷ lục tầng ' + ((s.rw && s.rw.stat && s.rw.stat.towerBest) | 0) + ') → về luyện công'); await goFarm('xong Leo Tháp'); return; }
      }
      if (thapWant() && s.mode !== 'tower') { A.thapRun = true; log('[Tháp] Tới ' + (cfg.thapTu | 0) + 'h → Leo Tháp'); await thapReset(); await setMode('tower', 'tới giờ Leo Tháp'); return; }
      // 7b) Sau CS nhanh chọn Leo Tháp: chỉ leo tháp tới khi đủ cấp CS, không chạy Nhiệm Vụ. Gục (game tự về Luyện Công) là vào lại tháp;
      //     giờ Boss / Lửa Trại vẫn đi (xử lý ở trên), xong quay lại tháp
      if (csnSauPhase() === 'thap' && !inDg && !ltOn && s.mode !== 'tower') {
        if (A.inTower && A.lastSetMode === 'tower') {   // auto đã vào được tháp mà giờ không còn ở tháp → bị gục
          A.inTower = false; A.csnThapGuc = (A.csnThapGuc | 0) + 1;
          log('[CS nhanh → Tháp] Gục ở tháp (lần ' + A.csnThapGuc + ', kỷ lục tầng ' + ((s.rw && s.rw.stat && s.rw.stat.towerBest) | 0) + ') → vào lại tháp');
        }
        if (now - (A.csnThapT || 0) >= 8e3) {
          A.csnThapT = now;
          if (await setMode('tower', 'CS nhanh xong → Leo Tháp')) A.csnThapFail = 0;
          else if ((A.csnThapFail = (A.csnThapFail | 0) + 1) >= 3) { A.csnThapFail = 0; A.csnThapT = now + 52e3; log('[CS nhanh → Tháp] 3 lần chưa vào được tháp → 1 phút sau thử lại'); }
        }
        return;
      }
      // 8) chế độ chính (đặt lúc mới bật auto; sau đó để game tự chuyển, vd Nhiệm Vụ xong thì về Luyện Công)
      if (!A.lastMainSet) { A.lastMainSet = now; await goMain('chế độ chính'); return; }
      // 9) đang Luyện Công mà đứng ở thành (sau Lửa Trại…) / sai bãi → về bãi
      var R2 = g('R');
      if (s.mode === 'farm' && deathGuard(now)) { A.farmT = now; await goFarm('bị hạ gục liên tục'); return; }
      if (R2 && R2.town) { if (!A.townT) A.townT = now; } else A.townT = 0;
      var townStuck = R2 && R2.town && !R2.autoReturnField && now - A.townT > 5e3;   // game tự quay lại bãi sau 3 s; quá 5 s vẫn ở thành mới ra tay
      if (s.mode === 'farm' && !ltOn && now - (A.farmT || 0) > 12e3 && R2 && !R2.dg && (townStuck || ((parseInt(cfg.farmMap, 10) !== -2 || A.downUntil > now || A.downFrom >= 0 || (zoneNow() >= 0 && !zoneOk(zoneNow()))) && farmTarget() >= 0 && zoneNow() !== farmTarget()))) {
        A.farmT = now; await goFarm(R2.town ? 'đang đứng ở thành' : 'về bãi đã chọn'); return;
      }
      // 10) chống kẹt: Luyện Công mà lâu không hạ được quái
      if (await stuckFix(s, R2, now)) return;
      st('Đang ' + ({ quest: 'làm Nhiệm Vụ', farm: 'luyện công', dg: 'đi phó bản', tower: 'leo tháp' }[s.mode] || s.mode));
    } catch (e) { log('[Auto] Lỗi: ' + (e && e.message || e)); }
    finally {
      try { if (!userBusy()) await uiRestore(ui0); } catch (eU) {}   // người chơi đang thao tác thì không đụng
      if (A.gen === gen) A.busy = false;   // nhịp cũ bị treo rồi chạy tiếp muộn thì không gỡ cờ của nhịp mới
    }
  }

  function tgTooHigh(b) {
    var zi = g('zoneIdx'), z = typeof zi === 'function' && b.zoneIdx ? zi(b.zoneIdx) : -1;
    if (z < 0 || zoneOk(z)) return false;
    var k = 'tg' + (b.roundId || b.spawnAt || b.name);
    if (A.tgSkipLog !== k) { A.tgSkipLog = k; log('[Boss TG] ' + (b.name || 'Boss') + ' ở ' + (b.zoneName || zoneName(z)) + ' (bãi cấp ' + (((g('ZONES') || [])[z] || {}).lo || '?') + '+) – nhân vật chưa đủ cấp vào bãi này, bỏ qua (vào là bị hạ liên tục)'); }
    return true;
  }
  // bị hạ gục liên tục ở bãi → game dừng tự quay lại bãi → xuống bãi thấp hơn 1 bậc trong 30 phút
  function deathGuard(now) {
    var R = g('R'); if (!R || !R.town || deathsIn(90e3) < 3 || now - (A.downT || 0) < 120e3) return false;
    var cur = zoneNow(), base = A.downUntil > now && A.downZone >= 0 ? Math.min(cur, A.downZone) : cur;
    var lower = Math.max(0, base - 1);
    if (!(A.downFrom >= 0)) { A.downFrom = cur; var s0 = S(); A.downAuto = s0 ? s0.autoMap !== false : null; }
    A.downT = now; A.downZone = lower; A.downUntil = now + 30 * 60e3;
    log('[Luyện công] Bị hạ gục ' + deathsIn(90e3) + ' lần liên tiếp ở ' + zoneName(cur) + ' (game đã dừng tự quay lại bãi) → xuống ' + zoneName(lower) + ' 30 phút');
    return true;
  }

  // ---------- Tự Đồ Sát (PK) người chơi khác cùng bản đồ – như bấm nút "PK" (#pkBtn) + Ctrl + chuột trái vào người chơi (tryStartKillPeer) ----------
  var PKS = { tryT: 0, tried: {}, lose: {}, loseN: {}, losses: [], pauseT: 0, seq: -1, lastOpp: '', lastOppName: '', matchT: 0 };
  function pkScanLogs(now) {   // game ghi "Bạn đã bị X hạ sát trong Đồ Sát và truyền tống về Ba Lăng Huyện" (thua thì về thẳng thành, không qua trọng thương)
    var R = g('R'); if (!R) return; var seq = R._logSeq | 0, logs = R.logs || [];
    if (PKS.seq < 0) { PKS.seq = seq; return; }
    var n = Math.min(40, Math.max(0, seq - PKS.seq)); PKS.seq = seq;
    for (var i = n - 1; i >= 0; i--) {
      var t = String(logs[i] && (logs[i].m || logs[i].t || logs[i].msg) || logs[i] || '').replace(/<[^>]*>/g, '');
      var m = t.match(/bị (.+?) hạ sát trong Đồ Sát/); if (!m) continue;
      var who = m[1].trim().toLowerCase(); PKS.loseN[who] = now; PKS.losses.push(now);
      PKS.losses = PKS.losses.filter(function (x) { return now - x < 10 * 60e3; });
      log('[PK] Thua ' + m[1].trim() + ' → 30 phút không đánh người này' + (PKS.losses.length >= 3 ? '; thua 3 lần trong 10 phút → tạm dừng PK 30 phút' : ''));
      if (PKS.losses.length >= 3) { PKS.pauseT = now; PKS.losses = []; }
    }
  }
  function pkSkipName(n) {
    n = String(n || '').trim().toLowerCase();
    return String(cfg.pkBoQua == null ? 'Age' : cfg.pkBoQua).split(/[,;\n]+/).map(function (x) { return x.trim().toLowerCase(); }).filter(Boolean).some(function (p) { return n.indexOf(p) === 0; });
  }
  function pkAfterDeath() {   // bị hạ ngay sau trận Đồ Sát → không đánh lại người đó 30 phút (đánh không lại)
    if (PKS.lastOpp && Date.now() - PKS.matchT < 20e3) { PKS.lose[PKS.lastOpp] = Date.now(); log('[PK] Thua ' + (PKS.lastOppName || 'người chơi') + ' → bỏ qua người này 30 phút'); }
    PKS.lastOpp = '';
  }
  async function pkTick(now) {
    var s = S(); if (!s) return false;
    pkScanLogs(now);
    if (now - PKS.pauseT < 30 * 60e3) return false;
    if ((s.lvl | 0) < 80 && rebOf(s) <= 0) return false;                       // game: cần cấp 80 hoặc đã CS mới được Đồ Sát
    var myReb = rebOf(s), myLv = s.lvl | 0;
    var near = g('getNearPlayers'), kill = g('tryStartKillPeer'); if (typeof near !== 'function' || typeof kill !== 'function') return false;
    var NETx = g('NET'); if (!NETx || !NETx.ws || NETx.ws.readyState !== 1) return false;
    var PTx = g('PT'), mates = {}; (PTx && PTx.pid && PTx.mems || []).forEach(function (m) { if (m) { mates[m.uid] = 1; mates[String(m.name || m.n || '').toLowerCase()] = 1; } });
    var list = []; try { list = near() || []; } catch (e) { list = []; }
    list = list.filter(function (p) {
      if (!p || !p.uid || mates[p.uid] || mates[String(p.name || '').toLowerCase()] || pkSkipName(p.name)) return false;
      if ((p.lvl | 0) < 80 && (p.reborn | 0) <= 0) return false;
      if (PKS.lose[p.uid] && now - PKS.lose[p.uid] < 30 * 60e3) return false;
      var ln = PKS.loseN[String(p.name || '').trim().toLowerCase()]; if (ln && now - ln < 30 * 60e3) return false;
      if (cfg.pkChiYeu !== false && ((p.reborn | 0) > myReb || ((p.reborn | 0) === myReb && (p.lvl | 0) > myLv))) return false;   // chỉ đánh người CS thấp hơn / cùng CS mà cấp không cao hơn
      if (PKS.tried[p.uid] && now - PKS.tried[p.uid] < 60e3) return false;
      return true;
    }).sort(function (a, b) { return ((a.reborn | 0) - (b.reborn | 0)) || ((a.lvl | 0) - (b.lvl | 0)); });   // yếu trước
    if (!list.length || now - PKS.tryT < 4e3) return false;
    if (s.pkMode !== 1) {                                                           // bật PK: Đồ Sát (nút trên màn hình)
      var pb = $('#pkBtn'); if (!pb || !vis(pb)) return false;
      pb.click(); await sl(400);
      if (S().pkMode !== 1) return false;
      log('[PK] Bật chế độ PK: Đồ Sát');
    }
    var t = list[0]; PKS.tryT = now; PKS.tried[t.uid] = now;
    var ok = false; try { ok = !!kill(t, true); } catch (e) { ok = false; }
    log('[PK] ' + (ok ? 'Đồ Sát ' : 'Không Đồ Sát được ') + (t.name || 'người chơi') + ' (cấp ' + (t.lvl | 0) + ((t.reborn | 0) ? ' · CS' + (t.reborn | 0) : '') + ')' + (ok ? '' : ' · ' + toastTxt()));
    return ok;
  }

  // ---------- Bị ngắt kết nối (đăng nhập nơi khác / máy chủ báo tốc độ bất thường …): tự đăng nhập lại, chờ lâu dần nếu bị ngắt liên tục ----------
  function kickReason() { var o = $('#vliKickOverlay'); var p = o && o.querySelector('p'); var h = o && o.querySelector('h3'); var t = txt(p) || txt(h) || 'tài khoản đăng nhập ở nơi khác'; return t.slice(0, 200); }
  function kickHist(now, add) {   // các lần tự đăng nhập lại trong 1 giờ qua (lưu qua lần tải lại trang)
    var a = []; try { a = JSON.parse(localStorage.getItem('vlhb_kickRe') || '[]') || []; } catch (e) {}
    a = a.filter(function (t) { return now - t < 3600e3; }); if (add) a.push(now);
    try { localStorage.setItem('vlhb_kickRe', JSON.stringify(a)); } catch (e) {}
    return a;
  }
  function kickDelay() { return 60e3; }   // luôn chờ 1 phút rồi đăng nhập lại (chủ acc: tự chơi máy khác thì đã tắt acc ở máy này)
  function fmtWait(ms) { return ms >= 60e3 ? Math.round(ms / 60e3) + ' phút' : Math.round(ms / 1e3) + ' giây'; }

  // ---------- Boss HK: tự bỏ khi đánh không kịp (boss riêng của nhân vật, 25 phút, hết giờ chưa hạ = không thưởng) ----------
  // lt = đang giờ Lửa Trại: đánh ~1 phút để đo, tính kịp hạ trong 10 phút thì đánh tiếp, không thì bỏ; quá 11 phút vẫn chưa hạ thì bỏ (đỡ mất giờ Lửa Trại)
  function hkGiveUp(b, now, lt) {
    if (cfg.hkBo === false) return '';
    var key = A.actKey || ('hk' + (b.spawnTime || b.name));
    if (!A.hkS || A.hkS.key !== key) A.hkS = { key: key, t0: now, smp: [], zeroT: 0 };
    var H = A.hkS, pct = b.max > 0 ? b.hp / b.max : 1;
    H.smp.push({ t: now, p: pct }); while (H.smp.length > 2 && now - H.smp[0].t > 150e3) H.smp.shift();
    var mins = Math.round((now - H.t0) / 60e3);
    var maxM = cfg.hkMaxPhut | 0;
    if (maxM > 0 && now - H.t0 > maxM * 60e3) return b.name + ' còn ' + Math.round(pct * 100) + '% sau ' + mins + ' phút (giới hạn ' + maxM + ' phút)';
    if (lt && now - H.t0 > 11 * 60e3) return b.name + ' còn ' + Math.round(pct * 100) + '% sau 11 phút (đang giờ Lửa Trại)';
    if (now - H.t0 < (lt ? 60e3 : 120e3)) return '';                        // đo 2 phút đầu (giờ Lửa Trại: 1 phút)
    if (now - (H.lastJudge || 0) < (lt ? 30e3 : 60e3)) return '';            // tính lại mỗi phút (giờ Lửa Trại: 30 giây)
    H.lastJudge = now;
    var o = H.smp[0], dt = now - o.t, d = o.p - pct;
    var dur = (g('GOLD_BOSS_DURATION') || 1500) * 1000;
    var expT = b.expireT || (b.spawnTime ? b.spawnTime + dur : 0), left = expT ? expT - now : 0;
    if (b.invulT > 0) return '';                                             // đang pha bất tử: không tính
    if (dt < (lt ? 45e3 : 60e3)) return '';
    if (d <= 0.001) {                                                       // không trừ được máu (hoặc boss hồi máu)
      if (lt) return b.name + ' còn ' + Math.round(pct * 100) + '%, 1 phút không trừ được máu (đang giờ Lửa Trại)';
      if (!H.zeroT) H.zeroT = now;
      return now - H.zeroT > 180e3 ? b.name + ' còn ' + Math.round(pct * 100) + '%, 3 phút không trừ được máu' : '';
    }
    H.zeroT = 0;
    var rate = d / dt;                                                      // phần máu / ms
    var extra = (!b.invul50Done && pct > 0.5 ? 0.12 : 0) + (!b.invul20Done && pct > 0.2 ? 0.12 : 0);   // pha bất tử + hồi máu ở 50% / 20%
    var need = (pct + extra) / rate + (extra > 0.13 ? 60e3 : extra > 0 ? 30e3 : 0);
    if (lt && (now - H.t0) + need > 10 * 60e3) return b.name + ' còn ' + Math.round(pct * 100) + '%, cần ~' + Math.ceil(need / 60e3) + ' phút nữa (quá 10 phút) – đang giờ Lửa Trại';
    if (left > 0 && need > left) return b.name + ' còn ' + Math.round(pct * 100) + '%, cần ~' + Math.ceil(need / 60e3) + ' phút nữa mới hạ được nhưng boss chỉ còn ' + Math.max(0, Math.floor(left / 60e3)) + ' phút';
    return '';
  }

  // ---------- chống kẹt ở bãi ----------
  async function stuckFix(s, R, now) {
    var k = s.totalKills | 0, H = g('H');
    var farming = cfg.chongKet && s.mode === 'farm' && !A.act && R && H && !R.town && !R.dg && !R.tower && !R.tower2 && !(R.deadT > 0);
    if (!farming || k !== A.stK || !A.stT) { A.stStep = 0; A.stK = k; A.stT = now; A.stX = H && H.x; A.stY = H && H.y; return false; }
    var idle = now - A.stT, moved = Math.hypot((H.x || 0) - (A.stX || 0), (H.y || 0) - (A.stY || 0));
    // quái quanh nhân vật (giống bản đồ nhỏ): còn sống, gần (< 700), cùng vùng đi được với nhân vật
    var en = (R.enemies || []).filter(function (e) { return e && e.hp > 0; });
    var O = g('OBS'), same = g('obsSameComp');
    var reach = (O && O.g && typeof same === 'function') ? en.filter(function (e) { return same(H.x, H.y, e.x, e.y); }).length : en.length;
    var near = en.filter(function (e) { return Math.hypot(e.x - H.x, e.y - H.y) < 700; }).length;
    var why = '';
    // (0.9.27, theo user 14/12) kẹt map thì bản đồ nhỏ không còn chấm đỏ của quái → phản ứng sau 15 giây (trước 20–45 giây)
    // đứng im 15 giây (không di chuyển, không hạ quái): 1) kiểm tra ô Tự đánh – tắt thì bật lại rồi theo dõi tiếp; 2) còn tự đánh mà vẫn đứng → đổi bãi 2 lần (lần 1 có thể còn lag)
    if (idle > 15e3 && moved < 40) {
      if (s.ctrl !== 'auto' && typeof g('setCtrl') === 'function') {
        A.stT = now; A.stX = H.x; A.stY = H.y;
        g('setCtrl')('auto'); log('[Chống kẹt] Đứng im ' + Math.round(idle / 1000) + ' giây, ô Tự đánh đang tắt → bật lại, theo dõi tiếp'); return true;
      }
      why = 'đứng im ' + Math.round(idle / 1000) + ' giây không di chuyển / không đánh (Tự đánh vẫn bật)';
    }
    else if (idle > 15e3 && en.length === 0) why = 'không có quái nào trên bãi (bản đồ nhỏ không có chấm đỏ)';
    else if (idle > 15e3 && reach === 0) why = 'nhân vật kẹt ở chỗ không đi tới quái được';
    else if (idle > 15e3 && near === 0) why = 'không có quái ở gần (bản đồ nhỏ không có chấm đỏ)';
    else if (idle > 45e3 && moved < 40) why = 'đứng yên không đánh';
    else if (idle > 120e3) why = '2 phút không hạ được quái';
    if (!why) return false;
    A.stT = now; A.stX = H.x; A.stY = H.y; A.stStep = (A.stStep | 0) + 1;
    log('[Chống kẹt] ' + why + ' (' + Math.round(idle / 1000) + ' giây không hạ quái · quái gần ' + near + ' · đi tới được ' + reach + '/' + en.length + ')');
    if (s.ctrl !== 'auto' && typeof g('setCtrl') === 'function') { g('setCtrl')('auto'); log('[Chống kẹt] Nhân vật đang điều khiển tay → bật lại Tự đánh'); return true; }
    if (A.stStep <= 2) return await stuckHop(why);
    if (stuckReload('Đổi bãi 2 lần vẫn đứng yên (game có thể bị đơ / lag)')) return true;
    return await stuckHop(why);
  }
  async function stuckHop(why) {   // đổi sang bãi khác 2 lần (lần 1 có thể còn lag, chưa hết kẹt) rồi về bãi cũ
    var cur = zoneNow(); if (cur < 0) return false;
    var other = zoneOk(cur - 1) ? cur - 1 : zoneOk(cur + 1) ? cur + 1 : -1;
    if (other < 0) return false;
    log('[Chống kẹt] ' + why + ' ở ' + zoneName(cur) + ' → đổi sang ' + zoneName(other) + ' 2 lần rồi quay lại');
    for (var k = 0; k < 2; k++) {
      if (!(await pickZone(other, true))) return k > 0;
      await sl(3000);
      await pickZone(cur, true); A.farmT = Date.now();
      await sl(3000);
    }
    var H = g('H'); A.stT = Date.now(); A.stX = H && H.x; A.stY = H && H.y;
    return true;
  }

  // (0.9.38, theo user 15/12) Luyện Công hoặc Nhiệm Vụ mà nhân vật đứng im, bản đồ không có quái nào:
  // lần 1: (Nhiệm Vụ thì đổi sang Luyện Công trước) về Quảng Trường Ba Lăng bằng nút của bảng Lửa Trại → quay lại bãi cũ / chế độ cũ
  // lần 2 trong 10 phút: tải lại trang (tối đa 1 lần / 20 phút), không thì về Ba Lăng lần nữa
  var MODE_TEN = { farm: 'Luyện Công', quest: 'Nhiệm Vụ', dg: 'Phó Bản', tower: 'Leo Tháp' };
  function stuckReload(why) {
    var now = Date.now(), last = 0; try { last = +sessionStorage.getItem('vlhb_stuckReload') || 0; } catch (e) {}
    if (now - last < 20 * 60e3) return false;
    try { sessionStorage.setItem('vlhb_stuckReload', String(now)); } catch (e) {}
    log('[Chống kẹt] ' + why + ' → tải lại trang game'); alertU('Chống kẹt', why + ', auto đã tải lại trang game.');
    setTimeout(function () { try { location.reload(); } catch (e) {} }, 1500);
    return true;
  }
  async function stuckAny(s, now, inDg, ltOn) {
    var R = g('R'), H = g('H'), k = (s && s.totalKills) | 0;
    var watch = !!(cfg.chongKet && s && R && H && !inDg && !ltOn && !A.act && (s.mode === 'farm' || s.mode === 'quest') &&
      !R.town && !R.dg && !R.tower && !R.tower2 && !(R.deadT > 0) && !userBusy());
    var en = watch ? (R.enemies || []).filter(function (e) { return e && e.hp > 0; }).length : 0;
    var moved = watch && A.saT ? Math.hypot((H.x || 0) - (A.saX || 0), (H.y || 0) - (A.saY || 0)) : 0;
    if (!watch || en > 0 || k !== A.saK || !A.saT || A.saMode !== s.mode || moved >= 40) {
      A.saK = k; A.saT = now; A.saX = H && H.x; A.saY = H && H.y; A.saMode = s && s.mode; return false;
    }
    var idle = now - A.saT;
    if (idle < (s.mode === 'quest' ? 20e3 : 15e3)) return false;
    if (now - (A.saFixT || 0) > 10 * 60e3) A.saStep = 0;
    A.saStep = (A.saStep | 0) + 1; A.saFixT = now;
    var m0 = s.mode, z0 = zoneNow();
    var why = 'Đứng im ' + Math.round(idle / 1000) + ' giây, bản đồ không có quái nào (' + MODE_TEN[m0] + (z0 >= 0 ? ' · ' + zoneName(z0) : '') + ')';
    log('[Chống kẹt] ' + why + ' – lần ' + A.saStep + ' trong 10 phút');
    if (A.saStep >= 2 && stuckReload('Về Ba Lăng rồi quay lại vẫn đứng im')) return true;
    if (A.saStep >= 3) alertU('Chống kẹt', 'Nhân vật vẫn đứng im sau khi về Ba Lăng và tải lại trang, auto thử lại lần nữa.');
    await stuckBaLang(m0, z0);
    var H2 = g('H'); A.saT = Date.now(); A.saX = H2 && H2.x; A.saY = H2 && H2.y; A.saK = ((S() || {}).totalKills) | 0; A.saMode = (S() || {}).mode;
    return true;
  }
  async function stuckBaLang(m0, z0) {
    if (m0 !== 'farm') await setMode('farm', 'chống kẹt: đổi chế độ trước khi về Ba Lăng');
    var ok = false;
    if (await openAct('Lửa Trại')) { var lb = $('#bLuaTraiGo'); if (lb && vis(lb) && !lb.disabled) { lb.click(); await sl(1500); ok = true; } }
    await closeModal();
    if (ok) {
      await sl(3000);
      var Rt = g('R');
      log('[Chống kẹt] ' + (Rt && Rt.town ? 'Đã về Quảng Trường Ba Lăng' : 'Đã bấm về Ba Lăng (chưa thấy đứng ở thành)') + ' → quay lại ' + (m0 === 'farm' ? 'bãi ' + zoneName(z0) : 'chế độ ' + MODE_TEN[m0]));
    } else log('[Chống kẹt] Không bấm được nút "Tới Quảng Trường" trong bảng Lửa Trại → ' + (m0 === 'farm' ? 'đổi bãi rồi quay lại' : 'đổi chế độ rồi quay lại'));
    if (m0 === 'farm') {
      if (!ok) { if (await stuckHop('không có quái')) return true; }
      if (z0 >= 0 && await pickZone(z0, true)) log('[Chống kẹt] Đã quay lại bãi ' + zoneName(z0));
      else await goFarm('chống kẹt: quay lại bãi');
      A.farmT = Date.now();
    } else {
      if (!ok) { await goFarm('chống kẹt: đổi chế độ'); await sl(3000); }
      if (await setMode(m0, 'chống kẹt: quay lại chế độ cũ')) log('[Chống kẹt] Đã quay lại chế độ ' + MODE_TEN[m0]);
      else log('[Chống kẹt] Chưa đổi lại được chế độ ' + MODE_TEN[m0] + ', nhịp sau thử tiếp');
    }
    return true;
  }

  // ---------- số liệu cho bảng Tổng quan ----------
  var teleT = 0;
  function tele() {
    if (Date.now() - teleT < 4000) return; teleT = Date.now();
    var s = S(), R = g('R'), N = g('NET'); if (!s) return;
    var dt = s.dt || {}, dtF = dt.day === vnDay();
    var x = { ten: s.name, phai: phaiTen(s.fac), lvl: s.lvl, cs: (s.rw && s.rw.stat && s.rw.stat.reborn) | 0, mode: s.mode, act: A.act, gold: s.gold, knb: s.knb,
      dtToday: dtF ? dt.today | 0 : 0, dtMax: 40 + (dtF ? dt.extra | 0 : 0), ldt: (s.mats && s.mats.misc && s.mats.misc.ldt) | 0,
      pbCon: pbLeft(), towerBest: s.rw && s.rw.stat && s.rw.stat.towerBest, luaTrai: A.act === 'luaTrai', bossHk: A.act === 'bossHk', bossTg: A.act === 'bossTg', tongKim: A.act === 'tongKim',
      bai: (R && R.town) ? 'Thành' : (R && (R.tower || R.tower2)) ? 'Tháp' : (R && R.dg) ? 'Phó bản' : zoneName(zoneNow()), zi: zoneNow(), kills: s.totalKills | 0,
      gbNext: (s.gbState && s.gbState.active && s.gbState.active.hp > 0) ? 0 : ((s.gbState && s.gbState.nextT) || -1),
      tgNext: (s.wb16 && typeof s.wb16.nextT === 'number' && s.wb16.nextT > Date.now()) ? s.wb16.nextT : -1,
      tgOn: bossTgActive() ? 1 : 0, tgSeen: tgSeen(),
      party: partyInfo(), lk: done('lk'), dd: done('dd'), ts: done('ts'), bt: done('bt'), csNeed: csReqLv((s.rw && s.rw.stat && s.rw.stat.reborn) | 0) };
    var gb = s.gbState && s.gbState.active;
    var d = { x: x, actionStatus: A.status, online: !!(N && N.wsConnected), life: R && Math.round(R.life),
      // cho app Android (dải trạng thái)
      bossHoangKim: gb && gb.hp > 0 ? gb.name + ' ' + Math.round(100 * gb.hp / gb.max) + '%' : 'Chưa xuất hiện',
      daTauQuest: 'Dã Tẩu ' + x.dtToday + '/' + x.dtMax + ' · LĐT ' + x.ldt + ' · PB còn ' + x.pbCon,
      knbSummary: knbTxt(s.knb) + ' · ' + vanTxt(s.gold) };
    try { B.onLiveTelemetry && B.onLiveTelemetry(TAB, JSON.stringify(d)); } catch (e) {}
  }

  window.__vlhbTimer = setInterval(function () { tick(); }, 3000);
  setTimeout(tick, 1500);
  window.__vlmAuto = { ver: VER, setCfg: function (c) { setCfg(c); if (!cfg.on) A.lastMainSet = 0; }, cfgNow: function () { return cfg; }, tick: tick, uiReset: function () {}, state: function () { return { act: A.act, status: A.status, pbLeft: pbLeft() }; } };
  log('[Auto] Đã nạp Auto Hùng Bá ' + VER);
  return 'ok';
})();
