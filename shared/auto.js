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
    autoCs: false,                          // tự Chuyển Sinh khi đủ cấp
    partyRole: 'OFF', partyLeader: '', partyInvite: '',
    uyThac: false, uyThacTu: 23, uyThacDen: 7,
    dtBoGold: true, dtGoldMax: 10, dtDoiLdt: true,   // Dã Tẩu: đổi nhiệm vụ 'Nộp … lượng' đắt hơn dtGoldMax vạn (ưu tiên 1 Lệnh Bài, hết thì 10 vạn; luôn giữ chuỗi)   // tự Ủy Thác từ giờ uyThacTu tới giờ uyThacDen (giờ VN, tối đa 12 giờ/ngày theo luật game); hết giờ tự vào lại game nhận thưởng   // tổ đội: OFF | LEADER (mời partyInvite) | MEMBER (đồng ý lời mời của partyLeader)
    farmMap: -2,                            // bãi Luyện Công: -2 = giữ bãi đang chọn trong game, -1 = theo cấp (bãi tốt nhất), 0..21 = bãi cố định (ZONES của game)
    thapTu: 0,                              // Luyện công tới giờ này (giờ VN) rồi Leo Tháp tới khi gục; 0 = tắt
    chongKet: true,
    bossNoRide: true,
    hkBo: true,                             // Boss HK đánh không kịp hạ trước khi boss biến mất (25 phút) → bỏ, về luyện công
    csNhanh: false,                         // CS nhanh: sau Chuyển Sinh (cấp thấp) vào Phó bản cao nhất, đánh tới ải cuối thì ra (chưa vượt = không mất lượt), vào lại – tới cấp csNhanhLv thì về chế độ chính
    csNhanhLv: 90,
    tuCongDiem: false,                      // bật "Tự cộng điểm tiềm năng và võ công" (Trợ Thủ của game)
    hkMaxPhut: 0,                           // đánh Boss HK tối đa N phút (0 = không giới hạn)                       // tạm tắt "Tự lên ngựa khi di chuyển" của game lúc đánh Boss HK / Boss TG / Boss tuần / Tông Sư                         // chống kẹt: đứng ở bãi lâu không hạ được quái → bật lại Tự đánh / đổi bãi rồi quay lại / tải lại trang
    pauseSec: 90                            // người dùng vừa bấm trong game -> tạm dừng thao tác giao diện
  };
  var cfg = {};
  function setCfg(c) { cfg = Object.assign({}, DEF, c || {}); }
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
    b.click(); await sl(1500); A.lastSetMode = m;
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
  async function goMain(why) {
    if (thapWant()) { A.thapRun = true; return setMode('tower', 'tới giờ Leo Tháp'); }
    if (cfg.main === 'farm') return goFarm(why);
    return setMode(cfg.main, why);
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
  function bossHkActive() { var s = S(), gb = s && s.gbState && s.gbState.active; return gb && gb.hp > 0 ? gb : null; }
  function bossTgActive() { var s = S(), a = s && s.wb16 && s.wb16.active; return a && !(a.hp <= 0) && !a.dead ? a : null; }
  // ---------- Tắt "Tự lên ngựa khi di chuyển" lúc đánh Boss (game cứ lên/xuống ngựa liên tục cạnh boss → trễ chiêu) ----------
  var BOSS_ACTS = { bossHk: 1, bossTg: 1, bossTuan: 1, tongSu: 1 };
  function rideKey() { var s = S(); return 'vlhb_rideOff_' + (s ? s.name : ''); }
  async function rideSet(on) {
    var c = $('#tRide'), opened = false;
    if (!c) { var b = $('#u20tt'); if (!b) return false; b.click(); await sl(700); opened = true; c = $('#tRide'); }
    if (!c) return false;
    if (c.checked !== on) { c.click(); await sl(200); }
    if (opened) { var b2 = $('#u20tt'); if (b2) { b2.click(); await sl(300); } }
    var s = S(); return !!s && (s.autoRide !== false) === on;
  }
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
    var c = $(id), opened = false;
    if (!c) { var b = $('#u20tt'); if (!b) return false; b.click(); await sl(700); opened = true; c = $(id); }
    var tabs = [], back = null;
    if (!c || !vis(c)) {                                   // Trợ Thủ chia tab (Cơ bản / Kỹ năng / Nhặt đồ / Khác): tìm tab chứa ô này
      var box = $('#t-more');
      tabs = box ? Array.prototype.filter.call(box.querySelectorAll('*'), function (x) { return !x.children.length && !x.id && /^(Cơ bản|Kỹ năng|Nhặt đồ|Khác)$/.test(txt(x)); }) : [];
      back = tabs.filter(function (x) { return /\bon\b/.test(x.className); })[0] || tabs[0];
      for (var i = 0; i < tabs.length && !(c && vis(c)); i++) { tabs[i].click(); await sl(350); c = $(id); }
    }
    if (!c) { if (back) { back.click(); await sl(200); } if (opened) { var b0 = $('#u20tt'); if (b0) { b0.click(); await sl(300); } } return false; }
    if (c.checked !== on) { c.click(); await sl(200); }
    if (back) { back.click(); await sl(200); }
    if (opened) { var b2 = $('#u20tt'); if (b2) { b2.click(); await sl(300); } }
    return c.checked === on;
  }
  async function ptsSync() {
    var s = S(); if (!cfg.tuCongDiem || !s || s.autoPts === true) return;
    if (Date.now() - (A.ptsT || 0) < 60e3) return; A.ptsT = Date.now();
    if (await ttSet('#tPts', true)) log('[Điểm] Bật "Tự cộng điểm tiềm năng và võ công" của game (cộng mỗi lần lên cấp)');
  }

  // ---------- CS nhanh: Phó bản cao nhất, tới ải cuối thì ra (game chỉ trừ lượt khi vượt qua) rồi vào lại ----------
  var CSN = { fails: {}, id: '', selfOut: false, outBusy: false, enterFail: 0, n: 0, lv0: 0 };
  function rebOf(s) { return (s && s.rw && s.rw.stat && s.rw.stat.reborn) | 0; }
  function csnLv() { var v = cfg.csNhanhLv | 0; return v < 10 ? 90 : v; }
  function csnOn() { var s = S(); return !!(cfg.csNhanh && s && rebOf(s) > 0 && (s.lvl | 0) < csnLv() && Date.now() > (A.csnPauseUntil || 0)); }
  function dgName(id) { var L = g('DUNGEONS') || [], d = L.filter(function (x) { return x.id === id; })[0]; return d ? d.n : id; }
  function csnPick() {
    var s = S(), now = Date.now(), reb = rebOf(s);
    var list = DG.filter(function (d) { return reb > 0 || (s.lvl | 0) >= d[1]; }).map(function (d) { return d[0]; });
    for (var i = list.length - 1; i >= 0; i--) {
      var f = (CSN.fails[list[i]] || []).filter(function (t) { return now - t < 15 * 60e3; }); CSN.fails[list[i]] = f;
      if (f.length < 3) return list[i];
    }
    return list[0] || 'dvc';
  }
  async function dgOut() {
    if (!(await openAct('Phó bản'))) { await closeModal(); return false; }
    var b = $('#dgOut'); if (b && vis(b)) { b.click(); await sl(800); }
    await closeModal(); var R = g('R'); return !(R && R.dg);
  }
  async function csnEnter() {
    var id = csnPick();
    await setMode('farm', 'CS nhanh');
    if (!(await openAct('Phó bản'))) { await closeModal(); return false; }
    var b = $('#mBody [data-dg="' + id + '"]');
    var ok = false;
    if (b && vis(b) && !b.disabled) { b.click(); await sl(1800); var R = g('R'); ok = !!(R && R.dg && R.dg.id === id); }
    await closeModal();
    if (ok) {
      var s = S(); CSN.id = id; CSN.n++; CSN.enterFail = 0; if (!CSN.lv0) CSN.lv0 = s.lvl | 0;
      log('[CS nhanh] Lượt ' + CSN.n + ': vào ' + dgName(id) + ' (cấp ' + (s.lvl | 0) + ', đánh tới ải cuối thì ra – chưa vượt nên không mất lượt)');
    } else {
      (CSN.fails[id] = CSN.fails[id] || []).push(Date.now()); CSN.enterFail++;
      log('[CS nhanh] Không vào được ' + dgName(id) + (b ? ' (nút: ' + txt(b).slice(0, 30) + ')' : ' (không thấy nút)'));
    }
    return ok;
  }
  // gọi mỗi 0,4 s: tới ải cuối là ra ngay (trước khi kịp hạ trùm cuối)
  function csnWatch() {
    try {
      if (A.act !== 'csn' || CSN.outBusy) return;
      var R = g('R'), d = R && R.dg; if (!d || d.kind !== 'dg' || !d.d) return;
      var rooms = d.d.rooms | 0; if (!rooms || (d.room | 0) < rooms) return;
      CSN.outBusy = true; CSN.selfOut = true;
      var s = S(); log('[CS nhanh] Tới ải ' + d.room + '/' + rooms + ' → ra (cấp ' + (s.lvl | 0) + '), vào lại');
      dgOut().then(function () { CSN.outBusy = false; }, function () { CSN.outBusy = false; });
    } catch (e) { CSN.outBusy = false; }
  }
  function startAct(k, ms) { A.act = k; A.actT = Date.now(); A.actMax = ms || 0; }
  async function endAct(why) {
    var k = A.act; A.act = ''; A.actKey = '';
    log('[Auto] Xong ' + k + (why ? ' (' + why + ')' : '') + ' → về chế độ chính');
    A.stT = Date.now(); A.stStep = 0;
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
      if (CSW.busy || !cfg.on || !cfg.autoCs || !inGame() || utStandby() || vis($('#vliKickOverlay'))) return;
      var s = S(), reb = (s.rw && s.rw.stat && s.rw.stat.reborn) | 0, need = csReqLv(reb);
      if ((s.lvl | 0) < need) return;
      var R = g('R'); if (R && (R.dg || R.deadT > 0)) return;          // đang trong lượt Phó bản / trọng thương: đợi xong
      var fn = g('doReborn'); if (typeof fn !== 'function') return;     // game không có hàm → để nhịp 5 s bấm giao diện
      if (Date.now() - CSW.tryT < 20e3) return;
      CSW.tryT = Date.now(); CSW.busy = true;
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
    if (typeof g('doReborn') === 'function' && Date.now() - CSW.tryT < 90e3) return false;   // bộ canh 1 giây đang lo Chuyển Sinh
    if (Date.now() - A.csT < 60e3) return false;
    A.csT = Date.now();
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
  var PHAI = { shaolin: 'Thiếu Lâm', tianwang: 'Thiên Vương', tangmen: 'Đường Môn', wudu: 'Ngũ Độc', emei: 'Nga My', cuiyan: 'Thúy Yên', gaibang: 'Cái Bang', tianren: 'Thiên Nhẫn', wudang: 'Võ Đang', kunlun: 'Côn Lôn' };
  function phaiTen(f) { return PHAI[f] || f || ''; }
  var stT = 0;
  function postSt() {
    if (Date.now() - stT < 2000) return; stT = Date.now();
    var st;
    if (vis($('#vliKickOverlay'))) st = { o: 'kicked' };
    else if (vis($('#agPass'))) st = { o: 'dangnhap' };
    else if (vis($('#csGo'))) st = { o: 'menu' };
    else if (inGame()) {
      var s = S(), dt = s.dt || {}, dtF = dt.day === vnDay();
      st = { o: 'game', ten: s.name, phaiTen: phaiTen(s.fac), cap: s.lvl | 0, cs: (s.rw && s.rw.stat && s.rw.stat.reborn) | 0, dt: [dtF ? dt.today | 0 : 0, 40 + (dtF ? dt.extra | 0 : 0)] };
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
    try { B.onLiveTelemetry && B.onLiveTelemetry(TAB, JSON.stringify({ x: { uyThac: true, ten: s.name, lvl: s.lvl, phai: s.fac, cs: (s.rw && s.rw.stat && s.rw.stat.reborn) | 0 }, actionStatus: 'Đang Ủy Thác' + (cfg.uyThac ? ' (tới ' + (cfg.uyThacDen | 0) + 'h)' : '') })); } catch (e) {}
    try { window.postMessage({ vlm: 'st', st: { o: 'uythac', ten: s.name } }, '*'); } catch (e) {}
  }

  // ---------- Dã Tẩu: bỏ nhiệm vụ nộp nhiều tiền vạn ----------
  // Game (khi bật "Tự trả / nhận") tự nộp tiền < 1 giây sau khi đủ tiền → canh riêng mỗi 0,4 giây.
  // Đổi bằng hàm của nút "Đổi (1 LB)" (dtSwap: chỉ dùng khi còn Lệnh Bài, giữ chuỗi) hoặc nút "Đổi NV (10 vạn)" (dtSwapGold, giữ chuỗi). Không dùng "Hủy" (mất chuỗi).
  var DTW = { t: 0, warnT: 0, inSwap: false, hist: [] };
  function dtGoldCheck(fromHook) {
    try {
      if (DTW.inSwap || !cfg.on || !cfg.dtBoGold || !inGame() || utStandby() || vis($('#vliKickOverlay'))) return;
      if (!fromHook && Date.now() - DTW.t < 1500) return;
      var s = S(), dt = s.dt, task = dt && dt.task; if (!task || task.t !== 'gold') return;
      var lim = Math.max(0, +cfg.dtGoldMax || 0) * 10000, cost = +task.cost || 0;
      if (cost <= lim) return;
      var R = g('R'); if (R && (R.tkBattle || R.ctcBattle || R.dautruong || R.tyvo || R.pvpMatch || R.soloMatch)) return;
      var now = Date.now(); DTW.hist = DTW.hist.filter(function (t) { return now - t < 60e3; });
      if (DTW.hist.length >= 15) return;   // phòng lặp: tối đa 15 lần đổi / phút
      var ldt = (s.mats && s.mats.misc && s.mats.misc.ldt) | 0, swapL = g('dtSwap'), swapG = g('dtSwapGold'), SWAP_GOLD = g('DT_SWAP_GOLD') || 100000;
      DTW.t = now;
      var vanStr = (Math.round(cost / 1000) / 10).toLocaleString('vi-VN') + ' vạn', ok = false, how = '';
      DTW.inSwap = true;
      try {
        if (cfg.dtDoiLdt !== false && ldt > 0 && typeof swapL === 'function') { ok = !!swapL(); how = '1 Lệnh Bài (còn ' + (ldt - 1) + ')'; }
        else if (typeof swapG === 'function' && cost > SWAP_GOLD && (s.gold || 0) >= SWAP_GOLD) { ok = !!swapG(); how = '10 vạn lượng'; }
      } finally { DTW.inSwap = false; }
      if (ok) { DTW.hist.push(now); log('[Dã Tẩu] Bỏ nhiệm vụ nộp ' + vanStr + ' → đổi bằng ' + how + ', giữ chuỗi'); dtGoldCheck(true); return; }   // nhiệm vụ mới lại là nộp tiền đắt → đổi tiếp ngay (tối đa 15 lần/phút)
      if (now - DTW.warnT > 30 * 60e3) { DTW.warnT = now; log('[Dã Tẩu] Nhiệm vụ nộp ' + vanStr + ' nhưng không đổi được (hết Lệnh Bài' + (cfg.dtDoiLdt === false ? ' / tắt dùng Lệnh Bài' : '') + ' và không đủ 10 vạn) – auto không hủy để giữ chuỗi'); }
    } catch (e) { DTW.inSwap = false; }
  }
  // Gắn ngay sau hàm giao nhiệm vụ mới của game (dtNew): nhiệm vụ nộp tiền đắt bị đổi trước khi game kịp tự nộp
  function dtHook() {
    try {
      var f = g('dtNew'); if (typeof f !== 'function' || f.__vlhb) return;
      var orig = f, h = function () { var r = orig.apply(this, arguments); if (!DTW.inSwap) dtGoldCheck(true); return r; };
      h.__vlhb = true; h.__orig = orig;
      window.dtNew = h;
    } catch (e) {}
  }
  // ---------- theo dõi tiền (chỉ đọc S.gold + R.logs, không đụng gì) ----------
  var GW = { g: -1, seq: -1, acc: 0, accT: 0, recent: [], sum: {}, inc: 0, sumT: 0 };
  function gwStrip(s) { return String(s || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim(); }
  function gwVan(n) { return (Math.round(n / 1e3) / 10).toLocaleString('vi-VN') + ' vạn'; }
  function gwCat(t) {
    if (/hút/i.test(t)) return 'Hút phôi';
    if (/Dã Tẩu|nộp|Đổi nhiệm vụ/i.test(t)) return 'Dã Tẩu';
    if (/sửa|độ bền/i.test(t)) return 'Sửa đồ';
    if (/hợp|Huyền Tinh/i.test(t)) return 'Hợp Huyền Tinh';
    if (/cường hóa|cường hoá|khảm|ép|ghép|nâng cấp|luyện|tẩy|thức tỉnh|đúc/i.test(t)) return 'Cường hóa / ép đồ';
    if (/gửi|kho|rương bang|quỹ/i.test(t)) return 'Gửi kho / bang';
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
        var rel = msgs.filter(function (m) { return /lượng|vạn|mua|hút|hợp|sửa|bền|cường|khảm|ép|ghép|nâng|đổi|nộp|Dã Tẩu|gửi|tháp/i.test(m); });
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
    if (A.busy) return; A.busy = true;
    try {
      if (vis($('#vliKickOverlay')) || (g('NET') || {}).kicked) {
        if (!A.kicked) { A.kicked = Date.now(); A.act = ''; log('[Auto] Tài khoản vừa đăng nhập ở nơi khác – auto dừng, không tự đăng nhập lại'); alertU('Bị đăng nhập nơi khác', 'Acc đã đăng nhập ở thiết bị khác, auto tạm dừng. Bấm Tải lại trong game để chơi tiếp ở đây.'); }
        try { B.onLiveTelemetry && B.onLiveTelemetry(TAB, JSON.stringify({ x: { kicked: true }, actionStatus: 'Bị đăng nhập ở nơi khác' })); } catch (e) {}
        return;
      }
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
      if (R && R.deadT > 0) { st('Nhân vật đang trọng thương – chờ'); return; }
      var now = Date.now();

      var busyMode = s.mode === 'dg' || s.mode === 'tower';
      var inDg = !!(R && R.dg);                  // đang ở trong 1 phó bản / tầng tháp: không ngắt giữa chừng
      var gbA = cfg.bossHk ? bossHkActive() : null;
      var tgA = cfg.bossTg ? bossTgActive() : null;
      // Lửa Trại: suốt 30 phút, hễ không đứng ở Quảng Trường (vừa vào lại game / tải lại trang / bị kéo đi) là quay lại
      var ltWant = cfg.luaTrai && luaTraiOn() && A.act !== 'luaTrai';
      var ltOn = cfg.luaTrai && luaTraiOn();
      function hkNew() { return gbA && A.hkKey !== 'hk' + (gbA.spawnTime || gbA.expireT || gbA.name); }

      // Ủy Thác theo giờ (đợi xong tầng phó bản / tháp)
      if (cfg.uyThac && utInWin() && !done(utKey()) && !inDg && !userBusy() && !ltOn && !hkNew() && A.act !== 'bossHk') { await utStart(); return; }

      // Chuyển Sinh ưu tiên: đủ cấp là làm ngay (kể cả đang Lửa Trại / đánh boss), chỉ đợi khi đang ở trong phó bản / tầng tháp hoặc bạn đang thao tác
      if (cfg.autoCs && !inDg && !userBusy() && csReady()) { if (await taskCs()) return; }

      // việc đang làm
      try { await rideSync(); } catch (eR) {}
      try { await ptsSync(); } catch (eP) {}
      if (A.act) {
        if (A.act === 'bossHk') {
          if (!gbA) { A.hkKey = A.actKey; if (ltOn) { A.act = ''; A.ltBack = true; log('[Boss HK] Boss đã bị hạ → quay lại Lửa Trại'); } else { await endAct('Boss Hoàng Kim đã bị hạ / hết giờ'); return; } }
          else {
            var H = g('H'); if (H && Math.hypot(H.x - gbA.x, H.y - gbA.y) > 900 && now - A.actT > 10e3 && !userBusy()) { A.actT = now; var Rh = g('R'); log('[Boss HK] ' + (Rh && Rh.town && deathsIn(120e3) ? 'Bị hạ về thành' : 'Đang ở xa boss') + ' → dịch chuyển lại tới ' + gbA.name); await openAct('Boss Hoàng Kim'); var tb = $('#bGbTele'); if (tb) tb.click(); await sl(1200); await closeModal(); }
            var hkWhy = hkGiveUp(gbA, now);
            if (hkWhy) {
              A.hkKey = A.actKey; log('[Boss HK] ' + hkWhy + ' → bỏ boss, về luyện công');
              if (ltOn) { A.act = ''; A.ltBack = true; } else { await endAct('bỏ Boss Hoàng Kim (đánh không kịp)'); return; }
            } else { st('Đang đánh Boss Hoàng Kim ' + gbA.name + ' (' + Math.round(100 * gbA.hp / gbA.max) + '%)'); return; }
          }
        } else if (A.act === 'bossTg') {
          var Rb = g('R');
          if (tgA && Rb && Rb.town && now - A.actT > 20e3 && deathsIn(120e3) >= 2) {
            A.tgKey = A.actKey; A.tgDie = A.actKey; log('[Boss TG] Bị hạ gục liên tục ở ' + (tgA.zoneName || 'bãi boss') + ' – boss quá mạnh, bỏ qua lượt này');
            if (ltOn) { A.act = ''; A.ltBack = true; } else { await endAct('bỏ Boss Thế Giới'); return; }
          } else if (tgA && Rb && Rb.town && now - A.actT > 8e3 && now - (A.tgTpT || 0) > 12e3 && !userBusy()) {
            A.tgTpT = now; log('[Boss TG] Bị hạ về thành → quay lại đánh ' + (tgA.name || 'Boss Thế Giới'));
            if (await openAct('Boss Thế Giới')) { var tp = $('#wb16Tp'); if (vis(tp) && !tp.disabled) { tp.click(); await sl(1500); } }
            await closeModal(); return;
          } else if (!tgA || now - A.actT > 30 * 60e3) { A.tgKey = A.actKey; if (ltOn) { A.act = ''; A.ltBack = true; } else { await endAct('Boss Thế Giới đã bị hạ'); return; } }
          else if (hkNew()) { A.act = ''; log('[Boss TG] Boss Hoàng Kim xuất hiện → bỏ Boss Thế Giới'); }   // Boss HK ưu tiên hơn
          else if (ltWant) { A.act = ''; A.tgKey = A.actKey; log('[Boss TG] Tới giờ Lửa Trại → bỏ Boss Thế Giới'); }
          else { st('Đang đánh Boss Thế Giới ' + (tgA.name || tgA.bossName || '')); return; }
        } else if (A.act === 'luaTrai') {
          if (!ltOn) { A.ltBack = false; await endAct('hết giờ Lửa Trại'); return; }
          if (!hkNew()) { st('Đang ở Lửa Trại'); return; }
          A.act = ''; log('[Lửa Trại] Boss Hoàng Kim xuất hiện → đi đánh rồi quay lại');
        } else if (A.act === 'pb') {
          var Rp = g('R');
          if (inDg) A.pbIdleT = 0; else if (!A.pbIdleT) A.pbIdleT = now;
          if (pbLeft() <= 0 || s.mode !== 'dg' || (!inDg && Rp && Rp.town && now - A.pbIdleT > 15e3)) {
            var sk = Object.keys((Rp && Rp.dgSkip) || {});
            setDone('pb'); A.pbIdleT = 0;
            await endAct(sk.length ? 'các Phó bản còn lại đánh thua (' + sk.join(', ') + ') – không mất lượt, dừng Phó bản hôm nay' : 'hết lượt phó bản'); return;
          }
          if (ltWant || hkNew()) { A.act = ''; log('[Phó bản] Dừng ' + (inDg ? 'ngay (bỏ lượt đang đánh)' : 'giữa 2 lượt') + ' để ưu tiên ' + (hkNew() ? 'Boss Hoàng Kim' : 'Lửa Trại') + ', làm tiếp sau'); }
          else { st('Đang đi phó bản (còn ' + pbLeft() + ' lượt)'); return; }
        } else if (A.act === 'csn') {
          if (CSN.outBusy) { st('CS nhanh: đang ra khỏi phó bản'); return; }
          if (!csnOn()) {
            if (inDg) await dgOut();
            var sv = S(); log('[CS nhanh] Xong: ' + CSN.n + ' lượt, cấp ' + CSN.lv0 + ' → ' + (sv.lvl | 0)); CSN.n = 0; CSN.lv0 = 0;
            await endAct('đạt cấp ' + csnLv()); return;
          }
          if (hkNew() || ltWant) { if (inDg) await dgOut(); A.act = ''; log('[CS nhanh] Tạm dừng để ưu tiên ' + (hkNew() ? 'Boss Hoàng Kim' : 'Lửa Trại') + ', xong quay lại'); }
          else if (inDg) { var dd = g('R').dg; st('CS nhanh: ' + dgName(dd.id) + ' ải ' + dd.room + '/' + ((dd.d && dd.d.rooms) || '?')); return; }
          else {
            if (!CSN.selfOut) { (CSN.fails[CSN.id] = CSN.fails[CSN.id] || []).push(now); log('[CS nhanh] Bị hạ / hết giờ ở ' + dgName(CSN.id) + ' (không mất lượt) → vào lại' + ((CSN.fails[CSN.id] || []).length >= 3 ? ', thua 3 lần trong 15 phút nên xuống phó bản thấp hơn' : '')); }
            CSN.selfOut = false;
            if (userBusy()) { st('Bạn đang thao tác – auto tạm chờ'); return; }
            if (!(await csnEnter()) && CSN.enterFail >= 3) { A.csnPauseUntil = now + 10 * 60e3; CSN.enterFail = 0; await endAct('CS nhanh: 3 lần không vào được phó bản, thử lại sau 10 phút'); }
            return;
          }
        } else if (A.act === 'bossTuan' || A.act === 'tongSu') {
          if (hkNew() || ltWant) { log('[Auto] ' + (hkNew() ? 'Boss Hoàng Kim xuất hiện' : 'Tới giờ Lửa Trại') + ' → bỏ ' + (A.act === 'bossTuan' ? 'Boss tuần' : 'Tông Sư')); A.act = ''; }
          else if (now - A.actT > A.actMax) { await endAct(A.act === 'bossTuan' ? 'xong Boss tuần' : 'xong Tông Sư'); return; }
          else { st('Đang đánh ' + (A.act === 'bossTuan' ? 'Boss tuần' : 'Tông Sư')); return; }
        }
      }
      if (userBusy()) { st('Bạn đang thao tác – auto tạm chờ'); return; }
      var canLeave = !(busyMode && inDg);       // trong phó bản / tầng tháp đang đánh thì đợi xong tầng

      // 1) Boss Hoàng Kim (mỗi 30 phút, tồn tại 25 phút) – ưu tiên cao nhất, kể cả đang Lửa Trại
      if (hkNew()) {                                   // ưu tiên 1: bỏ hết (cả lượt Phó bản / tầng Tháp đang đánh)
        A.actKey = 'hk' + (gbA.spawnTime || gbA.expireT || gbA.name); A.hkKey = A.actKey;
        await setMode('farm', 'Boss Hoàng Kim');
        if (await openAct('Boss Hoàng Kim')) { var tb2 = $('#bGbTele'); if (tb2) { tb2.click(); await sl(1500); } else log('[Boss HK] Không thấy nút Dịch Chuyển'); }
        await closeModal(); startAct('bossHk');
        log('[Boss HK] Dịch chuyển tới ' + gbA.name + (gbA.spawnName ? ' tại ' + gbA.spawnName : '')); return;
      }
      // 2) Lửa Trại (00, 03, 06 … 21 giờ, 30 phút)
      if (ltWant) {                                    // ưu tiên 2: bỏ hết
        if (Date.now() - (A.ltTryT || 0) < 45e3) { st('Chờ quay lại Lửa Trại'); return; }   // đang giờ Lửa Trại: không làm việc khác
        A.ltBack = false; A.ltTryT = Date.now();
        await setMode('farm', 'Lửa Trại');
        if (await openAct('Lửa Trại')) { var lb = $('#bLuaTraiGo'); if (lb && vis(lb)) { lb.click(); await sl(1500); } else log('[Lửa Trại] Không thấy nút Tới Quảng Trường'); }
        await closeModal(); setDone(luaTraiKey()); startAct('luaTrai'); log('[Lửa Trại] Tới Quảng Trường Ba Lăng Huyện (tới phút 30)'); return;
      }
      // 3) Boss Thế Giới (luân phiên mỗi 30 phút, top 10 sát thương có quà)
      if (tgA && canLeave && A.tgKey !== 'tg' + (tgA.roundId || tgA.spawnAt || tgA.name) && !tgTooHigh(tgA)) {
        A.actKey = 'tg' + (tgA.roundId || tgA.spawnAt || tgA.name); A.tgKey = A.actKey;
        await setMode('farm', 'Boss Thế Giới');
        var went = false;
        if (await openAct('Boss Thế Giới')) {
          var bt = $('#wb16Tp'); if (!vis(bt) || bt.disabled) bt = bodyBtns(/Dịch Chuyển|Tới|Đến|Tham chiến|Tham gia|Khiêu chiến|Vào/i).filter(function (x) { return x.id !== 'wb16OpenSummaryBtn'; })[0];
          if (bt) { bt.click(); await sl(1500); went = true; }
          else log('[Boss TG] Không thấy nút đi tới boss. Nút đang có: ' + Array.prototype.map.call(document.querySelectorAll('#mBody button'), function (x) { return (x.id || '') + ':' + txt(x).slice(0, 30); }).filter(function (x) { return !/Phó bản|Tống Kim|Phong Hỏa|Công Thành|Đi thuyền|Tháp|Tông Sư|Boss|Đấu Trường|Bang Hội|Đồng hành|Linh khí|Lửa Trại/.test(x); }).join(' | '));
        }
        await closeModal();
        if (went) { startAct('bossTg'); log('[Boss TG] Đi đánh ' + (tgA.name || tgA.bossName || 'Boss Thế Giới') + (tgA.zoneName ? ' tại ' + tgA.zoneName : '')); return; }
      }
      // 4) Chuyển Sinh
      if (await taskCs()) return;
      // 5) việc một lần mỗi ngày
      await taskGift(); await taskHongBao(); await taskLinhKhi(); await taskLdt();
      if (await taskTongSu()) return;
      if (await taskBossTuan()) return;
      // 5b) CS nhanh (sau Chuyển Sinh, cấp còn thấp)
      if (csnOn() && !inDg) {
        CSN.selfOut = true;
        if (await csnEnter()) { startAct('csn'); return; }
        if (CSN.enterFail >= 3) { A.csnPauseUntil = now + 10 * 60e3; CSN.enterFail = 0; log('[CS nhanh] 3 lần không vào được phó bản → thử lại sau 10 phút'); }
        return;
      }
      // 6) Phó bản
      if (cfg.pb && !done('pb') && pbLeft() > 0 && s.mode !== 'tower') {
        await setMode('dg', 'đi phó bản'); startAct('pb'); log('[Phó bản] Bắt đầu – còn ' + pbLeft() + ' lượt'); return;
      }
      // 7) Leo Tháp theo giờ (Luyện công tới giờ thapTu rồi Leo Tháp tới khi gục)
      if (A.thapRun && s.mode !== 'tower' && A.lastSetMode === 'tower' && !inDg) {
        A.thapRun = false; setDone('thap'); log('[Tháp] Đã gục ở Tháp (kỷ lục tầng ' + ((s.rw && s.rw.stat && s.rw.stat.towerBest) | 0) + ') → về luyện công');
        await goFarm('xong Leo Tháp'); return;
      }
      if (thapWant() && s.mode !== 'tower') { A.thapRun = true; log('[Tháp] Tới ' + (cfg.thapTu | 0) + 'h → Leo Tháp'); await setMode('tower', 'tới giờ Leo Tháp'); return; }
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
    finally { A.busy = false; }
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

  // ---------- Boss HK: tự bỏ khi đánh không kịp (boss riêng của nhân vật, 25 phút, hết giờ chưa hạ = không thưởng) ----------
  function hkGiveUp(b, now) {
    if (cfg.hkBo === false) return '';
    var key = A.actKey || ('hk' + (b.spawnTime || b.name));
    if (!A.hkS || A.hkS.key !== key) A.hkS = { key: key, t0: now, smp: [], zeroT: 0 };
    var H = A.hkS, pct = b.max > 0 ? b.hp / b.max : 1;
    H.smp.push({ t: now, p: pct }); while (H.smp.length > 2 && now - H.smp[0].t > 150e3) H.smp.shift();
    var mins = Math.round((now - H.t0) / 60e3);
    var maxM = cfg.hkMaxPhut | 0;
    if (maxM > 0 && now - H.t0 > maxM * 60e3) return b.name + ' còn ' + Math.round(pct * 100) + '% sau ' + mins + ' phút (giới hạn ' + maxM + ' phút)';
    if (now - H.t0 < 120e3) return '';                                      // đo 2 phút đầu
    if (now - (H.lastJudge || 0) < 60e3) return '';                          // tính lại mỗi phút
    H.lastJudge = now;
    var o = H.smp[0], dt = now - o.t, d = o.p - pct;
    var dur = (g('GOLD_BOSS_DURATION') || 1500) * 1000;
    var expT = b.expireT || (b.spawnTime ? b.spawnTime + dur : 0), left = expT ? expT - now : 0;
    if (b.invulT > 0) return '';                                             // đang pha bất tử: không tính
    if (dt < 60e3) return '';
    if (d <= 0.001) {                                                       // không trừ được máu (hoặc boss hồi máu)
      if (!H.zeroT) H.zeroT = now;
      return now - H.zeroT > 180e3 ? b.name + ' còn ' + Math.round(pct * 100) + '%, 3 phút không trừ được máu' : '';
    }
    H.zeroT = 0;
    var rate = d / dt;                                                      // phần máu / ms
    var extra = (!b.invul50Done && pct > 0.5 ? 0.12 : 0) + (!b.invul20Done && pct > 0.2 ? 0.12 : 0);   // pha bất tử + hồi máu ở 50% / 20%
    var need = (pct + extra) / rate + (extra > 0.13 ? 60e3 : extra > 0 ? 30e3 : 0);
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
    if (idle > 30e3 && en.length === 0) why = 'không có quái nào trên bãi';
    else if (idle > 30e3 && reach === 0) why = 'nhân vật kẹt ở chỗ không đi tới quái được';
    else if (idle > 45e3 && moved < 40 && near === 0) why = 'đứng yên, không có quái ở gần';
    else if (idle > 45e3 && moved < 40) why = 'đứng yên không đánh';
    else if (idle > 120e3) why = '2 phút không hạ được quái';
    if (!why) return false;
    A.stT = now; A.stX = H.x; A.stY = H.y; A.stStep = (A.stStep | 0) + 1;
    log('[Chống kẹt] ' + why + ' (' + Math.round(idle / 1000) + ' giây không hạ quái · quái gần ' + near + ' · đi tới được ' + reach + '/' + en.length + ')');
    if (s.ctrl !== 'auto' && typeof g('setCtrl') === 'function') { g('setCtrl')('auto'); log('[Chống kẹt] Nhân vật đang điều khiển tay → bật lại Tự đánh'); return true; }
    if (A.stStep <= 2) return await stuckHop(why);
    var last = 0; try { last = +sessionStorage.getItem('vlhb_stuckReload') || 0; } catch (e) {}
    if (now - last > 30 * 60e3) {
      try { sessionStorage.setItem('vlhb_stuckReload', String(now)); } catch (e) {}
      log('[Chống kẹt] Đổi bãi 2 lần vẫn đứng (game có thể bị đơ / lag) → tải lại trang'); alertU('Chống kẹt', 'Nhân vật đứng yên lâu ở bãi, auto đã tải lại trang game.');
      setTimeout(function () { try { location.reload(); } catch (e) {} }, 1500); return true;
    }
    return await stuckHop(why);
  }
  async function stuckHop(why) {
    var cur = zoneNow(); if (cur < 0) return false;
    var other = zoneOk(cur - 1) ? cur - 1 : zoneOk(cur + 1) ? cur + 1 : -1;
    if (other < 0) return false;
    log('[Chống kẹt] ' + why + ' ở ' + zoneName(cur) + ' → sang ' + zoneName(other) + ' rồi quay lại');
    if (!(await pickZone(other, true))) return false;
    await sl(3000);
    await pickZone(cur, true); A.farmT = Date.now();
    return true;
  }

  // ---------- số liệu cho bảng Tổng quan ----------
  var teleT = 0;
  function tele() {
    if (Date.now() - teleT < 4000) return; teleT = Date.now();
    var s = S(), R = g('R'), N = g('NET'); if (!s) return;
    var dt = s.dt || {}, dtF = dt.day === vnDay();
    var x = { ten: s.name, phai: s.fac, lvl: s.lvl, cs: (s.rw && s.rw.stat && s.rw.stat.reborn) | 0, mode: s.mode, act: A.act, gold: s.gold, knb: s.knb,
      dtToday: dtF ? dt.today | 0 : 0, dtMax: 40 + (dtF ? dt.extra | 0 : 0), ldt: (s.mats && s.mats.misc && s.mats.misc.ldt) | 0,
      pbCon: pbLeft(), towerBest: s.rw && s.rw.stat && s.rw.stat.towerBest, luaTrai: A.act === 'luaTrai', bossHk: A.act === 'bossHk', bossTg: A.act === 'bossTg',
      bai: (R && R.town) ? 'Thành' : (R && (R.tower || R.tower2)) ? 'Tháp' : (R && R.dg) ? 'Phó bản' : zoneName(zoneNow()), zi: zoneNow(), kills: s.totalKills | 0,
      gbNext: (s.gbState && s.gbState.active && s.gbState.active.hp > 0) ? 0 : ((s.gbState && s.gbState.nextT) || -1),
      party: partyInfo(), lk: done('lk'), dd: done('dd'), ts: done('ts'), bt: done('bt'), csNeed: csReqLv((s.rw && s.rw.stat && s.rw.stat.reborn) | 0) };
    var gb = s.gbState && s.gbState.active;
    var d = { x: x, actionStatus: A.status, online: !!(N && N.wsConnected), life: R && Math.round(R.life),
      // cho app Android (dải trạng thái)
      bossHoangKim: gb && gb.hp > 0 ? gb.name + ' ' + Math.round(100 * gb.hp / gb.max) + '%' : 'Chưa xuất hiện',
      daTauQuest: 'Dã Tẩu ' + x.dtToday + '/' + x.dtMax + ' · LĐT ' + x.ldt + ' · PB còn ' + x.pbCon,
      knbSummary: (s.knb | 0).toLocaleString('vi-VN') + ' KNB' };
    try { B.onLiveTelemetry && B.onLiveTelemetry(TAB, JSON.stringify(d)); } catch (e) {}
  }

  window.__vlhbTimer = setInterval(function () { tick(); }, 3000);
  setTimeout(tick, 1500);
  window.__vlmAuto = { ver: VER, setCfg: function (c) { setCfg(c); if (!cfg.on) A.lastMainSet = 0; }, cfgNow: function () { return cfg; }, tick: tick, uiReset: function () {}, state: function () { return { act: A.act, status: A.status, pbLeft: pbLeft() }; } };
  log('[Auto] Đã nạp Auto Hùng Bá ' + VER);
  return 'ok';
})();
