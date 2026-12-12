/* ===== VL Hùng Bá: lớp nối H5 – game này không có window.H5 như Hoài Niệm, dữ liệu nằm ở biến toàn cục S / NET ===== */
(function () {
  try {
    if (window.H5) return;
    var g = function (n) { try { return (0, eval)('typeof ' + n + "!=='undefined'?" + n + ':undefined'); } catch (e) { return undefined; } };
    Object.defineProperty(window, 'H5', { configurable: true, get: function () {
      var S = g('S'), NET = g('NET');
      if (!S || !NET || !NET.user) return undefined;
      return { on: true, G: function (k) { return k === 'S' ? S : g(k); }, ws: NET.ws, inGame: true,
        st: { wallet: { knb: S.knb, knbk: null, gold: S.gold }, char: { reborn: (S.rw && S.rw.stat && S.rw.stat.reborn) | 0 } } };
    } });
    window.__vlhb = true;
  } catch (e) {}
})();

(function () {
  'use strict';
  var VER = '__VER__';
  var TAB = __TAB__;
  var CFG0 = __CFG__;
  var TOUCH0 = __TOUCH__;
  var IMM0 = __IMMEDIATE__;

  try {
    if (window.__vlmAuto && window.__vlmAuto.ver === VER) {
      window.__vlmAuto.setCfg(CFG0, TOUCH0, IMM0);
      if (IMM0 && window.__vlmAuto.tick) window.__vlmAuto.tick();
      return 'ok';
    }
    if (window.__vlmTickTimer) { clearInterval(window.__vlmTickTimer); window.__vlmTickTimer = 0; }
    if (window.__vlmTickDelayTimer) { clearTimeout(window.__vlmTickDelayTimer); window.__vlmTickDelayTimer = 0; }
    if (window.__vlmOrbitTimer) { clearTimeout(window.__vlmOrbitTimer); clearInterval(window.__vlmOrbitTimer); window.__vlmOrbitTimer = 0; }
    if (window.__vlmAutoBtnTimer) { clearInterval(window.__vlmAutoBtnTimer); window.__vlmAutoBtnTimer = 0; }
    if (window.__vlmIdleUiTimer) { clearInterval(window.__vlmIdleUiTimer); window.__vlmIdleUiTimer = 0; }
    if (window.__vlmOrbitRelease) window.__vlmOrbitRelease();
  } catch (e0) {}

  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };

  // Giờ Việt Nam GMT+7: làm mới hoạt động lúc 00:00:01; Thẻ Giao Dịch dùng mốc 00:00:00.
  var vnDay = function () {
    var v = new Date(Date.now() + 7 * 3600e3 - 1000);
    return v.getUTCFullYear() + '-' + (v.getUTCMonth() + 1) + '-' + v.getUTCDate();
  };
  var vnTradeDay = function () {
    var v = new Date(Date.now() + 7 * 3600e3);
    return v.getUTCFullYear() + '-' + (v.getUTCMonth() + 1) + '-' + v.getUTCDate();
  };
  var dayIdForKey = function (k) {
    return k === 'theGd' ? vnTradeDay() : vnDay();
  };

  var norm = function (s) {
    return String(s || '').toLowerCase().normalize('NFC').replace(/\s+/g, ' ').trim();
  };
  var noAccent = function (s) {
    return norm(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  };

  var DEF = { craftOn: false, craftDry: true, craftMax: 10, craftLines: 6, craftCapStr: 0, craftCapAgi: 0, craftElems: '', craftPrefs: '', mailOn: false, mailTo: '', mailHour: 22, mailKeepKnb: 100, mailKnb: true, mailAnBang: true, mailGoi: true, goiMo: false, goiMoNowAt: 0, hbMo: true, bossTuan: false, mailDry: true, mailNowAt: 0, partyRole: 'OFF', partyLeader: '', partyInvite: '', on: false, theGiaoDich: false, dt: true, ldtMua: true, k2k: 0, pd: true, st: true, stMinLv: 0, stMaxLv: 0, lbMua: 0,
    knbMua: 0, knbGiu: 0, qua: true, evHb: false, evDhb: false, khan: true, ttl: true,
    ttlMua: false, tt2: true, tt2Mua: false, pb: true, afterDailyEnabled: false, afterDailyFarm: false, farmMap: '', thap: false, thapAfterMode: 'NORMAL', thapNeDon: false, thapNeDonStyle: 'AUTO', thapMainSkill: '', qht: false, qhtMua: false, idleCollapseSec: 0 };

  var A = {
    cfg: Object.assign({}, DEF, CFG0 || {}),
    busy: false,
    userAt: 0,
    touchK: (typeof TOUCH0 === 'number' ? TOUCH0 : 0),
    cool: {},
    st: null,
    stT: 0,
    started: 0,
    immediate: !!IMM0,
    immUntil: IMM0 ? (Date.now() + 120000) : 0,
    lastDay: vnDay(),
    lastTradeDay: vnTradeDay(),
    last: '',
    lastAt: 0,
    pbOut: 0,
    pbSeen: 0,
    pbStartedAt: 0,
    dtLastProgressAt: 0,
    dtLastToday: -1,
    dtZeroConStreak: 0,
    bossHkPrevMem: null,
    lastGoodInfo: null,
    lastSweep10mAt: 0,
    knb0005Day: '',
    knbSyncUntil: 0,
    lastMapSelected: '',
    checkedQueue: [],
    koWaitingRecovery: false,
    koDetectedAt: 0,
    towerMetric: {
      floor: 0,
      secPerFloor: 0,
      floorsPer30m: 0,
      prevFloor: 0,
      prevSecPerFloor: 0,
      leftTowerAt: 0,
      floorEnteredAt: 0,
      wasInTower: false
    },
    info: null,
    gate: 0
  };

  var LOG_STATE = {
    lastRaw: '',
    lastNormKey: '',
    lastSentAt: 0,
    dupCount: 0,
    lastFlushTimer: 0
  };

  function isRareItemOrMilestone(txt) {
    var s = String(txt || '');
    var na = noAccent(s);
    if (na.indexOf('do pho') >= 0) return true;
    if (na.indexOf('hoang kim mon phai') >= 0 || /\bhkmp\b/.test(na)) return true;
    if (na.indexOf('can khon') >= 0 || na.indexOf('vo danh') >= 0 || na.indexOf('than ma') >= 0) return true;
    return false;
  }

  function buildCoalescedLogText(rawText, dupCount) {
    var clean = String(rawText || '').replace(/\s+/g, ' ').trim();
    if (!clean) return '';
    var prefix = isRareItemOrMilestone(clean) ? '🌟 [QUÝ] ' : '🤖 ';
    var suffix = dupCount > 1 ? (' (x' + dupCount + ')') : '';
    return prefix + clean + suffix;
  }

  function pushBridgeLog(formatted) {
    if (!formatted) return;
    A.last = formatted;
    A.lastAt = Date.now();
    try {
      if (window.AndroidBridge && window.AndroidBridge.onGameLog) {
        window.AndroidBridge.onGameLog(TAB, formatted);
      }
    } catch (e) {}
  }

  function normalizeLogGroupKey(txt) {
    return noAccent(txt || '')
      .replace(/\d+(?:[.,]\d+)?/g, '#')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function getBossHkKillCountToday() {
    try {
      var o = JSON.parse(localStorage.getItem(dayKey('bossHkKills')) || 'null');
      if (o && o.d === vnDay() && isFinite(o.n)) return Math.max(0, Math.min(4, Math.floor(o.n)));
    } catch (eB) {}
    return 0;
  }

  function addBossHkKillCountToday() {
    try {
      var cur = getBossHkKillCountToday();
      if (cur >= 4) return cur;
      var next = cur + 1;
      localStorage.setItem(dayKey('bossHkKills'), JSON.stringify({ d: vnDay(), n: next }));
      return next;
    } catch (eB2) { return 0; }
  }

  function publishLiveTelemetry(extraStatus) {
    try {
      if (!window.AndroidBridge || !window.AndroidBridge.onLiveTelemetry) return;
      var I = A.info || {};
      var dt = I.dt || {};
      var dtToday = (dt.today !== undefined) ? (dt.today | 0) : 0;
      var dtMax = (dt.max !== undefined && (dt.max | 0) > 0) ? (dt.max | 0) : 200;
      var dtStr = dt.du ? (dtMax + '/' + dtMax + ' (Xong)') : (dtToday + '/' + dtMax);

      var knbCap = Math.min(KNB_NGAY, Math.max(0, A.cfg.knbMua | 0));
      var knbDone = demKnb();
      var knbStr = knbCap > 0 ? (knbDone + '/' + knbCap) : (knbDone + '/0');

      var dhbDone = dayGet('evDhb');
      var hbDone = dayGet('evHb');
      var bossHkDone = getBossHkKillCountToday();

      var payload = {
        daiHongBao: dhbDone + '/1',
        hongBao: hbDone + '/3',
        bossHoangKim: bossHkDone + '/4 lượt',
        daTauQuest: dtStr,
        knbSummary: knbStr,
        actionStatus: extraStatus ? String(extraStatus) : ''
      };
      // --- Du lieu mo rong cho bang tong quan (ban PC); ban dien thoai bo qua cac truong nay ---
      try {
        var q0 = I.qua || {};
        var mailDoneX = false;
        try { mailDoneX = (localStorage.getItem('vlm_auto_prevMailCycle') || '') === String(mailCycleId()); } catch (eMx) {}
        payload.x = {
          on: !!A.cfg.on,
          lvl: (I.lvl | 0), phai: String(A.phaiName || (A.st && A.st.phaiTen) || ''), cs: (A.csLv | 0), ten: String((A.st && A.st.ten) || '').slice(0, 25),
          dtToday: dtToday, dtMax: dtMax, dtDu: !!dt.du,
          ldt: (I.ldt | 0),
          lb: (I.lb | 0),
          knb: (typeof I.knb === 'number' ? I.knb : null),
          knbk: (typeof I.knbk === 'number' ? I.knbk : null),
          luong: (typeof I.luong === 'number' ? I.luong : null),
          bossHk: bossHkDone,
          pbDone: !!pbXong(),
          pbCon: (typeof I.pbCon === 'number' ? I.pbCon : null),
          stDone: (!!stXong() || (I.lb | 0) <= 0),
          pld: (typeof I.pldCon === 'number' ? I.pldCon : (dayGet('pldx') > 0 ? 0 : (typeof A.pldLeft === 'number' ? A.pldLeft : null))),
          quaDone: !(q0.login || q0.lvms),
          khanDone: (dayGet('khanDone') > 0 || !!I.khan),
          theGd: dayGet('theGd') >= 1,
          mailOn: !!A.cfg.mailOn, mailDone: mailDoneX,
          floor: (Number(I.thapFloor || I.floor || I.tang) || ((typeof readCurrentTowerFloor === 'function') ? Math.max(0, readCurrentTowerFloor() | 0) : 0) || 0),
          map: String(I.mapName || I.map || ''),
          mode: String(I.mode || ''),
          noi: ((A.st && (Date.now() - (A.stT || 0) < 30000) && A.st.noi) ? String(A.st.noi) : ''), boat: !!A.boatBusy,
          dead: !!I.dead, dg: !!I.dg,
          tower: !!(I.tower || (typeof isInTowerNow === 'function' && isInTowerNow())), onlyTower: !!A.cfg.thapNeDon, sat: !!I.sat, stage: ''
        };
        try { var stg0 = document.getElementById('stageLbl'); if (stg0) payload.x.stage = String(stg0.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 40); } catch (eSt) {}
        // 09/12: them so lieu tu cong trang thai game (A.st: xph = kinh nghiem/gio, xpp = %, luong = van) + du lieu H5 (CHI PC) cho bang Tong quan
        try {
          var st9 = (A.st && Date.now() - (A.stT || 0) < 60000) ? A.st : null;
          if (st9) {
            if (typeof st9.xph === 'number') payload.x.xph = st9.xph;
            if (typeof st9.xpp === 'number') payload.x.xpp = st9.xpp;
            if (payload.x.luong == null && typeof st9.luong === 'number') payload.x.luong = st9.luong;
            if (payload.x.knb == null && typeof st9.knb === 'number') payload.x.knb = st9.knb;
            if (payload.x.knbk == null && typeof st9.knbk === 'number') payload.x.knbk = st9.knbk;
          }
          if (window.__vlmPcApp) { var h9 = h5Snap(); if (h9) { payload.x.pbCon = h9.pbCon; payload.x.pbMax = h9.pbMax; payload.x.tui = h9.tui; if (payload.x.knb == null && h9.knb >= 0) payload.x.knb = h9.knb; if (payload.x.knbk == null && h9.knbk >= 0) payload.x.knbk = h9.knbk; } }
        } catch (eX9) {}
      } catch (eX) {}
      window.AndroidBridge.onLiveTelemetry(TAB, JSON.stringify(payload));
    } catch (eTel) {}
  }

  function note(m) {
    var raw = String(m || '').replace(/\s+/g, ' ').trim();
    if (!raw) return;
    var na = noAccent(raw);
    // Đếm Boss Hoàng Kim đã hạ (tối đa 4 lượt/ngày); KHÔNG tính Boss Sát Thủ
    var isSatThuEvent = (na.indexOf('sat thu') >= 0 || (A.st && A.st.noi === 'satthu') || (A.info && A.info.sat));
    if (!isSatThuEvent && (na.indexOf('ha boss hoang kim') >= 0 || na.indexOf('boss hoang kim') >= 0) &&
        (na.indexOf('ha ') >= 0 || na.indexOf('xong') >= 0 || na.indexOf('tieu diet') >= 0 || na.indexOf('da ha') >= 0)) {
      addBossHkKillCountToday();
      markBossHkSlotDone();
    }

    var now = Date.now();
    var gKey = normalizeLogGroupKey(raw);
    var isRare = isRareItemOrMilestone(raw);
    var windowMs = isRare ? 3500 : 6500;

    if (LOG_STATE.lastFlushTimer) {
      clearTimeout(LOG_STATE.lastFlushTimer);
      LOG_STATE.lastFlushTimer = 0;
    }

    if (gKey && gKey === LOG_STATE.lastNormKey && (now - LOG_STATE.lastSentAt) < windowMs) {
      LOG_STATE.dupCount = (LOG_STATE.dupCount || 1) + 1;
      var mergedNow = buildCoalescedLogText(raw, LOG_STATE.dupCount);
      if ((now - LOG_STATE.lastSentAt) >= 1200) {
        LOG_STATE.lastSentAt = now;
        LOG_STATE.lastRaw = raw;
        pushBridgeLog(mergedNow);
        publishLiveTelemetry('🤖 ' + raw + ' (x' + LOG_STATE.dupCount + ')');
      } else {
        LOG_STATE.lastRaw = raw;
        LOG_STATE.lastFlushTimer = setTimeout(function () {
          LOG_STATE.lastFlushTimer = 0;
          LOG_STATE.lastSentAt = Date.now();
          pushBridgeLog(buildCoalescedLogText(LOG_STATE.lastRaw, LOG_STATE.dupCount));
          publishLiveTelemetry('🤖 ' + LOG_STATE.lastRaw + ' (x' + LOG_STATE.dupCount + ')');
        }, 1250);
      }
      return;
    }

    LOG_STATE.lastRaw = raw;
    LOG_STATE.lastNormKey = gKey;
    LOG_STATE.lastSentAt = now;
    LOG_STATE.dupCount = 1;
    var singleText = buildCoalescedLogText(raw, 1);
    pushBridgeLog(singleText);
    publishLiveTelemetry(singleText);
  }

  function markUserInteraction(isDownState) {
    A.userAt = Date.now();
    A.staleModalSince = 0;
    if (isDownState === true) window.__isUserTouching = true;
    else if (isDownState === false) window.__isUserTouching = false;
  }

  var evDownList = ['mousedown', 'touchstart', 'pointerdown'];
  for (var ed = 0; ed < evDownList.length; ed++) {
    (function (ev) {
      document.addEventListener(ev, function (e) {
        if (e && e.isTrusted) {
          markUserInteraction(true);
          try { if (typeof pauseOrbitMovement === 'function') pauseOrbitMovement(); } catch (eP) {}
        }
      }, true);
    })(evDownList[ed]);
  }
  var evUpList = ['mouseup', 'touchend', 'touchcancel', 'pointerup', 'pointercancel'];
  for (var eu = 0; eu < evUpList.length; eu++) {
    (function (ev) {
      document.addEventListener(ev, function (e) {
        if (e && e.isTrusted) {
          markUserInteraction(false);
        }
      }, true);
    })(evUpList[eu]);
  }
  var evActiveList = ['keydown', 'keyup', 'wheel', 'input', 'click'];
  for (var ea = 0; ea < evActiveList.length; ea++) {
    (function (ev) {
      document.addEventListener(ev, function (e) {
        if (e && e.isTrusted) {
          markUserInteraction(null);
          try { if (typeof pauseOrbitMovement === 'function') pauseOrbitMovement(); } catch (eP2) {}
        }
      }, true);
    })(evActiveList[ea]);
  }
  var lastMoveTouchSyncAt = 0;
  var evMoveList = ['mousemove', 'touchmove', 'pointermove', 'scroll'];
  for (var em = 0; em < evMoveList.length; em++) {
    (function (ev) {
      document.addEventListener(ev, function (e) {
        if (e && e.isTrusted) {
          var nowMv = Date.now();
          if (nowMv - lastMoveTouchSyncAt >= 250) {
            lastMoveTouchSyncAt = nowMv;
            markUserInteraction(null);
          }
        }
      }, true);
    })(evMoveList[em]);
  }

  window.addEventListener('message', function (e) {
    try {
      var d = e.data;
      if (!d || typeof d !== 'object' || e.source !== window) return;
      if (d.vlm === 'st' && d.st && typeof d.st === 'object') {
        try { if (JSON.stringify(d.st).length > 64 * 1024) return; } catch (e2) { return; }
        A.st = d.st;
        A.stT = Date.now();
      }
    } catch (e3) {}
  });

  var dayWho = function () {
    try {
      if (A.st && A.st.ten) {
        A._lastCharWho = String(A.st.ten);
        return A._lastCharWho;
      }
      if (A.info && (A.info.ten || A.info.name)) {
        A._lastCharWho = String(A.info.ten || A.info.name);
        return A._lastCharWho;
      }
      if (A._lastCharWho) return A._lastCharWho;
    } catch (e) {}
    return '';
  };

  var dayKey = function (k) {
    var who = dayWho();
    return 'vlm_auto_' + (who ? who + '_' : '') + k;
  };

  var dayGet = function (k) {
    try {
      var o = JSON.parse(localStorage.getItem(dayKey(k)) || 'null');
      return o && o.d === dayIdForKey(k) && isFinite(o.n) && o.n >= 0 && o.n < 1e12 ? Math.floor(o.n) : 0;
    } catch (e) { return 0; }
  };

  var daySet = function (k, val) {
    try {
      if (!isFinite(val) || val < 0) return false;
      var max = k === 'knb' ? 1000 : k === 'evDhb' ? 1 : k === 'evHb' ? 3 : k === 'theGd' ? 1 : 9999999999;
      localStorage.setItem(dayKey(k),
        JSON.stringify({ d: dayIdForKey(k), n: Math.min(max, Math.floor(Math.max(0, val))) }));
      return true;
    } catch (e) { return false; }
  };

  var dayClear = function (k) {
    try {
      localStorage.removeItem(dayKey(k));
      localStorage.removeItem('vlm_auto_' + k);
    } catch (e) {}
  };

  var dayAdd = function (k, n) {
    try {
      if (!isFinite(n) || n < 0) return false;
      var max = k === 'knb' ? 1000 : k === 'evDhb' ? 1 : k === 'evHb' ? 3 : k === 'theGd' ? 1 : 9999999999;
      localStorage.setItem(dayKey(k),
        JSON.stringify({ d: dayIdForKey(k), n: Math.min(max, dayGet(k) + Math.floor(Math.min(n, max))) }));
      return true;
    } catch (e) { return false; }
  };

  var dayClear = function (k) {
    try {
      localStorage.removeItem(dayKey(k));
      localStorage.removeItem('vlm_auto_' + k);
    } catch (e) {}
  };

  function normalizeOrbitStyleJs(raw) {
    var s = String(raw || '').toUpperCase().trim();
    if (s === 'MELEE' || s === 'RANGED') return s;
    return 'AUTO';
  }

  // Khoa cau hinh -> cac cooldown/co ngay lien quan. Khi nguoi dung Luu: chi xoa cooldown cua muc DOI, giu tien trinh cac viec khac.
  var CFG_COOL_MAP = [
    [/^khan/, ['khan']], [/^qua$/, ['qua']], [/^ldt|^k2k/, ['ldt']], [/^pd$/, ['pd_open']], [/^lb/, ['lb']],
    [/^(ttl|tt2|qht)/, ['tt', 'buff_scan_15m']], [/^knb/, ['knb']], [/^theGiaoDich/, ['theGd']],
    [/^doiNguyenLieu|^ev|^hb/, ['evHongBao']], [/^bang/, ['bang_shop']], [/^pb$/, ['pb_probe']], [/^dt$/, ['dt_stall_skip']],
    [/^bossTuan/, ['boss_tuan']], [/^(goiMo|hbMo|goiMoNowAt)$/, ['goi_mo']], [/^(farmMap|afterDaily)/, ['select_map', 'select_map_force']]
  ];
  // Doi cac khoa nay thi phai tinh lai che do (Nhiem vu / Pho Ban / Thap / Luyen Cong) ngay
  var CFG_MODE_KEYS = /^(dt|pb|st|stMinLv|stMaxLv|pld|thap|thapNeDon|thapNeDonStyle|thapAfterMode|thapMainSkill|afterDaily|farmMap|ldtMua|lbMua)/;
  function setCfg(j, t, imm, full) {
    var prevOn = !!A.cfg.on;
    var __oldCfg = A.cfg || {};
    var __partial = false, __changed = [];
    var prevSt = !!A.cfg.st;
    var prevDt = !!A.cfg.dt;
    var prevTtl = !!A.cfg.ttl;
    var prevTt2 = !!A.cfg.tt2;
    var prevQht = !!A.cfg.qht;
    var prevTtlMua = !!A.cfg.ttlMua;
    var prevTt2Mua = !!A.cfg.tt2Mua;
    var prevQhtMua = !!A.cfg.qhtMua;
    var prevTgd = !!A.cfg.theGiaoDich;
    try {
      var c = (typeof j === 'string') ? JSON.parse(j) : (j || {});
      var __prevFarmKey = (A.cfg && A.cfg.farmMap) ? normalizeMapCompareKey(A.cfg.farmMap) : '';
      var __prevEvJson = JSON.stringify((A.cfg && A.cfg.doiNguyenLieu) || []);
      var __prevTowerCfgSig = String((A.cfg && A.cfg.thapMainSkill) || '') + '|' + String((A.cfg && A.cfg.thapNeDonStyle) || '') + '|' + String((A.cfg && A.cfg.thapAfterMode) || '');
      A.cfg = Object.assign({}, DEF, c || {});
      A.cfg.afterDailyEnabled = !!A.cfg.afterDailyEnabled;
      A.cfg.afterDailyFarm = !!A.cfg.afterDailyFarm;
      A.cfg.thap = !!(A.cfg.thap && !A.cfg.afterDailyFarm);
      A.cfg.thapNeDon = !!A.cfg.thapNeDon;
      var __newTowerCfgSig = String(A.cfg.thapMainSkill || '') + '|' + String(A.cfg.thapNeDonStyle || '') + '|' + String(A.cfg.thapAfterMode || '');
      if (__newTowerCfgSig !== __prevTowerCfgSig) {
        A._autoTowerProfile = null;
        A._lastOrbitStyleLogSig = '';
      }
      var __rawFarmNA = noAccent(A.cfg.farmMap || '').replace(/\s+/g, ' ').trim();
      if (__rawFarmNA.indexOf('vi son') >= 0 || __rawFarmNA.indexOf('son dao') >= 0) A.cfg.farmMap = 'Vi sơn đảo';
      else if (__rawFarmNA.indexOf('mac bac') >= 0 || __rawFarmNA.indexOf('thao nguyen') >= 0) A.cfg.farmMap = 'Mạc Bắc Thảo Nguyên';
      else A.cfg.farmMap = String(A.cfg.farmMap || '').trim();
      if (normalizeMapCompareKey(A.cfg.farmMap) !== __prevFarmKey) {
        A.lastMapSelected = '';
        delete A.cool.select_map;
        delete A.cool.select_map_force;
        A.forceMapSwitchUntil = Date.now() + 25000;
        A.immediate = true;
      }
      A.cfg.bangLbdt = !!A.cfg.bangLbdt;
      A.cfg.bangPd = !!A.cfg.bangPd;
      A.cfg.bangCh = !!A.cfg.bangCh;
      A.cfg.bangChKnb = !!A.cfg.bangChKnb;
      // Luu khi auto dang chay (da khoi tao xong, khong phai bat lan dau / qua ngay): chi ap dung phan thay doi
      if (imm && full !== true && prevOn && A.cfg.on && A.cfgInited) __partial = true;
      if (JSON.stringify(A.cfg.doiNguyenLieu || []) !== __prevEvJson) dayClear('evAllDone');
      if ((A.cfg.knbMua | 0) > demKnb()) dayClear('knbDone');
      if ((A.cfg.lbMua | 0) > dayGet('lb')) dayClear('lbDone');
      if (!__partial) {
        delete A.cool.khan;
        delete A.cool.qua;
        delete A.cool.ldt;
        delete A.cool.pd_open;
        delete A.cool.lb;
        delete A.cool.tt;
        delete A.cool.knb;
        delete A.cool.theGd;
        delete A.cool.evHongBao;
        delete A.cool.bang_shop;
        A._lastDailyScanSig = '';
        delete A.cool.pb_probe;
      }
      A.cfg.thapAfterMode = (String(A.cfg.thapAfterMode || '').toUpperCase().trim() === 'ORBIT') ? 'ORBIT' : 'NORMAL';
      A.cfg.thapNeDonStyle = normalizeOrbitStyleJs(A.cfg.thapNeDonStyle);
      if (__partial) {
        // So sanh sau khi chuan hoa; coi undefined/false/0/'' la nhu nhau (tranh bao 'doi' cac o chua tung luu)
        var __nv = function (v) { return (v === undefined || v === null || v === false || v === 0 || v === '') ? '' : JSON.stringify(v); };
        var __ks = {}; Object.keys(__oldCfg).forEach(function (k) { __ks[k] = 1; }); Object.keys(A.cfg).forEach(function (k) { __ks[k] = 1; });
        Object.keys(__ks).forEach(function (k) { if (__nv(__oldCfg[k]) !== __nv(A.cfg[k])) __changed.push(k); });
        __changed.forEach(function (k) {
          for (var cm = 0; cm < CFG_COOL_MAP.length; cm++) {
            if (CFG_COOL_MAP[cm][0].test(k)) CFG_COOL_MAP[cm][1].forEach(function (ck) { delete A.cool[ck]; });
          }
        });
        if (__changed.length) A._lastDailyScanSig = '';
      }
      if (A.cfg.st && !prevSt) dayClear('stx');
      if (A.cfg.dt && !prevDt) delete A.cool.dt_stall_skip;
      A.cfg.thapAfterMode = (String(A.cfg.thapAfterMode || '').toUpperCase().trim() === 'ORBIT') ? 'ORBIT' : 'NORMAL';
      A.cfg.thapNeDon = !!A.cfg.thapNeDon;
      A.cfg.thapNeDonStyle = normalizeOrbitStyleJs(A.cfg.thapNeDonStyle);
      A.cfg.thapMainSkill = String(A.cfg.thapMainSkill || '').trim();
      A.cfgInited = true;
      var rawIdle = (c && typeof c.idleCollapseSec === 'number') ? (c.idleCollapseSec | 0) : (typeof A.cfg.idleCollapseSec === 'number' ? (A.cfg.idleCollapseSec | 0) : 60);
      A.cfg.idleCollapseSec = 0;   // da bo tinh nang tu dong dong bang
    } catch (e) {}
    if (!imm && typeof t === 'number' && t > A.touchK) A.touchK = t;
    if (!A.cfg.on || A.cfg.thapAfterMode !== 'ORBIT' || (!A.cfg.thapNeDon && !(A.cfg.afterDailyEnabled && A.cfg.thap && !A.cfg.afterDailyFarm))) {
      try { if (typeof releaseOrbitKeys === 'function') releaseOrbitKeys(); } catch (eRel) {}
      try { if (typeof towerLockSet === 'function') towerLockSet(false); } catch (eTl) {}
    }
    if (!A.cfg.on) {
      A.started = 0;
      A.immediate = false;
      A.immUntil = 0;
      A.saveGraceUntil = 0;
      A.pendingTick = false;
    } else if (__partial) {
      var nowP = Date.now();
      if (!__changed.length) {
        if (full !== 'sweep' && ready('luu_nochange', 60000)) note('[Auto ' + VER + '] Luu: khong co thay doi -> giu nguyen tien trinh');
      } else {
        var __modeCh = __changed.some(function (k) { return CFG_MODE_KEYS.test(k); });
        note('[Auto ' + VER + '] Luu thay doi: ' + __changed.slice(0, 8).join(', ') + (__changed.length > 8 ? '…' : '') + ' -> chi ap dung muc doi, giu tien trinh viec khac');
        A.immediate = true;
        A.immUntil = Math.max(A.immUntil || 0, nowP + 30000);
        A.saveTriggeredAt = nowP;
        if (__modeCh) {
          // Doi hoat dong/che do: ngat vong hien tai de tinh lai che do ngay (KHONG xoa cooldown cac viec khac)
          A.cfgSeq = (A.cfgSeq | 0) + 1;
          if (A.busy) A.pendingTick = true;
        }
        publishLiveTelemetry('Ap dung thay doi: ' + __changed.slice(0, 4).join(', '));
      }
    } else if (imm || !prevOn) {
      var nowCfg = Date.now();
      A.immediate = true;
      A.immUntil = nowCfg + 120000;
      A.started = nowCfg - 60000;
      A.saveTriggeredAt = nowCfg;
      A.saveGraceUntil = nowCfg + 18000;
      A.cfgSeq = (A.cfgSeq | 0) + 1;
      note('[Auto ' + VER + '] Luu & quet ngay (ChiLT=' + (A.cfg.thapNeDon ? A.cfg.thapAfterMode : 'Tat') + ', LB=' + (A.cfg.bangLbdt ? 1 : 0) + ', PD=' + (A.cfg.bangPd ? 1 : 0) + ', SauHD=' + (!A.cfg.afterDailyEnabled ? 'Tat' : ((A.cfg.thap && !A.cfg.afterDailyFarm) ? ('LT:' + A.cfg.thapAfterMode) : ('LC:' + (A.cfg.farmMap || '1')))) + ', QHT=' + (A.cfg.qht ? 1 : 0) + ', ThuGon=' + (A.cfg.idleCollapseSec > 0 ? (A.cfg.idleCollapseSec + 's') : 'Tat') + ')');
      A.cool = {};
      A.lastMapSelected = '';
      A.pbOut = 0;
      A.dtZeroConStreak = 0;
      A.staleModalSince = 0;
      delete A.cool.bang_shop;
      delete A.cool.evHongBao;
      A.koWaitingRecovery = false;
      if (A.cfg.afterDailyFarm || (A.cfg.afterDailyEnabled && !A.cfg.thap)) {
        A.forceMapSwitchUntil = nowCfg + 25000;
      }
      if (A.busy) A.pendingTick = true;
      publishLiveTelemetry('Ap dung cau hinh moi - dang quet & thuc thi ngay...');
    } else {
      if ((!prevTtl && A.cfg.ttl) || (!prevTt2 && A.cfg.tt2) || (!prevQht && A.cfg.qht) || (!prevTtlMua && A.cfg.ttlMua) || (!prevTt2Mua && A.cfg.tt2Mua) || (!prevQhtMua && A.cfg.qhtMua)) {
        delete A.cool.buff_scan_15m;
      }
      if (!prevTgd && A.cfg.theGiaoDich) {
        delete A.cool.theGd;
      }
      var checkKeys = ['dt', 'ldtMua', 'pd', 'st', 'pb', 'afterDailyEnabled', 'afterDailyFarm', 'thap', 'thapNeDon', 'qua', 'khan', 'ttl', 'tt2', 'qht', 'theGiaoDich'];
      for (var ck = 0; ck < checkKeys.length; ck++) {
        var kName = checkKeys[ck];
        if (A.cfg[kName] && A.checkedQueue.indexOf(kName) < 0) {
          A.checkedQueue.push(kName);
        }
      }
      A.immediate = true;
      A.immUntil = Math.max(A.immUntil || 0, Date.now() + 90000);
      publishLiveTelemetry('Quet tuan tu (' + A.checkedQueue.length + ' muc da tich)...');
    }
  }

  function resetDay(silent) {
    try {
      var td = vnTradeDay();
      var ks = [];
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf('vlm_auto_') === 0 && k.indexOf('vlm_auto_prev') !== 0) ks.push(k);
      }
      for (var j = 0; j < ks.length; j++) {
        var keyName = ks[j];
        if (silent && /_theGd$/.test(keyName)) {
          try {
            var cur = JSON.parse(localStorage.getItem(keyName) || 'null');
            if (cur && cur.d === td) continue;
          } catch (eCur) {}
        }
        localStorage.removeItem(keyName);
      }
      A.pbOut = 0;
      A.dtZeroConStreak = 0;
      A.dtQuestSince = 0;
      delete A.cool.bang_shop;
      delete A.cool.evHongBao;
      A.pbSeen = 0; A.gate = 0; A.cool = {};
      try { if (typeof towerLockSet === 'function') towerLockSet(false); } catch (eTl0) {}
      try { if (typeof bossHkPrevSet === 'function') bossHkPrevSet(null); } catch (eBh0) {}
      try { if (typeof prevSet === 'function') prevSet(null); } catch (ePr0) {}
      if (!silent) note('đã đặt lại bộ đếm ngày');
    } catch (e) {}
  }

  function onMidnight000000(c) {
    if (c) setCfg(c, A.touchK, true, true);
    A.lastTradeDay = vnTradeDay();
    delete A.cool.theGd;
    A.immediate = true;
    A.immUntil = Date.now() + 120000;
    A.started = Date.now() - 60000;
    note('00:00:00 (GMT+7): ưu tiên mua ẩn Thẻ Giao Dịch');
    setTimeout(function () { tick().catch(function () {}); }, 80);
  }

  function onEnteredGame() {
    if (!A.cfg.on) return;
    A.immediate = true;
    A.immUntil = Math.max(A.immUntil || 0, Date.now() + 180000);
    A.started = Date.now() - 60000;
    delete A.cool.mode_quest;
    delete A.cool.mode_dg;
    delete A.cool.mode_farm;
    delete A.cool.mode_tower;
    publishLiveTelemetry('🟢 Vào game: đang quét chế độ & hoạt động...');
    setTimeout(function () { tick().catch(function () {}); }, 600);
  }

  function onNewVnDay(c) {
    if (c) setCfg(c, A.touchK, true, true);
    A.lastDay = vnDay();
    resetDay(true);
    A.immediate = true;
    A.immUntil = Date.now() + 180000;
    A.started = Date.now() - 60000;
    note('00:00:01 (GMT+7): làm mới ngày mới → quét Dã Tẩu, Phó Bản & hoạt động');
    publishLiveTelemetry('🌅 Ngày mới: đang quét lại Dã Tẩu, Phó Bản & hoạt động...');
    setTimeout(function () { tick().catch(function () {}); }, 1500);
    setTimeout(function () { tick().catch(function () {}); }, 5000);
  }

  function onSweep7Min(c) {
    if (!A.cfg.on) return;
    if (c) setCfg(c, A.touchK, true, 'sweep');   // quet 7p: chi ap dung neu cau hinh doi (khong xoa het cooldown); cac cooldown can doi chieu xoa rieng ben duoi
    A.lastSweep7mAt = Date.now();
    A.immediate = true;
    A.immUntil = Math.max(A.immUntil || 0, Date.now() + 120000);
    // Xóa các cooldown kiểm tra chế độ / map / lượt hoạt động để đối chiếu lại tình trạng thực tế
    delete A.cool.mode_quest;
    delete A.cool.mode_dg;
    delete A.cool.mode_farm;
    delete A.cool.mode_tower;
    delete A.cool.select_map;
    delete A.cool.ldt;
    delete A.cool.lb;
    delete A.cool.qua;
    publishLiveTelemetry('⏱️ Quét định kỳ 7p: đối chiếu nhân vật, lượt & chế độ...');
    setTimeout(function () { tick().catch(function () {}); }, 120);
  }

  var ready = function (k, ms) {
    if (A.cool[k] > Date.now()) return false;
    A.cool[k] = Date.now() + ms;
    return true;
  };

  var isUserControlling = function (graceMs) {
    var g = graceMs || 3500;
    if (window.__isUserTouching) return true;
    var now = Date.now();
    if (A.saveGraceUntil && now < A.saveGraceUntil) {
      var svAt = A.saveTriggeredAt || 0;
      if ((A.userAt || 0) <= svAt && (A.touchK || 0) <= svAt) return false;
    }
    if (now - A.userAt <= g) return true;
    if (now - (A.touchK || 0) <= g) return true;
    return false;
  };

  var ranh = function () {
    var now = Date.now();
    if (A.saveGraceUntil && now < A.saveGraceUntil) {
      return !isUserControlling(1500);
    }
    if (A.knbSyncUntil > now) {
      return !isUserControlling(2500);
    }
    if (A.immediate || A.immUntil > now) {
      return !isUserControlling(3500);
    }
    if (isUserControlling(4000)) return false;
    if (now - A.userAt <= 8000) return false;
    return now - (A.touchK || 0) > 6000;
  };

  // 4 mốc Boss Hoàng Kim theo giờ Việt Nam (GMT+7): 12:00, 15:30, 19:30, 22:00
  // Cửa sổ ưu tiên: trước 1 phút đến sau 20 phút (ví dụ 11:59 -> 12:20)
  var BOSS_HK_SLOTS_MIN = [12 * 60, 15 * 60 + 30, 19 * 60 + 30, 22 * 60];
  function getBossHkSlotRaw() {
    var v = new Date(Date.now() + 7 * 3600e3);
    var curMin = v.getUTCHours() * 60 + v.getUTCMinutes();
    for (var i = 0; i < BOSS_HK_SLOTS_MIN.length; i++) {
      var start = BOSS_HK_SLOTS_MIN[i] - 1;
      var end = BOSS_HK_SLOTS_MIN[i] + 20;
      if (curMin >= start && curMin < end) {
        return vnTradeDay() + '_' + BOSS_HK_SLOTS_MIN[i];
      }
    }
    return null;
  }
  var bossHkDoneKey = function () {
    var who = dayWho();
    return 'vlm_auto_bosshk_done' + (who ? '_' + who : '');
  };
  // Đã hạ Boss trong khung giờ này -> kết thúc ưu tiên sớm, không chờ hết 20 phút
  function markBossHkSlotDone() {
    try {
      var s = getBossHkSlotRaw();
      if (s) localStorage.setItem(bossHkDoneKey(), s);
    } catch (eMd) {}
  }
  function getActiveBossHkSlot() {
    var s = getBossHkSlotRaw();
    if (!s) return null;
    try {
      if (localStorage.getItem(bossHkDoneKey()) === s) return null;
      // Da ha boss HK: cho them 1p15s (nhat do, may lag) roi moi ket thuc khung uu tien
      var kr = localStorage.getItem('vlm_auto_bosshk_kill' + (dayWho() ? '_' + dayWho() : '')) || '';
      var ki = kr.lastIndexOf('|');
      if (ki > 0 && kr.substring(0, ki) === s) {
        var kt = parseInt(kr.substring(ki + 1), 10) || 0;
        if (kt && Date.now() - kt >= 75000) { localStorage.setItem(bossHkDoneKey(), s); return null; }   // user: 1 phut 15 giay sau khi ha boss HK
      }
    } catch (eGd) {}
    return s;
  }

  var bossHkPrevKey = function () {
    var who = dayWho();
    return 'vlm_auto_bosshk_prev' + (who ? '_' + who : '');
  };
  var bossHkPrevGet = function () {
    var parseVal = function (raw) {
      if (!raw) return null;
      var s = String(raw).trim();
      if (!s) return null;
      if (s.charAt(0) === '{') {
        try {
          var o = JSON.parse(s);
          if (o && o.m && (!o.at || (Date.now() - o.at) < 3 * 3600000)) return o;
          return null;
        } catch (e) { return null; }
      }
      return { m: s, slot: '', at: Date.now() };
    };
    if (A.bossHkPrevMem && A.bossHkPrevMem.m && (Date.now() - (A.bossHkPrevMem.at || 0)) < 3 * 3600000) {
      return A.bossHkPrevMem;
    }
    try {
      var v1 = parseVal(localStorage.getItem(bossHkPrevKey()));
      if (v1) { A.bossHkPrevMem = v1; return v1; }
      var v2 = parseVal(localStorage.getItem('vlm_auto_bosshk_prev'));
      if (v2) { A.bossHkPrevMem = v2; return v2; }
    } catch (e) {}
    return null;
  };
  var bossHkPrevSet = function (m, slot) {
    try {
      var k = bossHkPrevKey();
      if (m) {
        var obj = { m: String(m), slot: String(slot || ''), at: Date.now() };
        A.bossHkPrevMem = obj;
        var js = JSON.stringify(obj);
        localStorage.setItem(k, js);
        localStorage.setItem('vlm_auto_bosshk_prev', js);
      } else {
        A.bossHkPrevMem = null;
        localStorage.removeItem(k);
        localStorage.removeItem('vlm_auto_bosshk_prev');
      }
    } catch (e) {}
  };

  var isAuthOrProtectedModalOpen = function () {
    try {
      var authIds = ['ngU', 'ngP', 'ngStart', 'ngIn', 'csel', 'csGo', 'sfRe', 'ngRetry'];
      for (var ai = 0; ai < authIds.length; ai++) {
        var aEl = document.getElementById(authIds[ai]);
        if (aEl && isVis(aEl)) return true;
      }
      var md = document.getElementById('modal');
      if (md && !md.classList.contains('hidden')) {
        var mt = noAccent(md.textContent || '');
        if (mt.indexOf('choi o day') >= 0 || mt.indexOf('choi o tab nay') >= 0 ||
            mt.indexOf('dang ky tai khoan') >= 0 || mt.indexOf('chon nhan vat') >= 0) {
          return true;
        }
      }
    } catch (e) {}
    return false;
  };

  function isDomUsable(el) {
    if (!el || !el.isConnected) return false;
    try {
      var inSt = !!(document.documentElement && document.documentElement.classList.contains('__vlm-stealth'));
      var cur = el;
      while (cur && cur !== document.body && cur !== document.documentElement) {
        if (cur.hidden) return false;
        if (cur.classList && cur.classList.contains('hidden')) return false;
        if (cur.getAttribute && cur.getAttribute('aria-hidden') === 'true') return false;
        var cs = window.getComputedStyle ? window.getComputedStyle(cur) : null;
        if (cs) {
          if (cs.display === 'none') return false;
          if (!inSt) {
            if (cs.visibility === 'hidden') return false;
            if (cs.opacity === '0') return false;
          }
        }
        cur = cur.parentElement;
      }
    } catch (eU) {}
    return true;
  }

  function findGameNavButton(kind) {
    var cfgMap = {
      quest: {
        ids: ['questBtn', 'nvBtn', 'btnQuest', 'btnNv', 'u20quest', 'u20nv', 'tabQuest', 'tabNv'],
        attrSel: '[data-tab*="quest" i], [data-tab*="nv" i], [data-open*="quest" i], [title*="Nhiệm vụ" i], [aria-label*="Nhiệm vụ" i]',
        exact: ['nhiem vu', 'nv'],
        starts: ['nhiem vu']
      },
      guild: {
        ids: ['guildBtn', 'bangBtn', 'btnBang', 'u20guild', 'u20bang', 'tabGuild', 'tabBang'],
        attrSel: '[data-tab*="guild" i], [data-tab*="bang" i], [data-open*="guild" i], [data-open*="bang" i], [title*="Bang hội" i], [aria-label*="Bang hội" i]',
        exact: ['bang hoi', 'bang'],
        starts: ['bang hoi']
      },
      bag: {
        ids: ['invBtn', 'bagBtn', 'btnInv', 'btnBag', 'u20inv', 'u20bag', 'tabInv', 'tabBag'],
        attrSel: '[data-tab*="inv" i], [data-tab*="bag" i], [data-open*="inv" i], [title*="Hành trang" i], [aria-label*="Hành trang" i]',
        exact: ['hanh trang', 'tui do', 'tui'],
        starts: ['hanh trang', 'tui do']
      }
    };
    var spec = cfgMap[kind];
    if (!spec) return null;
    try {
      var navName = { quest: 'nhiem vu', guild: 'bang hoi', bag: 'hanh trang' }[kind];
      var viaIcon = navName ? uiFindNavIcon(navName) : null;
      if (viaIcon && !viaIcon.disabled) return viaIcon;
    } catch (eNi) {}
    for (var ii = 0; ii < spec.ids.length; ii++) {
      var q = document.getElementById(spec.ids[ii]);
      if (q && isDomUsable(q) && !q.disabled) return q;
    }
    try {
      var attr = document.querySelectorAll(spec.attrSel);
      for (var ai = 0; ai < attr.length; ai++) {
        if (isDomUsable(attr[ai]) && !attr[ai].disabled) return attr[ai];
      }
    } catch (eAt) {}

    var all = document.querySelectorAll('#u20bar > *, #u20bar button, #tabs > *, #tabs button, #u20pop button, .u20-pop button, .more-menu button, [data-more-pop] button, button, [role="button"], [role="tab"], a');
    var cap = Math.min(all.length, 380);
    var fallback = null;
    for (var i = 0; i < cap; i++) {
      var el = all[i];
      if (!el || !isDomUsable(el) || el.disabled || el.id === 'vlmAuto' || el.id === 'mswBtn') continue;
      if (el.closest && el.closest('#modeSw, #mswMenu, #chatLines, #u20lines, #logBox, #u20log')) continue;
      var inNavBar = !!(el.closest && el.closest('#u20bar, #tabs, #u20pop, .u20-pop, .more-menu, [data-more-pop]'));
      var t = cleanUiLabel((el.textContent || '') + ' ' + (el.getAttribute('title') || '') + ' ' + (el.getAttribute('aria-label') || ''));
      if (!t || t.length > 36) continue;
      for (var ei = 0; ei < spec.exact.length; ei++) {
        if (t === spec.exact[ei]) {
          if (inNavBar || spec.exact[ei].length >= 4) return el;
          if (!fallback) fallback = el;
        }
      }
      if (!fallback) {
        for (var si = 0; si < spec.starts.length; si++) {
          if (t.indexOf(spec.starts[si]) === 0) { fallback = el; break; }
        }
      }
    }
    return fallback;
  }

  function findMoreNavButton() {
    var ids = ['u20more', 'moreBtn', 'btnMore', 'tabMore'];
    for (var i = 0; i < ids.length; i++) {
      var b = document.getElementById(ids[i]);
      if (b && isDomUsable(b) && !b.disabled) return b;
    }
    var navs = document.querySelectorAll('#u20bar button, #tabs button, #u20bar > *, #tabs > *');
    for (var j = 0; j < navs.length; j++) {
      var el = navs[j];
      if (!el || !isDomUsable(el) || el.disabled) continue;
      var raw = String(el.textContent || '').trim();
      var t = cleanUiLabel(raw);
      if (t === 'them' || t === 'khac' || raw === '...' || raw === '⋯' || raw === '•••') return el;
    }
    return null;
  }

  function getIdleCollapseMs() {
    return 0;   // user 07/12: TAT han 'tu dong dong bang ton dong' (ThuGon) - nguoi dung tu dong bang
    var sec = (A.cfg && typeof A.cfg.idleCollapseSec === 'number') ? (A.cfg.idleCollapseSec | 0) : 60;
    if (sec <= 0) return 0;
    if (sec < 15) sec = 15;
    return sec * 1000;
  }

  async function closeStaleModalIfNeeded() {
    try {
      var idleMs = getIdleCollapseMs();
      if (idleMs <= 0) {
        A.staleModalSince = 0;
        return false;
      }
      var md = document.getElementById('modal');
      if (!md || md.classList.contains('hidden')) {
        A.staleModalSince = 0;
        return false;
      }
      if (isModalLocked() || isAuthOrProtectedModalOpen()) {
        A.staleModalSince = 0;
        return false;
      }
      if (window.__vlmStealth && (window.__vlmStealth.count | 0) > 0) {
        A.staleModalSince = 0;
        return false;
      }
      if (isUserControlling(Math.max(20000, idleMs))) {
        A.staleModalSince = 0;
        return false;
      }
      var now = Date.now();
      if (!A.staleModalSince) {
        A.staleModalSince = now;
        return false;
      }
      if (now - A.staleModalSince >= Math.max(30000, idleMs)) {
        A.staleModalSince = 0;
        await closeModalCleanly(md);
        if (ready('stale_modal_note', 60000)) {
          note('[Auto] Tu dong hop thoai ton dong tren tab de tiep tuc quet');
        }
        return true;
      }
    } catch (eSm) {}
    return false;
  }

  async function autoCollapseUiIfIdle() {
    try {
      return false;   // Da tat han tinh nang tu thu gon giao dien (gay lag)
      if (!A.cfg.on) return false;
      var idleMs = getIdleCollapseMs();
      if (idleMs <= 0) return false;
      var nowCol = Date.now();
      if (window.__isUserTouching || (nowCol - (A.userAt || 0)) < idleMs || (nowCol - (A.touchK || 0)) < idleMs) return false;
      var actEl = document.activeElement;
      if (actEl && (actEl.tagName === 'INPUT' || actEl.tagName === 'TEXTAREA' || actEl.isContentEditable)) return false;
      if (isModalLocked()) return false;
      if (isAuthOrProtectedModalOpen()) return false;
      if (window.__vlmStealth && (window.__vlmStealth.count | 0) > 0) return false;

      var didAny = false;
      var md = document.getElementById('modal');
      var pwdEl = document.querySelector('input[type=password]');
      if (pwdEl && isDomUsable(pwdEl)) return false;
      if (md && !md.classList.contains('hidden')) {
        var mdNa = noAccent(md.textContent || '').replace(/\s+/g, ' ').trim();
        if (mdNa.indexOf('dang nhap') >= 0 || mdNa.indexOf('mat khau') >= 0 || mdNa.indexOf('dang ky') >= 0 || mdNa.indexOf('chon nhan vat') >= 0 || mdNa.indexOf('otp') >= 0 || mdNa.indexOf('ma bao ve') >= 0) return false;
        await closeModalCleanly(md);
        didAny = true;
      }

      var dropIds = ['mswMenu', 'u20pop', 'u20zl'];
      for (var di = 0; di < dropIds.length; di++) {
        var de = document.getElementById(dropIds[di]);
        if (de && !de.classList.contains('hidden')) {
          try { de.classList.add('hidden'); } catch (eD) {}
          didAny = true;
        }
      }

      var isU20 = !!(document.body && document.body.classList.contains('u20'));
      if (isU20) {
        if (document.body.classList.contains('u20win')) {
          var wx = document.getElementById('u20wx');
          if (wx) { try { wx.click(); didAny = true; } catch (eWx) {} }
        }
        if (document.body.classList.contains('u2bagon')) {
          var bwx = document.getElementById('u2bwx');
          if (bwx) { try { bwx.click(); didAny = true; } catch (eBwx) {} }
        }
        if (document.body.classList.contains('u2rxw')) {
          var rwx = document.getElementById('u2rwx');
          if (rwx) { try { rwx.click(); didAny = true; } catch (eRwx) {} }
        }
      } else {
        var hasCompact = !!(document.body && document.body.classList.contains('compact'));
        if (!hasCompact) {
          var cBtn = document.getElementById('compactBtn');
          if (cBtn && !cBtn.disabled) {
            try { cBtn.click(); didAny = true; } catch (eCb) {}
          }
        }
      }
      return didAny;
    } catch (eCol) {}
    return false;
  }
  var canRunHiddenConsumable = function () {
    if (!A.cfg.on) return false;
    if (Date.now() - A.userAt <= 2500) return false;
    if (isModalLocked()) return false;
    if (isAuthOrProtectedModalOpen()) return false;
    var md = document.getElementById('modal');
    if (md && !md.classList.contains('hidden')) return false;
    return true;
  };

  function getUiScaleMetrics() {
    var vw = window.innerWidth || (document.documentElement && document.documentElement.clientWidth) || 360;
    var vh = window.innerHeight || (document.documentElement && document.documentElement.clientHeight) || 640;
    var compact = (vw <= 350 || vh <= 370);
    var ultraCompact = (vw <= 235 || vh <= 290);
    return {
      vw: vw,
      vh: vh,
      compact: compact,
      ultraCompact: ultraCompact,
      minBtnW: 1,
      minBtnH: 1,
      minSlot: 4,
      maxSlot: 180,
      minBagW: 16,
      minBagH: 16,
      minBarW: 6
    };
  }

  function ensureStealthCss() {
    try {
      var id = '__vlm_stealth_css';
      var st = document.getElementById(id);
      if (st && st.dataset && st.dataset.ver === '5') return;
      if (!st) {
        st = document.createElement('style');
        st.id = id;
        (document.head || document.documentElement).appendChild(st);
      }
      if (st.dataset) st.dataset.ver = '5';
      var sel = [
        '#modal', '#cModal', '#cfModal', '#confirmModal', '#itemModal', '#detailModal',
        '#popup', '.popup', '.modal', '[role="dialog"]', '[aria-modal="true"]',
        '.confirm', '[data-confirm]', '.modal-backdrop', '.modal-overlay', '.backdrop', '.overlay',
        '.swal2-container', '.sheet', '.drawer',
        '#mswMenu', '#u20zl', '#u20pop', '.u20-pop', '.u20-more', '.more-menu', '[data-more-pop]',
        '#panel', '#u2bagw', '#u2rxw', '#u20wh', '#u2bwh', '#u2rwh',
        'body.__vlm-was-compact #tabs',
        '#t-log', '#t-char', '#t-skill', '#t-forge', '#t-more',
        '#t-inv', '#t-bag', '#t-tui', '#p-inv', '#p-bag', '#p-tui',
        '#tab-inv', '#tab-bag', '#tab-tui', '#invTab', '#bagTab', '#tuiTab',
        '#invPane', '#bagPane', '#tuiPane', '#invPanel', '#bagPanel',
        '#u20inv', '#u20bagPane', '#u20tui', '#u20sheet', '#u20drawer', '#u20panel',
        '#t-quest', '#p-quest', '#questPane', '#questTab', '#nvPane',
        '#t-guild', '#t-bang', '#p-guild', '#p-bang', '#guildPane', '#bangPane', '#u20guildPane',
        '[data-vlm-stealth-hide="1"]'
      ];
      var p1 = [], p2 = [];
      for (var i = 0; i < sel.length; i++) {
        p1.push('html.__vlm-stealth ' + sel[i]);
        p1.push('html.__vlm-stealth ' + sel[i] + ' *');
        p2.push('html.__vlm-stealth ' + sel[i]);
      }
      st.textContent =
        p1.join(', ') + ' { ' +
        '  pointer-events: none !important; ' +
        '  transition: none !important; ' +
        '  animation: none !important; ' +
        '} ' +
        p2.join(', ') + ' { ' +
        '  opacity: 0.001 !important; ' +
        '  z-index: -9999 !important; ' +
        '  position: fixed !important; ' +
        '  left: -99999px !important; ' +
        '  top: -99999px !important; ' +
        '}';
    } catch (e) {}
  }

  function stealthObj() {
    if (!window.__vlmStealth || !window.__vlmStealth.hideNode) {
      var prevCount = (window.__vlmStealth && window.__vlmStealth.count) ? (window.__vlmStealth.count | 0) : 0;
      var isStealthCandidatePanel = function (el) {
        if (!el || el.nodeType !== 1 || el === document.body || el === document.documentElement) return false;
        if (el.id === 'vlmAuto' || el.id === 'mswBtn' || el.id === 'modeSw' || el.id === 'tabs' || el.id === 'u20bar') return false;
        if (el.closest && el.closest('#tabs, #u20bar, #modeSw, #chatLines, #u20lines, #logBox, #u20log')) return false;
        if (el.querySelector && el.querySelector('canvas, #tabs, #u20bar')) return false;
        var cls = String(el.className || '').toLowerCase();
        var eid = String(el.id || '').toLowerCase();
        if (cls.indexOf('modal') >= 0 || cls.indexOf('popup') >= 0 || cls.indexOf('dialog') >= 0 ||
            cls.indexOf('drawer') >= 0 || cls.indexOf('sheet') >= 0 || cls.indexOf('confirm') >= 0 ||
            cls.indexOf('overlay') >= 0 || cls.indexOf('backdrop') >= 0 ||
            eid.indexOf('modal') >= 0 || eid.indexOf('inv') >= 0 || eid.indexOf('bag') >= 0 ||
            eid.indexOf('quest') >= 0 || eid.indexOf('guild') >= 0 || eid.indexOf('bang') >= 0) {
          return true;
        }
        var tx = '';
        try { tx = noAccent(el.textContent || ''); } catch (eTx) {}
        if (tx.length >= 10 && tx.length <= 2600) {
          if (tx.indexOf('dung 1') >= 0 || tx.indexOf('dung het') >= 0 || tx.indexOf('mo rong') >= 0 ||
              tx.indexOf('ng.luong') >= 0 || tx.indexOf('knb khoa') >= 0 ||
              tx.indexOf('cua hang') >= 0 || tx.indexOf('huy theo doi') >= 0 || tx.indexOf('que hoa tuu') >= 0) {
            return true;
          }
        }
        try {
          var cs = window.getComputedStyle ? window.getComputedStyle(el) : null;
          if (cs && (cs.position === 'fixed' || cs.position === 'absolute') && (Number(cs.zIndex) || 0) >= 20) {
            var r = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
            if (r && r.width >= 90 && r.height >= 60) return true;
          }
        } catch (eCs) {}
        return false;
      };

      var obj = {
        count: prevCount,
        tagged: [],
        obs: null,
        hideNode: function (el) {
          if (!el || el.nodeType !== 1 || el === document.body || el === document.documentElement) return;
          if (el.querySelector && el.querySelector('canvas, #tabs, #u20bar')) return;
          try {
            if (el.getAttribute('data-vlm-stealth-hide') !== '1') {
              el.setAttribute('data-vlm-stealth-hide', '1');
              this.tagged.push(el);
            }
          } catch (eHn) {}
        },
        startObserver: function () {
          if (this.obs || !window.MutationObserver || !document.body) return;
          var self = this;
          try {
            this.obs = new MutationObserver(function (muts) {
              if (!self.count) return;
              for (var i = 0; i < muts.length; i++) {
                var m = muts[i];
                if (m.type === 'childList' && m.addedNodes) {
                  for (var j = 0; j < m.addedNodes.length; j++) {
                    var nd = m.addedNodes[j];
                    if (isStealthCandidatePanel(nd)) self.hideNode(nd);
                  }
                } else if (m.type === 'attributes' && m.target) {
                  if (isStealthCandidatePanel(m.target)) self.hideNode(m.target);
                }
              }
            });
            this.obs.observe(document.body, {
              childList: true,
              subtree: true,
              attributes: true,
              attributeFilter: ['class', 'style', 'hidden']
            });
          } catch (eObs) {}
        },
        stopObserver: function () {
          if (this.obs) {
            try { this.obs.disconnect(); } catch (eDis) {}
            this.obs = null;
          }
        },
        clearTagged: function () {
          var arr = this.tagged || [];
          this.tagged = [];
          for (var i = 0; i < arr.length; i++) {
            try { if (arr[i]) arr[i].removeAttribute('data-vlm-stealth-hide'); } catch (eRm) {}
          }
          try {
            var leftover = document.querySelectorAll('[data-vlm-stealth-hide="1"]');
            for (var k = 0; k < leftover.length; k++) leftover[k].removeAttribute('data-vlm-stealth-hide');
          } catch (eRm2) {}
        },
        enter: function () {
          ensureStealthCss();
          var wasZero = ((this.count | 0) === 0);
          this.count = (this.count | 0) + 1;
          try { document.documentElement.classList.add('__vlm-stealth'); } catch (e) {}
          if (wasZero) {
            try {
              if (document.body && document.body.classList.contains('compact')) {
                this.restoreCompact = true;
                document.body.classList.add('__vlm-was-compact');
                document.body.classList.remove('compact');
              } else {
                this.restoreCompact = false;
              }
            } catch (eCp0) {}
          }
          this.startObserver();
        },
        leave: function () {
          this.count = Math.max(0, (this.count | 0) - 1);
          if (this.count === 0) {
            var self = this;
            self.stopObserver();
            setTimeout(function () {
              if (window.__vlmStealth && window.__vlmStealth.count === 0) {
                try {
                  if (self.restoreCompact && document.body) {
                    document.body.classList.add('compact');
                    document.body.classList.remove('__vlm-was-compact');
                    self.restoreCompact = false;
                  }
                } catch (eCp1) {}
                self.clearTagged();
                try { document.documentElement.classList.remove('__vlm-stealth'); } catch (e) {}
              }
            }, 150);
          }
        }
      };
      window.__vlmStealth = obj;
    }
    return window.__vlmStealth;
  }

  function isModalLocked() {
    return (window.__vlmModalLockUntil || 0) > Date.now();
  }

  async function waitModalLockFree(maxWaitMs) {
    var deadline = Date.now() + (maxWaitMs || 8000);
    while (isModalLocked() && Date.now() < deadline) {
      await sleep(140);
    }
    return !isModalLocked();
  }

  function lockModal(ms) {
    window.__vlmModalLockUntil = Date.now() + (ms || 15000);
  }

  function unlockModal() {
    window.__vlmModalLockUntil = 0;
  }

  async function closeModalCleanly(md) {
    try {
      if (md && !md.classList.contains('hidden')) {
        var x = document.getElementById('mClose');
        if (x) { try { x.click(); } catch (e) {} }
        var end1 = Date.now() + 350;
        while (!md.classList.contains('hidden') && Date.now() < end1) await sleep(60);
      }
      if (md && !md.classList.contains('hidden')) {
        var mBtns = md.querySelectorAll('.close, [data-close], button, [role="button"]');
        for (var mb = 0; mb < Math.min(mBtns.length, 40); mb++) {
          var cb = mBtns[mb];
          if (!cb || cb.disabled) continue;
          var ct0 = noAccent(cb.textContent || '').replace(/\s+/g, ' ').trim();
          if (ct0 === 'x' || ct0 === '×' || ct0 === 'dong' || ct0 === 'dong lai' || (cb.classList && cb.classList.contains('close'))) {
            try { cb.click(); } catch (eCb) {}
            break;
          }
        }
        var end1b = Date.now() + 250;
        while (!md.classList.contains('hidden') && Date.now() < end1b) await sleep(60);
      }
      if (md && !md.classList.contains('hidden')) {
        try { md.click(); } catch (e) {}
        try { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, which: 27, bubbles: true })); } catch (eEsc) {}
        var end2 = Date.now() + 250;
        while (!md.classList.contains('hidden') && Date.now() < end2) await sleep(60);
      }
      var extras = document.querySelectorAll('#cModal, #cfModal, #confirmModal, #itemModal, #detailModal, .confirm, [data-confirm]');
      for (var ei = 0; ei < extras.length; ei++) {
        var ov = extras[ei];
        if (!ov || (ov.classList && ov.classList.contains('hidden'))) continue;
        var closeBtn = ov.querySelector('#mClose, .close, [data-close], button, [role="button"]');
        if (closeBtn && isVis(closeBtn)) {
          var ct = noAccent(closeBtn.textContent || '');
          if (ct === 'x' || ct === 'dong' || ct === 'dong lai' || ct === 'huy' || ct === 'khong' || (closeBtn.classList && closeBtn.classList.contains('close'))) {
            try { closeBtn.click(); } catch (e2) {}
          }
        }
        try { ov.classList.add('hidden'); } catch (e3) {}
      }
      var strayPops = document.querySelectorAll('#mswMenu, #u20pop, .u20-pop, .u20-more, .more-menu, [data-more-pop]');
      for (var sp = 0; sp < strayPops.length; sp++) {
        try { strayPops[sp].classList.add('hidden'); } catch (e4) {}
      }
    } catch (e) {}
  }

  var modalCuaTa = function (md, moAt, dungBang) {
    return !!md && (A.userAt === moAt || document.documentElement.classList.contains('__vlm-stealth')) &&
      !md.classList.contains('hidden') && dungBang();
  };

  var isVis = function (el) {
    return isDomUsable(el);
  };

  var fillInp = function (inp, valStr) {
    if (!inp) return;
    try { inp.focus(); } catch (e) {}
    try {
      if (inp._valueTracker && typeof inp._valueTracker.setValue === 'function') {
        inp._valueTracker.setValue('');
      }
    } catch (e) {}
    try {
      var desc = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value');
      if (desc && desc.set) desc.set.call(inp, valStr);
      else inp.value = valStr;
    } catch (e) {
      inp.value = valStr;
    }
    try { inp.dispatchEvent(new Event('input', { bubbles: true })); } catch (e) {}
    try { inp.dispatchEvent(new Event('change', { bubbles: true })); } catch (e) {}
    try { inp.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true, key: '0' })); } catch (e) {}
  };

  var prevKey = function () {
    var who = dayWho();
    return 'vlm_auto_prev' + (who ? '_' + who : '');
  };
  var prevGet = function () {
    try { return localStorage.getItem(prevKey()) || localStorage.getItem('vlm_auto_prev'); } catch (e) { return null; }
  };
  var prevSet = function (m) {
    try {
      var k = prevKey();
      if (m) localStorage.setItem(k, m);
      else { localStorage.removeItem(k); localStorage.removeItem('vlm_auto_prev'); }
    } catch (e) {}
  };

  var towerLockKey = function () {
    var who = dayWho();
    return 'vlm_auto_tower_lock' + (who ? '_' + who : '');
  };
  var towerLockGet = function () {
    try {
      return localStorage.getItem(towerLockKey()) === '1' || localStorage.getItem('vlm_auto_tower_lock') === '1';
    } catch (e) { return false; }
  };

  var dayClear = function (k) {
    try {
      localStorage.removeItem(dayKey(k));
      localStorage.removeItem('vlm_auto_' + k);
    } catch (e) {}
  };
  var towerLockSet = function (on) {
    try {
      var k = towerLockKey();
      if (on) {
        localStorage.setItem(k, '1');
        localStorage.setItem('vlm_auto_tower_lock', '1');
      } else {
        localStorage.removeItem(k);
        localStorage.removeItem('vlm_auto_tower_lock');
      }
    } catch (e) {}
  };

  var MODE_VI = { farm: 'Luyện Công', dg: 'Phó Bản', tower: 'Leo Tháp', quest: 'Nhiệm Vụ' };
  var pbXong = function () { return dayGet('pbx') > 0; };
  // Sat Thu KHONG co gioi han luot/ngay: chi xong khi Lenh Bai Sat Thu trong tui = 0 (hoac tat Sat Thu). Khong doan theo thoi gian.
  // Sat Thu bat trong cai dat VA du cap (stMinLv: user muon tam cap 160 moi san Sat Thu de toi uu exp chuyen sinh)
  var stOn = function () {
    try {
      if (!A.cfg || !A.cfg.st) return false;
      var mn = A.cfg.stMinLv | 0, mx = A.cfg.stMaxLv | 0, lvN = (A.info && (A.info.lvl | 0)) || 0;
      if (mn > 0 && lvN > 0 && lvN < mn) return false;
      // Ket thuc Sat Thu o cap (user 08/12: cap 200 la toi da, khong nhan exp nua -> chuyen Thap)
      if (mx > 0 && mx > mn && lvN >= mx) return false;   // cap ket thuc phai lon hon cap bat dau
      return true;
    } catch (e) { return !!(A.cfg && A.cfg.st); }
  };
  var stXong = function () {
    try {
      if (!stOn()) return true;
      var lb0 = (A.info && typeof A.info.lb === 'number') ? (A.info.lb | 0) : -1;
      return lb0 === 0;
    } catch (e) { return false; }
  };


  async function api(act, arg, ms) {
    var runOne = async function () {
      arg = arg || {};
      ms = ms || 45000;
      var waitOldEnd = Date.now() + 5000;
      while (document.getElementById('vlmAuto') && Date.now() < waitOldEnd) {
        await sleep(90);
      }
      var md = document.getElementById('modal');
      var guardStealth = (act !== 'info' && act !== 'cheDo' && !isModalLocked() && (!md || md.classList.contains('hidden')));
      if (guardStealth) stealthObj().enter();
      var b = document.createElement('button');
      b.id = 'vlmAuto';
      b.type = 'button';
      b.style.display = 'none';
      b.dataset.act = act;
      b.dataset.arg = JSON.stringify(arg);
      (document.body || document.documentElement).appendChild(b);
      try {
        b.click();
        var end = Date.now() + ms;
        while (!b.dataset.xong && Date.now() < end) await sleep(120);
        if (!b.dataset.xong) return { ok: false, why: 'hết giờ' };
        try { return JSON.parse(b.dataset.kq || '{}'); } catch (e) { return { ok: false, why: 'kết quả lạ' }; }
      } finally {
        try { b.remove(); } catch (e) {}
        if (guardStealth) {
          await closeModalCleanly(md);
          stealthObj().leave();
        }
      }
    };
    var prev = window.__vlmApiQueue || Promise.resolve();
    var next = prev.then(runOne, runOne);
    window.__vlmApiQueue = next.then(function () {}, function () {});
    return next;
  }

  function readDomModeFallback() {
    try {
      var mBtn = document.getElementById('mswBtn');
      var txt = mBtn ? noAccent(mBtn.textContent || '') : '';
      if (!txt) {
        var btns = document.querySelectorAll('button, [role="button"], .btn');
        var cap = Math.min(btns.length, 160);
        for (var i = 0; i < cap; i++) {
          var bt = noAccent(btns[i].textContent || '');
          if (bt.indexOf('che do:') === 0 || bt.indexOf('che do ') === 0) { txt = bt; break; }
        }
      }
      if (txt.indexOf('nhiem vu') >= 0 || txt.indexOf('da tau') >= 0) return 'quest';
      if (txt.indexOf('pho ban') >= 0) return 'dg';
      if (txt.indexOf('leo thap') >= 0) return 'tower';
      if (txt.indexOf('luyen cong') >= 0) return 'farm';
    } catch (eM) {}
    return '';
  }

  function buildFallbackInfoFromState() {
    var domMode = readDomModeFallback();
    var st = (A.st && Date.now() - A.stT < 30000) ? A.st : {};
    var curMode = st.mode || domMode || (A.info && A.info.mode) || 'farm';
    var lvl = (typeof st.lvl === 'number' && st.lvl > 0) ? st.lvl : ((A.info && A.info.lvl) || 100);
    var dtObj = (st.dt && typeof st.dt === 'object') ? st.dt : ((A.info && A.info.dt) || { today: 0, max: 200, con: 200, du: false });
    return {
      ok: true,
      _fallback: true,
      lvl: lvl,
      mode: curMode,
      dt: dtObj,
      ldt: (typeof st.ldt === 'number') ? st.ldt : ((A.info && A.info.ldt) || 0),
      lb: (typeof st.lb === 'number') ? st.lb : ((A.info && A.info.lb) || 0),
      dg: !!(st.dg || st.noi === 'phoban'),
      tower: !!(st.tower || st.noi === 'thap' || isInTowerNow()),
      sat: !!(st.sat || st.noi === 'satthu'),
      dead: !!(st.dead || st.trongThuong)
    };
  }

  async function info() {
    var i = await api('info', {}, 6500);
    if (i && i.ok) {
      A.infoFailStreak = 0;
      if (i.mode) {
        // Chan doan: du lieu game bao 1 che do, nut "Che do" tren man hinh bao che do khac
        var dmChk = readDomModeFallback();
        if (dmChk !== (A.lastModeChk || '') || i.mode !== (A.lastModeApi || '')) {
          A.lastModeChk = dmChk; A.lastModeApi = i.mode;
          if (dmChk && dmChk !== i.mode) note('[CheDo] Lech: du lieu game=' + i.mode + ' | nut tren man hinh=' + dmChk);
          else if (!dmChk && ready('chedo_nodom', 600000)) note('[CheDo] Khong doc duoc nut "Che do" tren man hinh (du lieu game=' + i.mode + ')');
        }
      }
      if (!i.mode) {
        var dm = readDomModeFallback();
        if (dm) i.mode = dm;
      }
      A.info = i;
      A.infoWhy = '';
      A.infoAt = Date.now();
      A.lastGoodInfo = i;
      return i;
    }
    A.infoFailStreak = (A.infoFailStreak | 0) + 1;
    A.infoWhy = (i && i.why) ? String(i.why) : '';
    var fb = buildFallbackInfoFromState();
    A.info = fb;
    return fb;
  }

  async function troThu(I) {
    var dt = I.dt || {};
    if (A.cfg.thapNeDon) {
      // CHI Leo Thap: game khong duoc tu goi Sat Thu / tu lam Da Tau (truoc day van bat -> dang o Thap bi keo di danh Sat Thu)
      if ((I.autoSt || dt.auto || I.autoLdt) && ready('tt_off_thap', 120000)) {
        var rT = await api('troThu', { dt: false, ldt: false, st: false, off: true, tat: ['dt', 'ldt', 'st'] });
        var dT = '';
        try { dT = JSON.stringify(rT || {}).slice(0, 160); } catch (eJ0) {}
        note('[Thap] CHI Leo Thap: yeu cau game TAT Tro thu (tu goi Sat Thu=' + (I.autoSt ? 1 : 0) + ', Da Tau=' + ((dt.auto || I.autoLdt) ? 1 : 0) + '); phan hoi: ' + dT);
      }
      return;
    }
    // Tat Da Tau trong cai dat auto nhung Tro thu cua game van dang tu lam Da Tau -> yeu cau game TAT di (thu nhieu ten truong, ghi log ket qua de doi chieu)
    if (!A.cfg.dt && (dt.auto || I.autoLdt) && ready('tt_off', 120000)) {
      var rOff = await api('troThu', { dt: false, ldt: false, st: stOn(), off: true, tat: ['dt', 'ldt'] });
      var dumpOff = '';
      try { dumpOff = JSON.stringify(rOff || {}).slice(0, 160); } catch (eJ) {}
      note('[DT] Da Tau dang TAT trong auto nhung game van bat Tro thu Da Tau (auto=' + (dt.auto ? 1 : 0) + ', autoLdt=' + (I.autoLdt ? 1 : 0) + ') -> yeu cau tat; phan hoi: ' + dumpOff);
      return;
    }
    // Chua du cap Sat Thu (stMinLv) ma game dang bat 'Tu goi Sat Thu' -> tat di, KHONG tu bat lai (user tat tay roi auto bat lai)
    if (A.cfg.st && !stOn() && I.autoSt && ready('tt_st_lv', 120000)) {
      var rSl = await api('troThu', { dt: !!A.cfg.dt, ldt: !!A.cfg.dt, st: false, off: true, tat: ['st'] });
      var dSl = ''; try { dSl = JSON.stringify(rSl || {}).slice(0, 120); } catch (eJs) {}
      var mxL = A.cfg.stMaxLv | 0, overMax = mxL > 0 && (I.lvl | 0) >= mxL;
      note('[ST] ' + (overMax ? 'Da dat cap ket thuc ' + mxL : 'Chua du cap ' + (A.cfg.stMinLv | 0)) + ' (dang cap ' + (I.lvl | 0) + ') -> tat "Tu goi Sat Thu" cua game' + (overMax ? ', bo Sat Thu -> lam viec khac / Thap' : '') + '; phan hoi: ' + dSl);
      return;
    }
    var can = (A.cfg.dt && (!dt.auto || !I.autoLdt)) || (stOn() && !I.autoSt);
    if (!can || !ready('tt', 60000)) return;
    var r = await api('troThu', { dt: !!A.cfg.dt, ldt: !!A.cfg.dt, st: stOn() });
    if (r && r.ok && r.bat && r.bat.length) {
      var ten = { dt: 'Dã Tẩu tự trả / nhận', ldt: 'tự dùng Lệnh Bài Dã Tẩu', st: 'tự gọi Sát Thủ' };
      var ds = [];
      for (var i = 0; i < r.bat.length; i++) if (ten[r.bat[i]]) ds.push(ten[r.bat[i]]);
      note('bật Trợ thủ: ' + ds.join(', '));
    }
  }

  async function khan(I) {
    if (!A.cfg.khan) return;
    if (I && I.khan) { dayAdd('khanDone', 1); return; }
    if (dayGet('khanDone') > 0) return;
    if (I.dg || I.tower || I.sat || I.dead || !ranh() || !ready('khan', 90000)) return;
    A.khanTry = (A.khanTry && A.khanTry.d === vnTradeDay()) ? A.khanTry : { d: vnTradeDay(), n: 0 };
    A.khanTry.n++;
    var r = await api('khan', {}, 60000);
    if (r && r.ok && r.xong) {
      var I2 = await info();
      if (I2 && I2.khan) {
        dayAdd('khanDone', 1);
        note('khấn tượng: +20% kinh nghiệm 8 giờ (xong hôm nay)');
      }
    }
  }

  var BUFF_SCAN_MAX_MS = 15 * 60000;
  var BUFF_RENEW_LEAD_MS = 15000; // Căn trước 15 giây khi vật phẩm tiêu hao sắp hết

  function classifyBuffKind(rawMeta, allowShortApiTokens) {
    var n = noAccent(rawMeta || '');
    if (!n) return null;
    if (n.indexOf('tien thao lo dac biet') >= 0 ||
        n.indexOf('tien_thao_lo_dac_biet') >= 0 ||
        (n.indexOf('tien thao') >= 0 && n.indexOf('dac biet') >= 0) ||
        /(?:^|[^a-z0-9])(ttsp|tt2|ttdb|tt_db)(?:$|[^a-z0-9])/.test(n)) {
      return 'tt2';
    }
    if (n.indexOf('tien thao lo') >= 0 ||
        n.indexOf('tien_thao') >= 0 ||
        /(?:^|[^a-z0-9])ttl(?:$|[^a-z0-9])/.test(n) ||
        (allowShortApiTokens && /(?:^|[^a-z0-9])tt(?:$|[^a-z0-9])/.test(n))) {
      return 'ttl';
    }
    if (n.indexOf('que hoa tuu') >= 0 ||
        n.indexOf('que hoa') >= 0 ||
        n.indexOf('quehoa') >= 0 ||
        n.indexOf('que_hoa') >= 0 ||
        /(?:^|[^a-z0-9])(qht|qhtuu)(?:$|[^a-z0-9])/.test(n) ||
        (allowShortApiTokens && /(?:^|[^a-z0-9])tuu(?:$|[^a-z0-9])/.test(n))) {
      return 'qht';
    }
    return null;
  }

  function isBuffTimerExpired(txt) {
    var t = noAccent(txt || '');
    if (!t) return false;
    return /^(0+(:0+)+|0+\s*[smhdpg]|het|expired|n\/a)$/.test(t);
  }

  // Phân tích thời gian còn lại của buff trên HUD (hỗ trợ cả màn hình ngang/dọc: 4m, 7h, 18h, 1h30m, 04:32, 45s, 12p, 1g20p)
  function parseBuffDurationMs(txt) {
    var t = noAccent(txt || '');
    if (!t || isBuffTimerExpired(t)) return 0;

    // Dạng HH:MM:SS hoặc MM:SS
    var col = /(\d{1,2}):(\d{2})(?::(\d{2}))?/.exec(t);
    if (col) {
      if (col[3] !== undefined) {
        return ((Number(col[1]) * 3600) + (Number(col[2]) * 60) + Number(col[3])) * 1000;
      }
      return ((Number(col[1]) * 60) + Number(col[2])) * 1000;
    }

    // Dạng đơn vị: d/ngay, h/g/gio, m/p/phut, s/giay (ví dụ: 4m, 7h, 18h, 1h30m, 45s)
    var totalMs = 0;
    var matched = false;
    var re = /(\d+)\s*(ngay|d|gio|h|g|phut|m|p|giay|s)/g;
    var m;
    while ((m = re.exec(t)) !== null) {
      var val = Number(m[1]);
      var unit = m[2];
      if (!isFinite(val)) continue;
      matched = true;
      if (unit === 'd' || unit === 'ngay') totalMs += val * 86400000;
      else if (unit === 'h' || unit === 'g' || unit === 'gio') totalMs += val * 3600000;
      else if (unit === 'm' || unit === 'p' || unit === 'phut') totalMs += val * 60000;
      else if (unit === 's' || unit === 'giay') totalMs += val * 1000;
    }
    if (matched) return totalMs;
    return -1; // Đang bật nhưng không ghi rõ thời gian
  }

  function apiValToMs(v, isMsField) {
    var n = Number(v);
    if (!isFinite(n) || n <= 0) return 0;
    if (isMsField) return n;
    // Nếu lớn hơn 7 ngày tính theo giây (> 604800) thì coi là milliseconds
    return n > 604800 ? n : (n * 1000);
  }

  function extractNodeMeta(el) {
    if (!el) return '';
    var parts = [];
    var pushSafe = function (val) {
      if (!val) return;
      var s = String(val).trim();
      if (!s || s.indexOf('data:') === 0 || s.length > 180) return;
      parts.push(s);
    };
    try {
      pushSafe(el.id);
      if (typeof el.className === 'string') pushSafe(el.className);
      var attrs = [
        'title', 'aria-label', 'alt', 'src', 'data-k', 'data-key', 'data-id',
        'data-buff', 'data-effect', 'data-name', 'data-type', 'data-item',
        'data-tip', 'data-tooltip', 'data-title', 'data-label', 'data-desc'
      ];
      for (var i = 0; i < attrs.length; i++) {
        var v = el.getAttribute ? el.getAttribute(attrs[i]) : null;
        if (v) pushSafe(v);
      }
      var imgs = el.querySelectorAll ? el.querySelectorAll('img') : [];
      var imgCap = Math.min(imgs.length, 4);
      for (var j = 0; j < imgCap; j++) {
        var img = imgs[j];
        pushSafe(img.getAttribute('src'));
        pushSafe(img.getAttribute('alt'));
        pushSafe(img.getAttribute('title'));
        pushSafe(img.getAttribute('data-k'));
        pushSafe(img.getAttribute('data-name'));
        pushSafe(img.getAttribute('data-tip'));
        pushSafe(img.getAttribute('data-tooltip'));
      }
      var rawTxt = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (rawTxt) parts.push(rawTxt.length > 260 ? rawTxt.slice(0, 260) : rawTxt);
    } catch (e) {}
    return parts.join(' ');
  }

  // Tra ve ca trang thai bat/tat lan thoi gian con lai (ms) cua tung vat pham tieu hao
  function scanHudBuffs(I) {
    var found = { ttl: false, tt2: false, qht: false, rem: { ttl: 0, tt2: 0, qht: 0 } };
    var recordBuff = function (kind, ms) {
      if (!kind) return;
      if (ms > 0) {
        found[kind] = true;
        if (ms > found.rem[kind]) found.rem[kind] = ms;
      } else if (ms < 0) {
        found[kind] = true;
        if (found.rem[kind] === 0) found.rem[kind] = 5 * 60000;
      }
    };

    try {
      var checkApiBuffSource = function (src) {
        if (!src || typeof src !== 'object') return;
        if (src.tt > 0) recordBuff('ttl', apiValToMs(src.tt, false));
        if (src.ttl > 0) recordBuff('ttl', apiValToMs(src.ttl, false));
        if (src.tt2 > 0) recordBuff('tt2', apiValToMs(src.tt2, false));
        if (src.ttsp > 0) recordBuff('tt2', apiValToMs(src.ttsp, false));
        if (src.qhtMs > 0) recordBuff('qht', apiValToMs(src.qhtMs, true));
        if (src.qht > 0) recordBuff('qht', apiValToMs(src.qht, false));
        if (src.queHoaTuu > 0) recordBuff('qht', apiValToMs(src.queHoaTuu, false));
        if (src.tuu > 0) recordBuff('qht', apiValToMs(src.tuu, false));
        if (src.buffs && typeof src.buffs === 'object') {
          var entries = Array.isArray(src.buffs) ? src.buffs : Object.keys(src.buffs);
          for (var ei = 0; ei < entries.length; ei++) {
            var entry = Array.isArray(src.buffs) ? entries[ei] : { k: entries[ei], v: src.buffs[entries[ei]] };
            var label = typeof entry === 'string'
              ? entry
              : ((entry && (entry.name || entry.ten || entry.k || entry.key || entry.id || entry.type)) || '');
            var isMs = !!(entry && typeof entry === 'object' && entry.ms !== undefined);
            var rem = (entry && typeof entry === 'object')
              ? (entry.ms !== undefined ? entry.ms : (entry.v !== undefined ? entry.v : (entry.rem !== undefined ? entry.rem : (entry.left !== undefined ? entry.left : (entry.sec !== undefined ? entry.sec : 1)))))
              : 1;
            var ek = classifyBuffKind(label, true);
            if (ek && Number(rem) > 0) recordBuff(ek, apiValToMs(rem, isMs));
          }
        }
      };

      checkApiBuffSource(I);
      if (A.st && Date.now() - A.stT < 90000) checkApiBuffSource(A.st);

      // Quét vùng hiển thị buff phía trên bên trái màn hình (tối ưu cho cả màn hình ngang & dọc, ngay trên Tổ đội)
      var anchorBottom = Math.max(190, Math.min(340, Math.floor((window.innerHeight || 600) * 0.52)));
      var anchorRight = Math.max(260, Math.floor((window.innerWidth || 800) * 0.85));
      try {
        var anchorCands = [document.getElementById('mswBtn'), document.getElementById('modeSw')];
        var smallBtns = document.querySelectorAll('button, div, span, a');
        for (var ai = 0; ai < smallBtns.length; ai++) {
          var ancEl = smallBtns[ai];
          if (!isVis(ancEl)) continue;
          var ancTxt = noAccent(ancEl.textContent || '');
          if (ancTxt.indexOf('che do') === 0 || ancTxt.indexOf('to doi') >= 0) {
            if (ancTxt.length <= 40) anchorCands.push(ancEl);
          }
        }
        for (var ac = 0; ac < anchorCands.length; ac++) {
          var aEl = anchorCands[ac];
          if (!aEl || !isVis(aEl) || !aEl.getBoundingClientRect) continue;
          var ar = aEl.getBoundingClientRect();
          if (ar && ar.top > 0 && ar.top < window.innerHeight * 0.6 && ar.left < anchorRight) {
            anchorBottom = Math.max(anchorBottom, Math.ceil(ar.top) + 40);
          }
        }
      } catch (eAnc) {}

      var seen = [];
      var pushCand = function (el) {
        if (!el || seen.indexOf(el) >= 0) return;
        if (el.closest && el.closest('#modal, #chatLines, #u20lines, #logBox, #u20log, #u20bar')) return;
        if (el.id === 'buffs' || el.id === 'buffBar' || el.id === 'topBuffs') return;
        if (!isVis(el)) return;
        var childImgs = el.querySelectorAll ? el.querySelectorAll('img').length : 0;
        if (childImgs > 1) return;
        var nestedSlots = el.querySelectorAll ? el.querySelectorAll('.buff, .buff-item, .buff-slot, [data-buff], [data-effect]').length : 0;
        if (nestedSlots > 0) return;
        seen.push(el);
      };

      var buffDom = document.querySelectorAll(
        '#buffs > *, #buffBar > *, #topBuffs > *, ' +
        '.buff, .buff-item, .buff-slot, [data-buff], [data-effect]'
      );
      for (var bi = 0; bi < buffDom.length; bi++) pushCand(buffDom[bi]);

      if (seen.length === 0) {
        var topNodes = document.querySelectorAll('div, span, a, img');
        var scanCap = Math.min(topNodes.length, 480);
        for (var ti = 0; ti < scanCap; ti++) {
          var tn = topNodes[ti];
          if (seen.indexOf(tn) >= 0) continue;
          if (!isVis(tn) || !tn.getBoundingClientRect) continue;
          if (tn.closest && tn.closest('#modal, #chatLines, #u20lines, #logBox, #u20log, #u20bar')) continue;
          var rect = tn.getBoundingClientRect();
          if (!rect || rect.bottom <= 0 || rect.top > anchorBottom || rect.left > anchorRight) continue;
          if (rect.width > 160 || rect.height > 160) continue;
          var hasImgOrTitle = !!(tn.tagName === 'IMG' || tn.getAttribute('title') || tn.getAttribute('aria-label') ||
            tn.getAttribute('data-buff') || tn.getAttribute('data-tip') || tn.getAttribute('data-tooltip') ||
            (tn.querySelector && tn.querySelector('img')));
          if (hasImgOrTitle) pushCand(tn);
        }
      }

      for (var si = 0; si < seen.length; si++) {
        var bEl = seen[si];
        var bTxt = (bEl.textContent || '').trim();
        if (isBuffTimerExpired(bTxt)) continue;
        var allowShort = !!(bEl.getAttribute && (bEl.getAttribute('data-buff') || bEl.getAttribute('data-k') || bEl.getAttribute('data-key'))) || !!(bEl.closest && bEl.closest('#buffs, #buffBar, #topBuffs, .buff, .buff-item, .buff-slot'));
        var kind = classifyBuffKind(extractNodeMeta(bEl), allowShort);
        if (kind) {
          var parsedMs = parseBuffDurationMs(bTxt);
          if (parsedMs === 0) continue;
          recordBuff(kind, parsedMs);
        }
      }
    } catch (eScan) {}
    return found;
  }

  function matchConsumableRowText(rtNA, kind) {
    if (!rtNA || rtNA.length > 520) return false;
    if (kind === 'ttl') return rtNA.indexOf('tien thao lo') >= 0 && rtNA.indexOf('dac biet') < 0;
    if (kind === 'tt2') return rtNA.indexOf('tien thao lo dac biet') >= 0 || (rtNA.indexOf('tien thao') >= 0 && rtNA.indexOf('dac biet') >= 0);
    if (kind === 'qht') return rtNA.indexOf('que hoa tuu') >= 0 || rtNA.indexOf('que hoa') >= 0 || rtNA.indexOf('quehoa') >= 0;
    return false;
  }

  function stripCountText(raw) {
    return noAccent(raw || '')
      .replace(/\(\s*\d+\s*(?:\/\s*\d+)?\s*\)/g, ' ')
      .replace(/\[\s*\d+\s*\]/g, ' ')
      .replace(/^[^a-z0-9]+/i, '')
      .replace(/[^a-z0-9]+$/i, '')
      .replace(/\s+\d+(?:\/\d+)?$/, '')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function matchConsumableTabBtn(root, subTabNames) {
    if (!root) return null;
    var tabs = root.querySelectorAll('#invTabs button, #bagTabs button, .bag-tabs button, .subtabs button, [role="tab"], button, a');
    for (var i = 0; i < tabs.length; i++) {
      if (!isVis(tabs[i]) || tabs[i].disabled) continue;
      var t = stripCountText(tabs[i].textContent || '');
      if (subTabNames.indexOf(t) >= 0) return tabs[i];
    }
    return null;
  }

  function cleanUiLabel(raw) {
    return noAccent(String(raw || ''))
      .replace(/\(\s*\d+(?:\s*\/\s*\d+)?\s*\)/g, ' ')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function isBagPanelText(rawTxt) {
    var raw = String(rawTxt || '');
    var t = cleanUiLabel(raw);
    if (!t) return false;
    var hasMoRong = t.indexOf('mo rong') >= 0;
    var hasSort = t.indexOf('moi nhat') >= 0 || t.indexOf('sap xep') >= 0 || t.indexOf('pham chat') >= 0;
    var hasCur = (t.indexOf('ng luong') >= 0 || t.indexOf('ngan luong') >= 0) &&
                 (t.indexOf('kim ng bao') >= 0 || t.indexOf('knb khoa') >= 0);
    var hasCap = /\b\d{1,3}\s*\/\s*\d{2,3}\b/.test(raw);
    if (hasMoRong && (hasCur || hasCap || hasSort)) return true;
    if (hasCap && hasCur) return true;
    return false;
  }

  function findInlineBagByMoRong() {
    try {
      var btns = document.querySelectorAll('button, [role="button"], a, span, div');
      var cap = Math.min(btns.length, 420);
      var moRongEl = null;
      for (var i = 0; i < cap; i++) {
        var el = btns[i];
        if (!el || !isVis(el) || el.id === 'vlmAuto' || el.id === 'mswBtn') continue;
        if ((el.tagName === 'DIV' || el.tagName === 'SPAN') && el.children && el.children.length > 2) continue;
        if (el.closest && el.closest('#modal, #tabs, #u20bar, #chatLines, #u20lines, #logBox, #u20log')) continue;
        if (cleanUiLabel(el.textContent || '') === 'mo rong') {
          moRongEl = el;
          break;
        }
      }
      if (!moRongEl) return null;
      var cur = moRongEl.parentElement;
      var best = null;
      for (var d = 0; d < 7 && cur && cur !== document.body && cur !== document.documentElement; d++) {
        if (cur.querySelector && cur.querySelector('canvas')) break;
        if (cur.id === 'app' || cur.id === 'root' || cur.id === 'game') break;
        var tx = cur.textContent || '';
        if (isBagPanelText(tx)) {
          best = cur;
        }
        cur = cur.parentElement;
      }
      return best;
    } catch (eMr) {}
    return null;
  }

  function findVisibleBagRootNow() {
    var md = document.getElementById('modal');
    var inlineBag = findInlineBagByMoRong();
    if (inlineBag && isVis(inlineBag)) {
      return { root: inlineBag, md: md, mode: 'tab' };
    }
    if (md && !md.classList.contains('hidden')) {
      var mb = document.getElementById('mBody') || md;
      var rawMb = mb.textContent || '';
      var mt = cleanUiLabel(rawMb);
      if (isBagPanelText(rawMb) || mt.indexOf('hanh trang') >= 0 || mt.indexOf('tui do') >= 0 ||
          (mt.indexOf('vat pham') >= 0 && (mt.indexOf('trang bi') >= 0 || mt.indexOf('que hoa') >= 0 || mt.indexOf('tien thao') >= 0))) {
        return { root: mb, md: md, mode: 'modal' };
      }
    }
    var paneIds = [
      't-inv', 't-bag', 't-tui', 'p-inv', 'p-bag', 'p-tui',
      'tab-inv', 'tab-bag', 'tab-tui', 'invTab', 'bagTab', 'tuiTab',
      'invPane', 'bagPane', 'tuiPane', 'invPanel', 'bagPanel',
      'u20inv', 'u20bagPane', 'u20tui', 'u20sheet', 'u20drawer', 'u20panel', 'inv', 'bag', 'tui'
    ];
    for (var pi = 0; pi < paneIds.length; pi++) {
      var pe = document.getElementById(paneIds[pi]);
      if (pe && isVis(pe)) {
        return { root: pe, md: md, mode: 'tab' };
      }
    }
    var activePanes = document.querySelectorAll(
      '[data-pane="inv"], [data-pane="bag"], [data-pane="tui"], ' +
      '.tab-pane.active, .pane.on, .tab-content > .active, .sheet.open, .drawer.open'
    );
    for (var ai = 0; ai < activePanes.length; ai++) {
      var ap = activePanes[ai];
      if (!ap || !isVis(ap)) continue;
      if (ap.querySelector && ap.querySelector('canvas, #tabs, #u20bar')) continue;
      var rawAp = ap.textContent || '';
      var at = cleanUiLabel(rawAp);
      if (isBagPanelText(rawAp) || at.indexOf('hanh trang') >= 0 || at.indexOf('tui do') >= 0 ||
          at.indexOf('que hoa') >= 0 || at.indexOf('tien thao') >= 0 ||
          (at.indexOf('vat pham') >= 0 && at.indexOf('trang bi') >= 0)) {
        return { root: ap, md: md, mode: 'tab' };
      }
    }
    return null;
  }
  function collectHiddenBagTriggers() {
    var md = document.getElementById('modal');
    var out = [];
    var push = function (el) {
      if (!el) return;
      var target = el;
      if (target.tagName && (target.tagName === 'SPAN' || target.tagName === 'DIV' || target.tagName === 'I' || target.tagName === 'SVG')) {
        var parentBtn = target.closest ? target.closest('button, [role="button"], [role="tab"], a, .btn, #u20bar > *, #tabs > *') : null;
        if (parentBtn) target = parentBtn;
      }
      if (!target || out.indexOf(target) >= 0) return;
      if (md && !md.classList.contains('hidden') && md.contains(target)) return;
      if (target.id === 'vlmAuto' || target.id === 'mswBtn') return;
      if (target.closest && target.closest('#mswMenu, #chatLines, #u20lines, #logBox, #u20log, #chatBox')) return;
      if (!isVis(target) || target.disabled) return;
      out.push(target);
    };

    var isBagLabel = function (lbl) {
      if (!lbl || lbl.length > 26) return false;
      return lbl === 'hanh trang' || lbl === 'hanh tran' || lbl.indexOf('hanh tran') >= 0 || lbl.indexOf('hanh tr') === 0 ||
        lbl === 'tui do' || lbl === 'tui' || lbl === 'hanh ly' || lbl === 'kho do';
    };

    // 1. Uu tien ID chuan
    var bagIds = ['u20bag', 'bagBtn', 'tuiBtn', 'invBtn', 'bBag', 'btnBag', 'tabInv', 'tabBag', 'navBag', 'navInv'];
    for (var i = 0; i < bagIds.length; i++) push(document.getElementById(bagIds[i]));

    // 2. Uu tien nut trong thanh dieu huong (#u20bar, #tabs, nav)
    var navEls = document.querySelectorAll('#u20bar > *, #u20bar button, #u20bar a, #tabs > *, #tabs button, #tabs a, nav button, .nav button, .tabbar button, #u20pop button, .u20-pop button, .more-menu button');
    for (var ni = 0; ni < navEls.length; ni++) {
      var ne = navEls[ni];
      var nt = cleanUiLabel((ne.textContent || '') + ' ' + (ne.getAttribute('title') || '') + ' ' + (ne.getAttribute('aria-label') || ''));
      var dt = String(ne.getAttribute('data-tab') || ne.getAttribute('data-open') || ne.getAttribute('data-t') || ne.getAttribute('data-nav') || '').toLowerCase();
      if (isBagLabel(nt) || dt === 'bag' || dt === 'inv' || dt === 'tui' || dt === 't-inv' || dt === 't-bag') {
        push(ne);
      }
    }

    // 3. Cac nut / the co chu Hanh Trang / Hanh Tran / Tui Do
    var allBtns = document.querySelectorAll('button, [role="button"], [role="tab"], a, .btn, [onclick]');
    for (var ai = 0; ai < allBtns.length; ai++) {
      var bt = cleanUiLabel((allBtns[ai].textContent || '') + ' ' + (allBtns[ai].getAttribute('title') || '') + ' ' + (allBtns[ai].getAttribute('aria-label') || ''));
      if (isBagLabel(bt)) push(allBtns[ai]);
    }

    // 4. Data attribute ro rang (tranh [onclick*="inv"] bat nham invite)
    var attrEls = document.querySelectorAll(
      '[data-open="bag"], [data-open="inv"], [data-open="tui"], ' +
      '[data-tab="bag"], [data-tab="inv"], [data-tab="tui"], [data-tab="t-inv"], [data-tab="t-bag"], ' +
      '[data-t="inv"], [data-t="bag"], [data-t="tui"], [data-nav="bag"], [data-act="bag"], ' +
      '[title*="Hành trang" i], [aria-label*="Hành trang" i]'
    );
    for (var a = 0; a < attrEls.length; a++) push(attrEls[a]);

    // 5. Fallback div/span la
    var leafEls = document.querySelectorAll('div, span');
    var capLeaf = Math.min(leafEls.length, 420);
    for (var li = 0; li < capLeaf; li++) {
      if (leafEls[li].children && leafEls[li].children.length > 3) continue;
      var lt = cleanUiLabel(leafEls[li].textContent || '');
      if (isBagLabel(lt)) push(leafEls[li]);
    }
    return out;
  }

  async function openHiddenBagModal() {
    A._bagDiag = '';
    var already = findVisibleBagRootNow();
    if (already && already.root) {
      return { root: already.root, md: already.md, mode: 'already_open', prevTabBtn: null, moreBtn: null, bagBtn: null, hiddenInline: null };
    }

    var md = document.getElementById('modal');
    var bagCands = collectHiddenBagTriggers();
    var openedMoreBtn = null;
    if (bagCands.length === 0) {
      var moreBtn = document.getElementById('u20more') || document.getElementById('moreBtn') || document.getElementById('btnMore');
      if (!moreBtn) {
        var mEls = document.querySelectorAll('#u20bar button, #tabs button, button, [role="button"]');
        for (var mi = 0; mi < mEls.length; mi++) {
          var mt = cleanUiLabel(mEls[mi].textContent || '');
          if ((mt === 'them' || mt === 'menu' || mt === 'khac') && isVis(mEls[mi]) && !mEls[mi].disabled) {
            moreBtn = mEls[mi];
            break;
          }
        }
      }
      if (moreBtn && isVis(moreBtn) && !moreBtn.disabled) {
        openedMoreBtn = moreBtn;
        try { dispatchRealUiClick(moreBtn); } catch (eM) { try { moreBtn.click(); } catch (eM2) {} }
        await sleep(240);
        bagCands = collectHiddenBagTriggers();
      }
    }

    if (bagCands.length === 0) {
      try {
        var navSample = [];
        var nList = document.querySelectorAll('#u20bar > *, #tabs > *, button');
        for (var ns = 0; ns < Math.min(nList.length, 16); ns++) {
          if (!isVis(nList[ns])) continue;
          var lb = cleanUiLabel(nList[ns].textContent || nList[ns].id || '');
          if (lb && lb.length <= 18) navSample.push(lb);
        }
        A._bagDiag = 'no_btn[' + navSample.slice(0, 8).join('|') + ']';
      } catch (eDiag0) {}
      return null;
    }

    var prevTabBtn = document.querySelector('#tabs .on, #tabs .active, #tabs [aria-selected="true"], #u20bar .on, #u20bar .active');

    var findFallbackBagRoot = function () {
      var cands = document.querySelectorAll('.modal, .popup, .drawer, .sheet, .panel, [role="dialog"], [aria-modal="true"], div, section');
      var best = null;
      var bestArea = 999999999;
      var cap = Math.min(cands.length, 520);
      for (var ci = 0; ci < cap; ci++) {
        var el = cands[ci];
        if (!el || !isVis(el) || el === document.body || el === document.documentElement) continue;
        if (el.id === 'vlmAuto' || el.id === 'app' || el.id === 'root' || el.id === 'game' || el.id === 'wrap') continue;
        if (el.closest && el.closest('#tabs, #u20bar, #chatLines, #u20lines, #logBox, #u20log')) continue;
        if (el.querySelector && el.querySelector('canvas, #tabs, #u20bar')) continue;
        var rect = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
        if (rect && rect.width > 0 && rect.height > 0 && (rect.width < 16 || rect.height < 16)) continue;
        var tx = cleanUiLabel(el.textContent || '');
        if (!tx || tx.length < 14) continue;
        var score = 0;
        if (tx.indexOf('hanh trang') >= 0 || tx.indexOf('tui do') >= 0) score += 2;
        if (tx.indexOf('vat pham') >= 0 || tx.indexOf('tieu hao') >= 0 || tx.indexOf('trang bi') >= 0) score += 1;
        if (tx.indexOf('que hoa') >= 0 || tx.indexOf('tien thao') >= 0 || tx.indexOf('su dung') >= 0 || tx.indexOf('dung') >= 0 || tx.indexOf('hanh trang trong') >= 0) score += 2;
        if (score >= 2) {
          var area = (rect && rect.width > 0 && rect.height > 0) ? (rect.width * rect.height) : (tx.length * 10);
          if (area < bestArea) { bestArea = area; best = el; }
        }
      }
      return best;
    };

    var maxTry = Math.min(bagCands.length, 3);
    for (var ti = 0; ti < maxTry; ti++) {
      var bagBtn = bagCands[ti];
      try { bagBtn.click(); } catch (eClick) {
        try { dispatchRealUiClick(bagBtn); } catch (eClick2) { continue; }
      }

      var retriedRealClick = false;
      var waitEnd = Date.now() + 1700;
      while (Date.now() < waitEnd) {
        if (md && !md.classList.contains('hidden')) {
          await sleep(150);
          return { root: document.getElementById('mBody') || md, md: md, mode: 'modal', prevTabBtn: null, moreBtn: openedMoreBtn, bagBtn: bagBtn, hiddenInline: null };
        }
        var foundVis = findVisibleBagRootNow();
        if (foundVis && foundVis.root) {
          await sleep(150);
          try { stealthObj().hideNode(foundVis.root); } catch (eShV) {}
          return { root: foundVis.root, md: md, mode: foundVis.mode, prevTabBtn: prevTabBtn, moreBtn: openedMoreBtn, bagBtn: bagBtn, hiddenInline: null };
        }
        if (!retriedRealClick && Date.now() > waitEnd - 1150) {
          retriedRealClick = true;
          try { dispatchRealUiClick(bagBtn); } catch (eClick3) {}
        }
        if (Date.now() > waitEnd - 850) {
          var fbRoot = findFallbackBagRoot();
          if (fbRoot) {
            var savedStyle = { opacity: fbRoot.style.opacity, pointerEvents: fbRoot.style.pointerEvents };
            try { stealthObj().hideNode(fbRoot); fbRoot.style.opacity = '0.001'; fbRoot.style.pointerEvents = 'none'; } catch (eH) {}
            await sleep(130);
            return { root: fbRoot, md: md, mode: 'fallback', prevTabBtn: prevTabBtn, moreBtn: openedMoreBtn, bagBtn: bagBtn, hiddenInline: savedStyle };
          }
        }
        await sleep(80);
      }
    }

    try {
      var firstLbl = cleanUiLabel(bagCands[0].textContent || bagCands[0].id || '');
      A._bagDiag = 'clicked=' + firstLbl + ',cands=' + bagCands.length;
    } catch (eDiag1) {}
    return null;
  }
  async function closeHiddenBagModal(ctx) {
    if (ctx && ctx.mode === 'already_open') return;
    if (ctx && ctx.mode === 'fallback' && ctx.root) {
      try {
        var clBtn = ctx.root.querySelector('#mClose, .close, [data-close], button[aria-label*="Close" i]');
        if (clBtn && isVis(clBtn)) clBtn.click();
        else if (ctx.bagBtn && ctx.bagBtn.isConnected && isVis(ctx.bagBtn)) ctx.bagBtn.click();
      } catch (eFbCl) {}
      try {
        if (ctx.hiddenInline) {
          ctx.root.style.opacity = ctx.hiddenInline.opacity || '';
          ctx.root.style.pointerEvents = ctx.hiddenInline.pointerEvents || '';
        }
      } catch (eFbRest) {}
    }
    await closeModalCleanly(ctx && ctx.md ? ctx.md : document.getElementById('modal'));
    if (ctx && ctx.mode === 'tab') {
      if (ctx.prevTabBtn && ctx.prevTabBtn.isConnected && isVis(ctx.prevTabBtn)) {
        try { ctx.prevTabBtn.click(); } catch (e) {}
        await sleep(90);
      }
      if (ctx.bagBtn && ctx.bagBtn.isConnected && findVisibleBagRootNow()) {
        try { ctx.bagBtn.click(); } catch (eBgCl) {}
        await sleep(90);
      }
    }
    if (ctx && ctx.moreBtn && ctx.moreBtn.isConnected) {
      try {
        var pop = document.querySelector('#u20pop, .u20-pop, .u20-more, .more-menu, [data-more-pop]');
        if (pop && isVis(pop)) ctx.moreBtn.click();
      } catch (e) {}
    }
  }
  function isBagSlotOrContentRendered(root) {
    if (!root) return false;
    if (isBagPanelText(root.textContent || '')) return true;
    var hasItemNodes = !!root.querySelector(
      '.qrow, .item, .bag-item, .inv-item, .item-slot, .eq-item, ' +
      '[data-bag], [data-inv], [data-iid], [data-slot], [data-item], #invTabs, #bagTabs, .bag-tabs'
    );
    if (hasItemNodes) return true;
    var t = noAccent(root.textContent || '');
    return t.indexOf('hanh trang trong') >= 0 ||
      t.indexOf('tui trong') >= 0 ||
      t.indexOf('khong co vat pham') >= 0 ||
      /hanh trang\s*\(\s*0\s*\//.test(t);
  }

  function isPlainStackCount(raw) {
    var s = String(raw || '').trim();
    if (!s || s.length > 5) return false;
    for (var k = 0; k < s.length; k++) {
      var c = s.charCodeAt(k);
      if (c < 48 || c > 57) return false;
    }
    return Number(s) > 0;
  }

  function getSlotVisualSig(slotEl) {
    if (!slotEl) return '';
    try {
      var img = slotEl.tagName === 'IMG' ? slotEl : (slotEl.querySelector ? slotEl.querySelector('img') : null);
      if (img) {
        var src = String(img.getAttribute('src') || img.src || '');
        if (src) return 'img:' + src.slice(-96);
      }
      var bg = (slotEl.style && slotEl.style.backgroundImage) ? String(slotEl.style.backgroundImage) : '';
      if (!bg && window.getComputedStyle) {
        bg = String(window.getComputedStyle(slotEl).backgroundImage || '');
      }
      if (bg && bg !== 'none') return 'bg:' + bg.slice(-96);
      var did = slotEl.getAttribute('data-id') || slotEl.getAttribute('data-iid') || slotEl.getAttribute('data-item') || '';
      if (did) return 'id:' + did;
    } catch (eSig) {}
    return '';
  }

  function findOpenItemDetailPopup(bagRoot) {
    var scopes = [
      document.getElementById('itemModal'),
      document.getElementById('detailModal'),
      document.getElementById('modal'),
      document.getElementById('cfModal'),
      document.getElementById('confirmModal'),
      document.getElementById('cModal'),
      document.querySelector('[role="dialog"]'),
      document.querySelector('[aria-modal="true"]'),
      document.querySelector('.item-detail'),
      document.querySelector('.popup')
    ];
    for (var i = 0; i < scopes.length; i++) {
      var sc = scopes[i];
      if (!sc || !isVis(sc) || sc === bagRoot) continue;
      if (sc.classList && sc.classList.contains('hidden')) continue;
      var txt = cleanUiLabel(sc.textContent || '');
      if (!txt || txt.length < 6) continue;
      if (txt.indexOf('dung 1') >= 0 || txt.indexOf('dung het') >= 0 || txt.indexOf('tach ra') >= 0 ||
          txt.indexOf('que hoa') >= 0 || txt.indexOf('tien thao') >= 0 ||
          txt.indexOf('su dung') >= 0 || txt.indexOf('gia ky tran cac') >= 0) {
        return sc;
      }
    }
    return null;
  }

  async function closeItemDetailPopupOnly(popupEl) {
    if (!popupEl || !isVis(popupEl)) return;
    try {
      var closeBtn = popupEl.querySelector('#mClose, .close, [data-close], button[aria-label*="Close" i]');
      if (!closeBtn) {
        var btns = popupEl.querySelectorAll('button, [role="button"], span, div');
        for (var i = 0; i < btns.length; i++) {
          var b = btns[i];
          if (!isVis(b) || (b.children && b.children.length > 1)) continue;
          var rt = String(b.textContent || '').trim();
          var ct = cleanUiLabel(rt);
          if (rt === '\u00d7' || rt === '\u2715' || rt === '\u2716' || ct === 'x' || ct === 'dong' || ct === 'huy') {
            closeBtn = b;
            break;
          }
        }
      }
      if (closeBtn && isVis(closeBtn)) {
        try { closeBtn.click(); } catch (eC0) {}
      } else {
        await closeModalCleanly(document.getElementById('modal'));
      }
    } catch (eCl) {}
    var wEnd = Date.now() + 360;
    while (Date.now() < wEnd) {
      if (!popupEl.isConnected || !isVis(popupEl) || (popupEl.classList && popupEl.classList.contains('hidden'))) break;
      await sleep(45);
    }
  }

  function recordConsumableLocalTimer(kind) {
    try {
      if (kind !== 'qht') return;
      var until = Date.now() + 59 * 60 * 1000;
      A.qhtUsedUntil = until;
      var who = dayWho();
      localStorage.setItem('vlm_auto_' + (who ? who + '_' : '') + 'qhtUntil', String(until));
    } catch (eTm) {}
  }

  function isQhtLocalTimerActive() {
    try {
      var now = Date.now();
      if (A.qhtUsedUntil && now < A.qhtUsedUntil) return true;
      var who = dayWho();
      var saved = Number(localStorage.getItem('vlm_auto_' + (who ? who + '_' : '') + 'qhtUntil') || '0');
      if (saved && now < saved) {
        A.qhtUsedUntil = saved;
        return true;
      }
    } catch (eTm2) {}
    return false;
  }

  async function scanAndUseOneFromHiddenBagDom(kind) {
    if (!canRunHiddenConsumable()) return { scanned: false, used: false, reason: 'busy_or_modal' };

    lockModal(22000);
    stealthObj().enter();
    var ctx = null;
    try {
      ctx = await openHiddenBagModal();
      if (!ctx || !ctx.root) return { scanned: false, used: false, reason: 'cannot_open_bag' + (A._bagDiag ? ':' + A._bagDiag : '') };

      var readyEnd = Date.now() + 1400;
      var bagRendered = false;
      while (Date.now() < readyEnd) {
        if (isBagSlotOrContentRendered(ctx.root)) {
          bagRendered = true;
          break;
        }
        await sleep(80);
      }
      if (!bagRendered) {
        var txtLen = (ctx.root.textContent || '').trim().length;
        if (txtLen > 12 && (ctx.root.querySelectorAll('button, tr, li, div, img').length > 0)) {
          bagRendered = true;
        } else {
          return { scanned: false, used: false, reason: 'bag_not_rendered' };
        }
      }

      var isUseBtnLabel = function (bTxt) {
        var t = cleanUiLabel(bTxt || '');
        if (!t || t.indexOf('het') >= 0 || t.indexOf('tat ca') >= 0 || t.indexOf('ban') >= 0 ||
            t.indexOf('bo') >= 0 || t.indexOf('vut') >= 0 || t.indexOf('tach') >= 0 ||
            t.indexOf('cho') >= 0 || t.indexOf('thu') >= 0 || t.indexOf('kho') >= 0) return false;
        return t === 'dung 1' || t === 'dung' || t === 'dung ngay' ||
          t === 'su dung' || t === 'su dung 1' || t === 'an' || t === 'uong' || t === 'mo';
      };

      var hasOtherConsumable = function (txtNA) {
        if (kind === 'qht') return txtNA.indexOf('tien thao') >= 0;
        if (kind === 'ttl') return txtNA.indexOf('que hoa') >= 0 || txtNA.indexOf('dac biet') >= 0;
        if (kind === 'tt2') return txtNA.indexOf('que hoa') >= 0;
        return false;
      };

      var findUseBtnInScope = function (scopeEl) {
        if (!scopeEl || !isVis(scopeEl)) return null;
        var btns = scopeEl.querySelectorAll('button, [role="button"], a');
        var fallback = null;
        for (var j = 0; j < btns.length; j++) {
          if (!isVis(btns[j]) || btns[j].disabled) continue;
          var lbl = cleanUiLabel(btns[j].textContent || '');
          if (lbl === 'dung 1' || lbl === 'su dung 1') return btns[j];
          if (!fallback && isUseBtnLabel(btns[j].textContent || '')) fallback = btns[j];
        }
        return fallback;
      };

      var tryUseInsidePopup = async function (popupEl, slotSig) {
        if (!popupEl || !isVis(popupEl)) return false;
        var pTxt = noAccent(popupEl.textContent || '');
        if (!matchConsumableRowText(pTxt, kind) || hasOtherConsumable(pTxt)) return false;
        var uBtn = findUseBtnInScope(popupEl);
        if (!uBtn) return false;
        if (slotSig) {
          if (!A._slotSigCache) A._slotSigCache = {};
          A._slotSigCache[kind] = slotSig;
        }
        try { uBtn.click(); } catch (eU0) {}
        try { dispatchRealUiClick(uBtn); } catch (eU1) {}
        await sleep(360);
        // Neu co hop thoai xac nhan phu thi bam Xac nhan / Dong y
        var cf = findGuildConfirmButton(uBtn);
        if (cf && isVis(cf)) {
          try { cf.click(); } catch (eU2) {}
          await sleep(280);
        }
        recordConsumableLocalTimer(kind);
        await closeItemDetailPopupOnly(popupEl);
        return true;
      };

      // PASS 1: Khop nhanh qua metadata (title / data-* / text / img alt)
      var allNodes = ctx.root.querySelectorAll('.qrow, .item, .bag-item, .inv-item, .item-slot, [data-bag], [data-inv], [data-iid], [data-slot], [data-item], tr, li, div, span, p, button, img');
      var matches = [];
      for (var ri = 0; ri < allNodes.length; ri++) {
        var el = allNodes[ri];
        if (!isVis(el)) continue;
        var meta = noAccent(extractNodeMeta(el));
        if (!matchConsumableRowText(meta, kind)) continue;
        if (hasOtherConsumable(meta)) continue;
        matches.push({ el: el, len: meta.length });
      }
      matches.sort(function (a, b) { return a.len - b.len; });

      for (var mi = 0; mi < Math.min(matches.length, 4); mi++) {
        var targetEl = matches[mi].el;
        var directUse = null;
        var cur = targetEl;
        for (var depth = 0; depth < 4 && cur && cur !== ctx.root && cur !== document.body; depth++) {
          var curTxt = noAccent((cur.textContent || '').replace(/\s+/g, ' ').trim());
          if (curTxt.length > 320 || hasOtherConsumable(curTxt)) break;
          directUse = findUseBtnInScope(cur);
          if (directUse) break;
          cur = cur.parentElement;
        }
        if (directUse) {
          try { directUse.click(); } catch (eD0) {}
          await sleep(350);
          recordConsumableLocalTimer(kind);
          return { scanned: true, used: true, reason: 'used_inline' };
        }
        try { targetEl.click(); } catch (eT0) {}
        try { dispatchRealUiClick(targetEl); } catch (eT1) {}
        var pWait = Date.now() + 750;
        var pop = null;
        while (Date.now() < pWait) {
          pop = findOpenItemDetailPopup(ctx.root);
          if (pop) break;
          await sleep(75);
        }
        if (pop) {
          if (await tryUseInsidePopup(pop, getSlotVisualSig(targetEl))) {
            return { scanned: true, used: true, reason: 'used_meta_popup' };
          }
          await closeItemDetailPopupOnly(pop);
        }
      }

      // PASS 2: Do luoi o bieu tuong (Hanh trang dang icon + so xep chong)
      var collectStackableSlots = function (rootEl) {
        var list = [];
        var seenEl = [];
        var nodes = rootEl.querySelectorAll('div, button, li, span, a');
        var cap = Math.min(nodes.length, 600);
        for (var i = 0; i < cap; i++) {
          var n = nodes[i];
          if (!n || !isVis(n) || n === rootEl) continue;
          if (n.children && n.children.length > 5) continue;
          var r = n.getBoundingClientRect ? n.getBoundingClientRect() : null;
          if (r && r.width > 0 && r.height > 0) {
            if (r.width > 180 || r.height > 180) continue;
            if (Math.abs(r.width - r.height) > Math.max(22, Math.max(r.width, r.height) * 0.75)) continue;
          }
          var rawT = String(n.textContent || '').trim();
          if (!isPlainStackCount(rawT)) continue;
          var hasVisual = !!(n.querySelector && n.querySelector('img, canvas, svg')) ||
            (n.style && n.style.backgroundImage && n.style.backgroundImage !== 'none');
          if (!hasVisual && window.getComputedStyle) {
            var bgImg = window.getComputedStyle(n).backgroundImage;
            if (bgImg && bgImg !== 'none') hasVisual = true;
          }
          if (!hasVisual) continue;
          var clickNode = n;
          if (clickNode.parentElement && clickNode.parentElement !== rootEl) {
            var pr = clickNode.parentElement.getBoundingClientRect ? clickNode.parentElement.getBoundingClientRect() : null;
            if (pr && pr.width <= 180 && pr.height <= 180 && isPlainStackCount(clickNode.parentElement.textContent || '')) {
              clickNode = clickNode.parentElement;
            }
          }
          if (seenEl.indexOf(clickNode) >= 0) continue;
          seenEl.push(clickNode);
          list.push({ el: clickNode, sig: getSlotVisualSig(clickNode), cnt: Number(rawT) || 0 });
        }
        return list;
      };

      var findScrollableBagBox = function (rootEl) {
        if (!rootEl) return null;
        var list = [rootEl];
        var ch = rootEl.querySelectorAll('div, section, ul');
        for (var i = 0; i < Math.min(ch.length, 60); i++) list.push(ch[i]);
        var best = null;
        var bestDiff = 24;
        for (var k = 0; k < list.length; k++) {
          var el = list[k];
          if (!el || !el.clientHeight) continue;
          var diff = (el.scrollHeight || 0) - el.clientHeight;
          if (diff > bestDiff) {
            bestDiff = diff;
            best = el;
          }
        }
        return best;
      };

      var cachedSig = (A._slotSigCache && A._slotSigCache[kind]) ? A._slotSigCache[kind] : '';
      var probedSigs = {};
      var probedNodes = [];
      var probedCount = 0;
      var maxProbe = 36;
      var totalSlotsSeen = 0;
      var scrollBox = findScrollableBagBox(ctx.root);
      var origScrollTop = scrollBox ? (scrollBox.scrollTop || 0) : 0;
      var maxScrollPass = scrollBox ? 3 : 0;

      try {
        for (var sp = 0; sp <= maxScrollPass && probedCount < maxProbe; sp++) {
          if (sp > 0 && scrollBox) {
            var nextTop = Math.min(scrollBox.scrollHeight, (scrollBox.scrollTop || 0) + Math.max(80, Math.floor(scrollBox.clientHeight * 0.8)));
            if (nextTop <= (scrollBox.scrollTop || 0) + 4) break;
            scrollBox.scrollTop = nextTop;
            await sleep(90);
          }
          var slots = collectStackableSlots(ctx.root);
          if (slots.length > totalSlotsSeen) totalSlotsSeen = slots.length;
          if (cachedSig && slots.length > 1) {
            slots.sort(function (a, b) {
              return (b.sig === cachedSig ? 1 : 0) - (a.sig === cachedSig ? 1 : 0);
            });
          }

          for (var si = 0; si < slots.length && probedCount < maxProbe; si++) {
            var sl = slots[si];
            if (probedNodes.indexOf(sl.el) >= 0) continue;
            if (sl.sig && sl.sig !== cachedSig && probedSigs[sl.sig]) continue;
            probedNodes.push(sl.el);
            if (sl.sig) probedSigs[sl.sig] = true;
            probedCount++;

            try { if (sl.el.scrollIntoView) sl.el.scrollIntoView({ block: 'nearest' }); } catch (eSv) {}
            try { sl.el.click(); } catch (eSl0) {
              try { dispatchRealUiClick(sl.el); } catch (eSl1) { continue; }
            }
            var popEnd = Date.now() + 420;
            var pop2 = null;
            while (Date.now() < popEnd) {
              pop2 = findOpenItemDetailPopup(ctx.root);
              if (pop2) {
                try { stealthObj().hideNode(pop2); } catch (eHp2) {}
                break;
              }
              await sleep(55);
            }
            if (!pop2) continue;
            if (await tryUseInsidePopup(pop2, sl.sig)) {
              return { scanned: true, used: true, reason: 'used_grid_probe' };
            }
            await closeItemDetailPopupOnly(pop2);
            await sleep(35);
          }
        }
      } finally {
        if (scrollBox) {
          try { scrollBox.scrollTop = origScrollTop; } catch (eSr) {}
        }
      }

      return { scanned: true, used: false, reason: 'not_found_in_bag(slots=' + totalSlotsSeen + ',probed=' + probedCount + ')' };
    } finally {
      await closeHiddenBagModal(ctx);
      stealthObj().leave();
      unlockModal();
    }
  }  async function useOneBottleFromHiddenBagDom(kind) {
    var r = await scanAndUseOneFromHiddenBagDom(kind);
    return !!(r && r.used);
  }

  function findKtcBuyQtyInput(buyBtn) {
    var roots = [
      document.getElementById('cfModal'),
      document.getElementById('confirmModal'),
      document.getElementById('cModal'),
      document.querySelector('.confirm'),
      document.querySelector('[data-confirm]'),
      document.getElementById('mBody'),
      document.getElementById('modal'),
      document.body
    ];
    for (var r = 0; r < roots.length; r++) {
      var root = roots[r];
      if (!root || !isVis(root)) continue;
      var inps = root.querySelectorAll('input[type="number"], input[type="tel"], input[type="text"], input:not([type])');
      for (var i = inps.length - 1; i >= 0; i--) {
        var inp = inps[i];
        if (inp === buyBtn || inp.disabled || inp.readOnly || !isVis(inp)) continue;
        var id = (inp.id || '').toLowerCase();
        if (id === 'nau' || id === 'nap' || id === 'ngu' || id === 'ngp') continue;
        return inp;
      }
    }
    return null;
  }

  function findKtcBuyConfirmButton(qtyInp, buyBtn) {
    var scope = (qtyInp && qtyInp.closest ? qtyInp.closest('#cfModal, #confirmModal, #cModal, .confirm, [data-confirm], #mBody, #modal, .modal, .dialog, [role="dialog"], form, div') : null);
    var searchRoots = [
      scope,
      document.getElementById('cfModal'),
      document.getElementById('confirmModal'),
      document.getElementById('cModal'),
      document.querySelector('.confirm'),
      document.querySelector('[data-confirm]'),
      document.getElementById('modal'),
      document.body
    ];
    var candidates = [];
    for (var s = 0; s < searchRoots.length; s++) {
      var sr = searchRoots[s];
      if (!sr || !isVis(sr)) continue;
      var btns = sr.querySelectorAll('button, [role="button"], input[type="submit"], input[type="button"]');
      for (var i = 0; i < btns.length; i++) {
        var el = btns[i];
        if (el === buyBtn || el.disabled || !isVis(el)) continue;
        var t = noAccent(el.textContent || el.value || '');
        if (!t || t.length > 28) continue;
        if (t === 'huy' || t === 'dong' || t === 'dong lai' || t === 'bo qua' || t === 'khong') continue;
        var score = 0;
        if (t === 'mua') score = 220;
        else if (t.indexOf('mua') === 0) score = 160;
        else if (t === 'xac nhan' || t === 'dong y' || t === 'ok' || t === 'doi') score = 120;
        if (score > 0) candidates.push({ el: el, score: score });
      }
      if (candidates.length > 0) break;
    }
    candidates.sort(function (a, b) { return b.score - a.score; });
    return candidates.length > 0 ? candidates[0].el : null;
  }

  async function moBangKnbKhoa(md) {
    var mb = document.getElementById('mBody') || md;
    if (!mb) return false;
    var cands = mb.querySelectorAll('[data-kb], [role="tab"], button, a, .tab, div, span');
    var lockedTab = null;
    for (var i = 0; i < cands.length; i++) {
      var el = cands[i];
      if (!isVis(el) || el.disabled) continue;
      var t = stripCountText(el.textContent || '');
      if (!t || t.length > 36) continue;
      if (t === 'bang knb khoa' || t === 'knb khoa' || (t.indexOf('knb khoa') >= 0 && t.indexOf('doi') < 0 && t.indexOf('dung trong') < 0)) {
        lockedTab = el;
        break;
      }
    }
    if (lockedTab) {
      try { if (lockedTab.scrollIntoView) lockedTab.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (eSc) {}
      try { lockedTab.click(); } catch (e) {}
      await sleep(320);
      return true;
    }
    return false;
  }

  async function clickKtcSubTab(md, targetNames) {
    var mb = document.getElementById('mBody') || md;
    if (!mb) return false;
    var cands = mb.querySelectorAll('[data-kb], [data-ktc-sub], [data-sub], [role="tab"], button, a, .tab, .subtab');
    for (var i = 0; i < cands.length; i++) {
      var el = cands[i];
      if (!isVis(el) || el.disabled) continue;
      var t = stripCountText(el.textContent || '');
      if (!t || t.length > 32) continue;
      for (var k = 0; k < targetNames.length; k++) {
        if (t === targetNames[k] || t.indexOf(targetNames[k]) >= 0) {
          try { if (el.scrollIntoView) el.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (eSc) {}
          try { el.click(); } catch (eClk) {}
          await sleep(320);
          return true;
        }
      }
    }
    return false;
  }

  async function buyOneBottleFromHiddenKtcDom(kind) {
    if (!canRunHiddenConsumable()) return false;

    lockModal(20000);
    stealthObj().enter();
    try {
      var md = await moKtc();
      if (!md) return false;
      await sleep(220);

      // Duong dan chuan: Ky Tran Cac -> Bang KNB khoa -> vat pham -> Mua -> nhap so 1 -> an Mua
      await moBangKnbKhoa(md);

      var isBuyBtnLabel = function (txt) {
        var bt = stripCountText(txt || '');
        return bt === 'mua' || bt.indexOf('mua') === 0 || bt === 'doi';
      };

      var hasOtherShopItem = function (txtNA) {
        if (kind === 'qht') return txtNA.indexOf('tien thao') >= 0;
        if (kind === 'ttl') return txtNA.indexOf('que hoa') >= 0 || txtNA.indexOf('dac biet') >= 0;
        if (kind === 'tt2') return txtNA.indexOf('que hoa') >= 0;
        return false;
      };

      var findRowBuyBtn = function () {
        var mb = document.getElementById('mBody') || md;
        var nodes = mb.querySelectorAll('.kc, .shoprow, .qrow, .item, tr, li, div, span, p');
        var matches = [];
        for (var i = 0; i < nodes.length; i++) {
          var el = nodes[i];
          if (!isVis(el)) continue;
          var meta = noAccent(extractNodeMeta(el));
          if (!matchConsumableRowText(meta, kind)) continue;
          if (hasOtherShopItem(meta)) continue;
          matches.push({ el: el, len: meta.length });
        }
        matches.sort(function (a, b) { return a.len - b.len; });
        for (var mi = 0; mi < matches.length; mi++) {
          var cur = matches[mi].el;
          for (var depth = 0; depth < 5 && cur && cur !== mb && cur !== document.body; depth++) {
            var curTxt = noAccent((cur.textContent || '').replace(/\s+/g, ' ').trim());
            if (curTxt.length > 360 || hasOtherShopItem(curTxt)) break;
            var btns = cur.querySelectorAll ? cur.querySelectorAll('button, [role="button"], a') : [];
            var buyCount = 0;
            var picked = null;
            for (var j = 0; j < btns.length; j++) {
              if (!isVis(btns[j]) || btns[j].disabled) continue;
              if (isBuyBtnLabel(btns[j].textContent || '')) {
                buyCount++;
                if (!picked) picked = btns[j];
              }
            }
            if (buyCount === 1 && picked) return picked;
            if (buyCount > 1) break;
            cur = cur.parentElement;
          }
        }
        return null;
      };

      var buyBtn = findRowBuyBtn();
      if (!buyBtn) {
        await clickKtcSubTab(md, ['bua & thuoc', 'bua va thuoc', 'thuoc', 'duoc pham', 'tieu hao', 'vat pham', 'dac biet', 'tat ca']);
        buyBtn = findRowBuyBtn();
      }
      if (!buyBtn) {
        var mbTabs = (document.getElementById('mBody') || md).querySelectorAll('[data-kb], [data-ktc-sub], [role="tab"], button, a');
        for (var ti = 0; ti < mbTabs.length; ti++) {
          var tb = mbTabs[ti];
          if (!isVis(tb) || tb.disabled) continue;
          var tTxt = stripCountText(tb.textContent || '');
          if (!tTxt || tTxt.indexOf('bang kim nguyen bao') >= 0 || tTxt === 'knb' || tTxt === 'mua' || tTxt === 'doi' || tTxt === 'huy' || tTxt === 'dong') continue;
          try { if (tb.scrollIntoView) tb.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (eSc) {}
          try { tb.click(); } catch (e) {}
          await sleep(260);
          buyBtn = findRowBuyBtn();
          if (buyBtn) break;
        }
      }
      if (!buyBtn) return false;

      buyBtn.click();
      var qtyInp = null;
      var waitInp = Date.now() + 2000;
      while (Date.now() < waitInp) {
        qtyInp = findKtcBuyQtyInput(buyBtn);
        if (qtyInp) break;
        await sleep(90);
      }

      if (qtyInp) {
        fillInp(qtyInp, '1');
        await sleep(100);
        var confirmBuyBtn = findKtcBuyConfirmButton(qtyInp, buyBtn);
        if (!confirmBuyBtn) return false;
        confirmBuyBtn.click();
        var postEnd = Date.now() + 4500;
        var seenProcessing = false;
        while (Date.now() < postEnd) {
          await sleep(100);
          var dlgTxt = '';
          try {
            var dlg = (confirmBuyBtn.closest && confirmBuyBtn.closest('#cfModal, #confirmModal, #cModal, .confirm, [data-confirm], [role="dialog"], #modal')) || document.getElementById('modal');
            dlgTxt = noAccent(dlg ? dlg.textContent : '');
          } catch (eDlg) {}
          if (dlgTxt.indexOf('dang xu ly') >= 0) {
            seenProcessing = true;
            continue;
          }
          if (dlgTxt.indexOf('khong du') >= 0 || dlgTxt.indexOf('that bai') >= 0) {
            return false;
          }
          if (!findKtcBuyQtyInput(buyBtn)) {
            if (seenProcessing || Date.now() > postEnd - 3900) break;
          }
        }
      } else {
        var confirmNoInp = findKtcBuyConfirmButton(null, buyBtn);
        if (confirmNoInp) {
          confirmNoInp.click();
        }
        await sleep(500);
      }
      return true;
    } finally {
      await closeModalCleanly(document.getElementById('modal'));
      stealthObj().leave();
      unlockModal();
    }
  }

  async function ensureOneConsumable(I, itemSpec) {
    var tuiSources = [(I && I.tui) ? I.tui : {}, (A.st && A.st.tui) ? A.st.tui : {}, (A.info && A.info.tui) ? A.info.tui : {}];
    var used = false;
    var bagConfirmedEmpty = false;
    var bagReason = '';

    // 1. Gop danh sach key tui (co dinh + quet dong key co so luong > 0 trong I.tui)
    var tryKeys = itemSpec.tuiKeys.slice();
    if (itemSpec.kind === 'qht') {
      for (var dts = 0; dts < tuiSources.length; dts++) {
        var srcObj = tuiSources[dts];
        if (!srcObj || typeof srcObj !== 'object') continue;
        var kList = Object.keys(srcObj);
        for (var dk = 0; dk < kList.length; dk++) {
          var rawK = kList[dk];
          if ((srcObj[rawK] | 0) <= 0) continue;
          var kNA = noAccent(rawK).toLowerCase();
          if ((kNA.indexOf('qht') >= 0 || kNA.indexOf('que') >= 0 || kNA.indexOf('tuu') >= 0 || kNA.indexOf('ruou') >= 0 || kNA.indexOf('wine') >= 0) &&
              kNA !== 'tt' && kNA !== 'ttsp' && tryKeys.indexOf(rawK) < 0) {
            tryKeys.unshift(rawK);
          }
        }
      }
    }

    for (var ki = 0; ki < tryKeys.length && !used; ki++) {
      var tk = tryKeys[ki];
      var hasQty = false;
      for (var ts = 0; ts < tuiSources.length; ts++) {
        if ((tuiSources[ts][tk] | 0) > 0) { hasQty = true; break; }
      }
      if (hasQty || (itemSpec.kind === 'qht' && tk === 'qht')) {
        var rTui = await api('dungTui', { k: tk, n: 1 }, hasQty ? 4500 : 1800);
        if (rTui && rTui.ok && (rTui.n | 0) > 0) {
          used = true;
          note('dung 1 binh ' + itemSpec.label + ' (trong tui)');
          break;
        }
      }
    }

    if (!used) {
      if (!I.dead && canRunHiddenConsumable()) {
        var bagScanRes = await scanAndUseOneFromHiddenBagDom(itemSpec.kind);
        bagReason = (bagScanRes && bagScanRes.reason) ? bagScanRes.reason : '';
        if (bagScanRes && bagScanRes.used) {
          used = true;
          note('dung 1 binh ' + itemSpec.label + ' (an trong tui)');
        } else if (bagScanRes && bagScanRes.scanned) {
          bagConfirmedEmpty = true;
        }
      }
    }

    // 2. Khi tui het va nguoi dung bat mua -> mua qua KTC an (Bang KNB khoa) roi dung ngay
    if (!used && bagConfirmedEmpty && itemSpec.allowBuy && canRunHiddenConsumable()) {
      var bought = await buyOneBottleFromHiddenKtcDom(itemSpec.kind);
      if (!bought && itemSpec.ktcKey) {
        var ktcRes = await api('muaKtc', { k: itemSpec.ktcKey, n: 1 }, 2500);
        if (ktcRes && ktcRes.ok && (ktcRes.n | 0) > 0) {
          bought = true;
          used = true;
        }
      }
      if (bought && !used) {
        await sleep(360);
        var I2 = await info();
        var hud2 = scanHudBuffs(I2 || I);
        if (hud2[itemSpec.kind]) {
          used = true;
        } else {
          for (var ki2 = 0; ki2 < tryKeys.length; ki2++) {
            var tk2 = tryKeys[ki2];
            if (itemSpec.kind === 'qht' && tk2 !== 'qht' && !(I2 && I2.tui && (I2.tui[tk2] | 0) > 0)) continue;
            var r2 = await api('dungTui', { k: tk2, n: 1 }, 2500);
            if (r2 && r2.ok && r2.n) { used = true; break; }
          }
          if (!used) {
            var useAfterBuy = await scanAndUseOneFromHiddenBagDom(itemSpec.kind);
            used = !!(useAfterBuy && useAfterBuy.used);
          }
        }
      }
      if (bought && used) {
        note('mua an (Bang KNB khoa) va dung 1 binh ' + itemSpec.label);
      } else if (bought && !used) {
        note('da mua an ' + itemSpec.label + ' - se dung o nhip ke tiep');
      }
    }

    if (!used && itemSpec.kind === 'qht' && ready('qht_diag', 60000)) {
      var tuiKeyList = Object.keys((I && I.tui) ? I.tui : {}).slice(0, 10).join(',');
      note('[QHT] chua dung duoc (' + (bagReason || 'no_scan') + ', buy=' + (itemSpec.allowBuy ? 1 : 0) + ', tui=' + (tuiKeyList || 'none') + ')');
    }

    if (used && itemSpec.kind === 'qht') {
      dayAdd('qht', 1);
    }
    return { done: used || (bagConfirmedEmpty && !itemSpec.allowBuy), used: used };
  }
  async function tienThao(I, hudOpt) {
    var hud = hudOpt || scanHudBuffs(I);
    var allDone = true;
    var curI = I;
    if (A.cfg.ttl && !hud.ttl) {
      var r1 = await ensureOneConsumable(curI, {
        kind: 'ttl',
        label: 'Tiên Thảo Lộ',
        tuiKeys: ['tt', 'ttl'],
        ktcKey: 'tt',
        allowBuy: !!A.cfg.ttlMua
      });
      if (!r1 || !r1.done) allDone = false;
      curI = (await info()) || curI;
    }
    if (A.cfg.tt2 && !hud.tt2) {
      var r2 = await ensureOneConsumable(curI, {
        kind: 'tt2',
        label: 'Tiên Thảo Lộ Đặc Biệt',
        tuiKeys: ['ttsp', 'tt2'],
        ktcKey: 'ttsp',
        allowBuy: !!A.cfg.tt2Mua
      });
      if (!r2 || !r2.done) allDone = false;
    }
    return allDone;
  }

  async function queHoaTuu(I, hudOpt) {
    if (!A.cfg.qht) return true;
    if (isQhtLocalTimerActive()) return true;
    var hud = hudOpt || scanHudBuffs(I);
    if (hud.qht) return true;
    var r = await ensureOneConsumable(I, {
      kind: 'qht',
      label: 'Quế Hoa Tửu',
      tuiKeys: ['qht', 'queHoaTuu', 'tuu', 'que_hoa_tuu', 'qhtuu'],
      ktcKey: 'qht',
      allowBuy: !!A.cfg.qhtMua
    });
    return !!(r && r.done);
  }

  function computeNextBuffCheckDelayMs(hud) {
    var minRem = BUFF_SCAN_MAX_MS;
    var checks = [
      { on: !!A.cfg.ttl, rem: (hud.rem && hud.rem.ttl) || 0 },
      { on: !!A.cfg.tt2, rem: (hud.rem && hud.rem.tt2) || 0 },
      { on: !!A.cfg.qht, rem: (hud.rem && hud.rem.qht) || 0 }
    ];
    for (var i = 0; i < checks.length; i++) {
      if (!checks[i].on) continue;
      if (checks[i].rem <= BUFF_RENEW_LEAD_MS) return 20000;
      var waitForExpiry = checks[i].rem - 10000;
      if (waitForExpiry < minRem) minRem = waitForExpiry;
    }
    return Math.max(20000, Math.min(BUFF_SCAN_MAX_MS, minRem));
  }

  async function suDungVatPhamTieuHao(I) {
    if (A.cfg.thapNeDon) return;
    if (!A.cfg.ttl && !A.cfg.tt2 && !A.cfg.qht) return;
    if ((A.cool.buff_scan_15m || 0) > Date.now()) return;
    var hud = scanHudBuffs(I);
    var ttlExpiring = A.cfg.ttl && (!hud.ttl || ((hud.rem && hud.rem.ttl) || 0) <= BUFF_RENEW_LEAD_MS);
    var tt2Expiring = A.cfg.tt2 && (!hud.tt2 || ((hud.rem && hud.rem.tt2) || 0) <= BUFF_RENEW_LEAD_MS);
    var qhtExpiring = A.cfg.qht && !isQhtLocalTimerActive() && (!hud.qht || ((hud.rem && hud.rem.qht) || 0) <= BUFF_RENEW_LEAD_MS);

    if (!ttlExpiring && !tt2Expiring && !qhtExpiring) {
      // Căn chính xác theo thời gian còn lại của vật phẩm sắp hết nhất
      A.cool.buff_scan_15m = Date.now() + computeNextBuffCheckDelayMs(hud);
      return;
    }
    if (!canRunHiddenConsumable()) return;
    // Đánh dấu hết hạn nếu còn <= 15s để dùng bù ngay lập tức
    var hudForUse = {
      ttl: !ttlExpiring && hud.ttl,
      tt2: !tt2Expiring && hud.tt2,
      qht: !qhtExpiring && hud.qht
    };
    var d1 = await tienThao(I, hudForUse);
    if (!A.cfg.on) return;
    var Icur = (await info()) || I;
    var hudCur = scanHudBuffs(Icur);
    var hudCurForUse = {
      ttl: hudCur.ttl,
      tt2: hudCur.tt2,
      qht: !qhtExpiring && hudCur.qht
    };
    var d2 = await queHoaTuu(Icur, hudCurForUse);
    if (!(d1 && d2)) {
      // Khong dung duoc (het vat pham / khong mua) -> dung cham qua 18s moi chu ky: nghi 8 phut roi thu lai
      A.cool.buff_scan_15m = Date.now() + 8 * 60000;
    }
    if (d1 && d2) {
      var Ifinal = (await info()) || Icur;
      var hudFinal = scanHudBuffs(Ifinal);
      A.cool.buff_scan_15m = Date.now() + computeNextBuffCheckDelayMs(hudFinal);
    }
  }

  async function qua(I) {
    if (!A.cfg.qua) return;
    var q = I.qua || {};
    if (!(q.login || q.lvms)) return;
    if (!ready('qua', 20000)) return;

    var gotLogin = false;
    var gotLv = 0;
    for (var attempt = 0; attempt < 2; attempt++) {
      var r = await api('qua', {}, 15000);
      if (r && r.ok) {
        if (r.login) gotLogin = true;
        if (r.lv) gotLv += (r.lv | 0);
      }
      var I2 = await info();
      if (!I2 || !I2.qua || !(I2.qua.login || I2.qua.lvms)) break;
      await sleep(350);
    }
    if (gotLogin || gotLv > 0) {
      var ds = [];
      if (gotLogin) ds.push('điểm danh');
      if (gotLv > 0) ds.push(gotLv + ' mốc cấp');
      note('nhận quà trọn vẹn: ' + ds.join(', '));
    }
  }

  // Da Tau tinh theo SO LENH BAI DA TAU TRONG TUI (giong Sat Thu tinh theo Lenh Bai): free 40 + mua KTC 100 + shop Bang 10 + phuc duyen ngau nhien
  // Tra ve true/false khi doc duoc so lenh trong tui, null neu khong doc duoc (dung cach tinh cu)
  function dtLenhCon(I) {
    if (!I || I._fallback || typeof I.ldt !== 'number' || !isFinite(I.ldt)) return null;
    return (I.ldt | 0) > 0;
  }

  function need(I) {
    var dt = I.dt || {};
    if (dt.du) return 0;
    return Math.max(0, (dt.con | 0) - (I.ldt | 0));
  }

  async function k2k(knbk) {
    var con = Math.max(0, (A.cfg.k2k | 0) - dayGet('k2k'));
    if (!con || knbk <= 0) return 0;
    var n = Math.min(con, Math.max(10, knbk));
    var r = await api('k2k', { n: n });
    if (r && r.ok && r.n > 0) {
      dayAdd('k2k', r.n);
      note('đổi ' + r.n + ' KNB → KNB khóa');
      return r.n;
    }
    return 0;
  }

  async function daTau(I) {
    // CHI Leo Thap: van MUA Lenh Bai Da Tau (do theo ngay, user 08/12: nhieu tab khong mua) nhung bo qua phan con lai
    var onlyBuyLdt = !!A.cfg.thapNeDon;
    if ((I.lvl | 0) < 20) return;
    if ((I.ldtMax | 0) > 0 && (I.ldtMua | 0) >= (I.ldtMax | 0)) {
      dayAdd('ldtMuaDone', 1);
    }

    // 1. Mua Lenh Bai Da Tau bang KNB khoa (Ky Tran Cac) - chot xong khi dat max/ngay
    if (A.cfg.ldtMua && dayGet('ldtMuaDone') >= 1 && (I.ldt | 0) <= 0 && ready('ktc_skip_diag', 600000)) note('[KTC] Khong mua: ldtMuaDone=' + dayGet('ldtMuaDone') + ' da mua=' + (I.ldtMua | 0) + '/' + (I.ldtMax | 0) + ' target=' + ldtKtcTarget(I) + ' knbk=' + (I.knbk | 0));
    if (A.cfg.ldtMua && dayGet('ldtMuaDone') < 1) {
      var remKtc0 = Math.max(0, ldtKtcTarget(I) - (I.ldtMua | 0));
      var wantN0 = remKtc0;
      if (wantN0 > 0 && ready('ldt', 35000)) {
        var got = 0, doi = false, ktcFailed = false;
        for (var i = 0; i < 3; i++) {
          var remKtc = Math.max(0, ldtKtcTarget(I) - (I.ldtMua | 0));
          var n = remKtc;
          if (n <= 0) break;
          // Mua theo lo giam dan neu lo lon bi tu choi (vd tui da co san lenh, gioi han so luong): n, 50, 25, 10, 5, 1
          var r = null, usedN = n;
          var ktcSizes = [n, 50, 25, 10, 5, 1].filter(function (x, ix, ar) { return x <= n && ar.indexOf(x) === ix; });
          for (var si = 0; si < ktcSizes.length; si++) {
            usedN = ktcSizes[si];
            r = await api('muaKtc', { k: 'ldt', n: usedN }, 8000);
            if (r && r.ok && r.n > 0) break;
            if (si === ktcSizes.length - 1) ktcFailed = true;
            if (ready('ktc_fail_note', 120000)) note('[KTC] Mua ' + usedN + ' Lenh Bai Da Tau (KNB khoa) that bai: ' + JSON.stringify(r || {}).substring(0, 160) + ' | KNB khoa=' + (I.knbk | 0) + ' | lenh trong tui=' + (I.ldt | 0) + ' | da mua=' + (I.ldtMua | 0));
          }
          var I2 = await info();
          if (I2) I = I2;
          if (r && r.ok && r.n > 0) got += r.n;
          if ((I.ldtMax | 0) > 0 && (I.ldtMua | 0) >= (I.ldtMax | 0)) {
            dayAdd('ldtMuaDone', 1);
            break;
          }
          if (r && r.ok && r.n >= n) break;
          if (r && r.ok && r.n > 0 && r.n >= usedN && usedN < n) continue;   // mua duoc lo nho -> tiep tuc mua phan con lai
          if (doi || !(A.cfg.k2k > 0)) break;
          doi = true;
          var gia = (I.gia && I.gia.ldt) || 20;
          var can = (n - (r && r.n ? (r.n | 0) : 0)) * gia - (I.knbk | 0);
          if (!await k2k(can)) break;
          var I3 = await info();
          if (I3) I = I3;
        }
        if (got) note('mua ' + got + ' Lệnh Bài Dã Tẩu (KNB khóa)');
        // Khong mua du: bao vao muc Thong bao (nguyen nhan + so thieu) roi BO QUA hom nay de nguoi choi tu bu
        var remK = Math.max(0, ldtKtcTarget(I) - (I.ldtMua | 0));
        if (remK > 0 && ktcFailed) {
          A.ktcFailN = (A.ktcFailN | 0) + 1;
          var giaK0 = (I.gia && I.gia.ldt) || 20, lackKnb = (I.knbk | 0) < remK * giaK0 && !(A.cfg.k2k > 0);
          if (A.ktcFailN >= 2 && !lackKnb) {
            // User 08/12: chua mua du ma KHONG phai thieu tien -> KHONG bo qua ca ngay; quet lai moi 3 phut de mua kip truoc khi
            // het 40 nhiem vu Da Tau mien phi (lam lien mach). Chi bo qua khi thieu KNB khoa.
            A.cool.ldt = Date.now() + 3 * 60000;
            if (ready('ktc_retry_note', 600000)) note('[KTC] Chua mua du Lenh Bai Da Tau (' + (I.ldtMua | 0) + '/' + ldtKtcTarget(I) + ') du du KNB khoa -> thu lai moi 3 phut');
          } else if (A.ktcFailN >= 2) {
            var giaK = (I.gia && I.gia.ldt) || 20, needK = remK * giaK, haveK = I.knbk | 0;
            var whyK = haveK < needK
              ? ('thiếu KNB khóa: cần ' + needK + ', đang có ' + haveK + ' (thiếu ' + (needK - haveK) + ')')
              : ('game từ chối mua dù đủ KNB khóa (' + haveK + ') – xem nhật ký [KTC]');
            alertOnce('ktc_ldt_short', 'Chưa mua đủ Lệnh Bài Dã Tẩu (Kỳ Trân Các)', 'Mới mua ' + (I.ldtMua | 0) + '/' + ldtKtcTarget(I) + ' – ' + whyK + '. Đã bỏ qua hôm nay, bạn tự bù nếu cần.', 3600000);
            note('[KTC] Bo qua mua Lenh Bai Da Tau hom nay: con thieu ' + remK + ' (' + whyK + ')');
            dayAdd('ldtMuaDone', 1);
            A.ktcFailN = 0;
          }
        } else if (got > 0) { A.ktcFailN = 0; }
      }
    }

    if (onlyBuyLdt) return;
    // 2. Binh Phuc Duyen Lo + Ruong Phuc Duyen - doc lap voi Da Tau/need(I), co la mo ngay
    if (A.cfg.pd && ready('pd_open', 25000)) {
      var p = I.pdl || {};
      if (p && ((p.cho | 0) >= 10 || (p.l && p.l.some(function (n) { return n > 0; })))) {
        var r4 = await api('pdl');
        if (r4 && r4.ok && (r4.dong || r4.fd)) {
          note('bình Phúc Duyên Lộ: ' + (r4.dong ? 'đóng hết, ' : '') + 'dùng hết (+' + (r4.fd | 0) + ' Phúc Duyên)');
        }
        var I4 = await info();
        if (I4) I = I4;
      }
      var mo = 0;
      var ruongTrongTui = (I.tui && (I.tui.ruongPd || I.tui.pdBox || I.tui.ruong)) ? (I.tui.ruongPd || I.tui.pdBox || I.tui.ruong | 0) : 0;
      for (var j = 0; j < 25 && ((I.fd | 0) >= 10 || ruongTrongTui > 0); j++) {
        var batchN = (I.fd | 0) >= 10 ? Math.min(20, Math.floor((I.fd | 0) / 10)) : Math.min(20, ruongTrongTui);
        if (batchN <= 0) break;
        var r5 = await api('ruong', { n: batchN });
        if (!r5 || !r5.ok || !(r5.n > 0)) break;
        mo += (r5.n | 0);
        if (ruongTrongTui > 0) ruongTrongTui = Math.max(0, ruongTrongTui - (r5.n | 0));
        var I5 = await info();
        if (!I5) break;
        I = I5;
      }
      if (mo > 0) note('mở hết ' + mo + ' Rương Phúc Duyên');
    }
  }
  async function muaLb(I) {
    if (A.cfg.thapNeDon) return;   // CHI Leo Thap: khong lam Sat Thu nen khong mua Lenh Bai
    var cap = A.cfg.lbMua | 0;
    if (!stOn() || cap <= 0 || (I.lb | 0) > 0 || (I.lvl | 0) < 20 || !ready('lb', 3 * 60000)) return;
    var n = Math.min(10, cap - dayGet('lb'), Math.max(0, (I.lbMax | 0) - (I.lbMua | 0)));
    if (n <= 0) return;
    var r = await api('muaLb', { n: n });
    if (r && r.ok && r.n > 0) {
      dayAdd('lb', r.n);
      note('mua ' + r.n + ' Lệnh Bài Sát Thủ (' + (r.n * 100) + ' KNB)');
    }
  }

  async function doiNguyenLieuThua(I) {
    var items = A.cfg.doiNguyenLieu || [];
    if (items.length === 0 || dayGet('evAllDone') > 0) return;

    var canChay = function () {
      if (!A.cfg.on || !ranh()) return false;
      if (A.st && (A.st.o !== 'game' || Date.now() - A.stT >= 90000)) return false;
      if (A.st && ['phoban', 'bosstuan', 'thap'].indexOf(A.st.noi) >= 0) return false;
      if (I.dg || I.tower || I.sat || I.dead) return false;
      return true;
    };
    if (!canChay() || (A.cool.evHongBao > Date.now()) || isModalLocked()) return;

    var md = document.getElementById('modal');
    var gift = document.getElementById('giftBtn');
    if (!gift || !isVis(gift)) {
      var gCands = document.querySelectorAll('[data-open="gift"], [data-act="gift"], [title*="Phần thưởng" i], [aria-label*="Phần thưởng" i], button, [role="button"], .btn');
      for (var gi = 0; gi < gCands.length; gi++) {
        var gc = gCands[gi];
        if (!isVis(gc) || gc.disabled || (md && md.contains(gc))) continue;
        var gt = cleanUiLabel(gc.textContent || gc.getAttribute('title') || gc.getAttribute('aria-label') || '');
        if (gt === 'phan thuong' || (gt.indexOf('phan thuong') >= 0 && gt.length <= 22)) {
          gift = gc;
          break;
        }
      }
    }
    if (!md || !md.classList.contains('hidden') || !gift || gift.disabled) return;
    if (!ready('evHongBao', 45000)) return;

    var giftMo = function () {
      return !md.classList.contains('hidden') && !!(document.querySelector('#mBody #giftTabs') || document.getElementById('giftTabs'));
    };

    var findEventTab = function () {
      var tabs = document.querySelectorAll('#mBody #giftTabs button, #giftTabs button, #mBody [data-g]');
      var fixedTabs = ['diem danh', 'moc cap', 'phuc duyen', 'thanh tuu'];
      var fallbackEv = null;
      for (var ti = 0; ti < tabs.length; ti++) {
        var tb = tabs[ti];
        if (!tb || tb.disabled || !isVis(tb)) continue;
        var dg = String(tb.getAttribute('data-g') || '').toLowerCase();
        var lbl = cleanUiLabel(tb.textContent || '');
        if (lbl.indexOf('giang sinh') >= 0 || lbl.indexOf('noel') >= 0 || lbl.indexOf('su kien') >= 0 ||
            lbl.indexOf('nha giao') >= 0 || lbl.indexOf('tet') >= 0 || lbl.indexOf('trung thu') >= 0 ||
            dg === 'gs' || dg === 'noel' || dg === 'xmas' || dg === 'ng' || dg === 'ev' || dg === 'event' || dg === 'sk') {
          return tb;
        }
        if (lbl && fixedTabs.indexOf(lbl) < 0 && !fallbackEv) {
          fallbackEv = tb;
        }
      }
      return fallbackEv;
    };

    var tenCuaHang = function (row) {
      if (!row) return '';
      var span = row.querySelector('span');
      var src = span || row;
      var clone = src.cloneNode(true);
      var rm = clone.querySelectorAll('small, button');
      for (var r = 0; r < rm.length; r++) rm[r].remove();
      var na = cleanUiLabel(clone.textContent || '');
      na = na.replace(/\s+\d+\s+moi\s+loai[\s\S]*/, '');
      na = na.replace(/\s+\d+\s+\d+\s+hom\s+nay[\s\S]*/, '');
      return na.replace(/^\d+\s+/, '').trim();
    };

    var findExchangeBtnInRow = function (row) {
      if (!row) return null;
      var btns = row.querySelectorAll('button, [role="button"]');
      for (var j = 0; j < btns.length; j++) {
        var b = btns[j];
        if (!b) continue;
        var attrs = b.attributes || [];
        for (var ai = 0; ai < attrs.length; ai++) {
          var an = attrs[ai].name || '';
          var av = String(attrs[ai].value || '');
          if (an.indexOf('data-') === 0 && av.indexOf('doi:') === 0) return b;
        }
        var lbl = cleanUiLabel(b.textContent || '');
        if (lbl === 'doi' || lbl.indexOf('doi ') === 0) {
          var rTxt = noAccent(row.textContent || '');
          if (/\d+\s*\/\s*\d+\s+hom\s+nay/i.test(rTxt) || rTxt.indexOf('moi loai') >= 0) return b;
        }
      }
      return null;
    };

    var nutTheoTen = function (ten) {
      if (!giftMo()) return null;
      var want = cleanUiLabel(ten);
      var rows = document.querySelectorAll('#mBody .qrow');
      for (var i = 0; i < rows.length; i++) {
        var b = findExchangeBtnInRow(rows[i]);
        if (!b) continue;
        if (tenCuaHang(rows[i]) === want) return b;
      }
      var allBtns = document.querySelectorAll('#mBody button');
      for (var k = 0; k < allBtns.length; k++) {
        var bk = allBtns[k];
        if (cleanUiLabel(bk.textContent || '') !== 'doi') continue;
        var parentRow = bk.closest ? (bk.closest('.qrow, .row, .item, li, tr') || bk.parentElement) : bk.parentElement;
        if (!parentRow) continue;
        var pTxt = noAccent(parentRow.textContent || '');
        if (!/\d+\s*\/\s*\d+\s+hom\s+nay/i.test(pTxt)) continue;
        if (tenCuaHang(parentRow) === want) return bk;
      }
      return null;
    };

    var dem = function (b) {
      var row = b && b.closest ? (b.closest('.qrow, .row, .item, li, tr') || b.parentElement) : null;
      if (!row) return null;
      var s = row.querySelector('small');
      var m = s ? /(\d+)\s*\/\s*(\d+)\s+hom\s+nay/i.exec(noAccent(s.textContent || '')) : null;
      if (!m) m = /(\d+)\s*\/\s*(\d+)\s+hom\s+nay/i.exec(noAccent(row.textContent || ''));
      if (!m) return null;
      var n = Number(m[1]), mx = Number(m[2]);
      if (!isFinite(n) || !isFinite(mx)) return null;
      if (n !== Math.floor(n) || mx !== Math.floor(mx)) return null;
      if (n < 0 || n > mx || mx > 1000) return null;
      return { n: n, mx: mx };
    };

    var anyNut = function () {
      for (var i = 0; i < items.length; i++) {
        if (nutTheoTen(items[i])) return true;
      }
      return false;
    };

    var cho = async function (tim) {
      var end = Date.now() + 3000;
      while (canChay() && !tim() && Date.now() < end) await sleep(100);
      return canChay() && tim();
    };

    if (!canChay()) return;
    lockModal(25000);
    stealthObj().enter();
    try {
      gift.click();
      if (!await cho(giftMo)) { A.cool.evHongBao = Date.now() + 2 * 60000; return; }
      var tab = findEventTab();
      if (!tab || tab.disabled) {
        A.cool.evHongBao = Date.now() + 5 * 60000;
        note('[SuKien] Khong tim thay tab Su kien trong Phan thuong');
        return;
      }
      if (!canChay()) return;
      tab.click();
      if (!await cho(anyNut)) {
        A.cool.evHongBao = Date.now() + 3 * 60000;
        note('[SuKien] Khong tim thay muc Doi nguyen lieu thua trong tab ' + cleanUiLabel(tab.textContent || ''));
        return;
      }

      var evSeen = 0;
      var evAllMax = true;
      for (var q = 0; q < items.length; q++) {
        var ten = items[q];
        if (!canChay()) break;

        var b = nutTheoTen(ten);
        var info0 = dem(b);
        if (!b || info0 === null) continue;

        var count = 0;
        while (b && !b.disabled && canChay() && count < 500) {
          var d0 = dem(b);
          if (d0 === null || d0.n >= d0.mx) break;
          var t0 = d0.n;
          try { if (b.scrollIntoView) b.scrollIntoView({ block: 'center' }); } catch (eSc) {}
          b.click();

          var endWait = Date.now() + 2600;
          var confirmed = false;
          while (Date.now() < endWait && canChay()) {
            await sleep(100);
            b = nutTheoTen(ten);
            var d1 = dem(b);
            if (d1 !== null && d1.n > t0) {
              confirmed = true;
              count += (d1.n - t0);
              break;
            }
            if (!b || b.disabled) {
              await sleep(220);
              b = nutTheoTen(ten);
              var d2 = dem(b);
              if (d2 !== null && d2.n > t0) {
                confirmed = true;
                count += (d2.n - t0);
              }
              break;
            }
          }
          if (!confirmed) {
            if (!b || b.disabled) break;
            A.cool.evHongBao = Date.now() + 2 * 60000;
            note('[SuKien] Chua doi them duoc ' + ten + ' (co the thieu nguyen lieu), bo qua');
            break;
          }
          await sleep(120);
        }
        if (count > 0) {
          note('Da doi ' + count + ' ' + ten + ' (Su kien Giang Sinh)');
        }
        var dAfter = dem(nutTheoTen(ten));
        if (dAfter !== null) {
          evSeen++;
          if (dAfter.n < dAfter.mx) evAllMax = false;
        } else {
          evAllMax = false;
        }
      }
      if (evSeen === items.length && evAllMax) {
        dayAdd('evAllDone', 1);
        note('[SuKien] Da doi du 100% cac muc da chon hom nay -> bo qua toi 00:00');
      } else if (evSeen > 0) {
        A.cool.evHongBao = Date.now() + 8 * 60000;
      }
    } finally {
      await closeModalCleanly(md);
      stealthObj().leave();
      unlockModal();
    }
  }

  var KNB_GIA = 1e4, KNB_NGAY = 1000;
  var knbGhiLoi = false;

  function dongBoKnb(totalToday) {
    if (knbGhiLoi) return false;
    if (daySet('knb', Math.min(KNB_NGAY, totalToday))) return true;
    knbGhiLoi = true;
    note('không ghi được bộ đếm ngày — dừng mua KNB');
    return false;
  }

  var demKnb = function () { return Math.min(KNB_NGAY, dayGet('knb')); };
  var sanKnb = function () { return Math.max(0, A.cfg.knbGiu | 0) + (A.cfg.knbGiu > 0 ? KNB_GIA : 0); };

  async function choViMoi(t) {
    var end = Date.now() + 3200;
    while (A.stT <= t && Date.now() < end) await sleep(100);
    if (A.stT > t && Date.now() - A.stT <= 3000) return true;
    return false;
  }

  function isAfter0005Vn() {
    var v = new Date(Date.now() + 7 * 3600e3);
    return (v.getUTCHours() * 60 + v.getUTCMinutes()) >= 5;
  }

  function viKnb(I) {
    var l = (A.st && typeof A.st.luong === 'number') ? A.st.luong :
      (I && typeof I.luong === 'number' ? I.luong : null);
    if (typeof l === 'number' && isFinite(l) && l >= 0) return Math.floor(l) * KNB_GIA;
    // Dự phòng đọc số vạn từ thanh HUD đỉnh màn hình (vd: "33.492 vạn")
    try {
      var nodes = document.querySelectorAll('span, div, b');
      var cap = Math.min(nodes.length, 220);
      for (var i = 0; i < cap; i++) {
        var el = nodes[i];
        if (!el || (el.children && el.children.length > 1)) continue;
        var txt = (el.textContent || '').trim();
        if (txt.length < 4 || txt.length > 24) continue;
        var m = /([\d.,]+)\s*v[aạ]n/i.exec(txt);
        if (m) {
          var van = Number(m[1].replace(/[.,]/g, ''));
          if (isFinite(van) && van >= 0) return Math.floor(van) * KNB_GIA;
        }
      }
    } catch (eV) {}
    return null;
  }

  async function moKtc() {
    var md = document.getElementById('modal');
    if (!md) return null;
    if (!md.classList.contains('hidden')) {
      if (document.querySelector('#mBody [data-ktc="knb"], #mBody [data-kb]')) return md;
      var curTxt = noAccent(md.textContent || '');
      if (curTxt.indexOf('ky tran cac') >= 0 || curTxt.indexOf('knb khoa') >= 0) return md;
      return null;
    }
    var ids = ['ktcBtn', 'bKtcT', 'u20ktc'];
    var nut = null;
    for (var i = 0; i < ids.length; i++) {
      var el = document.getElementById(ids[i]);
      if (el && isVis(el) && !el.disabled) { nut = el; break; }
    }
    if (!nut) {
      var attrKtc = document.querySelectorAll(
        '[data-act="ktc"], [data-open="ktc"], [onclick*="ktc" i], ' +
        '[title*="Kỳ Trân Các" i], [aria-label*="Kỳ Trân Các" i]'
      );
      for (var ak = 0; ak < attrKtc.length; ak++) {
        if (isVis(attrKtc[ak]) && !attrKtc[ak].disabled && (!md || !md.contains(attrKtc[ak]))) {
          nut = attrKtc[ak];
          break;
        }
      }
    }
    if (!nut) {
      var btns = document.querySelectorAll('button, [role="button"], a, .btn');
      for (var j = 0; j < btns.length; j++) {
        if (!isVis(btns[j]) || btns[j].disabled) continue;
        if (md && md.contains(btns[j])) continue;
        var bt = noAccent(btns[j].textContent || btns[j].getAttribute('title') || btns[j].getAttribute('aria-label') || '');
        if (bt === 'ky tran cac' || bt.indexOf('ky tran') === 0 || bt === 'ktc' || (bt.indexOf('ky tran cac') >= 0 && bt.length <= 24)) {
          nut = btns[j];
          break;
        }
      }
    }
    if (!nut) return null;
    try { nut.click(); } catch (e) { return null; }
    var end = Date.now() + 2000;
    while (md.classList.contains('hidden') && Date.now() < end) await sleep(100);
    if (!md.classList.contains('hidden')) {
      var mbEnd = Date.now() + 1200;
      while (Date.now() < mbEnd) {
        var mb = document.getElementById('mBody') || md;
        if ((mb.textContent || '').trim().length > 0 || mb.children.length > 0) break;
        await sleep(80);
      }
      return md;
    }
    if (ready('knbMo', 10 * 60000)) note('Kỳ Trân Các: không mở được bảng');
    return null;
  }

  function dongKtc(md, moAt) {
    var dungBang = function () {
      return document.querySelector('#mBody [data-ktc="knb"], #mBody [data-kb], #mBody');
    };
    if (!modalCuaTa(md, moAt, dungBang)) return;
    var x = document.getElementById('mClose');
    if (x) { try { x.click(); } catch (e) {} }
    if (!modalCuaTa(md, moAt, dungBang)) return;
    try { md.click(); } catch (e) {}
  }

  function timNutMuaKnbDom() {
    var mb = document.getElementById('mBody');
    if (!mb) return null;
    var direct = mb.querySelector('[data-ktc="knb"]');
    if (direct && isVis(direct)) return direct;
    var rows = mb.querySelectorAll('.kc, .shoprow, .qrow, .item, tr, div');
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      if (!isVis(row)) continue;
      var rt = noAccent(row.textContent || '');
      if (rt.indexOf('kim nguyen bao') < 0 || rt.length > 220) continue;
      if (rt.indexOf('knb khoa') >= 0 && rt.indexOf('doi knb') >= 0) continue;
      var btns = row.querySelectorAll('button, [role="button"]');
      for (var j = 0; j < btns.length; j++) {
        if (!isVis(btns[j])) continue;
        var bt = noAccent(btns[j].textContent || '');
        if (bt === 'mua' || bt.indexOf('mua') === 0) return btns[j];
      }
    }
    return direct;
  }

  function nutKnb() {
    var mb = document.getElementById('mBody');
    if (!mb) return null;
    var found = timNutMuaKnbDom();
    if (found) return found;
    var ts = mb.querySelectorAll('[data-kb]');
    for (var i = 0; i < ts.length; i++) {
      if (/Kim Nguyên Bảo/i.test(ts[i].textContent || '')) {
        try { ts[i].click(); } catch (e) {}
        break;
      }
    }
    return timNutMuaKnbDom();
  }

  async function moBangKnb() {
    var existing = timNutMuaKnbDom();
    if (existing) return existing;
    var mb = document.getElementById('mBody');
    if (!mb) return null;

    var tab = null;
    var kbTabs = mb.querySelectorAll('[data-kb]');
    for (var i = 0; i < kbTabs.length; i++) {
      var t = noAccent(kbTabs[i].textContent || '');
      if (t.indexOf('kim nguyen bao') >= 0) { tab = kbTabs[i]; break; }
    }
    if (!tab) {
      var allTabs = mb.querySelectorAll('button, [role="tab"], [role="button"], a, div, span');
      for (var j = 0; j < allTabs.length; j++) {
        if (!isVis(allTabs[j])) continue;
        var t2 = noAccent(allTabs[j].textContent || '');
        if (t2 === 'bang kim nguyen bao' || (t2.indexOf('kim nguyen bao') >= 0 && t2.length <= 28)) {
          tab = allTabs[j];
          break;
        }
      }
    }
    if (tab) {
      try { tab.click(); } catch (e) {}
      var end = Date.now() + 1600;
      while (Date.now() < end) {
        await sleep(100);
        var btn = timNutMuaKnbDom();
        if (btn) return btn;
      }
    }
    return timNutMuaKnbDom();
  }

  function ngayKnb(b) {
    var row = b && b.closest ? b.closest('.kc, .shoprow, .qrow, .item, tr') : null;
    var s = row && (row.querySelector('.kc-s') || row.querySelector('small'));
    var text = (s && s.textContent) || (row && row.textContent) || '';
    var m = /Hôm nay đã đổi\s+(\d+)(?![\d.])/i.exec(text) || /(?:^|[^\d.\-+])(\d+)\s*\/\s*1000\s+hôm nay/i.exec(text) || /(\d+)\s*\/\s*1000/i.exec(text);
    var n = m ? Number(m[1]) : NaN;
    return (isFinite(n) && n === Math.floor(n) && n >= 0 && n <= KNB_NGAY) ? n : null;
  }

  function khopNgayKnb(b) {
    var n = ngayKnb(b);
    if (n === null) return true;
    return dongBoKnb(n);
  }

  function findKnbQtyInput(buyBtn) {
    var roots = [document.getElementById('mBody'), document.getElementById('modal'), document.body];
    for (var r = 0; r < roots.length; r++) {
      var root = roots[r];
      if (!root) continue;
      var inps = root.querySelectorAll('input[type="number"], input[type="tel"], input[type="text"], input:not([type])');
      for (var i = inps.length - 1; i >= 0; i--) {
        var inp = inps[i];
        if (inp === buyBtn || inp.disabled || inp.readOnly || !isVis(inp)) continue;
        var id = (inp.id || '').toLowerCase();
        if (id === 'nau' || id === 'nap' || id === 'ngu' || id === 'ngp') continue;
        return inp;
      }
    }
    return null;
  }

  function findKnbConfirmButton(qtyInp, buyBtn) {
    var scope = (qtyInp && qtyInp.closest ? qtyInp.closest('#mBody, #modal, .modal, .dialog, [role="dialog"], form, div') : null) ||
      document.getElementById('modal') || document.body;
    var candidates = [];
    var searchRoots = [scope, document.getElementById('modal'), document.body];
    for (var s = 0; s < searchRoots.length; s++) {
      var sr = searchRoots[s];
      if (!sr) continue;
      var btns = sr.querySelectorAll('button, [role="button"], input[type="submit"], input[type="button"]');
      for (var i = 0; i < btns.length; i++) {
        var el = btns[i];
        if (el === buyBtn || el.disabled || !isVis(el)) continue;
        var t = noAccent(el.textContent || el.value || '');
        if (!t || t.length > 25) continue;
        if (t === 'huy' || t === 'dong' || t === 'bo qua' || t === 'mua') continue;
        var score = 0;
        if (t === 'doi') score = 200;
        else if (t === 'xac nhan' || t === 'dong y' || t === 'ok') score = 140;
        else if (t.indexOf('doi') === 0) score = 100;
        if (score > 0) candidates.push({ el: el, score: score });
      }
      if (candidates.length > 0) break;
    }
    candidates.sort(function (a, b) { return b.score - a.score; });
    return candidates.length > 0 ? candidates[0].el : null;
  }

  async function bamKnb(n, k0) {
    if (Date.now() - A.stT > 3000 && !await choViMoi(A.stT)) {
      await info();
    }
    var md = document.getElementById('modal');
    if (!md || md.classList.contains('hidden')) return 0;

    var mot = await moBangKnb();
    var capK = Math.min(A.cfg.knbMua | 0, KNB_NGAY);
    if (!mot) {
      if (ready('knb_diag1', 600000)) note('[KNB] Khong thay nut Mua Kim Nguyen Bao trong Ky Tran Cac');
      return 0;
    }
    if (mot.disabled) {
      // Nut Mua bi khoa = game khong cho mua them hom nay (da mua du) -> danh dau xong, khong cho ket nua
      var ngayD = ngayKnb(mot);
      if (ngayD !== null) dongBoKnb(ngayD);
      dayAdd('knbDone', 1);
      note('[KNB] Nut Mua bi khoa' + (ngayD !== null ? ' (hom nay da doi ' + ngayD + ')' : '') + ' -> coi nhu da mua xong hom nay');
      return 0;
    }
    if (!khopNgayKnb(mot)) return 0;
    if (demKnb() >= capK && capK > 0) {
      dayAdd('knbDone', 1);
      note('[KNB] Game bao hom nay da doi ' + demKnb() + '/' + capK + ' -> xong, khong mua them');
      return 0;
    }

    var truocRaw = ngayKnb(mot);
    var truoc = truocRaw !== null ? truocRaw : demKnb();
    var vi = viKnb(A.info);
    if (vi === null) {
      var Iinf = await info();
      vi = viKnb(Iinf);
    }
    if (vi === null) return 0;

    var targetBuy = Math.min(n, (A.cfg.knbMua | 0) - truoc, KNB_NGAY - truoc,
      Math.floor((vi - sanKnb()) / KNB_GIA));
    if (targetBuy <= 0) return 0;

    // 1. Ấn nút Mua -> chờ bảng điền số KNB (mặc định tối đa 1000/ngày) rồi ấn Đổi
    var stAt = A.stT;
    try { mot.click(); } catch (e) { return 0; }

    var qtyInp = null;
    var waitInpEnd = Date.now() + 1800;
    while (Date.now() < waitInpEnd) {
      qtyInp = findKnbQtyInput(mot);
      if (qtyInp) break;
      await sleep(100);
    }

    if (qtyInp) {
      if (!A.cfg.on || !ranh()) return 0;
      fillInp(qtyInp, String(targetBuy));
      await sleep(120);
      var doiBtn = findKnbConfirmButton(qtyInp, mot);
      if (doiBtn) {
        try { doiBtn.click(); } catch (e) {}
        var endWait = Date.now() + 5000;
        var confirmed = false, sau = null, got = 0;
        while (Date.now() < endWait) {
          if (!A.cfg.on || !ranh()) break;
          await sleep(140);
          var nBtn = timNutMuaKnbDom();
          sau = ngayKnb(nBtn);
          if (sau !== null && sau > truoc) {
            got = sau - truoc;
            confirmed = true;
            break;
          }
          if (!findKnbQtyInput(mot)) {
            var Ichk = await info();
            var kNow = (Ichk && typeof Ichk.knb === 'number') ? (Ichk.knb | 0) : k0;
            if (kNow > k0) {
              got = Math.min(targetBuy, kNow - k0);
              confirmed = true;
              break;
            }
          }
        }
        if (confirmed && got > 0) {
          var nextDayCount = (sau !== null) ? sau : (truoc + got);
          dongBoKnb(nextDayCount);
          return got;
        }
        note('KNB: đã điền ' + targetBuy + ' và bấm Đổi nhưng chưa xác nhận — thử lại sau');
        return 0;
      }
    }

    // 2. Dự phòng: Nếu không mở ô nhập số lượng mà giao dịch trực tiếp hoặc nút 100/10/1
    var afterClickCount = ngayKnb(nutKnb());
    if (afterClickCount !== null && afterClickCount > truoc) {
      dongBoKnb(afterClickCount);
      return afterClickCount - truoc;
    }

    var du = n, gotLegacy = 0;
    for (var i = 0; i < 300 && du > 0; i++) {
      if (!A.cfg.on || !(A.cfg.knbMua > 0) || !ranh()) break;
      if (A.st && (A.st.o !== 'game' || Date.now() - A.stT >= 90000)) break;
      if (A.st && ['phoban', 'bosstuan', 'thap'].indexOf(A.st.noi) >= 0) break;
      md = document.getElementById('modal');
      if (!md || md.classList.contains('hidden')) break;
      mot = nutKnb();
      if (!mot || !khopNgayKnb(mot)) break;
      var tCur = ngayKnb(mot);
      if (tCur === null) break;
      var viCur = viKnb(A.info);
      if (viCur === null) break;
      du = Math.min(n - gotLegacy, (A.cfg.knbMua | 0) - tCur, KNB_NGAY - tCur,
        Math.floor((viCur - sanKnb()) / KNB_GIA));
      if (du <= 0 || mot.disabled) break;
      var b100 = document.querySelector('#mBody [data-ktc100="knb"]');
      var b10 = document.querySelector('#mBody [data-ktc10="knb"]');
      var nut = null;
      if (du >= 100 && b100 && !b100.disabled) nut = b100;
      else if (du >= 10 && b10 && !b10.disabled) nut = b10;
      else if (!mot.disabled) nut = mot;
      if (!nut) break;

      stAt = A.stT;
      try { nut.click(); } catch (e) { break; }
      var endL = Date.now() + 5500;
      var xongL = false, sauL = null;
      while (Date.now() < endL) {
        if (!A.cfg.on || !ranh()) break;
        sauL = ngayKnb(nutKnb());
        if (sauL !== null && sauL > tCur) { xongL = true; break; }
        await sleep(100);
      }
      if (!xongL) {
        note('KNB: chưa xác nhận giao dịch — thử lại sau');
        break;
      }
      if (!dongBoKnb(sauL)) break;
      var delta = Math.max(0, sauL - tCur);
      gotLegacy += delta;
      du -= delta;
      if (A.stT <= stAt) await choViMoi(stAt);
    }
    return gotLegacy;
  }

  function findTheGiaoDichBuyButton(root) {
    if (!root) return null;
    // Anh user 23:08: the 'The Giao Dich' nam ngay trong Bang KNB khoa, mo ta dai (>220 ky tu) nen cach cu bo qua.
    // Cach moi: tu tung nut 'Mua' leo len cha (<=5) toi khung dau tien co chu 'the giao dich' va chi chua 1 nut Mua.
    try {
      var bs = root.querySelectorAll('button, [role="button"], a');
      for (var q = 0; q < bs.length; q++) {
        var b0 = bs[q];
        if (!isVis(b0) || b0.disabled) continue;
        if (noAccent(b0.textContent || '').trim() !== 'mua') continue;
        var up = b0.parentElement;
        for (var h = 0; up && h < 5; h++, up = up.parentElement) {
          var tx = noAccent(up.textContent || '');
          if (tx.indexOf('the giao dich') < 0) continue;
          var nMua = 0, inner = up.querySelectorAll('button, [role="button"], a');
          for (var z = 0; z < inner.length; z++) if (noAccent(inner[z].textContent || '').trim() === 'mua') nMua++;
          if (nMua === 1) return b0;
          break;
        }
      }
    } catch (eTg) {}
    var rows = root.querySelectorAll('.kc, .shoprow, .qrow, .item, tr, li, div');
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      if (!isVis(row)) continue;
      var nested = row.querySelectorAll ? row.querySelectorAll('.kc, .shoprow, .qrow, .item').length : 0;
      if (nested > 0) continue;
      var rt = noAccent(extractNodeMeta(row));
      if (!rt || rt.length > 220) continue;
      if (rt.indexOf('the giao dich') < 0) continue;
      // Bỏ qua thanh trạng thái buff ở phía trên (không có nút Mua)
      var btns = row.querySelectorAll('button, [role="button"], a');
      for (var j = 0; j < btns.length; j++) {
        if (!isVis(btns[j]) || btns[j].disabled) continue;
        var bt = noAccent(btns[j].textContent || '');
        if (bt === 'mua' || bt.indexOf('mua') === 0) return btns[j];
      }
    }
    return null;
  }

  async function muaTheGiaoDich(I) {
    if (!A.cfg.on || !A.cfg.theGiaoDich) return;
    if (dayGet('theGd') >= 1) return;
    if (I && I.dead) return;
    if (!canRunHiddenConsumable()) return;
    if (!ready('theGd', 35000)) return;
    // Dem so lan thu trong ngay: thu 2 lan van chua xong thi KHONG giu Leo Thap nua (shopTasksPending), van thu lai ngam moi 35s
    A.theGdTry = (A.theGdTry && A.theGdTry.d === vnTradeDay()) ? A.theGdTry : { d: vnTradeDay(), n: 0 };
    A.theGdTry.n++;
    var gdWhy = 'khong ro';

    var knbkBefore = (I && typeof I.knbk === 'number') ? (I.knbk | 0) : null;
    lockModal(28000);
    stealthObj().enter();
    var bought = false;
    var alreadyBoughtToday = false;
    var errMsg = '';
    try {
      var md = await moKtc();
      if (!md) { gdWhy = 'khong mo duoc Ky Tran Cac'; return; }
      await sleep(220);

      // 1. Kỳ Trân Các -> Bảng KNB khóa -> tab Giao dịch -> Thẻ Giao Dịch -> Mua -> nhập 1 -> Mua
      await moBangKnbKhoa(md);
      // The dang con hieu luc (dong trang thai 'The Giao Dich 21:40:43') -> coi nhu da co the hom nay, khong mua them
      try {
        var stTx = noAccent((document.getElementById('mBody') || md).textContent || '');
        var mAct = /the giao dich\s*(\d{1,3}):(\d{2}):(\d{2})/.exec(stTx);
        if (mAct && (+mAct[1] > 0 || +mAct[2] > 0)) { alreadyBoughtToday = true; gdWhy = 'the con hieu luc ' + mAct[1] + ':' + mAct[2]; return; }
      } catch (eAct) {}
      var buyBtn = findTheGiaoDichBuyButton(document.getElementById('mBody') || md);
      if (!buyBtn) {
        await clickKtcSubTab(md, ['giao dich']);
        var waitGdEnd = Date.now() + 1200;
        while (Date.now() < waitGdEnd) {
          buyBtn = findTheGiaoDichBuyButton(document.getElementById('mBody') || md);
          if (buyBtn) break;
          await sleep(90);
        }
      }
      if (!buyBtn) {
        var mbTabs = (document.getElementById('mBody') || md).querySelectorAll('[data-kb], [data-ktc-sub], [role="tab"], button, a');
        for (var ti = 0; ti < mbTabs.length; ti++) {
          var tb = mbTabs[ti];
          if (!isVis(tb) || tb.disabled) continue;
          var tTxt = stripCountText(tb.textContent || '');
          if (tTxt.indexOf('giao dich') >= 0) {
            try { if (tb.scrollIntoView) tb.scrollIntoView({ inline: 'center', block: 'nearest' }); } catch (eSc) {}
            try { tb.click(); } catch (eClickTab) {}
            await sleep(320);
            buyBtn = findTheGiaoDichBuyButton(document.getElementById('mBody') || md);
            if (buyBtn) break;
          }
        }
      }
      if (!buyBtn) { gdWhy = 'khong thay nut Mua The Giao Dich (tab Giao dich)'; return; }

      buyBtn.click();
      var qtyInp = null;
      var waitInp = Date.now() + 2200;
      while (Date.now() < waitInp) {
        qtyInp = findKtcBuyQtyInput(buyBtn);
        if (qtyInp) break;
        await sleep(90);
      }

      if (qtyInp) {
        fillInp(qtyInp, '1');
        await sleep(100);
        var confirmBuyBtn = findKtcBuyConfirmButton(qtyInp, buyBtn);
        if (!confirmBuyBtn) { gdWhy = 'khong thay nut xac nhan Mua'; return; }
        confirmBuyBtn.click();

        var postEnd = Date.now() + 5000;
        var seenProcessing = false;
        while (Date.now() < postEnd) {
          await sleep(110);
          var dlgTxt = '';
          try {
            var dlg = (confirmBuyBtn.closest && confirmBuyBtn.closest('#cfModal, #confirmModal, #cModal, .confirm, [data-confirm], [role="dialog"], #modal')) || document.getElementById('modal');
            dlgTxt = noAccent(dlg ? dlg.textContent : '');
          } catch (eDlg) {}
          if (dlgTxt.indexOf('dang xu ly') >= 0) {
            seenProcessing = true;
            continue;
          }
          if (dlgTxt.indexOf('da mua') >= 0 || dlgTxt.indexOf('het luot') >= 0 || dlgTxt.indexOf('toi da') >= 0) {
            alreadyBoughtToday = true;
            break;
          }
          if (dlgTxt.indexOf('khong du') >= 0 || dlgTxt.indexOf('thieu') >= 0) {
            errMsg = 'chưa đủ 200 KNB khóa để mua Thẻ Giao Dịch';
            break;
          }
          if (!findKtcBuyQtyInput(buyBtn)) {
            if (seenProcessing || Date.now() > postEnd - 4400) {
              bought = true;
              break;
            }
          }
        }
      } else {
        await sleep(600);
        bought = true;
      }
    } finally {
      await closeModalCleanly(document.getElementById('modal'));
      stealthObj().leave();
      unlockModal();
      if (!bought && !alreadyBoughtToday && !errMsg && ready('thegd_why', 600000)) note('[TheGD] Chua mua duoc (lan thu ' + A.theGdTry.n + ' hom nay): ' + gdWhy + (A.theGdTry.n >= 2 ? ' -> khong giu Leo Thap cho viec nay nua' : ''));
    }
    if (errMsg) A.theGdTry.n = Math.max(A.theGdTry.n, 2);

    if (alreadyBoughtToday) {
      daySet('theGd', 1);
      note('Thẻ Giao Dịch đang có hiệu lực / đã mua (' + gdWhy + ') — coi như xong hôm nay');
      return;
    }

    if (errMsg) {
      note(errMsg + ' (tạm hoãn mua KNB bằng tiền vạn)');
      return;
    }

    if (bought) {
      var I2 = await info();
      if (I2 && typeof I2.knbk === 'number' && knbkBefore !== null && (I2.knbk | 0) > knbkBefore - 200) {
        // Nếu server từ chối âm thầm khiến KNB khóa không giảm nhưng không báo lỗi, vẫn kiểm tra thêm nếu đã đổi thành công
        if ((I2.knbk | 0) < 200) {
          note('Thẻ Giao Dịch: chưa đủ 200 KNB khóa (tạm hoãn mua KNB)');
          return;
        }
      }
      daySet('theGd', 1);
      note('00:00:00: đã mua ẩn 1 Thẻ Giao Dịch (200 KNB khóa)');
    }
  }

  async function muaKnb(I) {
    var cap = A.cfg.knbMua | 0;
    if (dayGet('knbDone') > 0) return;
    var knbWhy = function (why) { if (ready('knb_why', 600000)) note('[KNB] Chua mua (' + demKnb() + '/' + Math.min(cap, KNB_NGAY) + '): ' + why); };
    if (knbGhiLoi || !A.cfg.on || cap <= 0 || (I.lvl | 0) < 20) return;
    if (!ranh()) { knbWhy('may dang ban / nguoi dung dang thao tac'); return; }
    // Mua KNB độc lập (không phụ thuộc Thẻ Giao Dịch), thực hiện từ 00:05 GMT+7 trở đi
    if (I.dg || I.tower || I.sat || I.dead) { knbWhy('dang o ' + (I.dg ? 'Pho Ban' : (I.tower ? 'Leo Thap' : (I.sat ? 'Sat Thu' : 'trang thai chet'))) + ' - se mua khi ve Luyen Cong/Nhiem Vu'); return; }

    var daMua = demKnb();
    var con = Math.min(cap - daMua, KNB_NGAY - daMua, KNB_NGAY);
    if (typeof I.knbCon === 'number' && isFinite(I.knbCon)) con = Math.min(con, Math.max(0, I.knbCon | 0));
    if (con <= 0) { dayAdd('knbDone', 1); return; }

    var vi = viKnb(I);
    if (vi === null) { knbWhy('khong doc duoc so van trong vi'); return; }
    var conWant = con;
    con = Math.min(con, Math.floor((vi - sanKnb()) / KNB_GIA));
    if (con <= 0) {
      knbWhy('khong du van de mua (vi ' + Math.floor(vi / KNB_GIA) + ' van, giu lai ' + Math.floor(sanKnb() / KNB_GIA) + ' van)');
      alertOnce('knb_short', 'Không đủ vạn để mua KNB', 'Cần ' + conWant + ' vạn, ví có ' + Math.floor(vi / KNB_GIA) + ' vạn' + (sanKnb() > 0 ? ' (giữ lại ' + Math.floor(sanKnb() / KNB_GIA) + ' vạn)' : '') + '. Đã bỏ qua hôm nay, bạn tự bù nếu cần.', 3600000);
      dayAdd('knbDone', 1);
      return;
    }
    if (!ready('knb', 45000)) return;

    var n = con;
    var k0 = I.knb | 0;
    var got = 0;

    if (!ranh() || isModalLocked()) { knbWhy('dang co cua so khac mo / dang khoa'); return; }
    var mdCheck = document.getElementById('modal');
    if (!mdCheck || !mdCheck.classList.contains('hidden')) { knbWhy('dang mo hop thoai khac'); return; }
    var I1 = await info();
    if (!I1 || I1.dg || I1.tower || I1.sat || I1.dead) return;
    var vi1 = viKnb(I1);
    if (vi1 === null) return;
    n = Math.min(n, (A.cfg.knbMua | 0) - demKnb(), KNB_NGAY - demKnb(),
      Math.floor((vi1 - sanKnb()) / KNB_GIA));
    if (typeof I1.knbCon === 'number' && isFinite(I1.knbCon)) n = Math.min(n, Math.max(0, I1.knbCon | 0));
    if (n <= 0 || !ranh() || isModalLocked()) return;
    if (A.st && A.st.o && A.st.o !== 'game' && (Date.now() - A.stT < 90000)) return;
    if (!A.cfg.on || (A.cfg.knbMua | 0) <= 0) return;

    lockModal(25000);
    stealthObj().enter();
    try {
      var md = await moKtc();
      if (!md) { knbWhy('khong mo duoc Ky Tran Cac'); return; }
      got = await bamKnb(n, k0);
    } finally {
      await closeModalCleanly(document.getElementById('modal'));
      stealthObj().leave();
      unlockModal();
    }

    if (!knbGhiLoi && got <= 0 && demKnb() >= Math.min(cap, KNB_NGAY)) { dayAdd('knbDone', 1); return; }
    if (!knbGhiLoi && got <= 0) {
      A.knbFailN = (A.knbFailN | 0) + 1;
      if (A.knbFailN >= 2) {
        alertOnce('knb_fail', 'Chưa mua được KNB bằng vạn', 'Đã thử 2 lần nhưng KNB không tăng (đã mua ' + demKnb() + '/' + Math.min(cap, KNB_NGAY) + ') – kiểm tra số vạn / Kỳ Trân Các. Đã bỏ qua hôm nay.', 3600000);
        dayAdd('knbDone', 1);
        A.knbFailN = 0;
      }
    } else if (got > 0) { A.knbFailN = 0; }
    if (knbGhiLoi || got <= 0) {
      if (ready('knb_diag2', 600000)) note('[KNB] Khong mua duoc them (da dem ' + demKnb() + '/' + Math.min(cap, KNB_NGAY) + ')');
      return;
    }

    var I2 = await info();
    var lech = (I2 && typeof I2.knb === 'number') ? (I2.knb | 0) - k0 : 0;
    var that = Math.max(lech, got);
    if (that > 0) {
      var soLuong = (that * KNB_GIA).toLocaleString('vi-VN');
      note('mua ẩn trọn vẹn ' + that + ' KNB (' + soLuong + ' lượng)');
      if (demKnb() >= Math.min(cap, KNB_NGAY) || (I2 && typeof I2.knbCon === 'number' && I2.knbCon <= 0)) dayAdd('knbDone', 1);
    } else if (ready('knbIm', 15 * 60000)) {
      note('Kỳ Trân Các: đã bấm mua nhưng chưa thấy KNB tăng — kiểm tra lại');
    }
  }

  async function syncKnbNow() {
    if (!A.cfg.on || (A.cfg.knbMua | 0) <= 0) return;
    var cap = Math.min(A.cfg.knbMua | 0, KNB_NGAY);
    if (demKnb() >= cap) return;
    var waitBusyEnd = Date.now() + 12000;
    while (A.busy && Date.now() < waitBusyEnd) {
      await sleep(200);
    }
    if (A.busy) {
      A.pendingTick = true;
      return;
    }
    A.busy = true;
    A.busySince = Date.now();
    try {
      A.knbSyncUntil = Date.now() + 35000;
      delete A.cool.knb;
      for (var attempt = 0; attempt < 2; attempt++) {
        if (!A.cfg.on || demKnb() >= cap) break;
        var I = await info();
        if (!I || I.dg || I.tower || I.sat || I.dead) break;
        delete A.cool.knb;
        await muaKnb(I);
        if (demKnb() >= cap) break;
        await sleep(1500);
      }
    } finally {
      A.busy = false;
      A.busySince = 0;
      if (A.pendingTick) {
        A.pendingTick = false;
        setTimeout(function () { tick().catch(function () {}); }, 250);
      }
    }
  }

  function getHpMpRatio(I) {
    var hpRatio = 1.0, mpRatio = 1.0;
    try {
      var s = (A.st && Date.now() - A.stT < 15000) ? A.st : null;
      var hp = (s && typeof s.hp === 'number') ? s.hp : (typeof I.hp === 'number' ? I.hp : null);
      var maxHp = (s && typeof s.maxHp === 'number' && s.maxHp > 0) ? s.maxHp : ((I && typeof I.maxHp === 'number' && I.maxHp > 0) ? I.maxHp : null);
      if (hp !== null && maxHp) hpRatio = Math.max(0, Math.min(1, hp / maxHp));
      else if (s && typeof s.hpPct === 'number') hpRatio = Math.max(0, Math.min(1, s.hpPct > 1 ? s.hpPct / 100 : s.hpPct));

      var mp = (s && typeof s.mp === 'number') ? s.mp : (typeof I.mp === 'number' ? I.mp : null);
      var maxMp = (s && typeof s.maxMp === 'number' && s.maxMp > 0) ? s.maxMp : ((I && typeof I.maxMp === 'number' && I.maxMp > 0) ? I.maxMp : null);
      if (mp !== null && maxMp) mpRatio = Math.max(0, Math.min(1, mp / maxMp));
      else if (s && typeof s.mpPct === 'number') mpRatio = Math.max(0, Math.min(1, s.mpPct > 1 ? s.mpPct / 100 : s.mpPct));
    } catch (eR) {}
    return { hp: hpRatio, mp: mpRatio };
  }

  function hasHeavyInjury(I) {
    try {
      if (I && (I.dead || I.trongThuong || I.injured)) return true;
      if (A.st && Date.now() - A.stT < 15000) {
        if (A.st.dead || A.st.trongThuong || A.st.injured) return true;
        if (typeof A.st.hp === 'number' && A.st.hp <= 0) return true;
      }
    } catch (eIn) {}
    return false;
  }

  function updateTowerTelemetry(now, I, inTowerNow) {
    var tm = A.towerMetric;
    var curFloor = 0;
    try {
      var stg = document.getElementById('stageLbl');
      var m = stg ? /(\d+)/.exec(stg.textContent || '') : null;
      if (m) curFloor = Number(m[1]) || 0;
      if (!curFloor && A.st && (A.st.thapFloor || A.st.floor || A.st.tang)) curFloor = Number(A.st.thapFloor || A.st.floor || A.st.tang) || 0;
      if (!curFloor && I && (I.thapFloor || I.floor || I.tang)) curFloor = Number(I.thapFloor || I.floor || I.tang) || 0;
    } catch (eT) {}

    if (inTowerNow) {
      if (!tm.wasInTower) {
        tm.wasInTower = true;
        var outMins = tm.leftTowerAt > 0 ? Math.max(0, Math.round((now - tm.leftTowerAt) / 60000)) : 0;
        if (curFloor > 0 && tm.floor > 0 && curFloor < tm.floor) {
          // Vào lại tầng thấp hơn -> đo lại từ đầu nhưng vẫn giữ mốc tham chiếu lần trước (prevFloor / prevSecPerFloor)
          tm.prevFloor = tm.floor;
          tm.prevSecPerFloor = tm.secPerFloor;
          tm.floor = curFloor;
          tm.floorEnteredAt = now;
          note('đo lại Tháp từ tầng ' + curFloor + ' (lần trước: tầng ' + tm.prevFloor + ', ngoài Tháp ' + outMins + ' phút)');
        } else {
          tm.floorEnteredAt = now;
          if (curFloor > 0) tm.floor = curFloor;
        }
        tm.leftTowerAt = 0;
      } else if (curFloor > 0) {
        if (tm.floor > 0 && curFloor > tm.floor) {
          var elapsedSec = Math.max(1, Math.round((now - (tm.floorEnteredAt || now)) / 1000));
          tm.secPerFloor = elapsedSec;
          var runMins = Math.max(0.5, (now - (A.started || now - 60000)) / 60000);
          tm.floorsPer30m = Math.round((curFloor / runMins) * 30 * 10) / 10;
          tm.floorEnteredAt = now;
        }
        tm.floor = curFloor;
      }
    } else {
      if (tm.wasInTower) {
        tm.wasInTower = false;
        tm.leftTowerAt = now;
      }
      if (tm.floor > 0 && tm.leftTowerAt > 0) {
        var outsideMin = Math.max(0, Math.floor((now - tm.leftTowerAt) / 60000));
        var prevTag = tm.prevFloor > 0 ? (' · lần trước T' + tm.prevFloor) : '';
        var spdTag = tm.secPerFloor > 0 ? (tm.secPerFloor + 's/tầng · ') : '';
        A.last = '🤖 Tháp T' + tm.floor + ' (' + spdTag + 'ngoài Tháp ' + outsideMin + ' phút' + prevTag + ')';
      }
    }
  }

  // Danh sách nhóm bản đồ luyện công & thư mục con cấp độ / khu vực trong game
  var TRAINING_MAP_GROUPS = {
    'ba lang huyen': '',
    'hoa son': 'hoa son',
    'nga my phai': 'hoa son',
    'thien nhan giao tang 1': 'hoa son',
    'me cung day gieng': 'hoa son',
    'con lon phai': 'hoa son',
    'ngu doc giao': 'hoa son',
    'kiem cac tay bac': 'kiem cac tay bac',
    'manh ho dong': 'kiem cac tay bac',
    'hoa lang dong': 'kiem cac tay bac',
    'thuc cuong son': 'thuc cuong son',
    'tuyet bao dong tang 1': 'thuc cuong son',
    'yen tu dong': 'thuc cuong son',
    'me cung nhap mon': 'thuc cuong son',
    'diem thuong dong tang 1': 'diem thuong dong tang 1',
    'thien tam dong': 'thien tam dong',
    'day dong dinh ho tang 2': 'thien tam dong',
    'bang huyet dong': 'thien tam dong',
    'hoanh son phai': 'hoanh son phai',
    'lam du quan': 'lam du quan',
    'son bao dong': 'lam du quan',
    'linh coc dong': 'lam du quan',
    'chan nui truong bach': 'chan nui truong bach',
    'vu lang dong': 'chan nui truong bach',
    'phi thien dong': 'chan nui truong bach',
    'phu dung dong': 'chan nui truong bach',
    'nhan thach dong': 'chan nui truong bach',
    'sa mac son dong 1': 'sa mac son dong 1',
    'can vien dong': 'sa mac son dong 1',
    'khoa lang dong': 'sa mac son dong 1',
    'truong bach son nam': 'truong bach son nam',
    'truong bach son bac': 'truong bach son nam',
    'phong lang do': '',
    'mac bac thao nguyen': 'Vi sơn đảo',
    'vi son dao': 'Vi sơn đảo'
  };

  var KNOWN_CITY_NAMES = [
    'tuong duong', 'bien kinh', 'lam an', 'thanh do', 'duong chau',
    'dai ly', 'phuong tuong', 'ba lang', 'thong thien', 'ban do'
  ];

  function normalizeMapCompareKey(raw) {
    return noAccent(raw || '')
      .replace(/\[[^\]]*\]/g, ' ')
      .replace(/\([^)]*\)/g, ' ')
      .replace(/\bc[aấ]p\s*\d+[\s–-]*\d*\b/gi, ' ')
      .replace(/^[+\-•·*>,\s]+/, '')
      .replace(/\.+$/, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function simulateMousePointerClick(el) {
    if (!el) return false;
    var ok = false;
    try {
      var rect = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
      var hasRect = !!(rect && rect.width > 0 && rect.height > 0);
      var cx = hasRect ? Math.round(rect.left + rect.width * 0.5) : 10;
      var cy = hasRect ? Math.round(rect.top + rect.height * 0.5) : 10;

      if (typeof el.focus === 'function') {
        try { el.focus({ preventScroll: true }); } catch (eF1) { try { el.focus(); } catch (eF2) {} }
      }

      if (typeof PointerEvent === 'function') {
        try {
          el.dispatchEvent(new PointerEvent('pointerover', {
            view: window, bubbles: true, cancelable: true, composed: true,
            clientX: cx, clientY: cy, button: 0, buttons: 0, pointerId: 1, pointerType: 'mouse', isPrimary: true
          }));
          el.dispatchEvent(new PointerEvent('pointerenter', {
            view: window, bubbles: false, cancelable: false, composed: true,
            clientX: cx, clientY: cy, button: 0, buttons: 0, pointerId: 1, pointerType: 'mouse', isPrimary: true
          }));
          el.dispatchEvent(new PointerEvent('pointerdown', {
            view: window, bubbles: true, cancelable: true, composed: true,
            clientX: cx, clientY: cy, button: 0, buttons: 1, pointerId: 1, pointerType: 'mouse', isPrimary: true
          }));
        } catch (eP1) {}
      }

      el.dispatchEvent(new MouseEvent('mouseover', {
        view: window, bubbles: true, cancelable: true, composed: true,
        clientX: cx, clientY: cy, button: 0, buttons: 0
      }));
      el.dispatchEvent(new MouseEvent('mouseenter', {
        view: window, bubbles: false, cancelable: false, composed: true,
        clientX: cx, clientY: cy, button: 0, buttons: 0
      }));
      el.dispatchEvent(new MouseEvent('mousedown', {
        view: window, bubbles: true, cancelable: true, composed: true,
        clientX: cx, clientY: cy, button: 0, buttons: 1
      }));

      if (typeof PointerEvent === 'function') {
        try {
          el.dispatchEvent(new PointerEvent('pointerup', {
            view: window, bubbles: true, cancelable: true, composed: true,
            clientX: cx, clientY: cy, button: 0, buttons: 0, pointerId: 1, pointerType: 'mouse', isPrimary: true
          }));
        } catch (eP2) {}
      }

      el.dispatchEvent(new MouseEvent('mouseup', {
        view: window, bubbles: true, cancelable: true, composed: true,
        clientX: cx, clientY: cy, button: 0, buttons: 0
      }));

      if (typeof el.click === 'function') {
        el.click();
      }
      el.dispatchEvent(new MouseEvent('click', {
        view: window, bubbles: true, cancelable: true, composed: true,
        clientX: cx, clientY: cy, button: 0, buttons: 0
      }));

      if (typeof el.onclick === 'function') {
        try { el.onclick.call(el, new MouseEvent('click', { view: window, bubbles: true, cancelable: true, clientX: cx, clientY: cy })); } catch (eInline) {}
      }
      ok = true;
    } catch (eSim) {
      try { if (typeof el.click === 'function') { el.click(); ok = true; } } catch (eSimFb) {}
    }
    return ok;
  }

  function dispatchRealUiClick(el) {
    if (!el) return false;
    var ok = simulateMousePointerClick(el);
    try {
      var cur = el.parentElement;
      var depth = 0;
      while (cur && cur !== document.body && depth < 4) {
        var tag = (cur.tagName || '').toUpperCase();
        var hasClickAttr = cur.hasAttribute && (
          cur.hasAttribute('onclick') || cur.hasAttribute('data-map') ||
          cur.hasAttribute('data-id') || cur.hasAttribute('data-value') ||
          cur.getAttribute('role') === 'button'
        );
        if (tag === 'BUTTON' || tag === 'A' || tag === 'LI' || hasClickAttr || typeof cur.onclick === 'function') {
          if (isVis(cur) && !cur.disabled) {
            simulateMousePointerClick(cur);
            ok = true;
          }
        }
        cur = cur.parentElement;
        depth++;
      }
    } catch (eAnc) {}
    return ok;
  }

  function findMapPickerButton() {
    try {
      var md = document.getElementById('modal');
      var directIds = ['mapBtn', 'mMapBtn', 'btnMap', 'mapSelBtn', 'mapNameBtn', 'u20map', 'curMapBtn', 'mapLbl', 'curMap', 'mapSwitchBtn', 'bMap'];
      for (var i = 0; i < directIds.length; i++) {
        var el = document.getElementById(directIds[i]);
        if (el && isVis(el) && !el.disabled && (!md || !md.contains(el))) return el;
      }
      var attrEls = document.querySelectorAll('[data-open="map"], [data-act="map"], [data-map], [onclick*="map" i], [title*="Bản đồ" i], [aria-label*="Bản đồ" i]');
      for (var ai = 0; ai < attrEls.length; ai++) {
        var ae = attrEls[ai];
        if (ae && isVis(ae) && !ae.disabled && (!md || !md.contains(ae)) && ae.id !== 'vlmAuto') {
          var at = noAccent(ae.textContent || '');
          if (at.indexOf('hoa binh') < 0 && at.indexOf('che do') < 0) return ae;
        }
      }
      var winW = window.innerWidth || 800;
      var winH = window.innerHeight || 480;
      var els = document.querySelectorAll('button, [role="button"], .btn, a, div, span');
      var best = null, bestScore = -1;
      var cap = Math.min(els.length, 520);
      for (var bi = 0; bi < cap; bi++) {
        var b = els[bi];
        if (!b || !isVis(b) || b.disabled || b.id === 'vlmAuto' || b.id === 'mswBtn') continue;
        if (b.children && b.children.length > 3) continue;
        if (md && md.contains(b)) continue;
        if (b.closest && b.closest('#tabs, #chatLines, #u20lines, #logBox, #u20log, #modeSw, #mswMenu')) continue;
        var rect = b.getBoundingClientRect ? b.getBoundingClientRect() : null;
        if (!rect || rect.width < 24 || rect.height < 12 || rect.width > 280 || rect.height > 64) continue;
        if (rect.right < winW * 0.45 || rect.top < 8 || rect.top > winH * 0.65) continue;
        var rawText = (b.textContent || '').trim();
        var t = normalizeMapCompareKey(rawText);
        if (!t || t.length < 2 || t.length > 42) continue;
        if (/^[\d.,\s/k%]+$/.test(t)) continue;
        if (t.indexOf('hoa binh') >= 0 || t.indexOf('auto') >= 0 || t.indexOf('xuong ngua') >= 0 ||
            t.indexOf('len ngua') >= 0 || t.indexOf('xoay chieu') >= 0 || t.indexOf('che do') >= 0 ||
            t.indexOf('pk') === 0 || t.indexOf('do sat') >= 0 || t.indexOf('luc tay') >= 0 ||
            t.indexOf('van') === t.length - 3) continue;

        var score = 0;
        if (t.indexOf('mac bac') === 0 || t.indexOf('vi son') === 0) { score = 260; }
        for (var mk in TRAINING_MAP_GROUPS) {
          if (mk === t || (t.length >= 3 && mk.indexOf(t) === 0)) { score = 250; break; }
        }
        if (score === 0) {
          for (var ci = 0; ci < KNOWN_CITY_NAMES.length; ci++) {
            if (t.indexOf(KNOWN_CITY_NAMES[ci]) >= 0) { score = 200; break; }
          }
        }
        if (score === 0 && (b.tagName === 'BUTTON' || b.getAttribute('role') === 'button') && rawText.indexOf('...') >= 0) {
          score = 135;
        }
        if (score > bestScore) { bestScore = score; best = b; }
      }
      return bestScore >= 120 ? best : null;
    } catch (eMapBtn) {}
    return null;
  }

  function findOpenMapListContainer() {
    try {
      var winW = window.innerWidth || 800;
      var winH = window.innerHeight || 480;
      var cands = document.querySelectorAll('#mapModal, #mapList, #mapPop, #mapMenu, .popup, .modal, [role="dialog"], div, section, ul');
      var best = null;
      var bestArea = 999999999;
      var cap = Math.min(cands.length, 650);
      for (var i = 0; i < cap; i++) {
        var el = cands[i];
        if (!el || !isVis(el) || el.id === 'vlmAuto' || el === document.body || el === document.documentElement) continue;
        var rect = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
        if (!rect || rect.width < 140 || rect.height < 110) continue;
        if (rect.width >= winW * 0.94 && rect.height >= winH * 0.94) continue;
        var txt = noAccent(el.textContent || '');
        if (!txt || txt.length < 24) continue;
        var hits = 0;
        if (txt.indexOf('mac bac thao nguyen') >= 0 && txt.indexOf('vi son dao') >= 0) hits += 2;
        if (txt.indexOf('130') >= 0 && txt.indexOf('140') >= 0) hits += 1;
        if (txt.indexOf('phong lang do') >= 0) hits += 1;
        if (txt.indexOf('truong bach son') >= 0) hits += 1;
        if (txt.indexOf('sa mac son dong') >= 0) hits += 1;
        if (txt.indexOf('ban do luyen cong') >= 0 || txt.indexOf('chon ban do') >= 0) hits += 2;
        if (hits >= 2) {
          var area = rect.width * rect.height;
          if (area < bestArea) {
            bestArea = area;
            best = el;
          }
        }
      }
      if (best) return best;
    } catch (eFindPop) {}
    return null;
  }

  function isAlreadyOnTrainingMap(I, targetMapName) {
    var rawNA = noAccent(targetMapName || '').replace(/\s+/g, ' ').trim();
    var isViSon = rawNA.indexOf('vi son') >= 0 || rawNA.indexOf('son dao') >= 0;
    var isMacBac = rawNA.indexOf('mac bac') >= 0 || rawNA.indexOf('thao nguyen') >= 0;
    var want = isViSon ? 'vi son dao' : (isMacBac ? 'mac bac thao nguyen' : normalizeMapCompareKey(targetMapName || ''));
    if (!want) return true;
    try {
      var pickerBtn = findMapPickerButton();
      if (pickerBtn && isVis(pickerBtn)) {
        var btnKey = normalizeMapCompareKey(pickerBtn.textContent || '');
        if (btnKey.length >= 4) {
          if (isViSon) {
            if (btnKey.indexOf('vi son') === 0 || btnKey.indexOf('son dao') >= 0) return true;
            if (btnKey.indexOf('mac bac') === 0) return false;
          } else if (isMacBac) {
            if (btnKey.indexOf('mac bac') === 0 || btnKey.indexOf('thao nguyen') >= 0) return true;
            if (btnKey.indexOf('vi son') === 0) return false;
          } else if (btnKey === want) {
            return true;
          }
        }
      }
      var curNames = [];
      if (A.st && A.st.map) curNames.push(normalizeMapCompareKey(A.st.map));
      if (A.st && A.st.mapName) curNames.push(normalizeMapCompareKey(A.st.mapName));
      if (A.st && A.st.tenMap) curNames.push(normalizeMapCompareKey(A.st.tenMap));
      if (I && I.map) curNames.push(normalizeMapCompareKey(I.map));
      if (I && I.mapName) curNames.push(normalizeMapCompareKey(I.mapName));
      for (var i = 0; i < curNames.length; i++) {
        var cn = curNames[i];
        if (!cn || cn.length < 3) continue;
        if (isViSon && (cn.indexOf('vi son') === 0 || cn === 'vi son dao')) return true;
        if (isMacBac && (cn.indexOf('mac bac') === 0 || cn === 'mac bac thao nguyen')) return true;
        if (cn === want) return true;
      }
    } catch (eChk) {}
    return false;
  }
  function scoreMapCandidateElement(el, wantKey, mode) {
    if (!el || !isVis(el) || el.disabled) return -1;
    if (el.id === 'vlmAuto' || el.id === 'mswBtn' || el.id === 'mClose') return -1;
    var childCount = el.children ? el.children.length : 0;
    if (childCount > 10) return -1;

    var rect = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
    if (!rect || rect.width < 10 || rect.height < 6) return -1;
    if (rect.height > 180 || rect.width > 640) return -1;

    var rawText = (el.textContent || '').trim();
    if (!rawText || rawText.length > 110) return -1;

    var rawNA = noAccent(rawText).replace(/\s+/g, ' ').trim();
    if (rawNA.indexOf('ban do luyen cong') === 0 || rawNA.indexOf('chon ban do') === 0 || rawNA.indexOf('danh sach ban do') === 0) return -1;
    if (/^cap\s*\d+[\s–-]*\d*$/i.test(rawNA)) return -1;

    var t = normalizeMapCompareKey(rawText);
    if (!t || t.length < 2 || t.length > 72) return -1;

    var matched = false;
    var baseScore = 0;
    if (mode === 'exact') {
      matched = (t === wantKey);
      baseScore = 340;
    } else if (mode === 'prefix') {
      matched = (t.indexOf(wantKey) === 0 && (t.length === wantKey.length || t.charAt(wantKey.length) === ' '));
      baseScore = 260;
    } else if (mode === 'contains') {
      matched = (wantKey.length >= 3 && t.indexOf(wantKey) >= 0);
      baseScore = 170;
    }
    if (!matched) return -1;

    var tag = (el.tagName || '').toUpperCase();
    if (tag === 'BUTTON' || el.getAttribute('role') === 'button' || tag === 'A' || tag === 'LI') baseScore += 45;
    if (el.hasAttribute && (el.hasAttribute('onclick') || el.hasAttribute('data-map') || el.hasAttribute('data-id'))) baseScore += 35;
    if (childCount === 0) baseScore += 25;
    else if (childCount <= 4) baseScore += 15;
    if (rect.height <= 80) baseScore += 15;

    return baseScore;
  }

  function rankMapItemElements(root, wantKey) {
    if (!root) return [];
    var modes = ['exact', 'prefix', 'contains'];
    var els = root.querySelectorAll('button, [role="button"], .btn, span, div, li, a, tr, td, p');
    var scoredList = [];
    for (var m = 0; m < modes.length; m++) {
      for (var i = 0; i < els.length; i++) {
        var sc = scoreMapCandidateElement(els[i], wantKey, modes[m]);
        if (sc >= 0) {
          scoredList.push({ el: els[i], score: sc });
        }
      }
      if (scoredList.length > 0 && modes[m] === 'exact') break;
    }
    scoredList.sort(function (a, b) { return b.score - a.score; });
    var uniqueEls = [];
    for (var k = 0; k < scoredList.length; k++) {
      if (uniqueEls.indexOf(scoredList[k].el) < 0) uniqueEls.push(scoredList[k].el);
    }
    return uniqueEls;
  }

  function pickBestMapItemElement(root, wantKey, mode) {
    var list = rankMapItemElements(root, wantKey);
    return list.length > 0 ? list[0] : null;
  }

  async function ensureTrainingTabSelectedInMapPopup(popup) {
    if (!popup) return;
    try {
      var tabs = popup.querySelectorAll('button, [role="tab"], [role="button"], .tab, a, span, div');
      for (var i = 0; i < tabs.length; i++) {
        var tb = tabs[i];
        if (!tb || !isVis(tb) || tb.disabled || tb.id === 'vlmAuto') continue;
        if (tb.children && tb.children.length > 2) continue;
        var rect = tb.getBoundingClientRect ? tb.getBoundingClientRect() : null;
        if (!rect || rect.height > 72) continue;
        var tt = noAccent(tb.textContent || '').replace(/\s+/g, ' ').trim();
        if (tt === 'luyen cong' || tt === 'ban do luyen cong') {
          var isSel = (tb.getAttribute('aria-selected') === 'true') ||
            (tb.classList && (tb.classList.contains('active') || tb.classList.contains('on') || tb.classList.contains('selected')));
          if (!isSel) {
            dispatchRealUiClick(tb);
            await sleep(300);
          }
          break;
        }
      }
    } catch (eTabM) {}
  }

  function collectScrollContainers(root) {
    var scrollables = [];
    if (!root) return scrollables;
    try {
      var all = [root].concat(Array.prototype.slice.call(root.querySelectorAll('div, ul, ol, section, tbody')));
      for (var i = 0; i < all.length; i++) {
        var sEl = all[i];
        if (!sEl || !isVis(sEl)) continue;
        if (sEl.scrollHeight > sEl.clientHeight + 8) {
          scrollables.push(sEl);
        }
      }
    } catch (eColSc) {}
    return scrollables;
  }

  async function expandSubFoldersInMapPopup(popup, wantNA, groupNA) {
    if (!popup) return false;
    var expandedAny = false;
    try {
      var keysToOpen = [];
      if (groupNA) keysToOpen.push(normalizeMapCompareKey(groupNA));
      if (wantNA) keysToOpen.push(wantNA);

      var rows = popup.querySelectorAll('div, li, button, span, tr, section');
      for (var r = 0; r < rows.length; r++) {
        var row = rows[r];
        if (!row || !isVis(row) || row.id === 'vlmAuto') continue;
        var rect = row.getBoundingClientRect ? row.getBoundingClientRect() : null;
        if (!rect || rect.height > 140 || rect.width > 640) continue;
        var rt = noAccent(row.textContent || '').replace(/\s+/g, ' ').trim();
        if (!rt || rt.length > 130) continue;

        var matchesFolder = false;
        for (var k = 0; k < keysToOpen.length; k++) {
          var kw = keysToOpen[k];
          if (kw && kw.length >= 2 && rt.indexOf(kw) >= 0) {
            matchesFolder = true;
            break;
          }
        }
        var hasExpandMarker = (rt.indexOf('+') === 0 || rt.indexOf('▸') >= 0 || rt.indexOf('▶') >= 0 || rt.indexOf('▾') >= 0 || rt.indexOf('▼') >= 0 || /cap\s*\d+/i.test(rt));
        if (matchesFolder && (hasExpandMarker || row.getAttribute('aria-expanded') === 'false' || (row.className && /fold|group|folder|collapse|expand|header|cat/i.test(String(row.className))))) {
          var toggleBtn = row.querySelector('button, [role="button"], .toggle, .arrow, span') || row;
          try { if (row.scrollIntoView) row.scrollIntoView({ block: 'center' }); } catch (eScF) {}
          await sleep(160);
          dispatchRealUiClick(toggleBtn);
          await sleep(360);
          expandedAny = true;
        }
      }
    } catch (eExp) {}
    return expandedAny;
  }

  async function findMapItemAcrossScrolls(popup, wantNA, groupNA) {
    var curRoot = findOpenMapListContainer() || popup;
    var found = rankMapItemElements(curRoot, wantNA);
    if (found.length > 0) return found;

    var didExpand = await expandSubFoldersInMapPopup(curRoot, wantNA, groupNA);
    if (didExpand) {
      curRoot = findOpenMapListContainer() || curRoot;
      found = rankMapItemElements(curRoot, wantNA);
      if (found.length > 0) return found;
    }

    try {
      var scrollables = collectScrollContainers(curRoot);
      for (var s = 0; s < scrollables.length; s++) {
        var scBox = scrollables[s];
        var origTop = scBox.scrollTop || 0;
        var maxTop = Math.max(0, scBox.scrollHeight - scBox.clientHeight);
        var stepPx = Math.max(64, Math.floor(scBox.clientHeight * 0.65));
        for (var pos = 0; pos <= maxTop + stepPx; pos += stepPx) {
          var targetPos = Math.min(pos, maxTop);
          scBox.scrollTop = targetPos;
          try { scBox.dispatchEvent(new Event('scroll', { bubbles: true })); } catch (eEvSc) {}
          await sleep(130);

          var activeRoot = findOpenMapListContainer() || scBox;
          found = rankMapItemElements(activeRoot, wantNA);
          if (found.length > 0) return found;

          if (await expandSubFoldersInMapPopup(activeRoot, wantNA, groupNA)) {
            await sleep(220);
            activeRoot = findOpenMapListContainer() || activeRoot;
            found = rankMapItemElements(activeRoot, wantNA);
            if (found.length > 0) return found;
          }
          if (targetPos >= maxTop) break;
        }
        scBox.scrollTop = origTop;
      }
    } catch (eScr) {}
    return [];
  }

  function findMapConfirmButton(root) {
    var searchRoots = [root, document.getElementById('mBody'), document.getElementById('modal'), document.body];
    for (var s = 0; s < searchRoots.length; s++) {
      var sr = searchRoots[s];
      if (!sr || !isVis(sr)) continue;
      var btns = sr.querySelectorAll('button, [role="button"], .btn, a');
      for (var i = 0; i < btns.length; i++) {
        var b = btns[i];
        if (!b || !isVis(b) || b.disabled || b.id === 'vlmAuto' || b.id === 'mClose') continue;
        var bt = noAccent(b.textContent || '').replace(/\s+/g, ' ').trim();
        if (bt === 'vao' || bt === 'vao map' || bt === 'vao ban do' || bt === 'dich chuyen' || bt === 'xac nhan' || bt === 'chon') {
          return b;
        }
      }
    }
    return null;
  }

  async function selectTrainingMap(I, targetMapName) {
    var forceNow0 = !!(A.forceMapSwitchUntil && Date.now() < A.forceMapSwitchUntil);
    if (!forceNow0 && (isUserControlling(4500) || isModalLocked())) return false;
    if (!forceNow0 && A.cool.select_map && Date.now() < A.cool.select_map) return false;
    if (forceNow0 && A.cool.select_map_force && Date.now() < A.cool.select_map_force) return false;
    if (isAlreadyOnTrainingMap(I, targetMapName)) {
      A.lastMapSelected = String(targetMapName || '').trim();
      A.forceMapSwitchUntil = 0;
      return true;
    }
    stealthObj().enter();
    try {
      return await _selectTrainingMapImpl(I, targetMapName);
    } finally {
      try { var zl0 = document.getElementById('u20zl'); if (zl0) zl0.classList.add('hidden'); } catch (eZl0) {}
      await closeModalCleanly(document.getElementById('modal'));
      stealthObj().leave();
    }
  }

  async function _selectTrainingMapImpl(I, targetMapName) {
    var rawNA = noAccent(targetMapName || '').replace(/\s+/g, ' ').trim();
    var isViSon = rawNA.indexOf('vi son') >= 0 || rawNA.indexOf('son dao') >= 0;
    var isMacBac = rawNA.indexOf('mac bac') >= 0 || rawNA.indexOf('thao nguyen') >= 0;
    var targetClean = isViSon ? 'Vi sơn đảo' : (isMacBac ? 'Mạc Bắc Thảo Nguyên' : String(targetMapName || '').trim());
    if (!targetClean) return false;
    var wantNA = isViSon ? 'vi son dao' : (isMacBac ? 'mac bac thao nguyen' : normalizeMapCompareKey(targetClean));

    if (isAlreadyOnTrainingMap(I, targetClean)) {
      A.lastMapSelected = targetClean;
      A.forceMapSwitchUntil = 0;
      return true;
    }

    var forceNow = !!(A.forceMapSwitchUntil && Date.now() < A.forceMapSwitchUntil);
    if (!forceNow && (isUserControlling(4500) || isModalLocked())) return false;
    if (!forceNow && !ready('select_map', 8000)) return false;
    if (forceNow && !ready('select_map_force', 1500)) return false;

    var pickerBtn = findMapPickerButton();

    function isExactTargetPill(el, allowHidden) {
      if (!el || el.disabled) return false;
      if (!allowHidden && !isVis(el)) return false;
      if (el.id === 'vlmAuto' || el.id === 'mswBtn' || el.id === 'mClose') return false;
      if (pickerBtn && (el === pickerBtn || pickerBtn.contains(el) || el.contains(pickerBtn))) return false;
      if (el.closest && el.closest('#vlmAuto, #tabs, #chatLines, #u20lines, #logBox, #u20log, #modeSw, #mswMenu')) return false;
      var rawTxt = (el.textContent || '').replace(/\s+/g, ' ').trim();
      if (!rawTxt || rawTxt.length > 32) return false;
      if (rawTxt.indexOf('+') >= 0 || rawTxt.indexOf('-') >= 0 || rawTxt.indexOf('...') >= 0) return false;
      var normTxt = noAccent(rawTxt).replace(/\s+/g, ' ').trim();
      if (normTxt.indexOf('cap') >= 0 || /\d/.test(normTxt)) return false;
      if (isViSon) return normTxt === 'vi son dao';
      if (isMacBac) return normTxt === 'mac bac thao nguyen';
      return normalizeMapCompareKey(rawTxt) === wantNA;
    }

    function pickBestPill(root, allowHidden) {
      if (!root) return null;
      var nodes = root.querySelectorAll('button, [role="button"], .btn, div, span, li, a');
      var best = null;
      var bestScore = -1;
      for (var i = 0; i < nodes.length; i++) {
        var el = nodes[i];
        if (!isExactTargetPill(el, allowHidden)) continue;
        var clickEl = el;
        var par = el.parentElement;
        if (par && par !== root && isExactTargetPill(par, allowHidden) && (par.tagName === 'BUTTON' || par.getAttribute('role') === 'button')) {
          clickEl = par;
        }
        var sc = 100;
        if (clickEl.tagName === 'BUTTON' || clickEl.getAttribute('role') === 'button') sc += 80;
        if (clickEl.children && clickEl.children.length === 0) sc += 30;
        if (typeof clickEl.onclick === 'function') sc += 40;
        if (sc > bestScore) { bestScore = sc; best = clickEl; }
      }
      return best;
    }

    function verifySwitched() {
      if (isAlreadyOnTrainingMap(I, targetClean)) return true;
      var pbNow = findMapPickerButton() || pickerBtn;
      if (pbNow && isVis(pbNow)) {
        var pbKey = normalizeMapCompareKey(pbNow.textContent || '');
        if (isViSon && (pbKey.indexOf('vi son') === 0 || pbKey.indexOf('son dao') >= 0)) return true;
        if (isMacBac && (pbKey.indexOf('mac bac') === 0 || pbKey.indexOf('thao nguyen') >= 0)) return true;
        if (!isViSon && !isMacBac && pbKey === wantNA) return true;
      }
      return false;
    }

    // Buoc 1: Thu kich hoat ngam neu nut map da co san trong DOM an
    try {
      var silentPill = pickBestPill(document, true);
      if (silentPill) {
        try { silentPill.click(); } catch (eS0) {}
        await sleep(320);
        if (verifySwitched()) {
          A.lastMapSelected = targetClean;
          A.forceMapSwitchUntil = 0;
          note('Da chuyen ngam sang map Luyen Cong: ' + targetClean);
          return true;
        }
      }
    } catch (eSilent) {}

    // Buoc 2: Mo popup map o trang thai an (opacity: 0), cuon xuong nhom 130-140, bam dung nut con roi dong ngay
    if (!pickerBtn) return false;
    var openedPopup = null;
    var savedOpacity = null;
    var savedTransition = null;
    var popupWasAlreadyOpen = !!findOpenMapListContainer();

    try {
      if (!popupWasAlreadyOpen) {
        dispatchRealUiClick(pickerBtn);
      }
      var waitEnd = Date.now() + 2600;
      while (Date.now() < waitEnd) {
        openedPopup = findOpenMapListContainer();
        if (openedPopup) break;
        await sleep(60);
      }
      if (!openedPopup) return false;

      try {
        savedOpacity = openedPopup.style.opacity;
        savedTransition = openedPopup.style.transition;
        openedPopup.style.transition = 'none';
        openedPopup.style.opacity = '0';
      } catch (eHide) {}

      await sleep(120);
      openedPopup = findOpenMapListContainer() || openedPopup;

      function scrollPopupToBottom(root) {
        var scs = collectScrollContainers(root);
        for (var si = 0; si < scs.length; si++) {
          try { scs[si].scrollTop = scs[si].scrollHeight; } catch (eSc) {}
        }
      }

      scrollPopupToBottom(openedPopup);
      await sleep(100);

      var pillBtn = pickBestPill(openedPopup, false);

      // Chi bam dau '+' de mo nhom 130-140 neu nut con chua hien, tuyet doi khong bam dau '-'
      if (!pillBtn && (isViSon || isMacBac)) {
        var rows = openedPopup.querySelectorAll('div, li, tr, section');
        for (var ri = 0; ri < rows.length; ri++) {
          var row = rows[ri];
          if (!row || !isVis(row)) continue;
          var rTxt = noAccent(row.textContent || '').replace(/\s+/g, ' ').trim();
          if (rTxt.length > 100) continue;
          if (rTxt.indexOf('130') >= 0 && rTxt.indexOf('140') >= 0) {
            var plusBtn = null;
            var subBtns = row.querySelectorAll('button, span, div');
            for (var sb = 0; sb < subBtns.length; sb++) {
              if ((subBtns[sb].textContent || '').trim() === '+') {
                plusBtn = subBtns[sb];
                break;
              }
            }
            if (plusBtn) {
              dispatchRealUiClick(plusBtn);
              await sleep(220);
              scrollPopupToBottom(openedPopup);
              await sleep(100);
              break;
            }
          }
        }
        pillBtn = pickBestPill(openedPopup, false);
      }

      var switched = false;
      if (pillBtn) {
        try { if (pillBtn.scrollIntoView) pillBtn.scrollIntoView({ block: 'center', inline: 'nearest' }); } catch (eSv) {}
        await sleep(80);
        dispatchRealUiClick(pillBtn);
        await sleep(360);
        switched = verifySwitched();
        if (!switched && pillBtn.isConnected) {
          try { pillBtn.click(); } catch (eCk2) {}
          await sleep(360);
          switched = verifySwitched();
        }
      }

      if (switched) {
        A.lastMapSelected = targetClean;
        A.forceMapSwitchUntil = 0;
        note('Da chuyen sang map Luyen Cong: ' + targetClean);
        return true;
      }

      A.cool.select_map = Date.now() + 4000;
      return false;
    } catch (eMapSel) {
      return false;
    } finally {
      try {
        var stillOpen = findOpenMapListContainer();
        if (stillOpen && !popupWasAlreadyOpen) {
          var closeBtn = stillOpen.querySelector('#mClose, .close, [data-close], button[aria-label*="Đóng" i], button[aria-label*="Close" i]');
          if (closeBtn && isVis(closeBtn)) {
            dispatchRealUiClick(closeBtn);
          } else if (pickerBtn && isVis(pickerBtn)) {
            dispatchRealUiClick(pickerBtn);
          }
          await sleep(120);
        }
      } catch (eCl) {}
      try {
        if (openedPopup && savedOpacity !== null) {
          openedPopup.style.opacity = savedOpacity;
          openedPopup.style.transition = savedTransition || '';
        }
      } catch (eRest) {}
    }
  }
  function isDungeonListExhaustedInDom() {
    try {
      var md = document.getElementById('modal');
      var root = (md && !md.classList.contains('hidden')) ? (document.getElementById('mBody') || md) : null;
      if (!root) {
        var pIds = ['t-quest', 'p-quest', 'questPane', 'questTab', 'nvPane'];
        for (var pi = 0; pi < pIds.length; pi++) {
          var pe = document.getElementById(pIds[pi]);
          if (pe && isVis(pe)) { root = pe; break; }
        }
      }
      if (!root) return false;
      var txt = noAccent(root.textContent || '').replace(/\s+/g, ' ').trim();
      if (txt.indexOf('pho ban') < 0 && txt.indexOf('to doi') < 0 && txt.indexOf('duoc vuong') < 0) return false;
      if (txt.indexOf('tin vat thien bao kho') >= 0 || /\d+\s*\/\s*(60|120)\s*phut/.test(txt)) return false;
      var remainBadges = (txt.match(/con\s+[1-9]\d*\s*\/\s*\d+/g) || []).length +
        (txt.match(/\bvao\s+[1-9]\d*\s*\/\s*\d+/g) || []).length;
      if (remainBadges > 0) return false;
      var totalBadges = (txt.match(/het luot/g) || []).length;
      return totalBadges >= 2;
    } catch (eDg) {}
    return false;
  }

  async function probeDungeonInQuestTab() {
    var failOut = { checked: false, exhausted: false, summary: '' };
    if (!canRunHiddenConsumable()) return failOut;

    var isShown = function (el) { return isDomUsable(el); };
    var findQuestTabBtn = function () { return findGameNavButton('quest'); };

    var getQuestRoot = function () {
      var md = document.getElementById('modal');
      if (md && !md.classList.contains('hidden')) return document.getElementById('mBody') || md;
      var pIds = ['t-quest', 'p-quest', 'questPane', 'questTab', 'nvPane'];
      for (var pi = 0; pi < pIds.length; pi++) {
        var pe = document.getElementById(pIds[pi]);
        if (pe && isShown(pe)) return pe;
      }
      return null;
    };

    var findPbItem = function (root) {
      if (!root) return null;
      try { root.scrollTop = 0; } catch (eSc) {}
      var els = root.querySelectorAll('button, [role="tab"], [role="button"], .tab, .qtab, li, a, div');
      var cap = Math.min(els.length, 320);
      for (var i = 0; i < cap; i++) {
        var el = els[i];
        if (!el || !isShown(el) || el.disabled || el.id === 'vlmAuto' || el.id === 'mswBtn') continue;
        if (el.closest && el.closest('#tabs, #u20bar, #modeSw, #mswMenu')) continue;
        if (el.children && el.children.length > 3) continue;
        var lbl = cleanUiLabel(el.textContent || '');
        if (!lbl || lbl.length > 26) continue;
        if (lbl === 'pho ban') return el;
      }
      return null;
    };

    var prevTabBtn = document.querySelector('#tabs .on, #tabs .active, #tabs [aria-selected="true"], #u20bar .on, #u20bar .active');
    var openedMoreBtnDg = null;
    var qBtn = findQuestTabBtn();

    lockModal(12000);
    stealthObj().enter();
    try {
      var root = getQuestRoot();
      if (!root) {
        if (!qBtn) {
          var mbDg = findMoreNavButton();
          if (mbDg) {
            openedMoreBtnDg = mbDg;
            try { mbDg.click(); } catch (eMb0) {}
            await sleep(240);
            qBtn = findQuestTabBtn();
          }
        }
        if (!qBtn) return failOut;
        try { qBtn.click(); } catch (eQ0) { try { dispatchRealUiClick(qBtn); } catch (eQ1) {} }
        var wEnd = Date.now() + 1800;
        while (Date.now() < wEnd) {
          await sleep(100);
          root = getQuestRoot();
          if (root) {
            try { stealthObj().hideNode(root); } catch (eH) {}
            break;
          }
        }
      } else {
        try { stealthObj().hideNode(root); } catch (eH0) {}
      }
      if (!root) return failOut;

      var pbTab = findPbItem(root);
      if (pbTab) {
        try { pbTab.click(); } catch (eP0) { try { dispatchRealUiClick(pbTab); } catch (eP1) {} }
        await sleep(340);
      }
      root = getQuestRoot() || root;
      var txt = noAccent(root.textContent || '').replace(/\s+/g, ' ').trim();
      if (!txt || (txt.indexOf('pho ban') < 0 && txt.indexOf('duoc vuong') < 0 && txt.indexOf('phong') < 0)) return failOut;
      if (txt.indexOf('tin vat thien bao kho') >= 0 || /\d+\s*\/\s*(60|120)\s*phut/.test(txt)) return failOut;

      var hasRemainText = /con\s+[1-9]\d*\s*\/\s*\d+/.test(txt) ||
        /[1-9]\d*\s*\/\s*\d+\s*luot/.test(txt) ||
        /\bvao\s+[1-9]\d*\s*\/\s*\d+/.test(txt);
      var hasEnabledEnterBtn = false;
      var btns = root.querySelectorAll('button, [role="button"], .btn');
      for (var bi = 0; bi < Math.min(btns.length, 140); bi++) {
        var b = btns[bi];
        if (!b || !isShown(b) || b.disabled) continue;
        var rawB = noAccent(b.textContent || '').replace(/\s+/g, ' ').trim();
        var bt = cleanUiLabel(rawB);
        if (bt === 'vao thien bao kho' || bt === 'vao bao kho') continue;
        if (bt === 'vao' || bt === 'vao pho ban' || bt === 'khieu chien' || bt === 'bat dau' || bt === 'tao phong' ||
            /^vao\s+[1-9]\d*\s*\/\s*\d+/.test(rawB)) {
          hasEnabledEnterBtn = true;
          break;
        }
      }
      var hetCount = (txt.match(/het luot/g) || []).length;
      var zeroCount = (txt.match(/\bvao\s+0\s*\/\s*[1-9]\d*/g) || []).length + (txt.match(/\bcon\s+0\s*\/\s*[1-9]\d*/g) || []).length;
      var exhausted = !hasRemainText && !hasEnabledEnterBtn && (hetCount >= 1 || zeroCount >= 1);
      if (hasRemainText || hasEnabledEnterBtn || hetCount >= 1 || zeroCount >= 1) {
        return {
          checked: true,
          exhausted: exhausted,
          summary: exhausted ? ('het=' + hetCount + ',zero=' + zeroCount) : 'con_luot'
        };
      }
      return failOut;
    } catch (ePbP) {
      return failOut;
    } finally {
      try {
        var mdEnd = document.getElementById('modal');
        if (mdEnd && !mdEnd.classList.contains('hidden')) {
          await closeModalCleanly(mdEnd);
        } else if (prevTabBtn && prevTabBtn.isConnected && prevTabBtn !== qBtn) {
          try { prevTabBtn.click(); } catch (ePr) {}
        }
        if (openedMoreBtnDg && openedMoreBtnDg.isConnected) {
          var popDg = document.querySelector('#u20pop, .u20-pop, .u20-more, .more-menu, [data-more-pop]');
          if (popDg && isDomUsable(popDg)) { try { openedMoreBtnDg.click(); } catch (eMpDg) {} }
        }
      } catch (eCl) {}
      stealthObj().leave();
      unlockModal();
    }
  }
  // ===== Doc so luot con lai tu bang Nhiem vu (phai BAM vao tung muc thi game moi hien chi tiet) =====
  // Da Tau: "Hom nay A/B (+N lenh bai)", "Het nhiem vu hom nay", "Lenh Bai Da Tau: co X · da dung Y/Z"
  // Pho ban: moi phong co nut "Het luot" / nut vao.  Di thuyen: "Chuyen con hom nay N/M".  Sat Thu: chi ghi log de doi chieu.
  // Dem so khung hinh game thuc su xin ve (boc requestAnimationFrame cua game, KHONG tu xin them khung).
  // -1 = chua biet (game khong dung rAF / chua du du lieu)
  function installRafCounter() {
    try {
      if (window.__vlmRafCnt) return;
      var orig = window.requestAnimationFrame;
      if (typeof orig !== 'function') return;
      var c = window.__vlmRafCnt = { n: 0, seen: false, hist: [] };
      window.requestAnimationFrame = function (cb) { c.n++; c.seen = true; return orig.call(window, cb); };
      setInterval(function () { c.hist.push([Date.now(), c.n]); if (c.hist.length > 4) c.hist.shift(); }, 5000);
    } catch (eR) {}
  }
  function renderFpsNow() {
    var c = window.__vlmRafCnt;
    if (!c || !c.seen || c.hist.length < 2) return -1;
    var a = c.hist[0], b = c.hist[c.hist.length - 1];
    if (b[0] - a[0] < 4000) return -1;
    return Math.round((b[1] - a[1]) * 1000 / (b[0] - a[0]));
  }
  installRafCounter();
  function nvUiFresh(ms) { return !!(A.nvUi && A.nvUi.day === vnDay() && Date.now() - (A.nvUi.t || 0) < (ms || 25 * 60000)); }
  /* 09/12 (user chot, CHI APP PC): DOC DU LIEU GAME TRUC TIEP (window.H5 - giong ban Vo Lam Luoi) - CHI DOC, khong bam / khong gui lenh.
     H5.G('S') = ban luu song cua nhan vat (may chu dong bo): lvl, dt (Da Tau hom nay), dg (luot Pho ban / thuyen / Boss tuan), mats, inv; H5.st.wallet = KNB.
     Dung song song voi bang Nhiem vu: ghi log so sanh; khoi dong PC khong bi ket khi bang Nhiem vu chua mo duoc. Mobile khong goi. */
  function h5Win() {
    try { var f = document.getElementById('g'); if (f && f.contentWindow && f.contentWindow.H5 && f.contentWindow.H5.on === true) return f.contentWindow; } catch (eF) {}
    try { if (window.H5 && window.H5.on === true) return window; } catch (eW) {}
    return null;
  }
  function h5Snap() {
    var w = h5Win(); if (!w) return null;
    try {
      var H = w.H5, S = typeof H.G === 'function' ? H.G('S') : null, st = H.st || {};
      if (!S || !S.fac) return null;
      var vn = new Date(Date.now() + 252e5), today = vn.getUTCFullYear() + '-' + (vn.getUTCMonth() + 1) + '-' + vn.getUTCDate();
      var lv = S.lvl | 0, reb = ((S.rw && S.rw.stat && S.rw.stat.reborn) | 0) || ((st.char && st.char.reborn) | 0);
      var dg = S.dg || {}, dgF = dg.day === today, runs = dgF ? (dg.runs || {}) : {};
      var DG = [['dvc', 20], ['tbk', 50], ['lal', 80], ['pdq', 110], ['kct', 140], ['mcb', 170], ['hsl', 190]], pbCon = 0, pbMax = 0;
      for (var di = 0; di < DG.length; di++) if (lv >= DG[di][1] || reb > 0) { pbMax += 2; pbCon += Math.max(0, 2 - (runs[DG[di][0]] | 0)); }
      var dt = S.dt || {}, dtF = dt.day === today, ldt = (S.mats && S.mats.misc && S.mats.misc.ldt) | 0;
      var dtToday = dtF ? (dt.today | 0) : 0, dtLim = Math.min(200, 40 + (dtF ? (dt.extra | 0) : 0) + ldt);
      var wl = st.wallet || {};
      return { ten: String(S.name || ''), lv: lv, reb: reb, mode: String(S.mode || ''), dtToday: dtToday, dtLim: dtLim, dtCon: Math.max(0, dtLim - dtToday), ldt: ldt,
        pbCon: pbCon, pbMax: pbMax, boatCon: Math.max(0, 3 - (dgF ? (dg.boat | 0) : 0)), boatOk: lv >= 90 || reb > 0,
        knb: wl.knb == null ? -1 : wl.knb | 0, knbk: wl.knbk == null ? -1 : wl.knbk | 0, ws: !!(H.ws && H.ws.readyState === 1), inGame: H.inGame !== false,
        tui: Array.isArray(S.inv) ? S.inv.length : -1 };
    } catch (eS) { return null; }
  }
  function h5Txt(h) {
    if (!h) return 'khong doc duoc';
    return 'DaTau ' + h.dtToday + '/' + h.dtLim + ' (LB ' + h.ldt + ') | PhoBan con ' + h.pbCon + '/' + h.pbMax +
      (h.boatOk ? ' | Thuyen con ' + h.boatCon + '/3' : '') + ' | KNB ' + h.knb + ' · khoa ' + h.knbk + ' | tui ' + h.tui + ' mon';
  }
  function h5Compare(why) {
    var h = h5Snap(); if (!h) return;
    var u = A.nvUi || {}, nv = [];
    if (u.dt) nv.push('DaTau ' + u.dt.done + '/' + u.dt.max + (u.dt.het ? ' HET' : '') + (u.dt.lenh >= 0 ? ' LB ' + u.dt.lenh : ''));
    if (u.pb) nv.push('PhoBan ' + (u.pb.xong ? 'het' : 'con ' + u.pb.vao + ' nut vao'));
    if (u.pld) nv.push('Thuyen ' + u.pld.con + '/' + u.pld.max);
    var sig = h5Txt(h) + '#' + nv.join('|');
    if (sig === A.h5Sig && !why) return;
    A.h5Sig = sig;
    note('[H5] Du lieu game' + (why ? ' (' + why + ')' : '') + ': ' + h5Txt(h) + (nv.length ? ' || bang Nhiem vu: ' + nv.join(' | ') : ''));
  }

  async function nvScanTick(I) {
    if (!A.cfg.on || A.cfg.thapNeDon) return;
    if (I && (I.dead || I.sat || I._fallback)) return;
    if (A.boatBusy || (A.btFightUntil && Date.now() < A.btFightUntil)) return;
    if (!canRunHiddenConsumable() || isModalLocked() || isUserControlling(8000)) return;
    // Quet bang Nhiem vu: 1 lan ngay sau khi vao game (moi lan tai trang = dang nhap lai), sau do CHI quet lai khi con hoat dong chua ghi xong
    var nvNeed = (A.cfg.dt && dayGet('dtx') <= 0) || (A.cfg.pb && !pbXong()) || (A.cfg.pld && dayGet('pldx') <= 0);
    var due = !A.nvLoadChecked || A.nvScanNow || (nvNeed && !nvUiFresh(20 * 60000));
    if (!due || !ready('nv_scan', 90000)) return;
    A.nvScanNow = false;
    var isShown = function (el) { return isDomUsable(el); };
    var getRoot = function () {
      var md = document.getElementById('modal');
      if (md && !md.classList.contains('hidden')) return document.getElementById('mBody') || md;
      var pIds = ['t-quest', 'p-quest', 'questPane', 'questTab', 'nvPane'];
      for (var pi = 0; pi < pIds.length; pi++) { var pe = document.getElementById(pIds[pi]); if (pe && isShown(pe)) return pe; }
      return null;
    };
    var findItem = function (root, label) {
      if (!root) return null;
      var els = root.querySelectorAll('button, [role="tab"], [role="button"], .tab, .qtab, li, a, div, span');
      var cap = Math.min(els.length, 400);
      for (var i = 0; i < cap; i++) {
        var el = els[i];
        if (!el || !isShown(el) || el.disabled || el.id === 'vlmAuto' || el.id === 'mswBtn') continue;
        if (el.closest && el.closest('#tabs, #u20bar, #modeSw, #mswMenu')) continue;
        if (el.children && el.children.length > 3) continue;
        if (cleanUiLabel(el.textContent || '') === label) return el;
      }
      return null;
    };
    var txtOf = function (root) { return noAccent((root && root.textContent) || '').replace(/\s+/g, ' ').trim(); };
    var prevTabBtn = document.querySelector('#tabs .on, #tabs .active, #tabs [aria-selected="true"], #u20bar .on, #u20bar .active');
    var openedMore = null, qBtn = findGameNavButton('quest');
    var res = { day: vnDay(), t: Date.now() };
    lockModal(15000);
    stealthObj().enter();
    try {
      var root = getRoot();
      if (!root) {
        if (!qBtn) { var mb = findMoreNavButton(); if (mb) { openedMore = mb; try { mb.click(); } catch (e0) {} await sleep(240); qBtn = findGameNavButton('quest'); } }
        if (!qBtn) { if (ready('nv_noicon', 1800000)) note('[NV] Khong thay icon Nhiem vu (30p bao 1 lan) | ' + uiNavBarDiag()); return; }
        try { qBtn.click(); } catch (e1) { try { dispatchRealUiClick(qBtn); } catch (e2) {} }
        var wEnd = Date.now() + 2000;
        while (Date.now() < wEnd && !(root = getRoot())) await sleep(100);
      }
      if (!root) { note('[NV] Khong mo duoc bang Nhiem vu'); return; }
      try { stealthObj().hideNode(root); } catch (eH) {}
      var click = async function (label) {
        var it = findItem(getRoot() || root, label);
        if (!it) return null;
        try { it.click(); } catch (eC) { try { dispatchRealUiClick(it); } catch (eC2) {} }
        await sleep(520);
        return txtOf(getRoot() || root);
      };
      // Da Tau
      var t = await click('da tau');
      if (t && (t.indexOf('lenh bai da tau') >= 0 || t.indexOf('chuoi') >= 0 || t.indexOf('het nhiem vu') >= 0)) {
        var mH = /(?:^|[^a-z])hom nay\s*(\d+)\s*\/\s*(\d+)/.exec(t), mL = /lenh bai da tau\s*:?\s*co\s*(\d+)/.exec(t), mD = /da dung\s*(\d+)\s*\/\s*(\d+)/.exec(t);
        res.dt = { het: t.indexOf('het nhiem vu hom nay') >= 0, done: mH ? +mH[1] : -1, max: mH ? +mH[2] : -1,
          lenh: mL ? +mL[1] : -1, dung: mD ? +mD[1] : -1, dungMax: mD ? +mD[2] : -1 };
      }
      // Pho ban
      t = await click('pho ban');
      if (t && t.indexOf('phong') >= 0) {
        var pr = getRoot() || root, enter = 0, het = (t.match(/het luot/g) || []).length;
        var bs = pr.querySelectorAll('button, [role="button"], .btn');
        for (var bi = 0; bi < Math.min(bs.length, 160); bi++) {
          var b = bs[bi]; if (!b || b.disabled || !isShown(b)) continue;
          var bt = cleanUiLabel(b.textContent || '');
          if (bt === 'vao' || bt === 'vao pho ban' || bt === 'khieu chien' || bt === 'bat dau' || bt === 'tao phong' || /^vao\s+[1-9]/.test(noAccent(b.textContent || ''))) enter++;
        }
        res.pb = { het: het, vao: enter, xong: het >= 1 && enter === 0 };
      }
      // Di thuyen
      t = await click('di thuyen');
      var mP = t ? /chuyen con hom nay\s*(\d+)\s*\/\s*(\d+)/.exec(t) : null;
      if (mP) res.pld = { con: +mP[1], max: +mP[2] };
      // Sat Thu (chua biet mau chu: chi ghi lai doan co so de doi chieu)
      t = await click('sat thu');
      if (t) { var mS = /(luot|lenh bai|con)[^0-9]{0,24}(\d+)\s*\/\s*(\d+)/.exec(t); res.st = { raw: mS ? mS[0] : t.slice(0, 90) }; }
      A.nvUi = res;
      if (!A.nvLoadChecked) {
        A.nvLoadChecked = true;
        // Lan quet dau sau dang nhap: doi chieu so ghi ngay. Bang bao CON nhiem vu Da Tau ma so ghi la xong -> xoa so ghi (tranh ghi nham)
        if (res.dt && !res.dt.het && res.dt.max > 0 && res.dt.done < res.dt.max && dayGet('dtx') > 0) { dayClear('dtx'); note('[NV] Sau dang nhap: bang Nhiem vu bao Da Tau con ' + res.dt.done + '/' + res.dt.max + ' -> bo danh dau xong, lam tiep'); }
        var led = [];
        if (A.cfg.dt) led.push('DaTau ' + (dayGet('dtx') > 0 ? 'XONG' : 'con'));
        if (A.cfg.pb) led.push('PhoBan ' + (pbXong() || (res.pb && res.pb.xong) ? 'XONG' : 'con'));
        if (A.cfg.pld) led.push('Thuyen ' + (res.pld ? res.pld.con + '/' + res.pld.max : '?'));
        note('[NV] Quet hoat dong sau khi vao game: ' + led.join(' | ') + ' -> luu; chi quet lai khi con hoat dong chua xong hoac dang nhap lai');
      }
      if (res.pld) A.pldUi = { day: vnDay(), left: res.pld.con, t: Date.now() };
      if (res.pb && res.pb.xong && !pbXong()) { dayAdd('pbx', 1); A.pbOut = 0; A.pbStartedAt = 0; note('[NV] Bang Nhiem vu: Pho ban het luot ca ' + res.pb.het + ' phong -> xong Pho Ban hom nay'); }
      var sum = '[NV] Bang Nhiem vu: DaTau ' + (res.dt ? ('hom nay ' + res.dt.done + '/' + res.dt.max + (res.dt.het ? ' HET' : ' con') + ' | LB co ' + res.dt.lenh + ' dung ' + res.dt.dung + '/' + res.dt.dungMax) : '?') +
        ' | PhoBan ' + (res.pb ? (res.pb.xong ? 'het luot' : ('con (' + res.pb.vao + ' nut vao, ' + res.pb.het + ' het)')) : '?') +
        ' | Thuyen ' + (res.pld ? (res.pld.con + '/' + res.pld.max) : '?') + ' | SatThu ' + (res.st ? res.st.raw : '?');
      if (sum !== A.nvLastSum) { A.nvLastSum = sum; note(sum); }
    } catch (eNv) {
      note('[NV] Loi doc bang Nhiem vu: ' + (eNv && eNv.message ? eNv.message : eNv));
    } finally {
      try {
        var mdEnd = document.getElementById('modal');
        if (mdEnd && !mdEnd.classList.contains('hidden')) await closeModalCleanly(mdEnd);
        else if (prevTabBtn && prevTabBtn.isConnected && prevTabBtn !== qBtn) { try { prevTabBtn.click(); } catch (ePr) {} }
        if (openedMore && openedMore.isConnected) {
          var pop = document.querySelector('#u20pop, .u20-pop, .u20-more, .more-menu, [data-more-pop]');
          if (pop && isDomUsable(pop)) { try { openedMore.click(); } catch (eMp) {} }
        }
      } catch (eCl) {}
      stealthObj().leave();
      unlockModal();
    }
  }
  // ===== Di thuyen Phong Lang Do: mo tab Nhiem vu -> "Di thuyen" -> bam "Len thuyen" =====
  async function startBoatTrip() {
    var out = { ok: false, left: -1, why: '', snip: '', after: -1 };
    if (!canRunHiddenConsumable()) { out.why = 'ban'; return out; }
    var isShown = function (el) { return isDomUsable(el); };
    var getQuestRoot = function () {
      var md = document.getElementById('modal');
      if (md && !md.classList.contains('hidden')) return document.getElementById('mBody') || md;
      var pIds = ['t-quest', 'p-quest', 'questPane', 'questTab', 'nvPane'];
      for (var pi = 0; pi < pIds.length; pi++) {
        var pe = document.getElementById(pIds[pi]);
        if (pe && isShown(pe)) return pe;
      }
      return null;
    };
    var findByLabel = function (root, label, btnOnly) {
      if (!root) return null;
      var sel = btnOnly
        ? 'button, [role="button"], .btn'
        : 'button, [role="tab"], [role="button"], .tab, .qtab, li, a, div, span';
      var els = root.querySelectorAll(sel);
      var cap = Math.min(els.length, 400);
      for (var i = 0; i < cap; i++) {
        var el = els[i];
        if (!el || !isShown(el) || el.disabled || el.id === 'vlmAuto' || el.id === 'mswBtn') continue;
        if (el.closest && el.closest('#tabs, #u20bar, #modeSw, #mswMenu')) continue;
        if (el.children && el.children.length > 3) continue;
        if (cleanUiLabel(el.textContent || '') === label) return el;
      }
      return null;
    };
    var prevTabBtn = document.querySelector('#tabs .on, #tabs .active, #tabs [aria-selected="true"], #u20bar .on, #u20bar .active');
    var qBtn = findGameNavButton('quest');
    var openedMoreBtn = null;
    lockModal(14000);
    stealthObj().enter();
    try {
      var root = getQuestRoot();
      if (!root) {
        if (!qBtn) {
          var mb = findMoreNavButton();
          if (mb) {
            openedMoreBtn = mb;
            try { mb.click(); } catch (eMb) {}
            await sleep(240);
            qBtn = findGameNavButton('quest');
          }
        }
        if (!qBtn) { out.why = 'no_quest_btn'; return out; }
        try { qBtn.click(); } catch (eQ0) { try { dispatchRealUiClick(qBtn); } catch (eQ1) {} }
        var wEnd = Date.now() + 1800;
        while (Date.now() < wEnd) {
          await sleep(100);
          root = getQuestRoot();
          if (root) break;
        }
      }
      if (!root) { out.why = 'no_panel'; return out; }
      try { stealthObj().hideNode(root); } catch (eH) {}
      var boatItem = findByLabel(root, 'di thuyen', false);
      if (boatItem) {
        try { boatItem.click(); } catch (eB0) { try { dispatchRealUiClick(boatItem); } catch (eB1) {} }
        await sleep(420);
        root = getQuestRoot() || root;
      }
      var txt = noAccent(root.textContent || '').replace(/\s+/g, ' ');
      var mLeft = /chuyen con hom nay\s*(\d+)\s*\/\s*(\d+)/.exec(txt);
      if (mLeft) { out.left = parseInt(mLeft[1], 10); out.snip = txt.substr(Math.max(0, mLeft.index - 10), 60); }
      if (mLeft && out.left <= 0) { out.why = 'het_luot'; return out; }
      var go = findByLabel(root, 'len thuyen', true);
      if (!go) { out.why = 'no_go_btn'; return out; }
      try { go.click(); } catch (eG0) { try { dispatchRealUiClick(go); } catch (eG1) {} }
      await sleep(1100);
      // Xac nhan thuyen da di: dem "chuyen con" phai giam (3/3 -> 2/3) hoac game bao dang o thuyen
      var root2 = getQuestRoot() || root;
      var txt2 = noAccent((root2 && root2.textContent) || '').replace(/\s+/g, ' ');
      var mLeft2 = /chuyen con hom nay\s*(\d+)\s*\/\s*(\d+)/.exec(txt2);
      out.after = mLeft2 ? parseInt(mLeft2[1], 10) : -1;
      out.ok = true;
      return out;
    } catch (eBt) {
      out.why = 'err';
      return out;
    } finally {
      try {
        var mdEnd = document.getElementById('modal');
        if (mdEnd && !mdEnd.classList.contains('hidden')) {
          await closeModalCleanly(mdEnd);
        } else if (prevTabBtn && prevTabBtn.isConnected && prevTabBtn !== qBtn) {
          try { prevTabBtn.click(); } catch (ePr) {}
        }
        if (openedMoreBtn && openedMoreBtn.isConnected) {
          var popB = document.querySelector('#u20pop, .u20-pop, .u20-more, .more-menu, [data-more-pop]');
          if (popB && isDomUsable(popB)) { try { openedMoreBtn.click(); } catch (eMp) {} }
        }
      } catch (eCl) {}
      stealthObj().leave();
      unlockModal();
    }
  }

  // ===== Doc nhat ky "He thong" cua game: ha boss -> thong bao do roi + ket thuc khung Boss HK som =====
  // Thong bao chuong: CUNG noi dung chi bao 1 lan trong 60 phut (luu qua tai trang). Anh user 23:01: 'Nhat duoc do Hoang Kim — Toa Tu
  // Hoang Kim giap' bao 8 lan (khung chat ve lai / tai lai trang doc lai dong cu) -> lam troi mat thong bao khac.
  function alertSeenRecently(title, text) {
    try {
      var k = noAccent(String(title || '').replace(/^\[tab \d+\]\s*/i, '') + '|' + String(text || '')).slice(0, 160);
      var mp = A.alertSeen;
      if (!mp) { try { mp = JSON.parse(localStorage.getItem('vlm_alert_seen') || '{}') || {}; } catch (eP) { mp = {}; } A.alertSeen = mp; }
      var nowS = Date.now();
      if (mp[k] && nowS - mp[k] < 3600000) return true;
      mp[k] = nowS;
      var ks = Object.keys(mp);
      if (ks.length > 120) { for (var i = 0; i < ks.length; i++) if (nowS - mp[ks[i]] > 6 * 3600000) delete mp[ks[i]]; }
      try { localStorage.setItem('vlm_alert_seen', JSON.stringify(mp)); } catch (eS) {}
    } catch (e) {}
    return false;
  }
  function sysAlert(title, text) {
    if (alertSeenRecently(title, text)) return;
    try {
      if (window.AndroidBridge && window.AndroidBridge.onGameAlert) {
        window.AndroidBridge.onGameAlert(TAB, String(title || ''), String(text || ''));
      }
    } catch (eAl) {}
  }

  // Thong bao NOI BAT rieng (khong lan vao nhat ky): moi 'key' chi bao 1 lan trong gapMs
  function alertOnce(key, title, text, gapMs) {
    try {
      A.alertAt = A.alertAt || {};
      var nowA = Date.now();
      if (A.alertAt[key] && nowA - A.alertAt[key] < (gapMs || 1800000)) return;
      A.alertAt[key] = nowA;
      sysAlert('[Tab ' + ((TAB | 0) + 1) + '] ' + title, text);
    } catch (eAo) {}
  }

  // Gui ket qua roi do cua 1 lan ha boss sang Kotlin: do VANG (goldText) -> thong bao rieng,
  // do xanh/trang/khac (otherText) chi vao thong bao TONG HOP cua tat ca tab.
  function sysBossDrop(title, goldText, otherText) {
    try {
      var br = window.AndroidBridge;
      if (br && br.onBossDrop) {
        br.onBossDrop(TAB, String(title || ''), String(goldText || ''), String(otherText || ''));
      } else if (br && br.onGameAlert && goldText) {
        br.onGameAlert(TAB, String(title || ''), 'Roi (vang): ' + goldText);
      }
    } catch (eBd) {}
  }

  // Chi nhung pham chat nam trong day moi bi coi la "dang bao". Muon bao them tim/cam thi them vao day.
  var DROP_ALERT_TIERS = { gold: true };

  function colorTierOf(cssColor) {
    var m = /rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/.exec(String(cssColor || ''));
    if (!m) return '';
    var r = +m[1], g = +m[2], b = +m[3];
    var mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
    if (mx < 60) return 'dark';
    var sat = mx ? d / mx : 0;
    if (sat < 0.25) return 'white';
    var h;
    if (d === 0) h = 0;
    else if (mx === r) h = 60 * (((g - b) / d) % 6);
    else if (mx === g) h = 60 * ((b - r) / d + 2);
    else h = 60 * ((r - g) / d + 4);
    if (h < 0) h += 360;
    if (h >= 30 && h <= 65 && sat >= 0.5) return 'gold';   // vang kim / vang / cam-vang
    if (h > 65 && h <= 170) return 'green';
    if (h > 170 && h <= 255) return 'blue';
    if (h > 255 && h <= 335) return 'purple';
    return 'other';
  }

  function classTierOf(el) {
    try {
      var cn = String((el && el.className && el.className.baseVal !== undefined) ? el.className.baseVal : (el && el.className) || '').toLowerCase();
      if (!cn) return '';
      if (/(^|[\s_-])(gold|golden|yellow|vang|legend|legendary|orange)([\s_-]|$)/.test(cn)) return 'gold';
      if (/(^|[\s_-])(white|trang|common)([\s_-]|$)/.test(cn)) return 'white';
      if (/(^|[\s_-])(green|xanh-la|uncommon)([\s_-]|$)/.test(cn)) return 'green';
      if (/(^|[\s_-])(blue|xanh|rare)([\s_-]|$)/.test(cn)) return 'blue';
      if (/(^|[\s_-])(purple|epic|tim)([\s_-]|$)/.test(cn)) return 'purple';
    } catch (eCt) {}
    return '';
  }

  // Doc pham chat (mau) cua mon do trong dong nhat ky: uu tien phan tu con chua ten do, roi den chinh dong do.
  function itemTierFromNode(nd, name) {
    try {
      if (!nd || nd.nodeType !== 1) return '';
      var target = nd, i;
      var kids = nd.querySelectorAll ? nd.querySelectorAll('*') : [];
      var nName = noAccent(name || '');
      var found = null, lastTxt = null;
      for (i = 0; i < kids.length; i++) {
        var tx = noAccent(kids[i].textContent || '').trim();
        if (!tx) continue;
        lastTxt = kids[i];
        if (nName && tx.indexOf(nName) >= 0) found = kids[i];   // phan tu sau cung = sau nhat trong DOM
      }
      target = found || lastTxt || nd;
      var cur = target;
      while (cur) {
        var ct = classTierOf(cur);
        if (ct) return ct;
        if (cur === nd) break;
        cur = cur.parentElement;
      }
      var cs = window.getComputedStyle ? window.getComputedStyle(target) : null;
      var t = cs ? colorTierOf(cs.color) : '';
      if (t) return t;
      if (target.getAttribute) {
        var fc = target.getAttribute('color');
        if (fc) return fc.toLowerCase().indexOf('gold') >= 0 ? 'gold' : '';
      }
    } catch (eIt) {}
    return '';
  }

  function flushBossKill(k) {
    try {
      var S = A.sysLog;
      if (!S || !k || k.done) return;
      k.done = true;
      var t0 = k.t - 6000, t1 = k.t + 12000;
      var counts = {}, tiers = {}, order = [];
      for (var i = 0; i < S.items.length; i++) {
        var it = S.items[i];
        if (it.t < t0 || it.t > t1) continue;
        if (!counts[it.name]) { counts[it.name] = 0; order.push(it.name); tiers[it.name] = it.q || ''; }
        counts[it.name]++;
      }
      if (!order.length) return;
      var goldParts = [], otherParts = [];
      for (var j = 0; j < order.length; j++) {
        var nm = order[j];
        var label = counts[nm] > 1 ? (nm + ' x' + counts[nm]) : nm;
        if (DROP_ALERT_TIERS[tiers[nm]]) goldParts.push(label); else otherParts.push(label);
      }
      sysBossDrop(k.title, goldParts.join(', '), otherParts.join(', '));
    } catch (eFl) {}
  }

  // ===== Danh sach trang bi Hoang Kim Mon Phai (HKMP): [mon phai, he, bo, nhanh, [5 mon]] =====
  var HKMP_SETS = [["Thiếu Lâm","Kim","Mộng Long","Quyền pháp",["Mộng Long Chính Hồng Tăng Mão","Mộng Long Kim Ti Chính Hồng Cà Sa","Mộng Long Huyền Ti Phát Đái","Mộng Long Phật Pháp Huyền Bội","Mộng Long Đạt Ma Tăng Hài"]],["Thiếu Lâm","Kim","Tứ Không","Đao pháp",["Tứ Không Giáng Ma Giới Đao","Tứ Không Tử Kim Cà Sa","Tứ Không Nhuyễn Bì Hộ Uyển","Tứ Không Hộ Pháp Yêu Đái","Tứ Không Giới Luật Pháp Giới"]],["Thiếu Lâm","Kim","Phục Ma","Côn pháp",["Phục Ma Tử Kim Côn","Phục Ma Huyền Hoàng Cà Sa","Phục Ma Ô Kim Nhuyễn Điều","Phục Ma Phật Tâm Nhuyễn Khấu","Phục Ma Phổ Độ Tăng Hài"]],["Thiên Vương Bang","Kim","Kế Nghiệp","Thương pháp",["Kế Nghiệp Bôn Lôi Toàn Long Thương","Kế Nghiệp Huyền Vũ Hoàng Kim Khải","Kế Nghiệp Hỏa Vân Kỳ Lân Thủ","Kế Nghiệp Bạch Hổ Vô Song Khấu","Kế Nghiệp Chu Tước Lăng Vân Ngoa"]],["Thiên Vương Bang","Kim","Ngự Long","Đao pháp",["Ngự Long Lượng Ngân Bảo Đao","Ngự Long Chiến Thần Phi Quải Giáp","Ngự Long Tấn Phong Hộ Uyển","Ngự Long Tuyệt Mệnh Chỉ Hoàn","Ngự Long Thiên Môn Thúc Yêu Hoàn"]],["Thiên Vương Bang","Kim","Hám Thiên","Chùy pháp",["Hám Thiên Kim Hoàn Đại Nhãn Thần Chùy","Hám Thiên Vũ Thần Tượng Kim Giáp","Hám Thiên Hổ Đầu Khẩn Thúc Uyển","Hám Thiên Uy Vũ Thúc Yêu Đái","Hám Thiên Thừa Long Chiến Ngoa"]],["Đường Môn","Mộc","Địa Phách","Bẫy",["Địa Phách Ngũ Hành Liên Hoàn Quán","Địa Phách Khấu Tâm Trạc","Địa Phách Hắc Diệm Xung Thiên Liên","Địa Phách Tích Lịch Lôi Hỏa Giới","Địa Phách Địa Hành Thiên Lý Ngoa"]],["Đường Môn","Mộc","Băng Hàn","Phi đao",["Băng Hàn Đơn Chỉ Phi Đao","Băng Hàn Huyền Y Thúc Giáp","Băng Hàn Tâm Tiễn Yêu Khấu","Băng Hàn Huyền Thiên Băng Hỏa Bội","Băng Hàn Nguyệt Ảnh Ngoa"]],["Đường Môn","Mộc","Sâm Hoang","Phi tiêu",["Sâm Hoang Phi Tinh Đoạt Hồn","Sâm Hoang Kim Tiền Liên Hoàn Giáp","Sâm Hoang Hồn Giảo Yêu Thúc","Sâm Hoang Huyền Thiết Tương Ngọc Bội","Sâm Hoang Tinh Vẫn Phi Lý"]],["Đường Môn","Mộc","Thiên Quang","Tụ tiễn - Nỏ",["Thiên Quang Hoa Vũ Mạn Thiên","Thiên Quang Định Tâm Ngưng Thần Phù","Thiên Quang Song Bạo Hàn Thiết Trạc","Thiên Quang Sâm La Thúc Yêu Đái","Thiên Quang Thúc Thiên Phược Địa Hoàn"]],["Ngũ Độc Giáo","Mộc","Minh Ảo","Đao pháp",["Minh Ảo Tà Sát Độc Nhận","Minh Ảo U Độc Ám Y","Minh Ảo Hủ Cốt Hộ Uyển","Minh Ảo Độc Yết Chỉ Hoàn","Minh Ảo Song Hoàn Xà Hài"]],["Ngũ Độc Giáo","Mộc","U Lung","Chưởng pháp",["U Lung Kim Xà Phát Quán","U Lung Xích Yết Mật Trang","U Lung Ngân Thiềm Hộ Uyển","U Lung Thanh Ngô Triền Yêu","U Lung Mặc Thù Nhuyễn Lý"]],["Ngũ Độc Giáo","Mộc","Chú Phược","Bùa chú",["Chú Phược Phá Giáp Đầu Hoàn","Chú Phược Diệt Lôi Cảnh Phù","Chú Phược Xuyên Tâm Độc Uyển","Chú Phược U Ảo Chỉ Hoàn","Chú Phược Băng Hỏa Thực Cốt Ngoa"]],["Nga My","Thủy","Vô Gian","Kiếm pháp",["Vô Gian Ỷ Thiên Kiếm","Vô Gian Thanh Phong Truy Y","Vô Gian Cầm Vận Hộ Uyển","Vô Gian Bạch Ngọc Bàn Chỉ","Vô Gian Phất Vân Ti Đái"]],["Nga My","Thủy","Vô Ma","Chưởng pháp",["Vô Ma Ma Ni Quán","Vô Ma Tử Khâm Cà Sa","Vô Ma Tẩy Tượng Ngọc Khấu","Vô Ma Băng Tinh Chỉ Hoàn","Vô Ma Hồng Truy Nhuyễn Tháp Hài"]],["Nga My","Thủy","Vô Trần","Hỗ trợ - Buff",["Vô Trần Ngọc Nữ Tố Tâm Quán","Vô Trần Thanh Tâm Hướng Thiện Châu","Vô Trần Phật Quang Chỉ Hoàn","Vô Trần Từ Bi Ngọc Ban Chỉ","Vô Trần Phật Tâm Từ Hữu Yêu Phối"]],["Thúy Yên Môn","Thủy","Tê Hoàng","Đao pháp",["Tê Hoàng Phụng Nghi Đao","Tê Hoàng Tuệ Tâm Khinh Sa Y","Tê Hoàng Băng Tung Cẩm Uyển","Tê Hoàng Băng Tuyết Bạch Vân Thúc Đái","Tê Hoàng Thúy Ngọc Chỉ Hoàn"]],["Thúy Yên Môn","Thủy","Bích Hải","Song đao",["Bích Hải Uyên Ương Liên Hoàn Đao","Bích Hải Hoàn Châu Vũ Liên","Bích Hải Hồng Linh Kim Ti Đái","Bích Hải Hồng Lăng Ba","Bích Hải Khiên Tế Chỉ Hoàn"]],["Cái Bang","Hỏa","Đồng Cừu","Chưởng pháp",["Đồng Cừu Phi Long Đầu Hoàn","Đồng Cừu Giáng Long Cái Y","Đồng Cừu Kháng Long Hộ Uyển","Đồng Cừu Tiềm Long Yêu Đái","Đồng Cừu Kiến Long Bàn Chỉ"]],["Cái Bang","Hỏa","Địch Khái","Bổng pháp",["Địch Khái Lục Ngọc Trượng","Địch Khái Cửu Đại Cái Y","Địch Khái Cẩu Tích Bì Hộ Uyển","Địch Khái Triền Mãng Yêu Đái","Địch Khái Thảo Gian Thạch Giới"]],["Thiên Nhẫn Giáo","Hỏa","Ma Sát","Kích - Mâu pháp",["Ma Sát Quỷ Cốc U Minh Thương","Ma Sát Tàn Dương Ảnh Huyết Giáp","Ma Sát Cử Hỏa Liêu Thiên Uyển","Ma Sát Xích Ký Tỏa Yêu Khấu","Ma Sát Vân Long Thổ Châu Giới"]],["Thiên Nhẫn Giáo","Hỏa","Ma Thị","Đao pháp",["Ma Thị Liệt Diệm Quán Miện","Ma Thị Lệ Ma Phệ Tâm Liên","Ma Thị Huyết Ngọc Thất Sát Ngọc Bội","Ma Thị Nghiệp Hỏa U Minh Giới","Ma Thị Sơn Hải Phi Hồng Lý"]],["Thiên Nhẫn Giáo","Hỏa","Ma Hoàng","Bùa chú",["Ma Hoàng Kim Giáp Khôi","Ma Hoàng Án Xuất Khỗ Hạng Khuyên","Ma Hoàng Huyết Y Thú Trạc","Ma Hoàng Khê Cốc Thúc Yêu Đái","Ma Hoàng Đăng Đạp Ngoa"]],["Võ Đang","Thổ","Cập Phong","Kiếm tông",["Cập Phong Chân Vũ Kiếm","Cập Phong Tam Thanh Phù","Cập Phong Huyền Ti Tam Đoạn Cẩm","Cập Phong Thanh Tùng Pháp Giới","Cập Phong Thúy Ngọc Huyền Hoàng Bội"]],["Võ Đang","Thổ","Lăng Nhạc","Khí tông",["Lăng Nhạc Thái Cực Kiếm","Lăng Nhạc Vô Ngã Đạo Bào","Lăng Nhạc Nộ Lôi Giới","Lăng Nhạc Thiên Địa Huyền Hoàng Giới","Lăng Nhạc Vô Cực Huyền Ngọc Bội"]],["Côn Lôn","Thổ","Sương Tinh","Đao pháp",["Sương Tinh Thiên Niên Hàn Thiết","Sương Tinh Ngạo Thiên Đạo Bào","Sương Tinh Băng Tinh Thiên Tinh Thủ","Sương Tinh Phong Bạo Chỉ Hoàn","Sương Tinh Thanh Phong Lũ Đái"]],["Côn Lôn","Thổ","Lôi Khung","Kiếm pháp",["Lôi Khung Hàn Tung Băng Bạch Quán","Lôi Khung Thiên Địa Hộ Phù","Lôi Khung Cửu Thiên Dẫn Lôi Giới","Lôi Khung Phong Lôi Thanh Cẩm Đái","Lôi Khung Linh Ngọc Uẩn Lôi"]],["Côn Lôn","Thổ","Vụ Ảo","Bùa chú",["Vụ Ảo Bắc Minh Đạo Quán","Vụ Ảo Ki Bán Phù Chú","Vụ Ảo Thúc Tâm Chỉ Hoàn","Vụ Ảo Thanh Ảnh Huyền Ngọc Bội","Vụ Ảo Tung Phong Tuyết Ảnh Ngoa"]]];
  var HKMP_IDX = null;
  function hkmpIndex() {
    if (HKMP_IDX) return HKMP_IDX;
    var items = [], sets = [];
    for (var a = 0; a < HKMP_SETS.length; a++) {
      var st = HKMP_SETS[a];
      sets.push({ na: noAccent(st[2]), mp: st[0], he: st[1], bo: st[2], nhanh: st[3] });
      for (var b = 0; b < st[4].length; b++) items.push({ na: noAccent(st[4][b]), item: st[4][b], mp: st[0], he: st[1], bo: st[2], nhanh: st[3] });
    }
    items.sort(function (x, y) { return y.na.length - x.na.length; });
    HKMP_IDX = { items: items, sets: sets };
    return HKMP_IDX;
  }
  // Nhan dien do HKMP hoac "Do Pho" cua tung mon HKMP (ten do pho gan voi ten mon HKMP)
  function hkmpClassify(name) {
    try {
      var na = noAccent(name || '');
      if (!na) return null;
      var pho = na.indexOf('do pho') >= 0;
      var ix = hkmpIndex();
      for (var i = 0; i < ix.items.length; i++) {
        if (na.indexOf(ix.items[i].na) >= 0) { var it = ix.items[i]; return { kind: pho ? 'pho' : 'hkmp', item: it.item, mp: it.mp, he: it.he, bo: it.bo, nhanh: it.nhanh }; }
      }
      if (pho) {
        for (var j = 0; j < ix.sets.length; j++) {
          if (na.indexOf(ix.sets[j].na) >= 0) return { kind: 'pho', item: '', mp: ix.sets[j].mp, he: ix.sets[j].he, bo: ix.sets[j].bo, nhanh: ix.sets[j].nhanh };
        }
        return { kind: 'pho', item: '', mp: '', he: '', bo: '', nhanh: '' };
      }
    } catch (eHk) {}
    return null;
  }
  // Mon dac biet can bao (ngoai HKMP / Do Pho): ten khong dau
  var SPECIAL_ITEMS = ['can khon gioi chi', 'vo danh chi hoan', 'vo danh gioi chi'];
  function specialItem(name) {
    try {
      var na = noAccent(name || '');
      for (var i = 0; i < SPECIAL_ITEMS.length; i++) { if (na.indexOf(SPECIAL_ITEMS[i]) >= 0) return true; }
    } catch (eSp) {}
    return false;
  }
  // Nhat duoc do HKMP / Do Pho HKMP / do vang: BAO DUNG 1 LAN (cung ten trong 60 phut coi la 1 lan)
  function pickupNotify(name, tier, now) {
    try {
      var cl = hkmpClassify(name);
      var gold = tier === 'gold' || noAccent(name).indexOf('hoang kim') >= 0;
      var spc = specialItem(name);
      if (!cl && !gold && !spc) return;
      var key = noAccent(name);
      A.pickSeen = A.pickSeen || {};
      if (A.pickSeen[key] && now - A.pickSeen[key] < 3600000) return;   // cung mon trong 60 phut = dong cu doc lai
      A.pickSeen[key] = now;
      var title = cl ? (cl.kind === 'pho' ? '📜 Nhặt được ĐỒ PHỔ HKMP' : '⭐ Nhặt được đồ HKMP') : (spc ? '💍 Nhặt được đồ đặc biệt' : '⭐ Nhặt được đồ Hoàng Kim');
      var body = String(name).substring(0, 70);
      if (cl && cl.bo) body += '\nBộ ' + cl.bo + ' · ' + cl.mp + ' (' + cl.nhanh + ', hệ ' + cl.he + ')';
      note('[Nhat] ' + title + ': ' + String(name).substring(0, 60));
      sysAlert('[Tab ' + ((TAB | 0) + 1) + '] ' + title, body);
    } catch (ePn) {}
  }

  function onSysLogLine(rawText, srcNode) {
    var raw = String(rawText || '').replace(/\s+/g, ' ').trim();
    if (!raw || raw.length > 160) return;
    var na = noAccent(raw).replace(/^[^a-z0-9]+/, '');
    // Chan doan: ghi lai dong he thong lien quan boss (de doi chieu dinh dang that cua game neu khong nhan ra ha boss)
    try {
      if (na && na.indexOf('boss') >= 0 && (na.indexOf('hoang kim') >= 0 || na.indexOf('sat thu') >= 0 || /\bhk\b/.test(na)) &&
          (A.bossDiagN | 0) < 12 && (!A.bossDiagAt || Date.now() - A.bossDiagAt > 4000) && !(A.bossDiagSeen && A.bossDiagSeen[na])) {
        A.bossDiagSeen = A.bossDiagSeen || {}; A.bossDiagSeen[na] = 1;
        A.bossDiagAt = Date.now(); A.bossDiagN = (A.bossDiagN | 0) + 1;
        note('[BossLog] ' + raw.substring(0, 110));
      }
    } catch (eBd) {}
    if (!na || na.indexOf(':') >= 0) return;   // dong chat nguoi choi co dang "Ten: noi dung" -> bo qua
    var now = Date.now();
    var S = A.sysLog || (A.sysLog = { seen: {}, items: [] });
    if (S.seen[na] && now - S.seen[na] < 250) return;   // cung 1 dong bi nhan doi tu 2 khung chat
    S.seen[na] = now;
    var keys = Object.keys(S.seen);
    if (keys.length > 80) { S.seen = {}; }
    while (S.items.length && now - S.items[0].t > 40000) S.items.shift();

    if (na.indexOf('nhat duoc ') === 0) {
      var rest = na.substring(10);
      if (!rest || /^[0-9]/.test(rest)) return;   // tien / KNB / so luong: bo qua
      var m = /nh[^\s]*t\s+đ[^\s]*c\s+(.+)$/i.exec(raw);
      var name = (m && m[1]) ? m[1].trim() : raw;
      var qNow = itemTierFromNode(srcNode, name);
      S.items.push({ t: now, name: name.substring(0, 60), q: qNow });
      // Nhat do Hoang Kim (mon phai...) NGOAI luc ha boss -> bao rieng ngay (do boss da co thong bao tong hop rieng)
      pickupNotify(name, qNow, now);   // thong bao DUY NHAT cho do HKMP / do pho / do vang (ca luc ha boss)
      return;
    }
    var killLine = na.indexOf('ha ') === 0 || (na.indexOf('boss') >= 0 && /(\bda ha\b|ha guc|bi ha\b|danh bai|bi tieu diet|\btieu diet\b|bi danh bai|da bi diet)/.test(na));
    if (killLine) {
      var isHk = na.indexOf('boss') >= 0 && (na.indexOf('hoang kim') >= 0 || /\bhk\b/.test(na));
      // Ha boss Sat Thu xong -> bo giu tran, cap nhat luot con lai ngay (khong cho het 6 phut)
      var satCtx = !isHk && (na.indexOf('sat thu') >= 0 || (A.st && A.st.noi === 'satthu' && now - (A.stT | 0) < 20000) || (A.info && A.info.sat) || (A.satDropAt && now - A.satDropAt < 720000));
      A.stKillSeen = A.stKillSeen || {};
      // Khung chat ve lai -> doc lai ca cac dong ha boss CU (video 19:57: 3 ten Sat Thu cu cung 1 giay). Cung ten trong 10 phut = dong cu.
      var killDup = !!(A.stKillSeen[na] && now - A.stKillSeen[na] < 600000);
      if (satCtx && (na.indexOf('boss') >= 0 || na.indexOf('sat thu') >= 0) && killDup) return;
      if (satCtx && (na.indexOf('boss') >= 0 || na.indexOf('sat thu') >= 0)) {
        A.stKillSeen[na] = now;
        A.satKillAt = now;
        note('[ST] Dong thong bao ha boss: ' + raw.substring(0, 70));
        A.stIdleSince = 0;
        note('[ST] Da ha boss Sat Thu -> cho 12s roi danh tiep luot ke');
        setTimeout(function () { try { if (window.__vlmAuto && window.__vlmAuto.tick) window.__vlmAuto.tick(); } catch (eT) {} }, 13000);
      }
      if (!isHk && !satCtx) { /* boss thuong */ }
      A.lastBossKillT = now;
      var k = { t: now, title: raw.substring(0, 80), done: false };
      setTimeout(function () { flushBossKill(k); }, 12000);
      // Dang danh Sat Thu (khong phai dang o Luyen Cong cho boss HK theo gio) ma ra boss HK ngau nhien -> khong coi la boss HK theo khung gio, danh xong van tiep tuc Sat Thu
      var stCtxHk = !!(isHk && A.cfg.st && !(A.info && A.info.mode === 'farm') &&
        ((A.st && A.st.noi === 'satthu' && now - (A.stT | 0) < 25000) || (A.info && A.info.sat) ||
         (A.satDropAt && now - A.satDropAt < 720000 && !(A.satKillAt && A.satKillAt > A.satDropAt))));
      if (stCtxHk) {
        A.stIdleSince = 0;
        note('[ST] Boss Hoang Kim xuat hien trong tran Sat Thu -> khong tinh la boss HK theo gio, van danh Sat Thu tiep');
      }
      if (isHk && !stCtxHk && getActiveBossHkSlot()) {
        try {
          var kk = 'vlm_auto_bosshk_kill' + (dayWho() ? '_' + dayWho() : '');
          if (!localStorage.getItem(kk) || localStorage.getItem(kk).indexOf(getBossHkSlotRaw() + '|') !== 0) localStorage.setItem(kk, getBossHkSlotRaw() + '|' + now);
        } catch (eKk) {}
        note('Boss Hoang Kim bi danh bai -> cho 2 phut (nhat do/may lag) roi ve hoat dong truoc, cap nhat luot con lai');
        A.cool.mode_bosshk_restore = 0;
        setTimeout(function () { try { if (window.__vlmAuto && window.__vlmAuto.tick) window.__vlmAuto.tick(); } catch (eT2) {} }, 122000);
      }
    }
  }

  function installSysLogWatcher() {
    var now = Date.now();
    if (A.sysWatchAt && now - A.sysWatchAt < 30000) return;
    A.sysWatchAt = now;
    var ids = ['chatLines', 'u20lines', 'logBox', 'u20log'];
    for (var i = 0; i < ids.length; i++) {
      var c = document.getElementById(ids[i]);
      if (!c || c.__vlmSysW) continue;
      try {
        var mo = new MutationObserver(function (muts) {
          for (var a = 0; a < muts.length; a++) {
            var added = muts[a].addedNodes;
            for (var b = 0; b < added.length; b++) {
              var nd = added[b];
              if (nd && nd.nodeType === 1) {
                try { onSysLogLine(nd.textContent || '', nd); } catch (eLn) {}
              }
            }
          }
        });
        mo.observe(c, { childList: true });
        c.__vlmSysW = true;
      } catch (eOb) {}
    }
  }

  function findGuildConfirmButton(excludeBtn) {
    var isRectVisible = function (el) { return isDomUsable(el); };

    var all = document.querySelectorAll('button, [role="button"], input[type="submit"], input[type="button"], a, div, span');
    var best = null;
    var bestScore = -1;
    // Quet nguoc tu cuoi DOM len (popup xac nhan luon nam cuoi body) & khong cat nguong 220 nut
    for (var i = all.length - 1; i >= 0; i--) {
      var el = all[i];
      if (!el || el === excludeBtn || el.disabled) continue;
      if (el.id === 'vlmAuto' || el.id === 'mswBtn') continue;
      if ((el.tagName === 'DIV' || el.tagName === 'SPAN') && el.children && el.children.length > 2) continue;
      if (el.closest && el.closest('#tabs, #u20bar, #mswMenu, #chatLines, #u20lines, #logBox, #u20log')) continue;
      if (!isRectVisible(el)) continue;

      var t = cleanUiLabel(el.textContent || el.value || '');
      if (!t || t.length > 24) continue;
      if (t === 'huy' || t === 'huy bo' || t === 'dong' || t === 'dong lai' || t === 'khong' || t === 'bo qua') continue;

      var score = 0;
      if (t === 'dong y') score = 400;
      else if (t.indexOf('dong y') === 0) score = 320;
      else if (t === 'xac nhan') score = 260;
      else if (t === 'chap nhan') score = 220;
      else if (t === 'ok') score = 150;
      if (score <= 0) continue;

      if (el.tagName === 'BUTTON' || el.getAttribute('role') === 'button') score += 60;

      var cur = el.parentElement;
      for (var d = 0; d < 4 && cur && cur !== document.body; d++) {
        var pTxt = cleanUiLabel(cur.textContent || '');
        if (pTxt.length > 360) break;
        if (pTxt.indexOf('cong hien') >= 0) {
          score += 500;
          break;
        }
        if (pTxt.indexOf('huy') >= 0 && pTxt.indexOf('dong y') >= 0) {
          score += 300;
          break;
        }
        cur = cur.parentElement;
      }

      if (score > bestScore) {
        bestScore = score;
        best = el;
      }
    }
    return best;
  }
  function findGuildQtyInput() {
    var inStealth = !!(document.documentElement && document.documentElement.classList.contains('__vlm-stealth'));
    var isInpVis = function (el) {
      if (!el || !el.isConnected || el.disabled || el.readOnly) return false;
      try {
        var cur = el;
        while (cur && cur !== document.body && cur !== document.documentElement) {
          if (cur.classList && cur.classList.contains('hidden')) return false;
          cur = cur.parentElement;
        }
        var st = window.getComputedStyle ? window.getComputedStyle(el) : null;
        if (st) {
          if (st.display === 'none') return false;
          if (!inStealth && st.visibility === 'hidden') return false;
        }
        return isDomUsable(el);
      } catch (eIv) { return isVis(el); }
    };

    var inps = document.querySelectorAll('input');
    var best = null;
    var bestScore = -1;
    for (var i = inps.length - 1; i >= 0; i--) {
      var el = inps[i];
      if (!el) continue;
      var tp = String(el.type || 'text').toLowerCase();
      if (tp === 'hidden' || tp === 'checkbox' || tp === 'radio' || tp === 'button' || tp === 'submit' || tp === 'file') continue;
      if (el.id === 'chatInp' || el.id === 'vlmAuto') continue;
      if (el.closest && el.closest('#tabs, #u20bar, #mswMenu, #chatLines, #u20lines, #logBox, #u20log, #chatBox, #vlmAuto')) continue;
      if (!isInpVis(el)) continue;

      var score = (tp === 'number' ? 120 : 80);
      var cur = el.parentElement;
      for (var d = 0; d < 4 && cur && cur !== document.body; d++) {
        var pTxt = cleanUiLabel(cur.textContent || '');
        if (pTxt.length > 420) break;
        if (pTxt.indexOf('lenh bai') >= 0 || pTxt.indexOf('phuc duyen') >= 0 || pTxt.indexOf('so luong') >= 0 ||
            pTxt.indexOf('cong hien') >= 0 || pTxt.indexOf('diem') >= 0) {
          score += 300;
          break;
        }
        if (pTxt.indexOf('huy') >= 0 && (pTxt.indexOf('doi') >= 0 || pTxt.indexOf('dong y') >= 0)) {
          score += 220;
          break;
        }
        cur = cur.parentElement;
      }
      if (score > bestScore) {
        bestScore = score;
        best = el;
      }
    }
    return best;
  }

  function findGuildQtyConfirmBtn(qtyInp, excludeBtn) {
    if (!qtyInp) return findGuildConfirmButton(excludeBtn);
    var isBtnVis = function (el) { return !!(el && !el.disabled && isDomUsable(el)); };

    var cur = qtyInp.parentElement;
    for (var d = 0; d < 5 && cur && cur !== document.body && cur !== document.documentElement; d++) {
      var btns = cur.querySelectorAll('button, [role="button"], input[type="submit"], input[type="button"], a');
      if (btns.length > 10) break;
      var best = null;
      var bestScore = -1;
      for (var i = 0; i < btns.length; i++) {
        var b = btns[i];
        if (!b || b === excludeBtn || !isBtnVis(b)) continue;
        var t = cleanUiLabel(b.textContent || b.value || '');
        if (!t || t.length > 24) continue;
        if (t === 'huy' || t === 'huy bo' || t === 'dong' || t === 'dong lai' || t === 'khong' ||
            t === 'bo qua' || t === 'max' || t === 'toi da' || t === 'x') continue;
        var sc = 0;
        if (t === 'doi') sc = 500;
        else if (t === 'dong y') sc = 460;
        else if (t === 'xac nhan') sc = 420;
        else if (t === 'chap nhan') sc = 380;
        else if (t.indexOf('doi ') === 0) sc = 340;
        else if (t === 'mua') sc = 300;
        else if (t === 'ok') sc = 200;
        if (sc > bestScore) {
          bestScore = sc;
          best = b;
        }
      }
      if (best) return best;
      cur = cur.parentElement;
    }
    return findGuildConfirmButton(excludeBtn);
  }

  async function muaVatPhamBangHoi(I) {
    var needLb = !!(A.cfg.bangLbdt && dayGet('bangLbdt') < 1);
    var needPd = !!(A.cfg.bangPd && dayGet('bangPd') < 1);
    var needCh = !!(A.cfg.bangCh && dayGet('bangCh') < 1);
    var needChK = !!(A.cfg.bangChKnb && dayGet('bangChKnb') < 1);
    if (!A.cfg.on || (!needLb && !needPd && !needCh && !needChK)) return false;
    if (I && (I.dead || I.dg || I.sat)) return false;
    if (!canRunHiddenConsumable()) return false;
    if (!ready('bang_shop', 45000)) return false;

    var prevTabBtn = document.querySelector('#tabs .on, #tabs .active, #tabs [aria-selected="true"], #u20bar .on, #u20bar .active');
    var openedMoreBtn = null;

    var findBangHoiBtn = function () {
      try { installNavLearner(); var lb0 = navFindBySig(navLearnGet()['bang hoi']) || navFindByMobileIcon('bang hoi'); if (lb0) return lb0; } catch (eLb) {}
      var vn = document.querySelector('button.vn-n21[data-n="bang"]');
      if (vn && isVis(vn)) return vn;
      var ids = ['guildBtn', 'bangBtn', 'btnBang', 'u20guild', 'u20bang', 'tabGuild', 'tabBang'];
      for (var ii = 0; ii < ids.length; ii++) {
        var g = document.getElementById(ids[ii]);
        if (g && isVis(g) && !g.disabled) return g;
      }
      var attr = document.querySelectorAll('[data-tab*="guild" i], [data-tab*="bang" i], [data-open*="guild" i], [data-open*="bang" i]');
      for (var ai = 0; ai < attr.length; ai++) {
        if (isVis(attr[ai]) && !attr[ai].disabled) return attr[ai];
      }
      var all = document.querySelectorAll('#u20bar > *, #u20bar button, #tabs > *, #tabs button, #u20pop button, .u20-pop button, .more-menu button, button, [role="button"], [role="tab"], a');
      var cap = Math.min(all.length, 320);
      for (var i = 0; i < cap; i++) {
        var el = all[i];
        if (!el || !isVis(el) || el.disabled || el.id === 'vlmAuto' || el.id === 'mswBtn') continue;
        if (el.closest && el.closest('#mswMenu, #chatLines, #u20lines, #logBox, #u20log')) continue;
        var t = cleanUiLabel((el.textContent || '') + ' ' + (el.getAttribute('title') || '') + ' ' + (el.getAttribute('aria-label') || ''));
        if (t === 'bang hoi' || t.indexOf('bang hoi') >= 0 || t === 'bang h' || t === 'bang') return el;
      }
      return null;
    };

    var anyBought = false;
    var anyPointLack = false;

    lockModal(70000);
    stealthObj().enter();
    try {
      var bangBtn = findBangHoiBtn();
      if (!bangBtn) {
        var moreBtn = document.getElementById('u20more') || document.getElementById('moreBtn') || document.getElementById('btnMore');
        if (moreBtn && isVis(moreBtn) && !moreBtn.disabled) {
          openedMoreBtn = moreBtn;
          try { dispatchRealUiClick(moreBtn); } catch (eMo) { try { moreBtn.click(); } catch (eMo2) {} }
          await sleep(260);
          bangBtn = findBangHoiBtn();
        }
      }
      if (!bangBtn) { try { bangBtn = uiFindNavIcon('bang hoi'); } catch (eNb) {} }
      if (!bangBtn) {
        if (ready('bang_nobtn', 1800000)) note('[Bang] Khong tim thay nut Bang Hoi de doi vat pham (nhan vat chua vao bang? / giao dien PC). ' + uiNavBarDiag());
        A.bangNoBtnN = (A.bangNoBtnN | 0) + 1;
        if (A.bangNoBtnN >= 3) { A.cool.bang_shop = Date.now() + 30 * 60000; }   // khong thay 3 lan -> 30 phut moi thu lai, tranh lap log moi phut
        return false;
      }
      A.bangNoBtnN = 0;

      try { bangBtn.click(); } catch (eB0) {}
      await sleep(180);
      if (!isPcUi()) { try { dispatchRealUiClick(bangBtn); } catch (eB1) {} }   // PC: icon bat/tat -> chi bam 1 lan
      await sleep(340);

      var getGuildRoot = function () {
        var md = document.getElementById('modal');
        if (md && !md.classList.contains('hidden')) return document.getElementById('mBody') || md;
        var pIds = ['t-guild', 't-bang', 'p-guild', 'p-bang', 'tab-guild', 'tab-bang', 'guildTab', 'bangTab', 'guildPane', 'bangPane', 'u20guildPane'];
        for (var pi = 0; pi < pIds.length; pi++) {
          var pe = document.getElementById(pIds[pi]);
          if (pe && isVis(pe)) return pe;
        }
        return document.body;
      };

      var waitAndClickSubTab = async function (keywords, maxWaitMs) {
        var deadline = Date.now() + (maxWaitMs || 1500);
        while (Date.now() < deadline) {
          if (keywords.indexOf('cong hien') >= 0 && isPcUi()) {
            // PC: tab trong cua so Bang co data-t (bang=Thong tin, gop=Cong hien, shop=Cua hang); quet body bi cat 320 phan tu -> khong toi
            var gpT = document.querySelector('[data-t="gop"]');
            if (gpT && isVis(gpT) && !(gpT.closest && gpT.closest('nav#tabs'))) {
              try { gpT.click(); } catch (eG0) {}
              await sleep(320);
              return true;
            }
          }
          if (keywords.indexOf('cua hang') >= 0) {
            var sbT = document.querySelector('button[data-t="shop"]');
            if (sbT && isVis(sbT) && !(sbT.closest && sbT.closest('nav#tabs'))) {
              try { sbT.click(); } catch (eS0) {}
              try { dispatchRealUiClick(sbT); } catch (eS1) {}
              await sleep(320);
              return true;
            }
          }
          var root = getGuildRoot();
          if (root) {
            var els = root.querySelectorAll('button, [role="tab"], [role="button"], .tab, a, div, span');
            var cap = Math.min(els.length, 320);
            for (var i = 0; i < cap; i++) {
              var b = els[i];
              if (!b || !isVis(b) || b.disabled || b.id === 'vlmAuto' || b.id === 'mswBtn') continue;
              if (b.closest && b.closest('#tabs, #u20bar, #mswMenu, #chatLines, #u20lines, #logBox, #u20log')) continue;
              if ((b.tagName === 'DIV' || b.tagName === 'SPAN') && b.children && b.children.length > 2) continue;
              var bt = cleanUiLabel(b.textContent || '');
              if (!bt || bt.length > 24) continue;
              for (var k = 0; k < keywords.length; k++) {
                if (bt === keywords[k] || bt.indexOf(keywords[k]) === 0) {
                  try { b.click(); } catch (eK0) {}
                  try { dispatchRealUiClick(b); } catch (eK1) {}
                  await sleep(320);
                  return true;
                }
              }
            }
          }
          await sleep(110);
        }
        return false;
      };

      // Bang hoi -> Cua hang -> Vat pham

      // Cong hien Bang: gop Vang (van) va/hoac KNB toi muc toi da trong ngay (diem cong hien dung de doi Lenh Bai o Cua hang)
      var anyDonated = false;
      if (needCh || needChK) {
        var clickedCh = await waitAndClickSubTab(['cong hien'], 4000);
        if (!clickedCh) {
          note('[Bang] Khong thay muc Cong hien de gop');
          A.cool.bang_shop = Date.now() + 600000;
        } else {
          await sleep(300);
          var readCh = function (tag) {
            var root = getGuildRoot();
            if (!root) return null;
            var nodes = root.querySelectorAll('div, section, li, .kc, .qrow');
            var best = null, bestLen = 1e9;
            for (var ci = 0; ci < nodes.length; ci++) {
              var el = nodes[ci];
              if (!isVis(el)) continue;
              var raw = String(el.textContent || '');
              var nt = noAccent(raw);
              if (nt.indexOf(tag) < 0 || nt.length > 420) continue;
              var inps = el.querySelectorAll('input');
              if (inps.length < 1 || inps.length > 2) continue;
              var gbtn = null;
              var bts = el.querySelectorAll('button, [role="button"], a, div, span');
              for (var bi = 0; bi < bts.length; bi++) {
                if ((bts[bi].tagName === 'DIV' || bts[bi].tagName === 'SPAN') && bts[bi].children && bts[bi].children.length > 0) continue;
                var gl = cleanUiLabel(bts[bi].textContent || '');
                if (isVis(bts[bi]) && (gl === 'gop' || gl === 'gop ngay' || gl === 'quyen gop')) { gbtn = bts[bi]; break; }
              }
              if (!gbtn) continue;
              if (nt.length < bestLen) {
                var ml = /hom\s*nay\s*(\d+)\s*\/\s*(\d+)/i.exec(nt);
                best = { inp: inps[0], btn: gbtn, used: ml ? Number(ml[1]) : -1, max: ml ? Number(ml[2]) : -1 };
                bestLen = nt.length;
              }
            }
            return best;
          };
          var chJobs = [];
          if (needCh) chJobs.push({ key: 'bangCh', name: 'Gop luong (van)', tag: 'gop luong' });
          if (needChK) chJobs.push({ key: 'bangChKnb', name: 'Gop KNB', tag: 'gop knb' });
          if (!A.chFail) A.chFail = {};
          for (var cj = 0; cj < chJobs.length; cj++) {
            var job = chJobs[cj];
            var cInfo = readCh(job.tag);
            if (!cInfo) { await sleep(1200); cInfo = readCh(job.tag); }
            if (!cInfo) {
              note('[Bang] Khong tim thay the ' + job.name + ' trong Cong hien. Nut dang thay: ' + uiLabelsDump(getGuildRoot() || document, 24));
              alertOnce('bang_ch_' + job.key, 'Bang Hội: chưa góp được ' + job.name, 'Không thấy ô nhập/nút Góp trong Cống hiến. Đã bỏ qua lần này, bạn tự góp nếu cần.', 3600000);
              A.chFail[job.key] = (A.chFail[job.key] | 0) + 1;
              if (A.chFail[job.key] >= 3) dayAdd(job.key, 1);
              continue;
            }
            if (cInfo.max > 0 && cInfo.used >= cInfo.max) { dayAdd(job.key, 1); note('[Bang] ' + job.name + ' da du ' + cInfo.used + '/' + cInfo.max + ' hom nay'); continue; }
            var remCh = (cInfo.max > 0 && cInfo.used >= 0) ? (cInfo.max - cInfo.used) : (job.key === 'bangChKnb' ? 500 : 5000);
            if (remCh < 1) remCh = 1;
            try { cInfo.inp.focus(); } catch (eF0) {}
            try { fillInp(cInfo.inp, String(remCh)); } catch (eF1) {}
            if (String(cInfo.inp.value || '') !== String(remCh)) {
              try {
                cInfo.inp.value = String(remCh);
                cInfo.inp.dispatchEvent(new Event('input', { bubbles: true }));
                cInfo.inp.dispatchEvent(new Event('change', { bubbles: true }));
              } catch (eF2) {}
            }
            await sleep(180);
            try { cInfo.btn.click(); } catch (eF3) {}
            try { dispatchRealUiClick(cInfo.btn); } catch (eF3b) {}
            await sleep(450);
            var cf1 = findGuildConfirmButton(cInfo.btn);
            if (cf1) { try { cf1.click(); } catch (eF4) {} await sleep(420); }
            var cf2 = findGuildConfirmButton(cInfo.btn);
            if (cf2) { try { dispatchRealUiClick(cf2); } catch (eF5) {} await sleep(420); }
            await sleep(300);
            var cAfter = readCh(job.tag);
            var cGot = (cAfter && cInfo.used >= 0 && cAfter.used > cInfo.used) ? (cAfter.used - cInfo.used) : 0;
            if (cGot > 0 || (cAfter && cAfter.max > 0 && cAfter.used >= cAfter.max)) {
              anyDonated = true;
              A.chFail[job.key] = 0;
              if (cAfter && cAfter.max > 0 && cAfter.used >= cAfter.max) dayAdd(job.key, 1);
              note('Da ' + job.name.toLowerCase() + ' ' + cGot + ' vao Cong hien Bang (' + (cAfter ? cAfter.used + '/' + cAfter.max : '?') + ')');
            } else {
              A.chFail[job.key] = (A.chFail[job.key] | 0) + 1;
              note('[Bang] ' + job.name + ' chua tang (' + (cAfter ? cAfter.used + '/' + cAfter.max : '?') + ') lan ' + A.chFail[job.key] + '/3 - co the thieu ' + (job.key === 'bangChKnb' ? 'KNB' : 'van'));
              if (A.chFail[job.key] >= 3) { dayAdd(job.key, 1); note('[Bang] Bo qua ' + job.name + ' hom nay'); }
            }
          }
        }
        if (!needLb && !needPd) return anyDonated;
      }

      var clickedShop = await waitAndClickSubTab(['cua hang', 'shop bang', 'tiem bang'], 4000);
      if (!clickedShop) {
        var lbDump = uiLabelsDump(getGuildRoot() || document, 30);
        if (/lap bang|xin vao|danh sach bang/.test(lbDump)) {
          // Chua vao bang (dang o man lap bang / xin vao) -> bo qua viec Bang hom nay, khong cho nua
          dayAdd('bangLbdt', 1); dayAdd('bangPd', 1);
          note('[Bang] Nhan vat chua vao Bang hoi -> bo qua mua do Bang hom nay');
        } else {
          note('[Bang] Da mo Bang Hoi nhung khong thay muc Cua hang. Nut dang thay: ' + lbDump);
        }
        return false;
      }
      await sleep(500);
      await waitAndClickSubTab(['vat pham', 'dao cu', 'tieu hao'], 2500);

      var findGuildItemCard = function (matchFn, defaultMax) {
        var root = getGuildRoot();
        if (!root) return null;
        var nodes = root.querySelectorAll('.kc, .shoprow, .qrow, .item, tr, li, div, span, p');
        var matches = [];
        for (var ni = 0; ni < nodes.length; ni++) {
          var el = nodes[ni];
          if (!isVis(el)) continue;
          if (el.closest && el.closest('#tabs, #u20bar, #chatLines, #u20lines, #logBox, #u20log')) continue;
          var meta = cleanUiLabel(extractNodeMeta(el));
          if (!meta || meta.length > 420) continue;
          if (matchFn(meta)) matches.push({ el: el, len: meta.length });
        }
        matches.sort(function (a, b) { return a.len - b.len; });

        for (var mi = 0; mi < matches.length; mi++) {
          var cur = matches[mi].el;
          for (var depth = 0; depth < 6 && cur && cur !== root && cur !== document.body; depth++) {
            var rawTxt = String(cur.textContent || '');
            var curTxt = cleanUiLabel(rawTxt);
            if (curTxt.length > 460) break;
            var rowBtns = cur.querySelectorAll ? cur.querySelectorAll('button, [role="button"], a') : [];
            var doiBtns = [];
            var disabledDone = false;
            var alreadyDoneByCon = false;
            for (var rb = 0; rb < rowBtns.length; rb++) {
              var rBtn = rowBtns[rb];
              if (!isVis(rBtn)) continue;
              var rbt = cleanUiLabel(rBtn.textContent || '');
              if (rbt === 'da doi' || rbt === 'da mua' || rbt === 'het' || rbt === 'het hang') {
                disabledDone = true;
              } else if (rbt === 'doi' || rbt.indexOf('doi ') === 0 || rbt === 'mua' || rbt.indexOf('mua ') === 0) {
                doiBtns.push(rBtn);
              }
            }
            if (doiBtns.length > 1) break;
            if (doiBtns.length === 1 || disabledDone) {
              var nTxt = noAccent(rawTxt);
              var mLim = /hom\s*nay\s*(\d+)\s*\/\s*(\d+)/i.exec(nTxt)
                || /(?:da\s*doi|da\s*mua|gioi\s*han|luot|ngay)[^0-9]{0,14}(\d+)\s*\/\s*(\d+)/i.exec(nTxt);
              if (!mLim) { var mAny = /(\d+)\s*\/\s*(\d+)/.exec(nTxt); if (mAny && Number(mAny[2]) === defaultMax) mLim = mAny; }
              var mCon = !mLim ? /con\s*(?:lai\s*)?(\d+)\s*(?:luot|lan)/i.exec(nTxt) : null;
              if (mCon && Number(mCon[1]) === 0) alreadyDoneByCon = true;
              var used = mLim ? Number(mLim[1]) : -1;
              var maxLim = mLim ? Number(mLim[2]) : defaultMax;
              var alreadyDone = disabledDone || alreadyDoneByCon ||
                curTxt.indexOf('da doi') >= 0 || curTxt.indexOf('da mua') >= 0 || curTxt.indexOf('het hang') >= 0 ||
                (mLim && maxLim > 0 && used >= maxLim) ||
                (doiBtns.length === 1 && doiBtns[0].disabled);
              return {
                card: cur,
                btn: doiBtns.length === 1 ? doiBtns[0] : null,
                used: used,
                max: maxLim,
                alreadyDone: alreadyDone
              };
            }
            cur = cur.parentElement;
          }
        }
        return null;
      };

      var queue = [];
      if (needLb) {
        queue.push({
          key: 'lb',
          dayKey: 'bangLbdt',
          name: 'Lệnh Bài Dã Tẩu',
          needQty: true,
          defaultMax: 10,
          match: function (m) {
            return m.indexOf('lenh bai da tau') >= 0;
          }
        });
      }
      if (needPd) {
        queue.push({
          key: 'pd',
          dayKey: 'bangPd',
          name: 'Gói 10 Phúc Duyên',
          needQty: true,
          defaultMax: 10,
          match: function (m) {
            return m.indexOf('goi 10 phuc duyen') >= 0 || (m.indexOf('goi') >= 0 && m.indexOf('phuc duyen') >= 0);
          }
        });
      }

      if (!A.bangFail) A.bangFail = {};
      var bangGiveUp = function (it, why, now1) {
        A.bangFail[it.key] = (A.bangFail[it.key] | 0) + 1;
        if (now1 || A.bangFail[it.key] >= 2) {
          dayAdd(it.dayKey, 1);
          A.bangFail[it.key] = 0;
          alertOnce('bang_' + it.key, 'Bang Hội: chưa đổi được ' + it.name, why + '. Đã bỏ qua hôm nay, bạn tự bù nếu cần.', 3600000);
          note('[Bang] Bo qua ' + it.name + ' hom nay: ' + why);
        }
      };
      for (var qi = 0; qi < queue.length; qi++) {
        var item = queue[qi];
        var cardInfo = null;
        var waitItem = Date.now() + 4000;
        while (Date.now() < waitItem) {
          cardInfo = findGuildItemCard(item.match, item.defaultMax);
          if (cardInfo) break;
          await sleep(150);
        }
        if (!cardInfo) {
          await waitAndClickSubTab(['cua hang', 'shop bang', 'tiem bang'], 1500);
          await sleep(500);
          await waitAndClickSubTab(['vat pham', 'dao cu', 'tieu hao'], 1500);
          var w2 = Date.now() + 3000;
          while (Date.now() < w2 && !cardInfo) { cardInfo = findGuildItemCard(item.match, item.defaultMax); if (!cardInfo) await sleep(200); }
        }

        if (!cardInfo) {
          note('[Bang] Khong tim thay ' + item.name + ' trong Cua hang -> Vat pham. Nut dang thay: ' + uiLabelsDump(getGuildRoot() || document, 24));
          bangGiveUp(item, 'không thấy vật phẩm trong Cửa hàng Bang', false);
          continue;
        }
        note('[Bang] Doc shop: ' + item.name + ' da doi ' + cardInfo.used + '/' + cardInfo.max + (cardInfo.alreadyDone ? ' (du)' : ''));
        if (cardInfo.alreadyDone || !cardInfo.btn) {
          dayAdd(item.dayKey, 1);
          note('[Bang] Da doi du ' + item.name + ' hom nay');
          continue;
        }

        var beforeUsed = cardInfo.used;
        var maxLim = cardInfo.max > 0 ? cardInfo.max : item.defaultMax;
        var wantQty = (beforeUsed >= 0 && maxLim > beforeUsed) ? (maxLim - beforeUsed) : item.defaultMax;
        if (wantQty < 1) wantQty = 1;

        var buyBtn = cardInfo.btn;
        try { if (buyBtn.scrollIntoView) buyBtn.scrollIntoView({ block: 'center' }); } catch (eScr) {}
        await sleep(100);
        try { buyBtn.click(); } catch (eM0) {}

        var qtyInp = null;
        var confirmBtn = null;
        var retriedBuy = false;
        var waitPop = Date.now() + 2500;
        while (Date.now() < waitPop) {
          await sleep(100);
          if (item.needQty) {
            qtyInp = findGuildQtyInput();
            if (qtyInp) break;
          }
          confirmBtn = findGuildConfirmButton(buyBtn);
          if (confirmBtn && !item.needQty) break;
          if (!retriedBuy && Date.now() > waitPop - 1800) {
            retriedBuy = true;
            try { dispatchRealUiClick(buyBtn); } catch (eM1) {}
          }
        }

        if (item.needQty && qtyInp) {
          try { qtyInp.focus(); } catch (eFoc) {}
          try { fillInp(qtyInp, String(wantQty)); } catch (eFill) {}
          if (String(qtyInp.value || '') !== String(wantQty)) {
            try {
              qtyInp.value = String(wantQty);
              qtyInp.dispatchEvent(new Event('input', { bubbles: true }));
              qtyInp.dispatchEvent(new Event('change', { bubbles: true }));
            } catch (eSet) {}
          }
          await sleep(150);
          var qtyConfirm = findGuildQtyConfirmBtn(qtyInp, buyBtn);
          if (!qtyConfirm) {
            note('[Bang] Da nhap ' + wantQty + ' cho ' + item.name + ' nhung khong thay nut Doi xac nhan');
            bangGiveUp(item, 'không thấy nút xác nhận đổi', false);
            continue;
          }
          try { qtyConfirm.click(); } catch (eQc0) {}
          await sleep(420);
          var stillInp = findGuildQtyInput();
          if (stillInp) {
            var qtyConfirm2 = findGuildQtyConfirmBtn(stillInp, buyBtn);
            if (qtyConfirm2) {
              try { dispatchRealUiClick(qtyConfirm2); } catch (eQc1) {}
              await sleep(450);
            }
          }
          // Neu game hien them hop thoai xac nhan Dong y sau khi nhap so luong
          var extraCf = findGuildConfirmButton(buyBtn);
          if (extraCf) {
            try { extraCf.click(); } catch (eEx0) {}
            await sleep(380);
            var extraCf2 = findGuildConfirmButton(buyBtn);
            if (extraCf2) {
              try { dispatchRealUiClick(extraCf2); } catch (eEx1) {}
              await sleep(380);
            }
          }
        } else if (confirmBtn) {
          try { confirmBtn.click(); } catch (eCf0) {}
          await sleep(420);
          var stillThere = findGuildConfirmButton(buyBtn);
          if (stillThere) {
            try { dispatchRealUiClick(stillThere); } catch (eCf1) {}
            await sleep(450);
          }
          var stillAfter2 = findGuildConfirmButton(buyBtn);
          if (stillAfter2) {
            note('[Bang] Da bam Dong y (' + item.name + ') nhung hop thoai van con');
            continue;
          }
        } else {
          note('[Bang] Da bam Doi (' + item.name + ') nhung khong thay hop thoai xac nhan');
          continue;
        }

        await sleep(420);
        var afterInfo = findGuildItemCard(item.match, item.defaultMax);
        var checkRoot = document.getElementById('modal') || getGuildRoot() || document.body;
        var checkTxt = cleanUiLabel(checkRoot ? checkRoot.textContent : '');
        var progressed = !!(afterInfo && (afterInfo.alreadyDone || (beforeUsed >= 0 && afterInfo.used > beforeUsed)));

        if (!progressed && (checkTxt.indexOf('khong du') >= 0 || checkTxt.indexOf('thieu diem') >= 0 || checkTxt.indexOf('that bai') >= 0)) {
          anyPointLack = true;
          note('[Bang] Chua doi duoc ' + item.name + ' (khong du diem cong hien)');
          bangGiveUp(item, 'không đủ điểm cống hiến Bang (cần góp thêm vạn/KNB)', true);
          continue;
        }
        if (!progressed && beforeUsed >= 0 && afterInfo && afterInfo.used === beforeUsed) {
          note('[Bang] Chua ghi nhan tang luot doi ' + item.name + ' (' + afterInfo.used + '/' + maxLim + '), se thu lai');
          bangGiveUp(item, 'đổi không tăng (' + afterInfo.used + '/' + maxLim + ') – có thể thiếu điểm cống hiến', false);
          continue;
        }

        A.bangFail[item.key] = 0;
        var doneAll = !afterInfo || afterInfo.alreadyDone || (afterInfo.used >= maxLim);
        if (doneAll) {
          dayAdd(item.dayKey, 1);
        }
        anyBought = true;
        var gotCount = (afterInfo && beforeUsed >= 0 && afterInfo.used > beforeUsed) ? (afterInfo.used - beforeUsed) : wantQty;
        note('Da doi ' + gotCount + ' ' + item.name + ' (Bang hoi -> Cua hang -> Vat pham)');
        await sleep(250);
      }

      if (!anyBought && anyPointLack) {
        A.cool.bang_shop = Date.now() + 600000;
      }
      return anyBought;
    } finally {
      await closeModalCleanly(document.getElementById('modal'));
      if (prevTabBtn && prevTabBtn.isConnected && isVis(prevTabBtn)) {
        try { prevTabBtn.click(); } catch (ePr) {}
      }
      if (openedMoreBtn && openedMoreBtn.isConnected) {
        try {
          var pop = document.querySelector('#u20pop, .u20-pop, .u20-more, .more-menu, [data-more-pop]');
          if (pop && isVis(pop)) openedMoreBtn.click();
        } catch (eMp) {}
      }
      stealthObj().leave();
      unlockModal();
    }
  }

  async function cheDo(I) {
    var now = Date.now();
    var lv = (I.lvl | 0) > 0 ? (I.lvl | 0) : 100;
    var t = I.dt || {};
    var domMode = readDomModeFallback();
    var mode = domMode || I.mode || 'farm';
    var inTowerRightNow = !!(I.tower || (A.st && A.st.noi === 'thap') || isInTowerNow());
    updateTowerTelemetry(now, I, inTowerRightNow);

    // 1. Theo dõi tiến triển Dã Tẩu (chống kẹt thật sự) & Phó Bản (chống kẹt 3h + nhận diện hết lượt nhanh 15s)
    var isRealInfo = !!(I && I.ok && !I._fallback);
    var dtToday = (t.today | 0);
    var dtMax = (t.max | 0) > 0 ? (t.max | 0) : 200;
    var dtProgressed = isRealInfo && (dtToday !== A.dtLastToday);
    var ldtIncreased = isRealInfo && ((I.ldt | 0) > (A.dtLastLdt | 0));
    if (isRealInfo) {
      if (dtProgressed || !A.dtLastProgressAt) {
        A.dtLastToday = dtToday;
        A.dtLastProgressAt = now;
      }
      if (dtProgressed || ldtIncreased) {
        delete A.cool.dt_stall_skip;
        A.dtQuestSince = 0;
        A.dtZeroConStreak = 0;
      }
      A.dtLastLdt = (I.ldt | 0);
    }
    var stFresh = !!(A.st && (now - A.stT < 20000));
    var rawDtRemZero = isRealInfo && (typeof t.con === 'number' && t.con <= 0);
    if (isRealInfo) {
      if (t.du || (dtToday >= dtMax && (I.ldt | 0) <= 0)) {
        A.dtZeroConStreak = 2;
      } else if (rawDtRemZero) {
        A.dtZeroConStreak = Math.min(2, (A.dtZeroConStreak | 0) + 1);
      } else {
        A.dtZeroConStreak = 0;
      }
    }
    // Con luot (vd 0/40) hoac con Lenh Bai Da Tau thi KHONG coi la xong du API bao con<=0; chi tin 'xong' khi het luot that (today>=max) hoac server bao du
    var dtLenhK = dtLenhCon(I);
    var dtCanBuyMore = !!(A.cfg.ldtMua && dayGet('ldtMuaDone') < 1 && !((I.ldtMax | 0) > 0 && (I.ldtMua | 0) >= (I.ldtMax | 0)));
    var dtConfirmedZero = (dtLenhK !== null) ? !!(t.du || (!dtLenhK && !(dtToday < dtMax && dtCanBuyMore))) : !!(t.du || (dtToday >= dtMax && ((I.ldt | 0) <= 0 || rawDtRemZero)) || (rawDtRemZero && (A.dtZeroConStreak | 0) >= 2 && dtToday >= dtMax && (I.ldt | 0) <= 0));
    // Bang Nhiem vu (doc bang cach bam muc Da Tau) la nguon chinh khi con moi: con nhiem vu -> CHUA xong du API bao gi;
    // "Het nhiem vu hom nay" + khong con Lenh Bai + khong mua them duoc -> xong
    if (nvUiFresh() && A.nvUi.dt) {
      var dtUi = A.nvUi.dt;
      var uiLenh = dtUi.lenh >= 0 ? dtUi.lenh : (I.ldt | 0);
      var dtUiDone = !!(dtUi.het && uiLenh <= 0 && !dtCanBuyMore);
      if (dtUiDone !== dtConfirmedZero && ready('dt_ui_diff', 600000)) note('[DT] Theo bang Nhiem vu: ' + (dtUiDone ? 'XONG' : 'CON nhiem vu') + ' (API: today=' + dtToday + '/' + dtMax + ' ldt=' + (I.ldt | 0) + ')');
      dtConfirmedZero = dtUiDone;
      if (!dtUiDone) t = Object.assign({}, t, { du: false });
    }
    var dtDoneByApi = isRealInfo && !!(t.du || dtConfirmedZero);
    // SO GHI NGAY (user 22:47): xac dinh Da Tau xong 1 lan -> LUU 'dtx' cho ca ngay, khong quet/lam lai (truoc day 200/200 nhung con 25 Lenh Bai
    // -> coi la con luot, 'quet 10p' keo ve Nhiem Vu lien tuc). Xong = server bao du / bang NV het / hom nay >= toi da va (het Lenh Bai hoac da dung du LB/ngay hoac toi da >= 200).
    // Chi xoa so ghi khi dang nhap lai va bang Nhiem vu bao con nhiem vu (nvScanTick lan dau sau khi tai trang).
    var nvDt0 = (A.nvUi && A.nvUi.day === vnDay()) ? A.nvUi.dt : null;
    var dtDungFull = !!(nvDt0 && nvDt0.dungMax > 0 && nvDt0.dung >= nvDt0.dungMax);
    var dtCapDone = isRealInfo && !!t && dtToday >= dtMax && ((I.ldt | 0) <= 0 || dtDungFull || dtMax >= 200);
    if (dayGet('dtx') <= 0 && isRealInfo && A.cfg.dt && (dtDoneByApi || dtCapDone)) {
      dayAdd('dtx', 1);
      note('[DT] Da Tau XONG hom nay (' + dtToday + '/' + dtMax + ', Lenh Bai ' + (I.ldt | 0) + (nvDt0 ? ', da dung ' + nvDt0.dung + '/' + nvDt0.dungMax : '') + ') -> luu lai, khong quet/lam lai Da Tau den hom sau (hoac dang nhap lai)');
    }
    if (dayGet('dtx') > 0) dtDoneByApi = true;
    if (isRealInfo && dtDoneByApi && !t.du && ready('dt_xong_diag', 300000)) note('[DT] Coi la xong: today=' + dtToday + '/' + dtMax + ' ldt=' + (I.ldt | 0) + ' con=' + (t.con | 0) + ' ldtMua=' + (I.ldtMua | 0) + '/' + (I.ldtMax | 0) + ' muaDone=' + dayGet('ldtMuaDone'));
    if (isRealInfo && A.cfg.dt && !dtDoneByApi && mode === 'quest' && !I.sat && !I.dg && !I.dead && !isUserControlling(5000)) {
      var noMoreLdt = ((I.ldt | 0) <= 0) && (!A.cfg.ldtMua || dayGet('ldtMuaDone') > 0 || ((I.ldtMax | 0) > 0 && (I.ldtMua | 0) >= (I.ldtMax | 0)));
      var dtStallLim = noMoreLdt ? (5 * 60000) : (8 * 60000);
      var rfps = renderFpsNow();
      if (rfps >= 0 && rfps < 4) {
        // Trang game gan nhu khong duoc ve (PC: acc nen / cua so thu nho) -> nhan vat dung vi khong duoc ve, KHONG phai ket Da Tau
        A.dtQuestSince = now;
        if (ready('dt_norender', 300000)) note('[DT] Game gan nhu khong duoc ve (' + rfps + ' khung/giay) -> khong tinh la ket Da Tau');
      } else if (!A.dtQuestSince) A.dtQuestSince = now;
      else if (now - A.dtQuestSince > dtStallLim) {
        A.cool.dt_stall_skip = now + 15 * 60000;
        A.dtQuestSince = 0;
        note('Da Tau khong tien trien qua ' + Math.round(dtStallLim / 60000) + 'p (LBDT=' + (I.ldt | 0) + ') -> tam bo qua 15p de chuyen tiep hoat dong');
      }
    } else if (isRealInfo) {
      A.dtQuestSince = 0;
    }
    // Chi bo qua tam 20p khi that su da thu lam Da Tau (dtQuestSince) ma khong tien trien; KHONG bo qua ca ngay chi vi 30p khong doi luot (vd luc dang Sat Thu/Thap/may lag)
    var dtStalled30m = !!(A.cfg.dt && !dtDoneByApi && (A.cool.dt_stall_skip && now < A.cool.dt_stall_skip));

    var inPbNow = !!(I.dg || (stFresh && A.st.noi === 'phoban') || mode === 'dg');
    if (inPbNow && !pbXong()) {
      if (!A.pbStartedAt) A.pbStartedAt = now;
    } else {
      A.pbStartedAt = 0;
    }
    var pbOver3h = !!(A.pbStartedAt > 0 && (now - A.pbStartedAt > 3 * 3600000));

    if (pbOver3h && !pbXong()) {
      dayAdd('pbx', 1);
      A.pbStartedAt = 0;
      A.pbOut = 0;
      note('Phó Bản quá 3 giờ không dứt → nhả về lịch bình thường (10p quét lại)');
    } else if (A.cfg.pb && !pbXong()) {
      var pbHetApi = (typeof I.pbCon === 'number' && I.pbCon <= 0) ||
        (typeof I.dgCon === 'number' && I.dgCon <= 0) ||
        (typeof I.dgLeft === 'number' && I.dgLeft <= 0) ||
        (I.pb && typeof I.pb.con === 'number' && I.pb.con <= 0) ||
        isDungeonListExhaustedInDom();
      if (pbHetApi) {
        dayAdd('pbx', 1);
        A.pbOut = 0;
        A.pbStartedAt = 0;
        note('xong phó bản hôm nay → chuyển tiếp hoạt động');
      } else {
        var trong = !!(I.dg || (stFresh && A.st.noi === 'phoban'));
        var ltOk = !stFresh || !A.st.lt || A.st.lt === 'noi' || A.st.lt === 'khong';
        var lien = A.pbSeen && now - A.pbSeen < 180000;
        A.pbSeen = now;
        if (mode !== 'dg' || trong || I.dead || I.sat || !lien) {
          A.pbOut = 0;
        } else if (!A.pbOut) {
          A.pbOut = now;
        } else if ((ltOk && (now - A.pbOut > 18000)) || (now - A.pbOut > 40000)) {
          dayAdd('pbx', 1);
          A.pbOut = 0;
          A.pbStartedAt = 0;
          note('xong phó bản hôm nay (hết lượt) → chuyển tiếp hoạt động');
        } else if (now - A.pbOut > 10000 && ready('pb_probe', 90000)) {
          var pbProbeRes = await probeDungeonInQuestTab();
          if (pbProbeRes && pbProbeRes.checked && pbProbeRes.exhausted) {
            dayAdd('pbx', 1);
            A.pbOut = 0;
            A.pbStartedAt = 0;
            note('Xac minh Nhiem vu -> Pho ban het luot -> chuyen tiep hoat dong');
          }
        }
      }
    }
    if (isUserControlling(3500)) return;

    var forceOnlyTower = !!A.cfg.thapNeDon;

    // 2. Chờ hồi phục sau khi gục (hết trọng thương & HP/MP >= 95%) trước khi vào lại Tháp
    if (hasHeavyInjury(I)) {
      A.koWaitingRecovery = true;
      if (!A.koDetectedAt) A.koDetectedAt = now;
      return;
    }
    if (A.koWaitingRecovery) {
      var ratios = getHpMpRatio(I);
      var recoveredEnough = (ratios.hp >= 0.95 && ratios.mp >= 0.95) || (now - (A.koDetectedAt || now) > 25000);
      if (!recoveredEnough) {
        if (ready('ko_wait_note', 10000)) {
          note('đang hồi phục sau gục (HP ' + Math.round(ratios.hp * 100) + '% · MP ' + Math.round(ratios.mp * 100) + '%) trước khi vào Tháp');
        }
        return;
      }
      A.koWaitingRecovery = false;
      A.koDetectedAt = 0;
    }

    if (forceOnlyTower) {
      towerLockSet(true);
    }

    async function switchMode(targetMode) {
      if (targetMode !== 'tower') {
        try { if (typeof releaseOrbitKeys === 'function') releaseOrbitKeys(); } catch (eSwRel) {}
        var r = await api('cheDo', { m: targetMode }, 2200);
        if (r && r.ok && r.m === targetMode) {
          await sleep(300);
          var dmAfterApi = readDomModeFallback();
          note('[CheDo] Doi sang ' + targetMode + ' qua API: ok | nut tren man hinh sau khi doi: ' + (dmAfterApi || 'khong doc duoc'));
          if (!dmAfterApi || dmAfterApi === targetMode) {
            ensureGameAutoOn(false);
            return true;
          }
        }
      }

      var modeKeywords = {
        farm: ['luyen cong'],
        dg: ['pho ban'],
        tower: ['leo thap'],
        quest: ['nhiem vu', 'da tau']
      };
      var kws = modeKeywords[targetMode] || [];

      var matchItemText = function (rawTxt) {
        var txt = noAccent(rawTxt || '').replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
        if (!txt || txt.length > 28 || txt.indexOf('che do') === 0) return false;
        if (targetMode === 'tower' && (txt.indexOf('bao kho') >= 0 || txt.indexOf('thien bao') >= 0)) return false;
        if (targetMode === 'farm' && (txt.indexOf('pho ban') >= 0 || txt.indexOf('nhiem vu') >= 0 || txt.indexOf('bao kho') >= 0 || txt.indexOf('leo thap') >= 0)) return false;
        for (var k = 0; k < kws.length; k++) {
          if (txt === kws[k] || txt.indexOf(kws[k]) >= 0) return true;
        }
        return false;
      };

      var findModeTriggerBtn = function () {
        var b = document.getElementById('mswBtn');
        if (b && isVis(b)) return b;
        var btns = document.querySelectorAll('button, [role="button"], .btn, div');
        var cap = Math.min(btns.length, 220);
        for (var i = 0; i < cap; i++) {
          var el = btns[i];
          if (!el || !isVis(el) || el.id === 'vlmAuto') continue;
          if (el.children && el.children.length > 3) continue;
          var bt = noAccent(el.textContent || '').replace(/\s+/g, ' ').trim();
          if (bt.indexOf('che do:') === 0 || bt.indexOf('che do ') === 0) return el;
        }
        return null;
      };

      var findModeMenuItem = function (requireVis, triggerEl) {
        if (targetMode !== 'tower') {
          var direct = document.querySelector('#mswMenu [data-msw="' + targetMode + '"], [data-msw="' + targetMode + '"], [data-mode="' + targetMode + '"]');
          if (direct && (!requireVis || isVis(direct))) return direct;
        } else {
          var directSpec = document.querySelectorAll('#mswMenu [data-msw], [data-msw], [data-mode]');
          for (var dt = 0; dt < directSpec.length; dt++) {
            var dEl = directSpec[dt];
            if (!dEl || dEl.id === 'mswBtn' || dEl.id === 'vlmAuto') continue;
            if (requireVis && !isVis(dEl)) continue;
            if (matchItemText(dEl.textContent || '')) return dEl;
          }
        }

        var containers = [];
        var mMenu = document.getElementById('mswMenu');
        var mSw = document.getElementById('modeSw');
        if (mMenu) containers.push(mMenu);
        if (mSw && mSw !== mMenu) containers.push(mSw);
        if (requireVis) containers.push(document.body);

        var trigRect = (triggerEl && triggerEl.getBoundingClientRect) ? triggerEl.getBoundingClientRect() : null;
        var best = null;
        var bestScore = -99999;

        for (var ci = 0; ci < containers.length; ci++) {
          var rootEl = containers[ci];
          var nodes = rootEl.querySelectorAll('button, [role="button"], [role="menuitem"], .item, li, a, div, span');
          var cap = Math.min(nodes.length, 320);
          for (var i = 0; i < cap; i++) {
            var el = nodes[i];
            if (!el || el.id === 'mswBtn' || el.id === 'vlmAuto') continue;
            if (requireVis && !isVis(el)) continue;
            if (el.closest && el.closest('#modal, #tabs, #u20bar, #chatLines, #u20lines, #logBox, #u20log')) continue;
            if (el.children && el.children.length > 3) continue;
            if (!matchItemText(el.textContent || '')) continue;

            var score = 200 - (el.textContent || '').trim().length;
            if (mMenu && mMenu.contains(el)) score += 300;
            else if (mSw && mSw.contains(el)) score += 200;
            if (el.tagName === 'BUTTON' || el.getAttribute('role') === 'button' || el.getAttribute('role') === 'menuitem') score += 40;
            if (trigRect && el.getBoundingClientRect) {
              var er = el.getBoundingClientRect();
              var dx = Math.abs(er.left - trigRect.left);
              var dy = Math.abs(er.top - trigRect.top);
              if (dx <= 140 && dy <= 340) score += 160;
              else if (rootEl === document.body) score -= 120;
            }
            if (score > bestScore) {
              bestScore = score;
              best = el;
            }
          }
          if (best && ci < 2) return best;
        }
        return best;
      };

      var verifySwitched = async function () {
        for (var vi = 0; vi < 6; vi++) {
          var domM = readDomModeFallback();
          if (targetMode === 'tower') {
            if (domM === 'tower' || isInTowerNow()) return true;
          } else if (domM) {
            if (domM === targetMode) return true;
          } else {
            var Icheck = await info();
            if (Icheck && Icheck.mode === targetMode) return true;
          }
          await sleep(150);
        }
        return false;
      };

      stealthObj().enter();
      try {
        var mBtn = findModeTriggerBtn();
        var menu = document.getElementById('mswMenu');
        var item = findModeMenuItem(true, mBtn);
        if (mBtn && (!item || (menu && menu.classList.contains('hidden')))) {
          try { mBtn.click(); } catch (eB0) {
            try { dispatchRealUiClick(mBtn); } catch (eB1) {}
          }
          await sleep(240);
          item = findModeMenuItem(true, mBtn);
          if (!item) {
            try { dispatchRealUiClick(mBtn); } catch (eB2) {}
            await sleep(240);
            item = findModeMenuItem(true, mBtn);
          }
        }
        if (!item) item = findModeMenuItem(false, mBtn);

        if (item) {
          try { item.click(); } catch (eI0) {
            try { dispatchRealUiClick(item); } catch (eI1) {}
          }
          await sleep(360);
          if (await verifySwitched()) {
            if (menu && !menu.classList.contains('hidden')) {
              try { menu.classList.add('hidden'); } catch (eM1) {}
            }
            ensureGameAutoOn(false);
            return true;
          }
          try { dispatchRealUiClick(item); } catch (eI2) {}
          await sleep(360);
          if (menu && !menu.classList.contains('hidden')) {
            try { menu.classList.add('hidden'); } catch (eM2) {}
          }
          if (await verifySwitched()) {
            ensureGameAutoOn(false);
            return true;
          }
        }

        if (targetMode !== 'tower') {
          var selects = document.querySelectorAll('select');
          for (var si = 0; si < selects.length; si++) {
            var sel = selects[si];
            if (!isVis(sel)) continue;
            var opts = sel.options || [];
            for (var oi = 0; oi < opts.length; oi++) {
              var opt = opts[oi];
              var ot = noAccent((opt.text || '') + ' ' + (opt.value || ''));
              var hit = (opt.value === targetMode);
              for (var kk = 0; !hit && kk < kws.length; kk++) {
                if (ot.indexOf(kws[kk]) >= 0) hit = true;
              }
              if (hit) {
                sel.value = opt.value;
                sel.dispatchEvent(new Event('change', { bubbles: true }));
                await sleep(280);
                if (readDomModeFallback() === targetMode) {
                  ensureGameAutoOn(false);
                  return true;
                }
              }
            }
          }
        }
      } catch (eDom) {
      } finally {
        try { var mMenuEnd = document.getElementById('mswMenu'); if (mMenuEnd) mMenuEnd.classList.add('hidden'); } catch (eMe) {}
        stealthObj().leave();
      }
      return false;
    }
    if (I.sat || (typeof A.stLastLb === 'number' && (I.lb | 0) < A.stLastLb)) {
      A.stIdleSince = 0;
    }
    if (typeof A.stLastLb === 'number' && (I.lb | 0) < A.stLastLb) A.satDropAt = now;   // vua tieu 1 Lenh Bai -> tran Sat Thu dang dien ra
    A.stLastLb = (I.lb | 0);
    // Dang danh Sat Thu (game khong luon bao I.sat, nhat la luc Lenh Bai vua ve 0) -> KHONG duoc chuyen sang Thap/Luyen Cong giua tran
    if (A.cfg.st && !I.sat && !I.dg && !I.dead && !A.boatBusy &&
        ((stFresh && A.st && A.st.noi === 'satthu') || (A.satDropAt && now - A.satDropAt < 720000 && !(A.satKillAt && A.satKillAt > A.satDropAt && now - A.satKillAt >= 12000)))) {   // giu tran Sat Thu toi 6 phut sau lan tieu Lenh Bai cuoi (boss Sat Thu danh lau)
      I.sat = true;
      if (!A.satHoldNote || now - A.satHoldNote > 300000) { A.satHoldNote = now; note('[ST] Dang danh Sat Thu -> giu nguyen, chua chuyen che do cho den khi xong tran'); }
    }
    var hasDtInfo = !!(I && I.ok && !I._fallback && I.dt);
    var dtCon = hasDtInfo && A.cfg.dt && lv >= 20 && !dtDoneByApi && !dtStalled30m &&
      (dtLenhK !== null ? dtLenhK : ((dtToday < dtMax) || ((I.ldt | 0) > 0 && ((typeof t.con !== 'number') || t.con > 0 || (A.dtZeroConStreak | 0) < 2))));
    var stOnBoat = !!((stFresh && A.st && A.st.noi === 'thuyen') || A.boatBusy || (typeof A.pldLeft === 'number' && A.pldLeft > 0 && dayGet('pldx') <= 0));
    if (stOn() && lv >= 20 && (I.lb | 0) > 0 && mode === 'quest' && !dtCon && !I.sat && !I.dg && !I.dead && !stOnBoat) {
      if (!A.stIdleSince) A.stIdleSince = now;
      else if (now - A.stIdleSince > 600000) {
        A.stIdleSince = now;
        note('[ST] Sat Thu: con ' + (I.lb | 0) + ' Lenh Bai nhung 10 phut chua thay giam (stCon=' + (typeof I.stCon === 'number' ? I.stCon : '?') + ', autoSt=' + (I.autoSt ? 1 : 0) + ') - van tiep tuc cho den khi LB = 0');
      }
    } else {
      A.stIdleSince = 0;
    }
    var stCon = stOn() && lv >= 20 && (I.lb | 0) > 0 && !stXong();

    try { installSysLogWatcher(); } catch (eSw) {}
    try { installNavLearner(); } catch (eNl) {}
    var onBoatNow = !!(stFresh && A.st.noi === 'thuyen');
    var pldSkipped = !!(A.cool.pld_skip && now < A.cool.pld_skip);
    // Phong Lang Do (Di thuyen) mo bat cu luc nao, toi da 3 chuyen/ngay. Neu server KHONG bao pldCon trong info thi tu quyet dinh:
    // cu thu len thuyen (doc "Chuyen con hom nay N/3" trong tab Nhiem vu) cho toi khi het luot -> danh dau xong ngay.
    var pldDayDone = dayGet('pldx') > 0;
    // Uu tien so "chuyen con hom nay" doc truc tiep tu tab Nhiem vu (giam dan 3/3 -> 2/3 -> ...); API chi dung khi chua doc lan nao hom nay
    var pldUiToday = (A.pldUi && A.pldUi.day === vnDay()) ? A.pldUi : null;
    var pldRawCon = !!(onBoatNow || (pldUiToday
      ? (pldUiToday.left > 0 && !pldDayDone)
      : (typeof I.pldCon === 'number'
        ? (I.pldCon > 0 || (A.cfg.pld !== false && lv >= 90 && !I._fallback && !A.pldVerified))   // API bao 0 -> van doc tab 1 lan de chac chan
        : (A.cfg.pld !== false && lv >= 90 && !pldDayDone && !I._fallback))));
    if (ready('pld_diag', 1200000)) {
      try {
        var pks = [];
        for (var pkk in I) { if (/pld|thuy|boat|phong|lang|chuyen|ship/i.test(pkk)) pks.push(pkk + '=' + String(JSON.stringify(I[pkk])).slice(0, 40)); }
        note('[PLD] Phong Lang Do: API pldCon=' + (I.pldCon === undefined ? 'KHONG CO' : I.pldCon) + ' | khoa lien quan: ' + (pks.join(', ') || 'khong') + ' | lv=' + (lv | 0) + ' | cac khoa info: ' + Object.keys(I).slice(0, 70).join(','));
      } catch (ePd) {}
    }
    if (mode === 'quest' && !dtCon && pldRawCon && !pldSkipped && !onBoatNow && !I.sat && !I.dg && !I.dead) {
      if (!A.pldIdleSince) A.pldIdleSince = now;
      else if (now - A.pldIdleSince > 45000) {
        A.cool.pld_skip = now + 10 * 60000;
        A.pldIdleSince = 0;
        note('Phong Lang Do chua mo chuyen thuyen -> tam bo qua 10p de chuyen tiep hoat dong');
      }
      // Tu bam "Len thuyen" khi con chuyen (Phong Lang Do) va Da Tau / Sat Thu da xong
      if (!A.boatBusy && now - (A.boatTryAt | 0) > 20000 && ranh() && !isUserControlling(3500) && !getActiveBossHkSlot()) {
        A.boatTryAt = now;
        A.boatBusy = true;
        try {
          var boatRes = await startBoatTrip();
          A.pldVerified = true;
          if (boatRes.ok) {
            note('Len thuyen Phong Lang Do (con ' + (boatRes.left >= 0 ? boatRes.left : '?') + ' chuyen, sau khi bam: ' + (boatRes.after >= 0 ? boatRes.after : '?') + ')');
            A.pldUi = { day: vnDay(), left: (boatRes.after >= 0 ? boatRes.after : Math.max(0, boatRes.left - 1)), t: Date.now() };
            A.pldIdleSince = 0;
            if (boatRes.left >= 0) {
              A.pldLeft = Math.max(0, boatRes.left - 1);   // chi de nho; KHONG danh dau xong o day - chi xong khi game bao het luot (chuyen con = 0)
              note('[PLD] Doc game: chuyen con ' + boatRes.left + ' | API pldCon=' + (I.pldCon === undefined ? '?' : I.pldCon) + ' | trich: ' + (boatRes.snip || ''));
            }
          } else if (boatRes.why === 'het_luot') {
            A.pldUi = { day: vnDay(), left: 0, t: Date.now() };
            A.pldHetN = (A.pldHetN | 0) + 1;
            note('[PLD] Game bao het luot (lan ' + A.pldHetN + '): ' + (boatRes.snip || ''));
            if (A.pldHetN >= 2 || typeof I.pldCon === 'number' && I.pldCon <= 0) dayAdd('pldx', 1);
            A.pldLeft = 0;
            A.cool.pld_skip = Date.now() + 30 * 60000;
            note('Phong Lang Do: het chuyen hom nay -> bo qua 30p');
          }
        } catch (eBoat) {}
        A.boatBusy = false;
      }
    } else {
      A.pldIdleSince = 0;
    }
    var pldCon = !pldSkipped && pldRawCon;
    var pbCon = A.cfg.pb && !pbXong() && !pbOver3h;
    inTowerRightNow = isInTowerNow();
    var preBuy = !forceOnlyTower && lbdtPrebuyPending(I);
    // Mua Lenh Bai Da Tau KHONG con chan nhiem vu: van lam Da Tau/Pho Ban/Sat Thu (Da Tau co 40 luot mien phi/ngay), viec mua chay song song va chi thong bao.

    // Khi info() tam mat ket noi (fallback) va dang o Che do Nhiệm Vụ / Phó Bản hoặc Dã Tẩu chưa xong:
    // TUYỆT ĐỐI không phán bừa dailyDone=true để nhảy nhầm vào Leo Tháp rồi lại nhảy ra.
    var fallbackHoldDaily = !!(I._fallback && !forceOnlyTower && (mode === 'quest' || mode === 'dg' || A.cfg.dt || A.cfg.pb));
    // Da xong het hoat dong va dang o Leo Thap: khoa o thap toi het ngay (00:00 GMT+7).
    // Khong roi thap de quet lai hoat dong nua, chi roi khi toi gio Boss Hoang Kim (xu ly o muc 3 ben duoi).
    var towerQuietCfg = !!(!forceOnlyTower && A.cfg.afterDailyEnabled && A.cfg.thap && !A.cfg.afterDailyFarm);
    var towerQuietDay = vnTradeDay();
    // KHONG khoa Thap ca ngay khi Da Tau chi dang TAM bo qua (dtStalled30m): het 15p phai quay lai lam tiep
    if (towerQuietCfg && inTowerRightNow && !fallbackHoldDaily && !dtCon && !stCon && !pldCon && !pbCon && !dtStalled30m) {
      A.towerQuietDay = towerQuietDay;
    }
    if (towerQuietCfg && inTowerRightNow && A.towerQuietDay === towerQuietDay && !I.dead && !I.sat && !I.dg) {
      dtCon = false; stCon = false; pldCon = false; pbCon = false;
    }
    var towerQuietLocked = !!(towerQuietCfg && inTowerRightNow && A.towerQuietDay === towerQuietDay && !I.dead && !I.sat && !I.dg);
    var shopPend = !forceOnlyTower && !towerQuietLocked && shopTasksPending(I);
    var dailyDone = !fallbackHoldDaily && !dtCon && !stCon && !pldCon && !pbCon && !shopPend && !preBuy;
    A.dailyDoneNow = dailyDone;
    if ((A.cfg.bossTuan || A.btForce) && A.btFightUntil && Date.now() < A.btFightUntil && !I.dead) return;   // dang danh Boss Tuan: khong chuyen che do giua tran
    var afterTowerActive = !forceOnlyTower && !!(A.cfg.afterDailyEnabled && A.cfg.thap && !A.cfg.afterDailyFarm) && dailyDone;
    var afterFarmActive = !forceOnlyTower && !!(A.cfg.afterDailyEnabled && !afterTowerActive && (A.cfg.afterDailyFarm || A.cfg.farmMap)) && dailyDone;
    var towerModeLabel = (A.cfg.thapAfterMode === 'ORBIT') ? 'Xa em ra' : 'Binh thuong';

    // 3. UU TIEN KHUNG GIO: 4 moc Boss Hoang Kim (12:00, 15:30, 19:30, 22:00)
    var activeBossSlot = getActiveBossHkSlot();
    var savedBossPrev = bossHkPrevGet();
    var effectiveMode = inTowerRightNow ? 'tower' : (inPbNow ? 'dg' : mode);
    // Boss Tuan: nut Khieu chien chi hien o che do Luyen Cong -> ve Luyen Cong roi bossTuanTick moi danh (vong sau)
    if (!activeBossSlot && btWantNow(dailyDone)) {
      if (effectiveMode !== 'farm' || inTowerRightNow || inPbNow) {
        if (I.dead || I.sat || isUserControlling(3500) || !ready('mode_bosstuan', 6000)) return;
        if (await switchMode('farm')) note('[BossTuan] Chuyen ve Luyen Cong de danh Boss Tuan');
      } else {
        ensureGameAutoOn(false);
      }
      return;
    }
    if (activeBossSlot) {
      if (!savedBossPrev) {
        var wantTowerAfter = !!(A.cfg.afterDailyEnabled && A.cfg.thap && !A.cfg.afterDailyFarm);
        var prevToSave = forceOnlyTower
          ? 'tower'
          : ((effectiveMode && effectiveMode !== 'farm')
              ? effectiveMode
              : ((I.sat || stCon) ? 'quest' : ((afterTowerActive || wantTowerAfter) ? 'tower' : '')));
        if (prevToSave) {
          bossHkPrevSet(prevToSave, activeBossSlot);
          savedBossPrev = bossHkPrevGet();
        }
      }
      if (effectiveMode !== 'farm' || inTowerRightNow || inPbNow) {
        if (I.dead || isUserControlling(3500) || !ready('mode_bosshk', 6000)) return;
        if (await switchMode('farm')) {
          note('👹 Đến giờ Boss Hoàng Kim → chuyển Luyện Công đánh Boss');
        }
      } else {
        ensureGameAutoOn(false);
      }
      return;
    } else if (savedBossPrev && savedBossPrev.m) {
      if (I.dead) return;
      var restoreTarget = forceOnlyTower ? 'tower' : savedBossPrev.m;
      if (restoreTarget === 'dg' && !pbCon) {
        restoreTarget = afterTowerActive ? 'tower' : (afterFarmActive ? 'farm' : '');
      } else if (restoreTarget === 'quest' && !fallbackHoldDaily && !dtCon && !stCon && !pldCon) {
        restoreTarget = pbCon ? 'dg' : (afterTowerActive ? 'tower' : (afterFarmActive ? 'farm' : ''));
      }
      if (!restoreTarget || restoreTarget === 'farm') {
        bossHkPrevSet(null);
      } else if (restoreTarget === 'tower' && !forceOnlyTower && !afterTowerActive && (dtCon || stCon || pldCon || pbCon)) {
        // Con hoat dong chua lam (vd Phong Lang Do, Pho Ban) -> bo moc "ve thap", de luong thuong lam not roi moi vao thap
        bossHkPrevSet(null);
      } else if (restoreTarget === 'tower') {
        if (inTowerRightNow || domMode === 'tower') {
          bossHkPrevSet(null);
          ensureGameAutoOn(false);
          return;
        }
        if (!isUserControlling(3500) && ready('mode_bosshk_restore', 6000)) {
          if (await switchMode('tower')) {
            bossHkPrevSet(null);
            note('✅ Xong khung giờ Boss Hoàng Kim → trở về Leo Tháp');
          }
        }
        return;
      } else {
        if (mode === restoreTarget) {
          bossHkPrevSet(null);
          ensureGameAutoOn(false);
          return;
        }
        if (!isUserControlling(3500) && ready('mode_bosshk_restore', 6000)) {
          if (await switchMode(restoreTarget)) {
            bossHkPrevSet(null);
            note('✅ Xong khung giờ Boss Hoàng Kim → trở về ' + (MODE_VI[restoreTarget] || restoreTarget));
          }
        }
        return;
      }
    }

    // Dang tren thuyen Phong Lang Do (khoang 4 phut/chuyen): de yen cho den khi xuong thuyen, khong doi che do
    if (onBoatNow && !I.dead) {
      ensureGameAutoOn(false);
      return;
    }

    if (fallbackHoldDaily) return;

    // 4. Bộ quét việc sót 10 phút/lần: rà soát lại Dã Tẩu, Phó Bản và KNB
    if (now - (A.lastSweep10mAt || 0) >= 10 * 60000) {
      A.lastSweep10mAt = now;
      var knbCap = A.cfg.knbMua | 0;
      if (knbCap > 0 && !A.staleState && demKnb() < Math.min(knbCap, KNB_NGAY) && !I.dg && !I.tower && !I.sat && !I.dead) {
        delete A.cool.knb;
        note('quét 10p: kiểm tra mua KNB (' + demKnb() + '/' + Math.min(knbCap, KNB_NGAY) + ')');
        await muaKnb(I);
      }
      if (!forceOnlyTower) {
        var hasMissedDt = !!(A.cfg.dt && lv >= 20 && dayGet('dtx') <= 0 && !t.du && !dtStalled30m && (dtLenhCon(I) !== null ? dtLenhCon(I) : ((t.today | 0) < (t.max | 0) || ((I.ldt | 0) > 0 && (t.con | 0) > 0))));
        var hasMissedPb = !!(A.cfg.pb && !pbXong() && !pbOver3h);
        if ((hasMissedDt || hasMissedPb) && (mode === 'tower' || mode === 'farm')) {
          note('quét 10p: phát hiện còn lượt ' + (hasMissedDt ? 'Dã Tẩu' : 'Phó Bản') + ' → ưu tiên xử lý');
        }
      }
    }

    // 5. Máy trạng thái kịch bản theo lượt hoạt động:
    //    (1) Nhiệm vụ (Dã Tẩu / Sát Thủ / Phong Lăng Độ) -> 'quest'
    //    (2) Phó Bản -> 'dg'
    //    (3) Ưu tiên hành động khi hết lượt -> 'farm' (+ Chọn map) hoặc 'tower' (Xa em ra / Bình thường)
    var justSaved = !!(A.saveGraceUntil && now < A.saveGraceUntil);

    if (forceOnlyTower && justSaved && ready('only_tower_note', 8000)) {
      var rOnly = resolveOrbitStyle();
      var styleDesc = rOnly.style ? (' · ' + (rOnly.skill || rOnly.sect || 'Tu nhan dien') + ' -> ' + (rOnly.style === 'melee' ? 'Danh gan 90' : 'Danh xa 400')) : '';
      note('Che do Chi Leo Thap (' + towerModeLabel + styleDesc + ') · Dung tu uong buff');
    } else if (afterFarmActive && justSaved && ready('after_daily_ok_note', 8000)) {
      note('Da xong hoat dong -> chuyen Luyen Cong' + (A.cfg.farmMap ? (' (' + A.cfg.farmMap + ')') : ''));
    } else if (afterTowerActive && justSaved && ready('after_daily_ok_note', 8000)) {
      note('Da xong hoat dong -> chuyen Leo Thap (' + towerModeLabel + ')');
    } else if (!forceOnlyTower && A.cfg.afterDailyEnabled && !dailyDone && justSaved && ready('after_daily_wait_note', 8000)) {
      var pend = [];
      if (dtCon) pend.push('Da Tau (lenh ' + (I.ldt | 0) + ', ' + dtToday + '/' + dtMax + ')');
      if (stCon) pend.push('Sat Thu (' + (I.lb | 0) + ')');
      if (pldCon) pend.push('Phong Lang Do');
      if (pbCon) pend.push('Pho Ban');
      note('Thu tu hoat dong con lai: ' + pend.join(' -> '));
    }

    // Thu tu: Neu Chi Leo Thap -> 'tower'.
    // Nguoc lai: (1) Da Tau -> (2) Pho Ban -> (3) Phong Lang Do -> (4) Sat Thu; roi  -> (3) Luyen Cong hoac Leo Thap
    // CHI Leo Thap = chi Thap, bo qua MOI hoat dong (ke ca Sat Thu; Tro thu cua game cung bi tat o troThu()).
    // Bo tich thi moi lam hoat dong roi vao Thap theo "sau hoat dong".
    var onlyTowerSt = false;
    var want = forceOnlyTower
      ? 'tower'
      : (dtCon
          ? 'quest'
          : (pbCon
              ? 'dg'
              : ((pldCon || stCon)
              ? 'quest'
              : (afterFarmActive
                  ? 'farm'
                  : (afterTowerActive ? 'tower' : null)))));
    var prev = prevGet();

    if ((preBuy || shopPend) && !want && !forceOnlyTower) {
      if ((mode === 'quest' || mode === 'dg' || mode === 'tower' || inTowerRightNow) &&
          !I.sat && !I.dg && !I.dead && !isUserControlling(3500) && ranh() && ready('hold_farm', 10000)) {
        if (await switchMode('farm')) {
          note('Con viec mua/doi (' + (preBuy ? 'Lenh Bai Da Tau' : 'shop') + ') -> ve Luyen Cong lam xong truoc');
        }
      }
      return;
    }

    // Game khong cho vao Thap (vd acc cap thap): da thu 3 lan ma du lieu game van khong o Thap -> tam o Luyen Cong 30p
    if (inTowerRightNow || I.mode === 'tower') A.towerTries = [];
    if (want === 'tower' && !forceOnlyTower && A.towerBlockUntil && now < A.towerBlockUntil) {
      if (I.dead || I.sat || I.dg) return;
      if (I.mode !== 'farm' || (domMode && domMode !== 'farm')) {
        if (!isUserControlling(3500) && ready('mode_farm_tblock', 15000) && await switchMode('farm')) note('[Thap] Dang tam khong vao Thap -> o Luyen Cong');
      } else {
        ensureGameAutoOn(false);
      }
      return;
    }
    if (want === 'tower' && (inTowerRightNow || mode === 'tower')) {
      towerLockSet(true);
    } else {
      towerLockSet(false);
    }

    if (want === 'tower') {
      if (I.dead || I.sat || I.dg) return;
      if (!justSaved && isUserControlling(3500)) return;
      var domModeTower = readDomModeFallback();
      if (inTowerRightNow || domModeTower === 'tower') {
        ensureGameAutoOn(false);
        logTowerCombatProfileOnce();
      } else {
        if (!justSaved && (!ranh() || !ready('mode_tower', 4500))) return;
        A.cool.mode_tower = Date.now() + 4500;
        if (await switchMode('tower')) {
          note((forceOnlyTower ? 'Chi Leo Thap: ' : 'Xong hoat dong -> ') + 'Chuyen Leo Thap (' + towerModeLabel + ')');
          logTowerCombatProfileOnce();
          A.towerTries = (A.towerTries || []).filter(function (tt) { return now - tt < 300000; });
          A.towerTries.push(now);
          if (!forceOnlyTower && A.towerTries.length >= 3) {
            A.towerTries = [];
            A.towerBlockUntil = now + 30 * 60000;
            note('[Thap] Da chuyen Leo Thap 3 lan trong 5p nhung du lieu game van la "' + (I.mode || '?') + '" (cap ' + (I.lvl | 0) + ', co the chua du cap / Thap chua mo) -> tam o Luyen Cong 30p');
          }
        }
      }
    } else if (want && (mode !== want || (domMode && domMode !== want))) {
      var inRealDg = !!(I.dg || (stFresh && A.st.noi === 'phoban'));
      if (I.dead || I.sat || (inRealDg && want !== 'dg')) return;
      var okTiming = justSaved || ((want === 'farm' ? !isUserControlling(3500) : ranh()) && ready('mode_' + want, 3500));
      if (!okTiming) return;
      var savedPrev = prev || mode;
      if (await switchMode(want)) {
        if (!prev && !afterFarmActive && !afterTowerActive) prevSet(savedPrev);
        A.pbOut = 0;
        A.cool['mode_' + want] = Date.now() + 3500;
        if (want === 'dg' && !A.pbStartedAt) A.pbStartedAt = now;
        if (want === 'farm' && afterFarmActive) {
          note('Chuyen Che do: Luyen Cong (xong Da Tau, Pho Ban)');
          if (A.cfg.farmMap) {
            await sleep(420);
            await selectTrainingMap(I, A.cfg.farmMap);
          }
        } else {
          note(want === 'dg'
            ? 'Chuyen Pho Ban (con luot)'
            : ('Chuyen Nhiem Vu (' + (onlyTowerSt ? 'Sat Thu' : (dtCon ? ('Da Tau ' + dtToday + '/' + dtMax) : (stCon ? 'Sat Thu' : 'Phong Lang Do'))) + ')'));
        }
      }
    } else if (want && mode === want) {
      ensureGameAutoOn(false);
      if (afterFarmActive && mode === 'farm' && A.cfg.farmMap && !I.dg && !I.tower && !I.sat && !I.dead) {
        if (!isAlreadyOnTrainingMap(I, A.cfg.farmMap)) {
          await selectTrainingMap(I, A.cfg.farmMap);
        }
      }
    } else if (!want && prev && MODE_VI[prev] && mode !== prev && (mode === 'quest' || mode === 'dg' || mode === 'tower')) {
      if (I.dg || I.sat || !ranh() || !ready('mode_restore', 8000)) return;
      if (await switchMode(prev)) {
        prevSet(null);
        note('hoàn tất tự động: trở về trạng thái ban đầu (' + MODE_VI[prev] + ')');
      }
    } else if (!want && prev && mode === prev) {
      prevSet(null);
    }
  }
  // Muc tieu mua Lenh Bai Da Tau o Ky Tran Cac moi ngay: 100 (hoac toi da game cho neu < 100)
  function ldtKtcTarget(I) {
    var mx = (I && (I.ldtMax | 0) > 0) ? (I.ldtMax | 0) : 100;
    return Math.min(100, mx);
  }

  // Phai mua xong Lenh Bai Da Tau (KTC 100 + shop Bang 10) roi moi duoc lam nhiem vu / pho ban.
  // Co han 20 phut/ngay de khong ket neu thieu tien hoac shop loi.
  function lbdtPrebuyPending(I) {
    try {
      if (A.cfg.thapNeDon || !A.cfg.dt) return false;
      if (!I || (I.lvl | 0) < 20) return false;
      var day = vnDay();
      if (!A.preBuyHold || A.preBuyHold.day !== day) A.preBuyHold = { day: day, since: 0, gaveUp: false };
      var H = A.preBuyHold;
      if (H.gaveUp) return false;
      if (I._fallback) return false;
      var pend = [];
      if (A.staleState) {
        pend.push('cho tai lai tab');
      } else {
        if (A.cfg.ldtMua && dayGet('ldtMuaDone') < 1 && (I.ldtMua | 0) < ldtKtcTarget(I)) pend.push('KTC ' + (I.ldtMua | 0) + '/' + ldtKtcTarget(I));
        if (A.cfg.bangLbdt && dayGet('bangLbdt') < 1) pend.push('Bang 10');
      }
      if (!pend.length) { H.since = 0; return false; }
      var now = Date.now();
      if (!H.since) H.since = now;
      if (now - H.since > 8 * 60000) 
      if (now - H.since > 20 * 60000) {
        H.gaveUp = true;
        note('Mua Lenh Bai Da Tau chua xong sau 20p (' + pend.join(', ') + ') -> bo qua (co the thieu tien), khong cho nua');
        return false;
      }
      return false;   // khong chan hoat dong khac: mua that bai da duoc bao vao Thong bao va bo qua
    } catch (ePb) { return false; }
  }

  // Viec mua/doi trong ngay (Khan, Bang Hoi, The Giao Dich, KNB o Ky Tran Cac, Su Kien) phai XONG HET
  // roi moi duoc vao Leo Thap / farm sau hoat dong. Co han 30 phut/ngay de khong ket neu 1 viec khong lam duoc.
  function shopTasksPending(I) {
    try {
      var day = vnDay();
      if (!A.shopHold || A.shopHold.day !== day) {
        // Luu qua lan tai lai tab: truoc day tab bi tu tai lai thi dong ho 30p bi dat lai -> ket o Luyen Cong mai
        var sSince = 0, sGave = false;
        try { sSince = parseInt(localStorage.getItem('vlm_auto_shopSince') || '0', 10) || 0; sGave = localStorage.getItem('vlm_auto_shopGave') === '1'; } catch (eLs) {}
        A.shopHold = { day: day, since: sSince, gaveUp: sGave };
      }
      var H = A.shopHold;
      if (H.gaveUp) return false;
      var rep = buildDailyChecklistReport(I);
      var pend = [];
      for (var i = 0; i < rep.todo.length; i++) {
        var nm = rep.todo[i];
        if (!/^(Khan|TheGD|KNB|SuKien|Bang)/.test(nm)) continue;
        // The Giao Dich da thu 2 lan ma chua mua duoc (thieu KNB khoa / khong thay nut) -> khong chan Leo Thap (log 22:25-22:27: ket o Nhiem Vu)
        if (nm === 'TheGD' && A.theGdTry && A.theGdTry.d === vnTradeDay() && A.theGdTry.n >= 2) continue;
        // PC (log 08/12: 'Cho xong viec mua/doi (Khan)' giu 20 phut): Khan thu 2 lan chua xong -> khong giu Leo Thap
        if (nm === 'Khan' && isPcUi() && A.khanTry && A.khanTry.d === vnTradeDay() && A.khanTry.n >= 2) continue;
        if (nm === 'KNB') {
          // Khong du luong de doi du 1 KNB thi coi nhu khong the lam -> khong chan thap
          var vi = viKnb(I);
          if (knbGhiLoi || (vi !== null && vi - sanKnb() < KNB_GIA)) continue;
        }
        pend.push(nm);
      }
      if (!pend.length) { H.since = 0; try { localStorage.removeItem('vlm_auto_shopSince'); } catch (eR) {} return false; }
      var now = Date.now();
      if (!H.since) { H.since = now; try { localStorage.setItem('vlm_auto_shopSince', String(now)); } catch (eS1) {} }
      if (now - H.since > 20 * 60000) {
        H.gaveUp = true;
        try { localStorage.setItem('vlm_auto_shopGave', '1'); } catch (eS2) {}
        note('Viec mua/doi chua xong sau 20p (' + pend.join(', ') + ') -> bo qua, cho phep vao Leo Thap');
        return false;
      }
      if (ready('shop_hold_note', 60000)) note('Cho xong viec mua/doi (' + pend.join(', ') + ') roi moi vao Leo Thap');
      return true;
    } catch (eSp) { return false; }
  }

  function syncDailyDoneFlags(I) {
    if (!I) return;
    if (A.staleState) return;
    try {
      if (I.khan === true) dayAdd('khanDone', 1);
      if ((I.ldtMax | 0) > 0 && (I.ldtMua | 0) >= (I.ldtMax | 0)) dayAdd('ldtMuaDone', 1);
      var knbCap = A.cfg.knbMua | 0;
      if (knbCap > 0) {
        var knbDoneNow = demKnb() >= Math.min(knbCap, KNB_NGAY) || (typeof I.knbCon === 'number' && isFinite(I.knbCon) && I.knbCon <= 0);
        if (knbDoneNow) dayAdd('knbDone', 1);
      }
      var lbCap = A.cfg.lbMua | 0;
      if (stOn() && lbCap > 0) {
        var lbDoneNow = dayGet('lb') >= lbCap || ((I.lbMax | 0) > 0 && (I.lbMua | 0) >= (I.lbMax | 0));
        if (lbDoneNow) dayAdd('lbDone', 1);
      }
      if (A.cfg.pb && !pbXong()) {
        var pbHetNow = (typeof I.pbCon === 'number' && I.pbCon <= 0) ||
          (typeof I.dgCon === 'number' && I.dgCon <= 0) ||
          (typeof I.dgLeft === 'number' && I.dgLeft <= 0) ||
          (I.pb && typeof I.pb.con === 'number' && I.pb.con <= 0);
        if (pbHetNow) dayAdd('pbx', 1);
      }
    } catch (eSync) {}
  }

  function buildDailyChecklistReport(I) {
    var todo = [];
    var acts = [];
    var done = [];
    var lv = (I && (I.lvl | 0) > 0) ? (I.lvl | 0) : 100;

    if (A.cfg.qua) {
      var q = (I && I.qua) || {};
      if (q.login || q.lvms) todo.push('Qua');
      else done.push('Qua');
    }
    if (A.cfg.khan) {
      if (dayGet('khanDone') > 0 || (I && I.khan)) done.push('Khan');
      else todo.push('Khan');
    }
    if (A.cfg.ldtMua && lv >= 20) {
      var remLdt = Math.max(0, ((I && I.ldtMax) | 0) - ((I && I.ldtMua) | 0));
      if (dayGet('ldtMuaDone') > 0 || ((I && (I.ldtMax | 0) > 0) && remLdt <= 0)) done.push('LBDT-KTC');
      else if (!A.cfg.dt || need(I) > 0) todo.push('LBDT-KTC');
    }
    if (A.cfg.bangLbdt || A.cfg.bangPd || A.cfg.bangCh || A.cfg.bangChKnb) {
      var bangPend = [];
      if (A.cfg.bangCh && dayGet('bangCh') < 1) bangPend.push('CH');
      if (A.cfg.bangChKnb && dayGet('bangChKnb') < 1) bangPend.push('CHK');
      if (A.cfg.bangLbdt && dayGet('bangLbdt') < 1) bangPend.push('LB');
      if (A.cfg.bangPd && dayGet('bangPd') < 1) bangPend.push('PD');
      if (bangPend.length > 0) todo.push('Bang(' + bangPend.join('+') + ')');
      else done.push('BangHoi');
    }
    if (A.cfg.theGiaoDich) {
      if (dayGet('theGd') >= 1) done.push('TheGD');
      else todo.push('TheGD');
    }
    if ((A.cfg.knbMua | 0) > 0 && lv >= 20) {
      if (dayGet('knbDone') > 0) done.push('KNB');
      else todo.push('KNB');
    }
    if (A.cfg.doiNguyenLieu && A.cfg.doiNguyenLieu.length > 0) {
      if (dayGet('evAllDone') > 0) done.push('SuKien');
      else todo.push('SuKien');
    }
    if (stOn() && (A.cfg.lbMua | 0) > 0 && lv >= 20) {
      if (dayGet('lbDone') > 0) done.push('LB-ST');
      else todo.push('LB-ST');
    }

    if (A.cfg.dt && lv >= 20) {
      var t = (I && I.dt) || {};
      var dtMax = (t.max | 0) > 0 ? (t.max | 0) : 200;
      var dtCon = !!(I && I.ok && I.dt) && dayGet('dtx') <= 0 && !t.du && (dtLenhCon(I) !== null ? dtLenhCon(I) : ((t.today | 0) < dtMax || (((I.ldt | 0) > 0) && ((t.con | 0) > 0))));
      if (dtCon) acts.push('DaTau(' + (t.today | 0) + '/' + dtMax + ', lenh ' + (I.ldt | 0) + ')');
      else if (dayGet('dtx') > 0 || (I && I.ok && I.dt)) done.push('DaTau');
    }
    if (A.cfg.pb) {
      if (pbXong()) done.push('PhoBan');
      else acts.push('PhoBan');
    }

    var sig = todo.join(',') + '|' + acts.join(',') + '|' + done.join(',');
    return { todo: todo, acts: acts, done: done, sig: sig };
  }

  function logDailyChecklist(I, force) {
    try {
      var rep = buildDailyChecklistReport(I);
      if (!force && rep.sig === A._lastDailyScanSig) return;
      if (!force && !ready('daily_scan_log', 12000)) return;
      A._lastDailyScanSig = rep.sig;
      var parts = [];
      if (rep.todo.length) parts.push('Viec ngay: ' + rep.todo.join(', '));
      if (rep.acts.length) parts.push('HD con: ' + rep.acts.join(' -> '));
      if (rep.done.length) parts.push('Da xong (bo qua): ' + rep.done.join(', '));
      if (parts.length) note('[Quet ngay] ' + parts.join(' | '));
    } catch (eLog) {}
  }

  // =========================================================================
  // GUI THU VE ACC CHINH + TO DOI (moi them)
  // Nhan dien nut/o bang CHU hien thi (khong dung id) -> moi buoc deu ghi nhat ky de de chinh.
  // =========================================================================
  function uiNorm(s) {
    return noAccent(String(s || '')).replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  }
  function uiModalEl() {
    var md = document.getElementById('modal');
    return (md && !md.classList.contains('hidden')) ? md : null;
  }
  function uiModalRoot() {
    var md = uiModalEl();
    return md ? (document.getElementById('mBody') || md) : null;
  }
  function uiClick(el) {
    if (!el) return;
    try {
      if (typeof dispatchRealUiClick === 'function') { dispatchRealUiClick(el); return; }
    } catch (e0) {}
    try { el.click(); } catch (e1) {}
  }
  async function uiWait(fn, ms, step) {
    var end = Date.now() + (ms || 2500);
    while (Date.now() < end) {
      var r = null;
      try { r = fn(); } catch (e) {}
      if (r) return r;
      await sleep(step || 100);
    }
    try { return fn(); } catch (e2) { return null; }
  }
  // Tim phan tu bam duoc co nhan CHINH XAC (uu tien) hoac bat dau bang mot trong names
  function uiFindBtn(root, names, opts) {
    opts = opts || {};
    var list = (root || document).querySelectorAll('button, [role="button"], a, .btn, [onclick], [data-open], [data-tab], li, label');
    var md = document.getElementById('modal');
    var best = null;
    for (var i = 0; i < list.length && i < 1200; i++) {
      var el = list[i];
      if (!isVis(el) || el.disabled) continue;
      if (opts.skipInModal && md && md.contains(el)) continue;
      var t = uiNorm((el.textContent || '') + ' ' + (el.getAttribute('title') || '') + ' ' + (el.getAttribute('aria-label') || '') + ' ' + (el.getAttribute('data-tip') || ''));
      if (!t || t.length > (opts.maxLen || 30)) continue;
      for (var j = 0; j < names.length; j++) {
        var n = names[j];
        if (t === n) return el;
        if (!best && (opts.loose ? t.indexOf(n) >= 0 : t.indexOf(n) === 0)) best = el;
      }
    }
    return best;
  }
  // Tim 'dong' bat ky (div/span...) co chu bat dau bang name va khong dai hon nhieu (vd hang "Lo Hoang Kim" trong bang Lo ren)
  function uiFindRow(root, name, extra) {
    var list = (root || document).querySelectorAll('div, span, p, li, a, button, label');
    var best = null, bl = 1e9, md = document.getElementById('modal');
    for (var i = 0; i < list.length && i < 4000; i++) {
      var el = list[i];
      if (!isVis(el)) continue;
      var t = uiNorm(el.textContent || '');
      if (t.indexOf(name) !== 0 || t.length > name.length + (extra || 6)) continue;
      if (t.length < bl) { best = el; bl = t.length; }
    }
    return best;
  }
  function uiRowsDump(root, max) {
    var out = [];
    try {
      var list = (root || document).querySelectorAll('div, span, p, li');
      for (var i = 0; i < list.length && out.length < (max || 30); i++) {
        if (!isVis(list[i]) || list[i].children.length > 3) continue;
        var t = uiNorm(list[i].textContent || '');
        if (t && t.length <= 26 && out.indexOf(t) < 0) out.push(t);
      }
    } catch (e) {}
    return out.join(' | ');
  }
  function uiLabelsDump(root, max) {
    var out = [];
    try {
      var list = (root || document).querySelectorAll('button, [role="button"], a, .btn, [onclick]');
      for (var i = 0; i < list.length && out.length < (max || 30); i++) {
        if (!isVis(list[i])) continue;
        var t = uiNorm(list[i].textContent || '');
        if (t && t.length <= 24 && out.indexOf(t) < 0) out.push(t);
      }
    } catch (e) {}
    return out.join(' | ');
  }
  // Bam nut tren thanh menu duoi (Hanh trang, Lo ren, To doi, He thong, Nhan vat). Bang mo ra co the la modal HOAC bang ben duoi.
  var UI_NAV_DATA_N = { 'lo ren': 'lr', 'bang hoi': 'bang' };
  // PC (log 08/12 08:33): thanh icon duoi button.vn-n21 co data-n: nv=Nhan vat, dc=Hanh trang, kn=Ky nang, lr=Lo ren, nvu=Nhiem vu,
  // hh=Hao huu, doi=To doi, bang=Bang hoi, ht=He thong. CHI dung khi dang o giao dien PC (isPcUi) -> mobile giu nguyen.
  var UI_NAV_DATA_N_PC = { 'nhan vat': 'nv', 'hanh trang': 'dc', 'vo cong': 'kn', 'ky nang': 'kn', 'lo ren': 'lr', 'nhiem vu': 'nvu', 'to doi': 'doi', 'bang hoi': 'bang', 'he thong': 'ht' };
  function isPcUi() {
    var nowP = Date.now();
    if (A.pcUiAt && nowP - A.pcUiAt < 15000) return !!A.pcUi;   // nho 15s, tranh quet DOM lien tuc
    var r = false;
    try { var v = document.querySelectorAll('button.vn-n21'), n = 0; for (var i = 0; i < v.length && n < 5; i++) if (isVis(v[i])) n++; r = n >= 5; } catch (e) { r = false; }
    A.pcUi = r; A.pcUiAt = nowP;
    return r;
  }
  function pcNavIcon(name) {
    try {
      var dn = UI_NAV_DATA_N_PC[name]; if (!dn) return null;
      var e = document.querySelector('button.vn-n21[data-n="' + dn + '"]');
      return (e && isVis(e)) ? e : null;
    } catch (x) { return null; }
  }
  var UI_NAV_ORDER = ['nhan vat', 'hanh trang', 'vo cong', 'lo ren', 'nhiem vu', 'to doi', 'bang hoi', 'he thong'];
  var UI_NAV_DATA_T = { 'lo ren': 'forge', 'hanh trang': 'inv', 'nhan vat': 'char', 'vo cong': 'skill', 'nhiem vu': 'quest' };
  // ===== HOC ICON THANH DUOI TU CU BAM CUA NGUOI CHOI (PC: icon khong chu, data-n khac nhau) =====
  // Nguoi choi bam 1 icon o nua duoi man hinh -> 0.9s sau xem bang nao vua hien (theo chu dac trung) -> nho chu ky icon do.
  var NAV_SIGS = [
    ['bang hoi', ['cong hien', 'cua hang']],
    ['hanh trang', ['mo rong', 'moi nhat']],
    ['nhan vat', ['tiem nang']],
    ['to doi', ['moi vao doi', 'roi doi', 'tao doi', 'doi truong']],
    ['nhiem vu', ['da tau', 'pho ban']],
    ['lo ren', ['lo hoang kim']]
  ];
  function navLearnGet() {
    if (A.navLearn) return A.navLearn;
    try { A.navLearn = JSON.parse(localStorage.getItem('vlm_nav_learn') || '{}') || {}; } catch (e) { A.navLearn = {}; }
    return A.navLearn;
  }
  function navSigOf(el) {
    try {
      var b = el.closest ? (el.closest('button, [data-n], [data-t], [onclick], [role="button"], a, li') || el) : el;
      var im = b.querySelector ? b.querySelector('img') : null;
      var src = im ? String(im.getAttribute('src') || '').split('?')[0].split('/').slice(-2).join('/') : '';
      var bg = '';
      try { var m = /url\(["']?([^"')]+)/.exec(String(b.getAttribute('style') || '') + ' ' + (window.getComputedStyle(b).backgroundImage || '')); if (m) bg = m[1].split('?')[0].split('/').slice(-2).join('/'); } catch (eBg) {}
      return { dn: b.getAttribute('data-n') || '', dt: b.getAttribute('data-t') || '', id: b.id || '', tip: b.getAttribute('data-tip') || b.getAttribute('title') || '', src: src, bg: bg, cls: String(b.className || '').split(/\s+/).slice(0, 2).join('.') };
    } catch (e) { return null; }
  }
  function navFindBySig(sg) {
    if (!sg) return null;
    try {
      var q = null;
      if (sg.id) q = document.getElementById(sg.id);
      if (!q && sg.dn) q = document.querySelector('[data-n="' + sg.dn + '"]');
      if (!q && sg.dt) q = document.querySelector('[data-t="' + sg.dt + '"]');
      if (!q && sg.src) { var ims = document.querySelectorAll('img'); for (var i = 0; i < ims.length; i++) { if (String(ims[i].getAttribute('src') || '').split('?')[0].indexOf(sg.src) >= 0) { q = ims[i].closest('button, [data-n], [onclick], [role="button"], a, li') || ims[i]; break; } } }
      if (!q && sg.bg) { var all = document.querySelectorAll(sg.cls ? '.' + sg.cls.split('.')[0] : 'button'); for (var j = 0; j < all.length && j < 400; j++) { var st = String(all[j].getAttribute('style') || '') + ' ' + (window.getComputedStyle(all[j]).backgroundImage || ''); if (st.indexOf(sg.bg) >= 0) { q = all[j]; break; } } }
      return (q && isVis(q)) ? q : null;
    } catch (e) { return null; }
  }
  function installNavLearner() {
    if (window.__vlmNavLearn) return;
    if (!isPcUi()) return;   // CHI PC: tren mobile moi lan cham nua duoi doc chu ca trang (innerText) -> giat khung hinh (user 08/12 09:29)
    window.__vlmNavLearn = true;
    var openedNow = function () {
      var t = '';
      try { var md = document.getElementById('modal'); if (md && !md.classList.contains('hidden')) t += ' ' + md.textContent; } catch (e0) {}
      try { var ds = document.querySelectorAll('[role="dialog"], .win, .window, .panel, .popup, .dlg'); for (var i = 0; i < ds.length && i < 30; i++) if (isVis(ds[i])) t += ' ' + ds[i].textContent; } catch (e1) {}
      if (t.length < 20) { try { t = String(document.body.innerText || '').slice(0, 20000); } catch (e2) {} }
      return uiNorm(t);
    };
    document.addEventListener('click', function (ev) {
      try {
        if (!ev.isTrusted) return;   // chi hoc tu cu bam THAT cua nguoi choi
        var y = ev.clientY | 0;
        if (y < window.innerHeight * 0.6) return;   // chi icon o nua duoi
        var tgt = ev.target;
        if (tgt && tgt.closest && tgt.closest('#chatLines, #u20lines, #logBox, #u20log, input, textarea')) return;
        var sg = navSigOf(tgt);
        if (!sg) return;
        var before = openedNow();
        setTimeout(function () {
          try {
            var after = openedNow();
            for (var k = 0; k < NAV_SIGS.length; k++) {
              var nm = NAV_SIGS[k][0], kws = NAV_SIGS[k][1], hit = 0, newHit = 0;
              for (var w = 0; w < kws.length; w++) { if (after.indexOf(kws[w]) >= 0) { hit++; if (before.indexOf(kws[w]) < 0) newHit++; } }
              if (hit >= Math.min(2, kws.length) && newHit >= 1) {
                var L = navLearnGet();
                var old = JSON.stringify(L[nm] || {});
                L[nm] = sg;
                try { localStorage.setItem('vlm_nav_learn', JSON.stringify(L)); } catch (eS) {}
                if (old !== JSON.stringify(sg)) note('[Nav] Da hoc icon "' + nm + '" tu cu bam cua ban (' + (sg.dn ? 'data-n=' + sg.dn : (sg.src || sg.bg || sg.cls)) + ') -> tu nay auto bam dung icon nay');
                break;
              }
            }
          } catch (eL) {}
        }, 900);
      } catch (eC) {}
    }, true);
  }
  // Anh icon cua 1 phan tu (img src / anh nen, ke ca phan tu con) -> khoa ngan (2 doan cuoi duong dan)
  function navImgKeys(el) {
    var out = [];
    try {
      var nodes = [el].concat(Array.prototype.slice.call(el.querySelectorAll ? el.querySelectorAll('*') : []).slice(0, 12));
      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i], src = '';
        if (n.tagName === 'IMG') src = n.getAttribute('src') || '';
        if (!src) { var m = /url\(["']?([^"')]+)/.exec(String(n.getAttribute && n.getAttribute('style') || '') + ' ' + (window.getComputedStyle ? window.getComputedStyle(n).backgroundImage : '')); if (m) src = m[1]; }
        if (src && !/^data:/.test(src)) { var k = src.split('?')[0].split('#')[0].split('/').slice(-2).join('/'); if (k && out.indexOf(k) < 0) out.push(k); }
      }
    } catch (e) {}
    return out;
  }
  // PC: thanh tab kieu dien thoai (#tabs, co chu + anh icon) van nam AN trong trang. Lay ANH icon cua tab do roi tim icon
  // dang HIEN tren man hinh PC co CUNG anh -> nhan dien bang hinh anh, khong can nguoi choi bam day.
  function navFindByMobileIcon(name) {
    if (!isPcUi()) return null;   // CHI PC (mobile giu nhu ban da test ok)
    try {
      var dt = UI_NAV_DATA_T[name] || '', tb = document.querySelectorAll('#tabs button, nav#tabs button, [data-t]'), keys = [];
      for (var i = 0; i < tb.length; i++) {
        var b = tb[i], th = uiNorm(b.textContent || '');
        if ((dt && b.getAttribute('data-t') === dt) || (th && th.length < 24 && (th === name || th.indexOf(name) === 0))) { keys = navImgKeys(b); if (keys.length) break; }
      }
      if (!keys.length) return null;
      var all = document.querySelectorAll('img, button, [style*="url("], i, span, div');
      for (var j = 0; j < all.length && j < 6000; j++) {
        var e = all[j];
        if (e.closest && e.closest('#tabs, nav#tabs')) continue;
        if (!isVis(e)) continue;
        var ek = navImgKeys(e.tagName === 'IMG' ? e : { tagName: '', getAttribute: function (a) { return e.getAttribute(a); }, querySelectorAll: null });
        if (e.tagName !== 'IMG') { try { var mm = /url\(["']?([^"')]+)/.exec(String(e.getAttribute('style') || '') + ' ' + window.getComputedStyle(e).backgroundImage); ek = mm ? [mm[1].split('?')[0].split('/').slice(-2).join('/')] : []; } catch (eB) { ek = []; } }
        for (var q = 0; q < ek.length; q++) {
          if (keys.indexOf(ek[q]) >= 0) {
            var btn = e.closest ? (e.closest('button, [data-n], [onclick], [role="button"], a, li') || e) : e;
            if (ready('nav_img_' + name, 1800000)) note('[Nav] Nhan dien icon "' + name + '" bang ANH giong ban dien thoai (' + ek[q] + ')');
            return btn;
          }
        }
      }
    } catch (e2) {}
    return null;
  }
  function uiFindNavIcon(name) {
    // PC: icon thanh duoi theo data-n (truoc moi cach khac; truoc day bam nham tab dien thoai AN -> khong mo duoc bang)
    if (isPcUi()) { var pcI = pcNavIcon(name); if (pcI) return pcI; }
    try { installNavLearner(); var lrn = navFindBySig(navLearnGet()[name]); if (lrn) return lrn; } catch (eLn) {}
    // Giao dien dien thoai (body.mob): thanh duoi la nav#tabs > button[data-t] co chu
    try {
      var tb = document.querySelectorAll('#tabs button, nav#tabs button');
      var dt = UI_NAV_DATA_T[name] || '';
      for (var k = 0; k < tb.length; k++) {
        var b0 = tb[k];
        if (!isVis(b0)) continue;
        if (dt && b0.getAttribute('data-t') === dt) return b0;
        var tt = uiNorm(b0.textContent || '');
        if (tt === name || tt.indexOf(name) === 0) return b0;
      }
    } catch (eT) {}
    try { var byImg = navFindByMobileIcon(name); if (byImg) return byImg; } catch (eBi) {}
    try {
      var tbH = document.querySelectorAll('#tabs button, nav#tabs button, [data-t]');
      var dtH = UI_NAV_DATA_T[name] || '';
      for (var kh = 0; kh < tbH.length; kh++) {
        var bh = tbH[kh];
        if (isVis(bh) || bh.disabled) continue;   // da xet o tren
        if (dtH && bh.getAttribute('data-t') === dtH) { A.navHiddenUsed = name; return bh; }
        var th = uiNorm(bh.textContent || '');
        if (th && (th === name || th.indexOf(name) === 0) && th.length < 24) { A.navHiddenUsed = name; return bh; }
      }
    } catch (eTH) {}
    var list = document.querySelectorAll('button.vn-n21, .vn-n21[data-n]');
    var dn = UI_NAV_DATA_N[name] || '';
    var byTip = null, vis = [];
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (!isVis(el)) continue;
      vis.push(el);
      if (dn && el.getAttribute('data-n') === dn) return el;
      var tip = uiNorm((el.getAttribute('data-tip') || '') + ' ' + (el.getAttribute('title') || '') + ' ' + (el.getAttribute('aria-label') || ''));
      if (!byTip && tip && tip.indexOf(name) === 0) byTip = el;
    }
    if (byTip) return byTip;
    // PC (man hinh ngang): thanh icon duoi KHONG co chu -> nhan theo THU TU giong ban dien thoai
    // Nhan vat, Hanh trang, Vo cong, Lo ren, Nhiem vu, To doi, Bang hoi, He thong
    var oi = UI_NAV_ORDER.indexOf(name);
    if (oi < 0 || vis.length < 8) return null;
    vis.sort(function (a, b) { return a.getBoundingClientRect().left - b.getBoundingClientRect().left; });
    var off = 0;
    for (var j = 0; j < vis.length; j++) { if (vis[j].getAttribute('data-n') === 'lr') { off = j - UI_NAV_ORDER.indexOf('lo ren'); break; } }
    var pick = vis[oi + off] || null;
    if (pick && ready('nav_order_' + name, 1800000)) note('[Nav] Khong co chu tren icon -> chon icon thu ' + (oi + off + 1) + '/' + vis.length + ' cho "' + name + '" (data-n=' + (pick.getAttribute('data-n') || '?') + ')');
    return pick;
  }
  function uiNavBarDiag() {
    try {
      var nv = document.querySelectorAll('.vn-n21'), ns = [];
      for (var i = 0; i < nv.length && ns.length < 14; i++) {
        if (isVis(nv[i])) ns.push((nv[i].getAttribute('data-n') || '?') + ':' + uiNorm(nv[i].getAttribute('data-tip') || '').slice(0, 12));
      }
      var tb = document.querySelectorAll('#tabs button, [data-t]'), ts = [];
      for (var k = 0; k < tb.length && ts.length < 12; k++) ts.push((tb[k].getAttribute('data-t') || '?') + ':' + uiNorm(tb[k].textContent || '').slice(0, 10) + (isVis(tb[k]) ? '' : '(an)'));
      var bar = document.getElementById('u20bar');
      return 'vn-n21=[' + ns.join(', ') + '] tabs=[' + ts.join(', ') + '] u20bar=' + (bar ? bar.children.length : 'khong') + ' rong=' + window.innerWidth + 'x' + window.innerHeight;
    } catch (e) { return 'loi ' + e; }
  }
  function forgeDiag() {
    var out = [];
    try {
      var ic = uiFindNavIcon('lo ren');
      out.push('nutLoRen=' + (ic ? ('co(' + (ic.getAttribute('data-n') || '') + ')') : 'khong'));
      var f = document.getElementById('t-forge');
      out.push('t-forge=' + (f ? (isVis(f) ? 'hien' : 'an') : 'khong co'));
      var tl = document.querySelector('button.lrtile[data-fg="ht"]');
      out.push('oLoHK=' + (tl ? (isVis(tl) ? 'hien' : 'an') : 'khong co'));
      var nv = document.querySelectorAll('.vn-n21'), ns = [];
      for (var i = 0; i < nv.length && ns.length < 14; i++) {
        if (isVis(nv[i])) ns.push((nv[i].getAttribute('data-n') || '?') + ':' + uiNorm(nv[i].getAttribute('data-tip') || '').slice(0, 14));
      }
      out.push('thanhDuoi=[' + ns.join(', ') + ']');
    } catch (e) { out.push('loi ' + e); }
    return out.join(' ; ');
  }
  async function forgeFindHkTile() {
    var finder = function () {
      var tl = document.querySelector('button.lrtile[data-fg="ht"]');
      if (tl && isVis(tl)) return tl;
      return uiFindBtn(document, ['lo hoang kim'], { maxLen: 40 }) || uiFindRow(document, 'lo hoang kim', 6);
    };
    var lo = await uiWait(finder, 3500, 150);
    if (!lo) {
      // thu lai: bam nut Lo ren bang .click() thuong, doi lau hon
      var ic = uiFindNavIcon('lo ren');
      if (ic) { try { ic.click(); } catch (e) {} }
      lo = await uiWait(finder, 4500, 150);
    }
    if (lo) { await uiScrollTo(lo); }   // o Lo Hoang Kim nam o cuoi danh sach, phai keo xuong moi bam duoc
    return lo;
  }
  async function uiScrollTo(el) {
    try { el.scrollIntoView({ block: 'center', inline: 'nearest' }); } catch (e0) {
      try { el.scrollIntoView(true); } catch (e1) {}
    }
    await sleep(350);
  }
  async function uiOpenNav(name) {
    var b = uiFindNavIcon(name) || uiFindBtn(document, [name], { skipInModal: true, maxLen: 18 });
    if (!b) return null;
    // PC: icon thanh duoi la nut BAT/TAT cua so -> uiClick (nhieu su kien) mo roi dong ngay (log 08/12 build 111). Bam DUNG 1 lan.
    if (isPcUi() && b.classList && b.classList.contains('vn-n21')) { try { b.click(); } catch (eP) { uiClick(b); } }
    else uiClick(b);
    await sleep(650);
    return true;
  }
  async function uiOpenNavModal(name, fallbackBody) {
    if (!(await uiOpenNav(name))) return null;
    var r = await uiWait(uiModalRoot, 2000, 120);
    return r || (fallbackBody ? document.body : null);
  }
  function forgeRoot() {
    var r = uiModalRoot();
    if (r) return r;
    var f = document.getElementById('t-forge');
    return (f && isVis(f)) ? f : null;
  }
  function uiVnHour() {
    var d = new Date(Date.now() + new Date().getTimezoneOffset() * 60000 + 7 * 3600000);
    return d.getHours();
  }

  // ---------------- GUI THU ----------------
  // Moi chu ky bat dau luc mailHour (mac dinh 22:00 GMT+7). Chua gui trong chu ky hien tai -> gui ngay
  // (kể ca khi mo app muon sau 22:00, hoac vua bat auto).
  function mailCycleId() {
    var H = Math.max(0, Math.min(23, A.cfg.mailHour | 0));
    return Math.floor((Date.now() + 7 * 3600000 - H * 3600000) / 86400000);
  }
  // Doc so KNB dang co: "co 2794 KNB", "co 10.000 KNB", "co 12.5k KNB", "co 1,2m KNB". approx=true neu viet tat (k/m).
  function mailParseKnbInfo(rootText) {
    var m = /co\s+([\d.,]+)\s*([km])?\s*knb/.exec(noAccent(rootText || ''));
    if (!m) return { n: -1, approx: false };
    if (m[2]) {
      var f = parseFloat(m[1].replace(/,/g, '.'));
      if (!isFinite(f)) return { n: -1, approx: false };
      return { n: Math.round(f * (m[2] === 'm' ? 1000000 : 1000)), approx: true };
    }
    var n = parseInt(m[1].replace(/[^\d]/g, ''), 10);
    return { n: isFinite(n) ? n : -1, approx: false };
  }
  function mailParseKnb(rootText) { return mailParseKnbInfo(rootText).n; }
  function mailWant(nn) {
    if (A.cfg.mailAnBang && nn.indexOf('an bang') >= 0) return 'an bang';
    if (A.cfg.mailGoi && (/^goi /.test(nn) || nn.indexOf('goi manh') >= 0 || /goi \d+ manh/.test(nn))) return 'goi manh';
    return '';
  }
  function mailSelectedName(root) {
    var els = root.querySelectorAll('div, span, p, b, strong, small');
    var best = '';
    for (var i = 0; i < els.length && i < 1500; i++) {
      var t = uiNorm(els[i].textContent || '');
      if (t.indexOf('dang chon') !== 0 || t.length > 200) continue;
      if (!best || t.length < best.length) best = t;   // phan tu hep nhat chua dong "Dang chon"
    }
    return best ? best.replace(/^dang chon\s*/, '') : '';
  }
  // Anh user 08/12 01:05: khung thu hien '✓ Dang chon 10/10 mon:' (dong tieu de RIENG) + o danh sach ben duoi, moi mon 1 dong.
  // mailSelectedName lay phan tu hep nhat bat dau 'dang chon' = chi dong tieu de (khong co ten) -> tu mon thu 2 khong doc ra ten,
  // coi la khong can gui va BO CHON -> moi thu chi 1 mon. Ham nay tra DANH SACH ten dang chon (null neu khong tim thay khung).
  function mailSelectedList(root) {
    try {
      var els = root.querySelectorAll('div, span, p, b, strong, small, li, label');
      var hdr = null;
      var hdrLen = 1e9;
      for (var i = 0; i < els.length && i < 2000; i++) {
        var t = uiNorm(els[i].textContent || '');
        if (t.indexOf('dang chon') === 0 && t.length < hdrLen) { hdr = els[i]; hdrLen = t.length; }   // phan tu HEP NHAT = dong tieu de
      }
      if (!hdr) return null;
      var hdrTxt = uiNorm(hdr.textContent || '');
      var cands = [hdr.nextElementSibling, hdr.parentElement ? hdr.parentElement.nextElementSibling : null, hdr.parentElement];
      for (var c = 0; c < cands.length; c++) {
        var box = cands[c];
        if (!box) continue;
        var out = [], kids = box.querySelectorAll('*');
        for (var k = 0; k < kids.length && k < 400; k++) {
          if (kids[k].children && kids[k].children.length) continue;
          var nm = uiNorm(kids[k].textContent || '');
          if (!nm || nm.indexOf('dang chon') === 0 || nm === hdrTxt) continue;
          out.push(nm);
        }
        if (!out.length) {
          var lines = String(box.innerText || box.textContent || '').split(/\n+/);
          for (var l = 0; l < lines.length; l++) { var n2 = uiNorm(lines[l]); if (n2 && n2.indexOf('dang chon') !== 0) out.push(n2); }
        }
        if (out.length || c === cands.length - 1) return out;
      }
    } catch (e) {}
    return null;
  }
  function mailListAdded(before, after) {
    if (!after) return [];
    var left = (before || []).slice(), add = [];
    for (var i = 0; i < after.length; i++) { var ix = left.indexOf(after[i]); if (ix >= 0) left.splice(ix, 1); else add.push(after[i]); }
    return add;
  }
  // Luoi o TUI theo HINH DANG (nhieu o vuong cung kich thuoc), khong can o co anh. PC (anh 08/12): tui 17/60 nhieu o TRONG
  // -> mailGridCells (>=80% o co anh) khong nhan ra luoi tui, lay nham luoi khac. Chi dung trong quet tui (goiMoRun).
  function bagGridCells(root) {
    var best = null, bestN = 0;
    try {
      var all = root.querySelectorAll('div, ul');
      for (var i = 0; i < all.length && i < 8000; i++) {
        var ch = all[i].children;
        if (!ch || ch.length < 6) continue;
        var r0 = ch[0].getBoundingClientRect();
        if (r0.width < 18 || r0.width > 130 || r0.height < 18 || r0.height > 130) continue;
        var n = 0;
        for (var j = 0; j < ch.length; j++) { var r = ch[j].getBoundingClientRect(); if (Math.abs(r.width - r0.width) <= 3 && Math.abs(r.height - r0.height) <= 3) n++; }
        if (n >= 6 && n >= ch.length * 0.9 && n > bestN) { best = all[i]; bestN = n; }
      }
    } catch (e) {}
    return best ? Array.prototype.slice.call(best.children) : [];
  }
  function bagCellHasItem(c) {
    try { if (c.querySelector && c.querySelector('img, canvas, svg')) return true; return navImgKeys(c).length > 0; } catch (e) { return true; }
  }
  function mailGridCells(root, lim) {
    var best = null, bestN = 0;
    var all = root.querySelectorAll('div, ul');
    for (var i = 0; i < all.length && i < (lim || 1500); i++) {
      var ch = all[i].children;
      if (!ch || ch.length < 3) continue;
      var n = 0;
      for (var j = 0; j < ch.length; j++) {
        var c = ch[j];
        var sty = String(c.getAttribute && c.getAttribute('style') || '');
        if (c.querySelector && (c.querySelector('img, canvas, svg') || /url\(/.test(sty))) n++;
      }
      if (n >= 3 && n >= ch.length * 0.8 && n > bestN) { best = all[i]; bestN = n; }
    }
    return best ? Array.prototype.slice.call(best.children) : [];
  }
  // So luong tren o do (o xep chong: "10" / "x10"); mac dinh 1
  function mailCellQty(c) {
    try {
      var m = /(\d+)\D*$/.exec(String(c.textContent || '').replace(/\s+/g, ''));
      var n = m ? parseInt(m[1], 10) : 1;
      return (n >= 1 && n <= 99999) ? n : 1;
    } catch (e) { return 1; }
  }
  function mailCellSelected(c) {
    try {
      if ((c.textContent || '').indexOf('✓') >= 0) return true;
      if (/(^|[\s_-])(sel|selected|chon|chosen|picked|active|on)([\s_-]|$)/i.test(String(c.className || ''))) return true;
      if (c.querySelector && c.querySelector('[class*="check"], [class*="tick"]')) return true;
    } catch (e) {}
    return false;
  }
  function mailInputs(root) {
    var ins = root.querySelectorAll('input');
    var out = [];
    for (var i = 0; i < ins.length; i++) {
      var ty = String(ins[i].type || 'text').toLowerCase();
      if (ty === 'checkbox' || ty === 'radio' || ty === 'hidden' || ty === 'button' || ty === 'submit') continue;
      if (!isVis(ins[i])) continue;
      out.push(ins[i]);
    }
    return out;
  }
  function inpCtx(inp) {
    var p = inp.parentElement;
    return uiNorm((p ? p.textContent : '') + ' ' + (inp.getAttribute('placeholder') || '') + ' ' + (inp.getAttribute('aria-label') || ''));
  }

  function mailIsModalOk() {
    var r = uiModalRoot();
    if (!r) return null;
    var t = uiNorm(r.textContent || '');
    return (t.indexOf('giang ho online') >= 0 || (t.indexOf('hop thu') >= 0 && t.indexOf('gui thu') >= 0)) ? r : null;
  }
  function uiElSig(el) {
    var parts = [el.id || '', (typeof el.className === 'string' ? el.className : ((el.className && el.className.baseVal) || '')),
      el.getAttribute('title') || '', el.getAttribute('aria-label') || '', el.getAttribute('onclick') || '', el.getAttribute('src') || '', el.getAttribute('alt') || ''];
    try {
      var at = el.attributes;
      for (var i = 0; i < at.length; i++) { if (at[i].name.indexOf('data-') === 0) parts.push(at[i].value); }
    } catch (e) {}
    return noAccent(parts.join(' '));
  }
  // Tim nut dang bieu tuong (khong co chu): qua cau 🌐, hoac thuoc tinh co online/giang ho/globe/world/mail
  function mailFindIconCandidates() {
    var out = [], md = document.getElementById('modal');
    var list = document.querySelectorAll('button, [role="button"], a, div, span, li, img, svg, [onclick], [data-open], [data-tab]');
    for (var i = 0; i < list.length && i < 6000; i++) {
      var el = list[i];
      if (!isVis(el) || el.disabled) continue;
      if (md && md.contains(el)) continue;
      if (el.closest && el.closest('#chatLines, #u20lines, #logBox, #u20log, #vlmAuto')) continue;
      var r = el.getBoundingClientRect();
      if (r.width < 14 || r.height < 14 || r.width > 140 || r.height > 140) continue;
      var raw = String(el.textContent || '');
      var sig = uiElSig(el);
      if (/thoat|logout|exit|quit|dang xuat/.test(sig + ' ' + uiNorm(raw))) continue;
      var hit = raw.indexOf('🌐') >= 0 || /giang ?ho|online|globe|world|mail|(^| )thu( |$)|letter|inbox/.test(sig);
      if (!hit) continue;
      out.push({ el: el, area: r.width * r.height, hasEmoji: raw.indexOf('🌐') >= 0 });
    }
    out.sort(function (a, b) { return (b.hasEmoji ? 1 : 0) - (a.hasEmoji ? 1 : 0) || a.area - b.area; });
    return out.slice(0, 6);
  }
  function uiIconDump(max) {
    var out = [];
    try {
      var list = document.querySelectorAll('button, [role="button"], [onclick], [data-open], [data-tab], img, svg');
      for (var i = 0; i < list.length && out.length < (max || 16); i++) {
        var el = list[i];
        if (!isVis(el)) continue;
        var r = el.getBoundingClientRect();
        if (r.width < 14 || r.height < 14 || r.width > 140) continue;
        if (uiNorm(el.textContent || '')) continue;
        var cls = (typeof el.className === 'string' ? el.className : ((el.className && el.className.baseVal) || ''));
        out.push(el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (cls ? '.' + String(cls).split(' ')[0] : '') +
          (el.getAttribute('title') ? '[' + el.getAttribute('title') + ']' : '') + '@' + Math.round(r.left) + ',' + Math.round(r.top));
      }
    } catch (e) {}
    return out.join(' | ');
  }
  async function mailOpenViaItemPopup() {
    if (!(await uiOpenNav('hanh trang'))) return null;
    var cells = await uiWait(function () { var c = mailGridCells(document.body, 8000); return c.length >= 3 ? c : null; }, 3000, 150);
    if (!cells) return null;
    for (var i = 0; i < cells.length && i < 8; i++) {
      uiClick(cells[i]);
      await sleep(380);
      var md = uiModalRoot();
      if (!md) continue;
      var b = uiFindBtn(md, ['thu'], { maxLen: 8 });
      if (b) {
        uiClick(b);
        await sleep(700);
        var r = await uiWait(mailIsModalOk, 2500, 120);
        if (r) return r;
      }
      var x = document.getElementById('mClose');
      if (x) { uiClick(x); await sleep(260); }
    }
    return null;
  }
  // Tu do tim: bam thu cac bieu tuong KHONG co chu trong bang He thong (co danh sach cam de tranh nut nguy hiem),
  // moi lan bam kiem tra co mo ra bang "Giang ho online" khong; khong dung thi dong lai va thu cai tiep.
  var MAIL_PROBE_DANGER = /thoat|logout|exit|quit|dang xuat|xoa|delete|remove|reset|reload|refresh|tai len|upload|toan man|fullscreen|lien he|tay tuy|ban |sell|khoa|lock|mua |buy|nap|pay|donate/;
  function mailProbeCollect() {
    var md = document.getElementById('modal');
    var list = document.querySelectorAll('button, [role="button"], [onclick], [data-open], [data-tab], img, svg, div, span');
    var cands = [];
    for (var i = 0; i < list.length && i < 5000; i++) {
      var el = list[i];
      if (!isVis(el) || el.disabled) continue;
      if (md && md.contains(el)) continue;
      if (el.closest && el.closest('#chatLines, #u20lines, #logBox, #u20log, #vlmAuto, #u20bar, #tabs, #modeSw, #mswMenu')) continue;
      var r = el.getBoundingClientRect();
      if (r.width < 18 || r.height < 18 || r.width > 110 || r.height > 110) continue;
      var tag = el.tagName.toLowerCase();
      if (tag !== 'img' && tag !== 'svg' && uiNorm(el.textContent || '')) continue;
      var clickable = (tag === 'button' || tag === 'img' || tag === 'svg' || el.hasAttribute('onclick') || el.hasAttribute('data-open') ||
        el.hasAttribute('data-tab') || el.getAttribute('role') === 'button');
      if (!clickable) { try { clickable = window.getComputedStyle(el).cursor === 'pointer'; } catch (eC) {} }
      if (!clickable) continue;
      if (MAIL_PROBE_DANGER.test(uiElSig(el))) continue;
      cands.push({ el: el, top: r.top, left: r.left });
    }
    var out = [];
    for (var a = 0; a < cands.length; a++) {
      var inner = false;
      for (var b = 0; b < cands.length; b++) { if (a !== b && cands[a].el.contains(cands[b].el)) { inner = true; break; } }
      if (!inner) out.push(cands[a]);
    }
    out.sort(function (x, y) { return (Math.round(x.top / 20) - Math.round(y.top / 20)) || (x.left - y.left); });
    return out.slice(0, 10);
  }
  async function mailProbeIcons() {
    var cands = mailProbeCollect();
    if (cands.length < 2) {
      await uiOpenNav('he thong');
      await sleep(500);
      cands = mailProbeCollect();
    }
    for (var i = 0; i < cands.length; i++) {
      var el = cands[i].el;
      if (!document.contains(el) || !isVis(el)) continue;
      uiClick(el);
      await sleep(650);
      var r = await uiWait(mailIsModalOk, 1500, 120);
      if (r) { note('[Thu] Tu nhan dien duoc bieu tuong Giang ho online: ' + uiElSig(el).slice(0, 50)); return r; }
      var m = uiModalEl(); if (m) { await closeModalCleanly(m); await sleep(250); }
    }
    return null;
  }

  function findU20Mail() {
    var el = document.getElementById('u20mail');
    if (el) return el;
    try { el = document.querySelector('[data-tip*="Giang h" i]'); } catch (e) {}
    return el || null;
  }
  async function mailOpenGiangHo() {
    // 0) nut that cua game: <button id="u20mail" data-tip="Giang ho online: tai khoan, lich su, thu, cho">
    var um = findU20Mail();
    if (um) {
      var umVis = false;
      try { umVis = isVis(um); } catch (eV) {}
      if (umVis) uiClick(um); else { try { um.click(); } catch (eK) {} }
      await sleep(650);
      var r0 = await uiWait(mailIsModalOk, 2500, 120);
      if (r0) return r0;
      var m0 = uiModalEl(); if (m0) { await closeModalCleanly(m0); await sleep(250); }
      if (!umVis) {
        // cum nut co the dang thu gon (#vnIcoT) -> thu mo ra roi bam lai
        var tg = document.getElementById('vnIcoT');
        if (tg) {
          uiClick(tg);
          await sleep(500);
          var um2 = findU20Mail();
          if (um2) {
            uiClick(um2);
            await sleep(650);
            var r00 = await uiWait(mailIsModalOk, 2500, 120);
            if (r00) return r00;
            var m00 = uiModalEl(); if (m00) await closeModalCleanly(m00);
          }
        }
      }
    }
    var way = '';
    try { way = localStorage.getItem('vlm_auto_mailWay') || ''; } catch (eW) {}
    if (way === 'popup') {
      var rp = await mailOpenViaItemPopup();
      if (rp) return rp;
      var mp = uiModalEl(); if (mp) await closeModalCleanly(mp);
    }
    // 1) theo chu (neu muc co chu)
    var gh = uiFindBtn(document, ['giang ho online', 'giang ho'], { loose: true, maxLen: 40 }) || uiFindRow(document, 'giang ho', 12);
    if (gh) {
      uiClick(gh);
      await sleep(600);
      var r1 = await uiWait(mailIsModalOk, 2500, 120);
      if (r1) return r1;
      var m1 = uiModalEl(); if (m1) await closeModalCleanly(m1);
    }
    // 2) theo bieu tuong (qua cau)
    var cands = mailFindIconCandidates();
    for (var i = 0; i < cands.length; i++) {
      uiClick(cands[i].el);
      await sleep(650);
      var r2 = await uiWait(mailIsModalOk, 1800, 120);
      if (r2) { note('[Thu] Mo Giang ho online bang bieu tuong (' + uiElSig(cands[i].el).slice(0, 40) + ')'); return r2; }
      var m2 = uiModalEl(); if (m2) { await closeModalCleanly(m2); await sleep(250); }
    }
    // 3) du phong: Hanh trang -> bam 1 mon -> nut "Thu" trong popup do
    var r3 = await mailOpenViaItemPopup();
    if (r3) {
      try { localStorage.setItem('vlm_auto_mailWay', 'popup'); } catch (eS) {}
      note('[Thu] Mo Giang ho online qua nut "Thu" trong popup do');
      return r3;
    }
    var m3 = uiModalEl(); if (m3) await closeModalCleanly(m3);
    // 4) tu do tim: thu cac bieu tuong khong co chu trong bang He thong
    var r4 = await mailProbeIcons();
    if (r4) return r4;
    note('[Thu] Khong mo duoc Giang ho online. Cac bieu tuong khong co chu dang thay: ' + uiIconDump(18));
    return null;
  }

  async function mailOpenUi() {
    var r0 = uiModalRoot();
    var tx0 = r0 ? uiNorm(r0.textContent || '') : '';
    if (r0 && tx0.indexOf('gui cho') >= 0 && tx0.indexOf('kem mon do') >= 0) return r0;
    var root = null;
    if (!findU20Mail()) {
      var hsOk = await uiOpenNav('he thong');
      if (!hsOk) note('[Thu] Khong thay nut "He thong" duoi thanh menu (van thu cac cach khac)');
    }
    root = await mailOpenGiangHo();
    if (!root) return null;
    var tab = uiFindBtn(root, ['thu'], { maxLen: 6 });
    if (tab) { uiClick(tab); await sleep(500); }
    root = uiModalRoot();
    var tx = root ? uiNorm(root.textContent || '') : '';
    if (!root || tx.indexOf('gui cho') < 0) {
      note('[Thu] Khong mo duoc tab Thu. Nut dang thay: ' + uiLabelsDump(root || document, 30));
      return null;
    }
    return root;
  }

  // Dong goi tat ca manh Hoang Kim dang co: Lo ren -> Lo Hoang Kim -> "Goi"
  async function mailPackFragments(dry) {
    var root = await uiOpenNav('lo ren');
    if (!root) { note('[Thu] Khong thay nut "Lo ren"'); return 0; }
    root = null;
    var lo = await forgeFindHkTile();
    if (!lo) { note('[Thu] Khong thay "Lo Hoang Kim". Chan doan: ' + forgeDiag()); return 0; }
    uiClick(lo);
    await sleep(700);
    var hkTest = function () {
      var r = forgeRoot();
      return (r && uiNorm(r.textContent || '').indexOf('manh hoang kim') >= 0) ? r : null;
    };
    root = await uiWait(hkTest, 2500, 150);
    if (!root) { try { lo.click(); } catch (eLc) {} root = await uiWait(hkTest, 3000, 150); }
    if (!root) { note('[Thu] Khong mo duoc Lo Hoang Kim. Nut dang thay: ' + uiLabelsDump(forgeRoot() || document, 25)); return 0; }
    var packed = 0, skip = {}, skipHave = {}, guard = 0, nGoiBtn = 0, nHave = 0;
    try {
      var rb0 = root.querySelectorAll('button, [role="button"]');
      for (var q0 = 0; q0 < rb0.length; q0++) { if (isVis(rb0[q0]) && uiNorm(rb0[q0].textContent || '') === 'goi') nGoiBtn++; }
    } catch (eG0) {}
    while (guard++ < 250) {
      root = forgeRoot();
      if (!root) break;
      var btns = root.querySelectorAll('button, [role="button"]');
      var target = null, info = null;
      for (var i = 0; i < btns.length; i++) {
        var b = btns[i];
        if (!isVis(b) || b.disabled) continue;
        if (uiNorm(b.textContent || '') !== 'goi') continue;
        var card = b.parentElement, m = null, hop = 0;
        while (card && hop++ < 6) {
          m = /(\d+)\s*\/\s*(\d+)\s*manh/.exec(noAccent(card.textContent || ''));   // giu dau "/" (uiNorm xoa mat)
          if (m) break;
          card = card.parentElement;
        }
        if (!card || !m) continue;
        var have = parseInt(m[1], 10);
        var key = uiNorm(card.textContent || '').replace(/\d+/g, '#').slice(0, 60);
        if (!(have >= 1) || (skip[key] && !(skipHave[key] > have))) continue;
        nHave++;
        target = b; info = { card: card, have: have, key: key };
        break;
      }
      if (!target) break;
      skip[info.key] = (skip[info.key] | 0) + 1; skipHave[info.key] = info.have;
      if (skip[info.key] > 3) continue;
      var q = info.card.querySelector('input');
      if (dry) { note('[Thu][Chay thu] Se dong goi ' + info.have + ' manh: ' + info.key.slice(0, 40)); continue; }
      await uiScrollTo(target);
      if (q) fillInp(q, String(info.have));
      await sleep(150);
      uiClick(target);
      await sleep(650);
      packed++;
      note('[Thu] Da dong goi ' + info.have + ' manh: ' + info.key.slice(0, 40));
    }
    if (!packed) note('[Thu] Lo Hoang Kim: ' + nGoiBtn + ' nut Goi, ' + nHave + ' the co manh de dong goi' + (dry ? ' (chay thu)' : ''));
    return packed;
  }

  // Hop xac nhan cua game sau khi bam "Gui thu": "Gui 2694 KNB cho <ten>?" [Dong y] [Huy]
  function mailFindConfirm(to) {
    var nTo = uiNorm(to);
    var list = document.querySelectorAll('div, section, form, dialog');
    var best = null, bl = 1e9;
    for (var i = 0; i < list.length && i < 5000; i++) {
      var el = list[i];
      if (!isVis(el)) continue;
      var t = uiNorm(el.textContent || '');
      // Anh user 01:28: hop xac nhan liet ke ca 10 mon ('Gui 10 mon (An Bang ..., Goi Manh ... x59, ...) + 470k KNB cho X?') dai > 300 ky tu
      // -> truoc day bo qua, KHONG bam 'Gui' -> thu khong di, thu lai mai. Nay cho toi 2000 ky tu + nhan mau 'gui N mon'.
      if (!t || t.length > 2000) continue;
      var looksConfirm = /gui [\d ]*knb cho /.test(t) || (/^gui \d+ mon/.test(t) && t.indexOf(' cho ') >= 0) ||
        (t.indexOf('cho ' + nTo) >= 0 && t.indexOf('gui') >= 0 && /(xac nhan|dong y|huy|khong)/.test(t));
      if (!looksConfirm) continue;
      if (!el.querySelector('button, [role="button"], a, .btn')) continue;
      if (t.length < bl) { best = el; bl = t.length; }
    }
    return best;
  }
  function mailConfirmButtons(box) {
    var bs = box.querySelectorAll('button, [role="button"], a, .btn');
    var pos = null, neg = null, all = [];
    for (var i = 0; i < bs.length; i++) {
      if (!isVis(bs[i]) || bs[i].disabled) continue;
      var t = uiNorm(bs[i].textContent || '');
      all.push(t);
      if (!neg && /^(huy|tu choi|khong|dong|thoat|no|cancel)$/.test(t)) neg = bs[i];
      else if (!pos && /^(dong y|xac nhan|gui|gui di|ok|co|dong y gui|yes)$/.test(t)) pos = bs[i];
    }
    if (!pos && bs.length === 2) {
      for (var j = 0; j < bs.length; j++) { if (bs[j] !== neg && isVis(bs[j])) { pos = bs[j]; break; } }
    }
    return { pos: pos, neg: neg, labels: all.join('/') };
  }
  async function mailHandleConfirm(to) {
    var handled = 0;
    for (var k = 0; k < 4; k++) {
      var box = await uiWait(function () { return mailFindConfirm(to); }, k === 0 ? 2500 : 1200, 120);
      if (!box) break;
      var b = mailConfirmButtons(box);
      var txt = uiNorm(box.textContent || '').slice(0, 90);
      if (!b.pos) { note('[Thu] Co hop xac nhan "' + txt + '" nhung khong nhan ra nut dong y (cac nut: ' + b.labels + ')'); break; }
      note('[Thu] Hop xac nhan cua game: "' + txt + '" -> bam dong y');
      try { b.pos.click(); } catch (eCy) { uiClick(b.pos); }   // bam 1 lan, tranh gui trung
      handled++;
      await sleep(900);
    }
    return handled;
  }
  async function mailDismissConfirm(to) {
    var box = mailFindConfirm(to);
    if (!box) return;
    var b = mailConfirmButtons(box);
    if (b.neg) { uiClick(b.neg); await sleep(500); }
  }
  // Doc thong bao loi cua game sau khi gui (vd "the giao dich da het han", "khong du KNB"...)
  function mailGameMsg() {
    var out = [];
    try {
      var list = document.querySelectorAll('div, span, p');
      for (var i = 0; i < list.length && out.length < 3 && i < 6000; i++) {
        var el = list[i];
        if (!isVis(el) || el.children.length > 2) continue;
        var raw = String(el.textContent || '').trim();
        if (raw.length < 6 || raw.length > 140) continue;
        var t = uiNorm(raw);
        // KHONG dung 'loi ' (khop nham ten mon 'Goi Manh Loi Khung...') / 'the giao dich' tran (ten the trong giao dien)
        if (/(chua co the giao dich|can the giao dich|the giao dich (da )?het han|khong the gui|khong du|that bai|het han|khong hop le|khong ton tai|bi loi|loi:)/.test(t) && out.indexOf(raw) < 0) out.push(raw);
      }
    } catch (e) {}
    return out.join(' || ');
  }

  async function mailRunOnce(to, dry) {
    // 1) Dong goi manh (tuy chon)
    if (A.cfg.mailGoi) {
      try { await mailPackFragments(dry); } catch (eP) { note('[Thu] Loi dong goi manh: ' + (eP && eP.message ? eP.message : eP)); }
      var mdp = uiModalEl();
      if (mdp) await closeModalCleanly(mdp);
      await sleep(400);
    }
    // 2) Mo man gui thu
    var root = await mailOpenUi();
    if (!root) return false;
    var sent = 0, letters = 0, firstLetter = true;
    var lastSig = '', lastCellN = 0, reopen = 0, verifyN = 0, stuckN = 0;
    while (letters++ < 120) {
      lockModal(120000);
      root = uiModalRoot();
      if (!root && sent > 0 && reopen++ < 12) {
        // Game dong khung thu sau moi lan gui -> mo lai de gui tiep phan do con lai trong tui (truoc day dung o day nen chi gui duoc 1 thu)
        note('[Thu] Khung thu da dong sau khi gui -> mo lai de gui tiep (lan ' + letters + ')');
        await sleep(600);
        root = await mailOpenUi();
      }
      if (!root) break;
      var ins = mailInputs(root);
      var inTo = null, inKnb = null;
      for (var a = 0; a < ins.length; a++) {
        var cx = inpCtx(ins[a]);
        if (!inTo && cx.indexOf('gui cho') >= 0) inTo = ins[a];
        else if (!inKnb && cx.indexOf('knb') >= 0 && cx.indexOf('gui cho') < 0 && cx.indexOf('loi nhan') < 0) inKnb = ins[a];
      }
      if (!inTo) { note('[Thu] Khong nhan ra o "Gui cho" -> dung de tranh gui nham'); return false; }
      var knbInfo = mailParseKnbInfo(root.textContent || '');
      var avail = knbInfo.n;
      var keep = Math.max(0, A.cfg.mailKeepKnb | 0);
      var knbAmt = 0;
      if (firstLetter && A.cfg.mailKnb && inKnb && avail > 0) knbAmt = avail;

      var preCells = mailGridCells(root);
      for (var pc = 0; pc < preCells.length; pc++) {
        if (mailCellSelected(preCells[pc])) { uiClick(preCells[pc]); await sleep(120); }
      }
      // chon do dinh kem
      var cells = mailGridCells(root);
      // Luoi "Kem mon do" cuon duoc (chi hien ~4 hang): dua ve dau luoi, sau do cuon tung o vao tam nhin truoc khi bam
      try {
        if (cells.length && cells[0].parentElement) {
          var gridEl = cells[0].parentElement;
          for (var gp = 0; gp < 4 && gridEl; gp++, gridEl = gridEl.parentElement) {
            if (gridEl.scrollHeight > gridEl.clientHeight + 4) { gridEl.scrollTop = 0; break; }
          }
        }
      } catch (eGs) {}
      var picked = [], pickedCells = [], pickedQty = [], iconMemo = {}, skippedSame = 0, noSample = [], qtyNoInput = 0, sawSel = false, selDiag = [];
      var cellKey = function (el) {
        try {
          // Khoa nhan dien bieu tuong: toan bo HTML o (bo chu so luong) + style day du. Truoc day chi lay 80 ky tu
          // dau cua style nen nhieu do khac nhau cung 1 sprite bi coi la "cung bieu tuong" -> bo sot do An Bang.
          var h = String(el.innerHTML || '').replace(/\d+/g, '#').slice(0, 400);
          var sty = String(el.getAttribute('style') || '').replace(/\d+(?=\s*(?:\)|;|$))/g, '#');
          var sty2 = String(el.getAttribute('style') || '');
          return h + '|' + sty2 + '|' + String(el.className || '').replace(/\b(sel|selected|on|active|chon)\b/g, '').trim();
        } catch (eK) { return ''; }
      };
      var pickedIdx = [];
      // Bam o do DUNG 1 LAN (el.click). uiClick gui nhieu su kien + bam ca o cha (data-id/onclick) -> o co the bat/tat lien tuc,
      // chon mon sau lam bo chon mon truoc (video 07/12: moi thu chi kem 1 mon). Mon can gui ma chua thay dau chon -> moi thu uiClick.
      var selClick = function (el) { try { el.click(); } catch (eC) { uiClick(el); } };
      // Game co the VE LAI luoi sau moi lan chon -> o cu bi tach khoi trang, bam vao khong co tac dung (chi chon duoc 1 mon/thu).
      // Moi lan: neu o da bi tach -> lay lai luoi moi theo dung vi tri.
      // Giu luoi goc (o cha cua cac o): neu van con tren trang thi lay lai o theo vi tri tu chinh no, khong lay nham luoi khac
      var gridPar = cells.length ? cells[0].parentElement : null, nScan = 0, endWhy = '';
      var cellAt = function (ix) {
        if (cells[ix] && cells[ix].isConnected) return cells[ix];
        if (gridPar && gridPar.isConnected && gridPar.children.length > ix) { cells = Array.prototype.slice.call(gridPar.children); return cells[ix]; }
        var r0 = uiModalRoot(); if (r0) root = r0;
        var nc = mailGridCells(root);
        if (nc.length > ix) { cells = nc; gridPar = nc[0].parentElement; }
        else if (!endWhy) endWhy = 'luoi ve lai con ' + nc.length + ' o (dang o ' + (ix + 1) + ')';
        return (cells[ix] && cells[ix].isConnected) ? cells[ix] : null;
      };
      for (var c = 0; c < cells.length && picked.length < 10; c++) {
        if (!cellAt(c)) { if (!endWhy) endWhy = 'mat o ' + (c + 1); break; }
        nScan++;
        var ck = cellKey(cells[c]);
        // KHONG bo qua o theo "cung bieu tuong": cac o trong tui dung chung 1 kieu ve nen khoa nhan dien trung nhau -> bo sot do. Doc ten tung o.
        var before = mailSelectedName(root);
        var beforeL = mailSelectedList(root);
        try { cells[c].scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (eSv) {}
        await sleep(60);
        selClick(cells[c]);
        await sleep(110);
        var after = mailSelectedName(root);
        // Game co the cap nhat o "Dang chon" cham (may lag): cho toi da ~1s cho den khi thay doi roi moi doc ten
        for (var wt = 0; wt < 6 && after === before; wt++) { await sleep(150); after = mailSelectedName(root); }
        if (!sawSel && mailCellSelected(cellAt(c) || cells[c])) sawSel = true;
        var fresh = (before && after.indexOf(before) === 0) ? after.slice(before.length).trim() : after;
        var nmC = (fresh || after);
        // Uu tien doc theo DANH SACH 'Dang chon': mon moi them vao = ten o vua bam
        var afterL = mailSelectedList(root);
        for (var wl = 0; wl < 4 && afterL && beforeL && afterL.length === beforeL.length; wl++) { await sleep(150); afterL = mailSelectedList(root); }
        var addL = mailListAdded(beforeL, afterL);
        if (addL.length) nmC = addL.join(' ');
        else if (afterL && beforeL && afterL.length <= beforeL.length && !mailWant(nmC)) nmC = '';
        cellAt(c);
        // Chan doan (moi thu chi kem 1 mon): sau khi da chon 1 mon, ghi chu "Dang chon" truoc/sau 4 o dau de biet game hien ten the nao
        if (picked.length >= 1 && selDiag.length < 4) selDiag.push('o' + (c + 1) + ': "' + before.slice(0, 50) + '" -> "' + after.slice(0, 70) + '" => doc "' + nmC.slice(0, 40) + '"' + (mailCellSelected(cells[c]) ? ' [dang tich]' : ''));
        if (mailWant(nmC)) {
          if (sawSel && !mailCellSelected(cells[c])) { uiClick(cells[c]); await sleep(150); cellAt(c); }
          var qC = mailCellQty(cells[c]);
          picked.push(nmC.slice(0, 40)); pickedCells.push(cells[c]); pickedQty.push(qC); pickedIdx.push(c);
          if (qC > 1) {
            // O xep chong: neu game hien o "So luong" thi dien het so luong, de gui du ca chong trong 1 thu
            var qIn = null, qIns = mailInputs(root);
            for (var qi = 0; qi < qIns.length; qi++) {
              if (qIns[qi] === inTo || qIns[qi] === inKnb) continue;
              var qcx = inpCtx(qIns[qi]);
              if (qcx.indexOf('so luong') >= 0 || /(^| )sl( |$)/.test(qcx) || qcx.indexOf('qty') >= 0) { qIn = qIns[qi]; break; }
            }
            if (qIn) { fillInp(qIn, String(qC)); await sleep(120); }
            else qtyNoInput++;
          }
          continue;
        }
        if (noSample.length < 6 && nmC && noSample.indexOf(nmC.slice(0, 30)) < 0) noSample.push(nmC.slice(0, 30));
        if (mailCellSelected(cells[c])) { selClick(cells[c]); await sleep(90); }
      }
      // Kiem tra lai: o da chon bi bo chon (luoi ve lai / game bo chon o truoc) -> bam chon lai (chi khi game co dau hieu da chon)
      try {
        var canSee = false, reSel = 0;
        for (var cs0 = 0; cs0 < cells.length; cs0++) { if (mailCellSelected(cellAt(cs0) || cells[cs0])) { canSee = true; break; } }
        if (canSee) {
          for (var pi = 0; pi < pickedIdx.length; pi++) {
            var pcEl = cellAt(pickedIdx[pi]);
            if (pcEl && !mailCellSelected(pcEl)) { try { pcEl.scrollIntoView({ block: 'nearest' }); } catch (eSv2) {} selClick(pcEl); reSel++; await sleep(160); }
            pickedCells[pi] = cellAt(pickedIdx[pi]) || pickedCells[pi];
          }
          var nSelNow = 0;
          for (var cs1 = 0; cs1 < cells.length; cs1++) if (mailCellSelected(cells[cs1])) nSelNow++;
          if (reSel || nSelNow !== picked.length) note('[Thu] Kiem tra o da chon: game dang tich ' + nSelNow + '/' + picked.length + ' o' + (reSel ? ' (da bam chon lai ' + reSel + ' o bi bo chon)' : ''));
        }
      } catch (eRs) {}
      note('[Thu] Quet ' + nScan + '/' + cells.length + ' o trong khung Kem mon do, chon ' + picked.length + ' mon (lan ' + letters + ', toi da 10/thu; it hon 10 = da het do can gui)' + (endWhy ? ' | dung som: ' + endWhy : ''));
      if (noSample.length) note('[Thu] Do khong gui (vi du): ' + noSample.join(' | '));
      if (picked.length < 10 && selDiag.length) note('[Thu] Chan doan chu Dang chon: ' + selDiag.join(' || '));
      if (skippedSame > 0) note('[Thu] Bo qua nhanh ' + skippedSame + ' o co cung bieu tuong voi do khong gui');
      try {
        var selTxt = mailSelectedName(root);
        note('[Thu] Cac mon dang chon trong khung: "' + selTxt.slice(0, 160) + '" (da chon ' + picked.length + ' o)');
      } catch (eSel) {}
      if (qtyNoInput > 0) note('[Thu] ' + qtyNoInput + ' o xep chong nhieu mon nhung khong thay o nhap so luong -> game co the chi gui 1 mon/thu, se gui lai nhieu thu den het');
      var sigNow = picked.map(function (nm0, ix) { return nm0 + '#' + pickedQty[ix]; }).join('|');
      if (sent > 0 && sigNow && sigNow === lastSig && cells.length >= lastCellN && stuckN++ < 2) {
        // Co the khung thu chua kip lam moi sau khi gui -> dong, doi roi mo lai de quet lai that
        note('[Thu] Quet lai thay dung do cu -> dong khung thu, mo lai de kiem tra (lan ' + stuckN + ')');
        for (var ds0 = 0; ds0 < pickedCells.length; ds0++) { if (mailCellSelected(pickedCells[ds0])) { uiClick(pickedCells[ds0]); await sleep(90); } }
        var mdS = uiModalEl(); if (mdS) await closeModalCleanly(mdS);
        await sleep(1800);
        var rS = await mailOpenUi();
        if (rS) { lastSig = ''; continue; }
        break;
      }
      if (sent > 0 && sigNow && sigNow === lastSig && cells.length >= lastCellN) {
        note('[Thu] Gui xong nhung tui van con ' + cells.length + ' o va chon lai dung ' + picked.length + ' mon cu, so luong khong giam (' + sigNow.slice(0, 120) + ') -> dung de tranh lap');
        for (var ds = 0; ds < pickedCells.length; ds++) { if (mailCellSelected(pickedCells[ds])) { uiClick(pickedCells[ds]); await sleep(90); } }
        break;
      }
      if (!picked.length && knbAmt <= 0) {
        if (firstLetter) { note('[Thu] Khong co do An Bang / goi manh va khong co KNB de gui'); break; }
        // Da gui it nhat 1 thu: KIEM TRA LAI bang cach mo moi khung thu va quet lai (tranh sot do do khung chua lam moi)
        if (sent > 0 && verifyN++ < 2) {
          note('[Thu] Kiem tra lai lan ' + verifyN + ': dong khung thu, mo lai de quet lai do con sot');
          var mdV = uiModalEl(); if (mdV) await closeModalCleanly(mdV);
          await sleep(1800);
          var rV = await mailOpenUi();
          if (rV) continue;
        }
        break;
      }
      note('[Thu] ' + (dry ? '[Chay thu] Se gui' : 'Gui') + ' cho "' + to + '": KNB ' + (knbAmt > 0 ? knbAmt : 0) +
        (picked.length ? ' + ' + picked.length + ' mon: ' + picked.join('; ') : ''));
      if (dry) {
        for (var d = 0; d < pickedCells.length; d++) {
          if (mailCellSelected(pickedCells[d])) { uiClick(pickedCells[d]); await sleep(100); }
        }
        break;
      }
      fillInp(inTo, to);
      await sleep(120);
      if (String(inTo.value || '').trim() !== to) { note('[Thu] Khong dien duoc ten nguoi nhan -> dung'); return false; }
      var send = uiFindBtn(root, ['gui thu'], { maxLen: 14 });
      if (!send) {
        // Co the co popup chi tiet do che / nut o ngoai vung doc: tim lai tren ca trang, do nhan dai hon
        var mdPop = uiModalEl();
        var xPop = document.getElementById('mClose');
        send = uiFindBtn(document, ['gui thu'], { maxLen: 24, loose: true });
        if (!send) {
          var r3b = uiModalRoot();
          send = r3b ? uiFindBtn(r3b, ['gui thu', 'gui'], { maxLen: 24, loose: true }) : null;
        }
      }
      if (!send) { note('[Thu] Khong thay nut "Gui thu". Nut dang thay: ' + uiLabelsDump(uiModalRoot() || document, 30)); return false; }
      var cellsBefore = cells.length;
      var selBefore = picked.length ? mailSelectedName(root) : '';
      var okSend = false;
      var tries;
      if (knbAmt > 0 && knbInfo.approx) {
        // So KNB bi viet tat (vd 12.5k): thu tu cao xuong thap de sat so that nhat
        tries = [];
        var offs = [0, 60, 150, 300, 600, 1200];
        for (var oi = 0; oi < offs.length; oi++) {
          var v = knbAmt - offs[oi];
          if (v > keep && tries.indexOf(v) < 0) tries.push(v);
        }
        if (keep > 0 && knbAmt - keep - 1500 > 0) tries.push(knbAmt - keep - 1500);
        if (!tries.length) tries = [knbAmt];
        note('[Thu] KNB hien viet tat ~' + knbAmt + ' -> se thu gui lan luot: ' + tries.join(', '));
      } else {
        tries = (knbAmt > 0 && keep > 0 && avail - keep > 0) ? [knbAmt, avail - keep] : [knbAmt];
      }
      for (var t = 0; t < tries.length && !okSend; t++) {
        if (inKnb) fillInp(inKnb, tries[t] > 0 ? String(tries[t]) : '');
        await sleep(150);
        uiClick(send);
        await sleep(700);
        await mailHandleConfirm(to);
        await sleep(1300);
        var r2 = uiModalRoot();
        if (!r2) { okSend = true; break; }
        var info2 = mailParseKnbInfo(r2.textContent || '');
        var av2 = info2.n;
        var cells2 = mailGridCells(r2).length;
        var tx2 = uiNorm(r2.textContent || '');
        if ((tries[t] > 0 && av2 >= 0 && (av2 < avail || (knbInfo.approx && !info2.approx && av2 < tries[t] + 2000))) || cells2 < cellsBefore || (selBefore && !mailSelectedName(r2)) || tx2.indexOf('da gui') >= 0 || tx2.indexOf('thanh cong') >= 0) okSend = true;
        if (!okSend) {
          var gm = mailGameMsg();
          if (gm) note('[Thu] Game bao: ' + gm.slice(0, 220));
          await mailDismissConfirm(to);
          if (isPcUi() && gm && /th[eẻ] giao d[iị]ch/i.test(noAccent(gm)) && /can|chua co|het han/.test(uiNorm(gm))) {
            note('[Thu] Acc chua co The Giao Dich -> khong gui duoc KNB/do. Bat "Tu mua The Giao Dich" trong cai dat (200 KNB khoa / 24 gio). Dung gui thu lan nay.');
            break;
          }
        }
        if (!okSend && t + 1 < tries.length) note('[Thu] Gui ' + tries[t] + ' KNB khong duoc -> thu lai, chua lai ' + keep + ' KNB');
      }
      if (!okSend) { note('[Thu] Bam Gui thu nhung khong thay thu di (kiem tra thu cong)'); return false; }
      sent++;
      verifyN = 0; stuckN = 0;
      firstLetter = false;
      await sleep(500);
      // KHONG dung som: quet lai tui cho toi khi khong con do An Bang / goi manh nao (game co the gioi han so mon dinh kem moi thu)
      lastSig = sigNow; lastCellN = cellsBefore;
    }
    if (sent > 0) note('[Thu] Xong: da gui ' + sent + ' thu cho "' + to + '"');
    return true;
  }

  function mailIsDue() {
    try {
      if (!A.cfg.mailOn || !String(A.cfg.mailTo || '').trim()) return false;
      var nowAt = Number(A.cfg.mailNowAt) || 0, seenNow = parseInt(localStorage.getItem('vlm_auto_mailNowSeen') || '0', 10) || 0;
      if (nowAt > 0 && nowAt > seenNow) return true;
      var cyc = String(mailCycleId());
      if ((localStorage.getItem('vlm_auto_prevMailCycle') || '') === cyc) return false;
      return !(A.mailTry && A.mailTry.cyc === cyc && A.mailTry.n >= 3);
    } catch (e) { return false; }
  }
  async function guiThuTick(I) {
    if (!A.cfg.mailOn) return;
    var to = String(A.cfg.mailTo || '').trim();
    if (!to || (I && (I.lvl | 0) > 0 && (I.lvl | 0) < 20)) return;
    var dry = false;   // da bo che do chay thu: luon gui that
    var cyc = String(mailCycleId());
    // Nut "Gui thu ngay" (cai dat): mailNowAt moi hon lan da xu ly -> gui ngay, bo qua co "da gui trong chu ky"
    var nowAt = Number(A.cfg.mailNowAt) || 0, force = false, seenNow = 0;
    try { seenNow = parseInt(localStorage.getItem('vlm_auto_mailNowSeen') || '0', 10) || 0; } catch (eN) {}
    if (nowAt > 0 && nowAt > seenNow) force = true;
    if (dry) {
      if (A.mailDryDone && !force) return;
    } else if (!force) {
      var done = '';
      try { done = localStorage.getItem('vlm_auto_prevMailCycle') || ''; } catch (e0) {}
      if (done === cyc) {
        if (ready('mail_done_note', 900000)) note('[Thu] Chu ky nay da gui roi tren trinh duyet nay (neu la nhan vat khac: bam "Gui thu ngay" trong cai dat Auto)');
        return;
      }
      if (!A.mailTry || A.mailTry.cyc !== cyc) A.mailTry = { cyc: cyc, n: 0 };
      if (A.mailTry.n >= 3) return;
    }
    if (!ranh() || isModalLocked()) return;
    if (!force && !ready(dry ? 'mail_dry' : 'mail_try', dry ? 60000 : 5 * 60000)) return;
    if (force) {
      try { localStorage.setItem('vlm_auto_mailNowSeen', String(nowAt)); } catch (eS0) {}
      note('[Thu] Gui thu NGAY theo yeu cau' + (dry ? ' (dang bat CHAY THU nen CHI GHI NHAT KY, chua gui that - bo tich "Chay thu" roi bam Gui thu ngay lai)' : ''));
      A.mailTry = { cyc: cyc, n: 0 };
    }
    if (!dry) { if (!A.mailTry || A.mailTry.cyc !== cyc) A.mailTry = { cyc: cyc, n: 0 }; A.mailTry.n++; }
    var md0 = document.getElementById('modal');
    lockModal(120000);
    stealthObj().enter();
    var ok = false;
    try {
      ok = await mailRunOnce(to, dry);
    } catch (eM) {
      note('[Thu] Loi: ' + (eM && eM.message ? eM.message : eM));
    } finally {
      try { var mdc = uiModalEl(); if (mdc) await closeModalCleanly(mdc); } catch (eC) {}
      stealthObj().leave();
      unlockModal();
    }
    if (dry) { A.mailDryDone = true; return; }
    if (ok) {
      try { localStorage.setItem('vlm_auto_prevMailCycle', cyc); } catch (eS) {}
    } else if (A.mailTry.n >= 3) {
      note('[Thu] That bai 3 lan trong chu ky nay -> dung, vui long xem nhat ky va kiem tra thu cong');
    }
  }

  // ---------------- DOC MON PHAI (hien duoi ten acc o ban PC) ----------------
  var PHAI_LIST = ['Thiếu Lâm', 'Thiên Vương Bang', 'Đường Môn', 'Ngũ Độc Giáo', 'Nga My', 'Thúy Yên Môn', 'Cái Bang', 'Thiên Nhẫn Giáo', 'Võ Đang', 'Côn Lôn'];
  // Game co the ghi ten ngan ("Thien Vuong", "Ngu Doc", "Thuy Yen", "Thien Nhan") hoac "Vo Mon Phai" (chua gia nhap mon phai)
  var PHAI_KEYS = [['vo mon phai', 'Vô Môn Phái'], ['thieu lam', 'Thiếu Lâm'], ['thien vuong', 'Thiên Vương Bang'], ['duong mon', 'Đường Môn'],
    ['ngu doc', 'Ngũ Độc Giáo'], ['nga my', 'Nga My'], ['nga mi', 'Nga My'], ['thuy yen', 'Thúy Yên Môn'], ['cai bang', 'Cái Bang'],
    ['thien nhan', 'Thiên Nhẫn Giáo'], ['vo dang', 'Võ Đang'], ['con lon', 'Côn Lôn']];
  function phaiDetect(txt) {
    var na = uiNorm(txt || '');
    if (!na) return '';
    for (var i = 0; i < PHAI_LIST.length; i++) {
      if (na.indexOf(uiNorm(PHAI_LIST[i])) >= 0) return PHAI_LIST[i];
    }
    for (var k = 0; k < PHAI_KEYS.length; k++) {
      if (na.indexOf(PHAI_KEYS[k][0]) >= 0) return PHAI_KEYS[k][1];
    }
    return '';
  }
  // Doc mon phai + cap chuyen sinh (CS) tu bang "Nhan vat": CHI doc 1 lan khi mo app, va khi phat hien vua chuyen sinh
  // (tung cham cap 200 roi cap tut xuong duoi 200) thi doc lai de xac nhan CS moi.
  async function phaiTick(I) {
    var lv = (I && (I.lvl | 0)) || 0;
    try {
      if (!A.csDiagDone && I && I.ok && !I._fallback) {
        A.csDiagDone = true;
        var stKeys = [];
        if (A.st && typeof A.st === 'object') Object.keys(A.st).forEach(function (k) { if (/cs|sinh|cs_|rb|reb/i.test(k)) stKeys.push(k + '=' + JSON.stringify(A.st[k]).slice(0, 20)); });
        // CS tu du lieu game (neu co khoa)
        var csK = ['cs', 'csn', 'chuyenSinh', 'csCap', 'csLv'];
        for (var ck = 0; ck < csK.length; ck++) {
          var cv = (A.st && A.st[csK[ck]] !== undefined) ? A.st[csK[ck]] : (I[csK[ck]] !== undefined ? I[csK[ck]] : undefined);
          if (cv !== undefined && cv !== null && isFinite(+cv) && (+cv) > 0) { A.csLv = (+cv) | 0; window.__vlmCsLv = A.csLv; break; }
        }
        note('[CS] Chan doan: info.cs=' + JSON.stringify(I.cs) + ' | st: ' + (stKeys.join(', ') || 'khong co khoa cs') + ' | cac khoa st: ' + (A.st ? Object.keys(A.st).slice(0, 40).join(',') : '-'));
      }
    } catch (eCd) {}
    try {
      if (lv >= 200) localStorage.setItem('vlm_auto_lv200', '1');
      else if (lv > 0 && lv < 200 && localStorage.getItem('vlm_auto_lv200') === '1') {
        localStorage.removeItem('vlm_auto_lv200');
        localStorage.setItem('vlm_auto_csChk', '1');
        A.phaiAt = 0; A.phaiTry = 0;
        note('[Phai] Cap tu 200 ve ' + lv + ' -> acc vua chuyen sinh, se kiem tra bang Nhan vat de xac nhan CS');
      }
    } catch (eLs) {}
    var csChk = false;
    try { csChk = localStorage.getItem('vlm_auto_csChk') === '1'; } catch (eC0) {}
    if (A.phaiAt && !csChk) return;
    try {
      if (!A.phaiName) {
        var f = phaiDetect(String((A.st && (A.st.phai || A.st.sect || A.st.monPhai)) || (A.info && (A.info.phai || A.info.sect || A.info.monPhai)) || ''));
        if (f) A.phaiName = f;
      }
    } catch (e0) {}
    if (lv < 1) return;
    if ((A.phaiTry | 0) >= 3) return;
    if (!ranh() || isModalLocked()) return;
    if (!ready('phai_read', 5 * 60000)) return;
    // PC: bang Nhan vat la cua so noi trong trang (khong phai #modal) -> tim khung nho nhat co "Tiem nang" + "Suc manh"/"Thuoc tinh"
    var charRoot = function () {
      var md = uiModalRoot();
      if (md) return md;
      var best = null, bestLen = 1e9, ds = document.querySelectorAll('div, section');
      for (var di = 0; di < Math.min(ds.length, 3000); di++) {
        var d = ds[di];
        if (d.closest && d.closest('#chatLines, #u20lines, #logBox, #u20log')) continue;
        var t = d.textContent || '';
        if (t.length > 6000 || t.length >= bestLen) continue;
        var n = uiNorm(t);
        if (n.indexOf('tiem nang') >= 0 && (n.indexOf('suc manh') >= 0 || n.indexOf('thuoc tinh') >= 0) && isVis(d)) { best = d; bestLen = t.length; }
      }
      return best;
    };
    lockModal(30000);
    stealthObj().enter();
    try {
      if (await uiOpenNav('nhan vat')) {
        var r = await uiWait(charRoot, 2200, 120);
        var tx = r ? String(r.textContent || '') : '';
        var f2 = phaiDetect(tx);
        var mCs = /(^| )cs (\d+)( |$)/.exec(uiNorm(tx));
        if (r && (!f2 || !mCs)) {
          // Chua thay du: bam tab "Trang Bi" trong bang Nhan vat roi doc them (game chi hien noi dung khi bam vao tab)
          var tbTab = null, cands = r.querySelectorAll('button, [role="tab"], .tab, li, a, div, span');
          for (var ci = 0; ci < Math.min(cands.length, 300); ci++) {
            var ce = cands[ci];
            if (ce && ce.children && ce.children.length <= 2 && uiNorm(ce.textContent || '') === 'trang bi' && isDomUsable(ce)) { tbTab = ce; break; }
          }
          if (tbTab) {
            try { tbTab.click(); } catch (eTb) {}
            await sleep(600);
            var r2 = charRoot() || r;
            var tx2 = String(r2.textContent || '');
            if (!f2) f2 = phaiDetect(tx2);
            if (!mCs) mCs = /(^| )cs (\d+)( |$)/.exec(uiNorm(tx2));
          }
        }
        if (f2) A.phaiName = f2;
        if (mCs) { A.csLv = parseInt(mCs[2], 10) || 0; window.__vlmCsLv = A.csLv; }
        if (f2 || mCs) {
          A.phaiAt = Date.now(); A.phaiTry = 0;
          try { localStorage.removeItem('vlm_auto_csChk'); } catch (eC1) {}
          note('[Phai] ' + (A.phaiName || '?') + (mCs ? ' · CS ' + A.csLv : ' · (khong thay CS)'));
        } else {
          A.phaiTry = (A.phaiTry | 0) + 1;
          note('[Phai] Khong thay mon phai / CS trong bang Nhan vat (lan ' + A.phaiTry + ')');
        }
      } else { A.phaiTry = (A.phaiTry | 0) + 1; note('[Phai] Khong thay nut Nhan vat'); }
    } catch (eP) {
      note('[Phai] Loi: ' + (eP && eP.message ? eP.message : eP));
    } finally {
      try { var mdc = uiModalEl(); if (mdc) await closeModalCleanly(mdc); } catch (eC) {}
      stealthObj().leave();
      unlockModal();
    }
  }

  // ---------------- QUET TUI + TU MO GOI MANH ----------------
  // Moi o trong Hanh trang: bam vao -> neu popup co nut "Mo goi" cua "Goi Manh ..." thi bam (KHONG bam "Mo tat ca": game dang loi). Mo xong quet lai tu cho cu (tui doi vi tri).
  // Bang "Hong Bao" cua game: 2 dong "Hong Bao: 212 [Mo 1] [Mo x10]" va "Dai Hong Bao: 26 [Mo 1] [Mo x10]" + [Cap nhat] [Dong]
  function hbDlgBtns(root) {
    var out = [];
    try {
      var bs = root.querySelectorAll('button, [role="button"], .btn, a');
      for (var i = 0; i < bs.length; i++) {
        if (!isVis(bs[i]) || bs[i].disabled) continue;
        var lb = uiNorm(bs[i].textContent || '');
        if (lb === 'mo 1' || lb === 'mo 10' || lb === 'mo x10' || lb === 'mo x 10') out.push({ el: bs[i], ten: lb !== 'mo 1' });
      }
    } catch (e) {}
    return out;
  }
  function hbRowInfo(btn) {
    var p = btn.parentElement, hop = 0;
    while (p && hop++ < 5) {
      var nb = 0, bl = p.querySelectorAll('button, [role="button"], .btn, a');
      for (var k = 0; k < bl.length; k++) { if (/^mo /.test(uiNorm(bl[k].textContent || ''))) nb++; }
      if (nb > 2) break;
      if (nb === 2) {
        var m = /(dai )?hong bao (\d+)/.exec(uiNorm(p.textContent || ''));
        if (m) return { dai: !!m[1], n: parseInt(m[2], 10) || 0, row: p };
      }
      p = p.parentElement;
    }
    return null;
  }
  async function hbDialogRun() {
    var total = 0, guard = 0, stall = { h: 0, d: 0 }, dead = { h: false, d: false }, lastN = { h: -1, d: -1 };
    while (guard++ < 320) {
      var root = uiModalRoot();
      if (!root) break;
      var bts = hbDlgBtns(root), rows = {}, k;
      for (k = 0; k < bts.length; k++) {
        var inf = hbRowInfo(bts[k].el);
        if (!inf) continue;
        var key = inf.dai ? 'd' : 'h';
        if (!rows[key]) rows[key] = { n: inf.n, b1: null, b10: null };
        if (bts[k].ten) rows[key].b10 = bts[k].el; else rows[key].b1 = bts[k].el;
      }
      var pick = null, pk = '';
      var order = ['h', 'd'];
      for (k = 0; k < order.length; k++) {
        var r = rows[order[k]];
        if (r && r.n >= 1 && !dead[order[k]]) { pick = r; pk = order[k]; break; }
      }
      if (!pick) break;
      if (lastN[pk] === pick.n) {
        stall[pk]++;
        if (stall[pk] === 2) {
          var up = uiFindBtn(root, ['cap nhat'], { maxLen: 12 });
          if (up) { uiClick(up); await sleep(900); continue; }
        }
        if (stall[pk] >= 4) { dead[pk] = true; note('[HongBao] Bam Mo nhung so luong khong giam (' + (pk === 'd' ? 'Dai hong bao' : 'Hong bao') + ' con ' + pick.n + ') -> bo qua'); continue; }
      } else { stall[pk] = 0; }
      lastN[pk] = pick.n;
      var btn = (pick.n >= 10 && pick.b10) ? pick.b10 : (pick.b1 || pick.b10);
      if (!btn) { dead[pk] = true; continue; }
      uiClick(btn);
      total++;
      await sleep(650);
      var cfm = uiFindBtn(document, ['dong y', 'xac nhan'], { maxLen: 12 });
      if (cfm) { uiClick(cfm); await sleep(500); }
    }
    var rt = uiModalRoot();
    var cl = rt ? uiFindBtn(rt, ['dong'], { maxLen: 8 }) : null;
    if (cl) { uiClick(cl); await sleep(350); }
    return total;
  }
  async function goiMoRun() {
    var wantGoi = !!A.cfg.goiMo, wantHb = !!A.cfg.hbMo;
    // Uu tien luoi theo hinh dang (tui PC co nhieu o trong), khong duoc thi cach cu (mobile on dinh)
    var gridOf = function (root, lim) { var g0 = mailGridCells(root, lim); if (!root || root === document.body) return g0.length >= 3 ? g0 : bagGridCells(root); var g1 = bagGridCells(root); return g1.length >= g0.length ? g1 : g0; };
    var findMoRongBtnVis = function () {
      var b0 = uiFindBtn(document, ['mo rong'], { maxLen: 26 });
      if (b0) return b0;
      var els = document.querySelectorAll('button, div, span, a');
      for (var k = 0; k < els.length && k < 20000; k++) {
        var e = els[k];
        if (e.children && e.children.length > 3) continue;
        var tx = uiNorm((e.textContent || '') + ' ' + (e.getAttribute('title') || '')).replace(/^[^a-z0-9]+/, '');
        if (tx.indexOf('mo rong') !== 0 || tx.length > 26 || tx.indexOf('mo rong ruong') === 0) continue;
        if (isVis(e)) return e;
      }
      return null;
    };
    // Mo Hanh trang: uu tien nut tab data-t="inv" (mobile hien; PC co the AN nhung .click() van chay) -> cho nut "Mo rong" (dau tui, canh so o) hien.
    // Log PC build 85: bam icon theo thu tu khong mo duoc tui (nut Mo rong van an 0x0) va quet nham 15 o cua thanh khac.
    var openBag = async function () {
      var tbI = isPcUi() ? null : (document.querySelector('#tabs button[data-t="inv"]') || document.querySelector('[data-t="inv"]'));   // PC: bam icon data-n=dc (mobile: nhu 1.0.84)
      if (tbI) { try { tbI.click(); } catch (eT) { uiClick(tbI); } await sleep(650); }
      var vis = await uiWait(findMoRongBtnVis, tbI ? 1800 : 300, 150);
      if (vis) return true;
      await uiOpenNav('hanh trang');
      return !!(await uiWait(findMoRongBtnVis, 2500, 150));
    };
    // Goc tui = to tien cua nut "Mo rong" co luoi o (tranh quet nham thanh ky nang / chat)
    var bagRootOf = function () {
      var mr = findMoRongBtnVis(); if (!mr) return null;
      var bx = mr.parentElement;
      for (var h = 0; bx && h < 7; h++, bx = bx.parentElement) { if (gridOf(bx, 4000).length >= 3) return bx; }
      return null;
    };
    var bagOk = await openBag();
    if (!bagOk && !(await uiOpenNav('hanh trang'))) { note('[MoTui] Khong mo duoc Hanh trang'); return 0; }
    var bagRoot = bagOk ? bagRootOf() : null;
    if (!bagOk && ready('tui_khong_mo', 1800000)) note('[MoTui] Bam Hanh trang nhung khong thay nut "Mo rong" hien -> co the chua mo dung tui. ' + uiNavBarDiag());
    var cells = await uiWait(function () { var c = gridOf(bagRoot || document.body, 8000); return c.length >= 3 ? c : null; }, 3000, 150);
    if (!cells) { note('[MoTui] Khong thay luoi o trong Hanh trang'); return 0; }
    var opened = 0, openedHb = 0, i = 0, guard = 0, nGoi = 0, nHb = 0, nPopup = 0, sameI = 0, lastI = -1, hbHandled = false, popSeen = [];
    var page = 1, nCellsAll = 0, nSkipImg = 0, imgSeenGoi = {};
    // Nhan dien bang ANH o: nho anh cua o goi manh (va ruong ngua - cung anh) + hong bao. Da biet anh -> chi bam o co anh do (nhanh, khong bam lung tung).
    // Moi ngay quet day du 1 lan (bat ca anh moi).
    var imgKeyOf = function (c) {
      try {
        var im = c.querySelector('img'), src = im ? (im.getAttribute('src') || '') : '';
        if (!src) { var st = c.querySelector('[style*="url("]') || c; var mU = /url\(["']?([^"')]+)/.exec(String(st.getAttribute && st.getAttribute('style') || '')); src = mU ? mU[1] : ''; }
        if (!src) return '';
        if (/^data:/.test(src)) return 'data' + src.length + ':' + src.slice(-24);
        return src.split('?')[0].split('#')[0].split('/').slice(-2).join('/');
      } catch (eK) { return ''; }
    };
    var vnDayKey = function () { return new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10); };
    var imgMem = A.tuiImg || {}; try { if (!A.tuiImg) imgMem = JSON.parse(localStorage.getItem('vlm_tui_img') || '{}') || {}; } catch (eIm) { imgMem = {}; }
    A.tuiImg = imgMem;
    imgMem.goi = imgMem.goi || {}; imgMem.hb = imgMem.hb || {};
    var memSave = function () { try { localStorage.setItem('vlm_tui_img', JSON.stringify(imgMem)); } catch (eS) {} };
    var fullToday = imgMem.full === vnDayKey();
    var useImg = fullToday && (!wantGoi || Object.keys(imgMem.goi).length > 0) && (!wantHb || Object.keys(imgMem.hb).length > 0);
    // Tui: (1) luoi chinh (vd 210/240) -> (2) bam "Mo rong" -> phan "Mo rong ruong" co trang 1/2/3 va luoi rieng.
    // Trang CHUA MUA co icon khoa (bam vao se hien "Mo voi 200 KNB") -> BO QUA, chi quet trang da mo khoa. KHONG bao gio bam "Mo voi ... KNB".
    var scanRoot = document.body, extRoot = null, extPages = null, extIdx = -1, label = 'tui chinh';
    var findExtRoot = function () {
      var els = document.querySelectorAll('div, span, p, h3, h4, b');
      for (var k = 0; k < els.length && k < 5000; k++) {
        var e = els[k];
        if (e.children && e.children.length > 2) continue;
        if (uiNorm(e.textContent || '') !== 'mo rong ruong' || !isVis(e)) continue;
        var box = e.parentElement, hop = 0;
        while (box && hop++ < 4 && gridOf(box, 2000).length < 3) box = box.parentElement;
        if (box && gridOf(box, 2000).length >= 3) return box;
        // PC (anh 08/12 01:46): 'Mo rong ruong' la CUA SO RIENG (tieu de + tab 1 / 2🔒 / 3🔒 + luoi + nut 'Dong lai'); trang trong
        // -> o khong co anh nen mailGridCells khong nhan ra luoi. Lay to tien GAN NHAT co nut trang '1' va nut 'Dong lai'.
        var w = e.parentElement;
        for (var h2 = 0; w && h2 < 6; h2++, w = w.parentElement) {
          var wt = uiNorm(w.textContent || '');
          if (wt.indexOf('dong lai') >= 0 && extPageBtns(w).length) return w;
        }
        return box || e.parentElement;
      }
      return null;
    };
    // Nut "Mo rong" (canh so o, vd 210/240) co the la div/span gan su kien, khong phai <button> -> tim rong hon uiFindBtn
    var findMoRongBtn = function () {
      var b0 = uiFindBtn(document, ['mo rong'], { maxLen: 26 });   // nut that: chu 'Mo rong' + title 'Mo rong ruong'
      if (b0) return b0;
      // Rong hon: moi phan tu (ke ca icon co title/data-tip) co chu BAT DAU bang "mo rong" (vd "Mo rong ▾", "+ Mo rong", "Mo rong (3)")
      var els = document.querySelectorAll('*'), hidden = null;
      for (var k = 0; k < els.length && k < 20000; k++) {
        var e = els[k];
        if (e.children && e.children.length > 3) continue;
        var tx = uiNorm((e.textContent || '') + ' ' + (e.getAttribute('title') || '') + ' ' + (e.getAttribute('aria-label') || '') + ' ' + (e.getAttribute('data-tip') || ''));
        tx = tx.replace(/^[^a-z0-9]+/, '');
        if (tx.indexOf('mo rong') !== 0 || tx.length > 20 || tx.indexOf('mo rong ruong') === 0) continue;
        if (isVis(e)) return e;
        if (!hidden) hidden = e;
      }
      if (hidden) { try { hidden.scrollIntoView({ block: 'center' }); } catch (eSc) {} if (isVis(hidden)) return hidden; }
      return null;
    };
    // Chan doan khi khong thay "Mo rong": liet ke moi cho co chu "rong" + cac nhan ngan quanh luoi tui
    var moRongDiag = function () {
      var out = [], els = document.querySelectorAll('*');
      for (var k = 0; k < els.length && k < 20000 && out.length < 8; k++) {
        var e = els[k];
        if (e.children && e.children.length > 3) continue;
        var tx = uiNorm((e.textContent || '') + ' ' + (e.getAttribute('title') || '') + ' ' + (e.getAttribute('data-tip') || ''));
        if (tx.indexOf('rong') < 0 || tx.length > 40) continue;
        var r = e.getBoundingClientRect();
        out.push(e.tagName.toLowerCase() + '"' + tx + '"' + (isVis(e) ? '' : '(an)') + Math.round(r.width) + 'x' + Math.round(r.height));
      }
      var g = mailGridCells(document.body, 8000), around = '';
      if (g.length) { var gp = g[0].parentElement; for (var h = 0; h < 3 && gp && gp.parentElement; h++) gp = gp.parentElement; around = uiLabelsDump(gp, 14); }
      return 'chu co "rong": ' + (out.join(' | ') || 'khong co') + ' || nhan quanh luoi: ' + (around || '-');
    };
    var extPageBtns = function (root) {
      var out = [], seen = {}, gridCells = gridOf(root, 2000);
      var els = root.querySelectorAll('button, [role="button"], li, a, div, span');
      for (var k = 0; k < els.length && k < 3000; k++) {
        var e = els[k];
        var raw = String(e.textContent || '').trim();
        // CHI nhan nut trang dang '1' / '2🔒' (log 02:14: chu '10', '12'... bi nhan nham la trang 1 'da khoa' -> bo qua ca trang 1)
        var m = /^([1-9])\s*(🔒|\uD83D\uDD12)?$/.exec(raw);
        if (!m || !isVis(e) || seen[m[1]]) continue;
        var r = e.getBoundingClientRect();
        if (r.width > 80 || r.height > 60) continue;
        if (gridCells.some(function (c) { return c.contains(e); })) continue;   // so luong tren o do
        var locked = !!m[2] || /lock|khoa|locked/i.test(String(e.className || '') + ' ' + (e.innerHTML || '')) || /🔒/.test(e.textContent || '');
        seen[m[1]] = 1;
        out.push({ n: +m[1], el: e, locked: locked });
      }
      out.sort(function (x, y) { return x.n - y.n; });
      return out;
    };
    for (;;) {
    while (i < cells.length && guard++ < 600) {
      if (!document.contains(cells[i])) {
        cells = gridOf(scanRoot, 8000);
        if (i >= cells.length) break;
      }
      if (i === lastI) { if (++sameI > 40) { i++; sameI = 0; continue; } } else { lastI = i; sameI = 0; }
      if (!bagCellHasItem(cells[i])) { i++; continue; }   // o trong (tui PC 17/60) -> bo qua, khong bam
      var ik = imgKeyOf(cells[i]);
      if (useImg && !((wantGoi && imgMem.goi[ik]) || (wantHb && imgMem.hb[ik]))) { nSkipImg++; i++; continue; }
      uiClick(cells[i]);
      await sleep(320);
      var md = uiModalRoot();
      var t = md ? uiNorm(md.textContent || '') : '';
      var hasPopup = md ? (!!uiFindBtn(md, ['khoe', 'cho', 'thu'], { maxLen: 8 }) || (t.indexOf('dang co') >= 0 && !!uiFindBtn(md, ['dong'], { maxLen: 8 }))) : false;
      if (hasPopup) nPopup++;
      if (md && popSeen.length < 5) popSeen.push('o' + (i + 1) + ': ' + t.slice(0, 45) + ' [' + uiLabelsDump(md, 6) + ']');
      var allBtn = (wantGoi && md) ? uiFindBtn(md, ['mo goi'], { maxLen: 14 }) : null;
      if (wantGoi && !allBtn) {
        // Khung goi manh co the KHONG nam trong #modal (khung noi rieng) -> tim nut "Mo goi" o ca trang, kiem tra chu "manh" quanh nut
        var gAny = uiFindBtn(document, ['mo goi'], { maxLen: 14 });
        if (gAny) {
          var box = gAny.parentElement, hop = 0, bt = '';
          while (box && hop++ < 6) { bt = uiNorm(box.textContent || ''); if (bt.indexOf('manh') >= 0 && bt.indexOf('goi') >= 0) break; box = box.parentElement; }
          if (bt.indexOf('manh') >= 0 && bt.indexOf('goi') >= 0) { allBtn = gAny; md = box; t = bt; }
        }
      }
      if (wantGoi && md && !allBtn && t.indexOf('manh') >= 0 && t.indexOf('goi') >= 0 && ready('goi_nobtn', 600000)) {
        note('[MoTui] O ' + (i + 1) + ' la goi manh nhung khong thay nut "Mo goi". Nut dang thay: ' + uiLabelsDump(md, 14));
      }
      if (ik && md && (t.indexOf('ruong ngua') >= 0 || (t.indexOf('manh') >= 0 && t.indexOf('goi') >= 0 && allBtn))) { if (!imgMem.goi[ik]) { imgMem.goi[ik] = 1; memSave(); } imgSeenGoi[ik] = 1; }
      if (ik && md && t.indexOf('hong bao') >= 0 && t.indexOf('dang co') >= 0 && !imgMem.hb[ik]) { imgMem.hb[ik] = 1; memSave(); }
      if (allBtn && t.indexOf('manh') >= 0 && t.indexOf('goi') >= 0) {
        nGoi++;
        var label = uiNorm(allBtn.textContent || '').slice(0, 30);
        var clicksG = 0;
        while (allBtn && clicksG++ < 60) {
          uiClick(allBtn);
          await sleep(700);
          var cf = uiFindBtn(document, ['dong y', 'xac nhan'], { maxLen: 12 });
          if (cf) { uiClick(cf); await sleep(600); }
          opened++;
          var mdN = uiModalRoot();
          var tN = mdN ? uiNorm(mdN.textContent || '') : '';
          allBtn = (mdN && tN.indexOf('manh') >= 0 && tN.indexOf('goi') >= 0) ? uiFindBtn(mdN, ['mo goi'], { maxLen: 14 }) : null;
          if (!allBtn) {
            var gN = uiFindBtn(document, ['mo goi'], { maxLen: 14 });
            if (gN && gN.parentElement && uiNorm((gN.closest('div') || gN.parentElement).parentElement ? (gN.closest('div') || gN.parentElement).parentElement.textContent : '').indexOf('manh') >= 0) allBtn = gN;
          }
        }
        note('[MoTui] Da bam "' + label + '" (o ' + (i + 1) + ')');
        var mdA = uiModalRoot();
        if (mdA && uiFindBtn(mdA, ['khoe'], { maxLen: 8 })) { var xA = document.getElementById('mClose'); if (xA) { uiClick(xA); await sleep(300); } }
        await sleep(400);
        cells = gridOf(scanRoot, 8000);   // tui doi cho -> quet lai, giu nguyen vi tri i
        continue;
      }
      // Hong bao / Dai hong bao: popup do co nut "Dung" -> mo bang "Hong Bao" (Mo 1 / Mo x10) -> bam het
      if (wantHb && !hbHandled) {
        var hbDlg = (md && hbDlgBtns(md).length) ? md : null;
        if (!hbDlg && md && t.indexOf('hong bao') >= 0 && t.indexOf('dang co') >= 0) {
          var dBtn = uiFindBtn(md, ['dung'], { maxLen: 8 });
          if (dBtn) {
            uiClick(dBtn);
            await sleep(500);
            hbDlg = await uiWait(function () { var r0 = uiModalRoot(); return (r0 && hbDlgBtns(r0).length) ? r0 : null; }, 2500, 150);
            if (!hbDlg) note('[HongBao] Bam "Dung" nhung khong thay bang Mo 1 / Mo x10. Nut dang thay: ' + uiLabelsDump(uiModalRoot() || document, 14));
          }
        }
        if (hbDlg) {
          nHb++;
          var nOpen = await hbDialogRun();
          openedHb += nOpen;
          hbHandled = true;
          note('[HongBao] Da bam Mo ' + nOpen + ' lan (Mo 1 / Mo x10) cho Hong bao + Dai hong bao');
          var mdH = uiModalRoot();
          if (mdH && !hbDlgBtns(mdH).length && uiFindBtn(mdH, ['dong'], { maxLen: 8 }) && mdH.textContent.indexOf('Đang có') >= 0) { var cH = uiFindBtn(mdH, ['dong'], { maxLen: 8 }); if (cH) { uiClick(cH); await sleep(300); } }
          await sleep(400);
          cells = gridOf(scanRoot, 8000);
          continue;
        }
      }
      if (hasPopup) { var cx0 = uiFindBtn(md, ['dong'], { maxLen: 8 }); var x = cx0 || document.getElementById('mClose'); if (x) { uiClick(x); await sleep(220); } }
      i++;
    }
    nCellsAll += cells.length;
    if (guard >= 600) break;
    try { var mdP = uiModalEl(); if (mdP) await closeModalCleanly(mdP); } catch (eMp) {}
    if (!extRoot) {
      // Xong tui chinh -> bam "Mo rong" de hien cac trang ruong mo rong
      extRoot = findExtRoot();
      if (!extRoot) {
        var moRong = findMoRongBtn();
        if (!moRong) {
          // Nut "Mo rong" nam tren cung tui, canh so o (vd 237/240). Log 18:10: nut co nhung AN (0x0) vi tui da bi dong khi quet -> mo lai Hanh trang roi tim lai
          await openBag();
          moRong = await uiWait(findMoRongBtn, 2500, 150);
        }
        if (!moRong) { note('[MoTui] Khong thay nut "Mo rong" o tui do -> chi quet duoc tui chinh. ' + moRongDiag().slice(0, 500)); break; }
        // Chi bam khi CHUA thay phan "Mo rong ruong" (da mo san thi khong bam -> tranh bam lai lam dong mat).
        // "Mo rong" la nut bat/tat: bam xong ma van khong thay (vd lan bam vua roi lai dong) -> bam lai 1 lan nua.
        try { moRong.click(); } catch (eMr) { uiClick(moRong); }
        await sleep(700);
        extRoot = await uiWait(findExtRoot, 2000, 150);
        if (!extRoot) {
          var moRong2 = findMoRongBtn();
          if (moRong2) { try { moRong2.click(); } catch (eMr2) { uiClick(moRong2); } await sleep(700); extRoot = await uiWait(findExtRoot, 2000, 150); }
        }
        if (!extRoot) { note('[MoTui] Da bam "Mo rong" (2 lan) nhung khong thay phan "Mo rong ruong"'); break; }
      }
      extPages = extPageBtns(extRoot);
      var lockedN = extPages.filter(function (pp) { return pp.locked; }).map(function (pp) { return pp.n; });
      extPages = extPages.filter(function (pp) { return !pp.locked; });
      if (lockedN.length) note('[MoTui] Ruong mo rong: bo qua trang chua mo khoa ' + lockedN.join(', '));
      extIdx = -1;
    }
    extIdx++;
    if (!extPages || extIdx >= extPages.length) break;
    var pgB = extPages[extIdx];
    if (!pgB.el.isConnected) { var again = extPageBtns(findExtRoot() || extRoot).filter(function (pp) { return pp.n === pgB.n && !pp.locked; }); if (!again.length) break; pgB = again[0]; }
    uiClick(pgB.el);
    await sleep(700);
    extRoot = findExtRoot() || extRoot;
    // An toan: neu lo hien nut "Mo voi ... KNB" (trang chua mua) thi dung, khong bam gi
    if (uiFindBtn(extRoot, ['mo voi'], { maxLen: 24 })) { note('[MoTui] Trang ' + pgB.n + ' chua mo khoa (hien nut Mo voi KNB) -> bo qua'); break; }
    page++;
    label = 'ruong mo rong trang ' + pgB.n;
    scanRoot = extRoot;
    cells = gridOf(scanRoot, 8000);
    i = 0; lastI = -1; sameI = 0;
    if (cells.length < 3) cells = [];   // trang trong (khong co do) -> sang trang ke, khong dung ca vong
    }
    if (!useImg && guard < 600) { imgMem.full = vnDayKey(); memSave(); }
    if (wantGoi && !nGoi && popSeen.length) note('[MoTui] Khong nhan ra goi manh. Khung da gap: ' + popSeen.join(' || ').slice(0, 420));
    note('[MoTui] Quet ' + nCellsAll + ' o / ' + page + ' trang (' + (wantGoi ? 'mo goi manh BAT' : 'mo goi manh TAT') + ', ' + (wantHb ? 'hong bao BAT' : 'hong bao TAT') + '): mo goi manh ' + opened + ' lan, hong bao ' + openedHb + ' lan (' + nGoi + ' o goi, ' + nHb + ' o hong bao, ' + nPopup + ' o co popup)' + (useImg ? ' | nhan anh: bo qua ' + nSkipImg + ' o khac anh' : ' | quet day du, anh goi/ruong: ' + (Object.keys(imgSeenGoi).join(', ') || 'chua gap')));
    return opened + openedHb;
  }
  async function goiMoTick(I) {
    if (!A.cfg.goiMo && !A.cfg.hbMo) return;
    // Nut 'Mo goi ngay' (cai dat): goiMoNowAt moi -> quet tui ngay, bo qua cho 15 phut
    var gNow = Number(A.cfg.goiMoNowAt) || 0;
    if (gNow > (A.goiNowSeen || 0)) { A.goiNowSeen = gNow; delete A.cool.goi_mo; note('[MoTui] Mo goi NGAY theo yeu cau'); }
    if (I && (I.lvl | 0) > 0 && (I.lvl | 0) < 20) return;
    if (!ranh() || isModalLocked()) return;
    if (!ready('goi_mo', 15 * 60000)) return;
    lockModal(240000);
    stealthObj().enter();
    try { await goiMoRun(); }
    catch (eG) { note('[MoTui] Loi: ' + (eG && eG.message ? eG.message : eG)); }
    finally {
      try { var mdc = uiModalEl(); if (mdc) await closeModalCleanly(mdc); } catch (eC) {}
      stealthObj().leave();
      unlockModal();
    }
  }

  // ---------------- BOSS TUAN (Nhiem vu -> Boss tuan): danh toi khi dat hang S (hoac het 3 luot) roi nhan ruong tuan ----------------
  function btWeekKey() {
    var d = new Date(Date.now() + 7 * 3600000);
    var wd = (d.getUTCDay() + 6) % 7;   // 0 = Thu hai
    return Math.floor((d.getTime() - wd * 86400000) / 86400000);
  }
  function btStoreKey() { return 'vlm_auto_bosstuan' + (typeof dayWho === 'function' && dayWho() ? '_' + dayWho() : ''); }
  function btWeekDone() { try { return localStorage.getItem(btStoreKey()) === String(btWeekKey()); } catch (e) { return !!(A.btDoneWk === btWeekKey()); } }
  function btSetDone() { A.btDoneWk = btWeekKey(); try { localStorage.setItem(btStoreKey(), String(btWeekKey())); } catch (e) {} }
  // Doc hang dat duoc: o muc "Hang tuan" game to khung vang quanh 1 trong 4 the S/A/B/C. Tim the co khung vang (hoac the duy nhat khac kieu voi 3 the con lai)
  function btRankFromTiles(root) {
    var info = { letter: '', dump: '' };
    try {
      var tiles = {}, els = root.querySelectorAll('div, span, b, i, em, strong, td'), cnt = 0;
      for (var i = 0; i < els.length && cnt < 4000; i++, cnt++) {
        var el = els[i];
        if (el.children && el.children.length > 0) continue;
        var tx = String(el.textContent || '').trim();
        if (!/^[SABC]$/.test(tx) || tiles[tx] || !isVis(el)) continue;
        var card = el.parentElement, d = 0;
        while (card && d < 5 && card !== root) {
          var nt = uiNorm(card.textContent || '');
          if (nt.length > 40 && (nt.indexOf('vat pham') >= 0 || nt.indexOf('khac') >= 0 || nt.indexOf('trang bi') >= 0)) break;
          card = card.parentElement; d++;
        }
        if (!card || card === root) card = el.parentElement || el;
        tiles[tx] = { badge: el, card: card };
      }
      var letters = Object.keys(tiles);
      if (letters.length < 2) return info;
      var sigs = {}, golds = [], parts = [];
      var isGold = function (str) {
        var re = /rgba?\((\d+),\s*(\d+),\s*(\d+)/g, m;
        while ((m = re.exec(str || ''))) { var r = +m[1], g = +m[2], b = +m[3]; if (r >= 170 && g >= 120 && b <= 110 && r - b >= 90) return true; }
        return false;
      };
      letters.forEach(function (L) {
        var T = tiles[L], sig = '', gold = false;
        [T.card, T.badge].forEach(function (n) {
          var cs = window.getComputedStyle(n);
          var part = cs.borderTopColor + '|' + cs.borderTopWidth + '|' + cs.boxShadow + '|' + cs.outlineColor + '|' + cs.outlineWidth + '|' + cs.backgroundColor + '|' + String(n.className || '');
          sig += part + '#';
          if (isGold(cs.borderTopColor) && parseFloat(cs.borderTopWidth) > 0 || isGold(cs.boxShadow) || (isGold(cs.outlineColor) && parseFloat(cs.outlineWidth) > 0)) gold = true;
        });
        sigs[L] = sig;
        if (gold) golds.push(L);
        parts.push(L + (gold ? '*' : '') + ':' + sig.replace(/rgba?\(([^)]*)\)/g, '[$1]').slice(0, 70));
      });
      info.dump = parts.join(' ; ').slice(0, 360);
      if (golds.length === 1) { info.letter = golds[0]; return info; }
      var uniq = letters.filter(function (L) { return letters.filter(function (K) { return sigs[K] === sigs[L]; }).length === 1; });
      if (uniq.length === 1 && letters.length >= 3) info.letter = uniq[0];
    } catch (e) {}
    return info;
  }
  function btClaimBtn(root) {
    var list = root.querySelectorAll('button, [role="button"], .btn');
    for (var i = 0; i < list.length; i++) {
      var el = list[i];
      if (!isVis(el)) continue;
      if (uiNorm(el.textContent || '').indexOf('nhan ruong tuan') < 0) continue;
      var dis = el.disabled || el.getAttribute('aria-disabled') === 'true' || /disabled|dis\b|off|locked/.test(String(el.className || ''));
      return { el: el, enabled: !dis };
    }
    return null;
  }
  // Co can danh Boss Tuan bay gio khong (bam "Danh ngay" chua xu ly, hoac da bat + xong hoat dong ngay + tuan nay chua xong)
  function btWantNow(dailyDone) {
    if (A.btBlockUntil && Date.now() < A.btBlockUntil) return false;
    var nowAtB = Number(A.cfg.bossTuanNowAt) || 0, seenB = 0;
    try { seenB = parseInt(localStorage.getItem('vlm_auto_btNowSeen') || '0', 10) || 0; } catch (e) {}
    if (A.btForce || (nowAtB > 0 && nowAtB > seenB)) return true;
    if (A.cfg.thapNeDon) return false;   // CHI Leo Thap: bo qua Boss Tuan tu dong (bam "Danh ngay" van danh)
    return !!(A.cfg.bossTuan && dailyDone && !btWeekDone());
  }
  // Loi 3 lan lien tiep -> tam dung 30 phut de acc quay lai lam viec khac (khong ket mai o Luyen Cong)
  function btFail(why) {
    A.btFail = (A.btFail | 0) + 1;
    if (A.btFail >= 3) {
      A.btFail = 0; A.btForce = false; A.btBlockUntil = Date.now() + 30 * 60000;
      note('[BossTuan] Loi 3 lan (' + why + ') -> tam dung 30 phut');
      sysAlert('Boss Tuần', 'Không đánh được Boss Tuần (' + why + '). Tạm dừng 30 phút, bấm "Đánh ngay" để thử lại.');
    }
  }
  async function bossTuanTick(I) {
    var nowAtB = Number(A.cfg.bossTuanNowAt) || 0, seenB = 0;
    try { seenB = parseInt(localStorage.getItem('vlm_auto_btNowSeen') || '0', 10) || 0; } catch (eSb) {}
    if (nowAtB > 0 && nowAtB > seenB) {
      A.btForce = true;
      try { localStorage.setItem('vlm_auto_btNowSeen', String(nowAtB)); } catch (eSb2) {}
      try { localStorage.removeItem(btStoreKey()); } catch (eSb3) {}
      A.btDoneWk = 0; A.cool.boss_tuan = 0; A.btBlockUntil = 0; A.btFail = 0;
      note('[BossTuan] Bam "Danh ngay": uu tien danh Boss Tuan truoc moi viec');
    }
    if (!A.cfg.bossTuan && !A.btForce) return;
    var now = Date.now();
    if (A.btFightUntil && now < A.btFightUntil) return;
    if (btWeekDone()) { A.btForce = false; return; }
    if (I && (I.lvl | 0) > 0 && (I.lvl | 0) < 20) return;
    if (A.btBlockUntil && now < A.btBlockUntil && !A.btForce) return;
    // Chet / dang danh Sat Thu: cho
    if (I && (I.dead || I.sat)) {
      if (A.btForce && ready('bt_wait', 60000)) note('[BossTuan] Cho danh ngay: acc dang ' + (I.dead ? 'chet' : 'danh Sat Thu') + ', se danh khi xong');
      return;
    }
    if (!A.dailyDoneNow && !A.btForce) return;
    if (A.cfg.thapNeDon && !A.btForce) return;
    // Chi danh o che do Luyen Cong (Thap/Pho Ban/Nhiem vu khong co nut Khieu chien). Chuyen che do do ham che do lo (btWantNow).
    var dmB = readDomModeFallback();
    if ((I && (I.dg || I.tower)) || isInTowerNow() || (dmB && dmB !== 'farm')) {
      if (ready('bt_wait_farm', 60000)) note('[BossTuan] Cho ve Luyen Cong roi moi danh');
      return;
    }
    if (!ranh() || isModalLocked() || isUserControlling(5000)) return;
    if (typeof getActiveBossHkSlot === 'function' && getActiveBossHkSlot()) return;
    if (!ready('boss_tuan', 45000)) return;
    // Bang Nhiem vu tren mobile la KHUNG trong trang (thanh duoi), khong phai cua so bat len -> tim nhu startBoatTrip
    var btPaneRoot = function () {
      var md = document.getElementById('modal');
      if (md && !md.classList.contains('hidden')) return document.getElementById('mBody') || md;
      var pIds = ['t-quest', 'p-quest', 'questPane', 'questTab', 'nvPane'];
      for (var pi = 0; pi < pIds.length; pi++) { var pe = document.getElementById(pIds[pi]); if (pe && isDomUsable(pe)) return pe; }
      return null;
    };
    // Muc "Boss tuan · Boss HK": nut/the bat ky (ca div gan su kien), bo qua thanh dieu huong
    var btFindSub = function (r) {
      var b0 = uiFindBtn(r || document, ['boss tuan'], { loose: true, maxLen: 40 });
      if (b0) return b0;
      var els = (r || document).querySelectorAll('div, span, li, a, button');
      var cap = Math.min(els.length, 1500);
      for (var i = 0; i < cap; i++) {
        var el = els[i];
        if (!el || !isDomUsable(el) || el.id === 'vlmAuto' || el.id === 'mswBtn') continue;
        if (el.closest && el.closest('#tabs, #u20bar, #modeSw, #mswMenu, #logBox, #chatLines')) continue;
        if (el.children && el.children.length > 4) continue;
        var tx = uiNorm(el.textContent || '');
        if (tx.length <= 40 && tx.indexOf('boss tuan') === 0) return el;
      }
      return null;
    };
    // Khung chua thong tin Boss tuan: leo len tu nut Khieu chien / muc Boss tuan toi khi gap "luot con"
    var btInfoRoot = function (from, fallback) {
      var n = from, k = 0;
      while (n && n !== document.body && k++ < 14) { if (/luot con/.test(uiNorm(n.textContent || ''))) return n; n = n.parentElement; }
      return fallback;
    };
    var prevTabBt = document.querySelector('#tabs .on, #tabs .active, #tabs [aria-selected="true"], #u20bar .on, #u20bar .active');
    var qBtnBt = null, openedMoreBt = null;
    lockModal(60000);
    stealthObj().enter();
    try {
      var root = btPaneRoot();
      var sub = root ? btFindSub(root) : null;
      if (!sub) {
        qBtnBt = findGameNavButton('quest');
        if (!qBtnBt) {
          var mbBt = findMoreNavButton();
          if (mbBt) { openedMoreBt = mbBt; try { mbBt.click(); } catch (eMb) {} await sleep(240); qBtnBt = findGameNavButton('quest'); }
        }
        if (qBtnBt) { try { qBtnBt.click(); } catch (eQ0) { uiClick(qBtnBt); } }
        else { await uiOpenNav('nhiem vu'); }
        sub = await uiWait(function () { var r0 = btPaneRoot(); return (r0 && btFindSub(r0)) || btFindSub(null); }, 2500, 120);
        root = btPaneRoot() || (sub ? sub.parentElement : null);
      }
      if (!sub) { note('[BossTuan] Khong mo duoc bang Nhiem vu / khong thay muc Boss tuan' + (root ? '. Nut dang thay: ' + uiLabelsDump(root, 16) : '')); btFail('không thấy mục Boss tuần trong bảng Nhiệm vụ'); return; }
      try { stealthObj().hideNode(root || sub); } catch (eH) {}
      uiClick(sub);
      await sleep(800);
      var fb0 = await uiWait(function () { return uiFindBtn(btPaneRoot() || document, ['khieu chien'], { maxLen: 16 }); }, 2500, 120);
      root = btInfoRoot(fb0 || sub, btPaneRoot() || root || document.body);
      var t = uiNorm(root.textContent || '').replace(/\s+/g, ' ');
      // Doc tren chu GIU dau '/' va '—' (uiNorm xoa mat '/' nen truoc day khong bao gio doc duoc "Luot con 3/3";
      // va "Hang tuan —" chua co hang thi KHONG duoc lay nham chu S cua o phan thuong ben duoi)
      var tRaw = noAccent(root.textContent || '').replace(/\s+/g, ' ');
      var mL = /luot con\s*:?\s*(\d+)\s*\/\s*(\d+)/.exec(tRaw);
      var mH = /hang tuan\s*:?\s*([sabc])(?![a-z0-9])/.exec(tRaw);
      var luot = mL ? parseInt(mL[1], 10) : -1;
      var hang = mH ? mH[1].toUpperCase() : '';
      var tileInfo = btRankFromTiles(root);
      if (!hang && tileInfo.letter) hang = tileInfo.letter;
      if (A.btLastDump !== tileInfo.dump) { A.btLastDump = tileInfo.dump; note('[BossTuan] The hang: ' + (tileInfo.dump || 'khong thay the S/A/B/C') + ' => ' + (tileInfo.letter || '-')); }
      var claim = btClaimBtn(root);
      if (A.btLastLuot !== luot || A.btLastHang !== hang) { A.btLastLuot = luot; A.btLastHang = hang; note('[BossTuan] Luot con ' + (luot >= 0 ? luot : '?') + '/3 | hang tuan: ' + (hang || '-') + ' | nut nhan ruong: ' + (claim ? (claim.enabled ? 'sang' : 'toi') : 'khong thay')); }
      // Nut da doi thanh "Da nhan ruong tuan" -> tuan nay xong, KHONG khieu chien them
      var claimedEl = null, cbs = root.querySelectorAll('button, [role="button"], .btn');
      for (var cbi = 0; cbi < cbs.length; cbi++) { if (isVis(cbs[cbi]) && uiNorm(cbs[cbi].textContent || '').indexOf('da nhan ruong') === 0) { claimedEl = cbs[cbi]; break; } }
      if (claimedEl) {
        note('[BossTuan] Nut "Da nhan ruong tuan" -> tuan nay da nhan ruong, bo qua (khong danh them)');
        btSetDone(); A.btForce = false;
        return;
      }
      if (luot < 0) { note('[BossTuan] Khong doc duoc "Luot con" - bo qua lan nay: ' + t.slice(0, 80)); btFail('không đọc được số lượt'); return; }
      // Chi danh toi da 2 luot (de lai luot cuoi cho nguoi choi tu set do): dat S thi nhan ruong; con <=1 luot ma chua S thi dung, KHONG nhan ruong
      if (hang !== 'S' && luot === 1) {
        note('[BossTuan] Da danh 2 luot, hang ' + (hang || '?') + ' chua dat S -> dung, de lai 1 luot cho ban tu danh');
        sysAlert('Boss Tuần', 'Đã đánh 2 lượt, hạng ' + (hang || '?') + ' chưa đạt S. Còn 1 lượt để bạn tự đánh rồi nhận rương.');
        btSetDone(); A.btForce = false;
        return;
      }
      var stop = (hang === 'S') || luot === 0;
      if (stop) {
        if (claim && claim.enabled) {
          await uiScrollTo(claim.el);
          try { claim.el.click(); } catch (eCl0) { uiClick(claim.el); }
          await sleep(900);
          var cf = uiFindBtn(document, ['dong y', 'xac nhan'], { maxLen: 12 });
          if (cf) { uiClick(cf); await sleep(600); }
          note('Da nhan ruong Boss Tuan (hang ' + (hang || '?') + ', con ' + luot + ' luot)');
          sysAlert('Boss Tuần', 'Đã nhận rương tuần (hạng ' + (hang || '?') + ')');
        } else {
          note('[BossTuan] Xong tuan nay (hang ' + (hang || '?') + ', luot ' + luot + '), khong con ruong de nhan');
        }
        btSetDone(); A.btForce = false;
        return;
      }
      var fb = fb0 || uiFindBtn(root, ['khieu chien'], { maxLen: 16 });
      if (!fb) { note('[BossTuan] Khong thay nut Khieu chien. Nut dang thay: ' + uiLabelsDump(root, 16)); btFail('không thấy nút Khiêu chiến'); return; }
      await uiScrollTo(fb);   // nut Khieu chien nam cuoi bang, phai keo xuong
      // Bam DUNG 1 lan (uiClick gui nhieu su kien click -> co the ton nhieu luot)
      try { fb.click(); } catch (eFb) { uiClick(fb); }
      await sleep(900);
      var cf2 = uiFindBtn(document, ['dong y', 'xac nhan'], { maxLen: 12 });
      if (cf2) { uiClick(cf2); await sleep(500); }
      A.btFightUntil = Date.now() + 110000; A.btFail = 0;   // mot luot toi da ~75s + thoi gian hien ket qua
      note('Khieu chien Boss Tuan (luot con ' + luot + '/3, danh toi da 2 luot, hang hien tai ' + (hang || '-') + ')');
    } catch (eBt) {
      note('[BossTuan] Loi: ' + (eBt && eBt.message ? eBt.message : eBt));
    } finally {
      try {
        var mdc = uiModalEl();
        if (mdc) await closeModalCleanly(mdc);
        else if (prevTabBt && prevTabBt.isConnected && prevTabBt !== qBtnBt) { try { prevTabBt.click(); } catch (ePr) {} }
        if (openedMoreBt && openedMoreBt.isConnected) {
          var popBt = document.querySelector('#u20pop, .u20-pop, .u20-more, .more-menu, [data-more-pop]');
          if (popBt && isDomUsable(popBt)) { try { openedMoreBt.click(); } catch (eMp) {} }
        }
      } catch (eC) {}
      stealthObj().leave();
      unlockModal();
    }
  }

  // ---------------- TO DOI ----------------
  function partySplitNames(raw) {
    var out = [], parts = String(raw || '').split(/[,;\n]+/);
    for (var i = 0; i < parts.length; i++) {
      var n = parts[i].trim();
      if (n) out.push(n);
    }
    return out;
  }

  // Thanh vien: bam "Dong y" khi co loi moi vao to doi (chi tu dung nguoi neu da dat ten chu to doi)
  function partyInviteWatcherTick() {
    try {
      if (!A.cfg.on || A.cfg.partyRole !== 'MEMBER') return;
      // PC: loi moi chi hien khi BAM icon To doi (user 08/12). Icon co dau bao (so / cham do) -> bam mo (30s/lan)
      if (isPcUi()) {
        var dI = pcNavIcon('to doi');
        if (dI && ready('party_pc_icon', 30000)) {
          var badge = dI.querySelector('[class*="badge"], [class*="dot"], [class*="red"], [class*="num"], [class*="cnt"], sup, i');
          var hasB = (badge && isVis(badge)) || /\d/.test(String(dI.textContent || ''));
          if (hasB) { try { dI.click(); } catch (eDi) {} if (ready('party_pc_note', 300000)) note('[ToDoi] PC: icon To doi co bao -> bam mo de nhan loi moi'); }
          else A.cool.party_pc_icon = Date.now() - 30000 + 10000;   // khong co bao -> 10s sau xem lai
        }
      }
      var leader = uiNorm(A.cfg.partyLeader || '');
      var btns = document.querySelectorAll('button, [role="button"]');
      for (var i = 0; i < btns.length && i < 600; i++) {
        var b = btns[i];
        if (!isVis(b) || b.disabled) continue;
        if (uiNorm(b.textContent || '') !== 'dong y') continue;
        var box = b.parentElement, hop = 0, txt = '';
        while (box && hop++ < 4) {
          txt = uiNorm(box.textContent || '');
          if (txt.indexOf('moi ban vao to doi') >= 0 || (isPcUi() && txt.indexOf('to doi') >= 0 && txt.indexOf('moi') >= 0)) break;
          box = box.parentElement;
        }
        if (!box || !(txt.indexOf('moi ban vao to doi') >= 0 || (isPcUi() && txt.indexOf('to doi') >= 0 && txt.indexOf('moi') >= 0))) continue;
        if (leader && txt.indexOf(leader) < 0) {
          if (ready('party_skip_note', 60000)) note('[ToDoi] Bo qua loi moi: khong phai tu "' + A.cfg.partyLeader + '"');
          continue;
        }
        if (!ready('party_accept', 3000)) return;
        uiClick(b);
        note('[ToDoi] Da bam Dong y loi moi to doi');
        return;
      }
    } catch (e) {}
  }
  try {
    if (window.__vlmPartyWatch) clearInterval(window.__vlmPartyWatch);
    window.__vlmPartyWatch = setInterval(partyInviteWatcherTick, 2500);
  } catch (eW) {}

  // Thanh vien: bo tich "Tu tu choi loi moi to doi" neu dang bat (1 lan / 30 phut)
  async function partyMemberSetup() {
    var root = await uiOpenNavModal('to doi', true);
    if (!root) return;
    var ins = root.querySelectorAll('input[type="checkbox"]');
    for (var i = 0; i < ins.length; i++) {
      var p = ins[i].parentElement;
      var tx = uiNorm((p ? p.textContent : '') || '');
      if (tx.indexOf('tu choi loi moi') < 0) continue;
      if (ins[i].checked) {
        uiClick(ins[i]);
        await sleep(300);
        note('[ToDoi] Da bo tich "Tu tu choi loi moi to doi"');
      }
      break;
    }
  }

  // Tim nut "Moi" nam cung dong voi ten nguoi choi (khop CHINH XAC ten) trong danh sach "Cung cap chua co to"
  function partyRowInviteBtn(root, nn) {
    try {
      var bs = root.querySelectorAll('button, [role="button"]');
      for (var i = 0; i < bs.length; i++) {
        var b = bs[i];
        if (!isVis(b) || b.disabled || uiNorm(b.textContent || '') !== 'moi') continue;
        var box = b.parentElement, hop = 0;
        while (box && hop++ < 4) {
          var cnt = 0, bl = box.querySelectorAll('button, [role="button"]');
          for (var k = 0; k < bl.length; k++) { if (uiNorm(bl[k].textContent || '') === 'moi') cnt++; }
          if (cnt > 1) break;   // da leo len khung chua ca danh sach
          var nodes = box.querySelectorAll('div, span, b, strong, p, a');
          for (var q = 0; q < nodes.length; q++) {
            if (uiNorm(nodes[q].textContent || '') === nn) return b;
          }
          box = box.parentElement;
        }
      }
    } catch (e) {}
    return null;
  }
  // Doc thong bao ngan cua game sau khi moi (toast / dong loi)
  function partyGameMsg() {
    var out = [];
    try {
      var tl = document.querySelectorAll('[class*="toast"], [id*="toast"], [class*="tip"], [class*="notice"], [class*="msg"]');
      for (var i = 0; i < tl.length && out.length < 3; i++) {
        if (!isVis(tl[i])) continue;
        var t = String(tl[i].textContent || '').replace(/\s+/g, ' ').trim();
        if (t.length >= 4 && t.length <= 120 && out.indexOf(t) < 0) out.push(t);
      }
    } catch (e) {}
    var gm = '';
    try { gm = mailGameMsg(); } catch (e2) {}
    return (out.join(' || ') + (gm ? ' || ' + gm : '')).slice(0, 200);
  }

  // Chu to doi: moi lan luot cac ten trong danh sach (bo qua nguoi da o trong to)
  async function partyLeaderInvite() {
    var names = partySplitNames(A.cfg.partyInvite);
    if (!names.length) return;
    var root = await uiOpenNavModal('to doi', true);
    if (!root) { note('[ToDoi] Khong mo duoc bang To doi'); return; }
    for (var n = 0; n < names.length; n++) {
      var nm = names[n];
      if (!ready('party_inv_' + uiNorm(nm), 4 * 60000)) continue;
      root = uiModalRoot() || document.body;
      var full = uiNorm(root.textContent || '');
      var cut = full.indexOf('cung cap chua co to');
      var memberPart = cut >= 0 ? full.slice(0, cut) : full;
      if (memberPart.indexOf(uiNorm(nm)) >= 0) continue;   // da o trong to
      // Cach 1: ten dang co trong danh sach "Cung cap chua co to" -> bam nut Moi cua dung dong do (giong bam tay)
      var rowBtn = partyRowInviteBtn(root, uiNorm(nm));
      if (rowBtn) {
        uiClick(rowBtn);
        await sleep(900);
        note('[ToDoi] Da bam Moi (trong danh sach) cho: ' + nm + (partyGameMsg() ? ' | game: ' + partyGameMsg() : ''));
        continue;
      }
      // Cach 2: nhap ten vao o "Ten nhan vat can moi" roi bam Moi
      var inp = null, ins = root.querySelectorAll('input');
      for (var i = 0; i < ins.length; i++) {
        var ph = uiNorm((ins[i].getAttribute('placeholder') || ''));
        if (ph.indexOf('ten nhan vat') >= 0 && isVis(ins[i])) { inp = ins[i]; break; }
      }
      if (!inp) { note('[ToDoi] Khong thay o nhap ten can moi'); return; }
      var btn = null, box = inp.parentElement, hop = 0;
      while (box && hop++ < 3 && !btn) {
        var bs = box.querySelectorAll('button, [role="button"]');
        var cand = [];
        for (var k = 0; k < bs.length; k++) {
          if (isVis(bs[k]) && !bs[k].disabled && uiNorm(bs[k].textContent || '') === 'moi') cand.push(bs[k]);
        }
        if (cand.length === 1) btn = cand[0];
        else box = box.parentElement;
      }
      if (!btn) { note('[ToDoi] Khong thay nut "Moi" canh o nhap ten'); return; }
      try { inp.focus(); } catch (eF) {}
      fillInp(inp, nm);
      await sleep(150);
      if (String(inp.value || '') !== nm) {
        try {
          var setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
          setter.call(inp, nm);
          inp.dispatchEvent(new Event('input', { bubbles: true }));
          inp.dispatchEvent(new Event('change', { bubbles: true }));
          inp.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true }));
        } catch (eS) {}
        await sleep(150);
      }
      if (String(inp.value || '') !== nm) { note('[ToDoi] Khong dien duoc ten "' + nm + '" vao o moi'); continue; }
      uiClick(btn);
      await sleep(900);
      note('[ToDoi] Da nhap ten + bam Moi: ' + nm + (partyGameMsg() ? ' | game: ' + partyGameMsg() : ''));
      try { fillInp(inp, ''); } catch (eC) {}
    }
  }

  async function toDoiTick(I) {
    var role = String(A.cfg.partyRole || 'OFF');
    if (role !== 'LEADER' && role !== 'MEMBER') return;
    if (!ranh() || isModalLocked()) return;
    var key = role === 'LEADER' ? 'party_leader' : 'party_member';
    if (!ready(key, role === 'LEADER' ? 4 * 60000 : 30 * 60000)) return;
    lockModal(60000);
    stealthObj().enter();
    try {
      if (role === 'LEADER') await partyLeaderInvite();
      else await partyMemberSetup();
    } catch (eP) {
      note('[ToDoi] Loi: ' + (eP && eP.message ? eP.message : eP));
    } finally {
      try { var mdc = uiModalEl(); if (mdc) await closeModalCleanly(mdc); } catch (eC) {}
      stealthObj().leave();
      unlockModal();
    }
  }

  // =========================================================================
  // CHE PHOI (Huyen Tinh c5 -> 6 dong 100%) + KHAM DONG (Huyen Tinh c10/c9, chi khi 100%)
  // Doc yeu cau mac tu popup do trong Hanh trang; loc theo loai / cap 10 / he / pham chat / tiem nang.
  // =========================================================================
  var CRAFT_TIERS_OK = { white: true, green: true, blue: true };
  var CRAFT_LINE_KW = {
    noiLuc: ['noi luc toi da'], sinhLuc: ['sinh luc toi da'], theLuc: ['the luc toi da'],
    phucHoi: ['phuc hoi sinh luc'], chuyenHoa: ['chuyen hoa'], khang: ['khang'],
    choang: ['thoi gian choang', 'choang'], lamCham: ['lam cham'], doc: ['trung doc'],
    thanPhap: ['than phap'], tgPhucHoi: ['thoi gian phuc hoi'], tocDo: ['toc do di chuyen']
  };
  function kvParse(raw) {
    var o = {}, parts = String(raw || '').split(';');
    for (var i = 0; i < parts.length; i++) {
      var p = parts[i], k = p.indexOf('=');
      if (k > 0) o[p.slice(0, k).trim()] = p.slice(k + 1).trim();
    }
    return o;
  }
  function craftTypeKey(ts) {
    ts = uiNorm(ts);
    if (/(^| )(nhan|day chuyen|boi|ngoc|trang suc)( |$)/.test(ts)) return '';
    if (/vu khi/.test(ts)) return 'vukhi';
    if (/dai lung|yeu dai|(^| )dai$/.test(ts)) return 'dailung';
    if (/bao tay|gang/.test(ts)) return 'baotay';
    if (/giay|ngoa|hai/.test(ts)) return 'giay';
    if (/^(mu|non|khoi|mao)( |$)/.test(ts)) return 'mu';
    if (/^(ao|giap|y phuc)( |$)/.test(ts)) return 'ao';
    return '';
  }
  // Doc khung thong tin do: dong "<loai> · cap N · he X"; ten = phan tu ngay tren do
  function craftReadHeader(root) {
    if (!root) return null;
    var els = root.querySelectorAll('div, span, p, small');
    var typeEl = null, m = null;
    for (var i = 0; i < els.length && i < 3000; i++) {
      var tx = noAccent(els[i].textContent || '').trim();
      if (tx.length > 80) continue;
      var mm = /^([^·]{1,30}?)\s*·\s*cap\s*(\d+)\s*·\s*he\s*([a-z]+)\s*$/.exec(tx);
      if (mm) { typeEl = els[i]; m = mm; }
    }
    if (!typeEl) return null;
    var titleEl = typeEl.previousElementSibling || (typeEl.parentElement && typeEl.parentElement.previousElementSibling) || null;
    var rawName = titleEl ? noAccent(titleEl.textContent || '') : '';
    var filled = -1;
    var fm = /tim\s*(\d+)\s*\/\s*6/.exec(rawName);
    if (fm) filled = parseInt(fm[1], 10);
    var nameKey = uiNorm(rawName.replace(/\[[^\]]*\]/g, ' ').replace(/tim\s*\d+\s*\/\s*6/g, ' ').replace(/\+\s*\d+/g, ' '));
    var tier = '';
    try {
      var nameNode = titleEl;
      if (nameNode && nameNode.firstElementChild && nameNode.children.length === 1) nameNode = nameNode.firstElementChild;
      tier = nameNode ? colorTierOf(window.getComputedStyle(nameNode).color) : '';
    } catch (eT) {}
    return { nameKey: nameKey, type: m[1].trim(), cap: parseInt(m[2], 10), he: m[3], tier: tier, filled: filled };
  }
  function craftReadReqs(root) {
    var t = noAccent((root && root.textContent) || '');
    function g(re) { var x = re.exec(t); return x ? parseInt(x[1], 10) : 0; }
    return {
      str: g(/yeu cau suc manh\s*:?\s*(\d+)/), agi: g(/yeu cau than phap\s*:?\s*(\d+)/),
      sk: g(/yeu cau sinh khi\s*:?\s*(\d+)/), nc: g(/yeu cau noi cong\s*:?\s*(\d+)/)
    };
  }
  function gridAfterHeading(root, headingNorm) {
    var heads = root.querySelectorAll('div, span, p, b, h3, h4, label');
    var hd = null, i;
    for (i = 0; i < heads.length && i < 3000; i++) {
      if (uiNorm(heads[i].textContent || '') === headingNorm) { hd = heads[i]; break; }
    }
    if (!hd) return [];
    var all = root.querySelectorAll('div, ul');
    for (i = 0; i < all.length && i < 3000; i++) {
      if (!(hd.compareDocumentPosition(all[i]) & 4) || hd.contains(all[i])) continue;
      var ch = all[i].children;
      if (!ch || ch.length < 2) continue;
      var n = 0;
      for (var j = 0; j < ch.length; j++) {
        var c = ch[j];
        var sty = String(c.getAttribute && c.getAttribute('style') || '');
        if (c.querySelector && (c.querySelector('img, canvas, svg') || /url\(/.test(sty))) n++;
      }
      if (n >= 1 && n >= ch.length * 0.8) return Array.prototype.slice.call(ch);
    }
    return [];
  }
  function craftClickCrystal(root, cName) {
    var els = root.querySelectorAll('div, button, span');
    var re = new RegExp('^\\d*' + cName + '$');
    for (var i = 0; i < els.length && i < 3000; i++) {
      var t = uiNorm(els[i].textContent || '').replace(/ /g, '');
      if (t.length <= 9 && re.test(t) && isVis(els[i])) { uiClick(els[i]); return true; }
    }
    return false;
  }
  function craftFindActionBtn(root, startsNorm, mustContain) {
    var bs = root.querySelectorAll('button, [role="button"]');
    for (var i = 0; i < bs.length; i++) {
      var b = bs[i];
      if (!isVis(b) || b.disabled) continue;
      var t = uiNorm(b.textContent || '');
      if (t.indexOf(startsNorm) === 0 && t.indexOf(mustContain) >= 0) return b;
    }
    return null;
  }

  async function craftReadPotential() {
    var res = { str: 0, agi: 0, sk: 0, nc: 0 };
    if (!(await uiOpenNav('nhan vat'))) return res;
    var box = await uiWait(function () {
      var els = document.querySelectorAll('div, section'), best = null, bl = 1e9;
      for (var i = 0; i < els.length && i < 4000; i++) {
        var t = noAccent(els[i].textContent || '');
        if (t.length < bl && t.indexOf('tiem nang') >= 0 && t.indexOf('suc manh') >= 0 && t.indexOf('than phap') >= 0) { best = els[i]; bl = t.length; }
      }
      return best;
    }, 3000, 150);
    if (!box) { note('[Che] Khong doc duoc diem tiem nang (Nhan vat)'); return res; }
    var t = noAccent(box.textContent || '');
    function g(re) { var x = re.exec(t); return x ? parseInt(x[1], 10) : 0; }
    res.str = g(/suc manh\s*(\d+)/); res.agi = g(/than phap\s*(\d+)/);
    res.sk = g(/sinh khi\s*(\d+)/); res.nc = g(/noi cong\s*(\d+)/);
    return res;
  }

  // Quet Hanh trang: bam tung mon cap 10 de doc yeu cau mac (theo ten)
  async function craftScanBag() {
    if (!(await uiOpenNav('hanh trang'))) { note('[Che] Khong thay nut "Hanh trang"'); return null; }
    var cells = await uiWait(function () { var c = mailGridCells(document.body, 8000); return c.length >= 6 ? c : null; }, 3000, 150);
    if (!cells) { note('[Che] Khong thay luoi do trong Hanh trang'); return null; }
    var map = {}, n = 0, total = cells.length;
    for (var i = 0; i < total && n < 90; i++) {
      cells = mailGridCells(document.body, 8000);
      if (cells.length < 3) { await uiOpenNav('hanh trang'); await sleep(600); cells = mailGridCells(document.body, 8000); }
      if (!cells[i]) break;
      var tx = String(cells[i].textContent || '').replace(/\s+/g, '');
      if (!/10$/.test(tx)) continue;
      uiClick(cells[i]);
      await sleep(280);
      var md = uiModalRoot();
      if (!md) continue;
      var h = craftReadHeader(md);
      if (h && h.cap === 10) { map[h.nameKey] = { req: craftReadReqs(md), type: h.type, he: h.he }; n++; }
      var x = document.getElementById('mClose');
      if (x) { uiClick(x); await sleep(240); }
    }
    note('[Che] Quet Hanh trang: doc duoc yeu cau mac cua ' + n + ' mon cap 10');
    return map;
  }

  function craftEligible(h, reqMap, caps, elems) {
    var key = craftTypeKey(h.type);
    if (!key) return { ok: false, why: 'khong thuoc loai che duoc (' + h.type + ')' };
    if (h.cap !== 10) return { ok: false, why: 'cap ' + h.cap };
    if (!CRAFT_TIERS_OK[h.tier]) return { ok: false, why: 'pham chat "' + (h.tier || '?') + '" (chi che trang/xanh)' };
    var want = elems[key] || 'ANY';
    if (want !== 'ANY' && uiNorm(h.he) !== uiNorm(want)) return { ok: false, why: 'he ' + h.he + ' khong khop (' + want + ')' };
    var rq = reqMap[h.nameKey];
    if (!rq) return { ok: false, why: 'khong doc duoc yeu cau mac (khong thay trong Hanh trang)' };
    var r = rq.req;
    if (r.str > caps.str) return { ok: false, why: 'can suc manh ' + r.str + ' > ' + caps.str };
    if (r.agi > caps.agi) return { ok: false, why: 'can than phap ' + r.agi + ' > ' + caps.agi };
    if (r.sk > caps.sk) return { ok: false, why: 'can sinh khi ' + r.sk + ' > ' + caps.sk };
    if (r.nc > caps.nc) return { ok: false, why: 'can noi cong ' + r.nc + ' > ' + caps.nc };
    return { ok: true, key: key, req: r };
  }

  async function craftOpenForge(tabName) {
    if (!(await uiOpenNav('lo ren'))) { note('[Che] Khong thay nut "Lo ren"'); return null; }
    var fgKey = '';   // Che tao/Kham nam nam trong Lo Hoang Kim -> Lo Ep Do (nhu anh), khong bam o chuc nang rieng
    if (fgKey) {
      var tile = await uiWait(function () {
        var tl = document.querySelector('button.lrtile[data-fg="' + fgKey + '"]');
        return (tl && isVis(tl)) ? tl : null;
      }, 3500, 150);
      if (tile) {
        uiClick(tile);
        await sleep(800);
        var fr = forgeRoot();
        if (fr) return fr;
        note('[Che] Da bam "' + tabName + '" nhung khong thay bang. Nut dang thay: ' + uiLabelsDump(document, 25));
        return null;
      }
    }
    var lo = await forgeFindHkTile();
    if (!lo) { note('[Che] Khong thay "Lo Hoang Kim". Chan doan: ' + forgeDiag()); return null; }
    uiClick(lo);
    await sleep(700);
    var ep = await uiWait(function () {
      var r = uiModalRoot();
      return r ? uiFindBtn(r, ['lo ep do'], { maxLen: 20 }) : null;
    }, 3000, 150);
    if (!ep) { note('[Che] Khong thay nut "Lo Ep Do". Nut dang thay: ' + uiLabelsDump(uiModalRoot() || document, 25)); return null; }
    uiClick(ep);
    await sleep(700);
    var root = await uiWait(function () {
      var r = uiModalRoot();
      if (!r) return null;
      var t = uiNorm(r.textContent || '');
      return (t.indexOf('che tao phoi') >= 0 && t.indexOf('tinh luyen') >= 0) ? r : null;
    }, 3000, 150);
    if (!root) { note('[Che] Khong mo duoc bang Lo Ep Do'); return null; }
    var tab = uiFindBtn(root, [tabName], { maxLen: 20 });
    if (tab) { uiClick(tab); await sleep(550); }
    return uiModalRoot();
  }

  async function craftRunCraft(dry, caps, elems) {
    var max = Math.max(1, A.cfg.craftMax | 0);
    var reqMap = await craftScanBag();
    var md0 = uiModalEl(); if (md0) await closeModalCleanly(md0);
    if (!reqMap) return 0;
    var root = await craftOpenForge('che tao phoi');
    if (!root) return -1;
    if (!craftClickCrystal(root, 'c5')) { note('[Che] Khong thay Huyen Tinh c5'); return 0; }
    await sleep(350);
    var crafted = 0, guard = 0, logged = {};
    while (crafted < max && guard++ < 60) {
      root = uiModalRoot();
      if (!root) break;
      var cells = gridAfterHeading(root, 'chon trang bi');
      if (!cells.length) { if (guard === 1) note('[Che] Khong thay luoi "Chon trang bi"'); break; }
      var did = false;
      for (var i = 0; i < cells.length && crafted < max; i++) {
        uiClick(cells[i]);
        await sleep(230);
        root = uiModalRoot();
        var h = craftReadHeader(root);
        if (!h) continue;
        var ok = craftEligible(h, reqMap, caps, elems);
        var lk = h.nameKey + '|' + i;
        if (!ok.ok) {
          if (dry && !logged[lk]) { logged[lk] = 1; note('[Che][Chay thu] Bo qua "' + h.nameKey + '" (' + h.type + ', he ' + h.he + '): ' + ok.why); }
          continue;
        }
        if (dry) {
          crafted++;
          note('[Che][Chay thu] SE CHE "' + h.nameKey + '" (' + h.type + ', he ' + h.he + ', can suc manh ' + ok.req.str + ' / than phap ' + ok.req.agi + ')');
          continue;
        }
        var btn = craftFindActionBtn(root, 'che tao phoi', 'dong');
        var btxt = btn ? uiNorm(btn.textContent || '') : '';
        if (!btn || btxt.indexOf('6 dong') < 0 || btxt.indexOf('100') < 0) {
          note('[Che] Nut che chua o trang thai "6 dong 100%" -> dung (Huyen Tinh c5 co du khong?)');
          return crafted;
        }
        var before = cells.length;
        uiClick(btn);
        await sleep(1600);
        var after = gridAfterHeading(uiModalRoot() || document.body, 'chon trang bi').length;
        crafted++;
        note('[Che] Da che phoi: "' + h.nameKey + '" (' + h.type + ', he ' + h.he + ')' + (after < before ? '' : ' [chua thay luoi doi - kiem tra]'));
        did = true;
        break;
      }
      if (dry || !did) break;
    }
    note('[Che] ' + (dry ? '[Chay thu] ' : '') + 'Tong so mon ' + (dry ? 'se che' : 'da che') + ': ' + crafted);
    return crafted;
  }

  function craftLineMatch(key, opt) {
    var a = uiNorm(opt.attr || '');
    var full = String(opt.full || '');
    var colon = full.indexOf(':');
    var seg = colon >= 0 ? full.slice(colon + 1).trim() : '';
    var vm = /^[+-]?\s*[\d.,]+\s*(%|diem)/.exec(seg);
    var unit = vm ? vm[1] : '';
    if (key === 'tocDanh') return a.indexOf('toc do danh') >= 0;
    if (key === 'hutSinh') return a.indexOf('hut sinh luc') >= 0 || a.indexOf('hut mau') >= 0;
    if (key === 'satVatDiem' || key === 'satVatPct') {
      var isPhys = a.indexOf('sat thuong vat ly') >= 0 || (a.indexOf('vat ly') >= 0 && a.indexOf('ngoai cong') >= 0) ||
        (a.indexOf('sat thuong') >= 0 && a.indexOf('ngoai cong') >= 0 && a.indexOf('toc do') < 0);
      if (!isPhys) return false;
      if (unit) return key === 'satVatPct' ? unit === '%' : unit === 'diem';
      return key === 'satVatPct' ? a.indexOf('%') >= 0 : a.indexOf('%') < 0;
    }
    var kws = CRAFT_LINE_KW[key] || [];
    for (var k = 0; k < kws.length; k++) { if (a.indexOf(kws[k]) >= 0) return true; }
    return false;
  }

  // Kham dong cho cac phoi tim chua day: moi o trong chon dong theo thu tu uu tien cua loai do
  async function craftRunSocket(dry) {
    var root = await craftOpenForge('kham nam');
    if (!root) return 0;
    var prefsAll = kvParse(A.cfg.craftPrefs);
    var maxLines = Math.max(1, Math.min(6, (A.cfg.craftLines | 0) || 6));
    var done = 0, pi = 0, seen = {};
    while (pi < 40) {
      root = uiModalRoot();
      if (!root) break;
      var cells = gridAfterHeading(root, 'chon phoi');
      if (pi >= cells.length) break;
      uiClick(cells[pi]);
      pi++;
      await sleep(300);
      root = uiModalRoot();
      var h = craftReadHeader(root);
      if (!h) continue;
      var key = craftTypeKey(h.type);
      var prefs = String(prefsAll[key] || '').split(',').filter(function (x) { return x; });
      if (!key || !prefs.length) {
        if (!seen['np' + key]) { seen['np' + key] = 1; note('[Kham] Bo qua phoi loai "' + h.type + '": chua chon dong kham cho loai nay'); }
        continue;
      }
      var guard = 0;
      while (guard++ < 8) {
        root = uiModalRoot();
        var hh = craftReadHeader(root);
        if (!hh) break;
        if (hh.filled >= maxLines || hh.filled >= 6) break;
        var slotRows = [], all = root.querySelectorAll('div, li, button');
        for (var i = 0; i < all.length && i < 3000; i++) {
          var tx = uiNorm(all[i].textContent || '');
          if (tx.length < 80 && /^[1-6] (hien|an)( |$)/.test(tx) && isVis(all[i])) {
            var dup = false;
            for (var q = 0; q < slotRows.length; q++) { if (slotRows[q].contains(all[i]) || all[i].contains(slotRows[q])) { dup = true; break; } }
            if (!dup) slotRows.push(all[i]);
          }
        }
        var target = null;
        for (var s = 0; s < slotRows.length; s++) {
          var st = uiNorm(slotRows[s].textContent || '');
          if (/(^| )trong( |$)/.test(st) || /(^| )can /.test(st)) { target = slotRows[s]; break; }
        }
        if (!target) break;
        uiClick(target);
        await sleep(300);
        var chosen = null, optsInfo = [];
        var crystals = ['c10', 'c9'];
        for (var cI = 0; cI < crystals.length && !chosen; cI++) {
          craftClickCrystal(uiModalRoot(), crystals[cI]);
          await sleep(350);
          root = uiModalRoot();
          var kb = root.querySelectorAll('button, [role="button"]');
          optsInfo = [];
          for (var b = 0; b < kb.length; b++) {
            if (!isVis(kb[b]) || kb[b].disabled || uiNorm(kb[b].textContent || '') !== 'kham') continue;
            var row = kb[b].parentElement, hop = 0, rt = '';
            while (row && hop++ < 4) {
              rt = noAccent(row.textContent || '');
              if (rt.length > 40) break;
              row = row.parentElement;
            }
            if (!row) continue;
            rt = noAccent(row.textContent || '');
            var attr = rt.split(':')[0].trim();
            optsInfo.push({ btn: kb[b], attr: attr, full: rt, rate100: /c\d+\s*100\s*%/.test(rt) });
          }
          for (var p = 0; p < prefs.length && !chosen; p++) {
            for (var o = 0; o < optsInfo.length && !chosen; o++) {
              if (!optsInfo[o].rate100) continue;
              if (craftLineMatch(prefs[p], optsInfo[o])) { chosen = optsInfo[o]; chosen.crystal = crystals[cI]; chosen.line = prefs[p]; }
            }
          }
        }
        if (!chosen) {
          note('[Kham] "' + hh.nameKey + '": o ' + (hh.filled + 1) + ' khong co dong nao trong danh sach uu tien (hoac khong dat 100%). Dong dang co: ' +
            optsInfo.map(function (x) { return x.attr.slice(0, 28) + (x.rate100 ? '' : ' (<100%)'); }).join(' | '));
          break;
        }
        if (dry) {
          note('[Kham][Chay thu] "' + hh.nameKey + '" o ' + (hh.filled + 1) + ' -> SE KHAM "' + chosen.attr.slice(0, 32) + '" bang ' + chosen.crystal);
          break;
        }
        uiClick(chosen.btn);
        await sleep(1300);
        var h2 = craftReadHeader(uiModalRoot());
        if (h2 && h2.filled > hh.filled) {
          done++;
          note('[Kham] "' + hh.nameKey + '" o ' + h2.filled + ': ' + chosen.attr.slice(0, 32) + ' (' + chosen.crystal + ')');
        } else {
          note('[Kham] Bam Kham nhung chua thay tang dong cho "' + hh.nameKey + '" -> dung phoi nay');
          break;
        }
      }
    }
    note('[Kham] ' + (dry ? '[Chay thu] ' : '') + 'Da kham them ' + done + ' dong');
    return done;
  }

  async function craftTick(I) {
    if (!A.cfg.craftOn) return;
    var dry = !!A.cfg.craftDry;
    var day = String(Math.floor((Date.now() + 7 * 3600000) / 86400000));
    if (dry) {
      if (A.craftDryDone) return;
    } else {
      var d0 = '';
      try { d0 = localStorage.getItem('vlm_auto_prevCraftDay') || ''; } catch (e0) {}
      if (d0 === day) return;
      if (!A.craftTry || A.craftTry.day !== day) A.craftTry = { day: day, n: 0 };
      if (A.craftTry.n >= 3) return;
    }
    if ((I && (I.lvl | 0) > 0 && (I.lvl | 0) < 20) || !ranh() || isModalLocked()) return;
    if (!ready(dry ? 'craft_dry' : 'craft_try', dry ? 60000 : 8 * 60000)) return;
    if (!dry) A.craftTry.n++;
    lockModal(600000);
    stealthObj().enter();
    var finished = false;
    try {
      var pot = await craftReadPotential();
      var caps = {
        str: (A.cfg.craftCapStr | 0) > 0 ? (A.cfg.craftCapStr | 0) : pot.str,
        agi: (A.cfg.craftCapAgi | 0) > 0 ? (A.cfg.craftCapAgi | 0) : pot.agi,
        sk: pot.sk, nc: pot.nc
      };
      if (!(caps.str > 0) && !(caps.agi > 0)) {
        note('[Che] Khong doc duoc diem tiem nang va chua dat tran -> dung de tranh ton diem');
      } else {
        if (!(caps.sk > 0)) caps.sk = 999999;
        if (!(caps.nc > 0)) caps.nc = 999999;
        note('[Che] ' + (dry ? '[Chay thu] ' : '') + 'Bat dau. Tran yeu cau mac: suc manh ' + caps.str + ', than phap ' + caps.agi);
        var md1 = uiModalEl(); if (md1) await closeModalCleanly(md1);
        var rc = await craftRunCraft(dry, caps, kvParse(A.cfg.craftElems));
        var md2 = uiModalEl(); if (md2) await closeModalCleanly(md2);
        if (rc < 0) {
          note('[Che] Khong mo duoc Lo Hoang Kim -> bo qua ca phan kham');
        } else {
          await craftRunSocket(dry);
          finished = true;
        }
      }
    } catch (eC) {
      note('[Che] Loi: ' + (eC && eC.message ? eC.message : eC));
    } finally {
      try { var mdc = uiModalEl(); if (mdc) await closeModalCleanly(mdc); } catch (eC2) {}
      stealthObj().leave();
      unlockModal();
    }
    if (dry) { A.craftDryDone = true; return; }
    if (finished) { try { localStorage.setItem('vlm_auto_prevCraftDay', day); } catch (eS) {} }
  }

  // Man hinh loi mang / "Mat ket noi may chu" / "May chu dang bao tri" -> tu tai lai game (lui dan 45s, 90s, 3p, 5p), khong de treo lau
  function srvDownCheck() {
    try {
      var now = Date.now();
      if (!ready('srv_chk', 15000)) return !!A.srvDownSince;
      var txt = noAccent(String((document.body && (document.body.innerText || document.body.textContent)) || '').slice(0, 5000));
      var down = /khong the tai trang web|trang web hien khong kha dung|net::err_/.test(txt) || (txt.indexOf('mat ket noi may chu') >= 0 && txt.indexOf('ket noi lai') >= 0) || (txt.indexOf('may chu dang bao tri') >= 0 && txt.indexOf('quay lai sau') >= 0);
      var nKey = 'vlm_auto_srvN';
      if (!down) {
        if (A.srvDownSince) { A.srvDownSince = 0; A.srvOkSince = now; }
        if (!A.srvOkSince) A.srvOkSince = now;
        if (now - A.srvOkSince > 120000) { try { localStorage.removeItem(nKey); } catch (e0) {} }
        return false;
      }
      if (!A.srvDownSince) { A.srvDownSince = now; A.srvOkSince = 0; }
      var n = 0;
      try { n = parseInt(localStorage.getItem(nKey) || '0', 10) || 0; } catch (e1) {}
      var wait = Math.min(300000, 45000 * Math.pow(2, Math.min(n, 3)));
      if (now - A.srvDownSince >= wait) {
        try { localStorage.setItem(nKey, String(n + 1)); } catch (e2) {}
        A.srvDownSince = now;
        note('[Srv] Man hinh mat ket noi/bao tri keo dai -> tu tai lai game (lan ' + (n + 1) + ')');
        if (n === 0) alertOnce('srv_down', 'Mất kết nối máy chủ game', 'Đang tự tải lại game để nhận cập nhật mới; sẽ thử lại liên tục cho tới khi vào được', 1800000);
        setTimeout(function () { try { location.reload(); } catch (e3) {} }, 300);
      }
      return true;
    } catch (eSd) { return false; }
  }

  async function tick() {
    if (srvDownCheck()) return;
    if (!A.cfg.on) return;
    if (A.reloading) return;
    var nowTick0 = Date.now();
    if (A.busy) {
      if (A.busySince && (nowTick0 - A.busySince > 55000)) {
        A.busy = false;
        A.busySince = 0;
        try { var oldBtn = document.getElementById('vlmAuto'); if (oldBtn) oldBtn.remove(); } catch (eWb) {}
        window.__vlmApiQueue = Promise.resolve();
        unlockModal();
        try {
          if (window.__vlmStealth) {
            window.__vlmStealth.count = 0;
            window.__vlmStealth.stopObserver();
            window.__vlmStealth.clearTagged();
            window.__vlmStealth.restoreCompact = false;
          }
          document.documentElement.classList.remove('__vlm-stealth');
          if (document.body && document.body.classList.contains('__vlm-was-compact')) {
            document.body.classList.remove('__vlm-was-compact');
            document.body.classList.add('compact');
          }
        } catch (eWs) {}
        note('[Auto] Phat hien treo tac vu >55s -> tu dong go ket & quet lai');
      } else {
        if (A.saveGraceUntil && nowTick0 < A.saveGraceUntil) A.pendingTick = true;
        return;
      }
    }
    var isUrgentTick = !!(A.immediate || A.pendingTick || (A.saveGraceUntil && nowTick0 < A.saveGraceUntil));
    if (!isUrgentTick && A.lastTickStartAt && (nowTick0 - A.lastTickStartAt < 5000)) return;
    if (isUserControlling(1500)) return;
    var curTradeDay = vnTradeDay();
    if (curTradeDay !== A.lastTradeDay) {
      A.lastTradeDay = curTradeDay;
      delete A.cool.theGd;
      A.immediate = true;
      A.immUntil = Math.max(A.immUntil || 0, Date.now() + 180000);
    }
    var curDay = vnDay();
    if (curDay !== A.lastDay) {
      A.lastDay = curDay;
      resetDay(true);
      delete A.cool.khan;
      delete A.cool.qua;
      delete A.cool.ldt;
      delete A.cool.pd_open;
      delete A.cool.lb;
      delete A.cool.tt;
      delete A.cool.knb;
      delete A.cool.theGd;
      delete A.cool.evHongBao;
      delete A.cool.bang_shop;
      A._lastDailyScanSig = '';
      A.immediate = true;
      A.immUntil = Date.now() + 180000;
      A.started = Date.now() - 60000;
      note('00:00:01 (GMT+7): sang ngay moi -> mo khoa va quet lai toan bo hoat dong ngay');
      // Du lieu game trong tab (knbCon, ldtMua, khan...) co the van la cua HOM QUA cho den khi tai lai tab:
      // khong duoc dung no de danh dau "da xong", va tai lai tab 1 lan khi an toan.
      A.staleState = true;
      A.staleAt = Date.now();
      var rlDone0 = '';
      try { rlDone0 = localStorage.getItem('vlm_auto_prevReloadDay') || ''; } catch (eRd0) {}
      if (rlDone0 !== curDay) {
        try { localStorage.setItem('vlm_auto_prevReloadDay', curDay); } catch (eRs0) {}
        A.reloading = true;
        // Neu dang bat mua The Giao Dich luc 00:00:00 thi cho 45s de viec mua xong roi moi reset tab
        var rlDelay = A.cfg.theGiaoDich ? 45000 : 2000;
        note('[Auto] 00:00 sang ngay moi -> tu dong reset (tai lai) tab sau ' + Math.round(rlDelay / 1000) + 's de lam moi shop/luot');
        setTimeout(function () { try { location.reload(); } catch (eRl0) {} }, rlDelay);
        return;
      }
    }

    var hasRecentSt = !!(A.st && A.st.o === 'game' && Date.now() - A.stT < 90000);
    var hasHudDom = false;
    try {
      var mswEl = document.getElementById('modeSw');
      hasHudDom = !!(mswEl && !mswEl.classList.contains('hidden')) || !!document.getElementById('ktcBtn') || !!document.getElementById('mswBtn');
    } catch (eHud) {}

    var ingame = hasRecentSt || hasHudDom;
    if (ingame) {
      await closeStaleModalIfNeeded();
      await autoCollapseUiIfIdle();
    }

    if (hasRecentSt && (A.st.v | 0) > 0 && (A.st.v | 0) < 990) {
      if (!A.gate) {
        A.gate = 1;
        note('ban game ' + (A.st.v | 0) + ' < 990 - khong chay tu dong');
      }
      return;
    }
    if (!ingame) { A.started = 0; return; }

    if (!A.started) A.started = Date.now();
    if (!A.immediate && A.immUntil <= Date.now() && Date.now() - A.started < 2500) return;

    A.busy = true;
    A.busySince = Date.now();
    A.lastTickStartAt = A.busySince;
    try {
      var I0 = await info();
      if (!I0) return;
      // Game bao "chua vao game" (dang tai / lag / mat thong tin nhan vat): cho, KHONG lam viec theo so lieu gia (DT 0/200, lenh 0)
      if (I0._fallback && /chua vao game/.test(noAccent(A.infoWhy || ''))) {
        if (ready('wait_ingame', 60000)) note('[Auto] Game bao "chua vao game" (dang tai/lag) -> tam cho, khong lam viec');
        return;
      }
      if (A.cfg.on && (A.infoFailStreak | 0) >= 5 && !isUserControlling(15000)) {
        A.infoFailStreak = 0;
        note('[Auto] Phat hien tab ngam mat phan hoi cau game 5 nhip -> tu dong tai lai tab de khoi phuc');
        setTimeout(function () { try { location.reload(); } catch (eRl) {} }, 400);
        return;
      }
      if (A.staleState && Date.now() - (A.staleAt || 0) > 5 * 60000) {
        A.staleState = false;   // reset tab khong chay duoc sau 5p -> bo co chan, quet binh thuong
        note('[Auto] Khong tai lai duoc tab sau 00:00 -> tiep tuc quet binh thuong');
      }
      syncDailyDoneFlags(I0);
      logDailyChecklist(I0, !!(A.saveGraceUntil && Date.now() < A.saveGraceUntil));

      var runSeq = (A.cfgSeq | 0);
      var safeStep = async function (fn, tag) {
        if (!A.cfg.on || (A.cfgSeq | 0) !== runSeq) {
          A.pendingTick = true;
          return false;
        }
        // Dung lai ket qua info() vua lay (<3s) de khong goi API quet game lien tuc cho tung buoc -> giam lag
        var Ic = (A.info && A.info.ok && A.infoAt && (Date.now() - A.infoAt) < 3000) ? A.info : ((await info()) || I0);
        syncDailyDoneFlags(Ic);
        var t0s = Date.now();
        try { await fn(Ic); } catch (eStep) {
          if (ready('err_' + tag, 30000)) note('[Loi ' + tag + '] ' + (eStep && eStep.message ? eStep.message : eStep));
        }
        var dts = Date.now() - t0s;
        if (dts > 1500 && ready('slow_' + tag, 120000)) note('[Cham] buoc "' + tag + '" mat ' + dts + 'ms');
        return true;
      };

      // BUOC 0 - TIEN TRINH CO DINH SAU KHI VAO GAME (user 08/12): (1) quet het hoat dong (bang Nhiem vu) & luu ->
      // (2) mua do theo ngay tren shop (Lenh Bai Da Tau KTC, Lenh Bai Bang, The Giao Dich, Khan) -> (3) moi bat dau chay hoat dong.
      // Giu che do (khong doi hoat dong) toi khi mua xong hoac toi da 4 phut; khung Boss Hoang Kim van uu tien.
      if (!A.bootDone && A.cfg.on) {
        if (!A.bootStart) { A.bootStart = Date.now(); note('[Khoi dong] Vao game: quet hoat dong -> mua do theo ngay -> roi moi chay hoat dong'); }
        if ((A.cfgSeq | 0) === runSeq) await safeStep(nvScanTick, 'nvScan');
        // CHI APP PC (log build 119): buoc quet bang Nhiem vu bi bo qua (dang co bang/hop mo...) ma van mua do + chay hoat dong -> sai tien trinh user dat.
        // Nay tren PC: chua quet xong thi CHO (toi da 3 phut), ghi ro ly do, thu lai ngay nhip sau. Mobile (khong co __vlmPcApp) giu nguyen.
        // 09/12: co du lieu game (H5) thi khong can cho bang Nhiem vu qua 45 giay - da biet con / het hoat dong.
        var h5b = window.__vlmPcApp ? h5Snap() : null;
        if (h5b && !A.nvLoadChecked && !A.h5BootLog && Date.now() - A.bootStart > 45000) { A.h5BootLog = 1; note('[Khoi dong] Chua mo duoc bang Nhiem vu nhung da doc du lieu game: ' + h5Txt(h5b) + ' -> tiep tuc mua do'); }
        if (window.__vlmPcApp && !A.nvLoadChecked && !(h5b && Date.now() - A.bootStart > 45000) && !A.cfg.thapNeDon && (A.cfg.dt || A.cfg.pb || A.cfg.pld) && Date.now() - A.bootStart < 180000) {
          var nvWhy = [];
          try {
            if (I0.dead) nvWhy.push('nhan vat chet'); if (I0.sat) nvWhy.push('dang danh Sat Thu');
            if (A.boatBusy) nvWhy.push('dang di thuyen'); if (A.btFightUntil && Date.now() < A.btFightUntil) nvWhy.push('dang danh Boss Tuan');
            if (isUserControlling(8000) || Date.now() - A.userAt <= 2500) nvWhy.push('nguoi dung dang thao tac');
            if (isModalLocked()) nvWhy.push('dang khoa bang cho viec khac'); if (isAuthOrProtectedModalOpen()) nvWhy.push('hop dang nhap/bao ve dang mo');
            var mdB = document.getElementById('modal'); if (mdB && !mdB.classList.contains('hidden')) nvWhy.push('bang game dang mo: "' + noAccent((mdB.textContent || '')).replace(/\s+/g, ' ').trim().slice(0, 40) + '"');
          } catch (eWhy) {}
          if (ready('boot_nv', 30000)) note('[Khoi dong] Chua quet duoc bang Nhiem vu (' + (nvWhy.join(', ') || 'chua mo duoc bang') + ') -> cho quet xong roi moi mua do / chay hoat dong (toi da 3 phut)');
          A.nvScanNow = true; delete A.cool.nv_scan;
          return;
        }
        var bootBuy = [[daTau, 'muaLBDT'], [muaVatPhamBangHoi, 'bangHoi'], [muaTheGiaoDich, 'theGd'], [khan, 'khan']];
        for (var bi = 0; bi < bootBuy.length; bi++) { if (!await safeStep(bootBuy[bi][0], bootBuy[bi][1])) break; }
        var Ib = (A.info && A.info.ok) ? A.info : I0;
        var bp = [];
        if (A.cfg.ldtMua && (Ib.lvl | 0) >= 20 && dayGet('ldtMuaDone') < 1 && (Ib.ldtMua | 0) < ldtKtcTarget(Ib)) bp.push('Lenh Bai Da Tau ' + (Ib.ldtMua | 0) + '/' + ldtKtcTarget(Ib));
        if (A.cfg.bangLbdt && dayGet('bangLbdt') < 1) bp.push('Lenh Bai Bang');
        if (A.cfg.theGiaoDich && dayGet('theGd') < 1 && !(A.theGdTry && A.theGdTry.n >= 2)) bp.push('The Giao Dich');
        if (A.cfg.khan && dayGet('khanDone') < 1 && !(Ib && Ib.khan)) bp.push('Khan');
        var bootAge = Date.now() - A.bootStart;
        if (!bp.length || bootAge > 4 * 60000) {
          A.bootDone = true;
          note('[Khoi dong] ' + (bp.length ? ('Het 4 phut, con chua xong: ' + bp.join(', ') + ' -> van bat dau hoat dong (se thu mua lai sau)') : 'Da mua xong do theo ngay') + ' -> bat dau chay hoat dong theo thu tu');
          if (window.__vlmPcApp) try { h5Compare('tong ket khoi dong'); } catch (eH5) {}
        } else if (ready('boot_wait', 60000)) note('[Khoi dong] Dang mua do theo ngay: ' + bp.join(', ') + ' (cho toi da 4 phut)');
      }

      if (window.__vlmPcApp && A.bootDone && ready('h5cmp', 15 * 60000)) try { h5Compare(''); } catch (eH5c) {}   // PC: so du lieu game voi bang Nhiem vu (chi ghi log khi doi)

      // BUOC 1: Viec nhe chay qua API (khong can modal, chay moi luc)
      var apiTasks = [
        [qua, 'qua'],
        [troThu, 'troThu'],
        [daTau, 'daTau'],
        [muaLb, 'muaLb']
      ];
      for (var ai = 0; ai < apiTasks.length; ai++) {
        if (!await safeStep(apiTasks[ai][0], apiTasks[ai][1])) break;
      }

      // BUOC 2: Viec ngay can mo bang/modal -> chay TRUOC khi chui vao Pho Ban de khong bi bo sot
      var Ipre = (await info()) || I0;
      syncDailyDoneFlags(Ipre);
      // Thu den han (nut "Gui thu ngay" hoac chu ky nay chua gui) -> gui ngay ca khi dang o Pho Ban / Thap / danh Sat Thu (chi tru luc chet)
      try {
        if (mailIsDue() && !Ipre.dead && !A.staleState && A.cfg.on && (A.cfgSeq | 0) === runSeq && (Ipre.dg || Ipre.tower || Ipre.sat || isInTowerNow())) {
          await safeStep(guiThuTick, 'guiThu');
        }
      } catch (eMd) {}
      // Boss Tuan: goi ca khi dang o Thap/Pho Ban (ham tu kiem tra), truoc day chi goi ngoai vung ban nen "Danh ngay" khong bao gio toi luot
      if (!A.staleState && A.cfg.on && (A.cfgSeq | 0) === runSeq) { await safeStep(bossTuanTick, 'bossTuan'); }
      if (!A.staleState && A.cfg.on && (A.cfgSeq | 0) === runSeq) { await safeStep(nvScanTick, 'nvScan'); }
      var inBusyZone = !!(Ipre.dg || Ipre.tower || Ipre.sat || Ipre.dead || isInTowerNow());
      if (!inBusyZone && !A.staleState && A.cfg.on && (A.cfgSeq | 0) === runSeq) {
        if (A.cfg.on && (A.cfgSeq | 0) === runSeq) { await safeStep(guiThuTick, 'guiThu'); }
        var modalTasks = A.cfg.thapNeDon ? [
          [khan, 'khan'],
          [muaVatPhamBangHoi, 'bangHoi'],
          [muaTheGiaoDich, 'theGd'],
          [muaKnb, 'knb'],
          [doiNguyenLieuThua, 'suKien']
        ] : [
          [suDungVatPhamTieuHao, 'buff'],
          [khan, 'khan'],
          [muaVatPhamBangHoi, 'bangHoi'],
          [muaTheGiaoDich, 'theGd'],
          [muaKnb, 'knb'],
          [doiNguyenLieuThua, 'suKien']
        ];
        for (var mi = 0; mi < modalTasks.length; mi++) {
          if (!await safeStep(modalTasks[mi][0], modalTasks[mi][1])) break;
        }
        if (A.cfg.on && (A.cfgSeq | 0) === runSeq) { await safeStep(toDoiTick, 'toDoi'); }
        if (A.cfg.on && (A.cfgSeq | 0) === runSeq) { await safeStep(goiMoTick, 'moGoi'); }
        if (A.cfg.on && (A.cfgSeq | 0) === runSeq) { await safeStep(phaiTick, 'phai'); }
        if (A.cfg.on && (A.cfgSeq | 0) === runSeq) { await safeStep(craftTick, 'chePhoi'); }
        // Neu vua doi LBDT/Goi Phuc Duyen tu Bang Hoi -> mo Phuc Duyen / mua bo sung ngay
        if (!A.cfg.thapNeDon && A.cfg.pd && A.cfg.on && (A.cfgSeq | 0) === runSeq) {
          delete A.cool.pd_open;
          await safeStep(daTau, 'pdAfterBang');
        }
      }

      // BUOC 3: Chuyen & duy tri cac hoat dong chinh theo thu tu: Da Tau -> Pho Ban -> Luyen Cong
      // (chua xong buoc khoi dong -> chua doi hoat dong, tru khung Boss Hoang Kim)
      if (A.cfg.on && (A.cfgSeq | 0) === runSeq && (A.bootDone || getActiveBossHkSlot())) {
        var Imode = (await info()) || Ipre;
        syncDailyDoneFlags(Imode);
        try { await cheDo(Imode); } catch (eChe) {
          note('[Loi cheDo] ' + (eChe && eChe.message ? eChe.message : eChe));
        }
      }

      if (!A.cfg.on) return;

      // BUOC 4: Xac nhan ve dung map Luyen Cong sau khi xong ca Da Tau + Pho Ban
      try {
        var Iafter = (await info()) || I0;
        syncDailyDoneFlags(Iafter);
        var dtA = Iafter.dt || {};
        var lvA = (Iafter.lvl | 0) > 0 ? (Iafter.lvl | 0) : 100;
        var dtRemZeroA = (!Iafter._fallback && typeof dtA.con === 'number' && dtA.con <= 0 && (A.dtZeroConStreak | 0) >= 2);
        var dtSkipA = !!(A.cool.dt_stall_skip && Date.now() < A.cool.dt_stall_skip);
        var dtDoneA = dtSkipA || dtRemZeroA || (!Iafter._fallback && !(A.cfg.dt && lvA >= 20 && !dtA.du && (dtLenhCon(Iafter) !== null ? dtLenhCon(Iafter) : ((dtA.today | 0) < ((dtA.max | 0) > 0 ? (dtA.max | 0) : 200) || ((Iafter.ldt | 0) > 0 && (dtA.con | 0) > 0)))));
        var stDoneA = stXong() || !(stOn() && lvA >= 20 && (Iafter.lb | 0) > 0);
        var pbDoneA = !(A.cfg.pb && !pbXong());
        var curM = readDomModeFallback() || Iafter.mode || 'farm';
        if (!Iafter._fallback && !getActiveBossHkSlot() && !bossHkPrevGet() &&
            !A.cfg.thapNeDon && A.cfg.afterDailyEnabled && A.cfg.afterDailyFarm && !A.cfg.thap &&
            A.cfg.farmMap && dtDoneA && stDoneA && pbDoneA &&
            curM === 'farm' && !Iafter.dg && !Iafter.tower && !Iafter.sat && !Iafter.dead && !isInTowerNow() &&
            !isAlreadyOnTrainingMap(Iafter, A.cfg.farmMap)) {
          await selectTrainingMap(Iafter, A.cfg.farmMap);
        }
        logDailyChecklist(Iafter, false);
      } catch (eMapForce) {}

      publishLiveTelemetry('');
    } catch (e) {
    } finally {
      A.busy = false;
      if (A.immUntil <= Date.now()) A.immediate = false;
      if (A.pendingTick && A.cfg.on) {
        A.pendingTick = false;
        setTimeout(function () { tick().catch(function () {}); }, 180);
      }
    }
  }

  // =========================================================================
  // LEO THAP: LAY TOA DO TRUNG TAM MAP LAM DIEM TAP TRUNG, GIU AUTO GAME BAT
  // =========================================================================
  // Chi dung phim mui ten dieu huong hoac joystick (KHONG gui W/A/S/D hay click canvas de tranh doi chieu)
  var ORBIT_KEY_GROUPS = {
    up: [{ key: 'ArrowUp', code: 'ArrowUp', keyCode: 38 }],
    down: [{ key: 'ArrowDown', code: 'ArrowDown', keyCode: 40 }],
    left: [{ key: 'ArrowLeft', code: 'ArrowLeft', keyCode: 37 }],
    right: [{ key: 'ArrowRight', code: 'ArrowRight', keyCode: 39 }]
  };

  var O = {
    active: false,
    moving: false,
    style: '',
    skillName: '',
    theta: 0,
    orbitDir: 1, // +1 thuận chiều kim đồng hồ, -1 ngược chiều (tự đảo chiều để tránh 4 góc & 4 cạnh)
    lastAt: 0,
    moveStartedAt: 0,
    lastClickAt: 0,
    lastBeatIdx: -1,
    phaseStart: 0,
    towerEnteredAt: 0,
    wasInTower: false,
    lastFloorNum: -1,
    detectedFloorFromCanvas: -1,
    lastStageText: '',
    returningToCenter: false,
    returnStartedAt: 0,
    returnLockUntil: 0,
    noTargetSince: 0,
    hadTargetInFloor: false,
    prevMapX: 0,
    prevMapY: 0,
    stuckBeats: 0,
    lastTargetScreenX: 0,
    lastTargetScreenY: 0,
    lastTargetAt: 0,
    lastRetClickAt: 0,
    lastMiniScanAt: 0,
    miniDiamond: null,    // { cx, cy, rx, ry } tự hiệu chuẩn tâm & bán trục thật của hình thoi Minimap
    obsPlayer: null,      // { nx, ny, at } từ chữ tên nhân vật trên canvas chính
    obsTargetRing: null,  // { nx, ny, at } từ vòng tròn đỏ dưới chân mục tiêu ĐANG CHỌN
    obsEnemies: [],       // [{ nx, ny, name, at }] tất cả quái đang hiển thị trên canvas chính
    obsMiniPlayer: null,  // { nx, ny, ndx, ndy, at } chấm nhân vật chuẩn hóa theo tâm thật hình thoi
    obsMiniEnemies: [],   // [{ nx, ny, at }] các chấm đỏ quái trên Minimap
    miniCanvas: null,
    autoSawOn: false,
    autoPreMoveSig: '',
    lastAutoRestoreAt: 0,
    autoPauseUntil: 0,
    moveEndTimer: 0,
    lastNoteAt: 0,
    joyPtrActive: false,
    held: { up: false, down: false, left: false, right: false },
    targetEl: null
  };

  // Bảng tham chiếu theo TÊN CHIÊU 9x (chỉ đọc lựa chọn của người chơi, không bao giờ tự đổi skill trong game)
  var ORBIT_MELEE_SKILLS = [
    { key: 'dat ma do giang', label: 'Đạt Ma Độ Giang' },
    { key: 'hoanh tao thien quan', label: 'Hoành Tảo Thiên Quân' },
    { key: 'van long kich', label: 'Vân Long Kích' },
    { key: 'nhan kiem hop nhat', label: 'Nhân Kiếm Hợp Nhất' },
    { key: 'truy tinh truc nguyet', label: 'Truy Tinh Trục Nguyệt' },
    { key: 'truy phong quyet', label: 'Truy Phong Quyết' },
    { key: 'pha thien tram', label: 'Phá Thiên Trảm' }
  ];

  var ORBIT_RANGED_SKILLS = [
    { key: 'vo tuong tram', label: 'Vô Tướng Trảm' },
    { key: 'thien ngoai luu tinh', label: 'Thiên Ngoại Lưu Tinh' },
    { key: 'ngao tuyet tieu phong', label: 'Ngạo Tuyết Tiêu Phong' },
    { key: 'loi dong cuu thien', label: 'Lôi Động Cửu Thiên' },
    { key: 'tam nga te tuyet', label: 'Tam Nga Tề Tuyết' },
    { key: 'phong suong toai anh', label: 'Phong Sương Toái Ảnh' },
    { key: 'bao vu le hoa', label: 'Bạo Vũ Lê Hoa' },
    { key: 'nhiep hon nguyet anh', label: 'Nhiếp Hồn Nguyệt Ảnh' },
    { key: 'cuu cung phi tinh', label: 'Cửu Cung Phi Tinh' },
    { key: 'phi long tai thien', label: 'Phi Long Tại Thiên' },
    { key: 'thien ha vo cau', label: 'Thiên Hạ Vô Cẩu' },
    { key: 'thien dia vo cuc', label: 'Thiên Địa Vô Cực' },
    { key: 'bang tung vo anh', label: 'Băng Tung Vô Ảnh' },
    { key: 'bang tam tien tu', label: 'Băng Tâm Tiên Tử' },
    { key: 'am phong thuc cot', label: 'Âm Phong Thực Cốt' },
    { key: 'huyen am tram', label: 'Huyền Âm Trảm' }
  ];

  function parseCssRgb(fs) {
    if (!fs || typeof fs !== 'string') return null;
    var s = fs.toLowerCase().trim();
    if (s === 'white') return { r: 255, g: 255, b: 255 };
    if (s === 'red') return { r: 255, g: 0, b: 0 };
    if (s === 'lime' || s === 'green') return { r: 0, g: 255, b: 0 };
    if (s === 'yellow') return { r: 255, g: 255, b: 0 };
    if (s === 'cyan') return { r: 0, g: 255, b: 255 };
    if (s === 'orange') return { r: 255, g: 165, b: 0 };
    if (s.charAt(0) === '#') {
      var hex = s.slice(1);
      if (hex.length === 3) {
        return {
          r: parseInt(hex.charAt(0) + hex.charAt(0), 16),
          g: parseInt(hex.charAt(1) + hex.charAt(1), 16),
          b: parseInt(hex.charAt(2) + hex.charAt(2), 16)
        };
      }
      if (hex.length >= 6) {
        return {
          r: parseInt(hex.slice(0, 2), 16),
          g: parseInt(hex.slice(2, 4), 16),
          b: parseInt(hex.slice(4, 6), 16)
        };
      }
    }
    var m = /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(s);
    if (m) return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]) };
    return null;
  }

  function isMinimapCanvasEl(cv) {
    if (!cv || cv === O.targetEl) return false;
    var idCls = ((cv.id || '') + ' ' + (typeof cv.className === 'string' ? cv.className : '')).toLowerCase();
    if (idCls.indexOf('minimap') >= 0 || idCls.indexOf('radar') >= 0 || idCls === 'mm ' || idCls.indexOf('mm-') >= 0) return true;
    try {
      var r = cv.getBoundingClientRect ? cv.getBoundingClientRect() : null;
      if (!r || r.width < 36 || r.width > 260 || r.height < 32 || r.height > 240) return false;
      var inTopRight = r.right > (window.innerWidth || 800) * 0.50 && r.top < (window.innerHeight || 480) * 0.48;
      return inTopRight;
    } catch (e) { return false; }
  }

  function findMinimapCanvas() {
    if (O.miniCanvas && O.miniCanvas.isConnected && isVis(O.miniCanvas)) return O.miniCanvas;
    try {
      var cvs = document.querySelectorAll('canvas');
      for (var i = 0; i < cvs.length; i++) {
        if (isVis(cvs[i]) && isMinimapCanvasEl(cvs[i])) {
          O.miniCanvas = cvs[i];
          return cvs[i];
        }
      }
    } catch (e) {}
    return null;
  }

  // VÙNG CẤM HÌNH THOI CHUẨN HÓA THEO TÂM THẬT (ndx, ndy trong -1..+1):
  // - (0, 0) là đúng tâm hình thoi; |ndx| + |ndy| = 1.0 là đúng 4 cạnh tường chéo.
  // - Vùng chơi an toàn tuyệt đối: cách 4 cạnh >= 32% (edgeDist < 0.68) và cắt 4 góc nhọn (cornerDist < 0.56).
  // - Trả về: 0 = tâm bản đồ; >= 0.85 = cảnh báo cạnh/góc; >= 0.96 = bắt buộc quay về tâm ngay.
  function arenaDangerScore(ndx, ndy) {
    var edgeDist = Math.abs(ndx) + Math.abs(ndy);
    var cornerDist = Math.max(Math.abs(ndx), Math.abs(ndy));
    return Math.max(edgeDist / 0.68, cornerDist / 0.56);
  }

  function classifyMinimapRgb(rgb) {
    if (!rgb) return '';
    var r = rgb.r, g = rgb.g, b = rgb.b;
    // Chấm đỏ / cam = quái / boss trên minimap
    if (r >= 120 && (r - g) >= 48 && (r - b) >= 48) return 'enemy';
    // Chấm sáng của nhân vật (thực tế RGB 135..255 trên nền tối ~58)
    var avg = (r + g + b) / 3;
    if (avg >= 128 && g >= r - 35) return 'player';
    if (g >= 170 && r <= 145) return 'player';
    return '';
  }

  // Tự hiệu chuẩn tâm & bán trục hình thoi + quét chấm nhân vật/quái trực tiếp trên Minimap (10/10 khung hình)
  function scanMinimapPixels(now) {
    if (now - O.lastMiniScanAt < 85) return;
    O.lastMiniScanAt = now;
    var cv = findMinimapCanvas();
    if (!cv || cv.width < 20 || cv.height < 20) return;
    try {
      var ctx = cv.getContext('2d');
      if (!ctx) return;
      var w = cv.width, h = cv.height;
      var data = ctx.getImageData(0, 0, w, h).data;
      var bx1 = Math.max(3, Math.floor(w * 0.05)), bx2 = Math.min(w - 3, Math.floor(w * 0.95));
      var by1 = Math.max(3, Math.floor(h * 0.05)), by2 = Math.min(h - 3, Math.floor(h * 0.95));
      var step = Math.max(1, Math.floor(Math.min(w, h) / 100));

      // Bước 1: Tự đo biên hình thoi sàn xám (gray 25..120) để tìm chính xác tâm thật (dcx, dcy) và bán trục (drx, dry)
      var dMinX = w, dMaxX = 0, dMinY = h, dMaxY = 0, dCount = 0, floorSum = 0;
      for (var y = by1; y < by2; y += step) {
        for (var x = bx1; x < bx2; x += step) {
          var idx = (y * w + x) * 4;
          if (data[idx + 3] < 140) continue;
          var gAvg = (data[idx] + data[idx + 1] + data[idx + 2]) / 3;
          if (gAvg > 25 && gAvg < 120) {
            if (x < dMinX) dMinX = x;
            if (x > dMaxX) dMaxX = x;
            if (y < dMinY) dMinY = y;
            if (y > dMaxY) dMaxY = y;
            floorSum += gAvg;
            dCount++;
          }
        }
      }
      if (dCount < 20) return;

      var dcx = (dMinX + dMaxX) * 0.5;
      var dcy = (dMinY + dMaxY) * 0.5;
      var drx = Math.max(8, (dMaxX - dMinX) * 0.5);
      var dry = Math.max(6, (dMaxY - dMinY) * 0.5);
      var floorMed = floorSum / dCount;

      if (!O.miniDiamond) {
        O.miniDiamond = { cx: dcx, cy: dcy, rx: drx, ry: dry };
      } else {
        O.miniDiamond.cx = O.miniDiamond.cx * 0.70 + dcx * 0.30;
        O.miniDiamond.cy = O.miniDiamond.cy * 0.70 + dcy * 0.30;
        O.miniDiamond.rx = O.miniDiamond.rx * 0.70 + drx * 0.30;
        O.miniDiamond.ry = O.miniDiamond.ry * 0.70 + dry * 0.30;
      }
      var md = O.miniDiamond;

      // Bước 2: Tìm chấm sáng nhất (nhân vật, vượt nền >= +40) và chấm đỏ (quái) bên trong hình thoi thật
      var maxBright = 0;
      var pList = [];
      var enemies = [];
      var py1 = Math.max(by1, Math.floor(md.cy - md.ry * 1.06));
      var py2 = Math.min(by2, Math.ceil(md.cy + md.ry * 1.06));
      var px1 = Math.max(bx1, Math.floor(md.cx - md.rx * 1.06));
      var px2 = Math.min(bx2, Math.ceil(md.cx + md.rx * 1.06));

      for (var py = py1; py <= py2; py += step) {
        for (var px = px1; px <= px2; px += step) {
          if ((Math.abs(px - md.cx) / (md.rx * 1.08) + Math.abs(py - md.cy) / (md.ry * 1.08)) > 1.08) continue;
          var pIdx = (py * w + px) * 4;
          if (data[pIdx + 3] < 140) continue;
          var r = data[pIdx], g = data[pIdx + 1], b = data[pIdx + 2];
          var lum = (r + g + b) / 3;
          if (lum >= floorMed + 40 && g >= r - 35) {
            if (lum > maxBright) maxBright = lum;
            pList.push({ x: px, y: py, w: lum - floorMed, lum: lum });
          } else if (r >= 120 && (r - g) >= 48 && (r - b) >= 48) {
            if (enemies.length < 24) enemies.push({ nx: px / w, ny: py / h, at: now });
          }
        }
      }

      if (pList.length > 0) {
        var cut = Math.max(floorMed + 40, maxBright - 24);
        var sx = 0, sy = 0, sw = 0;
        for (var k = 0; k < pList.length; k++) {
          if (pList[k].lum >= cut) {
            sx += pList[k].x * pList[k].w;
            sy += pList[k].y * pList[k].w;
            sw += pList[k].w;
          }
        }
        if (sw > 0) {
          var fx = sx / sw, fy = sy / sw;
          O.obsMiniPlayer = {
            nx: fx / w,
            ny: fy / h,
            ndx: (fx - md.cx) / md.rx,
            ndy: (fy - md.cy) / md.ry,
            at: now
          };
        }
      }
      // Xóa ngay danh sách chấm đỏ cũ khi minimap sạch quái để lập tức chạy về tâm
      O.obsMiniEnemies = enemies;
    } catch (ePix) {
      // Nếu canvas bị tainted thì dùng fallback từ vector hook
    }
  }

  function handleCanvasSpyText(ctx, text, rawX, rawY) {
    try {
      if (!ctx || !ctx.canvas) return;
      var cv = ctx.canvas;
      if (cv !== O.targetEl || cv.width < 160 || cv.height < 160) return;
      var txt = String(text || '').replace(/\s+/g, ' ').trim();
      if (!txt || txt.length < 3 || txt.length > 42) return;
      if (/^[\d.,+\-%/\s]+$/.test(txt)) return;
      var tNA = noAccent(txt);

      // Bắt số tầng trực tiếp từ tên quái hoặc thông báo trên canvas (vd: "Hoa Ho Tang 2", "Tang 48")
      var flMatch = /\btang\s*(\d{1,4})\b/.exec(tNA);
      if (flMatch) {
        var flNum = Number(flMatch[1]);
        if (isFinite(flNum) && flNum > 0) {
          O.detectedFloorFromCanvas = flNum;
        }
      }

      if (tNA.indexOf('ban ') === 0 || tNA.indexOf('luong') >= 0 || tNA.indexOf('to doi') >= 0 ||
          tNA.indexOf('thong thien') >= 0 || tNA.indexOf('che do') >= 0 || tNA.indexOf('len ngua') >= 0 ||
          tNA.indexOf('xoay chieu') >= 0 || tNA.indexOf('auto') === 0 || tNA.indexOf('knb') >= 0) return;

      var sx = Number(rawX) || 0, sy = Number(rawY) || 0;
      if (typeof ctx.getTransform === 'function') {
        try {
          var m = ctx.getTransform();
          if (m) {
            sx = m.a * sx + m.c * sy + m.e;
            sy = m.b * (Number(rawX) || 0) + m.d * sy + m.f;
          }
        } catch (eTr) {}
      }
      var nx = sx / cv.width;
      var ny = sy / cv.height;
      if (!isFinite(nx) || !isFinite(ny) || nx < 0.06 || nx > 0.94 || ny < 0.14 || ny > 0.82) return;

      var now = Date.now();
      var charName = (A.st && A.st.ten) ? noAccent(String(A.st.ten)) : ((A.info && (A.info.ten || A.info.name)) ? noAccent(String(A.info.ten || A.info.name)) : '');
      if (charName && (tNA === charName || (charName.length >= 3 && tNA.indexOf(charName) >= 0))) {
        O.obsPlayer = { nx: nx, ny: ny, at: now };
        return;
      }

      // Khóa loại trừ vùng tên trên đầu nhân vật ở giữa màn hình để KHÔNG BAO GIỜ nhận nhầm tên mình thành quái
      var inPlayerOverhead = (Math.abs(nx - 0.50) < 0.10 && ny >= 0.34 && ny <= 0.49);
      var isEnemyKeyword = (
        tNA.indexOf('tang ') >= 0 || tNA.indexOf('boss') >= 0 || tNA.indexOf('thu linh') >= 0 ||
        tNA.indexOf('cao thu') >= 0 || tNA.indexOf('sat thu') >= 0 || tNA.indexOf('de tu') >= 0 ||
        tNA.indexOf('vu tang') >= 0 || tNA.indexOf('ho phap') >= 0 || tNA.indexOf('kim ho') >= 0 ||
        tNA.indexOf('tu la') >= 0 || txt.indexOf('☆') >= 0 || txt.indexOf('★') >= 0
      );
      if (inPlayerOverhead && !isEnemyKeyword) {
        if (!charName) O.obsPlayer = { nx: nx, ny: ny, at: now };
        return;
      }

      var rgb = parseCssRgb(ctx.fillStyle);
      var isEnemyColor = !!(rgb && (
        (rgb.r >= 195 && rgb.g <= 155 && rgb.b <= 130) ||
        (rgb.r >= 220 && rgb.g >= 180 && rgb.b <= 120) ||
        (rgb.r >= 180 && rgb.b >= 180 && rgb.g <= 140)
      ));

      if (isEnemyColor || isEnemyKeyword) {
        var foundIdx = -1;
        for (var i = 0; i < O.obsEnemies.length; i++) {
          if (O.obsEnemies[i].name === tNA && Math.hypot(O.obsEnemies[i].nx - nx, O.obsEnemies[i].ny - ny) < 0.14) {
            foundIdx = i;
            break;
          }
        }
        var entry = { nx: nx, ny: ny, name: tNA, at: now };
        if (foundIdx >= 0) O.obsEnemies[foundIdx] = entry;
        else {
          O.obsEnemies.push(entry);
          if (O.obsEnemies.length > 16) O.obsEnemies.shift();
        }
      }
    } catch (eSpy) {}
  }

  function handleCanvasSpyShape(ctx, rawX, rawY, radW, radH, isStroke) {
    try {
      if (!isStroke || !ctx || !ctx.canvas || ctx.canvas !== O.targetEl) return;
      var cv = ctx.canvas;
      var rMax = Math.max(radW || 0, radH || 0);
      if (rMax < 8 || rMax > 75) return;
      var sRgb = parseCssRgb(ctx.strokeStyle);
      if (!sRgb || sRgb.r < 190 || sRgb.g > 95 || sRgb.b > 95) return;

      var sx = Number(rawX) || 0, sy = Number(rawY) || 0;
      if (typeof ctx.getTransform === 'function') {
        try {
          var m = ctx.getTransform();
          if (m) {
            sx = m.a * sx + m.c * sy + m.e;
            sy = m.b * (Number(rawX) || 0) + m.d * sy + m.f;
          }
        } catch (eTr) {}
      }
      var nx = sx / cv.width;
      var ny = sy / cv.height;
      if (isFinite(nx) && isFinite(ny) && nx >= 0.04 && nx <= 0.96 && ny >= 0.16 && ny <= 0.84) {
        O.obsTargetRing = { nx: nx, ny: ny, at: Date.now() };
      }
    } catch (eShp) {}
  }

  // Chỉ cài Canvas2D hook tối giản (bỏ fillRect & fill để giảm >95% tải GPU/CPU) khi đang trong Tháp
  function installArenaCanvasSpy() {
    window.__vlmOrbitSpyCb = {
      text: handleCanvasSpyText,
      shape: handleCanvasSpyShape
    };
    window.__vlmOrbitSpyActive = true;
    if (window.__vlmOrbitCanvasSpyInstalled) return;
    try {
      if (typeof CanvasRenderingContext2D === 'undefined' || !CanvasRenderingContext2D.prototype) return;
      var proto = CanvasRenderingContext2D.prototype;
      if (!window.__vlmOrigCtx2D) {
        window.__vlmOrigCtx2D = {
          fillText: proto.fillText,
          strokeText: proto.strokeText,
          arc: proto.arc,
          ellipse: proto.ellipse,
          stroke: proto.stroke,
          beginPath: proto.beginPath
        };
      }
      var orig = window.__vlmOrigCtx2D;
      window.__vlmOrbitCanvasSpyInstalled = true;

      if (orig.beginPath) {
        proto.beginPath = function () {
          this.__vlmShape = null;
          return orig.beginPath.apply(this, arguments);
        };
      }
      if (orig.fillText) {
        proto.fillText = function (text, x, y) {
          if (window.__vlmOrbitSpyActive && window.__vlmOrbitSpyCb && window.__vlmOrbitSpyCb.text) {
            window.__vlmOrbitSpyCb.text(this, text, x, y);
          }
          return orig.fillText.apply(this, arguments);
        };
      }
      if (orig.strokeText) {
        proto.strokeText = function (text, x, y) {
          if (window.__vlmOrbitSpyActive && window.__vlmOrbitSpyCb && window.__vlmOrbitSpyCb.text) {
            window.__vlmOrbitSpyCb.text(this, text, x, y);
          }
          return orig.strokeText.apply(this, arguments);
        };
      }
      if (orig.arc) {
        proto.arc = function (x, y, r) {
          if (window.__vlmOrbitSpyActive) {
            this.__vlmShape = { x: x, y: y, rw: r || 0, rh: r || 0 };
          }
          return orig.arc.apply(this, arguments);
        };
      }
      if (orig.ellipse) {
        proto.ellipse = function (x, y, rx, ry) {
          if (window.__vlmOrbitSpyActive) {
            this.__vlmShape = { x: x, y: y, rw: rx || 0, rh: ry || 0 };
          }
          return orig.ellipse.apply(this, arguments);
        };
      }
      if (orig.stroke) {
        proto.stroke = function () {
          if (window.__vlmOrbitSpyActive && this.__vlmShape && window.__vlmOrbitSpyCb && window.__vlmOrbitSpyCb.shape) {
            var sh = this.__vlmShape;
            window.__vlmOrbitSpyCb.shape(this, sh.x, sh.y, sh.rw, sh.rh, true);
          }
          return orig.stroke.apply(this, arguments);
        };
      }
    } catch (eHook) {}
  }

  // Gỡ trả nguyên bản 100% Canvas2D prototype khi rời Tháp / chuyển chế độ (0% lag trên Xiaomi & máy yếu)
  function uninstallArenaCanvasSpy() {
    window.__vlmOrbitSpyActive = false;
    if (!window.__vlmOrbitCanvasSpyInstalled) return;
    window.__vlmOrbitCanvasSpyInstalled = false;
    try {
      var orig = window.__vlmOrigCtx2D;
      if (!orig || typeof CanvasRenderingContext2D === 'undefined' || !CanvasRenderingContext2D.prototype) return;
      var proto = CanvasRenderingContext2D.prototype;
      if (orig.fillText) proto.fillText = orig.fillText;
      if (orig.strokeText) proto.strokeText = orig.strokeText;
      if (orig.arc) proto.arc = orig.arc;
      if (orig.ellipse) proto.ellipse = orig.ellipse;
      if (orig.stroke) proto.stroke = orig.stroke;
      if (orig.beginPath) proto.beginPath = orig.beginPath;
    } catch (eUnhook) {}
  }

  function findGameAutoButton() {
    try {
      var md = document.getElementById('modal');
      var directIds = ['autoBtn', 'bAuto', 'btnAuto', 'u20auto', 'autoAtk', 'atkAuto', 'tAuto', 'autoPlay', 'btnTuDanh', 'tuDanhBtn', 'u20Auto'];
      for (var i = 0; i < directIds.length; i++) {
        var el = document.getElementById(directIds[i]);
        if (el && isVis(el) && !el.disabled && (!md || !md.contains(el))) return el;
      }
      var attrEls = document.querySelectorAll(
        '[data-act="auto"], [data-cmd="auto"], [data-btn="auto"], [data-k="auto"], [data-auto], ' +
        '[onclick*="toggleAuto" i], [onclick*="autoAtk" i], [onclick*="tuDanh" i], [onclick*="setAuto" i]'
      );
      for (var ai = 0; ai < attrEls.length; ai++) {
        var ae = attrEls[ai];
        if (ae && isVis(ae) && !ae.disabled && (!md || !md.contains(ae)) && ae.id !== 'vlmAuto') return ae;
      }
      var btns = document.querySelectorAll('button, [role="button"], .btn, [onclick]');
      for (var bi = 0; bi < btns.length; bi++) {
        var b = btns[bi];
        if (!b || b.id === 'vlmAuto' || b.id === 'mswBtn' || !isVis(b) || b.disabled) continue;
        if (md && md.contains(b)) continue;
        if (b.closest && b.closest('#modeSw, #mswMenu, #tabs, #t-inv, #t-char, #chatLines, #u20lines, #logBox, #u20log')) continue;
        var imgEl = b.querySelector ? b.querySelector('img') : null;
        var idCls = ((b.id || '') + ' ' + (typeof b.className === 'string' ? b.className : '') + ' ' + (imgEl ? (imgEl.getAttribute('src') || '') : '')).toLowerCase();
        var raw = (b.textContent || '') + ' ' + (b.getAttribute('title') || '') + ' ' +
          (b.getAttribute('aria-label') || '') + ' ' + (b.getAttribute('data-tip') || '') + ' ' +
          (b.getAttribute('data-tooltip') || '') + ' ' + (imgEl ? ((imgEl.getAttribute('alt') || '') + ' ' + (imgEl.getAttribute('title') || '')) : '');
        var t = noAccent(raw);
        if (t.indexOf('che do') >= 0 || t.indexOf('da tau') >= 0 || t.indexOf('sat thu') >= 0 ||
            t.indexOf('hanh trang') >= 0 || t.indexOf('pho ban') >= 0 || t.indexOf('nhiem vu') >= 0 ||
            t.indexOf('leo thap') >= 0 || t.indexOf('luyen cong') >= 0 || t.indexOf('ky tran') >= 0 ||
            t.indexOf('vlm') >= 0) continue;
        if (/(?:^|[^a-z])(auto|tudanh|tuchien)(?:$|[^a-z])/.test(idCls) && idCls.indexOf('vlm') < 0) {
          return b;
        }
        if (!t || t.length > 28) continue;
        if (t === 'auto' || t.indexOf('auto ') === 0 || t.indexOf('auto:') === 0 ||
            t === 'tu danh' || t.indexOf('tu danh') === 0 || t === 'tu chien' ||
            t.indexOf('tu chien') === 0 || t.indexOf('auto danh') >= 0 ||
            t === 'bat auto' || t === 'tat auto' || t === 'dang auto') {
          return b;
        }
      }
    } catch (eAutoBtn) {}
    return null;
  }

  function autoBtnVisualSignature(btn) {
    if (!btn) return '';
    var bg = '';
    try {
      var cs = window.getComputedStyle ? window.getComputedStyle(btn) : null;
      if (cs) {
        bg = (cs.backgroundColor || '') + '|' + (cs.color || '') + '|' +
          (cs.borderColor || '') + '|' + (cs.boxShadow || '') + '|' + (cs.filter || '') + '|' + (cs.opacity || '');
      }
    } catch (eCs) {}
    var inlineStyle = (btn.getAttribute && btn.getAttribute('style')) || '';
    return String(btn.className || '') + '||' + String(inlineStyle) + '||' + noAccent(btn.textContent || '') + '||' + bg;
  }

  function detectGameAutoState(btn) {
    try {
      if (A.st && Date.now() - A.stT < 15000) {
        if (typeof A.st.auto === 'boolean') return A.st.auto ? 'on' : 'off';
        if (typeof A.st.tuDanh === 'boolean') return A.st.tuDanh ? 'on' : 'off';
        if (typeof A.st.autoAtk === 'boolean') return A.st.autoAtk ? 'on' : 'off';
      }
      if (A.info) {
        if (typeof A.info.auto === 'boolean') return A.info.auto ? 'on' : 'off';
        if (typeof A.info.tuDanh === 'boolean') return A.info.tuDanh ? 'on' : 'off';
        if (typeof A.info.autoAtk === 'boolean') return A.info.autoAtk ? 'on' : 'off';
      }
      if (!btn) return 'unknown';

      var ap = btn.getAttribute && btn.getAttribute('aria-pressed');
      if (ap === 'true') return 'on';
      if (ap === 'false') return 'off';

      var ac = btn.getAttribute && btn.getAttribute('aria-checked');
      if (ac === 'true') return 'on';
      if (ac === 'false') return 'off';

      var dataFlags = ['data-on', 'data-active', 'data-auto', 'data-state'];
      for (var di = 0; di < dataFlags.length; di++) {
        var dv = btn.getAttribute && btn.getAttribute(dataFlags[di]);
        if (dv === '1' || dv === 'true' || dv === 'on') return 'on';
        if (dv === '0' || dv === 'false' || dv === 'off') return 'off';
      }

      var t = noAccent(btn.textContent || '');
      if (/(?:^|\b)(auto\s*:?\s*(bat|on)|dang\s*auto|tu\s*danh\s*:?\s*(bat|on)|tat\s*auto)(?:\b|$)/.test(t)) return 'on';
      if (/(?:^|\b)(auto\s*:?\s*(tat|off)|tu\s*danh\s*:?\s*(tat|off)|bat\s*auto)(?:\b|$)/.test(t)) return 'off';

      var cl = btn.classList;
      if (cl) {
        if (cl.contains('on') || cl.contains('active') || cl.contains('checked') || cl.contains('enabled') ||
            cl.contains('is-on') || cl.contains('btn-on') || cl.contains('lit') || cl.contains('glow') ||
            cl.contains('selected') || cl.contains('running') || cl.contains('green') || cl.contains('emerald')) {
          return 'on';
        }
        if (cl.contains('off') || cl.contains('inactive') || cl.contains('is-off') || cl.contains('btn-off') || cl.contains('disabled')) {
          return 'off';
        }
      }

      try {
        var cs = window.getComputedStyle ? window.getComputedStyle(btn) : null;
        if (cs && cs.filter && cs.filter.indexOf('grayscale') >= 0) return 'off';
      } catch (eFilt) {}

      if (O.autoSawOn && O.autoPreMoveSig) {
        var curSig = autoBtnVisualSignature(btn);
        if (curSig && curSig !== O.autoPreMoveSig) return 'off';
      }
    } catch (eDet) {}
    return 'unknown';
  }

  function ensureGameAutoOn(afterMovePulse) {
    try {
      if (isUserControlling(2500)) return false;
      var now = Date.now();
      if (!afterMovePulse && now - O.lastAutoRestoreAt < 250) return false;
      if (afterMovePulse && now - O.lastAutoRestoreAt < 90) return false;

      var btn = findGameAutoButton();
      var state = detectGameAutoState(btn);
      if (state === 'on') {
        O.autoSawOn = true;
        if (btn) O.autoPreMoveSig = autoBtnVisualSignature(btn);
        return false;
      }

      if (btn && state === 'off') {
        O.lastAutoRestoreAt = now;
        O.autoPauseUntil = now + 80;
        try { btn.click(); } catch (eClk) {}
        return true;
      }

      if (afterMovePulse && btn && O.autoSawOn && O.autoPreMoveSig) {
        var sigNow = autoBtnVisualSignature(btn);
        if (sigNow && sigNow !== O.autoPreMoveSig) {
          O.lastAutoRestoreAt = now;
          O.autoPauseUntil = now + 80;
          try { btn.click(); } catch (eClk2) {}
          return true;
        }
      }
    } catch (eEns) {}
    return false;
  }

  function pauseOrbitMovement() {
    if (O.moveEndTimer) {
      clearTimeout(O.moveEndTimer);
      O.moveEndTimer = 0;
    }
    O.moving = false;
    O.moveStartedAt = 0;
  }

  function releaseOrbitKeys() {
    pauseOrbitMovement();
    uninstallArenaCanvasSpy();
    O.active = false;
    O.wasInTower = false;
    O.towerEnteredAt = 0;
    O.lastFloorNum = -1;
    O.detectedFloorFromCanvas = -1;
    O.lastStageText = '';
    O.returningToCenter = false;
    O.returnStartedAt = 0;
    O.returnLockUntil = 0;
    O.noTargetSince = 0;
    O.hadTargetInFloor = false;
    O.prevMapX = 0;
    O.prevMapY = 0;
    O.stuckBeats = 0;
    O.lastTargetScreenX = 0;
    O.lastTargetScreenY = 0;
    O.lastTargetAt = 0;
    O.lastRetClickAt = 0;
    O.lastClickAt = 0;
    O.lastAt = 0;
    O.phaseStart = 0;
    O.lastBeatIdx = -1;
    O.orbitDir = 1;
    O.miniDiamond = null;
    O.miniCanvas = null;
    O.targetEl = null;
    O.obsEnemies = [];
    O.obsMiniEnemies = [];
    O.obsTargetRing = null;
    O.autoSawOn = false;
    O.autoPreMoveSig = '';
    O.autoPauseUntil = 0;
  }

  window.__vlmOrbitRelease = releaseOrbitKeys;

  function matchSkillInList(normTxt, list) {
    if (!normTxt) return null;
    for (var i = 0; i < list.length; i++) {
      if (normTxt === list[i].key) return list[i];
    }
    for (var j = 0; j < list.length; j++) {
      if (normTxt.indexOf(list[j].key) >= 0) return list[j];
    }
    return null;
  }

  function autoDetectTowerCombatProfile() {
    var now = Date.now();
    if (A._autoTowerProfile && (now - (A._autoTowerProfile.at || 0)) < 20000 && A._autoTowerProfile.style) {
      return A._autoTowerProfile;
    }
    var sectRaw = '';
    try {
      if (A.st) sectRaw = String(A.st.phai || A.st.sect || A.st.monPhai || '');
      if (!sectRaw && A.info) sectRaw = String(A.info.phai || A.info.sect || A.info.monPhai || '');
    } catch (eS) {}
    var sectNA = noAccent(sectRaw);

    var found = null;

    // Tang 1: Doc ten chieu tu API / trang thai nhan vat
    var tryApiSkills = function (src) {
      if (!src || typeof src !== 'object' || found) return;
      var fields = [src.mainSkill, src.activeSkill, src.skill, src.chieu, src.curSkill];
      if (Array.isArray(src.skills)) {
        for (var si = 0; si < src.skills.length; si++) {
          var sk = src.skills[si];
          fields.push(typeof sk === 'string' ? sk : (sk && (sk.name || sk.ten || sk.id || sk.label)));
        }
      }
      for (var fi = 0; fi < fields.length; fi++) {
        var rawF = noAccent(String(fields[fi] || ''));
        if (!rawF) continue;
        var mF = matchSkillInList(rawF, ORBIT_MELEE_SKILLS);
        if (mF) { found = { style: 'melee', skill: mF.label, sect: sectRaw, source: 'auto_api' }; return; }
        var rF = matchSkillInList(rawF, ORBIT_RANGED_SKILLS);
        if (rF) { found = { style: 'ranged', skill: rF.label, sect: sectRaw, source: 'auto_api' }; return; }
      }
    };
    tryApiSkills(A.st);
    tryApiSkills(A.info);

    // Tang 2: Quet thanh chieu thuc tren HUD DOM (uu tien o chieu dang bat/chon)
    if (!found) {
      try {
        var nodes = document.querySelectorAll('button, [role="button"], .skill, .sk, [data-skill], [title], [aria-label]');
        var cap = Math.min(nodes.length, 260);
        var bestHit = null;
        var bestScore = -1;
        for (var i = 0; i < cap; i++) {
          var el = nodes[i];
          if (!el || !isVis(el) || el.id === 'vlmAuto' || el.id === 'mswBtn') continue;
          if (el.closest && el.closest('#modal, #chatLines, #u20lines, #logBox, #u20log, #mswMenu, #tabs, #u20bar')) continue;
          var txt = noAccent((el.textContent || '') + ' ' + (el.getAttribute('title') || '') + ' ' + (el.getAttribute('aria-label') || '') + ' ' + (el.getAttribute('data-skill') || ''));
          if (!txt || txt.length > 90) continue;
          var mD = matchSkillInList(txt, ORBIT_MELEE_SKILLS);
          var rD = mD ? null : matchSkillInList(txt, ORBIT_RANGED_SKILLS);
          var hit = mD || rD;
          if (!hit) continue;
          var cls = String(el.className || '').toLowerCase();
          var score = 100;
          if (cls.indexOf('active') >= 0 || cls.indexOf('on') >= 0 || cls.indexOf('sel') >= 0 ||
              cls.indexOf('cur') >= 0 || el.getAttribute('aria-pressed') === 'true') {
            score += 80;
          }
          if (txt.length <= 36) score += 25;
          if (score > bestScore) {
            bestScore = score;
            bestHit = { style: mD ? 'melee' : 'ranged', skill: hit.label, sect: sectRaw, source: 'auto_hud' };
          }
        }
        if (bestHit) found = bestHit;
      } catch (eHud) {}
    }

    // Tang 3: Suy luan theo Mon phai (neu game an ten chieu tren HUD)
    if (!found && sectNA) {
      if (sectNA.indexOf('thien vuong') >= 0) {
        found = { style: 'melee', skill: '', sect: 'Thiên Vương Bang', source: 'auto_sect' };
      } else if (sectNA.indexOf('con lon') >= 0 || sectNA.indexOf('nga mi') >= 0 || sectNA.indexOf('nga my') >= 0 ||
                 sectNA.indexOf('duong mon') >= 0 || sectNA.indexOf('cai bang') >= 0 ||
                 sectNA.indexOf('thuy yen') >= 0 || sectNA.indexOf('ngu doc') >= 0) {
        found = { style: 'ranged', skill: '', sect: sectRaw, source: 'auto_sect' };
      } else if (sectNA.indexOf('vo dang') >= 0) {
        found = { style: (sectNA.indexOf('kiem') >= 0 ? 'melee' : 'ranged'), skill: '', sect: sectRaw, source: 'auto_sect' };
      } else if (sectNA.indexOf('thien nhan') >= 0) {
        found = { style: (sectNA.indexOf('kich') >= 0 || sectNA.indexOf('chien') >= 0 ? 'melee' : 'ranged'), skill: '', sect: sectRaw, source: 'auto_sect' };
      } else if (sectNA.indexOf('thieu lam') >= 0) {
        found = { style: (sectNA.indexOf('dao') >= 0 ? 'ranged' : 'melee'), skill: '', sect: sectRaw, source: 'auto_sect' };
      }
    }

    var res = found || { style: '', skill: '', sect: sectRaw, source: 'none' };
    res.at = now;
    A._autoTowerProfile = res;
    return res;
  }

  function resolveOrbitStyle() {
    var cfgStyle = normalizeOrbitStyleJs(A.cfg.thapNeDonStyle);
    var cleanedSkill = String(A.cfg.thapMainSkill || '').replace(/\([^)]*\)/g, ' ');
    var chosenRaw = noAccent(cleanedSkill);
    var mChosen = chosenRaw ? matchSkillInList(chosenRaw, ORBIT_MELEE_SKILLS) : null;
    var rChosen = chosenRaw ? matchSkillInList(chosenRaw, ORBIT_RANGED_SKILLS) : null;

    if (cfgStyle === 'MELEE') {
      return { style: 'melee', skill: (mChosen || rChosen) ? (mChosen || rChosen).label : '', sect: '', source: 'manual_style' };
    }
    if (cfgStyle === 'RANGED') {
      return { style: 'ranged', skill: (mChosen || rChosen) ? (mChosen || rChosen).label : '', sect: '', source: 'manual_style' };
    }

    if (mChosen) return { style: 'melee', skill: mChosen.label, sect: '', source: 'manual_skill' };
    if (rChosen) return { style: 'ranged', skill: rChosen.label, sect: '', source: 'manual_skill' };

    return autoDetectTowerCombatProfile();
  }

  function logTowerCombatProfileOnce() {
    try {
      if (A.cfg.thapAfterMode !== 'ORBIT') return;
      var r = resolveOrbitStyle();
      var effStyle = r.style || 'ranged';
      var sig = (r.source || '') + '|' + (r.skill || '') + '|' + (r.sect || '') + '|' + effStyle;
      if (A._lastOrbitStyleLogSig === sig) return;
      A._lastOrbitStyleLogSig = sig;
      var modeStr = (effStyle === 'melee') ? 'Danh gan (90)' : 'Danh xa (400)';
      var whoStr = r.skill ? ('Chieu: ' + r.skill) : (r.sect ? ('Phai: ' + r.sect) : 'Mac dinh');
      var srcStr = (r.source && r.source.indexOf('manual') === 0) ? 'Chon tay' : 'Tu nhan dien';
      note('[LeoThap] ' + srcStr + ' (' + whoStr + ') -> ' + modeStr);
    } catch (eLogOrb) {}
  }

  function isInTowerNow() {
    try {
      if (A.st && Date.now() - A.stT < 15000) {
        if (A.st.o && A.st.o !== 'game') return false;
        if (A.st.dead || (typeof A.st.hp === 'number' && A.st.hp <= 0)) return false;
        if (A.st.noi) {
          var noiS = noAccent(String(A.st.noi)).toLowerCase();
          if (noiS === 'thap' || (noiS.indexOf('thap') >= 0 && noiS.indexOf('baokho') < 0)) return true;
        }
      }
      if (A.info) {
        if (A.info.dead) return false;
        if (A.info.tower === true) return true;
      }
      if (readDomModeFallback() === 'tower') {
        var stg = document.getElementById('stageLbl');
        var stTxt = stg ? noAccent(stg.textContent || '') : '';
        if (stTxt.indexOf('chua di') >= 0) return false;
        if (!stg || !stTxt || stTxt.indexOf('tang') >= 0 || stTxt.indexOf('thap') >= 0 || !(A.info && A.info.dg)) {
          return true;
        }
      }
    } catch (e) {}
    return false;
  }

  function isTowerOrbitEnabled() {
    if (!A.cfg.on) return false;
    if (A.cfg.thapAfterMode !== 'ORBIT') return false;
    if (A.cfg.thapNeDon) return true;
    return !!(A.cfg.afterDailyEnabled && A.cfg.thap && !A.cfg.afterDailyFarm);
  }
  function isOrbitEligible() {
    if (!isTowerOrbitEnabled()) return false;
    if (isUserControlling(3500)) return false;
    try {
      var ae = document.activeElement;
      if (ae) {
        var tg = (ae.tagName || '').toUpperCase();
        if (tg === 'INPUT' || tg === 'TEXTAREA' || tg === 'SELECT') return false;
      }
      if (isModalLocked() || document.documentElement.classList.contains('__vlm-stealth')) return false;
      if (isAuthOrProtectedModalOpen()) return false;
      var md = document.getElementById('modal');
      if (md && !md.classList.contains('hidden')) return false;
      var popIds = ['mswMenu', 'cfModal', 'confirmModal', 'cModal', 'itemModal', 'detailModal'];
      for (var pi = 0; pi < popIds.length; pi++) {
        var pe = document.getElementById(popIds[pi]);
        if (pe && !pe.classList.contains('hidden') && isVis(pe)) return false;
      }
    } catch (e) { return false; }
    return isInTowerNow();
  }

  function findPrimaryGameCanvas() {
    var best = null;
    var bestArea = 0;
    try {
      var canvases = document.querySelectorAll('canvas');
      for (var i = 0; i < canvases.length; i++) {
        var c = canvases[i];
        if (!isVis(c)) continue;
        if (c.closest && c.closest('#modal, #minimap, .minimap')) continue;
        if (isMinimapCanvasEl(c)) continue;
        var rect = c.getBoundingClientRect ? c.getBoundingClientRect() : null;
        if (!rect || rect.width < 120 || rect.height < 120) continue;
        var area = rect.width * rect.height;
        if (area > bestArea) {
          bestArea = area;
          best = { canvas: c, rect: rect };
        }
      }
    } catch (e) {}
    return best;
  }

  // Công thức elip mặt đất isometric đồng nhất cho Đánh gần (R=90, 12 nhịp/vòng) và Đánh xa (R=400, 18 nhịp/vòng)
  function computeOrbitParams(style, stageRect) {
    var minDim = stageRect ? Math.min(stageRect.width, stageRect.height) : 360;
    var isMelee = (style === 'melee');
    var rx = isMelee
      ? Math.max(54, Math.min(76, minDim * 0.165))   // R=90: ôm sát ngay ngoài hitbox thân quái
      : Math.max(125, Math.min(185, minDim * 0.38)); // R=400: giữ tầm xa rộng quanh mục tiêu
    return {
      isMelee: isMelee,
      worldRadius: isMelee ? 90 : 400,
      stepsPerCircle: isMelee ? 12 : 18,
      stepRad: isMelee ? (Math.PI / 6) : (Math.PI / 9), // 30° (12 nhịp) vs 20° (18 nhịp)
      rx: rx,
      ry: rx * (isMelee ? 0.74 : 0.78),
      minStridePx: isMelee ? 42 : 48,
      maxStridePx: isMelee ? 95 : Math.max(95, Math.min(155, minDim * 0.36)),
      cycleMs: isMelee ? 480 : 500
    };
  }

  function pushOutOfEnemyHitbox(gx, gy, tx, ty) {
    // Đẩy điểm click ra khỏi hộp thân/đầu quái (rộng ±28px, cao 6..56px trên chân quái) để 100% click chạm nền đất
    if (Math.abs(gx - tx) < 28 && (ty - gy) > 6 && (ty - gy) < 56) {
      var side = (gx >= tx) ? 1 : -1;
      return { x: tx + side * 36, y: gy };
    }
    return { x: gx, y: gy };
  }

  function readCurrentTowerFloor() {
    try {
      if (A.st && Date.now() - A.stT < 15000) {
        var sf = Number(A.st.thapFloor || A.st.floor || A.st.tang || -1);
        if (isFinite(sf) && sf > 0) return sf;
      }
      if (A.info) {
        var inf = Number(A.info.thapFloor || A.info.floor || A.info.tang || -1);
        if (isFinite(inf) && inf > 0) return inf;
      }
      var stg = document.getElementById('stageLbl');
      if (stg) {
        var m = /(\d+)/.exec(stg.textContent || '');
        if (m) {
          var nf = Number(m[1]);
          if (isFinite(nf) && nf > 0) return nf;
        }
      }
      if (O.detectedFloorFromCanvas > 0) return O.detectedFloorFromCanvas;
    } catch (eFl) {}
    return -1;
  }

  // Đọc vị trí thật của nhân vật chuẩn hóa theo tâm thật hình thoi (ndx, ndy trong -1..+1; (0,0) = đúng tâm map)
  function readTrueMapPosition(now) {
    var srcs = [];
    if (A.st && now - A.stT < 15000) srcs.push(A.st);
    if (A.info) srcs.push(A.info);
    for (var i = 0; i < srcs.length; i++) {
      var s = srcs[i];
      if (!s || typeof s !== 'object') continue;
      var px = typeof s.x === 'number' ? s.x : (typeof s.px === 'number' ? s.px : null);
      var py = typeof s.y === 'number' ? s.y : (typeof s.py === 'number' ? s.py : null);
      var mw = typeof s.mapW === 'number' ? s.mapW : (typeof s.w === 'number' ? s.w : null);
      var mh = typeof s.mapH === 'number' ? s.mapH : (typeof s.h === 'number' ? s.h : null);
      if (px !== null && py !== null && mw && mh && mw > 0 && mh > 0) {
        var mapCx = typeof s.mapCx === 'number' ? s.mapCx : (mw * 0.5);
        var mapCy = typeof s.mapCy === 'number' ? s.mapCy : (mh * 0.5);
        return {
          hasMapPos: true,
          ndx: (px - mapCx) / (mw * 0.5),
          ndy: (py - mapCy) / (mh * 0.5),
          source: 'state'
        };
      }
    }

    if (O.obsMiniPlayer && now - O.obsMiniPlayer.at < 2500 && typeof O.obsMiniPlayer.ndx === 'number') {
      return {
        hasMapPos: true,
        ndx: O.obsMiniPlayer.ndx,
        ndy: O.obsMiniPlayer.ndy,
        source: 'minimap'
      };
    }

    return { hasMapPos: false, ndx: 0, ndy: 0, source: 'none' };
  }

  // Tính tọa độ CHÂN nhân vật (px, py) và CHÂN mục tiêu đang chọn (tx, ty) theo CSS pixel màn hình
  function resolveScreenEntities(now, stage) {
    var r = stage.rect;
    var isPortrait = r.height > r.width;
    var nameToFeetPx = Math.min(56, Math.max(36, Math.min(r.width, r.height) * 0.135));

    // 1. Vị trí CHÂN nhân vật
    var px = r.left + r.width * 0.50;
    var py = r.top + r.height * (isPortrait ? 0.495 : 0.50);
    if (O.obsPlayer && now - O.obsPlayer.at < 900) {
      var estPx = r.left + O.obsPlayer.nx * r.width;
      var estPy = r.top + O.obsPlayer.ny * r.height + nameToFeetPx;
      if (estPx > r.left + r.width * 0.12 && estPx < r.left + r.width * 0.88 &&
          estPy > r.top + r.height * 0.22 && estPy < r.top + r.height * 0.82) {
        px = estPx;
        py = estPy;
      }
    }

    // 2. Ưu tiên #1: Vòng tròn đỏ dưới chân mục tiêu ĐANG CHỌN
    if (O.obsTargetRing && now - O.obsTargetRing.at < 380) {
      var rx = r.left + O.obsTargetRing.nx * r.width;
      var ry = r.top + O.obsTargetRing.ny * r.height;
      return {
        px: px, py: py,
        hasTarget: true,
        tx: rx, ty: ry,
        targetSource: 'red_ring'
      };
    }

    // 3. Ưu tiên #2: Tên quái hiển thị trên canvas chính (tươi 360ms để nhận biết hết quái cực nhanh)
    var freshEnemies = [];
    for (var i = 0; i < O.obsEnemies.length; i++) {
      var e = O.obsEnemies[i];
      if (now - e.at < 360) freshEnemies.push(e);
    }
    O.obsEnemies = freshEnemies;

    if (freshEnemies.length > 0) {
      var best = null;
      var bestScore = 1e9;
      var hasPrev = (O.lastTargetAt > 0 && now - O.lastTargetAt < 900);
      for (var j = 0; j < freshEnemies.length; j++) {
        var fe = freshEnemies[j];
        var ex = r.left + fe.nx * r.width;
        var ey = r.top + fe.ny * r.height + nameToFeetPx;
        var dPlayer = Math.hypot(ex - px, ey - py);
        var dPrev = hasPrev ? Math.hypot(ex - O.lastTargetScreenX, ey - O.lastTargetScreenY) : dPlayer;
        var score = hasPrev ? (dPrev * 0.65 + dPlayer * 0.35) : dPlayer;
        if (score < bestScore) {
          bestScore = score;
          best = { tx: ex, ty: ey };
        }
      }
      if (best) {
        return {
          px: px, py: py,
          hasTarget: true,
          tx: best.tx, ty: best.ty,
          targetSource: 'canvas_name'
        };
      }
    }

    // 4. Ưu tiên #3: Chấm đỏ quái gần nhất trên Minimap
    var freshMiniE = [];
    for (var k = 0; k < O.obsMiniEnemies.length; k++) {
      if (now - O.obsMiniEnemies[k].at < 450) freshMiniE.push(O.obsMiniEnemies[k]);
    }
    O.obsMiniEnemies = freshMiniE;
    if (O.obsMiniPlayer && now - O.obsMiniPlayer.at < 1500 && freshMiniE.length > 0) {
      var bestM = null, bestMD = 1e9;
      for (var m = 0; m < freshMiniE.length; m++) {
        var mdx = freshMiniE[m].nx - O.obsMiniPlayer.nx;
        var mdy = freshMiniE[m].ny - O.obsMiniPlayer.ny;
        var md = Math.hypot(mdx, mdy);
        if (md > 0.004 && md < bestMD) {
          bestMD = md;
          bestM = { dx: mdx, dy: mdy };
        }
      }
      if (bestM) {
        var scalePx = Math.min(r.width, r.height) * 2.2;
        return {
          px: px, py: py,
          hasTarget: true,
          tx: px + bestM.dx * scalePx,
          ty: py + bestM.dy * scalePx,
          targetSource: 'minimap_dot'
        };
      }
    }

    return {
      px: px, py: py,
      hasTarget: false,
      tx: px, ty: py,
      targetSource: 'none'
    };
  }

  function dispatchOrbitPointer(target, type, x, y) {
    try {
      var pEv = (typeof PointerEvent === 'function')
        ? new PointerEvent(type, {
            clientX: x,
            clientY: y,
            bubbles: true,
            cancelable: true,
            button: 0,
            buttons: type === 'pointerup' || type === 'mouseup' ? 0 : 1,
            pointerId: 1,
            pointerType: 'mouse',
            isPrimary: true
          })
        : null;
      if (pEv && type.indexOf('pointer') === 0) {
        target.dispatchEvent(pEv);
        return;
      }
      var mEv = new MouseEvent(type, {
        clientX: x,
        clientY: y,
        bubbles: true,
        cancelable: true,
        button: 0,
        buttons: type === 'mouseup' ? 0 : 1
      });
      target.dispatchEvent(mEv);
    } catch (e) {}
  }

  // Click chuột trái trực tiếp tại tọa độ màn hình (rawX, rawY), tự kẹp vào vùng sàn đấu an toàn không đè HUD
  function clickScreenPoint(stage, rawX, rawY) {
    if (!stage || !stage.canvas || !stage.rect) return false;
    var r = stage.rect;
    var isPortrait = r.height > r.width;
    var minX = r.left + r.width * 0.14;
    var maxX = r.left + r.width * (isPortrait ? 0.86 : 0.82);
    var minY = r.top + r.height * (isPortrait ? 0.27 : 0.18);
    var maxY = r.top + r.height * (isPortrait ? 0.79 : 0.79);
    var cx = Math.max(minX, Math.min(maxX, rawX));
    var cy = Math.max(minY, Math.min(maxY, rawY));

    try {
      dispatchOrbitPointer(stage.canvas, 'pointerdown', cx, cy);
      dispatchOrbitPointer(stage.canvas, 'mousedown', cx, cy);
      setTimeout(function () {
        try {
          dispatchOrbitPointer(stage.canvas, 'pointerup', cx, cy);
          dispatchOrbitPointer(stage.canvas, 'mouseup', cx, cy);
          var cEv = new MouseEvent('click', {
            clientX: cx,
            clientY: cy,
            bubbles: true,
            cancelable: true,
            button: 0,
            buttons: 0
          });
          stage.canvas.dispatchEvent(cEv);
        } catch (eUp) {}
      }, 28);
      return true;
    } catch (eClk) {
      return false;
    }
  }

  // CÔNG THỨC XOAY VÒNG TRÒN ĐỒNG NHẤT (vlmauto-29):
  // - Đánh gần (R=90): tiến pha góc liên tục (không bị loạn atan2 khi sát quái) + đẩy ra ngoài hitbox thân quái
  // - Đánh xa (R=400): giữ vành tròn rộng quanh mục tiêu, lượn ngang khi quái áp sát
  // - Cả hai đều dự đoán arenaDangerScore trên hình thoi thật để tránh tuyệt đối 4 cạnh và 4 góc
  function computeNextCircularClick(ent, mapPos, params) {
    var px = ent.px, py = ent.py;
    var dx = px - ent.tx;
    var dy = py - ent.ty;
    var dist = Math.hypot(dx, dy);
    var curDanger = mapPos.hasMapPos ? arenaDangerScore(mapPos.ndx, mapPos.ndy) : 0;

    // Chọn góc gốc ổn định:
    // - Nếu đang ở xa vành tròn (dist > rx * 1.25) -> bám theo góc thực tế để kéo mượt về đúng vành tròn
    // - Nếu đang bám sát vành tròn (đặc biệt là Đánh gần R=90) -> dùng pha liên tục O.theta để xoay tròn đều không giật
    var useContinuousTheta = (params.isMelee && dist <= params.rx * 1.35) || (dist <= 16);
    var baseAng = useContinuousTheta ? O.theta : Math.atan2(dy / 0.76, dx);

    var stepAng = params.stepRad;
    if (!params.isMelee) {
      if (dist < params.rx * 0.78) stepAng = Math.max(params.stepRad, Math.PI * 0.22); // ~40° lượn ngang mở tầm xa
      else if (dist > params.rx * 1.28) stepAng = params.stepRad * 0.55;
    } else if (dist > params.rx * 1.35) {
      stepAng = params.stepRad * 0.50; // Áp sát nhanh về đúng bán kính 90
    }

    var evalStep = function (gx, gy, ang, dir) {
      if (params.isMelee) {
        var safePt = pushOutOfEnemyHitbox(gx, gy, ent.tx, ent.ty);
        gx = safePt.x;
        gy = safePt.y;
      }
      var mvx = gx - px;
      var mvy = gy - py;
      var mvLen = Math.hypot(mvx, mvy);
      if (mvLen < params.minStridePx) {
        if (mvLen < 4) {
          var tangAng = baseAng + dir * (Math.PI * 0.5);
          mvx = Math.cos(tangAng) * params.minStridePx;
          mvy = Math.sin(tangAng) * params.minStridePx * 0.76;
        } else {
          var sUp = params.minStridePx / mvLen;
          mvx *= sUp;
          mvy *= sUp;
        }
        mvLen = Math.hypot(mvx, mvy) || params.minStridePx;
      } else if (mvLen > params.maxStridePx) {
        mvx = (mvx / mvLen) * params.maxStridePx;
        mvy = (mvy / mvLen) * params.maxStridePx;
        mvLen = params.maxStridePx;
      }

      var ux = mvx / (mvLen || 1);
      var uy = mvy / (mvLen || 1);
      var predDanger = 0;
      if (mapPos.hasMapPos) {
        // Dự đoán dịch chuyển trong hệ tọa độ hình thoi chuẩn hóa (-1..+1)
        predDanger = arenaDangerScore(mapPos.ndx + ux * 0.16, mapPos.ndy + uy * 0.16);
      }
      return { x: px + mvx, y: py + mvy, ang: ang, predDanger: predDanger, dir: dir };
    };

    var calcOrbitCandidate = function (dir) {
      var nextAng = baseAng + dir * stepAng;
      var gx = ent.tx + params.rx * Math.cos(nextAng);
      var gy = ent.ty + params.ry * Math.sin(nextAng);
      return evalStep(gx, gy, nextAng, dir);
    };

    var primary = calcOrbitCandidate(O.orbitDir);
    if (!mapPos.hasMapPos || primary.predDanger < 0.85) {
      O.theta = primary.ang;
      return { x: primary.x, y: primary.y, mustReturnCenter: false };
    }

    // Chiều hiện tại sắp chạm 4 cạnh hoặc 4 góc -> đảo chiều xoay ngược lại
    var flipped = calcOrbitCandidate(-O.orbitDir);
    if (flipped.predDanger < 0.85 || (flipped.predDanger < primary.predDanger - 0.05 && flipped.predDanger < 0.94)) {
      O.orbitDir = -O.orbitDir;
      O.theta = flipped.ang;
      return { x: flipped.x, y: flipped.y, mustReturnCenter: false };
    }

    // Cả 2 chiều đều chạm vùng cấm -> lượn mạnh hướng về tâm bản đồ hoặc bật hẳn chế độ về tâm
    var safer = (flipped.predDanger < primary.predDanger) ? flipped : primary;
    var toCx = -mapPos.ndx * 1.45;
    var toCy = -mapPos.ndy;
    var cLen = Math.hypot(toCx, toCy) || 1;
    var blended = evalStep(
      px + (safer.x - px) * 0.35 + (toCx / cLen) * params.maxStridePx * 0.65,
      py + (safer.y - py) * 0.35 + (toCy / cLen) * params.maxStridePx * 0.65,
      safer.ang,
      safer.dir
    );
    if (blended.predDanger < curDanger - 0.03 && blended.predDanger < 0.92) {
      O.orbitDir = safer.dir;
      O.theta = blended.ang;
      return { x: blended.x, y: blended.y, mustReturnCenter: false };
    }

    return { x: px, y: py, mustReturnCenter: true };
  }

  function startReturnToCenter(now, lockMs) {
    O.returningToCenter = true;
    O.returnStartedAt = now;
    if (lockMs && lockMs > 0) {
      O.returnLockUntil = Math.max(O.returnLockUntil || 0, now + lockMs);
    }
    O.stuckBeats = 0;
  }

  function orbitTick() {
    if (!isTowerOrbitEnabled() || !isOrbitEligible()) {
      if (O.active || O.moving || O.wasInTower || window.__vlmOrbitCanvasSpyInstalled || window.__vlmOrbitSpyActive) {
        releaseOrbitKeys();
      }
      return false;
    }

    var stage = findPrimaryGameCanvas();
    if (!stage) {
      if (O.active || O.moving || window.__vlmOrbitCanvasSpyInstalled) releaseOrbitKeys();
      return false;
    }

    installArenaCanvasSpy();
    window.__vlmOrbitSpyActive = true;
    O.targetEl = stage.canvas;

    var now = Date.now();
    if (!O.wasInTower) {
      O.wasInTower = true;
      O.towerEnteredAt = now;
      O.lastClickAt = 0;
    }

    // Tự hiệu chuẩn hình thoi & quét chấm nhân vật trên Minimap mỗi 85ms
    scanMinimapPixels(now);

    var resolved = resolveOrbitStyle();
    var style = resolved.style || 'ranged';
    var params = computeOrbitParams(style, stage.rect);
    O.style = style;
    O.skillName = resolved.skill || '';

    // 1. Phát hiện vượt tầng (từ state/info/#stageLbl HOẶC trực tiếp từ tên quái/thông báo trên canvas)
    var curFloor = readCurrentTowerFloor();
    var stgEl = document.getElementById('stageLbl');
    var curStageText = stgEl ? noAccent(stgEl.textContent || '') : '';
    var floorChanged = false;
    if (curFloor > 0) {
      if (O.lastFloorNum > 0 && curFloor > O.lastFloorNum) floorChanged = true;
      O.lastFloorNum = curFloor;
    }
    if (curStageText && O.lastStageText && curStageText !== O.lastStageText && curStageText.indexOf('tang') >= 0) {
      floorChanged = true;
    }
    if (curStageText) O.lastStageText = curStageText;

    var mapPos = readTrueMapPosition(now);
    var ent = resolveScreenEntities(now, stage);
    var danger = mapPos.hasMapPos ? arenaDangerScore(mapPos.ndx, mapPos.ndy) : 0;
    var centerDist = mapPos.hasMapPos ? (Math.abs(mapPos.ndx) + Math.abs(mapPos.ndy)) : 0;

    if (floorChanged) {
      O.hadTargetInFloor = false;
      O.lastTargetAt = 0;
      O.noTargetSince = now;
      O.obsEnemies = [];
      O.obsMiniEnemies = [];
      O.obsTargetRing = null;
      startReturnToCenter(now, 1200); // Khóa về tâm tối thiểu 1.2s khi vừa vượt tầng
    }

    // 2. Phát hiện hết mục tiêu (diệt xong quái của đợt/tầng) -> NGAY LẬP TỨC chạy nhanh về chính giữa bản đồ
    if (ent.hasTarget) {
      O.noTargetSince = 0;
    } else {
      if (!O.noTargetSince) O.noTargetSince = now;
      if (!O.returningToCenter && (now - O.noTargetSince >= 220) && mapPos.hasMapPos && centerDist > 0.18) {
        startReturnToCenter(now, 950);
      }
    }

    // 3. Phát hiện tiến vào vùng cấm (sát bất kỳ cạnh nào hoặc 4 góc hình thoi) -> lập tức quay về giữa map
    if (mapPos.hasMapPos && danger >= 0.96 && !O.returningToCenter) {
      startReturnToCenter(now, 800);
    }

    // 4. Trạng thái chạy nhanh thẳng về chính giữa bản đồ (sau khi hết mục tiêu / vượt tầng / chạm cạnh-góc)
    if (O.returningToCenter) {
      if (!mapPos.hasMapPos) {
        O.returningToCenter = false;
        O.returnStartedAt = 0;
        O.returnLockUntil = 0;
        ensureGameAutoOn(true);
        return true;
      }
      var returnElapsed = now - (O.returnStartedAt || now);
      var reachedCenter = (centerDist <= 0.18);
      if (reachedCenter || returnElapsed > 2800) {
        O.returningToCenter = false;
        O.returnStartedAt = 0;
        O.returnLockUntil = 0;
        O.lastClickAt = 0; // Sẵn sàng bắt vòng tròn ngay khi có mục tiêu mới
        ensureGameAutoOn(true);
        return true;
      }
      if (now - (O.lastRetClickAt || 0) >= 170) {
        O.lastRetClickAt = now;
        // Bù tỷ lệ isometric 2:1 (trục ngang hình thoi rộng hơn trục dọc ~1.45 lần)
        var toCx = -mapPos.ndx * 1.45;
        var toCy = -mapPos.ndy;
        var lenC = Math.hypot(toCx, toCy) || 1;
        var strideC = Math.min(stage.rect.width, stage.rect.height) * 0.34;
        clickScreenPoint(stage, ent.px + (toCx / lenC) * strideC, ent.py + (toCy / lenC) * strideC);
        ensureGameAutoOn(true);
      }
      O.active = true;
      return true;
    }

    // 5. Nếu đang ở giữa map mà chưa có mục tiêu -> giữ yên ở giữa map chờ đợt quái mới
    if (!ent.hasTarget) {
      ensureGameAutoOn(true);
      return true;
    }

    // 6. Kiểm tra nhịp thời gian giữa 2 lần click vòng tròn (480ms đánh gần / 500ms đánh xa)
    if (now < O.autoPauseUntil) return true;
    if (now - O.lastClickAt < params.cycleMs) {
      ensureGameAutoOn(false);
      return true;
    }

    // Kiểm tra kẹt đứng yên 2 nhịp khi lệch xa tâm map -> quay về trung tâm map ngay
    if (mapPos.hasMapPos) {
      var movedM = Math.hypot(mapPos.ndx - O.prevMapX, mapPos.ndy - O.prevMapY);
      O.prevMapX = mapPos.ndx;
      O.prevMapY = mapPos.ndy;
      if (movedM < 0.025 && danger > 0.50) {
        O.stuckBeats++;
        if (O.stuckBeats >= 2) {
          startReturnToCenter(now, 800);
          return true;
        }
      } else {
        O.stuckBeats = 0;
      }
    }

    // Lưu vị trí mục tiêu đang bám
    O.hadTargetInFloor = true;
    O.lastTargetScreenX = ent.tx;
    O.lastTargetScreenY = ent.ty;
    O.lastTargetAt = now;

    // 7. Tính tọa độ click kế tiếp theo công thức đồng nhất (R=400 đánh xa / R=90 đánh gần), tránh tuyệt đối 4 cạnh & 4 góc
    var plan = computeNextCircularClick(ent, mapPos, params);
    if (plan.mustReturnCenter && mapPos.hasMapPos) {
      startReturnToCenter(now, 800);
      return true;
    }

    var autoBtnBefore = findGameAutoButton();
    if (autoBtnBefore && detectGameAutoState(autoBtnBefore) !== 'off') {
      O.autoSawOn = true;
      O.autoPreMoveSig = autoBtnVisualSignature(autoBtnBefore);
    }

    O.lastClickAt = now;
    O.lastAt = now;
    clickScreenPoint(stage, plan.x, plan.y);

    setTimeout(function () {
      try { if (A.cfg.on) ensureGameAutoOn(true); } catch (eA) {}
    }, 80);

    if (!O.active) {
      O.active = true;
      if (now - O.lastNoteAt > 20000) {
        O.lastNoteAt = now;
        var skInfo = O.skillName ? (' · ' + O.skillName) : '';
        note('🌀 Leo Tháp: xoay vòng tròn tránh cạnh/góc (' + (style === 'melee' ? 'Đánh gần R90' : 'Đánh xa R400') + skInfo + ')');
      }
    }
    return true;
  }

  window.__vlmAuto = {
    ver: VER,
    cfgNow: function () { return A.cfg; },
    uiReset: function () { A.pcUiAt = 0; return true; },   // PC o luoi doi giao dien PC <-> mobi: doc lai ngay (mobile khong goi)
    setCfg: setCfg,
    touch: markUserInteraction,
    resetDay: resetDay,
    clearDay: function (k) {
      try {
        if (!/^(stx|stxIdle|pbx|knbDone|khanDone|pldx)$/.test(String(k))) return false;
        daySet(k, 0); A.stIdleSince = 0; A.immediate = true; A.immUntil = Date.now() + 90000; A.started = Date.now() - 60000;
        note('Da xoa co "' + k + '" theo yeu cau -> quet lai ngay'); setTimeout(function () { tick().catch(function () {}); }, 200);
        return true;
      } catch (e) { return false; }
    },
    onEnteredGame: onEnteredGame,
    onMidnight000000: onMidnight000000,
    onNewVnDay: onNewVnDay,
    onSweep7Min: onSweep7Min,
    tick: tick,
    syncKnbNow: syncKnbNow,
    orbitTick: orbitTick,
    orbitState: function () {
      return {
        active: O.active,
        moving: O.moving,
        style: O.style,
        skill: O.skillName,
        theta: O.theta,
        orbitDir: O.orbitDir,
        miniPlayer: O.obsMiniPlayer,
        targetRing: O.obsTargetRing,
        enemies: O.obsEnemies.length
      };
    },
    trangThai: function () {
      return { on: !!A.cfg.on, busy: A.busy, last: A.last, lastAt: A.lastAt, st: A.st, orbit: { active: O.active, moving: O.moving, style: O.style, skill: O.skillName } };
    }
  };

  setCfg(CFG0, TOUCH0, IMM0);
  if (IMM0 && A.cfg.on) {
    setTimeout(function () { tick().catch(function () {}); }, 250);
  }
  function scheduleNextOrbitTick() {
    if (window.__vlmOrbitTimer) {
      clearTimeout(window.__vlmOrbitTimer);
      window.__vlmOrbitTimer = 0;
    }
    var inTower = false;
    try { inTower = !!orbitTick(); } catch (eOrb) { inTower = false; }
    // Tối ưu thiết bị yếu / Xiaomi: 90ms khi đang trong Tháp, nghỉ 900ms ngoài Tháp (không giữ Canvas2D hook ngoài Tháp)
    var delayMs = inTower ? 90 : 900;
    window.__vlmOrbitTimer = setTimeout(scheduleNextOrbitTick, delayMs);
  }

  var __tabPhaseMs = ((TAB | 0) % 6) * 2300;
  window.__vlmTickDelayTimer = setTimeout(function () {
    window.__vlmTickDelayTimer = 0;
    tick().catch(function () {});
    window.__vlmTickTimer = setInterval(function () { tick().catch(function () {}); }, 15000);
    window.__vlmIdleUiTimer = setInterval(function () { autoCollapseUiIfIdle().catch(function () {}); }, 5000);
  }, __tabPhaseMs);
  window.__vlmOrbitTimer = setTimeout(scheduleNextOrbitTick, 250);
  return 'installed';
})();
    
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
