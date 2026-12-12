
        (function(targetEnabled) {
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

                function isIgnoredLog(el) {
                    if (!el || !el.closest) return false;
                    return !!el.closest('#chatLines, #u20lines, #logBox, #u20log, #chatBox');
                }

                function isVisible(el) {
                    if (!el || !el.isConnected) return false;
                    try {
                        if (el.getClientRects && el.getClientRects().length === 0) return false;
                        let cur = el;
                        while (cur && cur !== document.body && cur !== document.documentElement) {
                            if (cur.hidden) return false;
                            if (cur.classList && cur.classList.contains('hidden')) return false;
                            const st = window.getComputedStyle(cur);
                            if (st && (st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity) === 0)) {
                                return false;
                            }
                            cur = cur.parentElement;
                        }
                    } catch(e) {}
                    return true;
                }

                function realClick(el) {
                    if (!el) return;
                    const target = el.closest('button, [role="button"], [role="tab"], [role="switch"], a, label') || el;
                    try {
                        target.disabled = false;
                        target.removeAttribute('disabled');
                    } catch(e) {}
                    try {
                        const rect = target.getBoundingClientRect();
                        const cx = rect.left + Math.max(2, rect.width / 2);
                        const cy = rect.top + Math.max(2, rect.height / 2);
                        ['pointerdown', 'mousedown', 'pointerup', 'mouseup'].forEach(type => {
                            try {
                                target.dispatchEvent(new MouseEvent(type, {
                                    view: window, bubbles: true, cancelable: true, clientX: cx, clientY: cy, buttons: 1
                                }));
                            } catch(e) {}
                        });
                    } catch(e) {}
                    // Chỉ gọi target.click() một lần duy nhất (không dispatch thêm MouseEvent 'click' gây bật rồi tắt ngay)
                    if (typeof target.click === 'function') {
                        try { target.click(); } catch(e) {}
                    } else {
                        try {
                            target.dispatchEvent(new MouseEvent('click', { view: window, bubbles: true, cancelable: true }));
                        } catch(e) {}
                    }
                }

                function getModalRoot() {
                    const md = document.getElementById('modal');
                    if (md && !md.classList.contains('hidden')) {
                        return document.getElementById('mBody') || md;
                    }
                    return null;
                }

                function findBlackScreenCheckbox() {
                    const root = getModalRoot() || document;
                    const checkboxes = Array.from(root.querySelectorAll('input[type="checkbox"], [role="switch"]'));
                    for (const cb of checkboxes) {
                        if (isIgnoredLog(cb)) continue;
                        const labelEl = cb.closest('label');
                        const rowEl = cb.closest('.qrow, .opt, .row, li, tr, div');
                        const labelText = noAccent(labelEl ? (labelEl.textContent || labelEl.innerText) : '');
                        const parentText = noAccent(cb.parentElement ? (cb.parentElement.textContent || cb.parentElement.innerText) : '');
                        const nextText = noAccent(cb.nextElementSibling ? (cb.nextElementSibling.textContent || cb.nextElementSibling.innerText) : '');
                        const rowText = noAccent(rowEl && (rowEl.textContent || '').length < 180 ? (rowEl.textContent || '') : '');
                        const combined = labelText + ' ' + parentText + ' ' + nextText + ' ' + rowText;
                        if (combined.includes('man hinh den') || combined.includes('tat man hinh') || combined.includes('black screen')) {
                            return cb;
                        }
                    }
                    return null;
                }

                function findBlackScreenButton() {
                    const root = getModalRoot() || document;
                    const btns = Array.from(root.querySelectorAll('button, [role="button"], a'));
                    for (const b of btns) {
                        if (isIgnoredLog(b) || !isVisible(b)) continue;
                        const t = noAccent(b.textContent || b.innerText || '');
                        if (t.includes('man hinh den') || t.includes('tat man hinh')) {
                            return { el: b, type: 'direct' };
                        }
                        const row = b.closest('.qrow, .opt, .row, li, tr, div');
                        const rTxt = row ? noAccent(row.textContent || row.innerText || '') : '';
                        if ((rTxt.includes('man hinh den') || rTxt.includes('tat man hinh')) && rTxt.length < 180) {
                            if (t === 'bat' || t === 'tat' || t === 'mo' || t === 'dong' || t.includes('dang bat') || t.includes('dang tat')) {
                                return { el: b, type: 'toggle' };
                            }
                        }
                    }
                    return null;
                }

                function setCheckboxState(cb, desired) {
                    if (!cb) return false;
                    const isRoleSwitch = (cb.getAttribute && cb.getAttribute('role') === 'switch');
                    const getChecked = () => isRoleSwitch ? (cb.getAttribute('aria-checked') === 'true') : Boolean(cb.checked);
                    if (getChecked() === Boolean(desired)) {
                        return true;
                    }
                    try { cb.focus(); } catch(e) {}
                    try { cb.click(); } catch(e) {}
                    if (getChecked() === Boolean(desired)) {
                        return true;
                    }
                    const parentLabel = cb.closest('label');
                    if (parentLabel) {
                        try { parentLabel.click(); } catch(e) {}
                        if (getChecked() === Boolean(desired)) {
                            return true;
                        }
                    }
                    if (!isRoleSwitch) {
                        try {
                            const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'checked')?.set;
                            if (setter) setter.call(cb, desired);
                            else cb.checked = desired;
                        } catch(e) {
                            cb.checked = desired;
                        }
                        if (cb._valueTracker) {
                            try { cb._valueTracker.setValue(String(!desired)); } catch(e) {}
                        }
                        try { cb.dispatchEvent(new Event('input', { bubbles: true })); } catch(e) {}
                        try { cb.dispatchEvent(new Event('change', { bubbles: true })); } catch(e) {}
                    }
                    return getChecked() === Boolean(desired);
                }

                function applyBlackScreenControl() {
                    const cb = findBlackScreenCheckbox();
                    if (cb) {
                        setCheckboxState(cb, targetEnabled);
                        return true;
                    }
                    const btnInfo = findBlackScreenButton();
                    if (btnInfo && btnInfo.el) {
                        const t = noAccent(btnInfo.el.textContent || btnInfo.el.innerText || '');
                        if (btnInfo.type === 'toggle') {
                            const currentlyOn = (t === 'tat' || t === 'dong' || t.includes('dang bat') || t === 'on');
                            if (currentlyOn !== Boolean(targetEnabled)) {
                                realClick(btnInfo.el);
                            }
                            return true;
                        } else {
                            const ariaPressed = btnInfo.el.getAttribute && btnInfo.el.getAttribute('aria-pressed');
                            const hasOnClass = btnInfo.el.classList && (
                                btnInfo.el.classList.contains('on') ||
                                btnInfo.el.classList.contains('active') ||
                                btnInfo.el.classList.contains('checked')
                            );
                            const saysOn = t.includes(': bat') || t.includes('dang bat') || t.includes('(bat)');
                            const saysOff = t.includes(': tat') || t.includes('dang tat') || t.includes('(tat)');
                            if (ariaPressed === 'true' || ariaPressed === 'false' || saysOn || saysOff) {
                                const currentlyOn = (ariaPressed === 'true') || saysOn || (!saysOff && hasOnClass);
                                if (currentlyOn !== Boolean(targetEnabled)) {
                                    realClick(btnInfo.el);
                                }
                            } else if (hasOnClass) {
                                if (!targetEnabled) {
                                    realClick(btnInfo.el);
                                }
                            } else if (targetEnabled) {
                                realClick(btnInfo.el);
                            }
                            return true;
                        }
                    }
                    return false;
                }

                function tryWakeBlackScreenOverlayIfNeeded() {
                    if (targetEnabled) return false;
                    const els = Array.from(document.querySelectorAll('div, canvas, span, p, button'));
                    for (const el of els) {
                        if (isIgnoredLog(el)) continue;
                        const t = noAccent(el.innerText || el.textContent || '');
                        if (((t.includes('man hinh den') && t.includes('game van chay')) ||
                             t.includes('bam vao man hinh de bat') ||
                             t.includes('cham de bat man hinh')) && t.length < 240) {
                            realClick(el);
                            return true;
                        }
                    }
                    return false;
                }

                function findHeThongButton() {
                    const directIds = ['sysBtn', 'heThongBtn', 'btnSys', 'u20sys', 'setBtn', 'optBtn'];
                    for (const id of directIds) {
                        const byId = document.getElementById(id);
                        if (byId && isVisible(byId)) return byId;
                    }
                    const attrMatch = document.querySelector('[title*="Hệ thống" i], [aria-label*="Hệ thống" i], [data-open="sys"], [data-tab="sys"]');
                    if (attrMatch && isVisible(attrMatch)) return attrMatch;
                    const md = document.getElementById('modal');
                    const primaryEls = Array.from(document.querySelectorAll('button, [role="button"], a'));
                    for (const el of primaryEls) {
                        if (md && md.contains(el)) continue;
                        if (isIgnoredLog(el) || !isVisible(el)) continue;
                        const t = noAccent(el.innerText || el.textContent || '');
                        if (t === 'he thong' || (t.includes('he thong') && t.length <= 22)) {
                            return el;
                        }
                    }
                    const fallbackEls = Array.from(document.querySelectorAll('div, span'));
                    for (const el of fallbackEls) {
                        if (md && md.contains(el)) continue;
                        if (isIgnoredLog(el) || !isVisible(el)) continue;
                        if (el.children && el.children.length > 3) continue;
                        const t = noAccent(el.innerText || el.textContent || '');
                        if (t === 'he thong' || (t.includes('he thong') && t.length <= 18)) {
                            return el;
                        }
                    }
                    return null;
                }

                function findTuyChonTab() {
                    const root = getModalRoot() || document;
                    const primaryEls = Array.from(root.querySelectorAll('button, [role="tab"], [role="button"], li, a'));
                    for (const el of primaryEls) {
                        if (isIgnoredLog(el) || !isVisible(el)) continue;
                        const t = noAccent(el.innerText || el.textContent || '');
                        if (t === 'tuy chon' || (t.includes('tuy chon') && !t.includes('man hinh') && t.length <= 22)) {
                            return el;
                        }
                    }
                    const fallbackEls = Array.from(root.querySelectorAll('div, span'));
                    for (const el of fallbackEls) {
                        if (isIgnoredLog(el) || !isVisible(el)) continue;
                        if (el.children && el.children.length > 3) continue;
                        const t = noAccent(el.innerText || el.textContent || '');
                        if (t === 'tuy chon' || (t.includes('tuy chon') && !t.includes('man hinh') && t.length <= 20)) {
                            return el;
                        }
                    }
                    return null;
                }

                function findHienThiTab() {
                    const tuyChon = findTuyChonTab();
                    if (tuyChon) return tuyChon;
                    const root = getModalRoot() || document;
                    const els = Array.from(root.querySelectorAll('button, [role="tab"], [role="button"], li, a, div, span'));
                    for (const el of els) {
                        if (isIgnoredLog(el) || !isVisible(el)) continue;
                        if (el.children && el.children.length > 3) continue;
                        const t = noAccent(el.innerText || el.textContent || '');
                        if (t === 'hien thi' || (t.includes('hien thi') && !t.includes('man hinh') && !t.includes('hieu ung') && t.length <= 20)) {
                            return el;
                        }
                    }
                    return null;
                }

                function ensureBlackScreenStealthCss() {
                    try {
                        const id = '__vlm_stealth_css';
                        if (document.getElementById(id)) return;
                        const st = document.createElement('style');
                        st.id = id;
                        st.textContent =
                            'html.__vlm-stealth #modal, html.__vlm-stealth #modal *, html.__vlm-stealth .modal, html.__vlm-stealth .modal *, html.__vlm-stealth [role="dialog"], html.__vlm-stealth [role="dialog"] * { pointer-events: none !important; transition: none !important; animation: none !important; } ' +
                            'html.__vlm-stealth #modal, html.__vlm-stealth .modal, html.__vlm-stealth [role="dialog"] { opacity: 0.001 !important; z-index: -9999 !important; }';
                        (document.head || document.documentElement).appendChild(st);
                    } catch(e) {}
                }

                function blackScreenStealth(enter) {
                    try {
                        if (!window.__vlmStealth) {
                            window.__vlmStealth = {
                                count: 0,
                                enter: function () {
                                    ensureBlackScreenStealthCss();
                                    this.count = (this.count | 0) + 1;
                                    try { document.documentElement.classList.add('__vlm-stealth'); } catch(e) {}
                                },
                                leave: function () {
                                    this.count = Math.max(0, (this.count | 0) - 1);
                                    if (this.count === 0) {
                                        try { document.documentElement.classList.remove('__vlm-stealth'); } catch(e) {}
                                    }
                                }
                            };
                        }
                        if (enter) window.__vlmStealth.enter();
                        else window.__vlmStealth.leave();
                    } catch(e) {}
                }

                function closeModalIfOpenedByUs(openedByUs) {
                    if (!openedByUs) return;
                    setTimeout(() => {
                        try {
                            const md = document.getElementById('modal');
                            if (md && !md.classList.contains('hidden')) {
                                const closeBtn = document.getElementById('mClose');
                                if (closeBtn) closeBtn.click();
                                setTimeout(() => {
                                    try {
                                        if (md && !md.classList.contains('hidden')) md.click();
                                    } catch(e2) {}
                                    blackScreenStealth(false);
                                }, 160);
                            } else {
                                blackScreenStealth(false);
                            }
                        } catch(e) {
                            blackScreenStealth(false);
                        }
                    }, 150);
                }

                if (!targetEnabled) {
                    tryWakeBlackScreenOverlayIfNeeded();
                }

                if (applyBlackScreenControl()) {
                    return "TOGGLED_IMMEDIATELY:" + targetEnabled;
                }

                const modalBefore = document.getElementById('modal');
                const wasModalHidden = !(modalBefore && !modalBefore.classList.contains('hidden'));
                let openedByUs = false;
                let tabClicked = false;

                const existingTab = findTuyChonTab() || findHienThiTab();
                if (existingTab && !wasModalHidden) {
                    realClick(existingTab);
                    tabClicked = true;
                } else {
                    const heThongBtn = findHeThongButton();
                    if (heThongBtn) {
                        openedByUs = wasModalHidden;
                        if (openedByUs) blackScreenStealth(true);
                        realClick(heThongBtn);
                    }
                }

                const deadline = Date.now() + 2600;
                const step = () => {
                    try {
                        if (applyBlackScreenControl()) {
                            closeModalIfOpenedByUs(openedByUs);
                            return;
                        }
                        if (!tabClicked) {
                            const optionTab = findTuyChonTab() || findHienThiTab();
                            if (optionTab) {
                                realClick(optionTab);
                                tabClicked = true;
                            }
                        }
                        if (Date.now() < deadline) {
                            setTimeout(step, 140);
                        } else {
                            closeModalIfOpenedByUs(openedByUs);
                        }
                    } catch(e) {
                        closeModalIfOpenedByUs(openedByUs);
                    }
                };
                setTimeout(step, 140);

                return "SEQUENCE_STARTED:" + targetEnabled;
            } catch(e) {
                return "ERROR:" + e.message;
            }
        })(__BLACK__);
        