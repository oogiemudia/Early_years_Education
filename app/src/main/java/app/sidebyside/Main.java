package app.sidebyside;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.Matrix;
import android.media.ExifInterface;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.Toast;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.json.JSONException;
import org.json.JSONObject;

public final class Main extends Activity implements ReadAloud.Listener {
    /** An address Google keeps for apps to serve their own files. Nothing is fetched from it. */
    static final String HOME = "https://appassets.androidplatform.net/";
    static final int MIC = 11, CAMERA = 12, NOTIF = 13, FACE = 14, R_CAM = 21, R_PICK = 22, R_FILE = 23, R_ATTACH = 25, CHATMIC = 15;

    WebView web; Bridge bridge; ChatPane chat; int set; private Dictation dictation; private ValueCallback<Uri[]> attach; private boolean ready; private final List<String> waiting = new ArrayList<String>();
    private String photoId, fileId, micId, notifId; private Runnable afterMic; private PermissionRequest face, chatMic;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        if (b != null) photoId = null;
        web = new WebView(this); web.setBackgroundColor(Color.WHITE); web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        FrameLayout root = new FrameLayout(this); root.addView(web, new FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.MATCH_PARENT)); setContentView(root);
        chat = new ChatPane(this, root); // its own window: it has no way to reach the page or anything saved in it
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
        WebSettings s = web.getSettings(); s.setJavaScriptEnabled(true); s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setMediaPlaybackRequiresUserGesture(false); s.setCacheMode(WebSettings.LOAD_NO_CACHE);
        s.setBlockNetworkLoads(true); // the page with the family's notes never uses the network. Its files come from serve()
        web.setWebViewClient(new Client()); web.setWebChromeClient(new Chrome());
        bridge = new Bridge(this); web.addJavascriptInterface(bridge, "NativeBridge");
        ReadAloud.init(this); ReadAloud.addListener(this); AlarmService.ensureChannels(this);
        reload(); if (b == null) arrive(getIntent()); update(false);
    }
    /** Starts the page, from a newer downloaded set when there is one (see LiveUpdate). */
    void reload() { runOnUiThread(() -> { ready = false; chat.hide(); if (dictation != null) dictation.cancel(); set = LiveUpdate.choose(this); web.loadUrl(HOME + "index.html"); }); }
    void update(boolean asked) { LiveUpdate.check(this, asked, (state, page) -> { if (asked || "ready".equals(state)) try { reply("update", new JSONObject().put("state", state).put("page", page).put("asked", asked)); } catch (JSONException e) { /* plain types only */ } });
        SelfUpdate.look(this, asked, state -> { if (asked || "ready".equals(state)) app(state); }); }
    void app(String state) { try { reply("app", new JSONObject().put("state", state)); } catch (JSONException e) { /* plain types only */ } }

    private final class Client extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return serve(r.getUrl()); }
        @SuppressWarnings("deprecation") @Override public boolean shouldOverrideUrlLoading(WebView v, String url) { return !url.startsWith(HOME); }
        @Override public void onPageFinished(WebView v, String url) { ready = true; for (String js : waiting) web.evaluateJavascript(js, null); waiting.clear(); }
    }
    private final class Chrome extends WebChromeClient {
        /** The feelings mirror shows the camera on screen. It never saves or sends a picture. */
        @Override public void onPermissionRequest(final PermissionRequest r) {
            runOnUiThread(new Runnable() { @Override public void run() {
                boolean only = r.getOrigin().toString().startsWith(HOME.substring(0, HOME.length() - 1)); for (String x : r.getResources()) if (!PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(x)) only = false;
                if (!only) r.deny(); else if (has(Manifest.permission.CAMERA)) r.grant(r.getResources()); else { face = r; requestPermissions(new String[] {Manifest.permission.CAMERA}, FACE); }
            } });
        }
    }

    private static final Map<String, String> HEADERS = new HashMap<>();
    static {
        HEADERS.put("Cache-Control", "no-store"); // and a second lock on the same door: the page may only talk to its own files
        HEADERS.put("Content-Security-Policy", "default-src 'self'; img-src 'self' data: blob:; media-src 'self' blob:; style-src 'self' 'unsafe-inline'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-src 'none'");
    }

    WebResourceResponse serve(Uri u) {
        String url = u.toString(), path = u.getPath() == null ? "" : u.getPath().substring(Math.min(1, u.getPath().length()));
        try {
            if (!url.startsWith(HOME) || path.contains("..")) return none();
            InputStream in; if (path.startsWith("user/")) { File f = Store.media(this, path.substring(5)); if (f == null || !f.exists()) return none(); in = new FileInputStream(f); } else in = LiveUpdate.open(this, set, path);
            return new WebResourceResponse(mime(path), path.matches(".*\\.(html|css|js)") ? "utf-8" : null, 200, "OK", HEADERS, in);
        } catch (IOException e) { return none(); }
    }
    private static WebResourceResponse none() { return new WebResourceResponse("text/plain", "utf-8", 404, "Not found", Collections.<String, String>emptyMap(), new ByteArrayInputStream(new byte[0])); }
    private static String mime(String p) {
        String[][] t = {{".html", "text/html"}, {".css", "text/css"}, {".js", "text/javascript"}, {".webp", "image/webp"}, {".jpg", "image/jpeg"}, {".woff2", "font/woff2"}, {".m4a", "audio/mp4"}};
        for (String[] x : t) if (p.endsWith(x[0])) return x[1]; return "application/octet-stream";
    }

    /* ---- talking to the page ---- */
    void js(final String code) { runOnUiThread(new Runnable() { @Override public void run() { if (ready) web.evaluateJavascript(code, null); else waiting.add(code); } }); }
    void reply(String id, JSONObject d) { if (id != null) js("fromDevice(" + JSONObject.quote(id) + "," + safe(d.toString()) + ")"); }
    void reply(String id, String key, Object v) { try { reply(id, new JSONObject().put(key, v)); } catch (JSONException e) { /* plain types only */ } }
    void reply(String id, String a, Object x, String b, Object y) { try { reply(id, new JSONObject().put(a, x).put(b, y)); } catch (JSONException e) { /* plain types only */ } }
    static String safe(String j) { return j.replace("\u2028", "\\u2028").replace("\u2029", "\\u2029"); }

    private void arrive(Intent i) {
        if (i == null) return; if (i.getBooleanExtra("stopAlarm", false)) { i.removeExtra("stopAlarm"); try { startService(new Intent(this, AlarmService.class).setAction(AlarmService.STOP)); } catch (Exception e) { /* it has stopped already */ } }
        String id = i.getStringExtra("id"), text = i.getStringExtra(Intent.EXTRA_TEXT);
        if ("app.sidebyside.OPEN".equals(i.getAction()) && id != null) { if (id.startsWith("plan|")) Alarms.cancel(this, id); reply("open", "id", id); }
        else if (Intent.ACTION_SEND.equals(i.getAction()) && text != null) reply("shared", "text", text.length() > 300 ? text.substring(0, 300) : text);
    }
    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); arrive(i); }
    @Override protected void onResume() { super.onResume(); chat.resume(); if (ready) reply("resume", new JSONObject()); update(false); }
    @Override protected void onPause() { if (dictation != null) dictation.cancel(); chat.pause(); super.onPause(); bridge.hush(); }
    @Override protected void onDestroy() { ReadAloud.removeListener(this); if (dictation != null) dictation.cancel(); bridge.close(); chat.destroy(); web.destroy(); super.onDestroy(); }
    @Override public void onListenState(String json) { try { reply("listen", new JSONObject(json)); } catch (JSONException e) { /* always ours */ } }
    @SuppressWarnings("deprecation") @Override public void onBackPressed() {
        if (chat.back()) return;
        web.evaluateJavascript("!!(window.goBack&&goBack())", new ValueCallback<String>() { @Override public void onReceiveValue(String v) { if (!"true".equals(v)) moveTaskToBack(true); } });
    }

    void bars(int color, boolean light) {
        Window w = getWindow(); w.setStatusBarColor(color);
        View d = w.getDecorView(); int f = d.getSystemUiVisibility(); f = light ? f | View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR : f & ~View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR;
        if (Build.VERSION.SDK_INT >= 26) { w.setNavigationBarColor(color); f = light ? f | 0x10 : f & ~0x10; }
        d.setSystemUiVisibility(f);
    }

    /* ---- permissions, asked for only at the moment they're needed ---- */
    boolean has(String p) { return checkSelfPermission(p) == PackageManager.PERMISSION_GRANTED; }
    void withMic(String id, Runnable go) { if (has(Manifest.permission.RECORD_AUDIO)) go.run(); else { micId = id; afterMic = go; requestPermissions(new String[] {Manifest.permission.RECORD_AUDIO}, MIC); } }
    void askNotif(String id) { if (Build.VERSION.SDK_INT < 33) { reply(id, "ok", true); return; } notifId = id; requestPermissions(new String[] {"android.permission.POST_NOTIFICATIONS"}, NOTIF); }
    @Override public void onRequestPermissionsResult(int code, String[] p, int[] g) {
        boolean ok = g.length > 0 && g[0] == PackageManager.PERMISSION_GRANTED;
        if (code == MIC) { Runnable r = afterMic; afterMic = null; if (ok && r != null) r.run(); else if (micId == null) reply("dictate", "kind", "end", "text", "denied"); else reply(micId, "error", "The microphone is off for this app. You can turn it on in your phone\u2019s settings."); }
        if (code == NOTIF) { reply(notifId, "ok", ok); notifId = null; }
        if (code == CAMERA) { if (ok) camera(); else { reply(photoId, "error", "The camera is off for this app. You can turn it on in your phone\u2019s settings."); photoId = null; } }
        if (code == CHATMIC && chatMic != null) { if (ok) chatMic.grant(new String[] {PermissionRequest.RESOURCE_AUDIO_CAPTURE}); else chatMic.deny(); chatMic = null; }
        if (code == FACE && face != null) { if (ok) face.grant(face.getResources()); else face.deny(); face = null; }
    }

    /* ---- photos, files and voice typing ---- */
    void photo(String id, String from) {
        photoId = id;
        if ("camera".equals(from)) { if (has(Manifest.permission.CAMERA)) camera(); else requestPermissions(new String[] {Manifest.permission.CAMERA}, CAMERA); }
        else start(new Intent(Intent.ACTION_GET_CONTENT).setType("image/*").addCategory(Intent.CATEGORY_OPENABLE), R_PICK, id, "No photo app was found on this phone.");
    }
    private void camera() {
        File f = Store.out(this, "camera.jpg"); f.delete(); Uri u = Files.uri(f);
        Intent i = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, u).addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION); i.setClipData(android.content.ClipData.newRawUri("", u));
        start(i, R_CAM, photoId, "No camera app was found on this phone.");
    }
    void openFile(String id) { fileId = id; start(new Intent(Intent.ACTION_GET_CONTENT).setType("*/*").addCategory(Intent.CATEGORY_OPENABLE), R_FILE, id, "No file app was found on this phone."); }
    /* ---- Speak: what you say becomes words in the box you're writing in ---- */
    void dictate(boolean on) {
        runOnUiThread(() -> {
            if (!on) { if (dictation != null) dictation.stop(); return; }
            withMic(null, () -> { ReadAloud.pause(); if (dictation == null) dictation = new Dictation(this, (kind, text) -> { if ("end".equals(kind)) getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); reply("dictate", "kind", kind, "text", text); }); getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON); dictation.start(); });
        });
    }

    /* ---- things the tutor's window needs ---- */
    void toastNative(String t) { runOnUiThread(() -> Toast.makeText(this, t, Toast.LENGTH_LONG).show()); }
    void openOutside(Uri u) { runOnUiThread(() -> { try { startActivity(new Intent(Intent.ACTION_VIEW, u).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (Exception e) { toastNative("No app on this phone can open that link."); } }); }
    boolean chooseFiles(ValueCallback<Uri[]> cb, boolean many, String title) {
        if (attach != null) attach.onReceiveValue(null); attach = cb;
        try { startActivityForResult(Intent.createChooser(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*").putExtra(Intent.EXTRA_ALLOW_MULTIPLE, many), title), R_ATTACH); return true; } catch (Exception e) { attach = null; return false; }
    }
    void handleMediaRequest(PermissionRequest r) {
        boolean sound = false; for (String x : r.getResources()) if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(x)) sound = true;
        if (!sound || r.getOrigin() == null || !ChatPane.allowedHost(r.getOrigin().getHost())) { r.deny(); return; }
        if (has(Manifest.permission.RECORD_AUDIO)) r.grant(new String[] {PermissionRequest.RESOURCE_AUDIO_CAPTURE}); else { if (chatMic != null) chatMic.deny(); chatMic = r; requestPermissions(new String[] {Manifest.permission.RECORD_AUDIO}, CHATMIC); }
    }
    void openReader(String url, String title, boolean listen) { runOnUiThread(() -> startActivity(new Intent(this, ReaderActivity.class).putExtra(ReaderActivity.EXTRA_URL, url).putExtra(ReaderActivity.EXTRA_TITLE, title).putExtra(ReaderActivity.EXTRA_LISTEN, listen))); }
    void openVideo(String id, String v, String title, int from) { runOnUiThread(() -> startActivity(new Intent(this, VideoActivity.class).putExtra(VideoActivity.EXTRA_ID, id).putExtra(VideoActivity.EXTRA_VIDEO, v).putExtra(VideoActivity.EXTRA_TITLE, title).putExtra(VideoActivity.EXTRA_START, from))); }

    private void start(Intent i, int code, String id, String missing) { try { startActivityForResult(i, code); } catch (ActivityNotFoundException e) { reply(id, "error", missing); } catch (SecurityException e) { reply(id, "error", missing); } }

    @Override protected void onActivityResult(int code, int result, final Intent d) {
        super.onActivityResult(code, result, d); final boolean ok = result == RESULT_OK;
        if (code == R_ATTACH && attach != null) {
            Uri[] a = null; if (ok && d != null) { android.content.ClipData c = d.getClipData(); if (c != null && c.getItemCount() > 0) { a = new Uri[c.getItemCount()]; for (int k = 0; k < a.length; k++) a[k] = c.getItemAt(k).getUri(); } else if (d.getData() != null) a = new Uri[] {d.getData()}; }
            attach.onReceiveValue(a); attach = null; return;
        }
        if (code == R_CAM || code == R_PICK) {
            final String id = photoId; photoId = null; final Uri u = code == R_CAM ? Uri.fromFile(Store.out(this, "camera.jpg")) : ok && d != null ? d.getData() : null;
            if (!ok || u == null) { reply(id, new JSONObject()); return; }
            new Thread(new Runnable() { @Override public void run() { try { reply(id, "name", shrink(u)); } catch (Exception e) { reply(id, "error", "That photo couldn\u2019t be opened. Try another."); } } }).start();
        }
        if (code == R_FILE) {
            final String id = fileId; final Uri u = ok && d != null ? d.getData() : null; if (u == null) { reply(id, new JSONObject()); return; }
            new Thread(new Runnable() { @Override public void run() { try { reply(id, "text", new String(Store.read(getContentResolver().openInputStream(u), 40 << 20), "UTF-8")); } catch (Exception e) { reply(id, "error", "That file couldn\u2019t be opened."); } } }).start();
        }
    }

    /** Keep a small copy. This also drops the place and time that phones hide inside photos. */
    private String shrink(Uri u) throws IOException {
        File raw = Store.out(this, "picked.jpg"); InputStream in = "file".equals(u.getScheme()) ? new FileInputStream(new File(u.getPath())) : getContentResolver().openInputStream(u); Store.write(raw, Store.read(in, 60 << 20));
        BitmapFactory.Options o = new BitmapFactory.Options(); o.inJustDecodeBounds = true; BitmapFactory.decodeFile(raw.getPath(), o); int big = Math.max(o.outWidth, o.outHeight); if (big <= 0) throw new IOException("not a photo");
        o = new BitmapFactory.Options(); o.inSampleSize = Math.max(1, Integer.highestOneBit(Math.max(1, big / 1000))); Bitmap b = BitmapFactory.decodeFile(raw.getPath(), o); if (b == null) throw new IOException("not a photo");
        int turn = 0; try { int e = new ExifInterface(raw.getPath()).getAttributeInt(ExifInterface.TAG_ORIENTATION, 1); turn = e == 6 ? 90 : e == 3 ? 180 : e == 8 ? 270 : 0; } catch (IOException e) { /* no hint inside */ }
        float k = Math.min(1f, 1000f / Math.max(b.getWidth(), b.getHeight())); Matrix m = new Matrix(); m.postScale(k, k); m.postRotate(turn);
        Bitmap s = Bitmap.createBitmap(b, 0, 0, b.getWidth(), b.getHeight(), m, true); if (s.hasAlpha()) { Bitmap w = Bitmap.createBitmap(s.getWidth(), s.getHeight(), Bitmap.Config.ARGB_8888); android.graphics.Canvas c = new android.graphics.Canvas(w); c.drawColor(Color.WHITE); c.drawBitmap(s, 0, 0, null); s = w; }
        ByteArrayOutputStream out = new ByteArrayOutputStream(); s.compress(Bitmap.CompressFormat.JPEG, 84, out);
        String name = "photo-" + Long.toString(System.currentTimeMillis(), 36) + ".jpg"; Store.write(Store.media(this, name), out.toByteArray()); raw.delete(); Store.out(this, "camera.jpg").delete(); return name;
    }
}
