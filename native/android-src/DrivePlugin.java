package app.littlespring;

import android.app.PendingIntent;
import android.content.Intent;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.gms.auth.api.identity.AuthorizationRequest;
import com.google.android.gms.auth.api.identity.AuthorizationResult;
import com.google.android.gms.auth.api.identity.ClearTokenRequest;
import com.google.android.gms.auth.api.identity.Identity;
import com.google.android.gms.common.api.ApiException;
import com.google.android.gms.common.api.CommonStatusCodes;
import com.google.android.gms.common.api.Scope;
import java.util.Collections;

/**
 * 14.11: Google sign-in for sync through Google Drive. Google blocks its sign-in page inside app web views,
 * so the Android app asks Google Play services instead (AuthorizationClient) and hands the page a short-lived
 * access token for the drive.appdata scope only (Littlespring's own hidden folder, none of your other files).
 * Once you've said yes, later calls get a fresh token without showing anything.
 * Needs an "Android" OAuth client in the Google Cloud project (package app.littlespring + the signing key's SHA-1).
 * JS: Capacitor.nativePromise('LSDrive','token',{interactive}) → {token}; errors carry code gdneed / gdcancel / gdsetup / gdnet / gdfail.
 */
@CapacitorPlugin(name = "LSDrive")
public class DrivePlugin extends Plugin {
    static final String SCOPE = "https://www.googleapis.com/auth/drive.appdata";
    static volatile PluginCall pending;

    @PluginMethod
    public void token(PluginCall call) {
        final boolean interactive = Boolean.TRUE.equals(call.getBoolean("interactive", false));
        AuthorizationRequest req = AuthorizationRequest.builder().setRequestedScopes(Collections.singletonList(new Scope(SCOPE))).build();
        try {
            Identity.getAuthorizationClient(getContext()).authorize(req)
                .addOnSuccessListener(r -> {
                    if (r.hasResolution()) {
                        if (!interactive) { call.reject("Google sign-in needed", "gdneed"); return; }
                        PendingIntent pi = r.getPendingIntent();
                        if (pi == null) { call.reject("No sign-in screen", "gdfail"); return; }
                        PluginCall old = pending;
                        if (old != null) old.reject("Replaced", "gdcancel");
                        pending = call;
                        Intent i = new Intent(getContext(), DriveAuthActivity.class).putExtra("pi", pi);
                        getActivity().startActivity(i);
                    } else resolveTok(call, r);
                })
                .addOnFailureListener(e -> call.reject(String.valueOf(e.getMessage()), code(e)));
        } catch (Throwable t) {
            call.reject(String.valueOf(t.getMessage()), "gdfail");
        }
    }

    @PluginMethod
    public void clear(PluginCall call) {
        String t = call.getString("token");
        if (t == null || t.isEmpty()) { call.resolve(); return; }
        try {
            Identity.getAuthorizationClient(getContext()).clearToken(ClearTokenRequest.builder().setToken(t).build())
                .addOnCompleteListener(x -> call.resolve());
        } catch (Throwable e) { call.resolve(); }
    }

    static void resolveTok(PluginCall call, AuthorizationResult r) {
        String t = r == null ? null : r.getAccessToken();
        if (t == null || t.isEmpty()) { call.reject("No token", "gdfail"); return; }
        JSObject o = new JSObject();
        o.put("token", t);
        call.resolve(o);
    }

    static String code(Exception e) {
        if (e instanceof ApiException) {
            int c = ((ApiException) e).getStatusCode();
            if (c == CommonStatusCodes.DEVELOPER_ERROR) return "gdsetup";   // no Android OAuth client for this package + key yet
            if (c == CommonStatusCodes.NETWORK_ERROR) return "gdnet";
            if (c == CommonStatusCodes.CANCELED) return "gdcancel";
        }
        return "gdfail";
    }
}
