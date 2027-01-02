package app.littlespring;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.content.pm.ServiceInfo;
import android.graphics.drawable.Icon;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaPlayer;
import android.media.MediaRecorder;
import android.media.RingtoneManager;
import android.net.Uri;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;
import java.io.File;
import java.io.FileOutputStream;
import java.util.ArrayList;
import java.util.Arrays;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * Night mode: with the phone on the bed, it measures movement (motion sensor) and sound (microphone level, never
 * recorded except short snore clips if you turn that on). The smart alarm rings in a window before your alarm time
 * when you start moving (light sleep), or at the alarm time at the latest. Snore clips are saved only on this phone.
 * The night summary is kept in SharedPreferences "ls_night" for the app to read in the morning.
 */
public class NightService extends Service implements SensorEventListener {
    private static final String CH = "ls_night", CHA = "ls_alarm";
    private static final int ID = 4210, IDA = 4211;
    static volatile boolean running = false, ringing = false;
    static volatile long alarmAt = 0, windowMs = 30 * 60000L, started = 0;
    static volatile boolean snoreOn = false;
    private SensorManager sm;
    private PowerManager.WakeLock wl;
    private AudioRecord rec;
    private Thread recT;
    private MediaPlayer ring;
    private final float[] last = new float[3];
    private boolean haveLast = false;
    private double move = 0;                 // movement in the current 5-minute block
    private long blockStart = 0;
    private final ArrayList<Double> blocks = new ArrayList<>(), sounds = new ArrayList<>();
    private double soundBlock = 0; private int soundN = 0;
    private int snoreSec = 0, loudRun = 0; private final ArrayList<Long> loudHits = new ArrayList<>();
    private final JSONArray clips = new JSONArray();
    private double minuteMove = 0; private long minuteStart = 0; private final ArrayList<Double> minutes = new ArrayList<>();

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("ls_night", MODE_PRIVATE); }

    @Override public IBinder onBind(Intent i) { return null; }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        String a = intent != null ? intent.getStringExtra("a") : null;
        if ("stop".equals(a)) { finish(false); return START_NOT_STICKY; }
        if ("snooze".equals(a)) { stopRing(); alarmAt = System.currentTimeMillis() + 9 * 60000L; windowMs = 0; backupAlarm(); refresh(); prefs(this).edit().putLong("alarm", alarmAt).apply(); js("window.lsNightDone&&lsNightDone()"); return START_STICKY; }
        if ("ring".equals(a)) { if (!running) { running = true; channel(); startFg(); } startRing(); return START_STICKY; }
        if (intent != null && intent.hasExtra("alarm")) {
            alarmAt = intent.getLongExtra("alarm", 0); windowMs = intent.getLongExtra("window", 30) * 60000L; snoreOn = intent.getBooleanExtra("snore", false);
        }
        if (running) return START_STICKY;
        running = true; started = System.currentTimeMillis(); blockStart = started; minuteStart = started;
        channel();
        if (!startFg()) return START_NOT_STICKY;
        try { wl = ((PowerManager) getSystemService(POWER_SERVICE)).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "littlespring:night"); wl.setReferenceCounted(false); wl.acquire(14 * 3600000L); } catch (Exception ignored) {}
        sm = (SensorManager) getSystemService(SENSOR_SERVICE);
        Sensor acc = sm != null ? sm.getDefaultSensor(Sensor.TYPE_ACCELEROMETER) : null;
        if (acc != null) sm.registerListener(this, acc, SensorManager.SENSOR_DELAY_NORMAL);
        startMic();
        backupAlarm();
        // "woke" belongs to one night: an old one would put this night on the wrong day
        prefs(this).edit().remove("woke").putBoolean("on", true).putLong("start", started).putLong("alarm", alarmAt).apply();
        return START_STICKY;
    }

    private boolean startFg() {
        try {
            Notification n = build();
            if (Build.VERSION.SDK_INT >= 34) {
                // Android 14+: the type must match a granted permission (microphone, or activity recognition for "health")
                int type = (hasMic() ? ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE : 0)
                    | (checkSelfPermission(android.Manifest.permission.ACTIVITY_RECOGNITION) == PackageManager.PERMISSION_GRANTED ? ServiceInfo.FOREGROUND_SERVICE_TYPE_HEALTH : 0);
                if (type == 0) { running = false; stopSelf(); return false; }
                startForeground(ID, n, type);
            } else if (Build.VERSION.SDK_INT >= 30) startForeground(ID, n, hasMic() ? ServiceInfo.FOREGROUND_SERVICE_TYPE_MICROPHONE : 0);
            else startForeground(ID, n);
            return true;
        } catch (Exception e) { running = false; stopSelf(); return false; }
    }

    private boolean hasMic() { return checkSelfPermission(android.Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED; }

    /** If the service is stopped by the system, an exact alarm still rings at the alarm time. */
    private void backupAlarm() {
        if (alarmAt <= 0) return;
        try {
            AlarmManager am = (AlarmManager) getSystemService(ALARM_SERVICE);
            PendingIntent pi = PendingIntent.getService(this, 31, new Intent(this, NightService.class).putExtra("a", "ring"), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            Intent open = new Intent(this, MainActivity.class);
            PendingIntent po = PendingIntent.getActivity(this, 32, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
            if (Build.VERSION.SDK_INT < 31 || am.canScheduleExactAlarms()) am.setAlarmClock(new AlarmManager.AlarmClockInfo(alarmAt, po), pi);
            else am.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, alarmAt, pi);
        } catch (Exception ignored) {}
    }

    private void cancelBackup() {
        try {
            AlarmManager am = (AlarmManager) getSystemService(ALARM_SERVICE);
            am.cancel(PendingIntent.getService(this, 31, new Intent(this, NightService.class).putExtra("a", "ring"), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        } catch (Exception ignored) {}
    }

    @Override
    public void onSensorChanged(SensorEvent e) {
        if (haveLast) { double d = Math.abs(e.values[0] - last[0]) + Math.abs(e.values[1] - last[1]) + Math.abs(e.values[2] - last[2]); if (d > 0.08) { move += d; minuteMove += d; } }
        System.arraycopy(e.values, 0, last, 0, 3); haveLast = true;
        long now = System.currentTimeMillis();
        if (now - minuteStart >= 60000L) { minutes.add(minuteMove); minuteMove = 0; minuteStart = now; if (minutes.size() > 900) minutes.remove(0); checkSmart(now); }
        if (now - blockStart >= 5 * 60000L) { blocks.add(move); sounds.add(soundN > 0 ? soundBlock / soundN : 0); move = 0; soundBlock = 0; soundN = 0; blockStart = now; save(false); }
    }
    @Override public void onAccuracyChanged(Sensor s, int a) {}

    /** Light sleep: moving clearly more than your typical minute tonight, inside the wake window. */
    private void checkSmart(long now) {
        if (alarmAt <= 0 || ringing) return;
        if (now >= alarmAt) { startRing(); return; }
        if (windowMs <= 0 || now < alarmAt - windowMs || minutes.size() < 60) return;
        double[] s = new double[minutes.size()]; for (int i = 0; i < s.length; i++) s[i] = minutes.get(i); Arrays.sort(s);
        double med = s[s.length / 2], cur = minutes.get(minutes.size() - 1), prev = minutes.get(minutes.size() - 2);
        if (cur > Math.max(1.5, med * 3) && prev > Math.max(0.8, med * 1.5)) startRing();
    }

    /** Microphone: loudness once a second; snore-like = loud bursts that repeat at a breathing pace. */
    private void startMic() {
        if (!hasMic()) return;
        try {
            final int rate = 16000, size = Math.max(AudioRecord.getMinBufferSize(rate, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT), rate);
            rec = new AudioRecord(MediaRecorder.AudioSource.MIC, rate, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, size * 2);
            rec.startRecording();
            recT = new Thread(() -> {
                short[] buf = new short[rate]; short[] ringBuf = new short[rate * 12]; int rpos = 0; double base = 0; int baseN = 0; long lastClip = 0, lastCheck = 0; boolean snoreLike = false; SnoreCheck check = null;
                while (running && rec != null) { try {
                    int n = 0; while (n < buf.length && running) { int r = rec.read(buf, n, buf.length - n); if (r <= 0) break; n += r; }
                    if (n <= 0) continue;
                    double sum = 0; for (int i = 0; i < n; i++) { sum += (double) buf[i] * buf[i]; ringBuf[(rpos + i) % ringBuf.length] = buf[i]; }
                    rpos = (rpos + n) % ringBuf.length;
                    double db = 10 * Math.log10(sum / n + 1);
                    soundBlock += db; soundN++;
                    if (baseN < 120) { base = (base * baseN + db) / (baseN + 1); baseN++; continue; }
                    base = base * 0.995 + Math.min(db, base + 3) * 0.005;   // slowly follows the room
                    long now = System.currentTimeMillis();
                    if (db > base + 12) { loudRun++; if (loudRun == 1) { loudHits.add(now); while (!loudHits.isEmpty() && now - loudHits.get(0) > 60000L) loudHits.remove(0); } }
                    else loudRun = 0;
                    boolean rhythm = loudHits.size() >= 6 && loudHits.size() <= 30 && !ringing;
                    // the rhythm alone also fits talking, videos and alarms: ask the sound model about the last 12 seconds, at most every 10
                    if (!rhythm) snoreLike = false;
                    else if (now - lastCheck >= 10000L) { lastCheck = now; if (check == null) check = new SnoreCheck(this); snoreLike = SnoreCheck.isSnore(check.score(ringBuf, rpos)); }
                    boolean snoring = rhythm && snoreLike;
                    if (snoring) snoreSec++;
                    if (snoring && snoreOn && now - lastClip > 20 * 60000L && clips.length() < 12) { lastClip = now; saveClip(ringBuf, rpos, rate, now); }
                } catch (Exception ex) { break; } }
                if (check != null) check.close();
            });
            recT.start();
        } catch (Exception e) { rec = null; }
    }

    private void saveClip(short[] ringBuf, int pos, int rate, long at) {
        try {
            File dir = new File(getFilesDir(), "snore"); if (!dir.exists()) dir.mkdirs();
            File f = new File(dir, "snore-" + at + ".wav");
            int len = ringBuf.length; byte[] pcm = new byte[len * 2];
            for (int i = 0; i < len; i++) { short v = ringBuf[(pos + i) % len]; pcm[i * 2] = (byte) (v & 0xff); pcm[i * 2 + 1] = (byte) ((v >> 8) & 0xff); }
            // encrypted on the phone (12.92): only Littlespring can play it back
            byte[] h = wavHeader(pcm.length, rate), all = new byte[h.length + pcm.length];
            System.arraycopy(h, 0, all, 0, h.length); System.arraycopy(pcm, 0, all, h.length, pcm.length);
            LsSec.writeSealed(f, all); java.util.Arrays.fill(all, (byte) 0); java.util.Arrays.fill(pcm, (byte) 0);
            clips.put(new JSONObject().put("t", at).put("f", f.getName()).put("s", len / rate).put("k", 1));   // k 1: checked, sounds like snoring
        } catch (Exception ignored) {}
    }

    private static byte[] wavHeader(int dataLen, int rate) {
        int byteRate = rate * 2; byte[] h = new byte[44];
        String riff = "RIFF", wave = "WAVEfmt ", data = "data";
        for (int i = 0; i < 4; i++) { h[i] = (byte) riff.charAt(i); h[36 + i] = (byte) data.charAt(i); }
        for (int i = 0; i < 8; i++) h[8 + i] = (byte) wave.charAt(i);
        int[][] v = {{4, 36 + dataLen, 4}, {16, 16, 4}, {20, 1, 2}, {22, 1, 2}, {24, rate, 4}, {28, byteRate, 4}, {32, 2, 2}, {34, 16, 2}, {40, dataLen, 4}};
        for (int[] x : v) for (int i = 0; i < x[2]; i++) h[x[0] + i] = (byte) ((x[1] >> (8 * i)) & 0xff);
        return h;
    }

    private void startRing() {
        if (ringing) return; ringing = true;
        // 12.95: how the alarm wakes you: "sound" (default), "ramp" (starts quiet, full volume in about a minute) or "vibrate" (no sound)
        String style = prefs(this).getString("alarmStyle", "sound");
        // 12.97: sound and vibration mix and match; older settings fall back to the single style
        String snd = prefs(this).getString("alarmSnd", "vibrate".equals(style) ? "none" : "ramp".equals(style) ? "ramp" : "full");
        boolean vib = prefs(this).getBoolean("alarmVib", true) || "none".equals(snd);
        if (!"none".equals(snd)) try {
            Uri u = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_ALARM); if (u == null) u = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION);
            ring = new MediaPlayer(); ring.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build());
            // the sound the person picked in the app, if any; the phone's own alarm otherwise
            String own = prefs(this).getString("alarmSound", null); boolean ok = false;
            if (own != null && new java.io.File(own).exists()) { try { ring.setDataSource(own); ring.setLooping(true); ring.prepare(); ok = true; } catch (Exception e) { ring.reset(); ring.setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_ALARM).setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION).build()); } }
            if (!ok) { ring.setDataSource(this, u); ring.setLooping(true); ring.prepare(); }
            if ("ramp".equals(snd)) { ring.setVolume(0.05f, 0.05f); rampUp(); }
            ring.start();
        } catch (Exception ignored) {}
        if (vib) try {
            android.os.Vibrator v = (android.os.Vibrator) getSystemService(VIBRATOR_SERVICE);
            long[] p = {0, 700, 1000};
            if (v != null) { if (Build.VERSION.SDK_INT >= 26) v.vibrate(android.os.VibrationEffect.createWaveform(p, 0)); else v.vibrate(p, 0); }
        } catch (Exception ignored) {}
        prefs(this).edit().putLong("woke", System.currentTimeMillis()).apply();
        ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).notify(IDA, alarmNote());
        // if the app is open, show the wake-up screen right away
        js("window.lsNightRing&&lsNightRing()");
    }

    private final android.os.Handler rampH = new android.os.Handler(android.os.Looper.getMainLooper());
    private void rampUp() {
        final long t0 = System.currentTimeMillis();
        rampH.post(new Runnable() { public void run() {
            if (!ringing || ring == null) return;
            float f = Math.min(1f, 0.05f + (System.currentTimeMillis() - t0) / 60000f * 0.95f);
            try { ring.setVolume(f * f, f * f); } catch (Exception e) { return; }
            if (f < 1f) rampH.postDelayed(this, 1000);
        } });
    }

    private void js(String code) {
        try { if (MainActivity.self != null) MainActivity.self.runOnUiThread(() -> { try { MainActivity.self.getBridge().getWebView().evaluateJavascript(code, null); } catch (Exception ignored) {} }); } catch (Exception ignored) {}
    }

    private void stopRing() {
        ringing = false; rampH.removeCallbacksAndMessages(null);
        try { if (ring != null) { ring.stop(); ring.release(); } } catch (Exception ignored) {}
        ring = null;
        try { android.os.Vibrator v = (android.os.Vibrator) getSystemService(VIBRATOR_SERVICE); if (v != null) v.cancel(); } catch (Exception ignored) {}
        try { if (MainActivity.self != null) MainActivity.self.overLock(false); } catch (Exception ignored) {}
        try { ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).cancel(IDA); } catch (Exception ignored) {}
    }

    private void save(boolean done) {
        try {
            JSONArray b = new JSONArray(), s = new JSONArray();
            for (double x : blocks) b.put(Math.round(x * 10) / 10.0);
            for (double x : sounds) s.put(Math.round(x));
            SharedPreferences p = prefs(this);
            JSONObject o = new JSONObject().put("start", started).put("end", System.currentTimeMillis()).put("alarm", alarmAt).put("woke", p.getLong("woke", 0))
                .put("move", b).put("sound", s).put("snoreMin", Math.round(snoreSec / 60.0)).put("clips", clips).put("done", done);
            p.edit().putString("last", LsSec.encStr(o.toString())).putBoolean("on", !done).apply();
        } catch (Exception ignored) {}
    }

    private void finish(boolean fromSystem) {
        running = false; stopRing(); cancelBackup();
        try { if (sm != null) sm.unregisterListener(this); } catch (Exception ignored) {}
        try { if (rec != null) { rec.stop(); rec.release(); } } catch (Exception ignored) {}
        rec = null;
        if (started > 0) save(true);
        try { if (wl != null && wl.isHeld()) wl.release(); } catch (Exception ignored) {}
        try { if (MainActivity.self != null) MainActivity.self.runOnUiThread(() -> { try { MainActivity.self.getBridge().getWebView().evaluateJavascript("window.lsNightDone&&lsNightDone()", null); } catch (Exception ignored) {} }); } catch (Exception ignored) {}
        stopForeground(true); stopSelf();
    }

    @Override public void onDestroy() { if (running) finish(true); super.onDestroy(); }

    private void channel() {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            NotificationChannel c = new NotificationChannel(CH, WgCore.T(this, "Night mode"), NotificationManager.IMPORTANCE_LOW); c.setShowBadge(false); nm.createNotificationChannel(c);
            NotificationChannel a = new NotificationChannel(CHA, WgCore.T(this, "Smart alarm"), NotificationManager.IMPORTANCE_HIGH); a.setSound(null, null); nm.createNotificationChannel(a);
        }
    }

    private PendingIntent act(String a, int rq) { return PendingIntent.getService(this, rq, new Intent(this, NightService.class).putExtra("a", a), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE); }
    private PendingIntent openApp(int rq) { Intent o = new Intent(this, MainActivity.class); o.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT); return PendingIntent.getActivity(this, rq, o, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE); }
    private PendingIntent wakeApp(int rq) { Intent o = new Intent(this, MainActivity.class).putExtra("wake", true); o.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT); return PendingIntent.getActivity(this, rq, o, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE); }
    private int icon() { int ni = getResources().getIdentifier("ls_notif", "drawable", getPackageName()); return ni != 0 ? ni : getApplicationInfo().icon; }
    private String hm(long t) { return android.text.format.DateFormat.getTimeFormat(this).format(new java.util.Date(t)); }

    private Notification build() {
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CH) : new Notification.Builder(this);
        String txt = alarmAt > 0 ? (windowMs > 0 ? WgCore.T(this, "Smart alarm between {x} and {x}", hm(alarmAt - windowMs), hm(alarmAt)) : WgCore.T(this, "Alarm at {x}", hm(alarmAt))) : WgCore.T(this, "Tracking your night");
        b.setSmallIcon(icon()).setColor(0xFFC2401C).setContentTitle(WgCore.T(this, "Good night") + " 🌙").setContentText(txt).setOngoing(true).setShowWhen(false).setContentIntent(openApp(33))
            .addAction(new Notification.Action.Builder(Icon.createWithResource(this, android.R.drawable.ic_menu_close_clear_cancel), WgCore.T(this, "Stop night mode"), act("stop", 34)).build());
        if (Build.VERSION.SDK_INT >= 31) b.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
        return b.build();
    }

    private void refresh() { try { ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).notify(ID, build()); } catch (Exception ignored) {} }

    private Notification alarmNote() {
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CHA) : new Notification.Builder(this);
        b.setSmallIcon(icon()).setColor(0xFFC2401C).setContentTitle(WgCore.T(this, "Good morning") + " ☀️").setContentText(WgCore.T(this, "Time to wake up gently.")).setCategory(Notification.CATEGORY_ALARM)
            .setFullScreenIntent(wakeApp(35), true).setContentIntent(wakeApp(36)).setOngoing(true)
            .addAction(new Notification.Action.Builder(Icon.createWithResource(this, android.R.drawable.ic_menu_close_clear_cancel), WgCore.T(this, "I’m up"), act("stop", 37)).build())
            .addAction(new Notification.Action.Builder(Icon.createWithResource(this, android.R.drawable.ic_lock_idle_alarm), WgCore.T(this, "Snooze {n} min", 9), act("snooze", 38)).build());
        return b.build();
    }
}
