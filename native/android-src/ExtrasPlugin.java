package app.littlespring;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.speech.tts.TextToSpeech;
import java.util.Locale;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import com.getcapacitor.PermissionState;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import org.json.JSONArray;
import org.json.JSONException;

/** Sleep detection, home-screen widget data, app lock and encrypted backup files. JS: Capacitor.nativePromise('LSExtras', ...). */
@CapacitorPlugin(name = "LSExtras", permissions = { @Permission(alias = "mic", strings = { android.Manifest.permission.RECORD_AUDIO }) })
public class ExtrasPlugin extends Plugin {

    /** Read a number sent from the page. (getLong ignores whole numbers that arrive as Integer, so read any Number.) */
    private static long num(PluginCall c, String k, long def) {
        Object v = c.getData().opt(k);
        if (v instanceof Number) return ((Number) v).longValue();
        try {
            return v == null ? def : (long) Double.parseDouble(String.valueOf(v));
        } catch (Exception e) {
            return def;
        }
    }

    private SharedPreferences prefs(String n) {
        return getContext().getSharedPreferences(n, Context.MODE_PRIVATE);
    }

    @Override
    public void load() {
        if (SleepDetect.isOn(getContext())) SleepDetect.register(getContext());
        // the key for encrypting saved data, readable by the page while it loads (added before the first page loads)
        try { getBridge().getWebView().addJavascriptInterface(new LsSec.Js(getContext()), "LsKeyNative"); } catch (Exception ignored) {}
        new Thread(() -> LsSec.sealOldClips(getContext())).start();
    }

    // ---------- Share with Storybound (js/sblink.js) ----------
    /** Hands the small "Share with Storybound" note to the Storybound app, if it is installed. Explicit broadcast, no app switch. */
    @PluginMethod
    public void sendStorybound(PluginCall call) {
        String note = call.getString("note", "");
        if (note == null || note.length() > 50000) { call.reject("bad note"); return; }
        Intent i = new Intent("app.storybound.LITTLESPRING_NOTE");
        i.setPackage("app.storybound");
        i.putExtra("note", note);
        try { getContext().sendBroadcast(i); } catch (Exception ignored) {}
        call.resolve();
    }

    // ---------- sleep ----------
    @PluginMethod
    public void getSleep(PluginCall call) {
        JSObject r = new JSObject();
        r.put("on", SleepDetect.isOn(getContext()));
        try {
            r.put("segs", new JSONArray(SleepDetect.json(getContext())));
        } catch (JSONException e) {
            r.put("segs", new JSONArray());
        }
        String err = prefs("ls_sleep").getString("err", null);
        if (err != null) r.put("err", err);
        call.resolve(r);
    }

    @PluginMethod
    public void setSleep(PluginCall call) {
        boolean on = Boolean.TRUE.equals(call.getBoolean("on", true));
        if (on) SleepDetect.register(getContext());
        else SleepDetect.unregister(getContext());
        JSObject r = new JSObject();
        r.put("on", SleepDetect.isOn(getContext()));
        call.resolve(r);
    }

    // ---------- widget ----------
    @PluginMethod
    public void setWidget(PluginCall call) {
        // 12.95: today's numbers for the widget are kept encrypted, as one bundle
        try {
            org.json.JSONObject o = new org.json.JSONObject().put("day", call.getString("day", "")).put("line", call.getString("line", "")).put("goal", num(call, "goal", 7000L))
                .put("k", num(call, "k", 0L)).put("kt", num(call, "kt", 0L)).put("p", num(call, "p", 0L)).put("pt", num(call, "pt", 0L))
                .put("w", num(call, "w", 0L)).put("wt", num(call, "wt", 8L)).put("tip", call.getString("tip", ""));
            // 12.97: the full widget bundle (habits, mood, weight, labels in the app's language)
            String js = call.getString("json", null);
            if (js != null && js.length() < 60000) try { o.put("b", new org.json.JSONObject(js)); } catch (Exception ignored) {}
            // 13.2: a new weight from the app replaces a half-stepped one on the widget, and its "Tap Save" note
            try {
                org.json.JSONObject nb = o.optJSONObject("b");
                android.content.SharedPreferences wp = WgCore.prefs(getContext());
                if (nb != null && wp.getString("wd", null) != null && !WgCore.fmtW(nb.optDouble("wlast", 0)).equals(wp.getString("wdb", ""))) {
                    android.content.SharedPreferences.Editor ed = wp.edit().remove("wd").remove("wdb");
                    if (!wp.getBoolean("mu", false)) ed.remove("m");
                    ed.apply();
                }
            } catch (Exception ignored) {}
            SharedPreferences sp = prefs("ls_widget");
            sp.edit().remove("day").remove("line").remove("goal").remove("k").remove("kt").remove("p").remove("pt").remove("w").remove("wt").remove("tip")
              .putString("data", LsSec.encStr(o.toString())).apply();
        } catch (Exception ignored) {}
        appLang(call.getString("json", null));
        WgCore.refreshAll(getContext());
        call.resolve();
    }

    /**
     * 14.7: on Android 13 and newer, the language picked in the app's settings becomes Littlespring's own language in
     * Android too, so the widget list and the app's shortcuts match it. "Follow the phone" in the app clears it again.
     */
    private void appLang(String js) {
        if (Build.VERSION.SDK_INT < 33 || js == null) return;
        try {
            String tag = new org.json.JSONObject(js).optString("applang", "");
            android.app.LocaleManager lm = getContext().getSystemService(android.app.LocaleManager.class);
            if (lm == null) return;
            android.os.LocaleList want = tag.isEmpty() ? android.os.LocaleList.getEmptyLocaleList() : android.os.LocaleList.forLanguageTags(tag);
            if (!want.toLanguageTags().equals(lm.getApplicationLocales().toLanguageTags())) lm.setApplicationLocales(want);
        } catch (Exception ignored) {}
    }

    /** 12.97: everything tapped on the widgets since the app last opened (then cleared). */
    @PluginMethod
    public void widgetEvents(PluginCall call) {
        JSObject r = new JSObject();
        r.put("ev", WgCore.take(getContext()));
        call.resolve(r);
        WgCore.refreshAll(getContext());
    }

    /** 12.97: Sprig winks on the home screen when you're done. */
    @PluginMethod
    public void sprigWink(PluginCall call) {
        LsSprigWidget.wink(getContext());
        call.resolve();
    }

    @PluginMethod
    public void takeWidgetWater(PluginCall call) {
        String[] d = new String[1];
        int n = LsWidget.takeWater(getContext(), d);
        JSObject r = new JSObject();
        r.put("n", n);
        r.put("day", d[0]);
        call.resolve(r);
    }

    // ---------- voice input ----------
    // Private first: on Android 13+ with an on-device speech model, speech is turned into text on the phone and
    // never leaves it. Otherwise (only if the user allows it) Android's speech dialog, asked to prefer offline.
    private android.speech.SpeechRecognizer sr;

    private boolean onDeviceOk() {
        return android.os.Build.VERSION.SDK_INT >= 33 && android.speech.SpeechRecognizer.isOnDeviceRecognitionAvailable(getContext());
    }

    @PluginMethod
    public void speechInfo(PluginCall call) {
        JSObject r = new JSObject();
        r.put("onDevice", onDeviceOk());
        r.put("mic", getPermissionState("mic") == PermissionState.GRANTED);
        call.resolve(r);
    }

    @PluginMethod
    public void speech(PluginCall call) {
        if (onDeviceOk()) {
            if (getPermissionState("mic") != PermissionState.GRANTED) {
                requestPermissionForAlias("mic", call, "micCb");
                return;
            }
            onDevice(call);
            return;
        }
        if (call.getBoolean("strict", true)) {
            JSObject r = new JSObject();
            r.put("text", "");
            r.put("blocked", true);
            call.resolve(r);
            return;
        }
        dialog(call);
    }

    @PermissionCallback
    private void micCb(PluginCall call) {
        if (getPermissionState("mic") == PermissionState.GRANTED) onDevice(call);
        else call.reject("mic-denied");
    }

    @PluginMethod
    public void speechStop(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            try {
                if (sr != null) sr.stopListening();
            } catch (Exception ignored) {}
        });
        call.resolve();
    }

    private void onDevice(PluginCall call) {
        call.setKeepAlive(true);
        final boolean strict = call.getBoolean("strict", true);
        getActivity().runOnUiThread(() -> {
            try {
                if (sr != null) sr.destroy();
                sr = android.speech.SpeechRecognizer.createOnDeviceSpeechRecognizer(getContext());
                final Intent i = new Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
                i.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL, android.speech.RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
                i.putExtra(android.speech.RecognizerIntent.EXTRA_MAX_RESULTS, 5);
                { String lg = call.getString("lang", ""); if (lg != null && !lg.isEmpty()) { i.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE, lg); i.putExtra("android.speech.extra.LANGUAGE_PREFERENCE", lg); } }
                i.putExtra(android.speech.RecognizerIntent.EXTRA_PREFER_OFFLINE, true);
                sr.setRecognitionListener(new android.speech.RecognitionListener() {
                    private boolean done = false;
                    private void finish(JSObject r) {
                        if (done) return;
                        done = true;
                        call.setKeepAlive(false);
                        call.resolve(r);
                        try { sr.destroy(); } catch (Exception ignored) {}
                        sr = null;
                    }
                    @Override public void onReadyForSpeech(android.os.Bundle b) {}
                    @Override public void onBeginningOfSpeech() {}
                    @Override public void onRmsChanged(float v) {}
                    @Override public void onBufferReceived(byte[] b) {}
                    @Override public void onEndOfSpeech() {}
                    @Override public void onPartialResults(android.os.Bundle b) {}
                    @Override public void onEvent(int t, android.os.Bundle b) {}
                    @Override public void onError(int e) {
                        // no on-device model for this language yet: fall back only if the user allows it
                        if ((e == 12 || e == 13) && !strict) {
                            done = true;
                            try { sr.destroy(); } catch (Exception ignored) {}
                            sr = null;
                            call.setKeepAlive(false);
                            dialog(call);
                            return;
                        }
                        JSObject r = new JSObject();
                        if (e == 13 && android.os.Build.VERSION.SDK_INT >= 34) {
                            try { sr.triggerModelDownload(i); r.put("downloading", true); } catch (Exception ignored) {}
                        }
                        r.put("text", "");
                        r.put("error", e);
                        r.put("onDevice", true);
                        if (e == 12 || e == 13) r.put("blocked", true);
                        finish(r);
                    }
                    @Override public void onResults(android.os.Bundle b) {
                        java.util.ArrayList<String> L = b.getStringArrayList(android.speech.SpeechRecognizer.RESULTS_RECOGNITION);
                        JSObject r = new JSObject();
                        JSONArray a = new JSONArray();
                        if (L != null) for (String x : L) if (x != null) a.put(x);
                        r.put("text", L != null && !L.isEmpty() && L.get(0) != null ? L.get(0) : "");
                        r.put("alts", a);
                        r.put("onDevice", true);
                        finish(r);
                    }
                });
                sr.startListening(i);
            } catch (Exception ex) {
                call.setKeepAlive(false);
                if (!strict) dialog(call);
                else call.reject("unavailable");
            }
        });
    }

    private void dialog(PluginCall call) {
        Intent i = new Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL, android.speech.RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(android.speech.RecognizerIntent.EXTRA_PROMPT, call.getString("prompt", "Say what you ate"));
        i.putExtra(android.speech.RecognizerIntent.EXTRA_MAX_RESULTS, 5);
        { String lg = call.getString("lang", ""); if (lg != null && !lg.isEmpty()) { i.putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE, lg); i.putExtra("android.speech.extra.LANGUAGE_PREFERENCE", lg); } }
        i.putExtra(android.speech.RecognizerIntent.EXTRA_PREFER_OFFLINE, true);
        if (i.resolveActivity(getContext().getPackageManager()) == null) {
            call.reject("unavailable");
            return;
        }
        try {
            startActivityForResult(call, i, "speechCb");
        } catch (Exception e) {
            call.reject("unavailable");
        }
    }

    @ActivityCallback
    private void speechCb(PluginCall call, ActivityResult res) {
        JSObject r = new JSObject();
        String txt = "";
        JSONArray a = new JSONArray();
        if (res.getResultCode() == Activity.RESULT_OK && res.getData() != null) {
            java.util.ArrayList<String> L = res.getData().getStringArrayListExtra(android.speech.RecognizerIntent.EXTRA_RESULTS);
            if (L != null) for (String x : L) if (x != null) a.put(x);
            if (L != null && !L.isEmpty() && L.get(0) != null) txt = L.get(0);
        }
        r.put("text", txt);
        r.put("alts", a);
        r.put("onDevice", false);
        call.resolve(r);
    }

    // ---------- medical records: no screenshots or Recents preview while they're open ----------
    @PluginMethod
    public void setSecure(PluginCall call) {
        final boolean on = Boolean.TRUE.equals(call.getBoolean("on", false));
        final Activity a = getActivity();
        if (a == null) {
            call.reject("Not available");
            return;
        }
        a.runOnUiThread(() -> {
            try {
                if (on) a.getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_SECURE);
                else a.getWindow().clearFlags(android.view.WindowManager.LayoutParams.FLAG_SECURE);
                JSObject r = new JSObject();
                r.put("on", on);
                call.resolve(r);
            } catch (Exception e) {
                call.reject("Not available");
            }
        });
    }

    // ---------- app lock ----------
    @PluginMethod
    public void getLock(PluginCall call) {
        JSObject r = new JSObject();
        r.put("on", prefs("ls_lock").getBoolean("on", false));
        r.put("available", MainActivity.canAuth(getContext()));
        r.put("grace", prefs("ls_lock").getLong("grace", 30000L));
        Activity a = getActivity();
        r.put("locked", a instanceof MainActivity && ((MainActivity) a).isLockedNow());
        call.resolve(r);
    }

    @PluginMethod
    public void setLockGrace(PluginCall call) {
        final long ms = num(call, "ms", 30000L);
        if (ms < 0 || ms > 4L * 3600000L) {
            call.reject("Bad value");
            return;
        }
        Activity a = getActivity();
        if (!(a instanceof MainActivity)) {
            call.reject("Not available");
            return;
        }
        // changing how long the app stays unlocked needs your fingerprint, face or PIN too
        ((MainActivity) a).confirm(WgCore.T(getContext(), "Change app lock timing"), ok -> {
            if (!ok) {
                call.reject("Not confirmed");
                return;
            }
            prefs("ls_lock").edit().putLong("grace", ms).apply();
            JSObject r = new JSObject();
            r.put("grace", ms);
            call.resolve(r);
        });
    }

    @PluginMethod
    public void setLock(PluginCall call) {
        final boolean on = Boolean.TRUE.equals(call.getBoolean("on", false));
        Activity a = getActivity();
        if (!(a instanceof MainActivity)) {
            call.reject("Not available");
            return;
        }
        ((MainActivity) a).confirm(WgCore.T(getContext(), on ? "Turn on app lock" : "Turn off app lock"), ok -> {
            if (!ok) {
                call.reject("Not confirmed");
                return;
            }
            prefs("ls_lock").edit().putBoolean("on", on).apply();
            JSObject r = new JSObject();
            r.put("on", on);
            call.resolve(r);
        });
    }

    // ---------- backup files (Google Drive or anywhere the phone can save) ----------
    @PluginMethod
    public void pickBackup(PluginCall call) {
        Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType("application/octet-stream");
        i.putExtra(Intent.EXTRA_TITLE, "littlespring-backup.lsb");
        startActivityForResult(call, i, "pickCb");
    }

    @ActivityCallback
    private void pickCb(PluginCall call, ActivityResult res) {
        if (res.getResultCode() != Activity.RESULT_OK || res.getData() == null || res.getData().getData() == null) {
            call.reject("Cancelled");
            return;
        }
        Uri u = res.getData().getData();
        try {
            getContext().getContentResolver().takePersistableUriPermission(u, Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
        } catch (Exception ignored) {}
        prefs("ls_backup").edit().putString("uri", u.toString()).apply();
        JSObject r = new JSObject();
        r.put("uri", u.toString());
        call.resolve(r);
    }

    @PluginMethod
    public void backupInfo(PluginCall call) {
        JSObject r = new JSObject();
        r.put("uri", prefs("ls_backup").getString("uri", null));
        call.resolve(r);
    }

    @PluginMethod
    public void writeBackup(PluginCall call) {
        String u = prefs("ls_backup").getString("uri", null);
        String data = call.getString("data", "");
        if (u == null) {
            call.reject("No backup file chosen");
            return;
        }
        new Thread(() -> {
            try (OutputStream os = getContext().getContentResolver().openOutputStream(Uri.parse(u), "wt")) {
                if (os == null) throw new Exception("Couldn't open the backup file");
                os.write(data.getBytes(StandardCharsets.UTF_8));
                JSObject r = new JSObject();
                r.put("ok", true);
                call.resolve(r);
            } catch (Exception e) {
                call.reject("Backup failed: " + e.getMessage());
            }
        }).start();
    }

    @PluginMethod
    public void openBackup(PluginCall call) {
        Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
        i.addCategory(Intent.CATEGORY_OPENABLE);
        i.setType("*/*");
        startActivityForResult(call, i, "openCb");
    }

    @ActivityCallback
    private void openCb(PluginCall call, ActivityResult res) {
        if (res.getResultCode() != Activity.RESULT_OK || res.getData() == null || res.getData().getData() == null) {
            call.reject("Cancelled");
            return;
        }
        Uri u = res.getData().getData();
        new Thread(() -> {
            try (InputStream is = getContext().getContentResolver().openInputStream(u)) {
                ByteArrayOutputStream bo = new ByteArrayOutputStream();
                byte[] buf = new byte[16384];
                int n;
                while (is != null && (n = is.read(buf)) > 0) bo.write(buf, 0, n);
                JSObject r = new JSObject();
                r.put("data", bo.toString("UTF-8"));
                call.resolve(r);
            } catch (Exception e) {
                call.reject("Couldn't read the file: " + e.getMessage());
            }
        }).start();
    }

    // ---------- speaking (counting voice and workout coach) ----------
    private TextToSpeech tts;
    private volatile int ttsState = 0; // 0 not started, 1 starting, 2 ready, -1 not available
    private final java.util.ArrayList<String[]> ttsWait = new java.util.ArrayList<>();

    private void ttsInit() {
        if (ttsState != 0) return;
        ttsState = 1;
        tts = new TextToSpeech(getContext(), status -> {
            ttsState = status == TextToSpeech.SUCCESS ? 2 : -1;
            if (ttsState == 2) synchronized (ttsWait) { for (String[] w : ttsWait) say(w[0], w[1], Float.parseFloat(w[2]), true); ttsWait.clear(); }
        });
    }

    private void say(String text, String lang, float rate, boolean flush) {
        try {
            if (lang != null && !lang.isEmpty()) tts.setLanguage(Locale.forLanguageTag(lang));
            tts.setSpeechRate(rate);
            tts.speak(text, flush ? TextToSpeech.QUEUE_FLUSH : TextToSpeech.QUEUE_ADD, null, "ls" + System.nanoTime());
        } catch (Exception ignored) {}
    }

    @PluginMethod
    public void ttsInfo(PluginCall call) {
        ttsInit();
        JSObject r = new JSObject();
        r.put("ok", ttsState != -1);
        call.resolve(r);
    }

    @PluginMethod
    public void ttsSpeak(PluginCall call) {
        ttsInit();
        String text = call.getString("text", "");
        String lang = call.getString("lang", "");
        double rd = call.getData().optDouble("rate", 1.0);
        float rate = (float) (rd > 0 && rd < 4 ? rd : 1.0);
        boolean flush = call.getBoolean("flush", true);
        if (ttsState == 2) say(text, lang, rate, flush);
        else if (ttsState == 1) synchronized (ttsWait) { ttsWait.add(new String[] { text, lang, String.valueOf(rate) }); }
        call.resolve();
    }

    @PluginMethod
    public void ttsStop(PluginCall call) {
        try { if (tts != null) tts.stop(); } catch (Exception ignored) {}
        call.resolve();
    }

    // ---------- the media player in the notification shade and on the lock screen ----------
    @PluginMethod
    public void mediaShow(PluginCall call) {
        Intent i = new Intent(getContext(), SoundService.class).putExtra("title", call.getString("title", "Sleep sounds")).putExtra("text", call.getString("text", "")).putExtra("playing", call.getBoolean("playing", true)).putExtra("bg", call.getString("bg", ""));
        try {
            if (Build.VERSION.SDK_INT >= 26) getContext().startForegroundService(i); else getContext().startService(i);
            call.resolve();
        } catch (Exception e) {
            call.reject("Couldn't show the player: " + e.getMessage());
        }
    }

    /** What the sound service is doing, for a page that has just started (js/media2.js). */
    @PluginMethod
    public void mediaState(PluginCall call) {
        JSObject r = new JSObject();
        r.put("running", SoundService.running);
        r.put("playing", SoundService.playing);
        r.put("bg", SoundService.bg);
        r.put("stopped", SoundService.stopped);
        SoundService.stopped = "";
        call.resolve(r);
    }

    @PluginMethod
    public void mediaHide(PluginCall call) {
        if (SoundService.running) {
            try { getContext().startService(new Intent(getContext(), SoundService.class).putExtra("a", "hide")); } catch (Exception ignored) {}
        }
        call.resolve();
    }

    // ---------- night mode: smart alarm and snore clips (NightService) ----------
    @PluginMethod
    public void nightStart(PluginCall call) {
        if (call.getBoolean("snore", false) && getPermissionState("mic") != PermissionState.GRANTED) { requestPermissionForAlias("mic", call, "nightMicCb"); return; }
        nightGo(call);
    }
    @PermissionCallback
    private void nightMicCb(PluginCall call) { nightGo(call); }
    private void nightGo(PluginCall call) {
        try {
            Intent i = new Intent(getContext(), NightService.class).putExtra("alarm", num(call, "alarm", 0L)).putExtra("window", num(call, "window", 30L)).putExtra("snore", call.getBoolean("snore", false) && getPermissionState("mic") == PermissionState.GRANTED);
            if (Build.VERSION.SDK_INT >= 26) getContext().startForegroundService(i); else getContext().startService(i);
            JSObject r = new JSObject(); r.put("ok", true); r.put("mic", getPermissionState("mic") == PermissionState.GRANTED);
            if (Build.VERSION.SDK_INT >= 31) { android.app.AlarmManager am = (android.app.AlarmManager) getContext().getSystemService(Context.ALARM_SERVICE); r.put("exact", am.canScheduleExactAlarms()); } else r.put("exact", true);
            r.put("fsi", fsiOk());
            call.resolve(r);
        } catch (Exception e) { call.reject("night-failed: " + e.getMessage()); }
    }
    /** Android 14+: the alarm may only open full screen over the lock screen if this is allowed. */
    private boolean fsiOk() {
        try { if (Build.VERSION.SDK_INT >= 34) return ((android.app.NotificationManager) getContext().getSystemService(Context.NOTIFICATION_SERVICE)).canUseFullScreenIntent(); } catch (Exception ignored) {}
        return true;
    }
    @PluginMethod
    public void fsiPermission(PluginCall call) {
        try { if (Build.VERSION.SDK_INT >= 34) getActivity().startActivity(new Intent(android.provider.Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT, Uri.parse("package:" + getContext().getPackageName()))); } catch (Exception ignored) {}
        call.resolve();
    }
    @PluginMethod
    public void nightSnooze(PluginCall call) {
        try { getContext().startService(new Intent(getContext(), NightService.class).putExtra("a", "snooze")); } catch (Exception ignored) {}
        call.resolve();
    }
    @PluginMethod
    public void nightStop(PluginCall call) {
        try { getContext().startService(new Intent(getContext(), NightService.class).putExtra("a", "stop")); } catch (Exception ignored) {}
        call.resolve();
    }
    @PluginMethod
    public void nightStatus(PluginCall call) {
        JSObject r = new JSObject(); r.put("on", NightService.running); r.put("ringing", NightService.ringing); r.put("fsi", fsiOk()); r.put("alarm", NightService.alarmAt); r.put("start", NightService.started);
        call.resolve(r);
    }
    /** The last finished night (and clears it unless keep is true). */
    @PluginMethod
    public void nightResult(PluginCall call) {
        SharedPreferences p = NightService.prefs(getContext());
        String last = LsSec.decStr(p.getString("last", null), null);
        JSObject r = new JSObject();
        try { if (last != null) { org.json.JSONObject o = new org.json.JSONObject(last); if (o.optBoolean("done") || !NightService.running) { r.put("night", JSObject.fromJSONObject(o)); if (!call.getBoolean("keep", false)) p.edit().remove("last").apply(); } } } catch (Exception ignored) {}
        call.resolve(r);
    }
    @PluginMethod
    public void alarmPermission(PluginCall call) {
        try { if (Build.VERSION.SDK_INT >= 31) getActivity().startActivity(new Intent(android.provider.Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, Uri.parse("package:" + getContext().getPackageName()))); } catch (Exception ignored) {}
        call.resolve();
    }
    private android.media.MediaPlayer clipMp;
    private java.io.File clipFile(PluginCall call) { String f = call.getString("f", ""); if (!f.matches("snore-\\d+\\.wav")) return null; return new java.io.File(new java.io.File(getContext().getFilesDir(), "snore"), f); }
    @PluginMethod
    public void clipPlay(PluginCall call) {
        java.io.File f = clipFile(call); if (f == null || !f.exists()) { call.reject("no-clip"); return; }
        try {
            if (clipMp != null) clipMp.release();
            // clips are encrypted: decrypt into a private temporary file just for playing, removed when it ends
            java.io.File tmp = new java.io.File(getContext().getCacheDir(), "clip-play.wav"); byte[] b = LsSec.readFile(f);
            try (java.io.FileOutputStream o = new java.io.FileOutputStream(tmp)) { o.write(b); } java.util.Arrays.fill(b, (byte) 0);
            clipMp = new android.media.MediaPlayer(); clipMp.setDataSource(tmp.getAbsolutePath()); clipMp.prepare();
            long at = num(call, "at", 0L); if (at > 0 && at < clipMp.getDuration()) { if (Build.VERSION.SDK_INT >= 26) clipMp.seekTo(at, android.media.MediaPlayer.SEEK_CLOSEST); else clipMp.seekTo((int) at); }
            clipMp.setOnCompletionListener(m -> tmp.delete()); clipMp.start(); call.resolve();
        }
        catch (Exception e) { call.reject("play-failed"); }
    }
    @PluginMethod
    public void clipStop(PluginCall call) { try { if (clipMp != null) { clipMp.stop(); clipMp.release(); clipMp = null; } } catch (Exception ignored) {} new java.io.File(getContext().getCacheDir(), "clip-play.wav").delete(); call.resolve(); }
    @PluginMethod
    public void clipDelete(PluginCall call) { java.io.File f = clipFile(call); if (f != null && f.exists()) f.delete(); call.resolve(); }

    /** Does a saved clip sound like snoring? For clips recorded before the night service checked by itself. */
    @PluginMethod
    public void clipCheck(PluginCall call) {
        java.io.File f = clipFile(call); if (f == null || !f.exists()) { call.reject("no-clip"); return; }
        new Thread(() -> {
            SnoreCheck c = null;
            try {
                byte[] b = LsSec.readFile(f); short[] pcm = new short[Math.max(0, (b.length - 44) / 2)];
                java.nio.ByteBuffer.wrap(b, 44, pcm.length * 2).order(java.nio.ByteOrder.LITTLE_ENDIAN).asShortBuffer().get(pcm); java.util.Arrays.fill(b, (byte) 0);
                c = new SnoreCheck(getContext()); float s = c.score(pcm, 0);
                if (s < 0) { call.reject("no-check"); return; }
                JSObject r = new JSObject(); r.put("score", (double) s); r.put("snore", SnoreCheck.isSnore(s)); call.resolve(r);
            } catch (Exception e) { call.reject("check-failed"); } finally { if (c != null) c.close(); }
        }).start();
    }

    // ---------- your own alarm sound for the smart alarm (kept only on this phone) ----------
    private java.io.File alarmFile() { return new java.io.File(getContext().getFilesDir(), "alarm-sound"); }
    @PluginMethod
    public void alarmSoundSet(PluginCall call) {
        String d = call.getString("data", ""); String name = call.getString("name", "My sound");
        if (d.isEmpty() || d.length() > 14_000_000) { call.reject("too-big"); return; }
        java.io.File tmp = new java.io.File(getContext().getFilesDir(), "alarm-sound.tmp");
        try {
            byte[] b = android.util.Base64.decode(d, android.util.Base64.DEFAULT);
            try (java.io.FileOutputStream o = new java.io.FileOutputStream(tmp)) { o.write(b); }
            // make sure Android can actually play it before using it as the alarm
            android.media.MediaPlayer t = new android.media.MediaPlayer(); t.setDataSource(tmp.getAbsolutePath()); t.prepare(); int ms = t.getDuration(); t.release();
            java.io.File f = alarmFile(); if (f.exists()) f.delete(); if (!tmp.renameTo(f)) throw new Exception("move");
            NightService.prefs(getContext()).edit().putString("alarmSound", f.getAbsolutePath()).putString("alarmName", name).apply();
            JSObject r = new JSObject(); r.put("ms", ms); call.resolve(r);
        } catch (Exception e) { tmp.delete(); call.reject("bad-audio"); }
    }
    @PluginMethod
    public void alarmSoundClear(PluginCall call) {
        alarmSoundStopNow(); java.io.File f = alarmFile(); if (f.exists()) f.delete();
        NightService.prefs(getContext()).edit().remove("alarmSound").remove("alarmName").apply(); call.resolve();
    }
    private android.media.MediaPlayer alarmMp;
    private void alarmSoundStopNow() { try { if (alarmMp != null) { alarmMp.stop(); alarmMp.release(); } } catch (Exception ignored) {} alarmMp = null; }
    @PluginMethod
    public void alarmSoundTest(PluginCall call) {
        alarmSoundStopNow();
        try {
            java.io.File f = alarmFile(); alarmMp = new android.media.MediaPlayer();
            alarmMp.setAudioAttributes(new android.media.AudioAttributes.Builder().setUsage(android.media.AudioAttributes.USAGE_ALARM).setContentType(android.media.AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
            if (f.exists()) alarmMp.setDataSource(f.getAbsolutePath());
            else { Uri u = android.media.RingtoneManager.getDefaultUri(android.media.RingtoneManager.TYPE_ALARM); alarmMp.setDataSource(getContext(), u); }
            alarmMp.prepare(); alarmMp.start(); call.resolve();
        } catch (Exception e) { alarmSoundStopNow(); call.reject("play-failed"); }
    }
    @PluginMethod
    public void alarmSoundStop(PluginCall call) { alarmSoundStopNow(); call.resolve(); }
    @PluginMethod
    public void alarmStyle(PluginCall call) {
        String s = call.getString("style", "sound"); if (!"ramp".equals(s) && !"vibrate".equals(s)) s = "sound";
        // 12.97: sound (full / ramp / none) and vibration are chosen separately; never silent and still
        String snd = call.getString("sound", "vibrate".equals(s) ? "none" : "ramp".equals(s) ? "ramp" : "full");
        if (!"ramp".equals(snd) && !"none".equals(snd)) snd = "full";
        Boolean vb = call.getBoolean("vib", true); boolean vib = vb == null || vb || "none".equals(snd);
        NightService.prefs(getContext()).edit().putString("alarmStyle", s).putString("alarmSnd", snd).putBoolean("alarmVib", vib).apply(); call.resolve();
    }

    // ---------- print the current page (appointment summary) ----------
    @PluginMethod
    public void print(PluginCall call) {
        final String title = call.getString("title", "Littlespring");
        getActivity().runOnUiThread(() -> {
            try {
                android.print.PrintManager pm = (android.print.PrintManager) getActivity().getSystemService(Context.PRINT_SERVICE);
                pm.print(title, getBridge().getWebView().createPrintDocumentAdapter(title), new android.print.PrintAttributes.Builder().build());
                call.resolve();
            } catch (Exception e) { call.reject("print-failed"); }
        });
    }
}
