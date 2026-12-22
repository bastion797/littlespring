package app.littlespring;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.drawable.Icon;
import android.media.MediaMetadata;
import android.media.session.MediaSession;
import android.media.session.PlaybackState;
import android.os.Build;
import android.os.IBinder;
import android.os.Handler;
import android.os.Looper;
import android.os.PowerManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import org.json.JSONObject;

/**
 * Keeps sleep sounds, meditation and yoga audio playing when you leave the app or turn the screen off,
 * and shows a media player (play/pause and stop) in the notification shade and on the lock screen.
 * The sound itself is made by the page; this service keeps the app alive and passes your taps back to it.
 * If the app is swiped away, its page goes with it, so the service opens a tiny page of its own (bgplay.html) that
 * carries on with the same music or sleep sounds, until the app is opened again and takes over.
 */
public class SoundService extends Service {
    static final String ACT = "app.littlespring.SOUND";
    private static final String CH = "ls_sound";
    private static final int ID = 4108;
    static volatile boolean running = false;
    static volatile boolean playing = false;
    static volatile String title = "Sleep sounds";
    static volatile String text = "";
    /** What was playing, for bgplay.html (js/media2.js mpWhat); empty for meditation and yoga, which need the app. */
    static volatile String bg = "";
    /** "amb" or "mix" when Stop was tapped while the app was closed, so the app doesn't start it again. */
    static volatile String stopped = "";
    static volatile SoundService self;
    private static final Handler main = new Handler(Looper.getMainLooper());
    private WebView head;
    private MediaSession ms;
    private PowerManager.WakeLock wl;

    /** What the page asked for, or what you tapped in the notification. */
    static void send(String what) {
        try {
            final SoundService s = self;
            if (s != null && s.head != null) { s.head.evaluateJavascript("window.lsMedia&&lsMedia('" + what + "')", null); return; }
            if (MainActivity.self != null) MainActivity.self.runOnUiThread(() -> {
                try { MainActivity.self.getBridge().getWebView().evaluateJavascript("window.lsMedia&&lsMedia('" + what + "')", null); } catch (Exception ignored) {}
            });
        } catch (Exception ignored) {}
    }

    @Override
    public IBinder onBind(Intent i) { return null; }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String a = intent != null ? intent.getStringExtra("a") : null;
        if ("stop".equals(a) || "hide".equals(a)) {
            if ("stop".equals(a)) stopTapped();
            end();
            return START_NOT_STICKY;
        }
        if ("toggle".equals(a)) {
            send(playing ? "pause" : "play");
            playing = !playing;
        }
        if (intent != null && intent.hasExtra("title")) {
            title = intent.getStringExtra("title");
            text = intent.getStringExtra("text");
            playing = intent.getBooleanExtra("playing", true);
            bg = intent.getStringExtra("bg") != null ? intent.getStringExtra("bg") : "";
            stopped = "";
            closeHead();   // the app itself is playing now
        }
        self = this;
        running = true;
        channel();
        session();
        Notification n = build();
        try {
            if (Build.VERSION.SDK_INT >= 29) startForeground(ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK);
            else startForeground(ID, n);
        } catch (Exception e) {
            running = false;
            stopSelf();
            return START_NOT_STICKY;
        }
        hold();
        return START_NOT_STICKY;
    }

    private void stopTapped() {
        send("stop");
        if (head != null) stopped = kind();
    }

    private static String kind() { try { return new JSONObject(bg).optString("k", ""); } catch (Exception e) { return ""; } }

    // ---------- after the app is swiped away ----------
    @Override
    public void onTaskRemoved(Intent rootIntent) { super.onTaskRemoved(rootIntent); appGone(); }

    /** The app's page is gone (swiped away, or closed by Android): carry on without it. */
    static void appGone() {
        if (!running) return;
        main.postDelayed(() -> {
            MainActivity a = MainActivity.self;
            if (a != null && !a.isFinishing() && !a.isDestroyed()) return;   // still here, or opened again
            SoundService s = self;
            if (s == null || !running || s.head != null) return;
            if (kind().isEmpty()) s.end(); else s.openHead();
        }, 700);
    }

    private void openHead() {
        try {
            final WebView w = new WebView(this);
            w.getSettings().setJavaScriptEnabled(true);
            w.getSettings().setMediaPlaybackRequiresUserGesture(false);
            w.addJavascriptInterface(new Object() {
                @JavascriptInterface public void ended() { main.post(() -> { if (head == w) { playing = false; hold(); refresh(); } }); }
            }, "LSBg");
            w.setWebViewClient(new WebViewClient() {
                @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return WebUpdate.file(r); }
                @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return true; }
                @Override public void onPageFinished(WebView v, String url) {
                    if (head != w) return;
                    try { w.evaluateJavascript("bgGo(" + new JSONObject(bg) + "," + playing + ")", null); } catch (Exception e) { end(); }
                }
                @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) { if (head == w) end(); return true; }
            });
            head = w;
            w.loadUrl("https://" + WebUpdate.HOST + "/bgplay.html");
        } catch (Exception e) { end(); }
    }

    private void closeHead() {
        WebView w = head;
        head = null;
        if (w != null) try { w.stopLoading(); w.destroy(); } catch (Exception ignored) {}
    }

    // a light lock: the CPU keeps running so the sound and the sleep timer carry on with the screen off
    private void hold() {
        try {
            if (wl == null) {
                wl = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "littlespring:sound");
                wl.setReferenceCounted(false);
            }
            if (playing) wl.acquire(10 * 60 * 60 * 1000L); else if (wl.isHeld()) wl.release();
        } catch (Exception ignored) {}
    }

    private void session() {
        if (ms == null) {
            ms = new MediaSession(this, "Littlespring");
            ms.setCallback(new MediaSession.Callback() {
                @Override public void onPlay() { send("play"); playing = true; hold(); refresh(); }
                @Override public void onPause() { send("pause"); playing = false; hold(); refresh(); }
                @Override public void onStop() { stopTapped(); end(); }
            });
        }
        ms.setMetadata(new MediaMetadata.Builder().putString(MediaMetadata.METADATA_KEY_TITLE, title).putString(MediaMetadata.METADATA_KEY_ARTIST, text == null || text.isEmpty() ? "Littlespring" : text).build());
        ms.setPlaybackState(new PlaybackState.Builder().setActions(PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_STOP)
            .setState(playing ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED, PlaybackState.PLAYBACK_POSITION_UNKNOWN, 1f).build());
        ms.setActive(true);
    }

    private void refresh() {
        if (!running) return;
        session();
        ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).notify(ID, build());
    }

    private void channel() {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel c = new NotificationChannel(CH, WgCore.T(this, "Sounds playing"), NotificationManager.IMPORTANCE_LOW);
            c.setDescription(WgCore.T(this, "Play and stop sleep sounds, meditation and yoga from the notification and lock screen"));
            c.setShowBadge(false);
            ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).createNotificationChannel(c);
        }
    }

    private PendingIntent act(String a, int rq) {
        Intent i = new Intent(this, SoundService.class).putExtra("a", a);
        return PendingIntent.getService(this, rq, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    private Notification build() {
        Intent open = new Intent(this, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
        PendingIntent po = PendingIntent.getActivity(this, 11, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CH) : new Notification.Builder(this);
        int ni = getResources().getIdentifier("ls_notif", "drawable", getPackageName());
        int ip = android.R.drawable.ic_media_pause, iy = android.R.drawable.ic_media_play, is = android.R.drawable.ic_menu_close_clear_cancel;
        b.setSmallIcon(ni != 0 ? ni : getApplicationInfo().icon).setColor(0xFFC2401C).setContentTitle(title)
            .setContentText(text == null || text.isEmpty() ? WgCore.T(this, playing ? "Playing" : "Paused") : text)
            .setOngoing(playing).setOnlyAlertOnce(true).setShowWhen(false).setContentIntent(po).setVisibility(Notification.VISIBILITY_PUBLIC)
            .setDeleteIntent(act("stop", 23))
            .addAction(new Notification.Action.Builder(Icon.createWithResource(this, playing ? ip : iy), WgCore.T(this, playing ? "Pause" : "Play"), act("toggle", 21)).build())
            .addAction(new Notification.Action.Builder(Icon.createWithResource(this, is), WgCore.T(this, "Stop"), act("stop", 22)).build())
            .setStyle(new Notification.MediaStyle().setMediaSession(ms.getSessionToken()).setShowActionsInCompactView(0, 1));
        if (Build.VERSION.SDK_INT >= 31) b.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
        return b.build();
    }

    private void end() {
        closeHead();
        running = false;
        playing = false;
        try { if (wl != null && wl.isHeld()) wl.release(); } catch (Exception ignored) {}
        try { if (ms != null) { ms.setActive(false); ms.release(); ms = null; } } catch (Exception ignored) {}
        try { stopForeground(true); } catch (Exception ignored) {}
        stopSelf();
    }

    @Override
    public void onDestroy() {
        closeHead();
        if (self == this) self = null;
        running = false;
        try { if (wl != null && wl.isHeld()) wl.release(); } catch (Exception ignored) {}
        try { if (ms != null) ms.release(); } catch (Exception ignored) {}
        super.onDestroy();
    }
}
