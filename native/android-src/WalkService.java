package app.littlespring;

import android.annotation.SuppressLint;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.ServiceInfo;
import android.location.Location;
import android.os.Build;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import com.google.android.gms.location.FusedLocationProviderClient;
import com.google.android.gms.location.LocationCallback;
import com.google.android.gms.location.LocationRequest;
import com.google.android.gms.location.LocationResult;
import com.google.android.gms.location.LocationServices;
import com.google.android.gms.location.Priority;
import java.util.Locale;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Walk tracker that keeps running with the screen off or while you use other apps.
 * Shows a "Walk in progress" notification (Android requires it) with a Stop button.
 * Steps come from the step sensor, distance from GPS (when allowed).
 */
public class WalkService extends Service {
    public static final String STOP = "app.littlespring.WALK_STOP";
    private static final String CH = "ls_walk";
    private static final int ID = 4107;
    static volatile boolean running = false;
    static volatile long t0 = 0;
    static volatile double dist = 0;
    static volatile float c0 = -1f;
    static volatile float cNow = -1f;
    static volatile boolean gps = false;
    static volatile boolean metric = false;
    private Location last;
    private FusedLocationProviderClient flc;
    private LocationCallback cb;
    private final Handler h = new Handler(Looper.getMainLooper());
    private Runnable tick;

    @Override
    public IBinder onBind(Intent i) {
        return null;
    }

    @SuppressLint("MissingPermission")
    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        if (intent != null && STOP.equals(intent.getAction())) {
            finishWalk();
            return START_NOT_STICKY;
        }
        if (running) return START_STICKY;
        gps = intent != null && intent.getBooleanExtra("gps", false);
        metric = intent != null && intent.getBooleanExtra("metric", false);
        running = true;
        t0 = System.currentTimeMillis();
        dist = 0;
        last = null;
        channel();
        Notification n = build();
        try {
            if (Build.VERSION.SDK_INT >= 34) {
                startForeground(ID, n, gps ? ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION : ServiceInfo.FOREGROUND_SERVICE_TYPE_HEALTH);
            } else if (Build.VERSION.SDK_INT >= 29 && gps) {
                startForeground(ID, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION);
            } else {
                startForeground(ID, n);
            }
        } catch (Exception e) {
            running = false;
            getSharedPreferences("ls_walks", MODE_PRIVATE).edit().putString("svc_err", String.valueOf(e)).apply();
            stopSelf();
            return START_NOT_STICKY;
        }
        new Thread(() -> {
            Float c = StepStore.readOnce(getApplicationContext(), 3000);
            c0 = c == null ? -1f : c;
            cNow = c0;
        }).start();
        if (gps) {
            try {
                flc = LocationServices.getFusedLocationProviderClient(this);
                cb = new LocationCallback() {
                    @Override
                    public void onLocationResult(LocationResult r) {
                        for (Location l : r.getLocations()) {
                            if (l.getAccuracy() > 35) continue;
                            if (last != null) {
                                float d = last.distanceTo(l);
                                if (d > 3 && d < 250) dist += d;
                            }
                            last = l;
                        }
                    }
                };
                LocationRequest req = new LocationRequest.Builder(Priority.PRIORITY_HIGH_ACCURACY, 4000).setMinUpdateDistanceMeters(4).build();
                flc.requestLocationUpdates(req, cb, Looper.getMainLooper());
            } catch (Exception e) {
                gps = false;
            }
        }
        tick = new Runnable() {
            @Override
            public void run() {
                if (!running) return;
                new Thread(() -> {
                    Float c = StepStore.readOnce(getApplicationContext(), 2000);
                    if (c != null) cNow = c;
                    h.post(() -> {
                        if (running) ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).notify(ID, build());
                    });
                }).start();
                h.postDelayed(this, 30000);
            }
        };
        h.postDelayed(tick, 30000);
        return START_STICKY;
    }

    static long steps() {
        return (c0 >= 0 && cNow >= c0) ? (long) (cNow - c0) : 0;
    }

    private void channel() {
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel c = new NotificationChannel(CH, WgCore.T(this, "Walk tracking"), NotificationManager.IMPORTANCE_LOW);
            c.setDescription(WgCore.T(this, "Shows while Littlespring is tracking a walk"));
            ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).createNotificationChannel(c);
        }
    }

    private Notification build() {
        long mins = (System.currentTimeMillis() - t0) / 60000L;
        String d = gps ? (metric ? String.format(Locale.US, " · %.2f km", dist / 1000.0) : String.format(Locale.US, " · %.2f mi", dist / 1609.34)) : "";
        String text = WgCore.T(this, "{n} min · {n} steps", mins, steps()) + d;
        Intent open = new Intent(this, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
        PendingIntent po = PendingIntent.getActivity(this, 1, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Intent stop = new Intent(this, WalkService.class).setAction(STOP);
        PendingIntent ps = PendingIntent.getService(this, 2, stop, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        Notification.Builder b = Build.VERSION.SDK_INT >= 26 ? new Notification.Builder(this, CH) : new Notification.Builder(this);
        int ni = getResources().getIdentifier("ls_notif", "drawable", getPackageName());
        b.setSmallIcon(ni != 0 ? ni : getApplicationInfo().icon).setColor(0xFFC2401C).setContentTitle("👟 " + WgCore.T(this, "Walk in progress")).setContentText(text).setOngoing(true).setOnlyAlertOnce(true).setContentIntent(po).addAction(new Notification.Action.Builder(null, WgCore.T(this, "Stop and save"), ps).build());
        if (Build.VERSION.SDK_INT >= 31) b.setForegroundServiceBehavior(Notification.FOREGROUND_SERVICE_IMMEDIATE);
        return b.build();
    }

    /** Stops tracking and saves the walk for Littlespring to pick up. */
    void finishWalk() {
        if (!running) {
            stopSelf();
            return;
        }
        running = false;
        if (tick != null) h.removeCallbacks(tick);
        try {
            if (flc != null && cb != null) flc.removeLocationUpdates(cb);
        } catch (Exception ignored) {}
        final long end = System.currentTimeMillis();
        new Thread(() -> {
            Float c = StepStore.readOnce(getApplicationContext(), 3000);
            if (c != null) {
                cNow = c;
                StepStore.record(getApplicationContext(), c);
            }
            saveResult(getApplicationContext(), t0, end, steps(), dist, gps);
            h.post(() -> {
                if (Build.VERSION.SDK_INT >= 24) stopForeground(STOP_FOREGROUND_REMOVE);
                else stopForeground(true);
                stopSelf();
            });
        }).start();
    }

    static void saveResult(Context ctx, long s, long e, long steps, double dist, boolean gps) {
        SharedPreferences sp = ctx.getSharedPreferences("ls_walks", Context.MODE_PRIVATE);
        try {
            JSONObject w = new JSONObject();
            w.put("s", s);
            w.put("e", e);
            w.put("steps", steps);
            w.put("m", Math.round(dist));
            w.put("gps", gps);
            sp.edit().putString("tracked", LsSec.encStr(w.toString())).apply();
        } catch (JSONException ignored) {}
    }

    @Override
    public void onDestroy() {
        running = false;
        if (tick != null) h.removeCallbacks(tick);
        super.onDestroy();
    }
}
