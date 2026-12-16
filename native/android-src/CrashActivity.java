package app.littlespring;

import android.app.Activity;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.graphics.Color;
import android.os.Bundle;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;
import java.io.File;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;

/** Plain screen (no web view) that shows the last crash so it can be copied or shared. Runs in its own process. */
public class CrashActivity extends Activity {
    /** 14.7: in the app's language when it's known; English if anything goes wrong here. */
    private String tr(String k) { try { return WgCore.T(this, k); } catch (Throwable e) { return k; } }

    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        String txt;
        try {
            txt = new String(Files.readAllBytes(new File(getFilesDir(), "last_crash.txt").toPath()), StandardCharsets.UTF_8);
        } catch (Exception e) {
            txt = tr("No crash details were saved.");
        }
        final String report = txt;
        int pad = (int) (16 * getResources().getDisplayMetrics().density);
        LinearLayout col = new LinearLayout(this);
        col.setOrientation(LinearLayout.VERTICAL);
        col.setPadding(pad, pad * 3, pad, pad);
        col.setBackgroundColor(Color.parseColor("#FFF2E6"));
        TextView h = new TextView(this);
        h.setText(tr("Littlespring hit a problem"));
        h.setTextSize(22);
        h.setTextColor(Color.parseColor("#C2401C"));
        col.addView(h);
        TextView sub = new TextView(this);
        sub.setText(tr("Tap Copy and paste this into the chat with Claude so it can be fixed."));
        sub.setTextColor(Color.parseColor("#3b2a20"));
        sub.setPadding(0, pad / 2, 0, pad / 2);
        col.addView(sub);
        LinearLayout row = new LinearLayout(this);
        Button copy = new Button(this);
        copy.setText(tr("Copy"));
        copy.setOnClickListener(v -> {
            ClipboardManager cm = (ClipboardManager) getSystemService(Context.CLIPBOARD_SERVICE);
            cm.setPrimaryClip(ClipData.newPlainText("Littlespring crash", report));
            Toast.makeText(this, tr("Copied"), Toast.LENGTH_SHORT).show();
        });
        Button share = new Button(this);
        share.setText(tr("Share"));
        share.setOnClickListener(v -> {
            Intent s = new Intent(Intent.ACTION_SEND);
            s.setType("text/plain");
            s.putExtra(Intent.EXTRA_TEXT, report);
            startActivity(Intent.createChooser(s, tr("Share crash report")));
        });
        Button again = new Button(this);
        again.setText(tr("Try again"));
        again.setOnClickListener(v -> {
            Intent i = new Intent(this, MainActivity.class);
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TASK);
            startActivity(i);
            finish();
        });
        row.addView(copy);
        row.addView(share);
        row.addView(again);
        col.addView(row);
        ScrollView sv = new ScrollView(this);
        TextView t = new TextView(this);
        t.setText(report);
        t.setTextIsSelectable(true);
        t.setTextSize(12);
        t.setTextColor(Color.parseColor("#3b2a20"));
        sv.addView(t);
        col.addView(sv);
        setContentView(col);
    }
}
