(function () {
  // Tự đăng nhập (dữ liệu tài khoản do người dùng nhập trong app, chỉ lưu trên máy). Màn hình: #agUser, #agPass, #agSubmit
  try {
    var u = document.getElementById('agUser'), p = document.getElementById('agPass'), b = document.getElementById('agSubmit');
    var ko = document.getElementById('vliKickOverlay'); if (ko && ko.offsetWidth) return 'kicked';   // bị đăng nhập nơi khác: không tự đăng nhập lại
    if (!u || !p || !b || !p.offsetWidth) {
      var go = document.getElementById('csGo');   // màn chọn nhân vật
      if (go && go.offsetWidth && !go.disabled) {
        if (window.__vlmCsGoAt && Date.now() - window.__vlmCsGoAt < 15000) return 'wait';
        window.__vlmCsGoAt = Date.now(); try { go.click(); } catch (e) {}
        try { window.AndroidBridge && AndroidBridge.onGameLog(__TAB__, '[Đăng nhập] Chọn nhân vật – vào game'); } catch (e) {}
        return 'csgo';
      }
      return 'no-form';
    }
    // Khung đang ở "Đăng Ký Mới" (có ô nhập lại mật khẩu #agPass2): bấm sang "Đăng Nhập" rồi đợi lượt sau mới điền.
    // (Bấm tab làm game vẽ lại khung → ô cũ bị thay; bản cũ điền vào ô cũ nên ô hiện trên màn hình trống và không đăng nhập được.)
    var p2 = document.getElementById('agPass2');
    if (p2 && p2.offsetWidth) {
      var tabIn = document.getElementById('agTabIn'); if (tabIn) { try { tabIn.click(); } catch (e) {} }
      return 'tab-in';
    }
    if (!__USER__ || !__PASS__) return 'no-acc';
    if (window.__vlmLoginAt && Date.now() - window.__vlmLoginAt < 15000) return 'wait';
    window.__vlmLoginAt = Date.now();
    var set = function (el, v) { var d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value'); d.set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
    set(u, __USER__); set(p, __PASS__);
    setTimeout(function () {
      try {
        // lấy lại ô hiện tại (phòng game vừa vẽ lại khung); chỉ bấm khi vẫn là khung Đăng Nhập
        var u2 = document.getElementById('agUser'), pw = document.getElementById('agPass'), b2 = document.getElementById('agSubmit'), q2 = document.getElementById('agPass2');
        if (!u2 || !pw || !b2 || (q2 && q2.offsetWidth)) return;
        if (u2.value !== __USER__) set(u2, __USER__);
        if (pw.value !== __PASS__) set(pw, __PASS__);
        b2.click();
      } catch (e) {}
    }, 400);
    try { window.AndroidBridge && AndroidBridge.onGameLog(__TAB__, '[Đăng nhập] Tự điền tài khoản và bấm Đăng Nhập'); } catch (e) {}
    return 'ok';
  } catch (e) { return 'err ' + e; }
})();
