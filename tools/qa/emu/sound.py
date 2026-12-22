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
    d=sh('dumpsys media_session');i=d.find('Littlespring');b=d[i:i+1500] if i>=0 else ''
    return re.findall(r'state=(?:PlaybackState \{state=)?(\w+)',b)[:1],re.findall(r'description=([^\n]*)',b)[:1]
def key(k): sh('cmd media_session dispatch '+k);time.sleep(4)
def home(): sh('input keyevent KEYCODE_HOME');time.sleep(3)
def launch(w=22): sh(f'monkey -p {PKG} -c android.intent.category.LAUNCHER 1');time.sleep(w)
def swipe():
    d=sh('dumpsys activity activities');t=re.findall(r'Task\{\w+ #(\d+)[^\n]*'+re.escape(PKG),d)
    log('tasks '+str(t[:2])+' '+sh(f'am stack remove {t[0]}'));time.sleep(9)
def main():
    adb('root');time.sleep(4);adb('wait-for-device');adb('logcat','-c');sh('svc power stayon true;input keyevent KEYCODE_WAKEUP;wm dismiss-keyguard;settings put system screen_off_timeout 1800000;pm disable-user --user 0 com.google.android.apps.nexuslauncher');log(adb('install','-g',APK))
    launch(35);log(js("st.settings.welcomed=true;st.settings.langSet=1;st.settings.noHelper=0;save();APP_VER"));time.sleep(3)
    js("ambOn(true)");time.sleep(7);r=js(A);ck('plays in the app',r['on'] and r['adv']>1,r);ck('player shown',svc(),sess())
    home();time.sleep(5);r=js(A);ck('plays after leaving, 45 s',r['adv']>1 and not r['paused'] and r['gain']>0,r);log(sess())
    key('pause');r=js(A);ck('media pause',r['user'] and r['paused'],[r,sess()])
    key('play');r=js(A);ck('media play',not r['paused'] and r['adv']>1,[r,sess()])
    swipe();ck('service alive after swipe',svc(),sess());ck('app page gone',js('1')=='NOPAGE');r=js(A,'bgplay');log(r);ck('plays after swipe',isinstance(r,dict) and r['adv']>1 and r['gain']>0 and not r['paused'],r)
    key('pause');r=js(A,'bgplay');ck('pause after swipe',isinstance(r,dict) and r['paused'],[r,sess()])
    key('play');time.sleep(3);r=js(A,'bgplay');ck('play after swipe',isinstance(r,dict) and not r['paused'] and r['adv']>1,[r,sess()])
    launch();log('foreground: '+str(js(A))+' '+' '.join(re.findall(r'topResumedActivity[^\n]*',sh('dumpsys activity activities')))[:300])
    launch(6);js("ambOn(false);st.settings.ambBg=true;st.settings.mix={brown:.5};save();nat('LSExtras','nightStart',{alarm:Date.now()+36e5,window:0,snore:false}).then(()=>nightPoll()).then(()=>nightScrShow())");time.sleep(5)
    N="nat('LSExtras','nightStatus',{}).then(r=>({on:r.on,alarm:r.alarm>Date.now(),sx:SX.run}))"
    r=js(N);log('night: '+str(r));log(js("nat('LSExtras','nightStart',{alarm:Date.now()+36e5,window:0,snore:false}).then(r=>JSON.stringify(r)).catch(e=>'rejected '+e)"));time.sleep(4);log(js("nightPoll().then(()=>JSON.stringify(nightSt))"));r=js(N);ck('night mode on, player waiting',r['on'] and svc(),[r,sess()])
    home();key('play');r=js(N);ck('night: play from controls',r['sx'] and r['on'],[r,sess()])
    key('pause');r=js(N);ck('night: pause keeps night mode and alarm',not r['sx'] and r['on'] and r['alarm'],[r,sess()])
    key('play');swipe();r=js("SX.run",'bgplay');ck('night: sleep sounds survive swipe',r is True,r);log('night service '+str('NightService' in sh(f'dumpsys activity services {PKG}/.NightService')))
    launch();r=js(N);ck('night: app takes over',isinstance(r,dict) and r['sx'] and r['on'],r)
    js("scStop();nsStop()");time.sleep(5);js("mindMode='med';medBegin()");time.sleep(5);ck('meditation player',svc(),sess());swipe();ck('meditation ends on swipe',not svc())
    c=adb('logcat','-d','-b','crash');ck('no crash',PKG not in c,c[-2500:])
try: main()
except Exception as e: bad+=1;import traceback;log('DRIVER '+traceback.format_exc())
log(f'{bad} failed');open(OUT+'/report.md','w').write('\n'.join(REP));open(OUT+'/log.txt','w').write(adb('logcat','-d','-v','time')[-400000:])
