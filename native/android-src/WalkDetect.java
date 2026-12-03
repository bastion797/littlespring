package app.littlespring;

import android.annotation.SuppressLint;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.os.SystemClock;
import com.google.android.gms.location.ActivityRecognition;
import com.google.android.gms.location.ActivityTransition;
import com.google.android.gms.location.ActivityTransitionEvent;
import com.google.android.gms.location.ActivityTransitionRequest;
import com.google.android.gms.location.ActivityTransitionResult;
import com.google.android.gms.location.DetectedActivity;
import java.util.ArrayList;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Automatic walk detection: Android tells us when you start and stop walking (low power, no GPS).
 * Walks of 5 minutes or more are saved on the phone with their steps; Littlespring adds them when it opens.
 */
public class WalkDetect extends BroadcastReceiver {
    private static final String PREFS = "ls_walks";
    private static final long MIN_MS = 5 * 60 * 1000L;

    private static PendingIntent pi(Context ctx) {
        int fl = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 31) fl |= PendingIntent.FLAG_MUTABLE;
        Intent i = new Intent(ctx, WalkDetect.class);
        i.setAction("app.littlespring.WALK_TRANSITION");
        return PendingIntent.getBroadcast(ctx, 7, i, fl);
    }

    @SuppressLint("MissingPermission")
    public static void register(Context ctx) {
        try {
            List<ActivityTransition> t = new ArrayList<>();
            for (int type : new int[] { DetectedActivity.WALKING, DetectedActivity.RUNNING }) {
                t.add(new ActivityTransition.Builder().setActivityType(type).setActivityTransition(ActivityTransition.ACTIVITY_TRANSITION_ENTER).build());
                t.add(new ActivityTransition.Builder().setActivityType(type).setActivityTransition(ActivityTransition.ACTIVITY_TRANSITION_EXIT).build());
            }
            ActivityRecognition.getClient(ctx).requestActivityTransitionUpdates(new ActivityTransitionRequest(t), pi(ctx));
            ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putBoolean("on", true).apply();
        } catch (Throwable e) {
            ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("err", String.valueOf(e)).apply();
        }
    }

    @SuppressLint("MissingPermission")
    public static void unregister(Context ctx) {
        try {
            ActivityRecognition.getClient(ctx).removeActivityTransitionUpdates(pi(ctx));
        } catch (Throwable ignored) {}
        ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putBoolean("on", false).remove("start").apply();
    }

    public static boolean isOn(Context ctx) {
        return ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getBoolean("on", false);
    }

    public static String walksJson(Context ctx) {
        return ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("walks", "[]");
    }

    @Override
    public void onReceive(Context ctx, Intent intent) {
        if (!ActivityTransitionResult.hasResult(intent)) return;
        final ActivityTransitionResult res = ActivityTransitionResult.extractResult(intent);
        if (res == null) return;
        final Context app = ctx.getApplicationContext();
        final PendingResult pr = goAsync();
        new Thread(() -> {
            try {
                for (ActivityTransitionEvent e : res.getTransitionEvents()) handle(app, e);
            } finally {
                pr.finish();
            }
        }).start();
    }

    private static synchronized void handle(Context ctx, ActivityTransitionEvent e) {
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        long when = System.currentTimeMillis() - (SystemClock.elapsedRealtimeNanos() - e.getElapsedRealTimeNanos()) / 1_000_000L;
        Float counter = StepStore.readOnce(ctx, 3000);
        if (counter != null) StepStore.record(ctx, counter);
        if (e.getTransitionType() == ActivityTransition.ACTIVITY_TRANSITION_ENTER) {
            if (sp.getLong("start", 0) == 0) {
                sp.edit().putLong("start", when).putFloat("c0", counter == null ? -1f : counter).putInt("type", e.getActivityType()).apply();
            }
            return;
        }
        long start = sp.getLong("start", 0);
        if (start == 0) return;
        float c0 = sp.getFloat("c0", -1f);
        int type = sp.getInt("type", DetectedActivity.WALKING);
        sp.edit().remove("start").remove("c0").remove("type").apply();
        long dur = when - start;
        if (dur < MIN_MS || dur > 4 * 3600 * 1000L) return;
        long steps = (counter != null && c0 >= 0 && counter >= c0) ? (long) (counter - c0) : -1;
        // a "walk" with almost no steps was probably a ride or a false start
        if (steps >= 0 && steps < (dur / 60000L) * 25) return;
        try {
            JSONArray a = new JSONArray(sp.getString("walks", "[]"));
            JSONObject w = new JSONObject();
            w.put("s", start);
            w.put("e", when);
            w.put("steps", steps);
            w.put("run", type == DetectedActivity.RUNNING);
            a.put(w);
            JSONArray keep = new JSONArray();
            for (int i = Math.max(0, a.length() - 300); i < a.length(); i++) keep.put(a.get(i));
            sp.edit().putString("walks", keep.toString()).apply();
        } catch (JSONException ignored) {}
    }
}
