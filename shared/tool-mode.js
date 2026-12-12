
        (function(rawMode) {
            try {
                function norm(str) {
                    return (str || '').toString().toLowerCase().normalize('NFC').replace(/\s+/g, ' ').trim();
                }

                function noAccent(str) {
                    return norm(str)
                        .normalize('NFD')
                        .replace(/[\u0300-\u036f]/g, '')
                        .replace(/đ/g, 'd');
                }

                function realClick(el) {
                    if (!el) return;
                    try {
                        const rect = el.getBoundingClientRect();
                        const cx = rect.left + rect.width / 2;
                        const cy = rect.top + rect.height / 2;
                        ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click'].forEach(type => {
                            try {
                                el.dispatchEvent(new MouseEvent(type, {
                                    view: window, bubbles: true, cancelable: true, clientX: cx, clientY: cy, buttons: 1
                                }));
                            } catch(e) {}
                        });
                    } catch(e) {}
                    if (typeof el.click === 'function') {
                        try { el.click(); } catch(e) {}
                    }
                }

                const reqNoAccent = noAccent(rawMode);
                let titleCaseMode = rawMode;
                let lowerMode = norm(rawMode);
                let valueAliases = [];

                if (reqNoAccent.includes('nhiem vu') || reqNoAccent.includes('da tau') || reqNoAccent.includes('quest')) {
                    titleCaseMode = 'Nhiệm Vụ';
                    lowerMode = 'nhiệm vụ';
                    valueAliases = ['nhiem vu', 'nhiemvu', 'nhiem_vu', 'quest', 'task', 'datau', 'da tau'];
                } else if (reqNoAccent.includes('pho ban') || reqNoAccent.includes('dungeon')) {
                    titleCaseMode = 'Phó Bản';
                    lowerMode = 'phó bản';
                    valueAliases = ['pho ban', 'phoban', 'pho_ban', 'dungeon', 'instance'];
                } else if (reqNoAccent.includes('luyen cong') || reqNoAccent.includes('train') || reqNoAccent.includes('grind')) {
                    titleCaseMode = 'Luyện Công';
                    lowerMode = 'luyện công';
                    valueAliases = ['luyen cong', 'luyencong', 'luyen_cong', 'train', 'training', 'grind', 'farm'];
                }

                const targetNoAccent = noAccent(titleCaseMode);

                var modeId = '';
                if (targetNoAccent === 'nhiem vu') modeId = 'quest';
                else if (targetNoAccent === 'pho ban') modeId = 'dg';
                else if (targetNoAccent === 'luyen cong') modeId = 'farm';
                else if (targetNoAccent === 'leo thap') modeId = 'tower';

                function clickModeMenuItem() {
                    if (!modeId) return false;
                    var item = document.querySelector('#mswMenu [data-msw="' + modeId + '"]');
                    if (!item) return false;
                    try { item.click(); return true; } catch (eMsw) { return false; }
                }

                function syncModeViaChannel() {
                    if (!modeId) return false;
                    var msw = document.getElementById('modeSw');
                    if (!msw || msw.classList.contains('hidden')) return false;

                    var mswBtn = document.getElementById('mswBtn');
                    if (mswBtn && noAccent(mswBtn.textContent || '').indexOf(targetNoAccent) >= 0) {
                        return 'ALREADY_IN_MODE:' + titleCaseMode;
                    }

                    var host = document.body || document.documentElement;
                    if (!host) return false;
                    if (document.getElementById('vlmAuto')) {
                        return 'BUSY_VLM_AUTO:' + titleCaseMode;
                    }

                    var btn = document.createElement('button');
                    btn.id = 'vlmAuto';
                    btn.type = 'button';
                    btn.style.display = 'none';
                    btn.dataset.act = 'cheDo';
                    btn.dataset.arg = JSON.stringify({ m: modeId });
                    host.appendChild(btn);
                    try { btn.click(); } catch (eC0) {
                        try { btn.remove(); } catch (eC1) {}
                        return false;
                    }

                    var deadline = Date.now() + 6000;
                    var poll = function () {
                        var finished = false;
                        try { finished = !!btn.dataset.xong; } catch (eC2) {}
                        if (finished) {
                            var kq = {};
                            try { kq = JSON.parse(btn.dataset.kq || '{}') || {}; } catch (eC3) {}
                            try { btn.remove(); } catch (eC4) {}
                            if (kq.ok !== true) {
                                if (!clickModeMenuItem()) {
                                    if (window.AndroidBridge && window.AndroidBridge.onGameLog) {
                                        window.AndroidBridge.onGameLog(0, '⚠ Không đổi được chế độ ' + titleCaseMode + ': ' + String(kq.why || 'không rõ') + ' — thử lại');
                                    }
                                }
                            }
                            return;
                        }
                        if (Date.now() >= deadline) {
                            try { btn.remove(); } catch (eC5) {}
                            clickModeMenuItem();
                            return;
                        }
                        setTimeout(poll, 120);
                    };
                    setTimeout(poll, 120);
                    return 'OPENED_TRIGGER_AND_SELECTING:' + titleCaseMode;
                }

                var channelResult = syncModeViaChannel();
                if (channelResult) return channelResult;

                function isMatchingOption(textStr, valStr) {
                    const tRaw = (textStr || '').trim();
                    const vRaw = (valStr || '').trim();
                    if (tRaw.includes(titleCaseMode) || vRaw.includes(titleCaseMode)) return true;
                    const tNorm = norm(tRaw);
                    const vNorm = norm(vRaw);
                    if (tNorm.includes(lowerMode) || vNorm.includes(lowerMode)) return true;
                    const tNA = noAccent(tRaw);
                    const vNA = noAccent(vRaw);
                    if (tNA.includes(targetNoAccent) || vNA.includes(targetNoAccent)) return true;
                    return valueAliases.some(alias => tNA.includes(alias) || vNA === alias || vNA.includes(alias));
                }

                const selects = Array.from(document.querySelectorAll('select'));
                let targetSelect = null;

                for (const s of selects) {
                    const opts = Array.from(s.options || []);
                    const isModeSelect = opts.some(o => {
                        const na = noAccent(o.text || o.textContent || '');
                        const va = noAccent(o.value || '');
                        return na.includes('pho ban') || na.includes('luyen cong') || na.includes('nhiem vu') ||
                               va.includes('phoban') || va.includes('luyencong') || va.includes('nhiemvu') ||
                               va.includes('dungeon') || va.includes('train') || va.includes('quest');
                    });
                    if (isModeSelect) {
                        targetSelect = s;
                        break;
                    }
                }

                if (!targetSelect) {
                    for (const s of selects) {
                        const parentText = s.parentElement ? s.parentElement.innerText : '';
                        const containerText = s.closest('label, div') ? s.closest('label, div').innerText : '';
                        if (noAccent(parentText).includes('che do') || noAccent(containerText).includes('che do')) {
                            targetSelect = s;
                            break;
                        }
                    }
                }

                if (targetSelect) {
                    const options = Array.from(targetSelect.options);
                    for (let i = 0; i < options.length; i++) {
                        const opt = options[i];
                        if (isMatchingOption(opt.text || opt.textContent, opt.value)) {
                            targetSelect.selectedIndex = i;
                            opt.selected = true;

                            if (targetSelect._valueTracker) {
                                try { targetSelect._valueTracker.setValue(''); } catch(e) {}
                            }
                            try {
                                const nativeSetter = Object.getOwnPropertyDescriptor(window.HTMLSelectElement.prototype, 'value')?.set;
                                if (nativeSetter) {
                                    nativeSetter.call(targetSelect, opt.value);
                                } else {
                                    targetSelect.value = opt.value;
                                }
                            } catch(e) {
                                targetSelect.value = opt.value;
                            }
                            targetSelect.value = opt.value;
                            targetSelect.dispatchEvent(new Event('input', { bubbles: true }));
                            targetSelect.dispatchEvent(new Event('change', { bubbles: true }));
                            return "SELECTED_OPTION:" + (opt.text || opt.value);
                        }
                    }
                }

                function isBottomMenuBarElement(el) {
                    let cur = el;
                    for (let depth = 0; depth < 4 && cur; depth++) {
                        const t = noAccent(cur.innerText || '');
                        if ((t.includes('hanh trang') && t.includes('he thong')) ||
                            (t.includes('vo cong') && t.includes('lo ren')) ||
                            (t.includes('nhan vat') && t.includes('to doi'))) {
                            return true;
                        }
                        cur = cur.parentElement;
                    }
                    return false;
                }

                const candidates = Array.from(document.querySelectorAll('button, div[role="button"], li, option, span, a, div'));

                for (const b of candidates) {
                    if (b.children && b.children.length > 2) continue;
                    const txt = (b.innerText || b.textContent || '').trim();
                    if (!txt || txt.length > 35) continue;
                    if (isBottomMenuBarElement(b)) continue;
                    const txtNA = noAccent(txt);
                    if (txtNA.includes('che do')) continue;

                    if (txt === titleCaseMode || txt.includes(titleCaseMode) || txtNA === targetNoAccent || txtNA.includes(targetNoAccent)) {
                        realClick(b);
                        return "CLICKED_DIRECT:" + txt;
                    }
                }

                let modeTrigger = null;
                for (const el of candidates) {
                    const txt = (el.innerText || el.textContent || '').trim();
                    const txtNA = noAccent(txt);
                    if (txtNA.startsWith('che do:') || txtNA.startsWith('che do :')) {
                        if (txt.length <= 45) {
                            modeTrigger = el;
                            break;
                        }
                    }
                }

                if (modeTrigger) {
                    const currentTriggerNA = noAccent(modeTrigger.innerText || modeTrigger.textContent || '');
                    if (currentTriggerNA.includes(targetNoAccent)) {
                        return "ALREADY_IN_MODE:" + titleCaseMode;
                    }
                    realClick(modeTrigger);
                    setTimeout(() => {
                        try {
                            const popupItems = Array.from(document.querySelectorAll('button, div[role="button"], li, span, a, div'));
                            for (const item of popupItems) {
                                if (item === modeTrigger) continue;
                                if (item.children && item.children.length > 2) continue;
                                const t = (item.innerText || item.textContent || '').trim();
                                if (!t || t.length > 35) continue;
                                if (isBottomMenuBarElement(item)) continue;
                                const tNA = noAccent(t);
                                if (tNA.includes('che do')) continue;
                                if (t === titleCaseMode || t.includes(titleCaseMode) || tNA.includes(targetNoAccent)) {
                                    realClick(item);
                                    break;
                                }
                            }
                        } catch(e) {}
                    }, 80);
                    return "OPENED_TRIGGER_AND_SELECTING:" + titleCaseMode;
                }

                return "NOT_FOUND";
            } catch(e) {
                return "ERROR:" + e.message;
            }
        })(__MODE__);
        