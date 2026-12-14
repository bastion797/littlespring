package app.littlespring;

import android.content.Context;
import android.content.SharedPreferences;
import android.security.keystore.KeyGenParameterSpec;
import android.security.keystore.KeyProperties;
import android.util.Base64;
import android.webkit.JavascriptInterface;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.security.KeyStore;
import java.security.SecureRandom;

import javax.crypto.Cipher;
import javax.crypto.KeyGenerator;
import javax.crypto.SecretKey;
import javax.crypto.spec.GCMParameterSpec;

/**
 * Littlespring · encryption at rest (12.92).
 * A key made inside Android's Keystore (secure hardware where the phone has it) never leaves it. It locks a random
 * 256-bit data key, which the app's web code uses to encrypt everything it saves (AES-256-GCM). Snore clips recorded
 * by night mode are encrypted with the Keystore key directly. Uninstalling the app or clearing its storage removes the
 * keys, and with them any way to read the old data.
 */
public final class LsSec {
    private static final String KS = "AndroidKeyStore", ALIAS = "ls_kek", PREFS = "ls_sec";
    private static final byte[] MAGIC = {'L', 'S', 'E', '1'};
    private static String cached;

    private static SecretKey kek() throws Exception {
        KeyStore ks = KeyStore.getInstance(KS); ks.load(null);
        if (ks.containsAlias(ALIAS)) return ((KeyStore.SecretKeyEntry) ks.getEntry(ALIAS, null)).getSecretKey();
        KeyGenerator g = KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, KS);
        g.init(new KeyGenParameterSpec.Builder(ALIAS, KeyProperties.PURPOSE_ENCRYPT | KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM).setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE).setKeySize(256).build());
        return g.generateKey();
    }

    /** iv (12 bytes) + ciphertext with tag, using the Keystore key */
    static byte[] seal(byte[] plain) throws Exception {
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding"); c.init(Cipher.ENCRYPT_MODE, kek());
        byte[] iv = c.getIV(), ct = c.doFinal(plain), out = new byte[iv.length + ct.length];
        System.arraycopy(iv, 0, out, 0, iv.length); System.arraycopy(ct, 0, out, iv.length, ct.length); return out;
    }

    static byte[] open(byte[] box) throws Exception {
        Cipher c = Cipher.getInstance("AES/GCM/NoPadding"); c.init(Cipher.DECRYPT_MODE, kek(), new GCMParameterSpec(128, box, 0, 12));
        return c.doFinal(box, 12, box.length - 12);
    }

    /** The data key for the app's saved data, base64. "ERR" if the Keystore can't unlock it (the old data can't be read). */
    static synchronized String dataKey(Context ctx) {
        if (cached != null) return cached;
        SharedPreferences p = ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE);
        try {
            String w = p.getString("dk", null);
            if (w == null) {
                byte[] k = new byte[32]; new SecureRandom().nextBytes(k);
                p.edit().putString("dk", Base64.encodeToString(seal(k), Base64.NO_WRAP)).commit();
                cached = Base64.encodeToString(k, Base64.NO_WRAP); java.util.Arrays.fill(k, (byte) 0); return cached;
            }
            byte[] k = open(Base64.decode(w, Base64.NO_WRAP));
            cached = Base64.encodeToString(k, Base64.NO_WRAP); java.util.Arrays.fill(k, (byte) 0); return cached;
        } catch (Exception e) { return "ERR"; }
    }

    /** Start over with a new data key (only when the old one can't be unlocked and the person chose to start fresh). */
    static synchronized String resetKey(Context ctx) { if (!"ERR".equals(dataKey(ctx))) return cached; cached = null; ctx.getSharedPreferences(PREFS, Context.MODE_PRIVATE).edit().remove("dk").commit(); return dataKey(ctx); }

    // ---------- small saved values (steps, sleep detection, walks, night summary, widget numbers) ----------
    private static final String SP = "lse1:";
    /** Encrypt a short text for SharedPreferences; if the Keystore fails, keep it as is rather than lose it. */
    static String encStr(String s) {
        if (s == null) return null;
        try { return SP + Base64.encodeToString(seal(s.getBytes(java.nio.charset.StandardCharsets.UTF_8)), Base64.NO_WRAP); } catch (Exception e) { return s; }
    }
    /** Read a value saved by encStr (or saved before 12.95, in the clear). */
    static String decStr(String s, String def) {
        if (s == null) return def; if (!s.startsWith(SP)) return s;
        try { return new String(open(Base64.decode(s.substring(SP.length()), Base64.NO_WRAP)), java.nio.charset.StandardCharsets.UTF_8); } catch (Exception e) { return def; }
    }

    // ---------- files (snore clips) ----------
    static boolean isSealed(File f) {
        try (FileInputStream in = new FileInputStream(f)) { byte[] h = new byte[4]; return in.read(h) == 4 && java.util.Arrays.equals(h, MAGIC); } catch (Exception e) { return false; }
    }

    static void writeSealed(File f, byte[] plain) throws Exception {
        byte[] box = seal(plain); File tmp = new File(f.getPath() + ".tmp");
        try (FileOutputStream o = new FileOutputStream(tmp)) { o.write(MAGIC); o.write(box); }
        if (!tmp.renameTo(f)) { f.delete(); if (!tmp.renameTo(f)) throw new Exception("rename"); }
    }

    static byte[] readFile(File f) throws Exception {
        byte[] b = new byte[(int) f.length()]; try (FileInputStream in = new FileInputStream(f)) { int o = 0, n; while (o < b.length && (n = in.read(b, o, b.length - o)) > 0) o += n; }
        if (b.length > 4 && b[0] == 'L' && b[1] == 'S' && b[2] == 'E' && b[3] == '1') return open(java.util.Arrays.copyOfRange(b, 4, b.length));
        return b;
    }

    /** Encrypt clips saved before 12.92, in place. */
    static void sealOldClips(Context ctx) {
        File dir = new File(ctx.getFilesDir(), "snore"); File[] L = dir.listFiles(); if (L == null) return;
        for (File f : L) { if (!f.getName().endsWith(".wav") || isSealed(f)) continue; try { writeSealed(f, readFile(f)); } catch (Exception ignored) {} }
    }

    /** What the web code can call, synchronously, while the page loads. */
    public static class Js {
        private final Context ctx;
        Js(Context c) { ctx = c.getApplicationContext(); }
        @JavascriptInterface public String dataKey() { return LsSec.dataKey(ctx); }
        @JavascriptInterface public String resetKey() { return LsSec.resetKey(ctx); }
    }
}
