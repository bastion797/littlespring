package app.littlespring;

import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.os.SystemClock;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.WebView;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
import androidx.activity.EdgeToEdge;
import androidx.biometric.BiometricManager;
import androidx.biometric.BiometricPrompt;
import androidx.core.content.ContextCompat;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    static volatile MainActivity self;
    private static final int AUTH = BiometricManager.Authenticators.BIOMETRIC_WEAK | BiometricManager.Authenticators.DEVICE_CREDENTIAL;
    private View lockView;
    private long pausedAt = 0;
    private boolean unlocked = false;
    private boolean authShowing = false;

    public interface Done {
        void run(boolean ok);
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        self = this;
        registerPlugin(StepsPlugin.class);
        registerPlugin(ExtrasPlugin.class);
        registerPlugin(DrivePlugin.class);   // 14.12: Google sign-in for Drive sync
        registerPlugin(WebPlugin.class);
        // Google Play build only: the tip jar (TipPlugin is copied in by apply-native.js when LS_PLAY=1)
        try { registerPlugin(Class.forName("app.littlespring.TipPlugin").asSubclass(com.getcapacitor.Plugin.class)); } catch (Throwable ignored) {}
        super.onCreate(savedInstanceState);
        // 15.0: the app's files come from inside the APK (plus small updates of changed files), not the live website
        WebUpdate.init(this, getBridge());
        getBridge().getWebView().postDelayed(() -> new Thread(WebUpdate::check).start(), 8000);
        EdgeToEdge.enable(this);
        // Make room for the keyboard exactly once. On Android 11+ we do it ourselves from the keyboard
        // insets, so the window must not also resize (that shrank the page twice and left an orange gap).
        // On older Android the window resizes itself, so we don't add keyboard padding there.
        if (Build.VERSION.SDK_INT >= 30) getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_ADJUST_NOTHING);
        View wv = getBridge().getWebView();
        // Let the startup chime and timer sounds play without waiting for a first tap.
        try { ((android.webkit.WebView) wv).getSettings().setMediaPlaybackRequiresUserGesture(false); } catch (Exception ignored) {}
        final View host = (View) wv.getParent();
        host.setBackgroundColor(Color.parseColor("#C2401C"));
        ViewCompat.setOnApplyWindowInsetsListener(host, (v, insets) -> {
            Insets b = insets.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            int imeB = Build.VERSION.SDK_INT >= 30 ? insets.getInsets(WindowInsetsCompat.Type.ime()).bottom : 0;
            v.setPadding(b.left, b.top, b.right, Math.max(b.bottom, imeB));
            wv.post(() -> reportKb(wv, host));
            return WindowInsetsCompat.CONSUMED;
        });
        WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView()).setAppearanceLightStatusBars(false);
        WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView()).setAppearanceLightNavigationBars(false);
        // Keyboard opened, closed, resized or moved focus: after every layout, tell the page how much of it the
        // keyboard actually covers, so sheets shrink above it and the box you're typing in can scroll into view.
        host.getViewTreeObserver().addOnGlobalLayoutListener(() -> reportKb(wv, host));
        // the keyboard sliding in or out doesn't always cause a layout, so also report when its animation ends
        ViewCompat.setWindowInsetsAnimationCallback(getWindow().getDecorView(), new androidx.core.view.WindowInsetsAnimationCompat.Callback(androidx.core.view.WindowInsetsAnimationCompat.Callback.DISPATCH_MODE_CONTINUE_ON_SUBTREE) {
            @Override public WindowInsetsCompat onProgress(WindowInsetsCompat insets, java.util.List<androidx.core.view.WindowInsetsAnimationCompat> running) { return insets; }
            @Override public void onEnd(androidx.core.view.WindowInsetsAnimationCompat animation) { wv.post(() -> reportKb(wv, host)); }
        });
        ViewCompat.requestApplyInsets(host);
        handleShortcut(getIntent(), 2500);
        handleWake(getIntent(), 2500);
    }

    @Override
    protected void onNewIntent(Intent intent) {
        super.onNewIntent(intent);
        handleShortcut(intent, 300);
        handleWake(intent, 300);
    }

    /** The night-mode alarm opens the app over the lock screen and shows the wake-up screen. */
    private void handleWake(Intent intent, long delay) {
        if (intent == null || !intent.getBooleanExtra("wake", false)) return;
        intent.removeExtra("wake");
        overLock(true);
        final WebView w = getBridge().getWebView();
        w.postDelayed(() -> w.evaluateJavascript("window.lsNightRing&&lsNightRing()", null), delay);
    }

    /** Show over the lock screen and turn the screen on while the alarm rings; switched off again when it stops. */
    void overLock(boolean on) {
        runOnUiThread(() -> {
            try {
                if (Build.VERSION.SDK_INT >= 27) { setShowWhenLocked(on); setTurnScreenOn(on); }
                else if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED | WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON);
            } catch (Exception ignored) {}
        });
    }

    /** Home-screen shortcuts (long-press the icon) open a part of the app. */
    private void handleShortcut(Intent intent, long delay) {
        if (intent == null) return;
        final String go = intent.getStringExtra("go");
        if (go == null || !go.matches("[a-z]{2,12}")) return;
        intent.removeExtra("go");
        pendingGo = go;
        getBridge().getWebView().postDelayed(this::runGo, delay);
    }

    /** 12.99: a widget or shortcut tap waits until the app is unlocked, so Say it or Bedtime isn't lost behind the lock. */
    private String pendingGo = null;
    private void runGo() {
        final String go = pendingGo;
        if (go == null) return;
        if (isLockedNow() || authShowing) return;   // unlockNow() runs it once you're in
        pendingGo = null;
        final WebView w = getBridge().getWebView();
        // the same place twice in a row (say, Bedtime two nights running) must still count: clear the old address first
        w.evaluateJavascript("(function(){var h='#" + go + "';if(location.hash===h)history.replaceState(null,'',location.pathname+location.search);location.hash=h})()", null);
    }

    static boolean canAuth(Context ctx) {
        return BiometricManager.from(ctx).canAuthenticate(AUTH) == BiometricManager.BIOMETRIC_SUCCESS;
    }

    private boolean lockOn() {
        return getSharedPreferences("ls_lock", MODE_PRIVATE).getBoolean("on", false) && canAuth(this);
    }

    @Override
    public void onPause() {
        super.onPause();
        WebUpdate.resumed = false;
        // sounds are playing: keep the page running so they carry on in the background and with the screen off
        if (SoundService.running) {
            try { WebView w = (WebView) getBridge().getWebView(); w.onResume(); w.resumeTimers(); } catch (Exception ignored) {}
        }
        // Only a pause while the app was unlocked starts the "stay unlocked" timer. A pause while the lock screen
        // is up (for example the PIN screen opening) must never count as being unlocked.
        if (unlocked && !authShowing) {
            pausedAt = SystemClock.elapsedRealtime();
            getSharedPreferences("ls_lock", MODE_PRIVATE).edit().putLong("pausedAt", pausedAt).apply();
        }
    }

    /** How long the app stays unlocked after you leave it (chosen in Settings; 30 seconds by default). */
    private long graceMs() {
        return getSharedPreferences("ls_lock", MODE_PRIVATE).getLong("grace", 30000L);
    }

    @Override
    public void onStop() {
        super.onStop();
        if (SoundService.running) {
            try { WebView w = (WebView) getBridge().getWebView(); w.onResume(); w.resumeTimers(); } catch (Exception ignored) {}
        }
    }

    @Override
    public void onDestroy() {
        if (self == this) self = null;
        super.onDestroy();
        if (!isChangingConfigurations()) SoundService.appGone();   // music carries on without the page
    }

    @Override
    public void onResume() {
        super.onResume();
        WebUpdate.resumed = true;
        // look for app file updates at most every 3 hours while the app is in use
        long chk = WebUpdate.app != null ? WebUpdate.prefs().getLong("checked", 0) : 0;
        if (chk > 0 && System.currentTimeMillis() - chk > 3 * 3600_000L) new Thread(WebUpdate::check).start();
        if (!lockOn()) {
            hideLock();
            return;
        }
        if (authShowing) return; // coming back from the fingerprint/PIN screen: let it finish
        long last = pausedAt != 0 ? pausedAt : getSharedPreferences("ls_lock", MODE_PRIVATE).getLong("pausedAt", 0L);
        long now = SystemClock.elapsedRealtime();
        boolean away = last == 0 || last > now || now - last > graceMs();
        if (!unlocked && !away) unlocked = true; // unlocked recently, even if Android restarted the app
        if (!unlocked || away) {
            unlocked = false;
            showLock();
            if (!authShowing) unlockNow();
        }
    }

    private boolean isNight() {
        return (getResources().getConfiguration().uiMode & android.content.res.Configuration.UI_MODE_NIGHT_MASK) == android.content.res.Configuration.UI_MODE_NIGHT_YES;
    }

    private int dp(float v) {
        return Math.round(v * getResources().getDisplayMetrics().density);
    }

    /** Whether the lock screen is covering the app right now (read by the page so the startup song waits). */
    public boolean isLockedNow() {
        return lockView != null && lockView.getVisibility() == View.VISIBLE;
    }

    private void unlockNow() {
        confirm(WgCore.T(this, "Unlock Littlespring"), ok -> {
            if (ok) {
                unlocked = true;
                hideLock();
                if (pendingGo != null) getBridge().getWebView().postDelayed(this::runGo, 400);
            }
        });
    }

    private void showLock() {
        boolean night = isNight();
        int bg = Color.parseColor(night ? "#17110E" : "#FFF6EE");
        int ink = Color.parseColor(night ? "#F6E7DC" : "#3A2216");
        int sub = Color.parseColor(night ? "#BFA99B" : "#7A5A48");
        if (lockView == null) {
            LinearLayout l = new LinearLayout(this);
            l.setOrientation(LinearLayout.VERTICAL);
            l.setGravity(Gravity.CENTER);
            l.setPadding(dp(32), dp(32), dp(32), dp(32));
            l.setClickable(true);
            l.setFocusable(true);
            android.widget.ImageView img = new android.widget.ImageView(this);
            img.setImageResource(getResources().getIdentifier("ls_lock_sprig", "drawable", getPackageName()));
            img.setAdjustViewBounds(true);
            img.setTag("i");
            LinearLayout.LayoutParams ip = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, dp(170));
            ip.bottomMargin = dp(18);
            l.addView(img, ip);
            TextView t = new TextView(this);
            t.setTag("t");
            t.setTextSize(26);
            t.setTypeface(android.graphics.Typeface.create("sans-serif", android.graphics.Typeface.BOLD));
            t.setGravity(Gravity.CENTER);
            l.addView(t);
            TextView s2 = new TextView(this);
            s2.setTag("s");
            s2.setTextSize(16);
            s2.setLineSpacing(0, 1.25f);
            s2.setGravity(Gravity.CENTER);
            LinearLayout.LayoutParams sp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT);
            sp.topMargin = dp(8);
            sp.bottomMargin = dp(28);
            l.addView(s2, sp);
            Button b = new Button(this);
            b.setTag("b");
            b.setAllCaps(false);
            b.setTextSize(18);
            b.setTextColor(Color.WHITE);
            b.setTypeface(android.graphics.Typeface.create("sans-serif-medium", android.graphics.Typeface.BOLD));
            android.graphics.drawable.GradientDrawable g = new android.graphics.drawable.GradientDrawable(
                android.graphics.drawable.GradientDrawable.Orientation.LEFT_RIGHT, new int[]{Color.parseColor("#FF8A4C"), Color.parseColor("#C2401C")});
            g.setCornerRadius(dp(28));
            b.setBackground(g);
            b.setStateListAnimator(null);
            b.setElevation(dp(3));
            b.setPadding(dp(40), 0, dp(40), 0);
            b.setOnClickListener(v -> unlockNow());
            l.addView(b, new LinearLayout.LayoutParams(dp(220), dp(56)));
            lockView = l;
            addContentView(l, new ViewGroup.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        }
        lockView.setBackgroundColor(bg);
        // 14.7: in the app's language (set each time, in case it changed)
        ((android.widget.ImageView) lockView.findViewWithTag("i")).setContentDescription(WgCore.T(this, "Sprig, asleep"));
        ((TextView) lockView.findViewWithTag("t")).setText(WgCore.T(this, "Littlespring is locked"));
        ((TextView) lockView.findViewWithTag("s")).setText(WgCore.T(this, "Sprig is keeping your data safe.") + "\n" + WgCore.T(this, "Unlock with your fingerprint, face or screen lock."));
        ((Button) lockView.findViewWithTag("b")).setText(WgCore.T(this, "Unlock"));
        ((TextView) lockView.findViewWithTag("t")).setTextColor(ink);
        ((TextView) lockView.findViewWithTag("s")).setTextColor(sub);
        WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView()).setAppearanceLightStatusBars(!night);
        WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView()).setAppearanceLightNavigationBars(!night);
        lockView.setVisibility(View.VISIBLE);
        lockView.bringToFront();
    }

    private void hideLock() {
        boolean was = isLockedNow();
        if (lockView != null) lockView.setVisibility(View.GONE);
        WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView()).setAppearanceLightStatusBars(false);
        WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView()).setAppearanceLightNavigationBars(false);
        // Tell the page it's unlocked (so the startup song can play now, not before).
        if (was) try { getBridge().triggerWindowJSEvent("lsunlock"); } catch (Exception ignored) {}
    }

    /** Asks for fingerprint, face or screen lock. */
    public void confirm(String title, Done done) {
        // The fingerprint prompt must be shown from the main (screen) thread; plugin calls arrive on a background thread.
        if (android.os.Looper.myLooper() != android.os.Looper.getMainLooper()) {
            runOnUiThread(() -> confirm(title, done));
            return;
        }
        if (isFinishing() || isDestroyed()) {
            done.run(false);
            return;
        }
        if (!canAuth(this)) {
            done.run(false);
            return;
        }
        authShowing = true;
        BiometricPrompt p = new BiometricPrompt(this, ContextCompat.getMainExecutor(this), new BiometricPrompt.AuthenticationCallback() {
            @Override
            public void onAuthenticationSucceeded(BiometricPrompt.AuthenticationResult r) {
                authShowing = false;
                done.run(true);
            }

            @Override
            public void onAuthenticationError(int code, CharSequence msg) {
                authShowing = false;
                done.run(false);
            }
        });
        try {
            p.authenticate(new BiometricPrompt.PromptInfo.Builder().setTitle(title).setSubtitle(WgCore.T(this, "Use your fingerprint, face or screen lock")).setAllowedAuthenticators(AUTH).build());
        } catch (Exception e) {
            authShowing = false;
            done.run(false);
        }
    }

    private int kbLast = -1;
    private boolean kbOpenLast = false;
    private void reportKb(View wv, View host) {
        try {
            // Use the keyboard's real size from the window insets (reliable on Android 11+, including edge-to-edge),
            // and work out how much of the web view it overlaps.
            WindowInsetsCompat wi = ViewCompat.getRootWindowInsets(getWindow().getDecorView());
            boolean open = wi != null && wi.isVisible(WindowInsetsCompat.Type.ime());
            int imeH = wi != null ? wi.getInsets(WindowInsetsCompat.Type.ime()).bottom : 0;
            int[] loc = new int[2];
            wv.getLocationOnScreen(loc);
            int screenH = getWindow().getDecorView().getHeight();
            int covered = open ? Math.max(0, loc[1] + wv.getHeight() - (screenH - imeH)) : 0;
            float d = getResources().getDisplayMetrics().density;
            int px = Math.round(covered / d);
            if (px == kbLast && open == kbOpenLast) return;
            kbLast = px; kbOpenLast = open;
            ((WebView) wv).evaluateJavascript("window.lsKb&&lsKb(" + px + "," + open + ")", null);
        } catch (Exception ignored) {}
    }
}
