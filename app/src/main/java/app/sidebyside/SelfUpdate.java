package app.sidebyside;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.BroadcastReceiver;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Arrays;
import java.util.HashSet;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Replaces the whole app with a newer version, so nobody has to fetch and install a file by hand. LiveUpdate does the
 * same for the pages; this is for the Android part (alarms, the tutor's window and so on).
 *
 * download/app.json on GitHub's main branch names the newest version and its SHA-256 fingerprint. A few times a day, on
 * wifi, when nobody is using the app and no reminder is close, the file is fetched, checked and installed. Android 12 and
 * newer let an app do this to itself without asking, once "Allow from this source" is on. Older ones ask for one tap.
 *
 * Android refuses any file not signed with the same key as the app already on the phone, so a stranger's file can't get in.
 */
public final class SelfUpdate extends JobService {
    static final String FROM = "https://raw.githubusercontent.com/oogiemudia/Early_years_Education/main/download/";
    static final int JOB = 41, NOTE = 8; private static final int MAX = 80 << 20;
    private static final long EVERY = 6 * 3600000L, LOOK = 3 * 3600000L, SOON = 10 * 60000L;
    private static boolean busy;

    interface Done { void result(String state); }

    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("live", Context.MODE_PRIVATE); }
    static boolean allowed(Context c) { return c.getPackageManager().canRequestPackageInstalls(); }
    private static PackageInfo me(Context c) { try { return c.getPackageManager().getPackageInfo(c.getPackageName(), 0); } catch (PackageManager.NameNotFoundException e) { throw new IllegalStateException(e); } }

    /* ---- in the background ---- */
    static void schedule(Context c) {
        JobScheduler s = (JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE); if (s == null || s.getPendingJob(JOB) != null) return;
        try { s.schedule(new JobInfo.Builder(JOB, new ComponentName(c, SelfUpdate.class)).setPeriodic(EVERY).setRequiredNetworkType(JobInfo.NETWORK_TYPE_UNMETERED).setRequiresBatteryNotLow(true).setPersisted(true).setBackoffCriteria(30 * 60000L, JobInfo.BACKOFF_POLICY_LINEAR).build()); } catch (RuntimeException e) { /* updates can still be asked for in Settings */ }
    }
    @Override public boolean onStartJob(JobParameters p) {
        if (!prefs(this).getBoolean("auto", true)) return false;
        LiveUpdate.check(this, false, (s, n) -> run(this, false, false, state -> jobFinished(p, "later".equals(state)))); return true;
    }
    @Override public boolean onStopJob(JobParameters p) { return true; }

    /** Nobody is using the app, nothing is ringing or being read aloud, and no reminder is due in the next ten minutes. */
    private static boolean quiet(Context c) {
        if (!App.idle() || AlarmService.on || ReadAloud.state() == ReadAloud.PLAYING) return false;
        JSONArray l = Alarms.list(c); long now = System.currentTimeMillis(); for (int k = 0; k < l.length(); k++) { JSONObject r = l.optJSONObject(k); long n = r == null ? 0 : r.optLong("next"); if (n > now - 60000L && n < now + SOON) return false; } return true;
    }

    /* ---- looking and installing ---- */
    /** Only finds out whether there is a newer version. Used when the app opens. */
    static void look(Context c, boolean asked, Done d) {
        long last = prefs(c).getLong("appChecked", 0), now = System.currentTimeMillis(); if (!asked && (!prefs(c).getBoolean("auto", true) || last > 0 && now >= last && now - last < LOOK)) { d.result("none"); return; }
        run(c, asked, true, d);
    }
    static void run(Context context, final boolean asked, final boolean onlyLook, final Done d) {
        final Context c = context.getApplicationContext(); final Handler main = new Handler(Looper.getMainLooper());
        synchronized (SelfUpdate.class) { if (busy) { d.result("busy"); return; } busy = true; }
        new Thread(() -> {
            String state, why = ""; try { state = work(c, asked, onlyLook); } catch (Exception e) { state = "error"; why = String.valueOf(e.getMessage() == null ? e.getClass().getSimpleName() : e.getMessage()); }
            SharedPreferences.Editor e = prefs(c).edit().putLong("appChecked", System.currentTimeMillis()); if (!why.isEmpty() || "none".equals(state)) e.putString("appError", why.length() > 120 ? why.substring(0, 120) : why); e.apply();
            synchronized (SelfUpdate.class) { busy = false; } final String s = state; main.post(() -> d.result(s));
        }, "app-update").start();
    }

    private static HttpURLConnection open(String name) throws IOException {
        HttpURLConnection h = (HttpURLConnection) new URL(FROM + name).openConnection(); h.setConnectTimeout(15000); h.setReadTimeout(30000); h.setInstanceFollowRedirects(false); h.setUseCaches(false);
        if (h.getResponseCode() != 200) { int k = h.getResponseCode(); h.disconnect(); throw new IOException("The update server answered " + k); } return h;
    }
    private static byte[] get(String name, int max) throws IOException { HttpURLConnection h = open(name); try { return Store.read(h.getInputStream(), max); } finally { h.disconnect(); } }

    private static String work(Context c, boolean asked, boolean onlyLook) throws Exception {
        JSONObject m = new JSONObject(new String(get("app.json", 1 << 16), "UTF-8")); int v = m.getInt("versionCode"), have = me(c).versionCode; SharedPreferences p = prefs(c); File dir = new File(c.getCacheDir(), "update");
        if (v <= have || m.optInt("minSdk") > Build.VERSION.SDK_INT) { p.edit().putInt("appFound", 0).apply(); empty(dir, null); return "none"; }
        p.edit().putInt("appFound", v).putString("appFoundName", m.optString("versionName", "" + v)).apply();
        if (onlyLook) return "ready"; if (!allowed(c)) return "allow";
        if (!asked && p.getInt("appFailed", 0) == v && p.getInt("appTries", 0) >= 3) return "none"; // this one won't go in by itself, so wait for the next
        String want = m.getString("sha256"); File f = new File(dir, v + ".apk"); dir.mkdirs(); empty(dir, f.getName());
        if (!f.isFile() || !LiveUpdate.sha(Store.read(new FileInputStream(f), MAX)).equals(want)) { byte[] b = get(m.optString("file", "side-by-side.apk").replaceAll("[^A-Za-z0-9._-]", ""), MAX); if (!LiveUpdate.sha(b).equals(want)) throw new IOException("the file did not match, trying again later"); Store.write(f, b); }
        ours(c, f, v); if (!asked && !quiet(c)) return "later"; install(c, f, v, asked); return "installing";
    }
    /** The file must be this app, the version it says it is, and signed by the same key. Android checks the last one again. */
    private static void ours(Context c, File f, int v) throws IOException {
        PackageManager pm = c.getPackageManager(); PackageInfo i = pm.getPackageArchiveInfo(f.getPath(), 0); if (i == null || !c.getPackageName().equals(i.packageName) || i.versionCode != v) throw new IOException("the file is not this app");
        if (Build.VERSION.SDK_INT >= 28) try {
            PackageInfo a = pm.getPackageArchiveInfo(f.getPath(), PackageManager.GET_SIGNING_CERTIFICATES), b = pm.getPackageInfo(c.getPackageName(), PackageManager.GET_SIGNING_CERTIFICATES);
            if (a != null && a.signingInfo != null && !new HashSet<Signature>(Arrays.asList(a.signingInfo.getApkContentsSigners())).equals(new HashSet<Signature>(Arrays.asList(b.signingInfo.getApkContentsSigners())))) throw new IOException("the file was signed by someone else");
        } catch (PackageManager.NameNotFoundException e) { throw new IOException(e); }
    }
    private static void install(Context c, File f, int v, boolean asked) throws IOException {
        PackageInstaller pi = c.getPackageManager().getPackageInstaller(); for (PackageInstaller.SessionInfo s : pi.getMySessions()) try { pi.abandonSession(s.getSessionId()); } catch (RuntimeException e) { /* it has gone already */ }
        PackageInstaller.SessionParams p = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL); p.setAppPackageName(c.getPackageName()); p.setSize(f.length()); if (Build.VERSION.SDK_INT >= 31) p.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
        int id = pi.createSession(p); PackageInstaller.Session s = pi.openSession(id);
        try {
            try (InputStream in = new FileInputStream(f); OutputStream o = s.openWrite("app", 0, f.length())) { byte[] b = new byte[65536]; int n; while ((n = in.read(b)) > 0) o.write(b, 0, n); s.fsync(o); }
            prefs(c).edit().putBoolean("appAsked", asked).commit();
            s.commit(PendingIntent.getBroadcast(c, id, new Intent(c, Result.class).putExtra("v", v), PendingIntent.FLAG_UPDATE_CURRENT | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0)).getIntentSender());
        } catch (IOException | RuntimeException e) { s.abandon(); throw e; } finally { s.close(); }
    }
    private static void empty(File d, String keep) { File[] l = d.listFiles(); if (l != null) for (File x : l) if (!x.getName().equals(keep)) x.delete(); }

    /** What Android says about the install. When it works the app has already been replaced, and Boot carries on. */
    public static final class Result extends BroadcastReceiver {
        @SuppressWarnings("deprecation") @Override public void onReceive(Context c, Intent i) {
            int s = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE); if (s == PackageInstaller.STATUS_SUCCESS) return;
            if (s == PackageInstaller.STATUS_PENDING_USER_ACTION) {
                Intent ask = i.getParcelableExtra(Intent.EXTRA_INTENT); if (ask == null) return; ask.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
                if (App.showing > 0) try { c.startActivity(ask); return; } catch (RuntimeException e) { /* the notification will do */ }
                note(c, "A newer version is ready", "Tap to put it in. Everything you\u2019ve saved stays.", PendingIntent.getActivity(c, 9, ask, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)); return;
            }
            SharedPreferences p = prefs(c); int v = i.getIntExtra("v", 0); String why = s == PackageInstaller.STATUS_FAILURE_ABORTED ? "Android\u2019s question was closed" : s == PackageInstaller.STATUS_FAILURE_STORAGE ? "The phone is short of space" : "Android said no: " + i.getStringExtra(PackageInstaller.EXTRA_STATUS_MESSAGE);
            p.edit().putString("appError", why.length() > 120 ? why.substring(0, 120) : why).putInt("appTries", p.getInt("appFailed", 0) == v ? p.getInt("appTries", 0) + 1 : 1).putInt("appFailed", v).apply();
        }
    }
    private static void note(Context c, String title, String text, PendingIntent tap) {
        NotificationChannel ch = new NotificationChannel("updates", "App updates", android.app.NotificationManager.IMPORTANCE_LOW); Alarms.nm(c).createNotificationChannel(ch);
        try { Alarms.nm(c).notify(NOTE, new Notification.Builder(c, "updates").setSmallIcon(R.drawable.ic_note).setContentTitle(title).setContentText(text).setAutoCancel(true).setContentIntent(tap).build()); } catch (SecurityException e) { /* notifications are off */ }
    }
    /** Runs in the new version, straight after it has replaced the old one. */
    static void replaced(Context c) {
        SharedPreferences p = prefs(c); boolean asked = p.getBoolean("appAsked", false); empty(new File(c.getCacheDir(), "update"), null); Alarms.nm(c).cancel(NOTE);
        p.edit().putString("appNew", me(c).versionName).putInt("appFound", 0).putInt("appFailed", 0).putInt("appTries", 0).putString("appError", "").putBoolean("appAsked", false).apply(); schedule(c);
        if (asked) note(c, "Side by Side is up to date", "Tap to open it again.", PendingIntent.getActivity(c, 10, new Intent(c, Main.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE));
    }
    static String status(Context c) {
        SharedPreferences p = prefs(c); int f = p.getInt("appFound", 0), v = me(c).versionCode;
        try { return new JSONObject().put("name", me(c).versionName).put("found", f > v ? p.getString("appFoundName", "") : "").put("allowed", allowed(c)).put("silent", Build.VERSION.SDK_INT >= 31).put("auto", p.getBoolean("auto", true)).put("error", p.getString("appError", "")).put("fresh", p.getString("appNew", "")).toString(); } catch (JSONException e) { return "null"; }
    }
}
