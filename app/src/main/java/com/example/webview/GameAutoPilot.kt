package com.example.webview

import android.os.Handler
import android.os.Looper
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import org.json.JSONObject
import java.util.Calendar
import java.util.TimeZone

/**
 * Chuẩn thời gian làm mới hoạt động ngày mới của game theo giờ Việt Nam (GMT+7): 00:00:01,
 * và mốc ngày lịch 00:00:00 GMT+7 cho Mua Thẻ Giao Dịch ưu tiên đầu ngày.
 */
object VnResetSchedule {
    private const val VN_OFFSET_MS = 7L * 3600L * 1000L
    private const val RESET_OFFSET_MS = 1_000L // 00:00:01 GMT+7
    private const val ONE_DAY_MS = 86_400_000L

    fun vnCalendarDayId(epochMs: Long): String {
        val shifted = epochMs + VN_OFFSET_MS
        val cal = Calendar.getInstance(TimeZone.getTimeZone("UTC")).apply {
            timeInMillis = shifted
        }
        val year = cal.get(Calendar.YEAR)
        val month = cal.get(Calendar.MONTH) + 1
        val day = cal.get(Calendar.DAY_OF_MONTH)
        return "$year-$month-$day"
    }

    fun millisUntilMidnight000000(epochMs: Long): Long {
        val shifted = epochMs + VN_OFFSET_MS
        val mod = ((shifted % ONE_DAY_MS) + ONE_DAY_MS) % ONE_DAY_MS
        val remaining = ONE_DAY_MS - mod
        return if (remaining <= 0L) ONE_DAY_MS else remaining
    }

    fun vnGameDayId(epochMs: Long): String {
        val shifted = epochMs + VN_OFFSET_MS - RESET_OFFSET_MS
        val cal = Calendar.getInstance(TimeZone.getTimeZone("UTC")).apply {
            timeInMillis = shifted
        }
        val year = cal.get(Calendar.YEAR)
        val month = cal.get(Calendar.MONTH) + 1
        val day = cal.get(Calendar.DAY_OF_MONTH)
        return "$year-$month-$day"
    }

    fun millisUntilNextReset(epochMs: Long): Long {
        val shifted = epochMs + VN_OFFSET_MS - RESET_OFFSET_MS
        val mod = ((shifted % ONE_DAY_MS) + ONE_DAY_MS) % ONE_DAY_MS
        val remaining = ONE_DAY_MS - mod
        return if (remaining <= 0L) ONE_DAY_MS else remaining
    }
}

data class TowerMainSkill(
    val id: String,
    val sectKey: String,
    val sectLabel: String,
    val displayName: String,
    val combatStyle: String
)

data class TrainingMapOption(
    val name: String,
    val levelRange: String,
    val groupName: String
)

data class AutoConfig(
    val on: Boolean = false,
    val theGiaoDich: Boolean = false,
    val dt: Boolean = true,
    val ldtMua: Boolean = true,
    val k2k: Int = 0,
    val pd: Boolean = true,
    val st: Boolean = true,
    val stMinLv: Int = 0,
    val stMaxLv: Int = 0,
    val lbMua: Int = 0,
    val knbMua: Int = 0,
    val knbGiu: Int = 0,
    val qua: Boolean = true,
    val khan: Boolean = true,
    val ttl: Boolean = true,
    val ttlMua: Boolean = false,
    val tt2: Boolean = true,
    val tt2Mua: Boolean = false,
    val pb: Boolean = true,
    val afterDailyEnabled: Boolean = false,
    val afterDailyFarm: Boolean = false,
    val farmMap: String = "",
    val thap: Boolean = false,
    val thapAfterMode: String = THAP_MODE_NORMAL,
    val thapNeDon: Boolean = false,
    val thapNeDonStyle: String = ORBIT_AUTO,
    val thapMainSkill: String = "",
    val qht: Boolean = false,
    val qhtMua: Boolean = false,
    val bangLbdt: Boolean = false,
    val bangPd: Boolean = false,
    val bangCh: Boolean = false,
    val bangChKnb: Boolean = false,
    val idleCollapseSec: Int = IDLE_COLLAPSE_DEFAULT_SEC,
    val doiNguyenLieu: Set<String> = emptySet(),
    // --- Gui thu ve acc chinh ---
    val mailOn: Boolean = false,
    val mailTo: String = "",
    val mailHour: Int = 22,
    val mailKeepKnb: Int = 100,
    val mailKnb: Boolean = true,
    val mailAnBang: Boolean = true,
    val mailGoi: Boolean = true,
    val goiMo: Boolean = false,
    val hbMo: Boolean = true,
    val bossTuan: Boolean = true,
    val bossTuanNowAt: Long = 0L,
    val goiMoNowAt: Long = 0L,
    val mailDry: Boolean = true,
    val mailNowAt: Long = 0L,
    // --- To doi: OFF / LEADER (moi) / MEMBER (tu dong y) ---
    val partyRole: String = PARTY_OFF,
    val partyLeader: String = "",
    val partyInvite: String = "",
    // --- Che phoi + kham dong ---
    val craftOn: Boolean = false,
    val craftDry: Boolean = true,
    val craftMax: Int = 10,
    val craftLines: Int = 6,
    val craftCapStr: Int = 0,
    val craftCapAgi: Int = 0,
    val craftElems: String = "",
    val craftPrefs: String = "",
    // --- Vo Lam Hung Ba ---
    val main: String = "quest",
    val diemDanh: Boolean = true,
    val mocCap: Boolean = true,
    val linhKhi: Boolean = true,
    val ruongPd: Boolean = false,
    val moHongBao: Boolean = false,
    val hbBai: Int = -2,            // Hùng Bá: bãi Luyện Công (-2 giữ bãi game, -1 theo cấp, 0..21)
    val thapTu: Int = 0,
    val thapReset: Boolean = false,
    val thapResetMax: Int = 50,
    val thapResetTang: Int = 0,
    val chongKet: Boolean = true,
    val bossNoRide: Boolean = true,
    val hkBo: Boolean = true,
    val tuDangNhapLai: Boolean = true,
    val tatXoayChieu: Boolean = true,
    val pkAuto: Boolean = false,
    val pkBoQua: String = "Age",
    val pkChiYeu: Boolean = true,
    val hkMaxPhut: Int = 0,
    val csNhanh: Boolean = false,
    val csNhanhSauDt: Boolean = true,
    val gdAccChinh: String = "",            // (18/12) Gom tiền về acc chính: tên nhân vật acc chính (acc có đúng tên này = nhận, acc khác = clone gửi)
    val gdTuAcc: String = "",               // acc chính chỉ nhận của các tên này (cách nhau dấu phẩy)
    val gdGiu: Int = 0,                     // clone giữ lại (vạn)
    val gdGuiKnb: Boolean = false,
    val gdTuGui: Boolean = false,
    val gdNguong: Int = 100,
    val gdId: Long = 0L,                    // > 0 = lệnh "Gom ngay" (mỗi id chạy 1 lần)
    val csNhanhKieu: String = "pb",         // (18/12) CS nhanh kiểu: pb Phó bản | thap Leo Tháp (acc khoẻ)
    val csNhanhSau: String = "dt",          // CS nhanh xong → dt: Dã Tẩu | thap: chỉ Leo Tháp | main: chế độ chính
    val pbGiuLuot: Boolean = true,
    val csNhanhLv: Int = 80,
    val tuCongDiem: Boolean = true,
    val tnTuDat: Boolean = false,
    val tnDuDo: Boolean = true,
    val tnStr: Int = 0,
    val tnDex: Int = 0,
    val tnVit: Int = 0,
    val tnEng: Int = 0,
    val skTheoBang: Boolean = false,
    val uyThac: Boolean = false,
    val uyThacTu: Int = 23,
    val uyThacDen: Int = 7,
    val dtBoGold: Boolean = true,
    val dtGoldMax: Int = 10,
    val dtDoiLdt: Boolean = true,
    val dtVangTu: Int = 0,
    val dtLdtMoi: Boolean = false,
    val satThu: Boolean = false,
    val satThuCap: Int = 90,
    val satThuNgay: Int = 3,
    val satThuGiu: Int = 0,
    val ruongPdMin: Int = 300,
    val ldtSo: Int = 0,
    val tongSu: Boolean = true,
    val bossHk: Boolean = true,
    val luaTrai: Boolean = true,
    val bossTg: Boolean = true,
    val tongKim: Boolean = false,
    val uuTien: String = "tg,hk,lt",      // thứ tự ưu tiên khi trùng giờ: tg Boss Thế Giới, hk Boss Hoàng Kim, lt Lửa Trại
    val autoCs: Boolean = false,
    val pauseSec: Int = 90
) {
    fun toJson(): JSONObject {
        val o = JSONObject()
        o.put("on", on)
        o.put("theGiaoDich", theGiaoDich)
        o.put("dt", dt)
        o.put("ldtMua", ldtMua)
        o.put("k2k", k2k)
        o.put("pd", pd)
        o.put("st", st)
        o.put("stMinLv", stMinLv)
        o.put("stMaxLv", stMaxLv)
        o.put("lbMua", lbMua)
        o.put("knbMua", knbMua)
        o.put("knbGiu", knbGiu)
        o.put("qua", qua)
        o.put("khan", khan)
        o.put("ttl", ttl)
        o.put("ttlMua", ttlMua)
        o.put("tt2", tt2)
        o.put("tt2Mua", tt2Mua)
        o.put("pb", pb)
        o.put("afterDailyEnabled", afterDailyEnabled)
        o.put("afterDailyFarm", afterDailyFarm)
        o.put("farmMap", hbBai.coerceIn(-2, 21))
        o.put("thapTu", thapTu.coerceIn(0, 23))
        o.put("thapReset", thapReset)
        o.put("thapResetMax", thapResetMax.coerceIn(0, 200))
        o.put("thapResetTang", thapResetTang.coerceIn(0, 25000))
        o.put("chongKet", chongKet)
        o.put("bossNoRide", bossNoRide)
        o.put("hkBo", hkBo)
        o.put("tuDangNhapLai", tuDangNhapLai)
        o.put("tatXoayChieu", tatXoayChieu)
        o.put("pkAuto", pkAuto)
        o.put("pkBoQua", pkBoQua.trim())
        o.put("pkChiYeu", pkChiYeu)
        o.put("hkMaxPhut", hkMaxPhut.coerceIn(0, 25))
        o.put("csNhanh", csNhanh)
        o.put("csNhanhSauDt", csNhanhSauDt)
        o.put("csNhanhKieu", if (csNhanhKieu == "thap") "thap" else "pb")
        o.put("gdAccChinh", gdAccChinh.trim())
        o.put("gdTuAcc", gdTuAcc.trim())
        o.put("gdGiu", gdGiu.coerceAtLeast(0))
        o.put("gdGuiKnb", gdGuiKnb)
        o.put("gdTuGui", gdTuGui)
        o.put("gdNguong", gdNguong.coerceAtLeast(1))
        if (gdId > 0L) o.put("gdLenh", JSONObject().put("id", gdId))
        o.put("csNhanhSau", if (csNhanhSau == "thap" || csNhanhSau == "main") csNhanhSau else "dt")
        o.put("pbGiuLuot", pbGiuLuot)
        o.put("csNhanhLv", csNhanhLv.coerceIn(0, 300))
        o.put("tuCongDiem", tuCongDiem)
        o.put("tnTuDat", tnTuDat)
        o.put("tnDuDo", tnDuDo)
        o.put("tnStr", tnStr.coerceIn(0, 99999))
        o.put("tnDex", tnDex.coerceIn(0, 99999))
        o.put("tnVit", tnVit.coerceIn(0, 99999))
        o.put("tnEng", tnEng.coerceIn(0, 99999))
        o.put("skTheoBang", skTheoBang)
        o.put("thap", thap)
        o.put("thapAfterMode", normalizeThapAfterMode(thapAfterMode))
        o.put("thapNeDon", thapNeDon)
        o.put("thapNeDonStyle", normalizeOrbitStyle(thapNeDonStyle))
        o.put("thapMainSkill", normalizeMainSkillId(thapMainSkill))
        o.put("qht", qht)
        o.put("qhtMua", qhtMua)
        o.put("bangLbdt", bangLbdt)
        o.put("bangPd", bangPd)
        o.put("bangCh", bangCh)
        o.put("bangChKnb", bangChKnb)
        o.put("idleCollapseSec", normalizeIdleCollapseSec(idleCollapseSec))
        o.put("mailOn", mailOn)
        o.put("mailTo", mailTo.trim())
        o.put("mailHour", mailHour.coerceIn(0, 23))
        o.put("mailKeepKnb", mailKeepKnb.coerceAtLeast(0))
        o.put("mailKnb", mailKnb)
        o.put("mailAnBang", mailAnBang)
        o.put("mailGoi", mailGoi)
        o.put("goiMo", goiMo)
        o.put("hbMo", hbMo)
        o.put("bossTuan", bossTuan)
        o.put("bossTuanNowAt", bossTuanNowAt)
        o.put("goiMoNowAt", goiMoNowAt)
        o.put("mailDry", mailDry)
        o.put("mailNowAt", mailNowAt)
        o.put("partyRole", normalizePartyRole(partyRole))
        o.put("partyLeader", partyLeader.trim())
        o.put("partyInvite", partyInvite.trim())
        o.put("craftOn", craftOn)
        o.put("craftDry", craftDry)
        o.put("craftMax", craftMax.coerceIn(1, 100))
        o.put("craftLines", craftLines.coerceIn(1, 6))
        o.put("craftCapStr", craftCapStr.coerceAtLeast(0))
        o.put("craftCapAgi", craftCapAgi.coerceAtLeast(0))
        o.put("craftElems", craftElems)
        o.put("craftPrefs", craftPrefs)
        o.put("main", if (main == "farm" || main == "tower") main else "quest")
        o.put("diemDanh", diemDanh)
        o.put("mocCap", mocCap)
        o.put("linhKhi", linhKhi)
        o.put("ruongPd", ruongPd)
        o.put("moHongBao", moHongBao)
        o.put("uyThac", uyThac)
        o.put("uyThacTu", uyThacTu.coerceIn(0, 23))
        o.put("uyThacDen", uyThacDen.coerceIn(0, 23))
        o.put("dtBoGold", dtBoGold)
        o.put("dtGoldMax", dtGoldMax.coerceAtLeast(0))
        o.put("dtDoiLdt", dtDoiLdt)
        o.put("dtVangTu", dtVangTu.coerceAtLeast(0))
        o.put("dtLdtMoi", dtLdtMoi)
        o.put("satThu", satThu)
        o.put("satThuCap", satThuCap.coerceIn(20, 90))
        o.put("satThuNgay", satThuNgay.coerceAtLeast(0))
        o.put("satThuGiu", satThuGiu.coerceAtLeast(0))
        o.put("ruongPdMin", ruongPdMin.coerceAtLeast(0))
        o.put("ldtSo", ldtSo.coerceIn(0, 5))
        o.put("tongSu", tongSu)
        o.put("bossHk", bossHk)
        o.put("luaTrai", luaTrai)
        o.put("bossTg", bossTg)
        o.put("tongKim", tongKim)
        o.put("uuTien", normUuTien(uuTien))
        o.put("autoCs", autoCs)
        o.put("pauseSec", pauseSec.coerceIn(0, 600))

        val arr = org.json.JSONArray()
        doiNguyenLieu.forEach { arr.put(it) }
        o.put("doiNguyenLieu", arr)

        return o
    }

    fun resolvedOrbitCombatStyle(): String? {
        return when (normalizeOrbitStyle(thapNeDonStyle)) {
            ORBIT_MELEE -> ORBIT_MELEE
            ORBIT_RANGED -> ORBIT_RANGED
            else -> findMainSkill(thapMainSkill)?.combatStyle
        }
    }

    companion object {
        val CRAFT_TYPES: List<Pair<String, String>> = listOf(
            "vukhi" to "Vũ khí", "mu" to "Mũ", "ao" to "Áo",
            "giay" to "Giày", "baotay" to "Bao tay", "dailung" to "Đai lưng"
        )
        val CRAFT_ELEMS: List<Pair<String, String>> = listOf(
            "ANY" to "Mọi hệ", "Kim" to "Kim", "Moc" to "Mộc", "Thuy" to "Thủy", "Hoa" to "Hỏa", "Tho" to "Thổ"
        )
        val CRAFT_LINES: List<Pair<String, String>> = listOf(
            "noiLuc" to "Nội lực", "sinhLuc" to "Sinh lực", "theLuc" to "Thể lực",
            "phucHoi" to "Phục hồi sinh lực", "chuyenHoa" to "Chuyển hóa ST→nội lực",
            "khang" to "Kháng", "choang" to "TG choáng", "lamCham" to "Làm chậm",
            "doc" to "TG trúng độc", "thanPhap" to "Thân pháp",
            "tgPhucHoi" to "TG phục hồi", "tocDo" to "Tốc độ di chuyển",
            "tocDanh" to "Tốc độ đánh ngoại công", "satVatDiem" to "ST vật lý ngoại công (điểm)",
            "satVatPct" to "ST vật lý ngoại công (%)", "hutSinh" to "Hút sinh lực"
        )

        fun parseKv(raw: String): Map<String, String> {
            val m = LinkedHashMap<String, String>()
            raw.split(';').forEach { part ->
                val i = part.indexOf('=')
                if (i > 0) m[part.substring(0, i).trim()] = part.substring(i + 1).trim()
            }
            return m
        }
        fun buildKv(m: Map<String, String>): String =
            m.entries.filter { it.value.isNotBlank() }.joinToString(";") { it.key + "=" + it.value }

        const val PARTY_OFF = "OFF"
        const val PARTY_LEADER = "LEADER"
        const val PARTY_MEMBER = "MEMBER"

        fun normalizePartyRole(raw: String?): String = when (raw?.trim()?.uppercase()) {
            PARTY_LEADER -> PARTY_LEADER
            PARTY_MEMBER -> PARTY_MEMBER
            else -> PARTY_OFF
        }

        const val K2K_MAX = 100_000
        const val LB_MUA_MAX = 100
        const val KNB_MUA_MAX = 1000
        const val KNB_GIU_MAX = 10_000_000

        const val ORBIT_AUTO = "AUTO"
        const val ORBIT_MELEE = "MELEE"
        const val ORBIT_RANGED = "RANGED"

        const val THAP_MODE_ORBIT = "ORBIT"
        const val THAP_MODE_NORMAL = "NORMAL"

        const val IDLE_COLLAPSE_DEFAULT_SEC = 0   // user 07/12: bo tu dong dong bang game (gay loan man hinh)
        val IDLE_COLLAPSE_OPTIONS: List<Pair<Int, String>> = listOf(
            0 to "Tắt",
            30 to "30s",
            60 to "1p",
            120 to "2p",
            300 to "5p"
        )

        fun normalizeIdleCollapseSec(raw: Int): Int {
            return when (raw) {
                0, 30, 60, 120, 300 -> raw
                else -> IDLE_COLLAPSE_DEFAULT_SEC
            }
        }

        fun normalizeThapAfterMode(raw: String?): String {
            return when (raw?.trim()?.uppercase()) {
                THAP_MODE_ORBIT -> THAP_MODE_ORBIT
                else -> THAP_MODE_NORMAL
            }
        }

        val ALL_TRAINING_MAPS: List<TrainingMapOption> = listOf(
            TrainingMapOption("Mạc Bắc Thảo Nguyên", "Cấp 130–140", "Vi sơn đảo"),
            TrainingMapOption("Vi sơn đảo", "Cấp 130–140", "Vi sơn đảo")
        )

                fun normalizeAllowed130Map(raw: String?): String {
            val clean = java.text.Normalizer.normalize((raw ?: "").lowercase().trim(), java.text.Normalizer.Form.NFD)
                .replace(Regex("[\\p{InCombiningDiacriticalMarks}]"), "")
                .replace('đ', 'd')
            if (clean.contains("vi son") || clean.contains("son dao")) return "Vi sơn đảo"
            return "Mạc Bắc Thảo Nguyên"
        }

        fun vlmSwipeAndTapMapScript(targetMap: String): String {
            val safeTarget = targetMap.replace("'", "\\'")
            return """
                (function() {
                    function noAcc(s) {
                        return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').trim();
                    }
                    var want = noAcc('');
                    if (want.indexOf('Vi sơn đảo') >= 0) want = 'Vi sơn đảo';
                    else want = 'Mạc Bắc Thảo Nguyên';

                    function realTap(el) {
                        if (!el) return false;
                        try { el.scrollIntoView({block: 'center', inline: 'nearest'}); } catch (e) {}
                        var r = el.getBoundingClientRect();
                        var cx = r.left + r.width / 2;
                        var cy = r.top + r.height / 2;
                        ['pointerdown', 'mousedown', 'touchstart', 'pointerup', 'mouseup', 'touchend', 'click'].forEach(function(evName) {
                            try {
                                var ev = new MouseEvent(evName, {bubbles: true, cancelable: true, view: window, clientX: cx, clientY: cy});
                                el.dispatchEvent(ev);
                            } catch (e) {}
                        });
                        try { el.click(); } catch (e) {}
                        return true;
                    }

                    function scrollListDownStep() {
                        var nodes = Array.prototype.slice.call(document.querySelectorAll('div, li, button, span, a'));
                        var scrolled = false;
                        nodes.forEach(function(n) {
                            try {
                                if (n.scrollHeight > n.clientHeight + 24 && n.clientHeight > 60) {
                                    var before = n.scrollTop;
                                    n.scrollTop = n.scrollHeight;
                                    if (n.scrollTop > before) scrolled = true;
                                }
                            } catch (e) {}
                        });
                        try {
                            var winBefore = window.scrollY || window.pageYOffset || 0;
                            window.scrollTo(0, document.body.scrollHeight || 99999);
                            if ((window.scrollY || 0) > winBefore) scrolled = true;
                        } catch (e) {}
                        return scrolled;
                    }

                    function findMapCandidate() {
                        var all = Array.prototype.slice.call(document.querySelectorAll('div, li, button, span, a, p'));
                        var best = null;
                        var bestScore = -9999;
                        for (var i = 0; i < all.length; i++) {
                            var el = all[i];
                            var txt = (el.innerText || el.textContent || '').trim();
                            if (!txt || txt.length > 60) continue;
                            var norm = noAcc(txt);
                            if (norm.indexOf(want) < 0) continue;
                            var isGroupHeader = (txt.indexOf('+') >= 0 || txt.indexOf('-') >= 0 || /cap\s*\d+/i.test(norm));
                            if (isGroupHeader) continue;
                            var r = el.getBoundingClientRect();
                            if (r.width <= 0 || r.height <= 0) continue;
                            var score = 100 - txt.length + (el.tagName === 'BUTTON' || el.tagName === 'LI' ? 20 : 0);
                            if (score > bestScore) {
                                bestScore = score;
                                best = el;
                            }
                        }
                        return best;
                    }

                    for (var s = 0; s < 6; s++) {
                        var hit = findMapCandidate();
                        if (hit) {
                            realTap(hit);
                            return 'TAPPED:' + want;
                        }
                        scrollListDownStep();
                    }
                    scrollListDownStep();
                    var finalHit = findMapCandidate();
                    if (finalHit) {
                        realTap(finalHit);
                        return 'TAPPED_AFTER_SCROLL:' + want;
                    }
                    return 'NOT_FOUND:' + want;
                })();
            """.trimIndent()
        }

        val ALL_9X_SKILLS: List<TowerMainSkill> = listOf(
            // Thiếu Lâm
            TowerMainSkill("dat ma do giang", "thieu lam", "Thiếu Lâm", "Đạt Ma Độ Giang", ORBIT_MELEE),
            TowerMainSkill("hoanh tao thien quan", "thieu lam", "Thiếu Lâm", "Hoành Tảo Thiên Quân", ORBIT_MELEE),
            TowerMainSkill("vo tuong tram", "thieu lam", "Thiếu Lâm", "Vô Tướng Trảm", ORBIT_RANGED),
            // Thiên Nhẫn
            TowerMainSkill("van long kich", "thien nhan", "Thiên Nhẫn", "Vân Long Kích", ORBIT_MELEE),
            TowerMainSkill("thien ngoai luu tinh", "thien nhan", "Thiên Nhẫn", "Thiên Ngoại Lưu Tinh", ORBIT_RANGED),
            // Côn Lôn
            TowerMainSkill("ngao tuyet tieu phong", "con lon", "Côn Lôn", "Ngạo Tuyết Tiêu Phong", ORBIT_RANGED),
            TowerMainSkill("loi dong cuu thien", "con lon", "Côn Lôn", "Lôi Động Cửu Thiên", ORBIT_RANGED),
            // Nga Mi
            TowerMainSkill("tam nga te tuyet", "nga mi", "Nga Mi", "Tam Nga Tề Tuyết", ORBIT_RANGED),
            TowerMainSkill("phong suong toai anh", "nga mi", "Nga Mi", "Phong Sương Toái Ảnh", ORBIT_RANGED),
            // Đường Môn
            TowerMainSkill("bao vu le hoa", "duong mon", "Đường Môn", "Bạo Vũ Lê Hoa", ORBIT_RANGED),
            TowerMainSkill("nhiep hon nguyet anh", "duong mon", "Đường Môn", "Nhiếp Hồn Nguyệt Ảnh", ORBIT_RANGED),
            TowerMainSkill("cuu cung phi tinh", "duong mon", "Đường Môn", "Cửu Cung Phi Tinh", ORBIT_RANGED),
            // Cái Bang
            TowerMainSkill("phi long tai thien", "cai bang", "Cái Bang", "Phi Long Tại Thiên", ORBIT_RANGED),
            TowerMainSkill("thien ha vo cau", "cai bang", "Cái Bang", "Thiên Hạ Vô Cẩu", ORBIT_RANGED),
            // Võ Đang
            TowerMainSkill("thien dia vo cuc", "vo dang", "Võ Đang", "Thiên Địa Vô Cực", ORBIT_RANGED),
            TowerMainSkill("nhan kiem hop nhat", "vo dang", "Võ Đang", "Nhân Kiếm Hợp Nhất", ORBIT_MELEE),
            // Thuý Yên
            TowerMainSkill("bang tung vo anh", "thuy yen", "Thuý Yên", "Băng Tung Vô Ảnh", ORBIT_RANGED),
            TowerMainSkill("bang tam tien tu", "thuy yen", "Thuý Yên", "Băng Tâm Tiên Tử", ORBIT_RANGED),
            // Thiên Vương Bang
            TowerMainSkill("truy tinh truc nguyet", "thien vuong", "Thiên Vương Bang", "Truy Tinh Trục Nguyệt", ORBIT_MELEE),
            TowerMainSkill("truy phong quyet", "thien vuong", "Thiên Vương Bang", "Truy Phong Quyết", ORBIT_MELEE),
            TowerMainSkill("pha thien tram", "thien vuong", "Thiên Vương Bang", "Phá Thiên Trảm", ORBIT_MELEE),
            // Ngũ Độc
            TowerMainSkill("am phong thuc cot", "ngu doc", "Ngũ Độc", "Âm Phong Thực Cốt", ORBIT_RANGED),
            TowerMainSkill("huyen am tram", "ngu doc", "Ngũ Độc", "Huyền Âm Trảm", ORBIT_RANGED)
        )

        fun normalizeTextKey(raw: String?): String {
            if (raw.isNullOrBlank()) return ""
            val nfd = java.text.Normalizer.normalize(raw.lowercase().trim(), java.text.Normalizer.Form.NFD)
            return nfd.replace(Regex("[\\p{InCombiningDiacriticalMarks}]"), "")
                .replace('đ', 'd')
                .replace(Regex("\\s+"), " ")
                .trim()
        }

        fun normalizeSectKey(sectRaw: String?): String? {
            val n = normalizeTextKey(sectRaw)
            if (n.isEmpty() || n == "chua ro") return null
            return when {
                n.contains("thieu lam") -> "thieu lam"
                n.contains("thien vuong") -> "thien vuong"
                n.contains("thien nhan") -> "thien nhan"
                n.contains("con lon") -> "con lon"
                n.contains("nga mi") || n.contains("nga my") -> "nga mi"
                n.contains("duong mon") -> "duong mon"
                n.contains("cai bang") -> "cai bang"
                n.contains("vo dang") -> "vo dang"
                n.contains("thuy yen") -> "thuy yen"
                n.contains("ngu doc") -> "ngu doc"
                else -> null
            }
        }

        fun sectDisplayLabel(sectRaw: String?): String? {
            val key = normalizeSectKey(sectRaw) ?: return null
            return ALL_9X_SKILLS.firstOrNull { it.sectKey == key }?.sectLabel
        }

        fun skills9xForSect(sectRaw: String?): List<TowerMainSkill> {
            val key = normalizeSectKey(sectRaw) ?: return emptyList()
            return ALL_9X_SKILLS.filter { it.sectKey == key }
        }

        fun findMainSkill(rawSkill: String?): TowerMainSkill? {
            val cleaned = rawSkill?.replace(Regex("\\s*\\([^)]*\\)"), "")
            val n = normalizeTextKey(cleaned)
            if (n.isEmpty()) return null
            // Xác định hoàn toàn theo tên chiêu (không xác định theo vũ khí)
            return ALL_9X_SKILLS.firstOrNull { skill ->
                n == skill.id || normalizeTextKey(skill.displayName) == n
            } ?: ALL_9X_SKILLS.firstOrNull { skill ->
                n.contains(skill.id)
            }
        }

        fun normalizeMainSkillId(rawSkill: String?): String {
            return findMainSkill(rawSkill)?.id ?: ""
        }

        fun normalizeOrbitStyle(raw: String?): String {
            return when (raw?.trim()?.uppercase()) {
                ORBIT_MELEE -> ORBIT_MELEE
                ORBIT_RANGED -> ORBIT_RANGED
                else -> ORBIT_AUTO
            }
        }

        private val DEF = AutoConfig()

        fun fromJson(raw: String?): AutoConfig {
            if (raw.isNullOrBlank()) return DEF
            val o = try {
                JSONObject(raw)
            } catch (_: Exception) {
                return DEF
            }
            val arr = o.optJSONArray("doiNguyenLieu")
            val nguyenLieuSet = mutableSetOf<String>()
            if (arr != null) {
                for (i in 0 until arr.length()) {
                    arr.optString(i)?.let { if (it.isNotBlank()) nguyenLieuSet.add(it) }
                }
            }

            val parsedAfterFarm = o.optBoolean("afterDailyFarm", DEF.afterDailyFarm)
            val parsedThap = o.optBoolean("thap", DEF.thap) && !parsedAfterFarm
            val parsedThapNeDon = o.optBoolean("thapNeDon", DEF.thapNeDon)
            val parsedAfterEnabled = if (o.has("afterDailyEnabled")) {
                o.optBoolean("afterDailyEnabled", DEF.afterDailyEnabled)
            } else {
                parsedAfterFarm || parsedThap
            }

            return AutoConfig(
                on = o.optBoolean("on", DEF.on),
                theGiaoDich = o.optBoolean("theGiaoDich", DEF.theGiaoDich),
                dt = o.optBoolean("dt", DEF.dt),
                ldtMua = o.optBoolean("ldtMua", DEF.ldtMua),
                k2k = clamp(o.optInt("k2k", DEF.k2k), K2K_MAX),
                pd = o.optBoolean("pd", DEF.pd),
                st = o.optBoolean("st", DEF.st),
                stMinLv = clamp(o.optInt("stMinLv", DEF.stMinLv), 300),
                stMaxLv = clamp(o.optInt("stMaxLv", DEF.stMaxLv), 300),
                lbMua = clamp(o.optInt("lbMua", DEF.lbMua), LB_MUA_MAX),
                knbMua = clamp(o.optInt("knbMua", DEF.knbMua), KNB_MUA_MAX),
                knbGiu = clamp(o.optInt("knbGiu", DEF.knbGiu), KNB_GIU_MAX),
                qua = o.optBoolean("qua", DEF.qua),
                khan = o.optBoolean("khan", DEF.khan),
                ttl = o.optBoolean("ttl", DEF.ttl),
                ttlMua = o.optBoolean("ttlMua", DEF.ttlMua),
                tt2 = o.optBoolean("tt2", DEF.tt2),
                tt2Mua = o.optBoolean("tt2Mua", DEF.tt2Mua),
                pb = o.optBoolean("pb", DEF.pb),
                afterDailyEnabled = parsedAfterEnabled,
                afterDailyFarm = parsedAfterFarm,
                farmMap = normalizeAllowed130Map(o.optString("farmMap", "Mạc Bắc Thảo Nguyên")),
                thap = parsedThap,
                thapAfterMode = normalizeThapAfterMode(o.optString("thapAfterMode", DEF.thapAfterMode)),
                thapNeDon = parsedThapNeDon,
                thapNeDonStyle = normalizeOrbitStyle(o.optString("thapNeDonStyle", DEF.thapNeDonStyle)),
                thapMainSkill = normalizeMainSkillId(o.optString("thapMainSkill", DEF.thapMainSkill)),
                qht = o.optBoolean("qht", DEF.qht),
                qhtMua = o.optBoolean("qhtMua", DEF.qhtMua),
                bangLbdt = o.optBoolean("bangLbdt", DEF.bangLbdt),
                bangPd = o.optBoolean("bangPd", DEF.bangPd),
                bangCh = o.optBoolean("bangCh", DEF.bangCh),
                bangChKnb = o.optBoolean("bangChKnb", DEF.bangChKnb),
                idleCollapseSec = normalizeIdleCollapseSec(o.optInt("idleCollapseSec", DEF.idleCollapseSec)),
                doiNguyenLieu = nguyenLieuSet,
                mailOn = o.optBoolean("mailOn", DEF.mailOn),
                mailTo = o.optString("mailTo", DEF.mailTo).trim(),
                mailHour = o.optInt("mailHour", DEF.mailHour).coerceIn(0, 23),
                mailKeepKnb = o.optInt("mailKeepKnb", DEF.mailKeepKnb).coerceAtLeast(0),
                mailKnb = o.optBoolean("mailKnb", DEF.mailKnb),
                mailAnBang = o.optBoolean("mailAnBang", DEF.mailAnBang),
                mailGoi = o.optBoolean("mailGoi", DEF.mailGoi),
                goiMo = o.optBoolean("goiMo", DEF.goiMo),
                hbMo = o.optBoolean("hbMo", DEF.hbMo),
                bossTuan = o.optBoolean("bossTuan", DEF.bossTuan),
                bossTuanNowAt = o.optLong("bossTuanNowAt", 0L),
                goiMoNowAt = o.optLong("goiMoNowAt", 0L),
                mailDry = o.optBoolean("mailDry", DEF.mailDry),
                mailNowAt = o.optLong("mailNowAt", 0L),
                partyRole = normalizePartyRole(o.optString("partyRole", DEF.partyRole)),
                partyLeader = o.optString("partyLeader", DEF.partyLeader).trim(),
                partyInvite = o.optString("partyInvite", DEF.partyInvite).trim(),
                craftOn = o.optBoolean("craftOn", DEF.craftOn),
                craftDry = o.optBoolean("craftDry", DEF.craftDry),
                craftMax = o.optInt("craftMax", DEF.craftMax).coerceIn(1, 100),
                craftLines = o.optInt("craftLines", DEF.craftLines).coerceIn(1, 6),
                craftCapStr = o.optInt("craftCapStr", DEF.craftCapStr).coerceAtLeast(0),
                craftCapAgi = o.optInt("craftCapAgi", DEF.craftCapAgi).coerceAtLeast(0),
                craftElems = o.optString("craftElems", DEF.craftElems),
                craftPrefs = o.optString("craftPrefs", DEF.craftPrefs),
                main = o.optString("main", DEF.main).let { if (it == "farm" || it == "tower") it else "quest" },
                diemDanh = o.optBoolean("diemDanh", DEF.diemDanh),
                mocCap = o.optBoolean("mocCap", DEF.mocCap),
                linhKhi = o.optBoolean("linhKhi", DEF.linhKhi),
                ruongPd = o.optBoolean("ruongPd", DEF.ruongPd),
                moHongBao = o.optBoolean("moHongBao", DEF.moHongBao),
                hbBai = o.optInt("farmMap", DEF.hbBai).coerceIn(-2, 21),
                thapTu = o.optInt("thapTu", DEF.thapTu).coerceIn(0, 23),
                thapReset = o.optBoolean("thapReset", DEF.thapReset),
                thapResetMax = o.optInt("thapResetMax", DEF.thapResetMax).coerceIn(0, 200),
                thapResetTang = o.optInt("thapResetTang", DEF.thapResetTang).coerceIn(0, 25000),
                chongKet = o.optBoolean("chongKet", DEF.chongKet),
                bossNoRide = o.optBoolean("bossNoRide", DEF.bossNoRide),
                hkBo = o.optBoolean("hkBo", DEF.hkBo),
                tuDangNhapLai = o.optBoolean("tuDangNhapLai", DEF.tuDangNhapLai),
                tatXoayChieu = o.optBoolean("tatXoayChieu", DEF.tatXoayChieu),
                pkAuto = o.optBoolean("pkAuto", DEF.pkAuto),
                pkBoQua = o.optString("pkBoQua", DEF.pkBoQua).trim(),
                pkChiYeu = o.optBoolean("pkChiYeu", DEF.pkChiYeu),
                hkMaxPhut = o.optInt("hkMaxPhut", DEF.hkMaxPhut).coerceIn(0, 25),
                csNhanh = o.optBoolean("csNhanh", DEF.csNhanh),
                csNhanhSauDt = o.optBoolean("csNhanhSauDt", DEF.csNhanhSauDt),
                csNhanhKieu = o.optString("csNhanhKieu", DEF.csNhanhKieu).let { if (it == "thap") "thap" else "pb" },
                gdAccChinh = o.optString("gdAccChinh", "").trim(),
                gdTuAcc = o.optString("gdTuAcc", "").trim(),
                gdGiu = o.optInt("gdGiu", 0).coerceAtLeast(0),
                gdGuiKnb = o.optBoolean("gdGuiKnb", false),
                gdTuGui = o.optBoolean("gdTuGui", false),
                gdNguong = o.optInt("gdNguong", 100).coerceAtLeast(1),
                gdId = o.optJSONObject("gdLenh")?.optLong("id", 0L) ?: 0L,
                csNhanhSau = o.optString("csNhanhSau", if (o.optBoolean("csNhanhSauDt", DEF.csNhanhSauDt)) "dt" else "main").let { if (it == "thap" || it == "main") it else "dt" },
                pbGiuLuot = o.optBoolean("pbGiuLuot", DEF.pbGiuLuot),
                csNhanhLv = o.optInt("csNhanhLv", DEF.csNhanhLv).coerceIn(0, 300),
                tuCongDiem = o.optBoolean("tuCongDiem", DEF.tuCongDiem),
                tnTuDat = o.optBoolean("tnTuDat", DEF.tnTuDat),
                tnDuDo = o.optBoolean("tnDuDo", DEF.tnDuDo),
                tnStr = o.optInt("tnStr", 0).coerceIn(0, 99999),
                tnDex = o.optInt("tnDex", 0).coerceIn(0, 99999),
                tnVit = o.optInt("tnVit", 0).coerceIn(0, 99999),
                tnEng = o.optInt("tnEng", 0).coerceIn(0, 99999),
                skTheoBang = o.optBoolean("skTheoBang", DEF.skTheoBang),
                uyThac = o.optBoolean("uyThac", DEF.uyThac),
                uyThacTu = o.optInt("uyThacTu", DEF.uyThacTu).coerceIn(0, 23),
                uyThacDen = o.optInt("uyThacDen", DEF.uyThacDen).coerceIn(0, 23),
                dtBoGold = o.optBoolean("dtBoGold", DEF.dtBoGold),
                dtGoldMax = o.optInt("dtGoldMax", DEF.dtGoldMax).coerceAtLeast(0),
                dtDoiLdt = o.optBoolean("dtDoiLdt", DEF.dtDoiLdt),
                dtVangTu = o.optInt("dtVangTu", DEF.dtVangTu).coerceAtLeast(0),
                dtLdtMoi = o.optBoolean("dtLdtMoi", DEF.dtLdtMoi),
                satThu = o.optBoolean("satThu", DEF.satThu),
                satThuCap = o.optInt("satThuCap", DEF.satThuCap).coerceIn(20, 90),
                satThuNgay = o.optInt("satThuNgay", DEF.satThuNgay).coerceAtLeast(0),
                satThuGiu = o.optInt("satThuGiu", DEF.satThuGiu).coerceAtLeast(0),
                ruongPdMin = o.optInt("ruongPdMin", DEF.ruongPdMin).coerceAtLeast(0),
                ldtSo = o.optInt("ldtSo", DEF.ldtSo).coerceIn(0, 5),
                tongSu = o.optBoolean("tongSu", DEF.tongSu),
                bossHk = o.optBoolean("bossHk", DEF.bossHk),
                luaTrai = o.optBoolean("luaTrai", DEF.luaTrai),
                bossTg = o.optBoolean("bossTg", DEF.bossTg),
                tongKim = o.optBoolean("tongKim", DEF.tongKim),
                uuTien = normUuTien(o.optString("uuTien", DEF.uuTien)),
                autoCs = o.optBoolean("autoCs", DEF.autoCs),
                pauseSec = o.optInt("pauseSec", DEF.pauseSec).coerceIn(0, 600)
            )
        }

        private fun clamp(v: Int, max: Int): Int = if (v < 0) 0 else if (v > max) max else v
    }
}

class GameAutoPilot(
    private val scope: CoroutineScope,
    private val tabCount: () -> Int,
    initialConfigJsonForTab: (Int) -> String?,
    private val webViewAt: (Int) -> KeepAliveWebView?,
    private val isTabActive: (Int) -> Boolean,
    private val isSystemRunning: () -> Boolean
) {
    companion object {
        private const val TICK_MS = 25_000L
        private const val FULL_EVERY = 5L
        private const val SWEEP_7M_MS = 7L * 60L * 1000L
        val SCRIPT_VER: String by lazy {
            (GameAutoPilot::class.java.classLoader?.getResourceAsStream("vlhb/ver.txt")?.bufferedReader()?.use { it.readText().trim() }) ?: "vlhb"
        }
        const val KNB_NGAY_MAX = 1000
        const val EV_DHB_MAX = 1
        const val EV_HB_MAX = 3
    }

    private val mainHandler by lazy { Handler(Looper.getMainLooper()) }

    private val cfgs: Array<AutoConfig> = Array(com.example.model.TabLimits.SLOT_COUNT) { i ->
        AutoConfig.fromJson(initialConfigJsonForTab(i))
    }

    private val installedUrl = arrayOfNulls<String>(com.example.model.TabLimits.SLOT_COUNT)

    @Volatile
    private var lastVnGameDay: String = VnResetSchedule.vnGameDayId(System.currentTimeMillis())

    @Volatile
    private var lastVnCalendarDay: String = VnResetSchedule.vnCalendarDayId(System.currentTimeMillis())

    private var ticks = 0L
    private var job: Job? = null
    private var midnightResetJob: Job? = null
    private var midnightTradeCardJob: Job? = null
    private var periodicKnbSweepJob: Job? = null
    private var periodic7MinSweepJob: Job? = null

    fun isEnabled(tabIndex: Int): Boolean = cfgs.getOrNull(tabIndex)?.on == true

    fun isAnyEnabled(): Boolean = cfgs.any { it.on }

    fun currentConfig(tabIndex: Int): AutoConfig = cfgs.getOrNull(tabIndex) ?: AutoConfig()

    fun start() {
        if (job?.isActive != true) {
            job = scope.launch {
                while (true) {
                    try {
                        val now = System.currentTimeMillis()
                        val currentCalendarDay = VnResetSchedule.vnCalendarDayId(now)
                        if (currentCalendarDay != lastVnCalendarDay) {
                            lastVnCalendarDay = currentCalendarDay
                            triggerMidnight000000OnTabs()
                        }
                        val currentVnDay = VnResetSchedule.vnGameDayId(now)
                        if (currentVnDay != lastVnGameDay) {
                            lastVnGameDay = currentVnDay
                            triggerNewVnDayOnTabs()
                        } else {
                            tick()
                        }
                    } catch (ce: CancellationException) {
                        throw ce
                    } catch (_: Throwable) {
                    }
                    delay(TICK_MS)
                }
            }
        }
        startMidnightTradeCardScheduler()
        startMidnightResetScheduler()
        startPeriodic10MinKnbSweep()
        startPeriodic7MinSweep()
    }

    private fun startPeriodic7MinSweep() {
        if (periodic7MinSweepJob?.isActive == true) return
        periodic7MinSweepJob = scope.launch {
            while (true) {
                delay(SWEEP_7M_MS)
                try {
                    if (isSystemRunning() && isAnyEnabled()) {
                        trigger7MinSweepOnAllTabs()
                    }
                } catch (ce: CancellationException) {
                    throw ce
                } catch (_: Throwable) {
                }
            }
        }
    }

    fun trigger7MinSweepOnAllTabs() {
        mainHandler.post {
            val total = tabCount().coerceAtMost(installedUrl.size)
            var delayIdx = 0
            for (i in 0 until total) {
                if (!isTabActive(i)) continue
                val tabCfg = cfgs[i]
                if (!tabCfg.on) continue
                val offsetMs = 300L * delayIdx
                delayIdx++
                mainHandler.postDelayed({
                    if (!isTabActive(i)) return@postDelayed
                    val wv = webViewAt(i) ?: return@postDelayed
                    val url = wv.url ?: return@postDelayed
                    if (url == "about:blank") return@postDelayed
                    val cfgJson = cfgs[i].toJson().toString()
                    if (installedUrl[i] != url) {
                        installedUrl[i] = url
                        runCatching {
                            wv.evaluateJavascript(
                                buildAutoScript(i, cfgJson, wv.lastTouchTimeMs, immediate = true),
                                null
                            )
                        }
                    }
                    runCatching {
                        wv.evaluateJavascript(
                            "(function(){try{var a=window.__vlmAuto;if(a&&a.onSweep7Min)a.onSweep7Min(" + cfgJson + ");else if(a&&a.tick)a.tick();}catch(e){}})();",
                            null
                        )
                    }
                }, offsetMs)
            }
        }
    }

    private fun startPeriodic10MinKnbSweep() {
        if (periodicKnbSweepJob?.isActive == true) return
        periodicKnbSweepJob = scope.launch {
            while (true) {
                delay(10L * 60L * 1000L) // Quét đồng bộ 10 phút / lần
                try {
                    if (isSystemRunning() && isAnyEnabled()) {
                        triggerKnbSyncWaveOnAllTabs()
                    }
                } catch (ce: CancellationException) {
                    throw ce
                } catch (_: Throwable) {
                }
            }
        }
    }

    fun triggerKnbSyncWaveOnAllTabs() {
        mainHandler.post {
            val total = tabCount().coerceAtMost(installedUrl.size)
            var delayIdx = 0
            for (i in 0 until total) {
                if (!isTabActive(i)) continue
                val tabCfg = cfgs[i]
                if (!tabCfg.on || tabCfg.knbMua <= 0) continue
                val offsetMs = 350L * delayIdx
                delayIdx++
                mainHandler.postDelayed({
                    if (!isTabActive(i)) return@postDelayed
                    val wv = webViewAt(i) ?: return@postDelayed
                    val url = wv.url ?: return@postDelayed
                    if (url == "about:blank") return@postDelayed
                    val cfgJson = cfgs[i].toJson().toString()
                    if (installedUrl[i] != url) {
                        installedUrl[i] = url
                        runCatching {
                            wv.evaluateJavascript(
                                buildAutoScript(i, cfgJson, wv.lastTouchTimeMs, immediate = true),
                                null
                            )
                        }
                    }
                    runCatching {
                        wv.evaluateJavascript(
                            "(function(){try{var a=window.__vlmAuto;if(a&&a.syncKnbNow)a.syncKnbNow();}catch(e){}})();",
                            null
                        )
                    }
                }, offsetMs)
            }
        }
    }

    private fun startMidnightTradeCardScheduler() {
        if (midnightTradeCardJob?.isActive == true) return
        midnightTradeCardJob = scope.launch {
            while (true) {
                try {
                    val waitMs = VnResetSchedule.millisUntilMidnight000000(System.currentTimeMillis()) + 80L
                    delay(waitMs)
                    val newCalDay = VnResetSchedule.vnCalendarDayId(System.currentTimeMillis())
                    if (newCalDay != lastVnCalendarDay) {
                        lastVnCalendarDay = newCalDay
                        triggerMidnight000000OnTabs()
                    }
                } catch (ce: CancellationException) {
                    throw ce
                } catch (_: Throwable) {
                    delay(5_000L)
                }
            }
        }
    }

    private fun startMidnightResetScheduler() {
        if (midnightResetJob?.isActive == true) return
        midnightResetJob = scope.launch {
            while (true) {
                try {
                    val waitMs = VnResetSchedule.millisUntilNextReset(System.currentTimeMillis()) + 150L
                    delay(waitMs)
                    val newDay = VnResetSchedule.vnGameDayId(System.currentTimeMillis())
                    if (newDay != lastVnGameDay) {
                        lastVnGameDay = newDay
                        triggerNewVnDayOnTabs()
                    }
                } catch (ce: CancellationException) {
                    throw ce
                } catch (_: Throwable) {
                    delay(5_000L)
                }
            }
        }
    }

    private fun triggerMidnight000000OnTabs() {
        mainHandler.post {
            for (i in 0 until tabCount().coerceAtMost(installedUrl.size)) {
                if (!isTabActive(i)) continue
                val tabCfg = cfgs[i]
                val wv = webViewAt(i) ?: continue
                val url = wv.url ?: continue
                if (url == "about:blank") continue
                val cfgJson = tabCfg.toJson().toString()
                if (installedUrl[i] != url) {
                    installedUrl[i] = url
                    runCatching {
                        wv.evaluateJavascript(
                            buildAutoScript(i, cfgJson, wv.lastTouchTimeMs, immediate = tabCfg.on),
                            null
                        )
                    }
                }
                if (tabCfg.on && tabCfg.theGiaoDich && isSystemRunning()) {
                    runCatching { wv.evaluateJavascript(buildMidnight000000Script(cfgJson), null) }
                }
            }
        }
    }

    private fun triggerNewVnDayOnTabs() {
        mainHandler.post {
            for (i in 0 until tabCount().coerceAtMost(installedUrl.size)) {
                if (!isTabActive(i)) continue
                val tabCfg = cfgs[i]
                val wv = webViewAt(i) ?: continue
                val url = wv.url ?: continue
                if (url == "about:blank") continue
                val cfgJson = tabCfg.toJson().toString()
                if (installedUrl[i] != url) {
                    installedUrl[i] = url
                    runCatching {
                        wv.evaluateJavascript(
                            buildAutoScript(i, cfgJson, wv.lastTouchTimeMs, immediate = tabCfg.on),
                            null
                        )
                    }
                }
                if (tabCfg.on && isSystemRunning()) {
                    runCatching { wv.evaluateJavascript(buildNewVnDayScript(cfgJson), null) }
                }
            }
        }
    }

    fun shutdown() {
        job?.cancel()
        job = null
        midnightResetJob?.cancel()
        midnightResetJob = null
        midnightTradeCardJob?.cancel()
        midnightTradeCardJob = null
        periodicKnbSweepJob?.cancel()
        periodicKnbSweepJob = null
        periodic7MinSweepJob?.cancel()
        periodic7MinSweepJob = null
    }

    fun saveConfigOnly(tabIndex: Int, json: String?) {
        if (tabIndex !in cfgs.indices) return
        val wasOn = cfgs[tabIndex].on
        val updated = AutoConfig.fromJson(json)
        cfgs[tabIndex] = updated
        // Chi dong bo xuong WebView neu tab dang bat tu dong san (hoac vua bi tat);
        // khi tab dang bat -> bam Luu la quet va trien khai ngay lap tuc.
        if (!wasOn && !updated.on) return
        if (updated.on && (job == null || job?.isActive != true || midnightResetJob?.isActive != true || midnightTradeCardJob?.isActive != true)) {
            start()
        }
        val cfgJson = updated.toJson().toString()
        mainHandler.post {
            runCatching {
                injectTab(
                    i = tabIndex,
                    forceFull = updated.on,
                    cfgJson = cfgJson,
                    immediate = updated.on,
                    pushEvenIfOff = true
                )
            }
        }
    }
    fun updateConfig(tabIndex: Int, json: String?, immediate: Boolean = true) {
        if (tabIndex !in cfgs.indices) return
        val updated = AutoConfig.fromJson(json)
        cfgs[tabIndex] = updated
        installedUrl[tabIndex] = null
        if (job == null || job?.isActive != true || midnightResetJob?.isActive != true || midnightTradeCardJob?.isActive != true) start()
        val cfgJson = updated.toJson().toString()
        mainHandler.post {
            runCatching {
                injectTab(
                    i = tabIndex,
                    forceFull = true,
                    cfgJson = cfgJson,
                    immediate = immediate && updated.on,
                    pushEvenIfOff = true
                )
            }
        }
    }

    fun resetDailyCounters(tabIndex: Int? = null) {
        mainHandler.post {
            val range = if (tabIndex != null && tabIndex in 0 until tabCount().coerceAtMost(installedUrl.size)) {
                tabIndex..tabIndex
            } else {
                0 until tabCount().coerceAtMost(installedUrl.size)
            }
            for (i in range) {
                val wv = webViewAt(i) ?: continue
                if (!isTabActive(i)) continue
                if (wv.url == null || wv.url == "about:blank") continue
                runCatching { wv.evaluateJavascript(buildResetScript(), null) }
            }
        }
    }

    fun onTabRestarted(tabIndex: Int) {
        if (tabIndex in installedUrl.indices) installedUrl[tabIndex] = null
    }

    fun onTabEnteredGame(tabIndex: Int) {
        if (tabIndex !in cfgs.indices || tabIndex >= tabCount()) return
        val tabCfg = cfgs[tabIndex]
        if (!tabCfg.on || !isSystemRunning()) return
        installedUrl[tabIndex] = null
        mainHandler.postDelayed({
            if (!isTabActive(tabIndex) || !cfgs[tabIndex].on || !isSystemRunning()) return@postDelayed
            injectTab(
                i = tabIndex,
                forceFull = true,
                cfgJson = cfgs[tabIndex].toJson().toString(),
                immediate = true,
                pushEvenIfOff = false
            )
            val wv = webViewAt(tabIndex) ?: return@postDelayed
            runCatching {
                wv.evaluateJavascript(
                    "(function(){try{var a=window.__vlmAuto;if(a&&a.onEnteredGame)a.onEnteredGame();}catch(e){}})();",
                    null
                )
            }
        }, 1_500L)
    }

    fun onTabRemoved(tabIndex: Int) {
        if (tabIndex in installedUrl.indices) installedUrl[tabIndex] = null
    }

    private fun tick() {
        if (!isSystemRunning()) return
        if (!isAnyEnabled()) return

        ticks++
        val forceFull = ticks % FULL_EVERY == 0L

        mainHandler.post { injectAll(forceFull, immediate = false) }
    }

    private fun injectAll(forceFull: Boolean, immediate: Boolean) {
        var delayIdx = 0
        for (i in 0 until tabCount().coerceAtMost(installedUrl.size)) {
            val tabCfg = cfgs[i]
            if (!tabCfg.on) continue
            val offsetMs = if (immediate) 0L else 120L * delayIdx
            delayIdx++
            if (offsetMs == 0L) {
                injectTab(
                    i = i,
                    forceFull = forceFull,
                    cfgJson = tabCfg.toJson().toString(),
                    immediate = immediate,
                    pushEvenIfOff = false
                )
            } else {
                val tabIdx = i
                mainHandler.postDelayed({
                    if (!isSystemRunning()) return@postDelayed
                    val curCfg = cfgs.getOrNull(tabIdx) ?: return@postDelayed
                    if (!curCfg.on) return@postDelayed
                    injectTab(
                        i = tabIdx,
                        forceFull = forceFull,
                        cfgJson = curCfg.toJson().toString(),
                        immediate = false,
                        pushEvenIfOff = false
                    )
                }, offsetMs)
            }
        }
    }
    private fun injectTab(
        i: Int,
        forceFull: Boolean,
        cfgJson: String,
        immediate: Boolean,
        pushEvenIfOff: Boolean
    ) {
        if (i !in installedUrl.indices || i >= tabCount()) return
        if (!isTabActive(i)) {
            installedUrl[i] = null
            return
        }
        val tabCfg = cfgs[i]
        if (!tabCfg.on && !pushEvenIfOff) return

        val wv = webViewAt(i) ?: return
        val url = wv.url ?: return
        if (url == "about:blank") return

        if (tabCfg.on) {
            runCatching {
                wv.onResume()
                wv.resumeTimers()
            }
        }
        val needFull = forceFull || installedUrl[i] != url
        val script = if (needFull) {
            installedUrl[i] = url
            buildAutoScript(i, cfgJson, if (immediate) 0L else wv.lastTouchTimeMs, immediate)
        } else {
            buildPushScript(cfgJson, if (immediate) 0L else wv.lastTouchTimeMs, immediate)
        }
        runCatching { wv.evaluateJavascript(script, null) }
    }

    private fun buildPushScript(cfgJson: String, touchMs: Long, immediate: Boolean): String {
        return "(function(){try{var a=window.__vlmAuto;if(a&&a.ver==='" + SCRIPT_VER +
            "'){a.setCfg(" + cfgJson + "," + touchMs + "," + immediate + ");" +
            (if (immediate) "if(a.orbitTick)try{a.orbitTick();}catch(_eo){}" else "") +
            "if(a.tick)a.tick();}}catch(e){}})();"
    }
    private fun buildMidnight000000Script(cfgJson: String): String {
        return "(function(){try{var a=window.__vlmAuto;if(a&&a.onMidnight000000)a.onMidnight000000(" + cfgJson + ");}catch(e){}})();"
    }

    private fun buildNewVnDayScript(cfgJson: String): String {
        return "(function(){try{var a=window.__vlmAuto;if(a&&a.onNewVnDay)a.onNewVnDay(" + cfgJson + ");}catch(e){}})();"
    }

    private fun buildResetScript(): String {
        return "(function(){try{var a=window.__vlmAuto;if(a&&a.resetDay)a.resetDay();}catch(e){}})();"
    }

    internal fun buildAutoScript(tabIndex: Int, cfgJson: String, touchMs: Long, immediate: Boolean): String {
        return BOOTSTRAP_JS
            .replace("__TAB__", tabIndex.toString())
            .replace("__CFG__", cfgJson)
            .replace("__TOUCH__", touchMs.toString())
            .replace("__IMMEDIATE__", if (immediate) "true" else "false")
            .replace("__VER__", SCRIPT_VER)
    }

    private val BOOTSTRAP_JS: String by lazy {
        (GameAutoPilot::class.java.classLoader?.getResourceAsStream("vlhb/bootstrap.js")
            ?.bufferedReader(Charsets.UTF_8)?.use { it.readText() }) ?: "(function(){})();"
    }
}

        fun vlmForceTapElement(targetMap: String): String {
            val safeTarget = targetMap.replace("'", "\\'")
            return """
                (function() {
                    function norm(s) {
                        return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/\s+/g, ' ').trim();
                    }
                    var want = norm('$safeTarget');
                    if (want.indexOf('vi son dao') >= 0) want = 'vi son dao';
                    else want = 'mac bac thao nguyen';

                    function hitPoint(x, y, el) {
                        var opts = {bubbles: true, cancelable: true, view: window, clientX: x, clientY: y, screenX: x, screenY: y, button: 0, buttons: 1};
                        try {
                            if (window.PointerEvent) {
                                el.dispatchEvent(new PointerEvent('pointerdown', Object.assign({}, opts, {pointerId: 1, pointerType: 'touch', isPrimary: true})));
                                el.dispatchEvent(new PointerEvent('pointerup', Object.assign({}, opts, {pointerId: 1, pointerType: 'touch', isPrimary: true, buttons: 0})));
                            }
                        } catch (e) {}
                        ['mousedown', 'mouseup', 'click'].forEach(function(t) {
                            try { el.dispatchEvent(new MouseEvent(t, opts)); } catch (e) {}
                        });
                        try { el.click(); } catch (e) {}
                    }

                    var candidates = Array.prototype.slice.call(document.querySelectorAll('button, div, span, a, p, li'));
                    var picked = null;
                    var bestScore = -999999;
                    for (var i = 0; i < candidates.length; i++) {
                        var el = candidates[i];
                        var raw = (el.innerText || el.textContent || '').replace(/\s+/g, ' ').trim();
                        if (!raw || raw.length > 36) continue;
                        var n = norm(raw);
                        if (n !== want && n.indexOf(want) < 0) continue;
                        if (/cap\s*\d+/i.test(n) || raw.indexOf('·') >= 0 || raw.indexOf('+') >= 0 || raw.indexOf('-') >= 0) continue;
                        var r = el.getBoundingClientRect();
                        if (r.width < 20 || r.height < 14) continue;
                        var score = (n === want ? 300 : 100) - raw.length + (r.top > window.innerHeight * 0.5 ? 200 : 0);
                        if (score > bestScore) {
                            bestScore = score;
                            picked = el;
                        }
                    }

                    if (picked) {
                        var rect = picked.getBoundingClientRect();
                        hitPoint(rect.left + rect.width / 2, rect.top + rect.height / 2, picked);
                        return 'TAPPED:' + want;
                    }

                    for (var j = 0; j < candidates.length; j++) {
                        var topEl = candidates[j];
                        var rTop = topEl.getBoundingClientRect();
                        var nTop = norm(topEl.innerText || topEl.textContent || '');
                        if (rTop.top < window.innerHeight * 0.25 && rTop.left > window.innerWidth * 0.55 && rTop.width >= 24 && (nTop.indexOf('mac bac') >= 0 || nTop.indexOf('vi son dao') >= 0 || nTop.indexOf('thao nguyen') >= 0)) {
                            hitPoint(rTop.left + rTop.width / 2, rTop.top + rTop.height / 2, topEl);
                            return 'OPENED_PANEL:' + want;
                        }
                    }
                    return 'NO_TARGET:' + want;
                })();
            """.trimIndent()
        }

/** Thứ tự ưu tiên Boss TG / Boss HK / Lửa Trại: đủ 3 mục, không trùng (mục thiếu thêm vào cuối theo thứ tự mặc định). */
fun normUuTien(v: String?): String {
    val out = mutableListOf<String>()
    (v ?: "").split(",").map { it.trim() }.forEach { if ((it == "tg" || it == "hk" || it == "lt") && it !in out) out.add(it) }
    listOf("tg", "hk", "lt").forEach { if (it !in out) out.add(it) }
    return out.joinToString(",")
}
