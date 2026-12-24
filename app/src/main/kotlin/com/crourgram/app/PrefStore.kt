package com.crourgram.app

import android.content.Context
import android.content.SharedPreferences
import org.json.JSONObject

data class CrourPrefs(
    val themeMode: String = "system",
    val palette: String = "dynamic",
    val customHex: String = "#65558F",
    val bubbleStyle: String = "expressive",
    val cornerRadius: Int = 20,
    val density: String = "default",
    val fontScale: Int = 100,
    val fontFamily: String = "system",
    val avatarShape: String = "squircle",
    val wallpaperStyle: String = "tonal",
    val weatherEffect: String = "snow",
    val weatherIntensity: Int = 2,
    val hideStories: Boolean = false,
    val hidePromos: Boolean = true,
    val hideGifts: Boolean = false,
    val hideReactions: Boolean = false,
    val tonalMode: Boolean = true,
    val expressiveMotion: Boolean = true
) {
    fun toJson(): JSONObject = JSONObject().apply {
        put("themeMode", themeMode)
        put("palette", palette)
        put("customHex", customHex)
        put("bubbleStyle", bubbleStyle)
        put("cornerRadius", cornerRadius)
        put("density", density)
        put("fontScale", fontScale)
        put("fontFamily", fontFamily)
        put("avatarShape", avatarShape)
        put("wallpaperStyle", wallpaperStyle)
        put("weatherEffect", weatherEffect)
        put("weatherIntensity", weatherIntensity)
        put("hideStories", hideStories)
        put("hidePromos", hidePromos)
        put("hideGifts", hideGifts)
        put("hideReactions", hideReactions)
        put("tonalMode", tonalMode)
        put("expressiveMotion", expressiveMotion)
    }

    companion object {
        private val THEME_MODES = setOf("system", "light", "dark", "amoled")
        private val PALETTES = setOf("dynamic", "violet", "cobalt", "mint", "coral", "amber", "cyan", "custom")
        private val BUBBLES = setOf("expressive", "pill", "clean", "flat")
        private val DENSITIES = setOf("default", "compact")
        private val FONT_FAMILIES = setOf("system", "rounded", "mono")
        private val AVATAR_SHAPES = setOf("circle", "squircle", "rounded")
        private val WALLPAPERS = setOf("tonal", "gradient", "plain")
        private val WEATHER_EFFECTS = setOf("none", "snow", "rain", "sakura", "fireflies", "aurora")

        fun normalizeHex(input: String): String {
            val cleaned = input.trim().removePrefix("#")
            return if (cleaned.matches(Regex("^[0-9a-fA-F]{6}$"))) {
                "#${cleaned.uppercase()}"
            } else {
                "#65558F"
            }
        }

        fun fromJson(json: JSONObject, fallback: CrourPrefs = CrourPrefs()): CrourPrefs {
            val theme = json.optString("themeMode", fallback.themeMode)
            val pal = json.optString("palette", fallback.palette)
            val hex = normalizeHex(json.optString("customHex", fallback.customHex))
            val bubble = json.optString("bubbleStyle", fallback.bubbleStyle)
            val radius = json.optInt("cornerRadius", fallback.cornerRadius).coerceIn(8, 28)
            val dens = json.optString("density", fallback.density)
            val font = json.optInt("fontScale", fallback.fontScale).coerceIn(85, 120)
            val fontFam = json.optString("fontFamily", fallback.fontFamily)
            val avatar = json.optString("avatarShape", fallback.avatarShape)
            val wallpaper = json.optString("wallpaperStyle", fallback.wallpaperStyle)
            val weather = json.optString("weatherEffect", fallback.weatherEffect)
            val intensity = json.optInt("weatherIntensity", fallback.weatherIntensity).coerceIn(1, 3)
            return CrourPrefs(
                themeMode = if (theme in THEME_MODES) theme else fallback.themeMode,
                palette = if (pal in PALETTES) pal else fallback.palette,
                customHex = hex,
                bubbleStyle = if (bubble in BUBBLES) bubble else fallback.bubbleStyle,
                cornerRadius = radius,
                density = if (dens in DENSITIES) dens else fallback.density,
                fontScale = font,
                fontFamily = if (fontFam in FONT_FAMILIES) fontFam else fallback.fontFamily,
                avatarShape = if (avatar in AVATAR_SHAPES) avatar else fallback.avatarShape,
                wallpaperStyle = if (wallpaper in WALLPAPERS) wallpaper else fallback.wallpaperStyle,
                weatherEffect = if (weather in WEATHER_EFFECTS) weather else fallback.weatherEffect,
                weatherIntensity = intensity,
                hideStories = json.optBoolean("hideStories", fallback.hideStories),
                hidePromos = json.optBoolean("hidePromos", fallback.hidePromos),
                hideGifts = json.optBoolean("hideGifts", fallback.hideGifts),
                hideReactions = json.optBoolean("hideReactions", fallback.hideReactions),
                tonalMode = json.optBoolean("tonalMode", fallback.tonalMode),
                expressiveMotion = json.optBoolean("expressiveMotion", fallback.expressiveMotion)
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
