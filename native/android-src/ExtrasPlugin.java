package app.littlespring;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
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
        SharedPreferences.Editor e = prefs("ls_widget").edit().putString("day", call.getString("day", "")).putString("line", call.getString("line", "")).putLong("goal", num(call, "goal", 7000L));
        e.putLong("k", num(call, "k", 0L)).putLong("kt", num(call, "kt", 0L)).putLong("p", num(call, "p", 0L)).putLong("pt", num(call, "pt", 0L))
         .putLong("w", num(call, "w", 0L)).putLong("wt", num(call, "wt", 8L)).putString("tip", call.getString("tip", ""));
        e.apply();
        LsWidget.refresh(getContext());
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
        ((MainActivity) a).confirm("Change app lock timing", ok -> {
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
        ((MainActivity) a).confirm(on ? "Turn on app lock" : "Turn off app lock", ok -> {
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
}
