package app.littlespring;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** After the phone restarts, turn walk detection back on (Android forgets it on reboot). */
public class BootReceiver extends BroadcastReceiver {
    @Override
    public void onReceive(Context ctx, Intent intent) {
        if (!Intent.ACTION_BOOT_COMPLETED.equals(intent.getAction())) return;
        Context app = ctx.getApplicationContext();
        if (WalkDetect.isOn(app)) WalkDetect.register(app);
        if (SleepDetect.isOn(app)) SleepDetect.register(app);
    }
}
