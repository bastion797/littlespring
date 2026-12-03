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
const perms = ['android.permission.ACTIVITY_RECOGNITION', 'android.permission.POST_NOTIFICATIONS', 'android.permission.RECEIVE_BOOT_COMPLETED', 'android.permission.ACCESS_FINE_LOCATION', 'android.permission.ACCESS_COARSE_LOCATION', 'android.permission.FOREGROUND_SERVICE', 'android.permission.FOREGROUND_SERVICE_LOCATION', 'android.permission.FOREGROUND_SERVICE_HEALTH'];
for (const p of perms) if (!m.includes(p)) m = m.replace('</manifest>', `    <uses-permission android:name="${p}" />\n</manifest>`);
if (!m.includes('android:name=".LsApp"')) m = m.replace('<application', '<application\n        android:name=".LsApp"');
if (!m.includes('WalkService')) m = m.replace('</application>', '    <service android:name=".WalkService" android:exported="false" android:foregroundServiceType="location|health" />\n    </application>');
if (!m.includes('WalkDetect')) m = m.replace('</application>', '    <receiver android:name=".WalkDetect" android:exported="false" />\n        <receiver android:name=".BootReceiver" android:exported="true"><intent-filter><action android:name="android.intent.action.BOOT_COMPLETED" /></intent-filter></receiver>\n    </application>');
if (!m.includes('CrashActivity')) m = m.replace('</application>', '    <activity android:name=".CrashActivity" android:process=":crash" android:exported="false" android:theme="@android:style/Theme.Material.Light.NoActionBar" />\n    </application>');
fs.writeFileSync(mf, m);

// 3. Version, WorkManager dependency
const bg = path.join(A, 'build.gradle');
let g = fs.readFileSync(bg, 'utf8');
must(/versionCode \d+/.test(g), 'versionCode not found');
g = g.replace(/versionCode \d+/, 'versionCode ' + parseInt(vc, 10)).replace(/versionName "[^"]*"/, `versionName "${vn.replace(/"/g, '')}"`);
if (!g.includes('androidx.work:work-runtime')) g = g.replace(/dependencies \{/, 'dependencies {\n    implementation "androidx.work:work-runtime:2.10.0"\n    implementation "com.google.android.gms:play-services-location:21.3.0"');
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
console.log('apply-native: done, versionCode ' + vc + ', versionName ' + vn);
