package com.crourgram.app

import android.content.Context
import android.content.res.Configuration
import android.webkit.JavascriptInterface
import org.json.JSONObject

class CrourBridge(
    private val context: Context,
    private val store: PrefStore,
    private val onTokensUpdated: (MonetTokens) -> Unit,
    private val onHaptic: () -> Unit,
    private val onPanelState: (Boolean) -> Unit
) {
    fun buildStatePayload(): JSONObject {
        val prefs = store.load()
        val systemDark = isSystemDark()
        val tokens = MonetEngine.buildTokens(context, prefs, systemDark)
        val swatches = MonetEngine.getSwatchHexes(context, prefs)
        onTokensUpdated(tokens)
        return JSONObject().apply {
            put("prefs", prefs.toJson())
            put("palette", tokens.toJson())
            put("swatches", swatches)
            put("systemDark", systemDark)
            put("version", "1.0.0")
        }
    }

    @JavascriptInterface
    fun getStateJson(): String = buildStatePayload().toString()

    @JavascriptInterface
    fun updatePrefs(patchJson: String): String {
        val current = store.load()
        val next = try {
            CrourPrefs.fromJson(JSONObject(patchJson), current)
        } catch (_: Exception) {
            current
        }
        store.save(next)
        return buildStatePayload().toString()
    }

    @JavascriptInterface
    fun resetPrefs(): String {
        store.reset()
        return buildStatePayload().toString()
    }

    @JavascriptInterface
    fun hapticTick() {
        onHaptic()
    }

    @JavascriptInterface
    fun setPanelOpen(open: Boolean) {
        onPanelState(open)
    }

    private fun isSystemDark(): Boolean {
        val mask = context.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK
        return mask == Configuration.UI_MODE_NIGHT_YES
    }
}
