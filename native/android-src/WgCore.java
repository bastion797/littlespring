package app.littlespring;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * 12.97: shared parts of the home-screen widgets. A tap on a widget is saved to a small waiting list (encrypted,
 * like everything else) and shown on the widget right away; the app adds the list to your log the next time it opens.
 */
final class WgCore {
    static final String ACT = "app.littlespring.WIDGET_TAP";
    private WgCore() {}

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("ls_widget", Context.MODE_PRIVATE); }
    static String today() { return new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date()); }

    /** What the app last sent: today's numbers, chosen habits, labels in the app's language. */
    static JSONObject bundle(Context c) {
        try {
            JSONObject d = new JSONObject(LsSec.decStr(prefs(c).getString("data", null), "{}"));
            JSONObject b = d.optJSONObject("b");
            return b != null ? b : d;
        } catch (Exception e) { return new JSONObject(); }
    }

    static JSONArray queue(Context c) {
        try { return new JSONArray(LsSec.decStr(prefs(c).getString("q", null), "[]")); } catch (Exception e) { return new JSONArray(); }
    }

    private static void saveQ(Context c, JSONArray q, String msg) {
        SharedPreferences.Editor e = prefs(c).edit().putString("q", LsSec.encStr(q.toString()));
        if (msg == null) e.remove("m").putBoolean("mu", false); else e.putString("m", LsSec.encStr(msg)).putBoolean("mu", true);
        e.apply();
    }

    static String lastMsg(Context c) { return LsSec.decStr(prefs(c).getString("m", null), ""); }

    /** Adds one tap to the waiting list, then redraws every widget. */
    static void push(Context c, JSONObject ev, String msg) {
        try {
            JSONArray q = queue(c);
            if (q.length() >= 500) return;   // a full list waits for the app
            ev.put("d", today()).put("at", System.currentTimeMillis());
            q.put(ev);
            saveQ(c, q, msg);
        } catch (Exception ignored) {}
        refreshAll(c);
    }

    static void undo(Context c) {
        JSONArray q = queue(c), n = new JSONArray();
        for (int i = 0; i < q.length() - 1; i++) n.put(q.opt(i));
        saveQ(c, n, null);
        refreshAll(c);
    }

    /** Everything waiting, handed to the app and cleared. Water added by an older widget is included. */
    static synchronized String take(Context c) {
        JSONArray q = queue(c);
        SharedPreferences sp = prefs(c);
        int old = sp.getInt("pwater", 0);
        if (old > 0) try { q.put(new JSONObject().put("t", "water").put("n", old).put("d", sp.getString("pday", today()))); } catch (Exception ignored) {}
        sp.edit().putInt("pwater", 0).remove("q").remove("m").remove("wd").apply();
        return q.toString();
    }

    static String L(JSONObject b, String k) {
        JSONObject m = b.optJSONObject("L");
        String v = m == null ? "" : m.optString(k, "");
        return v.isEmpty() ? k : v;
    }

    /**
     * 14.7: any text the phone shows by itself (notifications, the lock screen, the alarm), in the app's language.
     * The app sends its translations with the widget data; until it has, the English text is used.
     * {x} and {n} are filled in order, {1} and {2} by number (a translation may swap them).
     */
    private static String tRaw = null;
    private static JSONObject tMap = null;
    static synchronized String T(Context c, String k, Object... a) {
        String raw = prefs(c).getString("data", null);
        if (raw == null) { tRaw = null; tMap = null; }
        else if (!raw.equals(tRaw)) { tRaw = raw; tMap = bundle(c).optJSONObject("L"); }
        String v = tMap == null ? "" : tMap.optString(k, "");
        return fill(v.isEmpty() ? k : v, a);
    }

    static String fill(String s, Object... a) {
        if (a == null || a.length == 0) return s;
        java.util.regex.Matcher m = java.util.regex.Pattern.compile("\\{(\\d+|x|n|m)\\}").matcher(s);
        StringBuffer out = new StringBuffer();
        int k = 0;
        while (m.find()) {
            String g = m.group(1);
            int i = Character.isDigit(g.charAt(0)) ? Integer.parseInt(g) - 1 : k++;
            String r = i >= 0 && i < a.length ? String.valueOf(a[i]) : m.group(0);
            m.appendReplacement(out, java.util.regex.Matcher.quoteReplacement(r));
        }
        m.appendTail(out);
        return out.toString();
    }

    static boolean fresh(JSONObject b) { return today().equals(b.optString("day", "")); }

    static long water(JSONObject b, JSONArray q) {
        long w = fresh(b) ? b.optLong("w", 0) : 0;
        for (int i = 0; i < q.length(); i++) { JSONObject e = q.optJSONObject(i); if (e != null && "water".equals(e.optString("t")) && today().equals(e.optString("d"))) w += e.optLong("n", 0); }
        return Math.max(0, w);
    }

    static boolean habOn(JSONObject b, JSONArray q, String id) {
        boolean on = false;
        JSONArray h = b.optJSONArray("habs");
        if (h != null && fresh(b)) for (int i = 0; i < h.length(); i++) { JSONObject x = h.optJSONObject(i); if (x != null && id.equals(x.optString("id"))) on = x.optBoolean("on"); }
        for (int i = 0; i < q.length(); i++) { JSONObject e = q.optJSONObject(i); if (e != null && "hab".equals(e.optString("t")) && id.equals(e.optString("id")) && today().equals(e.optString("d"))) on = e.optBoolean("on"); }
        return on;
    }

    static String habName(JSONObject b, String id) {
        JSONArray h = b.optJSONArray("habs");
        if (h != null) for (int i = 0; i < h.length(); i++) { JSONObject x = h.optJSONObject(i); if (x != null && id.equals(x.optString("id"))) return x.optString("n", ""); }
        return "";
    }

    static int mood(JSONObject b, JSONArray q) {
        int m = fresh(b) ? b.optInt("mood", 0) : 0;
        for (int i = 0; i < q.length(); i++) { JSONObject e = q.optJSONObject(i); if (e != null && "mood".equals(e.optString("t")) && today().equals(e.optString("d"))) m = e.optInt("m", m); }
        return m;
    }

    static int notes(JSONObject b, JSONArray q, String meal) {
        JSONObject n = b.optJSONObject("notes");
        int c = n != null && fresh(b) ? n.optInt(meal, 0) : 0;
        for (int i = 0; i < q.length(); i++) { JSONObject e = q.optJSONObject(i); if (e != null && "note".equals(e.optString("t")) && meal.equals(e.optString("ml")) && today().equals(e.optString("d"))) c++; }
        return c;
    }

    /** The weight shown on the stepper: what you're stepping to, else your last weight. */
    static double weightDraft(Context c, JSONObject b, JSONArray q) {
        // 13.2: a number you stepped to only counts while your last logged weight is the one it started from;
        // log a weight in the app and the widget starts from that instead
        String s = prefs(c).getString("wd", null);
        if (s != null && fmtW(b.optDouble("wlast", 0)).equals(prefs(c).getString("wdb", ""))) try { return Double.parseDouble(s); } catch (Exception ignored) {}
        double w = b.optDouble("wlast", 0);
        for (int i = 0; i < q.length(); i++) { JSONObject e = q.optJSONObject(i); if (e != null && "weight".equals(e.optString("t"))) w = e.optDouble("w", w); }
        return w;
    }

    static String num(JSONObject b, String s) { return b.optBoolean("hide") ? "•••" : s; }
    static String fmtW(double w) { return String.format(Locale.US, "%.1f", w); }

    static void buzz(Context c) {
        if (!bundle(c).optBoolean("buzz", true)) return;
        try {
            android.os.Vibrator v = (android.os.Vibrator) c.getSystemService(Context.VIBRATOR_SERVICE);
            if (v == null) return;
            if (Build.VERSION.SDK_INT >= 26) v.vibrate(android.os.VibrationEffect.createOneShot(20, android.os.VibrationEffect.DEFAULT_AMPLITUDE)); else v.vibrate(20);
        } catch (Exception ignored) {}
    }

    /** A button that logs right here: a broadcast to LsWidget, told apart by its address. */
    static PendingIntent tap(Context c, String act, String arg) {
        Intent i = new Intent(c, LsWidget.class).setAction(ACT).setData(Uri.parse("lsw://t/" + act + "/" + Uri.encode(arg == null ? "" : arg)));
        return PendingIntent.getBroadcast(c, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** A button that opens the app at one place. */
    static PendingIntent open(Context c, String go) {
        // no data address here: the app's web view could take it as a page to open. Each place gets its own request code instead.
        Intent i = new Intent(c, MainActivity.class).putExtra("go", go);
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(c, 7000 + (go.hashCode() & 0xfff), i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    /** The little panel for saying (or typing) what you ate, over the home screen. */
    static PendingIntent voice(Context c, String meal) {
        Intent i = new Intent(c, WidgetVoice.class).putExtra("ml", meal).setData(Uri.parse("lsw://v/" + meal));
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
        return PendingIntent.getActivity(c, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
    }

    static int id(Context c, String n) { return c.getResources().getIdentifier(n, "id", c.getPackageName()); }
    static int dr(Context c, String n) { return c.getResources().getIdentifier(n, "drawable", c.getPackageName()); }

    static void refreshAll(Context c) {
        LsWidget.refresh(c);
        LsQuickWidget.refresh(c);
    }

    static int[] ids(Context c, Class<?> k) {
        try { return AppWidgetManager.getInstance(c).getAppWidgetIds(new ComponentName(c, k)); } catch (Exception e) { return new int[0]; }
    }
}
