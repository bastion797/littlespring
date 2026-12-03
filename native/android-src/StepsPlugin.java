package app.littlespring;

import android.Manifest;
import android.content.Context;
import android.os.Build;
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
    permissions = { @Permission(strings = { Manifest.permission.ACTIVITY_RECOGNITION }, alias = "activity") }
)
public class StepsPlugin extends Plugin {

    private boolean permitted() {
        return Build.VERSION.SDK_INT < 29 || getPermissionState("activity") == PermissionState.GRANTED;
    }

    @Override
    public void load() {
        if (permitted() && StepStore.hasSensor(getContext())) StepWorker.schedule(getContext());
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
}
