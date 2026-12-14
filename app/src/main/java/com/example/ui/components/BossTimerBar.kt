package com.example.ui.components

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.webview.GameTabManager
import kotlinx.coroutines.delay
import java.util.Calendar
import java.util.TimeZone

// 15/12: thanh gio Boss The Gioi / Boss Hoang Kim (giong thanh boss ban PC)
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
    return "%02d:%02d".format(s / 60, s % 60)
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

    var tgOn = false
    var tgSeen = 0L
    var hkOn = false
    var hkNext = -1L
    for (b in tele.values) {
        if (now - b.at > 5 * 60_000L) continue
        if (b.tgOn) tgOn = true
        if (b.tgSeen > tgSeen) tgSeen = b.tgSeen
        if (b.gbNext == 0L) hkOn = true
        else if (b.gbNext > now && (hkNext < 0 || b.gbNext < hkNext)) hkNext = b.gbNext
    }
    var tgNext = if (tgSeen > 0) tgSeen else nextByMin(now, 29)
    while (tgNext <= now) tgNext += HALF_HOUR
    if (hkNext < 0) hkNext = nextByMin(now, 19, 30)

    Surface(
        modifier = modifier.fillMaxWidth(),
        color = Color(0xFF0E1020)
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .height(26.dp)
                .padding(horizontal = 6.dp, vertical = 2.dp),
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            BossPill("🌍 Boss TG", tgOn, tgNext, now, Modifier.weight(1f))
            BossPill("🐲 Boss HK", hkOn, hkNext, now, Modifier.weight(1f))
        }
    }
}

@Composable
private fun BossPill(title: String, on: Boolean, next: Long, now: Long, modifier: Modifier) {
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
        color = Color(0xFF1A1C30),
        border = BorderStroke(1.dp, accent.copy(alpha = 0.7f))
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 8.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            Text(
                text = title,
                color = Color(0xFFECE8E0),
                fontSize = 11.sp,
                fontWeight = FontWeight.SemiBold,
                maxLines = 1,
                overflow = TextOverflow.Clip
            )
            Text(
                text = if (on) "Đang có" else "${hhmm(next)} · ${cdTxt(left)}",
                color = accent,
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold,
                maxLines = 1
            )
        }
    }
}
