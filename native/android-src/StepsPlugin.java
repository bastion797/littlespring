package app.littlespring;

import android.Manifest;
import android.content.Context;
import android.content.Intent;
import android.os.Build;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import org.json.JSONException;

/** Littlespring's own step tracker. JavaScript: Capacitor.nativePromise('LSSteps', 'getDaily'). */
@CapacitorPlugin(
    name = "LSSteps",
    permissions = {
        @Permission(strings = { Manifest.permission.ACTIVITY_RECOGNITION }, alias = "activity"),
        @Permission(strings = { Manifest.permission.ACCESS_FINE_LOCATION, Manifest.permission.ACCESS_COARSE_LOCATION }, alias = "location")
    }
)
public class StepsPlugin extends Plugin {

    private boolean permitted() {
        return Build.VERSION.SDK_INT < 29 || getPermissionState("activity") == PermissionState.GRANTED;
    }

    @Override
    public void load() {
        if (permitted() && StepStore.hasSensor(getContext())) StepWorker.schedule(getContext());
        if (permitted() && WalkDetect.isOn(getContext())) WalkDetect.register(getContext());
    }

    @PluginMethod
    public void getWalks(PluginCall call) {
        JSObject r = new JSObject();
        r.put("on", WalkDetect.isOn(getContext()));
        try {
            r.put("walks", new org.json.JSONArray(WalkDetect.walksJson(getContext())));
        } catch (JSONException e) {
            r.put("walks", new org.json.JSONArray());
        }
        call.resolve(r);
    }

    @PluginMethod
    public void setAutoWalk(PluginCall call) {
        boolean on = Boolean.TRUE.equals(call.getBoolean("on", true));
        if (on && !permitted()) {
            call.reject("Physical activity permission is needed");
            return;
        }
        if (on) WalkDetect.register(getContext());
        else WalkDetect.unregister(getContext());
        JSObject r = new JSObject();
        r.put("on", WalkDetect.isOn(getContext()));
        call.resolve(r);
    }

    @PluginMethod
    public void getDaily(PluginCall call) {
        final Context ctx = getContext();
        final JSObject r = new JSObject();
        boolean has = StepStore.hasSensor(ctx);
        r.put("available", has);
        r.put("permitted", permitted());
        if (!has || !permitted()) {
            call.resolve(r);
            return;
        }
        StepWorker.schedule(ctx);
        new Thread(() -> {
            Float c = StepStore.readOnce(ctx, 3000);
            if (c != null) StepStore.record(ctx, c);
            try {
                r.put("days", new JSObject(StepStore.daysJson(ctx)));
            } catch (JSONException e) {
                r.put("days", new JSObject());
            }
            r.put("at", StepStore.lastAt(ctx));
            call.resolve(r);
        }).start();
    }

    @PluginMethod
    public void requestPermission(PluginCall call) {
        if (permitted()) {
            JSObject r = new JSObject();
            r.put("permitted", true);
            StepWorker.schedule(getContext());
            call.resolve(r);
            return;
        }
        requestPermissionForAlias("activity", call, "permCb");
    }

    @PermissionCallback
    private void permCb(PluginCall call) {
        JSObject r = new JSObject();
        boolean ok = permitted();
        r.put("permitted", ok);
        if (ok && StepStore.hasSensor(getContext())) StepWorker.schedule(getContext());
        call.resolve(r);
    }

    // ---------- background walk tracker (foreground service) ----------
    @PluginMethod
    public void walkStart(PluginCall call) {
        if (!permitted()) {
            requestPermissionForAlias("activity", call, "walkPermCb");
            return;
        }
        if (Boolean.TRUE.equals(call.getBoolean("gps", false)) && getPermissionState("location") != PermissionState.GRANTED) {
            requestPermissionForAlias("location", call, "walkPermCb");
            return;
        }
        startWalk(call);
    }

    @PermissionCallback
    private void walkPermCb(PluginCall call) {
        if (!permitted()) {
            call.reject("Physical activity permission is needed to count steps");
            return;
        }
        if (Boolean.TRUE.equals(call.getBoolean("gps", false)) && getPermissionState("location") != PermissionState.GRANTED) {
            if (getPermissionState("location") == PermissionState.PROMPT || getPermissionState("location") == PermissionState.PROMPT_WITH_RATIONALE) {
                requestPermissionForAlias("location", call, "walkPermCb");
                return;
            }
            call.getData().put("gps", false);
        }
        startWalk(call);
    }

    private void startWalk(PluginCall call) {
        Context ctx = getContext();
        boolean gps = Boolean.TRUE.equals(call.getBoolean("gps", false)) && getPermissionState("location") == PermissionState.GRANTED;
        Intent i = new Intent(ctx, WalkService.class);
        i.putExtra("gps", gps);
        i.putExtra("metric", Boolean.TRUE.equals(call.getBoolean("metric", false)));
        try {
            ContextCompat.startForegroundService(ctx, i);
        } catch (Exception e) {
            call.reject("Couldn't start the walk tracker: " + e.getMessage());
            return;
        }
        JSObject r = new JSObject();
        r.put("running", true);
        r.put("gps", gps);
        call.resolve(r);
    }

    @PluginMethod
    public void walkStatus(PluginCall call) {
        JSObject r = new JSObject();
        r.put("running", WalkService.running);
        r.put("t0", WalkService.t0);
        r.put("steps", WalkService.steps());
        r.put("m", Math.round(WalkService.dist));
        r.put("gps", WalkService.gps);
        String err = getContext().getSharedPreferences("ls_walks", Context.MODE_PRIVATE).getString("svc_err", null);
        if (err != null) r.put("err", err);
        call.resolve(r);
    }

    @PluginMethod
    public void walkStop(PluginCall call) {
        Context ctx = getContext();
        if (WalkService.running) {
            Intent i = new Intent(ctx, WalkService.class).setAction(WalkService.STOP);
            try {
                ctx.startService(i);
            } catch (Exception e) {
                call.reject(String.valueOf(e));
                return;
            }
        }
        JSObject r = new JSObject();
        r.put("stopping", true);
        call.resolve(r);
    }

    /** Returns a walk that finished (from the app or the notification's Stop button) and clears it. */
    @PluginMethod
    public void walkResult(PluginCall call) {
        android.content.SharedPreferences sp = getContext().getSharedPreferences("ls_walks", Context.MODE_PRIVATE);
        String t = LsSec.decStr(sp.getString("tracked", null), null);
        JSObject r = new JSObject();
        if (t != null) {
            try {
                r.put("walk", new JSObject(t));
            } catch (JSONException ignored) {}
            sp.edit().remove("tracked").remove("svc_err").apply();
        }
        call.resolve(r);
    }
}
