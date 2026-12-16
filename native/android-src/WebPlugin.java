package app.littlespring;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/** 15.0: updates of the app's own files (see WebUpdate). JS: Capacitor.nativePromise('LSWeb', ...). */
@CapacitorPlugin(name = "LSWeb")
public class WebPlugin extends Plugin {

    private JSObject info() {
        JSObject r = new JSObject();
        WebUpdate.Ver b = WebUpdate.bundled, a = WebUpdate.active;
        r.put("bundled", b != null);
        r.put("apkVer", b != null ? b.ver : "");
        r.put("ver", a != null ? a.ver : "");
        r.put("sha", a != null ? a.sha : "");
        r.put("updated", a != null && a.dir != null);
        r.put("trial", WebUpdate.trial);
        r.put("pending", WebUpdate.app != null ? WebUpdate.pendingVer() : "");
        r.put("checking", WebUpdate.checking);
        r.put("checked", WebUpdate.app != null ? WebUpdate.prefs().getLong("checked", 0) : 0);
        r.put("error", WebUpdate.lastError);
        return r;
    }

    @PluginMethod
    public void info(PluginCall call) { call.resolve(info()); }

    /** The page started and drew its first screen: this version works. */
    @PluginMethod
    public void ready(PluginCall call) {
        WebUpdate.markReady(call.getString("ver", ""));
        call.resolve(info());
    }

    /** Look for a newer version and download it (in the background); answers when done. */
    @PluginMethod
    public void check(PluginCall call) {
        new Thread(() -> { WebUpdate.check(); call.resolve(info()); }).start();
    }

    /** Switch to the downloaded version now (the page reloads). */
    @PluginMethod
    public void apply(PluginCall call) {
        JSObject r = info();
        r.put("ok", WebUpdate.pendingVer().length() > 0);
        call.resolve(r);
        getActivity().runOnUiThread(() -> { if (!WebUpdate.applyPending()) { /* nothing downloaded */ } });
    }
}
