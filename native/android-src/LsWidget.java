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

/**
 * Home-screen widget: today's steps (live from the step sensor), calories, protein and water from the app,
 * a short tip, and quick-add buttons. "+ Water" adds a glass right from the home screen; the app picks it up
 * the next time it opens. The other buttons open the app straight to that quick-add form.
 */
public class LsWidget extends AppWidgetProvider {
    static final String ADD_WATER = "app.littlespring.WIDGET_WATER";

    @Override
    public void onUpdate(Context ctx, AppWidgetManager m, int[] ids) {
        for (int id : ids) m.updateAppWidget(id, build(ctx));
    }

    @Override
    public void onReceive(Context ctx, Intent intent) {
        super.onReceive(ctx, intent);
        if (ADD_WATER.equals(intent.getAction())) {
            SharedPreferences sp = ctx.getSharedPreferences("ls_widget", Context.MODE_PRIVATE);
            String day = today();
            int pend = sp.getString("pday", "").equals(day) ? sp.getInt("pwater", 0) : 0;
            sp.edit().putString("pday", day).putInt("pwater", pend + 1).apply();
            refresh(ctx);
        }
    }

    static String today() {
        return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date());
    }

    static RemoteViews build(Context ctx) {
        int lay = ctx.getResources().getIdentifier("ls_widget", "layout", ctx.getPackageName());
        RemoteViews v = new RemoteViews(ctx.getPackageName(), lay);
        String day = today();
        long steps = 0;
        try {
            steps = new JSONObject(StepStore.daysJson(ctx)).optLong(day, 0);
        } catch (Exception ignored) {}
        SharedPreferences sp = ctx.getSharedPreferences("ls_widget", Context.MODE_PRIVATE);
        JSONObject d; try { d = new JSONObject(LsSec.decStr(sp.getString("data", null), "{}")); } catch (Exception ex) { d = new JSONObject(); }
        boolean fresh = d.optString("day", "").equals(day);
        long goal = d.optLong("goal", 7000);
        long k = fresh ? d.optLong("k", 0) : 0, kt = d.optLong("kt", 0);
        long p = fresh ? d.optLong("p", 0) : 0, pt = d.optLong("pt", 0);
        long w = (fresh ? d.optLong("w", 0) : 0) + (sp.getString("pday", "").equals(day) ? sp.getInt("pwater", 0) : 0);
        long wt = d.optLong("wt", 8);
        String tip = fresh ? d.optString("tip", "") : "";
        if (tip.isEmpty()) tip = "Tap to open Littlespring";
        NumberFormat nf = NumberFormat.getIntegerInstance();
        v.setTextViewText(id(ctx, "w_tip"), tip);
        row(ctx, v, "steps", nf.format(steps) + " / " + nf.format(goal), steps, goal);
        row(ctx, v, "kcal", nf.format(k) + (kt > 0 ? " / " + nf.format(kt) : ""), k, kt);
        row(ctx, v, "prot", p + (pt > 0 ? " / " + pt : "") + " g", p, pt);
        row(ctx, v, "water", w + " / " + wt, w, wt);
        Intent open = new Intent(ctx, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        v.setOnClickPendingIntent(id(ctx, "w_root"), PendingIntent.getActivity(ctx, 3, open, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        Intent add = new Intent(ctx, LsWidget.class).setAction(ADD_WATER);
        v.setOnClickPendingIntent(id(ctx, "w_bwater"), PendingIntent.getBroadcast(ctx, 4, add, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        go(ctx, v, "w_bfood", "qafood", 5);
        go(ctx, v, "w_bweight", "qaweight", 6);
        go(ctx, v, "w_bwork", "workout", 7);
        return v;
    }

    private static void row(Context ctx, RemoteViews v, String k, String val, long n, long of) {
        v.setTextViewText(id(ctx, "w_v_" + k), val);
        v.setProgressBar(id(ctx, "w_b_" + k), 100, of > 0 ? (int) Math.min(100, n * 100 / of) : 0, false);
    }

    private static void go(Context ctx, RemoteViews v, String view, String where, int req) {
        Intent i = new Intent(ctx, MainActivity.class).putExtra("go", where);
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        v.setOnClickPendingIntent(id(ctx, view), PendingIntent.getActivity(ctx, req, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
    }

    private static int id(Context ctx, String n) {
        return ctx.getResources().getIdentifier(n, "id", ctx.getPackageName());
    }

    /** Glasses added from the widget since the app last opened; clears them. */
    static int takeWater(Context ctx, String[] dayOut) {
        SharedPreferences sp = ctx.getSharedPreferences("ls_widget", Context.MODE_PRIVATE);
        int n = sp.getInt("pwater", 0);
        dayOut[0] = sp.getString("pday", "");
        sp.edit().putInt("pwater", 0).apply();
        return n;
    }

    public static void refresh(Context ctx) {
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(ctx);
            int[] ids = m.getAppWidgetIds(new ComponentName(ctx, LsWidget.class));
            for (int id : ids) m.updateAppWidget(id, build(ctx));
        } catch (Exception ignored) {}
    }
}
