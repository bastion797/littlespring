#!/usr/bin/env python3
"""Run the Android app on an emulator (GitHub Actions) and record what happens.

Usage: drive.py OUT_DIR NEW_APK OLD_APK
Writes screenshots, screen text, logcat and report.md into OUT_DIR.
"""
import json, os, re, subprocess, sys, time, urllib.request
import xml.etree.ElementTree as ET

OUT, NEW, OLD = sys.argv[1], sys.argv[2], sys.argv[3]
PKG = 'app.littlespring'
os.makedirs(OUT, exist_ok=True)
REP = []
STEP = [0]


def log(s):
    print(s, flush=True)
    REP.append(s)


def adb(*a, check=False, timeout=120):
    r = subprocess.run(['adb', *a], capture_output=True, timeout=timeout)
    if check and r.returncode:
        raise RuntimeError(f'adb {a}: {r.stderr.decode(errors="replace")}')
    return r.stdout.decode(errors='replace')


def sh(cmd, timeout=120):
    return adb('shell', cmd, timeout=timeout)


def shot(name):
    STEP[0] += 1
    fn = f'{STEP[0]:02d}-{name}.png'
    with open(os.path.join(OUT, fn), 'wb') as f:
        f.write(subprocess.run(['adb', 'exec-out', 'screencap', '-p'], capture_output=True).stdout)
    return fn


def ui():
    """Visible text on screen (the WebView shows its text to Android's accessibility tree)."""
    for _ in range(3):
        sh('rm -f /sdcard/ui.xml; uiautomator dump /sdcard/ui.xml >/dev/null 2>&1')
        x = adb('exec-out', 'cat /sdcard/ui.xml')
        if x.strip().startswith('<'):
            break
        time.sleep(2)
    nodes = []
    try:
        root = ET.fromstring(x)
        for n in root.iter('node'):
            t = (n.get('text') or n.get('content-desc') or '').strip()
            b = re.findall(r'\d+', n.get('bounds') or '')
            if t and len(b) == 4:
                b = list(map(int, b))
                nodes.append((t, (b[0] + b[2]) // 2, (b[1] + b[3]) // 2, n.get('clickable') == 'true'))
    except Exception as e:
        nodes.append((f'(no screen text: {e})', 0, 0, False))
    return nodes


def look(name, note=''):
    fn = shot(name)
    texts = [t for t, *_ in ui()]
    log(f'\n### {name}\n{note}\nScreenshot: {fn}\nScreen text: ' + ' | '.join(texts[:60]))
    return texts


def tap_text(rx, nth=0):
    hits = [n for n in ui() if re.search(rx, n[0], re.I)]
    if len(hits) <= nth:
        log(f'(could not find "{rx}" to tap)')
        return False
    t, x, y, _ = hits[nth]
    sh(f'input tap {x} {y}')
    log(f'tapped "{t[:50]}"')
    time.sleep(2)
    return True


def alive():
    return sh(f'pidof {PKG}').strip()


def crashes(tag):
    c = adb('logcat', '-d', '-b', 'crash')
    f = [l for l in adb('logcat', '-d').splitlines() if PKG in l and ('FATAL' in l or 'ANR in' in l)]
    if c.strip() or f:
        log(f'**CRASH/ANR after {tag}**\n```\n{c[-3000:]}\n' + '\n'.join(f[-20:]) + '\n```')
    with open(os.path.join(OUT, 'logcat-' + re.sub(r'\W+', '-', tag) + '.txt'), 'w') as fh:
        fh.write(adb('logcat', '-d', '-v', 'time'))
    adb('logcat', '-b', 'all', '-c')
    return bool(c.strip() or f)


def prefs():
    return sh(f'cat /data/data/{PKG}/shared_prefs/ls_web.xml 2>/dev/null')


def launch(wait=25):
    sh(f'monkey -p {PKG} -c android.intent.category.LAUNCHER 1 >/dev/null 2>&1')
    time.sleep(wait)


def stop():
    sh(f'am force-stop {PKG}')
    time.sleep(2)


# ---------- talking to the page (only if the emulator lets us debug the WebView) ----------
CDP = {'ok': None}


def cdp_eval(expr, await_promise=True, timeout=30):
    try:
        import websocket
    except ImportError:
        return 'no websocket module'
    socks = re.findall(r'@(webview_devtools_remote_\d+|\S*devtools_remote\S*)', sh('cat /proc/net/unix'))
    if not socks:
        CDP['ok'] = False
        return None
    adb('forward', 'tcp:9333', f'localabstract:{socks[-1]}')
    try:
        pages = json.load(urllib.request.urlopen('http://127.0.0.1:9333/json', timeout=10))
        pg = [p for p in pages if p.get('type') == 'page'] or pages
        ws = websocket.create_connection(pg[0]['webSocketDebuggerUrl'], timeout=timeout, suppress_origin=True)
        ws.send(json.dumps({'id': 1, 'method': 'Runtime.evaluate', 'params': {'expression': expr, 'awaitPromise': await_promise, 'returnByValue': True}}))
        while True:
            m = json.loads(ws.recv())
            if m.get('id') == 1:
                break
        ws.close()
        CDP['ok'] = True
        r = m.get('result', {})
        if 'exceptionDetails' in r:
            return 'JS error: ' + json.dumps(r['exceptionDetails'])[:500]
        return r.get('result', {}).get('value')
    except Exception as e:
        CDP['ok'] = False
        return f'cdp error: {e}'


STATUS_JS = """(async()=>{const o={href:location.href,ver:typeof APP_VER!=='undefined'?APP_VER:null,lang:document.documentElement.lang,
 lsapk:typeof LSAPK!=='undefined'?LSAPK:null,online:navigator.onLine,keys:Object.keys(localStorage).length};
 try{o.web=await Capacitor.Plugins.LSWeb.status()}catch(e){o.web='err '+e}return JSON.stringify(o)})()"""


def page_status(tag):
    v = cdp_eval(STATUS_JS)
    log(f'Page status ({tag}): {v}')
    return v


def anr_ok():
    for _ in range(3):
        n = ui()
        if any("isn't responding" in t for t, *_ in n):
            tap_text(r'^Wait$')
            time.sleep(2)
        else:
            return


ANIM_JS = """JSON.stringify({rm:matchMedia('(prefers-reduced-motion: reduce)').matches,
 card:(c=>c?getComputedStyle(c).opacity:null)(document.querySelector('.tourcard')),
 anims:document.getAnimations().slice(0,8).map(a=>a.animationName+':'+a.playState+':'+Math.round(a.currentTime||0))})"""


def look2(name, note=''):
    anr_ok()
    t = look(name, note)
    log('Animations: ' + str(cdp_eval(ANIM_JS)))
    return t


def js(expr, tag=''):
    v = cdp_eval(expr)
    log(f'JS {tag}: {v}')
    return v


def uid():
    return sh(f'stat -c %u /data/data/{PKG}').strip()


SEED = """(()=>{st.settings.welcomed=true;st.settings.langSet=1;st.settings.name='Emu Tester';
 st.weights=(st.weights||[]).concat([{d:'2026-12-10',w:150.5}]);save();return JSON.stringify({n:st.settings.name,w:st.weights.length})})()"""
CHECK = """JSON.stringify({name:st.settings.name,weights:(st.weights||[]).map(w=>w.d+'='+w.w),welcomed:st.settings.welcomed,lang:st.settings.lang||null,ver:APP_VER})"""

STATUS2 = """(async()=>{try{return JSON.stringify(await Capacitor.Plugins.LSWeb.info())}catch(e){return 'err '+e}})()"""


def main():
    adb('root')
    time.sleep(5)
    adb('wait-for-device')
    log(f'# Emulator check\nAndroid {sh("getprop ro.build.version.release").strip()}, WebView {re.findall(r"versionName=(\S+)", sh("dumpsys package com.google.android.webview"))[:1]}')
    log('Animation scale: ' + sh('settings get global animator_duration_scale').strip())

    # 1. upgrade from the old build, with some data in it
    log('\n## 1. Old build with data, then upgrade')
    adb('uninstall', PKG)
    log(adb('install', OLD, timeout=300).strip())
    launch(40)
    look2('old-first-screen')
    js(SEED, 'seed data on old build')
    stop(); launch(25)
    js(CHECK, 'old build after restart')
    look2('old-with-data')
    crashes('old build')
    stop()
    log(adb('install', '-r', NEW, timeout=300).strip())
    launch(35)
    look2('after-upgrade')
    js(CHECK, 'data after upgrade')
    js(STATUS2, 'update info after upgrade')
    crashes('upgrade')
    log('Update prefs: ' + prefs())
    stop(); launch(30)
    look2('after-upgrade-second-open')
    js(CHECK, 'data after second open')
    js(STATUS2, 'update info second open')
    log('Update prefs: ' + prefs())

    # 2. offline
    log('\n## 2. Opening with airplane mode on')
    sh('cmd connectivity airplane-mode enable'); time.sleep(3)
    stop(); launch(25)
    log(f'Running: {bool(alive())}')
    look2('offline-start')
    js(CHECK, 'data offline')
    crashes('offline start')
    sh('cmd connectivity airplane-mode disable'); time.sleep(8)

    # 3. a broken update gets rolled back
    log('\n## 3. A broken update is rolled back')
    stop()
    d = f'/data/data/{PKG}/files/web'
    log('Saved versions: ' + sh(f'ls {d}').strip())
    good = re.search(r'name="active">([0-9a-f]{40})<', prefs())
    good = good.group(1) if good else (sh(f'ls {d}').split() or [''])[0]
    bad = 'bad0' * 10
    if good:
        sh(f'cp -r {d}/{good} {d}/{bad}')
        raw = adb('exec-out', f'cat {d}/{bad}/web-files.json')
        j = json.loads(raw)
        j['sha'] = bad; j['time'] = int(j.get('time', 0)) + 100; j['ver'] = 'BROKEN'
        j['files']['index.html'] = 'deadbeef' * 5
        open('/tmp/wf.json', 'w').write(json.dumps(j))
        open('/tmp/index.html', 'w').write('<!doctype html><title>broken</title><body><h1>BROKEN VERSION</h1></body>')
        adb('push', '/tmp/wf.json', f'{d}/{bad}/web-files.json')
        adb('push', '/tmp/index.html', f'{d}/{bad}/index.html')
        x = adb('exec-out', f'cat /data/data/{PKG}/shared_prefs/ls_web.xml')
        x = re.sub(r'<string name="pending">[^<]*</string>|<string name="pending" />', '', x)
        x = x.replace('</map>', f'    <string name="pending">{bad}</string>\n</map>')
        open('/tmp/ls_web.xml', 'w').write(x)
        adb('push', '/tmp/ls_web.xml', f'/data/data/{PKG}/shared_prefs/ls_web.xml')
        u = uid()
        sh(f'chown -R {u}:{u} {d}/{bad} /data/data/{PKG}/shared_prefs/ls_web.xml; restorecon -R {d} /data/data/{PKG}/shared_prefs')
        log('Prefs with broken update waiting: ' + prefs())
        launch(8)
        look2('broken-version-showing')
        time.sleep(45)
        look2('after-rollback')
        js(CHECK, 'data after rollback')
        js(STATUS2, 'update info after rollback')
        log('Prefs after rollback: ' + prefs())
        crashes('rollback')
        stop(); launch(25)
        look2('open-after-rollback')
        js(STATUS2, 'update info, next open')

    # 4. another language: Android's own texts
    log('\n## 4. Spanish: notifications and Android texts')
    sh(f'pm grant {PKG} android.permission.POST_NOTIFICATIONS')
    sh(f'pm grant {PKG} android.permission.ACTIVITY_RECOGNITION')
    js("(async()=>{st.settings.lang='es';save();setTimeout(()=>location.reload(),300);return 'ok'})()", 'set Spanish')
    time.sleep(20)
    look2('spanish-home')
    js(CHECK, 'data in Spanish')
    log('App language in Android: ' + sh(f'cmd locale get-app-locales {PKG}').strip())
    js("(async()=>{try{return JSON.stringify(await nat('LSExtras','nightStart',{alarm:Date.now()+3*3600e3,window:0,snore:false}))}catch(e){return 'err '+e}})()", 'start night mode')
    time.sleep(5)
    sh('cmd statusbar expand-notifications'); time.sleep(3)
    look('spanish-notifications')
    nt = sh('dumpsys notification --noredact')
    log('Notification texts: ' + ' | '.join(sorted(set(re.findall(r'android\.(?:title|text)=String \(([^)]*)\)', nt)))))
    sh('cmd statusbar collapse')
    js("(async()=>{try{return JSON.stringify(await nat('LSExtras','nightStop',{}))}catch(e){return 'err '+e}})()", 'stop night mode')
    js("(async()=>{try{const P='LocalNotifications';await Capacitor.nativePromise(P,'schedule',{notifications:[{id:990002,title:'Prueba',body:'Hola 🌱',schedule:{at:new Date(Date.now()+2000)}}]});return 'ok'}catch(e){return 'err '+e}})()", 'test reminder')
    time.sleep(5)
    log('Shortcuts: ' + ' | '.join(re.findall(r'shortLabel=([^,]+)', sh(f'dumpsys shortcut {PKG}')))[:600])
    crashes('spanish')

    # 5. Google sign-in button with no setup
    log('\n## 5. Google Drive sign-in (not set up yet)')
    js("(async()=>{try{return JSON.stringify(await Promise.race([Capacitor.Plugins.LSDrive.token({interactive:true}),new Promise(r=>setTimeout(()=>r('no answer in 20 s'),20000))]))}catch(e){return 'err '+(e.message||e)}})()", 'Drive sign-in')
    time.sleep(5)
    log(f'Running: {bool(alive())}')
    look2('after-drive-signin')
    crashes('drive sign-in')

    # 6. fresh install
    log('\n## 6. Fresh install')
    adb('uninstall', PKG)
    log(adb('install', NEW, timeout=300).strip())
    launch(30)
    look2('fresh-first-screen')
    time.sleep(10)
    look2('fresh-10s-later')
    js(STATUS2, 'update info fresh')
    log('Update prefs: ' + prefs())
    crashes('fresh install')



try:
    main()
except Exception as e:
    log(f'**Driver error:** {e!r}')
finally:
    with open(os.path.join(OUT, 'report.md'), 'w') as f:
        f.write('\n'.join(REP) + '\n')
