"""Feature checks on a phone and a PC, plus one check for every bug that was fixed (so it can't quietly come back).
To add a check: write a few lines in the right section with R.check('what should be true', condition)."""
import json
from lib import OUT, open_app, show, clean

SWIPE = """(sel,dx,dy)=>{const el=typeof sel==='string'?document.querySelector(sel):sel;const r=el.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+Math.min(r.height/2,20);const mk=(cx,cy)=>new Touch({identifier:1,target:el,clientX:cx,clientY:cy});
 el.dispatchEvent(new TouchEvent('touchstart',{bubbles:true,touches:[mk(x,y)]}));for(let i=1;i<=6;i++)el.dispatchEvent(new TouchEvent('touchmove',{bubbles:true,touches:[mk(x+dx*i/6,y+dy*i/6)]}));el.dispatchEvent(new TouchEvent('touchend',{bubbles:true,touches:[]}))}"""
DRAG = """([a,b])=>{const dt=new DataTransfer();a.dispatchEvent(new DragEvent('dragstart',{bubbles:true,dataTransfer:dt}));b.dispatchEvent(new DragEvent('dragover',{bubbles:true,cancelable:true,dataTransfer:dt}));b.dispatchEvent(new DragEvent('drop',{bubbles:true,cancelable:true,dataTransfer:dt}));a.dispatchEvent(new DragEvent('dragend',{bubbles:true}))}"""
VOICE = [('scrambled eggs', ['scrambled']), ('two eggs a banana and black coffee', ['egg', 'banana', 'coffee']),
         ('eggs toast coffee', ['egg', 'toast', 'coffee']), ('chicken and rice', ['chicken breast', 'white rice']), ('half a sandwich', ['sandwich']), ('two pupusas', ['pupusa']), ('chicken biryani', ['biryani'])]


def phone(R, browser, base, quick=False):
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = lambda js: pg.evaluate(js)

    R.sec('Food and voice (phone)')
    ev('loadBigFoods()'); pg.wait_for_timeout(2500)
    for said, want in VOICE:
        got = ev(f"parseSpokenFood({json.dumps(said)}).map(i=>i.m?i.m.n.toLowerCase():'?')")
        R.check(f'“{said}” → {", ".join(want)}', len(got) == len(want) and all(w in g for w, g in zip(want, got)), got)
    show(pg, "go('food')"); ev("document.querySelectorAll('details.mlgrp').forEach(d=>d.open=true)")
    ids = ev("[...document.querySelectorAll('#view .mchk')].slice(0,2).map(c=>c.value)")
    for i in ids: pg.locator(f'#view .mchk[value="{i}"]').check()
    pg.select_option('#fselto', 'dinner'); pg.wait_for_timeout(300)
    R.check('tick several foods and move them to another meal', all(ev(f"st.food.find(f=>f.id==='{i}').ml") == 'dinner' for i in ids))
    ev("document.querySelectorAll('details.mlgrp').forEach(d=>d.open=true)")
    for i in ids: pg.locator(f'#view .mchk[value="{i}"]').check()
    y = ev("(()=>{const x=new Date(today()+'T12:00');x.setDate(x.getDate()-1);return iso(x)})()")
    pg.select_option('#fselto', 'day:' + y); pg.wait_for_timeout(300)
    R.check('tick foods and move them to another day', all(ev(f"st.food.find(f=>f.id==='{i}').d") == y for i in ids) and ev("st.food.find(f=>f.id===" + repr(ids[0]) + ").ml") == 'dinner')
    ev(f"st.food.forEach(f=>{{if({ids!r}.includes(f.id))f.d=today()}});save();render()")

    R.sec('Meal planner (phone)')
    r = ev("(()=>{st.settings.kcalT=2680;st.settings.protT=220;st.settings.planFor=['cal','pro'];st.settings.fillMeals=['b','l','d','s'];st.mealPlan={};mealWeek=wkStart(today());autoFillB();const D=weekDays(mealWeek).filter(d=>d>=today()).map(d=>dayTotals(d));return D.map(t=>[t.k,t.p])})()")
    R.check('plans reach the protein goal (≥ 200 of 220 g)', all(p >= 200 for k, p in r), r)
    R.check('plans stay near the calorie goal (± 150 kcal)', all(abs(k - 2680) <= 150 for k, p in r), r)

    R.sec('Guide, help and Dewey (phone)')
    miss = ev("""(()=>{const out=[];GSTEPS.filter(s=>s.p&&(!s.native||NATIVE)).forEach(s=>{gsShow(s.p)});return out})()""")
    pg.wait_for_timeout(300)
    bad = []
    for si in range(ev('HELP.length')):
        for i in range(ev(f'HELP[{si}][1].length')):
            e = ev(f'HELP[{si}][1][{i}]')
            if len(e) > 3 and e[3]: continue
            if not e[2].get('sel'): continue
            ev(f'gsShow(HELP[{si}][1][{i}][2])'); pg.wait_for_timeout(450)
            if not ev("!!document.querySelector('.gs-hl')"): bad.append(e[0])
    R.check('every Help “Show me” points at something', not bad, bad)
    clean(pg)
    R.check('tip of the day exists', ev('!!deweyTip().t'))
    show(pg, "go('home');st.settings.tipDone=null")
    ev("qaOpen('menu')"); pg.wait_for_timeout(200)
    R.check('tapping the helper opens quick add + help', ev("!!document.querySelector('#qabox .sph-grid')"))
    ev('qaClose()')

    R.sec('Looks right (phone)')
    show(pg, "go('home')")
    r = ev("(()=>{const r=document.querySelector('.brand img').getBoundingClientRect();return [r.width,r.height]})()")
    R.check('the logo in the header is square, not squished', abs(r[0] - r[1]) < 1, r)
    r = ev("(()=>{const s=document.getElementById('sync');const R=document.createRange();R.selectNodeContents(s);const L=[...R.getClientRects()].map(x=>Math.round(x.width));return L})()")
    R.check('the header tagline wraps into even lines (no single word left alone)', len(r) < 2 or min(r) > max(r) * 0.45, r)
    r = ev("[...document.querySelectorAll('.hero-layers i,.gsc i')].filter(e=>getComputedStyle(e).animationName==='drift').map(e=>{const r=e.getBoundingClientRect(),p=e.parentElement.getBoundingClientRect();return Math.min(p.left-r.left,r.right-p.right)})")
    R.check('drifting hills are wide enough that no gap shows at the edges', r and min(r) >= 18, r)

    R.sec('Garden: tap to see what things are (phone)')
    ev("(()=>{GD().bonus=900;const g=gstate();['koi','bench'].forEach(id=>{if(!g.own.includes(id))g.own.push(id);g.spot[GD2(id)[1]]=id});save()})()")
    FIND = """(sel)=>{const el=document.querySelector(sel);if(!el)return null;el.scrollIntoView({block:'center',inline:'center'});const img=el.tagName==='IMG'?el:el.querySelector('img'),r=img.getBoundingClientRect();
      for(let fy=.5;fy<.95;fy+=.1)for(let fx=.3;fx<.75;fx+=.1){const x=r.left+r.width*fx,y=r.top+r.height*fy;if(x>0&&x<innerWidth&&y>60&&y<innerHeight-100&&gPick(el.closest('.gpanel'),x,y)===el)return [x,y]}return null}"""
    show(pg, "go('garden')"); pg.wait_for_timeout(1500)
    pt = pg.evaluate(FIND, 'img.gl[src*="deco-koi"]')
    if pt: pg.mouse.click(*pt); pg.wait_for_timeout(300)
    R.check('tap a decoration: Dewey’s card says what it is and how you got it', pt and 'Koi' in ev("(document.getElementById('gcard')||{}).textContent||''") and 'shop' in ev("document.getElementById('gcard').textContent"), [pt, ev("(document.getElementById('gtip')||{}).textContent")])
    pg.locator('#gcard [data-act=gspot][data-id=""]').click(); pg.wait_for_timeout(300)
    R.check('“Put away” on the card takes the decoration out of the garden', not ev("gstate().spot.pond") and ev("gstate().own.includes('koi')"))
    ev("gstate().spot.pond='koi';save();render()"); pg.wait_for_timeout(2500)
    pt = pg.evaluate(FIND, '.gdewey')
    if pt: pg.mouse.click(*pt); pg.wait_for_timeout(300)
    R.check('tap Dewey in the garden: he reacts and says something', pt and 'Dewey' in ev("(document.getElementById('gcard')||{}).textContent||''") and 'buddy-read' not in ev("document.querySelector('.gdewey').src"), pt)
    show(pg, "go('garden');gArea='yard';render()"); pg.wait_for_timeout(1200)
    pt = pg.evaluate(FIND, 'img.gl[src*="yard-mat"]')
    if pt: pg.mouse.click(*pt); pg.wait_for_timeout(300)
    R.check('tap something in an area: it says what earned it', pt and 'workout' in ev("(document.getElementById('gcard')||{}).textContent||''"), [pt, ev("(document.getElementById('gtip')||{}).textContent")])
    ev("gArea='main'")
    show(pg, "go('garden')"); pg.wait_for_timeout(1200)
    ev("document.querySelector('.gsprig2 .sprig-av').click()"); pg.wait_for_timeout(400)
    R.check('tap Sprig in the garden: he says something in a bubble', ev("(()=>{const q=document.querySelector('.gsprig2 .sprig-say.on');return !!(q&&q.textContent)})()"))
    R.check('no blue tap flash in the garden', ev("getComputedStyle(document.querySelector('.gpanel')).webkitTapHighlightColor") in ('rgba(0, 0, 0, 0)', 'transparent'), ev("getComputedStyle(document.querySelector('.gpanel')).webkitTapHighlightColor"))

    R.sec('Feedback (phone)')
    show(pg, "go('help')"); pg.wait_for_timeout(300)
    pg.click('#view [data-act=feedback]'); pg.wait_for_timeout(300)
    R.check('Help has a feedback button that opens the form', ev("!document.getElementById('fbsheet').hidden"))
    pg.fill('#fbmsg', 'The garden froze when I tapped the koi')
    t = ev("fbText()")
    R.check('feedback includes the message, app version and phone details (no health data)', 'koi' in t['body'] and ev('APP_VER') in t['body'] and 'Phone:' in t['body'] and 'kcal' not in t['body'], t['subject'])
    ev("FB_TO='test@example.com';fbOpen()"); pg.wait_for_timeout(200)
    R.check('with an address set, it offers to write the email', pg.locator('#fbsheet [data-fb=send]').count() == 1)
    ev("FB_TO='';backInside()")
    R.check('Back closes the feedback form', ev("document.getElementById('fbsheet').hidden"))

    R.sec('Spanish (phone)')
    show(pg, "go('me')"); pg.wait_for_timeout(300)
    R.check('Settings has a language picker', pg.locator('#langsel').count() == 1)
    pg.select_option('#langsel', 'es'); pg.wait_for_timeout(1500)
    r = ev("[document.querySelector('nav.tabs').textContent.includes('Inicio'),document.documentElement.lang,speechLang(),new Date(2026,11,5).toLocaleDateString(undefined,{weekday:'long'}),sayT('Rest 60 seconds')]")
    R.check('in Spanish: tabs, dates, voice and spoken cues all switch', r[0] and r[1] == 'es-419' and r[2] == 'es-419' and r[3] == 'sábado' and r[4] == 'Descansa 60 segundos', r)
    r = ev("natPlan().slice(0,3).map(n=>n.title)")
    pg.wait_for_function("typeof FOODL!=='undefined'&&!!FOODL", timeout=8000)
    ev("loadBigFoods()"); pg.wait_for_function("window.THRIVE_FOODS3&&FOODS.length>9000", timeout=15000)
    r = ev("""(()=>{const say=s=>parseSpokenFood(s).filter(i=>i.m).map(i=>i.m.n+'×'+i.q);return {
      a:say('dos huevos revueltos, un plátano y un café'),b:say('tres tacos al pastor y una coca'),c:say('una taza de arroz integral'),d:say('dos pupusas de queso'),
      name:foodName('Bananas, raw'),unit:fU('2 large'),s:(()=>{const d=document.createElement('div');d.innerHTML=foodResults('frijoles negros');return d.textContent})()}})()""")
    R.check('Spanish voice logging finds the foods you say', r['a'] == ['Egg, whole, cooked, scrambled×2', 'Banana×1', 'Coffee (black)×1'] and r['b'] == ['Al pastor-style pork tacos×3', 'Soft drink, cola×1']
            and r['c'][0].startswith('Brown rice') and r['d'][0].startswith('Pupusa, cheese'), r)
    r2 = ev("(()=>{const R=recipeById('veggie-egg-scramble');return [ingTxt(R.ing[2],1),t(R.steps[0]),ingTxt({q:2,u:'',n:'banana'},1)]})()")
    R.check('recipe ingredients and steps read in Spanish', r2 == ['1 taza de espinaca baby', 'Corta el pimiento en cubitos y suavízalo en el aceite a fuego medio, 2 a 3 minutos.', '2 plátanos'], r2)
    R.check('food names, amounts and search work in Spanish', r['name'] == 'Plátanos, crudos' and r['unit'] == '2 grandes' and 'Black beans' in r['s'], r)
    pg.select_option('#langsel', 'en'); pg.wait_for_timeout(2500); clean(pg)
    R.check('back to English after switching back', ev("document.querySelector('nav.tabs').textContent.includes('Home')"))

    R.sec('Sounds mixer (phone)')
    show(pg, "mindMode='sounds';go('mind')", 600)
    R.check('Mind has a Sleep sounds page with every sound, a best-for-sleep group and the ready-made mixes', ev("new Set([...document.querySelectorAll('.scchip')].map(b=>b.dataset.id)).size") == 61 and ev("document.querySelectorAll('.scchip').length") > 61 and ev("document.querySelectorAll('[data-act=scpreset]').length") >= 10)
    pg.click('[data-act=scpreset][data-i="0"]'); pg.wait_for_timeout(1500)
    pg.click('.scchip[data-id=pink]'); pg.wait_for_timeout(300)
    pg.select_option('#sctm','30'); pg.wait_for_timeout(1200)
    r = ev("[SX.run,Object.keys(SX.on).sort(),document.getElementById('sctime').textContent]")
    R.check('a mix plays, sounds can be added to it, and the sleep timer counts down', r[0] and r[1] == ['frogs', 'pink', 'raintent', 'thunder'] and (r[2].startswith('Stops in 29:') or r[2].startswith('Stops in 30:')), r)
    r = ev("Promise.all(SCAPES.filter(s=>s[3]!=='gen').map(s=>fetch('snd/scape/'+s[0]+'.mp3',{method:'HEAD'}).then(x=>x.ok?0:s[0]))).then(a=>a.filter(Boolean))")
    R.check('every recorded sound file is there', r == [], r)
    pg.click('[data-act=scplay]'); pg.wait_for_timeout(300)
    R.check('Stop stops it', not ev("SX.run"))
    ev("scStop()")

    R.sec('Meditation sounds (phone)')
    ev("scLoad({white:.6},'');")
    pg.wait_for_timeout(600)
    show(pg, "mindMode='med';go('mind')", 700)
    R.check('Meditate has its own sound mixer with bowls and ready-made mixes', ev("document.querySelectorAll('.mmchip').length") >= 20 and ev("document.querySelectorAll('[data-act=mmpre]').length") >= 5)
    pg.click('[data-act=mmpre][data-i="0"]'); pg.wait_for_timeout(1500)
    r = ev("[SX.run,mmAlive(),Object.keys(MD.mm.on).sort(),Object.keys(st.settings.mix)]")
    R.check('previewing a meditation mix stops the sleep sounds and plays only the meditation sounds', (not r[0]) and r[1] and r[2] == ['bowlcrystal', 'bowlsing', 'chimes'] and r[3] == ['white'], r)
    pg.click('.mmchip[data-id=mstream]'); pg.wait_for_timeout(500)
    r = ev("[Object.keys(MD.mm.on).sort(),Object.keys(st.settings.medMix).sort(),document.querySelectorAll('.mmv').length]")
    R.check('sounds can be added to the meditation mix while it plays, each with a volume', r == [['bowlcrystal', 'bowlsing', 'chimes', 'mstream'], ['bowlcrystal', 'bowlsing', 'chimes', 'mstream'], 4], r)
    pg.click('.mmchip[data-id=chimes]'); pg.wait_for_timeout(500)
    R.check('and taken out again', 'chimes' not in ev("Object.keys(MD.mm.on)") and ev("Object.keys(st.settings.mix)") == ['white'])
    ev("prevStop();st.settings.mix={};save()")

    R.sec('Debug mode (phone)')
    show(pg, "meSecOpen.about=true;go('me')", 600)
    for i in range(7): pg.click('[data-act=dbgtap]'); pg.wait_for_timeout(60)
    pg.wait_for_timeout(400)
    R.check('tapping the version 7 times turns on debug mode and shows the bug button', ev("DBG.on&&localStorage.getItem('ls_debug')==='1'&&!!document.getElementById('dbgbtn')"))
    pg.click('#dbgbtn'); pg.wait_for_timeout(800)
    r = ev("[...document.querySelectorAll('#dbgsheet .dbgt th')].map(x=>x.textContent)")
    R.check('the panel shows phone and app details', 'App version' in r and 'Running as' in r and 'Offline copy' in r, r)
    ev("dbgAdd('error','QA pretend error');history.replaceState(null,'','#me')"); pg.wait_for_timeout(400)
    R.check('errors show a red count on the bug button', ev("document.querySelector('#dbgbtn .dbgn')?.textContent") == '1')
    pg.click('[data-dbt=log]'); pg.wait_for_timeout(500)
    R.check('the log lists the error and page changes', ev("[...document.querySelectorAll('.dbgl.error pre')].some(x=>x.textContent.includes('QA pretend error'))") and not ev("document.querySelector('#dbgbtn .dbgn')"))
    r = ev("dbgReport()")
    R.check('the debug report has the details and the log', 'App version: ' in r and 'QA pretend error' in r, r[:200])
    pg.click('[data-dbt=tools]'); pg.wait_for_timeout(400)
    R.check('the tools are there', ev("document.querySelectorAll('#dbgsheet [data-dbg]').length") >= 9 and ev("!!document.getElementById('dbgios')"))
    pg.select_option('#dbgios', 'home'); pg.wait_for_timeout(2500); clean(pg)
    R.check('“Pretend to be an iPhone” shows the iPhone version after reloading', ev("IOS&&IOS_HOME&&DBG.on"))
    ev("localStorage.removeItem('ls_fakeios')"); pg.reload(); pg.wait_for_timeout(2500); clean(pg)
    ev("dbgOpen('tools')"); pg.wait_for_timeout(300); pg.click('[data-dbg=off]'); pg.wait_for_timeout(400)
    R.check('debug mode turns off again', not ev("DBG.on||!!document.getElementById('dbgbtn')||localStorage.getItem('ls_debug')"))

    R.sec('Vacation mode (phone)')
    show(pg, "meSecOpen.vac=true;go('me')"); pg.wait_for_timeout(300)
    nb = ev("(()=>{nfSet('water',true);nfSet('meals',true);return natPlan().length})()")
    pg.fill('#vacfrom', ev("today()")); pg.fill('#vacto', ev("(()=>{const x=new Date(today()+'T12:00');x.setDate(x.getDate()+6);return iso(x)})()"))
    pg.click('[data-act=vacsave]'); pg.wait_for_timeout(400)
    R.check('starting vacation shows the “Enjoy your break” screen first', ev("(()=>{const o=document.getElementById('vacov');return !!(o&&!o.hidden&&/Enjoy your break/.test(o.textContent))})()"))
    r = ev("natPlan()")
    R.check('no reminders while on vacation (just one “welcome back” the day you return)', nb > 1 and len(r) == 1 and r[0]['id'] == 990, [nb, len(r)])
    pg.click('#vacov [data-vac=skip]'); pg.wait_for_timeout(200)
    R.check('you can tap past it and use the app', ev("document.getElementById('vacov').hidden"))
    r = ev("""(()=>{const keep=st.logs,keepV=st.settings.vacs;st.logs={};const W=i=>{const x=new Date(wkStart(today())+'T12:00');x.setDate(x.getDate()-7*i+1);return iso(x)};
      [5,4,3,1,0].forEach(i=>{const d=W(i);st.logs[d]=[{id:'v'+i,t:Date.parse(d),date:d,ex:[]}]});const a=streakInfo().n;
      st.settings.vacs=[{from:W(2),to:(()=>{const x=new Date(W(2)+'T12:00');x.setDate(x.getDate()+5);return iso(x)})()}];const b=streakInfo().n;st.logs=keep;st.settings.vacs=keepV;return [a,b]})()""")
    R.check('a week away on vacation pauses the workout streak instead of breaking it', r[1] > r[0], r)
    show(pg, "meSecOpen.vac=true;go('me')"); pg.wait_for_timeout(300); pg.click('[data-act=vacoff]'); pg.wait_for_timeout(300)
    R.check('“I’m back” ends vacation and reminders come back', not ev("vacNow()") and ev("natPlan().length") == nb)

    R.sec('Sleeping time (phone)')
    r = ev("""(()=>{const R={};const D=Date;const at=(h,m)=>{const t=new D();t.setHours(h,m,0,0);return t.getTime()};const real=D.now;
      const test=(h,m,bed)=>{st.settings.bedT=bed;const T=at(h,m);window.Date=class extends D{constructor(...a){super(...(a.length?a:[T]))}static now(){return T}};const v=lsNight();window.Date=D;return v};
      R.a=test(1,0,'23:00');R.b=test(12,0,'23:00');R.c=test(22,0,'21:30');R.d=test(7,0,'21:30');R.e=test(23,30,'23:00');delete st.settings.bedT;return R})()""")
    R.check('sleeping time follows your bedtime until 6 AM', r == {'a': True, 'b': False, 'c': True, 'd': False, 'e': True}, r)
    ev("window.__night=lsNight;lsNight=()=>true"); ev("helperEl();helperPose()"); pg.wait_for_timeout(100); h = ev("document.querySelector('#sprighelper .sh-sprig img').src.split('/').pop()")
    show(pg, "go('garden')"); pg.wait_for_timeout(1800)
    r = ev("[" + repr(h) + ",(document.querySelector('.gdewey')||{}).src,(document.querySelector('.gsprig2 .s-idle')||{}).src]")
    ev("document.querySelector('.gsprig2 .sprig-av').click()"); pg.wait_for_timeout(300)
    zz = ev("(document.querySelector('.gsprig2 .s-act')||{}).src||''")
    ev("lsNight=__night")
    R.check('tap sleeping Sprig: he mumbles in his sleep instead of cheering', 'anim-sleeptalk' in zz, zz)
    R.check('at night Dewey sleeps (helper and garden) and Sprig sleeps in the garden', 'buddy-sleep' in r[0] and 'buddy-sleep' in (r[1] or '') and 'anim-sleepnight' in (r[2] or ''), r)

    R.sec('Notifications (phone)')
    r = ev("""(()=>{['water','meals','bed','mood','weigh'].forEach(k=>nfSet(k,true));st.settings.deskOn=true;st.settings.brkEvery=15;save();const L=natPlan(),ids=L.map(n=>n.id);return {n:L.length,dupes:ids.length-new Set(ids).size,move:L.filter(n=>n.id>=1000&&n.id<1500).length}})()""")
    R.check('reminder ids never clash', r['dupes'] == 0, r)
    R.check('move breaks every 15 min on weekdays', r['move'] >= 150, r)
    R.check('stays under Android’s alarm limit', r['n'] <= 400, r)

    R.sec('Easier to use (phone)')
    show(pg, "go('food')"); ev('scrollTo(0,700)'); pg.wait_for_timeout(250)
    pg.click('nav.tabs a[data-t=home]'); pg.wait_for_timeout(350); pg.click('nav.tabs a[data-t=eat]'); pg.wait_for_timeout(500)
    R.check('each page remembers where you scrolled', abs(ev('scrollY') - 700) < 60, ev('scrollY'))
    ev("addFood({id:'qa1',d:today(),n:'Banana',k:105,p:1,ml:'snack'});save();render()"); pg.wait_for_timeout(300)
    R.check('a food you just added gets highlighted', ev("!!document.querySelector('.uxnew')"))
    show(pg, "go('food')"); ev("document.querySelectorAll('details.mlgrp').forEach(d=>d.open=true)")
    n0 = ev('st.food.length'); ev(f"({SWIPE})('.frow .fname',-170,0)"); pg.wait_for_timeout(600)
    R.check('swipe a food left to delete it (with Undo)', ev('st.food.length') == n0 - 1 and ev("!document.getElementById('undo').hidden"))
    show(pg, "go('food')"); ev(f"({SWIPE})('#view .wrap h1',-220,4)"); pg.wait_for_timeout(600)
    R.check('swipe left moves to the next sub-tab', ev('tab') == 'meals', ev('tab'))
    show(pg, "bodyMode='weight';go('body')")
    R.check('weight box has + and − buttons', pg.locator('#wf .uxstp button').count() == 2)
    show(pg, "go('food')"); ev("document.querySelectorAll('details.mlgrp').forEach(d=>d.open=true)")
    s = pg.locator('#view select.mlsel').first; s.scroll_into_view_if_needed(); s.tap(); pg.wait_for_timeout(300)
    R.check('choices open from the bottom of the screen', ev("!document.getElementById('uxpick').hidden"))
    ev("document.getElementById('uxpick').hidden=true"); v0 = s.input_value()
    # the finger that opens the sheet lifts over an option: that lift must not pick it
    s.evaluate("e=>{e.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true,pointerType:'touch'}));document.querySelector('#uxpick .uxopt:not([aria-pressed=true])').dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,detail:1}))}")
    pg.wait_for_timeout(200)
    R.check('opening a choice list doesn’t pick an option by itself', ev("!document.getElementById('uxpick').hidden") and s.input_value() == v0, s.input_value())
    pg.wait_for_timeout(200); o = pg.locator('#uxpick .uxopt:not([aria-pressed=true])').first; want = o.inner_text().strip(); o.tap(); pg.wait_for_timeout(300)
    R.check('a second tap picks the option', ev("document.getElementById('uxpick').hidden") and s.evaluate('e=>e.options[e.selectedIndex].text') == want, want)
    R.check('small vibrations happen', ev('__vib') > 0)
    pg.click('#uxsbtn'); pg.fill('#uxq', 'squat'); pg.wait_for_timeout(250)
    R.check('search finds exercises', pg.locator('.uxr').count() > 0)
    pg.fill('#uxq', 'sync'); pg.wait_for_timeout(200)
    R.check('search finds settings and help', pg.locator('.uxr').count() > 0)
    pg.fill('#uxq', 'chicken'); pg.wait_for_timeout(200); n_all = pg.locator('.uxr').count()
    pg.click('#uxsearch .uxfil summary'); pg.click('#uxsearch [data-uxf=food]'); pg.wait_for_timeout(200)
    R.check('search filters (folded away) narrow results to one kind', n_all > 0 and pg.locator('.uxr').count() > 0 and ev("[...document.querySelectorAll('.uxr .emo')].every(i=>/salad/.test(i.src))"), n_all)
    pg.click('#uxsearch [data-uxf=all]')
    R.check('no voice-typing button pops up in search', ev("(()=>{const m=document.getElementById('micfab');return !m||m.hidden})()"))
    ev('backInside()')
    R.check('Back closes search', ev("document.getElementById('uxsearch').hidden"))
    show(pg, "go('workout')"); pg.click('[data-act=start]'); pg.wait_for_timeout(400)
    if pg.locator('[data-act=wuskip]').count(): pg.click('[data-act=wuskip]'); pg.wait_for_timeout(300)
    pg.click('[data-act=wmode][data-m=list]'); pg.wait_for_timeout(300)
    pg.locator('#view [data-act=done]').first.click(); pg.wait_for_timeout(300)
    R.check('workout: the next set is shown after you finish one', ev("!!document.querySelector('.uxnext')"))
    ev("draft=null;lsSet(LSD,null)")

    R.sec('Fixed bugs stay fixed (phone)')
    r = ev("""(()=>{const y=addD(today(),-1);st.food=st.food.filter(f=>!(f.d===today()&&f.ml==='lunch'));st.food.push({id:'qy1',d:y,n:'QA Turkey wrap',k:420,p:30,ml:'lunch',t:Date.now()-864e5});save();foodDay=null;return 1})()""")
    show(pg, "go('food')", 500)
    has = ev("!!document.querySelector('[data-act=fqcopy][data-m=lunch]')")
    if has:
        pg.click('[data-act=fqcopy][data-m=lunch]'); pg.wait_for_timeout(300)
    R.check('copy yesterday’s lunch to today in one tap', has and ev("st.food.some(f=>f.d===today()&&f.n==='QA Turkey wrap'&&f.ml==='lunch')"))
    ev("st.food=st.food.filter(f=>f.n!=='QA Turkey wrap');save()")
    r = ev("""(()=>{nfSet('meals',true);const m=nf('meals');const h=new Date();const t=String(Math.min(23,h.getHours()+1)).padStart(2,'0')+':59';m.l=t;const keep=st.food.filter(f=>f.d===today()&&f.ml==='lunch');st.food=st.food.filter(f=>!(f.d===today()&&f.ml==='lunch'));
      const before=natPlan().filter(x=>x.id&&x.title.includes('lunch')&&new Date(x.schedule.at).toDateString()===new Date().toDateString()).length;
      st.food.push({id:'qal',d:today(),n:'QA salad',k:200,p:5,ml:'lunch',t:Date.now()});const after=natPlan().filter(x=>x.title.includes('lunch')&&x.schedule.at&&new Date(x.schedule.at).toDateString()===new Date().toDateString()).length;
      st.food=st.food.filter(f=>f.id!=='qal').concat(keep);nfSet('meals',false);save();return [before,after]})()""")
    R.check('smart reminders: today’s “log lunch?” is skipped once lunch is logged', (r[0] == 1 and r[1] == 0) or ev("new Date().getHours()>=23"), r)
    r = ev("""(()=>{goals2().length=0;const g={id:'qg',type:'workouts',target:10,by:addD(today(),20),start:addD(today(),-10),startVal:0};goals2().push(g);const s=gStat(g);return [s.now>=0,typeof s.on==='boolean',s.left===20]})()""")
    show(pg, "hubMode='over';go('hub')", 500)
    R.check('goals with a date show progress, days left and whether you’re on track', r == [True, True, True] and ev("!!document.querySelector('.gcard .g2st')"), r)
    ev("goals2().length=0;save()")
    show(pg, "mealMode='plan';go('meals')", 500)
    R.check('fewer small tabs: Cook days opens from a chip on Meal plan', ev("![...document.querySelectorAll('#subnav [data-act=sub]')].some(b=>b.textContent.trim()==='Cook days')&&!!document.querySelector('.famrow [data-id=\"meals|cook\"]')"))
    pg.click('.famrow [data-id="meals|cook"]'); pg.wait_for_timeout(300)
    R.check('…and the Meal plan tab stays lit while you’re there', ev("mealMode==='cook'&&[...document.querySelectorAll('#subnav [aria-pressed=true]')].some(b=>b.textContent.trim()==='Meal plan')"))
    show(pg, "go('me')", 500)
    pg.fill('#setq', 'backup'); pg.wait_for_timeout(200)
    R.check('search settings: only matching sections show, opened', ev("(()=>{const D=[...document.querySelectorAll('details.mesec')];return D.some(d=>!d.hidden&&d.open)&&D.some(d=>d.hidden)})()"))
    pg.fill('#setq', 'counting voice'); pg.wait_for_timeout(200)
    R.check('search settings also points to settings elsewhere in the app', ev("!!document.querySelector('#setelse .setgo')"))
    pg.fill('#setq', ''); pg.wait_for_timeout(100); ev("setQ=''")
    ev("st.water[today()]=0;save()")
    show(pg, "go('home')", 500)
    R.check('Home has one Today checklist with what’s left (like water)', ev("!!document.querySelector('.todaycard [data-act=tdwater]')"))
    pg.click('.todaycard [data-act=tdwater]'); pg.wait_for_timeout(200)
    R.check('…and +1 water works from it', ev("waterOn()===1"))
    r = ev("""(()=>{nfSet('mood',true);nf('mood').t='20:00';const mon=(()=>{const d=new Date();d.setHours(12,0,0,0);while(d.getDay()!==1)d.setDate(d.getDate()+1);return iso(d)})();
      rpSet('mood',{f:'week',n:2,days:[1],start:mon});const A=natPlan().filter(x=>x.key==='mood').map(x=>new Date(x.schedule.at));
      const ok=A.length>=2&&A.every(d=>d.getDay()===1&&d.getHours()===20)&&Math.round((A[1]-A[0])/864e5)===14;
      rpSet('mood',{f:'month',n:1,dom:'last',start:today()});const B=natPlan().filter(x=>x.key==='mood').map(x=>new Date(x.schedule.at));const okm=B.length>=1&&B.every(d=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+1).getDate()===1);
      rpSet('mood',{f:'month',n:1,mode:'nth',nth:2,wd:2,start:today()});const C=natPlan().filter(x=>x.key==='mood').map(x=>new Date(x.schedule.at));const okn=C.length>=1&&C.every(d=>d.getDay()===2&&Math.ceil(d.getDate()/7)===2);
      rpSet('mood',{f:'day',n:3,start:today()});const D=natPlan().filter(x=>x.key==='mood').map(x=>new Date(x.schedule.at));const okd=D.length>=10&&D.slice(1).every((d,i)=>Math.round((d-D[i])/864e5)===3);
      rpSet('mood',{f:'week',n:2,days:[1],start:mon});const ics=remCalICS().ics;
      return [ok,okm,okn,okd,ics.includes('RRULE:FREQ=WEEKLY;INTERVAL=2;BYDAY=MO')]})()""")
    R.check('reminders repeat every 2 weeks, on the last day of the month, on the 2nd Tuesday, or every 3 days, and calendars get the repeat', r == [True, True, True, True, True], r)
    show(pg, "meSecOpen.rem=true;go('me')", 500)
    R.check('each reminder that’s on has a 🔁 repeat chip saying how often', 'Every other week' in (ev("(document.querySelector('.rpchip[data-k=mood]')||{}).textContent") or ''), ev("(document.querySelector('.rpchip[data-k=mood]')||{}).textContent"))
    pg.click('.rpchip[data-k=mood]'); pg.wait_for_timeout(300)
    pg.click('#rpsheet [data-rpp="5"]'); pg.wait_for_timeout(150); pg.fill('#rpt', '21:15'); pg.dispatch_event('#rpt', 'change'); pg.click('#rpsheet [data-rp=save]'); pg.wait_for_timeout(300)
    R.check('the repeat sheet: pick “Every 3 weeks” and a time, and it saves', ev("(()=>{const r=rpGet('mood');return r.f==='week'&&r.n===3&&nf('mood').t==='21:15'})()"))
    ev("rpSet('mood',null);nfSet('mood',false);save();render()")
    r = ev("(()=>{const h=sprigAvatarHTML(100),s=sprigStage();return [s.key,h.includes('grow-')||h.includes('anim-idle-'+s.key)||s.key==='sprig']})()")
    R.check('Sprig on Home shows his growth stage for your level', r[1], r)
    show(pg, "go('food')", 500)
    R.check('pages are compact: no repeated title or second copy of the banner picture', ev("(()=>{const s=document.querySelector('#view .scene-art');return (!s||getComputedStyle(s).display==='none')&&document.querySelector('#view .wrap>h1').classList.contains('dupttl')})()"))
    ev("window.__said=[];vSay=function(t){__said.push(String(t))}")
    ev("st.settings.medBr='box';st.settings.medLen=3;st.settings.medMix={};save();mindMode='med';go('mind')"); pg.wait_for_timeout(400)
    R.check('the counting voice switch is on the Meditate page', ev("!!document.getElementById('cvon')"))
    ev("medBegin()"); pg.wait_for_timeout(2600)
    said = ev("__said.slice()")
    R.check('breathing: the counting voice says each breath and counts', 'Breathe in' in said and 'two' in said, said[:6])
    ev("medEnd(false)"); pg.wait_for_timeout(200)
    ev("__said=[];yStart(YFLOWS()[0])"); pg.wait_for_timeout(900)
    said = ev("__said.slice()")
    R.check('yoga: the counting voice says each pose', len(said) > 0 and str(ev("YG.steps[0].n")) in said[0], said[:3])
    ev("YG.end=Date.now()+4200"); pg.wait_for_timeout(1500)
    R.check('yoga: it counts down the last seconds of a pose', any(w in ev("__said") for w in ['four', 'three']), ev("__said.slice(-4)"))
    ev("yStop();YG=null;render()")
    r = ev("(()=>{st.settings.mix={rain:.6};SX.run=true;const a=mpWhat();SX.run=false;return a})()")
    R.check('the media player shows what’s playing', bool(r) and r['title'] == 'Sleep sounds' and r['playing'], r)
    ev("st.settings.mix={};save()")
    ev("st.sleep.push({id:'qasl',d:today(),bed:'23:30',wake:'06:45',h:7.3,src:'phone'});save()")
    show(pg, "bodyMode='sleep';go('body')", 500)
    R.check('a night the phone logged asks for your energy and interruptions', ev("!!document.querySelector('.slrate [data-act=slen]')&&!!document.querySelector('.slrate [data-act=slint]')"))
    pg.click('.slrate [data-act=slen][data-v="4"]'); pg.click('.slrate [data-act=slwk][data-v="2"]'); pg.click('.slrate [data-act=slint][data-k=snore]'); pg.click('.slrate [data-act=slsave]'); pg.wait_for_timeout(300)
    r = ev("(()=>{const x=st.sleep.find(y=>y.id==='qasl');return [x.q,x.wk,x.int,sleepQ(x)]})()")
    R.check('energy, wake-ups and interruptions are saved with a sleep quality score', r[0] == 4 and r[1] == 2 and r[2] == ['snore'] and 0 < r[3] < 100, r)
    ev("st.sleep=st.sleep.filter(x=>x.id!=='qasl');save()")
    show(pg, "hubMode='stats';stP='month';stExp=(METRICS().find(m=>BARK.has(m[0])&&stRange('month',0).days.some(d=>m[5](d)!=null))||METRICS().find(m=>stRange('month',0).days.some(d=>m[5](d)!=null))||[])[0];go('hub')", 900)
    has = ev("!!document.querySelector('#stchart [data-ci]')")
    if has:
        pg.locator('#stchart [data-ci]').last.click(force=True); pg.wait_for_timeout(300)
    R.check('tap a bar on a chart to see that day’s number, and the bottom axis is labeled', has and ev("!!document.querySelector('.chtip:not([hidden]) b')") and ev("(document.querySelector('.chaxis')||{}).textContent||''") in ('Day of the month', 'Date', 'Month', 'Date (month and day)'), [has, ev("(document.querySelector('.chtip')||{}).textContent"), ev("(document.querySelector('.chaxis')||{}).textContent")])
    r = ev("""(()=>{mealWeek=wkStart(today());const d=today(),r1=(()=>{st.mealPlan={};autoFill();return JSON.stringify(st.mealPlan[d])})();st.settings.planSeed=(+st.settings.planSeed||0)+1;st.mealPlan={};autoFill();const r2=JSON.stringify(st.mealPlan[d]);return [r1!=='undefined',r1!==r2||'same']})()""")
    R.check('Re-plan gives a different plan each time', r == [True, True], r)
    show(pg, "mealMode='plan';go('meals')", 500)
    sw = pg.locator('[data-act=mswap]')
    if sw.count():
        d, s_ = sw.first.get_attribute('data-d'), sw.first.get_attribute('data-s')
        before = ev(f"(st.mealPlan['{d}']||{{}})['{s_}'].r"); sw.first.click(); pg.wait_for_timeout(300)
        after = ev(f"((st.mealPlan['{d}']||{{}})['{s_}']||{{}}).r")
    R.check('↻ swaps one meal for a different recipe', sw.count() > 0 and after and after != before, [sw.count()])
    show(pg, "meSecOpen.rem=true;go('me')", 500)
    pg.fill('#crn', 'Take vitamins'); pg.fill('#crt', '08:15'); pg.click('[data-act=crday][data-v="2"]'); pg.click('#crf button.pri'); pg.wait_for_timeout(300)
    r = ev("[custRem().some(r=>r.n==='Take vitamins'&&r.t==='08:15'&&r.days.includes(2)),natPlan().some(x=>x.title.includes('Take vitamins')&&x.schedule.on.weekday===2&&x.schedule.on.hour===8)]")
    R.check('add your own reminder with a time and days; it’s scheduled', r == [True, True], r)
    ics = ev("remCalICS().ics")
    R.check('reminders can be added to your calendar (a calendar file with times, repeats and alerts)', 'BEGIN:VCALENDAR' in ics and 'Take vitamins' in ics and 'RRULE:FREQ=WEEKLY;BYDAY=MO' in ics and 'BEGIN:VALARM' in ics)
    ev("st.settings.custRem=[];save()")
    r = ev("""(async()=>{st.settings.badgeLog=(st.settings.badgeLog||[]).map(e=>({...e,d:today()}));await rewardsRebuild(true);
      const L=st.settings.badgeLog,fd=[...new Set(st.food.map(f=>f.d))].sort(),e7=L.find(e=>e.id==='food7'||e.id==='fd7');
      return [L.length>3,L.some(e=>e.d<today()),e7?e7.d===fd[6]:'no food7',Object.keys((GD().at||{}).area||{}).length>0]})()""")
    R.check('badges and garden areas get the real day they were earned, worked out from your history', r == [True, True, True, True], r)
    r = ev("""(async()=>{const keep=JSON.parse(JSON.stringify(st));st.settings.badgeLog=[];st.settings.badgesGot=[];if(st.garden)st.garden.at={area:{},piece:{},own:{}};
      const a0=ask;ask=()=>Promise.resolve(true);try{await restore(keep)}finally{ask=a0}await new Promise(r=>setTimeout(r,200));while(rwRunning)await new Promise(r=>setTimeout(r,100));
      return [st.settings.badgeLog.length>3,st.settings.badgeLog.some(e=>e.d<today()),Object.keys((GD().at||{}).area||{}).length>0]})()""")
    R.check('restoring a backup gives back every reward with its original date', r == [True, True, True], r)
    r = ev("""(async()=>{await picSet('QA lift','data:image/jpeg;base64,'+btoa('qa-pic'));const db=await phDB();await new Promise(res=>{const tx=db.transaction('p','readwrite');tx.objectStore('p').put({id:'qaph',d:today(),t:Date.now(),v:'Front',b:new Blob(['qa'],{type:'image/jpeg'})});tx.oncomplete=res});PH.loaded=false;
      const j=JSON.parse(await bkJSON());return [!!j._backup,(j._photos&&j._photos.progress||[]).some(p=>p.id==='qaph'),!!(j._photos&&j._photos.pics['QA lift']),j.food.length===st.food.length]})()""")
    R.check('backup files include progress photos and exercise pictures', r == [True, True, True, True], r)
    r = ev("""(async()=>{const j=JSON.parse(await bkJSON());const nf=st.food.length;await picDel('QA lift');const db=await phDB();await new Promise(res=>{const tx=db.transaction('p','readwrite');tx.objectStore('p').delete('qaph');tx.oncomplete=res});
      st.food=[];save();const a0=ask;ask=()=>Promise.resolve(true);try{await restore(j)}finally{ask=a0}await phLoad();return [st.food.length===nf,PH.list.some(p=>p.id==='qaph'),!!PIC.cache['QA lift'],!st._photos&&!st._backup]})()""")
    R.check('restoring a backup brings back the data and the photos', r == [True, True, True, True], r)
    r = ev("""(()=>{const o=JSON.parse(JSON.stringify(st));o._backup={at:Date.parse('2026-01-05T12:00')};return bkSummary(o)})()""")
    R.check('before restoring, it shows when the backup was made and what’s in it', 'Made Jan 5, 2026' in r and 'Newest entry' in r and 'workout' in r, r)
    r = ev("""(async()=>{const S=st.settings;S.autoBk=true;S.lastAutoBk=0;let got=0;const b0=bkBrowserDownload;bkBrowserDownload=()=>{got++};try{await bk2Auto()}finally{bkBrowserDownload=b0}const r=[got,S.lastAutoBk>0];S.autoBk=false;save();return r})()""")
    R.check('automatic backup saves a file when one is due', r == [1, True], r)
    ev("(async()=>{await picDel('QA lift');const db=await phDB();const tx=db.transaction('p','readwrite');tx.objectStore('p').delete('qaph')})()")
    show(pg, "meSecOpen.data=true;meSecOpen.backup=true;go('me')", 500)
    R.check('the backup card says where files go and has the photos option', ev("!!document.getElementById('bkphotos')&&!!document.getElementById('bkauto')"))
    show(pg, "foodDay=addD(today(),-2);go('food')", 600)
    ev("qaOpen&&qaOpen('food')") if ev("typeof qaOpen==='function'") else None
    r = ev("(()=>{const n=st.food.length;qaMode='food';$('#qa').hidden=false;qaRender();$('#qafn').value='QA day test';$('#qafk').value='111';$('#qabox [data-f=food],#qabox form').dispatchEvent?0:0;return [fLogDay(),addD(today(),-2),$('#qabox').textContent.includes('Adding to')]})()")
    R.check('quick add on a past day of the food log shows and uses that day', r[0] == r[1] and r[2], r)
    ev("qaClose();foodDay=null")
    show(pg, "mealMode='grocery';go('meals')", 500)
    ev("st.grocery=[];grocAdd([{n:'apples',q:3},{n:'bananas',q:2},{n:'carrots',q:1,u:'lb'}],'qa');save();render()")
    pg.click('.gi[data-gid] .gn >> nth=0', position={'x': 6, 'y': 12}); pg.wait_for_timeout(250)
    R.check('tapping a grocery row checks it off and it stays in place', ev("st.grocery.filter(g=>g.done).length") == 1 and ev("document.querySelector('.gi[data-gid]').classList.contains('done')"))
    pg.click('.gi[data-gid] .gn >> nth=0', position={'x': 6, 'y': 12}); pg.wait_for_timeout(250)
    R.check('tapping it again unchecks it', ev("st.grocery.filter(g=>g.done).length") == 0)
    pg.click('[data-act=gselon]'); pg.wait_for_timeout(200); pg.click('[data-act=gsall]'); pg.wait_for_timeout(200)
    pg.click('[data-act=gsdo][data-do=check]'); pg.wait_for_timeout(250)
    R.check('select several grocery items at once and check them all off', ev("st.grocery.every(g=>g.done)&&st.grocery.length===3"))
    pg.click('[data-act=gbought]'); pg.wait_for_timeout(250)
    R.check('“Bought” moves checked items into the pantry', ev("st.grocery.length===0&&['apples','bananas','carrots'].every(n=>pantry().some(t=>t.includes(n.slice(0,5))))"), ev("pantry()"))
    ev("st.settings.pantry=pantry().filter(t=>!/apple|banana|carrot/.test(t));save()")
    r = ev("(()=>{const c=gstats();c.miles=1;c.badges=['a'];c.foodDays=3;c.workouts=1;return GAREAS.filter(a=>['trail','badgewalk','orchard','yard'].includes(a.id)).map(a=>a.open(c))})()")
    R.check('garden areas don’t open after just one walk, badge, workout or 3 food days', r == [False, False, False, False], r)
    r = ev("""(()=>{const S=HB().steps,old={...S};for(let i=1;i<=10;i++)S[addD(today(),-i)]=12000;S[addD(today(),-3)]=21000;const B=progress().badges,ok=id=>(B.find(b=>b.id===id)||{}).ok;const out=[ok('sg7'),ok('bigday20000'),ok('steps100000')];HB().steps=old;return out})()""")
    R.check('step badges: step goal days, big step day and total steps', r == [True, True, True], r)
    show(pg, "go('food')", 400)
    src = ev("(document.querySelector('#sprighelper img')||{}).src||''") or ''
    R.check('Dewey wears his outfit for the tab you’re on, standing still (not talking) until he says something', ('talk-eat-poster' in src) or ev("buddyNight()"), src)
    show(pg, "go('food')", 700)
    ev("openScan();scanItem={name:'QA Tortillas',per:'serving',k:100,p:2.9,ss:'1 tortilla',nm:.32,n100:[50,2,8,1,500,0]};renderScan()")
    pg.fill('#scanQ', '2'); pg.click('#scanAdd'); pg.wait_for_timeout(500)
    R.check('a scanned barcode food is added and shows in the food log right away', ev("st.food.some(f=>f.n==='QA Tortillas'&&f.k===200)") and 'QA Tortillas' in ev("document.getElementById('view').textContent"))
    ev("document.documentElement.style.setProperty('--vvh','400px');openScan()"); pg.wait_for_timeout(200)
    R.check('the barcode window fits above the keyboard', ev("document.getElementById('scan').getBoundingClientRect().height") == 400, ev("document.getElementById('scan').getBoundingClientRect().height"))
    ev("closeScan();document.documentElement.style.removeProperty('--vvh');st.food=st.food.filter(f=>f.n!=='QA Tortillas');save()")
    show(pg, "mindMode='sounds';go('mind')", 600)
    swipe = """(sel=>{const el=document.querySelector(sel),r=el.getBoundingClientRect(),x=r.left+r.width*.7,y=r.top+r.height/2;
      const mk=(type,cx)=>{const t=new Touch({identifier:1,target:el,clientX:cx,clientY:y});el.dispatchEvent(new TouchEvent(type,{bubbles:true,touches:type==='touchend'?[]:[t],changedTouches:[t]}))};
      mk('touchstart',x);mk('touchmove',x-60);mk('touchmove',x-160);mk('touchend',x-160);return COARSE})"""
    coarse = ev(swipe + "('.scmixes .scmix')"); pg.wait_for_timeout(500)
    R.check('swiping the ready-made mixes row scrolls it instead of switching to another tab', mindMode_ok := ev("mindMode") == 'sounds', [coarse, ev("mindMode")])
    ev(swipe + "('#view h1')"); pg.wait_for_timeout(500)
    R.check('swiping elsewhere on the page still switches tabs', (not coarse) or ev("mindMode") != 'sounds', ev("mindMode"))
    show(pg, "go('garden')")
    ev("GD().bonus=500;save()"); ev("(()=>{const g=gstate();g.own.push('koi');g.spot.pond='koi';g.spent=(+g.spent||0)+90;save()})()")
    pg.reload(); pg.wait_for_timeout(1500); clean(pg)
    R.check('garden decorations survive a restart', ev("st.garden&&st.garden.own.includes('koi')"))
    ev("HB().hcAt=12345;save()"); pg.reload(); pg.wait_for_timeout(1200); clean(pg)
    R.check('Health Connect last-read time survives a restart', ev('HB().hcAt') == 12345)
    d = ev("(()=>{const w=st.weights.find(w=>w.d===today());w.src='hc';save();bodyMode='weight';go('body');render();return w.d})()"); pg.wait_for_timeout(300)
    ev(f"document.querySelector('[data-act=delw][data-d=\"{d}\"]').click()"); pg.wait_for_timeout(200)
    R.check('deleted imported weigh-ins stay deleted', d in ev("st.settings.wDel||[]"))
    ev("go('food')"); pg.wait_for_timeout(400); ev("qaOpen('voice')"); pg.wait_for_timeout(200); pg.locator('#qabox [data-q=close]').first.click()
    R.check('“‹ Back” in a quick add form opened from a page closes it', ev("document.getElementById('qa').hidden"))
    ev("qaOpen('voice');qaFood={txt:'x',items:parseSpokenFood('eggs with hash browns and avocado')};qaRender()")
    r = ev("(()=>{const s=document.querySelector('#qabox select[data-qu]'),p=s&&s.parentNode.querySelector('.uxstp button:last-child'),i=s&&s.parentNode.querySelector('[data-qa]');if(!s)return null;const a=s.getBoundingClientRect(),b=p.getBoundingClientRect(),c=i.getBoundingClientRect();return {unit:Math.round(a.width),gap:Math.round(a.left-b.right),num:Math.round(c.width)}})()")
    R.check('quick add amount row: small number box, + sits apart from a roomy unit menu', r and r['unit'] >= 120 and r['gap'] >= 0 and r['num'] <= 80, r)
    pg.locator('#qabox [data-qa]').nth(1).focus(); ev('lsKb(330,true)'); pg.wait_for_timeout(700)
    r = ev("(()=>{const i=document.activeElement.getBoundingClientRect();return [i.top,i.bottom]})()")
    R.check('the box you type in moves above the keyboard', r[1] <= 844 - 330, r)
    # keyboard already open, then “Not this?” → typing in its search box
    ev("document.querySelector('#qabox [data-q=valt]').click()"); pg.wait_for_timeout(300)
    pg.locator('#qabox [data-qf=vsearch] input').focus(); pg.wait_for_timeout(700)
    r = ev("(()=>{const i=document.activeElement.getBoundingClientRect();return [Math.round(i.top),Math.round(i.bottom),document.body.classList.contains('kb'),document.activeElement.name]})()")
    R.check('the “Not this?” search box moves above the keyboard too', r[3] == 'q' and r[1] <= 844 - 330 and r[0] >= 0 and r[2], r)
    ev('lsKb(0,false);qaClose()')
    for name, nav, js, closed in [('quick add', 'home', "qaOpen('menu')", "document.getElementById('qa').hidden"),
                                  ('meal picker', 'meals', "st.mealPlan={};mealWeek=wkStart(today());autoFillB();mealMode='plan';render();document.querySelector('[data-act=mpick]').click()", "!document.querySelector('[data-act=mpickx]')"),
                                  ('garden area', 'garden', "gArea='trail';render()", "gArea==='main'"),
                                  ('Customize Home', 'home', "homeEdit=true;render()", '!homeEdit')]:
        ev(f"go('{nav}')"); pg.wait_for_timeout(450); ev(js); pg.wait_for_timeout(300); h = ev('location.hash')
        opened = not ev(closed); ev('backInside()'); pg.wait_for_timeout(250)
        R.check(f'Back closes the {name} and stays on the tab', opened and ev(closed) and ev('location.hash') == h, f'opened={opened}')
    ev("go('home');scrollTo(0,0)"); pg.wait_for_timeout(400)
    R.check('opening a page from code isn’t overridden by remembered scrolling', ev('scrollY') < 5, ev('scrollY'))
    R.check('no errors on the phone', not errs, errs[:3])
    ctx.close()


def pc(R, browser, base):
    ctx, pg, errs = open_app(browser, 'pc', base)
    ev = lambda js: pg.evaluate(js)
    R.sec('PC')
    show(pg, "go('home')")
    pg.keyboard.press('Control+k'); pg.wait_for_timeout(200)
    R.check('Ctrl+K opens search', ev("!document.getElementById('uxsearch').hidden"))
    pg.keyboard.type('water'); pg.keyboard.press('ArrowDown'); pg.wait_for_timeout(100)
    R.check('arrow keys move through results', pg.locator('.uxr.on').count() == 1)
    pg.keyboard.press('Escape'); ev('document.activeElement.blur()'); pg.keyboard.press('?'); pg.wait_for_timeout(150)
    R.check('? shows keyboard shortcuts', ev("!document.getElementById('uxkeys').hidden"))
    pg.keyboard.press('Escape')
    show(pg, "go('plan')"); n = ev('st.plan.ex.map(e=>e.name)')
    ev(f"({DRAG})([document.querySelectorAll('#view .pe')[0],document.querySelectorAll('#view .pe')[2]])"); pg.wait_for_timeout(250)
    n2 = ev('st.plan.ex.map(e=>e.name)')
    R.check('drag to reorder the workout plan', n2[2] == n[0], f'{n[:3]} → {n2[:3]}')
    show(pg, "st.mealPlan={};mealWeek=wkStart(today());autoFillB();save();mealMode='plan';go('meals')")
    a = ev('JSON.stringify(st.mealPlan)')
    ev(f"(()=>{{const R=[...document.querySelectorAll('#view .mrow')].filter(r=>r.querySelector('[data-act=mopen]'));({DRAG})([R[0],R[1]])}})()"); pg.wait_for_timeout(250)
    R.check('drag to move meals between days', ev('JSON.stringify(st.mealPlan)') != a)
    show(pg, "go('workout')"); pg.click('[data-act=start]'); pg.wait_for_timeout(400)
    if pg.locator('[data-act=wuskip]').count(): pg.click('[data-act=wuskip]'); pg.wait_for_timeout(400)
    R.check('workout demo sits beside the sets', ev("(()=>{const i=document.querySelector('.gex .expic'),s=document.querySelector('.gex .set');return !!(i&&s&&i.getBoundingClientRect().right<=s.getBoundingClientRect().left+5)})()"))
    pg.screenshot(path=str(OUT / 'pc-workout.png'))
    R.check('icon buttons show a hint on hover', ev("[...document.querySelectorAll('button[aria-label]')].filter(b=>b.textContent.trim().length<3).every(b=>b.title)"))
    R.check('no errors on the PC', not errs, errs[:3])
    ctx.close()


def data(R, browser, base):
    """Everything the app stores survives a restart."""
    R.sec('Your data survives restarts and updates')
    ctx, pg, errs = open_app(browser, 'phone', base)
    pg.evaluate("""()=>{const d=today();GD().bonus=300;gstate();st.garden.own.push('koi');st.garden.spot.pond='koi';
     (st.vitals=st.vitals||[]).push({id:'v1',t:'hr',d,v:70,src:'camera'});HB().hcAt=Date.now();(HB().walks=HB().walks||[]).push({d,t:1,mins:20,steps:2000,m:1500,auto:1});
     st.badgeLog=[{id:'b',d}];st.settings.nf={water:{on:true,every:2,from:'09:00',to:'20:00'}};st.settings.planFor=['cal','pro'];st.settings.wDel=['2026-11-06'];save()}""")
    lost = pg.evaluate("""()=>{const a=JSON.parse(JSON.stringify(st)),b=JSON.parse(JSON.stringify(normalize(JSON.parse(localStorage.getItem('wlog_v1')))));const out=[];
     const walk=(x,y,p)=>{if(x===y)return;if(typeof x!=='object'||x===null){if(JSON.stringify(x)!==JSON.stringify(y))out.push(p);return}if(y==null||typeof y!=='object'){out.push(p);return}Object.keys(x).forEach(k=>walk(x[k],y[k],p+'.'+k))};walk(a,b,'st');return out}""")
    R.check('nothing is lost or changed when the app restarts', not lost, lost[:8])
    ctx.close()


LOCK_MOCK = """window.__g=30000;window.Capacitor={isNativePlatform:()=>true,isPluginAvailable:()=>true,Plugins:{},addListener(){},
 nativePromise(p,m,o){if(p==='LSExtras'&&m==='getLock')return Promise.resolve({on:true,available:true,locked:false,grace:__g});
  if(p==='LSExtras'&&m==='setLockGrace')return new Promise(r=>setTimeout(()=>{__g=o.ms;r({grace:o.ms})},300));
  if(p==='App'&&m==='getInfo')return Promise.resolve({build:'99',version:'1'});return Promise.reject(new Error('not implemented'))}};"""


def native_ui(R, browser, base):
    """The Android-only settings, with a pretend Android underneath."""
    R.sec('Android settings (simulated phone)')
    ctx, pg, errs = open_app(browser, 'phone', base, seed=False, init=LOCK_MOCK)
    pg.wait_for_timeout(2500)
    pg.evaluate("go('me')"); pg.wait_for_timeout(500)
    pg.evaluate("NS.lock={on:true,available:true,grace:30000};render();document.querySelectorAll('#view details').forEach(d=>d.open=true)"); pg.wait_for_timeout(300)
    if pg.locator('#lockgrace').count():
        pg.select_option('#lockgrace', '900000'); pg.wait_for_timeout(1200)
        pg.evaluate("document.querySelectorAll('#view details').forEach(d=>d.open=true)")
        R.check('app lock timing shows what was saved', pg.evaluate("document.getElementById('lockgrace').value") == '900000')
    else:
        R.check('app lock timing control is shown', False, 'no #lockgrace')
    # if the phone doesn't report the keyboard, the app assumes one and still lifts the box you're typing in
    pg.evaluate("loadBigFoods()"); pg.wait_for_timeout(2500)
    pg.evaluate("go('food')"); pg.wait_for_timeout(500)
    pg.evaluate("qaOpen('voice');qaFood={txt:'x',items:parseSpokenFood('mozzarella')};qaRender()"); pg.wait_for_timeout(300)
    pg.evaluate("document.querySelector('#qabox [data-q=valt]').click()"); pg.wait_for_timeout(300)
    pg.locator('#qabox [data-qf=vsearch] input').focus(); pg.wait_for_timeout(1500)
    r = pg.evaluate("(()=>{const i=document.activeElement.getBoundingClientRect();return [Math.round(i.bottom),parseInt(getComputedStyle(document.documentElement).getPropertyValue('--vvh'))]})()")
    R.check('Android: the typing box is lifted even if the phone doesn’t report the keyboard', r[0] <= r[1] and r[1] < 600, r)
    ctx.close()


IOS_INIT = ("Object.defineProperty(navigator,'userAgent',{get:()=>'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1'});"
            "Object.defineProperty(navigator,'platform',{get:()=>'iPhone'});delete navigator.vibrate;delete Navigator.prototype.vibrate;")


def iphone(R, browser, base):
    """iPhone (Safari tab, then Home Screen): features Apple doesn't allow are greyed out with a note, never removed."""
    R.sec('iPhone')
    for home in (False, True):
        ctx, pg, errs = open_app(browser, 'phone', base, init=IOS_INIT + ("Object.defineProperty(navigator,'standalone',{get:()=>true});" if home else ''))
        ev = pg.evaluate
        show(pg, "go('home')", 700)
        tip = ev("!!document.querySelector('.iosinstall')")
        show(pg, "meSecOpen.look=1;meSecOpen.data=1;go('me')", 700)
        me = ev("[!!document.getElementById('ioscard'),document.getElementById('buzzon').disabled,document.getElementById('autobk').disabled,document.querySelectorAll('.iosnote').length]")
        show(pg, "mindMode='sounds';go('mind')", 700)
        snd = ev("!!document.getElementById('iossnd')&&document.querySelectorAll('.scchip').length>40")
        if not home:
            R.check('in Safari: Home asks to add it to the Home Screen', tip)
            R.check('vibration and auto-backup are greyed out with a note; an “On iPhone” card explains the differences', me[0] and me[1] and me[2] and me[3] >= 2, me)
            R.check('sounds stay available, with a note that they stop when the screen locks', snd)
        else:
            R.check('on the Home Screen: no install tip, same notes', not tip and me[0] and snd, [tip, me, snd])
        R.check('no errors on iPhone' + (' (Home Screen)' if home else ''), not errs, errs)
        ctx.close()


def dewey(R, browser, base):
    """Dewey floats at the top right under the header, can be held and dragged anywhere, and stays there."""
    R.sec('Dewey helper (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    pg.evaluate("st.settings.noHelper=0;delete st.settings.dwPos;save()"); show(pg, "go('home')", 1200)
    bb = pg.locator('#sprighelper .sh-sprig').bounding_box(); hd = pg.evaluate("document.querySelector('header.top').offsetHeight")
    R.check('starts at the top right, just under the header', bb['x'] > 250 and hd <= bb['y'] <= hd + 20, [bb, hd])
    x, y = bb['x'] + 37, bb['y'] + 37
    pg.mouse.move(x, y); pg.mouse.down(); pg.wait_for_timeout(400)
    for i in range(1, 11): pg.mouse.move(x - 22 * i, y + 40 * i); pg.wait_for_timeout(15)
    pg.mouse.up(); pg.wait_for_timeout(300)
    b2 = pg.locator('#sprighelper .sh-sprig').bounding_box()
    R.check('hold and drag moves him, without opening the menu', b2['x'] < 120 and b2['y'] > 350 and pg.evaluate("document.getElementById('qa').hidden"), b2)
    # watch every frame from the very start, to catch him showing anywhere else first
    pg.add_init_script("""window.__dwSeen=[];(function f(){const h=document.getElementById('sprighelper');if(h&&!h.hidden&&getComputedStyle(h).visibility!=='hidden'&&getComputedStyle(h).display!=='none'){const r=h.querySelector('.sh-sprig').getBoundingClientRect();if(r.width)__dwSeen.push([Math.round(r.x),Math.round(r.y)])}if(__dwSeen.length<400)requestAnimationFrame(f)})()""")
    pg.reload(); pg.wait_for_timeout(2500); clean(pg)
    b3 = pg.locator('#sprighelper .sh-sprig').bounding_box()
    R.check('he stays where you put him after reopening', abs(b3['x'] - b2['x']) < 4 and abs(b3['y'] - b2['y']) < 12, [b2, b3])
    seen = pg.evaluate("__dwSeen")
    R.check('after reopening he never shows in another spot first, even for a moment', bool(seen) and all(abs(sx - b3['x']) < 4 and abs(sy - b3['y']) < 12 for sx, sy in seen), seen[:5])
    pg.locator('#sprighelper .sh-sprig').click(force=True); pg.wait_for_timeout(400)
    R.check('a tap still opens his menu', not pg.evaluate("document.getElementById('qa').hidden"))
    R.check('no errors', not errs, errs)
    ctx.close()


def journal(R, browser, base):
    """Journal: pin pivotal moments, name them, see them in Highlights, filter and search."""
    R.sec('Journal (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    pg.evaluate("""(()=>{journal().push({id:'q1',d:'2025-06-02',t:Date.parse('2025-06-02T20:00'),x:'Got the job offer today.'},{id:'q2',d:today(),t:Date.now(),x:'Ran my first 5K!'});save()})()""")
    show(pg, "mindMode='notes';go('mind')", 700)
    pg.click('[data-act=jpin][data-id=q2]'); pg.wait_for_timeout(300)
    pg.evaluate("document.querySelector('details.jname').open=true"); pg.fill('.jttlf[data-id=q2] input', 'First 5K'); pg.click('.jttlf[data-id=q2] button'); pg.wait_for_timeout(300)
    R.check('pin a note as a pivotal moment and name it; it shows in Highlights', pg.evaluate("!!journal().find(j=>j.id==='q2').pin&&journal().find(j=>j.id==='q2').ttl==='First 5K'&&document.querySelector('.jtl').textContent.includes('First 5K')"))
    pg.fill('#jq', 'job'); pg.wait_for_timeout(200)
    a = pg.evaluate("document.getElementById('jcount').textContent")
    pg.fill('#jq', ''); pg.click('[data-act=jkind][data-k=pin]'); pg.wait_for_timeout(300)
    b = pg.evaluate("document.getElementById('jcount').textContent")
    R.check('search and the Pivotal filter narrow the list', a.startswith('1 ') and b.startswith('1 '), [a, b])
    R.check('no errors', not errs, errs); ctx.close()
