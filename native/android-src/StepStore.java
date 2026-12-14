package app.littlespring;

import android.content.Context;
import android.content.SharedPreferences;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Handler;
import android.os.HandlerThread;
import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Collections;
import java.util.Date;
import java.util.Iterator;
import java.util.List;
import java.util.Locale;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.TimeUnit;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Reads the phone's hardware step counter (counts all day, even when the app is closed, using very little battery)
 * and keeps daily totals on the phone. Littlespring reads them when it opens.
 */
public final class StepStore {
    private static final String PREFS = "ls_steps";

    private StepStore() {}

    public static boolean hasSensor(Context ctx) {
        SensorManager sm = (SensorManager) ctx.getSystemService(Context.SENSOR_SERVICE);
        return sm != null && sm.getDefaultSensor(Sensor.TYPE_STEP_COUNTER) != null;
    }

    /** Waits briefly for one reading of the cumulative step counter (steps since the phone last restarted). */
    public static Float readOnce(Context ctx, long timeoutMs) {
        SensorManager sm = (SensorManager) ctx.getSystemService(Context.SENSOR_SERVICE);
        if (sm == null) return null;
        Sensor s = sm.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
        if (s == null) return null;
        final float[] v = { -1f };
        final CountDownLatch latch = new CountDownLatch(1);
        HandlerThread ht = new HandlerThread("ls-steps");
        ht.start();
        Handler h = new Handler(ht.getLooper());
        SensorEventListener l = new SensorEventListener() {
            @Override
            public void onSensorChanged(SensorEvent e) {
                v[0] = e.values[0];
                latch.countDown();
            }

            @Override
            public void onAccuracyChanged(Sensor sensor, int accuracy) {}
        };
        sm.registerListener(l, s, SensorManager.SENSOR_DELAY_NORMAL, h);
        try {
            latch.await(timeoutMs, TimeUnit.MILLISECONDS);
        } catch (InterruptedException ignored) {}
        sm.unregisterListener(l);
        ht.quitSafely();
        return v[0] >= 0 ? v[0] : null;
    }

    private static String today() {
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
    }

    /** Adds the steps taken since the last reading to today's total. */
    public static synchronized void record(Context ctx, float counter) {
        SharedPreferences sp = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        float last = sp.getFloat("last", -1f);
        String day = today();
        JSONObject days;
        try {
            days = new JSONObject(LsSec.decStr(sp.getString("days", null), "{}"));
        } catch (JSONException e) {
            days = new JSONObject();
        }
        try {
            if (last >= 0) {
                float delta = counter - last;
                if (delta < 0) delta = counter; // phone restarted, counter went back to zero
                if (delta > 0 && delta < 80000) days.put(day, days.optLong(day, 0) + (long) delta);
            } else if (!days.has(day)) {
                days.put(day, 0);
            }
            // keep about 120 days
            Calendar c = Calendar.getInstance();
            c.add(Calendar.DAY_OF_YEAR, -120);
            String cut = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(c.getTime());
            List<String> old = new ArrayList<>();
            Iterator<String> it = days.keys();
            while (it.hasNext()) {
                String k = it.next();
                if (k.compareTo(cut) < 0) old.add(k);
            }
            for (String k : old) days.remove(k);
        } catch (JSONException ignored) {}
        sp.edit().putFloat("last", counter).putString("days", LsSec.encStr(days.toString())).putLong("at", System.currentTimeMillis()).apply();
    }

    public static String daysJson(Context ctx) {
        return LsSec.decStr(ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getString("days", null), "{}");
    }

    public static long lastAt(Context ctx) {
        return ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).getLong("at", 0);
    }
}
