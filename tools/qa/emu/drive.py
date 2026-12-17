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


def main():
    adb('root')
    time.sleep(5)
    adb('wait-for-device')
    log(f'# Emulator check\nAndroid {sh("getprop ro.build.version.release").strip()}, WebView {re.findall(r"versionName=(\S+)", sh("dumpsys package com.google.android.webview"))[:1]}')
    log(f'New APK: {NEW}  Old APK: {OLD}')

    # 1. fresh install
    log('\n## 1. Fresh install of the new app')
    adb('uninstall', PKG)
    log(adb('install', NEW, timeout=300).strip())
    launch(30)
    log(f'Running: {bool(alive())}')
    look('fresh-first-screen')
    crashes('fresh install')
    page_status('fresh')
    log('Update prefs: ' + prefs())
    log('Debug socket found: ' + str(CDP['ok']))

    # 2. offline start
    log('\n## 2. Opening with airplane mode on')
    sh('cmd connectivity airplane-mode enable')
    time.sleep(3)
    stop()
    launch(25)
    log(f'Running: {bool(alive())}')
    look('offline-start')
    crashes('offline start')
    page_status('offline')
    sh('cmd connectivity airplane-mode disable')
    time.sleep(8)

    # 3. upgrade from the old build
    log('\n## 3. Upgrade from the old build')
    stop()
    adb('uninstall', PKG)
    log(adb('install', OLD, timeout=300).strip())
    launch(40)
    look('old-first-screen')
    crashes('old build start')
    page_status('old')
    stop()
    log(adb('install', '-r', NEW, timeout=300).strip())
    launch(30)
    look('after-upgrade')
    crashes('upgrade')
    page_status('after upgrade')
    log('Update prefs: ' + prefs())



try:
    main()
except Exception as e:
    log(f'**Driver error:** {e!r}')
finally:
    with open(os.path.join(OUT, 'report.md'), 'w') as f:
        f.write('\n'.join(REP) + '\n')
