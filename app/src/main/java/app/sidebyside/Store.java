package app.sidebyside;

import android.content.Context;
import android.content.SharedPreferences;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import org.json.JSONObject;

/** Everything the family writes stays in this app's private folder on the phone. */
final class Store {
    private Store() { }
    static SharedPreferences prefs(Context c) { return c.getSharedPreferences("reminders", Context.MODE_PRIVATE); }

    static byte[] read(InputStream in, int max) throws IOException {
        try {
            ByteArrayOutputStream o = new ByteArrayOutputStream(); byte[] b = new byte[16384]; int n;
            while ((n = in.read(b)) > 0) { o.write(b, 0, n); if (o.size() > max) throw new IOException("too big"); }
            return o.toByteArray();
        } finally { in.close(); }
    }
    static void write(File f, byte[] d) throws IOException {
        File t = new File(f.getPath() + ".new"); FileOutputStream o = new FileOutputStream(t);
        try { o.write(d); o.getFD().sync(); } finally { o.close(); }
        if (!t.renameTo(f)) throw new IOException("could not save");
    }

    static synchronized String load(Context c) {
        for (String n : new String[] {"state.json", "state.yesterday.json"}) {
            try { String s = new String(read(new FileInputStream(new File(c.getFilesDir(), n)), 60 << 20), "UTF-8"); new JSONObject(s); return s; }
            catch (Exception e) { /* try the older copy */ }
        }
        return "";
    }
    static synchronized boolean save(Context c, String json) {
        try {
            new JSONObject(json);
            File now = new File(c.getFilesDir(), "state.json"), old = new File(c.getFilesDir(), "state.yesterday.json");
            if (now.exists() && (!old.exists() || System.currentTimeMillis() - old.lastModified() > 86400000L)) write(old, read(new FileInputStream(now), 60 << 20));
            write(now, json.getBytes("UTF-8")); return true;
        } catch (Exception e) { return false; }
    }

    /** Photos and recordings. Only simple names are allowed, so nothing outside this folder can be reached. */
    static File media(Context c, String name) {
        if (name == null || !name.matches("[A-Za-z0-9_-][A-Za-z0-9_.-]{0,79}")) return null;
        File d = new File(c.getFilesDir(), "media"); d.mkdirs(); return new File(d, name);
    }
    static File out(Context c, String name) {
        File d = new File(c.getCacheDir(), "out"); d.mkdirs();
        String n = name == null ? "" : name.replaceAll("[^\\p{L}\\p{M}\\p{N} ._-]", "").trim(); if (n.isEmpty() || n.startsWith(".")) n = "file" + n;
        return new File(d, n);
    }
}
