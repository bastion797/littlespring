package app.littlespring;

import android.content.Context;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.util.Arrays;
import org.tensorflow.lite.Interpreter;

/**
 * Does a recording sound like snoring, or like talking, a video or an alarm? Runs YAMNet (Google, Apache 2.0), a small
 * sound model that ships inside the app, on the phone itself: nothing is sent anywhere.
 * It listens to just under a second at a time; the score is the average of the five most snore-like moments (0 to 1).
 * Tried on real snores, speech, whisper-like sound and alarms, loud and quiet: 0.2 lets almost no speech through and
 * keeps most snores (the very quiet ones are the ones it misses).
 */
final class SnoreCheck {
    private static final int WIN = 15600, HOP = 7800, CLASSES = 521, SNORING = 38, TOP = 5;
    static final float LIMIT = 0.2f;
    private Interpreter tf;

    SnoreCheck(Context c) {
        try (InputStream in = c.getAssets().open("yamnet.tflite")) {
            ByteArrayOutputStream o = new ByteArrayOutputStream(4200000); byte[] b = new byte[65536]; int n;
            while ((n = in.read(b)) > 0) o.write(b, 0, n);
            ByteBuffer m = ByteBuffer.allocateDirect(o.size()).order(ByteOrder.nativeOrder()); m.put(o.toByteArray()); m.rewind();
            tf = new Interpreter(m, new Interpreter.Options().setNumThreads(1));
        } catch (Throwable e) { tf = null; }   // also a phone the library doesn't support: clips are then kept as before
    }

    /** 16 kHz mono samples, read from "start" around the ring. Returns -1 if the check can't run. */
    float score(short[] pcm, int start) {
        if (tf == null || pcm.length < WIN) return -1;
        try {
            int k = (pcm.length - WIN) / HOP + 1; float[] s = new float[k];
            ByteBuffer in = ByteBuffer.allocateDirect(WIN * 4).order(ByteOrder.nativeOrder()); float[][] out = new float[1][CLASSES];
            for (int w = 0; w < k; w++) {
                in.rewind(); for (int i = 0; i < WIN; i++) in.putFloat(pcm[(start + w * HOP + i) % pcm.length] / 32768f);
                in.rewind(); tf.run(in, out); s[w] = out[0][SNORING];
            }
            Arrays.sort(s); int t = Math.min(TOP, k); float sum = 0; for (int i = 0; i < t; i++) sum += s[k - 1 - i];
            return sum / t;
        } catch (Throwable e) { return -1; }
    }

    /** Anything the check can't judge counts as snoring, so nothing real is lost. */
    static boolean isSnore(float score) { return score < 0 || score >= LIMIT; }

    void close() { try { if (tf != null) tf.close(); } catch (Throwable ignored) {} tf = null; }
}
