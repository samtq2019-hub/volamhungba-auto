package com.example.webview

import android.os.Handler
import android.os.Looper
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.Executors

/** Gui thong bao ve Discord qua webhook (hang doi 1 luong, cach nhau ~0.4s de khong bi gioi han toc do). */
object DiscordNotifier {
    private val exec = Executors.newSingleThreadExecutor()
    private val main = Handler(Looper.getMainLooper())
    private val urlRegex = Regex("^https://([a-z]+\\.)?(discord|discordapp)\\.com/api(/v\\d+)?/webhooks/\\d+/[A-Za-z0-9_\\-]+/?(\\?.*)?$")

    fun isValidUrl(url: String): Boolean = urlRegex.matches(url.trim())

    fun send(url: String, content: String, onDone: ((Boolean, String) -> Unit)? = null) {
        val u = url.trim()
        if (!isValidUrl(u)) {
            if (onDone != null) main.post { onDone(false, "Link webhook không đúng định dạng") }
            return
        }
        exec.execute {
            var ok = false
            var msg = ""
            try {
                val conn = URL(u).openConnection() as HttpURLConnection
                conn.requestMethod = "POST"
                conn.connectTimeout = 10000
                conn.readTimeout = 10000
                conn.doOutput = true
                conn.setRequestProperty("Content-Type", "application/json; charset=utf-8")
                conn.setRequestProperty("User-Agent", "VLHungBa-Android/1.0")
                val body = JSONObject().put("content", content.take(1900)).put("username", "VL Hùng Bá").toString()
                conn.outputStream.use { it.write(body.toByteArray(Charsets.UTF_8)) }
                val code = conn.responseCode
                ok = code in 200..299
                msg = if (ok) "OK" else "Discord trả mã $code"
                if (code == 429) {
                    try { Thread.sleep(1500) } catch (_: Exception) {}
                }
                conn.disconnect()
            } catch (e: Exception) {
                msg = "Lỗi mạng: ${e.message}"
            }
            val okF = ok
            val msgF = msg
            if (onDone != null) main.post { onDone(okF, msgF) }
            try { Thread.sleep(400) } catch (_: Exception) {}
        }
    }
}
