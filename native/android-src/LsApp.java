package app.littlespring;

import android.app.Application;
import android.content.Intent;
import java.io.File;
import java.io.FileWriter;
import java.io.PrintWriter;
import java.io.StringWriter;

/** Catches crashes and shows the error on screen (CrashActivity) so it can be copied and sent to us. */
public class LsApp extends Application {
    @Override
    public void onCreate() {
        super.onCreate();
        final Thread.UncaughtExceptionHandler prev = Thread.getDefaultUncaughtExceptionHandler();
        Thread.setDefaultUncaughtExceptionHandler((t, e) -> {
            try {
                StringWriter sw = new StringWriter();
                e.printStackTrace(new PrintWriter(sw));
                String info = "Littlespring crash\nAndroid " + android.os.Build.VERSION.RELEASE + " (API " + android.os.Build.VERSION.SDK_INT + "), " + android.os.Build.MANUFACTURER + " " + android.os.Build.MODEL + "\nThread: " + t.getName() + "\n\n" + sw;
                try (FileWriter w = new FileWriter(new File(getFilesDir(), "last_crash.txt"))) {
                    w.write(info);
                }
                Intent i = new Intent(this, CrashActivity.class);
                i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
                startActivity(i);
            } catch (Throwable ignored) {
                if (prev != null) prev.uncaughtException(t, e);
            }
            android.os.Process.killProcess(android.os.Process.myPid());
            System.exit(10);
        });
    }
}
