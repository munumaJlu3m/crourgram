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
        val light = MonetEngine.fromSeedColor(0xFF00639B.toInt(), isDark = false, isAmoled = false)
        val dark = MonetEngine.fromSeedColor(0xFF00639B.toInt(), isDark = true, isAmoled = false)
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
        assertEquals("#6750A4", CrourPrefs.normalizeHex("invalid"))
    }

    @Test
    fun monoAndPresetPalettesBuildDistinctTokens() {
        val rose = MonetEngine.fromSeedColor(0xFF984061.toInt(), isDark = false, isAmoled = false)
        val mono = MonetEngine.fromSeedColor(0xFF54575C.toInt(), isDark = true, isAmoled = false, isMono = true)
        assertFalse(rose.primary == mono.primary)
        assertTrue(mono.isDark)
    }
}
