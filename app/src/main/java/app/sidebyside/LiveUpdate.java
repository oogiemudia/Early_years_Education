package app.sidebyside;

import android.content.Context;
import android.content.SharedPreferences;
import android.os.Handler;
import android.os.Looper;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;
import java.util.Iterator;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Updates without a new install, the way Cap and Gown does it. The pages in the app can be newer than the ones it was
 * built with: www/page.json on GitHub's main branch has a page number and the fingerprint (SHA-256) of every file. When
 * that number is higher, only the files that changed are fetched, each is checked against its fingerprint, and the new
 * set is used from the next time the app opens.
 *
 * Safety: a new set must say it has drawn (pageReady). If it doesn't after two tries, the built-in one comes back.
 * Nothing about the family is sent. This only downloads.
 */
final class LiveUpdate {
    static final String SOURCE = "https://raw.githubusercontent.com/oogiemudia/Early_years_Education/main/app/src/main/assets/www/";
    private static final long EVERY = 3 * 3600000L, AFTER_ERROR = 15 * 60000L;
    private static boolean busy;

    interface Done { void result(String state, int page); }
    private LiveUpdate() { }

    private static SharedPreferences prefs(Context c) { return c.getSharedPreferences("live", Context.MODE_PRIVATE); }
    private static File dir(Context c, String n) { return new File(new File(c.getFilesDir(), "page"), n); }
    private static JSONObject built(Context c) { try { return new JSONObject(new String(Store.read(c.getAssets().open("www/page.json"), 1 << 20), "UTF-8")); } catch (Exception e) { return new JSONObject(); } }
    static int bundled(Context c) { return built(c).optInt("page"); }

    /** A set is only good on top of the built-in files it was compared with. */
    private static boolean usable(Context c) { SharedPreferences p = prefs(c); int n = p.getInt("page", 0), b = bundled(c); return n > b && p.getInt("base", -1) == b && n != p.getInt("bad", 0) && new File(dir(c, "" + n), "page.json").isFile(); }

    /** The set to show for this start of the page: its number, or 0 for the built-in one. Counts a try until it says it's ready. */
    static synchronized int choose(Context c) {
        if (!usable(c)) return 0;
        SharedPreferences p = prefs(c); int n = p.getInt("page", 0);
        File[] sets = new File(c.getFilesDir(), "page").listFiles(); if (sets != null) for (File x : sets) if (!x.getName().equals("" + n) && x.getName().matches("[0-9]+")) wipe(x, null);
        if (p.getInt("ok", 0) != n) { int t = p.getInt("tries", 0); if (t >= 2) { p.edit().putInt("bad", n).apply(); return 0; } p.edit().putInt("tries", t + 1).commit(); }
        return n;
    }
    static InputStream open(Context c, int set, String path) throws IOException {
        if (set > 0) { File f = new File(dir(c, "" + set), path); if (f.isFile() && f.getCanonicalPath().startsWith(dir(c, "" + set).getCanonicalPath() + File.separator)) return new FileInputStream(f); }
        return c.getAssets().open("www/" + path);
    }
    static synchronized void confirm(Context c, int page) { SharedPreferences p = prefs(c); if (page > 0 && page == p.getInt("page", 0)) p.edit().putInt("ok", page).putInt("tries", 0).apply(); }
    static void toggleAuto(Context c) { SharedPreferences p = prefs(c); p.edit().putBoolean("auto", !p.getBoolean("auto", true)).commit(); }
    static synchronized void revert(Context c) { SharedPreferences p = prefs(c); p.edit().putInt("bad", p.getInt("page", 0)).putInt("page", 0).putInt("ok", 0).putInt("tries", 0).commit(); wipe(new File(c.getFilesDir(), "page"), ""); }

    static String status(Context c, int showing) {
        SharedPreferences p = prefs(c); int b = bundled(c), n = usable(c) ? p.getInt("page", 0) : 0;
        try { return new JSONObject().put("bundled", b).put("page", showing > 0 ? showing : b).put("waiting", n > 0 && n != showing ? n : 0).put("auto", p.getBoolean("auto", true)).put("lastError", p.getString("error", "")).toString(); } catch (JSONException e) { return "null"; }
    }

    static void check(final Context context, boolean asked, final Done done) {
        final Context c = context.getApplicationContext(); final Handler main = new Handler(Looper.getMainLooper()); SharedPreferences p = prefs(c); long now = System.currentTimeMillis();
        if (!asked) {
            if (!p.getBoolean("auto", true)) { done.result("off", 0); return; }
            long wait = p.getString("error", "").isEmpty() ? EVERY : AFTER_ERROR, last = p.getLong("checked", 0);
            if (last > 0 && now >= last && now - last < wait) { done.result("none", 0); return; }
        }
        synchronized (LiveUpdate.class) { if (busy) { done.result("busy", 0); return; } busy = true; }
        new Thread(() -> {
            String state = "error", why = ""; int page = 0;
            try { page = fetch(c); state = page > 0 ? "ready" : "none"; } catch (Exception e) { why = String.valueOf(e.getMessage() == null ? e.getClass().getSimpleName() : e.getMessage()); }
            prefs(c).edit().putLong("checked", System.currentTimeMillis()).putString("error", why.length() > 120 ? why.substring(0, 120) : why).apply();
            synchronized (LiveUpdate.class) { busy = false; }
            final String s = state; final int n = page; main.post(() -> done.result(s, n));
        }, "live").start();
    }

    private static byte[] get(String path, int max) throws IOException {
        HttpURLConnection h = (HttpURLConnection) new URL(SOURCE + path).openConnection();
        try { h.setConnectTimeout(15000); h.setReadTimeout(25000); h.setInstanceFollowRedirects(false); h.setUseCaches(false); if (h.getResponseCode() != 200) throw new IOException("The update server answered " + h.getResponseCode()); return Store.read(h.getInputStream(), max); } finally { h.disconnect(); }
    }
    static String sha(byte[] b) throws IOException { try { StringBuilder s = new StringBuilder(); for (byte x : MessageDigest.getInstance("SHA-256").digest(b)) s.append(String.format("%02x", x)); return s.toString(); } catch (java.security.NoSuchAlgorithmException e) { throw new IOException(e); } }

    /** The new page number when a newer set was saved, or 0. */
    private static int fetch(Context c) throws Exception {
        byte[] raw = get("page.json", 1 << 20); JSONObject m = new JSONObject(new String(raw, "UTF-8")), here = built(c), files = m.getJSONObject("files"), had = here.optJSONObject("files"); if (had == null) had = new JSONObject();
        SharedPreferences p = prefs(c); int page = m.getInt("page"), have = Math.max(here.optInt("page"), usable(c) ? p.getInt("page", 0) : 0);
        if (page <= have || page == p.getInt("bad", 0) || m.optInt("minApp") > c.getPackageManager().getPackageInfo(c.getPackageName(), 0).versionCode) return 0;
        File old = usable(c) ? dir(c, "" + p.getInt("page", 0)) : null, tmp = dir(c, "new"); wipe(tmp, null); if (!tmp.mkdirs()) throw new IOException("no room for the update"); long total = 0;
        for (Iterator<String> it = files.keys(); it.hasNext(); ) {
            String f = it.next(), want = files.getString(f); if (!f.matches("[A-Za-z0-9_][A-Za-z0-9_./-]{0,99}") || f.contains("..")) throw new IOException("odd file name");
            if (want.equals(had.optString(f))) continue; // the same as the one built in
            byte[] b = null; if (old != null && new File(old, f).isFile()) { b = Store.read(new FileInputStream(new File(old, f)), 8 << 20); if (!sha(b).equals(want)) b = null; }
            if (b == null) { b = get(f, 8 << 20); if (!sha(b).equals(want)) throw new IOException("a file did not match, trying again later"); }
            total += b.length; if (total > 40L << 20) throw new IOException("the update is too big");
            File to = new File(tmp, f); to.getParentFile().mkdirs(); Store.write(to, b);
        }
        Store.write(new File(tmp, "page.json"), raw); File to = dir(c, "" + page); wipe(to, null); if (!tmp.renameTo(to)) throw new IOException("could not save the update");
        p.edit().putInt("page", page).putInt("base", here.optInt("page")).putInt("ok", 0).putInt("tries", 0).commit(); return page;
    }
    /** Clears a folder of downloaded pages. Only ever called on folders inside files/page. */
    private static void wipe(File f, String keep) { File[] l = f.listFiles(); if (l != null) for (File x : l) wipe(x, null); if (keep == null) f.delete(); }
}
