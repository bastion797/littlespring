package app.littlespring;

import android.annotation.SuppressLint;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import com.google.android.gms.location.ActivityRecognition;
import com.google.android.gms.location.SleepSegmentEvent;
import com.google.android.gms.location.SleepSegmentRequest;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Automatic sleep tracking with Android's Sleep API (phone stillness and light; no watch needed). */
public class SleepDetect extends BroadcastReceiver {
    private static final String PREFS = "ls_sleep";

    private static PendingIntent pi(Context ctx) {
        int fl = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 31) fl |= PendingIntent.FLAG_MUTABLE;
        Intent i = new Intent(ctx, SleepDetect.class);
        i.setAction("app.littlespring.SLEEP_SEGMENT");
        return PendingIntent.getBroadcast(ctx, 9, i, fl);
    }

    @SuppressLint("MissingPermission")
    public static void register(Context ctx) {
        try {
            ActivityRecognition.getClient(ctx).requestSleepSegmentUpdates(pi(ctx), SleepSegmentRequest.getDefaultSleepSegmentRequest());
            ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putBoolean("on", true).apply();
        } catch (Throwable e) {
            ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putString("err", String.valueOf(e)).apply();
        }
    }

    @SuppressLint("MissingPermission")
    public static void unregister(Context ctx) {
        try {
            ActivityRecognition.getClient(ctx).removeSleepSegmentUpdates(pi(ctx));
        } catch (Throwable ignored) {}
        ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().putBoolean("on", false).apply();
    }

    public static boolean isOn(Context ctx) {
        return ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getBoolean("on", false);
    }

    public static String json(Context ctx) {
        return LsSec.decStr(ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("segs", null), "[]");
    }

    @Override
    public void onReceive(Context ctx, Intent intent) {
        if (!SleepSegmentEvent.hasEvents(intent)) return;
        List<SleepSegmentEvent> ev = SleepSegmentEvent.extractEvents(intent);
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        try {
            JSONArray a = new JSONArray(LsSec.decStr(sp.getString("segs", null), "[]"));
            for (SleepSegmentEvent e : ev) {
                if (e.getStatus() != SleepSegmentEvent.STATUS_SUCCESSFUL) continue;
                boolean dup = false;
                for (int i = 0; i < a.length(); i++) if (a.getJSONObject(i).optLong("s") == e.getStartTimeMillis()) dup = true;
                if (dup) continue;
                JSONObject o = new JSONObject();
                o.put("s", e.getStartTimeMillis());
                o.put("e", e.getEndTimeMillis());
                a.put(o);
            }
            JSONArray keep = new JSONArray();
            for (int i = Math.max(0, a.length() - 120); i < a.length(); i++) keep.put(a.get(i));
            sp.edit().putString("segs", LsSec.encStr(keep.toString())).apply();
        } catch (JSONException ignored) {}
    }
}
