package app.littlespring;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;

/** Sprig on your home screen: tap him for the quick-log screen, or "Say it" to log anything by voice. */
public class LsSprigWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context ctx, AppWidgetManager m, int[] ids) {
        for (int id : ids) m.updateAppWidget(id, build(ctx));
    }

    static RemoteViews build(Context ctx) {
        RemoteViews v = new RemoteViews(ctx.getPackageName(), ctx.getResources().getIdentifier("ls_sprig", "layout", ctx.getPackageName()));
        go(ctx, v, "s_root", "quick", 51);
        go(ctx, v, "s_say", "qasay", 52);
        return v;
    }

    private static void go(Context ctx, RemoteViews v, String view, String where, int req) {
        Intent i = new Intent(ctx, MainActivity.class).putExtra("go", where);
        i.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        v.setOnClickPendingIntent(id(ctx, view), PendingIntent.getActivity(ctx, req, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
    }

    private static int id(Context ctx, String n) {
        return ctx.getResources().getIdentifier(n, "id", ctx.getPackageName());
    }
}
