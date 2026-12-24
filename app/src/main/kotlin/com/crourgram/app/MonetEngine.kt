package com.crourgram.app

import android.content.Context
import android.os.Build
import org.json.JSONObject
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt

data class MonetTokens(
    val isDark: Boolean,
    val isAmoled: Boolean,
    val surfaceInt: Int,
    val primary: String,
    val onPrimary: String,
    val primaryContainer: String,
    val onPrimaryContainer: String,
    val secondaryContainer: String,
    val onSecondaryContainer: String,
    val tertiary: String,
    val tertiaryContainer: String,
    val onTertiaryContainer: String,
    val surface: String,
    val surfaceLow: String,
    val surfaceContainer: String,
    val surfaceHigh: String,
    val surfaceHighest: String,
    val onSurface: String,
    val onSurfaceVariant: String,
    val outline: String,
    val outlineVariant: String,
    val error: String,
    val onError: String
) {
    fun toJson(): JSONObject = JSONObject().apply {
        put("isDark", isDark)
        put("isAmoled", isAmoled)
        put("primary", primary)
        put("onPrimary", onPrimary)
        put("primaryContainer", primaryContainer)
        put("onPrimaryContainer", onPrimaryContainer)
        put("secondaryContainer", secondaryContainer)
        put("onSecondaryContainer", onSecondaryContainer)
        put("tertiary", tertiary)
        put("tertiaryContainer", tertiaryContainer)
        put("onTertiaryContainer", onTertiaryContainer)
        put("surface", surface)
        put("surfaceLow", surfaceLow)
        put("surfaceContainer", surfaceContainer)
        put("surfaceHigh", surfaceHigh)
        put("surfaceHighest", surfaceHighest)
        put("onSurface", onSurface)
        put("onSurfaceVariant", onSurfaceVariant)
        put("outline", outline)
        put("outlineVariant", outlineVariant)
        put("error", error)
        put("onError", onError)
    }
}

object MonetEngine {

    private val PRESET_SEEDS = mapOf(
        "violet" to 0xFF6750A4.toInt(),
        "cobalt" to 0xFF1A65D6.toInt(),
        "mint" to 0xFF0E7A57.toInt(),
        "coral" to 0xFFC43B64.toInt(),
        "amber" to 0xFFB85E00.toInt(),
        "cyan" to 0xFF00788A.toInt()
    )

    fun resolveDarkFlag(themeMode: String, systemDark: Boolean): Boolean = when (themeMode) {
        "light" -> false
        "dark", "amoled" -> true
        else -> systemDark
    }

    fun buildTokens(context: Context, prefs: CrourPrefs, systemDark: Boolean): MonetTokens {
        val isDark = resolveDarkFlag(prefs.themeMode, systemDark)
        val isAmoled = prefs.themeMode == "amoled"
        if (prefs.palette == "dynamic" && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            return fromSystemMonet(context, isDark, isAmoled)
        }
        val seedColor = when (prefs.palette) {
            "custom" -> parseHex(prefs.customHex)
            "dynamic" -> PRESET_SEEDS["violet"]!!
            else -> PRESET_SEEDS[prefs.palette] ?: PRESET_SEEDS["violet"]!!
        }
        return fromSeedColor(seedColor, isDark, isAmoled)
    }

    fun getSwatchHexes(context: Context, prefs: CrourPrefs): JSONObject {
        val dynamicColor = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            val raw = context.getColor(android.R.color.system_accent1_500)
            val hsl = rgbToHsl(raw)
            if (hsl[1] < 0.38f) hslToRgb(hsl[0], 0.62f, 0.50f) else raw
        } else {
            PRESET_SEEDS["violet"]!!
        }
        return JSONObject().apply {
            put("dynamic", toHex(dynamicColor))
            put("violet", toHex(PRESET_SEEDS["violet"]!!))
            put("cobalt", toHex(PRESET_SEEDS["cobalt"]!!))
            put("mint", toHex(PRESET_SEEDS["mint"]!!))
            put("coral", toHex(PRESET_SEEDS["coral"]!!))
            put("amber", toHex(PRESET_SEEDS["amber"]!!))
            put("cyan", toHex(PRESET_SEEDS["cyan"]!!))
            put("custom", CrourPrefs.normalizeHex(prefs.customHex))
        }
    }

    private fun fromSystemMonet(context: Context, isDark: Boolean, isAmoled: Boolean): MonetTokens {
        val rawAccent = context.getColor(android.R.color.system_accent1_500)
        val hsl = rgbToHsl(rawAccent)
        val boostedSeed = if (hsl[1] < 0.38f) hslToRgb(hsl[0], 0.62f, 0.50f) else rawAccent
        val a1_100 = context.getColor(android.R.color.system_accent1_100)
        val a1_200 = context.getColor(android.R.color.system_accent1_200)
        val a1_600 = context.getColor(android.R.color.system_accent1_600)
        val a1_700 = context.getColor(android.R.color.system_accent1_700)
        val a1_800 = context.getColor(android.R.color.system_accent1_800)
        val a1_900 = context.getColor(android.R.color.system_accent1_900)
        val a2_100 = context.getColor(android.R.color.system_accent2_100)
        val a2_700 = context.getColor(android.R.color.system_accent2_700)
        val a2_900 = context.getColor(android.R.color.system_accent2_900)
        val a3_100 = context.getColor(android.R.color.system_accent3_100)
        val a3_200 = context.getColor(android.R.color.system_accent3_200)
        val a3_600 = context.getColor(android.R.color.system_accent3_600)
        val a3_700 = context.getColor(android.R.color.system_accent3_700)
        val a3_900 = context.getColor(android.R.color.system_accent3_900)
        val n1_10 = context.getColor(android.R.color.system_neutral1_10)
        val n1_50 = context.getColor(android.R.color.system_neutral1_50)
        val n1_100 = context.getColor(android.R.color.system_neutral1_100)
        val n1_900 = context.getColor(android.R.color.system_neutral1_900)
        val n1_1000 = context.getColor(android.R.color.system_neutral1_1000)
        val n2_100 = context.getColor(android.R.color.system_neutral2_100)
        val n2_200 = context.getColor(android.R.color.system_neutral2_200)
        val n2_600 = context.getColor(android.R.color.system_neutral2_600)
        val n2_700 = context.getColor(android.R.color.system_neutral2_700)
        val n2_800 = context.getColor(android.R.color.system_neutral2_800)

        if (hsl[1] < 0.38f) {
            return fromSeedColor(boostedSeed, isDark, isAmoled)
        }

        return if (!isDark) {
            val surface = mix(n1_10, a1_100, 0.05f)
            val surfaceLow = mix(n1_50, a1_100, 0.14f)
            val surfaceContainer = mix(n1_100, a1_100, 0.18f)
            val surfaceHigh = mix(n2_100, a1_100, 0.24f)
            val surfaceHighest = mix(n2_200, a1_200, 0.22f)
            MonetTokens(
                isDark = false,
                isAmoled = false,
                surfaceInt = surface,
                primary = toHex(a1_600),
                onPrimary = "#FFFFFF",
                primaryContainer = toHex(a1_100),
                onPrimaryContainer = toHex(a1_900),
                secondaryContainer = toHex(a2_100),
                onSecondaryContainer = toHex(a2_900),
                tertiary = toHex(a3_600),
                tertiaryContainer = toHex(a3_100),
                onTertiaryContainer = toHex(a3_900),
                surface = toHex(surface),
                surfaceLow = toHex(surfaceLow),
                surfaceContainer = toHex(surfaceContainer),
                surfaceHigh = toHex(surfaceHigh),
                surfaceHighest = toHex(surfaceHighest),
                onSurface = toHex(n1_900),
                onSurfaceVariant = toHex(n2_700),
                outline = toHex(n2_600),
                outlineVariant = toHex(mix(n2_200, surface, 0.45f)),
                error = "#B3261E",
                onError = "#FFFFFF"
            )
        } else if (isAmoled) {
            val baseBlack = 0xFF000000.toInt()
            val surfaceLow = mix(baseBlack, mix(n1_900, a1_900, 0.12f), 0.55f)
            val surfaceContainer = mix(baseBlack, mix(n1_900, a1_900, 0.16f), 0.85f)
            val surfaceHigh = mix(n1_900, mix(n2_800, a1_800, 0.14f), 0.50f)
            val surfaceHighest = mix(n2_800, mix(n2_700, a1_700, 0.14f), 0.45f)
            MonetTokens(
                isDark = true,
                isAmoled = true,
                surfaceInt = baseBlack,
                primary = toHex(a1_200),
                onPrimary = toHex(a1_800),
                primaryContainer = toHex(a1_700),
                onPrimaryContainer = toHex(a1_100),
                secondaryContainer = toHex(mix(a2_700, baseBlack, 0.18f)),
                onSecondaryContainer = toHex(a2_100),
                tertiary = toHex(a3_200),
                tertiaryContainer = toHex(a3_700),
                onTertiaryContainer = toHex(a3_100),
                surface = "#000000",
                surfaceLow = toHex(surfaceLow),
                surfaceContainer = toHex(surfaceContainer),
                surfaceHigh = toHex(surfaceHigh),
                surfaceHighest = toHex(surfaceHighest),
                onSurface = toHex(n1_50),
                onSurfaceVariant = toHex(n2_200),
                outline = toHex(n2_600),
                outlineVariant = toHex(mix(n2_800, baseBlack, 0.40f)),
                error = "#F2B8B5",
                onError = "#601410"
            )
        } else {
            val surface = mix(n1_1000, mix(n1_900, a1_900, 0.10f), 0.46f)
            val surfaceLow = mix(n1_900, a1_900, 0.10f)
            val surfaceContainer = mix(n1_900, mix(n2_800, a1_800, 0.12f), 0.36f)
            val surfaceHigh = mix(n1_900, mix(n2_700, a1_800, 0.15f), 0.44f)
            val surfaceHighest = mix(n2_800, mix(n2_700, a1_700, 0.16f), 0.58f)
            MonetTokens(
                isDark = true,
                isAmoled = false,
                surfaceInt = surface,
                primary = toHex(a1_200),
                onPrimary = toHex(a1_800),
                primaryContainer = toHex(a1_700),
                onPrimaryContainer = toHex(a1_100),
                secondaryContainer = toHex(a2_700),
                onSecondaryContainer = toHex(a2_100),
                tertiary = toHex(a3_200),
                tertiaryContainer = toHex(a3_700),
                onTertiaryContainer = toHex(a3_100),
                surface = toHex(surface),
                surfaceLow = toHex(surfaceLow),
                surfaceContainer = toHex(surfaceContainer),
                surfaceHigh = toHex(surfaceHigh),
                surfaceHighest = toHex(surfaceHighest),
                onSurface = toHex(n1_50),
                onSurfaceVariant = toHex(n2_200),
                outline = toHex(n2_600),
                outlineVariant = toHex(mix(n2_700, surface, 0.42f)),
                error = "#F2B8B5",
                onError = "#601410"
            )
        }
    }

    fun fromSeedColor(seedColor: Int, isDark: Boolean, isAmoled: Boolean): MonetTokens {
        val hsl = rgbToHsl(seedColor)
        val h = hsl[0]
        val baseSat = max(0.42f, min(0.86f, hsl[1]))
        val secSat = min(0.42f, baseSat * 0.50f)
        val neutralSat = 0.22f
        val tertiaryHue = (h + 44f) % 360f

        return if (!isDark) {
            val primaryInt = hslToRgb(h, baseSat, 0.44f)
            val surfaceInt = hslToRgb(h, neutralSat, 0.985f)
            MonetTokens(
                isDark = false,
                isAmoled = false,
                surfaceInt = surfaceInt,
                primary = toHex(primaryInt),
                onPrimary = if (relativeLuminance(primaryInt) > 0.44f) "#111116" else "#FFFFFF",
                primaryContainer = toHex(hslToRgb(h, min(0.84f, baseSat * 0.92f), 0.90f)),
                onPrimaryContainer = toHex(hslToRgb(h, min(0.86f, baseSat), 0.16f)),
                secondaryContainer = toHex(hslToRgb(h, secSat, 0.89f)),
                onSecondaryContainer = toHex(hslToRgb(h, secSat * 1.25f, 0.18f)),
                tertiary = toHex(hslToRgb(tertiaryHue, baseSat * 0.82f, 0.44f)),
                tertiaryContainer = toHex(hslToRgb(tertiaryHue, baseSat * 0.78f, 0.90f)),
                onTertiaryContainer = toHex(hslToRgb(tertiaryHue, baseSat * 0.86f, 0.16f)),
                surface = toHex(surfaceInt),
                surfaceLow = toHex(hslToRgb(h, neutralSat * 1.05f, 0.955f)),
                surfaceContainer = toHex(hslToRgb(h, neutralSat * 1.1f, 0.925f)),
                surfaceHigh = toHex(hslToRgb(h, neutralSat * 1.15f, 0.89f)),
                surfaceHighest = toHex(hslToRgb(h, neutralSat * 1.15f, 0.855f)),
                onSurface = toHex(hslToRgb(h, neutralSat * 0.75f, 0.11f)),
                onSurfaceVariant = toHex(hslToRgb(h, neutralSat * 0.9f, 0.34f)),
                outline = toHex(hslToRgb(h, neutralSat * 0.85f, 0.50f)),
                outlineVariant = toHex(hslToRgb(h, neutralSat * 0.85f, 0.84f)),
                error = "#B3261E",
                onError = "#FFFFFF"
            )
        } else if (isAmoled) {
            val primaryInt = hslToRgb(h, min(0.88f, baseSat * 0.98f), 0.78f)
            MonetTokens(
                isDark = true,
                isAmoled = true,
                surfaceInt = 0xFF000000.toInt(),
                primary = toHex(primaryInt),
                onPrimary = toHex(hslToRgb(h, baseSat, 0.16f)),
                primaryContainer = toHex(hslToRgb(h, min(0.76f, baseSat * 0.86f), 0.28f)),
                onPrimaryContainer = toHex(hslToRgb(h, min(0.88f, baseSat * 0.95f), 0.93f)),
                secondaryContainer = toHex(hslToRgb(h, secSat, 0.22f)),
                onSecondaryContainer = toHex(hslToRgb(h, secSat * 1.1f, 0.90f)),
                tertiary = toHex(hslToRgb(tertiaryHue, baseSat * 0.84f, 0.77f)),
                tertiaryContainer = toHex(hslToRgb(tertiaryHue, baseSat * 0.72f, 0.27f)),
                onTertiaryContainer = toHex(hslToRgb(tertiaryHue, baseSat * 0.86f, 0.92f)),
                surface = "#000000",
                surfaceLow = toHex(hslToRgb(h, neutralSat, 0.055f)),
                surfaceContainer = toHex(hslToRgb(h, neutralSat, 0.095f)),
                surfaceHigh = toHex(hslToRgb(h, neutralSat, 0.14f)),
                surfaceHighest = toHex(hslToRgb(h, neutralSat, 0.185f)),
                onSurface = toHex(hslToRgb(h, neutralSat * 0.55f, 0.93f)),
                onSurfaceVariant = toHex(hslToRgb(h, neutralSat * 0.8f, 0.76f)),
                outline = toHex(hslToRgb(h, neutralSat * 0.8f, 0.54f)),
                outlineVariant = toHex(hslToRgb(h, neutralSat * 0.8f, 0.19f)),
                error = "#F2B8B5",
                onError = "#601410"
            )
        } else {
            val surfaceInt = hslToRgb(h, neutralSat, 0.085f)
            val primaryInt = hslToRgb(h, min(0.88f, baseSat * 0.98f), 0.78f)
            MonetTokens(
                isDark = true,
                isAmoled = false,
                surfaceInt = surfaceInt,
                primary = toHex(primaryInt),
                onPrimary = toHex(hslToRgb(h, baseSat, 0.17f)),
                primaryContainer = toHex(hslToRgb(h, min(0.76f, baseSat * 0.86f), 0.30f)),
                onPrimaryContainer = toHex(hslToRgb(h, min(0.88f, baseSat * 0.95f), 0.93f)),
                secondaryContainer = toHex(hslToRgb(h, secSat, 0.25f)),
                onSecondaryContainer = toHex(hslToRgb(h, secSat * 1.1f, 0.90f)),
                tertiary = toHex(hslToRgb(tertiaryHue, baseSat * 0.84f, 0.77f)),
                tertiaryContainer = toHex(hslToRgb(tertiaryHue, baseSat * 0.72f, 0.29f)),
                onTertiaryContainer = toHex(hslToRgb(tertiaryHue, baseSat * 0.86f, 0.92f)),
                surface = toHex(surfaceInt),
                surfaceLow = toHex(hslToRgb(h, neutralSat, 0.12f)),
                surfaceContainer = toHex(hslToRgb(h, neutralSat, 0.155f)),
                surfaceHigh = toHex(hslToRgb(h, neutralSat, 0.195f)),
                surfaceHighest = toHex(hslToRgb(h, neutralSat, 0.24f)),
                onSurface = toHex(hslToRgb(h, neutralSat * 0.55f, 0.93f)),
                onSurfaceVariant = toHex(hslToRgb(h, neutralSat * 0.8f, 0.77f)),
                outline = toHex(hslToRgb(h, neutralSat * 0.8f, 0.56f)),
                outlineVariant = toHex(hslToRgb(h, neutralSat * 0.8f, 0.26f)),
                error = "#F2B8B5",
                onError = "#601410"
            )
        }
    }

    fun parseHex(hex: String): Int {
        val cleaned = hex.trim().removePrefix("#")
        return try {
            (0xFF000000.toInt()) or cleaned.toInt(16)
        } catch (_: Exception) {
            0xFF6750A4.toInt()
        }
    }

    fun toHex(color: Int): String = String.format("#%06X", 0xFFFFFF and color)

    fun mix(colorA: Int, colorB: Int, weightB: Float): Int {
        val w = max(0f, min(1f, weightB))
        val inv = 1f - w
        val r = (((colorA shr 16) and 0xFF) * inv + ((colorB shr 16) and 0xFF) * w).roundToInt()
        val g = (((colorA shr 8) and 0xFF) * inv + ((colorB shr 8) and 0xFF) * w).roundToInt()
        val b = ((colorA and 0xFF) * inv + (colorB and 0xFF) * w).roundToInt()
        return (0xFF shl 24) or (r shl 16) or (g shl 8) or b
    }

    fun relativeLuminance(color: Int): Float {
        val r = ((color shr 16) and 0xFF) / 255f
        val g = ((color shr 8) and 0xFF) / 255f
        val b = (color and 0xFF) / 255f
        return 0.2126f * r + 0.7152f * g + 0.0722f * b
    }

    private fun rgbToHsl(color: Int): FloatArray {
        val r = ((color shr 16) and 0xFF) / 255f
        val g = ((color shr 8) and 0xFF) / 255f
        val b = (color and 0xFF) / 255f
        val maxC = max(r, max(g, b))
        val minC = min(r, min(g, b))
        val l = (maxC + minC) / 2f
        if (maxC == minC) return floatArrayOf(0f, 0f, l)
        val d = maxC - minC
        val s = if (l > 0.5f) d / (2f - maxC - minC) else d / (maxC + minC)
        var h = when (maxC) {
            r -> (g - b) / d + (if (g < b) 6f else 0f)
            g -> (b - r) / d + 2f
            else -> (r - g) / d + 4f
        }
        h *= 60f
        return floatArrayOf(h, s, l)
    }

    private fun hslToRgb(h: Float, s: Float, l: Float): Int {
        val sat = max(0f, min(1f, s))
        val lum = max(0f, min(1f, l))
        val c = (1f - kotlin.math.abs(2f * lum - 1f)) * sat
        val hp = ((h % 360f) + 360f) % 360f / 60f
        val x = c * (1f - kotlin.math.abs(hp % 2f - 1f))
        val (r1, g1, b1) = when {
            hp < 1f -> Triple(c, x, 0f)
            hp < 2f -> Triple(x, c, 0f)
            hp < 3f -> Triple(0f, c, x)
            hp < 4f -> Triple(0f, x, c)
            hp < 5f -> Triple(x, 0f, c)
            else -> Triple(c, 0f, x)
        }
        val m = lum - c / 2f
        val r = ((r1 + m) * 255f).roundToInt().coerceIn(0, 255)
        val g = ((g1 + m) * 255f).roundToInt().coerceIn(0, 255)
        val b = ((b1 + m) * 255f).roundToInt().coerceIn(0, 255)
        return (0xFF shl 24) or (r shl 16) or (g shl 8) or b
    }
}
