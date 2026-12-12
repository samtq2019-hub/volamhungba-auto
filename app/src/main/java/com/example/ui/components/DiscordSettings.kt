package com.example.ui.components

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Checkbox
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.example.data.PreferencesManager
import com.example.webview.DiscordNotifier

/** Khung cai dat gui thong bao ve Discord (webhook): bat/tat, luu link, gui thu. */
@Composable
fun DiscordSettingsBlock(modifier: Modifier = Modifier) {
    val ctx = LocalContext.current
    val prefs = remember { PreferencesManager(ctx.applicationContext) }
    var on by remember { mutableStateOf(prefs.getDiscordOn()) }
    var url by remember { mutableStateOf(prefs.getDiscordUrl()) }
    var status by remember { mutableStateOf("") }
    Column(modifier = modifier.fillMaxWidth().padding(top = 6.dp)) {
        Text(text = "💬 Discord", color = Color(0xFFF6E2A6), fontSize = 11.sp)
        Row(verticalAlignment = Alignment.CenterVertically) {
            Checkbox(
                checked = on,
                onCheckedChange = { v ->
                    on = v
                    prefs.setDiscordOn(v)
                },
                modifier = Modifier.testTag("discord_on")
            )
            Text(text = "Gửi cả vào Discord", color = Color(0xFFCBD5E1), fontSize = 10.5.sp)
        }
        OutlinedTextField(
            value = url,
            onValueChange = { url = it },
            singleLine = true,
            placeholder = { Text("https://discord.com/api/webhooks/...", color = Color(0xFF64748B), fontSize = 10.sp) },
            colors = OutlinedTextFieldDefaults.colors(
                focusedBorderColor = Color(0xFFE6C67A),
                unfocusedBorderColor = Color(0xFF475569),
                focusedTextColor = Color.White,
                unfocusedTextColor = Color.White
            ),
            textStyle = androidx.compose.ui.text.TextStyle(fontSize = 10.sp),
            modifier = Modifier
                .fillMaxWidth()
                .height(52.dp)
                .testTag("discord_url")
        )
        Row(verticalAlignment = Alignment.CenterVertically) {
            TextButton(onClick = {
                val u = url.trim()
                prefs.setDiscordUrl(u)
                status = if (u.isEmpty() || DiscordNotifier.isValidUrl(u)) "Đã lưu link" else "Đã lưu, nhưng link có vẻ chưa đúng định dạng webhook"
            }) { Text("Lưu link", color = Color(0xFFF6E2A6), fontSize = 11.sp) }
            TextButton(onClick = {
                val u = url.trim()
                prefs.setDiscordUrl(u)
                status = "Đang gửi thử..."
                DiscordNotifier.send(u, "[Hùng Bá] Gửi thử — kết nối Discord OK") { ok, msg ->
                    status = if (ok) "Đã gửi thử, xem Discord" else "Lỗi: $msg"
                }
            }) { Text("Gửi thử", color = Color(0xFFF6E2A6), fontSize = 11.sp) }
        }
        if (status.isNotEmpty()) {
            Text(text = status, color = Color(0xFF9CA8A1), fontSize = 9.5.sp)
        }
        Text(text = "Báo khi nhặt đồ HKMP / Đồ Phổ / đồ đặc biệt, game đứng…", color = Color(0xFF9CA8A1), fontSize = 9.5.sp)
    }
}
