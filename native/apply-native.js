// Customizes the Android project that `npx cap add android` generates: our Java code, permissions,
// version numbers, WorkManager, and the Littlespring icon. Usage: node apply-native.js <versionCode> <versionName>
const fs = require('fs'), path = require('path');
const [vc = '1', vn = '1.0'] = process.argv.slice(2);
const A = path.join(__dirname, 'android', 'app');
const SRC = path.join(A, 'src', 'main');
const pkgDir = path.join(SRC, 'java', 'app', 'littlespring');
const must = (cond, msg) => { if (!cond) { console.error('apply-native: ' + msg); process.exit(1); } };

// 1. Java sources
must(fs.existsSync(pkgDir), 'package folder not found: ' + pkgDir);
for (const f of fs.readdirSync(path.join(__dirname, 'android-src'))) {
  fs.copyFileSync(path.join(__dirname, 'android-src', f), path.join(pkgDir, f));
}

// 2. Permissions
const mf = path.join(SRC, 'AndroidManifest.xml');
let m = fs.readFileSync(mf, 'utf8');
const perms = ['android.permission.VIBRATE', 'android.permission.RECORD_AUDIO', 'android.permission.ACTIVITY_RECOGNITION', 'android.permission.POST_NOTIFICATIONS', 'android.permission.RECEIVE_BOOT_COMPLETED', 'android.permission.ACCESS_FINE_LOCATION', 'android.permission.ACCESS_COARSE_LOCATION', 'android.permission.FOREGROUND_SERVICE', 'android.permission.FOREGROUND_SERVICE_LOCATION', 'android.permission.FOREGROUND_SERVICE_HEALTH', 'android.permission.CAMERA', 'android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK', 'android.permission.WAKE_LOCK'];
for (const p of perms) if (!m.includes(p)) m = m.replace('</manifest>', `    <uses-permission android:name="${p}" />\n</manifest>`);
// Package visibility: let the app find Android's speech-to-text dialog (voice food logging)
if (!m.includes('android.speech.action.RECOGNIZE_SPEECH')) { if (m.includes('<queries>')) m = m.replace('<queries>', '<queries>\n        <intent><action android:name="android.speech.action.RECOGNIZE_SPEECH" /></intent>'); else m = m.replace('<application', '<queries>\n        <intent><action android:name="android.speech.action.RECOGNIZE_SPEECH" /></intent>\n    </queries>\n    <application'); }
if (!m.includes('android:name=".LsApp"')) m = m.replace('<application', '<application\n        android:name=".LsApp"');
if (!m.includes('SleepDetect')) m = m.replace('</application>', '    <receiver android:name=".SleepDetect" android:exported="false" />\n        <receiver android:name=".LsWidget" android:exported="false" android:label="Littlespring"><intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter><meta-data android:name="android.appwidget.provider" android:resource="@xml/ls_widget_info" /></receiver>\n    </application>');
if (!m.includes('android.app.shortcuts')) m = m.replace(/(<activity[^>]*\.MainActivity[\s\S]*?>)/, '$1\n            <meta-data android:name="android.app.shortcuts" android:resource="@xml/shortcuts" />');
if (!m.includes('WalkService')) m = m.replace('</application>', '    <service android:name=".WalkService" android:exported="false" android:foregroundServiceType="location|health" />\n    </application>');
if (!m.includes('SoundService')) m = m.replace('</application>', '    <service android:name=".SoundService" android:exported="false" android:foregroundServiceType="mediaPlayback" />\n    </application>');
if (!m.includes('WalkDetect')) m = m.replace('</application>', '    <receiver android:name=".WalkDetect" android:exported="false" />\n        <receiver android:name=".BootReceiver" android:exported="true"><intent-filter><action android:name="android.intent.action.BOOT_COMPLETED" /></intent-filter></receiver>\n    </application>');
if (!m.includes('CrashActivity')) m = m.replace('</application>', '    <activity android:name=".CrashActivity" android:process=":crash" android:exported="false" android:theme="@android:style/Theme.Material.Light.NoActionBar" />\n    </application>');
// Health Connect: read-only. Drop every write permission and the read permissions we don't use (the plugin declares them all).
if (!m.includes('xmlns:tools')) m = m.replace('<manifest ', '<manifest xmlns:tools="http://schemas.android.com/tools" ');
const HC_KEEP = ['READ_STEPS', 'READ_WEIGHT', 'READ_SLEEP', 'READ_HEART_RATE', 'READ_RESTING_HEART_RATE', 'READ_BLOOD_PRESSURE', 'READ_EXERCISE', 'READ_DISTANCE', 'READ_ACTIVE_CALORIES_BURNED'];
const HC_ALL = ['STEPS', 'DISTANCE', 'ACTIVE_CALORIES_BURNED', 'HEART_RATE', 'WEIGHT', 'SLEEP', 'RESPIRATORY_RATE', 'OXYGEN_SATURATION', 'RESTING_HEART_RATE', 'HEART_RATE_VARIABILITY', 'VO2_MAX', 'BLOOD_PRESSURE', 'BLOOD_GLUCOSE', 'BODY_TEMPERATURE', 'HEIGHT', 'FLOORS_CLIMBED', 'BODY_FAT', 'BASAL_BODY_TEMPERATURE', 'BASAL_METABOLIC_RATE', 'TOTAL_CALORIES_BURNED', 'MINDFULNESS', 'HYDRATION', 'NUTRITION', 'EXERCISE'];
for (const t of HC_ALL) for (const rw of ['READ_', 'WRITE_']) { const p = rw + t; if (HC_KEEP.includes(p)) continue; const tag = `<uses-permission android:name="android.permission.health.${p}" tools:node="remove" />`; if (!m.includes(tag)) m = m.replace('</manifest>', '    ' + tag + '\n</manifest>'); }
for (const p of HC_KEEP) if (!m.includes('android.permission.health.' + p)) m = m.replace('</manifest>', `    <uses-permission android:name="android.permission.health.${p}" />\n</manifest>`);
fs.writeFileSync(mf, m);

// 3. Version, WorkManager dependency
const bg = path.join(A, 'build.gradle');
let g = fs.readFileSync(bg, 'utf8');
must(/versionCode \d+/.test(g), 'versionCode not found');
g = g.replace(/versionCode \d+/, 'versionCode ' + parseInt(vc, 10)).replace(/versionName "[^"]*"/, `versionName "${vn.replace(/"/g, '')}"`);
if (!g.includes('androidx.work:work-runtime')) g = g.replace(/dependencies \{/, 'dependencies {\n    implementation "androidx.work:work-runtime:2.10.0"\n    implementation "com.google.android.gms:play-services-location:21.3.0"\n    implementation "androidx.biometric:biometric:1.1.0"');
g = g.replace(/minifyEnabled true/, 'minifyEnabled false');
fs.writeFileSync(bg, g);

// 4. Keep our classes when the release build shrinks code
const pr = path.join(A, 'proguard-rules.pro');
fs.appendFileSync(pr, '\n-keep class app.littlespring.** { *; }\n-keep class * extends androidx.work.ListenableWorker { <init>(...); }\n');

// 5. Icon: use the Littlespring icon at every density (Android scales it)
const icon = path.join(__dirname, '..', 'icon-512.png');
const res = path.join(SRC, 'res');
if (fs.existsSync(icon)) {
  for (const d of fs.readdirSync(res)) {
    if (!d.startsWith('mipmap-')) continue;
    if (d.includes('anydpi')) { fs.rmSync(path.join(res, d), { recursive: true, force: true }); continue; }
    for (const n of ['ic_launcher.png', 'ic_launcher_round.png', 'ic_launcher_foreground.png']) fs.copyFileSync(icon, path.join(res, d, n));
  }
}
// 6. Warm splash and status bar colors
const colors = path.join(res, 'values', 'ic_launcher_background.xml');
if (fs.existsSync(colors)) fs.writeFileSync(colors, fs.readFileSync(colors, 'utf8').replace(/#[0-9A-Fa-f]{6}/, '#FFF2E6'));
// 6b. Extra drawables (notification, shortcut and widget preview art)
const extra = path.join(__dirname, 'res-extra');
if (fs.existsSync(extra)) for (const d of fs.readdirSync(extra)) { fs.mkdirSync(path.join(res, d), { recursive: true }); for (const f of fs.readdirSync(path.join(extra, d))) fs.copyFileSync(path.join(extra, d, f), path.join(res, d, f)); }
// 7. Widget and shortcut resources
const W = (rel, txt) => { const f = path.join(res, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, txt); };
W('drawable/ls_widget_bg.xml', '<?xml version="1.0" encoding="utf-8"?>\n<shape xmlns:android="http://schemas.android.com/apk/res/android"><solid android:color="#FFF2E6"/><corners android:radius="22dp"/></shape>');
W('drawable/ls_widget_btn.xml', '<?xml version="1.0" encoding="utf-8"?>\n<shape xmlns:android="http://schemas.android.com/apk/res/android"><solid android:color="#FFE3CF"/><corners android:radius="17dp"/></shape>');
W('layout/ls_widget.xml', '<?xml version="1.0" encoding="utf-8"?>\n<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android" android:id="@+id/w_root" android:layout_width="match_parent" android:layout_height="match_parent" android:orientation="vertical" android:padding="12dp" android:background="@drawable/ls_widget_bg"><LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal" android:gravity="center_vertical"><TextView android:layout_width="wrap_content" android:layout_height="wrap_content" android:text="Littlespring" android:textColor="#C2401C" android:textSize="13sp" android:textStyle="bold"/><TextView android:id="@+id/w_tip" android:layout_width="0dp" android:layout_weight="1" android:layout_height="wrap_content" android:layout_marginStart="8dp" android:gravity="end" android:maxLines="1" android:ellipsize="end" android:text="Tap to open" android:textColor="#6B5A4E" android:textSize="11sp"/></LinearLayout><LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal" android:gravity="center_vertical" android:layout_marginTop="5dp"><TextView android:layout_width="62dp" android:layout_height="wrap_content" android:text="Steps" android:textColor="#6B5A4E" android:textSize="12sp"/><ProgressBar android:id="@+id/w_b_steps" style="@android:style/Widget.ProgressBar.Horizontal" android:layout_width="0dp" android:layout_weight="1" android:layout_height="7dp" android:max="100" android:progressTint="#7FA77A" android:progressBackgroundTint="#E9D9C8"/><TextView android:id="@+id/w_v_steps" android:layout_width="84dp" android:layout_height="wrap_content" android:gravity="end" android:text="0" android:textColor="#3B2A20" android:textSize="12sp" android:textStyle="bold"/></LinearLayout><LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal" android:gravity="center_vertical" android:layout_marginTop="5dp"><TextView android:layout_width="62dp" android:layout_height="wrap_content" android:text="Calories" android:textColor="#6B5A4E" android:textSize="12sp"/><ProgressBar android:id="@+id/w_b_kcal" style="@android:style/Widget.ProgressBar.Horizontal" android:layout_width="0dp" android:layout_weight="1" android:layout_height="7dp" android:max="100" android:progressTint="#E58A4E" android:progressBackgroundTint="#E9D9C8"/><TextView android:id="@+id/w_v_kcal" android:layout_width="84dp" android:layout_height="wrap_content" android:gravity="end" android:text="0" android:textColor="#3B2A20" android:textSize="12sp" android:textStyle="bold"/></LinearLayout><LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal" android:gravity="center_vertical" android:layout_marginTop="5dp"><TextView android:layout_width="62dp" android:layout_height="wrap_content" android:text="Protein" android:textColor="#6B5A4E" android:textSize="12sp"/><ProgressBar android:id="@+id/w_b_prot" style="@android:style/Widget.ProgressBar.Horizontal" android:layout_width="0dp" android:layout_weight="1" android:layout_height="7dp" android:max="100" android:progressTint="#C2401C" android:progressBackgroundTint="#E9D9C8"/><TextView android:id="@+id/w_v_prot" android:layout_width="84dp" android:layout_height="wrap_content" android:gravity="end" android:text="0" android:textColor="#3B2A20" android:textSize="12sp" android:textStyle="bold"/></LinearLayout><LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal" android:gravity="center_vertical" android:layout_marginTop="5dp"><TextView android:layout_width="62dp" android:layout_height="wrap_content" android:text="Water" android:textColor="#6B5A4E" android:textSize="12sp"/><ProgressBar android:id="@+id/w_b_water" style="@android:style/Widget.ProgressBar.Horizontal" android:layout_width="0dp" android:layout_weight="1" android:layout_height="7dp" android:max="100" android:progressTint="#4E9BD6" android:progressBackgroundTint="#E9D9C8"/><TextView android:id="@+id/w_v_water" android:layout_width="84dp" android:layout_height="wrap_content" android:gravity="end" android:text="0" android:textColor="#3B2A20" android:textSize="12sp" android:textStyle="bold"/></LinearLayout><LinearLayout android:layout_width="match_parent" android:layout_height="wrap_content" android:orientation="horizontal" android:layout_marginTop="8dp"><TextView android:id="@+id/w_bwater" android:layout_width="0dp" android:layout_weight="1" android:layout_height="34dp" android:layout_marginStart="3dp" android:layout_marginEnd="3dp" android:gravity="center" android:background="@drawable/ls_widget_btn" android:text="+ Water" android:textColor="#C2401C" android:textSize="12sp" android:textStyle="bold"/><TextView android:id="@+id/w_bfood" android:layout_width="0dp" android:layout_weight="1" android:layout_height="34dp" android:layout_marginStart="3dp" android:layout_marginEnd="3dp" android:gravity="center" android:background="@drawable/ls_widget_btn" android:text="Food" android:textColor="#C2401C" android:textSize="12sp" android:textStyle="bold"/><TextView android:id="@+id/w_bweight" android:layout_width="0dp" android:layout_weight="1" android:layout_height="34dp" android:layout_marginStart="3dp" android:layout_marginEnd="3dp" android:gravity="center" android:background="@drawable/ls_widget_btn" android:text="Weight" android:textColor="#C2401C" android:textSize="12sp" android:textStyle="bold"/><TextView android:id="@+id/w_bwork" android:layout_width="0dp" android:layout_weight="1" android:layout_height="34dp" android:layout_marginStart="3dp" android:layout_marginEnd="3dp" android:gravity="center" android:background="@drawable/ls_widget_btn" android:text="Workout" android:textColor="#C2401C" android:textSize="12sp" android:textStyle="bold"/></LinearLayout></LinearLayout>');
W('xml/ls_widget_info.xml', '<?xml version="1.0" encoding="utf-8"?>\n<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android" android:minWidth="250dp" android:minHeight="180dp" android:minResizeWidth="180dp" android:minResizeHeight="150dp" android:targetCellWidth="4" android:targetCellHeight="2" android:updatePeriodMillis="1800000" android:initialLayout="@layout/ls_widget" android:previewImage="@drawable/ls_widget_preview" android:previewLayout="@layout/ls_widget" android:resizeMode="horizontal|vertical" android:widgetCategory="home_screen" android:description="@string/ls_widget_desc"/>');
const sc = [['logfood', 'Log food', 'sc_food'], ['startwalk', 'Start walk', 'sc_walk'], ['workout', 'Start workout', 'sc_work'], ['stats', 'My stats', 'sc_stats']];
W('xml/shortcuts.xml', '<?xml version="1.0" encoding="utf-8"?>\n<shortcuts xmlns:android="http://schemas.android.com/apk/res/android">' + sc.map(([go, l, id]) => `<shortcut android:shortcutId="${go}" android:enabled="true" android:icon="@drawable/${id}" android:shortcutShortLabel="@string/${id}"><intent android:action="android.intent.action.VIEW" android:targetPackage="app.littlespring" android:targetClass="app.littlespring.MainActivity"><extra android:name="go" android:value="${go}"/></intent></shortcut>`).join('') + '</shortcuts>');
const strf = path.join(res, 'values', 'strings.xml');
let sx = fs.readFileSync(strf, 'utf8');
const add2 = sc.map(([g, l, id]) => `    <string name="${id}">${l}</string>`).concat(['    <string name="ls_widget_desc">Today’s steps, calories, protein and water, with quick add</string>', '    <string name="health_connect_privacy_policy_url">https://bastion797.github.io/workout-log/privacy.html</string>']).filter(x => !sx.includes(x.match(/name="([^"]+)"/)[0]));
sx = sx.replace('</resources>', add2.join('\n') + '\n</resources>');
fs.writeFileSync(strf, sx);
console.log('apply-native: done, versionCode ' + vc + ', versionName ' + vn);
