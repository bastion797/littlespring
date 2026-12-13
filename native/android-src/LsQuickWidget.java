package app.littlespring;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.Context;
import android.content.Intent;
import android.widget.RemoteViews;

/** A small one-row widget: + water, say it, log food, sleep sounds and start a walk, one tap each. */
public class LsQuickWidget extends AppWidgetProvider {
    @Override
    public void onUpdate(Context ctx, AppWidgetManager m, int[] ids) {
        for (int id : ids) m.updateAppWidget(id, build(ctx));
    }

    static RemoteViews build(Context ctx) {
        RemoteViews v = new RemoteViews(ctx.getPackageName(), ctx.getResources().getIdentifier("ls_quick", "layout", ctx.getPackageName()));
        Intent add = new Intent(ctx, LsWidget.class).setAction(LsWidget.ADD_WATER);
        v.setOnClickPendingIntent(id(ctx, "q_water"), PendingIntent.getBroadcast(ctx, 41, add, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
        go(ctx, v, "q_say", "qasay", 45);
        go(ctx, v, "q_food", "qafood", 42);
        go(ctx, v, "q_sound", "sounds", 43);
        go(ctx, v, "q_walk", "startwalk", 44);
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
