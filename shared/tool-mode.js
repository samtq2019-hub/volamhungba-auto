(function (raw) {
  try {
    var m = { 'Nhiệm Vụ': 'quest', 'Phó Bản': 'dg', 'Luyện Công': 'farm', 'Leo Tháp': 'tower' }[raw] || raw;
    var sw = document.getElementById('modeSw'); if (!sw) return 'NO_SWITCH';
    sw.click();
    setTimeout(function () { var b = document.querySelector('#mswMenu [data-msw="' + m + '"]'); if (b) b.click(); else sw.click(); }, 400);
    return 'OK:' + m;
  } catch (e) { return 'ERROR:' + e.message; }
})(__MODE__);
