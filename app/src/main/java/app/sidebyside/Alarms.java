package app.sidebyside;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import java.util.Calendar;
import java.util.HashMap;
import java.util.Map;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Reminders that come back until "We did it" is tapped, or quiet time starts. */
public final class Alarms extends BroadcastReceiver {
    static final String DONE = "app.sidebyside.DONE", LATER = "app.sidebyside.LATER", RING = "app.sidebyside.RING", TEST = "app.sidebyside.TEST";
    static final int IMMUTABLE = 1 << 26, HOUR = 3600000;

    @Override public void onReceive(Context c, Intent i) {
        String a = i.getAction() == null ? "" : i.getAction(), id = i.getStringExtra("id");
        if (DONE.equals(a)) done(c, id); else if (LATER.equals(a)) later(c, id); else if (TEST.equals(a)) loud(c, AlarmService.sample()); else ring(c);
    }

    static synchronized JSONArray list(Context c) { try { return new JSONArray(Store.prefs(c).getString("list", "[]")); } catch (JSONException e) { return new JSONArray(); } }
    private static void put(Context c, JSONArray l) { Store.prefs(c).edit().putString("list", l.toString()).commit(); }

    /** A new plan from the app. Anything already ringing keeps its place. */
    static synchronized void plan(Context c, String json, int repeat, String quiet) {
        try {
            JSONArray in = new JSONArray(json), old = list(c); Map<String, JSONObject> was = new HashMap<String, JSONObject>();
            for (int k = 0; k < old.length(); k++) was.put(old.getJSONObject(k).getString("id"), old.getJSONObject(k));
            long now = System.currentTimeMillis();
            for (int k = 0; k < in.length(); k++) {
                JSONObject r = in.getJSONObject(k), o = was.remove(r.getString("id")); long at = r.getLong("at");
                boolean same = o != null && o.optLong("at") == at;
                r.put("next", same ? o.optLong("next", at) : at > now ? at : now + Math.max(repeat, 20) * 60000L);
                r.put("rung", same && o.optBoolean("rung"));
                if (same && o.optBoolean("loud")) r.put("loud", true).put("auto", o.optInt("auto"));
            }
            for (String gone : was.keySet()) cancel(c, gone);
            Store.prefs(c).edit().putInt("repeat", repeat).putString("quiet", quiet).commit(); put(c, in);
        } catch (JSONException e) { /* keep the plan we had */ }
        arm(c); Widget.refresh(c);
    }

    static long quietOn(Context c, long day) {
        String[] q = Store.prefs(c).getString("quiet", "20:30").split(":"); Calendar k = Calendar.getInstance(); k.setTimeInMillis(day);
        try { k.set(Calendar.HOUR_OF_DAY, Integer.parseInt(q[0])); k.set(Calendar.MINUTE, Integer.parseInt(q[1])); } catch (RuntimeException e) { k.set(Calendar.HOUR_OF_DAY, 20); }
        k.set(Calendar.SECOND, 0); k.set(Calendar.MILLISECOND, 0); return k.getTimeInMillis();
    }
    static long midnight(long t) { Calendar k = Calendar.getInstance(); k.setTimeInMillis(t); k.add(Calendar.DATE, 1); k.set(Calendar.HOUR_OF_DAY, 0); k.set(Calendar.MINUTE, 0); k.set(Calendar.SECOND, 5); return k.getTimeInMillis(); }

    /** When this one should ring next, or 0 if it has had its last go. */
    static long after(long now, int repeat, long quiet) { long n = now + repeat * 60000L; return repeat > 0 && n <= quiet ? n : 0; }

    static synchronized void ring(Context c) {
        JSONArray l = list(c), keep = new JSONArray(); long now = System.currentTimeMillis(); int repeat = Store.prefs(c).getInt("repeat", 20);
        for (int k = 0; k < l.length(); k++) {
            JSONObject r = l.optJSONObject(k); if (r == null) continue; long at = r.optLong("at"), next = r.optLong("next", at);
            if (now >= midnight(at)) { cancel(c, r.optString("id")); continue; }
            if (next > 0 && next <= now + 1000) {
                // a phone that was switched off shouldn't catch up in the middle of the night
                boolean loud = r.optBoolean("ring") && !r.optString("say").isEmpty() && (!r.optBoolean("rung") || r.optBoolean("loud"));
                r.remove("loud");
                if (now <= Math.max(quietOn(c, at), at + 5 * 60000L) && !(loud && loud(c, r))) show(c, r);
                try { r.put("rung", true); r.put("next", after(now, repeat, quietOn(c, at))); } catch (JSONException e) { /* not possible with these types */ }
            }
            keep.put(r);
        }
        put(c, keep); arm(c); Widget.refresh(c);
    }

    /** Rings like an alarm clock. False when Android won't let it, so an ordinary reminder shows instead. */
    private static boolean loud(Context c, JSONObject r) {
        try { c.startForegroundService(new Intent(c, AlarmService.class).setAction(AlarmService.RING).putExtra("alarm", r.toString())); return true; } catch (Exception e) { return false; }
    }
    /** Ring again in a few minutes. After three times with nobody answering it goes back to quiet reminders. */
    static synchronized void snooze(Context c, String id, int minutes, boolean byItself) {
        JSONArray l = list(c); long now = System.currentTimeMillis();
        for (int k = 0; k < l.length(); k++) { JSONObject r = l.optJSONObject(k); if (r == null || !r.optString("id").equals(id)) continue; try { int n = byItself ? r.optInt("auto") + 1 : 0; r.put("auto", n); if (n <= 3) r.put("loud", true).put("next", now + minutes * 60000L); } catch (JSONException e) { /* fine */ } }
        put(c, l); arm(c);
    }
    static void test(Context c) {
        PendingIntent p = PendingIntent.getBroadcast(c, 9, new Intent(c, Alarms.class).setAction(TEST).addFlags(Intent.FLAG_RECEIVER_FOREGROUND), PendingIntent.FLAG_UPDATE_CURRENT | IMMUTABLE);
        set(c, System.currentTimeMillis() + 10000, p, true);
    }
    static boolean canExact(Context c) { return Build.VERSION.SDK_INT < 31 || ((AlarmManager) c.getSystemService(Context.ALARM_SERVICE)).canScheduleExactAlarms(); }
    /** An alarm-clock alarm also shows the little clock in the status bar and wakes a sleeping phone on time. */
    private static void set(Context c, long t, PendingIntent p, boolean clock) {
        AlarmManager m = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        try {
            if (clock && canExact(c)) m.setAlarmClock(new AlarmManager.AlarmClockInfo(t, PendingIntent.getActivity(c, 5, new Intent(c, Main.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | IMMUTABLE)), p);
            else m.setExactAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p);
        } catch (SecurityException e) { m.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p); }
    }

    static synchronized void done(Context c, String id) {
        if (id == null) return; JSONArray l = list(c), keep = new JSONArray(); boolean had = false;
        for (int k = 0; k < l.length(); k++) { JSONObject r = l.optJSONObject(k); if (r != null && id.equals(r.optString("id"))) had = true; else if (r != null) keep.put(r); }
        if (had) try { JSONArray q = new JSONArray(Store.prefs(c).getString("done", "[]")); q.put(new JSONObject().put("id", id)); Store.prefs(c).edit().putString("done", q.toString()).commit(); } catch (JSONException e) { /* nothing to add */ }
        put(c, keep); cancel(c, id); arm(c); Widget.refresh(c);
    }
    static synchronized void later(Context c, String id) {
        JSONArray l = list(c); long now = System.currentTimeMillis();
        for (int k = 0; k < l.length(); k++) { JSONObject r = l.optJSONObject(k); if (r != null && r.optString("id").equals(id)) try { r.put("next", now + HOUR < quietOn(c, now) ? now + HOUR : 0); } catch (JSONException e) { /* fine */ } }
        put(c, l); cancel(c, id); arm(c);
    }
    static synchronized String drain(Context c) { String s = Store.prefs(c).getString("done", "[]"); Store.prefs(c).edit().putString("done", "[]").commit(); return s; }

    static void arm(Context c) {
        long now = System.currentTimeMillis(), t = midnight(now); JSONArray l = list(c); boolean clock = false;
        for (int k = 0; k < l.length(); k++) { JSONObject r = l.optJSONObject(k); long n = r == null ? 0 : r.optLong("next"); if (n > 0 && Math.max(n, now + 1000) < t) { t = Math.max(n, now + 1000); clock = r.optBoolean("ring") && (!r.optBoolean("rung") || r.optBoolean("loud")); } }
        AlarmManager m = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        PendingIntent p = PendingIntent.getBroadcast(c, 1, new Intent(c, Alarms.class).setAction(RING).addFlags(Intent.FLAG_RECEIVER_FOREGROUND), PendingIntent.FLAG_UPDATE_CURRENT | IMMUTABLE);
        if (l.length() == 0) { m.cancel(p); return; }
        set(c, t, p, clock);
    }

    static NotificationManager nm(Context c) { return (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE); }
    static void cancel(Context c, String id) { nm(c).cancel(id, 7); }
    private static PendingIntent tap(Context c, String action, String id) {
        return PendingIntent.getBroadcast(c, 2, new Intent(c, Alarms.class).setAction(action).addFlags(Intent.FLAG_RECEIVER_FOREGROUND).putExtra("id", id).setData(Uri.fromParts("sbs", id, null)), PendingIntent.FLAG_UPDATE_CURRENT | IMMUTABLE);
    }
    static PendingIntent done1(Context c, String id) { return tap(c, DONE, id); }
    static PendingIntent open(Context c, String id) {
        return PendingIntent.getActivity(c, 3, new Intent(c, Main.class).setAction("app.sidebyside.OPEN").putExtra("id", id).setData(Uri.fromParts("sbs", id, null)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | IMMUTABLE);
    }

    @SuppressWarnings("deprecation")
    private static Notification.Builder builder(Context c) {
        if (Build.VERSION.SDK_INT >= 26) try { // written this way so it also compiles with older Android tools
            Class<?> ch = Class.forName("android.app.NotificationChannel");
            Object o = ch.getConstructor(String.class, CharSequence.class, int.class).newInstance("activities", c.getString(R.string.channel), 4);
            NotificationManager.class.getMethod("createNotificationChannel", ch).invoke(nm(c), o);
            return Notification.Builder.class.getConstructor(Context.class, String.class).newInstance(c, "activities");
        } catch (Exception e) { /* fall through to the plain one */ }
        return new Notification.Builder(c).setPriority(Notification.PRIORITY_HIGH).setDefaults(Notification.DEFAULT_ALL);
    }
    @SuppressWarnings("deprecation")
    private static void show(Context c, JSONObject r) {
        String id = r.optString("id"), say = r.optString("say"), body = r.optString("body"); boolean plain = say.isEmpty();
        String line = plain ? body : "Say: \u201c" + say + "\u201d";
        Notification.Builder b = builder(c).setSmallIcon(R.drawable.ic_note).setColor(Color.rgb(22, 36, 63)).setContentTitle(r.optString("title")).setContentText(line)
            .setStyle(new Notification.BigTextStyle().bigText(plain ? body : line + "\n" + body)).setCategory(Notification.CATEGORY_REMINDER)
            .setVisibility(Notification.VISIBILITY_PRIVATE).setShowWhen(true).setWhen(System.currentTimeMillis()).setAutoCancel(plain).setContentIntent(open(c, id));
        if (!plain) b.addAction(new Notification.Action.Builder(0, c.getString(R.string.did_it), tap(c, DONE, id)).build()).addAction(new Notification.Action.Builder(0, c.getString(R.string.in_an_hour), tap(c, LATER, id)).build());
        try { nm(c).notify(id, 7, b.build()); } catch (SecurityException e) { /* reminders are switched off in the phone's settings */ }
    }
}
