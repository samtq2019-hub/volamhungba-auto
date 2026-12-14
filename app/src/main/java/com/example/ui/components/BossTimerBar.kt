package com.example.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableLongStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.R
import com.example.webview.GameTabManager
import kotlinx.coroutines.delay
import java.util.Calendar
import java.util.TimeZone

// 15/12: thanh gio Boss The Gioi + Lua Trai (giong thanh boss ban PC). Boss HK tinh rieng tung acc nen khong hien o day.
private const val HALF_HOUR = 30 * 60_000L

private fun nextByMin(now: Long, min0: Int, sec0: Int = 0): Long {
    val c = Calendar.getInstance(TimeZone.getTimeZone("UTC"))
    c.timeInMillis = now
    c.set(Calendar.MINUTE, min0)
    c.set(Calendar.SECOND, sec0)
    c.set(Calendar.MILLISECOND, 0)
    var t = c.timeInMillis
    while (t <= now) t += HALF_HOUR
    while (t - HALF_HOUR > now) t -= HALF_HOUR
    return t
}

private fun hhmm(t: Long): String {
    val c = Calendar.getInstance()
    c.timeInMillis = t
    return "%02d:%02d".format(c.get(Calendar.HOUR_OF_DAY), c.get(Calendar.MINUTE))
}

private fun cdTxt(ms: Long): String {
    val s = (ms / 1000).coerceAtLeast(0)
    return if (s >= 3600) "%d:%02d:%02d".format(s / 3600, s % 3600 / 60, s % 60) else "%02d:%02d".format(s / 60, s % 60)
}

@Composable
fun BossTimerBar(tabManager: GameTabManager, modifier: Modifier = Modifier) {
    val tele by tabManager.bossTele.collectAsState()
    var now by remember { mutableLongStateOf(System.currentTimeMillis()) }
    LaunchedEffect(Unit) {
        while (true) {
            now = System.currentTimeMillis()
            delay(1000)
        }
    }

    // 15/12 (0.9.37): Boss TG ra phut 00/30 theo gio game (toi da 20 phut), Lua Trai 00,03..21 gio VN (30 phut).
    // Chi tin tab bao moi nhat trong 60 giay.
    var best: GameTabManager.BossTele? = null
    for (b in tele.values) {
        if (b.uyThac || now - b.at > 60_000L) continue
        if (best == null || b.at > best.at) best = b
    }
    val tgSince = now - (nextByMin(now, 0, 0) - HALF_HOUR)
    val tgOn = best?.tgOn == true && tgSince < 21 * 60_000L
    val tgNext = best?.tgNext?.takeIf { it > now && it - now <= 31 * 60_000L } ?: nextByMin(now, 0, 0)
    val vn = Calendar.getInstance(TimeZone.getTimeZone("Asia/Ho_Chi_Minh"))
    vn.timeInMillis = now
    val vh = vn.get(Calendar.HOUR_OF_DAY)
    val ltOn = vh % 3 == 0 && vn.get(Calendar.MINUTE) < 30
    vn.set(Calendar.MINUTE, if (ltOn) 30 else 0)
    vn.set(Calendar.SECOND, 0)
    vn.set(Calendar.MILLISECOND, 0)
    if (!ltOn) vn.add(Calendar.HOUR_OF_DAY, 3 - vh % 3)
    val ltT = vn.timeInMillis

    Surface(
        modifier = modifier.fillMaxWidth(),
        color = Color(0xFF0E1020)
    ) {
        // 15/12 (0.9.37): nen hinh mau 1 (kiem khach duoi trang) phia sau thanh gio
        Box(modifier = Modifier.fillMaxWidth().height(28.dp)) {
            Image(
                painter = painterResource(R.drawable.hb_banner),
                contentDescription = null,
                contentScale = ContentScale.Crop,
                modifier = Modifier.matchParentSize()
            )
            Box(
                modifier = Modifier
                    .matchParentSize()
                    .background(
                        Brush.horizontalGradient(
                            listOf(Color(0xCC0C0D1C), Color(0x8C0C0D1C), Color(0x400C0D1C))
                        )
                    )
            )
            Row(
                modifier = Modifier
                    .fillMaxWidth()
                    .height(28.dp)
                    .padding(horizontal = 6.dp, vertical = 2.dp),
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                BossPill("🌍 Boss TG", tgOn, tgNext, now, Modifier.weight(1f))
                BossPill("🔥 Lửa Trại", ltOn, ltT, now, Modifier.weight(1f), showLeftWhenOn = true)
            }
        }
    }
}

@Composable
private fun BossPill(title: String, on: Boolean, next: Long, now: Long, modifier: Modifier, showLeftWhenOn: Boolean = false) {
    val left = next - now
    val soon = !on && left <= 5 * 60_000L
    val accent = when {
        on -> Color(0xFF54C88C)
        soon -> Color(0xFFF5A546)
        else -> Color(0xFFEEC468)
    }
    Surface(
        modifier = modifier,
        shape = RoundedCornerShape(11.dp),
        color = Color(0xD91A1C30),
        border = BorderStroke(1.dp, accent.copy(alpha = 0.7f))
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 6.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = title,
                color = Color(0xFFECE8E0),
                fontSize = 10.sp,
                fontWeight = FontWeight.SemiBold,
                maxLines = 1,
                overflow = TextOverflow.Clip
            )
            Text(
                text = if (on) (if (showLeftWhenOn) "Có · ${cdTxt(left)}" else "Đang có") else if (left >= 3_600_000L) hhmm(next) else "${hhmm(next)} · ${cdTxt(left)}",
                color = accent,
                fontSize = 10.sp,
                fontWeight = FontWeight.Bold,
                maxLines = 1
            )
        }
    }
}
