package app.littlespring;

import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.view.View;
import android.widget.RemoteViews;
import java.text.NumberFormat;
import java.util.List;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * 12.97: the Today widget. Water, your chosen habits, mood, a weight stepper and meal notes all log right on the
 * home screen; Say it and Bedtime open the app. Every tap buzzes briefly (can be turned off), the button darkens
 * while pressed, and a line at the bottom says what was added, with Undo. This class also receives the taps from
 * the Quick bar.
 */
public class LsWidget extends AppWidgetProvider {
    static final String ADD_WATER = "app.littlespring.WIDGET_WATER";   // older Quick bar buttons still send this
    private static final String[] MEALK = {"b", "l", "d", "s"};
    private static final String[] MEALS = {"breakfast", "lunch", "dinner", "snack"};

    @Override
    public void onUpdate(Context ctx, AppWidgetManager m, int[] ids) {
        for (int id : ids) m.updateAppWidget(id, build(ctx, id));
    }

    @Override
    public void onAppWidgetOptionsChanged(Context ctx, AppWidgetManager m, int id, Bundle o) {
        WgCore.prefs(ctx).edit().putInt("h_" + id, o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT, 0)).apply();
        m.updateAppWidget(id, build(ctx, id));
    }

    @Override
    public void onReceive(Context ctx, Intent intent) {
        super.onReceive(ctx, intent);
        String a = intent.getAction();
        if (ADD_WATER.equals(a)) { tapped(ctx, "water", "1"); return; }
        if (!WgCore.ACT.equals(a) || intent.getData() == null) return;
        List<String> p = intent.getData().getPathSegments();
        if (p.size() < 1) return;
        tapped(ctx, p.get(0), p.size() > 1 ? Uri.decode(p.get(1)) : "");
    }

    /** One tap on a widget button that logs right here. */
    static void tapped(Context ctx, String act, String arg) {
        JSONObject b = WgCore.bundle(ctx);
        JSONArray q = WgCore.queue(ctx);
        WgCore.buzz(ctx);
        try {
            switch (act) {
                case "water": {
                    int n = "-1".equals(arg) ? -1 : 1;
                    if (n < 0 && WgCore.water(b, q) <= 0) { WgCore.refreshAll(ctx); return; }
                    WgCore.push(ctx, new JSONObject().put("t", "water").put("n", n), WgCore.L(b, n > 0 ? "Added 1 glass" : "Took away 1 glass"));
                    return;
                }
                case "hab": {
                    String hid = arg;
                    if (arg.matches("[0-3]")) { JSONArray h = b.optJSONArray("habs"); JSONObject x = h == null ? null : h.optJSONObject(Integer.parseInt(arg)); if (x == null) return; hid = x.optString("id"); }
                    boolean on = !WgCore.habOn(b, q, hid);
                    String nm = WgCore.habName(b, hid);
                    WgCore.push(ctx, new JSONObject().put("t", "hab").put("id", hid).put("on", on), WgCore.L(b, on ? "{x} done" : "{x} not done").replace("{x}", nm));
                    return;
                }
                case "mood": {
                    int m = Math.max(1, Math.min(5, Integer.parseInt(arg)));
                    WgCore.push(ctx, new JSONObject().put("t", "mood").put("m", m), WgCore.L(b, "Mood set to {n} of 5").replace("{n}", String.valueOf(m)));
                    return;
                }
                case "wstep": {
                    double w = WgCore.weightDraft(ctx, b, q);
                    if (w <= 0) w = "kg".equals(b.optString("unit")) ? 70 : 150;
                    w = Math.max(20, Math.min(700, Math.round((w + ("-1".equals(arg) ? -0.1 : 0.1)) * 10) / 10.0));
                    WgCore.prefs(ctx).edit().putString("wd", WgCore.fmtW(w)).putString("wdb", WgCore.fmtW(b.optDouble("wlast", 0))).putBoolean("mu", false).putString("m", LsSec.encStr(WgCore.L(b, "Tap Save to log {x}").replace("{x}", WgCore.num(b, WgCore.fmtW(w) + " " + b.optString("unit", "lb"))))).apply();
                    WgCore.refreshAll(ctx);
                    return;
                }
                case "wsave": {
                    double w = WgCore.weightDraft(ctx, b, q);
                    if (w <= 0) return;
                    WgCore.prefs(ctx).edit().remove("wd").apply();
                    WgCore.push(ctx, new JSONObject().put("t", "weight").put("w", w), WgCore.L(b, "Weight saved: {x}").replace("{x}", WgCore.num(b, WgCore.fmtW(w) + " " + b.optString("unit", "lb"))));
                    return;
                }
                case "walk":
                    WgCore.push(ctx, new JSONObject().put("t", "walk").put("m", 10), WgCore.L(b, "+10 min walk added"));
                    return;
                case "undo":
                    WgCore.prefs(ctx).edit().remove("wd").apply();
                    WgCore.undo(ctx);
                    return;
                default:
            }
        } catch (Exception ignored) {}
    }

    static RemoteViews build(Context ctx, int wid) {
        RemoteViews v = new RemoteViews(ctx.getPackageName(), ctx.getResources().getIdentifier("ls_widget", "layout", ctx.getPackageName()));
        JSONObject b = WgCore.bundle(ctx);
        JSONArray q = WgCore.queue(ctx);
        String day = WgCore.today();
        NumberFormat nf = NumberFormat.getIntegerInstance();
        long steps = 0;
        try { steps = new JSONObject(StepStore.daysJson(ctx)).optLong(day, 0); } catch (Exception ignored) {}

        // header
        v.setTextViewText(WgCore.id(ctx, "w_title"), WgCore.L(b, "Today"));
        v.setTextViewText(WgCore.id(ctx, "w_steps"), WgCore.L(b, "{n} of {m} steps").replace("{n}", WgCore.num(b, nf.format(steps))).replace("{m}", WgCore.num(b, nf.format(b.optLong("goal", 7000)))));
        v.setTextViewText(WgCore.id(ctx, "w_sayt"), WgCore.L(b, "Say it") + " ↗");
        v.setOnClickPendingIntent(WgCore.id(ctx, "w_head"), WgCore.open(ctx, "home"));
        v.setOnClickPendingIntent(WgCore.id(ctx, "w_say"), WgCore.open(ctx, "qasay"));

        // water
        long w = WgCore.water(b, q), wt = b.optLong("wt", 8);
        v.setTextViewText(WgCore.id(ctx, "w_lwater"), WgCore.L(b, "Water"));
        v.setTextViewText(WgCore.id(ctx, "w_vwater"), WgCore.L(b, "{n} of {m} glasses").replace("{n}", WgCore.num(b, String.valueOf(w))).replace("{m}", WgCore.num(b, String.valueOf(wt))));
        v.setOnClickPendingIntent(WgCore.id(ctx, "w_wminus"), WgCore.tap(ctx, "water", "-1"));
        v.setOnClickPendingIntent(WgCore.id(ctx, "w_wplus"), WgCore.tap(ctx, "water", "1"));

        // habits you chose
        v.setTextViewText(WgCore.id(ctx, "w_lhabs"), WgCore.L(b, "Habits"));
        JSONArray h = b.optJSONArray("habs");
        int nh = h == null ? 0 : Math.min(4, h.length());
        for (int i = 0; i < 4; i++) {
            int vid = WgCore.id(ctx, "w_h" + i);
            if (i >= nh) { v.setViewVisibility(vid, View.GONE); continue; }
            JSONObject x = h.optJSONObject(i);
            boolean on = WgCore.habOn(b, q, x.optString("id"));
            v.setViewVisibility(vid, View.VISIBLE);
            v.setTextViewText(vid, (on ? "✓ " : "") + x.optString("n"));
            v.setInt(vid, "setBackgroundResource", WgCore.dr(ctx, on ? "ls_w_on" : "ls_w_btn"));
            v.setOnClickPendingIntent(vid, WgCore.tap(ctx, "hab", x.optString("id")));
        }
        v.setViewVisibility(WgCore.id(ctx, "w_hnone"), nh == 0 ? View.VISIBLE : View.GONE);
        v.setTextViewText(WgCore.id(ctx, "w_hnone"), WgCore.L(b, "Pick habits in the app"));
        if (nh == 0) v.setOnClickPendingIntent(WgCore.id(ctx, "w_hnone"), WgCore.open(ctx, "habits"));

        // mood: today's face is the sage one
        v.setTextViewText(WgCore.id(ctx, "w_lmood"), WgCore.L(b, "Mood"));
        int mo = WgCore.mood(b, q);
        for (int i = 1; i <= 5; i++) {
            int vid = WgCore.id(ctx, "w_m" + i);
            v.setInt(vid, "setBackgroundResource", WgCore.dr(ctx, mo == i ? "ls_w_on" : "ls_w_btn"));
            v.setOnClickPendingIntent(vid, WgCore.tap(ctx, "mood", String.valueOf(i)));
        }

        // weight stepper: starts at your last weight, saves only with Save
        v.setTextViewText(WgCore.id(ctx, "w_lweight"), WgCore.L(b, "Weight"));
        double wd = WgCore.weightDraft(ctx, b, q);
        v.setTextViewText(WgCore.id(ctx, "w_vweight"), wd > 0 ? WgCore.num(b, WgCore.fmtW(wd)) + " " + b.optString("unit", "lb") : "—");
        v.setTextViewText(WgCore.id(ctx, "w_wtsave"), WgCore.L(b, "✓ Save"));
        v.setOnClickPendingIntent(WgCore.id(ctx, "w_wtminus"), WgCore.tap(ctx, "wstep", "-1"));
        v.setOnClickPendingIntent(WgCore.id(ctx, "w_wtplus"), WgCore.tap(ctx, "wstep", "1"));
        v.setOnClickPendingIntent(WgCore.id(ctx, "w_wtsave"), WgCore.tap(ctx, "wsave", ""));

        // meals: say (or type) what you had; it waits as a note in Eat
        v.setTextViewText(WgCore.id(ctx, "w_lmeals"), WgCore.L(b, "Food"));
        String[] lab = {"Breakfast", "Lunch", "Dinner", "Snack"};
        for (int i = 0; i < 4; i++) {
            int vid = WgCore.id(ctx, "w_f" + MEALK[i]);
            boolean has = WgCore.notes(b, q, MEALS[i]) > 0;
            v.setTextViewText(vid, (has ? "✓ " : "") + WgCore.L(b, lab[i]));
            v.setInt(vid, "setBackgroundResource", WgCore.dr(ctx, has ? "ls_w_on" : "ls_w_btn"));
            v.setOnClickPendingIntent(vid, WgCore.voice(ctx, MEALS[i]));
        }

        // sleep: last night, and Bedtime starts night tracking in the app
        v.setTextViewText(WgCore.id(ctx, "w_lsleep"), WgCore.L(b, "Sleep"));
        v.setTextViewText(WgCore.id(ctx, "w_vsleep"), b.optBoolean("hide") ? "" : b.optString("sleep", ""));
        v.setTextViewText(WgCore.id(ctx, "w_bed"), WgCore.L(b, "Bedtime") + " ↗");
        v.setOnClickPendingIntent(WgCore.id(ctx, "w_bed"), WgCore.open(ctx, "bedtime"));

        // what was just added, with Undo
        String msg = WgCore.lastMsg(ctx);
        boolean undo = q.length() > 0 && !msg.isEmpty() && WgCore.prefs(ctx).getBoolean("mu", false);
        v.setTextViewText(WgCore.id(ctx, "w_msg"), msg.isEmpty() ? WgCore.L(b, "Taps here are added when you open Littlespring") : "✓ " + msg);
        v.setViewVisibility(WgCore.id(ctx, "w_undo"), undo ? View.VISIBLE : View.GONE);
        v.setTextViewText(WgCore.id(ctx, "w_undo"), WgCore.L(b, "Undo"));
        v.setOnClickPendingIntent(WgCore.id(ctx, "w_undo"), WgCore.tap(ctx, "undo", ""));

        // smaller widget: rows drop from the bottom up
        int hdp = WgCore.prefs(ctx).getInt("h_" + wid, 0);
        String[] rows = {"w_rwater", "w_rhabs", "w_rmood", "w_rweight", "w_rmeals", "w_rsleep"};
        int fit = hdp <= 0 ? rows.length : Math.max(1, (hdp - 24 - 40 - 44) / 42);
        for (int i = 0; i < rows.length; i++) v.setViewVisibility(WgCore.id(ctx, rows[i]), i < fit ? View.VISIBLE : View.GONE);
        return v;
    }

    /** Water an older app build added (kept so nothing is lost while updating). */
    static int takeWater(Context ctx, String[] dayOut) {
        android.content.SharedPreferences sp = WgCore.prefs(ctx);
        int n = sp.getInt("pwater", 0);
        dayOut[0] = sp.getString("pday", "");
        sp.edit().putInt("pwater", 0).apply();
        return n;
    }

    public static void refresh(Context ctx) {
        try {
            AppWidgetManager m = AppWidgetManager.getInstance(ctx);
            for (int id : WgCore.ids(ctx, LsWidget.class)) m.updateAppWidget(id, build(ctx, id));
        } catch (Exception ignored) {}
    }
}
