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
// 1b. Google Play build only (LS_PLAY=1, set by .github/workflows/android-play.yml): the tip jar through Google Play
// Billing. The GitHub APK gets no billing code; it links to the web tip page instead.
const PLAY = process.env.LS_PLAY === '1';
if (PLAY) for (const f of fs.readdirSync(path.join(__dirname, 'android-play-src'))) fs.copyFileSync(path.join(__dirname, 'android-play-src', f), path.join(pkgDir, f));

// 2. Permissions
const mf = path.join(SRC, 'AndroidManifest.xml');
let m = fs.readFileSync(mf, 'utf8');
const perms = ['android.permission.VIBRATE', 'android.permission.RECORD_AUDIO', 'android.permission.ACTIVITY_RECOGNITION', 'android.permission.POST_NOTIFICATIONS', 'android.permission.RECEIVE_BOOT_COMPLETED', 'android.permission.ACCESS_FINE_LOCATION', 'android.permission.ACCESS_COARSE_LOCATION', 'android.permission.FOREGROUND_SERVICE', 'android.permission.FOREGROUND_SERVICE_LOCATION', 'android.permission.FOREGROUND_SERVICE_HEALTH', 'android.permission.CAMERA', 'android.permission.FOREGROUND_SERVICE_MEDIA_PLAYBACK', 'android.permission.WAKE_LOCK'];
perms.push('android.permission.FOREGROUND_SERVICE_MICROPHONE', 'android.permission.FOREGROUND_SERVICE_HEALTH', 'android.permission.SCHEDULE_EXACT_ALARM', 'android.permission.USE_FULL_SCREEN_INTENT', 'android.permission.WAKE_LOCK');
for (const p of perms) if (!m.includes(p)) m = m.replace('</manifest>', `    <uses-permission android:name="${p}" />\n</manifest>`);
// Package visibility: let the app find Android's speech-to-text dialog (voice food logging)
if (!m.includes('android.speech.action.RECOGNIZE_SPEECH')) { if (m.includes('<queries>')) m = m.replace('<queries>', '<queries>\n        <intent><action android:name="android.speech.action.RECOGNIZE_SPEECH" /></intent>'); else m = m.replace('<application', '<queries>\n        <intent><action android:name="android.speech.action.RECOGNIZE_SPEECH" /></intent>\n    </queries>\n    <application'); }
// Package visibility: let "Share with Storybound" reach the Storybound app (a separate app, app.storybound)
if (!m.includes('<package android:name="app.storybound"')) m = m.replace('<queries>', '<queries>\n        <package android:name="app.storybound" />');
must(m.includes('<package android:name="app.storybound"'), 'could not add Storybound to <queries>');
if (!m.includes('android:name=".LsApp"')) m = m.replace('<application', '<application\n        android:name=".LsApp"');
// health data stays on the phone: no automatic Android/Google cloud copy of the app's storage (Littlespring has its own encrypted backup and sync)
m = m.replace(/android:allowBackup="true"/, 'android:allowBackup="false"'); if (!m.includes('android:allowBackup')) m = m.replace('<application', '<application\n        android:allowBackup="false"');
if (!m.includes('SleepDetect')) m = m.replace('</application>', '    <receiver android:name=".SleepDetect" android:exported="false" />\n        <receiver android:name=".LsWidget" android:exported="false" android:label="Littlespring"><intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter><meta-data android:name="android.appwidget.provider" android:resource="@xml/ls_widget_info" /></receiver>\n    </application>');
if (!m.includes('android.app.shortcuts')) m = m.replace(/(<activity[^>]*\.MainActivity[\s\S]*?>)/, '$1\n            <meta-data android:name="android.app.shortcuts" android:resource="@xml/shortcuts" />');
if (!m.includes('WalkService')) m = m.replace('</application>', '    <service android:name=".WalkService" android:exported="false" android:foregroundServiceType="location|health" />\n    </application>');
if (!m.includes('LsSprigWidget')) m = m.replace('</application>', '    <receiver android:name=".LsSprigWidget" android:exported="false" android:label="Sprig"><intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter><meta-data android:name="android.appwidget.provider" android:resource="@xml/ls_sprig_info" /></receiver>\n    </application>');
if (!m.includes('WidgetVoice')) m = m.replace('</application>', '    <activity android:name=".WidgetVoice" android:exported="false" android:theme="@android:style/Theme.Translucent.NoTitleBar" android:taskAffinity="app.littlespring.voice" android:excludeFromRecents="true" android:noHistory="true" android:windowSoftInputMode="adjustResize|stateHidden" />\n    </application>');
if (!m.includes('LsQuickWidget')) m = m.replace('</application>', '    <receiver android:name=".LsQuickWidget" android:exported="false" android:label="@string/ls_quick_label"><intent-filter><action android:name="android.appwidget.action.APPWIDGET_UPDATE" /></intent-filter><meta-data android:name="android.appwidget.provider" android:resource="@xml/ls_quick_info" /></receiver>\n    </application>');
// night mode (smart alarm and snore clips): microphone when allowed, motion as a health sensor otherwise
if (!m.includes('NightService')) m = m.replace('</application>', '    <service android:name=".NightService" android:exported="false" android:foregroundServiceType="microphone|health" />\n    </application>');
if (!m.includes('SoundService')) m = m.replace('</application>', '    <service android:name=".SoundService" android:exported="false" android:foregroundServiceType="mediaPlayback" />\n    </application>');
if (!m.includes('WalkDetect')) m = m.replace('</application>', '    <receiver android:name=".WalkDetect" android:exported="false" />\n        <receiver android:name=".BootReceiver" android:exported="true"><intent-filter><action android:name="android.intent.action.BOOT_COMPLETED" /></intent-filter></receiver>\n    </application>');
// 14.12: Google's Drive sign-in screen for sync (DriveAuthActivity passes the answer to DrivePlugin)
if (!m.includes('DriveAuthActivity')) m = m.replace('</application>', '    <activity android:name=".DriveAuthActivity" android:exported="false" android:theme="@android:style/Theme.Translucent.NoTitleBar" android:excludeFromRecents="true" />\n    </application>');
if (!m.includes('CrashActivity')) m = m.replace('</application>', '    <activity android:name=".CrashActivity" android:process=":crash" android:exported="false" android:theme="@android:style/Theme.Material.Light.NoActionBar" />\n    </application>');
// 14.7: picking a language in the app changes Littlespring's language in Android (13+); the page keeps running
m = m.replace(/android:configChanges="([^"]*)"/, (all, v) => v.includes('layoutDirection') ? all : `android:configChanges="${v}|layoutDirection"`);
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
if (!g.includes('androidx.work:work-runtime')) g = g.replace(/dependencies \{/, 'dependencies {\n    implementation "androidx.work:work-runtime:2.10.0"\n    implementation "com.google.android.gms:play-services-location:21.3.0"\n    implementation "androidx.biometric:biometric:1.1.0"\n    implementation "com.google.android.gms:play-services-auth:21.4.0"\n    implementation "androidx.webkit:webkit:$androidxWebkitVersion"');
if (PLAY && !g.includes('com.android.billingclient:billing')) g = g.replace(/dependencies \{/, 'dependencies {\n    implementation "com.android.billingclient:billing:9.2.1"');
// 15.63: the on-phone sound model that tells snoring from talking, videos and alarms (SnoreCheck.java)
if (!g.includes('com.google.ai.edge.litert')) g = g.replace(/dependencies \{/, 'dependencies {\n    implementation "com.google.ai.edge.litert:litert:1.4.0"').replace(/defaultConfig \{/, 'defaultConfig {\n        ndk { abiFilters "arm64-v8a", "armeabi-v7a", "x86_64" }');
must(g.includes('abiFilters'), 'defaultConfig not found');
const assets = path.join(A, 'src/main/assets'); fs.mkdirSync(assets, { recursive: true });
for (const f of fs.readdirSync(path.join(__dirname, 'android-assets'))) fs.copyFileSync(path.join(__dirname, 'android-assets', f), path.join(assets, f));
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
require('./widgets-res.js')(W, res);   // 12.97: Today, Quick bar and Sprig widgets (log right on the home screen)
const sc = [['logfood', 'Log food', 'sc_food'], ['startwalk', 'Start walk', 'sc_walk'], ['workout', 'Start workout', 'sc_work'], ['stats', 'My stats', 'sc_stats']];
W('xml/shortcuts.xml', '<?xml version="1.0" encoding="utf-8"?>\n<shortcuts xmlns:android="http://schemas.android.com/apk/res/android">' + sc.map(([go, l, id]) => `<shortcut android:shortcutId="${go}" android:enabled="true" android:icon="@drawable/${id}" android:shortcutShortLabel="@string/${id}"><intent android:action="android.intent.action.VIEW" android:targetPackage="app.littlespring" android:targetClass="app.littlespring.MainActivity"><extra android:name="go" android:value="${go}"/></intent></shortcut>`).join('') + '</shortcuts>');
const strf = path.join(res, 'values', 'strings.xml');
let sx = fs.readFileSync(strf, 'utf8');
const add2 = sc.map(([g, l, id]) => `    <string name="${id}">${l}</string>`).concat(['    <string name="ls_quick_label">Littlespring quick bar</string>', '    <string name="ls_quick_desc">Four buttons you choose. Logs right on the home screen</string>', '    <string name="ls_sprig_desc">Just Sprig. Tap him to talk and log anything</string>', '    <string name="ls_widget_desc">Log water, habits, mood, weight and meals without opening the app</string>', '    <string name="health_connect_privacy_policy_url">https://bastion797.github.io/littlespring/privacy.html</string>']).filter(x => !sx.includes(x.match(/name="([^"]+)"/)[0]));
sx = sx.replace('</resources>', add2.join('\n') + '\n</resources>');
fs.writeFileSync(strf, sx);
// 14.7: the same texts in the app's other languages, taken from its own translations (i18n/<lang>.json).
// Android picks them by the phone's language, or by the language chosen in the app (Android 13+, see ExtrasPlugin.appLang).
const RFOLD = { es: 'es', pt: 'pt', fr: 'fr', de: 'de', zh: 'zh', ja: 'ja' };
const xmlEsc = x => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '\\"').replace(/'/g, "\\'");
const EN = {};
for (const line of add2.concat(sx.match(/<string name="(sc_\w+|ls_\w+_desc|ls_quick_label)">[^<]*<\/string>/g) || [])) { const m = line.match(/name="(sc_\w+|ls_\w+_desc|ls_quick_label)">([^<]*)</); if (m) EN[m[1]] = m[2]; }
for (const [code, dir] of Object.entries(RFOLD)) {
  const f = path.join(__dirname, '..', 'i18n', code + '.json');
  if (!fs.existsSync(f)) continue;
  const D = JSON.parse(fs.readFileSync(f, 'utf8'));
  const rows = Object.entries(EN).filter(([, en]) => D[en]).map(([n, en]) => `    <string name="${n}">${xmlEsc(D[en])}</string>`);
  must(rows.length === Object.keys(EN).length, `strings for ${code}: ${rows.length} of ${Object.keys(EN).length} translated`);
  W(`values-${dir}/strings.xml`, '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n' + rows.join('\n') + '\n</resources>\n');
}
console.log('apply-native: done, versionCode ' + vc + ', versionName ' + vn + (PLAY ? ', Google Play build (tip jar billing)' : ''));
