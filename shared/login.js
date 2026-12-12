(function () {
  // Tự đăng nhập (dữ liệu tài khoản do người dùng nhập trong app, chỉ lưu trên máy). Màn hình: #agUser, #agPass, #agSubmit
  try {
    var u = document.getElementById('agUser'), p = document.getElementById('agPass'), b = document.getElementById('agSubmit');
    if (!u || !p || !b || !p.offsetWidth) return 'no-form';
    var tabIn = document.getElementById('agTabIn'); if (tabIn && !tabIn.classList.contains('on')) { try { tabIn.click(); } catch (e) {} }
    var set = function (el, v) { var d = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value'); d.set.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
    if (window.__vlmLoginAt && Date.now() - window.__vlmLoginAt < 15000) return 'wait';
    window.__vlmLoginAt = Date.now();
    set(u, __USER__); set(p, __PASS__);
    setTimeout(function () { try { b.click(); } catch (e) {} }, 300);
    try { window.AndroidBridge && AndroidBridge.onGameLog(__TAB__, '[Đăng nhập] Tự điền tài khoản và bấm Đăng Nhập Máy Chủ'); } catch (e) {}
    return 'ok';
  } catch (e) { return 'err ' + e; }
})();
