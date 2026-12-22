import json,os,re,subprocess,sys,time,urllib.request,websocket
OUT,APK=sys.argv[1:3];PKG='app.littlespring';os.makedirs(OUT,exist_ok=True);REP=[];bad=0
def log(s): print(s,flush=True);REP.append(str(s))
def adb(*a,t=200): return subprocess.run(['adb',*a],capture_output=True,timeout=t).stdout.decode(errors='replace')
def sh(c): return adb('shell',c)
def ck(n,ok,i=''):
    global bad;bad+=not ok;log(f"{'PASS' if ok else 'FAIL'} {n} {i}")
def pages():
    out=[]
    for k in set(re.findall(r'@(webview_devtools_remote_\d+)',sh('cat /proc/net/unix'))):
        adb('forward','tcp:9333','localabstract:'+k)
        try: out+=[p for p in json.load(urllib.request.urlopen('http://127.0.0.1:9333/json',timeout=8)) if p.get('type')=='page']
        except Exception as e: log(f'(pages: {e})')
    return out
def js(x,which='index'):
    ps=[p for p in pages() if which in p['url']]
    if not ps: return 'NOPAGE'
    ws=websocket.create_connection(ps[0]['webSocketDebuggerUrl'],timeout=30,suppress_origin=True)
    ws.send(json.dumps({'id':1,'method':'Runtime.evaluate','params':{'expression':x,'awaitPromise':True,'returnByValue':True}}))
    while True:
        m=json.loads(ws.recv())
        if m.get('id')==1: break
    ws.close();r=m['result']
    return 'ERR '+json.dumps(r['exceptionDetails'])[:400] if 'exceptionDetails' in r else r['result'].get('value')
A="(async()=>{const a=AMB.ctx?AMB.ctx.currentTime:0;await new Promise(r=>setTimeout(r,2500));return {on:AMB.on,paused:AMB.paused,user:!!AMB.user,adv:AMB.ctx?AMB.ctx.currentTime-a:0,gain:AMB.master?AMB.master.gain.value:0,hidden:document.hidden}})()"
def svc(): return 'SoundService' in sh(f'dumpsys activity services {PKG}/.SoundService') and 'isForeground=true' in sh(f'dumpsys activity services {PKG}/.SoundService')
def sess():
    d=sh('dumpsys media_session');i=d.find('Littlespring app.littlespring');b=d[i:i+1800] if i>=0 else ''
    return re.findall(r'state=(?:PlaybackState \{state=)?(\w+)',b)[:1],re.findall(r'description=([^\n]*)',b)[:1]
def key(k): sh('cmd media_session dispatch '+k);time.sleep(4)
def home(): sh('input keyevent KEYCODE_HOME');time.sleep(3)
def launch(w=22): sh(f'monkey -p {PKG} -c android.intent.category.LAUNCHER 1');time.sleep(w)
def swipe():
    d=sh('dumpsys activity activities');t=re.findall(r'Task\{\w+ #(\d+)[^\n]*'+re.escape(PKG),d)
    log('tasks '+str(t[:2])+' '+sh(f'am stack remove {t[0]}'));time.sleep(6)
def main():
    adb('root');time.sleep(4);adb('wait-for-device');adb('logcat','-c');sh('svc power stayon true;input keyevent KEYCODE_WAKEUP;wm dismiss-keyguard;settings put system screen_off_timeout 1800000');log(adb('install','-g',APK))
    launch(35);log(js("st.settings.welcomed=true;st.settings.langSet=1;st.settings.noHelper=0;save();APP_VER"));time.sleep(3)
    TOP="topResumedActivity[^\\n]*"
    def top(): return ' '.join(re.findall(TOP,sh('dumpsys activity activities')))[:120]
    def front():
        for _ in range(4):
            if 'MainActivity' in top(): return
            sh('input keyevent KEYCODE_BACK');time.sleep(1);launch(4)
    front();log(top());r=js(A);log('before: '+str(r))
    js("ambOn(true)");time.sleep(5);r=js(A);ck('plays, app in front',r['on'] and not r['paused'] and r['gain']>0 and not r['hidden'],[r,top()])
    home();r=js(A);log('away: '+str(r));launch(6);front();r=js(A);ck('plays after coming back',not r['paused'] and r['gain']>0 and not r['hidden'],[r,top()])
    js("st.settings.mix={brown:.5};save();scPlay()");time.sleep(4);home();key('pause');log(sess());launch(6);front();r=js(A);ck('sleep sounds paused outside, app opened: music plays',not r['paused'] and r['gain']>0,[r,sess()])
    js("scPlay()");time.sleep(4);home();key('pause');swipe();launch(18);front();sh('input tap 540 1200');time.sleep(6);r=js(A);ck('same after swiping away',r['on'] and not r['paused'] and r['gain']>0,[r,sess()])
    key('pause');r=js("[ambShown(),AMB.paused]");ck('paused from controls shows off',r==[False,True],r);js("ambOn(!ambShown())");time.sleep(5);r=js(A);ck('one tap plays',not r['paused'] and r['gain']>0,r)
    js("st.settings.ambBg=false;save()");home();time.sleep(3);launch(6);front();time.sleep(5);r=js(A);ck('Background play off: plays in the app',not r['paused'] and r['gain']>0,r)
    c=adb('logcat','-d','-b','crash');ck('no crash',PKG not in c,c[-2500:])
try: main()
except Exception as e: bad+=1;import traceback;log('DRIVER '+traceback.format_exc())
log(f'{bad} failed');open(OUT+'/report.md','w').write('\n'.join(REP));open(OUT+'/log.txt','w').write(adb('logcat','-d','-v','time')[-400000:])
