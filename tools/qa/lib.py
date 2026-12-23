"""Shared helpers for Littlespring QA: a local web server, phone and PC browsers, test data, and result collection."""
import functools, http.server, json, os, socketserver, threading, time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]          # the project folder (index.html lives here)
OUT = Path(__file__).resolve().parent / 'out'        # screenshots and reports (not committed)
OUT.mkdir(exist_ok=True)

PHONE = dict(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True, device_scale_factor=2)
PC = dict(viewport={'width': 1440, 'height': 950}, device_scale_factor=1)

# Every page and sub-page, as (label, JS that opens it)
PAGES = [
 ('Home', "go('home')"), ('Train · Today', "go('workout')"), ('Train · Plan', "go('plan')"), ('Train · Exercises', "go('library')"),
 ('Train · History', "go('history')"), ('Train · Progress', "go('progress')"), ('Train · Timer', "go('timer')"),
 ('Eat · Food log', "go('food')"), ('Eat · Meal plan', "mealMode='plan';go('meals')"), ('Eat · Cook days', "mealMode='cook';go('meals')"),
 ('Eat · Recipes', "mealMode='recipes';go('meals')"), ('Eat · Grocery', "mealMode='grocery';go('meals')"),
 ('Body · Weight', "bodyMode='weight';go('body')"), ('Body · Sleep', "bodyMode='sleep';go('body')"), ('Body · Yoga', "bodyMode='yoga';go('body')"),
 ('Body · Pain', "bodyMode='back';go('body')"), ('Body · Care', "bodyMode='care';go('body')"), ('Body · Photos', "bodyMode='photos';go('body')"),
 ('Mind · Meditate', "mindMode='med';go('mind')"), ('Mind · Mood', "mindMode='mood';go('mind')"), ('Mind · Gratitude', "mindMode='grat';go('mind')"),
 ('Mind · Habits', "mindMode='habits';go('mind')"), ('Mind · Journal', "mindMode='notes';go('mind')"),
 ('Hub · Overview', "hubMode='over';go('hub')"), ('Hub · Stats', "hubMode='stats';go('hub')"), ('Hub · Challenges', "hubMode='chal';go('hub')"),
 ('Hub · Vitals', "hubMode='vitals';go('hub')"), ('Me · Settings', "go('me')"), ('Me · Garden', "go('garden')"), ('Me · Report', "go('report')"),
 ('Me · What’s new', "go('changes')"), ('Me · Help', "go('help')"),
]

# A realistic month of data so pages aren't empty
SEED = """(()=>{const D=i=>{const x=new Date();x.setDate(x.getDate()-i);return iso(x)};const S=st.settings;S.welcomed=true;S.kcalT=2000;S.protT=140;S.goal=185;S.noHelper=1;S.gsHide=1;S.recapSeen='x';
 for(let i=0;i<30;i++){const d=D(i);st.weights.push({d,w:200-i*.1});st.sleep.push({id:nid(),d,h:6+i%3,bed:'23:00',wake:'07:00'});(st.water=st.water||{})[d]=i%9;
  st.walks.push({d,m:20+i%30});st.food.push({id:nid(),d,n:'Chicken burrito bowl with extra guacamole and salsa verde',k:650,p:40,ml:'lunch',c:60,sg:5,ft:20,fb:10,na:900,t:Date.now()-i*864e5},{id:nid(),d,n:'Greek yogurt',k:150,p:15,ml:'breakfast',t:Date.now()-i*864e5-1})}
 for(let i=0;i<12;i++){const d=D(i*2);(st.logs[d]=st.logs[d]||[]).push({id:nid(),t:Date.now()-i*2*864e5,date:d,routine:'Full Body Strength A',dur:45,ex:[{name:'Goblet Squat',weighted:true,sets:[{w:40+i,r:10,done:true},{w:40+i,r:10,done:true}]}]})}
 st.habitList=[{id:'a',name:'Floss'}];st.medit=(st.medit||[]);st.medit.push({d:D(1),m:10});S.badgesGot=progress().badges.filter(b=>b.ok).map(b=>b.id);S.growLv=progress().level;save()})()"""


SEEN = set()   # every file the app asked the test server for (used to find art nothing loads)


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass

    def do_GET(self):
        SEEN.add(self.path.split('?')[0].lstrip('/'))
        super().do_GET()

    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()


def start_server(port=8765):
    """Serve the project on localhost. Reuses a server that's already running on the port."""
    import socket
    s = socket.socket()
    try:
        if s.connect_ex(('127.0.0.1', port)) == 0:
            return f'http://localhost:{port}/'
    finally:
        s.close()
    socketserver.TCPServer.allow_reuse_address = True
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(Quiet, directory=str(ROOT)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return f'http://localhost:{port}/'


class Results:
    def __init__(self):
        self.rows = []
        self.section = ''

    def sec(self, name):
        self.section = name
        print(f'\n── {name}', flush=True)

    def check(self, name, ok, info=''):
        ok = bool(ok)
        self.rows.append((self.section, name, ok, str(info)[:300]))
        print(('  ✓ ' if ok else '  ✗ ') + name + (f'  [{str(info)[:160]}]' if info and not ok else ''), flush=True)
        return ok

    @property
    def failed(self):
        return [r for r in self.rows if not r[2]]

    def report(self, path):
        lines = ['# Littlespring QA report', '', time.strftime('%Y-%m-%d %H:%M'), '',
                 f'**{len(self.rows) - len(self.failed)} of {len(self.rows)} checks passed**', '']
        if self.failed:
            lines += ['## Failed', ''] + [f'- **{s}** · {n}: {i}' for s, n, _, i in self.failed] + ['']
        lines += ['## All checks', ''] + [f'- {"✓" if ok else "✗"} {s} · {n}' for s, n, ok, _ in self.rows]
        Path(path).write_text('\n'.join(lines))


def open_app(browser, kind='phone', base='http://localhost:8765/', seed=True, init=None):
    """A fresh app in a phone- or PC-sized browser. Returns (context, page, errors)."""
    ctx = browser.new_context(**(PHONE if kind == 'phone' else PC))
    pg = ctx.new_page()
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)[:300]))
    pg.on('dialog', lambda d: d.accept())
    pg.add_init_script("window.__vib=0;navigator.vibrate=()=>{__vib++;return true};sessionStorage.setItem('ls_splash','1');sessionStorage.setItem('ls_song','1')")
    # the small test browser crashes when asked about on-device speech (real Chrome doesn't), so it goes without here
    pg.add_init_script("try{delete webkitSpeechRecognition.available}catch(e){}")
    if init:
        pg.add_init_script(init)
    pg.goto(base)
    pg.evaluate('localStorage.clear()')
    pg.reload()
    pg.wait_for_timeout(1200)
    try:
        pg.wait_for_function("typeof recipesFull==='undefined'||recipesFull", timeout=15000)
    except Exception:
        pass
    pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove();st.settings.welcomed=true;st.settings.noHelper=1;st.settings.gsHide=1;st.settings.coach={train:'off',eat:'off',mind:'off',self:'off',hub:'off'};save()")
    if seed:
        pg.evaluate(SEED)
    clean(pg)
    return ctx, pg, errs


def clean(pg):
    """Remove celebrations and pop-ups that a test didn't ask for.
    Home opens the level-up screen 0.4 s after it draws, so also mark the current level as already celebrated: otherwise
    it can appear just after this and cover the button a test taps next."""
    pg.evaluate("try{const l=progress().level;if(l>(+st.settings.growLv||0))st.settings.growLv=l}catch(e){}")
    pg.evaluate("""document.querySelectorAll('.bcel,.lvup,#recap,#plates').forEach(e=>e.remove());['qa','modal','uxsearch','uxkeys','uxpick','scan'].forEach(id=>{const o=document.getElementById(id);if(o)o.hidden=true});document.body.classList.remove('qaopen');try{gsClear()}catch(e){}""")


def show(pg, js, wait=350):
    pg.evaluate(f'(()=>{{{js};render();scrollTo(0,0)}})()')
    pg.wait_for_timeout(wait)
    clean(pg)


LAYOUT = """()=>{const out=[];const vis=e=>{const r=e.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(e).visibility!=='hidden'};
 document.querySelectorAll('#view *').forEach(e=>{if(!vis(e)||e.children.length)return;const cs=getComputedStyle(e);
  if(cs.overflow==='visible'&&cs.whiteSpace!=='nowrap'&&e.scrollWidth>e.clientWidth+3&&e.clientWidth>0&&(e.textContent||'').trim())out.push('text spills out: '+(e.textContent||'').trim().slice(0,40))});
 if(document.documentElement.scrollWidth>innerWidth+1)out.push('page scrolls sideways ('+document.documentElement.scrollWidth+'px)');return out}"""
