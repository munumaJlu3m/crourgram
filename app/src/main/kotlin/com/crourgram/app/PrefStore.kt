package com.crourgram.app

import android.content.Context
import android.content.SharedPreferences
import org.json.JSONObject

data class CrourPrefs(
    val themeMode: String = "system",
    val palette: String = "dynamic",
    val customHex: String = "#6750A4",
    val bubbleStyle: String = "expressive",
    val cornerScale: String = "default",
    val density: String = "default",
    val fontScale: Int = 100,
    val hideStories: Boolean = false,
    val hidePromos: Boolean = true,
    val tonalMode: Boolean = true
) {
    fun toJson(): JSONObject = JSONObject().apply {
        put("themeMode", themeMode)
        put("palette", palette)
        put("customHex", customHex)
        put("bubbleStyle", bubbleStyle)
        put("cornerScale", cornerScale)
        put("density", density)
        put("fontScale", fontScale)
        put("hideStories", hideStories)
        put("hidePromos", hidePromos)
        put("tonalMode", tonalMode)
    }

    companion object {
        private val THEME_MODES = setOf("system", "light", "dark", "amoled")
        private val PALETTES = setOf("dynamic", "lavender", "sage", "terracotta", "ocean", "rose", "mono", "custom")
        private val BUBBLES = setOf("expressive", "rounded", "flat")
        private val CORNERS = setOf("compact", "default", "pill")
        private val DENSITIES = setOf("default", "compact")
        private val FONT_SCALES = setOf(90, 100, 110)

        fun normalizeHex(input: String): String {
            val cleaned = input.trim().removePrefix("#")
            return if (cleaned.matches(Regex("^[0-9a-fA-F]{6}$"))) {
                "#${cleaned.uppercase()}"
            } else {
                "#6750A4"
            }
        }

        fun fromJson(json: JSONObject, fallback: CrourPrefs = CrourPrefs()): CrourPrefs {
            val theme = json.optString("themeMode", fallback.themeMode)
            val pal = json.optString("palette", fallback.palette)
            val hex = normalizeHex(json.optString("customHex", fallback.customHex))
            val bubble = json.optString("bubbleStyle", fallback.bubbleStyle)
            val corner = json.optString("cornerScale", fallback.cornerScale)
            val dens = json.optString("density", fallback.density)
            val font = json.optInt("fontScale", fallback.fontScale)
            return CrourPrefs(
                themeMode = if (theme in THEME_MODES) theme else fallback.themeMode,
                palette = if (pal in PALETTES) pal else fallback.palette,
                customHex = hex,
                bubbleStyle = if (bubble in BUBBLES) bubble else fallback.bubbleStyle,
                cornerScale = if (corner in CORNERS) corner else fallback.cornerScale,
                density = if (dens in DENSITIES) dens else fallback.density,
                fontScale = if (font in FONT_SCALES) font else fallback.fontScale,
                hideStories = json.optBoolean("hideStories", fallback.hideStories),
                hidePromos = json.optBoolean("hidePromos", fallback.hidePromos),
                tonalMode = json.optBoolean("tonalMode", fallback.tonalMode)
            )
        }
    }
}

class PrefStore(context: Context) {
    private val prefs: SharedPreferences =
        context.getSharedPreferences("crourgram_prefs", Context.MODE_PRIVATE)

    fun load(): CrourPrefs {
        val raw = prefs.getString("json", null) ?: return CrourPrefs()
        return try {
            CrourPrefs.fromJson(JSONObject(raw))
        } catch (_: Exception) {
            CrourPrefs()
        }
    }

    fun save(data: CrourPrefs) {
        prefs.edit().putString("json", data.toJson().toString()).apply()
    }

    fun reset(): CrourPrefs {
        val defaults = CrourPrefs()
        save(defaults)
        return defaults
    }
}
