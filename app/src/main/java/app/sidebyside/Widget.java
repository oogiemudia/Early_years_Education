package app.sidebyside;

import android.app.PendingIntent;
import android.appwidget.AppWidgetManager;
import android.appwidget.AppWidgetProvider;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.view.View;
import android.widget.RemoteViews;
import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.Locale;
import org.json.JSONArray;
import org.json.JSONObject;

/** The next thing to say, on the home screen. */
public final class Widget extends AppWidgetProvider {
    @Override public void onUpdate(Context c, AppWidgetManager m, int[] ids) { refresh(c); }

    static void refresh(Context c) {
        AppWidgetManager m = AppWidgetManager.getInstance(c); if (m == null) return;
        ComponentName me = new ComponentName(c, Widget.class); if (m.getAppWidgetIds(me).length == 0) return;
        JSONArray l = Alarms.list(c); JSONObject r = null; long now = System.currentTimeMillis();
        for (int i = 0; i < l.length(); i++) { JSONObject x = l.optJSONObject(i); if (x != null && !x.optString("say").isEmpty() && now < Alarms.midnight(x.optLong("at"))) { r = x; break; } }
        RemoteViews v = new RemoteViews(c.getPackageName(), R.layout.widget);
        String slot = r == null ? "play" : r.optString("slot"); boolean bed = "bed".equals(slot); int ink = bed ? Color.WHITE : Color.rgb(22, 36, 63);
        v.setInt(R.id.card, "setBackgroundResource", bed ? R.drawable.w_bed : "meal".equals(slot) ? R.drawable.w_meal : "out".equals(slot) ? R.drawable.w_out : "bath".equals(slot) ? R.drawable.w_bath : R.drawable.w_play);
        for (int id : new int[] {R.id.when, R.id.say, R.id.name}) v.setTextColor(id, ink);
        if (r == null) {
            v.setTextViewText(R.id.when, ""); v.setTextViewText(R.id.say, c.getString(R.string.nothing_due)); v.setTextViewText(R.id.name, ""); v.setViewVisibility(R.id.done, View.GONE);
            v.setOnClickPendingIntent(R.id.card, PendingIntent.getActivity(c, 4, new Intent(c, Main.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | Alarms.IMMUTABLE));
        } else {
            long at = r.optLong("at"); boolean today = at < Alarms.midnight(now); String id = r.optString("id"), t = r.optString("title");
            v.setTextViewText(R.id.when, (today ? "" : new SimpleDateFormat("EEEE", Locale.UK).format(new Date(at)) + ", ") + (today ? r.optString("slotName") : r.optString("slotName").toLowerCase(Locale.UK)) + ". Say:");
            v.setTextViewText(R.id.say, "\u201c" + r.optString("say") + "\u201d"); v.setTextViewText(R.id.name, t.contains(": ") ? t.substring(t.indexOf(": ") + 2) : t);
            v.setViewVisibility(R.id.done, today ? View.VISIBLE : View.GONE); v.setOnClickPendingIntent(R.id.done, Alarms.done1(c, id)); v.setOnClickPendingIntent(R.id.card, Alarms.open(c, id));
        }
        m.updateAppWidget(me, v);
    }
}
