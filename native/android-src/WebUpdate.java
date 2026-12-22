package app.littlespring;

import android.content.Context;
import android.content.SharedPreferences;
import android.content.pm.PackageInfo;
import android.net.Uri;
import android.os.Build;
import android.os.Handler;
import android.os.Looper;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import androidx.webkit.WebViewFeature;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeWebViewClient;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.Iterator;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.zip.GZIPInputStream;
import org.json.JSONArray;
import org.json.JSONObject;

/**
 * 15.0: the app's own files live inside the APK, so Littlespring opens offline and a bad web push can't break it.
 *
 * The page is served at https://bastion797.github.io/ (capacitor.config.json "hostname"): the same web address the app
 * used when it loaded the live site, so everything saved on the phone (settings, logs, photos, sync keys) stays.
 *
 * Where each file comes from (see {@link Client}):
 *   1. a downloaded update, for files that changed since this APK was built;
 *   2. the copy inside the APK (assets/public, made by tools/webfiles.py);
 *   3. the website, for the big files the APK doesn't carry (USDA grocery list, soundscapes, photo reading). A copy is
 *      kept on the phone, checked against the file list, so they keep working offline once used.
 *
 * Updates: after QA passes on GitHub, the QA workflow publishes the file list (release "web-update"). The app checks it
 * now and then, downloads only the changed files from that exact commit (raw.githubusercontent.com/&lt;commit&gt;/...),
 * checks each one against its git hash, and switches to the new version the next time the app opens (or when you tap
 * Update). If a new version doesn't start properly within 30 seconds, the app goes back to the last version that did
 * and never tries that one again.
 */
public class WebUpdate {
    static final String HOST = "bastion797.github.io";
    static final String SITE = "https://bastion797.github.io/littlespring/";
    static final String REL = "https://github.com/bastion797/littlespring/releases/download/web-update/";
    static final String RAW = "https://raw.githubusercontent.com/bastion797/littlespring/";
    static final long WATCH_MS = 30000;

    /** One version of the app's files: the file list, and where the changed files are (null dir = the APK copy). */
    static class Ver {
        String sha = "", ver = "";
        long time;
        Map<String, String> files = new HashMap<>();
        List<String> online = new ArrayList<>();
        File dir;

        boolean isOnline(String p) {
            for (String o : online) if (p.startsWith(o)) return true;
            return false;
        }

        static Ver parse(String json, File dir) throws Exception {
            JSONObject j = new JSONObject(json);
            Ver v = new Ver();
            v.sha = j.getString("sha");
            v.ver = j.optString("ver", "");
            v.time = j.optLong("time", 0);
            JSONObject f = j.getJSONObject("files");
            for (Iterator<String> it = f.keys(); it.hasNext(); ) { String k = it.next(); v.files.put(k, f.getString(k)); }
            JSONArray o = j.optJSONArray("online");
            if (o != null) for (int i = 0; i < o.length(); i++) v.online.add(o.getString(i));
            v.dir = dir;
            return v;
        }
    }

    static volatile Ver bundled, active;
    static volatile boolean trial = false, ready = false, checking = false, resumed = false, live = false, baseOk = true;
    private static final java.util.concurrent.atomic.AtomicBoolean busy = new java.util.concurrent.atomic.AtomicBoolean(false);
    static volatile String lastError = "";
    static Context app;
    static Bridge bridge;
    private static final Handler main = new Handler(Looper.getMainLooper());

    static SharedPreferences prefs() { return app.getSharedPreferences("ls_web", Context.MODE_PRIVATE); }
    static File root() { return new File(app.getFilesDir(), "web"); }
    static File cacheRoot() { return new File(app.getCacheDir(), "webfiles"); }

    /** Called once from MainActivity.onCreate, right after Capacitor has started. */
    static void init(Context ctx, Bridge b) {
        app = ctx.getApplicationContext();
        bridge = b;
        try { bridge.setWebViewClient(new Client(bridge)); } catch (Exception e) { lastError = "client: " + e; return; }
        try { bundled = Ver.parse(readAll(app.getAssets().open("public/web-files.json")), null); } catch (Exception e) { lastError = "no file list in the app"; }
        active = bundled;
        if (bundled == null) return;
        // Updated pages need Capacitor's script added by WebView itself (every WebView from the last few years can).
        // Without it, keep to the copy inside the APK.
        if (!WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) { lastError = "WebView too old for updates"; return; }
        SharedPreferences p = prefs();
        long apk = apkVersion();
        live = p.getBoolean("live", false) && p.getLong("apk", -1) == apk;
        baseOk = p.getBoolean("baseOk", false) && p.getLong("apk", -1) == apk;
        if (p.getLong("apk", -1) != apk) {
            // A new APK brings its own fresh copy: forget downloaded versions (the next check fetches anything newer)
            p.edit().clear().putLong("apk", apk).apply();
            deleteAllBut(null);
            return;
        }
        String pend = p.getString("pending", ""), act = p.getString("active", "");
        if (!pend.isEmpty() && !isBad(pend) && load(pend) != null) {
            p.edit().putString("active", pend).putString("pending", "").apply();
            act = pend;
        }
        Ver v = act.isEmpty() || isBad(act) ? null : load(act);
        if (v != null && v.time >= bundled.time) {
            active = v;
            trial = !act.equals(p.getString("good", ""));
        } else if (!act.isEmpty()) {
            p.edit().putString("active", "").apply();
        }
        String keep = active.dir != null ? active.sha : null;
        deleteAllBut(keep);
    }

    static long apkVersion() {
        try {
            PackageInfo pi = app.getPackageManager().getPackageInfo(app.getPackageName(), 0);
            return Build.VERSION.SDK_INT >= 28 ? pi.getLongVersionCode() : pi.versionCode;
        } catch (Exception e) { return 0; }
    }

    static boolean isBad(String sha) { return Arrays.asList(prefs().getString("bad", "").split(",")).contains(sha); }

    static Ver load(String sha) {
        try {
            File d = new File(root(), sha);
            return Ver.parse(readAll(new FileInputStream(new File(d, "web-files.json"))), d);
        } catch (Exception e) { return null; }
    }

    static void deleteAllBut(String keep) {
        File[] L = root().listFiles();
        if (L == null) return;
        String pend = prefs().getString("pending", "");
        for (File f : L) if (!f.getName().equals(keep) && !f.getName().equals(pend)) rmrf(f);
    }

    static void rmrf(File f) {
        File[] L = f.listFiles();
        if (L != null) for (File c : L) rmrf(c);
        f.delete();
    }

    // ---------- starting a new version safely ----------

    /** The page says it started (js/native.js, after the first screen is drawn). */
    static void markReady(String ver) {
        ready = true;
        if (!baseOk) { baseOk = true; prefs().edit().putBoolean("baseOk", true).apply(); }
        if (trial && active != null && active.dir != null) {
            prefs().edit().putString("good", active.sha).apply();
            trial = false;
        }
    }

    /** An updated index.html was just served: if the page doesn't report back in time, go back to the last good version. */
    static void watch(final String sha) { watch(sha, false); }

    /** base: the copy inside a newly installed APK. If even that doesn't start, load the live website instead (as the app
     *  did before 15.0), so a broken build can't lock anyone out; the next APK update tries its own copy again. */
    static void watch(final String sha, final boolean base) {
        ready = false;
        main.removeCallbacksAndMessages(null);
        main.postDelayed(new Runnable() {
            int waits = 0;
            @Override public void run() {
                if (ready) return;
                if (base ? baseOk || live : active == null || !sha.equals(active.sha) || !trial) return;
                // the app went to the background while starting: judge it only once it's back in front
                if (!resumed && waits++ < 120) { main.postDelayed(this, 10000); return; }
                if (base) goLive(); else rollBack(sha);
            }
        }, WATCH_MS);
    }

    static void rollBack(String sha) {
        SharedPreferences p = prefs();
        String bad = p.getString("bad", "");
        p.edit().putString("bad", bad.isEmpty() ? sha : bad + "," + sha).apply();
        String good = p.getString("good", "");
        Ver g = good.isEmpty() || good.equals(sha) ? null : load(good);
        active = g != null ? g : bundled;
        trial = false;
        p.edit().putString("active", g != null ? good : "").apply();
        lastError = "version " + sha.substring(0, Math.min(7, sha.length())) + " didn't start, went back";
        if (bridge != null) bridge.reload();
        new Thread(() -> { try { Thread.sleep(5000); } catch (Exception ignored) {} deleteAllBut(active.dir != null ? active.sha : null); }).start();
    }

    static void goLive() {
        live = true;
        prefs().edit().putBoolean("live", true).apply();
        lastError = "the app's own copy didn't start: using the website";
        if (bridge != null) bridge.reload();
    }

    /** Switch to a downloaded version now (Update button). */
    static boolean applyPending() {
        SharedPreferences p = prefs();
        String pend = p.getString("pending", "");
        Ver v = pend.isEmpty() ? null : load(pend);
        if (v == null) return false;
        p.edit().putString("active", pend).putString("pending", "").apply();
        active = v;
        trial = !pend.equals(p.getString("good", ""));
        if (bridge != null) bridge.reload();
        return true;
    }

    // ---------- checking for and downloading updates ----------

    /** Look for a newer version and download it. Runs on a background thread; returns quietly when there's nothing new. */
    static void check() {
        if (bundled == null || app == null || live || !WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) return;
        if (!busy.compareAndSet(false, true)) return;
        checking = true;
        File part = null;
        try {
            SharedPreferences p = prefs();
            p.edit().putLong("checked", System.currentTimeMillis()).apply();
            JSONObject top = new JSONObject(new String(get(REL + "web-version.json", 1 << 16), StandardCharsets.UTF_8));
            String sha = top.getString("sha");
            Ver cur = active;
            if (sha.equals(cur.sha) || sha.equals(p.getString("pending", "")) || isBad(sha) || top.optLong("time", 0) <= cur.time) { lastError = ""; return; }
            byte[] gz = get(REL + "web-files.json.gz", 8 << 20);
            String json = readAll(new GZIPInputStream(new ByteArrayInputStream(gz)));
            Ver nv = Ver.parse(json, null);
            if (!nv.sha.equals(sha)) throw new IOException("file list is for another version");
            File dest = new File(root(), sha);
            part = new File(root(), sha + ".part");
            rmrf(part);
            part.mkdirs();
            int got = 0;
            for (Map.Entry<String, String> e : nv.files.entrySet()) {
                String path = e.getKey(), h = e.getValue();
                if (nv.isOnline(path) || h.equals(bundled.files.get(path))) continue;   // the APK copy is the same
                if (path.contains("..")) throw new IOException("bad path " + path);
                File out = new File(part, path);
                out.getParentFile().mkdirs();
                // already downloaded for the version in use?
                if (cur.dir != null && h.equals(cur.files.get(path)) && !cur.isOnline(path)) {
                    File src = new File(cur.dir, path);
                    if (src.isFile() && copyFile(src, out)) continue;
                }
                byte[] b = get(RAW + sha + "/" + encodePath(path), 64 << 20);
                if (!h.equals(blobHash(b))) throw new IOException("file didn't match: " + path);
                try (OutputStream o = new FileOutputStream(out)) { o.write(b); }
                got++;
            }
            try (OutputStream o = new FileOutputStream(new File(part, "web-files.json"))) { o.write(json.getBytes(StandardCharsets.UTF_8)); }
            rmrf(dest);
            if (!part.renameTo(dest)) throw new IOException("couldn't save the update");
            part = null;
            String old = p.getString("pending", "");
            p.edit().putString("pending", sha).apply();
            if (!old.isEmpty() && !old.equals(sha)) rmrf(new File(root(), old));
            lastError = "";
        } catch (Exception e) {
            lastError = String.valueOf(e.getMessage() != null ? e.getMessage() : e);
        } finally {
            if (part != null) rmrf(part);
            checking = false;
            busy.set(false);
        }
    }

    static String pendingVer() {
        String pend = prefs().getString("pending", "");
        Ver v = pend.isEmpty() ? null : load(pend);
        return v == null ? "" : v.ver;
    }

    // ---------- helpers ----------

    static byte[] get(String url, int max) throws IOException {
        for (int hop = 0; hop < 5; hop++) {
            HttpURLConnection c = (HttpURLConnection) new URL(url).openConnection();
            c.setConnectTimeout(15000);
            c.setReadTimeout(30000);
            c.setInstanceFollowRedirects(false);
            c.setRequestProperty("User-Agent", "Littlespring-Android");
            int code = c.getResponseCode();
            if (code >= 300 && code < 400 && c.getHeaderField("Location") != null) {
                url = new URL(new URL(url), c.getHeaderField("Location")).toString();
                c.disconnect();
                continue;
            }
            if (code != 200) { c.disconnect(); throw new IOException("HTTP " + code + " for " + url.replaceAll("\\?.*", "")); }
            try (InputStream in = c.getInputStream()) { return readBytes(in, max); } finally { c.disconnect(); }
        }
        throw new IOException("too many redirects");
    }

    static byte[] readBytes(InputStream in, int max) throws IOException {
        ByteArrayOutputStream o = new ByteArrayOutputStream();
        byte[] buf = new byte[65536];
        int n;
        while ((n = in.read(buf)) > 0) { o.write(buf, 0, n); if (o.size() > max) throw new IOException("file too big"); }
        return o.toByteArray();
    }

    static String readAll(InputStream in) throws IOException {
        try (InputStream i = in) { return new String(readBytes(i, 64 << 20), StandardCharsets.UTF_8); }
    }

    static boolean copyFile(File src, File dst) {
        try (InputStream i = new FileInputStream(src); OutputStream o = new FileOutputStream(dst)) {
            byte[] buf = new byte[65536];
            int n;
            while ((n = i.read(buf)) > 0) o.write(buf, 0, n);
            return true;
        } catch (IOException e) { dst.delete(); return false; }
    }

    /** First 16 hex digits of git's blob hash: sha1("blob <size>\0" + bytes). */
    static String blobHash(byte[] b) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-1");
            md.update(("blob " + b.length + "\0").getBytes(StandardCharsets.UTF_8));
            md.update(b);
            byte[] d = md.digest();
            StringBuilder s = new StringBuilder();
            for (int i = 0; i < 8; i++) s.append(String.format(Locale.ROOT, "%02x", d[i]));
            return s.toString();
        } catch (Exception e) { return ""; }
    }

    static String encodePath(String p) {
        StringBuilder s = new StringBuilder();
        for (String seg : p.split("/")) { if (s.length() > 0) s.append('/'); s.append(Uri.encode(seg)); }
        return s.toString();
    }

    static final Map<String, String> MIME = new HashMap<>();
    static {
        String[] m = { "html", "text/html", "js", "text/javascript", "mjs", "text/javascript", "css", "text/css", "json", "application/json",
            "webmanifest", "application/manifest+json", "txt", "text/plain", "md", "text/plain", "svg", "image/svg+xml", "png", "image/png",
            "jpg", "image/jpeg", "jpeg", "image/jpeg", "gif", "image/gif", "webp", "image/webp", "ico", "image/x-icon", "mp3", "audio/mpeg",
            "ogg", "audio/ogg", "wav", "audio/wav", "m4a", "audio/mp4", "mp4", "video/mp4", "webm", "video/webm", "woff2", "font/woff2",
            "woff", "font/woff", "ttf", "font/ttf", "wasm", "application/wasm", "gz", "application/gzip", "traineddata", "application/octet-stream",
            "pdf", "application/pdf", "xml", "application/xml", "tsv", "text/tab-separated-values", "csv", "text/csv" };
        for (int i = 0; i < m.length; i += 2) MIME.put(m[i], m[i + 1]);
    }

    static String mime(String p) {
        int d = p.lastIndexOf('.');
        String t = d < 0 ? null : MIME.get(p.substring(d + 1).toLowerCase(Locale.ROOT));
        return t != null ? t : "application/octet-stream";
    }

    static WebResourceResponse respond(String path, byte[] b, Map<String, String> reqHeaders) {
        String t = mime(path);
        String enc = t.startsWith("text/") || t.endsWith("json") || t.endsWith("javascript") || t.endsWith("xml") ? "UTF-8" : null;
        Map<String, String> h = new HashMap<>();
        h.put("Cache-Control", "no-cache");
        h.put("Access-Control-Allow-Origin", "https://" + HOST);
        String range = reqHeaders == null ? null : reqHeaders.get("Range") != null ? reqHeaders.get("Range") : reqHeaders.get("range");
        if (range != null && range.startsWith("bytes=") && b.length > 0) {
            try {
                String[] r = range.substring(6).split(",")[0].split("-", -1);
                long from = r[0].isEmpty() ? Math.max(0, b.length - Long.parseLong(r[1])) : Long.parseLong(r[0]);
                long to = r[0].isEmpty() || r.length < 2 || r[1].isEmpty() ? b.length - 1 : Math.min(b.length - 1, Long.parseLong(r[1]));
                if (from <= to && from < b.length) {
                    h.put("Accept-Ranges", "bytes");
                    h.put("Content-Range", "bytes " + from + "-" + to + "/" + b.length);
                    h.put("Content-Length", String.valueOf(to - from + 1));
                    return new WebResourceResponse(t, enc, 206, "Partial Content", h, new ByteArrayInputStream(b, (int) from, (int) (to - from + 1)));
                }
            } catch (Exception ignored) {}
        }
        h.put("Accept-Ranges", "bytes");
        return new WebResourceResponse(t, enc, 200, "OK", h, new ByteArrayInputStream(b));
    }

    static WebResourceResponse missing(int code) {
        Map<String, String> h = new HashMap<>();
        h.put("Cache-Control", "no-store");
        return new WebResourceResponse("text/plain", "UTF-8", code, code == 404 ? "Not Found" : "Gateway Timeout", h, new ByteArrayInputStream(new byte[0]));
    }

    /** A file the APK doesn't carry: the saved copy, or the website (saved for next time when it matches the file list). */
    static WebResourceResponse online(String path, String query, Map<String, String> reqHeaders) {
        Ver v = active != null ? active : bundled;
        String h = v == null ? null : v.files.get(path);
        File c = h == null ? null : new File(cacheRoot(), h + "-" + path.replaceAll("[^A-Za-z0-9._-]", "_"));
        try {
            if (c != null && c.isFile()) {
                c.setLastModified(System.currentTimeMillis());
                return respond(path, readBytes(new FileInputStream(c), 256 << 20), reqHeaders);
            }
            byte[] b = get(SITE + encodePath(path) + (query != null ? "?" + query : ""), 256 << 20);
            if (c != null && h.equals(blobHash(b))) {
                cacheRoot().mkdirs();
                File tmp = new File(c.getPath() + ".tmp");
                try (OutputStream o = new FileOutputStream(tmp)) { o.write(b); }
                tmp.renameTo(c);
                trimCache();
            }
            return respond(path, b, reqHeaders);
        } catch (IOException e) {
            return missing(e.getMessage() != null && e.getMessage().startsWith("HTTP 404") ? 404 : 504);
        }
    }

    /** One of the app's files for bgplay.html (SoundService), from the same three places as {@link Client}. Never the network
     *  for anything else: that page only needs the app's own scripts and sounds. */
    static WebResourceResponse file(WebResourceRequest req) {
        try {
            Uri u = req.getUrl();
            Ver b = bundled, v = active != null ? active : b;
            String p = u.getPath() == null ? "" : u.getPath().replaceFirst("^/+", "");
            if (b == null || !HOST.equalsIgnoreCase(u.getHost()) || p.isEmpty() || p.contains("..") || !v.files.containsKey(p)) return missing(404);
            if (live || v.isOnline(p)) return online(p, null, req.getRequestHeaders());
            if (v.dir != null) { File f = new File(v.dir, p); if (f.isFile()) return respond(p, readBytes(new FileInputStream(f), 256 << 20), req.getRequestHeaders()); }
            return respond(p, readBytes(app.getAssets().open("public/" + p), 256 << 20), req.getRequestHeaders());
        } catch (Exception e) { return missing(404); }
    }

    /** Keep the saved website files under 300 MB (Android may also clear them when space runs low). */
    static void trimCache() {
        File[] L = cacheRoot().listFiles();
        if (L == null) return;
        long total = 0;
        for (File f : L) total += f.length();
        if (total < 300L << 20) return;
        Arrays.sort(L, (a, b) -> Long.compare(a.lastModified(), b.lastModified()));
        for (File f : L) { if (total < 200L << 20) break; total -= f.length(); f.delete(); }
    }

    /** Serves the app's files: downloaded update, then the APK copy (Capacitor), then the website. */
    static class Client extends BridgeWebViewClient {
        Client(Bridge b) { super(b); }

        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest req) {
            try {
                Uri u = req.getUrl();
                Ver b = bundled, v = active;
                String path = u.getPath();
                if (b == null || !HOST.equalsIgnoreCase(u.getHost()) || !"GET".equalsIgnoreCase(req.getMethod()) || path == null || path.startsWith("/_capacitor_")) {
                    return super.shouldInterceptRequest(view, req);
                }
                boolean prefixed = path.startsWith("/littlespring/") || path.equals("/littlespring");
                String p = prefixed ? path.substring(Math.min(path.length(), 14)) : path.replaceFirst("^/+", "");
                if (p.isEmpty() || p.endsWith("/")) p = p + "index.html";
                if (p.contains("..")) return missing(404);
                if (p.equals("start.html") || p.startsWith("cordova")) return super.shouldInterceptRequest(view, req);
                // emergency: the APK's own copy didn't start, so everything comes from the website (see watch)
                if (live) return online(p, u.getEncodedQuery(), req.getRequestHeaders());
                if (p.equals("index.html") && !baseOk && (v == null || v.dir == null)) watch(b.sha, true);
                // 1. changed since this APK was built
                if (v != null && v.dir != null && !v.isOnline(p)) {
                    String h = v.files.get(p);
                    if (h != null && !h.equals(b.files.get(p))) {
                        File f = new File(v.dir, p);
                        if (f.isFile()) {
                            if (p.equals("index.html") && trial) watch(v.sha);
                            return respond(p, readBytes(new FileInputStream(f), 256 << 20), req.getRequestHeaders());
                        }
                    }
                }
                // 2. inside the APK
                if (b.files.containsKey(p) && !b.isOnline(p)) {
                    if (!prefixed) return super.shouldInterceptRequest(view, req);
                    return respond(p, readBytes(app.getAssets().open("public/" + p), 256 << 20), req.getRequestHeaders());
                }
                // 3. the website
                return online(p, u.getEncodedQuery(), req.getRequestHeaders());
            } catch (Exception e) {
                return super.shouldInterceptRequest(view, req);
            }
        }
    }
}
