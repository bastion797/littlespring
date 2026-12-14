package app.littlespring;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.widget.RemoteViews;
import java.util.Calendar;

/**
 * 12.97: just Sprig on your home screen, with nothing behind him. Tap him and he winks, then say what you ate:
 * it's saved as a meal note to turn into foods later. At night he shows his sleepy pose.
 */
public class LsSprigWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context ctx, AppWidgetManager m, int[] ids) {
        for (int id : ids) m.updateAppWidget(id, build(ctx, null));
    }

    static RemoteViews build(Context ctx, String pose) {
        RemoteViews v = new RemoteViews(ctx.getPackageName(), ctx.getResources().getIdentifier("ls_sprig", "layout", ctx.getPackageName()));
        if (pose == null) {
            int h = Calendar.getInstance().get(Calendar.HOUR_OF_DAY);
            pose = h >= 22 || h < 6 ? "ls_sprig_night" : "ls_sprig_idle";
        }
        int d = WgCore.dr(ctx, pose);
        if (d != 0) v.setImageViewResource(WgCore.id(ctx, "s_img"), d);
        // 13.0: tapping Sprig winks and opens the little voice panel over the home screen: say what you ate, saved as a
        // meal note you can put on any meal later in Eat. It doesn't open the app.
        v.setOnClickPendingIntent(WgCore.id(ctx, "s_root"), WgCore.voice(ctx, "any"));
        return v;
    }

    private static void show(Context ctx, String pose) {
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(ctx);
            for (int id : WgCore.ids(ctx, LsSprigWidget.class)) m.updateAppWidget(id, build(ctx, pose));
        } catch (Exception ignored) {}
    }

    /** A short wink: three frames, then back to resting. */
    static void wink(final Context ctx) {
        final Context c = ctx.getApplicationContext();
        Handler h = new Handler(Looper.getMainLooper());
        String[] f = {"ls_sprig_wink1", "ls_sprig_wink2", "ls_sprig_wink3", "ls_sprig_wink2"};
        for (int i = 0; i < f.length; i++) { final String p = f[i]; h.postDelayed(() -> show(c, p), 120L * i); }
        h.postDelayed(() -> show(c, null), 120L * f.length + 400);
    }
}
