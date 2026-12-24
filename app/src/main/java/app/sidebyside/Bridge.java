package app.sidebyside;

import android.app.NotificationManager;
import android.content.ActivityNotFoundException;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.media.AudioFormat;
import android.media.AudioRecord;
import android.media.MediaPlayer;
import android.media.MediaRecorder;
import android.os.Build;
import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;
import android.print.PrintDocumentInfo;
import android.print.PrintManager;
import android.speech.tts.TextToSpeech;
import android.util.Base64;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.util.Locale;
import org.json.JSONException;
import org.json.JSONObject;

/** Everything the pages can ask the phone to do. */
final class Bridge {
    private final Main a; private TextToSpeech tts; private volatile boolean voice;
    private MediaRecorder rec; private String recId; private MediaPlayer player;
    private volatile Thread coach; private Talk talk; private AudioRecord mic;

    Bridge(Main m) {
        a = m;
        tts = new TextToSpeech(m, new TextToSpeech.OnInitListener() { @Override public void onInit(int s) { if (s == TextToSpeech.SUCCESS && tts != null) { voice = true; if (tts.setLanguage(Locale.UK) < 0) tts.setLanguage(Locale.ENGLISH); } } });
    }
    void close() { hush(); stopCoach(); recStop(); if (tts != null) { tts.shutdown(); tts = null; } }

    @JavascriptInterface public String loadState() { return Store.load(a); }
    @JavascriptInterface public boolean saveState(String j) { return Store.save(a, j); }
    @JavascriptInterface public void schedule(String list, int repeat, String quiet) { Alarms.plan(a, list, repeat, quiet); }
    @JavascriptInterface public String drain() { return Alarms.drain(a); }
    @JavascriptInterface public String version() { try { return a.getPackageManager().getPackageInfo(a.getPackageName(), 0).versionName; } catch (PackageManager.NameNotFoundException e) { return ""; } }

    @JavascriptInterface public void speak(String t, float rate) { ReadAloud.pause(); TextToSpeech s = tts; if (s != null && voice) { s.setSpeechRate(rate); s.speak(t, TextToSpeech.QUEUE_FLUSH, null, "say"); } }
    @JavascriptInterface public void hush() { TextToSpeech s = tts; if (s != null && voice) s.stop(); }

    @JavascriptInterface public void photo(final String id, final String from) { a.runOnUiThread(new Runnable() { @Override public void run() { a.photo(id, from); } }); }
    @JavascriptInterface public void openFile(final String id) { a.runOnUiThread(new Runnable() { @Override public void run() { a.openFile(id); } }); }

    @JavascriptInterface public void shareFile(String name, final String mime, String b64, final String title) {
        try {
            File f = Store.out(a, name); Store.write(f, Base64.decode(b64, Base64.DEFAULT));
            Intent i = new Intent(Intent.ACTION_SEND).setType(mime).putExtra(Intent.EXTRA_STREAM, Files.uri(f)).putExtra(Intent.EXTRA_SUBJECT, title).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION); i.setClipData(android.content.ClipData.newRawUri("", Files.uri(f)));
            send(i);
        } catch (IOException e) { a.js("console.error('share failed')"); }
    }
    @JavascriptInterface public void shareText(String t) { send(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, t)); }
    private void send(final Intent i) { a.runOnUiThread(new Runnable() { @Override public void run() { try { a.startActivity(Intent.createChooser(i, null)); } catch (ActivityNotFoundException e) { /* nothing to share with */ } } }); }

    @JavascriptInterface public void printPdf(final String name, String b64) {
        final File f = Store.out(a, name); try { Store.write(f, Base64.decode(b64, Base64.DEFAULT)); } catch (IOException e) { return; }
        a.runOnUiThread(new Runnable() { @Override public void run() {
            ((PrintManager) a.getSystemService(Context.PRINT_SERVICE)).print(name, new PrintDocumentAdapter() {
                @Override public void onLayout(PrintAttributes o, PrintAttributes n, CancellationSignal c, LayoutResultCallback cb, Bundle x) { if (c.isCanceled()) cb.onLayoutCancelled(); else cb.onLayoutFinished(new PrintDocumentInfo.Builder(name).setContentType(PrintDocumentInfo.CONTENT_TYPE_DOCUMENT).build(), !n.equals(o)); }
                @Override public void onWrite(PageRange[] p, ParcelFileDescriptor d, CancellationSignal c, WriteResultCallback cb) { try { FileOutputStream o = new FileOutputStream(d.getFileDescriptor()); o.write(Store.read(new FileInputStream(f), 60 << 20)); o.close(); cb.onWriteFinished(new PageRange[] {PageRange.ALL_PAGES}); } catch (IOException e) { cb.onWriteFailed(null); } }
            }, new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4).build());
        } });
    }

    /* ---- your own voice for a word ---- */
    @JavascriptInterface public void recStart(final String id, final String name) {
        a.runOnUiThread(new Runnable() { @Override public void run() { a.withMic(id, new Runnable() { @SuppressWarnings("deprecation") @Override public void run() {
            File f = Store.media(a, name); if (f == null) { a.reply(id, new JSONObject()); return; }
            try {
                MediaRecorder r = new MediaRecorder(); r.setAudioSource(MediaRecorder.AudioSource.MIC); r.setOutputFormat(MediaRecorder.OutputFormat.MPEG_4); r.setAudioEncoder(MediaRecorder.AudioEncoder.AAC); r.setAudioSamplingRate(44100); r.setAudioEncodingBitRate(96000); r.setMaxDuration(10000); r.setOutputFile(f.getPath());
                r.setOnInfoListener(new MediaRecorder.OnInfoListener() { @Override public void onInfo(MediaRecorder m, int what, int x) { if (what == MediaRecorder.MEDIA_RECORDER_INFO_MAX_DURATION_REACHED) recStop(); } });
                r.prepare(); r.start(); synchronized (Bridge.this) { rec = r; recId = id; }
            } catch (Exception e) { a.reply(id, "error", "The microphone is busy. Close other apps that use it and try again."); }
        } }); } });
    }
    @JavascriptInterface public synchronized void recStop() {
        if (rec == null) return; MediaRecorder r = rec; String id = recId; rec = null; boolean ok = true;
        try { r.stop(); } catch (RuntimeException e) { ok = false; } r.release(); a.reply(id, "ok", ok);
    }
    @JavascriptInterface public synchronized void playFile(String name) {
        File f = Store.media(a, name); if (f == null || !f.exists()) return; if (player != null) player.release();
        try { player = new MediaPlayer(); player.setDataSource(f.getPath()); player.prepare(); player.start(); } catch (IOException e) { player = null; }
    }

    /* ---- Talk and pause: sound is measured and thrown away ---- */
    @JavascriptInterface public void coachStart(final String id) {
        a.runOnUiThread(new Runnable() { @Override public void run() { a.withMic(id, new Runnable() { @Override public void run() {
            stopCoach(); final int rate = 16000, size = Math.max(AudioRecord.getMinBufferSize(rate, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT), 6400);
            final AudioRecord m; try { m = new AudioRecord(MediaRecorder.AudioSource.VOICE_RECOGNITION, rate, AudioFormat.CHANNEL_IN_MONO, AudioFormat.ENCODING_PCM_16BIT, size); if (m.getState() != AudioRecord.STATE_INITIALIZED) throw new IllegalStateException(); m.startRecording(); } catch (RuntimeException e) { a.reply(id, "error", "The microphone is busy. Close other apps that use it and try again."); return; }
            final Talk t = new Talk(rate); talk = t; mic = m;
            Thread th = new Thread(new Runnable() { @Override public void run() { short[] b = new short[1600]; while (coach == Thread.currentThread()) { int n = m.read(b, 0, b.length); if (n > 0) synchronized (t) { t.feed(b, n); } else if (n < 0) break; } } }, "talk");
            coach = th; th.start(); a.reply(id, "ok", true);
        } }); } });
    }
    private Talk stopCoach() { Thread t = coach; coach = null; if (t != null) try { t.join(500); } catch (InterruptedException e) { Thread.currentThread().interrupt(); } if (mic != null) { try { mic.stop(); } catch (RuntimeException e) { /* already stopped */ } mic.release(); mic = null; } Talk k = talk; talk = null; return k; }
    @JavascriptInterface public String coachStop() {
        Talk t = stopCoach(); if (t == null) return "{}";
        synchronized (t) { Talk.Result r = t.finish(); try { return new JSONObject().put("seconds", r.seconds).put("turns", r.turns).put("longWaits", r.longWaits).put("you", r.you).put("child", r.child).put("apart", r.apart).toString(); } catch (JSONException e) { return "{}"; } }
    }

    @JavascriptInterface public void awake(final boolean on) { a.runOnUiThread(new Runnable() { @Override public void run() { if (on) a.getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); else a.getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); } }); }
    @JavascriptInterface public void bars(final String color, final boolean light) { a.runOnUiThread(new Runnable() { @Override public void run() { try { a.bars(Color.parseColor(color), light); } catch (IllegalArgumentException e) { /* leave as is */ } } }); }
    @JavascriptInterface public boolean notifOk() {
        if (Build.VERSION.SDK_INT >= 24) try { return (Boolean) NotificationManager.class.getMethod("areNotificationsEnabled").invoke(Alarms.nm(a)); } catch (Exception e) { return true; } return true;
    }
    /** Offers to add the widget. False when this phone's home screen can't do that by itself. */
    @JavascriptInterface public boolean pinWidget() {
        if (Build.VERSION.SDK_INT >= 26) try {
            Class<?> k = android.appwidget.AppWidgetManager.class; Object m = android.appwidget.AppWidgetManager.getInstance(a);
            return (Boolean) k.getMethod("isRequestPinAppWidgetSupported").invoke(m) && (Boolean) k.getMethod("requestPinAppWidget", android.content.ComponentName.class, Bundle.class, android.app.PendingIntent.class).invoke(m, new android.content.ComponentName(a, Widget.class), null, null);
        } catch (Exception e) { return false; } return false;
    }
    @JavascriptInterface public void askNotif(final String id) { a.runOnUiThread(new Runnable() { @Override public void run() { a.askNotif(id); } }); }

    @JavascriptInterface public String readFile(String name) { File f = Store.media(a, name); try { return f == null || !f.exists() ? "" : Base64.encodeToString(Store.read(new FileInputStream(f), 20 << 20), Base64.NO_WRAP); } catch (IOException e) { return ""; } }
    @JavascriptInterface public void writeFile(String name, String b64) { File f = Store.media(a, name); if (f != null) try { Store.write(f, Base64.decode(b64, Base64.DEFAULT)); } catch (Exception e) { /* skip a damaged photo */ } }
    @JavascriptInterface public void dropFile(String name) { File f = Store.media(a, name); if (f != null) f.delete(); }

    /* ---- Listen and Speak ---- */
    @JavascriptInterface public boolean listenStart(String title, String text) { return text != null && text.length() < 600000 && ReadAloud.play(a, title, text); }
    @JavascriptInterface public void listenCtl(String c, double n) {
        if ("pause".equals(c)) ReadAloud.pause(); else if ("toggle".equals(c)) ReadAloud.toggle(); else if ("back".equals(c)) ReadAloud.skip(-1); else if ("next".equals(c)) ReadAloud.skip(1); else if ("rate".equals(c)) ReadAloud.setRate(n); else if ("stop".equals(c)) ReadAloud.stop();
    }
    @JavascriptInterface public boolean dictateAvailable() { return Dictation.available(a); }
    @JavascriptInterface public void dictate(boolean on) { a.dictate(on); }

    /* ---- the tutor, the reader and videos, each in its own window ---- */
    @JavascriptInterface public void chatShow(int top, int width) { a.runOnUiThread(() -> a.chat.show(top, 0, width, ChatPane.NEW_CHAT)); }
    @JavascriptInterface public void chatHide() { a.runOnUiThread(() -> a.chat.hide()); }
    @JavascriptInterface public void chatInsert(String t) { if (t != null && t.length() < 20000) a.runOnUiThread(() -> a.chat.insert(t)); }
    @JavascriptInterface public String chatCtl(String c) {
        if ("paste".equals(c)) { String l = a.chat.readCopiedLink(); if (!l.startsWith("https://")) return l; a.runOnUiThread(() -> a.chat.load(l)); return "ok"; }
        a.runOnUiThread(() -> { if ("new".equals(c)) a.chat.go(ChatPane.NEW_CHAT); else if ("reload".equals(c)) a.chat.reload(); else if ("signout".equals(c)) a.chat.signOut(); else if ("browser".equals(c)) { String u = a.chat.currentUrl(); a.openOutside(android.net.Uri.parse(u != null && u.startsWith("https://") ? u : ChatPane.NEW_CHAT)); } });
        return "ok";
    }
    @JavascriptInterface public boolean copyText(String t) { return t != null && t.length() < 200000 && ChatPane.copy(a, t); }
    @JavascriptInterface public boolean openReader(String url, String title, boolean listen) { if (!ReaderActivity.canOpen(url)) return false; a.openReader(url, title, listen); return true; }
    @JavascriptInterface public void openOutside(String url) { if (ReaderActivity.canOpen(url)) a.openOutside(android.net.Uri.parse(url)); }
    @JavascriptInterface public boolean videoPlay(String json) {
        try { JSONObject o = new JSONObject(json); String v = o.optString("v"), id = o.optString("id"); if (id.isEmpty() || id.length() > 40 || !VideoActivity.isVideoId(v)) return false; a.openVideo(id, v, o.optString("title"), Math.max(0, Math.min(86400, o.optInt("start")))); return true; } catch (Exception e) { return false; }
    }
    @JavascriptInterface public String videoTake() { return VideoActivity.take(a); }
    @JavascriptInterface public String takeSavedLinks() { return ReaderActivity.takeSaved(a); }

    /* ---- alarms: what the phone allows, and how to fix it ---- */
    @JavascriptInterface public boolean night() { return (a.getResources().getConfiguration().uiMode & 0x30) == 0x20; }
    @JavascriptInterface public void testAlarm() { Alarms.test(a); }
    @JavascriptInterface public String status() {
        try {
            NotificationManager n = Alarms.nm(a); android.os.PowerManager p = (android.os.PowerManager) a.getSystemService(Context.POWER_SERVICE); android.media.AudioManager s = (android.media.AudioManager) a.getSystemService(Context.AUDIO_SERVICE);
            return new JSONObject().put("notifications", n.areNotificationsEnabled()).put("fullScreen", Build.VERSION.SDK_INT < 34 || n.canUseFullScreenIntent()).put("exact", Alarms.canExact(a)).put("battery", p.isIgnoringBatteryOptimizations(a.getPackageName())).put("alarmVolume", s.getStreamVolume(android.media.AudioManager.STREAM_ALARM)).toString();
        } catch (JSONException e) { return "null"; }
    }
    @JavascriptInterface public void fix(final String w) {
        a.runOnUiThread(() -> {
            android.net.Uri me = android.net.Uri.parse("package:" + a.getPackageName()); Intent i = null;
            if ("notifications".equals(w)) { if (Build.VERSION.SDK_INT >= 33 && !notifOk() && a.shouldShowRequestPermissionRationale("android.permission.POST_NOTIFICATIONS")) { a.askNotif("x"); return; } i = new Intent(android.provider.Settings.ACTION_APP_NOTIFICATION_SETTINGS).putExtra(android.provider.Settings.EXTRA_APP_PACKAGE, a.getPackageName()); }
            else if ("fullscreen".equals(w) && Build.VERSION.SDK_INT >= 34) i = new Intent(android.provider.Settings.ACTION_MANAGE_APP_USE_FULL_SCREEN_INTENT, me);
            else if ("exact".equals(w) && Build.VERSION.SDK_INT >= 31) i = new Intent(android.provider.Settings.ACTION_REQUEST_SCHEDULE_EXACT_ALARM, me);
            else if ("battery".equals(w)) i = new Intent(android.provider.Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, me);
            else if ("sound".equals(w)) i = new Intent(android.provider.Settings.ACTION_SOUND_SETTINGS);
            try { a.startActivity(i == null ? new Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS, me) : i); } catch (Exception e) { try { a.startActivity(new Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS, me)); } catch (Exception x) { /* nothing more to try */ } }
        });
    }

    /* ---- the whole app replacing itself (see SelfUpdate) ---- */
    @JavascriptInterface public String appStatus() { return SelfUpdate.status(a); }
    @JavascriptInterface public void appCtl(String c) {
        if ("now".equals(c)) SelfUpdate.run(a, true, false, a::app); else if ("seen".equals(c)) SelfUpdate.prefs(a).edit().putString("appNew", "").apply();
        else if ("allow".equals(c)) a.runOnUiThread(() -> { try { a.startActivity(new Intent(android.provider.Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, android.net.Uri.parse("package:" + a.getPackageName()))); } catch (Exception e) { try { a.startActivity(new Intent(android.provider.Settings.ACTION_SECURITY_SETTINGS)); } catch (Exception x) { /* nothing more to try */ } } });
    }

    /* ---- updates (see LiveUpdate) ---- */
    @JavascriptInterface public String liveStatus() { return LiveUpdate.status(a, a.set); }
    @JavascriptInterface public void pageReady(int n) { LiveUpdate.confirm(a, n); }
    @JavascriptInterface public void liveCtl(String c) { if ("auto".equals(c)) LiveUpdate.toggleAuto(a); else if ("check".equals(c)) a.update(true); else if ("apply".equals(c)) a.reload(); else if ("revert".equals(c)) { LiveUpdate.revert(a); a.reload(); } }
}
