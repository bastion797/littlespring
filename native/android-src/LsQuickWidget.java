package app.littlespring;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.widget.RemoteViews;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * 12.97: the Quick bar: four buttons you choose in the app (Me › Settings › Home-screen widgets). Water, a walk,
 * a habit and a meal note log right on the home screen; Say it and Bedtime open the app (dashed outline, ↗).
 */
public class LsQuickWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context ctx, AppWidgetManager m, int[] ids) {
        for (int id : ids) m.updateAppWidget(id, build(ctx));
    }

    static RemoteViews build(Context ctx) {
        RemoteViews v = new RemoteViews(ctx.getPackageName(), ctx.getResources().getIdentifier("ls_quick", "layout", ctx.getPackageName()));
        JSONObject b = WgCore.bundle(ctx);
        JSONArray q = WgCore.queue(ctx), Q = b.optJSONArray("quick");
        if (Q == null || Q.length() < 4) {
            Q = new JSONArray();
            String[][] def = {{"water", WgCore.T(ctx, "+ Water")}, {"walk", WgCore.T(ctx, "+10 min walk")}, {"meal", WgCore.T(ctx, "Note a meal")}, {"say", WgCore.T(ctx, "Say it") + " ↗"}};
            for (String[] d : def) try { Q.put(new JSONObject().put("k", d[0]).put("l", d[1])); } catch (Exception ignored) {}
        }
        for (int i = 0; i < 4; i++) {
            int vid = WgCore.id(ctx, "q_b" + i);
            JSONObject x = Q.optJSONObject(i);
            String k = x == null ? "water" : x.optString("k", "water"), l = x == null ? "" : x.optString("l", "");
            String bg = "ls_w_btn";
            if (k.equals("water")) {
                l = l + (b.optBoolean("hide") ? "" : "\n" + WgCore.water(b, q) + " / " + b.optLong("wt", 8));
                v.setOnClickPendingIntent(vid, WgCore.tap(ctx, "water", "1"));
            } else if (k.equals("walk")) {
                v.setOnClickPendingIntent(vid, WgCore.tap(ctx, "walk", ""));
            } else if (k.startsWith("hab:")) {
                String hid = k.substring(4);
                boolean on = WgCore.habOn(b, q, hid);
                if (on) { l = "✓ " + l; bg = "ls_w_on"; }
                v.setOnClickPendingIntent(vid, WgCore.tap(ctx, "hab", hid));
            } else if (k.equals("meal")) {
                String ml = b.optString("meal", "snack");
                if (!ml.matches("breakfast|lunch|dinner|snack")) ml = "snack";
                v.setOnClickPendingIntent(vid, WgCore.voice(ctx, ml));
            } else if (k.equals("bed")) {
                bg = "ls_w_app"; if (!l.contains("↗")) l = l + " ↗";
                v.setOnClickPendingIntent(vid, WgCore.open(ctx, "bedtime"));
            } else {
                bg = "ls_w_app"; if (!l.contains("↗")) l = l + " ↗";
                v.setOnClickPendingIntent(vid, WgCore.open(ctx, "qasay"));
            }
            v.setTextViewText(vid, l);
            v.setInt(vid, "setBackgroundResource", WgCore.dr(ctx, bg));
        }
        return v;
    }

    public static void refresh(Context ctx) {
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(ctx);
            for (int id : WgCore.ids(ctx, LsQuickWidget.class)) m.updateAppWidget(id, build(ctx));
        } catch (Exception ignored) {}
    }
}
