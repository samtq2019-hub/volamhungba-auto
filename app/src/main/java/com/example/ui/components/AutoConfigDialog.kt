package com.example.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowDropDown
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CheckboxDefaults
import androidx.compose.material3.DropdownMenu
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalConfiguration
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Dialog
import com.example.webview.AutoConfig
private fun normalize130MapName(raw: String?): String {
    val norm = java.text.Normalizer.normalize((raw ?: "").lowercase().trim(), java.text.Normalizer.Form.NFD)
        .replace(Regex("\\p{InCombiningDiacriticalMarks}+"), "")
        .replace('đ', 'd')
    return if (norm.contains("vi son") || norm.contains("son dao")) "Vi sơn đảo" else "Mạc Bắc Thảo Nguyên"
}



@Composable
fun AutoConfigDialog(
    tabIndex: Int,
    tabCount: Int,
    configs: List<AutoConfig>,
    characterName: String = "",
    characterSects: List<String> = emptyList(),
    onSelectTab: (Int) -> Unit,
    onToggleAuto: (Int, Boolean, AutoConfig) -> Unit = { _, _, _ -> },
    onSave: (Int, AutoConfig) -> Unit,
    onSaveAll: (AutoConfig) -> Unit = {},
    onResetCounters: (Int) -> Unit,
    onDismiss: () -> Unit
) {
    val currentConfig = configs.getOrElse(tabIndex) { AutoConfig() }
    var draft by remember(tabIndex) { mutableStateOf(currentConfig) }
    val currentSectRaw = characterSects.getOrElse(tabIndex) { "" }

    var k2kText by remember(tabIndex) { mutableStateOf(currentConfig.k2k.toString()) }
    var lbMuaText by remember(tabIndex) { mutableStateOf(currentConfig.lbMua.toString()) }
    var stMinLvText by remember(tabIndex) { mutableStateOf(currentConfig.stMinLv.toString()) }
    var stMaxLvText by remember(tabIndex) { mutableStateOf(currentConfig.stMaxLv.toString()) }
    var knbMuaText by remember(tabIndex) { mutableStateOf(currentConfig.knbMua.toString()) }
    var knbGiuText by remember(tabIndex) { mutableStateOf(currentConfig.knbGiu.toString()) }
    var mailHourText by remember(tabIndex) { mutableStateOf(currentConfig.mailHour.toString()) }
    var mailKeepText by remember(tabIndex) { mutableStateOf(currentConfig.mailKeepKnb.toString()) }
    var craftMaxText by remember(tabIndex) { mutableStateOf(currentConfig.craftMax.toString()) }
    var craftLinesText by remember(tabIndex) { mutableStateOf(currentConfig.craftLines.toString()) }
    var craftCapStrText by remember(tabIndex) { mutableStateOf(currentConfig.craftCapStr.toString()) }
    var craftCapAgiText by remember(tabIndex) { mutableStateOf(currentConfig.craftCapAgi.toString()) }
    var ldtSoText by remember(tabIndex) { mutableStateOf(currentConfig.ldtSo.toString()) }
    var ruongPdMinText by remember(tabIndex) { mutableStateOf(currentConfig.ruongPdMin.toString()) }
    var pauseSecText by remember(tabIndex) { mutableStateOf(currentConfig.pauseSec.toString()) }
    var uyThacTuText by remember(tabIndex) { mutableStateOf(currentConfig.uyThacTu.toString()) }
    var thapTuText by remember(tabIndex) { mutableStateOf(currentConfig.thapTu.toString()) }
    var thapResetMaxText by remember(tabIndex) { mutableStateOf(currentConfig.thapResetMax.toString()) }
    var thapResetTangText by remember(tabIndex) { mutableStateOf(currentConfig.thapResetTang.toString()) }
    var hkMaxText by remember(tabIndex) { mutableStateOf(currentConfig.hkMaxPhut.toString()) }
    var csnLvText by remember(tabIndex) { mutableStateOf(currentConfig.csNhanhLv.toString()) }
    var tnStrText by remember(tabIndex) { mutableStateOf(currentConfig.tnStr.toString()) }
    var tnDexText by remember(tabIndex) { mutableStateOf(currentConfig.tnDex.toString()) }
    var tnVitText by remember(tabIndex) { mutableStateOf(currentConfig.tnVit.toString()) }
    var tnEngText by remember(tabIndex) { mutableStateOf(currentConfig.tnEng.toString()) }
    var baiOpen by remember(tabIndex) { mutableStateOf(false) }
    var uyThacDenText by remember(tabIndex) { mutableStateOf(currentConfig.uyThacDen.toString()) }
    var dtGoldMaxText by remember(tabIndex) { mutableStateOf(currentConfig.dtGoldMax.toString()) }
    var dtVangTuText by remember(tabIndex) { mutableStateOf(currentConfig.dtVangTu.toString()) }
    var satCapText by remember(tabIndex) { mutableStateOf(currentConfig.satThuCap.toString()) }
    var satNgayText by remember(tabIndex) { mutableStateOf(currentConfig.satThuNgay.toString()) }
    var satGiuText by remember(tabIndex) { mutableStateOf(currentConfig.satThuGiu.toString()) }
    var statusNotice by remember(tabIndex) { mutableStateOf<String?>(null) }

    LaunchedEffect(tabIndex, currentConfig.on) {
        if (draft.on != currentConfig.on) {
            draft = draft.copy(on = currentConfig.on)
        }
    }

    fun buildDraftConfig(): AutoConfig = draft.copy(
        k2k = parseClamped(k2kText, AutoConfig.K2K_MAX),
        lbMua = parseClamped(lbMuaText, AutoConfig.LB_MUA_MAX),
        stMinLv = parseClamped(stMinLvText, 300),
        stMaxLv = parseClamped(stMaxLvText, 300),
        knbMua = parseClamped(knbMuaText, AutoConfig.KNB_MUA_MAX),
        knbGiu = parseClamped(knbGiuText, AutoConfig.KNB_GIU_MAX),
        mailHour = parseClamped(mailHourText, 23),
        mailKeepKnb = parseClamped(mailKeepText, AutoConfig.KNB_GIU_MAX),
        craftMax = parseClamped(craftMaxText, 100).coerceAtLeast(1),
        craftLines = parseClamped(craftLinesText, 6).coerceAtLeast(1),
        craftCapStr = parseClamped(craftCapStrText, 100_000),
        craftCapAgi = parseClamped(craftCapAgiText, 100_000),
        ldtSo = parseClamped(ldtSoText, 5),
        ruongPdMin = parseClamped(ruongPdMinText, 1_000_000),
        pauseSec = parseClamped(pauseSecText, 600),
        uyThacTu = parseClamped(uyThacTuText, 23),
        thapTu = parseClamped(thapTuText, 23),
        thapResetMax = parseClamped(thapResetMaxText, 200),
        thapResetTang = parseClamped(thapResetTangText, 25000),
        hkMaxPhut = parseClamped(hkMaxText, 25),
        csNhanhLv = parseClamped(csnLvText, 300),
        tnStr = parseClamped(tnStrText, 99999),
        tnDex = parseClamped(tnDexText, 99999),
        tnVit = parseClamped(tnVitText, 99999),
        tnEng = parseClamped(tnEngText, 99999),
        uyThacDen = parseClamped(uyThacDenText, 23),
        dtGoldMax = parseClamped(dtGoldMaxText, 100_000),
        dtVangTu = parseClamped(dtVangTuText, 100_000),
        satThuCap = parseClamped(satCapText, 90).coerceAtLeast(20),
        satThuNgay = parseClamped(satNgayText, 1000),
        satThuGiu = parseClamped(satGiuText, 100_000)
    )

    Dialog(onDismissRequest = onDismiss) {
        ApplyTranslucentDialogWindow(0.28f)
        Surface(
            modifier = Modifier
                .fillMaxWidth()
                .testTag("auto_config_dialog"),
            shape = RoundedCornerShape(12.dp),
            color = Color(0xDB0F1022),
            border = BorderStroke(1.dp, Color(0xFFE6C67A)),
            shadowElevation = 0.dp
        ) {
            Column(
                modifier = Modifier
                    .jxGlassReflection(1.1f)
                    .padding(14.dp)
            ) {
                val charSuffix = if (characterName.isNotBlank() && !characterName.startsWith("Tab ")) {
                    " · $characterName"
                } else {
                    ""
                }
                Text(
                    text = "🤖 TỰ ĐỘNG — TAB ${tabIndex + 1}$charSuffix",
                    color = Color(0xFFF6E2A6),
                    fontSize = 13.sp,
                    fontWeight = FontWeight.Bold
                )
                Text(
                    text = "Mỗi tab lưu cấu hình riêng và chạy độc lập.",
                    color = Color(0xFF94A3B8),
                    fontSize = 9.5.sp,
                    modifier = Modifier.padding(top = 2.dp)
                )

                Spacer(modifier = Modifier.height(8.dp))

                Column(
                    modifier = Modifier
                        .weight(1f, fill = false)
                        .heightIn(max = minOf(380.dp, (LocalConfiguration.current.screenHeightDp * 0.56f).dp))
                        .verticalScroll(rememberScrollState())
                ) {
                    if (tabCount > 1) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .horizontalScroll(rememberScrollState()),
                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                        ) {
                            for (i in 0 until tabCount) {
                                val isSelected = i == tabIndex
                                val isTabOn = if (isSelected) draft.on else (configs.getOrNull(i)?.on == true)
                                val chipShape = RoundedCornerShape(6.dp)
                                Row(
                                    modifier = Modifier
                                        .clip(chipShape)
                                        .background(if (isSelected) Color(0xFF1D4ED8) else Color(0xB80B0C19))
                                        .border(
                                            1.dp,
                                            if (isSelected) Color(0xFFE6C67A) else Color(0xFF334155),
                                            chipShape
                                        )
                                        .clickable { onSelectTab(i) }
                                        .padding(horizontal = 10.dp, vertical = 6.dp)
                                        .testTag("auto_tab_chip_$i"),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(5.dp)
                                ) {
                                    Box(
                                        modifier = Modifier
                                            .size(7.dp)
                                            .clip(CircleShape)
                                            .background(if (isTabOn) Color(0xFF10B981) else Color(0xFF475569))
                                    )
                                    Text(
                                        text = "Tab ${i + 1}",
                                        color = if (isSelected) Color.White else Color(0xFFCBD5E1),
                                        fontSize = 10.sp,
                                        fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium
                                    )
                                }
                            }
                        }
                        Spacer(modifier = Modifier.height(8.dp))
                    }

                    Surface(
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("auto_master_switch"),
                        shape = RoundedCornerShape(6.dp),
                        color = if (draft.on) Color(0xFF064E3B) else Color(0xB80B0C19),
                        border = BorderStroke(
                            1.dp,
                            if (draft.on) Color(0xFF10B981) else Color(0xFF334155)
                        )
                    ) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 10.dp, vertical = 6.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween
                        ) {
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    text = "Bật tự động cho Tab ${tabIndex + 1}",
                                    color = Color.White,
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.Bold
                                )
                                Text(
                                    text = if (draft.on) {
                                        "🟢 Đang chạy tự động cho Tab ${tabIndex + 1}"
                                    } else {
                                        "⚪ Đang tắt — gạt công tắc để auto app bắt đầu hoạt động"
                                    },
                                    color = if (draft.on) Color(0xFF6EE7B7) else Color(0xFF94A3B8),
                                    fontSize = 9.sp
                                )
                            }
                            Switch(
                                checked = draft.on,
                                onCheckedChange = { enabled ->
                                    val updated = buildDraftConfig().copy(on = enabled)
                                    draft = updated
                                    statusNotice = if (enabled) {
                                        "🟢 Đã bật tự động cho Tab ${tabIndex + 1}"
                                    } else {
                                        "⚪ Đã tắt tự động cho Tab ${tabIndex + 1}"
                                    }
                                    onToggleAuto(tabIndex, enabled, updated)
                                },
                                colors = SwitchDefaults.colors(
                                    checkedThumbColor = Color.White,
                                    checkedTrackColor = Color(0xFF10B981),
                                    uncheckedThumbColor = Color(0xFF94A3B8),
                                    uncheckedTrackColor = Color(0xC715172D)
                                )
                            )
                        }
                    }

                    Spacer(modifier = Modifier.height(8.dp))
                    HbSection("Chế độ chính (khi rảnh)") {
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
                            listOf("quest" to "📜 Nhiệm Vụ", "farm" to "🔥 Luyện Công", "tower" to "🗼 Leo Tháp").forEach { (k, lb) ->
                                CraftChip(text = lb, selected = draft.main == k, tag = "hb_main_$k") { draft = draft.copy(main = k) }
                            }
                        }
                        Text("Đánh quái, thuốc, mặc/bán/sửa đồ, cộng điểm, Dã Tẩu: dùng bảng Trợ Thủ của game.", color = Color(0xFF94A3B8), fontSize = 9.sp, modifier = Modifier.padding(top = 4.dp))
                        Box(modifier = Modifier.padding(top = 6.dp)) {
                            val baiLabel = when (draft.hbBai) { -2 -> "Giữ bãi đang chọn trong game"; -1 -> "Theo cấp (bãi tốt nhất)"; else -> HB_ZONES.getOrElse(draft.hbBai) { "Bãi ${draft.hbBai}" } }
                            Text("🗺 Bãi Luyện Công: $baiLabel ▾", color = Color(0xFF6EE7B7), fontSize = 11.sp, modifier = Modifier.clickable { baiOpen = true }.padding(vertical = 4.dp).testTag("hb_bai"))
                            DropdownMenu(expanded = baiOpen, onDismissRequest = { baiOpen = false }, modifier = Modifier.background(Color(0xF00B0C19)).heightIn(max = 320.dp)) {
                                (listOf(-2 to "Giữ bãi đang chọn trong game", -1 to "Theo cấp (bãi tốt nhất)") + HB_ZONES.mapIndexed { i, n -> i to n }).forEach { (k, n) ->
                                    DropdownMenuItem(text = { Text(if (draft.hbBai == k) "✓ $n" else n, color = if (draft.hbBai == k) Color(0xFF6EE7B7) else Color.White, fontSize = 11.sp) }, onClick = { baiOpen = false; draft = draft.copy(hbBai = k) })
                                }
                            }
                        }
                        Text("Xong Lửa Trại / Boss / Phó bản… auto đưa nhân vật về đúng bãi này. Bãi chưa đủ cấp thì tạm ở bãi tốt nhất.", color = Color(0xFF94A3B8), fontSize = 9.sp)
                        AutoNumberRow("Luyện công tới giờ rồi Leo Tháp (0 = tắt)", thapTuText, "giờ", 23, "hb_thapTu") { thapTuText = it }
                        AutoCheckRow("🗼 Reset Tháp về tầng 1 trước khi leo (1 lần/ngày, leo lại nhận lại thưởng tầng boss)", draft.thapReset, "hb_thapReset") { draft = draft.copy(thapReset = it) }
                        if (draft.thapReset) AutoNumberRow("Leo tới tầng này thì Reset (0 = Reset ngay trước khi leo)", thapResetTangText, "tầng", 25000, "hb_thapResetTang") { thapResetTangText = it }
                        if (draft.thapReset) AutoNumberRow("Chỉ Reset khi phí không quá (tới tầng 500: 50 vạn; 501–999: 100; 1000–1999: 150; từ 2000: 200)", thapResetMaxText, "vạn", 200, "hb_thapResetMax") { thapResetMaxText = it }
                        AutoCheckRow("🧲 Chống kẹt: Luyện Công / Nhiệm Vụ đứng im 15–20 giây, bản đồ không có quái → về Ba Lăng rồi quay lại bãi / chế độ cũ, vẫn kẹt thì tải lại trang; auto treo quá 2 phút thì tự chạy lại", draft.chongKet, "hb_chongKet") { draft = draft.copy(chongKet = it) }
                        AutoCheckRow("🐎 Tắt Tự lên ngựa khi đánh Boss (đỡ lên/xuống ngựa liên tục, trễ chiêu)", draft.bossNoRide, "hb_bossNoRide") { draft = draft.copy(bossNoRide = it) }
                        AutoCheckRow("⏱ Tự bỏ Boss HK khi đánh không kịp hạ trước khi boss biến mất (25 phút)", draft.hkBo, "hb_hkBo") { draft = draft.copy(hkBo = it) }
                        AutoCheckRow("🔁 Tự đăng nhập lại khi bị ngắt kết nối (chờ 1 phút)", draft.tuDangNhapLai, "hb_tuDangNhapLai") { draft = draft.copy(tuDangNhapLai = it) }
                        AutoCheckRow("🔄 Luôn tắt \"Xoay chiêu\" của Trợ Thủ", draft.tatXoayChieu, "hb_tatXoayChieu") { draft = draft.copy(tatXoayChieu = it) }
                        AutoCheckRow("💀 Tự PK (Đồ Sát) người chơi cùng bản đồ khi luyện công / Nhiệm Vụ (cần cấp 80 hoặc đã CS; tăng điểm PK)", draft.pkAuto, "hb_pkAuto") { draft = draft.copy(pkAuto = it) }
                        if (draft.pkAuto) {
                            AutoTextRow("Không PK người có tên bắt đầu bằng (cách nhau dấu phẩy)", draft.pkBoQua, "VD: Age", "hb_pkBoQua") { draft = draft.copy(pkBoQua = it) }
                            AutoCheckRow("🛡 Chỉ PK người yếu hơn (CS thấp hơn, cùng CS thì cấp không cao hơn)", draft.pkChiYeu, "hb_pkChiYeu") { draft = draft.copy(pkChiYeu = it) }
                        }
                        AutoNumberRow("Đánh Boss HK tối đa (0 = không giới hạn)", hkMaxText, "phút", 25, "hb_hkMax") { hkMaxText = it }
                    }
                    HbSection("Theo giờ – ưu tiên cao nhất") {
                        AutoCheckRow("🌍 Boss Thế Giới – mỗi 30 phút (phút 00 và 30), ở tối đa 20 phút", draft.bossTg, "hb_bossTg") { draft = draft.copy(bossTg = it) }
                        AutoCheckRow("👑 Boss Hoàng Kim – 4 tướng luân phiên mỗi 30 phút, mỗi tướng 25 phút, giờ tính riêng từng acc; tự dịch chuyển tới đánh", draft.bossHk, "hb_bossHk") { draft = draft.copy(bossHk = it) }
                        AutoCheckRow("🔥 Lửa Trại – 00, 03 … 21 giờ, kéo dài 30 phút, ở Quảng Trường Ba Lăng Huyện", draft.luaTrai, "hb_luaTrai") { draft = draft.copy(luaTrai = it) }
                        AutoCheckRow("⚔ Tống Kim (cấp 100+) – 00, 02 … 22 giờ, 3 phút chuẩn bị + 15 phút khai chiến, 5 lượt/ngày; đi trước boss, ở tới hết trận", draft.tongKim, "hb_tongKim") { draft = draft.copy(tongKim = it) }
                        Text("Thứ tự ưu tiên khi trùng giờ (ô 1 đi trước; chọn món đang ở ô khác thì 2 ô đổi chỗ; Tống Kim luôn đi trước cả 3):", color = Color(0xFFE6C67A), fontSize = 10.sp, modifier = Modifier.padding(top = 4.dp))
                        HbPrioRow(draft.uuTien) { draft = draft.copy(uuTien = it) }
                        Text("Tới giờ: Phó bản, CS nhanh, Leo Tháp, Nhiệm Vụ bỏ ngay (không mất lượt), về Luyện Công rồi đi. Sát Thủ, Boss tuần, Tông Sư đã trừ lượt nên đánh nốt rồi mới đi.", color = Color(0xFF94A3B8), fontSize = 9.sp)
                    }
                    HbSection("📜 Dã Tẩu – bỏ nhiệm vụ nộp nhiều tiền vạn") {
                        AutoCheckRow("Tự đổi nhiệm vụ \"Nộp … lượng\" đắt (đổi ngay khi giao, giữ chuỗi, không Hủy)", draft.dtBoGold, "hb_dtBoGold") { draft = draft.copy(dtBoGold = it) }
                        AutoNumberRow("Đổi khi phải nộp hơn", dtGoldMaxText, "vạn", 100_000, "hb_dtGoldMax") { dtGoldMaxText = it }
                        AutoNumberRow("Dùng 10 vạn để đổi khi nhiệm vụ đòi hơn (0 = không bao giờ)", dtVangTuText, "vạn", 100_000, "hb_dtVangTu") { dtVangTuText = it }
                        AutoCheckRow("Đổi bằng 1 Lệnh Bài Dã Tẩu (hết lệnh mà không được dùng tiền vạn thì để nguyên nhiệm vụ, không hủy)", draft.dtDoiLdt, "hb_dtDoiLdt") { draft = draft.copy(dtDoiLdt = it) }
                        AutoCheckRow("Gặp nhiệm vụ cần tiền vạn là đổi bằng 1 Lệnh Bài (kể cả nhiệm vụ rẻ, hết lệnh thì như trên)", draft.dtLdtMoi, "hb_dtLdtMoi") { draft = draft.copy(dtLdtMoi = it) }
                    }
                    HbSection("🗡 Sát Thủ – gọi bằng Lệnh Bài Sát Thủ, hạ trong 150 giây") {
                        AutoCheckRow("Tự gọi Sát Thủ (lúc rảnh, không có boss / Lửa Trại / phó bản)", draft.satThu, "hb_satThu") { draft = draft.copy(satThu = it) }
                        AutoNumberRow("Cấp Sát Thủ (20–90; trốn thoát 2 lần thì hạ 1 bậc trong ngày)", satCapText, "cấp", 90, "hb_satThuCap") { satCapText = it }
                        AutoNumberRow("Số lệnh dùng mỗi ngày (0 = dùng tới khi còn số giữ lại)", satNgayText, "lệnh", 1000, "hb_satThuNgay") { satNgayText = it }
                        AutoNumberRow("Luôn giữ lại", satGiuText, "lệnh", 100_000, "hb_satThuGiu") { satGiuText = it }
                    }
                    HbSection("Hằng ngày") {
                        AutoCheckRow("Nhận Điểm danh", draft.diemDanh, "hb_diemDanh") { draft = draft.copy(diemDanh = it) }
                        AutoCheckRow("Nhận quà Mốc cấp", draft.mocCap, "hb_mocCap") { draft = draft.copy(mocCap = it) }
                        AutoCheckRow("Nhận Linh khí (+kinh nghiệm 8 giờ)", draft.linhKhi, "hb_linhKhi") { draft = draft.copy(linhKhi = it) }
                        AutoCheckRow("Phó bản (đi hết lượt)", draft.pb, "hb_pb") { draft = draft.copy(pb = it) }
                        AutoCheckRow("Tông Sư (đánh hết lượt miễn phí)", draft.tongSu, "hb_tongSu") { draft = draft.copy(tongSu = it) }
                        AutoCheckRow("Boss tuần (3 lượt/tuần + nhận rương tuần)", draft.bossTuan, "hb_bossTuan") { draft = draft.copy(bossTuan = it) }
                    }
                    HbSection("Tốn KNB / điểm") {
                        AutoNumberRow("Mua Lệnh Bài Dã Tẩu mỗi ngày (100 KNB/cái, 0 = tắt)", ldtSoText, "cái", 5, "hb_ldtSo") { ldtSoText = it }
                        AutoNumberRow("Luôn giữ lại ít nhất", knbGiuText, "KNB", AutoConfig.KNB_GIU_MAX, "hb_knbGiu") { knbGiuText = it }
                        AutoCheckRow("Tự nhận Phúc Duyên – mở hết rương Phúc Duyên (nên bật acc chính, tắt acc phụ)", draft.ruongPd, "hb_ruongPd") { draft = draft.copy(ruongPd = it) }
                        AutoNumberRow("… khi Điểm Phúc Duyên từ", ruongPdMinText, "điểm", 1_000_000, "hb_ruongPdMin") { ruongPdMinText = it }
                        AutoCheckRow("Tự mở Hồng Bao (Tiểu → vàng, Đại → KNB; nên bật acc chính, tắt acc phụ)", draft.moHongBao, "hb_moHongBao") { draft = draft.copy(moHongBao = it) }
                    }
                    HbSection("🌙 Ủy Thác (tối đa 12 giờ/ngày: 80% kinh nghiệm + bạc + mảnh HKMP)") {
                        AutoCheckRow("Tự Ủy Thác theo giờ – hết giờ tự vào lại game nhận thưởng", draft.uyThac, "hb_uyThac") { draft = draft.copy(uyThac = it) }
                        AutoNumberRow("Bắt đầu lúc", uyThacTuText, "giờ", 23, "hb_uyThacTu") { uyThacTuText = it }
                        AutoNumberRow("Kết thúc lúc", uyThacDenText, "giờ", 23, "hb_uyThacDen") { uyThacDenText = it }
                    }
                    HbSection("👥 Tổ đội (tối đa 4 người, +10% kinh nghiệm mỗi người thêm)") {
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
                            listOf(AutoConfig.PARTY_OFF to "Tắt", AutoConfig.PARTY_LEADER to "Chủ tổ đội (tự mời)", AutoConfig.PARTY_MEMBER to "Thành viên (tự đồng ý)").forEach { (k, lb) ->
                                CraftChip(text = lb, selected = draft.partyRole == k, tag = "hb_party_$k") { draft = draft.copy(partyRole = k) }
                            }
                        }
                        if (draft.partyRole == AutoConfig.PARTY_LEADER) {
                            val slots = draft.partyInvite.split(",").map { it.trim() }.toMutableList().also { while (it.size < 3) it.add("") }
                            for (slotIdx in 0 until 3) {
                                AutoTextRow("Người ${slotIdx + 1}", slots[slotIdx], "Tên nhân vật", "hb_partyInvite_$slotIdx") { typed ->
                                    val upd = slots.toMutableList()
                                    upd[slotIdx] = typed.replace(",", "").replace(";", "").replace("\n", " ")
                                    draft = draft.copy(partyInvite = upd.take(3).joinToString(",").trimEnd(','))
                                }
                            }
                        }
                        if (draft.partyRole == AutoConfig.PARTY_MEMBER) {
                            AutoTextRow("Tên chủ tổ đội (chỉ đồng ý lời mời từ người này)", draft.partyLeader, "VD: Age Lạc Lối", "hb_partyLeader") { draft = draft.copy(partyLeader = it) }
                        }
                    }
                    HbSection("💰 Gom tiền về acc chính") {
                        AutoTextRow("Tên nhân vật ACC CHÍNH (nhận tiền) – điền giống nhau ở mọi tab", draft.gdAccChinh, "VD: Age Ông Ngoại (trống = tắt)", "hb_gdAccChinh") { draft = draft.copy(gdAccChinh = it) }
                        AutoTextRow("Chỉ ở acc chính: tên các acc clone được nhận (cách nhau dấu phẩy)", draft.gdTuAcc, "VD: Age Clone 1, Age Clone 2", "hb_gdTuAcc") { draft = draft.copy(gdTuAcc = it) }
                        AutoTextRow("Acc clone giữ lại (vạn lượng)", if (draft.gdGiu > 0) draft.gdGiu.toString() else "", "0", "hb_gdGiu") { v -> draft = draft.copy(gdGiu = v.filter { it.isDigit() }.take(7).toIntOrNull() ?: 0) }
                        AutoCheckRow("Gửi cả KNB (mặc định chỉ gửi ngân lượng)", draft.gdGuiKnb, "hb_gdGuiKnb") { draft = draft.copy(gdGuiKnb = it) }
                        AutoCheckRow("Acc clone tự gửi khi ngân lượng đủ ngưỡng (tối đa 30 phút / lần)", draft.gdTuGui, "hb_gdTuGui") { draft = draft.copy(gdTuGui = it) }
                        AutoTextRow("Ngưỡng tự gửi (vạn)", draft.gdNguong.toString(), "100", "hb_gdNguong") { v -> draft = draft.copy(gdNguong = v.filter { it.isDigit() }.take(7).toIntOrNull() ?: 100) }
                        var gdArmed by remember(tabIndex) { mutableStateOf(false) }
                        CraftChip(text = if (gdArmed) "✅ Đã đặt lệnh – bấm Lưu để gom" else "💸 Gom tiền về acc chính ngay", selected = gdArmed, tag = "hb_gdGo") {
                            if (draft.gdAccChinh.isNotBlank()) { draft = draft.copy(gdId = System.currentTimeMillis()); gdArmed = true }
                        }
                        Text("Acc clone mời acc chính → đặt tiền → Khóa → chờ acc chính khóa → Xác nhận. Acc chính (tab có đúng tên acc chính, bật auto) tự nhận lần lượt, chỉ nhận vào, không nhận của người ngoài danh sách. Acc chính bận thì clone mời lại, 10 phút không được thì dừng; 3 phút chưa xong thì hủy, tiền không mất.", color = Color(0xFF94A3B8), fontSize = 10.sp)
                    }
                    HbSection("Chuyển Sinh & khác") {
                        AutoCheckRow("⚡ CS nhanh: sau Chuyển Sinh vào Phó bản cao nhất, tới ải kế cuối (6/7, 7/8) thì ra (chưa vượt = không mất lượt), vào lại tới cấp bên dưới rồi về chế độ chính", draft.csNhanh, "hb_csNhanh") { draft = draft.copy(csNhanh = it) }
                        Text("⚡ CS nhanh kiểu:", color = Color(0xFF94A3B8), fontSize = 11.sp)
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
                            listOf("pb" to "Phó bản (acc CS thấp)", "thap" to "Leo Tháp (acc khoẻ)").forEach { (k, lb) ->
                                CraftChip(text = lb, selected = draft.csNhanhKieu == k, tag = "hb_csNhanhKieu_$k") { draft = draft.copy(csNhanhKieu = k) }
                            }
                        }
                        if (draft.csNhanhKieu == "thap") Text("🗼 Sau CS: dưới cấp 10 đi Phó bản cho đủ cấp vào tháp, rồi leo Thông Thiên Tháp tới cấp mốc (gục là vào lại). 3 lượt liền gục < 90 giây mà không lên cấp → lần CS đó tự về kiểu Phó bản.", color = Color(0xFF94A3B8), fontSize = 10.sp)
                        Text("📜 CS nhanh xong (đủ cấp dừng) → chạy tới khi đủ cấp CS:", color = Color(0xFF94A3B8), fontSize = 11.sp)
                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.horizontalScroll(rememberScrollState())) {
                            listOf("dt" to "1. Dã Tẩu", "thap" to "2. Leo Tháp", "main" to "Chế độ chính").forEach { (k, lb) ->
                                CraftChip(text = lb, selected = draft.csNhanhSau == k, tag = "hb_csNhanhSau_$k") { draft = draft.copy(csNhanhSau = k, csNhanhSauDt = k == "dt") }
                            }
                        }
                        if (draft.csNhanhSau == "thap") Text("🗼 Chỉ leo tháp, gục là vào lại, không chạy Nhiệm Vụ. Giờ Boss / Lửa Trại vẫn đi rồi quay lại tháp.", color = Color(0xFF94A3B8), fontSize = 10.sp)
                        AutoCheckRow("🗓 Giữ lượt Phó bản cho CS nhanh, đi PB hằng ngày sát 24 giờ (tự tính giờ cho kịp)", draft.pbGiuLuot, "hb_pbGiuLuot") { draft = draft.copy(pbGiuLuot = it) }
                        AutoNumberRow("CS nhanh (Phó bản) tới cấp – rồi Dã Tẩu / Leo Tháp tới khi đủ cấp CS (0 = cấp CS − 10)", csnLvText, "cấp", 300, "hb_csNhanhLv") { csnLvText = it }
                        Text("➕ Cộng điểm: auto dùng ô \"Tự cộng điểm tiềm năng và võ công\" của game, nhánh tiềm năng \"Tự nhận diện\". Auto không tự cộng điểm nữa.", color = Color(0xFF94A3B8), fontSize = 10.sp)
                        AutoCheckRow("Tự Chuyển Sinh khi đủ cấp (CS1–10: 100 · 11–50: 150 · 51–100: 180 · 101–150: 200 · 151–200: 220 · 201–250: 250 · 251–300: 280 · 301+: 300)", draft.autoCs, "hb_autoCs") { draft = draft.copy(autoCs = it) }
                        AutoNumberRow("Tạm dừng khi bạn tự bấm trong game", pauseSecText, "giây", 600, "hb_pauseSec") { pauseSecText = it }
                    }
                }

                statusNotice?.let { msg ->
                    Spacer(modifier = Modifier.height(6.dp))
                    Text(
                        text = msg,
                        color = Color(0xFF6EE7B7),
                        fontSize = 9.5.sp,
                        fontWeight = FontWeight.SemiBold,
                        modifier = Modifier
                            .fillMaxWidth()
                            .testTag("auto_save_notice")
                    )
                }

                Spacer(modifier = Modifier.height(8.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    JxButton3D(
                        onClick = {
                            onSave(tabIndex, buildDraftConfig())
                            statusNotice = if (draft.on) {
                                "✅ Đã lưu cài đặt cho Tab ${tabIndex + 1}"
                            } else {
                                "✅ Đã lưu cài đặt Tab ${tabIndex + 1} (gạt công tắc Bật tự động để chạy)"
                            }
                        },
                        topColor = Color(0xFF0369A1),
                        bottomColor = Color(0xFF0C4A6E),
                        bevelColor = Color(0xFF082F49),
                        borderHighlight = Color(0xFFF6E2A6),
                        cornerRadius = 8.dp,
                        depth = 3.dp,
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp)
                            .testTag("save_auto_config_button")
                    ) {
                        Text(
                            text = "Lưu Tab ${tabIndex + 1}",
                            color = Color(0xFFF5EFE0),
                            fontSize = 10.5.sp,
                            fontWeight = FontWeight.ExtraBold,
                            maxLines = 1
                        )
                    }

                    JxButton3D(
                        onClick = {
                            onSaveAll(buildDraftConfig())
                            statusNotice = "✅ Đã lưu và BẬT auto cho tất cả $tabCount tab"
                        },
                        topColor = Color(0xFF0F7657),
                        bottomColor = Color(0xFF064E3B),
                        bevelColor = Color(0xFF14162D),
                        borderHighlight = Color(0xFFF6E2A6),
                        cornerRadius = 8.dp,
                        depth = 3.dp,
                        modifier = Modifier
                            .weight(1f)
                            .height(48.dp)
                            .testTag("save_all_auto_config_button")
                    ) {
                        Text(
                            text = "Lưu tất cả",
                            color = Color(0xFFF6E2A6),
                            fontSize = 10.5.sp,
                            fontWeight = FontWeight.ExtraBold,
                            maxLines = 1
                        )
                    }
                }

                Spacer(modifier = Modifier.height(6.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    JxButton3D(
                        onClick = { onResetCounters(tabIndex) },
                        topColor = Color(0xFF7F1D1D),
                        bottomColor = Color(0xFF450A0A),
                        bevelColor = Color(0xFF280505),
                        borderHighlight = Color(0xFFF87171),
                        cornerRadius = 8.dp,
                        depth = 2.5.dp,
                        modifier = Modifier
                            .height(44.dp)
                            .testTag("auto_reset_counters_button")
                    ) {
                        Text("Đặt lại bộ đếm", color = Color(0xFFFCA5A5), fontSize = 10.sp, fontWeight = FontWeight.Bold)
                    }
                    Spacer(modifier = Modifier.weight(1f))
                    JxButton3D(
                        onClick = onDismiss,
                        topColor = Color(0xFF24274D),
                        bottomColor = Color(0xFF131429),
                        bevelColor = Color(0xFF060710),
                        borderHighlight = Color(0xFFE6C67A).copy(alpha = 0.6f),
                        cornerRadius = 8.dp,
                        depth = 2.5.dp,
                        modifier = Modifier
                            .height(44.dp)
                            .testTag("auto_cancel_button")
                    ) {
                        Text("Đóng", color = Color(0xFFF5EFE0), fontSize = 10.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
    }
}

@Composable
private fun AfterDailyActionSelector(
    enabled: Boolean,
    afterDailyFarm: Boolean,
    farmMap: String,
    afterDailyThap: Boolean,
    thapAfterMode: String,
    onToggleFarm: (Boolean) -> Unit,
    onSelectMap: (String) -> Unit,
    onToggleThap: (Boolean) -> Unit,
    onSelectThapMode: (String) -> Unit
) {
    var mapExpanded by remember { mutableStateOf(false) }
    val normalizedThapMode = AutoConfig.normalizeThapAfterMode(thapAfterMode)

    Surface(
        modifier = Modifier
            .fillMaxWidth()
            .padding(start = 24.dp, end = 2.dp, bottom = 6.dp)
            .testTag("auto_after_daily_section"),
        shape = RoundedCornerShape(6.dp),
        color = Color(0xB80B0C19),
        border = BorderStroke(1.dp, if (enabled) Color(0xFF10B981) else Color(0xFF334155))
    ) {
        Column(modifier = Modifier.padding(horizontal = 8.dp, vertical = 6.dp)) {
            Text(
                text = if (enabled) {
                    "Xong Dã Tẩu & Phó Bản sẽ tự chuyển:"
                } else {
                    "Tích dòng trên để chọn Luyện Công hoặc Leo Tháp sau khi hết hoạt động:"
                },
                color = if (enabled) Color(0xFF6EE7B7) else Color(0xFF94A3B8),
                fontSize = 9.sp,
                fontWeight = FontWeight.Medium
            )

            Spacer(modifier = Modifier.height(4.dp))

            // Hàng 1: Luyện Công + Chọn map
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(6.dp)
            ) {
                Row(
                    modifier = Modifier
                        .heightIn(min = 44.dp)
                        .clickable { onToggleFarm(!afterDailyFarm) }
                        .testTag("auto_check_afterDailyFarm"),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Checkbox(
                        checked = afterDailyFarm,
                        onCheckedChange = onToggleFarm,
                        colors = CheckboxDefaults.colors(
                            checkedColor = Color(0xFF10B981),
                            uncheckedColor = Color(0xFF64748B)
                        )
                    )
                    Text(
                        text = "Luyện Công",
                        color = if (afterDailyFarm) Color.White else Color(0xFFCBD5E1),
                        fontSize = 10.sp,
                        fontWeight = if (afterDailyFarm) FontWeight.Bold else FontWeight.Normal,
                        maxLines = 1
                    )
                }

                Box(modifier = Modifier.weight(1f)) {
                    val boxShape = RoundedCornerShape(6.dp)
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .heightIn(min = 40.dp)
                            .clip(boxShape)
                            .background(Color(0xC715172D))
                            .border(
                                1.dp,
                                if (afterDailyFarm && farmMap.isNotBlank()) Color(0xFF10B981) else Color(0xFF475569),
                                boxShape
                            )
                            .clickable { mapExpanded = true }
                            .padding(horizontal = 8.dp, vertical = 6.dp)
                            .testTag("auto_farm_map_dropdown"),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(
                            text = normalize130MapName(farmMap),
                            color = if (farmMap.isNotBlank()) Color.White else Color(0xFF94A3B8),
                            fontSize = 10.sp,
                            maxLines = 1,
                            modifier = Modifier.weight(1f)
                        )
                        Icon(
                            imageVector = Icons.Filled.ArrowDropDown,
                            contentDescription = "Chọn map",
                            tint = Color(0xFF94A3B8),
                            modifier = Modifier.size(18.dp)
                        )
                    }

                    DropdownMenu(
                        expanded = mapExpanded,
                        onDismissRequest = { mapExpanded = false },
                        modifier = Modifier
                            .background(Color(0xB80B0C19))
                            .heightIn(max = 320.dp)
                    ) {
                        listOf("Mạc Bắc Thảo Nguyên", "Vi sơn đảo").forEach { mName ->
                            val isChecked = normalize130MapName(farmMap) == mName
                            DropdownMenuItem(
                                text = {
                                    Text(
                                        text = if (isChecked) "✓ $mName" else mName,
                                        color = if (isChecked) Color(0xFF6EE7B7) else Color.White,
                                        fontSize = 11.sp,
                                        fontWeight = if (isChecked) FontWeight.Bold else FontWeight.Normal
                                    )
                                },
                                onClick = {
                                    mapExpanded = false
                                    onSelectMap(mName)
                                }
                            )
                        }
                    }
                }
            }

            Spacer(modifier = Modifier.height(4.dp))

            // Hàng 2: Leo Tháp + Xa em ra / Bình thường
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(5.dp)
            ) {
                Row(
                    modifier = Modifier
                        .heightIn(min = 44.dp)
                        .clickable { onToggleThap(!afterDailyThap) }
                        .testTag("auto_check_afterDailyThap"),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Checkbox(
                        checked = afterDailyThap,
                        onCheckedChange = onToggleThap,
                        colors = CheckboxDefaults.colors(
                            checkedColor = Color(0xFF10B981),
                            uncheckedColor = Color(0xFF64748B)
                        )
                    )
                    Text(
                        text = "Leo Tháp",
                        color = if (afterDailyThap) Color.White else Color(0xFFCBD5E1),
                        fontSize = 10.sp,
                        fontWeight = if (afterDailyThap) FontWeight.Bold else FontWeight.Normal,
                        maxLines = 1
                    )
                }

                val modes = listOf(
                    Triple(AutoConfig.THAP_MODE_ORBIT, "Xa em ra", "auto_thap_mode_orbit"),
                    Triple(AutoConfig.THAP_MODE_NORMAL, "Bình thường", "auto_thap_mode_normal")
                )
                modes.forEach { (modeKey, modeLabel, tag) ->
                    val isSel = afterDailyThap && normalizedThapMode == modeKey
                    val shape = RoundedCornerShape(6.dp)
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .heightIn(min = 36.dp)
                            .clip(shape)
                            .background(if (isSel) Color(0xFF065F46) else Color(0xC715172D))
                            .border(1.dp, if (isSel) Color(0xFF10B981) else Color(0xFF475569), shape)
                            .clickable { onSelectThapMode(modeKey) }
                            .testTag(tag),
                        contentAlignment = Alignment.Center
                    ) {
                        Text(
                            text = modeLabel,
                            color = if (isSel) Color.White else Color(0xFF94A3B8),
                            fontSize = 9.5.sp,
                            fontWeight = if (isSel) FontWeight.Bold else FontWeight.Medium,
                            maxLines = 1
                        )
                    }
                }
            }
        }
    }
}
@Composable
private fun AutoCheckRow(
    label: String,
    checked: Boolean,
    testTag: String? = null,
    onChange: (Boolean) -> Unit
) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .heightIn(min = 48.dp)
            .then(if (testTag != null) Modifier.testTag(testTag) else Modifier)
            .clickable { onChange(!checked) }
            .padding(vertical = 1.dp),
        verticalAlignment = Alignment.CenterVertically
    ) {
        Checkbox(
            checked = checked,
            onCheckedChange = onChange,
            colors = CheckboxDefaults.colors(
                checkedColor = Color(0xFF10B981),
                uncheckedColor = Color(0xFF64748B)
            )
        )
        Text(
            text = label,
            color = Color(0xFFCBD5E1),
            fontSize = 10.sp,
            modifier = Modifier.weight(1f)
        )
    }
}

@Composable
private fun MainSkill9xSelector(
    sectRaw: String,
    selectedSkillId: String,
    resolvedStyle: String?,
    onSelectSkill: (String) -> Unit
) {
    var sectExpanded by remember { mutableStateOf(false) }
    var skillExpanded by remember { mutableStateOf(false) }
    val allSects = remember {
        AutoConfig.ALL_9X_SKILLS.map { it.sectKey to it.sectLabel }.distinct()
    }
    val detectedSectKey = AutoConfig.normalizeSectKey(sectRaw)
    val selectedSkill = AutoConfig.findMainSkill(selectedSkillId)
    var manualSectKey by remember(sectRaw) { mutableStateOf<String?>(null) }
    val effectiveSectKey = manualSectKey ?: selectedSkill?.sectKey ?: detectedSectKey
    val effectiveSectLabel = allSects.firstOrNull { it.first == effectiveSectKey }?.second
    val availableSkills = if (effectiveSectKey != null) {
        AutoConfig.ALL_9X_SKILLS.filter { it.sectKey == effectiveSectKey }
    } else {
        AutoConfig.ALL_9X_SKILLS
    }

    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(start = 24.dp, end = 4.dp, bottom = 6.dp)
    ) {
        Text(
            text = if (effectiveSectLabel != null) {
                "Cấu hình Leo Tháp • Môn phái: $effectiveSectLabel"
            } else {
                "Cấu hình Leo Tháp • Môn phái & Chiêu chính (Tự động hoặc chọn tay):"
            },
            color = if (effectiveSectLabel != null) Color(0xFFE6C67A) else Color(0xFFF6E2A6),
            fontSize = 9.5.sp,
            fontWeight = FontWeight.Medium,
            modifier = Modifier
                .padding(bottom = 4.dp)
                .testTag("auto_detected_sect_label")
        )

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            Box(modifier = Modifier.weight(0.95f)) {
                val boxShape = RoundedCornerShape(6.dp)
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(min = 44.dp)
                        .clip(boxShape)
                        .background(Color(0xB80B0C19))
                        .border(1.dp, if (effectiveSectLabel != null) Color(0xFFE6C67A) else Color(0xFF475569), boxShape)
                        .clickable { sectExpanded = true }
                        .padding(horizontal = 8.dp, vertical = 6.dp)
                        .testTag("auto_manual_sect_dropdown"),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(
                        text = effectiveSectLabel ?: "Phái: Tự động",
                        color = if (effectiveSectLabel != null) Color.White else Color(0xFF94A3B8),
                        fontSize = 10.sp,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.weight(1f)
                    )
                    Icon(
                        imageVector = Icons.Filled.ArrowDropDown,
                        contentDescription = "Chọn môn phái",
                        tint = Color(0xFF94A3B8),
                        modifier = Modifier.size(18.dp)
                    )
                }
                DropdownMenu(
                    expanded = sectExpanded,
                    onDismissRequest = { sectExpanded = false },
                    modifier = Modifier
                        .background(Color(0xB80B0C19))
                        .heightIn(max = 320.dp)
                ) {
                    DropdownMenuItem(
                        text = {
                            Text(
                                text = "🤖 Tự động nhận diện phái",
                                color = Color(0xFF6EE7B7),
                                fontSize = 11.sp
                            )
                        },
                        onClick = {
                            sectExpanded = false
                            manualSectKey = null
                            onSelectSkill("")
                        }
                    )
                    allSects.forEach { (sKey, sLabel) ->
                        DropdownMenuItem(
                            text = {
                                Text(
                                    text = sLabel,
                                    color = if (effectiveSectKey == sKey) Color(0xFFE6C67A) else Color.White,
                                    fontSize = 11.sp,
                                    fontWeight = if (effectiveSectKey == sKey) FontWeight.Bold else FontWeight.Normal
                                )
                            },
                            onClick = {
                                sectExpanded = false
                                manualSectKey = sKey
                                if (selectedSkill != null && selectedSkill.sectKey != sKey) {
                                    onSelectSkill("")
                                }
                            }
                        )
                    }
                }
            }

            Box(modifier = Modifier.weight(1.35f)) {
                val boxShape = RoundedCornerShape(6.dp)
                Row(
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(min = 44.dp)
                        .clip(boxShape)
                        .background(Color(0xB80B0C19))
                        .border(
                            1.dp,
                            if (selectedSkill != null) Color(0xFF10B981) else Color(0xFF475569),
                            boxShape
                        )
                        .clickable { skillExpanded = true }
                        .padding(horizontal = 8.dp, vertical = 6.dp)
                        .testTag("auto_main_skill_dropdown"),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(
                        text = selectedSkill?.displayName ?: "Chiêu: Tự động",
                        color = if (selectedSkill != null) Color.White else Color(0xFF94A3B8),
                        fontSize = 10.sp,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        fontWeight = if (selectedSkill != null) FontWeight.SemiBold else FontWeight.Normal,
                        modifier = Modifier.weight(1f)
                    )
                    Icon(
                        imageVector = Icons.Filled.ArrowDropDown,
                        contentDescription = "Chọn chiêu chính 9x",
                        tint = Color(0xFF94A3B8),
                        modifier = Modifier.size(18.dp)
                    )
                }

                DropdownMenu(
                    expanded = skillExpanded,
                    onDismissRequest = { skillExpanded = false },
                    modifier = Modifier
                        .background(Color(0xB80B0C19))
                        .heightIn(max = 320.dp)
                ) {
                    DropdownMenuItem(
                        text = {
                            Text(
                                text = "🤖 Tự động nhận diện chiêu",
                                color = Color(0xFF6EE7B7),
                                fontSize = 11.sp
                            )
                        },
                        modifier = Modifier.testTag("auto_main_skill_clear"),
                        onClick = {
                            skillExpanded = false
                            onSelectSkill("")
                        }
                    )
                    availableSkills.forEach { skill ->
                        val styleText = if (skill.combatStyle == AutoConfig.ORBIT_MELEE) "Gần 90" else "Xa 400"
                        val label = if (effectiveSectKey != null) {
                            "${skill.displayName} · $styleText"
                        } else {
                            "[${skill.sectLabel}] ${skill.displayName} · $styleText"
                        }
                        DropdownMenuItem(
                            text = {
                                Text(
                                    text = label,
                                    color = if (selectedSkill?.id == skill.id) Color(0xFF6EE7B7) else Color.White,
                                    fontSize = 11.sp,
                                    fontWeight = if (selectedSkill?.id == skill.id) FontWeight.Bold else FontWeight.Normal
                                )
                            },
                            modifier = Modifier.testTag("auto_main_skill_option_${skill.id}"),
                            onClick = {
                                skillExpanded = false
                                manualSectKey = skill.sectKey
                                onSelectSkill(skill.id)
                            }
                        )
                    }
                }
            }
        }

        val resolvedText = when (resolvedStyle) {
            AutoConfig.ORBIT_MELEE -> "Tầm đánh: Đánh gần (giữ cự ly 90, bước 20°)"
            AutoConfig.ORBIT_RANGED -> "Tầm đánh: Đánh xa (giữ cự ly 400, bước 20°)"
            else -> "Tầm đánh: Tự động nhận diện theo Môn phái & Chiêu chính khi vào Tháp"
        }
        Text(
            text = resolvedText,
            color = Color(0xFF6EE7B7),
            fontSize = 9.sp,
            fontWeight = FontWeight.Medium,
            modifier = Modifier
                .padding(top = 4.dp)
                .testTag("auto_orbit_resolved_label")
        )
    }
}
@Composable
private fun OrbitStyleSelector(
    selectedStyle: String,
    isOrbitEnabled: Boolean,
    onSelect: (String) -> Unit
) {
    val normalized = AutoConfig.normalizeOrbitStyle(selectedStyle)
    val options = listOf(
        Triple(AutoConfig.ORBIT_AUTO, "Tự động", "auto_orbit_style_auto"),
        Triple(AutoConfig.ORBIT_MELEE, "Đánh gần (90)", "auto_orbit_style_melee"),
        Triple(AutoConfig.ORBIT_RANGED, "Đánh xa (400)", "auto_orbit_style_ranged")
    )
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .padding(start = 28.dp, end = 4.dp, bottom = 6.dp)
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            options.forEach { (key, label, tag) ->
                val isSelected = normalized == key
                val shape = RoundedCornerShape(6.dp)
                val bgColor = when {
                    isSelected && isOrbitEnabled -> Color(0xFF065F46)
                    isSelected -> Color(0xFF1E3A5F)
                    else -> Color(0xB80B0C19)
                }
                val borderColor = when {
                    isSelected && isOrbitEnabled -> Color(0xFF10B981)
                    isSelected -> Color(0xFFE6C67A)
                    else -> Color(0xFF334155)
                }
                Box(
                    modifier = Modifier
                        .weight(1f)
                        .heightIn(min = 48.dp)
                        .clip(shape)
                        .background(bgColor)
                        .border(1.dp, borderColor, shape)
                        .clickable { onSelect(key) }
                        .testTag(tag),
                    contentAlignment = Alignment.Center
                ) {
                    Text(
                        text = label,
                        color = if (isSelected) Color.White else Color(0xFF94A3B8),
                        fontSize = 10.sp,
                        fontWeight = if (isSelected) FontWeight.Bold else FontWeight.Medium,
                        maxLines = 1
                    )
                }
            }
        }
        Text(
            text = "Chọn chiêu chính 9x ở trên để giữ khoảng cách 90 / 400 quanh mục tiêu trong Tháp",
            color = Color(0xFF64748B),
            fontSize = 8.5.sp,
            modifier = Modifier.padding(top = 3.dp)
        )
    }
}

@Composable
private fun AutoNumberRow(
    label: String,
    value: String,
    suffix: String,
    max: Int,
    testTag: String,
    onChange: (String) -> Unit
) {
    Column(modifier = Modifier.padding(vertical = 3.dp)) {
        Text(text = label, color = Color(0xFFCBD5E1), fontSize = 10.sp)
        Row(verticalAlignment = Alignment.CenterVertically) {
            OutlinedTextField(
                value = value,
                onValueChange = { raw ->
                    val digits = raw.filter { it.isDigit() }
                    onChange(if (digits.isEmpty()) "" else digits.take(9))
                },
                singleLine = true,
                keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number),
                colors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = Color(0xFFE6C67A),
                    unfocusedBorderColor = Color(0xFF475569),
                    focusedTextColor = Color.White,
                    unfocusedTextColor = Color.White
                ),
                textStyle = androidx.compose.ui.text.TextStyle(fontSize = 11.sp),
                modifier = Modifier
                    .width(96.dp)
                    .height(52.dp)
                    .testTag(testTag)
            )
            Spacer(modifier = Modifier.width(6.dp))
            Text(
                text = suffix,
                color = Color(0xFF94A3B8),
                fontSize = 9.sp,
                modifier = Modifier.weight(1f)
            )
        }
        Text(
            text = "tối đa $max",
            color = Color(0xFF64748B),
            fontSize = 8.sp
        )
    }
}

@Composable
private fun CraftChip(text: String, selected: Boolean, tag: String, onClick: () -> Unit) {
    Box(
        modifier = Modifier
            .clip(RoundedCornerShape(6.dp))
            .background(if (selected) Color(0xFF581C87) else Color(0xC715172D))
            .border(1.dp, if (selected) Color(0xFFC084FC) else Color(0xFF475569), RoundedCornerShape(6.dp))
            .clickable { onClick() }
            .padding(horizontal = 8.dp, vertical = 6.dp)
            .testTag(tag),
        contentAlignment = Alignment.Center
    ) {
        Text(
            text = text,
            color = if (selected) Color.White else Color(0xFFCBD5E1),
            fontSize = 9.5.sp,
            fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium,
            maxLines = 1,
            softWrap = false
        )
    }
}

@Composable
private fun CraftTypeRow(
    label: String,
    elem: String,
    prefs: List<String>,
    testTag: String,
    onElem: (String) -> Unit,
    onPrefs: (List<String>) -> Unit
) {
    Column(modifier = Modifier.padding(vertical = 4.dp)) {
        Text(text = label, color = Color(0xFFE9D5FF), fontSize = 10.5.sp, fontWeight = FontWeight.Bold)
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState())
                .padding(top = 3.dp),
            horizontalArrangement = Arrangement.spacedBy(4.dp)
        ) {
            AutoConfig.CRAFT_ELEMS.forEach { (key, name) ->
                CraftChip("Hệ: " + name, elem == key, testTag + "_elem_" + key) { onElem(key) }
            }
        }
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState())
                .padding(top = 3.dp),
            horizontalArrangement = Arrangement.spacedBy(4.dp)
        ) {
            AutoConfig.CRAFT_LINES.forEach { (key, name) ->
                val idx = prefs.indexOf(key)
                CraftChip(
                    text = if (idx >= 0) (idx + 1).toString() + "· " + name else name,
                    selected = idx >= 0,
                    tag = testTag + "_line_" + key
                ) {
                    onPrefs(if (idx >= 0) prefs.filterNot { it == key } else prefs + key)
                }
            }
        }
    }
}

@Composable
private fun AutoTextRow(
    label: String,
    value: String,
    hint: String,
    testTag: String,
    onChange: (String) -> Unit
) {
    Column(modifier = Modifier.padding(vertical = 3.dp)) {
        Text(text = label, color = Color(0xFFCBD5E1), fontSize = 10.sp)
        OutlinedTextField(
            value = value,
            onValueChange = onChange,
            singleLine = true,
            placeholder = { Text(hint, color = Color(0xFF64748B), fontSize = 10.sp) },
            colors = OutlinedTextFieldDefaults.colors(
                focusedBorderColor = Color(0xFFE6C67A),
                unfocusedBorderColor = Color(0xFF475569),
                focusedTextColor = Color.White,
                unfocusedTextColor = Color.White
            ),
            textStyle = androidx.compose.ui.text.TextStyle(fontSize = 11.sp),
            modifier = Modifier
                .fillMaxWidth()
                .height(52.dp)
                .testTag(testTag)
        )
    }
}

private fun parseClamped(text: String, max: Int): Int {
    val v = text.toIntOrNull() ?: 0
    return if (v < 0) 0 else if (v > max) max else v
}


private val HB_ZONES = listOf("Dược Vương Cốc (1–10)", "Hoa Sơn (10–20)", "Kiếm Các Tây Bắc (20–30)", "Thục Cương sơn (30–40)", "Thanh Thành sơn (40–50)", "Thiên Tâm động (50–60)", "Hoành Sơn Phái (60–70)", "Lâm Du Quan (70–80)", "Chân núi Trường Bạch (80–90)", "Sa Mạc 1 (90–100)", "Sa Mạc 2 (100–110)", "Tiến Cúc động (110–120)", "Khoả Lang động (120–130)", "Sa Mạc 3 (130–140)", "Trường Bạch sơn Nam (140–150)", "Trường Bạch sơn Bắc (150–160)", "Phong Lăng độ (160–170)", "Mạc Cao Quật (170–180)", "Băng Hà động (180–190)", "Dương Trung động (190–200)", "Map Train Cấp 200 (200–250)", "Map Train Cấp 300 (250–300)")

private val HB_PRIO = listOf("tg" to "🌍 Boss TG", "hk" to "👑 Boss HK", "lt" to "🔥 Lửa Trại")

/** 3 ô Ưu tiên 1-2-3, mỗi ô chọn 1 trong Boss TG / Boss HK / Lửa Trại; chọn món đang ở ô khác thì 2 ô đổi chỗ (không trùng). */
@Composable
private fun HbPrioRow(value: String, onChange: (String) -> Unit) {
    val arr = com.example.webview.normUuTien(value).split(",")
    Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth().padding(vertical = 4.dp)) {
        arr.forEachIndexed { i, cur ->
            var open by remember(value) { mutableStateOf(false) }
            Box(modifier = Modifier.weight(1f)) {
                Text(
                    "${i + 1}. ${HB_PRIO.first { it.first == cur }.second} ▾",
                    color = Color(0xFF6EE7B7), fontSize = 11.sp, maxLines = 1, overflow = TextOverflow.Ellipsis,
                    modifier = Modifier.clip(RoundedCornerShape(4.dp)).border(1.dp, Color(0xFF334155), RoundedCornerShape(4.dp))
                        .clickable { open = true }.padding(horizontal = 6.dp, vertical = 6.dp).testTag("hb_uuTien_$i")
                )
                DropdownMenu(expanded = open, onDismissRequest = { open = false }, modifier = Modifier.background(Color(0xF00B0C19))) {
                    HB_PRIO.forEach { (k, n) ->
                        val j = arr.indexOf(k)
                        DropdownMenuItem(
                            text = { Text(if (j == i) "✓ $n" else "$n (đổi chỗ với ô ${j + 1})", color = if (j == i) Color(0xFF6EE7B7) else Color.White, fontSize = 11.sp) },
                            onClick = {
                                open = false
                                if (j != i) { val a = arr.toMutableList(); a[j] = a[i]; a[i] = k; onChange(a.joinToString(",")) }
                            }
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun HbSection(title: String, content: @Composable () -> Unit) {
    Surface(
        modifier = Modifier.fillMaxWidth().padding(vertical = 3.dp),
        shape = RoundedCornerShape(6.dp),
        color = Color(0xB80B0C19),
        border = BorderStroke(1.dp, Color(0xFF334155))
    ) {
        Column(modifier = Modifier.padding(horizontal = 8.dp, vertical = 6.dp)) {
            Text(text = title, color = Color(0xFFE6C67A), fontSize = 11.sp, fontWeight = FontWeight.Bold)
            content()
        }
    }
}
