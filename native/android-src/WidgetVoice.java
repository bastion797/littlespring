package app.littlespring;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.graphics.drawable.GradientDrawable;
import android.os.Build;
import android.os.Bundle;
import android.speech.RecognitionListener;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.text.InputType;
import android.util.TypedValue;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.TextView;
import java.util.ArrayList;
import org.json.JSONObject;

/**
 * 12.97: a small panel over the home screen for a meal note. Say (or type) what you had; it is saved as a note on
 * that meal and waits in Eat, where one tap turns it into food logs. Speech stays on the phone when Android has an
 * on-device model; Android's own speech dialog is offered only if you allowed it in the app.
 */
public class WidgetVoice extends Activity {
    private SpeechRecognizer sr;
    private EditText txt;
    private TextView status;
    private Button mic;
    private String meal = "snack";
    private JSONObject b;
    private boolean listening = false;

    private int dp(float v) { return (int) TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, v, getResources().getDisplayMetrics()); }

    private Button button(String t, boolean main) {
        Button x = new Button(this);
        x.setText(t); x.setAllCaps(false); x.setTextSize(15);
        x.setTextColor(main ? Color.WHITE : Color.parseColor("#C2401C"));
        GradientDrawable g = new GradientDrawable(); g.setCornerRadius(dp(14));
        if (main) g.setColor(Color.parseColor("#D2461C")); else { g.setColor(Color.parseColor("#FFE3CF")); }
        x.setBackground(g);
        x.setPadding(dp(14), dp(8), dp(14), dp(8));
        return x;
    }

    @Override
    protected void onCreate(Bundle s) {
        super.onCreate(s);
        b = WgCore.bundle(this);
        String m = getIntent().getStringExtra("ml");
        if (m != null && m.matches("breakfast|lunch|dinner|snack|any")) meal = m;
        if ("any".equals(meal)) LsSprigWidget.wink(this);   // Sprig winks as the panel opens
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_DIM_BEHIND);
        getWindow().setDimAmount(0.45f);
        String mealName = WgCore.L(b, meal.substring(0, 1).toUpperCase() + meal.substring(1));

        LinearLayout root = new LinearLayout(this);
        root.setGravity(Gravity.BOTTOM);
        root.setOnClickListener(v -> finish());
        LinearLayout card = new LinearLayout(this);
        card.setOrientation(LinearLayout.VERTICAL);
        card.setPadding(dp(18), dp(16), dp(18), dp(18));
        card.setClickable(true);
        GradientDrawable bg = new GradientDrawable(); bg.setColor(Color.parseColor("#FFF2E6")); bg.setCornerRadii(new float[]{dp(22), dp(22), dp(22), dp(22), 0, 0, 0, 0});
        card.setBackground(bg);
        LinearLayout.LayoutParams lp = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT);
        root.addView(card, lp);

        TextView title = new TextView(this);
        title.setText("any".equals(meal) ? WgCore.L(b, "What did you eat?") : WgCore.L(b, "Say what you had for {x}").replace("{x}", mealName));
        title.setTextColor(Color.parseColor("#3B2A20")); title.setTextSize(18); title.setTypeface(null, android.graphics.Typeface.BOLD);
        card.addView(title);
        status = new TextView(this);
        status.setTextColor(Color.parseColor("#6B5A4E")); status.setTextSize(14); status.setPadding(0, dp(4), 0, dp(10));
        card.addView(status);

        mic = button(WgCore.L(b, "Tap to talk"), true);
        mic.setOnClickListener(v -> { if (listening) stopListening(); else startListening(); });
        card.addView(mic, new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(52)));

        txt = new EditText(this);
        txt.setHint(WgCore.L(b, "Or type it"));
        txt.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_FLAG_MULTI_LINE | InputType.TYPE_TEXT_FLAG_CAP_SENTENCES);
        txt.setMinLines(2); txt.setTextSize(16); txt.setTextColor(Color.parseColor("#3B2A20"));
        LinearLayout.LayoutParams tl = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT); tl.topMargin = dp(10);
        card.addView(txt, tl);

        LinearLayout row = new LinearLayout(this);
        row.setGravity(Gravity.END); row.setPadding(0, dp(10), 0, 0);
        Button cancel = button(WgCore.L(b, "Cancel"), false);
        cancel.setOnClickListener(v -> finish());
        Button save = button(WgCore.L(b, "Save note"), true);
        save.setOnClickListener(v -> saveNote(txt.getText().toString()));
        LinearLayout.LayoutParams bl = new LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, dp(48)); bl.setMarginStart(dp(8));
        row.addView(cancel, bl); row.addView(save, bl);
        card.addView(row);
        setContentView(root);

        if (!onDeviceOk()) {
            if (b.optBoolean("voiceDlg")) mic.setText(WgCore.L(b, "Use Android’s speech"));
            else { mic.setVisibility(View.GONE); txt.requestFocus(); getWindow().setSoftInputMode(WindowManager.LayoutParams.SOFT_INPUT_STATE_VISIBLE); }
        } else if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) startListening();
    }

    private boolean onDeviceOk() {
        return Build.VERSION.SDK_INT >= 33 && SpeechRecognizer.isOnDeviceRecognitionAvailable(this);
    }

    private Intent recIntent() {
        Intent i = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        i.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        i.putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, true);
        String lg = b.optString("lang", "");
        if (!lg.isEmpty()) i.putExtra(RecognizerIntent.EXTRA_LANGUAGE, lg);
        return i;
    }

    private void startListening() {
        if (!onDeviceOk()) {
            if (b.optBoolean("voiceDlg")) try { startActivityForResult(recIntent(), 7); } catch (Exception e) { status.setText(""); }
            return;
        }
        if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) { requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, 8); return; }
        try {
            if (sr != null) sr.destroy();
            sr = SpeechRecognizer.createOnDeviceSpeechRecognizer(this);
            sr.setRecognitionListener(new RecognitionListener() {
                public void onReadyForSpeech(Bundle p) { status.setText(WgCore.L(b, "Listening…")); }
                public void onBeginningOfSpeech() {}
                public void onRmsChanged(float r) {}
                public void onBufferReceived(byte[] x) {}
                public void onEndOfSpeech() {}
                public void onError(int e) { listening = false; mic.setText(WgCore.L(b, "Tap to talk")); status.setText(""); }
                public void onResults(Bundle r) { listening = false; heard(r); }
                public void onPartialResults(Bundle r) {
                    ArrayList<String> a = r.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                    if (a != null && !a.isEmpty() && !a.get(0).isEmpty()) txt.setText(a.get(0));
                }
                public void onEvent(int t, Bundle p) {}
            });
            Intent i = recIntent(); i.putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true);
            sr.startListening(i);
            listening = true;
            mic.setText(WgCore.L(b, "Done"));
        } catch (Exception e) { status.setText(""); }
    }

    private void stopListening() { try { if (sr != null) sr.stopListening(); } catch (Exception ignored) {} }

    private void heard(Bundle r) {
        ArrayList<String> a = r == null ? null : r.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
        if (a != null && !a.isEmpty() && !a.get(0).trim().isEmpty()) saveNote(a.get(0));
        else { mic.setText(WgCore.L(b, "Tap to talk")); status.setText(""); }
    }

    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req != 7 || res != RESULT_OK || data == null) return;
        ArrayList<String> a = data.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS);
        if (a != null && !a.isEmpty()) saveNote(a.get(0));
    }

    @Override
    public void onRequestPermissionsResult(int req, String[] p, int[] g) {
        super.onRequestPermissionsResult(req, p, g);
        if (req == 8 && g.length > 0 && g[0] == PackageManager.PERMISSION_GRANTED) startListening();
        else if (req == 8) { status.setText(WgCore.L(b, "Microphone is off for Littlespring")); mic.setVisibility(View.GONE); txt.requestFocus(); }
    }

    private void saveNote(String said) {
        String x = said == null ? "" : said.trim();
        if (x.isEmpty()) { finish(); return; }
        if (x.length() > 600) x = x.substring(0, 600);
        try {
            WgCore.buzz(this);
            String mealName = WgCore.L(b, meal.substring(0, 1).toUpperCase() + meal.substring(1));
            WgCore.push(this, new JSONObject().put("t", "note").put("ml", meal).put("x", x), "any".equals(meal) ? WgCore.L(b, "Meal note saved") : WgCore.L(b, "Note saved for {x}").replace("{x}", mealName));
            if ("any".equals(meal)) LsSprigWidget.wink(this);
        } catch (Exception ignored) {}
        finish();
    }

    @Override
    protected void onDestroy() {
        try { if (sr != null) sr.destroy(); } catch (Exception ignored) {}
        super.onDestroy();
    }
}
