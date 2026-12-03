package app.littlespring;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.widget.RemoteViews;
import java.text.NumberFormat;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import org.json.JSONObject;

/** Home-screen widget: today's steps (live from the step sensor) plus calories, protein and water from the app. */
public class LsWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context ctx, AppWidgetManager m, int[] ids) {
        for (int id : ids) m.updateAppWidget(id, build(ctx));
    }

    static RemoteViews build(Context ctx) {
        int lay = ctx.getResources().getIdentifier("ls_widget", "layout", ctx.getPackageName());
        RemoteViews v = new RemoteViews(ctx.getPackageName(), lay);
        String day = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
        long steps = 0;
        try {
            steps = new JSONObject(StepStore.daysJson(ctx)).optLong(day, 0);
        } catch (Exception ignored) {}
        SharedPreferences sp = ctx.getSharedPreferences("ls_widget", Context.MODE_PRIVATE);
        long goal = sp.getLong("goal", 7000);
        String line = sp.getString("day", "").equals(day) ? sp.getString("line", "") : "Tap to log today";
        v.setTextViewText(id(ctx, "w_steps"), NumberFormat.getIntegerInstance().format(steps) + " steps");
        v.setTextViewText(id(ctx, "w_line"), line);
        v.setProgressBar(id(ctx, "w_bar"), 100, (int) Math.min(100, steps * 100 / Math.max(1, goal)), false);
        Intent open = new Intent(ctx, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        v.setOnClickPendingIntent(id(ctx, "w_root"), PendingIntent.getActivity(ctx, 3, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        return v;
    }

    private static int id(Context ctx, String n) {
        return ctx.getResources().getIdentifier(n, "id", ctx.getPackageName());
    }

    public static void refresh(Context ctx) {
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(ctx);
            int[] ids = m.getAppWidgetIds(new ComponentName(ctx, LsWidget.class));
            for (int id : ids) m.updateAppWidget(id, build(ctx));
        } catch (Exception ignored) {}
    }
}
