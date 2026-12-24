package com.crourgram.app

import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class MonetEngineTest {

    @Test
    fun resolveDarkFlagFollowsMode() {
        assertFalse(MonetEngine.resolveDarkFlag("light", true))
        assertTrue(MonetEngine.resolveDarkFlag("dark", false))
        assertTrue(MonetEngine.resolveDarkFlag("amoled", false))
        assertTrue(MonetEngine.resolveDarkFlag("system", true))
        assertFalse(MonetEngine.resolveDarkFlag("system", false))
    }

    @Test
    fun amoledUsesPureBlackSurface() {
        val tokens = MonetEngine.fromSeedColor(0xFF6750A4.toInt(), isDark = true, isAmoled = true)
        assertEquals("#000000", tokens.surface)
        assertTrue(tokens.isDark)
        assertTrue(tokens.isAmoled)
    }

    @Test
    fun lightAndDarkContrastPolarity() {
        val light = MonetEngine.fromSeedColor(0xFF1A65D6.toInt(), isDark = false, isAmoled = false)
        val dark = MonetEngine.fromSeedColor(0xFF1A65D6.toInt(), isDark = true, isAmoled = false)
        val lightSurfaceLum = MonetEngine.relativeLuminance(MonetEngine.parseHex(light.surface))
        val lightTextLum = MonetEngine.relativeLuminance(MonetEngine.parseHex(light.onSurface))
        val darkSurfaceLum = MonetEngine.relativeLuminance(MonetEngine.parseHex(dark.surface))
        val darkTextLum = MonetEngine.relativeLuminance(MonetEngine.parseHex(dark.onSurface))
        assertTrue(lightSurfaceLum > lightTextLum)
        assertTrue(darkTextLum > darkSurfaceLum)
    }

    @Test
    fun normalizeHexHandlesInvalidValues() {
        assertEquals("#1A2B3C", CrourPrefs.normalizeHex("1a2b3c"))
        assertEquals("#1A2B3C", CrourPrefs.normalizeHex(" #1A2B3C "))
        assertEquals("#65558F", CrourPrefs.normalizeHex("invalid"))
    }

    @Test
    fun presetPalettesProduceDistinctPrimaryColors() {
        val coral = MonetEngine.fromSeedColor(0xFFC43B64.toInt(), isDark = false, isAmoled = false)
        val cyan = MonetEngine.fromSeedColor(0xFF00788A.toInt(), isDark = true, isAmoled = false)
        assertFalse(coral.primary == cyan.primary)
        assertTrue(cyan.isDark)
    }
}
