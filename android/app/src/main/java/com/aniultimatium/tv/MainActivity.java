package com.aniultimatium.tv;

import android.app.Activity;
import android.content.pm.PackageInfo;
import android.graphics.Bitmap;
import android.graphics.Color;
import android.os.Build;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.res.Configuration;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.InputDevice;
import android.view.KeyEvent;
import android.webkit.WebResourceResponse;
import android.view.MotionEvent;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.CookieManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

/**
 * Android TV / Fire TV / tablet wrapper for the Aniultimatium web app.
 * The whole app (the same files as the Samsung .wgt) is bundled in assets/ and runs in a WebView. What the wrapper adds:
 *  - the TV launcher entry (leanback banner), a D-pad friendly full-screen window, Back and Menu handling;
 *  - popup blocking: window.open() from the movie players and ad redirects of the top page are stopped, and counted so the app can tag the source;
 *  - file:// pages may call any http(s) host (like the Samsung widget), so IPTV providers without CORS work directly.
 */
public class MainActivity extends Activity {
    private static final String START_URL = "file:///android_asset/index.html";
    private static final String PLAYER_HOST = "aniultimatium.advaithavinash404.workers.dev";      // the website: only its /player page may replace the app page (Live Sports player, see public/player.html)
    private volatile boolean adBlockOn;                                // viewer's choice on the player page (default off: some players wait for their own ads and then fail)
    private volatile boolean dreamShown;                                // flystream.net is the current page (DreamStream)
    private volatile boolean playerShown;                              // the hosted player page is the current page (read on WebView's network thread)
    private WebView web;
    private volatile TorrentServer torrents;                           // v1.59: BitTorrent engine for the Magnet Player on 127.0.0.1:11470, started only when a magnet plays
    private FrameLayout root;
    private View customView;
    private WebChromeClient.CustomViewCallback customCallback;
    private WebChromeClient chrome;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        root = new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);
        setContentView(root);

        adBlockOn = getSharedPreferences("aniu", MODE_PRIVATE).getBoolean("adblock", false);
        web = new WebView(this);
        web.setBackgroundColor(Color.parseColor("#0B0B12"));
        root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        CookieManager.getInstance().setAcceptCookie(true);
        CookieManager.getInstance().setAcceptThirdPartyCookies(web, true);   // the app runs from file://, so every site it frames (ad page, players) is third-party; the sponsor banner needs its cookie
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW);   // http IPTV streams from the bundled page
        s.setAllowFileAccess(true);
        s.setAllowFileAccessFromFileURLs(true);
        s.setAllowUniversalAccessFromFileURLs(true);                      // no CORS for the bundled page: playlists, guides and streams load directly
        s.setSupportMultipleWindows(true);                                // so popups reach onCreateWindow and can be refused
        s.setJavaScriptCanOpenWindowsAutomatically(true);
        s.setLoadWithOverviewMode(false);
        s.setUseWideViewPort(false);
        s.setTextZoom(100);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setUserAgentString(s.getUserAgentString() + " AniUltimatiumTV/" + versionName() + " (AndroidTV)");

        web.addJavascriptInterface(new Bridge(), "AniNative");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageStarted(WebView view, String url, Bitmap favicon) {
                playerShown = url != null && isPlayerPage(android.net.Uri.parse(url));
                dreamShown = url != null && isDreamPage(android.net.Uri.parse(url));
            }
            /** On the hosted player page only: requests to the pop-under / ad networks the stream players load are answered with nothing (the page and the stream are untouched). */
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                if (playerShown && adBlockOn && isAdHost(request.getUrl().getHost()))
                    return new WebResourceResponse("text/plain", "utf-8", new java.io.ByteArrayInputStream(new byte[0]));
                return null;
            }
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                if (!request.isForMainFrame()) return false;              // pages inside the movie players may navigate freely
                String u = request.getUrl().toString();
                if (u.startsWith("file:///android_asset/")) return false;
                if (isPlayerPage(request.getUrl()) || isDreamPage(request.getUrl())) return false;          // the hosted Live Sports player page and the FlyStream site (DreamStream); Back returns to the app
                notifyPopup("redirect");                                  // the top page is never allowed to leave the app (ad redirects)
                return true;
            }
            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {   // the WebView process died (low memory): reload instead of crashing the app
                getSharedPreferences("aniu", MODE_PRIVATE).edit().putLong("gone", System.currentTimeMillis()).apply();
                if (web != null) { root.removeView(web); web.destroy(); }
                web = null; recreate();
                return true;
            }
        });
        chrome = new WebChromeClient() {
            @Override
            public boolean onCreateWindow(WebView view, boolean isDialog, boolean isUserGesture, android.os.Message resultMsg) {
                notifyPopup("popup");                                     // window.open() / target=_blank from an embedded player: refused
                return false;
            }
            @Override
            public void onShowCustomView(View view, CustomViewCallback callback) {   // element.requestFullscreen()
                if (customView != null) { callback.onCustomViewHidden(); return; }
                customView = view; customCallback = callback;
                root.addView(view, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
                web.setVisibility(View.GONE);
            }
            @Override
            public void onHideCustomView() {
                if (customView == null) return;
                root.removeView(customView); customView = null;
                web.setVisibility(View.VISIBLE);
                if (customCallback != null) customCallback.onCustomViewHidden();
                customCallback = null;
                web.requestFocus();
            }
            @Override
            public Bitmap getDefaultVideoPoster() { return Bitmap.createBitmap(1, 1, Bitmap.Config.ARGB_8888); }
            @Override
            public void onPermissionRequest(PermissionRequest request) { request.deny(); }
        };
        web.setWebChromeClient(chrome);

        WebView.setWebContentsDebuggingEnabled(false);
        hideSystemBars();
        web.requestFocus();
        // After a web view crash the next load skips the opening animation (start.js reads nointro=1), so a crash can never repeat in a loop
        SharedPreferences sp = getSharedPreferences("aniu", MODE_PRIVATE);
        boolean recent = System.currentTimeMillis() - sp.getLong("gone", 0) < 90000;
        if (savedInstanceState != null && !recent) web.restoreState(savedInstanceState); else web.loadUrl(recent ? START_URL + "?nointro=1" : START_URL);
    }

    private String versionName() {
        try { PackageInfo p = getPackageManager().getPackageInfo(getPackageName(), 0); return p.versionName; } catch (Exception e) { return "1"; }
    }

    private void js(final String code) {
        if (web != null) web.post(new Runnable() { public void run() { web.evaluateJavascript(code, null); } });
    }

    /** Only the website's own /player page may replace the app page (public/player.html: Live Sports players that refuse to load under a file:// page). */
    private static boolean isPlayerPage(android.net.Uri u) {
        return "https".equals(u.getScheme()) && PLAYER_HOST.equals(u.getHost()) && u.getPath() != null && u.getPath().startsWith("/player");
    }

    // Seen loading from the Live Sports players (Matchora, SportSRC, StreamCenter, EmbedSportex): pop-under and ad networks. Analytics / anti-adblock probes (histats, googlesyndication) are left alone:
    // some players react badly when those are blocked.
    private static final String[] AD_HOSTS = { "clearonclick.com", "tonicgoverness.com", "omg10.com", "adsco.re", "xadsmart.com", "rapidadexchange.com", "usrpubtrck.com", "al5sm.com",
        "rtmark.net", "255md.com", "acscdn.com", "enteringlacquergiant.com", "popads.net", "popcash.net", "propellerads.com", "exoclick.com", "exosrv.com", "juicyads.com", "clickadu.com",
        "hilltopads.net", "adsterra.com", "highperformanceformat.com", "profitablecpmrate.com", "effectivegatecpm.com", "onclickads.net", "adcash.com" };
    static boolean isAdHost(String host) {
        if (host == null) return false;
        String h = host.toLowerCase();
        for (String a : AD_HOSTS) if (h.equals(a) || h.endsWith("." + a)) return true;
        return false;
    }

    /** One finger on the touch screen, with full pointer properties (a bare MotionEvent can be ignored by WebView, most of all on TV boxes without a touch screen). */
    private static MotionEvent touch(int action, long downTime, long eventTime, float x, float y) {
        MotionEvent.PointerProperties[] pp = new MotionEvent.PointerProperties[] { new MotionEvent.PointerProperties() };
        pp[0].id = 0; pp[0].toolType = MotionEvent.TOOL_TYPE_FINGER;
        MotionEvent.PointerCoords[] pc = new MotionEvent.PointerCoords[] { new MotionEvent.PointerCoords() };
        pc[0].x = x; pc[0].y = y; pc[0].pressure = action == MotionEvent.ACTION_UP ? 0f : 1f; pc[0].size = 1f;
        return MotionEvent.obtain(downTime, eventTime, action, 1, pp, pc, 0, 0, 1f, 1f, 0, 0, InputDevice.SOURCE_TOUCHSCREEN, 0);
    }

    /** DreamStream: flystream.net (https, the site or a sub-domain) may replace the app page as a full page. Every other outside page is still refused. */
    private static boolean isDreamPage(android.net.Uri u) {
        String h = u.getHost();
        return "https".equals(u.getScheme()) && h != null && (h.equals("flystream.net") || h.endsWith(".flystream.net"));
    }

    private boolean onDreamPage() {
        String u = web == null ? null : web.getUrl();
        return u != null && isDreamPage(android.net.Uri.parse(u));
    }

    private boolean onPlayerPage() {
        String u = web == null ? null : web.getUrl();
        return u != null && isPlayerPage(android.net.Uri.parse(u));
    }

    private void notifyPopup(String kind) {
        js("window.EA_popup&&window.EA_popup('" + kind + "')");
    }

    @SuppressWarnings("deprecation")
    private void hideSystemBars() {
        if (Build.VERSION.SDK_INT >= 30) {                                 // Android 11+: the current way to go full screen (also over notches / gesture bars)
            getWindow().setDecorFitsSystemWindows(false);
            android.view.WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) { c.hide(android.view.WindowInsets.Type.systemBars()); c.setSystemBarsBehavior(android.view.WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE); }
            return;
        }
        getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);
    }

    /** Back goes to the app's own handler (it knows about menus, players and tabs); the app calls AniNative.exit() when there is nothing left to close. */
    @Override
    public boolean dispatchKeyEvent(KeyEvent e) {
        if (e.getKeyCode() == KeyEvent.KEYCODE_BACK) {
            if (customView != null) {
                if (e.getAction() == KeyEvent.ACTION_UP && web != null) chrome.onHideCustomView();
                return true;
            }
            if (e.getAction() == KeyEvent.ACTION_UP) {
                if (onDreamPage()) { if (web.canGoBack()) web.goBack(); else web.loadUrl(START_URL + "?nointro=1"); }       // FlyStream has no Back button of its own: Back goes back through the site, then to the app
                else if (onPlayerPage() && web.canGoBack()) web.goBack();       // the hosted player page cannot go back to the app page by itself (local file): the shell does it
                else js("(function(){var e=document.createEvent('Event');e.initEvent('tizenhwkey',true,true);e.keyName='back';document.dispatchEvent(e);})()");
            }
            return true;
        }
        if (e.getKeyCode() == KeyEvent.KEYCODE_BUTTON_B) {                // game controller: B = Back
            if (e.getAction() == KeyEvent.ACTION_UP)
                js("(function(){var e=document.createEvent('Event');e.initEvent('tizenhwkey',true,true);e.keyName='back';document.dispatchEvent(e);})()");
            return true;
        }
        int mapped = mapKey(e.getKeyCode());
        if (mapped == 0 && onPlayerPage()) mapped = padKey(e.getKeyCode());          // on the hosted player page the arrows and OK drive the pointer, even while the player's frame has the keyboard
        if (mapped != 0) {                                                // keys WebView does not hand to the page: sent as the codes the app already uses
            if (e.getAction() == KeyEvent.ACTION_DOWN) js("window.EA_key&&window.EA_key(" + mapped + ")");
            return true;
        }
        return super.dispatchKeyEvent(e);
    }

    /** D-pad -> web key codes, used only on the hosted player page (public/player.html moves its pointer with them). */
    private static int padKey(int k) {
        switch (k) {
            case KeyEvent.KEYCODE_DPAD_LEFT: return 37;
            case KeyEvent.KEYCODE_DPAD_UP: return 38;
            case KeyEvent.KEYCODE_DPAD_RIGHT: return 39;
            case KeyEvent.KEYCODE_DPAD_DOWN: return 40;
            case KeyEvent.KEYCODE_DPAD_CENTER: case KeyEvent.KEYCODE_ENTER: case KeyEvent.KEYCODE_NUMPAD_ENTER: return 13;
            default: return 0;
        }
    }

    /** Android key code -> the key code the web app knows (Samsung remote codes: it was written for those first). 0 = let WebView handle it. */
    private static int mapKey(int k) {
        switch (k) {
            case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE: return 10252;
            case KeyEvent.KEYCODE_MEDIA_PLAY: return 415;
            case KeyEvent.KEYCODE_MEDIA_PAUSE: return 19;
            case KeyEvent.KEYCODE_MEDIA_STOP: return 413;
            case KeyEvent.KEYCODE_MEDIA_REWIND: return 412;
            case KeyEvent.KEYCODE_MEDIA_FAST_FORWARD: return 417;
            case KeyEvent.KEYCODE_MENU: case KeyEvent.KEYCODE_PROG_RED: return 403;       // player settings / remove card
            case KeyEvent.KEYCODE_PROG_GREEN: return 404;
            case KeyEvent.KEYCODE_PROG_YELLOW: return 405;
            case KeyEvent.KEYCODE_PROG_BLUE: return 406;
            case KeyEvent.KEYCODE_INFO: return 457;
            case KeyEvent.KEYCODE_CHANNEL_UP: case KeyEvent.KEYCODE_PAGE_UP: return 427;
            case KeyEvent.KEYCODE_CHANNEL_DOWN: case KeyEvent.KEYCODE_PAGE_DOWN: return 428;
            case KeyEvent.KEYCODE_BUTTON_A: return 13;                                  // game controller: A = OK
            default: return 0;
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) hideSystemBars();
    }

    /** Rotation, split screen and display changes are handled here (the manifest lists them), so the page is never reloaded: it just gets resized. */
    @Override
    public void onConfigurationChanged(Configuration c) {
        super.onConfigurationChanged(c);
        hideSystemBars();
        js("window.dispatchEvent(new Event('resize'))");
    }

    /** Low-memory TV boxes: when the system asks apps to trim, the web app drops its caches. */
    @Override
    public void onTrimMemory(int level) {
        super.onTrimMemory(level);
        if (level >= TRIM_MEMORY_RUNNING_LOW) js("window.EA_trim&&window.EA_trim()");
    }

    @Override
    protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        if (web != null) web.saveState(out);
    }

    @Override protected void onPause() { super.onPause(); if (web != null) web.onPause(); }
    /** Home / another app in front: stop the picture and sound (a TV must not keep playing in the background). */
    @Override protected void onStop() {
        super.onStop();
        js("var v=document.getElementById('video');if(v&&!v.paused)v.pause();");
    }
    @Override protected void onResume() { super.onResume(); if (web != null) { web.onResume(); web.requestFocus(); } }

    @Override
    protected void onDestroy() {
        if (torrents != null) { try { torrents.stop(); } catch (Throwable ignored) { } }
        if (web != null) { root.removeView(web); web.destroy(); web = null; }
        super.onDestroy();
    }

    /** What the web app can ask of the shell. */
    private class Bridge {
        @JavascriptInterface public String version() { return versionName(); }
        @JavascriptInterface public int sdk() { return Build.VERSION.SDK_INT; }
        /** A real tap at (x, y) in view pixels: the player page's pointer clicks inside a player frame with it (JavaScript cannot click inside another site's frame). Only while the hosted player page is shown.
         *  Returns false when nothing was sent, so the page can say so. */
        @JavascriptInterface public boolean tap(final float x, final float y) {
            if (web == null || !playerShown) return false;
            runOnUiThread(new Runnable() { public void run() {
                if (web == null || !onPlayerPage() || x < 0 || y < 0 || x > web.getWidth() || y > web.getHeight()) return;
                final long down = SystemClock.uptimeMillis();
                web.requestFocus();
                MotionEvent d = touch(MotionEvent.ACTION_DOWN, down, down, x, y);
                web.dispatchTouchEvent(d); d.recycle();
                final float fx = x, fy = y;
                web.postDelayed(new Runnable() { public void run() {
                    if (web == null) return;
                    MotionEvent u = touch(MotionEvent.ACTION_UP, down, SystemClock.uptimeMillis(), fx, fy);
                    web.dispatchTouchEvent(u); u.recycle();
                } }, 90);
            } });
            return true;
        }
        @JavascriptInterface public boolean adBlock() { return adBlockOn; }
        @JavascriptInterface public void setAdBlock(boolean on) { adBlockOn = on; getSharedPreferences("aniu", MODE_PRIVATE).edit().putBoolean("adblock", on).apply(); }
        @JavascriptInterface public boolean torrentEngine() {                          // the Magnet Player asks for the engine; starting twice is harmless
            synchronized (MainActivity.this) { if (torrents == null) torrents = new TorrentServer(getCacheDir()); }
            final TorrentServer t = torrents;
            new Thread(new Runnable() { public void run() { try { t.start(); } catch (Throwable ignored) { } } }, "torrent-start").start();
            return true;
        }
        @JavascriptInterface public void exit() { runOnUiThread(new Runnable() { public void run() { finish(); } }); }
    }
}
