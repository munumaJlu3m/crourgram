package com.crourgram.app

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.app.DownloadManager
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import android.content.res.Configuration
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.view.HapticFeedbackConstants
import android.view.View
import android.view.ViewGroup
import android.webkit.CookieManager
import android.webkit.PermissionRequest
import android.webkit.URLUtil
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.content.ContextCompat
import androidx.core.view.ViewCompat
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.webkit.WebViewCompat
import androidx.webkit.WebViewFeature

class MainActivity : ComponentActivity() {

    private lateinit var rootView: FrameLayout
    private lateinit var webView: WebView
    private lateinit var store: PrefStore
    private lateinit var bridge: CrourBridge
    private lateinit var cssAsset: String
    private lateinit var jsAsset: String

    private var fileUploadCallback: ValueCallback<Array<Uri>>? = null
    private var pendingPermissionRequest: PermissionRequest? = null
    private var modPanelOpen = false
    private var pageReady = false

    private val fileChooserLauncher =
        registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
            val callback = fileUploadCallback ?: return@registerForActivityResult
            fileUploadCallback = null
            val uris = if (result.resultCode == Activity.RESULT_OK && result.data != null) {
                WebChromeClient.FileChooserParams.parseResult(result.resultCode, result.data)
            } else {
                null
            }
            callback.onReceiveValue(uris)
        }

    private val mediaPermissionLauncher =
        registerForActivityResult(ActivityResultContracts.RequestMultiplePermissions()) { grants ->
            val req = pendingPermissionRequest ?: return@registerForActivityResult
            pendingPermissionRequest = null
            val allowed = grants.values.any { it }
            if (allowed) {
                req.grant(req.resources)
            } else {
                req.deny()
            }
        }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        WindowCompat.setDecorFitsSystemWindows(window, false)

        store = PrefStore(this)
        cssAsset = assets.open("crourgram.css").bufferedReader().use { it.readText() }
        jsAsset = assets.open("crourgram.js").bufferedReader().use { it.readText() }

        rootView = FrameLayout(this).apply {
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
        }
        webView = WebView(this).apply {
            layoutParams = FrameLayout.LayoutParams(
                FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT
            )
        }
        rootView.addView(webView)
        setContentView(rootView)

        bridge = CrourBridge(
            context = this,
            store = store,
            onTokensUpdated = { tokens -> runOnUiThread { applySystemBars(tokens) } },
            onHaptic = {
                runOnUiThread {
                    webView.performHapticFeedback(HapticFeedbackConstants.CLOCK_TICK)
                }
            },
            onPanelState = { open -> modPanelOpen = open }
        )

        setupInsets()
        applySystemBars(MonetEngine.buildTokens(this, store.load(), isSystemDark()))
        configureWebView()
        setupBackNavigation()

        val startUrl = resolveTargetUrl(intent) ?: TELEGRAM_WEB_URL
        webView.loadUrl(startUrl)
        handleShortcutIntent(intent)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        val url = resolveTargetUrl(intent)
        if (url != null) {
            webView.loadUrl(url)
        }
        handleShortcutIntent(intent)
    }

    override fun onConfigurationChanged(newConfig: Configuration) {
        super.onConfigurationChanged(newConfig)
        val payload = bridge.buildStatePayload().toString()
        webView.post {
            webView.evaluateJavascript("window.__crourSyncFromNative&&window.__crourSyncFromNative($payload);", null)
        }
    }

    override fun onResume() {
        super.onResume()
        webView.onResume()
    }

    override fun onPause() {
        webView.onPause()
        super.onPause()
    }

    override fun onDestroy() {
        webView.stopLoading()
        webView.destroy()
        super.onDestroy()
    }

    private fun setupInsets() {
        ViewCompat.setOnApplyWindowInsetsListener(rootView) { view, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            val ime = insets.getInsets(WindowInsetsCompat.Type.ime())
            val bottom = maxOf(bars.bottom, ime.bottom)
            view.setPadding(bars.left, bars.top, bars.right, bottom)
            insets
        }
    }

    private fun applySystemBars(tokens: MonetTokens) {
        rootView.setBackgroundColor(tokens.surfaceInt)
        webView.setBackgroundColor(tokens.surfaceInt)
        val controller = WindowInsetsControllerCompat(window, rootView)
        controller.isAppearanceLightStatusBars = !tokens.isDark
        controller.isAppearanceLightNavigationBars = !tokens.isDark
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun configureWebView() {
        val settings = webView.settings
        settings.javaScriptEnabled = true
        settings.domStorageEnabled = true
        settings.cacheMode = WebSettings.LOAD_DEFAULT
        settings.mediaPlaybackRequiresUserGesture = false
        settings.allowFileAccess = false
        settings.allowContentAccess = true
        settings.setSupportZoom(false)
        settings.builtInZoomControls = false
        settings.displayZoomControls = false
        settings.useWideViewPort = true
        settings.loadWithOverviewMode = true
        settings.mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
        settings.userAgentString = settings.userAgentString.replace("; wv", "")

        webView.overScrollMode = View.OVER_SCROLL_NEVER
        webView.isVerticalScrollBarEnabled = false
        webView.isHorizontalScrollBarEnabled = false
        if ((applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE) != 0) {
            WebView.setWebContentsDebuggingEnabled(true)
        }

        val cookies = CookieManager.getInstance()
        cookies.setAcceptCookie(true)
        cookies.setAcceptThirdPartyCookies(webView, true)

        webView.addJavascriptInterface(bridge, "CrourBridge")

        if (WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) {
            val bootScript = buildInjectionScript(bridge.buildStatePayload().toString())
            WebViewCompat.addDocumentStartJavaScript(
                webView,
                bootScript,
                setOf("https://web.telegram.org")
            )
        }

        webView.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(
                view: WebView,
                request: WebResourceRequest
            ): Boolean {
                val uri = request.url
                val host = uri.host.orEmpty().lowercase()
                val scheme = uri.scheme.orEmpty().lowercase()
                if (scheme == "https" && (host == "web.telegram.org" || host.endsWith(".telegram.org"))) {
                    return false
                }
                if (scheme == "tg") {
                    val mapped = mapTelegramDeepLink(uri)
                    if (mapped != null) {
                        view.loadUrl(mapped)
                        return true
                    }
                }
                if (scheme == "https" && (host == "t.me" || host == "telegram.me")) {
                    val mapped = mapTelegramDeepLink(uri)
                    if (mapped != null) {
                        view.loadUrl(mapped)
                        return true
                    }
                }
                openExternal(uri)
                return true
            }

            override fun onPageFinished(view: WebView, url: String?) {
                super.onPageFinished(view, url)
                pageReady = true
                val script = buildInjectionScript(bridge.buildStatePayload().toString())
                view.evaluateJavascript(script, null)
                if (intent?.action == ACTION_OPEN_SETTINGS) {
                    intent.action = Intent.ACTION_MAIN
                    view.postDelayed({
                        view.evaluateJavascript("window.__crourOpenSettings&&window.__crourOpenSettings();", null)
                    }, 350)
                }
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(
                webView: WebView,
                filePathCallback: ValueCallback<Array<Uri>>,
                fileChooserParams: FileChooserParams
            ): Boolean {
                fileUploadCallback?.onReceiveValue(null)
                fileUploadCallback = filePathCallback
                return try {
                    fileChooserLauncher.launch(fileChooserParams.createIntent())
                    true
                } catch (_: Exception) {
                    fileUploadCallback = null
                    false
                }
            }

            override fun onPermissionRequest(request: PermissionRequest) {
                val needed = mutableListOf<String>()
                for (resource in request.resources) {
                    when (resource) {
                        PermissionRequest.RESOURCE_AUDIO_CAPTURE -> {
                            if (ContextCompat.checkSelfPermission(this@MainActivity, Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                                needed += Manifest.permission.RECORD_AUDIO
                            }
                        }
                        PermissionRequest.RESOURCE_VIDEO_CAPTURE -> {
                            if (ContextCompat.checkSelfPermission(this@MainActivity, Manifest.permission.CAMERA) != PackageManager.PERMISSION_GRANTED) {
                                needed += Manifest.permission.CAMERA
                            }
                        }
                    }
                }
                if (needed.isEmpty()) {
                    request.grant(request.resources)
                } else {
                    pendingPermissionRequest = request
                    mediaPermissionLauncher.launch(needed.toTypedArray())
                }
            }
        }

        webView.setDownloadListener { url, userAgent, contentDisposition, mimeType, _ ->
            if (url.startsWith("http://") || url.startsWith("https://")) {
                val req = DownloadManager.Request(Uri.parse(url)).apply {
                    setMimeType(mimeType)
                    addRequestHeader("User-Agent", userAgent)
                    setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                    val filename = URLUtil.guessFileName(url, contentDisposition, mimeType)
                    setDestinationInExternalPublicDir(Environment.DIRECTORY_DOWNLOADS, filename)
                }
                val dm = getSystemService(DOWNLOAD_SERVICE) as DownloadManager
                dm.enqueue(req)
            }
        }
    }

    private fun setupBackNavigation() {
        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (modPanelOpen) {
                    webView.evaluateJavascript("window.__crourCloseSettings&&window.__crourCloseSettings();", null)
                    return
                }
                if (webView.canGoBack()) {
                    webView.goBack()
                    return
                }
                webView.evaluateJavascript(
                    "(function(){var b=document.querySelector('.MiddleHeader .back-button,.Settings .back-button,.Modal .modal-close-button,.MediaViewer .icon-close');if(b){b.click();return '1';}return '0';})()"
                ) { result ->
                    if (result != "\"1\"") {
                        moveTaskToBack(true)
                    }
                }
            }
        })
    }

    private fun handleShortcutIntent(intent: Intent?) {
        if (intent?.action == ACTION_OPEN_SETTINGS) {
            if (pageReady) {
                intent.action = Intent.ACTION_MAIN
                webView.post {
                    webView.evaluateJavascript("window.__crourOpenSettings&&window.__crourOpenSettings();", null)
                }
            } else {
                webView.postDelayed({
                    if (intent.action == ACTION_OPEN_SETTINGS) {
                        webView.evaluateJavascript("if(document.body&&window.__crourOpenSettings){window.__crourOpenSettings();}", null)
                    }
                }, 400)
            }
        }
    }

    private fun resolveTargetUrl(intent: Intent?): String? {
        val data = intent?.data ?: return null
        return mapTelegramDeepLink(data)
    }

    private fun mapTelegramDeepLink(uri: Uri): String? {
        val scheme = uri.scheme?.lowercase() ?: return null
        if (scheme == "tg") {
            val host = uri.host?.lowercase()
            if (host == "resolve") {
                val domain = uri.getQueryParameter("domain") ?: return TELEGRAM_WEB_URL
                val post = uri.getQueryParameter("post")
                val hash = if (post != null) "#@$domain/$post" else "#@$domain"
                return "$TELEGRAM_WEB_URL$hash"
            }
            if (host == "join") {
                val invite = uri.getQueryParameter("invite") ?: return TELEGRAM_WEB_URL
                return "$TELEGRAM_WEB_URL#+${invite}"
            }
            return TELEGRAM_WEB_URL
        }
        val host = uri.host?.lowercase()
        if (scheme == "https" && (host == "t.me" || host == "telegram.me")) {
            val segments = uri.pathSegments
            if (segments.isEmpty()) return TELEGRAM_WEB_URL
            val first = segments[0]
            if (first.startsWith("+")) {
                return "$TELEGRAM_WEB_URL#$first"
            }
            val post = segments.getOrNull(1)
            val hash = if (post != null) "#@$first/$post" else "#@$first"
            return "$TELEGRAM_WEB_URL$hash"
        }
        return null
    }

    private fun openExternal(uri: Uri) {
        try {
            startActivity(Intent(Intent.ACTION_VIEW, uri))
        } catch (_: Exception) {
        }
    }

    private fun buildInjectionScript(stateJson: String): String {
        val quotedCss = org.json.JSONObject.quote(cssAsset)
        return """
            window.__CROUR_INITIAL_STATE__ = $stateJson;
            window.__CROUR_CSS__ = $quotedCss;
            $jsAsset
        """.trimIndent()
    }

    private fun isSystemDark(): Boolean {
        val mask = resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK
        return mask == Configuration.UI_MODE_NIGHT_YES
    }

    companion object {
        private const val TELEGRAM_WEB_URL = "https://web.telegram.org/a/"
        private const val ACTION_OPEN_SETTINGS = "com.crourgram.OPEN_SETTINGS"
    }
}
