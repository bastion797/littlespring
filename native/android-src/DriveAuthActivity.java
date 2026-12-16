package app.littlespring;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.Intent;
import android.os.Bundle;
import com.getcapacitor.PluginCall;
import com.google.android.gms.auth.api.identity.AuthorizationResult;
import com.google.android.gms.auth.api.identity.Identity;
import com.google.android.gms.common.api.ApiException;

/** 14.12: shows Google's "allow Littlespring to use its own Drive folder" screen and passes the answer back to DrivePlugin. Invisible itself. */
public class DriveAuthActivity extends Activity {
    private static final int REQ = 7311;

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        if (saved != null) return;   // recreated while Google's screen is up: the result still comes here
        PendingIntent pi = getIntent().getParcelableExtra("pi");
        if (pi == null) { done(); return; }
        try {
            startIntentSenderForResult(pi.getIntentSender(), REQ, null, 0, 0, 0);
        } catch (Exception e) {
            PluginCall c = take();
            if (c != null) c.reject(String.valueOf(e.getMessage()), "gdfail");
            done();
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        PluginCall c = take();
        if (c != null) {
            if (resultCode != RESULT_OK || data == null) c.reject("Cancelled", "gdcancel");
            else try {
                AuthorizationResult r = Identity.getAuthorizationClient(this).getAuthorizationResultFromIntent(data);
                DrivePlugin.resolveTok(c, r);
            } catch (ApiException e) {
                c.reject(String.valueOf(e.getMessage()), DrivePlugin.code(e));
            }
        }
        done();
    }

    private static PluginCall take() { PluginCall c = DrivePlugin.pending; DrivePlugin.pending = null; return c; }

    private void done() { finish(); overridePendingTransition(0, 0); }
}
