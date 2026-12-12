
        (async function(actionToken) {
            const tabIdx = __TAB__;
            
        function norm(str) {
            return String(str || '').toLowerCase().normalize('NFC').replace(/\s+/g, ' ').trim();
        }
        function noAccent(str) {
            return norm(str).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
        }
        function sleep(ms) {
            return new Promise(function(r) { setTimeout(r, ms); });
        }
        function isElemShown(el, requireRect) {
            if (!el || !el.isConnected) return false;
            try {
                if ((el.type || '').toLowerCase() === 'hidden') return false;
                let cur = el;
                while (cur && cur !== document.body && cur !== document.documentElement) {
                    if (cur.hidden === true) return false;
                    if (cur.classList && cur.classList.contains('hidden')) return false;
                    if (cur.getAttribute && cur.getAttribute('aria-hidden') === 'true') return false;
                    const st = window.getComputedStyle(cur);
                    if (st && (st.display === 'none' || st.visibility === 'hidden' || st.visibility === 'collapse' || parseFloat(st.opacity) === 0)) {
                        return false;
                    }
                    cur = cur.parentElement;
                }
                if (requireRect !== false) {
                    if (el.getClientRects && el.getClientRects().length === 0) return false;
                    const rect = el.getBoundingClientRect ? el.getBoundingClientRect() : null;
                    const hasRectSize = !!(rect && (rect.width > 1 || rect.height > 1));
                    const hasOffsetSize = (el.offsetWidth > 1 || el.offsetHeight > 1);
                    if (!hasRectSize && !hasOffsetSize) return false;
                }
            } catch (e) {}
            return true;
        }
        function isVis(el) {
            return isElemShown(el, true);
        }
        function isDisabledEl(el) {
            if (!el) return true;
            try {
                if (el.disabled === true) return true;
                if (el.hasAttribute && el.hasAttribute('disabled')) return true;
                if (el.getAttribute && el.getAttribute('aria-disabled') === 'true') return true;
                if (el.classList && el.classList.contains('disabled')) return true;
            } catch (e) {}
            return false;
        }
        function isModalOpen(md) {
            if (!md || !md.isConnected) return false;
            if (md.hidden === true || (md.classList && md.classList.contains('hidden'))) return false;
            try {
                const st = window.getComputedStyle(md);
                if (st && (st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity) === 0)) return false;
            } catch (e) {}
            return true;
        }
        function singleCleanClick(el) {
            if (!el) return false;
            let target = el;
            try {
                const tag = (el.tagName || '').toUpperCase();
                const isDirectInteractive = tag === 'BUTTON' || tag === 'A' || tag === 'INPUT' ||
                    el.getAttribute('role') === 'button' || el.getAttribute('role') === 'tab' ||
                    typeof el.onclick === 'function' || el.hasAttribute('onclick') ||
                    el.hasAttribute('data-id') || el.hasAttribute('data-iid') ||
                    el.hasAttribute('data-slot') || el.hasAttribute('data-item') ||
                    el.hasAttribute('data-bag') || el.hasAttribute('data-inv') ||
                    (el.classList && (el.classList.contains('btn') || el.classList.contains('bag-item') ||
                        el.classList.contains('inv-item') || el.classList.contains('item-slot') ||
                        el.classList.contains('eq-item')));
                if (!isDirectInteractive && el.closest) {
                    const anc = el.closest('button, [role="button"], [role="tab"], [role="switch"], a, input[type="button"], input[type="submit"]');
                    if (anc) target = anc;
                }
            } catch (e) {}
            if (isDisabledEl(target)) return false;
            if (typeof target.click === 'function') {
                try {
                    target.click();
                    return true;
                } catch (e) {}
            }
            try {
                target.dispatchEvent(new MouseEvent('click', { view: window, bubbles: true, cancelable: true }));
                return true;
            } catch (e) {}
            return false;
        }
        function realClick(el) {
            return singleCleanClick(el);
        }
        function ensureStealthCss() {
            try {
                const id = '__vlm_stealth_css';
                let st = document.getElementById(id);
                if (st && st.dataset && st.dataset.ver === '3') return;
                if (!st) {
                    st = document.createElement('style');
                    st.id = id;
                    (document.head || document.documentElement).appendChild(st);
                }
                if (st.dataset) st.dataset.ver = '3';
                st.textContent =
                    'html.__vlm-stealth #modal, html.__vlm-stealth #modal *, ' +
                    'html.__vlm-stealth #cModal, html.__vlm-stealth #cModal *, ' +
                    'html.__vlm-stealth #cfModal, html.__vlm-stealth #cfModal *, ' +
                    'html.__vlm-stealth #confirmModal, html.__vlm-stealth #confirmModal *, ' +
                    'html.__vlm-stealth #itemModal, html.__vlm-stealth #itemModal *, ' +
                    'html.__vlm-stealth #detailModal, html.__vlm-stealth #detailModal *, ' +
                    'html.__vlm-stealth #popup, html.__vlm-stealth #popup *, ' +
                    'html.__vlm-stealth .popup, html.__vlm-stealth .popup *, ' +
                    'html.__vlm-stealth .modal, html.__vlm-stealth .modal *, ' +
                    'html.__vlm-stealth [role="dialog"], html.__vlm-stealth [role="dialog"] *, ' +
                    'html.__vlm-stealth [aria-modal="true"], html.__vlm-stealth [aria-modal="true"] *, ' +
                    'html.__vlm-stealth .confirm, html.__vlm-stealth .confirm *, ' +
                    'html.__vlm-stealth [data-confirm], html.__vlm-stealth [data-confirm] *, ' +
                    'html.__vlm-stealth .modal-backdrop, html.__vlm-stealth .modal-overlay, html.__vlm-stealth .backdrop, html.__vlm-stealth .overlay, ' +
                    'html.__vlm-stealth #u20pop, html.__vlm-stealth #u20pop *, ' +
                    'html.__vlm-stealth .u20-pop, html.__vlm-stealth .u20-pop *, ' +
                    'html.__vlm-stealth .u20-more, html.__vlm-stealth .u20-more *, ' +
                    'html.__vlm-stealth .more-menu, html.__vlm-stealth .more-menu *, ' +
                    'html.__vlm-stealth [data-more-pop], html.__vlm-stealth [data-more-pop] *, ' +
                    'html.__vlm-stealth #t-inv, html.__vlm-stealth #t-inv *, ' +
                    'html.__vlm-stealth #t-bag, html.__vlm-stealth #t-bag *, ' +
                    'html.__vlm-stealth #p-inv, html.__vlm-stealth #p-inv *, ' +
                    'html.__vlm-stealth #p-bag, html.__vlm-stealth #p-bag *, ' +
                    'html.__vlm-stealth #invTab, html.__vlm-stealth #invTab *, ' +
                    'html.__vlm-stealth #bagTab, html.__vlm-stealth #bagTab *, ' +
                    'html.__vlm-stealth #invPane, html.__vlm-stealth #invPane *, ' +
                    'html.__vlm-stealth #bagPane, html.__vlm-stealth #bagPane *, ' +
                    'html.__vlm-stealth #invPanel, html.__vlm-stealth #invPanel *, ' +
                    'html.__vlm-stealth #bagPanel, html.__vlm-stealth #bagPanel * { ' +
                    'pointer-events: none !important; transition: none !important; animation: none !important; } ' +
                    'html.__vlm-stealth #modal, html.__vlm-stealth #cModal, html.__vlm-stealth #cfModal, ' +
                    'html.__vlm-stealth #confirmModal, html.__vlm-stealth #itemModal, html.__vlm-stealth #detailModal, ' +
                    'html.__vlm-stealth #popup, html.__vlm-stealth .popup, html.__vlm-stealth .modal, ' +
                    'html.__vlm-stealth [role="dialog"], html.__vlm-stealth [aria-modal="true"], ' +
                    'html.__vlm-stealth .confirm, html.__vlm-stealth [data-confirm], ' +
                    'html.__vlm-stealth .modal-backdrop, html.__vlm-stealth .modal-overlay, html.__vlm-stealth .backdrop, html.__vlm-stealth .overlay, ' +
                    'html.__vlm-stealth #u20pop, html.__vlm-stealth .u20-pop, html.__vlm-stealth .u20-more, ' +
                    'html.__vlm-stealth .more-menu, html.__vlm-stealth [data-more-pop], ' +
                    'html.__vlm-stealth #t-inv, html.__vlm-stealth #t-bag, html.__vlm-stealth #p-inv, html.__vlm-stealth #p-bag, ' +
                    'html.__vlm-stealth #invTab, html.__vlm-stealth #bagTab, ' +
                    'html.__vlm-stealth #invPane, html.__vlm-stealth #bagPane, html.__vlm-stealth #invPanel, html.__vlm-stealth #bagPanel { ' +
                    'opacity: 0.001 !important; z-index: -9999 !important; position: fixed !important; left: -99999px !important; top: -99999px !important; }';
            } catch (e) {}
        }
        function stealthObj() {
            if (!window.__vlmStealth) {
                window.__vlmStealth = {
                    count: 0,
                    enter: function () {
                        ensureStealthCss();
                        this.count = (this.count | 0) + 1;
                        try { document.documentElement.classList.add('__vlm-stealth'); } catch (e) {}
                    },
                    leave: function () {
                        this.count = Math.max(0, (this.count | 0) - 1);
                        if (this.count === 0) {
                            try { document.documentElement.classList.remove('__vlm-stealth'); } catch (e) {}
                        }
                    }
                };
            }
            return window.__vlmStealth;
        }
        async function acquireModalLock(ms) {
            const waitEnd = Date.now() + 8000;
            while ((window.__vlmModalLockUntil || 0) > Date.now() && Date.now() < waitEnd) {
                await sleep(110);
            }
            window.__vlmModalLockUntil = Date.now() + (ms || 25000);
        }
        function releaseModalLock() {
            window.__vlmModalLockUntil = 0;
        }
        function isAuthOrProtectedModalOpen() {
            const ids = ['ngU', 'ngP', 'ngStart', 'ngIn', 'csel', 'csGo', 'sfRe', 'ngRetry'];
            for (const id of ids) {
                const el = document.getElementById(id);
                if (el && isVis(el)) return true;
            }
            const md = document.getElementById('modal');
            if (md && isModalOpen(md)) {
                const t = noAccent(md.textContent || '');
                if (t.includes('choi o day') || t.includes('choi o tab nay') || t.includes('dang ky tai khoan') || t.includes('chon nhan vat')) {
                    return true;
                }
            }
            return false;
        }
        function isAtLoginOrSelectScreen() {
            const gateIds = ['ngU', 'ngP', 'ngStart', 'ngIn'];
            for (const id of gateIds) {
                const el = document.getElementById(id);
                if (el && isVis(el)) return 'Tab đang ở màn hình đăng nhập';
            }
            const csel = document.getElementById('csel');
            if (csel && isVis(csel)) return 'Tab đang ở màn hình chọn nhân vật';
            return null;
        }
        async function closeModalCleanly() {
            if (isAuthOrProtectedModalOpen()) return;
            const md = document.getElementById('modal');
            try {
                if (md && isModalOpen(md)) {
                    const x = document.getElementById('mClose');
                    if (x && isVis(x)) { singleCleanClick(x); }
                    const e1 = Date.now() + 400;
                    while (isModalOpen(md) && Date.now() < e1) await sleep(60);
                }
                if (md && isModalOpen(md)) {
                    try { md.click(); } catch (e) {}
                    const e2 = Date.now() + 260;
                    while (isModalOpen(md) && Date.now() < e2) await sleep(60);
                }
                const extraOverlays = document.querySelectorAll(
                    '#cModal, #cfModal, #confirmModal, #itemModal, #detailModal, .confirm, [data-confirm]'
                );
                for (const ov of extraOverlays) {
                    if (!ov || !isModalOpen(ov)) continue;
                    const closeBtn = ov.querySelector('#mClose, .close, [data-close], button, [role="button"]');
                    if (closeBtn && isVis(closeBtn)) {
                        const ct = noAccent(closeBtn.innerText || closeBtn.textContent || '');
                        if (ct === 'x' || ct === 'dong' || ct === 'dong lai' || ct === 'huy' || ct === 'khong' || closeBtn.classList.contains('close')) {
                            singleCleanClick(closeBtn);
                        }
                    }
                    if (isModalOpen(ov)) {
                        try { ov.classList.add('hidden'); } catch (e2) {}
                    }
                }
            } catch (e) {}
        }
        function findVisibleBagTabPane() {
            const paneIds = ['t-inv', 't-bag', 'p-inv', 'p-bag', 'invTab', 'bagTab', 'invPane', 'bagPane', 'invPanel', 'bagPanel'];
            for (const id of paneIds) {
                const el = document.getElementById(id);
                if (el && isVis(el)) return el;
            }
            return null;
        }
        function isBagModalContentReady() {
            const md = document.getElementById('modal');
            if (!md || !isModalOpen(md)) return false;
            if (isAuthOrProtectedModalOpen()) return false;
            const mb = document.getElementById('mBody') || md;
            const t = noAccent(mb.textContent || '');
            return t.includes('ban thua') || t.includes('ban do thua') || t.includes('hanh trang') || t.includes('tui do') ||
                !!mb.querySelector('[data-bag],[data-inv],[data-iid],.bag-item,.inv-item,#invTabs,#bagTabs');
        }
        function collectVisibleBagTriggers() {
            const md = document.getElementById('modal');
            const body = document.body;
            const isMobileU20 = !!(body && (body.classList.contains('u20') || body.classList.contains('u2m')));
            const ids = isMobileU20
                ? ['u20bag', 'bagBtn', 'tuiBtn', 'invBtn', 'bBag', 'btnBag']
                : ['bagBtn', 'u20bag', 'tuiBtn', 'invBtn', 'bBag', 'btnBag'];
            const out = [];
            function pushIfNewVisible(el) {
                if (!el || out.indexOf(el) >= 0) return;
                if (el.closest && el.closest('#chatLines, #u20lines, #logBox, #u20log, #chatBox')) return;
                if (md && md.contains(el)) return;
                if (!isVis(el) || isDisabledEl(el)) return;
                out.push(el);
            }
            for (const id of ids) {
                pushIfNewVisible(document.getElementById(id));
            }
            const attrEls = document.querySelectorAll(
                '[data-open="bag"], [data-tab="bag"], [data-tab="inv"], [data-tab="t-inv"], ' +
                '[data-tab*="inv" i], [data-tab*="bag" i], ' +
                '[data-t="inv"], [data-t="bag"], [data-nav="bag"], [data-act="bag"], ' +
                '[onclick*="inv" i], [onclick*="bag" i], [onclick*="tui" i], ' +
                '[title*="Hành trang" i], [aria-label*="Hành trang" i]'
            );
            for (const attrEl of attrEls) {
                pushIfNewVisible(attrEl);
            }
            const btns = document.querySelectorAll('button, [role="button"], [role="tab"], a, .btn, [onclick], #u20bar > *, #tabs > *');
            for (const b of btns) {
                if (b.closest && b.closest('#chatLines, #u20lines, #logBox, #u20log, #chatBox')) continue;
                if (md && md.contains(b)) continue;
                if (!isVis(b) || isDisabledEl(b)) continue;
                const bt = noAccent(b.innerText || b.textContent || b.getAttribute('title') || b.getAttribute('aria-label') || '');
                const btClean = bt.replace(/\(\s*\d+\s*(?:\/\s*\d+)?\s*\)/g, '').replace(/\s+\d+(?:\/\d+)?$/, '').trim();
                if (btClean === 'hanh trang' || btClean === 'tui do' || btClean === 'tui' ||
                    (bt.includes('hanh trang') && bt.length <= 28) ||
                    (bt.includes('tui do') && bt.length <= 24)) {
                    pushIfNewVisible(b);
                }
            }
            const leafEls = document.querySelectorAll('div, span');
            for (const l of leafEls) {
                if (l.children && l.children.length > 3) continue;
                if (l.closest && l.closest('#chatLines, #u20lines, #logBox, #u20log, #chatBox')) continue;
                if (md && md.contains(l)) continue;
                if (!isVis(l) || isDisabledEl(l)) continue;
                const lt = noAccent(l.innerText || l.textContent || '');
                if (lt === 'hanh trang' || lt === 'tui do') {
                    pushIfNewVisible(l);
                }
            }
            return out;
        }
        function findBagButtonDirect() {
            const cands = collectVisibleBagTriggers();
            return cands.length > 0 ? cands[0] : null;
        }
        function findOverflowMoreButton() {
            const md = document.getElementById('modal');
            const moreIds = ['u20more', 'moreBtn', 'btnMore'];
            for (const id of moreIds) {
                const cand = document.getElementById(id);
                if (cand && (!md || !md.contains(cand)) && isVis(cand) && !isDisabledEl(cand)) return cand;
            }
            const all = document.querySelectorAll('button, [role="button"], a, .btn, div[onclick]');
            for (const b of all) {
                if (md && md.contains(b)) continue;
                if (b.closest && b.closest('#chatLines, #u20lines, #logBox, #u20log, #chatBox')) continue;
                if (!isVis(b) || isDisabledEl(b)) continue;
                const t = noAccent(b.innerText || b.textContent || '');
                if (t === 'xem them' || t === 'them' || t === 'menu') return b;
            }
            return null;
        }
        function closeOverflowMenuIfStillOpen(moreBtn) {
            if (!moreBtn || !moreBtn.isConnected) return;
            try {
                const pop = document.querySelector('#u20pop, .u20-pop, .u20-more, .more-menu, [data-more-pop]');
                if (pop && isVis(pop)) {
                    singleCleanClick(moreBtn);
                }
            } catch (e) {}
        }
        async function findBagButtonWithOverflow() {
            let btn = findBagButtonDirect();
            if (btn) return btn;
            const moreBtn = findOverflowMoreButton();
            if (moreBtn) {
                singleCleanClick(moreBtn);
                await sleep(180);
                btn = findBagButtonDirect();
            }
            return btn;
        }
        function getActivePanelTabBtn() {
            const tabsEl = document.getElementById('tabs');
            if (tabsEl) {
                const found = tabsEl.querySelector('.on, .active, [aria-selected="true"]');
                if (found) return found;
            }
            return document.querySelector('[role="tablist"] [aria-selected="true"], .tabs .on, .tabs .active');
        }
        async function openBagContainerHidden() {
            const gateReason = isAtLoginOrSelectScreen();
            if (gateReason) return { error: gateReason };

            const md = document.getElementById('modal');
            if (md && isModalOpen(md)) {
                if (isBagModalContentReady()) {
                    return { root: document.getElementById('mBody') || md, modalEl: md, mode: 'modal', openedByUs: false };
                }
                if (isAuthOrProtectedModalOpen()) {
                    return { error: 'Tab đang có bảng xác nhận hoặc đăng nhập' };
                }
                await closeModalCleanly();
                await sleep(120);
            }

            const alreadyPane = findVisibleBagTabPane();
            if (alreadyPane && alreadyPane.querySelector('#invTabs, #bagTabs, .bag-tabs, [data-bag], [data-inv], [data-iid], [data-slot], .bag-item, .inv-item, .item-card, .item')) {
                return { root: alreadyPane, mode: 'tab', openedByUs: false, prevTabBtn: null };
            }

            async function tryCandidateList(candidates, triedSet) {
                for (const cand of candidates) {
                    if (triedSet.has(cand)) continue;
                    triedSet.add(cand);
                    const prevTabBtn = getActivePanelTabBtn();
                    if (!singleCleanClick(cand)) continue;

                    const waitEnd = Date.now() + 1400;
                    while (Date.now() < waitEnd) {
                        if (md && isModalOpen(md) && !isAuthOrProtectedModalOpen()) {
                            const bodyEnd = Date.now() + 900;
                            while (Date.now() < bodyEnd) {
                                const mb = document.getElementById('mBody') || md;
                                if (mb && ((mb.textContent || '').trim().length > 0 || (mb.children && mb.children.length > 0))) {
                                    break;
                                }
                                await sleep(70);
                            }
                            await sleep(140);
                            return {
                                root: document.getElementById('mBody') || md,
                                modalEl: md,
                                mode: 'modal',
                                openedByUs: true
                            };
                        }
                        const pane = findVisibleBagTabPane();
                        if (pane) {
                            await sleep(140);
                            return {
                                root: pane,
                                mode: 'tab',
                                openedByUs: true,
                                prevTabBtn: prevTabBtn
                            };
                        }
                        await sleep(75);
                    }
                }
                return null;
            }

            const tried = new Set();
            let directCandidates = collectVisibleBagTriggers();
            let ctx = await tryCandidateList(directCandidates, tried);
            if (ctx) return ctx;

            const moreBtn = findOverflowMoreButton();
            if (moreBtn) {
                singleCleanClick(moreBtn);
                await sleep(180);
                const overflowCandidates = collectVisibleBagTriggers();
                ctx = await tryCandidateList(overflowCandidates, tried);
                closeOverflowMenuIfStillOpen(moreBtn);
                if (ctx) return ctx;
            }

            return { error: 'Không mở được Hành trang' };
        }
        async function openBagModalHidden() {
            const res = await openBagContainerHidden();
            return (res && res.root) ? res.root : null;
        }
        async function closeBagContainerHidden(bagCtx) {
            await closeModalCleanly();
            if (bagCtx && bagCtx.mode === 'tab' && bagCtx.openedByUs && bagCtx.prevTabBtn && bagCtx.prevTabBtn.isConnected && isVis(bagCtx.prevTabBtn)) {
                singleCleanClick(bagCtx.prevTabBtn);
                await sleep(100);
            }
        }
        function normalizeSubTabLabel(rawLabel) {
            return noAccent(rawLabel || '')
                .replace(/\(\s*\d+\s*(?:\/\s*\d+)?\s*\)/g, '')
                .replace(/\s+\d+(?:\/\d+)?$/, '')
                .replace(/\s+/g, ' ')
                .trim();
        }
        async function clickBagSubTabIfPresent(mb, namesList) {
            const root = mb || document.getElementById('modal') || document.getElementById('mBody') || findVisibleBagTabPane();
            if (!root) return false;
            const tabBtns = root.querySelectorAll('button, [role="tab"], [role="button"], a');
            for (const tb of tabBtns) {
                if (!isVis(tb) || isDisabledEl(tb)) continue;
                const t = normalizeSubTabLabel(tb.innerText || tb.textContent || '');
                if (namesList.indexOf(t) >= 0) {
                    if (!tb.classList.contains('active') && !tb.classList.contains('on') && tb.getAttribute('aria-selected') !== 'true') {
                        singleCleanClick(tb);
                        await sleep(220);
                    }
                    return true;
                }
            }
            return false;
        }
        async function ensureAllBagTabIfPresent(mb) {
            return await clickBagSubTabIfPresent(mb, ['tat ca', 'all']);
        }
    

            function emitExcessResult(ok, count, msg) {
                try {
                    if (window.AndroidBridge && window.AndroidBridge.onGameLog) {
                        window.AndroidBridge.onGameLog(tabIdx, msg);
                    }
                } catch (e) {}
                try {
                    if (window.AndroidBridge && window.AndroidBridge.onExcessSellResult) {
                        window.AndroidBridge.onExcessSellResult(tabIdx, actionToken || '', !!ok, count | 0, msg);
                    }
                } catch (e) {}
            }

            function findSellExcessBtn(root) {
                if (!root) return null;
                const btns = Array.from(root.querySelectorAll('button, [role="button"], a, input[type="button"], input[type="submit"], .btn, [onclick]'));
                for (const b of btns) {
                    if (b.closest && b.closest('#chatLines, #u20lines, #logBox, #u20log')) continue;
                    if (!isVis(b)) continue;
                    const t = noAccent(b.innerText || b.textContent || b.value || '');
                    if (t.includes('ban thua') || t.includes('ban do thua') || /ban\s*(do\s*)?thua/.test(t)) return b;
                }
                const leaves = Array.from(root.querySelectorAll('div, span'));
                for (const l of leaves) {
                    if (l.children && l.children.length > 2) continue;
                    if (l.closest && l.closest('#chatLines, #u20lines, #logBox, #u20log')) continue;
                    if (!isVis(l)) continue;
                    const t = noAccent(l.innerText || l.textContent || '');
                    if (t.includes('ban thua') || t.includes('ban do thua')) return l;
                }
                return null;
            }

            function isConfirmMatch(t) {
                if (!t || t.length > 34) return false;
                if (t.includes('ban thua') || t.includes('ban do thua') || t.includes('10 knb') ||
                    t === 'huy' || t === 'dong' || t === 'dong lai' || t === 'bo qua' || t === 'khong' || t === 'huy bo') return false;
                return t === 'ban' || t === 'ban het' || t === 'ban ngay' || t === 'ban tat ca' ||
                    t === 'xac nhan' || t === 'xac dinh' || t === 'dong y' || t === 'ok' ||
                    t === 'co' || t === 'tiep tuc' ||
                    /^ban(\s*\(?\d+\)?|\s+tat\s+ca|\s+het|\s+do)?$/.test(t);
            }

            function findSellConfirmBtn(excludeBtn, preExistingSet) {
                const sel = 'button, [role="button"], a, input[type="button"], input[type="submit"], .btn, [onclick], div, span';
                const overlayRoots = [
                    document.getElementById('cModal'),
                    document.getElementById('cfModal'),
                    document.getElementById('confirmModal'),
                    document.querySelector('.confirm'),
                    document.querySelector('[data-confirm]'),
                    document.querySelector('[role="dialog"]:not(#modal)'),
                    document.querySelector('.modal:not(#modal)')
                ];
                for (const r of overlayRoots) {
                    if (!r || !isVis(r)) continue;
                    const btns = Array.from(r.querySelectorAll(sel));
                    for (const b of btns) {
                        if (b === excludeBtn || isDisabledEl(b) || !isVis(b)) continue;
                        if ((b.tagName === 'DIV' || b.tagName === 'SPAN') && b.children && b.children.length > 2) continue;
                        const t = noAccent(b.innerText || b.textContent || b.value || '');
                        if (isConfirmMatch(t)) return b;
                    }
                }
                const modalRoots = [document.getElementById('mFoot'), document.getElementById('mBody'), document.getElementById('modal'), document.body];
                for (const r of modalRoots) {
                    if (!r || !isVis(r)) continue;
                    const btns = Array.from(r.querySelectorAll(sel));
                    for (const b of btns) {
                        if (b === excludeBtn || isDisabledEl(b) || !isVis(b)) continue;
                        if ((b.tagName === 'DIV' || b.tagName === 'SPAN') && b.children && b.children.length > 2) continue;
                        if (preExistingSet && preExistingSet.has(b) && !(b.closest && b.closest('#cModal, #cfModal, .confirm, [data-confirm]'))) continue;
                        const t = noAccent(b.innerText || b.textContent || b.value || '');
                        if (isConfirmMatch(t)) return b;
                    }
                }
                return null;
            }

            const origConfirm = window.confirm;
            await acquireModalLock(15000);
            stealthObj().enter();
            let bagCtx = null;
            try {
                try { window.confirm = function() { return true; }; } catch (e) {}

                bagCtx = await openBagContainerHidden();
                if (!bagCtx || !bagCtx.root) {
                    const reason = (bagCtx && bagCtx.error) ? bagCtx.error : 'Không mở được Hành trang';
                    emitExcessResult(false, 0, '⚠️ ' + reason);
                    return;
                }

                function currentBagSearchRoot() {
                    if (bagCtx.mode === 'modal') {
                        return document.getElementById('modal') || document.getElementById('mBody') || bagCtx.root;
                    }
                    return bagCtx.root;
                }

                let excessBtn = null;
                let triedSubTabs = false;
                const findEnd = Date.now() + 3400;
                while (Date.now() < findEnd) {
                    excessBtn = findSellExcessBtn(currentBagSearchRoot());
                    if (excessBtn) break;
                    if (!triedSubTabs && Date.now() > findEnd - 2400) {
                        triedSubTabs = true;
                        await ensureAllBagTabIfPresent(bagCtx.root) || await clickBagSubTabIfPresent(bagCtx.root, ['trang bi', 'do thua', 'vat pham']);
                    }
                    await sleep(110);
                }

                if (!excessBtn) {
                    emitExcessResult(false, 0, '🧹 Không tìm thấy nút Bán thừa trong Hành trang');
                    return;
                }

                const btnText = noAccent(excessBtn.innerText || excessBtn.textContent || excessBtn.value || '');
                const mCount = /(\d+)/.exec(btnText);
                const excessCount = mCount ? parseInt(mCount[1], 10) : -1;
                if (isDisabledEl(excessBtn) || excessCount === 0) {
                    emitExcessResult(true, 0, '🧹 Không có đồ thừa để bán');
                    return;
                }

                const preBtns = new Set(
                    Array.from(document.querySelectorAll('button, [role="button"], a, input[type="button"], input[type="submit"], .btn, [onclick], div, span'))
                        .filter(function(b) {
                            if ((b.tagName === 'DIV' || b.tagName === 'SPAN') && b.children && b.children.length > 2) return false;
                            return isVis(b);
                        })
                );

                if (!singleCleanClick(excessBtn)) {
                    emitExcessResult(false, 0, '⚠️ Không bấm được nút Bán thừa');
                    return;
                }

                let soldConfirmed = false;
                const waitEnd = Date.now() + 3200;
                while (Date.now() < waitEnd) {
                    await sleep(110);
                    const confirmBtn = findSellConfirmBtn(excessBtn, preBtns);
                    if (confirmBtn) {
                        singleCleanClick(confirmBtn);
                        const postEnd = Date.now() + 450;
                        while (Date.now() < postEnd) {
                            await sleep(70);
                            if (!isVis(confirmBtn)) break;
                        }
                        soldConfirmed = true;
                        break;
                    }
                    const btnAfter = findSellExcessBtn(currentBagSearchRoot());
                    if (!btnAfter || isDisabledEl(btnAfter)) {
                        soldConfirmed = true;
                        break;
                    }
                    const afterM = /(\d+)/.exec(noAccent(btnAfter.innerText || btnAfter.textContent || ''));
                    if (afterM) {
                        const afterCount = parseInt(afterM[1], 10);
                        if (afterCount === 0 || (excessCount > 0 && afterCount < excessCount)) {
                            soldConfirmed = true;
                            break;
                        }
                    }
                }

                if (soldConfirmed) {
                    const countShown = excessCount > 0 ? excessCount : 1;
                    emitExcessResult(true, countShown, '🧹 Đã bán ẩn ' + (excessCount > 0 ? excessCount + ' ' : '') + 'đồ thừa');
                } else {
                    emitExcessResult(false, 0, '⚠️ Đã bấm Bán thừa nhưng chưa thấy nút xác nhận Bán');
                }
            } catch (err) {
                emitExcessResult(false, 0, '⚠️ Lỗi bán đồ thừa: ' + (err && err.message ? err.message : 'không rõ'));
            } finally {
                try { window.confirm = origConfirm; } catch (e) {}
                await closeBagContainerHidden(bagCtx);
                stealthObj().leave();
                releaseModalLock();
            }
        })("");
        