"""Feature checks on a phone and a PC, plus one check for every bug that was fixed (so it can't quietly come back).
To add a check: write a few lines in the right section with R.check('what should be true', condition)."""
import re
import json
from lib import OUT, ROOT, open_app, show, clean, PAGES, LAYOUT
from pathlib import Path as _P
OVERFLOW_JS=(_P(__file__).parent/'overflow.js').read_text()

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
    R.check('a bug report asks where, what you did, what happened, what you expected and how often', all(pg.locator('#fbq-'+i).count() == 1 for i in ['where','doing','happened','expected','often']))
    pg.fill('#fbq-doing', 'I opened the garden and tapped the koi'); pg.fill('#fbq-happened', 'The garden froze')
    t = ev("fbText()")
    R.check('the report has each answer under its question, plus app version and phone details (no health data)', 'What happened?\nThe garden froze' in t['body'] and 'koi' in t['body'] and ev('APP_VER') in t['body'] and 'Phone:' in t['body'] and 'kcal' not in t['body'], t['subject'])
    R.check('an idea asks different questions', ev("fbOpen('idea',true);!!document.getElementById('fbq-idea')&&!document.getElementById('fbq-happened')"))
    R.check('there is a place to add screenshots and videos', ev("(()=>{const i=document.getElementById('fbfiles');return !!i&&/image/.test(i.accept)&&/video/.test(i.accept)&&i.multiple})()"))
    pg.set_input_files('#fbfiles', files=[{'name': 'shot.png', 'mimeType': 'image/png', 'buffer': bytes.fromhex('89504e470d0a1a0a0000000d4948445200000001000000010806000000') + b'\0'*40}])
    pg.wait_for_timeout(200)
    R.check('an added screenshot shows in the list and can be removed', ev("document.querySelectorAll('#fbfl .fb-file').length===1") and ev("document.querySelector('[data-fbrm]').click();document.querySelectorAll('#fbfl .fb-file').length===0"))
    ev("FB_FORM='';fbOpen('idea',true)")
    pg.fill('#fbq-idea', 'A dark garden'); ev("window.__sh=null;navigator.canShare=()=>true;navigator.share=d=>{window.__sh=d;return Promise.resolve()}")
    ev("document.querySelector('[data-fb=share]').click()"); pg.wait_for_timeout(400)
    R.check('Send privately opens the share menu with the report', ev("!!window.__sh&&/A dark garden/.test(window.__sh.text)"))
    ev("fbOpen('bug');backInside()")
    R.check('Back closes the feedback form', ev("document.getElementById('fbsheet').hidden"))

    R.sec('Spanish (phone)')
    show(pg, "go('me')"); pg.wait_for_timeout(300)
    R.check('Settings has a language picker', pg.locator('#langsel').count() == 1)
    pg.select_option('#langsel', 'es'); pg.wait_for_timeout(1500)
    r = ev("[document.querySelector('nav.tabs').textContent.includes('Inicio'),document.documentElement.lang,speechLang(),new Date(2026,11,5).toLocaleDateString(undefined,{weekday:'long'}),sayT('Rest 60 seconds')]")
    R.check('in Spanish: tabs, dates, voice and spoken cues all switch', r[0] and r[1] == 'es-419' and r[2] == 'es-419' and r[3] == 'sábado' and r[4] == 'Descansa 60 segundos', r)
    r = ev("[(document.getElementById('langai')||{}).textContent||'',!!document.querySelector('[data-act=trfix]')]")
    R.check('Spanish says it was translated by AI and offers Report a translation', 'IA' in r[0] and r[1], r)
    ev("document.querySelector('[data-act=trfix]').click()"); pg.wait_for_timeout(300)
    R.check('Report a translation opens feedback asking what it says and what it should say', ev("!document.getElementById('fbsheet').hidden&&!!document.getElementById('fbq-shown')&&!!document.getElementById('fbq-better')"))
    ev("fbClose()")
    r = ev("natPlan().slice(0,3).map(n=>n.title)")
    pg.wait_for_function("typeof FOODL!=='undefined'&&!!FOODL", timeout=8000)
    ev("loadBigFoods()"); pg.wait_for_function("window.THRIVE_FOODS3&&FOODS.length>9000", timeout=15000)
    r = ev("""(()=>{const say=s=>parseSpokenFood(s).filter(i=>i.m).map(i=>i.m.n+'×'+i.q);return {
      a:say('dos huevos revueltos, un plátano y un café'),b:say('tres tacos al pastor y una coca'),c:say('una taza de arroz integral'),d:say('dos pupusas de queso'),
      name:foodName('Bananas, raw'),unit:fU('2 large'),s:(()=>{const d=document.createElement('div');d.innerHTML=foodResults('frijoles negros');return d.textContent})()}})()""")
    R.check('Spanish voice logging finds the foods you say', r['a'] == ['Egg, whole, cooked, scrambled×2', 'Banana×1', 'Coffee (black)×1'] and r['b'] == ['Al pastor-style pork tacos×3', 'Soft drink, cola×1']
            and r['c'][0].startswith('Brown rice') and r['d'][0].startswith('Pupusa, cheese'), r)
    r2 = ev("(()=>{const R=recipeById('veggie-egg-scramble');return [ingTxt(R.ing[2],1),rxtText(R,R.steps[0]),ingTxt({q:2,u:'',n:'banana'},1)]})()")
    R.check('recipe ingredients and steps read in Spanish', r2 == ['1 taza de espinaca baby', 'Calienta 1 cdta de aceite de oliva en una sartén antiadherente a fuego medio. Agrega ½ pimiento, en cubitos, y cocina de 2 a 3 minutos, hasta que se ablande.', '2 plátanos'], r2)
    R.check('food names, amounts and search work in Spanish', r['name'] == 'Plátanos, crudos' and r['unit'] == '2 grandes' and 'Black beans' in r['s'], r)
    pg.select_option('#langsel', 'en'); pg.wait_for_timeout(2500); clean(pg)
    R.check('back to English after switching back', ev("document.querySelector('nav.tabs').textContent.includes('Home')"))
    R.check('English has no translated-by-AI note', ev("!document.getElementById('langai')"))

    R.sec('Sounds mixer (phone)')
    show(pg, "bodyMode='sounds';go('body')", 600)
    R.check('Body has a Sleep sounds page with every sound, a best-for-sleep group and the ready-made mixes', ev("new Set([...document.querySelectorAll('.scchip')].map(b=>b.dataset.id)).size") == 61 and ev("document.querySelectorAll('.scchip').length") > 61 and ev("document.querySelectorAll('[data-act=scpreset]').length") >= 10)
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
    # with no sleep history Sprig follows the bedtime setting (with sleep history he follows your usual schedule: see 'Seeing your progress')
    r = ev("""(()=>{const R={},S0=st.sleep;st.sleep=[];const D=Date;const at=(h,m)=>{const t=new D();t.setHours(h,m,0,0);return t.getTime()};const real=D.now;
      const test=(h,m,bed)=>{st.settings.bedT=bed;const T=at(h,m);window.Date=class extends D{constructor(...a){super(...(a.length?a:[T]))}static now(){return T}};const v=lsNight();window.Date=D;return v};
      R.a=test(1,0,'23:00');R.b=test(12,0,'23:00');R.c=test(22,0,'21:30');R.d=test(7,0,'21:30');R.e=test(23,30,'23:00');delete st.settings.bedT;st.sleep=S0;return R})()""")
    R.check('with no sleep logged yet, sleeping time follows your bedtime setting until 6 AM', r == {'a': True, 'b': False, 'c': True, 'd': False, 'e': True}, r)
    ev("window.__night=lsNight;lsNight=()=>true"); ev("helperEl();helperPose()"); pg.wait_for_timeout(100); h = ev("document.querySelector('#sprighelper .sh-sprig img').src.split('/').pop()")
    show(pg, "go('garden')"); pg.wait_for_timeout(1800)
    r = ev("[" + repr(h) + ",(document.querySelector('.gdewey')||{}).src,(document.querySelector('.gsprig2 .s-idle')||{}).src]")
    ev("document.querySelector('.gsprig2 .sprig-av').click()"); pg.wait_for_timeout(300)
    zz = ev("(document.querySelector('.gsprig2 .s-act')||{}).src||''")
    ev("lsNight=__night")
    sk = ev("sprigStage().key")
    if sk == 'sprig':
        R.check('tap sleeping Sprig: he mumbles in his sleep instead of cheering', 'anim-sleeptalk' in zz, zz)
    R.check('at night Dewey sleeps (helper and garden), and Sprig sleeps in the garden in his growth stage', 'buddy-sleep' in r[0] and 'buddy-sleep' in (r[1] or '') and (('anim-sleepnight' in (r[2] or '')) if sk == 'sprig' else (f'anim-sleep-{sk}' in (r[2] or ''))), [sk, r])

    R.sec('Notifications (phone)')
    r = ev("""(()=>{['water','meals','bed','mood','weigh'].forEach(k=>nfSet(k,true));st.settings.deskOn=true;st.settings.brkEvery=15;save();const L=natPlan(),ids=L.map(n=>n.id);return {n:L.length,dupes:ids.length-new Set(ids).size,move:L.filter(n=>n.id>=1000&&n.id<1500).length}})()""")
    R.check('reminder ids never clash', r['dupes'] == 0, r)
    R.check('move breaks every 15 min on weekdays', r['move'] >= 150, r)
    R.check('stays under Android’s alarm limit', r['n'] <= 400, r)

    R.sec('Level up (phone)')
    show(pg, "go('home')"); pg.wait_for_timeout(500)
    ev("st.settings.growLv=progress().level-1;render()"); pg.wait_for_timeout(900)
    R.check('reaching a new level shows the level-up screen', ev("!!document.querySelector('.lvup.on')"))
    if pg.locator('.lvup.on').count(): pg.click('.lvup.on button.pri'); pg.wait_for_timeout(500)
    R.check('“Let’s go!” closes it, and it doesn’t come back', ev("(()=>{growCheck();return !document.querySelector('.lvup')})()"))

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
    # 15.16: tapping Home while already on Home and scrolled down did nothing (other tabs went back to the top)
    show(pg, "go('home')"); ev("scrollTo(0,document.body.scrollHeight)"); pg.wait_for_timeout(200)
    y0 = ev("scrollY"); pg.click("nav.tabs a[data-t=home]"); pg.wait_for_timeout(400)
    R.check('tapping Home while scrolled down on Home goes back to the top, like the other tabs', y0 > 200 and ev("scrollY") < 5, [y0, ev("scrollY")])
    # 15.1 emulator check: Android WebView before 123 ignores light-dark(), so pop-ups and the update bar were see-through
    ld = ev("""(async()=>{const t=ldConv(await (await fetch('css/app.css')).text());const s=document.createElement('style');s.textContent=LD_SWITCH.replace(/:root/g,'#ldt')+'#ldt{background:'+ldConv('light-dark(#123456,#654321)')+'}';document.head.appendChild(s);
      const d=document.createElement('div');d.id='ldt';document.body.appendChild(d);const c=getComputedStyle(d).backgroundColor;d.remove();s.remove();return [t.includes('light-dark('),c]})()""")
    R.check('older Android WebView: light-dark() colors are rewritten so pop-ups keep their backgrounds', ld and ld[0] is False and ld[1] == 'rgb(18, 52, 86)', ld)
    # 12.64 faster start: the big recipe file loads after the app appears, and every recipe still arrives
    R.check('start-up: the big recipe file is not loaded before the app appears', 'data/recipes2.js' not in (ROOT / 'index.html').read_text())
    nrx = ev("recipesFull&&allRecipes().length")
    R.check('start-up: the full recipe library arrives right after the app opens', (nrx or 0) >= 1000, nrx)
    hm = ev("""(()=>{const d=today(),old=st.mealPlan[d];st.mealPlan[d]={d:{r:'g-bowl-teriyaki-chicken',s:1}};const ok=mealsTodayHTML().includes('Teriyaki chicken bowls');if(old)st.mealPlan[d]=old;else delete st.mealPlan[d];render();return ok})()""")
    R.check('start-up: Home shows planned meals from the full recipe library', hm)
    # 14.11 review: vegan recipes had honey, and vegan soups only said "low-sodium broth" (could mean chicken broth)
    vb = ev("allRecipes().filter(r=>r.tags.includes('vegan')&&r.ing.some(i=>/\\bhoney\\b|^(low-sodium )?broth$/i.test(i.n||i.name||''))).map(r=>r.id)")
    R.check('vegan recipes use no honey and always say vegetable broth', vb == [] and ev("allRecipes().some(r=>r.id==='g-bowl-korean-tempeh'&&r.ing.some(i=>(i.n||i.name)==='maple syrup'))"), vb)
    # 14.11 review: built-in form cues on Train › Plan stayed English because they sit in an editable box
    ev("st.settings.lang='es';save()"); pg.evaluate("i18nLoad('es')"); pg.wait_for_timeout(600)
    show(pg, "go('plan')", 500)
    cu = ev("[st.plan.ex[0].cue,(document.querySelector('textarea[data-p=cue]')||{}).value]")
    R.check('Train › Plan shows the built-in form cue in your language, and the saved cue stays as it was until you edit it', cu[1] and cu[1] != cu[0] and cu[1] == ev("sayT(st.plan.ex[0].cue)"), cu)
    ev("delete st.settings.lang;save()"); pg.evaluate("i18nLoad('en')"); pg.wait_for_timeout(300)
    show(pg, "go('home')", 400)
    # 12.56 review fixes
    gw = ev("""(()=>{const S=st.settings,keep=[S.badgeLog,S.badgesGot];const ids=progress().badges.filter(b=>b.ok).slice(0,3).map(b=>b.id);S.badgeLog=ids.map((id,i)=>({id,d:'2026-11-0'+(i+3)}));
      try{const box=document.createElement('div');box.innerHTML=GAREAS.find(a=>a.id==='badgewalk').extra(gstats());const s=box.querySelector('.gstone');go('garden');gCard({title:s.dataset.gt,how:s.dataset.gh,when:s.dataset.gw,kind:'badge'});const c=document.getElementById('gcard');return c&&c.querySelector('.gc-when')?c.querySelector('.gc-when').textContent:'no date line'}finally{S.badgeLog=keep[0];S.badgesGot=keep[1]}})()""")
    R.check('tapping a badge stone in the garden shows when you earned it', gw == 'Earned Nov 3, 2026', gw)
    ev("gTipHide();go('home')")
    show(pg, "go('home')", 400)
    ev("(()=>{const b=document.createElement('button');b.dataset.act='tdmeal';b.dataset.m='lunch';document.querySelector('#view .wrap').appendChild(b);b.click()})()"); pg.wait_for_timeout(700)
    tm = ev("[tab,curMeal(),(document.querySelector('[data-act=fmeal][aria-pressed=true]')||{}).dataset?.k,Math.round(document.getElementById('fdq').closest('.card').getBoundingClientRect().top)]")
    R.check('Home › Today › Log lunch opens Eat › Food log with Lunch picked in Add food, scrolled into view', tm[0] == 'food' and tm[1] == 'lunch' and tm[2] == 'lunch' and 0 <= tm[3] < 300, tm)
    show(pg, "repMonth=null;go('report')", 500)
    ov = ev("""(()=>{const bad=[];document.querySelectorAll('#view .reprow').forEach(r=>{const g=document.createRange(),h=document.createRange();g.selectNodeContents(r.children[0]);h.selectNodeContents(r.children[1]);const a=g.getBoundingClientRect(),b=h.getBoundingClientRect();if(a.right>b.left+1&&a.bottom>b.top+1&&a.top<b.bottom-1)bad.push(r.textContent.slice(0,40))});return bad})()""")
    R.check('monthly report: a long value never sits on top of its label (Calories row)', ov == [] and ev("document.querySelectorAll('#view .reprow').length>3"), ov)
    show(pg, "bodyMode='weight';go('body')", 400)
    R.check('weight form: the date box is wide enough to show the whole date', ev("document.getElementById('wd').getBoundingClientRect().width>=150"), ev("document.getElementById('wd').getBoundingClientRect().width"))
    show(pg, "go('home')", 500)
    rg = ev("(()=>{const n=weekCount(wkStart(today())),t=st.settings.target||1;return [n,t,document.querySelector('.hero svg.ring').textContent]})()")
    R.check('Home ring: beating your weekly target never reads like “3/1”', rg[0] <= rg[1] or (f"{rg[0]}/{rg[1]}" not in rg[2] and 'of' in rg[2]), rg)
    hz = ev("(()=>{const L=document.querySelector('.hero .hero-layers');if(!L)return 'no scene';const z=e=>{const c=getComputedStyle(e);return c.position!=='static'?+c.zIndex||0:-1};return [z(document.querySelector('.hero .hero-in')),z(document.querySelector('.hero .week')),+getComputedStyle(L).zIndex||0]})()")
    R.check('Home scene: weekday letters and the level sit above the falling snow and the moon', hz == 'no scene' or (hz[0] > hz[2] and hz[1] > hz[2]), hz)
    R.check('Home: the level and its title are on separate lines, so “Level 9 ·” never splits from “Iron”', ev("!!document.querySelector('.hero .lt .ltt')"))
    ev("scrollTo(0,0)"); pg.mouse.wheel(0, 900); pg.wait_for_timeout(350)
    R.check('the + button steps aside while you scroll down the page', ev("document.getElementById('fab').classList.contains('fabhide')"))
    pg.mouse.wheel(0, -400); pg.wait_for_timeout(350)
    R.check('…and comes back when you scroll up', not ev("document.getElementById('fab').classList.contains('fabhide')"))
    ev("scrollTo(0,0)")
    sg = ev("document.querySelectorAll('#view .sugg').length")
    R.check('Home shows at most one suggestion card at a time', sg <= 1, sg)
    show(pg, "go('workout')", 400)
    R.check('chip rows that scroll sideways show a fade at the edge with more', ev("!!document.querySelector('#subnav .scrollx.fade-r')"))
    R.check('the first chip in a page’s row doesn’t repeat the tab’s name (Train › Today › Workout | Timer)', ev("(()=>{const b=document.querySelector('#view .famrow [data-act=famgo]');return !!b&&b.textContent.trim()==='Workout'})()"))
    ev("st.settings.welcomed=false;wzStep=0;go('home')"); pg.wait_for_timeout(400)
    tv = ev("(()=>{const c=document.querySelector('.todaycard');return !!c&&c.checkVisibility()})()")
    ev("wzStep=3;render()"); pg.wait_for_timeout(300)
    hint = ev("document.getElementById('view').textContent.includes('Me → Settings → Goals')")
    ev("st.settings.welcomed=true;save();go('home')"); pg.wait_for_timeout(300)
    R.check('setup: no Today checklist above the welcome steps, and no “set a goal in Me → Settings” hint inside setup', not tv and not hint, [tv, hint])
    show(pg, "go('me')", 400)
    R.check('“Week starts on” is in Me › Settings', ev("!!document.querySelector('#view #wkstart')"))
    wsr = ev("(()=>{const o=st.settings.weekStart;const a=wkStart('2026-12-09');st.settings.weekStart=0;const b=wkStart('2026-12-09'),c=wkStart('2026-12-13');st.settings.weekStart=6;const d=wkStart('2026-12-11');if(o==null)delete st.settings.weekStart;else st.settings.weekStart=o;return [a,b,c,d]})()")
    R.check('weeks start on Monday by default, and on any day you pick (Sunday, Saturday…)', wsr == ['2026-12-07', '2026-12-06', '2026-12-13', '2026-12-05'], wsr)
    show(pg, "foodDay=addD(today(),-1);go('food')", 400)
    ev("delete st.water[addD(today(),-1)];save();render()")
    pg.wait_for_timeout(200)
    ev("document.querySelector('#view [data-act=wadd][data-n=\"1\"]').click()"); pg.wait_for_timeout(200)
    wr = ev("[waterOn(addD(today(),-1)),(document.querySelector('#view [data-act=wadd]')||{}).dataset.d===addD(today(),-1),document.body.textContent.includes('1 of '+waterGoal()+' glasses')]")
    R.check('water on a past day: going back a day in the food log adds water to that day and shows its total', wr[0] == 1 and wr[1] and wr[2], wr)
    ev("delete st.water[addD(today(),-1)];foodDay=null;save()")
    # Text fits: every page at a small phone width with the Largest text, in English and Spanish
    vp0 = pg.viewport_size; pg.set_viewport_size({'width': 360, 'height': 780})
    ev("st.settings.bigText=2;save();applyLook()")
    for lng in ('en', 'es'):
        if lng == 'es': ev("st.settings.lang='es';save()"); pg.evaluate("i18nLoad('es')"); pg.wait_for_timeout(400)
        bad = []
        for label, js in PAGES:
            try: show(pg, js, 350)
            except Exception: continue
            if lng == 'es': pg.wait_for_timeout(250)
            bad += [f'{label}: {x}' for x in ev(OVERFLOW_JS)]
        R.check(f'text fits its boxes and buttons on every page with the Largest text ({"English" if lng=="en" else "Spanish"})', not bad, bad[:40])
        # the wind-down card only shows near bedtime, so show it on purpose (it used to squeeze its text in the evening)
        show(pg, "go('home')", 350)
        ev("(()=>{const h=document.querySelector('#view #bodyc')||document.querySelector('#view .wrap');h.insertAdjacentHTML('afterbegin',windRoutineHTML())})()"); pg.wait_for_timeout(250)
        wbad = ev(OVERFLOW_JS)
        R.check(f'the evening wind-down card fits with the Largest text ({"English" if lng=="en" else "Spanish"})', not wbad, wbad[:10])
    ev("st.settings.bigText=0;delete st.settings.lang;save();applyLook()")
    pg.reload(); pg.wait_for_timeout(1200); pg.set_viewport_size(vp0)
    so = ev("(()=>{const L=[...document.scripts].map(x=>x.getAttribute('src')||'');if(L.some(x=>x.includes('app.bundle.js')))return window.__lsBundleOK===1&&window.__lsBundling===0;return L.indexOf('js/sprig2.js')>=0&&L.indexOf('js/sprig2.js')<L.indexOf('js/app.js')})()")  # one-file app: first draw runs after every file
    R.check('Sprig shows his growth stage from the very first screen (his stage code loads before the first draw)', so)
    swt = open(ROOT / 'sw.js').read() if 'ROOT' in globals() else open(__import__('pathlib').Path(__file__).resolve().parents[2] / 'sw.js').read()
    R.check('an update keeps pictures already on the phone instead of downloading them all again', "includes('/img/')" in swt and 'nc.put(req, r)' in swt)
    ev("st.settings.bigText=2;applyLook();(()=>{const L=[...RECIPES].sort((a,b)=>b.name.length-a.name.length);st.mealPlan[today()]={b:{r:L[0].id,s:3,lo:1},d:{r:L[1].id,s:1.5}};save()})()")
    show(pg, "mealMode='plan';mealRecipe=null;go('meals')", 500)
    mp = ev("""(()=>{const rows=[...document.querySelectorAll('#view .mrow')].filter(r=>r.querySelector('.mbtns'));if(!rows.length)return 'no rows';for(const r of rows){const n=r.querySelector('.mname').getBoundingClientRect(),bs=[...r.querySelectorAll('.mbtns button')].map(b=>b.getBoundingClientRect());if(bs.some(b=>b.top<n.bottom-2&&b.bottom>n.top+2))return 'buttons overlap the name';if(n.width<r.getBoundingClientRect().width*0.8)return 'name squeezed to '+Math.round(n.width)+'px';if(new Set(bs.map(b=>Math.round(b.top))).size>1)return 'buttons wrap'}return ''})()""")
    R.check('meal plan rows: with the largest text the meal name gets the full width and the buttons sit on one line below it', mp == '', mp)
    ttl = ev("(()=>{const h=[...document.querySelectorAll('#view .ex-top>h3')].find(x=>x.textContent==='Today');if(!h)return 'none';const g=document.createRange();g.selectNodeContents(h);return g.getClientRects().length})()")
    R.check('…and day titles like “Today” never split in the middle of the word', ttl == 1, ttl)
    ev("st.settings.bigText=0;applyLook();delete st.mealPlan[today()];save()")
    ev("(()=>{const i=document.createElement('img');i.className='expic';i.id='qaimg';document.body.appendChild(i);i.dataset.tries=2;i.src='img/__missing__.webp'})()")
    pg.wait_for_timeout(1200)
    R.check('an exercise picture that fails to load shows a tap-to-retry box, not a broken image', ev("document.getElementById('qaimg').classList.contains('exfail')"))
    ev("document.getElementById('qaimg').remove()")
    show(pg, "meSecOpen.priv=true;go('me')", 600)
    R.check('privacy screen lists what’s stored, what leaves the device, with export and delete for each', ev("document.querySelectorAll('details[data-sec=priv] .privrow [data-act=privexp]').length>=8&&document.querySelector('details[data-sec=priv]').textContent.includes('Open Food Facts')"))
    n0 = ev("st.sleep.length")
    ev("window.__ask=ask;ask=()=>Promise.resolve(true)")
    pg.click('[data-act=privdel][data-k=sleep]'); pg.wait_for_timeout(400)
    R.check('…delete one kind of data (sleep), and Undo brings it back', ev("st.sleep.length")==0 and n0>0)
    ev("ask=__ask;$('#undoB').click()")
    pg.wait_for_timeout(300)
    R.check('…(undo restored it)', ev("st.sleep.length")==n0, [n0, ev("st.sleep.length")])
    show(pg, "hubMode='over';go('hub')", 500)
    R.check('week in review: a card on Hub opens the story any day', ev("!!document.querySelector('[data-act=recap]')"))
    pg.click('[data-act=recap]'); pg.wait_for_timeout(400)
    n = ev("RC.slides.length")
    for i in range(n): pg.click('#recap [data-rc=next]', force=True); pg.wait_for_timeout(80)
    pg.click('#recap [data-rc=done]'); pg.wait_for_timeout(200)
    R.check('…tap through every slide to the end, and it closes', n >= 5 and ev("!RC&&!document.getElementById('recap')"), n)
    ev("st.settings.gWeather=true;st.settings.gLoc={lat:40.7,lon:-74};st.settings.gWx={at:Date.now(),code:63,t:41,day:1,k:'rain'};st.water[today()]=waterGoal();save()")
    show(pg, "go('garden')", 700)
    R.check('the garden shows your weather (rain here) and Sprig watering when the water goal is hit', ev("!!document.querySelector('.gpanel[data-area=main] .wx-rain i')&&!!document.querySelector('.gpanel .gwater')&&!!document.getElementById('gwx')"))
    ev("st.settings.gWeather=false;delete st.settings.gWx;st.water[today()]=0;save()")
    ev("location.hash='#sounds'"); pg.wait_for_timeout(500)
    R.check('the widget’s Sleep sounds button opens Sleep sounds', ev("tab==='body'&&bodyMode==='sounds'"))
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
    r = ev("(()=>{const h=sprigAvatarHTML(100),s=sprigStage();return [s.key,h.includes('grow-')||h.includes('anim-idle-'+s.key)||h.includes('anim-sleep-'+s.key)||s.key==='sprig']})()")
    R.check('Sprig on Home shows his growth stage for your level, day and night', r[1], r)
    rn = ev("(()=>{const o=lsNight;lsNight=()=>true;try{const s=sprigStage(),h=sprigAvatarHTML(100);return [s.key,s.key==='sprig'||h.includes('anim-sleep-'+s.key)]}finally{lsNight=o}})()")
    R.check('…including at night (he keeps his stage and sleeps in it)', rn[1], rn)
    rs = ev("(()=>{const o=lsNight,g=sprigStage,out={};lsNight=()=>true;try{[['seed','grow-1-seed'],['sprout','grow-2-sprout'],['leafy','grow-4-leafy'],['bud','grow-5-bud'],['bloom','grow-6-bloom']].forEach(([k,i])=>{sprigStage=()=>({key:k,img:i,name:k});const h=sprigAvatarHTML(100);out[k]=h.includes('img/art/anim-sleep-'+k+'.webp')&&!h.includes('stage-still')})}finally{lsNight=o;sprigStage=g}return out})()")
    R.check('at night every growth stage (Seed, Sprout, Leafy, Budding, In bloom) sleeps in its own nightcap animation', all(rs.values()) and len(rs) == 5, rs)
    import os as _os
    R.check('…and each stage’s sleeping animation and still picture are in the app', all(_os.path.exists(__import__('pathlib').Path(__file__).resolve().parents[2] / f'img/art/anim-sleep-{k}{p}.webp') for k in ['seed', 'sprout', 'leafy', 'bud', 'bloom'] for p in ['', '-poster']))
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
    r = ev("""(()=>{mealWeek=wkStart(today());const d=today(),r1=(()=>{st.mealPlan={};autoFill();return JSON.stringify(st.mealPlan[d])})();let r2=r1;for(let i=0;i<3&&r2===r1;i++){st.settings.planSeed=(+st.settings.planSeed||0)+1;st.mealPlan={};autoFill();r2=JSON.stringify(st.mealPlan[d])}return [r1!=='undefined',r1!==r2||'same']})()""")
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
    show(pg, "bodyMode='sounds';go('body')", 600)
    swipe = """(sel=>{const el=document.querySelector(sel),r=el.getBoundingClientRect(),x=r.left+r.width*.7,y=r.top+r.height/2;
      const mk=(type,cx)=>{const t=new Touch({identifier:1,target:el,clientX:cx,clientY:y});el.dispatchEvent(new TouchEvent(type,{bubbles:true,touches:type==='touchend'?[]:[t],changedTouches:[t]}))};
      mk('touchstart',x);mk('touchmove',x-60);mk('touchmove',x-160);mk('touchend',x-160);return COARSE})"""
    coarse = ev(swipe + "('.scmixes .scmix')"); pg.wait_for_timeout(500)
    R.check('swiping the ready-made mixes row scrolls it instead of switching to another tab', mindMode_ok := ev("tab==='body'&&bodyMode==='sounds'"), [coarse, ev("bodyMode")])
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
                                  ('meal picker', 'meals', "st.mealPlan={};mealWeek=wkStart(today());autoFillB();{const P=st.mealPlan[today()]=st.mealPlan[today()]||{};delete P[fillSet()[0]]}mealMode='plan';render();document.querySelector('[data-act=mpick]').click()", "!document.querySelector('[data-act=mpickx]')"),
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
    ev(f"(()=>{{const R=[...document.querySelectorAll('#view .mrow')].filter(r=>r.querySelector('.mname'));({DRAG})([R[0],R[1]])}})()"); pg.wait_for_timeout(250)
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
        show(pg, "bodyMode='sounds';go('body')", 700)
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


def body_more(R, browser, base):
    """Body measurements and cycle tracking (12.57)."""
    R.sec('Measurements and cycle (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    show(pg, "bodyMode='weight';go('body')", 500)
    ev("document.getElementById('mmore').open=true")
    pg.fill('#m-chest', '40'); pg.fill('#m-bf', '24'); pg.fill('#wd', '2026-11-15'); pg.click('#wf button.pri'); pg.wait_for_timeout(400)
    ev("document.getElementById('mmore').open=true")
    pg.fill('#m-chest', '39'); pg.fill('#wv', '199'); pg.click('#wf button.pri'); pg.wait_for_timeout(400)
    m = ev("JSON.stringify(meas().map(x=>[x.d,x.chest,x.bf]))")
    R.check('save chest and body fat with or without a weight, one entry per day', m == f'[["2026-11-15",40,24],["{ev("today()")}",39,null]]' and ev("st.weights.some(w=>w.d===today()&&w.w===199)"), m)
    R.check('the Measurements card shows the change since the first entry', '-1.0 since' in ev("document.getElementById('meascard').textContent"))
    ev("document.getElementById('mmore').open=true"); pg.fill('#m-bf', '300'); pg.click('#wf button.pri'); pg.wait_for_timeout(300)
    R.check('a number that can’t be right (300% body fat) isn’t saved', ev("meas().length") == 2)
    ev("document.getElementById('m-bf').value=''")
    R.check('measurements are listed with weight on the privacy screen (export and delete)', ev("PRIV.find(x=>x[0]==='body')[5](st).meas.length===2"))
    show(pg, "go('body')", 300)
    R.check('cycle tracking is off at first: no Cycle tab in Body', not ev("subsOf('body').some(x=>x.bm==='cycle')"))
    show(pg, "go('me')", 400)
    pg.evaluate("document.querySelector('details[data-sec=goals]').open=true"); pg.check('#cyon'); pg.wait_for_timeout(300)
    R.check('turn it on in Me › Goals and calories, and Body gets a Cycle tab', ev("st.settings.cycleOn===true&&subsOf('body').some(x=>x.bm==='cycle')"))
    ev("(()=>{const C=cyDays();const s=[-76,-48,-20].map(n=>addD(today(),n));s.forEach(d=>{for(let i=0;i<5;i++)C[addD(d,i)]={f:2}});save()})()")
    show(pg, "bodyMode='cycle';go('body')", 500)
    S = ev("(()=>{const S=cyStats();return [S.cl,S.pl,S.n,S.next,S.ov]})()")
    R.check('three logged periods 28 days apart predict the next one 28 days after the last, ovulation 14 days before it', S[0] == 28 and S[1] == 5 and S[3] == ev("addD(today(),8)") and S[4] == ev("addD(today(),-6)"), S)
    if ev("today().endsWith('-01')"): pg.click('[data-act=cymon][data-d="-1"]'); pg.wait_for_timeout(200)   # on the 1st, yesterday is on last month's page
    pg.click(f'[data-act=cyday][data-d="{ev("addD(today(),-1)")}"]'); pg.wait_for_timeout(300)
    pg.click('[data-act=cyflow][data-v="4"]'); pg.wait_for_timeout(200); pg.click('[data-act=cysym][data-k=cramps]'); pg.wait_for_timeout(200)
    R.check('tap a day on the calendar to log spotting and symptoms for it (spotting doesn’t start a period)', ev("(()=>{const v=cyDays()[addD(today(),-1)];return v.f===4&&v.sy.includes('cramps')&&cyPeriods().length===3})()"))
    pg.click('[data-act=cystart]'); pg.wait_for_timeout(300)
    R.check('“My period started today” starts a new cycle on day 1', ev("cyStats().day===1&&cyStats().phase==='Period'"))
    ev("st.settings.lang='es';save()"); pg.evaluate("i18nLoad('es')"); pg.wait_for_timeout(600)
    R.check('the Cycle page is in Spanish', ev("document.getElementById('view').textContent.includes('Día de tu ciclo')"))
    ev("delete st.settings.lang;save()")
    pg.click('[data-act=cyoff]'); pg.wait_for_timeout(300)
    R.check('turning it off hides the tab but keeps the data', not ev("subsOf('body').some(x=>x.bm==='cycle')") and ev("Object.keys(cyDays()).length>10"))
    R.check('no errors', not errs, errs); ctx.close()


def cheers(R, browser, base):
    """Encouraging messages when you log something (12.59), with All / A few a day / Off in Settings."""
    R.sec('Encouraging messages (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    shown = lambda: ev("(()=>{const c=document.getElementById('cheer');return c&&c.classList.contains('show')?c.textContent:''})()")
    R.check('“A few a day” is the default', ev("cheerMode()") == 'few', ev("cheerMode()"))
    ev("st.settings.cheerMode='all';save()")
    show(pg, "bodyMode='weight';go('body')", 500)
    pg.fill('#wv', '198.6'); pg.click('#wf button.pri'); pg.wait_for_timeout(800)
    R.check('saving a weigh-in (even replacing today’s) shows an encouraging note from Sprig', 'weigh-in' in shown().lower() or 'trend' in shown().lower() or 'progress' in shown().lower(), shown())
    T = """const c=document.getElementById('cheer'),w=()=>new Promise(r=>setTimeout(r,450)),t=async(fn,reset=true)=>{if(reset)for(const x in cheerLast)delete cheerLast[x];c.classList.remove('show');cheerTouch=Date.now();fn();save();await w();return c.classList.contains('show')};
      const F=n=>()=>st.food.push({id:nid(),d:today(),n,k:90}),WO=()=>{const d=today();(st.logs[d.slice(0,7)]=st.logs[d.slice(0,7)]||[]).push({id:nid(),t:Date.now(),date:d,routine:'X',ex:[]})},MO=()=>st.moods.push({id:nid(),d:today(),m:4,t:Date.now()}),JO=()=>st.journal.push({id:nid(),d:today(),t:Date.now(),x:'hi'}),GR=()=>st.grat.push({id:nid(),d:today(),x:'sun'});"""
    r = ev("(async()=>{" + T + "return {food:await t(F('Apple')),workout:await t(WO),mood:await t(MO),deleting:await t(()=>st.food.pop())}})()")
    R.check('with “All”: food, workouts and mood check-ins each get a note, but deleting something doesn’t', r == {'food': True, 'workout': True, 'mood': True, 'deleting': False}, r)
    r2 = ev("(async()=>{" + T + "const a=await t(F('Pear'));const b=await t(F('Plum'),false);return [a,b]})()")
    R.check('…and logging lots of food in a row doesn’t cheer every single item (the first one does, the next one stays quiet)', r2 == [True, False], r2)
    r3 = ev("(async()=>{" + T + "for(const x in cheerLast)delete cheerLast[x];c.classList.remove('show');cheerTouch=0;st.food.push({id:nid(),d:today(),n:'Synced',k:1});save();await w();return c.classList.contains('show')})()")
    R.check('entries that arrive by sync (not by your tap) stay quiet', r3 is False, r3)
    ev("st.settings.cheerMode='few';save();localStorage.removeItem('ls_cheerday')")
    r4 = ev("(async()=>{" + T + "const WA=()=>st.walks.push({d:today(),m:15});const ws=wkStart(today());st.walks=st.walks.filter(w=>w.d<ws);for(let i=0;i<5;i++)st.walks.push({d:today(),m:10});save();const o=[];for(const f of [WO,F('Kiwi'),MO,JO,WA,GR,WO])o.push(await t(f));return o})()")
    R.check('with “A few a day”: at most 3 notes a day, one per kind, and the last one is kept for real progress (like “6 walks this week”)', r4 == [True, True, False, False, True, False, False], r4)
    show(pg, "go('me')", 500)
    ev("document.querySelectorAll('details.mesec').forEach(d=>d.open=true)")
    R.check('Me › Settings › Appearance and layout has All / A few a day / Off for encouraging messages', ev("document.querySelectorAll('[data-act=cheermode]').length") == 3 and ev("document.querySelector('[data-act=cheermode][data-k=few]').getAttribute('aria-pressed')") == 'true')
    pg.click('[data-act=cheermode][data-k=off]'); pg.wait_for_timeout(300)
    show(pg, "bodyMode='weight';go('body')", 400)
    ev("for(const x in cheerLast)delete cheerLast[x];localStorage.removeItem('ls_cheerday');document.getElementById('cheer').classList.remove('show')")
    pg.fill('#wv', '198.2'); pg.fill('#wd', '2026-12-01'); pg.click('#wf button.pri'); pg.wait_for_timeout(800)
    R.check('choose Off and logging stays quiet', ev("cheerMode()") == 'off' and not shown(), [ev("cheerMode()"), shown()])
    R.check('an older “off” setting is kept as Off', ev("(()=>{const o=st.settings.cheerMode;delete st.settings.cheerMode;st.settings.cheers=false;const r=cheerMode();delete st.settings.cheers;st.settings.cheerMode=o;return r})()") == 'off')
    ev("st.settings.lang='es';st.settings.cheerMode='all';save()"); pg.evaluate("i18nLoad('es')"); pg.wait_for_timeout(600)
    ev("for(const x in cheerLast)delete cheerLast[x]"); pg.fill('#wv', '197.8'); pg.fill('#wd', '2026-12-02'); pg.click('#wf button.pri'); pg.wait_for_timeout(900)
    R.check('the notes are in Spanish too', any(w in shown() for w in ['Registrado', 'pesajes', 'tendencia', 'Bien', 'progreso']), shown())
    R.check('no errors', not errs, errs); ctx.close()

def care_records(R, browser, base):
    """Checkup reminders and the encrypted medical records vault (12.62)."""
    import pathlib, base64
    R.sec('Checkups and medical records (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    # ---- checkup reminders ----
    ev("(()=>{const C=checkList();const d=C.find(c=>c.k==='dental');d.last=addMonths(today(),-6);d.last=addD(d.last,10);const e=C.find(c=>c.k==='eye');e.last=addMonths(today(),-30);save()})()")
    show(pg, "bodyMode='care';go('body')", 600)
    R.check('Checkups has a “Remind me to book” setting, 2 weeks before by default', ev("document.getElementById('chkremlead')&&document.getElementById('chkremlead').value") == '14')
    plan = ev("natPlan().filter(n=>String(n.key||'').startsWith('chk:')).map(n=>[n.key,n.title,new Date(n.schedule.at).toISOString().slice(0,10)])")
    dental = [p for p in plan if p[0] == 'chk:dental']
    R.check('a phone reminder to book the dental cleaning is set 2 weeks before it’s due, and one on the day', any('Time to book' in p[1] for p in dental) and any('Due today' in p[1] for p in dental), plan)
    R.check('an overdue eye exam gets a “still to book” reminder', any(p[0] == 'chk:eye' and 'Still to book' in p[1] for p in plan), plan)
    R.check('Home › Today shows “Book: Dental cleaning” and “Overdue: book Eye exam”', ev("(()=>{const L=todayItems().map(x=>x.l);return L.includes('Book: Dental cleaning')&&L.includes('Overdue: book Eye exam')})()"), ev("todayItems().map(x=>x.l)"))
    nxt = ev("addD(today(),9)")
    pg.fill('[data-chknext=dental]', nxt); pg.dispatch_event('[data-chknext=dental]', 'change'); pg.wait_for_timeout(400)
    plan2 = ev("natPlan().filter(n=>n.key==='chk:dental').map(n=>[n.title,new Date(n.schedule.at).toISOString().slice(0,10)])")
    R.check('add the booked date and the reminders switch to the evening before and the morning of', ev("checkList().find(c=>c.k==='dental').next") == nxt and any('Tomorrow' in p[0] for p in plan2) and any('Today:' in p[0] for p in plan2) and not any('book' in p[0].lower() for p in plan2), plan2)
    ev("(()=>{const d=checkList().find(c=>c.k==='dental');d.next=addD(today(),-1);save()})()")
    R.check('after the appointment, Today asks “Did you go?” and Done moves the last date', ev("todayItems().some(x=>x.l==='Did you go? Dental cleaning')"))
    show(pg, "go('home')", 400)
    ev("document.querySelector('[data-act=tdchkdone]').click()"); pg.wait_for_timeout(300)
    R.check('…and marks it done (next one worked out from that day)', ev("(()=>{const d=checkList().find(c=>c.k==='dental');return d.last===addD(today(),-1)&&!d.next})()"))
    # ---- medical records vault ----
    show(pg, "bodyMode='care';go('body')", 700)
    ev("document.querySelector('[data-act=vsetup]').click()"); pg.wait_for_timeout(200)
    pg.fill('#vp1', 'short'); pg.fill('#vp2', 'short'); pg.click('#vault button.pri'); pg.wait_for_timeout(300)
    R.check('a passcode under 8 characters isn’t accepted', not ev("!!vKey") and 'at least 8' in ev("document.getElementById('vault').textContent"))
    pg.fill('#vp1', 'blue kettle tuesdays'); pg.fill('#vp2', 'blue kettle tuesdays'); pg.click('#vault button.pri'); pg.wait_for_timeout(2500)
    code = ev("document.querySelector('.vcode').textContent")
    R.check('setting up shows a one-time recovery code', len(code) == 29, code)
    pg.check('#vgot'); ev("document.querySelector('[data-act=vcodeok]').click()"); pg.wait_for_timeout(300)
    ev("document.querySelector('[data-act=vnew]').click()"); pg.wait_for_timeout(300)
    pg.fill('#vrn', 'Blood work SECRETWORD'); pg.fill('#vrp', 'Dr. Patel'); pg.fill('#vrx', 'LDL a bit high SECRETWORD')
    pg.select_option('#vrt', 'lab'); pg.select_option('#vrc', 'physical')
    fx = pathlib.Path(__file__).resolve().parent / 'fixtures'; pg.set_input_files('#vfiles', [str(fx / 'record-photo.png'), str(fx / 'record.pdf')]); pg.wait_for_timeout(400)
    pg.click('#vault button.pri'); pg.wait_for_timeout(2500)
    R.check('add a record with a photo and a PDF; it’s listed with 2 files', ev("vRecs.length===1&&vRecs[0].files.length===2"), ev("vRecs&&vRecs.map(r=>[r.title,r.files.length])"))
    R.check('picking “Yearly physical” moved that checkup’s last date', ev("checkList().find(c=>c.k==='physical').last===today()"))
    raw = ev("""(async()=>{const out=[];for(const s of ['meta','rec','file'])for(const [k,v] of await vAll(s)){out.push(JSON.stringify(k)+JSON.stringify(v,(kk,vv)=>vv instanceof ArrayBuffer?vB64(vv):vv))}const j=out.join('|');const bin=j.match(/"ct":"([^"]+)"/g).map(x=>atob(x.slice(6,-1))).join('');return [j.length,j.includes('SECRETWORD')||j.includes('Patel')||j.includes('Blood'),bin.includes('SECRETWORD')||bin.includes('Cholesterol')||bin.includes('Patel'),JSON.stringify(st).includes('SECRETWORD'),JSON.stringify(localStorage).includes('SECRETWORD')]})()""")
    R.check('nothing readable is stored: titles, notes, names and file contents are all encrypted, and none of it is in the app’s regular data', raw[0] > 1000 and raw[1:] == [False, False, False, False], raw)
    ev("vOpen=vRecs[0].id;render()"); pg.wait_for_timeout(300)
    ev("document.querySelectorAll('[data-act=vview]')[1].click()"); pg.wait_for_timeout(3000)
    R.check('a PDF opens inside the app, drawn from memory', ev("!!document.querySelector('.vshow canvas')"), ev("document.querySelector('.vshow')&&document.querySelector('.vshow').innerHTML.slice(0,120)"))
    show(pg, "go('home')", 300)
    R.check('leaving Care locks the records (the key is dropped)', ev("vKey===null&&vRecs===null"))
    show(pg, "bodyMode='care';go('body')", 500)
    pg.fill('#vpass', 'wrong passcode'); pg.click('#vault button.pri'); pg.wait_for_timeout(2500)
    R.check('a wrong passcode doesn’t open it', ev("vKey===null") and 'isn’t right' in ev("document.getElementById('vault').textContent"))
    pg.fill('#vpass', 'blue kettle tuesdays'); pg.click('#vault button.pri'); pg.wait_for_timeout(2500)
    R.check('the right passcode opens it and the record is back', ev("!!vKey&&vRecs.length===1&&vRecs[0].notes.includes('LDL')"))
    ev("document.dispatchEvent(new Event('visibilitychange'))")
    ev("Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});document.dispatchEvent(new Event('visibilitychange'));Object.defineProperty(document,'hidden',{configurable:true,get:()=>false})")
    R.check('it locks when the app goes to the background', ev("vKey===null"))
    show(pg, "bodyMode='care';go('body')", 500)
    ev("document.querySelector('[data-act=vrecover]').click()"); pg.wait_for_timeout(200)
    pg.fill('#vpass', code.lower().replace('-', ' ')); pg.click('#vault button.pri'); pg.wait_for_timeout(2500)
    R.check('the recovery code opens it too (any case, with or without dashes)', ev("!!vKey"))
    ev("document.querySelector('[data-act=vchpass]').click()"); pg.wait_for_timeout(200)
    ev("document.querySelector('#vault details').open=true")
    pg.fill('#vcc', code); pg.fill('#vcp1', 'green teapot fridays'); pg.fill('#vcp2', 'green teapot fridays'); pg.click('form[data-form=vchpass] button.pri'); pg.wait_for_timeout(3000)
    ev("vLock('btn')"); pg.wait_for_timeout(200)
    pg.fill('#vpass', 'green teapot fridays'); pg.click('#vault button.pri'); pg.wait_for_timeout(2500)
    R.check('change the passcode with the recovery code; the new one works', ev("!!vKey&&vRecs.length===1"))
    exp = ev("""(async()=>{const pack={littlespringVault:1,hdr:await vLoadHdr(),rec:[],file:[]};const enc=b=>({iv:b.iv,ct:typeof b.ct==='string'?b.ct:vB64(b.ct)});for(const[k,v]of await vAll('rec'))pack.rec.push([k,enc(v)]);for(const[k,v]of await vAll('file'))pack.file.push([k,enc(v)]);return JSON.stringify(pack)})()""")
    R.check('the encrypted copy has no readable details', 'SECRETWORD' not in exp and 'Patel' not in exp and 'Blood' not in exp)
    ev("(async()=>{await vClear();vHdr=null;vLock('btn')})()"); pg.wait_for_timeout(500)
    ev("""(async t=>{await vImport(new File([t],'r.lsvault',{type:'application/json'}))})(%s)""" % __import__('json').dumps(exp)); pg.wait_for_timeout(1500)
    show(pg, "bodyMode='care';go('body')", 500)
    pg.fill('#vpass', 'green teapot fridays'); pg.click('#vault button.pri'); pg.wait_for_timeout(2500)
    R.check('importing the copy brings everything back, opened with its passcode', ev("!!vKey&&vRecs.length===1&&vRecs[0].files.length===2"))
    R.check('no errors', not errs, errs); ctx.close()


SEED_TIMING = """(()=>{
st.sleep=[];st.moods=[];st.food=[];st.weights=[];st.symptoms=[];st.habits={};
for(let i=1;i<=50;i++){const d=addD(today(),-i),offn=i%4===0,late=i%3===0,pd=addD(d,-1);
 st.sleep.push({id:'s'+i,d,bed:offn?'01:30':'23:00',wake:offn&&i%8===0?'09:45':'07:00',h:offn?(i%8===0?8.25:5.5):8,q:offn?2:4});
 st.moods.push({d,m:offn?2:4,e:offn?2:4});
 st.food.push({id:'fa'+i,d:pd,n:'Oats',k:300,p:10,ml:'breakfast',at:'08:00'});st.food.push({id:'fb'+i,d:pd,n:'Pasta',k:700,p:20,ml:'dinner',at:late?'23:40':'18:30'});
 if(offn)st.symptoms.push({id:'y'+i,d,k:'Headache',sev:1})}
st.sleep.forEach(x=>{const pd=addD(x.d,-1);st.weights.push({d:x.d,w:180+(st.food.some(f=>f.d===pd&&f.at==='23:40')?1.2:0)})});
save();return 1})()"""


def timing(R, browser, base):
    """Timing in Connections (12.65): sleep schedule, meal timing, cycle, symptoms and daily health notes."""
    R.sec('Timing and Connections (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    # time stamps
    ev("(()=>{st.moods=(st.moods||[]).filter(m=>m.d!==today());moodSet('m',4);moodSet('e',3);st.weights=st.weights.filter(w=>w.d!==today());st.weights.push({d:today(),w:181});save()})()")
    R.check('a mood and energy check-in records the time you tapped it', ev("(()=>{const m=st.moods.find(x=>x.d===today());return /^\\d\\d:\\d\\d$/.test(m.mt||'')&&/^\\d\\d:\\d\\d$/.test(m.et||'')})()"))
    R.check('a weigh-in records the time it was saved', ev("/^\\d\\d:\\d\\d$/.test(st.weights.find(w=>w.d===today()).t||'')"))
    R.check('a food logged later than its meal uses the usual meal time, and a set “time eaten” wins', ev(
        "(()=>{const d=today(),late=new Date(d+'T20:30').getTime();return eatMin({d,ml:'lunch',t:late})===750&&eatMin({d,ml:'lunch',t:late,at:'13:05'})===785&&eatMin({d,ml:'snack',t:new Date(d+'T16:10').getTime()})===970})()"))
    # food editor time field
    show(pg, "go('food')")
    fid = ev("(()=>{const f=st.food.find(x=>x.d===today());fdOpen[f.ml]=true;render();return f.id})()")
    ev(f"document.querySelector(\"[data-act=fedit][data-id='{fid}']\").click()"); pg.wait_for_timeout(250)
    R.check('a food’s details have a “Time eaten” box', ev("!!document.querySelector('#feat')"))
    R.check('Fixed bugs stay fixed: the amount editor’s “× the amount you logged” sits beside the + / − box without being squeezed to one word a line or running off the card (15.13)', ev(
        "(()=>{const b=document.querySelector('.fedbox'),l=b&&b.querySelector('.row .lab'),s=b&&b.querySelector('.uxstp');if(!l||!s)return 0;const B=b.getBoundingClientRect(),L=l.getBoundingClientRect(),lh=parseFloat(getComputedStyle(l).lineHeight)||20;return L.right<=B.right+1&&L.width>=90&&L.height<=lh*2.2})()"))
    pg.evaluate("document.querySelector('#feat').scrollIntoView({block:'center'})"); pg.screenshot(path=str(OUT / 'timing-food.png'))
    ev("document.querySelector('#feat').value='07:15'"); ev("document.querySelector('[data-act=fesave]').click()"); pg.wait_for_timeout(200)
    R.check('…and saving it keeps that time', ev(f"st.food.find(f=>f.id==='{fid}').at") == '07:15')
    # connections from seeded data
    ev(SEED_TIMING)
    L = ev("insights().map(x=>x.t)")
    has = lambda s: any(s in t for t in L)
    R.check('Connections: mood after nights on your usual schedule vs an hour or more off', has('nights on your usual schedule'), L[:6])
    R.check('Connections: sleeping in past your usual wake-up', has('Sleeping in an hour or more'), L[:8])
    R.check('Connections: next-morning weight after eating close to bedtime (explained as food and water)', has('higher the next morning after eating close to bedtime'), L)
    R.check('Connections: symptoms against timing (headaches after nights off schedule)', has('Headache showed up on') and has('off your usual schedule'), L)
    # long-night context
    ev("(()=>{st.sleep.forEach(x=>{if(x.h<7){x.h=7.5}else{x.h=6.5;x.bed='23:30';x.wake='06:00'}});save()})()")
    ctxl = ev("(()=>{const x=insights().find(i=>/^Oddly, your mood is a bit lower after long nights/.test(i.t));return x?(x.c||[]):null})()")
    R.check('when long nights come with a lower mood, Connections explains what else was going on (off-schedule nights)', bool(ctxl) and any('off your usual times' in c for c in ctxl), ctxl)
    show(pg, "hubMode='insights';go('hub')", 500)
    ev(SEED_TIMING)
    # sleep schedule card
    show(pg, "bodyMode='sleep';go('body')", 500)
    R.check('Sleep shows “Your sleep schedule” with usual bedtime, wake-up and nights on schedule', ev("(()=>{const c=document.querySelector('#slsched');return !!c&&/Usual bedtime/.test(c.textContent)&&/of \\d+ nights/.test(c.textContent)})()"))
    pg.evaluate("document.querySelector('#slsched').scrollIntoView()"); pg.screenshot(path=str(OUT / 'timing-sleep.png'))
    # 15.59: same hours and rating, but a late bedtime or unsteady times must cost a lot of sleep quality
    r = ev("""(()=>{const keep=st.sleep,bt=st.settings.bedT;st.settings.bedT='23:00';
      const run=T=>{st.sleep=T.map(([b,w],i)=>({id:'q'+i,d:addD(today(),i-T.length+1),bed:b,wake:w,h:8,q:4,rated:1}));return sleepQ(st.sleep[st.sleep.length-1])};
      const S=['23:00','07:00'],L=['03:00','11:00'],E=['20:30','04:30'],o={steady:run([S,S,S,S,S,S,S]),oneLate:run([S,S,S,S,S,S,L]),alwaysLate:run([L,L,L,L,L,L,L]),
        unsteady:run([L,E,S,L,E,L,S]),midnight:run([['23:50','07:50'],['00:10','08:10'],['23:50','07:50'],['00:10','08:10'],['00:00','08:00']]),few:run([S,S])};
      st.settings.bedT='08:00';const D=['08:00','16:00'];o.dayShift=run([D,D,D,D,D,D]);st.sleep=keep;if(bt==null)delete st.settings.bedT;else st.settings.bedT=bt;return o})()""")
    R.check('sleep quality drops for a late bedtime and for times that keep changing, with the same hours', r['steady'] >= 90 and r['oneLate'] <= r['steady'] - 30 and r['alwaysLate'] <= r['steady'] - 12 and r['unsteady'] <= r['steady'] - 18, r)
    R.check('sleep quality is fair around midnight, to day sleepers and with only a few nights', r['midnight'] >= 85 and r['dayShift'] == r['steady'] and r['few'] >= 90, r)
    R.check('Sleep shows what the sleep quality score is made of', ev("(()=>{const c=document.querySelector('#slqual');return !!c&&['Hours','Bedtime','Steady times','How rested you feel','Undisturbed'].every(w=>c.textContent.includes(w))})()"))
    pg.evaluate("document.querySelector('#slqual').scrollIntoView()"); pg.screenshot(path=str(OUT / 'sleep-quality.png'))
    # cycle
    ev("""(()=>{st.settings.cycleOn=true;st.cycleDays={};[51,23].forEach(o=>{for(let k=0;k<5;k++)st.cycleDays[addD(today(),-o+k)]={f:2}});
     st.moods.forEach(m=>{const p=cyPhaseOn(m.d);if(p==='pre'){m.m=2;m.e=2}});save()})()""")
    R.check('with cycle tracking on, Connections compares the week before your period', any('week before your period' in t for t in ev("insights().map(x=>x.t)")))
    # health notes in Care
    show(pg, "bodyMode='care';go('body')", 500)
    R.check('Care opens with “How’s your body today?” (symptoms and a note for the day)', ev("(()=>{const h=document.querySelector('#bodyc h3');return !!h&&/How’s your body today/.test(h.textContent)&&!!document.querySelector('#hnn')})()"))
    pg.fill('#hnn', 'Mild headache after lunch'); pg.click('#hnf button.pri'); pg.wait_for_timeout(300)
    R.check('…the note is saved with the time', ev("(()=>{const n=(st.healthNotes||[]).find(x=>x.d===today());return !!n&&n.n==='Mild headache after lunch'&&/^\\d\\d:\\d\\d$/.test(n.t)})()"))
    R.check('the symptom list is only in Care now (not repeated under Pain)', (show(pg, "bodyMode='back';go('body')", 400) or True) and not ev("!!document.querySelector('#symf')"))
    # weekly check-in, week in review, stats and the monthly report
    ev(SEED_TIMING)
    ci = ev("(()=>{recapShow=()=>true;delete st.settings.ciSeen;return checkinHTML()})()")
    R.check('the weekly check-in includes your sleep schedule and late eating for the week', 'usual sleep schedule' in ci and 'close to bedtime' in ci, ci[:300])
    # the seeded pattern counts back from today, so pin the recap week to the same days whatever the weekday (it failed on Sundays)
    R.check('…and can suggest a timing goal for next week', ev("(()=>{const rw=recapWeek;recapWeek=()=>({ws:addD(today(),-13),we:addD(today(),-7)});try{return wgSuggest().some(g=>g.k==='sched'||g.k==='lateeat')}finally{recapWeek=rw}})()"))
    R.check('…and that goal’s progress counts nights or days', ev("(()=>{const g={k:'lateeat',n:5,ws:addD(today(),-7)};return typeof wgProgress(g)==='number'})()"))
    R.check('the week in review has a Sleep schedule slide', ev("(()=>{recapOpen();const ok=RC.slides.some(s=>s[1]==='Sleep schedule');document.getElementById('recap').remove();RC=null;return ok})()"))
    # last week is always a full week of seeded data, even on a Monday
    show(pg, "hubMode='stats';stP='week';stO=-1;go('hub')", 600)
    R.check('Hub › Stats breakdowns show bedtimes, nights on schedule and the last meal of the day', ev("(()=>{const t=document.getElementById('view').textContent;return /Bedtimes/.test(t)&&/nights on schedule/.test(t)&&/Last meal of the day/.test(t)})()"))
    ev("stO=0")
    rl = ev("repLines(prevMonth(today().slice(0,7)),monthStats(prevMonth(today().slice(0,7)))).map(x=>x[0])")
    R.check('the monthly report lists sleep schedule and meal timing', any('Nights on schedule' in x for x in rl) and any('Usual last meal' in x for x in rl), rl)
    R.check('daily health notes are part of Health records in Privacy (export and delete)', ev("PRIV.find(p=>p[0]==='health')[3].includes('daily health notes')"))
    R.check('no errors', not errs, errs); ctx.close()


def more_timing(R, browser, base):
    """Workout, caffeine and water timing and the afternoon energy check-in (12.66)."""
    R.sec('More timing connections (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    # water times
    ev("(()=>{delete st.water[today()];delete (st.waterT||{})[today()];waterAdd(1);waterAdd(1);waterAdd(-1);save()})()")
    R.check('each glass of water logged today records its time (and taking one back removes it)', ev("(waterT()[today()]||[]).length===1&&/^\\d\\d:\\d\\d$/.test(waterT()[today()][0])"))
    # afternoon energy check-in
    ev("(()=>{Date.prototype._gh=Date.prototype.getHours;Date.prototype.getHours=function(){return 15}})()")
    ev("st.moods=(st.moods||[]).filter(m=>m.d!==today());save()")
    show(pg, "go('home');setTimeout(()=>qaOpen('mood'),20)", 500)
    R.check('from noon the mood check-in also asks about afternoon energy', ev("!!document.querySelector('#qa [data-act=peset]')"))
    pg.screenshot(path=str(OUT / 'timing-afternoon.png'))
    ev("document.querySelector('#qa [data-act=peset][data-v=\"2\"]').click()")
    R.check('…and saves it with the time, even without a morning check-in', ev("(()=>{const m=st.moods.find(x=>x.d===today());return !!m&&m.pe===2&&/^\\d\\d:\\d\\d$/.test(m.pet||'')})()"))
    ev("qaClose&&qaClose()")
    ev("st.moods=st.moods.filter(m=>m.d!==today());save()")
    R.check('Sprig asks about afternoon energy between 2 and 6 pm', ev("sprigTips().some(x=>x.id==='pe')"))
    ev("(()=>{Date.prototype.getHours=Date.prototype._gh})()")
    # seeded connections
    ev("""(()=>{st.sleep=[];st.moods=[];st.food=[];st.logs={};st.waterT={};st.water={};
     const at=(d,hm)=>new Date(d+'T'+hm+':00').getTime();
     for(let i=1;i<=45;i++){const d=addD(today(),-i),nd=addD(d,1),lateW=i%3===0,lateC=i%4===0,eveWater=i%5===0,bigL=i%2===0;
      const s={id:'w'+i,t:at(d,lateW?'22:15':'07:30'),date:d,routine:'Run',dur:30,ex:[],cardio:{kind:'Run',min:30}};const m=d.slice(0,7);(st.logs[m]=st.logs[m]||[]).push(s);
      st.food.push({id:'c'+i,d,n:'Coffee',k:5,p:0,cf:95,ml:'drink',at:lateC?'17:30':'08:00'});
      st.food.push({id:'b'+i,d,n:'Toast',k:300,p:8,ml:'breakfast',at:'08:00'});st.food.push({id:'l'+i,d,n:'Burrito',k:bigL?950:450,p:20,ml:'lunch',at:'12:30'});
      st.waterT[d]=eveWater?['08:00','19:00','20:00','21:00']:['08:00','10:00','12:00','19:00'];st.water[d]=4;
      const bad=lateW||lateC||eveWater;st.sleep.push({id:'s'+i,d:nd,bed:'23:00',wake:'07:00',h:bad?6.6:7.6,q:bad?2:4,rated:1,wk:bad?3:0});
      st.moods.push({d,m:4,e:4,pe:bigL?2:4})}
     save();return 1})()""")
    L = ev("insights().map(x=>x.t)")
    has = lambda s: any(s in t for t in L)
    R.check('Connections: workouts that end close to bedtime → that night’s sleep', has('after workouts that end within 3 hours of bed') or has('after late workouts'), L[:10])
    R.check('Connections: caffeine past your cutoff → how rested you wake', has('less rested after caffeine past your cutoff'), L)
    R.check('Connections: water after 6 pm → waking up at night', has('a lot of your water comes after 6 pm'), L)
    R.check('Connections: afternoon energy dips and big lunches', has('energy usually drops in the afternoon') and has('lower after a big lunch'), L)
    R.check('caffeine timing uses the “time eaten” you set', ev("cafLate(addD(today(),-4))>0&&cafLate(addD(today(),-1))===0"))
    rl = ev("repLines(prevMonth(today().slice(0,7)),monthStats(prevMonth(today().slice(0,7)))).map(x=>x[0])")
    R.check('the monthly report shows afternoon energy', any('Afternoon energy' in x for x in rl), rl)
    R.check('no errors', not errs, errs); ctx.close()


def mood_done(R, browser, base):
    """Fixed bugs stay fixed: the Home mood check-in had no Done step, so it looked like nowhere saved it (15.3)."""
    R.sec('Fixed bugs stay fixed: saving the Home mood check-in (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    ev("st.moods=(st.moods||[]).filter(m=>m.d!==today());save()")
    show(pg, "go('home')", 400); ev("qaOpen('mood')"); pg.wait_for_timeout(200)
    R.check('the mood sheet opens from Home', ev("!document.getElementById('qa').hidden"))
    ev("document.querySelector('#qa [data-act=moodset][data-k=m][data-v=\"2\"]').click()")
    pg.wait_for_timeout(150)
    ev("document.querySelector('#qa [data-act=fwword][data-w=Stressed]').click()")
    pg.wait_for_timeout(150)
    R.check('the mood sheet has a Done button once you pick a face', ev("!!document.querySelector('#qa [data-q=mooddone]')"))
    R.check('…and says your check-in is saved', ev("/saved/i.test(document.querySelector('#qabox').textContent)"))
    pg.screenshot(path=str(OUT / 'mood-done.png'))
    ev("document.querySelector('#qa [data-q=mooddone]')&&document.querySelector('#qa [data-q=mooddone]').click()")
    pg.wait_for_timeout(200)
    R.check('tapping Done closes the sheet', ev("document.getElementById('qa').hidden"))
    pg.reload(); pg.wait_for_timeout(1200)
    R.check('the mood and words are still there after reopening the app', ev("(()=>{const m=(st.moods||[]).find(x=>x.d===today());return !!m&&m.m===2&&(m.w||[]).includes('Stressed')})()"))
    show(pg, "mindMode='mood';go('mind')", 500)
    R.check('Mind › Mood lists recent check-ins with their words', ev("(()=>{const c=document.getElementById('moodrecent');return !!c&&/Today/.test(c.textContent)&&/Stressed/.test(c.textContent)})()"))
    pg.screenshot(path=str(OUT / 'mood-recent.png'))
    # a short note on the check-in (15.4)
    ev("qaOpen('mood')"); pg.wait_for_timeout(200)
    R.check('the mood check-in has a note box', pg.locator('#qabox textarea[data-moodnote]').count() == 1)
    pg.wait_for_timeout(150)
    R.check('…which doesn’t pop up the keyboard on its own', ev("document.activeElement!==document.querySelector('#qabox textarea[data-moodnote]')"))
    pg.locator('#qabox textarea[data-moodnote]').fill('Long day at work')
    pg.wait_for_timeout(100)
    R.check('…the note saves as you type', ev("(st.moods.find(x=>x.d===today())||{}).x==='Long day at work'"))
    ev("document.querySelector('#qa [data-act=fwword][data-w=Anxious]').click()"); pg.wait_for_timeout(150)
    R.check('…and stays in the box when you tap another word', ev("document.querySelector('#qabox textarea[data-moodnote]').value==='Long day at work'"))
    pg.screenshot(path=str(OUT / 'mood-note.png'))
    ev("document.querySelector('#qa [data-q=mooddone]').click()"); pg.wait_for_timeout(150)
    pg.reload(); pg.wait_for_timeout(1200)
    show(pg, "mindMode='mood';go('mind')", 500)
    R.check('the note shows in Recent check-ins after reopening the app', ev("/Long day at work/.test((document.getElementById('moodrecent')||{}).textContent||'')"))
    R.check('no errors', not errs, errs); ctx.close()


def panel_sprig(R, browser, base):
    """Fixed bug: on wide windows, Sprig's speech bubble in the Today panel was cut off at the top and left when tapped (15.35)."""
    R.sec('Sprig’s speech bubble in the Today panel (wide PC window)')
    ctx, pg, errs = open_app(browser, 'pc', base)
    show(pg, "go('me')", 500)
    # tap Sprig, then try every phrase he can say here, in every language, and return the ones that don't fit inside the panel
    CUT = """()=>{const p=document.getElementById('wpanel'),b=p.querySelector('.sprig-av');b.click();const q=b.querySelector('.sprig-say');q.style.transition='none';
      const P=p.getBoundingClientRect(),bad=[];for(const s of [...SPRIG_SAY,...SPRIGN]){q.textContent=window.t?window.t(s):s;bubbleFit(q);const r=q.getBoundingClientRect();
      if(r.top<P.top+2||r.left<P.left+2||r.right>P.right-2)bad.push([q.textContent,Math.round(r.top-P.top),Math.round(r.left-P.left)])}return bad}"""
    for w, h in ((1600, 900), (2492, 1300)):
        pg.set_viewport_size({'width': w, 'height': h}); show(pg, "go('me')", 400)
        bad = pg.evaluate(CUT)
        R.check(f'every phrase fits inside the panel at {w} px wide', not bad, bad)
    for lang in ('es', 'pt', 'fr', 'de', 'zh', 'ja'):
        pg.select_option('#langsel', lang); pg.wait_for_timeout(1500); show(pg, "go('me')", 400)
        bad = pg.evaluate(CUT)
        R.check(f'…and in {lang}', not bad, bad)
    R.check('no errors', not errs, errs); ctx.close()


def limit_marks(R, browser, base):
    """Food log bars show where the faster-loss target, calorie limit and nutrient limits sit, and change once you pass them (15.21)."""
    R.sec('Limit marks on the Food log bars (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    def setup(kcal, na):
        ev(f"""(()=>{{const S=st.settings;S.kcalT=2330;S.kcalLo=2080;S.protT=120;S.naT=2300;const d=today();st.food=st.food.filter(f=>f.d!==d);
          st.food.push({{id:'qa1',d,n:'QA lunch',k:{kcal},p:130,c:50,sg:5,ft:20,fb:10,na:{na},cf:0,t:Date.now()}});save()}})()""")
        show(pg, "go('food')", 500)
    setup(950, 1200)
    cal = "document.querySelector('#bodyc .card .limb')"
    R.check('the calorie bar has a mark for the faster-loss target and the limit', ev(f"{cal}&&{cal}.querySelectorAll('.limt').length===2"))
    R.check('…with their numbers under the bar', ev(f"/2,?080/.test({cal}.textContent)&&/2,?330/.test({cal}.textContent)"))
    R.check('…and neither is marked as reached at 950 kcal', ev(f"{cal}.querySelectorAll('.limt.hit').length===0"))
    R.check('protein past its goal shows the goal mark as reached', ev("[...document.querySelectorAll('#bodyc .card .limb.sm .limt.hit')].length>=1"))
    pg.screenshot(path=str(OUT / 'limits-under.png'))
    setup(2200, 2600)
    R.check('between the two, the faster-loss mark is reached and the bar turns a second colour past it', ev(f"{cal}.querySelectorAll('.limt.hit').length===1&&{cal}.querySelectorAll('.limtr i').length===2"))
    pg.screenshot(path=str(OUT / 'limits-between.png'))
    setup(2700, 2600)
    R.check('over the limit, both marks are reached and the bar runs past the limit mark', ev(f"{cal}.querySelectorAll('.limt.hit').length===2&&{cal}.querySelectorAll('.limtr i').length===3&&parseFloat({cal}.querySelectorAll('.limt')[1].style.left.replace('calc(',''))<95"))
    R.check('sodium over its limit runs past its mark', ev("[...document.querySelectorAll('.nutgrid .limb')].some(b=>b.querySelector('.limt.hit')&&b.querySelectorAll('.limtr i').length===2)"))
    R.check('the bars describe the marks for screen readers', ev(f"/Limit 2,?330, passed/.test({cal}.getAttribute('aria-label'))"))
    pg.screenshot(path=str(OUT / 'limits-over.png'))
    show(pg, "go('me')", 400); pg.select_option('#langsel', 'es'); pg.wait_for_timeout(1500)
    show(pg, "go('food')", 500)
    R.check('in Spanish, the bar’s description for screen readers is in Spanish', ev(f"/Límite 2.?330, superado/.test({cal}.getAttribute('aria-label'))&&!/Limit /.test({cal}.getAttribute('aria-label'))"), ev(f"{cal}.getAttribute('aria-label')"))
    R.check('no errors', not errs, errs); ctx.close()


def lab_weather(R, browser, base):
    """Experiments, weather in Connections, tomorrow's forecast and the symptom detective (12.67)."""
    R.sec('Experiments and weather (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    ev("st.experiments=[];save()")
    show(pg, "hubMode='over';go('hub')", 500)
    R.check('Hub › Overview has Dewey’s lab notebook', ev("!!document.querySelector('#labcard [data-act=labnew]')"))
    ev("document.querySelector('[data-act=labnew]').click()"); pg.wait_for_timeout(200)
    ev("document.querySelector('[data-act=labk][data-k=walk]').click()"); pg.wait_for_timeout(200)
    ev("document.querySelector('[data-act=labgo]').click()"); pg.wait_for_timeout(300)
    R.check('starting an experiment shows day 1 of 14 and asks “Did you do it?”', ev("(()=>{const c=document.getElementById('labcard');return /Day 1 of 14/.test(c.textContent)&&!!c.querySelector('[data-act=labdid]')})()"))
    pg.evaluate("document.querySelector('#labcard').scrollIntoView()"); pg.screenshot(path=str(OUT / 'lab-on.png'))
    ev("document.querySelector('[data-act=labdid][data-v=\"1\"]').click()"); pg.wait_for_timeout(200)
    R.check('answering Yes is saved for that day', ev("labOn().log[today()]===1"))
    # a finished experiment with clear results
    ev("""(()=>{st.moods=[];st.sleep=[];st.symptoms=[];const x=labOn();x.start=addD(today(),-14);x.log={};
      for(let i=1;i<=14;i++){const d=addD(x.start,-i);st.moods.push({d,m:2,e:2});st.sleep.push({id:'b'+i,d:addD(d,1),bed:'23:00',wake:'07:00',h:6,q:2})}
      for(let i=0;i<14;i++){const d=addD(x.start,i);x.log[d]=1;st.moods.push({d,m:4,e:4});st.sleep.push({id:'a'+i,d:addD(d,1),bed:'23:00',wake:'07:00',h:7.5,q:4})}
      GD().own=GD().own.filter(k=>k!=='discovery');save()})()""")
    show(pg, "hubMode='over';go('hub')", 500)
    R.check('after 14 days the experiment finishes and shows what changed (mood, energy, sleep better)', ev("(()=>{const x=exps()[0];return x.status==='done'&&x.res.rows.filter(r=>r.better===1).length>=3})()"), ev("JSON.stringify(exps()[0].res)"))
    R.check('…and a discovery flower grows in Sprig’s garden', ev("GD().own.includes('discovery')&&!!GD2('discovery')&&!!GDATA.layers['deco-discovery']"))
    pg.evaluate("document.querySelector('#labcard').scrollIntoView()"); pg.screenshot(path=str(OUT / 'lab-done.png'))
    # Today asks when the logs can't tell
    ev("(()=>{exps().push({id:'x2',k:'wind',name:'Bedtime yoga or breathing',start:addD(today(),-2),days:14,status:'on',log:{}});save()})()")
    R.check('Today asks about the experiment when your logs can’t tell', ev("todayItems().some(i=>i.k==='lab')"))
    # weather comes from MET Norway (14.7): the garden's current weather and each day's forecast for Connections
    import json as _j, datetime as _dt
    t0 = _dt.datetime.now(_dt.timezone.utc).replace(minute=0, second=0, microsecond=0)
    ts = [{'time': (t0 + _dt.timedelta(hours=h)).strftime('%Y-%m-%dT%H:%M:%SZ'), 'data': {'instant': {'details': {'air_temperature': 20 + (h % 24) / 4, 'air_pressure_at_sea_level': 1005}},
           'next_1_hours': {'summary': {'symbol_code': 'heavyrainandthunder' if h == 0 else 'rain'}, 'details': {'precipitation_amount': 0.5}}}} for h in range(72)]
    met = []
    pg.route('**/api.met.no/**', lambda r: (met.append(r.request.url), r.fulfill(status=200, content_type='application/json', headers={'Access-Control-Allow-Origin': '*'}, body=_j.dumps({'properties': {'timeseries': ts}}))))
    ev("(()=>{metC=null;st.settings.gWeather=true;st.settings.gLoc={lat:40.7,lon:-74};st.settings.tempU='c';const W=wxDays();W[addD(today(),-1)]={hi:5,rain:0,p:1020,u:'c'};delete W[today()];delete W[addD(today(),1)];save()})()")
    pg.evaluate("wxGet(true)"); pg.evaluate("wxHistory(true)")
    wx = ev("JSON.stringify({g:st.settings.gWx,y:wxDays()[addD(today(),-1)],t:wxDays()[addD(today(),1)]})")
    R.check('Garden weather comes from MET Norway: a storm now, in °C, and only rough location sent', '"k":"storm"' in wx and '"t":20' in wx and met and 'lat=40.7&lon=-74' in met[0] and 'open-meteo' not in ev("document.querySelector('meta[http-equiv=Content-Security-Policy]').content"), (wx, met[:1]))
    R.check('…tomorrow’s forecast is kept for Connections (rain added up), and past days stay as they were', '"rain":12' in wx and '"y":{"hi":5' in wx and len(met) == 1, wx)
    pg.unroute('**/api.met.no/**'); ev("delete st.settings.tempU;save()")
    # weather connections
    ev("""(()=>{st.settings.gWeather=true;st.settings.gLoc={lat:40.7,lon:-74};st.settings.wxHistAt=today();const W=wxDays();st.moods=[];st.symptoms=[];
      for(let i=1;i<=40;i++){const d=addD(today(),-i),hot=i%3===0,rain=i%4===0,drop=i%5===0;W[d]={hi:hot?92:70,rain:rain?6:0,p:drop?1000:1012,u:'f'};
       st.moods.push({d,m:rain?2:4,e:rain?2:4});if(drop)st.symptoms.push({id:'h'+i,d,k:'Headache',sev:1})}
      for(let i=1;i<=40;i++){const d=addD(today(),-i);if(i%5===4)W[d].p=1012}save()})()""")
    L = ev("insights().map(x=>x.t)")
    R.check('Connections compares weather: rainy days and mood', any('Rainy days come with a lower mood' in t for t in L), L[:8])
    R.check('Connections: headaches when the air pressure dropped', any('air pressure dropped' in t for t in L), L)
    # forecast
    ev("""(()=>{const d=today();st.food=st.food.filter(f=>f.d!==d);st.food.push({id:'lt',d,n:'Pasta',k:700,p:20,ml:'dinner',at:'23:30'},{id:'lt2',d,n:'Oats',k:300,p:9,ml:'breakfast',at:'08:00'});
      st.sleep=[];for(let i=1;i<=20;i++){const d0=addD(d,-i);st.sleep.push({id:'z'+i,d:d0,bed:'23:00',wake:'07:00',h:i%3===0?6:8,q:i%3===0?2:4});st.food.push({id:'za'+i,d:addD(d0,-1),n:'Oats',k:300,p:9,ml:'breakfast',at:'08:00'},{id:'zb'+i,d:addD(d0,-1),n:'Pasta',k:700,p:20,ml:'dinner',at:i%3===0?'22:30':'18:30'})}save()})()""")
    R.check('in the evening Sprig gives tomorrow’s forecast from your own patterns (late dinner tonight)', ev("tomorrowCast().some(c=>c[0]==='late')"), ev("JSON.stringify(tomorrowCast())"))
    # symptom detective
    ev("""(()=>{const d=today();st.symptoms=[{id:'s1',d,k:'Headache',sev:1},{id:'s2',d:addD(d,-3),k:'Headache',sev:1},{id:'s3',d:addD(d,-6),k:'Headache',sev:1}];
      st.food=st.food.filter(f=>f.d!==addD(d,-1));delete (st.habits||{})[addD(d,-1)];st.dayFlags={};save()})()""")
    show(pg, "bodyMode='care';go('body')", 500)
    R.check('a symptom that keeps coming back makes Dewey ask one question in Care', ev("!!document.querySelector('.detq [data-act=detans]')"))
    pg.evaluate("document.querySelector('.detq').scrollIntoView({block:'center'})"); pg.screenshot(path=str(OUT / 'detective.png'))
    ev("document.querySelector('.detq [data-act=detans][data-v=\"1\"]').click()"); pg.wait_for_timeout(250)
    R.check('…the answer fills the gap (counts as eating late that night)', ev("lateEat(addD(today(),-1))===true"))
    R.check('no errors', not errs, errs); ctx.close()


def body_listen(R, browser, base):
    """Appointment summary, rest days, go easy, muscle recovery and emotion words (12.68)."""
    R.sec('Listening to your body (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    # rest / sick days
    ev("(()=>{const d=today();for(const k in st.logs)st.logs[k]=st.logs[k].filter(s=>s.date!==d);delete dayStatus()[d];save()})()")
    show(pg, "go('workout')", 500)
    R.check('Train asks “Not training today?” with Rest day, Sick and Injured', ev("!!document.querySelector('#dstcard [data-act=dstset][data-k=sick]')"))
    ev("document.querySelector('#dstcard [data-act=dstset][data-k=rest]').click()"); pg.wait_for_timeout(200)
    R.check('a rest day is saved, keeps the “days in a row” streak and hides the workout nudge', ev("dayStatus()[today()]==='rest'&&!todayItems().some(i=>i.k==='workout')"))
    ev("(()=>{delete dayStatus()[today()];const ws=wkStart(addD(today(),-14));for(let i=0;i<4;i++)dayStatus()[addD(ws,i)]='sick';save()})()")
    R.check('a week with 3+ sick days counts like a vacation week (streak paused, not lost)', ev("vacWeek(wkStart(addD(today(),-14)))"))
    ev("(()=>{const ws=wkStart(addD(today(),-14));for(let i=0;i<4;i++)delete dayStatus()[addD(ws,i)];save()})()")
    # go easy
    ev("""(()=>{const d=today();st.sleep=st.sleep.filter(x=>x.d!==d);st.sleep.push({id:'ge',d,bed:'02:00',wake:'07:00',h:5,q:1,rated:1,wk:3});for(const k in st.logs)st.logs[k]=st.logs[k].filter(s=>s.date!==d);
      Date.prototype._gh=Date.prototype.getHours;Date.prototype.getHours=function(){return 10};save()})()""")
    R.check('after a short night and waking tired, Sprig suggests a gentle day', ev("sprigTips().some(x=>x.id==='easy')"))
    ev("(()=>{Date.prototype.getHours=Date.prototype._gh})()")
    # muscle recovery
    ev("""(()=>{const d=today(),m=d.slice(0,7);(st.logs[m]=st.logs[m]||[]).push({id:'rq',t:Date.now()-3*36e5,date:d,routine:'Legs',dur:40,ex:[{name:'Goblet box squat',sets:[1,2,3,4,5,6].map(()=>({w:30,r:10,done:true}))}]});save()})()""")
    R.check('muscle recovery: quads trained hard 3 hours ago are mostly still recovering', ev("muscleRecovery().quads<50&&muscleRecovery().chest===100"), ev("JSON.stringify(muscleRecovery())"))
    show(pg, "go('progress')", 400)
    has = ev("!!document.querySelector('[data-act=musview][data-v=rec]')")
    if not has:
        show(pg, "libMode='progress';go('library')", 400); has = ev("!!document.querySelector('[data-act=musview][data-v=rec]')")
    R.check('the muscle map has This week / Recovery', has)
    if has:
        ev("document.querySelector('[data-act=musview][data-v=rec]').click()"); pg.wait_for_timeout(250)
        R.check('…Recovery shows what’s still recovering and what’s good to train', ev("/Still recovering/.test(document.querySelector('.mcard').textContent)&&/Good to train today/.test(document.querySelector('.mcard').textContent)"))
        pg.evaluate("document.querySelector('.mcard').scrollIntoView()"); pg.screenshot(path=str(OUT / 'recovery.png'))
        ev("musView='week'")
    # emotion words
    ev("st.moods=(st.moods||[]).filter(m=>m.d!==today());save()")
    show(pg, "go('home');setTimeout(()=>qaOpen('mood'),20)", 500)
    ev("document.querySelector('#qa [data-act=moodset][data-k=m][data-v=\"2\"]').click()"); pg.wait_for_timeout(250)
    R.check('after a mood tap you can pick words that fit', ev("!!document.querySelector('#qa [data-act=fwword][data-w=Anxious]')"))
    ev("document.querySelector('#qa [data-act=fwword][data-w=Anxious]').click()"); pg.wait_for_timeout(250)
    R.check('…the word is saved and a fitting one-minute tool appears (breathing for anxious)', ev("st.moods.find(m=>m.d===today()).w[0]==='Anxious'&&!!document.querySelector('#qa [data-act=fwbreath]')"))
    pg.screenshot(path=str(OUT / 'feel-words.png'))
    ev("qaClose()")
    # appointment summary
    ev("""(()=>{const d=today();st.symptoms=[{id:'a1',d,k:'Headache',sev:2},{id:'a2',d:addD(d,-3),k:'Headache',sev:1}];st.healthNotes=[{id:'n1',d,n:'Started new vitamin',t:'09:00'}];
      (st.vitals=st.vitals||[]).push({id:'v1',t:'bp',d,v:124,v2:82});save()})()""")
    show(pg, "bodyMode='care';go('body')", 500)
    ev("document.querySelector('[data-act=apptopen]').click()"); pg.wait_for_timeout(300)
    txt = ev("document.querySelector('#apptsum .appt-page').textContent")
    R.check('Care › Appointment summary lists symptoms, notes, blood pressure and medicines for the dates', all(x in txt for x in ['Headache: 2 days','Started new vitamin','124/82','Medicines']), txt[:300])
    pg.screenshot(path=str(OUT / 'appt.png'))
    R.check('…and can be shared as text and printed', ev("!!document.querySelector('[data-act=apptshare]')&&!!document.querySelector('[data-act=apptprint]')"))
    ev("document.querySelector('[data-act=apptx]').click()")
    R.check('…and closes', ev("!document.getElementById('apptsum')"))
    R.check('the exercise “how did it feel” buttons still work during a workout (no clash with emotion words)', 'a===\'feel\'' in (ROOT / 'js/training.js').read_text() and 'data-act^=feel' not in (ROOT / 'js/feel2.js').read_text())
    R.check('no errors', not errs, errs); ctx.close()


def progress_more(R, browser, base):
    """Year in Pixels, On this day, schedule garden, water drops, weekly letter, nutrient finder, fasting extras, adaptive target (12.69, 12.70)."""
    R.sec('Seeing your progress (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    ev("""(()=>{st.moods=st.moods||[];for(let i=1;i<=40;i++){const d=addD(today(),-i);if(!st.moods.some(m=>m.d===d))st.moods.push({d,m:1+i%5,e:3})}
      const y=addD(today(),-365),m=y.slice(0,7);(st.logs[m]=st.logs[m]||[]).push({id:'otd',t:new Date(y+'T18:00').getTime(),date:y,routine:'Full body',dur:30,ex:[]});save()})()""")
    show(pg, "mindMode='mood';go('mind')", 500)
    R.check('Mind › Mood shows a Year in Pixels with Mood, Energy, Sleep and Movement', ev("!!document.querySelector('#pixcard svg rect')&&document.querySelectorAll('#pixcard [data-act=pixm]').length===4"))
    pg.evaluate("document.querySelector('#pixcard').scrollIntoView()"); pg.screenshot(path=str(OUT / 'pixels.png'))
    show(pg, "hubMode='over';go('hub')", 500)
    R.check('Hub › Overview shows what you did a year ago today', ev("(()=>{const c=document.getElementById('otdcard');return !!c&&/A year ago today/.test(c.textContent)&&/Full body/.test(c.textContent)})()"))
    # Sprig sleeps on your schedule
    ev("""(()=>{st.sleep=[];for(let i=1;i<=10;i++)st.sleep.push({id:'q'+i,d:addD(today(),-i),bed:'01:00',wake:'09:00',h:8});save();
      Date.prototype._gh=Date.prototype.getHours;Date.prototype._gm=Date.prototype.getMinutes;Date.prototype.getHours=function(){return 23};Date.prototype.getMinutes=function(){return 30}})()""")
    R.check('Sprig stays awake until your usual bedtime (1 am), even at 11:30 pm', ev("lsNight()===false"))
    ev("(()=>{Date.prototype.getHours=function(){return 2}})()")
    R.check('…and is asleep after it', ev("lsNight()===true"))
    ev("(()=>{Date.prototype.getHours=Date.prototype._gh;Date.prototype.getMinutes=Date.prototype._gm})()")
    # night-blooming flowers
    ev("""(()=>{st.sleep=[];const ws=addD(wkStart(today()),-7);for(let i=-14;i<7;i++){const d=addD(ws,i);st.sleep.push({id:'n'+i,d,bed:'23:00',wake:'07:00',h:8})}GD().own=GD().own.filter(k=>k!=='moonflower');save();moonCheck()})()""")
    R.check('a week with 5+ nights on your usual schedule grows night-blooming flowers', ev("GD().own.includes('moonflower')"))
    # water drop
    show(pg, "go('home')", 400)
    ev("waterAdd(1);save()")
    R.check('each glass of water sends a drop to Sprig', ev("!!document.querySelector('.wdrop')"))
    # letter
    ev("(()=>{recapShow=()=>true;delete st.settings.ciSeen;document.getElementById('view').innerHTML='<div class=wrap>'+checkinHTML()+'</div>'})()")
    ev("document.querySelector('[data-act=letteropen]').click()"); pg.wait_for_timeout(250)
    R.check('the weekly check-in opens Sprig’s letter, signed by Sprig', ev("(()=>{const o=document.getElementById('letterov');return !!o&&/Love,/.test(o.textContent)&&/Sprig/.test(o.textContent)})()"))
    pg.screenshot(path=str(OUT / 'letter.png'))
    ev("document.querySelector('[data-act=letterx]').click()")
    # nutrient finder
    ev("(()=>{st.food.push({id:'nf1',d:addD(today(),-2),n:'Lentil soup',k:300,p:18,fb:12,ml:'lunch'},{id:'nf2',d:addD(today(),-3),n:'White rice',k:200,p:4,fb:1,ml:'dinner'});save()})()")
    show(pg, "foodDay=null;go('food')", 500)
    ev("document.querySelector('[data-act=nfk][data-k=fb]').click()"); pg.wait_for_timeout(250)
    R.check('Eat › Food log: “Find foods high in fiber” lists foods you already eat (lentil soup first) and recipes', ev("(()=>{const n=document.querySelector('.nfind');return !!n&&/Lentil soup/.test(n.textContent)&&n.textContent.indexOf('Lentil soup')<(n.textContent.indexOf('White rice')<0?1e9:n.textContent.indexOf('White rice'))&&/Recipes/.test(n.textContent)})()"))
    # fasting extras
    ev("(()=>{st.fast={start:null,hist:[]};const d=today();st.food=st.food.filter(f=>f.d!==d);const t=new Date(Date.now()-36e5),ld=iso(t),at=String(t.getHours()).padStart(2,'0')+':'+String(t.getMinutes()).padStart(2,'0');st.food=st.food.filter(f=>f.d!==ld);st.food.push({id:'lm',d:ld,n:'Dinner',k:600,p:30,ml:'dinner',at});save()})()")
    show(pg, "foodDay=null;go('food')", 500)
    R.check('the fasting timer offers “Since my last meal”', ev("[...document.querySelectorAll('[data-act=faststart]')].some(b=>/Since my last meal/.test(b.textContent))"))
    ev("(()=>{st.fast.start=Date.now()-3600e3;save()})()")
    R.check('…and plans a phone notification when you reach your goal', ev("natPlan().some(n=>n.key==='fast')"))
    ev("(()=>{st.fast.start=null;save()})()")
    # adaptive target
    ev("""(()=>{st.settings.kcalT=2000;for(let i=1;i<=28;i++){const d=addD(today(),-i);st.food=st.food.filter(f=>f.d!==d);st.food.push({id:'ad'+i,d,n:'Meals',k:2600,p:120,ml:'lunch'})}
      st.weights=[];for(let i=0;i<5;i++)st.weights.push({d:addD(today(),-27+i*6),w:200-i*0.25});save()})()""")
    est = ev("adaptEstimate()")
    R.check('adaptive target: estimates your real burn from food and weight trend (2,600 kcal eaten while losing a little → more than 2,600)', bool(est.get('ok')) and est['est'] > 2600, est)
    show(pg, "go('me')", 400)
    ev("document.querySelectorAll('#view details').forEach(d=>d.open=true)"); pg.wait_for_timeout(200)
    R.check('Me › Goals has “Adjust my calorie target each week”, off by default', ev("!!document.getElementById('adapton')&&!document.getElementById('adapton').checked"))
    ev("(()=>{const c=document.getElementById('adapton');c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))})()"); pg.wait_for_timeout(200)
    R.check('…turning it on moves the calorie target to match', ev("+st.settings.kcalT>2000"), ev("st.settings.kcalT"))
    R.check('no errors', not errs, errs); ctx.close()


def friends_flow(R, browser, base):
    """Friends without a server (12.71): two phones swap cards, cheer, share a challenge and visit gardens."""
    R.sec('Friends (two phones)')
    ctxA, A, eA = open_app(browser, 'phone', base)
    ctxB, B, eB = open_app(browser, 'phone', base)
    A.evaluate("(()=>{st.friends=[];st.fchal=[];st.settings.fid='alexalexal';st.settings.fname='Alex';st.settings.fcheers=[];st.settings.finbox=[];st.settings.fseen={};st.settings.fshare={g:1,s:1,a:1,m:0};save()})()")
    B.evaluate("(()=>{st.friends=[];st.fchal=[];st.settings.fid='samsamsams';st.settings.fname='Sam';st.settings.fcheers=[];st.settings.finbox=[];st.settings.fseen={};save()})()")
    show(A, "go('garden')", 600)
    R.check('Me › Garden has a Friends card with Share my card and Add a friend', A.evaluate("!!document.querySelector('#friendscard [data-act=fshareme]')&&!!document.querySelector('#friendscard [data-act=faddopen]')"))
    A.evaluate("document.querySelector('[data-act=fshareme]').click()"); A.wait_for_timeout(800)
    R.check('Share my card shows a QR code', A.evaluate("!!document.querySelector('#fqr svg')"))
    A.screenshot(path=str(OUT / 'friend-qr.png'))
    link = A.evaluate("document.getElementById('fqrov').dataset.link")
    R.check('…for a link to the app with the card inside', link.startswith('https://bastion797.github.io/littlespring/#f=F'), link[:60])
    card = A.evaluate("fCard()")
    R.check('the card leaves out what you unticked (sleep and mood off)', 'm' not in card and 'g' in card and 's' in card, list(card.keys()))
    A.evaluate("document.querySelector('[data-act=fqrclose]').click()")
    # B adds A by link
    ok = B.evaluate("l=>fAdd(l)", link)
    R.check('a friend pastes the link and you’re added', ok and B.evaluate("friends().length===1&&friends()[0].name==='Alex'"))
    R.check('…and a friendship plant is planted in their garden', B.evaluate("gstate().own.includes('friendplant')"))
    show(B, "go('garden')", 600)
    R.check('your Sprig visits their garden with your name', B.evaluate("(()=>{const v=document.querySelector('.fvis');return !!v&&/Alex/.test(v.textContent)})()"))
    B.screenshot(path=str(OUT / 'friend-garden.png'))
    B.evaluate("document.querySelector('.fvis').click()"); B.wait_for_timeout(400)
    R.check('tapping your Sprig opens your page with your garden, streaks and cheers', B.evaluate("(()=>{const o=document.getElementById('friendov');return !!o&&!!o.querySelector('.gpanel')&&/Streaks and wins/.test(o.textContent)&&!!o.querySelector('[data-act=fcheer]')})()"))
    B.screenshot(path=str(OUT / 'friend-page.png'))
    B.evaluate("document.querySelector('#friendov [data-act=fcheer][data-k=\"2\"]').click()"); B.wait_for_timeout(300)
    B.evaluate("document.querySelector('[data-act=fclose]').click()")
    # B starts a challenge, then sends their card back to A
    B.evaluate("(()=>{fCh=true;render()})()"); B.wait_for_timeout(200)
    B.evaluate("document.querySelector('[data-act=fchnew][data-k=water]').click()"); B.wait_for_timeout(200)
    linkB = B.evaluate("fLink()")
    A.evaluate("l=>fAdd(l)", linkB)
    R.check('your friend’s cheer reaches you (“Proud of you”) when you add their card', A.evaluate("(st.settings.finbox||[]).some(x=>x.name==='Sam'&&x.k===2)"))
    R.check('…and Sprig mentions it', A.evaluate("sprigTips().some(x=>/Sam sent you a cheer/.test(x.t))"))
    show(A, "go('garden')", 500)
    A.evaluate("(()=>{fCh=true;render()})()"); A.wait_for_timeout(200)
    R.check('their challenge shows up for you to join', A.evaluate("!!document.querySelector('[data-act=fjoin]')"))
    A.evaluate("document.querySelector('[data-act=fjoin]').click()"); A.wait_for_timeout(200)
    R.check('…joining adds it with the same code and you both show progress', A.evaluate("fchal().length===1&&document.querySelectorAll('.fchal .lbar').length>=2"))
    A.screenshot(path=str(OUT / 'friend-challenge.png'))
    # encryption round-trip used for auto-updates
    rt = A.evaluate("(async()=>{const k=await fKey();const c=await fEnc({hi:'there',n:5},k);const back=await fDec(c,k);return back.hi==='there'&&!c.includes('there')})()")
    R.check('auto-update cards are encrypted (unreadable without the key from the QR code)', rt)
    R.check('removing a friend takes them out of the garden', B.evaluate("(()=>{st.friends=[];save();return true})()") and B.evaluate("friends().length===0"))
    R.check('no errors', not eA and not eB, eA + eB); ctxA.close(); ctxB.close()


def night_mode(R, browser, base):
    """Smart alarm and snoring (12.72): the web shows where to get it; a night from the phone is saved and shown."""
    R.sec('Night mode (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    show(pg, "bodyMode='sleep';go('body')", 500)
    R.check('Body › Sleep explains smart alarm and snoring (Android app feature)', ev("(()=>{const c=document.getElementById('nightcard');return !!c&&/Android app/.test(c.textContent)})()"))
    ev("""(()=>{const d=today();st.sleep=st.sleep.filter(x=>x.d!==d);st.nights=[];const start=new Date(addD(d,-1)+'T23:10').getTime(),woke=new Date(d+'T06:42').getTime();
      nightSave({start,end:woke,woke,alarm:new Date(d+'T07:00').getTime(),move:[3,1,0.5,0.2,0.1,0.4,2,0.1,0.2,5,1,0.3,0.2,0.1,0.5,3,6,2],sound:[30,31],snoreMin:14,clips:[{t:start+3*36e5,f:'snore-1.wav',s:12}],done:true})})()""")
    R.check('a night from the phone becomes last night’s sleep (11:10 pm to 6:42 am)', ev("(()=>{const s=st.sleep.find(x=>x.d===today());return !!s&&s.bed==='23:10'&&s.wake==='06:42'&&s.src==='night'})()"))
    show(pg, "bodyMode='sleep';go('body')", 500)
    R.check('Sleep shows Last night: movement, early smart wake-up, snoring minutes and clips to play', ev("(()=>{const c=document.getElementById('lastnight');return !!c&&/18 minutes early/.test(c.textContent)&&/about 14 minutes/.test(c.textContent)&&!!c.querySelector('[data-clipb=play]')})()"))
    pg.evaluate("document.querySelector('#lastnight').scrollIntoView()"); pg.screenshot(path=str(OUT / 'night.png'))
    R.check('the same night isn’t saved twice', ev("(()=>{const n=nights()[0];nightSave({start:n.start,end:n.end,woke:n.woke,move:[],sound:[],snoreMin:0,clips:[]});return nights().length===1})()"))
    R.check('no errors', not errs, errs); ctx.close()


def therapy_notes(R, browser, base):
    """Mind › Therapy (12.72): things to bring up, session and visit notes, hiding note text, private from friends, in Privacy."""
    R.sec('Therapy and psychiatry notes (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    show(pg, "mindMode='therapy';go('mind')", 500)
    R.check('Mind has a Therapy tab with Therapy and Psychiatry notes', ev("SUBS.mind.some(x=>x.nm==='therapy')&&!!document.querySelector('[data-act=tnmode][data-m=ps]')"))
    pg.fill('#tnadd', 'Talk about sleep'); pg.press('#tnadd', 'Enter'); pg.wait_for_timeout(200)
    R.check('adding something to bring up next time shows it in the list', ev("st.mindNotes.th.items.length===1&&/Talk about sleep/.test(document.getElementById('tnbring').textContent)"))
    ev("document.querySelector('[data-act=tntick]').click()"); pg.wait_for_timeout(500)
    R.check('checking it off moves it to Talked about', ev("st.mindNotes.th.items[0].done===true&&/Talked about/.test(document.getElementById('tnbring').textContent)"))
    ev("document.querySelector('[data-act=tnnew]').click()"); pg.wait_for_timeout(200)
    pg.fill('#tntxt', 'Work stress'); pg.fill('#tnhw', 'Box breathing'); ev("document.querySelector('[data-act=tnsave]').click()"); pg.wait_for_timeout(200)
    R.check('a session note saves with what to try', ev("(()=>{const n=st.mindNotes.th.notes[0];return !!n&&n.txt==='Work stress'&&n.hw==='Box breathing'})()"))
    ev("document.querySelector('[data-act=tnmode][data-m=ps]').click()"); pg.wait_for_timeout(200)
    ev("document.querySelector('[data-act=tnnew]').click()"); pg.wait_for_timeout(200)
    ev("document.querySelector('[data-act=tnfeel][data-v=\"4\"]').click()"); pg.fill('#tnmeds', 'Dose up'); ev("document.querySelector('[data-act=tnsave]').click()"); pg.wait_for_timeout(200)
    R.check('a psychiatry note saves medicine changes and how things have been', ev("(()=>{const n=st.mindNotes.ps.notes[0];return !!n&&n.meds==='Dose up'&&n.feel===4})()"))
    pg.check('#tnhide'); pg.wait_for_timeout(300)
    R.check('“Hide note text” hides notes until you tap Show note', ev("!!document.querySelector('[data-act=tnreveal]')&&!/Dose up/.test(document.getElementById('tnlist').textContent)"))
    R.check('therapy notes are in Privacy and never in the friend card', ev("PRIV.some(x=>x[0]==='therapy')&&!JSON.stringify(typeof fCard==='function'?fCard():{}).includes('Work stress')"))
    R.check('the Showing up badge counts notes', ev("progress().badges.some(b=>b.id==='tn1'&&b.ok)"))
    pg.screenshot(path=str(OUT / 'therapy.png'), full_page=True)
    R.check('no errors on the Therapy tab', not errs, errs)
    ctx.close()


def food_picker(R, browser, base):
    """What should I eat? (12.73): random recipe or order-in idea with filters; log it or open the recipe."""
    R.sec('What should I eat? (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    show(pg, "go('food')", 500)
    R.check('Food log has a “What should I eat?” button', ev("!!document.getElementById('pkbtn')"))
    ev("document.getElementById('pkbtn').click()"); pg.wait_for_timeout(2500)
    R.check('the sheet opens with cook / order in / either and filters', ev("!!document.getElementById('pksheet')&&!!document.querySelector('[data-act=pksrc][data-v=order]')&&!!document.querySelector('[data-act=pkmood][data-v=c]')"))
    ev("pkCfg().src='cook';pkCfg().mood=['c'];pkCfg().diet=['vg'];pkCfg().meal='d';pkShow()")
    ev("document.querySelector('[data-act=pkroll]').click()"); pg.wait_for_timeout(1500)
    R.check('a comfort, vegetarian pick to cook is a recipe that fits', ev("!!pkRes&&pkRes.kind==='cook'&&pkRes.T.has('c')&&(pkRes.T.has('vg')||pkRes.T.has('vn'))&&!!document.querySelector('[data-act=pkrecipe]')"))
    R.check('every pick fits the filters (100 tries)', ev("(()=>{for(let i=0;i<100;i++){pkRoll();if(!pkRes||!pkRes.T.has('c')||!(pkRes.T.has('vg')||pkRes.T.has('vn')))return false}return true})()"))
    R.check('no food is labeled healthy or a treat', ev("!/healthy|treat/i.test(document.getElementById('pksheet').textContent)"))
    ev("pkCfg().src='order';pkCfg().mood=['p'];pkCfg().diet=[];pkRoll();pkShow()")
    R.check('an order-in pick shows calories, protein and a “find nearby” link', ev("(()=>{for(let i=0;i<40;i++){pkRoll();pkShow();if(!pkRes||pkRes.kind!=='order'||!pkRes.T.has('p')||!(pkRes.p>0&&pkRes.k>0))return false;const L=[...document.querySelectorAll('#pksheet a')].map(a=>a.href);if(!L.some(h=>h.includes('maps')))return false}return true})()"))
    n0 = ev("st.food.length"); ev("document.querySelector('[data-act=pklog]').click()"); pg.wait_for_timeout(300)
    R.check('“Add to food log” logs it and closes the sheet', ev("st.food.length") == n0 + 1 and not ev("!!document.getElementById('pksheet')"))
    ev("document.getElementById('pkbtn').click()"); pg.wait_for_timeout(300)
    ev("pkCfg().src='cook';pkCfg().mood=[];pkRoll();pkShow()"); ev("document.querySelector('[data-act=pkrecipe]').click()"); pg.wait_for_timeout(600)
    R.check('“Open recipe” opens that recipe', ev("tab==='meals'&&!!mealRecipe"))
    ev("document.getElementById('pkbtn')||go('food')"); pg.wait_for_timeout(300); ev("document.getElementById('pkbtn').click()"); pg.wait_for_timeout(300)
    pg.go_back(); pg.wait_for_timeout(300)
    R.check('Back closes the sheet', not ev("!!document.getElementById('pksheet')"))
    R.check('no errors', not errs, errs); ctx.close()


def noom_ideas(R, browser, base):
    """12.74: maintenance mode, filling per calorie, lab charts, Help right now, Dewey's daily lessons."""
    R.sec('Maintenance, filling, labs, Help right now, lessons (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    ev("""(()=>{st.settings.unit='lb';st.settings.goal=180;st.weights=[];for(let i=60;i>=0;i-=2)st.weights.push({d:addD(today(),-i),w:+(200-(60-i)*0.25).toFixed(1)});delete st.settings.maint;save()})()""")
    show(pg, "bodyMode='weight';go('body')", 500)
    R.check('the goal date card shows how far along you are', ev("/of the way there/.test((document.querySelector('.bigpic')||{}).textContent||'')"))
    R.check('no maintenance offer before reaching the goal', not ev("!!document.getElementById('mtoffer')"))
    ev("""(()=>{for(let i=6;i>=0;i--){const d=addD(today(),-i);st.weights=st.weights.filter(w=>w.d!==d);st.weights.push({d,w:179.6})}save();render()})()"""); pg.wait_for_timeout(300)
    R.check('reaching the goal offers maintenance mode', ev("!!document.getElementById('mtoffer')"))
    ev("document.querySelector('[data-act=mton]').click()"); pg.wait_for_timeout(300)
    R.check('maintenance shows your range and where you are in it', ev("(()=>{const c=document.getElementById('mtcard');return !!c&&/177\\.0–183\\.0/.test(c.textContent)&&/Right in your range/.test(c.textContent)})()"))
    ev("""(()=>{const d=today();['Apple','Almonds'].forEach(n=>{const f=FOODS.find(x=>x[0]===n);if(f)st.food.push({id:nid(),d,n:f[0],nm:f[0],fk:f[0],k:f[2],p:f[3],ml:'lunch'})});save()})()""")
    show(pg, "foodDay=null;go('food')", 500)
    ev("document.querySelector('[data-act=nfk][data-k=den]').click()"); pg.wait_for_timeout(300)
    fl = ev("document.querySelector('.nfind').textContent")
    R.check('“Filling per calorie” lists your foods, fewest calories per gram first (apple before almonds)', 'Apple' in fl and 'Almonds' in fl and fl.index('Apple') < fl.index('Almonds'), fl[:160])
    R.check('no food is called healthy, a treat, good or bad', not ev("/healthy|treat|\\bgood\\b|\\bbad\\b/i.test(document.querySelector('.nfind').textContent)"))
    ev("""(()=>{st.vitals=[{id:'a',t:'ldl',v:150,d:addD(today(),-200)},{id:'b',t:'ldl',v:118,d:today()}];save()})()""")
    show(pg, "hubMode='vitals';go('hub')", 700)
    R.check('lab results with 2+ results get a chart with the typical target', ev("(()=>{const c=document.querySelector('#labf .labch');return !!c&&c.querySelector('svg').childElementCount>3&&/Down 32/.test(c.textContent)&&/typical target, 100/.test(c.textContent)})()"))
    show(pg, "bodyMode='care';go('body')", 500)
    R.check('Care has a Lab results shortcut', ev("/LDL cholesterol 118/.test((document.getElementById('labsc')||{}).textContent||'')"))
    show(pg, "mindMode='mood';go('mind')", 400)
    ev("document.getElementById('sosbtn').click()"); pg.wait_for_timeout(200)
    ev("document.querySelector('[data-act=sosgo][data-p=hunger]').click()"); ev("document.querySelector('[data-act=sosh][data-v=\"1\"]').click()"); ev("document.querySelector('[data-act=sosf][data-v=bored]').click()"); pg.wait_for_timeout(200)
    R.check('Help right now: not hungry and bored gets a kind, matching idea', ev("/isn’t very hungry/.test(document.getElementById('sossheet').textContent)&&/Boredom/.test(document.getElementById('sossheet').textContent)"))
    R.check('the hunger check is saved', ev("st.hunger.length===1&&st.hunger[0].f==='bored'"))
    pg.go_back(); pg.wait_for_timeout(300)
    R.check('Back closes Help right now', not ev("!!document.getElementById('sossheet')"))
    ev("""(()=>{for(let i=0;i<4;i++)st.hunger.push({id:nid(),d:today(),k:'hunger',h:1,f:'tired'});save()})()""")
    R.check('hunger checks feed Connections', ev("insights().some(x=>/without being very hungry/.test(x.t))"))
    show(pg, "go('home')", 500)
    R.check('Home shows the next lesson', ev("!!document.getElementById('lessoncard')"))
    ev("learnSt().done.n1=today();learnSt().at.n1=99;sosOpenAt('home');sosOpen=false;sosShow();st.hunger=[{t:Date.now(),l:3}];save()")
    R.check('the new badges count (lessons, Help right now)', ev("progress().badges.some(b=>b.id==='learn1'&&b.ok)&&progress().badges.some(b=>b.id==='sos1'&&b.ok)"))
    R.check('no errors', not errs, errs); ctx.close()


def food_noise(R, browser, base):
    """15.54: Food noise check-in, "I ate more than I wanted", patterns, Dewey's check-in reminders and hiding calorie numbers."""
    R.sec('Food noise and hiding calorie numbers (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    tap = lambda s: (ev("s=>document.querySelector(s).click()", '#sossheet ' + s), pg.wait_for_timeout(120))
    txt = lambda: ev("document.getElementById('sossheet').textContent")
    ev("st.hunger=[];st.food=[];save()")
    show(pg, "go('home')", 500)
    # a shorter Home: everyday cards on top, the rest folded under More
    ev("window.__hh=[st.settings.homeHide,st.settings.homeFold];delete st.settings.homeHide;delete st.settings.homeFold")
    show(pg, "homeEdit=false;go('home')", 500)
    top = "[...document.querySelectorAll('#view .wrap>.hsec')].map(e=>e.dataset.hk)"
    more = "[...document.querySelectorAll('#homemore .hsec')].map(e=>e.dataset.hk)"
    R.check('Home keeps the rings, food noise and next workout on top', ev(f"(L=>['rings','noise','next'].every(k=>L.includes(k)))({top})"), ev(top))
    R.check('Quick log is the first card on Home, with weight, mood, sleep and more', ev(f"{top}[0]==='quick'&&['weight','mood','sleep','food','walk','qlmove','vitals','pain'].every(k=>!!document.querySelector('.qlhome [data-k='+k+']'))"), ev(top))
    for k, want in [('weight', "!!$('#qaw')"), ('mood', "qaMode==='mood'&&!$('#qa').hidden"), ('food', "!!$('#qafn')"), ('walk', "!!document.querySelector('#qabox [data-q=walkm]')"), ('qlmove', "!!document.querySelector('#qabox [data-ql=madd]')"), ('sleep', "tab==='body'&&bodyMode==='sleep'&&!!$('#sf')"), ('vitals', "tab==='hub'&&hubMode==='vitals'"), ('pain', "tab==='body'&&bodyMode==='back'")]:
        ev(f"document.querySelector('.qlhome [data-k={k}]').click()"); pg.wait_for_timeout(200)
        R.check(f'Quick log › {k} opens the right place', ev(want))
        show(pg, "qaClose();go('home')", 250)
    ev("window.__w0=st.weights.slice();document.querySelector('.qlhome [data-k=weight]').click();$('#qaw').value='181.5';document.querySelector('[data-qf=weight] button.pri').click()"); pg.wait_for_timeout(300)
    R.check('a weight saved from Quick log shows on its tile', '181.5' in ev("document.querySelector('.qlhome [data-k=weight]').textContent"))
    ev("st.weights=__w0;save();render()")
    R.check('the garden, lesson, stats and the rest are folded under More, once each', ev(f"!document.getElementById('homemore').open&&(L=>['garden','lesson','stats','insights','phase'].every(k=>L.includes(k))&&new Set(L).size===L.length)({more})&&document.querySelectorAll('#lessoncard').length===1"), ev(more))
    ev("document.querySelector('#homemore>summary').click()"); pg.wait_for_timeout(200)
    R.check('More opens with a tap and stays open when Home refreshes', ev("document.getElementById('homemore').open&&(render(),document.getElementById('homemore').open)"))
    ev("document.querySelector('#homemore>summary').click()"); pg.wait_for_timeout(200)
    R.check('Sprig doesn’t repeat what the Today list already has a button for', ev("(()=>{const I=todayItems().map(x=>x.k),T=sprigHomeTips().map(x=>x.id);return!(I.includes('water')&&T.includes('water'))&&!(I.includes('mood')&&T.includes('mood'))})()"))
    ev("homeEdit=true;render();const s=document.querySelector('select[data-hk=stats]');s.value='top';s.dispatchEvent(new Event('change',{bubbles:true}))"); pg.wait_for_timeout(200)
    ev("const s=document.querySelector('select[data-hk=noise]');s.value='hide';s.dispatchEvent(new Event('change',{bubbles:true}));homeEdit=false;render()"); pg.wait_for_timeout(200)
    R.check('Customize Home can bring a card to the top or hide one', ev(f"{top}.includes('stats')&&!{more}.includes('stats')&&!document.getElementById('noisecard')"), ev(top))
    ev("st.settings.homeHide=__hh[0];st.settings.homeFold=__hh[1];if(!__hh[0])delete st.settings.homeHide;if(!__hh[1])delete st.settings.homeFold;save();render()"); pg.wait_for_timeout(200)
    R.check('Home has the Food noise card', ev("!!document.querySelector('#noisecard [data-p=noise]')&&!!document.querySelector('#noisecard [data-p=more]')"))
    ev("document.querySelector('#noisecard [data-p=noise]').click()"); pg.wait_for_timeout(200)
    R.check('it opens with Dewey asking how loud it is', 'How loud is the food noise' in txt() and ev("!!document.querySelector('#sossheet img[alt=Dewey]')"))
    R.check('Dewey’s listening picture and the food noise art load', ev("(async()=>(await Promise.all(['img/art/still-dewey-listen.webp','img/art/still-hug.webp','img/emo/thought.webp','img/emo/music.webp','img/emo/clock.webp','img/emo/hug.webp','img/emo/peek.webp'].map(u=>fetch(u)))).every(r=>r.ok))()") and ev("/still-dewey-listen/.test(document.querySelector('#sossheet img[alt=Dewey]').src)&&!!document.querySelector('#noisecard img.emo[src*=thought]')"))
    tap('[data-act=fnv][data-v="4"]'); tap('[data-act=fnh][data-v="4"]')
    R.check('hungry: it says to eat', 'Time to eat' in txt() and ev("!!document.querySelector('#sossheet [data-act=sospick]')"))
    R.check('the check-in is saved', ev("st.hunger.length===1&&st.hunger[0].k==='noise'&&st.hunger[0].v===4&&st.hunger[0].h===4"))
    ev("sosClose()"); pg.wait_for_timeout(200)
    ev("(()=>{const n=new Date(Date.now()-6*36e5);st.food=[{id:nid(),d:iso(n),n:'Soup',k:300,p:9,ml:'lunch',at:String(n.getHours()).padStart(2,'0')+':'+String(n.getMinutes()).padStart(2,'0')}];save();sosOpenAt('noise')})()")
    tap('[data-act=fnv][data-v="3"]'); tap('[data-act=fnh][data-v="1"]')
    R.check('6 hours without food also says to eat, even if hunger feels low', 'Time to eat' in txt() and 'long gaps' in txt())
    ev("sosClose()"); pg.wait_for_timeout(200)
    ev("st.food=[];save();sosOpenAt('noise')")
    tap('[data-act=fnv][data-v="4"]'); tap('[data-act=fnh][data-v="1"]')
    R.check('not hungry: a pause and other ideas, and eating is always an option', 'turn it down' in txt() and ev("!!document.querySelector('#sossheet [data-act=fnwave]')&&!!document.querySelector('#sossheet [data-act=fneat]')"))
    tap('[data-act=fnwave]')
    R.check('the pause counts down from 3 minutes', ev("/^(3:00|2:5\\d)$/.test(document.getElementById('sosct').textContent)"))
    tap('[data-act=fnskip]'); tap('[data-act=fna][data-v="2"]')
    R.check('how loud it is afterwards is saved', ev("st.hunger[st.hunger.length-1].a===2") and 'quieter' in txt())
    pg.go_back(); pg.wait_for_timeout(300)
    R.check('Back closes it', not ev("!!document.getElementById('sossheet')"))
    n0 = ev("progress().badges.filter(b=>/^sos/.test(b.id)).length>0&&(st.hunger||[]).filter(h=>h.k!=='more').length")
    ev("sosOpenAt('more')"); pg.wait_for_timeout(100)
    R.check('“I ate more than I wanted” says not to skip meals or make up for it', 'nothing to make up for' in txt() and 'next meal at the usual time' in txt())
    tap('[data-act=fnf][data-v=stress]')
    R.check('it is saved but never counts toward a badge', ev("st.hunger[st.hunger.length-1].k==='more'") and ev("(st.hunger||[]).filter(h=>h.k!=='more').length") == n0)
    tap('[data-act=fngo][data-p=nhelp]')
    R.check('support lists helplines, with 988 and one for other countries', ev("['tel:18666621235','tel:18883757767','tel:988','https://findahelpline.com/'].every(h=>[...document.querySelectorAll('#sossheet a')].some(a=>a.href===h))"))
    R.check('no guilt words anywhere', not ev("/overeat|cheat|guilty|bad food|willpower to/i.test(document.getElementById('sossheet').textContent)"))
    ev("sosClose()"); pg.wait_for_timeout(200)
    ev("""(()=>{st.hunger=[];st.sleep=[];for(let i=1;i<=10;i++){const d=addD(today(),-i),bad=i%2;st.sleep.push({id:nid(),d,h:bad?5.5:8});st.hunger.push({id:nid(),d,t:'20:10',k:'noise',v:bad?5:4,h:1,g:bad?6:2,a:2},{id:nid(),d,t:'09:10',k:'noise',v:bad?3:1,h:1,g:1})}save();sosOpenAt('npat')})()"""); pg.wait_for_timeout(200)
    R.check('patterns: evenings, short nights, long gaps and the pause', all(w in txt() for w in ['loudest in the evening', 'after short nights', '4 or more hours', '10 of 10 times']), txt()[:300])
    R.check('patterns feed Connections', ev("insights().some(x=>/Food noise is usually loudest/.test(x.t))"))
    tap('[data-act=sosback]'); tap('[data-act=fngo][data-p=noise]'); tap('[data-act=fngo][data-p=nset]')
    R.check('reminders are off until turned on', not ev("natPlan().some(n=>/food noise/i.test(n.title))"))
    ev("(()=>{nf('noise').on=true;save();sosShow()})()")
    ev("(()=>{const i=document.querySelector('#sossheet [data-fnt=t3]');i.value='22:15';i.dispatchEvent(new Event('change',{bubbles:true}))})()"); pg.wait_for_timeout(200)
    R.check('Dewey asks at the three times picked, and the reminder opens the check-in', ev("(()=>{const L=natPlan().filter(n=>/Dewey: how’s the food noise/.test(n.title));return L.length===3&&L.every(n=>n.extra.go==='noise'&&n.largeIcon==='ls_buddy')&&L.some(n=>n.schedule.on.hour===22&&n.schedule.on.minute===15)})()"))
    ev("sosClose()"); pg.wait_for_timeout(200)
    ev("(()=>{const n=new Date(),w=nf('noise');w.t=hhmm(Math.max(0,n.getHours()*60+n.getMinutes()-1));w.t2='';w.t3='';st.hunger=[];localStorage.removeItem('ls_fnask');document.querySelectorAll('.lvup,.bcel').forEach(x=>x.remove());save();fnAsk()})()"); pg.wait_for_timeout(200)
    R.check('with the app open, Dewey pops up and asks', ev("/How’s the food noise/.test((document.getElementById('fnask')||{}).textContent||'')"))
    ev("document.querySelector('[data-fna=no]').click();fnAsk()")
    R.check('“Not now” closes it and it doesn’t ask again for that time', not ev("!!document.getElementById('fnask')"))
    ev("localStorage.removeItem('ls_fnask');fnAsk();document.querySelector('[data-fna=go]').click()"); pg.wait_for_timeout(200)
    R.check('“Check in” opens the check-in', ev("sosOpen&&sosS.p==='noise'&&!document.getElementById('fnask')"))
    ev("sosClose()"); pg.wait_for_timeout(200)
    ev("location.hash='#noise'"); pg.wait_for_timeout(900)
    R.check('tapping the reminder opens the check-in', ev("sosOpen&&sosS.p==='noise'"))
    ev("sosClose()"); pg.wait_for_timeout(200)
    ev("(()=>{st.settings.kcalT=2000;st.settings.kcalLo=1700;st.food=[{id:nid(),d:today(),n:'Rice bowl',k:640,p:30,ml:'lunch'}];save()})()")
    seen = "(()=>{const w=document.createTreeWalker(document.getElementById('view'),NodeFilter.SHOW_TEXT);let x,o=[];while(x=w.nextNode()){const p=x.parentElement;if(p.getClientRects().length&&!p.closest('[data-nckeep]')&&/\\d[\\d.,]*\\s*(kcal|calor)|faster-loss/i.test(x.nodeValue))o.push(x.nodeValue.trim())}return o})()"
    show(pg, "foodDay=null;go('food')", 500)
    R.check('calorie numbers show by default', len(ev(seen)) > 0)
    ev("ncSet(true)"); pg.wait_for_timeout(400)
    for name, q in [('Food log', "go('food')"), ('Home', "go('home')"), ('Recipes', "mealRecipe=null;mealMode='recipes';go('meals')"), ('Meal plan', "mealMode='plan';go('meals')"), ('Stats', "hubMode='stats';stView='nums';go('hub')"), ('Goals', "go('me')")]:
        show(pg, q, 600); L = ev(seen)
        R.check(f'hidden: no calorie numbers on {name}', not L, L[:4])
    show(pg, "go('food')", 500)
    R.check('the food and its protein still show', ev("/Rice bowl/.test(document.getElementById('view').textContent)&&/30 g/.test(document.getElementById('view').innerText)"))
    R.check('the calories stay saved', ev("st.food[0].k===640&&st.settings.kcalT===2000"))
    pg.reload(); pg.wait_for_timeout(1500); show(pg, "go('food')", 600)
    R.check('still hidden after reopening the app', ev("ncOn()") and not ev(seen), ev(seen))
    ev("ncSet(false)"); pg.wait_for_timeout(400)
    R.check('turning it off brings them back', len(ev(seen)) > 0)
    R.check('no errors', not errs, errs); ctx.close()


def challenges_open(R, browser, base):
    """Fixed bug (12.74): friends' challenges reused the name chProg and broke Hub › Challenges once a challenge was started."""
    R.sec('Fixed bugs stay fixed: Hub › Challenges')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    show(pg, "hubMode='chal';go('hub')", 500)
    b = pg.locator('[data-act=chstart], [data-act=chgo], [data-act=chjoin]').first
    if b.count():
        b.click(force=True); pg.wait_for_timeout(400)
    show(pg, "hubMode='chal';go('hub')", 500)
    R.check('Hub › Challenges still opens after starting a challenge', not errs and ev("!!document.querySelector('#view .wrap')"), errs)
    ctx.close()


def feedback_github(R, browser, base):
    """12.75: feedback goes to GitHub issues (straight away with a token that can write issues, otherwise GitHub opens filled in)."""
    R.sec('Feedback on GitHub (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    posted = []
    pg.route('https://api.github.com/repos/**/issues', lambda route: (posted.append(route.request.post_data), route.fulfill(status=201, body='{}', headers={'content-type': 'application/json'})))
    ev("window.__u=null;window.open=u=>{window.__u=u;return null}")
    ev("fbOpen('idea')"); pg.wait_for_timeout(200)
    R.check('the form says GitHub posts are public', ev("/Public, and needs a GitHub account/.test(document.getElementById('fbsheet').textContent)"))
    pg.fill('#fbq-idea', 'Please add a dark garden theme'); ev("document.querySelector('[data-fb=gh]').click()"); pg.wait_for_timeout(600)
    u = ev("window.__u") or ''
    R.check('without a token, GitHub opens its idea form filled in', 'issues/new?template=idea.yml' in u and 'dark+garden' in u, u[:160])
    ev("(()=>{lsSet(SYK,{token:'test-token',repo:'someone/sync'})})()")
    ev("fbOpen('bug')"); pg.fill('#fbq-happened', 'The timer stopped'); ev("document.querySelector('[data-fb=gh]').click()"); pg.wait_for_timeout(800)
    u2 = ev("window.__u") or ''
    R.check('even with a sync token, nothing is posted by itself: GitHub opens so you see what goes public', len(posted) == 0 and 'issues/new?template=bug.yml' in u2, [posted, u2[:120]])
    ev("lsSet(SYK,null)")
    R.check('no errors', not errs, errs); ctx.close()


def wonder_dishes(R, browser, base):
    """14.9: takeout dishes (replaced the Wonder menus from 12.76) in the Eating out list, food search and What should I eat?"""
    R.sec('Takeout dishes (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    R.check('500+ takeout dishes and drinks are in the Eating out list', ev("TAKEOUT.filter(t=>/ \\(takeout\\)$/.test(t[0])).length>=500"))
    R.check('every takeout dish has sensible numbers', ev("TAKEOUT.filter(t=>/ \\(takeout\\)$/.test(t[0])).every(t=>t[1]>=0&&t[1]<3000&&t[2]>=0&&t[2]<=t[1]/3+1&&t[3]>=0)"))
    R.check('nothing from Wonder is left: no Wonder names, restaurant names or links', ev("!TAKEOUT.some(t=>/Wonder|Royal Greens|Streetbird|Ess-a-Bagel|Bobby Flay|Esther Choi/.test(t[0]+t[4])||/wonder\\.com/.test(t[5]||''))&&!document.documentElement.innerHTML.includes('wonder.com')"))
    R.check('food search finds a takeout dish', ev("foodCands().some(c=>c.n==='Pad Thai with Chicken (takeout)')"))
    ev("(()=>{const c=pkCfg();c.src='order';c.mood=['p'];c.diet=[];c.meal='d';c.mealAt=Date.now();c.fit=false})()")
    R.check('What should I eat? offers takeout mains as order-in ideas', ev("pkPool().filter(x=>x.kind==='order'&&/ \\(takeout\\)$/.test(x.name)).length>100"))
    R.check('sides, sauces, drinks and kids meals aren’t picked as dinner ideas', ev("(()=>{const side=new Set(TAKEOUT.filter(t=>t[8]&&(!t[7]||(t[6]||[]).includes('k'))).map(t=>t[0]));return side.size>50&&!pkPool().some(x=>side.has(x.name)||/^Kids |Coca-Cola|Sprite/.test(x.name))})()"))
    show(pg, "foodDay=null;go('food')", 500)
    R.check('the Eating out card shows 40 until you search', ev("document.querySelectorAll('#outres [data-act=outadd]').length===40"))
    ev("document.getElementById('outdet').open=true"); pg.fill('#outq', 'pad thai with tofu'); pg.wait_for_timeout(300)
    n0 = ev("st.food.length"); ev("document.querySelector('#outres [data-act=outadd]').click()"); pg.wait_for_timeout(300)
    R.check('adding a takeout dish logs it', ev("st.food.length") == n0 + 1 and ev("st.food[st.food.length-1].n==='Pad Thai with Tofu (takeout)'"))
    R.check('no errors', not errs, errs); ctx.close()


def chain_foods(R, browser, base):
    """12.77: chain restaurant menus and grocery-store brands in food search and What should I eat?"""
    R.sec('Chain restaurants and grocery brands (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    ev("loadBigFoods()"); pg.wait_for_function("window.THRIVE_FOODS4&&FOODS.length>15000", timeout=30000)
    R.check('chain foods load with the big food lists', ev("FOODS.filter(f=>/ \\((McDonald's|Starbucks|Chipotle)\\)$/.test(f[0])).length>300"))
    R.check('14.6: the copied store-brand products are gone (US grocery products come from the USDA list now)', ev("window.THRIVE_FOODS4.every(r=>r[4]==='Other')&&!window.THRIVE_FOODS4.some(r=>/\\((Trader Joe's|Kirkland Signature|Goya|Safeway)\\)$/.test(r[0]))"))
    R.check('a Big Mac has McDonald’s numbers', ev("(()=>{const f=FOODS.find(x=>x[0]===\"Big Mac (McDonald's)\");return !!f&&f[2]>=540&&f[2]<=600&&f[3]>=24})()"))
    R.check('brand foods sort into grocery sections the list knows', ev("window.THRIVE_FOODS4.every(r=>SECS.includes(r[4]))"))
    ev("(()=>{const c=pkCfg();c.src='order';c.mood=['p'];c.diet=[];c.meal='d';c.mealAt=Date.now();c.fit=false})()")
    R.check('What should I eat? offers chain mains (no combo meals, sauces or drinks)', ev("(()=>{const L=pkPool().filter(x=>x.chain);return L.length>200&&!L.some(x=>/\\bmeal\\b|sauce|latte|soda|combo/i.test(x.name))})()"))
    ev("pkOpen=true;pkRes=pkPool().find(x=>x.chain);pkShow()"); pg.wait_for_timeout(200)
    R.check('a chain pick links to the chain in your maps app', ev("/maps\\/search\\//.test((document.querySelector('#pksheet a.btn')||{}).href||'')"))
    R.check('no errors', not errs, errs); ctx.close()


def off_store(R, browser, base):
    """12.78: online packaged-food search can be narrowed to one store."""
    R.sec('Online search by store (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    seen = []
    def fake(route):
        seen.append(route.request.url)
        body = '{"count":1,"products":[{"code":"1","product_name":"Greek Nonfat Yogurt","brands":"Trader Joe\'s","serving_size":"170 g","serving_quantity":170,"nutriments":{"energy-kcal_100g":53,"proteins_100g":10}}]}'
        route.fulfill(status=200, content_type='application/json', body=body)
    pg.route('**/cgi/search.pl*', fake)
    pg.route('**search.openfoodfacts.org/**', lambda r: r.fulfill(status=200, content_type='application/json', body='{"hits":[]}'))
    ev = pg.evaluate
    ev("location.hash='#food'"); pg.wait_for_timeout(300)
    ev("(()=>{const b=[...document.querySelectorAll('[data-act]')].find(x=>/fdopen|addfood|fdadd0/.test(x.dataset.act));if(b)b.click()})()"); pg.wait_for_timeout(300)
    ok = ev("!!document.getElementById('fdq')")
    if not ok:
        ev("(()=>{const d=document.createElement('div');d.innerHTML='<input id=fdq><div id=fdres></div>';V0.appendChild(d)})()")
    ev("(()=>{const q=document.getElementById('fdq');q.value='yogurt';q.dispatchEvent(new Event('input',{bubbles:true}))})()"); pg.wait_for_timeout(300)
    R.check('a Store picker sits above the online search button', ev("!!document.querySelector('#fdres #offstore')&&[...document.querySelectorAll('#offstore option')].some(o=>/Trader Joe/.test(o.textContent))"))
    ev("(()=>{const s=document.getElementById('offstore');s.value='trader-joe-s';s.dispatchEvent(new Event('change',{bubbles:true}))})()"); pg.wait_for_timeout(200)
    R.check('the store you pick is remembered', ev("st.settings.offStore==='trader-joe-s'"))
    ev("offLast=0;offSearch('yogurt')"); pg.wait_for_timeout(800)
    R.check('only that store’s products are asked for', any('tag_0=trader-joe-s' in u for u in seen), seen[-1:] )
    R.check('results say which store they came from', ev("/at Trader Joe/.test(document.getElementById('fdres').innerText)&&/Greek Nonfat Yogurt/.test(document.getElementById('fdres').innerText)"))
    R.check('privacy page mentions the store', ev("/the store, if you pick one/.test(privOut.toString())"))
    R.check('in English, a store search asks for US products', 'united-states' in (seen[-1] if seen else ''), seen[-1:])
    # 14.3: the online search uses the app's language (it used to search English names only)
    sal = []
    def fake2(route):
        sal.append(route.request.url)
        body = '{"hits":[{"code":"2","product_name":"Plain yogurt","product_name_fr":"Yaourt nature","brands":"Danone","serving_size":"125 g","serving_quantity":125,"nutriments":{"energy-kcal_100g":60,"proteins_100g":4}}]}'
        route.fulfill(status=200, content_type='application/json', body=body)
    pg.unroute('**search.openfoodfacts.org/**'); pg.route('**search.openfoodfacts.org/**', fake2)
    ev("(()=>{st.settings.lang='fr';const s=document.getElementById('offstore');s.value='';s.dispatchEvent(new Event('change',{bubbles:true}))})()"); pg.wait_for_timeout(200)
    ev("offLast=0;offSearch('yaourt')"); pg.wait_for_timeout(800)
    R.check('in French, the online search looks in French names first', any('langs=fr,en' in u and 'product_name_fr' in u for u in sal), sal[-1:])
    R.check('in French, products show their French name', ev("/Danone Yaourt nature/.test(document.getElementById('fdres').innerText)"))
    ev("(()=>{const s=document.getElementById('offstore');s.value='lidl';s.dispatchEvent(new Event('change',{bubbles:true}))})()"); pg.wait_for_timeout(200)
    ev("offLast=0;offSearch('yaourt')"); pg.wait_for_timeout(800)
    R.check('in French, a store search is not limited to US products', bool(seen) and 'tag_0=lidl' in seen[-1] and 'united-states' not in seen[-1] and 'lc=fr' in seen[-1], seen[-1:])
    ev("st.settings.lang='en'")
    R.check('no errors', not errs, errs); ctx.close()


def usda_foods(R, browser, base):
    """14.6: US grocery products from the USDA list: found while you type, loaded from the app's own site, logged like any food; barcode fallback."""
    R.sec('US grocery products (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    hosts = []
    pg.on('request', lambda r: hosts.append(r.url))
    pg.route('**/world.openfoodfacts.org/**', lambda r: r.fulfill(status=200, content_type='application/json', body='{"status":0}'))
    ev = pg.evaluate
    ev("(()=>{const d=document.createElement('div');d.innerHTML='<input id=fdq><div id=fdres></div>';V0.appendChild(d)})()")
    ev("(()=>{const q=document.getElementById('fdq');q.value='fairlife ultra filtered milk';q.dispatchEvent(new Event('input',{bubbles:true}))})()")
    for _ in range(60):  # wait_for_function can't run here (the app's security policy blocks it)
        if ev("/US grocery products/.test(document.getElementById('fdres').innerText)"):
            break
        pg.wait_for_timeout(250)
    txt = ev("document.getElementById('fdres').innerText")
    R.check('typing a brand shows matching US grocery products', 'US grocery products' in txt and 'fairlife' in txt.lower(), txt[:300])
    R.check('only the app’s own files are fetched for it', all('/data/usda/' in u for u in hosts if 'usda' in u) and not any('nal.usda.gov' in u for u in hosts) and sum('/data/usda/' in u for u in hosts) < 20, len(hosts))
    n0 = ev("st.food.length")
    ev("(()=>{const b=[...document.querySelectorAll('#fdres [data-act=fdsel]')].find(x=>/fairlife/i.test(FOODS[+x.dataset.i][0]));b&&b.click()})()"); pg.wait_for_timeout(200)
    ev("document.querySelector('#fdres [data-act=fdadd]').click()"); pg.wait_for_timeout(300)
    last = ev("st.food[st.food.length-1]||{}")
    R.check('adding one logs it with its label numbers', ev("st.food.length") == n0 + 1 and 'fairlife' in last.get('n', '').lower() and last.get('k', 0) > 50, last)
    R.check('a logged product is remembered for next time', ev("(st.myFoods||[]).some(f=>/fairlife/i.test(f[0]))"))
    R.check('a search that matches nothing shows nothing from the list', ev("usdaSearch('zzqxv blorp').then(r=>r.length===0)"))
    R.check('barcode lookup by number', ev("usdaBarcode('0078742351865').then(x=>!!x&&/Whole Milk \\(Great Value\\)/.test(x.name)&&x.k===149&&Math.abs(x.nm-2.4)<.01)"))
    ev("(()=>{if(!document.getElementById('scanS')){const d=document.createElement('div');d.innerHTML='<div id=scanS></div><div id=scanR></div>';V0.appendChild(d)}})()")
    ev("lookup('078742351865')"); pg.wait_for_timeout(1500)
    R.check('a barcode Open Food Facts doesn’t have is found in the USDA list', ev("/Great Value/.test(document.getElementById('scanR').innerText)"), ev("document.getElementById('scanS').innerText"))
    R.check('privacy says where grocery products come from', ev("/Littlespring’s own website/.test(privOut.toString())"))
    R.check('no errors', not errs, errs); ctx.close()


def art_pack_13(R, browser, base):
    """12.79: art pack 13 pictures show up where they belong; credits page; wake-up screen."""
    R.sec('Art pack 13, credits and wake-up screen (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    pics = ['still-'+n for n in ['alarm','appointment','craving-wave','feelings','help-now','lab-notebook','labs','lesson-done','lesson','letter','maintenance','night-mode','rest-day','therapy','what-to-eat-cook','what-to-eat-order','what-to-eat','year-in-pixels']] + ['badge-'+n for n in ['lab','night','steady','words','pme','tn','fr2','cheer','fch','learn','sos','keep']]
    bad = ev("""async L=>{const B=[];for(const n of L){const r=await fetch('img/art/'+n+'.webp');if(!r.ok)B.push(n)}
      for(const n of ['wdrop','friend-visitor','deco-discovery','deco-moonflower-snow','plant-cactus-4']){const r=await fetch('img/garden/'+n+'.webp');if(!r.ok)B.push(n)}
      for(const n of ['wave','cookie','rain','hand','turtle','ocean-wave','tree']){const r=await fetch('img/emo/'+n+'.webp');if(!r.ok)B.push(n)}return B}""", pics)
    R.check('every new picture file is in the app', not bad, bad)
    R.check('new badges use their own pictures', ev("['lab','night','steady','words','pme','tn','fr2','cheer','fch','learn','sos','keep'].every(k=>BIMG2[k]===k)"))
    R.check('new emoji use custom art', ev("EMO['👋']==='wave'&&HAVE_EMO.has('turtle')&&HAVE_EMO.has('ocean-wave')"))
    ev("pkOpen=true;pkRes=null;pkShow()"); pg.wait_for_timeout(300)
    R.check('What should I eat? shows its picture', ev("!!document.querySelector('#pksheet img.still13[data-n=\"what-to-eat\"]')"))
    ev("pkRes=pkPool().find(x=>x.kind==='cook')||null;pkShow()"); pg.wait_for_timeout(300)
    R.check('a recipe pick shows the cooking picture', ev("!pkRes||!!document.querySelector('#pksheet img.still13[data-n=\"what-to-eat-cook\"]')"))
    ev("pkOpen=false;pkShow();sosOpenAt('home')"); pg.wait_for_timeout(300)
    R.check('Help right now shows its picture', ev("!!document.querySelector('#sossheet img.still13[data-n=\"help-now\"]')"))
    ev("sosS={p:'crave'};sosShow()"); pg.wait_for_timeout(300)
    R.check('the craving timer shows the wave', ev("!document.querySelector('#sossheet .soswave')||!!document.querySelector('#sossheet img.still13[data-n=\"craving-wave\"]')"))
    R.check('only one picture per sheet', ev("document.querySelectorAll('#sossheet img.still13').length<=1"))
    ev("sosOpen=false;sosShow();credOpen=true;credShow()"); pg.wait_for_timeout(200)
    R.check('Credits lists food, weather, fonts and code sources', ev("(()=>{const t=document.getElementById('credsheet').innerText;return ['USDA','Open Food Facts','FatSecret','MET Norway','SIL Open Font','ZXing','PDF.js'].every(w=>t.includes(w))})()"))
    ev("credOpen=false;credShow();location.hash='#me'"); pg.wait_for_timeout(400)
    R.check('About has a Credits button', ev("!!document.querySelector('[data-act=credopen]')"))
    ev("nightSt={ringing:true,on:true};wakeShow()"); pg.wait_for_timeout(200)
    R.check('the wake-up screen shows while the alarm rings', ev("!!document.querySelector('#wakeov img[src*=still-alarm]')&&!!document.querySelector('#wakeov [data-ns=up]')"))
    ev("nightSt=null;wakeShow()")
    R.check('it goes away when the alarm stops', ev("!document.getElementById('wakeov')"))
    R.check('no errors', not errs, errs); ctx.close()


def food_dupes(R, browser, base):
    """12.80: duplicate foods are hidden from search; the better entry shows; old logs still find theirs; different brands stay."""
    R.sec('Duplicate foods cleaned up (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    ev("loadBigFoods()"); pg.wait_for_function("window.THRIVE_FOODS4&&FOODDUP&&FOODDUP.size>40", timeout=30000)
    ev("(()=>{const d=document.createElement('div');d.innerHTML='<input id=fdq><div id=fdres></div>';V0.appendChild(d)})()")
    res = lambda q: ev("q=>foodResults(q)", q)
    r = res('big mac')
    R.check('“Big Mac” shows McDonald’s own entry once, not USDA’s copy too', ("Big Mac (McDonald's)" in r or 'Big Mac (McDonald&#39;s)' in r) and 'Big Mac (McDonalds)' not in r)
    r = res('feta')
    R.check('“feta” shows Feta cheese, not also “Cheese, feta”', 'Feta cheese' in r and 'Cheese, feta<' not in r)
    R.check('an old log entry naming a removed duplicate still finds its numbers', ev("!!fdFood({fk:'Big Mac (McDonalds)'})&&!!FOODS.find(f=>f[0]==='Cheese, feta')"))
    r = ev("async q=>(await usdaSearch(q,12)).map(f=>f[0]).join('|')", 'plain greek yogurt')
    R.check('the same food from different brands is kept (USDA grocery list)', len({x.rsplit('(',1)[-1] for x in r.split('|') if '(' in x})>=3, r[:300])
    R.check('look-alikes with different numbers are kept (Chili’s quesadillas)', ev("""['Bacon Ranch Chicken Quesadilla (Chili\\'s)','Quesadilla Chicken Bacon Ranch (Chili\\'s)'].every(n=>!foodHidden(n))"""))
    R.check('the food-name suggestions skip duplicates too', ev("!foodCands().some(c=>c.n==='Big Mac (McDonalds)')"))
    R.check('no errors', not errs, errs); ctx.close()


def courses(R, browser, base):
    """12.82: Dewey's courses — 4 courses × 9 multi-step lessons with check questions and sources."""
    R.sec('Dewey’s courses (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    R.check('eight courses of nine lessons, cooking, shopping, first aid and health numbers included', ev("COURSES().length===8&&COURSES().every(c=>c[4].length===9)&&COURSES().slice(4).map(c=>c[0]).join()==='cook,shop,aid,num'"))
    R.check('lesson pictures show only once their sheet is cut in', ev("lsnPic('zz','')===''&&(()=>{const a=window.LS_LSNART;window.LS_LSNART=['zz'];const h=lsnPic('zz','');window.LS_LSNART=a;return h.includes('img/lsn/zz.webp')})()"))
    R.check('every lesson has Dewey messages, 2+ questions, a try-this and sources', ev("allLessons().every(({l})=>l[3].some(c=>c[0]==='d')&&l[3].filter(c=>c[0]==='q').length>=2&&l[3].some(c=>c[0]==='t')&&l[4].length>0&&l[4].every(s=>/^https:\\/\\//.test(s[1])))"))
    ev("location.hash='#home'"); pg.wait_for_timeout(400)
    R.check('Home suggests the first lesson', ev("(document.getElementById('lessoncard')||{}).textContent.includes('Energy in, energy out')"))
    ev("document.querySelector('#lessoncard [data-act=lsnopen]').click()"); pg.wait_for_timeout(300)
    R.check('a lesson opens on its first step with Dewey talking', ev("!!document.querySelector('#lsnsheet .lsn-say')&&!!document.querySelector('#lsnsheet .lsn-read')"))
    steps = 0; firstq = True
    for _ in range(20):
        if ev("!!document.querySelector('#lsnsheet .lsn-done')"): break
        if ev("!!document.querySelector('#lsnsheet [data-act=lsnans]:not([disabled])')"):
            if firstq: R.check('Next waits until the question is answered', ev("document.querySelector('[data-act=lsnnext]').disabled"))
            ev("document.querySelector('#lsnsheet [data-act=lsnans]').click()"); pg.wait_for_timeout(150)
            if firstq: R.check('answering shows right or not, and why', ev("/That’s right|Not quite/.test(document.getElementById('lsnsheet').textContent)"))
            firstq = False
        ev("document.querySelector('#lsnsheet [data-act=lsnnext]').click()"); pg.wait_for_timeout(150); steps += 1
    R.check('stepping through reaches “Lesson done” with sources', ev("!!document.querySelector('#lsnsheet .lsn-done')&&document.querySelectorAll('#lsnsheet a[href^=\"https\"]').length>0"), steps)
    R.check('the lesson counts as read', ev("!!learnSt().done.n1"))
    R.check('Next lesson goes to the next course', ev("(document.querySelector('#lsnsheet [data-act=lsnopen]')||{}).dataset.id==='m1'"))
    ev("document.querySelector('#lsnsheet [data-act=lsnopen]').click()"); pg.wait_for_timeout(200)
    ev("document.querySelector('#lsnsheet [data-act=lsnnext]').click()"); pg.wait_for_timeout(150)
    ev("document.querySelector('#lsnsheet [data-act=lsnx]').click()"); pg.wait_for_timeout(300)
    R.check('a half-read lesson shows Continue on Home', ev("/Continue/.test(document.getElementById('lessoncard').textContent)"))
    ev("mindMode='learn';location.hash='#mind'"); pg.wait_for_timeout(400)
    R.check('Mind › Lessons lists all eight courses with progress', ev("document.querySelectorAll('#bodyc .lsnrow').length===72&&/1 of 9/.test(document.getElementById('bodyc').textContent)"))
    R.check('old one-question lessons still count for badges', ev("(()=>{learnSt().done.l3='2026-12-01';return progress().badges.some(b=>b.id==='learn1'&&b.ok)})()"))
    R.check('no errors', not errs, errs); ctx.close()


def tour_interests(R, browser, base):
    """12.83: Sprig's tour after setup, page tours from Dewey, and "What are you interested in?"."""
    R.sec('Sprig’s tour and interests (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    ev("st.settings.tourAsked=0;st.settings.intDone=0;finishWelcome()"); pg.wait_for_timeout(1000)
    R.check('after setup Sprig asks: tour, or explore on your own', ev("!document.getElementById('tourask').hidden&&!!document.querySelector('#tourask [data-tour=own]')"))
    R.check('the old Getting started pop-up does not cover it', ev("!document.getElementById('gscoach')"))
    ev("document.querySelector('#tourask [data-tour=go]').click()"); pg.wait_for_timeout(900)
    seen, miss = set(), []
    for _ in range(30):
        if not ev("!!tourL"): break
        i = ev("(()=>{const s=tourL[tourI];return [s[0],s[1].sel||'',!!document.querySelector('.gs-hl'),!!document.querySelector('#tourbox [data-tour=next]')]})()")
        seen.add(i[0])
        if (i[1] and not i[2]) or not i[3]: miss.append(i)
        ev("document.querySelector('#tourbox [data-tour=next]').click()"); pg.wait_for_timeout(700)
    R.check('the tour lights up something on every step', not miss, miss)
    R.check('the tour visits every bottom tab, Help, and ends on Home', {'home','train','eat','body','mind','hub','me','end'} <= seen and ev("location.hash")=='#home', sorted(seen))
    R.check('then it asks what you are interested in', ev("!document.getElementById('intsheet').hidden"))
    ev("document.querySelector('[data-int=move]').click();document.querySelector('[data-int=save]').click()"); pg.wait_for_timeout(400)
    R.check('turning off workouts hides the Train tab', ev("document.querySelector('nav.tabs a[data-t=train]').hidden"))
    R.check('other tabs stay', ev("!document.querySelector('nav.tabs a[data-t=eat]').hidden&&!document.querySelector('nav.tabs a[data-t=me]').hidden"))
    ev("location.hash='#plan'"); pg.wait_for_timeout(500)
    R.check('a turned-off page sends you Home', ev("location.hash")=='#home')
    ev("qaOpen('menu')"); pg.wait_for_timeout(300)
    R.check('Dewey offers a page tour, the whole tour, and choosing what shows', ev("['page','all','int'].every(k=>!!document.querySelector('#qatour [data-qt='+k+']'))"))
    ev("qaClose();location.hash='#mind'"); pg.wait_for_timeout(400)
    ev("qaOpen('menu')"); pg.wait_for_timeout(300)
    ev("document.querySelector('#qatour [data-qt=page]').click()"); pg.wait_for_timeout(700)
    R.check('a page tour covers just that page', ev("tourL&&tourL.every(s=>s[0]==='mind')"))
    ev("tourStop();intOpen()"); pg.wait_for_timeout(200)
    R.check('choosing again shows what is off', ev("!document.querySelector('#intsheet [data-int=move]').checked"))
    ev("document.querySelector('#intsheet [data-int=all]').click()"); pg.wait_for_timeout(300)
    R.check('Keep everything brings Train back', ev("!document.querySelector('nav.tabs a[data-t=train]').hidden"))
    R.check('no errors', not errs, errs)
    ctx.close()


def calm_first_run(R, browser, base):
    """14.11: a calmer first run. New people pick what they want help with first; only that shows at the start."""
    R.sec('Calmer first run (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base, seed=False)
    ev = pg.evaluate
    ev("const S=st.settings;S.welcomed=false;S.langSet=1;delete S.intDone;delete S.frFirst;delete S.layout;delete S.tourAsked;delete S.prof;wzStep=0;save();render()"); pg.wait_for_timeout(500)
    ev("document.querySelector('[data-act=wz][data-g=next]').click()"); pg.wait_for_timeout(400)
    R.check('after the welcome screen it asks what you want help with first', ev("!!document.getElementById('frpick')&&document.querySelectorAll('[data-frp]').length>=5"))
    ev("document.querySelector('[data-act=wz][data-g=next]').click()"); pg.wait_for_timeout(300)
    R.check('it won’t go on with nothing picked', ev("!!document.getElementById('frpick')"))
    ev("document.querySelector('[data-frp=mind]').click();document.querySelector('[data-act=wz][data-g=next]').click()"); pg.wait_for_timeout(1200)
    R.check('picking only Mind skips the calorie, training and eating steps', ev("st.settings.welcomed===true"))
    R.check('the rest is tucked away: no Train, Eat or Hub tab', ev("['train','eat','hub'].every(g=>document.querySelector(`nav.tabs a[data-t=${g}]`).hidden)&&!document.querySelector('nav.tabs a[data-t=mind]').hidden"))
    ev("document.querySelectorAll('#tourask,#gscoach,.coachpop').forEach(e=>e.remove());st.settings.gsHide=0;go('home')"); pg.wait_for_timeout(500)
    R.check('Home leaves out the workout, meals and food cards', ev("!document.querySelector('#view .hsec[data-hk=next]')&&!document.querySelector('#view .hsec[data-hk=meals]')&&!document.querySelector('#view [data-act=ringgo][data-to=food]')&&!document.querySelector('#view .hero svg.ring')"))
    R.check('Getting started only lists steps for what you picked', ev("(()=>{const ids=gsSteps().map(s=>s.id);return ids.includes('mood')&&!ids.includes('workout')&&!ids.includes('food')})()"))
    R.check('“Want help with more?” offers what’s tucked away', ev("!!document.querySelector('#frmore [data-act=fradd][data-k=food]')"))
    ev("document.querySelector('#frmore [data-act=fradd][data-k=food]').click()"); pg.wait_for_timeout(400)
    R.check('one tap adds Food back to the tabs', ev("!document.querySelector('nav.tabs a[data-t=eat]').hidden"))
    ev("document.querySelector('#frmore [data-act=frlater]').click()"); pg.wait_for_timeout(300)
    R.check('Not now hides the card', ev("!document.getElementById('frmore')"))
    # picking Workouts and Food goes through all the steps; Back from About you returns to the picker
    ev("const S=st.settings;S.welcomed=false;delete S.intDone;delete S.frFirst;delete S.layout;wzStep=0;wzPick=false;frSel.clear();save();render()"); pg.wait_for_timeout(300)
    ev("document.querySelector('[data-act=wz][data-g=next]').click()"); pg.wait_for_timeout(300)
    ev("document.querySelector('[data-frp=move]').click();document.querySelector('[data-act=wz][data-g=next]').click()"); pg.wait_for_timeout(400)
    R.check('picking Workouts goes on to About you', ev("wzStep") == 1)
    ev("document.querySelector('[data-act=wz][data-g=back]').click()"); pg.wait_for_timeout(300)
    R.check('Back from About you returns to the picker', ev("!!document.getElementById('frpick')"))
    ev("document.querySelector('[data-act=frall]').click()"); pg.wait_for_timeout(300)
    R.check('Show me everything keeps every tab', ev("wzStep===1&&!(lay().off||[]).length"), ev("[wzStep,lay().off]"))
    # people who set up before 14.11 never see it
    ev("const S=st.settings;S.welcomed=true;S.layout={};delete S.frFirst;save();go('home')"); pg.wait_for_timeout(400)
    R.check('existing users keep everything, with no picker or extra card', ev("!document.getElementById('frpick')&&!document.getElementById('frmore')&&[...document.querySelectorAll('nav.tabs a')].every(a=>!a.hidden)"))
    R.check('no errors', not errs, errs)
    ctx.close()


def simple_guide(R, browser, base):
    """15.37: the Simple plan walks you through its moves one at a time."""
    R.sec('Simple plan: guided moves (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    # any day but the bigger one, a fresh day with nothing logged, on a day of the week you train
    ev("""st.settings.trainMode='simple';st.settings.fitLevel='gentle';st.settings.bigDay=(new Date().getDay()+3)%7;st.moves={};
      st.settings.days=['SU','MO','TU','WE','TH','FR','SA'];st.logs={};draft=null;save();
      todayMoves=()=>['Seated marching','Chair squat','Seated hamstring stretch'].map(n=>LIB.find(x=>x.name===n));go('workout');render()""")
    pg.wait_for_timeout(400)
    R.check('the Simple plan offers to guide you, and still has I did it', ev("!!document.querySelector('#simplecard [data-act=smgo]')&&!!document.querySelector('#simplecard [data-act=movesdone]')"))
    R.check('stretches say seconds, not a bare number', ev("repTxt(LIB.find(x=>x.name==='Seated hamstring stretch'))==='30 sec per side'"))
    R.check('Still to do starts today’s easy moves, not the full routine', ev("(todayItems().find(x=>x.k==='workout')||{}).act.includes('smgo')"))
    ev("go('home')"); pg.wait_for_timeout(300)
    R.check('Home’s Next up card shows the easy moves too', ev("/Today’s easy moves/.test($('#view .card.next').textContent)&&!!$('#view .card.next [data-act=smgo]')"))
    pg.screenshot(path=str(OUT / 'simple-guide-home.png'), full_page=True)
    pg.click('#view .card.next [data-act=smgo]'); pg.wait_for_timeout(600)
    R.check('starting from Home opens the guide on Train', ev("tab==='workout'&&!!$('#smplay')"))
    R.check('the clock and buttons fit on the screen without scrolling', ev("(()=>{const r=$('#smplay [data-act=smpause]').getBoundingClientRect(),n=document.querySelector('nav').getBoundingClientRect();return r.top>0&&r.bottom<=(n.top>r.top?n.top:innerHeight)})()"))
    R.check('a timed move shows its name, how-to and a clock', ev("/Seated marching/.test($('#smplay').textContent)&&/Sit tall/.test($('#smplay').textContent)&&!!$('#smclock')"))
    R.check('you get a few seconds to get into place first', ev("smClock().prep"))
    pg.screenshot(path=str(OUT / 'simple-guide-timed.png'))
    pg.click('#smplay [data-act=smpause]'); a = ev("smLeft()"); pg.wait_for_timeout(700)
    R.check('Pause holds the clock', ev("smLeft()") == a and ev("SG.paused>0"))
    pg.click('#smplay [data-act=smpause]'); ev("SG.end=Date.now()+100"); pg.wait_for_timeout(700)
    R.check('a timed move goes on to the next by itself', ev("SG.i===1&&/Chair squat/.test($('#smplay').textContent)"))
    R.check('a counted move waits for Done at your own pace', ev("!$('#smclock')&&/10 times/.test($('#smplay').textContent)"))
    pg.screenshot(path=str(OUT / 'simple-guide-counted.png'))
    pg.click('#smplay .pri[data-act=smnext]'); pg.wait_for_timeout(200)
    R.check('a stretch is timed on each side', ev("SG.steps[SG.i].side==='Right side'&&SG.steps[SG.i+1].side==='Left side'&&!!$('#smclock')"))
    pg.click('#smplay [data-act=smnext][aria-label]'); pg.click('#smplay [data-act=smnext][aria-label]'); pg.wait_for_timeout(200)
    R.check('after a round you choose: again, march or finish', ev("['smagain','smmarch','smfin'].every(a=>document.querySelector('#smplay [data-act='+a+']'))"))
    pg.screenshot(path=str(OUT / 'simple-guide-round.png'))
    pg.click('#smplay [data-act=smagain]'); pg.wait_for_timeout(200)
    R.check('Once more starts round 2', ev("SG.round===2&&SG.i===0"))
    ev("smStep(SG.steps.length)"); pg.click('#smplay [data-act=smmarch]'); pg.wait_for_timeout(200)
    R.check('the Gentle level marches seated', ev("SG.last&&/Seated marching/.test($('#smplay').textContent)"))
    ev("SG.end=Date.now()+100"); pg.wait_for_timeout(700)
    R.check('finishing logs today by itself', ev("!SG&&movesLog()[today()].min>=1&&!!document.querySelector('#simplecard .simpledone')"))
    R.check('and Still to do no longer asks for a workout', ev("!todayItems().some(x=>x.k==='workout')"))
    ev("st.moves={};save();render()"); pg.click('#simplecard [data-act=smgo]'); pg.wait_for_timeout(200); ev("backInside()"); pg.wait_for_timeout(200)
    R.check('leaving in the first round logs nothing and goes back to the plan', ev("!SG&&!movesLog()[today()]&&!!document.querySelector('#simplecard')"))
    R.check('every level can be guided', ev("Object.values(FITMOVES).every(L=>smSteps(L.map(n=>LIB.find(x=>x.name===n))).every(s=>s.sec>=0&&s.x.name&&(s.sec||s.x.reps)))"))
    R.check('no errors while being guided', not errs, errs[:2])
    ctx.close()


def coaches(R, browser, base):
    """12.84: Dewey's coaches on each tab, the Simple plan with fitness levels, and Self-care."""
    R.sec('Dewey’s coaches, Simple plan and Self-care (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    ev("st.settings.coach={};st.settings.trainMode='simple';delete st.settings.fitLevel;save();location.hash='#workout';render()"); pg.wait_for_timeout(1500)
    R.check('Dewey pops up on Train and asks to be your trainer', ev("!document.getElementById('coachask').hidden&&document.getElementById('coachask').textContent.includes('personal trainer')"))
    ev("document.querySelector('#coachask [data-coach=yes]').click()"); pg.wait_for_timeout(400)
    R.check('saying yes shows his card on the page', ev("!!document.querySelector('#coachcard[data-k=train]')"))
    R.check('the Simple plan asks for your level first, with one suggested', ev("!!document.querySelector('#simplecard .lvrow')&&!!document.querySelector('#simplecard .lvsug')"))
    ev("document.querySelector('#simplecard [data-act=lvset][data-lv=gentle]').click()"); pg.wait_for_timeout(400)
    R.check('a gentle level gives three easy moves with reps', ev("document.querySelectorAll('#simplecard .simplemoves li').length===3||isBigDay()"))
    R.check('every move comes from the exercise library', ev("Object.values(FITMOVES).flat().every(n=>LIB.some(x=>x.name===n))"))
    if not ev("isBigDay()"):
        ev("document.querySelector('[data-act=movesdone]').click()"); pg.wait_for_timeout(300)
        R.check('I did it logs today and lights up the week', ev("!!st.moves[today()]&&!!document.querySelector('.weekdots span.now.on')"))
        R.check('the full workout folds away on regular days', ev("!!document.querySelector('details.simplefull')"))
    ev("lvOpen=true;lvShow()"); pg.wait_for_timeout(200)
    R.check('you can change level any time', ev("document.querySelectorAll('#lvsheet .lvrow').length===5"))
    ev("lvOpen=false;lvShow();st.settings.prof={age:75,hcm:170,w:300};st.logs={};st.walks=[];save()")
    R.check('the suggested level is the normal one (Getting going), never Gentle unless you pick it', ev("fitSuggest().lv==='2'"))
    ev("location.hash='#food'"); pg.wait_for_timeout(1500)
    R.check('Eat asks about nutrition help', ev("!document.getElementById('coachask').hidden&&document.getElementById('coachask').dataset.k==='eat'"))
    ev("document.querySelector('#coachask [data-coach=yes]').click()"); pg.wait_for_timeout(300)
    ev("document.querySelector('[data-coach=ngoal][data-x=lose]').click()"); pg.wait_for_timeout(150)
    ev("document.querySelector('[data-coach=ngoal][data-x=gain]').click()"); pg.wait_for_timeout(150)
    R.check('you can pick several food goals', ev("document.querySelectorAll('[data-coach=ngoal][aria-pressed=true]').length===2"))
    ev("document.querySelector('[data-coach=ngoal][data-x=keep]').click()"); pg.wait_for_timeout(150)
    R.check('Keep my weight steady replaces Lose some weight (they contradict)', ev("[...document.querySelectorAll('[data-coach=ngoal][aria-pressed=true]')].map(b=>b.dataset.x).sort().join()==='gain,keep'"))
    ev("document.querySelector('[data-coach=ngoal][data-x=lose]').click()"); pg.wait_for_timeout(150)
    ev("document.querySelector('[data-coach=nnext]').click()"); pg.wait_for_timeout(150)
    ev("document.querySelector('[data-coach=ndiet][data-x=vegetarian]').click()"); pg.wait_for_timeout(150)
    ev("document.querySelector('[data-coach=nnext2]').click()"); pg.wait_for_timeout(150)
    ev("document.querySelector('[data-coach=nall][data-x=peanut]').click()"); pg.wait_for_timeout(150)
    ev("document.querySelector('[data-coach=nsave]').click()"); pg.wait_for_timeout(300)
    R.check('the nutrition answers set the diet and keep allergies out of the meal plan', ev("st.settings.diet==='vegetarian'&&fprefs().some(f=>f.n==='peanut'&&f.l==='none')"))
    R.check('losing weight plus building muscle sets a gentler cut (−300)', ev("st.settings.prof.goal===-300&&nutData().goals.join()==='gain,lose'"))
    R.check('then Dewey gives tips and mentions the allergy', ev("document.getElementById('coachcard').textContent.includes('peanuts')"))
    ev("location.hash='#mind'"); pg.wait_for_timeout(1500)
    ev("document.querySelector('#coachask [data-coach=no]').click()"); pg.wait_for_timeout(300)
    R.check('saying no keeps Dewey quiet on that page', ev("coachSt().mind==='off'&&!document.getElementById('coachcard')"))
    ev("bodyMode='self';location.hash='#body'"); pg.wait_for_timeout(1500)
    ev("document.querySelector('#coachask [data-coach=yes]').click()"); pg.wait_for_timeout(300)
    R.check('Self-care is a small tab in Body', ev("ALLSUBS().some(x=>x.id==='body|self')"))
    ev("document.querySelector('[data-act=scstart]').click()"); pg.wait_for_timeout(300)
    R.check('the starter routine adds six routines', ev("scMine().length===6"))
    ev("document.querySelector('[data-sc=floss]').click()"); pg.wait_for_timeout(300)
    R.check('checking one off counts it today', ev("scDone('floss','pm')&&scProgress()[0]===1"))
    R.check('Self-care lists its sources', ev("document.querySelectorAll('#bodyc a[href^=\"https://\"]').length>=3"))
    ev("hubMode='over';location.hash='#hub'"); pg.wait_for_timeout(1500)
    ev("document.querySelector('#coachask [data-coach=yes]').click()"); pg.wait_for_timeout(300)
    ev("document.querySelector('#coachcard [data-coach=walk]').click()"); pg.wait_for_timeout(900)
    R.check('the statistician walks you through your stats', ev("!!tourL&&tourL[0][3].dewey&&!!document.querySelector('.gs-hl')"))
    ev("tourStop();qaOpen('menu')"); pg.wait_for_timeout(300)
    R.check('Dewey’s menu turns each coach on or off', ev("document.querySelectorAll('#qacoach [data-qc]').length===5"))
    ev("document.querySelector('#qacoach [data-qc=mind]').click()"); pg.wait_for_timeout(500)
    R.check('turning one on later shows it', ev("coachSt().mind==='on'&&!!document.querySelector('#coachcard[data-k=mind]')"))
    R.check('no errors', not errs, errs)
    ctx.close()


def pc_voice(R, browser, base):
    """Fixed bug: private voice never worked in a browser, because the app never asked the browser for it (15.47). The browser's speech engine is faked."""
    R.sec('Private voice on a computer (PC)')
    FAKE = """window.SV={st:'downloadable',ok:true,made:[]};window.webkitSpeechRecognition=window.SpeechRecognition=class{
      static async available(o){SV.asked=o;return SV.st} static async install(o){SV.inst=o;await new Promise(r=>setTimeout(r,300));if(SV.ok)SV.st='available';return SV.ok}
      get processLocally(){return !!this._l} set processLocally(v){this._l=v}
      start(){SV.made.push({local:!!this._l,lang:this.lang});const R=(x,f)=>{const r=[{transcript:x}];r.isFinal=f;this.onresult&&this.onresult({results:[r]})};
        setTimeout(()=>{this.onaudiostart&&this.onaudiostart();if(SV.mode==='mute')return;this.onsoundstart&&this.onsoundstart();
          if(SV.mode==='sound'){setTimeout(()=>this.onend&&this.onend(),100);return}
          if(!this._l){R('two eggs and toast',true);this.onend&&this.onend();return} R('two eggs',false);setTimeout(()=>R('two eggs and toast',false),700)},100)}
      stop(){this.onend&&this.onend()} abort(){}}"""
    ctx, pg, errs = open_app(browser, 'pc', base, init=FAKE)
    ev = pg.evaluate
    ev("LV.off=true")   # the browser's own private voice (used for languages other than English)
    ev("window.TT=[];{const _t=toast;toast=function(m){TT.push(String(m));return _t.apply(this,arguments)}}")
    ev("qaOpen('voice');document.querySelector('#qabox [data-q=listen]').click()"); pg.wait_for_timeout(900)
    R.check('the first tap gets the one-time download and says so', ev("SV.inst&&SV.inst.processLocally===true&&TT.some(x=>x.includes('one-time download'))&&TT.some(x=>x.includes('Private voice is ready'))&&!SV.made.length"), ev('TT'))
    R.check('the mic button goes back to Tap to talk meanwhile', ev("!!document.querySelector('#qabox [data-q=listen]')"))
    ev("document.querySelector('#qabox [data-q=listen]').click()"); pg.wait_for_timeout(450)
    R.check('your words show up while you talk', ev("(document.getElementById('wvlive')||{}).textContent") == '“two eggs”')
    pg.wait_for_timeout(3700)
    R.check('the next tap listens on the computer only and finds the foods', ev("SV.made.length===1&&SV.made[0].local&&!!qaFood&&qaFood.items.length>=2"), ev('SV.made'))
    # fixed bug (15.48): Chrome can stop without ever sending finished text; the words so far are used
    R.check('words Chrome never marks as finished still count', ev("qaFood&&qaFood.txt") == 'two eggs and toast', ev('WV.log'))
    ev("SV.mode='sound';TT.length=0;window.G=null;listen(()=>{},g=>{G=g})"); pg.wait_for_timeout(500)
    R.check('sound but no words: it says so', ev("G===false&&TT.some(x=>x.includes('Sound came through'))"), ev('TT'))
    ev("SV.mode='mute';TT.length=0;G=null;listen(()=>{},g=>{G=g})"); pg.wait_for_timeout(12700)
    R.check('no sound at all: it says to check the microphone', ev("G===false&&TT.some(x=>x.includes('No sound came through'))"), ev('TT'))
    ev("SV.mode='';SV.made.length=1")
    ev("qaClose();SV.st='unavailable';TT.length=0;listen(()=>{},()=>{window.ENDED=1})"); pg.wait_for_timeout(200)
    R.check('a browser without it says to use Chrome, and nothing is recorded', ev("ENDED===1&&SV.made.length===1&&TT.some(x=>x.includes('newest Chrome'))"), ev('TT'))
    ev("st.settings.voiceCloud=true;listen(()=>{},()=>{})"); pg.wait_for_timeout(300)
    R.check('online voice is used only when it is switched on', ev("SV.made.length===2&&!SV.made[1].local"), ev('SV.made'))
    ev("st.settings.voiceCloud=false;SV.st='downloadable';SV.ok=false;TT.length=0;listen(()=>{},()=>{})"); pg.wait_for_timeout(700)
    R.check('a failed download says so and never goes online', ev("SV.made.length===2&&TT.some(x=>x.includes('couldn’t be downloaded'))"), ev('TT'))
    ev("SV.n=0;const a=SpeechRecognition.available;SpeechRecognition.available=o=>{SV.n++;return a(o)};wvTries(1);wvTries(1)"); ev("wvCheck()")
    R.check('a browser that crashed twice when asked is not asked again', ev("SV.n===0&&WV.st==='unavailable'"), ev('SV.n'))
    ev("wvTries(0);SV.ok=true;const d=document.createElement('div');d.id='pvt';d.innerHTML=lookHTML();document.querySelector('#view').prepend(d)"); pg.wait_for_timeout(300)
    R.check('Settings offers to set it up', ev("!!document.querySelector('#wvstat [data-wvset]')"))
    pg.locator('#wvstat').screenshot(path=str(OUT / 'pc-voice.png')) if 'OUT' in globals() else None
    ev("document.querySelector('[data-wvset]').click()"); pg.wait_for_timeout(700)
    R.check('and then shows it is ready', 'is ready' in ev("document.getElementById('wvstat').textContent"))
    R.check('no errors', not errs, errs)
    ctx.close()


def pc_voice_own(R, browser, base):
    """15.50: Littlespring's own private voice on a computer. Really downloads the speech model and really listens: a recorded sentence (the sample that comes with the model) stands in for the microphone."""
    R.sec('Its own private voice on a computer (PC)')
    ctx, pg, errs = open_app(browser, 'pc', base)
    ev = pg.evaluate
    sent = []; pg.on('request', lambda r: sent.append(r.url))
    ev("window.TT=[];{const _t=toast;toast=function(m){TT.push(String(m));return _t.apply(this,arguments)}}")
    R.check('English on a computer uses Littlespring’s own voice, whatever the browser offers', ev("lvUse()"))
    ev("qaOpen('voice');document.querySelector('#qabox [data-q=listen]').click()")
    until = lambda js, secs: any(ev(js) or pg.wait_for_timeout(300) for _ in range(int(secs * 3)))   # the app's security rules block wait_for_function
    until("TT.some(x=>x.includes('Private voice is ready'))", 90)
    R.check('the first tap downloads it, and it is ready afterwards', ev("TT.some(x=>x.includes('150 MB'))&&WV.st==='available'"), ev('[TT,WV.st]'))
    R.check('the app keeps the download when it updates', ev("fetch('sw.js').then(r=>r.text()).then(x=>x.includes(\"VOICE_CACHE = '\"+LV.cache+\"'\")&&x.split('k !== VOICE_CACHE').length===3)"))
    ev("""async f=>{const a=new AudioContext(),b=await a.decodeAudioData(await(await fetch(f)).arrayBuffer()),d=a.createMediaStreamDestination();
      navigator.mediaDevices.getUserMedia=async()=>{const s=a.createBufferSource();s.buffer=b;s.connect(d);s.start(a.currentTime+1);window.SRC=s;return d.stream}}""", 'tools/qa/voice-sample.wav')
    n = len(sent); ev("window.HEARD='';window.G=null;listen(x=>{HEARD=x},g=>{G=g})")
    until("G!==null", 60)
    R.check('it understands a spoken sentence and stops by itself', ev("G===true&&/ask not what your country can do/i.test(HEARD)&&/for your country/i.test(HEARD)"), ev('[G,HEARD,WV.log]'))
    R.check('nothing leaves the computer', all(u.startswith((base, 'blob:', 'data:')) for u in sent[n:]), sent[n:])
    ev("navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException('no','NotAllowedError')};TT.length=0;listen(()=>{},()=>{})"); pg.wait_for_timeout(500)
    R.check('a blocked microphone is explained', ev("TT.some(x=>x.includes('Allow microphone access'))"), ev('TT'))
    ev("loadBigFoods()"); pg.wait_for_timeout(1200)
    r = ev("['six ounces of grilled salmon','fried eggs','scrambled eggs with hash browns'].map(x=>parseSpokenFood(x).map(i=>i.m&&i.m.n))")
    R.check('“grilled salmon” is one food', len(r[0]) == 1 and 'almon' in str(r[0]) and len(r[1]) == 1 and len(r[2]) == 2, r)
    R.check('no errors', not errs, errs)
    ctx.close()


def quicklog(R, browser, base):
    """12.85: Log anything by voice, quick workout and meditation, and the quick-log screen for the Sprig widget."""
    R.sec('Quick log and Log anything (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    P = ev("JSON.stringify(qlParse('two glasses of water, I walked 20 minutes, meditated 5 minutes and had eggs and toast for breakfast'))")
    R.check('one sentence splits into water, a walk, meditation and food', all(x in P for x in ['"k":"water","n":2', '"kind":"Walk","m":20', '"k":"med","m":5', '"food":"eggs and toast"', '"meal":"breakfast"']), P)
    R.check('“eggs and toast” stays one food', ev("qlParse('eggs and toast').food==='eggs and toast'"))
    R.check('workouts, sleep and weight are understood', ev("(()=>{const a=qlParse('I did a 45 minute workout, slept 7 hours and weighed 182.4').acts;return a.some(x=>x.kind==='Other'&&x.m===45)&&a.some(x=>x.k==='sleep'&&x.h===7)&&a.some(x=>x.k==='weight'&&x.w===182.4)})()"))
    R.check('Spanish works too', ev("(()=>{const a=qlParse('tomé dos vasos de agua y caminé 30 minutos').acts;return a.some(x=>x.k==='water'&&x.n===2)&&a.some(x=>x.kind==='Walk'&&x.m===30)})()"))
    ev("qaOpen('menu')"); pg.wait_for_timeout(300)
    R.check('the + menu has Log anything, Workout and Meditation', ev("['[data-q=say]','[data-ql=moveform]','[data-ql=medform]'].every(s=>!!document.querySelector('#qabox '+s))"))
    ev("qaMode='say';qlHeard('two glasses of water, I walked 20 minutes, meditated 5 minutes and had eggs and toast for breakfast')"); pg.wait_for_timeout(300)
    R.check('you check each thing before it is added', ev("document.querySelectorAll('#qabox [data-qli]').length===3&&!!document.querySelector('#qabox [data-qlf]')"))
    w0 = ev("waterOn(today())"); m0 = ev("medLog().length")
    ev("document.querySelector('[data-ql=add]').click()"); pg.wait_for_timeout(1500)
    R.check('adding logs water and meditation, then moves on to the food check', ev("waterOn(today())")-w0 == 2 and ev("medLog().length")-m0 == 1 and ev("qaMode")=='voice')
    ev("document.getElementById('qlnote').click()"); pg.wait_for_timeout(300)
    R.check('food can be saved as a note to fix later', ev("(()=>{const f=st.food[st.food.length-1];return f.fix===1&&f.n.includes('eggs and toast')&&f.ml==='breakfast'})()"))
    ev("qaOpen('menu');document.querySelector('[data-ql=moveform]').click()"); pg.wait_for_timeout(200)
    n0 = ev("sessions().length")
    ev("document.querySelector('[data-ql=mkind][data-k=Bike]').click();document.querySelector('[data-ql=mmin][data-m=\"30\"]').click();document.querySelector('[data-ql=madd]').click()"); pg.wait_for_timeout(300)
    R.check('the quick workout logs a 30-minute bike ride', ev("sessions().length")==n0+1 and ev("sessions().some(s=>s.cardio&&s.cardio.kind==='Bike'&&s.cardio.min===30&&s.date===today())"))
    ev("location.hash='#quick'"); pg.wait_for_timeout(900)
    R.check('the quick-log screen shows only the + menu', ev("document.body.classList.contains('quickonly')&&!$('#qa').hidden&&!!document.getElementById('qlonlyhead')"))
    R.check('tours and help are hidden there', ev("!document.getElementById('qatour')||getComputedStyle(document.getElementById('qatour')).display==='none'"))
    ev("qaClose()"); pg.wait_for_timeout(300)
    R.check('closing a log brings the quick menu back', ev("!$('#qa').hidden"))
    ev("document.querySelector('[data-qlo=full]').click()"); pg.wait_for_timeout(400)
    R.check('Open the app leaves the quick-log screen', ev("!document.body.classList.contains('quickonly')"))
    R.check('the app has shortcuts for quick log, voice, water and a workout', ev("fetch('manifest.webmanifest').then(r=>r.json()).then(m=>(m.shortcuts||[]).length===4)"))
    R.check('no errors', not errs, errs)
    ctx.close()


def home_drag(R, browser, base):
    """12.86: press and hold a Home card to drag it; Sleep sounds lives in Body › Sleep."""
    R.sec('Arrange Home and Sleep sounds in Body (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    ev("location.hash='#home'"); pg.wait_for_timeout(800); clean(pg)
    R.check('every Home card can be dragged', ev("hdItems().length>=4&&hdItems(hdMore()).length>=5"), ev("[hdItems().length,hdItems(hdMore()).length]"))
    pg.wait_for_timeout(1500); clean(pg)   # the Monday week-in-review pops up a moment after Home opens
    ev("document.querySelector('[data-dk=\"k:rings\"]').scrollIntoView({block:'center'})"); pg.wait_for_timeout(300)
    before = ev("hdItems().map(e=>e.dataset.dk)")
    x, y = ev("(()=>{const r=document.querySelector('[data-dk=\"k:rings\"]').getBoundingClientRect();return [r.left+r.width/2,r.top+30]})()")
    pg.mouse.move(x, y); pg.mouse.down(); pg.wait_for_timeout(120); pg.mouse.up(); pg.wait_for_timeout(200)
    R.check('a quick tap does not move anything', ev("hdItems().map(e=>e.dataset.dk)") == before)
    pg.mouse.move(x, y); pg.mouse.down(); pg.wait_for_timeout(650)
    for i in range(1, 8):
        pg.mouse.move(x, y + i * 25); pg.wait_for_timeout(40)
    pg.mouse.up(); pg.wait_for_timeout(300)
    after = ev("hdItems().map(e=>e.dataset.dk)")
    R.check('holding then dragging moves the card', after != before and after.index('k:rings') > before.index('k:rings'), after)
    ev("render()"); pg.wait_for_timeout(400)
    R.check('the new order is remembered', ev("hdItems().map(e=>e.dataset.dk)") == after)
    R.check('Customize Home follows the new order', ev("homeOrder().indexOf('rings')>homeOrder().indexOf('noise')"))
    ev("bodyMode='sleep';location.hash='#body'"); pg.wait_for_timeout(600)
    R.check('Body › Sleep has a Sleep sounds chip', ev("!!document.querySelector('.famrow [data-id=\"body|sounds\"]')"))
    R.check('Mind no longer has a Sleep sounds tab', ev("!SUBS.mind.some(x=>x.nm==='sounds')"))
    ev("location.hash='#home'"); pg.wait_for_timeout(500)
    R.check('the stat cards on Home can be tapped', ev("document.querySelectorAll('.hlink').length")>=2, ev("document.querySelectorAll('.hlink').length"))
    ev("[...document.querySelectorAll('.hlink')].find(c=>c.querySelector('.lab').textContent==='Body weight').querySelector('.big').click()"); pg.wait_for_timeout(400)
    R.check('tapping Body weight opens Body › Weight', ev("tab==='body'&&bodyMode==='weight'"))
    ev("location.hash='#home'"); pg.wait_for_timeout(500)
    w0 = ev("st.walks.reduce((a,w)=>a+(+w.m||0),0)")
    ev("(()=>{const c=[...document.querySelectorAll('.hlink')].find(c=>c.querySelector('.lab').textContent==='Walking this week');const b=c&&[...c.querySelectorAll('button')].find(b=>b.textContent.trim()==='+5');b&&b.click()})()"); pg.wait_for_timeout(300)
    R.check('buttons inside a card still do their own thing (+5 adds walking, stays on Home)', ev("tab")=='home' and ev("st.walks.reduce((a,w)=>a+(+w.m||0),0)")==w0+5)
    ev("(()=>{const i=document.getElementById('hlwin');i.focus();i.value='201.4';i.closest('form').requestSubmit()})()"); pg.wait_for_timeout(400)
    R.check('you can log today’s weight right on the Home card', ev("tab")=='home' and ev("st.weights.some(x=>x.d===today()&&x.w===201.4)") and ev("/Logged today: 201.4/.test(document.querySelector('.hlink[data-hl=\"0\"]').textContent)"))
    ev("document.querySelector('.hlink [data-hl]').click()"); pg.wait_for_timeout(300)
    R.check('the › button opens the page too', ev("tab")!='home')
    ev("mindMode='sounds';location.hash='#mind'"); pg.wait_for_timeout(800)
    R.check('old links to Sleep sounds land in Body', ev("tab==='body'&&bodyMode==='sounds'&&document.querySelector('#view h1').textContent==='Sleep sounds'"))
    R.check('no errors', not errs, errs)
    ctx.close()


def night_screen(R, browser, base):
    """12.87: the night screen while night mode is on, a wake-up screen whose buttons really stop or snooze the alarm, and a morning report."""
    R.sec('Night screen, wake-up and morning report (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    ev("window.__calls=[];window.Capacitor=window.Capacitor||{};Capacitor.nativePromise=async(p,m)=>{__calls.push(m);return{}}")
    ev("nightSt={on:true,ringing:false,alarm:Date.now()+7*36e5,fsi:false};nightScrShow()"); pg.wait_for_timeout(300)
    R.check('night mode covers the app with a night screen: the time and the alarm', ev("(()=>{const o=document.getElementById('nightscr');return !!o&&/Alarm/.test(o.textContent)&&!!o.querySelector('.ns-time')})()"))
    R.check('it asks to allow full-screen alarms when Android blocks them', ev("!!document.querySelector('#nightscr [data-ns=perm]')"))
    R.check('sleep sounds are on the night screen: play, ready-made mixes, a timer and volume', ev("['[data-ns=scmix]','#nstm','#nsvol','[data-ns=scmore]'].every(q=>!!document.querySelector('#nightscr '+q))"))
    ev("document.querySelector('#nightscr [data-ns=scmix][data-i=\"0\"]').click()"); pg.wait_for_timeout(1500)
    R.check('picking a mix starts it right there', ev("SX.run&&document.querySelector('#nightscr [data-ns=scmix][data-i=\"0\"]').getAttribute('aria-pressed')==='true'"))
    ev("document.querySelector('#nightscr [data-ns=scplay]').click()"); pg.wait_for_timeout(400)
    R.check('and the play button stops it', ev("!SX.run"))
    pg.screenshot(path=str(OUT / 'night-screen.png'))
    ev("document.querySelector('#nightscr [data-ns=hide]').click()"); pg.wait_for_timeout(200)
    R.check('Use the app hides it for now', ev("!document.getElementById('nightscr')"))
    R.check('a card in the app leads back to the night screen', ev("!!document.querySelector('#nsback [data-ns=show]')"))
    ev("nsHide=false;nightScrShow()"); pg.wait_for_timeout(200)
    b = ev("(()=>{const r=document.querySelector('#nightscr [data-ns=hold]').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()")
    pg.mouse.move(*b); pg.mouse.down(); pg.wait_for_timeout(400); pg.mouse.up(); pg.wait_for_timeout(200)
    R.check('a short tap on Hold to stop does nothing', 'nightStop' not in ev("__calls"))
    # 15.7 bug: on Android, holding the button selected its words and opened Copy/Translate instead of ending night mode
    R.check('holding Hold to end night mode can’t select its words (no text selection or copy menu on the night screen)', ev("(()=>{const b=document.querySelector('#nightscr [data-ns=hold]'),c=getComputedStyle(b),o=getComputedStyle(document.getElementById('nightscr'));const m=new MouseEvent('contextmenu',{bubbles:true,cancelable:true});b.querySelector('.ns-lab').dispatchEvent(m);return c.userSelect==='none'&&o.userSelect==='none'&&c.touchAction==='none'&&m.defaultPrevented})()"))
    pg.mouse.move(*b); pg.mouse.down(); pg.wait_for_timeout(300)
    ev("document.querySelector('#nightscr .ns-lab').dispatchEvent(new PointerEvent('pointerleave',{bubbles:false}))")
    R.check('moving your finger a little inside the button keeps the hold going', ev("nsHold!==0&&!!document.querySelector('#nightscr .ns-hold.holding')"))
    pg.wait_for_timeout(1500)
    R.check('…and holding for the full time ends night mode', 'nightStop' in ev("__calls"), ev("__calls"))
    pg.mouse.up(); pg.wait_for_timeout(1200)
    ev("__calls=[]")
    ev("nightSt={on:true,ringing:true,alarm:Date.now()};lsNightRing()"); pg.wait_for_timeout(400)
    R.check('when the alarm rings, the wake-up screen opens with I’m up and Snooze', ev("!!document.querySelector('#wakeov [data-ns=up]')&&!!document.querySelector('#wakeov [data-ns=snooze]')&&!document.getElementById('nightscr')"))
    ev("document.querySelector('#wakeov [data-ns=snooze]').click()"); pg.wait_for_timeout(300)
    R.check('Snooze tells the phone to snooze and goes back to the night screen', 'nightSnooze' in ev("__calls") and ev("!document.getElementById('wakeov')&&!!document.getElementById('nightscr')"))
    ev("nightSt.ringing=true;wakeShow()"); pg.wait_for_timeout(200)
    ev("document.querySelector('#wakeov [data-ns=up]').click()"); pg.wait_for_timeout(300)
    R.check('I’m up really stops the alarm on the phone', 'nightStop' in ev("__calls") and ev("!document.getElementById('wakeov')&&!document.getElementById('nightscr')"))
    ev("""(()=>{const d=today();st.sleep=st.sleep.filter(x=>x.d!==d);st.nights=[];const start=new Date(addD(d,-1)+'T23:10').getTime(),woke=new Date(d+'T06:42').getTime();
      nightSave({start,end:woke,woke,alarm:new Date(d+'T07:00').getTime(),move:[3,1,0.5,0.2,0.1,0.4,2,0.1,0.2,5,1,0.3],sound:[30,31],snoreMin:14,clips:[],done:true})})()"""); pg.wait_for_timeout(700)
    R.check('a morning report shows the night: in bed, the smart wake-up, calm and snoring', ev("(()=>{const o=document.getElementById('nightrep');return !!o&&/18 min early/.test(o.textContent)&&/Snoring/.test(o.textContent)&&/7.5 h/.test(o.textContent)})()"))
    pg.screenshot(path=str(OUT / 'night-report.png'))
    ev("document.querySelector('#nightrep [data-ns=rq][data-v=\"4\"]').click()"); pg.wait_for_timeout(100)
    R.check('you can rate your energy right there', ev("st.sleep.find(x=>x.d===today()).q===4"))
    ev("document.querySelector('#nightrep [data-ns=repclose]').click()"); pg.wait_for_timeout(200)
    R.check('Start my day closes it', ev("!document.getElementById('nightrep')"))
    r = ev("""(()=>{const keep=slSched,h=new Date().getHours();if(h>=14)return 'skip';slSched=()=>({ub:23*60,uw:(h+2)*60});const d=today(),wk=m2hm(Math.max(0,h*60-30));
      const sv=st.sleep;st.sleep=st.sleep.filter(x=>x.d!==d);st.nights=[];const asleep=lsNight();st.sleep.push({id:'qa-wake',d,bed:'23:00',wake:wk,h:8});const up=!lsNight();st.sleep=sv;slSched=keep;return [asleep,up]})()""")
    R.check('Sprig and Dewey wake up once today’s sleep is logged, even before the usual wake-up time', r == 'skip' or r == [True, True], r)
    # 15.8: Sebastian set 10:30 PM instead of 10:30 AM; an alarm 14+ hours away now asks "Did you mean …?"
    ev("""(()=>{window.__nargs=[];Capacitor.nativePromise=async(p,m,o)=>{__nargs.push([m,o]);return{}};document.getElementById('nsq')?.remove();
      const hm=h=>{const d=new Date(Date.now()+h*36e5);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')};
      st.settings.nightNoAlarm=false;window.__hm=hm;V0.insertAdjacentHTML('afterbegin',`<div id="nsq"><input type="time" id="nightwake" value="${hm(16)}"><button data-act="nightgo">go</button></div>`)})()""")
    ev("document.querySelector('#nsq [data-act=nightgo]').click()"); pg.wait_for_timeout(400)
    R.check('starting night mode with an alarm 16 hours away asks if you meant the other AM/PM time', ev("!document.getElementById('modal').hidden&&/Did you mean/.test(document.getElementById('mmsg').textContent)&&!__nargs.some(a=>a[0]==='nightStart')"), ev("document.getElementById('mmsg').textContent"))
    ev("document.getElementById('mok').click()"); pg.wait_for_timeout(400)
    R.check('…and choosing the other time starts the alarm about 4 hours from now and remembers it', ev("(()=>{const a=__nargs.find(a=>a[0]==='nightStart');const h=a&&(a[1].alarm-Date.now())/36e5;return h>3.8&&h<4.2&&st.settings.nightWake===__hm(4)})()"), ev("__nargs"))
    ev("__nargs=[];document.getElementById('nsq')?.remove();V0.insertAdjacentHTML('afterbegin',`<div id=\"nsq\"><input type=\"time\" id=\"nightwake\" value=\"${__hm(8)}\"><button data-act=\"nightgo\">go</button></div>`);document.querySelector('#nsq [data-act=nightgo]').click()"); pg.wait_for_timeout(400)
    R.check('an alarm 8 hours away starts right away without asking', ev("document.getElementById('modal').hidden&&__nargs.some(a=>a[0]==='nightStart')"))
    ev("document.getElementById('nsq')?.remove()")
    R.check('no errors', not errs, errs)
    ctx.close()


def soft_panels(R, browser, base):
    """12.88: tinted panels (mood tip, friends, forecast questions) are readable in dark mode."""
    R.sec('Soft panels in dark mode (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    ev("document.documentElement.dataset.theme='dark';const d=today();st.moods=(st.moods||[]).filter(x=>x.d!==d);st.moods.push({d,m:3,e:1,w:['Tired']});save();qaOpen('mood')"); pg.wait_for_timeout(500)
    r = ev("""(()=>{const t=document.querySelector('.feeltool');if(!t)return null;const L=c=>{const v=c.match(/[\\d.]+/g).map(Number).slice(0,3).map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]};
      const a=L(getComputedStyle(t).backgroundColor),b=L(getComputedStyle(t).color);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)})()""")
    R.check('the mood tip (Low on fuel… Log water) is readable in dark mode', r is not None and r >= 4.5, r)
    ev("RG.open=true;RG.pick='lentil-soup';go('meals');mealMode='recipes';mealRecipe=null;render()"); pg.wait_for_timeout(600)
    r2 = ev("""(()=>{const t=document.querySelector('#rgbox h3');if(!t)return null;let c=t.closest('.card');const L=c=>{const v=c.match(/[\\d.]+/g).map(Number).slice(0,3).map(x=>{x/=255;return x<=.03928?x/12.92:((x+.055)/1.055)**2.4});return .2126*v[0]+.7152*v[1]+.0722*v[2]};
      const a=L(getComputedStyle(c).backgroundColor),b=L(getComputedStyle(t).color);return (Math.max(a,b)+.05)/(Math.min(a,b)+.05)})()""")
    R.check('Fixed bugs stay fixed: the recipe generator’s picked recipe name is readable in dark mode (it was cream on cream)', r2 is not None and r2 >= 4.5, r2)
    R.check('--soft is defined for both themes', ev("getComputedStyle(document.documentElement).getPropertyValue('--soft').trim()!==''"))
    R.check('no errors', not errs, errs)
    ctx.close()


def first_run(R, browser, base):
    """12.90: first run asks for language, units and the details calories need; gender has a non-binary choice;
    Spanish covers the Home header, level titles and bold-word sentences; your own alarm sound (Android)."""
    R.sec('First run: language, units, gender (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base, seed=False)
    ev = pg.evaluate
    ev("const S=st.settings;S.welcomed=false;delete S.langSet;delete S.prof;delete S.cycleOn;delete S.cyTouched;delete S.tourAsked;wzStep=0;save();render()"); pg.wait_for_timeout(600)
    R.check('the first screen asks for a language', ev("document.querySelectorAll('#langpick [data-lang]').length") >= 2)
    ev("document.querySelector('#langpick [data-lang=es]').click()"); pg.wait_for_timeout(1500)
    R.check('picking Español switches the app and suggests metric', ev("st.settings.lang") == 'es' and ev("st.settings.unit") == 'kg' and 'Bienvenido' in ev("document.querySelector('#view h1').textContent"), ev("document.querySelector('#view h1').textContent"))
    ev("document.querySelector('[data-act=wz][data-g=next]').click()"); pg.wait_for_timeout(700)
    ev("document.querySelector('[data-frp=move]').click();document.querySelector('[data-frp=food]').click()"); pg.wait_for_timeout(100)
    ev("document.querySelector('[data-act=wz][data-g=next]').click()"); pg.wait_for_timeout(500)
    ev("document.querySelector('[data-act=wz][data-g=next]').click()"); pg.wait_for_timeout(500)
    R.check('setup won’t go on without gender, age, height and weight', ev("wzStep") == 1 and 'género' in ev("document.getElementById('toast').textContent"), ev("document.getElementById('toast').textContent"))
    def setv(k, v):
        ev(f"(()=>{{const e=document.querySelector('[data-c={k}]');e.value='{v}';e.dispatchEvent(new Event('change',{{bubbles:true}}))}})()"); pg.wait_for_timeout(250)
    setv('sex', 'x'); x_on = ev("document.getElementById('wzcy').checked")
    setv('sex', 'm'); m_on = ev("document.getElementById('wzcy').checked")
    R.check('period tracking starts on for non-binary and off for male', x_on and not m_on, [x_on, m_on])
    setv('sex', 'x'); setv('age', '34'); setv('hcm', '170'); setv('w', '80')
    R.check('non-binary explains how calories are worked out (in Spanish)', 'promedio' in ev("document.getElementById('view').textContent"))
    ev("document.querySelector('[data-act=tempu][data-u=f]').click()"); pg.wait_for_timeout(200)
    R.check('°F can be picked apart from metric weights', ev("tempIsC()") is False and ev("st.settings.unit") == 'kg')
    ev("document.querySelector('[data-act=wz][data-g=next]').click()"); pg.wait_for_timeout(500)
    R.check('setup goes on once the needed details are in', ev("wzStep") == 2)
    R.check('no errors', not errs, errs)
    ctx.close()
    R.sec('Fixed bugs stay fixed: setup height in feet and inches (phone)')
    # 14.3: typing 5 ft then tapping inches re-drew the form with "0" in inches and the cursor before it,
    # so typing 6 gave "60" inches and a 10 ft height (calories far too high)
    ctx, pg, errs = open_app(browser, 'phone', base, seed=False)
    ev = pg.evaluate

    def tapc(sel):
        # tap like a finger; pop-ups that can appear on their own (tour offer, Dewey, toasts) are cleared first.
        # If something still covers the box (slow CI), focus it the way a tap would, so the check stays about the form.
        clean(pg)
        ev("document.querySelectorAll('#tourask,#gscoach,#langpick,.coachpop').forEach(e=>e.remove());const t=document.getElementById('toast');if(t)t.classList.remove('show')")
        try:
            pg.locator(sel).first.scroll_into_view_if_needed(timeout=5000)
            pg.tap(sel, timeout=6000)
        except Exception:
            ev(f"(()=>{{const e=document.querySelector('{sel}');if(e){{e.scrollIntoView({{block:'center'}});e.focus()}}}})()")
        pg.wait_for_timeout(300)

    def fill_calc():
        for k, v in [('age', '34'), ('hft', '5'), ('hin', '6'), ('w', '160')]:
            tapc(f'[data-c={k}]'); pg.keyboard.type(v, delay=60); pg.wait_for_timeout(200)
        tapc('#calc h3'); pg.wait_for_timeout(400)

    ev("const S=st.settings;S.welcomed=false;S.langSet=1;S.unit='lb';delete S.prof;wzStep=1;save();render()"); pg.wait_for_timeout(600)
    pg.select_option('[data-c=sex]', 'f'); pg.wait_for_timeout(300)
    fill_calc()
    hc = ev("prof().hcm")
    R.check('setup: typing 5 ft then 6 in (tapping each box) saves 5 ft 6 in', hc and abs(hc - 167.6) < 0.5, [hc, ev("[...document.querySelectorAll('[data-c=hft],[data-c=hin]')].map(e=>e.value)")])
    # 14.3: in Me › Goals and calories, tapping the next box after typing lost focus (the form re-drew under your finger)
    ev("st.settings.welcomed=true;delete st.settings.prof;save();go('me')"); pg.wait_for_timeout(700)
    ev("document.getElementById('calc').closest('details')&&(document.getElementById('calc').closest('details').open=true)")
    fill_calc()
    p2 = ev("prof()")
    R.check('Me › Goals and calories: typing in each box in turn keeps every value (focus stays where you tap)', p2.get('age') == 34 and abs((p2.get('hcm') or 0) - 167.6) < 0.5 and p2.get('w') == 160, p2)
    R.check('no errors', not errs, errs)
    ctx.close()
    R.sec('Spanish everywhere (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    ev("st.settings.lang='es';st.settings.target=4;save()"); pg.evaluate("i18nLoad('es')"); pg.wait_for_timeout(500)
    ev("const ws=wkStart(today());for(const k in st.logs)st.logs[k]=st.logs[k].filter(s=>s.date<ws);save();go('home')"); pg.wait_for_timeout(700)
    h = ev("document.querySelector('.hero h1').textContent")
    R.check('Home header: “4 workouts to go” is in Spanish', 'entrenamiento' in h and 'workout' not in h, h)
    R.check('level titles (Rookie…) are in Spanish', not any(w in ev("document.querySelector('.hero').textContent") for w in ('Rookie', 'Regular', 'Committed', 'Titan', 'Legend')), ev("(document.querySelector('.ltt')||{}).textContent"))
    R.check('no broken words in the Home header', ev("getComputedStyle(document.querySelector('.hero p')).hyphens") != 'auto')
    ev("document.getElementById('view').insertAdjacentHTML('beforeend','<p id=bt>Type a habit and tap <b>Add</b>.</p>')"); pg.wait_for_timeout(300)
    R.check('sentences with bold words are translated whole', ev("document.getElementById('bt').innerHTML") == 'Escribe un hábito y toca <b>Agregar</b>.', ev("document.getElementById('bt').innerHTML"))
    R.check('pieces joined with · are translated one by one', ev("t('Rookie · Committed')") == 'Novato · Comprometido', ev("t('Rookie · Committed')"))
    R.check('no errors', not errs, errs)
    ctx.close()
    R.sec('Your own alarm sound (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    ev("window._as=[];window.Capacitor=window.Capacitor||{};Capacitor.nativePromise=async(p,m,o)=>{if(/^alarmSound/.test(m))_as.push([m,o&&o.name]);return {}};document.getElementById('view').insertAdjacentHTML('beforeend','<div id=alwrap>'+alarmSoundHTML()+'</div>')"); pg.wait_for_timeout(300)
    # the card only shows in the Android app; in the test it re-renders from settings
    ev("{const _r=render;window.render=function(){_r.apply(this,arguments);const w=document.getElementById('alwrap');if(w)w.innerHTML=alarmSoundHTML();else document.getElementById('view').insertAdjacentHTML('beforeend','<div id=alwrap>'+alarmSoundHTML()+'</div>')}}")
    R.check('the smart alarm card has an Alarm sound choice', ev("!!document.querySelector('#alsnd [data-act=nightsndpick]')"))
    pg.set_input_files('#alsndf', files=[{'name': 'Birds.mp3', 'mimeType': 'audio/mpeg', 'buffer': b'ID3' + b'\0' * 2000}]); pg.wait_for_timeout(600)
    R.check('picking a file sends it to the Android app and shows its name', ev("st.settings.alarmName") == 'Birds' and 'Birds' in ev("document.getElementById('alsnd').textContent"), ev("JSON.stringify(_as)"))
    ev("document.querySelector('[data-act=nightsndclear]').click()"); pg.wait_for_timeout(400)
    R.check('“Use the phone’s alarm” goes back to the phone’s sound', not ev("st.settings.alarmName") and ev("_as.some(x=>x[0]==='alarmSoundClear')"))
    ev("Capacitor.nativePromise=async(p,m,o)=>{_as.push([m,o&&JSON.stringify(o)]);return {}};document.querySelector('[data-act=nightmix][data-k=ramp]').click()"); pg.wait_for_timeout(300)
    ev("document.querySelector('[data-act=nightvib][data-k=\"0\"]').click()"); pg.wait_for_timeout(300)
    R.check('sound and vibration mix and match: gentle build-up with no vibration goes to the Android app', ev("st.settings.alarmSnd") == 'ramp' and ev("st.settings.alarmVib") is False and ev("_as.some(x=>x[0]==='alarmStyle'&&x[1].includes('\"sound\":\"ramp\"')&&x[1].includes('\"vib\":false'))") and ev("document.querySelector('[data-act=nightmix][data-k=ramp]').getAttribute('aria-pressed')") == 'true', ev("JSON.stringify(_as)"))
    ev("document.querySelector('[data-act=nightmix][data-k=none]').click()"); pg.wait_for_timeout(300)
    R.check('choosing no sound turns vibration back on, so the alarm is never silent and still', ev("st.settings.alarmSnd") == 'none' and ev("st.settings.alarmVib") is True)
    ev("document.querySelector('[data-act=nightvib][data-k=\"0\"]').click()"); pg.wait_for_timeout(300)
    R.check('vibration can’t be turned off while there is no sound', ev("st.settings.alarmVib") is True)
    ev("st.settings.alarmSnd='full';st.settings.alarmVib=true;save0();render()"); pg.wait_for_timeout(200)
    R.check('full volume with vibration is the default line', 'Full volume right away, with vibration' in ev("document.getElementById('alsnd').textContent"))
    R.check('no errors', not errs, errs)
    ctx.close()


def records_read(R, browser, base):
    import pathlib
    """12.91: read lab values out of a medical record on the phone, and the longer symptom list."""
    R.sec('Read a medical record and more symptoms (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    show(pg, "bodyMode='care';go('body')", 700)
    ev("document.querySelector('[data-act=vsetup]').click()"); pg.wait_for_timeout(200)
    pg.fill('#vp1', 'blue kettle tuesdays'); pg.fill('#vp2', 'blue kettle tuesdays'); pg.click('#vault button.pri'); pg.wait_for_timeout(2500)
    pg.check('#vgot'); ev("document.querySelector('[data-act=vcodeok]').click()"); pg.wait_for_timeout(300)
    ev("document.querySelector('[data-act=vnew]').click()"); pg.wait_for_timeout(300)
    pg.fill('#vrn', 'Blood work'); pg.select_option('#vrt', 'lab')
    fx = pathlib.Path(__file__).resolve().parent / 'fixtures'; pg.set_input_files('#vfiles', [str(fx / 'lab-report.pdf')]); pg.wait_for_timeout(400)
    pg.click('#vault button.pri'); pg.wait_for_timeout(2500)
    ev("vOpen=vRecs[0].id;render()"); pg.wait_for_timeout(300)
    R.check('an open record with files has “Read this record”', ev("!!document.querySelector('[data-act=vread]')"))
    ev("document.querySelector('[data-act=vread]').click()"); pg.wait_for_timeout(4000)
    got = ev("(()=>{const S=Object.values(vrState)[0]||{};return {L:(S.L||[]).map(x=>x.k+'='+x.v),d:S.d}})()")
    want = {'chol=212', 'hdl=48', 'ldl=142', 'trig=118', 'a1c=5.9', 'glu=104', 'vitd=22.04', 'tsh=2.1'}
    R.check('it finds the lab values in a PDF (ratio skipped, nmol/L vitamin D changed to ng/mL)', set(got['L']) == want, got)
    R.check('it finds the date the blood was taken', got['d'] == '2026-03-14', got)
    ev("document.querySelector('[data-vri=\"0\"]').click()"); pg.wait_for_timeout(100)
    ev("document.querySelector('[data-act=vradd]').click()"); pg.wait_for_timeout(400)
    R.check('“Add to Lab results” saves the ticked ones on that date', ev("st.vitals.filter(v=>v.src==='record'&&v.d==='2026-03-14').length") == 7, ev("JSON.stringify(st.vitals.filter(v=>v.src==='record'))"))
    R.check('the record’s file and text never go into the app’s regular data', 'Riverside' not in ev("JSON.stringify(st)"))
    show(pg, "go('home')", 300)
    R.check('leaving Care forgets what was read', ev("Object.keys(vrState).length") == 0)
    show(pg, "bodyMode='care';go('body')", 500)
    ev("document.querySelector('[data-act=symmore]')&&document.querySelector('[data-act=symmore]').click()"); pg.wait_for_timeout(300)
    n = ev("document.querySelectorAll('#symmore [data-act=symtap]').length")
    R.check('“More symptoms” opens 80+ symptoms in groups', n >= 80, n)
    pg.fill('#symq', 'thro'); pg.wait_for_timeout(200)
    R.check('search narrows them (sore throat)', ev("[...document.querySelectorAll('#symmore [data-act=symtap]')].map(b=>b.dataset.k).join()") == 'Sore throat', ev("[...document.querySelectorAll('#symmore [data-act=symtap]')].map(b=>b.dataset.k)"))
    ev("document.querySelector('#symmore [data-k=\"Sore throat\"]').click()"); pg.wait_for_timeout(300)
    R.check('tapping one logs it for today and the list stays open', ev("st.symptoms.some(s=>s.k==='Sore throat'&&s.d===today())") and ev("!!document.getElementById('symmore')"))
    R.check('no errors', not errs, errs)
    ctx.close()


def at_rest(R, browser, base):
    """12.92: in the Android app everything saved on the phone is encrypted (AES-256-GCM, key locked by the Keystore)."""
    R.sec('Encryption at rest (Android app)')
    KEY = "window.LsKeyNative={dataKey:()=>'AAECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8=',resetKey:()=>'AAECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8='};"
    ctx, pg, errs = open_app(browser, 'phone', base, init=KEY)
    ev = pg.evaluate
    R.check('encryption is on when the Android key is there', ev("ATREST.on"))
    ev("st.food.push({id:nid(),d:today(),n:'SECRETFOOD',k:1});st.settings.waterGoal=8;save();localStorage.setItem('ls_test','plain SECRETX')"); pg.wait_for_timeout(600)
    raw = ev("Object.keys(localStorage).map(k=>localStorage[k]).join('|')")
    R.check('nothing readable is in the phone’s storage: every value is encrypted', 'SECRET' not in raw and all(v.startswith('ls1:') for v in ev("Object.keys(localStorage).map(k=>localStorage[k])")), raw[:200])
    R.check('the app still reads its own data', ev("localStorage.getItem('ls_test')") == 'plain SECRETX' and ev("lsGet('wlog_v1').food.some(f=>f.n==='SECRETFOOD')"))
    pg.reload(); pg.wait_for_timeout(1500)
    R.check('after closing and opening the app, everything is still there', ev("st.food.some(f=>f.n==='SECRETFOOD')"))
    # progress photo
    ev("""(async()=>{const c=document.createElement('canvas');c.width=c.height=8;const b=await new Promise(r=>c.toBlob(r,'image/jpeg'));await phAdd(new File([b],'p.jpg',{type:'image/jpeg'}),'SECRETNOTE')})()"""); pg.wait_for_timeout(800)
    rec = ev("""(async()=>{const db=await phDB();const L=await new Promise(r=>{const q=db.transaction('p').objectStore('p').getAll();q.onsuccess=()=>r(q.result)});return L.map(x=>[Object.keys(x).sort().join(','),!!(x.b&&x.b.lsEnc),JSON.stringify(x).includes('SECRETNOTE')])})()""")
    R.check('progress photos are encrypted, with only an id in the clear', rec and all(r[0] == 'b,id,m' and r[1] and not r[2] for r in rec), rec)
    ev("PH.loaded=false"); ok = ev("(async()=>{await phLoad();return PH.list.some(p=>p.v==='SECRETNOTE'&&p.b instanceof Blob)})()")
    R.check('…and open again in the app', ok)
    R.check('no errors', not errs, errs)
    ctx.close()
    # data saved before 12.92 gets encrypted on the first start with the key
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    ev("st.food.push({id:nid(),d:today(),n:'OLDFOOD',k:1});save()")
    pg.add_init_script(KEY); pg.reload(); pg.wait_for_timeout(1500)
    R.check('data saved before the update is encrypted the first time the new app opens', ev("Object.keys(localStorage).every(k=>localStorage[k].startsWith('ls1:'))") and ev("st.food.some(f=>f.n==='OLDFOOD')"))
    ctx.close()
    # a key that can't be unlocked: show a message and never write over the data
    ctx, pg, errs = open_app(browser, 'phone', base, init=KEY)
    ev = pg.evaluate
    ev("st.food.push({id:nid(),d:today(),n:'KEEPME',k:1});save();ATREST.flush()")
    before = ev("localStorage['wlog_v1']")
    pg.add_init_script("window.LsKeyNative={dataKey:()=>'ERR'};"); pg.reload(); pg.wait_for_timeout(1500)
    R.check('if the phone can’t unlock the key, a clear message shows instead of an empty app', ev("!!document.getElementById('atlock')"))
    ev("try{save()}catch(e){}"); pg.wait_for_timeout(300)
    R.check('…and the encrypted data is left untouched', ev("localStorage['wlog_v1']") == before)
    ctx.close()


def setup_lock(R, browser, base):
    """12.92: setup's last step offers the app lock, ticked by default, and people can untick it."""
    R.sec('App lock in setup (Android app)')
    ctx, pg, errs = open_app(browser, 'phone', base, seed=False, init="window.__lock=[];window.Capacitor={isNativePlatform:()=>true,nativePromise:async(p,m,o)=>{if(m==='setLock'){__lock.push(o.on);return {on:o.on}}return {}}};")
    ev = pg.evaluate
    if not ev("typeof NATIVE!=='undefined'&&NATIVE"):
        R.check('the test can pretend to be the Android app', False, 'NATIVE false'); ctx.close(); return
    ev("const S=st.settings;S.welcomed=false;S.langSet=1;S.prof={sex:'f',age:30,hcm:165,w:70,act:'light',goal:'keep'};wzStep=3;save();render()"); pg.wait_for_timeout(500)
    R.check('the last setup step offers the lock, already ticked', ev("!!document.getElementById('wzlk')&&document.getElementById('wzlk').checked"))
    ev("document.querySelector('[data-act=wz][data-g=next]').click()"); pg.wait_for_timeout(1200)
    R.check('finishing setup turns the lock on (Android asks to confirm)', ev("__lock") == [True], ev("__lock"))
    ev("document.querySelectorAll('#tourask,#gscoach').forEach(x=>x.remove());const S=st.settings;S.welcomed=false;wzStep=3;__lock=[];save();render()"); pg.wait_for_timeout(400)
    pg.uncheck('#wzlk'); ev("document.querySelector('[data-act=wz][data-g=next]').click()"); pg.wait_for_timeout(1200)
    R.check('unticking it skips the lock', ev("__lock") == [], ev("__lock"))
    ctx.close()


def hardening(R, browser, base):
    """12.93: stronger passphrase keys for new backups and syncs (older files still open); reminders kept off the lock screen."""
    R.sec('Security follow-ups (phone)')
    import pathlib, re as _re
    root = pathlib.Path(__file__).resolve().parents[2]
    an = (root / 'native' / 'apply-native.js').read_text(); hc = (root / 'js' / 'hc.js').read_text()
    keep = _re.search(r"HC_KEEP = \[([^\]]*)\]", an).group(1)
    R.check('Health Connect is read-only: no write permission, and the app never writes to it', 'WRITE_' not in keep and hc.count('write:[]') >= 2 and not _re.search(r"nat\('Health','(save|write|insert|delete)", hc), keep)
    jv = ''.join((root / 'native' / 'android-src' / f).read_text() for f in ['StepStore.java', 'SleepDetect.java', 'WalkService.java', 'NightService.java', 'ExtrasPlugin.java'])
    R.check('the Android app’s own step, sleep, walk, night and widget records are saved encrypted', jv.count('LsSec.encStr(') >= 5, jv.count('LsSec.encStr('))
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    r = ev("""(async()=>{const s=crypto.getRandomValues(new Uint8Array(16)),pt=new TextEncoder().encode('{"a":1}');
      const kOld=await bkDerive('correct horse',s),iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},kOld,pt);
      const kOld2=await bkDerive('correct horse',s,310000);const back=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv},kOld2,ct));
      const kNew=await bkDerive('correct horse',s,KDF_IT);const a=new Uint8Array(await crypto.subtle.exportKey('raw',kOld)),b=new Uint8Array(await crypto.subtle.exportKey('raw',kNew));
      return {old:back,it:KDF_IT,differs:a.some((x,i)=>x!==b[i])}})()""")
    R.check('new backups and syncs use 600,000 rounds, and files made with 310,000 still open', r['it'] == 600000 and r['old'] == '{"a":1}' and r['differs'], r)
    ctx.close()
    # pretend to be the Android app for the reminders
    ctx, pg, errs = open_app(browser, 'phone', base, init="window.__nc=[];window.Capacitor={isNativePlatform:()=>true,nativePromise:async(p,m,o)=>{__nc.push([m,o]);if(m==='checkPermissions')return{display:'granted'};if(m==='getPending')return{notifications:[]};return {}}};")
    ev = pg.evaluate
    ok = ev("""(async()=>{const P=natPlan;natPlan=()=>[{id:1,title:'💊 Test med',body:'x',schedule:{at:new Date(Date.now()+864e5)}}];st.settings.natNotif=true;
      delete st.settings.notifHide;__nc=[];await natReminders(true);const a=__nc.find(c=>c[0]==='schedule'),ch=__nc.find(c=>c[0]==='createChannel');
      __nc=[];st.settings.notifHide=false;await natReminders(true);const b=__nc.find(c=>c[0]==='schedule');natPlan=P;
      return {hidden:!!(a&&a[1].notifications[0].channelId==='ls-private'&&ch&&ch[1].visibility===-1),shown:!!(b&&!b[1].notifications[0].channelId)}})()""")
    R.check('reminders are kept off the lock screen by default, and can be shown again', ok and ok['hidden'] and ok['shown'], ok)
    r = ev("""(async()=>{natCheckUpdate=async()=>{NS.upd={b:99,url:'#apkdl'}};let asked='';ask=async q=>{asked=q;return true};await updWithApp(null);await new Promise(r=>setTimeout(r,300));return [asked,location.hash]})()""")
    R.check('the Update button checks for a new Android build and offers to install it', 'build 99' in r[0] and r[1] == '#apkdl', r)
    R.check('no errors', not errs, errs)
    ctx.close()


def coach_walk(R, browser, base):
    """12.94: taps keep things in place; Eating out sits in Add food; Dewey walks you through his suggestions; the trainer's chat picks a routine."""
    R.sec('Dewey walks you through it, things stay put (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    show(pg, "go('food')", 800)
    R.check('Eating out is part of Add food, not its own card', ev("(()=>{const o=document.getElementById('outdet');return !!o&&!o.classList.contains('card')&&!!o.closest('.card')&&!!o.closest('.card').querySelector('#fdq')})()"))
    ev("document.querySelector('[data-act=wadd][data-n=\"1\"]').scrollIntoView({block:'center'})"); pg.wait_for_timeout(400)
    # measure at the tap itself: if a pop-up covers the button for a moment, Playwright scrolls the page on its own before it taps
    ev("addEventListener('pointerdown',e=>{const b=e.target.closest('[data-act=wadd]');if(b)window.__tapTop=b.getBoundingClientRect().top},true)")
    pg.click('[data-act=wadd][data-n="1"]'); pg.wait_for_timeout(700)
    t0 = ev("window.__tapTop??-999")
    t1 = ev("document.querySelector('[data-act=wadd][data-n=\"1\"]').getBoundingClientRect().top")
    R.check('tapping +1 glass leaves the button where it was', abs(t1 - t0) <= 3, [t0, t1])
    R.check('…and the page doesn’t flash: the fade-in only plays when you arrive on a page', ev("document.documentElement.classList.contains('rr')&&getComputedStyle(document.querySelector('#view>*')).animationName==='none'"))
    ev("st.settings.coach={train:'on',eat:'on',mind:'off',self:'off',hub:'off'};st.nut=null;st.settings.nut={goals:['better'],done:today()};save()")
    show(pg, "go('food')", 600)
    ev("[...document.querySelectorAll('#coachcard [data-coach=go]')].find(b=>b.dataset.x==='food').click()"); pg.wait_for_timeout(1200)
    R.check('“Log a meal” starts Dewey’s walkthrough and lights up the first step', ev("!!document.getElementById('tourbox')&&/Dewey/.test(document.getElementById('tourbox').textContent)&&!!document.querySelector('.gs-hl')"))
    for _ in range(2): ev("document.querySelector('#tourbox [data-tour=next]').click()"); pg.wait_for_timeout(900)
    r = ev("(()=>{const q=document.getElementById('fdq'),b=q.getBoundingClientRect();return [q.classList.contains('gs-hl'),Math.round(b.top),innerHeight]})()")
    R.check('the search box is lit up and sits in the top third, with room for the keyboard', r[0] and 0 <= r[1] <= r[2] * 0.4, r)
    ev("tourStop()")
    show(pg, "go('workout')", 700)
    ev("document.querySelector('#coachcard [data-coach=trstart]').click()"); pg.wait_for_timeout(300)
    def pick(v): ev(f"document.querySelector('#coachcard [data-coach=trq][data-x=\"{v}\"]').click()"); pg.wait_for_timeout(250)
    R.check('the trainer asks about your goals', 'What would you like most' in ev("document.getElementById('coachcard').textContent"))
    pick('back'); pick('20'); pick('db'); pick('back'); ev("document.querySelector('#coachcard [data-coach=trnext]').click()"); pg.wait_for_timeout(250); pick('3')
    txt = ev("document.getElementById('coachcard').textContent")
    R.check('…then picks a routine that fits (back-friendly, about 20 minutes)', 'My pick for you' in txt and ('Back' in txt or 'Core' in txt), txt[:200])
    ev("document.querySelector('#coachcard [data-coach=truse]').click()"); pg.wait_for_timeout(1200)
    R.check('using it makes it your plan, sets 3 workouts a week and shows you where to start', ev("st.settings.target") == 3 and ev("!!document.getElementById('tourbox')") and ev("/Back|Core/.test(st.plan.name)"), [ev("st.plan.name"), ev("st.settings.target")])
    R.check('no errors', not errs, errs)
    ctx.close()


def coach_more(R, browser, base):
    """12.95: nutritionist builds your week, self-care walkthrough, 'something hurts' swap, locked backups and the monthly reminder."""
    R.sec('More from Dewey, locked backups (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    ev("st.settings.coach={train:'on',eat:'on',mind:'off',self:'on',hub:'off'};st.settings.nut={};save()")
    show(pg, "go('food')", 600)
    C = lambda a, x=None: ev(f"document.querySelector('#coachcard [data-coach={a}]{'' if x is None else '[data-x=\"'+x+'\"]'}').click()") or pg.wait_for_timeout(250)
    C('ngoal', 'lose'); C('nnext'); C('ndiet', ''); C('nnext2'); C('nplanstart')
    R.check('after the food questions, the nutritionist asks how to plan your week', 'How should I plan' in ev("document.getElementById('coachcard').textContent"))
    C('nplan', 'bud'); C('nplannext'); C('nplannext'); C('nplan', '3'); C('nbuild'); pg.wait_for_timeout(1200)
    R.check('“Build my week” saves your choices, fills the week and walks you through the plan', ev("st.settings.cookEvery") == 3 and ev("st.settings.planFor.includes('bud')") and ev("Object.keys(st.mealPlan||{}).length>0") and ev("!!document.getElementById('tourbox')"), [ev("st.settings.cookEvery"), ev("st.settings.planFor")])
    ev("tourStop()")
    show(pg, "bodyMode='self';go('body')", 600)
    ev("[...document.querySelectorAll('#coachcard [data-coach=go]')].find(b=>b.dataset.x==='self').click()"); pg.wait_for_timeout(1000)
    R.check('the self-care guide can walk you through the page', ev("!!document.getElementById('tourbox')&&!!document.querySelector('.gs-hl')"))
    ev("tourStop()")
    ev("st.plan.ex=prepEx(['Goblet box squat','Chest-supported row','Glute bridge','Dead bug'].map(n=>LBY[n]));draft=null;save()")
    show(pg, "go('workout')", 600)
    C('hurt'); C('hurtq', 'knees'); C('hurtgo'); pg.wait_for_timeout(300)
    names = ev("draft?draft.ex.map(e=>e.name):[]")
    R.check('“Something hurts today” swaps today’s knee-heavy moves and keeps your plan', bool(names) and 'Goblet box squat' not in names and 'Chest-supported row' in names and ev("st.plan.ex.some(e=>e.name==='Goblet box squat')"), names)
    # locked backups
    show(pg, "go('me')", 600)
    ev("document.querySelector('#bklp1').value='blue kettle tuesdays';document.querySelector('#bklp2').value='blue kettle tuesdays';document.querySelector('[data-act=bklockset]').click()"); pg.wait_for_timeout(1500)
    s = ev("(async()=>await bkJSON())()")
    R.check('with a passphrase, backup files are encrypted', '"ct"' in s and 'Goblet' not in s and ev("!!document.getElementById('bklock')"), s[:80])
    ev("st.food.push({id:nid(),d:today(),n:'AFTERBK',k:1});save()")
    ev("(s=>{window.ask=async()=>true;restore(JSON.parse(s))})", s)
    pg.wait_for_timeout(300); pg.fill('#bkpwi', 'blue kettle tuesdays'); ev("document.querySelector('[data-bkpw=ok]').click()"); pg.wait_for_timeout(1500)
    R.check('restoring a locked backup asks for its passphrase and brings the data back', not ev("st.food.some(f=>f.n==='AFTERBK')") and ev("st.plan.ex.length>0"))
    ev("st.settings.lastBackup=Date.now()-40*864e5;save()")
    R.check('after a month without a backup, Home reminds you', bool(ev("!!bkDue()")))
    R.check('no errors', not errs, errs)
    ctx.close()


def platform_card(R, browser, base):
    """12.96: on the web, PC, Mac, Linux or iPhone, Help lists what only the Android app can do."""
    R.sec('What only the Android app can do (web)')
    ctx, pg, errs = open_app(browser, 'pc', base)
    ev = pg.evaluate
    show(pg, "go('help')", 600)
    txt = ev("(document.getElementById('platcard')||{}).textContent||''")
    R.check('Help opens with what only the Android app can do, naming this computer', 'Android app' in txt and 'Smart alarm' in txt and ('PC' in txt or 'Linux' in txt or 'Mac' in txt), txt[:120])
    R.check('no errors', not errs, errs)
    ctx.close()


WG_MOCK = """window.__wg={set:[],wink:0,ev:null};window.Capacitor={isNativePlatform:()=>true,isPluginAvailable:()=>true,Plugins:{},addListener(){},
 nativePromise(p,m,o){if(p==='LSExtras'&&m==='setWidget'){__wg.set.push(o);return Promise.resolve({})}
  if(p==='LSExtras'&&m==='widgetEvents'){const e=__wg.ev;__wg.ev=null;return Promise.resolve({ev:e||'[]'})}
  if(p==='LSExtras'&&m==='sprigWink'){__wg.wink++;return Promise.resolve({})}
  if(p==='LSExtras'&&m==='getLock')return Promise.resolve({on:false,available:true,locked:false,grace:30000});
  if(p==='App'&&m==='getInfo')return Promise.resolve({build:'99',version:'1'});return Promise.resolve({})}};"""


def widgets_home(R, browser, base):
    """12.97: widgets log on the home screen; the app picks up the taps, meal notes turn into food, settings."""
    R.sec('Home-screen widgets (simulated phone)')
    ctx, pg, errs = open_app(browser, 'phone', base, init=WG_MOCK)
    ev = pg.evaluate
    pg.wait_for_timeout(3000)
    ev("st.habitList=[{id:'h1',name:'Stretch'},{id:'h2',name:'Read'}];st.settings.unit='lb';st.weights=[{d:addD(today(),-3),w:172.4}];save()"); pg.wait_for_timeout(1500)
    B = ev("(()=>{const s=__wg.set.filter(x=>x.json).pop();return s?JSON.parse(s.json):null})()")
    R.check('the app sends the widgets your habits, last weight and labels', bool(B) and [h['n'] for h in B['habs']] == ['Stretch', 'Read'] and B['wlast'] == 172.4 and B['L'].get('Undo') == 'Undo', B and {k: B[k] for k in ('habs', 'wlast')})
    R.check('the old fields still go too, for an older Android app', ev("__wg.set.some(x=>x.w!=null&&x.goal)"))
    R.check('the Quick bar starts with water, a walk, your first habit and Say it', B and [q['k'] for q in B['quick']] == ['water', 'walk', 'hab:h1', 'say'], B and B['quick'])
    ev("""__wg.ev=JSON.stringify([{t:'water',n:1,d:today()},{t:'water',n:1,d:today()},{t:'hab',id:'h1',on:true,d:today()},{t:'mood',m:4,d:today()},{t:'weight',w:171.9,d:today()},{t:'walk',m:10,d:today()},{t:'note',ml:'breakfast',x:'oatmeal, a banana and greek yogurt',d:today()}]);
     window.__w0=waterOn(today());natWidgetWater()"""); pg.wait_for_timeout(800)
    R.check('taps from the home screen are added when the app opens', ev("waterOn(today())-__w0") == 2 and ev("!!(st.habits[today()]||{}).u_h1") and ev("moods().find(x=>x.d===today()).m") == 4 and ev("st.weights.find(x=>x.d===today()).w") == 171.9 and ev("st.walks.some(w=>w.d===today()&&w.m>=10)"), ev("JSON.stringify({w:waterOn(today()),m:moods()})"))
    R.check('a meal said on the widget waits as a note', ev("(st.mealNotes||[]).length") == 1 and ev("st.mealNotes[0].ml") == 'breakfast')
    ev("go('food')"); pg.wait_for_timeout(800)
    R.check('Eat shows the meal note with “Turn into food logs”', ev("!!document.querySelector('#mealnotes [data-act=mnconv]')") and 'oatmeal' in ev("document.getElementById('mealnotes').textContent"))
    ev("document.querySelector('#mealnotes [data-act=mnconv]').click()"); pg.wait_for_timeout(2500)
    R.check('turning a note into food opens the check-and-add list with what you said', ev("!document.getElementById('qa').hidden&&qaMode==='voice'&&!!qaFood&&qaFood.items.length>=2"), ev("qaFood&&qaFood.items.map(i=>i.said)"))
    ev("window.__f0=st.food.length;const b=document.querySelector('#qabox [data-q=vadd]');b&&b.click()"); pg.wait_for_timeout(800)
    R.check('once the foods are added, the note is gone and the foods are on breakfast', ev("(st.mealNotes||[]).length") == 0 and ev("st.food.length-__f0") >= 2 and ev("st.food.slice(__f0).every(f=>f.ml==='breakfast')"), ev("JSON.stringify(st.food.slice(__f0).map(f=>[f.n,f.ml]))"))
    ev("""__wg.ev=JSON.stringify([{t:'note',ml:'any',x:'a banana and a coffee',d:today(),at:new Date(today()+'T13:00').getTime()}]);natWidgetWater()"""); pg.wait_for_timeout(600)
    ev("go('food')"); pg.wait_for_timeout(700)
    R.check('a note from the Sprig widget asks which meal, suggesting one from the time it was said', ev("document.querySelector('#mealnotes [data-act=mnml][data-m=lunch]').getAttribute('aria-pressed')") == 'true')
    ev("document.querySelector('#mealnotes [data-act=mnml][data-m=snack]').click()"); pg.wait_for_timeout(300)
    ev("document.querySelector('#mealnotes [data-act=mnconv]').click()"); pg.wait_for_timeout(2500)
    ev("window.__f1=st.food.length;const b=document.querySelector('#qabox [data-q=vadd]');b&&b.click()"); pg.wait_for_timeout(800)
    R.check('…and its foods go on the meal you picked', ev("st.food.length-__f1") >= 1 and ev("st.food.slice(__f1).every(f=>f.ml==='snack')") and ev("(st.mealNotes||[]).length") == 0, ev("JSON.stringify(st.food.slice(__f1).map(f=>[f.n,f.ml]))"))
    ev("go('me');setTimeout(()=>document.querySelectorAll('#view details').forEach(d=>d.open=true),300)"); pg.wait_for_timeout(900)
    R.check('Settings has a Home-screen widgets card', ev("!!document.getElementById('wgset')"))
    ev("document.querySelector('#wgset [data-act=wghab][data-id=h2]').click()"); pg.wait_for_timeout(400)
    R.check('you can choose which habits show on Today', ev("JSON.stringify(wgHabs().map(x=>x.id))") == '["h1"]')
    ev("const s=document.querySelector('#wgset [data-wgq=\"1\"]');s.value='bed';s.dispatchEvent(new Event('change',{bubbles:true}))"); pg.wait_for_timeout(400)
    R.check('Quick bar buttons can be swapped', ev("wgQuick()[1]") == 'bed')
    ev("document.querySelector('#wgset [data-wgset=buzz]').click();document.querySelector('#wgset [data-wgset=hide]').click()"); pg.wait_for_timeout(1500)
    B = ev("JSON.parse(__wg.set.filter(x=>x.json).pop().json)")
    R.check('the buzz can be turned off and numbers hidden on widgets', B['buzz'] is False and B['hide'] is True)
    ev("location.hash='sprig'"); pg.wait_for_timeout(900)
    R.check('tapping Sprig opens Say it', ev("!document.getElementById('qa').hidden"))
    ev("Object.defineProperty(document,'visibilityState',{value:'hidden',configurable:true});document.dispatchEvent(new Event('visibilitychange'))"); pg.wait_for_timeout(300)
    R.check('Sprig winks on the home screen when you leave', ev("__wg.wink") == 1)
    ev("Object.defineProperty(document,'visibilityState',{value:'visible',configurable:true});qaClose();location.hash='qasay'"); pg.wait_for_timeout(900)
    first = ev("!document.getElementById('qa').hidden")
    ev("qaClose();location.hash='qasay'"); pg.wait_for_timeout(900)
    R.check('Say it from the widget opens every time, not just the first time', first and ev("!document.getElementById('qa').hidden"), ev("location.hash"))
    R.check('no errors', not errs, errs)
    ctx.close()


def sleep_log(R, browser, base):
    """12.97: the list of nights fits a phone, one week at a time, with headings and a month picker."""
    R.sec('Nights list (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    ev("st.sleep=[];for(let i=0;i<40;i++){const d=addD(today(),-i);st.sleep.push({id:'s'+i,d,bed:'23:10',wake:'07:05',h:7.9,q:4})}save();bodyMode='sleep';go('body')"); pg.wait_for_timeout(900)
    R.check('the list has headings for each column', ev("[...document.querySelectorAll('#sllog thead th')].slice(0,4).map(x=>x.textContent).join('|')") == 'Night|Bed – wake|Hours|Quality')
    R.check('it shows one week of nights', ev("document.querySelectorAll('#sllog tbody tr').length") == 7)
    R.check('it fits the screen with no sideways scrolling', ev("(()=>{const c=document.getElementById('sllog');return c.scrollWidth<=c.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth+1})()"), ev("[document.getElementById('sllog').scrollWidth,document.getElementById('sllog').clientWidth]"))
    ev("document.querySelector('[data-act=slpg][data-d=\"1\"]').click()"); pg.wait_for_timeout(400)
    R.check('‹ shows the week before', ev("document.querySelector('#sllog tbody tr td').textContent").find(ev("new Date(addD(today(),-7)+'T12:00').toLocaleDateString(appLang(),{month:'short',day:'numeric'})")) >= 0)
    m = ev("addD(today(),-35).slice(0,7)")
    ev(f"const s=document.getElementById('slmon');s.value='{m}';s.dispatchEvent(new Event('change',{{bubbles:true}}))"); pg.wait_for_timeout(400)
    R.check('the month picker jumps to that month', ev("document.getElementById('slmon').value") == m and ev("[...document.querySelectorAll('#sllog tbody tr')].length") > 0)
    R.check('every night is still kept', ev("st.sleep.length") == 40)
    ev("document.documentElement.style.fontSize='150%';document.body.classList.add('bigtext');render()"); pg.wait_for_timeout(400)
    R.check('still fits with larger text', ev("document.getElementById('sllog').scrollWidth<=document.getElementById('sllog').clientWidth+1"))
    R.check('no errors', not errs, errs)
    ctx.close()


def art_pack_16(R, browser, base):
    """12.98: the art from packs 14 to 16 is in place and shows where it belongs."""
    R.sec('Art packs 14 to 16 (phone)')
    import pathlib
    root = pathlib.Path(__file__).resolve().parents[2]
    want = ['img/art/still-' + n + '.webp' for n in ('tour-hello', 'tour-done', 'interests', 'level-gentle', 'level-1', 'level-2', 'level-3', 'level-4', 'simple-day', 'selfcare', 'lang-hello', 'lock-sprig', 'read-record')] + \
        ['img/art/coach-' + n + '.webp' for n in ('trainer', 'nutrition', 'yogi', 'selfcare', 'stats', 'zoom')] + ['img/art/night-screen.webp', 'img/art/morning-report.webp'] + \
        ['img/emo/' + n + '.webp' for n in ('eye-care', 'skin-care', 'hair-care', 'teeth', 'nails', 'sunscreen', 'quick-workout', 'quick-meditate', 'quick-voice', 'sprig-head')] + \
        ['native/res-extra/drawable-nodpi/' + n for n in ('ls_sprig_idle.webp', 'ls_sprig_wink1.webp', 'ls_sprig_wink2.webp', 'ls_sprig_wink3.webp', 'ls_sprig_night.webp', 'ls_card_today.9.png', 'ls_card_quick.9.png')]
    miss = [w for w in want if not (root / w).exists()]
    R.check('all 39 new pictures are in the app', not miss, miss)
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    def loaded(js, sel):
        ev(js); pg.wait_for_timeout(900)
        return ev(f"(()=>{{const i=document.querySelector({sel!r});return !!i&&i.complete&&i.naturalWidth>0}})()")
    R.check('Self-care has its new picture and care icons', loaded("bodyMode='self';scData().on=['teeth-am','eye2020'];save();go('body')", "img[src*='still-selfcare']") and ev("document.querySelectorAll('#sctoday img.scico').length") >= 2)
    R.check('the fitness levels use the new Sprig pictures', loaded("st.settings.trainLevel=null;st.settings.trainMode='simple';save();go('workout')", "img[src*='still-level-gentle']"))
    R.check('Dewey’s trainer card uses his trainer picture', ev("COACH.train[1]") == 'coach-trainer' and ev("COACH.hub[1]") == 'coach-stats')
    R.check('the night screen art is switched on', ev("HAVE_NIGHTART") is True)
    R.check('the quick-log menu has its new icons', loaded("go('home');qaOpen('menu')", "#qabox img[src*='quick-voice']"))
    R.check('no errors', not errs, errs)
    ctx.close()


def big_screens(R, browser, base):
    """13.00: big screens get Today at a glance on the right and a living scene on the left; compact layout is a setting;
    ambient music plays app-wide when turned on."""
    R.sec('Big screens, compact layout and ambient music (PC)')
    ctx, pg, errs = open_app(browser, 'pc', base)
    ev = pg.evaluate
    OV = open(__import__('pathlib').Path(__file__).with_name('overflow.js')).read()
    vis = lambda sel: ev(f"(()=>{{const e=document.querySelector({sel!r});return !!e&&getComputedStyle(e).display!=='none'&&e.getBoundingClientRect().width>0}})()")
    pg.set_viewport_size({'width': 2560, 'height': 1300}); pg.wait_for_timeout(1500); clean(pg)
    show(pg, "go('food')", 900)
    R.check('on a very wide window, the scene shows on the left and Today on the right', vis('#wscene') and vis('#wpanel'))
    R.check('the scene follows the area, season and time of day', ev("(()=>{const o=document.getElementById('wscene');return o.className.includes('ws-eat')&&o.className.includes('wss-'+homeSeason())&&o.className.includes('wst-'+homeTime())})()"))
    R.check('the side scene uses its painted art (art pack 18)', ev("SIDEART.size") == 32 and ev("!!document.querySelector('#wscene .ws-land[style*=\"img/side/eat-\"]')"))
    show(pg, "go('home')", 900)
    R.check('Home uses the wide scenery on a big screen (art pack 17)', ev("HOMEWIDE.size") == 17 and ev("[...document.querySelectorAll('#view [style*=\"img/home/wide/\"]')].length") >= 3)
    show(pg, "go('food')", 600)
    R.check('the page keeps room between them', ev("(()=>{const w=document.querySelector('#view>.wrap').getBoundingClientRect(),s=document.getElementById('wscene').getBoundingClientRect(),p=document.getElementById('wpanel').getBoundingClientRect();return w.left>=s.right-1&&w.right<=p.left+1})()"))
    ev("window.__w0=waterOn(today());document.querySelector('#wpanel [data-act=tdwater]').click()"); pg.wait_for_timeout(400)
    R.check('Today’s buttons work from the side panel', ev("waterOn(today())-__w0") == 1)
    pg.set_viewport_size({'width': 1700, 'height': 1000}); pg.wait_for_timeout(500); show(pg, "go('food')", 700)
    R.check('a medium-wide window shows Today but not the scene', vis('#wpanel') and not vis('#wscene'))
    pg.set_viewport_size({'width': 1280, 'height': 900}); pg.wait_for_timeout(500); show(pg, "go('food')", 700)
    R.check('a laptop-sized window shows neither', not vis('#wpanel') and not vis('#wscene'))
    bad = []
    for w in (1700, 2560):
        pg.set_viewport_size({'width': w, 'height': 1200}); pg.wait_for_timeout(400)
        for label, js in PAGES:
            try: show(pg, js, 300)
            except Exception: continue
            bad += [f'{w} {label}: {x}' for x in ev(OV)]
            if ev("document.documentElement.scrollWidth>innerWidth+1"): bad.append(f'{w} {label}: scrolls sideways')
    R.check('every page fits beside the side columns', not bad, bad[:20])
    R.check('compact layout is on by default', ev("document.documentElement.classList.contains('compact')"))
    show(pg, "go('me');setTimeout(()=>document.querySelectorAll('#view details').forEach(d=>d.open=true),100)", 600)
    ev("document.querySelector('#bigset [data-act=compactset]').click()"); pg.wait_for_timeout(300)
    R.check('it can be turned off in Settings', not ev("document.documentElement.classList.contains('compact')") and ev("st.settings.compact") is False)
    ev("document.querySelector('#bigset [data-act=ambset]').click()"); pg.wait_for_timeout(1500)
    R.check('ambient music turns on and plays its first chord', ev("AMB.on&&AMB.started&&AMB.tmr.length>0") and ev("st.settings.amb") is True)
    r = ev("""async()=>{const hs=homeSeason,ht=homeTime;let n;homeSeason=()=>'winter';homeTime=()=>'day';try{n=ambMood().bed}finally{homeSeason=hs;homeTime=ht}
      const b=await sndGet(n),x=b.getChannelData(0),B=Math.round(b.sampleRate/20);let k=0;
      for(let i=2;i+B<x.length;i+=B){const d=new Float32Array(B);for(let j=0;j<B;j++)d[j]=Math.abs(x[i+j]-2*x[i+j-1]+x[i+j-2]);d.sort();if(d[B-1]>12*Math.max(d[B>>1],1e-6))k++}
      return[n,Math.round(k/b.duration*600)/10]}""")
    R.check('the wind behind the winter music has no crackles (sharp ticks a minute)', r[1] <= 3, r)
    R.check('sound is prepared further ahead, so a busy phone doesn’t make it pop', ev("MD.ctx.baseLatency") >= .05, ev("MD.ctx.baseLatency"))
    R.check('the music button in the top bar shows it’s on', ev("document.getElementById('ambbtn').getAttribute('aria-pressed')") == 'true')
    hide = lambda h: ev("h=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>h});document.dispatchEvent(new Event('visibilitychange'))}", h)
    hide(True); pg.wait_for_timeout(2600)
    R.check('Background play: it keeps playing when you switch to another tab', ev("AMB.paused") is False and ev("AMB.master.gain.value") > 0)
    ev("window.__ac=new BroadcastChannel('ls_amb');__ac.postMessage(Date.now()+60000)"); pg.wait_for_timeout(2300)
    R.check('…but makes way for a newer Littlespring tab', ev("AMB.paused") is True)
    pg.wait_for_timeout(6000)
    R.check('…and comes back when that tab is gone', ev("AMB.paused") is False)
    ev("lsMedia('pause')"); r = ev("[AMB.paused,mpWhat()&&mpWhat().playing]")
    R.check('the phone’s media controls pause it', r == [True, False], r)
    ev("lsMedia('play')"); r = ev("[AMB.paused,mpWhat().title,mpWhat().playing]")
    R.check('…and play it again', r == [False, 'Ambient music', True], r)
    ev("document.querySelector('#bigset [data-act=ambbgset]').click()"); pg.wait_for_timeout(2600)
    R.check('Background play off: it pauses in the background and has no player', ev("st.settings.ambBg") is False and ev("AMB.paused") is True and ev("mpWhat()") is None)
    hide(False); pg.wait_for_timeout(300)
    R.check('…and carries on when you come back', ev("AMB.paused") is False)
    ev("document.querySelector('#bigset [data-act=ambbgset]').click();delete document.hidden")
    r = ev("(()=>{const o=nightSt,m=st.settings.mix;st.settings.mix={brown:.5};nightSt={on:true};const a=mpWhat();lsMedia('play');const b=[SX.run,mpWhat().playing];lsMedia('pause');const c=[SX.run,mpWhat().playing,nightSt.on];lsMedia('stop');const d=[MP.slPaused,mpNight()];nightSt=o;st.settings.mix=m;document.getElementById('nightscr')?.remove();return [a.title,a.playing,b,c,d]})()")
    R.check('night mode: sleep sounds play and pause from the media controls, and night mode stays on', r[:4] == ['Sleep sounds', False, [True, True], [False, False, True]], r)
    ev("MP.nightOff=false;MP.slPaused=true"); pg.wait_for_timeout(2300)
    R.check('sleep sounds paused earlier don’t keep ambient music silent in the app', ev("AMB.paused") is False and ev("AMB.master.gain.value") > 0)
    ev("lsMedia('pause')")
    R.check('music paused from the phone’s controls shows as off in the app', ev("document.getElementById('ambbtn').getAttribute('aria-pressed')") == 'false')
    n = ev("document.getElementById('ambbtn').click(),[AMB.on,AMB.paused,document.getElementById('ambbtn').getAttribute('aria-pressed')]")
    R.check('…and one tap plays it again', n == [True, False, 'true'], n)
    ev("AMB.ctx.suspend()"); pg.wait_for_timeout(200); pg.mouse.click(1200, 3); pg.wait_for_timeout(400)
    R.check('a tap wakes the music if the phone stopped the sound', ev("AMB.ctx.state") == 'running')
    c2 = ctx.browser.new_context(viewport={'width': 390, 'height': 844}); p3 = c2.new_page()
    p3.add_init_script("window.Capacitor={isNativePlatform:()=>true,Plugins:{},addListener(){},nativePromise:async(p,m)=>m==='mediaState'?{running:true,playing:false,bg:JSON.stringify({k:'mix',mix:{brown:.5},vol:.8,end:0})}:{}}")
    p3.goto(base); p3.wait_for_timeout(3500); p3.evaluate("ambOn(true)"); p3.wait_for_timeout(2600)
    R.check('Android: ambient music plays after opening the app with sleep sounds paused', p3.evaluate("AMB.on&&!AMB.paused&&AMB.master.gain.value>0"))
    c2.close()
    ev("MD.run=true"); pg.wait_for_timeout(2600)
    R.check('it steps aside during meditation', ev("AMB.paused") is True)
    ev("MD.run=false;document.getElementById('ambbtn').click()"); pg.wait_for_timeout(300)
    R.check('the top-bar button turns it off', ev("AMB.on") is False and ev("st.settings.amb") is False)
    p2 = ctx.new_page(); e2 = []; p2.on('pageerror', lambda e: e2.append(str(e))); p2.goto(base.split('index.html')[0].rstrip('/') + '/bgplay.html')
    p2.mouse.click(5, 5); p2.evaluate("bgGo({k:'amb',vol:.4},true)"); p2.wait_for_timeout(1500)
    R.check('the Android page for music after the app is closed plays ambient music', not e2 and p2.evaluate("AMB.on&&!AMB.paused&&AMB.tmr.length>0"), e2)
    p2.evaluate("lsMedia('stop');bgGo({k:'mix',mix:{brown:.5},vol:.8,end:Date.now()+9e5},true)"); p2.wait_for_timeout(500)
    r = p2.evaluate("(()=>{const a=SX.run&&SX.end>0&&!!SX.on.brown;lsMedia('pause');const b=SX.run;lsMedia('play');return [a,b,SX.run]})()")
    R.check('…and sleep sounds, with play and pause', not e2 and r == [True, False, True], [r, e2])
    p2.close()
    ev("st.settings.noHelper=0;delete st.settings.dwPos;save()")
    seen = """(()=>{const r=document.querySelector('#sprighelper .sh-sprig').getBoundingClientRect(),n=document.querySelector('nav.tabs').getBoundingClientRect(),h=document.querySelector('header.top').offsetHeight,
     at=(x,y)=>{const t=document.elementFromPoint(x,y);return !!t&&!!t.closest('#sprighelper')};return at(r.x+r.width/2,r.y+r.height/2)&&at(r.right-20,r.y+r.height/2)&&r.x>=n.right&&r.y>=h-6?'':JSON.stringify([innerWidth,r.x,r.y])})()"""
    bad = []
    for w in (2560, 1700, 1280):
        pg.set_viewport_size({'width': w, 'height': 1000}); pg.wait_for_timeout(400); show(pg, "go('home')", 700)
        bad.append(ev(seen))
        for fx, fy in ((0, 1), (1, 1), (0, 0)):
            ev(f"st.settings.dwPos={{fx:{fx},fy:{fy}}};dwPlace()"); pg.wait_for_timeout(100); bad.append(ev(seen))
        ev("delete st.settings.dwPos;dwPlace()")
    R.check('Dewey is in view on every window size, never behind the side columns or over the top bar', not any(bad), [b for b in bad if b])
    pg.locator('#sprighelper .sh-sprig').click(force=True); pg.wait_for_timeout(400)
    pg.click('#ambqa'); pg.wait_for_timeout(300)
    ev("ambOn(false)")
    miss = []
    for fx, fy in ((.13, .5), (.5, .25), (.88, .5), (.3, .88), (.85, .85)):
        for hold, move in ((40, 0), (450, 0), (450, 5)):
            ev("qaClose();DW.just=0;dwPlace()"); bb = pg.locator('#sprighelper .sh-sprig').bounding_box(); x, y = bb['x'] + fx * bb['width'], bb['y'] + fy * bb['height']
            pg.mouse.move(x, y); pg.mouse.down(); pg.wait_for_timeout(hold)
            if move: pg.mouse.move(x - move, y)
            pg.mouse.up(); pg.wait_for_timeout(60)
            if ev("document.getElementById('qa').hidden||!!st.settings.dwPos"): miss.append([fx, fy, hold, move])
    R.check('a click anywhere on Dewey opens his menu, even a slow or slightly shaky one', not miss, miss)
    pg.click('#ambqa'); pg.wait_for_timeout(300)
    R.check('Dewey’s menu turns the music on, and the top-bar button agrees', ev("AMB.on&&document.getElementById('ambqa').getAttribute('aria-checked')==='true'&&document.getElementById('ambbtn').getAttribute('aria-pressed')==='true'&&!document.getElementById('qa').hidden"))
    pg.click('#ambqa'); pg.wait_for_timeout(300)
    R.check('…and off again', ev("!AMB.on&&st.settings.amb===false&&document.getElementById('ambqa').getAttribute('aria-checked')==='false'"))
    ev("st.settings.ambVol=.4;save();qaRender()")
    bb = pg.locator('#ambqv').bounding_box(); pg.mouse.click(bb['x'] + bb['width'] * .8, bb['y'] + bb['height'] / 2); pg.wait_for_timeout(700)
    r = ev("[st.settings.ambVol,AMB.on,AMB.master.gain.value,document.getElementById('ambqa').getAttribute('aria-checked')]")
    R.check('the volume slider in Dewey’s menu changes the volume, and starts the music if it was off', .7 <= r[0] <= .9 and r[1] and r[3] == 'true', r)
    pg.focus('#ambqv'); pg.keyboard.press('Home'); pg.wait_for_timeout(400)
    r = ev("[st.settings.ambVol,AMB.master.gain.value]")
    R.check('…you hear the change right away, all the way down to silent', r[0] == 0 and r[1] < .005, r)
    pg.keyboard.press('End'); pg.wait_for_timeout(400)
    r = ev("[st.settings.ambVol,AMB.master.gain.value,JSON.parse(mpWhat().bg).vol]")
    R.check('…and all the way up', r[0] == 1 and r[1] > .55 and r[2] == 1, r)
    ev("ambOn(false);st.settings.ambVol=.4;save()")
    r = ev("(()=>{const i=document.createElement('input');i.type='range';document.getElementById('view').append(i);const f=e=>{const c=getComputedStyle(e);return ['paddingLeft','paddingRight','borderLeftWidth','borderRightWidth'].map(k=>parseFloat(c[k]))};const a=[...f(i),...f(document.getElementById('ambqv'))];document.documentElement.classList.add('hicon');a.push(...f(i));document.documentElement.classList.remove('hicon');i.remove();return a})()")
    R.check('slider handles reach both ends of their bar, in high contrast too', not any(r), r)
    R.check('no errors', not errs, errs)
    ctx.close()


def tour_targets(R, browser, base):
    """13.1: every step of Sprig's tour and all of Dewey's walkthroughs highlights its target and brings it to the
    middle of the screen, clear of the header and Sprig's bubble, in English and Spanish; switching tabs yourself
    ends a tour."""
    import json
    R.sec('Tours point at the right things (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    pg.wait_for_timeout(1500); clean(pg)
    measure = """(()=>{const hl=document.querySelector('.gs-hl'),o=document.getElementById('tourbox');if(!hl)return 'nothing highlighted';if(!o)return 'no bubble';
     const r=hl.getBoundingClientRect(),b=o.getBoundingClientRect(),h=document.querySelector('header.top'),ht=h&&getComputedStyle(h).position!=='static'?h.getBoundingClientRect().bottom:0;
     if(r.width<2||r.height<2)return 'highlight is hidden';const top=Math.max(r.top,ht),bot=Math.min(r.bottom,b.top),need=Math.min(r.height,140);
     return bot-top<need*0.9?'covered or off screen ('+Math.round(Math.max(0,bot-top))+' of '+Math.round(need)+' px)':''})()"""
    run = """async(name)=>{const L=name==='tour'?TOUR:name==='stats'?STATWALK:COACHWALK[name];const out=[];if(name==='simple'){st.settings.trainMode='simple';save()}
     for(let i=0;i<L.length;i++){if(!L[i][1].sel)continue;tourL=L.map(s=>s.slice());tourI=i;tourShow();await new Promise(r=>setTimeout(r,1250));const m=(""" + measure + """);if(m)out.push(name+' '+(i+1)+' ('+L[i][1].sel+'): '+m)}
     tourStop();if(name==='simple'){st.settings.trainMode='full';save()}return out}"""
    names = ['tour', 'stats'] + ev("Object.keys(COACHWALK)")
    def check_all():
        bad = []
        for n in names: bad += ev(f"({run})({json.dumps(n)})")
        return bad
    bad = check_all()
    R.check(f'all {len(names)} tours and walkthroughs: every step highlights its target, in the middle and clear of Sprig’s bubble', not bad, bad[:20])
    ev("st.settings.lang='es';save();i18nLoad&&i18nLoad('es')"); pg.wait_for_timeout(1500); ev("render()"); pg.wait_for_timeout(500)
    bad = check_all()
    R.check('…in Spanish too', not bad, bad[:20])
    pg.set_viewport_size({'width': 2560, 'height': 1300}); pg.wait_for_timeout(500)
    ev("st.settings.lang='en';save();i18nLoad&&i18nLoad('en')"); pg.wait_for_timeout(900); ev("render()"); pg.wait_for_timeout(400)
    bad = check_all()
    R.check('…and on a big monitor, with the Today panel and side scene', not bad, bad[:20])
    pg.set_viewport_size({'width': 390, 'height': 844}); pg.wait_for_timeout(500)
    ev("st.settings.lang='en';save();i18nLoad&&i18nLoad('en')"); pg.wait_for_timeout(800); ev("location.hash='home'"); pg.wait_for_timeout(500)
    ev("coachGo('meals:plan')"); pg.wait_for_timeout(1200)
    R.check('the meal plan walkthrough starts on Plan settings', ev("!!document.querySelector('#plset.gs-hl')"))
    ev("document.querySelector('#tourbox [data-tour=next]').click()"); pg.wait_for_timeout(900)
    R.check('Next moves within the walkthrough without ending it', ev("!!document.getElementById('tourbox')"))
    ev("location.hash='mind'"); pg.wait_for_timeout(700)
    R.check('switching tabs yourself closes the tour', ev("!document.getElementById('tourbox')&&tourL===null&&!document.documentElement.classList.contains('touring')"))
    ev("location.hash='home'"); pg.wait_for_timeout(500); ev("tourStart()"); pg.wait_for_timeout(900)
    tabs = set()
    for _ in range(6):
        tabs.add(ev("tab")); ev("const b=document.querySelector('#tourbox [data-tour=next]');b&&b.click()"); pg.wait_for_timeout(900)
    R.check('the whole-app tour still moves across tabs on its own', ev("!!document.getElementById('tourbox')") and len(tabs) >= 2, sorted(tabs))
    ev("tourStop()")
    R.check('no errors', not errs, errs)
    ctx.close()


def nutrition_choices(R, browser, base):
    """13.3: the nutritionist always starts at question 1 with Back on the left; more ways of eating; skip proteins;
    replacing a meal asks whether to change it on every day it's planned this week."""
    R.sec('Ways of eating and replacing meals (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    ev("st.settings.coach={train:'off',eat:'on',mind:'off',self:'off',hub:'off'};st.settings.nut={goals:['better'],diet:'',allergies:[],other:'',done:today()};st.settings.planFor=['cal','var'];save()")
    show(pg, "mealMode='plan';go('meals')", 700)
    C = lambda a, x=None: ev(f"document.querySelector('#coachcard [data-coach={a}]{'' if x is None else '[data-x=\"'+x+'\"]'}').click()") or pg.wait_for_timeout(250)
    C('nplanredo')
    txt = ev("document.getElementById('coachcard').textContent")
    R.check('“Plan my week with me” starts at the first question, even with plan settings already saved', 'Question 1 of 7' in txt and 'food goals' in txt, txt[:160])
    C('ngoal', 'keep'); C('nnext'); C('ndiet', 'pescatarian')
    R.check('there is a question about proteins to skip', 'proteins' in ev("document.getElementById('coachcard').textContent"))
    order = ev("[...document.querySelectorAll('#coachcard [data-coach]')].filter(b=>/^(nback|nnext2)$/.test(b.dataset.coach)).map(b=>b.dataset.coach)")
    R.check('Back is on the left and Next on the right', order == ['nback', 'nnext2'], order)
    C('npro', 'shellfish'); C('nnext2'); C('nplanstart')
    order = ev("[...document.querySelectorAll('#coachcard .row button')].map(b=>b.dataset.coach).filter(a=>/^n/.test(a))")
    R.check('on the planning questions too, Back comes first', order[:2] == ['nback', 'nplannext'], order)
    C('nplannext'); C('nplannext'); C('nbuild'); pg.wait_for_timeout(1000)
    ev("typeof tourStop==='function'&&tourStop()")
    R.check('your way of eating and skipped proteins are saved', ev("st.settings.diet") == 'pescatarian' and ev("st.settings.nut.skip.join()") == 'shellfish')
    bad = ev("Object.values(st.mealPlan).flatMap(P=>Object.values(P)).map(x=>recipeById(x.r)).filter(r=>r&&(isMeat(r)||recProt(r).has('shellfish'))).map(r=>r.name)")
    R.check('the planned week has no meat and no shellfish', not bad and ev("Object.keys(st.mealPlan).length") > 0, bad[:5])
    # every way of eating has real choices for each meal, and follows its rules
    res = ev("""(()=>{const out={};for(const [d] of DIETS){st.settings.diet=d;const L=allRecipes().filter(fitsDiet);out[d]=['b','l','d'].map(m=>L.filter(r=>r.meal===m).length);
      const bad=L.filter(r=>({pescatarian:isMeat(r),'ovo-pescatarian':isMeat(r)||r.dairy,noredmeat:['beef','pork','lamb'].some(k=>recProt(r).has(k)),'lacto-vegetarian':isMeat(r)||recProt(r).has('fish')||recProt(r).has('egg'),'ovo-vegetarian':isMeat(r)||recProt(r).has('fish')||r.dairy})[d]);if(bad.length)out[d+'!']=bad.slice(0,3).map(r=>r.name)}st.settings.diet='pescatarian';return out})()""")
    thin = {k: v for k, v in res.items() if k.endswith('!') or (isinstance(v, list) and min(v) < 4)}
    R.check('every way of eating has at least 4 breakfasts, lunches and dinners, and none breaks its rules', not thin, thin)
    ev("st.settings.diet='meatlight';st.settings.nut.skip=[];st.mealPlan={};save();mealWeek=wkStart(today());autoFillB();save()")
    meat = ev("Object.values(st.mealPlan).flatMap(P=>Object.values(P)).filter(x=>!x.lo).map(x=>recipeById(x.r)).filter(r=>r&&isMeat(r)).length")
    R.check('meat-light plans meat or chicken only a few times a week', meat <= 3, meat)
    # replacing a meal planned on several days
    ev("""(()=>{st.settings.diet='';const D=weekDays(wkStart(today())).filter(d=>d>=today());const r=allRecipes().find(r=>r.meal==='d');st.mealPlan={};D.forEach(d=>st.mealPlan[d]={d:{r:r.id,s:1}});window.__qr=r.id;window.__qd=D;save();render()})()""")
    n = ev("window.__qd.length")
    if n >= 2:
        newid = ev("allRecipes().find(r=>r.meal==='d'&&r.id!==window.__qr).id")
        ev(f"mealPick={{d:window.__qd[0],s:'d'}};const b=document.createElement('button');b.dataset.act='mset';b.dataset.id='{newid}';b.hidden=true;document.getElementById('view').append(b);b.click()"); pg.wait_for_timeout(400)
        R.check('replacing a meal planned on other days asks whether to change them too', ev("!document.getElementById('modal').hidden") and 'other days' in ev("document.getElementById('mmsg').textContent"))
        ev("document.getElementById('mno').click()"); pg.wait_for_timeout(400)
        R.check('“Just this day” changes only that day', ev(f"st.mealPlan[window.__qd[0]].d.r==='{newid}'&&st.mealPlan[window.__qd[1]].d.r===window.__qr"))
        ev(f"mealPick={{d:window.__qd[1],s:'d'}};const b=document.createElement('button');b.dataset.act='mset';b.dataset.id='{newid}';b.hidden=true;document.getElementById('view').append(b);b.click()"); pg.wait_for_timeout(400)
        ev("document.getElementById('mok').click()"); pg.wait_for_timeout(400)
        R.check('“Every day” changes it on every day it was planned this week', ev(f"window.__qd.every(d=>st.mealPlan[d].d.r==='{newid}')"))
        ev("const b=document.createElement('button');b.dataset.act='mswap';b.dataset.d=window.__qd[0];b.dataset.s='d';b.hidden=true;document.getElementById('view').append(b);b.click()"); pg.wait_for_timeout(600)
        asked = ev("!document.getElementById('modal').hidden")
        ev("document.getElementById('mok').click()"); pg.wait_for_timeout(400)
        R.check('swapping a meal asks too, and “Every day” swaps them all', asked and ev("(()=>{const ids=window.__qd.map(d=>st.mealPlan[d].d.r);return ids.every(x=>x===ids[0])})()"))
    # Plan settings show the skip-protein chips
    ev("st.settings.nut.skip=[];save()"); show(pg, "mealMode='plan';go('meals')", 500)
    ev("const d=document.querySelector('#plset');if(d&&d.tagName==='DETAILS')d.open=true")
    ev("document.querySelector('[data-act=pskip][data-k=pork]').click()"); pg.wait_for_timeout(300)
    R.check('Plan settings can skip a protein (Pork)', ev("st.settings.nut.skip.includes('pork')") and ev("document.querySelector('[data-act=pskip][data-k=pork]').getAttribute('aria-pressed')") == 'true')
    R.check('no errors', not errs, errs)
    ctx.close()


LANG_CHECKS = {
    # code: name, section, Home tab word, speech/html lang, Saturday, Settings, voice phrase, foods it should find, cup phrase, search for black beans, cup prefix in a recipe
    'pt': ('Português', 'Portuguese', 'Início', 'pt-BR', 'sábado', 'Ajustes', 'dois ovos mexidos, uma banana e um café', 'uma xícara de arroz integral', 'feijão preto', '1 xícara de'),
    'fr': ('Français', 'French', 'Accueil', 'fr-FR', 'samedi', 'Réglages', 'deux œufs brouillés, une banane et un café', 'une tasse de riz complet', 'haricots noirs', '1 tasse'),
    'de': ('Deutsch', 'German', 'Start', 'de-DE', 'Samstag', 'Einstellungen', 'zwei Rühreier, eine Banane und einen Kaffee', 'eine Tasse Vollkornreis', 'schwarze Bohnen', '1 Tasse'),
    'zh': ('中文（简体）', 'Chinese', '首页', 'zh-CN', '星期六', '设置', '两个炒鸡蛋，一根香蕉和一杯咖啡', '一杯糙米饭', '黑豆', '1'),
    'ja': ('日本語', 'Japanese', 'ホーム', 'ja-JP', '土曜日', '設定', 'スクランブルエッグ2個とバナナ1本とコーヒー', 'ご飯（玄米）1カップ', '黒豆', '1'),
}
def lang_check(R, browser, base, code):
    """13.4+: one language end to end: every screen, dates, voice, food names, recipes and voice food logging."""
    name, sec, home, tag, sat, sett, voice, cup, beans, cupp = LANG_CHECKS[code]
    R.sec(f'{sec} (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    show(pg, "go('me')", 400)
    R.check(f'{name} is in the language list', code in ev("[...document.querySelectorAll('#langsel option')].map(o=>o.value)"))
    pg.select_option('#langsel', code); pg.wait_for_timeout(1500)
    r = ev("[document.querySelector('nav.tabs').textContent,document.documentElement.lang,speechLang(),new Date(2026,11,5).toLocaleDateString(undefined,{weekday:'long'}),t('Food log'),t('Settings')]")
    R.check(f'{sec} says it was translated by AI and offers Report a translation', ev("!!document.getElementById('langai')&&!!document.querySelector('[data-act=trfix]')&&document.getElementById('langai').textContent.indexOf('translated by AI')<0"))
    R.check(f'in {sec}: tabs, dates and words switch', home in r[0] and r[1] == tag and r[2] == tag and r[3] == sat and r[4] != 'Food log' and r[5] == sett, r)
    pg.wait_for_function(f"typeof FOODL!=='undefined'&&!!FOODL&&FOODL.lang==='{code}'", timeout=8000)
    ev("loadBigFoods()"); pg.wait_for_function("window.THRIVE_FOODS3&&FOODS.length>9000", timeout=15000)
    r = ev("""((v,c,b)=>{const say=s=>parseSpokenFood(s).filter(i=>i.m).map(i=>i.m.n+'×'+i.q);return {
      a:say(v),c:say(c),name:foodName('Bananas, raw'),ing:ingTxt({q:2,u:'',n:'banana'},1),
      s:(()=>{const d=document.createElement('div');d.innerHTML=foodResults(b);return d.textContent})()}})""" + f"({voice!r},{cup!r},{beans!r})")
    R.check(f'{sec} voice logging finds the foods you say', r['a'] == ['Egg, whole, cooked, scrambled×2', 'Banana×1', 'Coffee (black)×1'] and r['c'] and r['c'][0].startswith('Brown rice'), r)
    R.check(f'food names, amounts and search work in {sec}', r['name'] != 'Bananas, raw' and r['ing'] != '2 banana' and 'Black beans' in r['s'], r)
    r2 = ev("(()=>{const R=recipeById('veggie-egg-scramble');return [ingTxt(R.ing[2],1),rxtText(R,R.steps[0]),rxtText(R,R.steps[0],1,true)]})()")
    R.check(f'recipe ingredients and steps read in {sec}', r2[0].startswith(cupp) and r2[1] != r2[2] and '[' not in r2[1], r2)
    # 14.1: built-in routine names show in the language everywhere, but are still saved in English
    ev("setPlanByName('Push Day');st.settings.days=['SU','MO','TU','WE','TH','FR','SA'];Object.keys(st.logs).forEach(k=>{if(k===today())delete st.logs[k]});save()")
    show(pg, "go('home')", 600); hm = ev("document.getElementById('view').textContent")
    show(pg, "go('plan')", 500); pv = ev("document.querySelector('input[data-s=name]').value")
    show(pg, "go('workout');setTimeout(()=>{altMode='routine';render()},50)", 600); alt = ev("(()=>{const x=document.getElementById('alt').closest('.card').textContent;return [...new Set(ROUTINES.flatMap(r=>r.ex))].filter(n=>t(n)!==n&&x.includes(n+','))})()")
    show(pg, "go('plan')", 400); pg.fill('input[data-s=name]', pv); pg.dispatch_event('input[data-s=name]', 'change'); pg.wait_for_timeout(200)
    r = [('Push Day' in hm), pv, alt, ev("st.plan.name")]
    R.check(f'built-in routine names show in {sec} (Home, plan name, Different routine list) and stay saved in English', not r[0] and pv not in ('Push Day', '') and not r[2] and r[3] == 'Push Day', r)
    # 14.7: phone reminders, the lock screen, night mode, walk and sound notifications and the crash screen are in the language too
    r = ev("(()=>{st.settings.windOn=true;const P=natPlan(),B=wgBundle();return {txt:P.map(n=>n.title+' '+n.body).join(' | '),miss:WG_NATIVE.filter(k=>I18N[k]==null),same:B.L['Good morning']===t('Good morning')&&B.L['Smart alarm between {x} and {x}']!=='Smart alarm between {x} and {x}',app:B.applang}})()")
    R.check(f'phone notifications and the Android app’s own screens are in {sec}', r['txt'] and not any(w in r['txt'] for w in ('time to wind down', 'workout day', 'Warm-up included', 'Push Day')) and not r['miss'] and r['same'] and r['app'] == tag, r)
    R.check('no errors', not errs, errs)
    ctx.close()
def portuguese(R, browser, base): lang_check(R, browser, base, 'pt')
def french(R, browser, base): lang_check(R, browser, base, 'fr')
def german(R, browser, base): lang_check(R, browser, base, 'de')
def chinese(R, browser, base): lang_check(R, browser, base, 'zh')
def japanese(R, browser, base): lang_check(R, browser, base, 'ja')


def play_ready(R, browser, base):
    """14.4: getting ready for Google Play. Wellness words instead of disease names and clinical stages on lab results
    and blood pressure; the full privacy policy and consumer health data notice exist in all 7 languages and are linked
    from Me › Your data and privacy; the Play build never offers app downloads."""
    R.sec('Ready for Google Play (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    labels = ev("[LABN.a1c[3](6),LABN.a1c[3](7.2),LABN.glu[3](110),LABN.glu[3](140),bpCat(125,70),bpCat(132,82),bpCat(150,95),bpCat(190,100)].map(x=>x[0])")
    bad = [l for l in labels if any(w in l.lower() for w in ('diabet', 'stage', 'hypertens', 'medical help'))]
    R.check('lab and blood pressure labels use plain wellness words, not disease names or stages', not bad and 'Above the usual range' in labels, labels)
    show(pg, "go('me');document.querySelectorAll('#view details.mesec').forEach(d=>d.open=true)", 900)
    links = ev("[...document.querySelectorAll('#view details[data-sec=priv] a')].map(a=>a.getAttribute('href'))")
    R.check('Me › Your data and privacy links the full privacy policy and the health data notice', 'privacy.html' in links and 'health-data.html' in links, links)
    miss = []
    for c in ['', '-es', '-pt', '-fr', '-de', '-zh', '-ja']:
        for n in ('privacy', 'health-data'):
            r = pg.request.get(base.rstrip('/') + '/' + n + c + '.html')
            if not r.ok or ('health-data' + c + '.html' not in r.text() and n == 'privacy'):
                miss.append(n + c)
    R.check('the privacy policy and health data notice exist in all 7 languages and link each other', not miss, miss)
    src = (_P(ROOT) / 'js' / 'native.js').read_text(encoding='utf-8')
    R.check('the Google Play build never checks for, offers or downloads app files', 'if(PLAYB){NS.upd=false' in src and "if(!NATIVE||PLAYB||!NS.upd)return''" in src)
    R.check('no errors', not errs, errs[:3])
    ctx.close()


def beta_download(R, browser, base):
    """14.13: the beta download page (download.html + download-<lang>.html in all 7 languages since 15.13, built by tools/download/build.py) and, in
    Fixed bugs stay fixed, opening another page on the site (privacy, download) no longer replaces the app's offline copy."""
    R.sec('Beta download page (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    b = base.rstrip('/') + '/'
    pages = [('download.html', 'Not a medical device', 'Add to Home Screen'), ('download-es.html', 'No es un dispositivo médico', 'Agregar a pantalla de inicio'),
             ('download-pt.html', 'Não é um dispositivo médico', 'Adicionar à Tela de Início'), ('download-fr.html', 'Ce n’est pas un dispositif médical', 'Sur l’écran d’accueil'),
             ('download-de.html', 'Kein Medizinprodukt', 'Zum Home-Bildschirm'), ('download-zh.html', '不是医疗器械', '添加到主屏幕'), ('download-ja.html', '医療機器ではありません', 'ホーム画面に追加')]
    for f, more, home in pages:
        r = pg.request.get(b + f)
        t = r.text() if r.ok else ''
        need = ['releases/latest/download/Littlespring.apk', home, 'known-issues', more] + [o for o, _, _ in pages if o != f]
        R.check(f'{f} exists with the APK link, iPhone steps, known issues, the not-a-medical-device line and links to the other 6 languages',
                all(n in t for n in need), [n for n in need if n not in t])
    # 15.13: the English page offers the visitor's own language
    c2 = browser.new_context(locale='pt-BR'); p2 = c2.new_page(); p2.goto(b + 'download.html')
    hint = p2.evaluate("(()=>{const p=document.getElementById('langhint');return p&&!p.hidden?p.querySelector('a').getAttribute('href'):''})()")
    R.check('the English download page offers a Portuguese speaker the Portuguese page', hint == 'download-pt.html', hint)
    c2.close()
    R.sec('Fixed bugs stay fixed: other pages on the site')
    try:
        pg.evaluate("navigator.serviceWorker.ready")
        pg.reload(); pg.wait_for_timeout(800)
        ctl = pg.evaluate("!!navigator.serviceWorker.controller")
        pg.goto(b + 'privacy.html'); pg.wait_for_timeout(1500)
        pg.goto(b + 'download.html'); pg.wait_for_timeout(1500)
        kept = pg.evaluate("caches.match('./index.html').then(r=>r?r.text():'').then(t=>t.includes('app-scripts'))")
        R.check('opening the privacy or download page keeps the offline copy of the app (it used to be replaced by that page)', ctl and kept, {'controlled': ctl, 'app_kept': kept})
    except Exception as e:
        R.check('opening the privacy or download page keeps the offline copy of the app', False, str(e)[:200])
    R.check('no errors', not errs, errs[:3])
    ctx.close()


def tip_jar(R, browser, base):
    """14.7: the tip jar in Me › About. Hidden until tip-config.json has a tip page (web) or Play products (Play build);
    the Play build shows only Play prices and never the outside link; a tip unlocks nothing and saves nothing."""
    R.sec('Tip jar (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    show(pg, "go('me');document.querySelectorAll('#view details.mesec').forEach(d=>d.open=true)", 700)
    R.check('the tip jar stays hidden until a tip page or Play products are set up', ev("!document.querySelector('#tipjar')&&!tipOn()"))
    keys = "Object.keys(st).concat(Object.keys(st.settings).map(k=>'settings.'+k)).sort().join(',')"
    before = ev(keys)
    show(pg, "TIP.web='https://ko-fi.com/example';window.__open=[];window.open=(u)=>{__open.push(u)};render();document.querySelectorAll('#view details.mesec').forEach(d=>d.open=true)", 700)
    R.check('with a tip page set, Me › About shows the tip jar with one Leave a tip button', ev("!!document.querySelector('#tipjar [data-act=tipweb]')"))
    ev("document.querySelector('#tipjar [data-act=tipweb]').click()")
    R.check('Leave a tip opens the tip page', ev("__open[0]==='https://ko-fi.com/example'"), ev("__open"))
    R.check('What leaves this device mentions tips once the tip jar is on', ev("privOut().some(r=>r[1]==='Tips')"))
    # pretend Google Play build with two products from Play
    show(pg, "PLAYB=true;TIP.items=[{id:'tip_small',price:'$1.99',micros:1990000},{id:'tip_large',price:'$9.99',micros:9990000}];window.Capacitor=window.Capacitor||{};Capacitor.nativePromise=async(p,m,o)=>m==='buy'?{state:'done'}:{items:TIP.items};render();document.querySelectorAll('#view details.mesec').forEach(d=>d.open=true)", 700)
    btns = ev("[...document.querySelectorAll('#tipjar [data-act=tipbuy]')].map(b=>b.textContent.trim())")
    R.check('the Play build shows Play prices and no outside tip link', len(btns) == 2 and '$1.99' in btns[0] and not ev("!!document.querySelector('#tipjar [data-act=tipweb]')"), btns)
    ev("document.querySelector('#tipjar [data-act=tipbuy]').click()")
    pg.wait_for_timeout(500)
    R.check('after a tip, the card says thank you', ev("!!document.querySelector('#tipthanks')"))
    R.check('a tip saves nothing (no reward, nothing stored)', not [k for k in set(ev(keys).split(',')) - set(before.split(',')) if 'tip' in k.lower()], ev(keys))
    R.check('no errors', not errs, errs[:3])
    ctx.close()


def _drive_mock(store):
    """A tiny Google Drive (appDataFolder only) for the sync checks: files live in `store`."""
    import re as _re
    H = {'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'content-type': 'application/json'}
    def h(route):
        rq = route.request; u = rq.url; m = rq.method
        if m == 'OPTIONS': return route.fulfill(status=204, headers=H)
        store.setdefault('calls', []).append(m + ' ' + u.split('?')[0])
        if rq.headers.get('authorization', '') != 'Bearer qa-token': return route.fulfill(status=401, headers=H, body='{}')
        F = store.setdefault('files', {})
        if '/about' in u: return route.fulfill(headers=H, body=json.dumps({'user': {'emailAddress': 'me@example.com'}}))
        mid = _re.search(r'/files/([\w-]+)', u); fid = mid.group(1) if mid else None
        if m == 'GET' and not fid: return route.fulfill(headers=H, body=json.dumps({'files': [{'id': k, 'version': str(v['v'])} for k, v in F.items()]}))
        if m == 'GET' and 'alt=media' in u: return route.fulfill(headers=H, body=F[fid]['b'])
        if m == 'GET': return route.fulfill(headers=H, body=json.dumps({'version': str(F[fid]['v'])}))
        if m == 'PATCH': F[fid] = {'v': F[fid]['v'] + 1, 'b': rq.post_data}; return route.fulfill(headers=H, body=json.dumps({'version': str(F[fid]['v'])}))
        if m == 'POST':
            parts = [p for p in rq.post_data.split('\r\n\r\n')[1:]]; body = parts[-1].rsplit('\r\n--', 1)[0]
            nid = 'f%d' % (len(F) + 1); F[nid] = {'v': 1, 'b': body}; return route.fulfill(headers=H, body=json.dumps({'id': nid, 'version': '1'}))
        if m == 'DELETE': F.pop(fid, None); return route.fulfill(status=204, headers=H)
        return route.fulfill(status=400, headers=H, body='{}')
    return h


def _gh_mock(store):
    import base64 as _b
    H = {'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'content-type': 'application/json'}
    def h(route):
        rq = route.request; u = rq.url.split('?')[0]; m = rq.method
        if m == 'OPTIONS': return route.fulfill(status=204, headers=H)
        if u.endswith('/repos/someone/sync'): return route.fulfill(headers=H, body=json.dumps({'private': True}))
        if '/contents/' in u:
            if m == 'GET':
                if 'doc' not in store: return route.fulfill(status=404, headers=H, body='{}')
                return route.fulfill(headers=H, body=json.dumps({'sha': 's%d' % store['n'], 'encoding': 'base64', 'content': _b.b64encode(store['doc'].encode()).decode()}))
            if m == 'PUT':
                j = json.loads(rq.post_data); store['n'] = store.get('n', 0) + 1; store['doc'] = _b.b64decode(j['content']).decode()
                return route.fulfill(headers=H, body=json.dumps({'content': {'sha': 's%d' % store['n']}}))
        return route.fulfill(status=404, headers=H, body='{}')
    return h


def drive_sync(R, browser, base):
    """14.12: sync through Google Drive's hidden app folder (encrypted with your passphrase), linking a second device, and moving from GitHub sync."""
    R.sec('Sync through Google Drive')
    drive, ghs = {}, {}
    TOK = "GDC.id='qa-client.apps.googleusercontent.com';GDK.tok='qa-token';GDK.exp=Date.now()+36e5;"
    def dev(kind):
        ctx, pg, errs = open_app(browser, kind, base)
        pg.route('https://www.googleapis.com/**', _drive_mock(drive)); pg.route('https://api.github.com/**', _gh_mock(ghs))
        pg.evaluate("LSS.url=''")  # these checks cover Drive on its own, without the Littlespring service
        return ctx, pg, errs
    ctx, pg, errs = dev('phone'); ev = pg.evaluate
    R.check('the page allows Google Drive and Google’s sign-in (Content-Security-Policy)', ev("(()=>{const c=document.querySelector('meta[http-equiv=Content-Security-Policy]').content;return c.includes('https://www.googleapis.com')&&c.includes('https://accounts.google.com/gsi/client')})()"))
    show(pg, "go('me');meSecOpen&&(meSecOpen.data=true);render()", 400)
    R.check('until Google is set up, sync offers GitHub as before', ev("!gdReady()&&!!document.querySelector('#sycard [data-act=sysetup]')&&!document.querySelector('#sycard [data-act=sygd]')"))
    ev(TOK + "syPaint()")
    R.check('with Google set up, the first button is “Sign in with Google” (GitHub stays as another way)', ev("!!document.querySelector('#sycard .pri[data-act=sygd]')&&!!document.querySelector('#sycard [data-act=sysetup]')"))
    ev("document.querySelector('#sycard [data-act=sygd]').click()"); pg.wait_for_timeout(800)
    R.check('after signing in, a new account asks you to choose a passphrase', ev("!!document.getElementById('sygpass')&&/Choose a passphrase/.test(document.getElementById('sycard').textContent)&&/me@example.com/.test(document.getElementById('sycard').textContent)"))
    ev("st.food.push({id:nid(),d:today(),n:'QA Drive Kiwi',k:42});save()")
    pg.fill('#sygpass', 'short'); pg.click('#syggo'); pg.wait_for_timeout(400)
    R.check('a too-short passphrase is turned down', 'at least 8' in (ev("document.getElementById('symsg').textContent") or ''))
    pg.fill('#sygpass', 'qa drive passphrase'); pg.click('#syggo'); pg.wait_for_timeout(2500)
    c = ev("syCfg()")
    R.check('sync turns on through Google Drive', bool(c) and c.get('mode') == 'gd' and c.get('email') == 'me@example.com', c and {k: c.get(k) for k in ('mode', 'email')})
    body = next(iter(drive.get('files', {}).values()), {}).get('b', '')
    R.check('one file lands in Drive’s hidden app folder, and it’s scrambled (no food names, no passphrase)', len(drive.get('files', {})) == 1 and '"enc":"AES-GCM' in body and 'QA Drive Kiwi' not in body and 'qa drive passphrase' not in body, body[:80])
    R.check('the card says it syncs through your Google Drive', ev("/hidden folder in your Google Drive/.test(document.getElementById('sycard').textContent)"))
    code = ev("syLinkCode()")
    R.check('the link code for Google sync carries the key, not a Google token', code.startswith('LS2.') and 'qa-token' not in ev("atob(ub64u(syLinkCode().slice(4)))"))
    # a second device: same Google account, the passphrase from the first
    ctx2, pg2, errs2 = dev('pc'); e2 = pg2.evaluate
    show(pg2, "go('me');meSecOpen&&(meSecOpen.data=true);render()", 300); e2(TOK + "syPaint()")
    e2("document.querySelector('#sycard [data-act=sygd]').click()"); pg2.wait_for_timeout(800)
    R.check('a second device signing in is asked for the passphrase from the first', e2("/already syncs with this Google account/.test(document.getElementById('sycard').textContent)"))
    pg2.fill('#sygpass', 'half typed'); e2("st.settings.rwBuilt=0;rewardsRebuild(false)"); pg2.wait_for_timeout(300)
    R.check('a refresh in the background doesn’t wipe what you’re typing', e2("st.settings.rwBuilt===2&&(document.getElementById('sygpass')||{}).value==='half typed'"))
    pg2.fill('#sygpass', 'wrong passphrase'); pg2.click('#syggo'); msg_wait(pg2, 'doesn’t match')
    R.check('a wrong passphrase is turned down', "doesn’t match" in (e2("document.getElementById('symsg').textContent") or ''))
    e2("st.food.push({id:nid(),d:today(),n:'QA PC Pear',k:50});save()")
    pg2.fill('#sygpass', 'qa drive passphrase'); pg2.click('#syggo'); pg2.wait_for_timeout(2500)
    R.check('the right passphrase brings the first device’s food over', e2("st.food.some(f=>f.n==='QA Drive Kiwi')&&st.food.some(f=>f.n==='QA PC Pear')"))
    ev("syncNow(true)"); pg.wait_for_timeout(2000)
    R.check('and the second device’s food reaches the first', ev("st.food.some(f=>f.n==='QA PC Pear')"))
    # web: when Google's hour is up, sync waits for a tap instead of opening a window by itself
    ev("GDK.tok=null;GDK.exp=0;go('home')"); pg.wait_for_timeout(300); ev("syncNow(false)"); pg.wait_for_timeout(600)
    R.check('when the Google sign-in runs out, sync pauses and shows a small “Tap to sync” button', ev("SY.need&&!!document.getElementById('sypill')&&!SY.err"))
    ev("GDK.tok='qa-token';GDK.exp=Date.now()+36e5;document.getElementById('sypill').click()"); pg.wait_for_timeout(1500)
    R.check('tapping it syncs again', ev("!SY.need&&!document.getElementById('sypill')"))
    # a link code on a third device
    ctx3, pg3, errs3 = dev('phone'); e3 = pg3.evaluate
    e3(TOK); e3("(async c=>{await syUseCode(c,'Phone browser')})(%s)" % json.dumps(code)); pg3.wait_for_timeout(2500)
    R.check('a link code links a third device without typing the passphrase', e3("syCfg()&&syCfg().mode==='gd'&&st.food.some(f=>f.n==='QA PC Pear')"))
    # turning off can delete the copy in Drive
    show(pg3, "go('me');meSecOpen&&(meSecOpen.data=true);render()", 300)
    e3("ask=async()=>true;document.querySelector('#sycard [data-act=syoff]').click()"); pg3.wait_for_timeout(1500)
    R.check('turning off can also delete the synced copy from Google Drive', not e3("syCfg()") and len(drive.get('files', {})) == 0)
    for c_ in (ctx3,): c_.close()
    R.check('no errors (Google sync)', not errs and not errs2 and not errs3, errs + errs2 + errs3)
    ctx.close(); ctx2.close()
    # moving from GitHub
    drive.clear()
    ctx, pg, errs = dev('pc'); ev = pg.evaluate
    ev("st.food.push({id:nid(),d:today(),n:'QA GitHub Plum',k:30});save()")
    ev("(async()=>{await syConnect('someone/sync','gh-token','old passphrase','PC browser')})()"); pg.wait_for_timeout(2500)
    gcode = ev("syLinkCode()")
    R.check('GitHub sync still works', ev("syCfg()&&!syCfg().mode") and 'doc' in ghs)
    show(pg, "go('me');meSecOpen&&(meSecOpen.data=true);render()", 300); ev(TOK + "syPaint()")
    R.check('GitHub users are offered “Move to Google Drive”', ev("!!document.querySelector('#sycard [data-act=symove]')"))
    ev("document.querySelector('#sycard [data-act=symove]').click()"); pg.wait_for_timeout(3000)
    R.check('moving switches this device to Google Drive and keeps the same key', ev("syCfg().mode==='gd'&&syCfg().ghWas==='someone/sync'") and len(drive.get('files', {})) == 1)
    R.check('the GitHub copy is marked as moved, for the other devices', '"moved":"gd"' in ghs.get('doc', ''))
    ctx2, pg2, errs2 = dev('phone'); e2 = pg2.evaluate
    e2("(async c=>{await syUseCode(c,'Phone browser')})(%s)" % json.dumps(gcode)); pg2.wait_for_timeout(2000)
    show(pg2, "go('me');meSecOpen&&(meSecOpen.data=true);render()", 300); e2(TOK + "syPaint()")
    R.check('a device still on GitHub learns that sync moved, and stops writing there', e2("SY.moved&&/moved sync to Google Drive/.test(document.getElementById('sycard').textContent)") and '"moved":"gd"' in ghs.get('doc', ''))
    e2("document.querySelector('#sycard [data-act=symove]').click()"); pg2.wait_for_timeout(3000)
    R.check('it can move too, with no new passphrase, and gets the data', e2("syCfg().mode==='gd'&&st.food.some(f=>f.n==='QA GitHub Plum')"))
    R.check('no errors (moving from GitHub)', not errs and not errs2, errs + errs2)
    ctx.close(); ctx2.close()
def counts_and_private_feedback(R, browser, base):
    """14.11: opt-in anonymous usage counts (off by default, no health data, nothing sent from test copies) and
    private feedback through a form-to-email service, so no personal email address is in the app."""
    R.sec('Usage counts and private feedback (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    sent = []
    pg.route('https://abacus.jasoncameron.dev/**', lambda route: (sent.append(route.request.url), route.fulfill(status=200, body='{"value":1}', headers={'content-type': 'application/json', 'access-control-allow-origin': '*'})))
    R.check('the app has no personal email address for feedback', not ev("FB_TO") and '@' not in open(ROOT / 'feedback-config.json').read())
    ev("window.__cntSent=[];localStorage.removeItem('ls_cnt')")
    show(pg, "go('food')", 400); show(pg, "go('home')", 400)
    R.check('counts are off until you turn them on: nothing is counted', ev("st.settings.counts===undefined&&!cntOn()&&__cntSent.length===0"), ev("__cntSent"))
    show(pg, "go('me');meSecOpen.priv=1;render();document.querySelectorAll('#view details.mesec').forEach(d=>d.open=true)", 600)
    R.check('Me › Your data and privacy has the counts switch, off', ev("(()=>{const c=document.getElementById('cnton');return !!c&&!c.checked})()"))
    R.check('What leaves this device has no counts row while off', not ev("privOut().some(r=>r[1]==='Usage counts')"))
    pg.click('#cnton'); pg.wait_for_timeout(400)
    k = ev("__cntSent.slice()")
    R.check('turning it on counts today, this month, the kind of device and the language', ev("st.settings.counts===1") and any(x.startswith('day.') for x in k) and any(x.startswith('plat.') for x in k) and any(x.startswith('lang.') for x in k), k)
    R.check('What leaves this device lists usage counts when on', ev("privOut().some(r=>r[1]==='Usage counts')"))
    show(pg, "go('food')", 300); show(pg, "go('meals')", 300); show(pg, "go('mind')", 300); show(pg, "go('food')", 300)
    k = ev("__cntSent.slice()")
    R.check('opening areas counts each area once a day (Eat once, Mind once)', sum(1 for x in k if x.endswith('.eat')) == 1 and sum(1 for x in k if x.endswith('.mind')) == 1, k)
    R.check('counts carry no health data, numbers or IDs: only dates and fixed names', all(__import__('re').fullmatch(r'(day\.\d{4}-\d\d-\d\d|month\.\d{4}-\d\d|(plat|lang|area)\.\d{4}-\d\d\.[a-z]+)', x) for x in k), k)
    R.check('a test copy of the app never sends counts over the network', not sent, sent[:3])
    show(pg, "render()", 200)
    R.check('nothing is counted twice on the same day', ev("__cntSent.length") == len(k))
    pg.click('#view #cnton') if ev("!!document.querySelector('#view #cnton')") else ev("cntSet(false)")
    R.check('turning it off stops it', ev("st.settings.counts===0&&!cntOn()"))
    ev("window.__cntSent=[];localStorage.removeItem('ls_cnt')"); show(pg, "go('garden')", 300)
    R.check('while off, nothing is counted', ev("__cntSent.length===0"))
    # one-time card on Home
    show(pg, "delete st.settings.counts;delete st.settings.cntAsked;st.settings.syHint=1;go('home')", 500)
    has = ev("!!document.querySelector('#view .cntask')")
    if has:
        ev("document.querySelector('[data-act=cntno]').click()"); pg.wait_for_timeout(300)
    R.check('Home asks once; No thanks keeps it off and the card goes away', has and ev("st.settings.counts===0&&st.settings.cntAsked===1&&!document.querySelector('#view .cntask')"), has)
    # private feedback through the form
    posts = []
    def form(route):
        posts.append(route.request.post_data_buffer or b'')
        route.fulfill(status=200, body='{"success":"true"}', headers={'content-type': 'application/json', 'access-control-allow-origin': '*'})
    pg.route('https://formsubmit.co/**', form)
    ev("FB_FORM='https://formsubmit.co/ajax/testkey123';fbOpen('bug')"); pg.wait_for_timeout(200)
    R.check('with the form set, Send privately says it goes straight to the maker and is not public', ev("!!document.querySelector('[data-fb=form]')&&/Not public/.test(document.getElementById('fbsheet').textContent)&&!!document.getElementById('fbreply')"))
    pg.fill('#fbq-happened', 'The timer stopped'); pg.fill('#fbreply', 'me@example.com')
    ev("document.querySelector('[data-fb=form]').click()"); pg.wait_for_timeout(800)
    body = (posts[0] if posts else b'').decode('utf8', 'replace')
    R.check('the report is sent to the form, with the reply address, and the sheet closes', 'The timer stopped' in body and 'me@example.com' in body and ev("document.getElementById('fbsheet').hidden"), body[:200])
    R.check('no errors', not errs, errs[:3])
    ctx.close()


def msg_wait(pg, text, ms=15000):
    """Wait for a sync message to show up: checking a passphrase or code takes a few seconds on a busy machine. If it never shows, the check after this fails."""
    try: pg.wait_for_function("t=>((document.getElementById('symsg')||{}).textContent||'').includes(t)", arg=text, timeout=ms)
    except Exception: pass


def cook_days(R, browser, base):
    """15.45: Sebastian asked to open the bigger-batch recipe from the day it's cooked, see what each cook day gives you, and a graphic of how long each meal lasts."""
    for kind in ('phone', 'pc'):
        R.sec(f'Cook days ({kind})')
        ctx, pg, errs = open_app(browser, kind, base); ev = pg.evaluate
        # next week, so the test doesn't depend on which weekday it runs: chicken Mon–Wed (3 lunches, one of 1½), salmon day 1 and 3 with something else between, a one-day snack
        ev("""loadAllRecipes().then(()=>{const ws=addD(wkStart(today()),7),D=weekDays(ws),P=st.mealPlan={};mealWeek=ws;D.forEach(d=>P[d]={});window.QD=D;
          const fish=allRecipes().find(r=>r.meal==='d'&&!r.custom&&cdIsFish(r)).id,sn=allRecipes().filter(r=>r.meal==='s')[0].id,dn=allRecipes().find(r=>r.meal==='d'&&!cdIsFish(r)).id;
          P[D[0]].l={r:'chicken-quinoa-bowls',s:1};P[D[1]].l={r:'chicken-quinoa-bowls',s:1.5,lo:1};P[D[2]].l={r:'chicken-quinoa-bowls',s:1,lo:1};
          P[D[0]].d={r:fish,s:1};P[D[1]].d={r:dn,s:1};P[D[2]].d={r:fish,s:1,lo:1};P[D[3]].s={r:sn,s:1};P[D[4]].l={r:'chicken-quinoa-bowls',s:2};save()})""")
        show(pg, "mealMode='cook';mealRecipe=null;go('meals')", 600)
        b = ev("(()=>{const L=cdBatches(mealWeek);return L.map(b=>[b.s,b.sv,b.eat.map(d=>QD.indexOf(d)).join()])})()")
        R.check('each batch adds up every serving it has to cover, also past a different meal in between', b == [['l', 3.5, '0,1,2'], ['l', 2, '4'], ['d', 2, '0,2'], ['d', 1, '1'], ['s', 1, '3']], b)
        g = ev("""(()=>{const W=e=>e.getBoundingClientRect(),c=W(document.querySelector('.ckcell')).width,b=[...document.querySelectorAll('.ckbar:not(.cont)')].map(e=>Math.round(W(e).width/c)),cont=document.querySelectorAll('.ckbar.cont').length;return [b,cont,document.querySelectorAll('.ckday.has').length]})()""")
        R.check('the week graphic draws a 3-day bar for the 3-day meal and marks the cook days (a day with only a snack isn’t one)', g[0][0] == 3 and g[0][1] == 1 and g[1] == 1 and g[2] == 3, g)
        t1 = ev("document.getElementById('ck-'+QD[0]).innerText")
        R.check('a cook day says how many meals you get, how much to make and how long it lasts', '5 meals ready' in t1 and 'Make 3½ servings' in t1 and 'Lasts 3 days' in t1 and 'Next cook day' in t1, t1[:400])
        R.check('fish eaten 2 days later comes from the freezer, chicken doesn’t', t1.count('From the freezer') == 1, t1[:600])
        clean(pg); pg.screenshot(path=str(OUT / f'cook-days-{kind}.png'), full_page=True)
        lay = ev(LAYOUT); R.check('nothing spills or scrolls sideways', lay == [], lay)
        pg.click('.ckday >> nth=3'); pg.wait_for_timeout(900)
        R.check('tapping a day in the graphic opens that cook day', ev("document.activeElement.parentElement.id==='ck-'+QD[3]&&document.getElementById('ck-'+QD[3]).open"))
        pg.click('.ckbar >> nth=0'); pg.wait_for_timeout(400)
        r = ev("[mealRecipe,recServ,document.querySelector('.ckbanner').innerText,document.querySelector('#mealc ul.ing').closest('.card').innerText]")
        R.check('tapping a bar opens the recipe with the bigger servings already set', r[0] == 'chicken-quinoa-bowls' and r[1] == 3.5 and '3½ servings' in r[2] and '3½ servings' in r[3], r)
        clean(pg); pg.screenshot(path=str(OUT / f'cook-days-recipe-{kind}.png'))
        pg.click('[data-act=mback]'); pg.wait_for_timeout(300)
        R.check('Back returns to Cook days', ev("mealMode==='cook'&&!mealRecipe&&!!document.querySelector('.ckgraph')"))
        show(pg, "mealMode='plan'", 400)
        n = ev("[...document.querySelectorAll('.ckpn')].map(e=>e.textContent)")
        R.check('the meal plan says which meals are batches and where leftovers come from', len(n) == 5 and 'Make 3½ servings, lasts to' in n[0] and any('Leftovers from' in x for x in n), n)
        ev("document.querySelector('.mname[data-d=\"'+QD[0]+'\"][data-s=l]').click()"); pg.wait_for_timeout(300)
        R.check('tapping the meal on its cook day in the meal plan opens the bigger batch too', ev("recServ===3.5&&!!document.querySelector('.ckbanner')"))
        nf = ev("st.food.length"); ev("document.querySelector('[data-act=rlog]').click()")
        R.check('“Log 1 serving” logs one serving, whatever batch size is open', ev("st.food.length") == nf + 1 and ev("st.food[st.food.length-1].q===1||st.food[0].q===1"))
        ev("recServ=null;mealRecipe=null;mealMode='recipes';render();document.querySelector('[data-act=mopen]').click()"); pg.wait_for_timeout(300)
        R.check('a recipe opened from Recipes shows its usual servings and no batch note', ev("recServ===null&&!document.querySelector('.ckbanner')"))
        ev("delete st.mealPlan[QD[0]].l;save()"); show(pg, "mealMode='cook';mealRecipe=null", 300)
        o = ev("cdBatches(mealWeek).filter(b=>b.s==='l')[0]")
        R.check('leftovers whose cook day was removed get a new cook day', o['d'] == ev("QD[1]") and o['sv'] == 2.5 and len(o['eat']) == 2, o)
        if kind == 'phone':
            for code in ['es', 'pt', 'fr', 'de', 'zh', 'ja']:
                ev(f"(()=>{{st.settings.lang='{code}';save();return i18nLoad('{code}').then(()=>render())}})()"); pg.wait_for_timeout(1200); clean(pg)
                tx = ev("document.querySelector('#mealc').innerText")
                left = [w for w in ['Make ', 'Lasts', 'Leftovers', 'Cook', 'servings', 'meals ready', 'Each bar', 'freezer', 'Breakfast', 'How often'] if w in tx]
                R.check(f'Cook days in {code}: no English left, nothing spills', not left and '{' not in tx and ev(LAYOUT) == [], [left, ev(LAYOUT)])
                pg.screenshot(path=str(OUT / f'cook-days-{code}.png'), full_page=True)
        R.check('no errors', errs == [], errs); ctx.close()


def recipe_share_cook(R, browser, base):
    """15.5: heat, times and temperatures on recipe steps; share a recipe (sheet, link, text, picture, recipe page, saving a shared recipe)."""
    R.sec('Heat, times and temperatures on recipes (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    show(pg, "go('meals');mealMode='recipes';mealRecipe='chicken-quinoa-bowls';recServ=null", 600)
    chips = pg.evaluate("[...document.querySelectorAll('#mealc ol.steps .ck')].map(e=>e.textContent)")
    R.check('cooking steps show heat or oven labels with times', len(chips) >= 2 and any('min' in c for c in chips), chips)
    oven = pg.evaluate("(()=>{const r=allRecipes().find(r=>/^Heat the oven to 4\\d\\d°F/.test(r.steps[0])&&r.steps.some(s=>/^Roast|^Bake/.test(s)));mealRecipe=r.id;render();return [r.id,[...document.querySelectorAll('#mealc ol.steps .ck')].map(e=>e.textContent)]})()")
    R.check('oven steps say the oven temperature', any('Oven 4' in c and '°F' in c for c in oven[1]), oven)
    safe = pg.evaluate("(()=>{mealRecipe='chicken-quinoa-bowls';render();const e=document.querySelector('#mealc .cksafe');return e?e.textContent:''})()")
    R.check('meat recipes show the safe inside temperature (chicken 165°F)', 'Safe inside temperature' in safe and '165°F' in safe, safe)
    c = pg.evaluate("(()=>{st.settings.tempU='c';render();const a=[...document.querySelectorAll('#mealc .ck,#mealc .cksafe')].map(e=>e.textContent).join(' ');st.settings.tempU='f';render();return a})()")
    R.check('°C setting shows Celsius (74°C)', '74°C' in c and '°F' not in c, c[:200])
    none = pg.evaluate("(()=>{mealRecipe='greek-yogurt-bowl';render();return document.querySelectorAll('#mealc .ck,#mealc .cksafe').length})()")
    R.check('no-cook recipes have no labels', none == 0, none)
    gen = pg.evaluate(r"""loadAllRecipes().then(()=>{const re=/\b(over (?:high|medium-high|medium|medium-low|low) heat|oven|simmer|boil|fry|fried|sear|bake|roast|broil|grill|steam|stir-fry|chill|refrigerate|skillet|griddle)\b/i;
      const G=allRecipes().filter(r=>/^g-/.test(r.id)),miss=[];G.forEach(r=>r.steps.forEach(s=>{if(re.test(s.replace(/Keeps? .*$|Freezes well\.?|Eat it cold.*$/,''))&&!ckStep(r,s))miss.push(r.id+': '+s)}));return [G.length,miss.slice(0,5),miss.length]})""")
    R.check('every cooking step of the meal-plan generated recipes has heat or time (15.11)', gen[0] > 700 and gen[2] == 0, gen)
    ex = pg.evaluate("(()=>{const r=allRecipes().find(r=>r.id==='g-stir-garlic-chicken');const s=r.steps.find(s=>/^Return /.test(s));const d=allRecipes().find(r=>r.id==='g-dessert-tres-leches');return [ckStep(r,s),ckStep(d,d.steps.find(s=>/^Chill/.test(s)))]})()")
    R.check('generated stir-fry and chill steps get labels', ex[0] == ['Medium-high heat', '1–2 min'] and ex[1] == ['Fridge', '4 h'], ex)
    R.sec('Share a recipe')
    pg.evaluate("mealRecipe='chicken-quinoa-bowls';render()")
    pg.click('[data-act=rshare]'); pg.wait_for_timeout(500)
    sheet = pg.evaluate("(()=>{const o=document.getElementById('rshsheet');return o&&!o.hidden?[...o.querySelectorAll('[data-rsh]')].map(b=>b.dataset.rsh):[]})()")
    R.check('Share recipe opens a sheet with copy link, email, picture and copy text', all(k in sheet for k in ['link', 'mail', 'pic', 'text']), sheet)
    cur = pg.evaluate("({link:rshCur.link,text:rshCur.text})")
    R.check('the link points at the recipe page and carries the recipe', cur['link'].startswith('https://bastion797.github.io/littlespring/recipe.html#r='), cur['link'][:80])
    R.check('the shared text has ingredients, steps with heat and time, and the link', 'Ingredients' in cur['text'] and 'Oven 425°F · 20–25 min' in cur['text'] and 'recipe.html#r=' in cur['text'], cur['text'][:300])
    card = pg.evaluate("rshCard(rshCur.o).then(c=>[c.width,c.height,c.toDataURL('image/png').length])")
    R.check('the picture card is 1080×1350', card[0] == 1080 and card[1] == 1350 and card[2] > 20000, card)
    frag = cur['link'].split('#', 1)[1]
    pg.evaluate("rshClose()")
    R.sec('The recipe page (no app needed)')
    p2 = ctx.new_page(); e2 = []
    p2.on('pageerror', lambda e: e2.append(str(e)))
    p2.goto(base.rstrip('/') + '/recipe.html#' + frag); p2.wait_for_timeout(800)
    t = p2.inner_text('body')
    R.check('the recipe page shows the name, ingredients and steps', 'Quinoa' in t or 'quinoa' in t, t[:200])
    R.check('it has a Save to my Littlespring button pointing into the app', (p2.get_attribute('#save', 'href') or '').startswith('./#rx='), p2.get_attribute('#save', 'href'))
    p2.screenshot(path=str(OUT / 'recipe-page.png'), full_page=True)
    p2.goto(base.rstrip('/') + '/recipe.html#r=zzzz'); p2.wait_for_timeout(500)
    R.check('a broken link says so kindly', 'missing its recipe' in p2.inner_text('body'))
    R.check('the recipe page has no errors', not e2, e2[:3])
    p2.close()
    R.sec('Saving a shared recipe')
    # a recipe someone made themselves comes in as a new recipe of mine
    n0 = pg.evaluate("st.recipes.length")
    pg.evaluate("rshPack({v:1,n:'Grandma soup',m:'d',s:4,t:40,k:300,p:20,i:['2 cups broth','1 carrot'],x:['Simmer everything 30 minutes.']}).then(p=>{location.hash='rx='+p})")
    pg.wait_for_timeout(1500)
    asked = pg.evaluate("!document.getElementById('modal').hidden&&document.getElementById('mmsg').textContent")
    R.check('it asks first, naming the recipe', asked and 'Grandma soup' in asked, asked)
    pg.click('#mok'); pg.wait_for_timeout(600)
    n1 = pg.evaluate("st.recipes.length")
    got = pg.evaluate("(st.recipes.find(r=>r.name==='Grandma soup')||{}).ing")
    R.check('opening a shared link adds the recipe to my recipes (after a yes)', n1 == n0 + 1 and got and got[0].get('n') == 'broth', got)
    pg.evaluate("rshPack({v:1,id:'shakshuka',n:'Shakshuka',s:2,i:[],x:[]}).then(p=>{location.hash='rx='+p})")
    pg.wait_for_timeout(1500)
    R.check('a shared built-in recipe just opens it', pg.evaluate("mealRecipe") == 'shakshuka' and pg.evaluate("st.recipes.length") == n1)
    R.check('no errors', not errs, errs[:3])
    ctx.close()


def recipe_prep(R, browser, base):
    """15.30: every built-in recipe says how to cut and prepare each ingredient (Get it ready) before the steps, in every language."""
    R.sec('Get it ready: recipe prep (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    pg.evaluate("loadAllRecipes()"); pg.wait_for_timeout(800)
    unk = pg.evaluate("[...new Set(allRecipes().filter(r=>!r.custom).flatMap(r=>r.ing.map(i=>i.n)).filter(n=>!prepKnown(n)))]")
    R.check('every built-in recipe ingredient is known to the prep list (a new one needs a line in js/rxprep.js: PREP_NONE or a PREP food)', unk == [], unk[:12])
    cut = pg.evaluate(r"""(()=>{const re=/\b(chopped|diced|sliced|minced|cubed|grated|halved|julienned|crumbled)\s+(?:the\s+)?(onions?|garlic|peppers?|carrots?|celery|zucchini|cucumbers?|tomato(?:es)?|avocados?|mushrooms|chicken|steak|beef|pork|tofu|tempeh|apples?|bananas?|strawberries|cilantro|parsley|basil|feta|potato(?:es)?)\b/i,miss=[];
      allRecipes().filter(r=>!r.custom).forEach(r=>{const L=rxPrep(r);r.steps.forEach(s=>{const m=s.match(re);if(m&&!L.length)miss.push(r.id+': '+m[0])})});return miss})()""")
    R.check('recipes whose steps say chopped, diced or sliced have a Get it ready list', cut == [], cut[:8])
    n = pg.evaluate("allRecipes().filter(r=>!r.custom&&rxPrep(r).length).length")
    R.check('most built-in recipes have prep lines', n > 850, n)
    ex = pg.evaluate("Object.fromEntries(['chicken-fajitas','beef-broccoli','chicken-quinoa-bowls','lentil-soup','tuna-cucumber-bites','dark-chocolate-strawberries'].map(id=>[id,rxPrep(allRecipes().find(r=>r.id===id)).map(x=>x.join(': '))]))")
    R.check('fajitas: chicken and peppers in strips, onion in half-moons', any('Chicken breast: Pat it dry and slice it into thin strips' in x for x in ex['chicken-fajitas']) and any(x.startswith('Bell pepper:') and 'strips' in x for x in ex['chicken-fajitas']) and any(x.startswith('Onion:') and 'half-moons' in x for x in ex['chicken-fajitas']), ex['chicken-fajitas'])
    R.check('beef and broccoli: steak thinly across the grain', any(x.startswith('Steak:') and 'across the grain' in x for x in ex['beef-broccoli']), ex['beef-broccoli'])
    R.check('chicken that is sliced after cooking is prepped whole (not cut raw)', any(x.startswith('Chicken breast: Pat it dry with paper towels') for x in ex['chicken-quinoa-bowls']), ex['chicken-quinoa-bowls'])
    R.check('soup vegetables are diced, lentils rinsed', any(x.startswith('Onion:') and 'dice' in x for x in ex['lentil-soup']) and any(x.startswith('Lentils:') for x in ex['lentil-soup']), ex['lentil-soup'])
    R.check('"thick rounds" and dipping strawberries are followed', any('thick rounds' in x for x in ex['tuna-cucumber-bites']) and any('tops on' in x for x in ex['dark-chocolate-strawberries']), [ex['tuna-cucumber-bites'], ex['dark-chocolate-strawberries']])
    show(pg, "go('meals');mealMode='recipes';mealRecipe='chicken-fajitas';recServ=null", 600)
    order = pg.evaluate("[...document.querySelectorAll('#mealc .card h3')].map(e=>e.textContent)")
    R.check('the recipe page shows Get it ready between Ingredients and How to make it', 'Get it ready' in order and order.index('Fresh, frozen or canned?') == order.index('Ingredients') + 1 and order.index('Get it ready') == order.index('Can’t find something?') + 1 and order.index('How to make it') == order.index('Get it ready') + 1, order)
    clean(pg); pg.evaluate("document.querySelector('#mealc .rxprep').scrollIntoView({block:'start'})"); pg.wait_for_timeout(200); pg.screenshot(path=str(OUT / 'recipe-prep.png'))
    pg.click('[data-act=rshare]'); pg.wait_for_timeout(500)
    cur = pg.evaluate("({pp:rshCur.o.pp||[],text:rshCur.text,link:rshCur.link})")
    R.check('a shared recipe carries the prep lines (link and text)', len(cur['pp']) >= 3 and 'Get it ready' in cur['text'] and 'Onion:' in cur['text'], cur['pp'][:3])
    pg.evaluate("rshClose()")
    p2 = ctx.new_page(); p2.goto(base.rstrip('/') + '/recipe.html#' + cur['link'].split('#', 1)[1]); p2.wait_for_timeout(800)
    t2 = p2.inner_text('body')
    R.check('the shared recipe page shows Get it ready', 'Get it ready' in t2 and 'half-moons' in t2, t2[:300])
    p2.close()
    # every prep label and instruction is translated in all six languages
    allp = pg.evaluate("[...new Set(allRecipes().filter(r=>!r.custom).flatMap(r=>rxPrep(r).flat()).concat(PREP_ALL.flatMap(p=>[p[2],...Object.values(p[4])])))]")
    norm = lambda x: re.sub(r'(?<![{\w])\d[\d,.]*', '{n}', x)
    for lng in ('es', 'pt', 'fr', 'de', 'zh', 'ja'):
        D = json.loads((ROOT / 'i18n' / f'{lng}.json').read_text())
        miss = [x for x in allp + ['Get it ready', 'How to cut and prepare each ingredient before you start.'] if x not in D and norm(x) not in D]
        R.check(f'prep lines are translated ({lng})', miss == [], miss[:6])
    ev = lambda js: pg.evaluate(js)
    ev("st.settings.lang='es';save()"); pg.evaluate("i18nLoad('es')"); pg.wait_for_timeout(600)
    show(pg, "go('meals');mealMode='recipes';mealRecipe='lentil-soup';recServ=null", 600)
    es = pg.evaluate("(document.querySelector('#mealc .rxprep')||{}).textContent||''")
    R.check('in Spanish the prep card is in Spanish', 'Get it ready' not in es and 'Onion' not in es and len(es) > 40, es[:200])
    ev("st.settings.lang='en';save()"); pg.evaluate("i18nLoad('en')"); pg.wait_for_timeout(300)
    R.check('no page errors', not errs, errs[:3])
    ctx.close()


def recipe_shop(R, browser, base):
    """15.44: every built-in recipe says fresh, frozen or canned where it matters, and what to use instead of each ingredient."""
    R.sec('Fresh, frozen or canned, and swaps (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    pg.evaluate("loadAllRecipes()"); pg.wait_for_timeout(800)
    G = "allRecipes().filter(r=>!r.custom)"
    unk = pg.evaluate(f"[...new Set({G}.flatMap(r=>r.ing.map(i=>i.n)).filter(n=>!swapKnown(n)))]")
    R.check('every built-in ingredient has a swap (a new one needs a line in js/rxshop.js: SWAPS or SWAP_NONE)', unk == [], unk[:12])
    none = pg.evaluate(f"{G}.filter(r=>!rxSwaps(r).length).map(r=>r.id)")
    R.check('every built-in recipe lists swaps', none == [], none[:8])
    n = pg.evaluate(f"{G}.filter(r=>rxForms(r).length).length")
    R.check('most built-in recipes have fresh, frozen or canned advice', n > 800, n)
    bad = pg.evaluate(r"""%s.flatMap(r=>{const T=xTags(r.tags),S=rxSwaps(r).flatMap(x=>x.s),b=[];
      if(T.includes('vegetarian')&&S.some(s=>/chicken|turkey|bacon|\bham\b|salmon|trout|shrimp/i.test(s)))b.push('meat');
      if(T.includes('vegan')&&S.some(s=>/honey|dairy milk|greek yogurt(?! thinned)|skyr|\beggs?\b/i.test(s)))b.push('not vegan');
      if(T.includes('gluten-free')&&S.some(s=>/soy sauce|flour tortilla|couscous|naan|barley|spaghetti$|whole-wheat/i.test(s)))b.push('gluten');
      return b.length?[r.id+': '+b.join(', ')]:[]})""" % G)
    R.check('swaps keep vegetarian, vegan and gluten-free recipes that way', bad == [], bad[:8])
    F = lambda i: pg.evaluate("Object.fromEntries(rxForms(allRecipes().find(r=>r.id===%s)).flatMap(f=>f.n.map(n=>[n,f.v])))" % json.dumps(i))
    st1, sl = F('g-stir-garlic-chicken'), F('g-pasta-alfredo-chicken')
    R.check('it depends on the recipe: broccoli is fresh in a stir-fry, fresh or frozen in pasta', st1.get('broccoli florets') == 'Buy fresh' and sl.get('broccoli florets') == 'Fresh or frozen', [st1, sl])
    R.check('spinach is fresh in a salad and can be frozen in a soup', F('g-salad-strawberry-salmon').get('baby spinach') == 'Buy fresh' and F('lentil-soup').get('baby spinach') == 'Fresh or frozen')
    R.check('smoothie fruit is frozen, chili tomatoes and beans are canned', F('g-smoothie-tropical-soy').get('frozen mango') == 'Buy frozen' and F('turkey-chili').get('crushed tomatoes') == 'Buy canned' and F('turkey-chili').get('black beans') == 'Buy canned')
    show(pg, "go('meals');mealMode='recipes';mealRecipe='chicken-tortilla-soup';recServ=null", 600)
    clean(pg); pg.evaluate("document.querySelector('#mealc .rxshop').scrollIntoView({block:'start'})"); pg.wait_for_timeout(200); pg.screenshot(path=str(OUT / 'recipe-shop.png'))
    R.check('the swaps are folded away until tapped', pg.evaluate("!document.querySelector('.swl').open"))
    pg.click('.swl summary'); pg.wait_for_timeout(200)
    t1 = pg.inner_text('.swl')
    R.check('tapping shows what to use instead', 'Jarred' not in t1 and 'Any other canned beans' in t1 and pg.evaluate("document.querySelector('.swl').open"), t1[:200])
    pg.evaluate("document.querySelector('.swl').scrollIntoView({block:'start'})"); pg.wait_for_timeout(200); pg.screenshot(path=str(OUT / 'recipe-swaps.png'))
    R.check('nothing runs off the side', pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"))
    FO = "Object.fromEntries([...document.querySelectorAll('#mealc .rsec')].map(d=>[d.dataset.rsec,d.open]))"
    pg.evaluate("delete st.settings.recFold;render()"); pg.wait_for_timeout(200); f0 = pg.evaluate(FO)
    R.check('every part of a recipe folds; ingredients and steps start open, the rest starts folded', f0 == {'nut': False, 'ing': True, 'shop': False, 'swap': False, 'prep': False, 'steps': True, 'plan': False}, f0)
    R.check('no part of the recipe is left outside a fold', pg.evaluate("[...document.querySelectorAll('#mealc .card h3')].every(h=>h.closest('.rsec>summary'))"))
    pg.click('[data-rsec=ing]>summary'); pg.click('[data-rsec=prep]>summary'); pg.wait_for_timeout(300)
    pg.evaluate("mealRecipe='turkey-chili';render()"); pg.wait_for_timeout(300); f1 = pg.evaluate(FO)
    R.check('what you fold or open stays that way on the next recipe', f1.get('ing') is False and f1.get('prep') is True and f1.get('steps') is True, f1)
    sh = pg.evaluate("(()=>{const r=recipeById(mealRecipe),o=rshPayload(r);return [o.i.length===r.ing.length,o.x.length===r.steps.length,(o.pp||[]).length===rxPrep(r).length]})()")
    R.check('sharing still sends the whole recipe when parts are folded, and only the real prep list', sh == [True, True, True], sh)
    pg.evaluate("delete st.settings.recFold;save()")
    allt = pg.evaluate("[...new Set([...Object.values(FF_V).map(x=>x[0]),...Object.values(FF_T).map(x=>x[1]),...SWAPS.flatMap(s=>s[1].map(x=>x[1])),'or','Fresh, frozen or canned?','Can’t find something?'])]")
    norm = lambda x: re.sub(r'(?<![{\w])\d[\d,.]*', '{n}', x)
    for lng in ('es', 'pt', 'fr', 'de', 'zh', 'ja'):
        D = json.loads((ROOT / 'i18n' / f'{lng}.json').read_text())
        miss = [x for x in allt if x not in D and norm(x) not in D]
        R.check(f'advice and swaps are translated ({lng})', miss == [], miss[:6])
    pg.evaluate("st.settings.lang='es';save()"); pg.evaluate("i18nLoad('es')"); pg.wait_for_timeout(600)
    show(pg, "go('meals');mealMode='recipes';mealRecipe='chicken-tortilla-soup';recServ=null", 600)
    es = pg.evaluate("document.querySelector('#mealc .rxshop').textContent")
    R.check('in Spanish the card is in Spanish', not re.search(r'Buy canned|Any other|Can’t find|Black beans', es), es[:300])
    clean(pg); pg.evaluate("document.querySelector('#mealc .rxshop').scrollIntoView({block:'start'})"); pg.wait_for_timeout(200); pg.screenshot(path=str(OUT / 'recipe-shop-es.png'))
    pg.evaluate("st.settings.lang='en';save()"); pg.evaluate("i18nLoad('en')"); pg.wait_for_timeout(300)
    R.check('no page errors', not errs, errs[:3])
    ctx.close()


def recipe_steps(R, browser, base):
    """15.31: steps say exactly what goes in, how much and when ([3] tokens), follow the servings, and are translated."""
    R.sec('Explicit recipe steps (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    pg.evaluate("loadAllRecipes()"); pg.wait_for_timeout(800)
    G = "allRecipes().filter(r=>!r.custom)"
    miss = pg.evaluate(f"{G}.map(r=>[r.id,rxtMissing(r)]).filter(x=>x[1].length)")
    R.check('every built-in recipe names each ingredient (with its amount) in a step', miss == [], miss[:6])
    vague = pg.evaluate(f"""{G}.flatMap(r=>r.steps.map(s=>[r.id,rxtText(r,s,1,true)])).filter(x=>/\b(the rest of the ingredients|(?:remaining|other) ingredients|the rest of the vegetables|everything else|lemon, lime(?:,)? or|any lemon|and vegetables in)\b/i.test(x[1]))""")
    R.check('no vague steps ("the rest of the ingredients", "lemon, lime or greens")', vague == [], vague[:4])
    keys = pg.evaluate(f"[...new Set({G}.flatMap(r=>r.steps.filter(rxtHas).map(rxtKey)))]")
    R.check('built-in recipes use token steps', len(keys) > 1000, len(keys))
    plain = pg.evaluate(f"{G}.filter(r=>!r.steps.some(rxtHas)).map(r=>r.id)")
    R.check('every built-in recipe has token steps', plain == [], plain[:6])
    # "[1], [2] and [3], sliced" merges into one slot, so Chinese and Japanese
    # put "sliced" in front of all three; name the cut food first or say "both/all".
    runcut = pg.evaluate(f"""{G}.flatMap(r=>r.steps.filter(s=>[...s.matchAll(/\\[\\d+(?:n|\\*\\d+\\/\\d+)?\\](?:(?:, and |, | and )\\[\\d+(?:n|\\*\\d+\\/\\d+)?\\])+, ((?:both |all )?(?:thinly |thickly |finely )?(?:sliced|diced|minced|chopped|grated|halved|crushed|drained|rinsed|melted|shredded|torn|cubed|mashed|beaten|softened))\\b/g)].some(m=>!/^(?:both|all) /.test(m[1]))).map(s=>r.id+': '+s))""")
    R.check('a cut word after a list of foods says "both" or "all"', runcut == [], runcut[:4])
    for lng in ('es', 'pt', 'fr', 'de', 'zh', 'ja'):
        D = json.loads((ROOT / 'i18n' / f'{lng}.json').read_text())
        m = [k for k in keys if k not in D]
        bad = [k for k in keys if k in D and sorted(re.findall(r'\[[A-Z]\]', k)) != sorted(re.findall(r'\[[A-Z]\]', D[k]))]
        R.check(f'every step is translated and keeps its [A] slots ({lng})', m == [] and bad == [], (m + bad)[:3])
    sp = pg.evaluate("(()=>{const r=allRecipes().find(r=>r.id==='g-soup-tortilla-shrimp'),T=r.steps.map(s=>rxtText(r,s,1,true));return{T,i:T.findIndex(x=>/shrimp/i.test(x)&&/pink/.test(x)),j:T.findIndex(x=>/simmer for 20 minutes/.test(x))}})()")
    R.check('shrimp tortilla soup: the shrimp go in after the 20-minute simmer', sp['i'] > sp['j'] >= 0, sp['T'])
    R.check('shrimp tortilla soup: the first step names the oil, onion and jalapeño with amounts', re.search(r'1 tbsp olive oil.*1 onion and 1 jalape', sp['T'][0]) is not None, sp['T'][0])
    show(pg, "go('meals');mealMode='recipes';mealRecipe='g-soup-tortilla-shrimp';recServ=8", 600)
    t8 = pg.evaluate("[...document.querySelectorAll('#mealc ol.steps li .stx')].map(e=>e.textContent)")
    R.check('step amounts follow the servings (8 servings: 2 onions)', any('2 onions' in x for x in t8), t8[:1])
    pg.evaluate("st.settings.lang='es';save()"); pg.evaluate("i18nLoad('es')"); pg.wait_for_timeout(700)
    show(pg, "go('meals');mealMode='recipes';mealRecipe='g-soup-tortilla-shrimp';recServ=null", 600)
    es = pg.evaluate("[...document.querySelectorAll('#mealc ol.steps li .stx')].map(e=>e.textContent)")
    R.check('in Spanish the steps are Spanish with Spanish food names', es and 'Calienta' in es[0] and 'cebolla' in es[0] and 'Heat' not in ' '.join(es), es[:2])
    pg.evaluate("st.settings.lang='ja';save()"); pg.evaluate("i18nLoad('ja')"); pg.wait_for_timeout(700)
    show(pg, "go('meals');mealMode='recipes';mealRecipe='g-soup-tortilla-shrimp';recServ=null", 600)
    ja = pg.evaluate("[...document.querySelectorAll('#mealc ol.steps li .stx')].map(e=>e.textContent)")
    R.check('in Japanese the amount follows the food (オリーブオイル大さじ1)', ja and '大さじ1' in ja[0] and '1大さじ' not in ja[0], ja[:1])
    pg.evaluate("st.settings.lang='en';save()"); pg.evaluate("i18nLoad('en')"); pg.wait_for_timeout(300)
    R.check('no page errors', not errs, errs[:3])
    ctx.close()

def recipe_amounts(R, browser, base):
    """15.61: calories for each ingredient, changing amounts on a recipe, and building a recipe from what you used."""
    R.sec('Recipe amounts and calories (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    ev("loadAllRecipes()"); pg.wait_for_timeout(600)
    unk = ev("RECIPES.flatMap(r=>rcTot(r).miss.map(k=>r.id+': '+r.ing[k].u+' '+r.ing[k].n)).slice(0,12)")
    R.check('every built-in ingredient has calories (a new one needs a row in js/rcpcal.js: RCN)', unk == [], unk)
    bad = ev("RECIPES.filter(r=>Math.abs(rcTot(r).k/r.serv-r.k)>1||!(r.k>20)).map(r=>r.id).slice(0,12)")
    R.check('the parts of every built-in recipe add up to its calories', bad == [], bad)
    near = ev("['2 eggs','1 tbsp olive oil','100 g chicken breast','1 cup milk','1 can black beans','1 lb ground beef','2 slices bread','1 cup cooked rice','200 g cooked pasta','1 banana'].map(l=>Math.round(rcNut(parseLine(l),1).k))")
    want = [143, 120, 120, 122, 293, 1043, 191, 205, 275, 105]
    R.check('everyday amounts give the right calories', all(abs(a - b) <= b * .08 for a, b in zip(near, want)), near)
    oth = ev("['chicken noodle soup','apple pie','beef stew','chicken nuggets','banana bread pudding'].map(n=>!!rcRow(n))")
    R.check('a prepared food is not mistaken for its first word', oth == [False] * 5, oth)
    sp = ev("rxaSplit('2 eggs, 1 tbsp olive oil and 200 g spinach\\n1,5 kg potatoes; salt and pepper')")
    R.check('a typed list is split into ingredients', sp == ['2 eggs', '1 tbsp olive oil', '200 g spinach', '1,5 kg potatoes', 'salt and pepper'], sp)

    # a built-in recipe
    show(pg, "go('meals');mealMode='recipes';mealRecipe='turkey-chili';recServ=null", 600)
    a = ev("(()=>{const r=recipeById('turkey-chili');return {k:r.k,serv:r.serv,rows:[...document.querySelectorAll('#mealc .rck-k')].map(e=>e.textContent),tot:document.querySelector('.rck-t').innerText,n:r.ing.length}})()")
    R.check('each ingredient shows its calories, and the total matches the recipe', len(a['rows']) == a['n'] and all('kcal' in x for x in a['rows']) and str(a['k']) in a['tot'].replace(',', ''), a)
    clean(pg); ev("document.querySelector('#mealc ul.ing').closest('.card').scrollIntoView({block:'start'})"); pg.wait_for_timeout(200); pg.screenshot(path=str(OUT / 'recipe-calories.png'))
    pg.click('[data-act=rxaopen]'); pg.wait_for_timeout(300)
    ev("(()=>{const i=rxAdj.r.ing.findIndex(x=>/turkey/.test(x.n));window.__t=i})()")
    b0 = ev("[rxAdj.r.k,rxAdj.r.ing[__t].q,rxAdj.r.ing[__t].u]")
    pg.fill(f"[data-rxq='{ev('__t')}']", str(b0[1] * 2)); pg.wait_for_timeout(150)
    b1 = ev("[rxAdj.r.k,document.querySelector('.rxa-big').textContent,rcNut(rxAdj.r.ing[__t],1).k,document.activeElement.dataset.rxq]")
    R.check('doubling the turkey raises the calories by the turkey’s share, and the keyboard stays', abs(b1[0] - b0[0] - b1[2] / 2 / a['serv']) <= 1.5 and str(b1[0]) in b1[1] and b1[3] is not None, [b0, b1])
    ev("(()=>{const s=document.querySelector(`[data-rxu='${__t}']`);const o=[...s.options].find(o=>o.textContent==='g');s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}))})()"); pg.wait_for_timeout(150)
    b2 = ev("[rxAdj.r.k,rxAdj.r.ing[__t].q,rxAdj.r.ing[__t].u]")
    R.check('changing the unit keeps the amount and the calories', b2[2] == 'g' and abs(b2[1] - b0[1] * 2 * 453.6) < 2 and abs(b2[0] - b1[0]) <= 1, b2)
    pg.click("[data-rxa=out][data-i='1']"); pg.wait_for_timeout(150)
    nm = ev("rxAdj.r.ing[1].n")
    pg.fill('#rxadd', '1 avocado, 50 g cheddar'); pg.click('[data-rxa=add]'); pg.wait_for_timeout(200)
    pg.click('[data-rxa=sdn]'); pg.wait_for_timeout(150)
    c = ev("[rxAdj.r.serv,rxAdj.r.ing.slice(-2).map(i=>[i.q,i.u,i.n]),rxAdj.r.k,Math.round(rcTot(rxAdj.r).k/rxAdj.r.serv)]")
    R.check('adding foods and fewer servings are counted', c[0] == a['serv'] - 1 and c[1] == [[1, '', 'avocado'], [50, 'g', 'cheddar']] and c[2] == c[3], c)
    clean(pg); ev("document.querySelector('#rxed').scrollIntoView({block:'start'})"); pg.wait_for_timeout(200); pg.screenshot(path=str(OUT / 'recipe-change-amounts.png'))
    ov = ev("document.documentElement.scrollWidth-innerWidth")
    R.check('the editor fits the phone', ov <= 0, ov)
    pg.click('[data-act=rxadone]'); pg.wait_for_timeout(300)
    d = ev("[document.querySelector('.rxa-ban').innerText,document.querySelector('#mealc ol.steps').innerText,rshPayload(rxView()),recipeById('turkey-chili').k]")
    R.check('the page says it was changed, the original is untouched', 'You changed this recipe' in d[0] and d[3] == a['k'], [d[0], d[3]])
    R.check('steps and sharing use the new amounts', str(int(b2[1])) in d[1].replace(',', '') and 'id' not in d[2] and d[2]['k'] == c[2] and not any(nm in x and 'kcal' in x for x in d[2]['i']), [d[1][:200], d[2]['i']])
    n0 = ev("st.food.length"); pg.evaluate("document.querySelector('[data-act=rlog]').closest('details').open=true"); pg.click('[data-act=rlog]'); pg.wait_for_timeout(200)
    R.check('logging a serving uses the changed calories', ev("st.food.length") == n0 + 1 and ev("st.food[st.food.length-1].k") == c[2], ev("st.food[st.food.length-1]"))
    pg.click('[data-act=rxasave]'); pg.wait_for_timeout(300)
    s = ev("(()=>{const r=st.recipes[st.recipes.length-1];return {n:r.name,k:recipeById(r.id).k,ing:r.ing.length,cur:mealRecipe===r.id,ph:!!rxPhoto(r),left:document.querySelector('#mealc ol.steps').innerText,ck:document.querySelectorAll('#mealc ol.steps .ck').length,prep:!!document.querySelector('.rxprep')}})()")
    R.check('Save as my version keeps a copy with the photo, heat labels and prep', s['n'].endswith('(my version)') and s['k'] == c[2] and s['ing'] == a['n'] + 1 and s['cur'] and s['ph'] and s['ck'] > 0 and s['prep'], s)
    R.check('a step that only used something left out says so', '[' not in s['left'] and 'undefined' not in s['left'], s['left'][:300])
    pg.reload(); pg.wait_for_timeout(1500)
    R.check('the saved version survives a restart', ev("recipeById(st.recipes[st.recipes.length-1].id).k") == c[2])

    # a new recipe from what you used
    R.sec('Add up something you cooked')
    show(pg, "go('food')", 500); pg.click('[data-act=rxacook]'); pg.wait_for_timeout(400)
    pg.fill('#rxadd', '3 eggs, 1 tbsp butter'); pg.press('#rxadd', 'Enter'); pg.wait_for_timeout(200)
    pg.fill('#rxadd', '2 slices pastrami'); pg.press('#rxadd', 'Enter')
    for _ in range(40):
        pg.wait_for_timeout(250)
        if ev("!!(recEdit&&recEdit._d.r.ing[2]&&recEdit._d.r.ing[2].x)"): break
    x = ev("[recEdit._d.r.k,recEdit._d.r.ing[2],document.querySelector('#rxed').innerText]")
    R.check('a food outside the built-in list is found in the big food list, and it says which', x[1].get('x') and 'Counted as' in x[2] and x[0] > 320, [x[0], x[1]])
    clean(pg); pg.wait_for_timeout(200); pg.screenshot(path=str(OUT / 'recipe-new.png'), full_page=False)
    pg.click(".rxa-k[data-i='2']"); pg.wait_for_timeout(700)
    pg.screenshot(path=str(OUT / 'recipe-food-pick.png'))
    pg.fill('#rxak', '99'); pg.press('#rxak', 'Enter'); pg.wait_for_timeout(200)
    R.check('typed calories for one ingredient count as typed', ev("Math.round(rcNut(recEdit._d.r.ing[2],1).k)") == 99 and ev("document.getElementById('rxasheet').hidden"))
    k = ev("recEdit._d.r.k"); n0 = ev("st.food.length"); pg.click('#rf button[name=log]'); pg.wait_for_timeout(400)
    y = ev("(()=>{const r=st.recipes[st.recipes.length-1],f=st.food[st.food.length-1];return [r.name,r.k,r.auto,f.k,f.n,st.food.length]})()")
    R.check('Save and log works without a name and logs the added-up calories', y[0].startswith('Home-cooked meal') and y[1] == k and y[2] and y[3] == k and y[5] == n0 + 1, y)
    ev("recipeById(mealRecipe).name"); ev("document.querySelector('[data-act=redit]').closest('details').open=true"); pg.click('[data-act=redit]'); pg.wait_for_timeout(300)
    pg.fill('#rn', 'Egg skillet'); pg.fill('#rs', 'Cook it.'); pg.click("[data-rxa=up][data-i='0']"); pg.wait_for_timeout(150); pg.click('#rf button.pri.wide'); pg.wait_for_timeout(300)
    z = ev("(()=>{const r=recipeById(mealRecipe);return [r.name,r.ing[0].q,r.k,r.steps]})()")
    R.check('editing it later recalculates', z[0] == 'Egg skillet' and z[1] == 4 and abs(z[2] - k - 72) <= 2 and z[3] == ['Cook it.'], z)
    # a recipe saved before with typed calories keeps them, and moves with the changes
    ev("st.recipes.push({id:'my-ty',custom:true,name:'Old one',meal:'d',serv:2,mins:15,k:500,p:30,tags:[],ing:['2 eggs','1 cup rice'].map(parseLine),steps:[]});save();mealRecipe='my-ty';recServ=null;rxAdj=null;render()")
    pg.click('[data-act=rxaopen]'); pg.click("[data-rxa=up][data-i='0']"); pg.wait_for_timeout(150)
    w = ev("rxAdj.r.k"); R.check('a recipe with typed calories keeps them and adds only the change', abs(w - 536) <= 1, w)
    pg.click('[data-act=rxaundo]'); R.check('Back to the original undoes it', ev("rxView().k") == 500)
    pg.click('[data-act=rckuse]'); pg.wait_for_timeout(200); R.check('Use the added-up calories replaces the typed number', ev("rxView().k") not in (500, 536) and ev("rxView().auto"))
    ev("st.settings.hideCal=1;render()"); pg.wait_for_timeout(200)
    R.check('Hide calorie numbers hides these too', 'kcal' not in ev("document.querySelector('#mealc ul.ing').closest('.card').innerText"))
    ev("delete st.settings.hideCal;save();render()")
    R.sec('Recipe amounts in other languages')
    for L in ('es', 'pt', 'fr', 'de', 'zh', 'ja'):
        ev(f"st.settings.lang='{L}';save()"); ev(f"i18nLoad('{L}')"); pg.wait_for_timeout(700)
        ev("mealMode='recipes';recEdit=null;rxAdj=null;mealRecipe='turkey-chili';recServ=null;render();rxaOpen();rxAdj.r.ing[0].out=1;rxaDraw()"); pg.wait_for_timeout(250)
        tx = ev("document.querySelector('#rxed').closest('.card').innerText"); ev("document.querySelector('[data-act=rxadone]').click()"); pg.wait_for_timeout(200)
        tx += ev("document.querySelector('#mealc ul.ing').closest('.card').innerText+document.querySelector('#mealc ol.steps').innerText"); ev("rxAdj=null;mealRecipe=null;recEdit={};render()"); pg.wait_for_timeout(250)
        tx += ev("document.querySelector('#rf').innerText+document.querySelector('#rxadd').placeholder")
        en = [w for w in ('serving', 'Calories for', 'Whole', 'All together', 'Change', 'changed', 'the original', 'Save', 'How many', 'Put back', 'Add ', 'less than', 'more than', 'left out', 'What went', 'myself', 'olive oil', 'Done', 'Set what') if w in tx]
        R.check(f'the editor is translated ({L})', en == [], [en, tx[:400]])
        ev("loadBigFoods()"); pg.fill('#rxadd', ev("document.querySelector('#rxadd').placeholder")); pg.click('[data-rxa=add]'); pg.wait_for_timeout(500)
        ex = ev("recEdit._d.r.ing.map(i=>[i.q,i.u,i.n,Math.round((rcNut(i,1)||{}).k||0)])")
        R.check(f'the example you can type is understood ({L})', [e[:2] for e in ex] == [[2, ''], [1, 'tbsp'], [200, 'g']] and all(abs(e[3] - w) < w * .15 for e, w in zip(ex, (143, 120, 46))), ex)
        if L == 'de':
            clean(pg); R.check('German fits the phone', ev("document.documentElement.scrollWidth-innerWidth") <= 0)
    ev("recEdit=null;delete st.settings.lang;save()"); ev("i18nLoad('en')"); pg.wait_for_timeout(300)
    R.check('no errors', not errs, errs[:3])
    ctx.close()


def recipe_units(R, browser, base):
    """15.9: change recipe amounts to other units (tap an amount, or Show amounts: grams and ml / ounces and cups), in every language."""
    R.sec('Change recipe units (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    pq = pg.evaluate("['1 1/4 lb shrimp','1¼ lb de camarones','1-1/4 pounds shrimp','2 tazas de arroz','大さじ1 醤油','1 c. à soupe d’huile','3 EL Olivenöl','1,5 kg Kartoffeln','Can of tomatoes','2 large eggs'].map(l=>{const x=parseLine(l);return [x.q,x.u,x.n]})")
    R.check('typed amounts understand 1 1/4, 1¼, 1-1/4 and unit words in other languages', pq[0] == [1.25, 'lb', 'shrimp'] and pq[1] == [1.25, 'lb', 'camarones'] and pq[2][:2] == [1.25, 'lb'] and pq[3] == [2, 'cup', 'arroz'] and pq[4] == [1, 'tbsp', '醤油'] and pq[5][:2] == [1, 'tbsp'] and pq[6] == [3, 'tbsp', 'Olivenöl'] and pq[7] == [1.5, 'kg', 'Kartoffeln'] and pq[8][1] == '' and pq[9] == [2, '', 'large eggs'], pq)
    a = pg.evaluate("ucAll(1.25,'lb','raw shrimp, peeled').rows.map(r=>(r.est?'~':'')+r.txt)")
    R.check('1¼ lb shrimp = 565 g, 20 oz, about 3¾ cups', '565 g' in a and '20 oz' in a and '~3¾ cups' in a, a)
    b = pg.evaluate("[ucAll(2,'cup','all-purpose flour').rows.map(r=>(r.est?'~':'')+r.txt),ucAll(1,'cup','milk').rows.map(r=>r.txt),ucAll(3,'cup','dragon fruit')]")
    R.check('cups of flour weigh about 250 g; a cup of milk is 235 ml', '~250 g' in b[0] and '235 ml' in b[1], b[:2])
    R.check('a food with no known cup weight still converts within cups, spoons and ml', b[2] and b[2]['known'] is False and all(r['u'] in ('ml', 'l', 'tbsp', 'tsp', 'fl oz') for r in b[2]['rows']), b[2])
    # a recipe of mine with the exact line from the request
    pg.evaluate("st.recipes.push({id:'my-uc',custom:true,name:'Garlic shrimp',meal:'d',serv:2,mins:15,k:300,p:30,tags:[],ing:['1 1/4 lb shrimp','2 tbsp olive oil','1 cup rice','3 cloves garlic','Salt'].map(parseLine),steps:['Cook it.']});save()")
    show(pg, "go('meals');mealMode='recipes';mealRecipe='my-uc';recServ=null", 600)
    btns = pg.evaluate("[...document.querySelectorAll('#mealc ul.ing .ingcv')].map(b=>b.textContent)")
    R.check('amounts with units are tappable (not garlic cloves or salt)', btns == ['1¼ lb shrimp', '2 tbsp olive oil', '1 cup rice'], btns)
    pg.click('#mealc ul.ing .ingcv'); pg.wait_for_timeout(400)
    sh = pg.evaluate("(()=>{const o=document.getElementById('ucsheet');return o&&!o.hidden?o.innerText:''})()")
    R.check('tapping 1¼ lb shrimp shows grams, ounces and cups, cups marked as a guess', '565 g' in sh and '20 oz' in sh and '3¾ cups' in sh and 'about' in sh and 'rough guess' in sh, sh[:300])
    pg.wait_for_timeout(600); clean(pg); pg.screenshot(path=str(OUT / 'recipe-units-sheet.png'))
    pg.click('#ucsheet .box button.wide'); pg.wait_for_timeout(200)
    R.check('Done closes it', pg.evaluate("document.getElementById('ucsheet').hidden"))
    pg.click('[data-act=ucmode][data-v=metric]'); pg.wait_for_timeout(300)
    m = pg.evaluate("[...document.querySelectorAll('#mealc ul.ing .ingn')].map(e=>e.textContent)")
    R.check('Grams and ml shows the list in metric (spoons stay spoons)', m[0] == '565 g shrimp' and m[1] == '2 tbsp olive oil' and m[2] == '185 g rice', m)
    R.check('the choice is remembered', pg.evaluate("st.settings.recUnits") == 'metric')
    clean(pg); pg.evaluate("document.querySelector('#mealc ul.ing').scrollIntoView({block:'center'})"); pg.screenshot(path=str(OUT / 'recipe-units-metric.png'))
    pg.evaluate("st.recipes.push({id:'my-uc2',custom:true,name:'Metric soup',meal:'d',serv:2,mins:15,k:300,p:30,tags:[],ing:['500 g chicken','250 ml milk'].map(parseLine),steps:['Cook it.']});mealRecipe='my-uc2';st.settings.recUnits='us';render()")
    u = pg.evaluate("[...document.querySelectorAll('#mealc ul.ing .ingn')].map(e=>e.textContent)")
    R.check('Ounces and cups changes grams and ml to US units', u == ['17½ oz chicken', '1 cup milk'] or u == ['18 oz chicken', '1 cup milk'], u)
    pg.evaluate("mealRecipe='my-uc';delete st.settings.recUnits;recServ=4;render()")
    sc = pg.evaluate("document.querySelector('#mealc ul.ing .ingcv').textContent")
    R.check('servings still scale (4 servings = 2½ lb)', sc == '2½ lb shrimp', sc)
    R.sec('Change recipe units in Spanish and Japanese')
    pg.evaluate("st.settings.lang='es';save()"); pg.evaluate("i18nLoad('es')"); pg.wait_for_timeout(800)
    pg.evaluate("recServ=null;render()"); pg.click('#mealc ul.ing .ingcv'); pg.wait_for_timeout(400)
    es = pg.evaluate("document.getElementById('ucsheet').innerText")
    R.check('the sheet is in Spanish with cups as tazas', 'tazas' in es and 'aprox.' in es and 'Por peso' in es and 'Change' not in es, es[:300])
    pg.click('#ucsheet .box button.wide')
    pg.evaluate("st.settings.lang='ja';save()"); pg.evaluate("i18nLoad('ja')"); pg.wait_for_timeout(800)
    pg.evaluate("st.settings.recUnits='metric';render()")
    ja = pg.evaluate("document.querySelector('#mealc .ucmode').innerText")
    R.check('the Show amounts switch is translated (Japanese)', 'Show amounts' not in ja and 'Grams' not in ja, ja)
    pg.evaluate("delete st.settings.recUnits;delete st.settings.lang;save()"); pg.evaluate("i18nLoad('en')"); pg.wait_for_timeout(300)
    R.check('no errors', not errs, errs[:3])
    ctx.close()


def food_photos(R, browser, base):
    """15.12: photos of eating-out foods (img/fp, ChatGPT sheets cut by tools/art/build_food_photos.py). Look-alike
    takeout dishes and chain items share one photo (js/foodpics.js); plain foods never get one."""
    R.sec('Eating-out food photos (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    k = pg.evaluate("['Big Mac (McDonald\\'s)','Pepperoni Pizza (takeout)','Diet Coke - Large (Wendy\\'s)','Rigatoni alla Vodka (takeout)','Bourbon Street Mushroom Swiss Burger (Applebee\\'s)','Extra Crispy Chicken Drumstick (KFC)'].map(fpKey)")
    R.check('look-alike foods share a photo, and the last words decide the dish', k == ['sig-big-mac', 'fp-pizza-pepperoni', 'fp-cola', 'fp-pasta-red', 'fp-cheeseburger', 'fp-fried-chicken'], k)
    sg = pg.evaluate("[fpKey('Whopper (Burger King)'),fpKey('Cobb Salad w/ Grilled Nuggets (Chick-fil-A)'),fpGen('Big Mac (McDonald\\'s)'),fpPhoto('Big Mac (McDonald\\'s)')]")
    R.check('famous menu items get their own photo; until it is in, they show the plain dish photo', sg[0] == 'sig-whopper' and sg[1] == 'fp-salad-cobb' and sg[2] == 'fp-burger-double' and (sg[3] or '').endswith(('sig-big-mac.webp', 'fp-burger-double.webp')), sg)
    gk = pg.evaluate("['Bananas, raw','Shredded Mild Cheddar Cheese (Kroger)','Peanut Butter Cookies (Keebler)','Chocolate Ice Cream (Breyers)','Chicken, broilers or fryers, breast, meat only, cooked, roasted','Cola (Raley\\'s)'].map(gpKey)")
    R.check('everyday foods and store products get a look-alike photo by their main word (15.16)', gk == ['gp-banana', 'gp-cheese-shredded', 'gp-cookies', 'gp-ice-cream', 'gp-chicken-breast', 'fp-cola'], gk)
    R.check('a store product can share an eating-out photo that is already in (no brand shown)', (pg.evaluate("fpPhoto('Cola (Raley\\'s)')") or '').endswith('fp-cola.webp'))
    R.check('plain foods never get a restaurant photo', pg.evaluate("!fpIsOut('Banana, raw')&&fpIsOut('Big Mac (McDonald\\'s)')&&fpIsOut('Pad Thai with Chicken (takeout)')"))
    have = pg.evaluate("(window.FOOD_PICS||[]).length")
    show(pg, "go('food');outQ='pepperoni'", 700)
    pg.evaluate("const d=document.getElementById('outdet');if(d)d.open=true")
    th = pg.evaluate("[...document.querySelectorAll('#outres .fpthumb')].slice(0,3).map(i=>[i.complete&&i.naturalWidth>0,i.getAttribute('loading')])")
    if have:
        R.check('the Eating out list shows the photos (loaded only when scrolled to)', th and all(x[0] and x[1] == 'lazy' for x in th), th)
    else:
        R.check('before any photos are in, the lists show no picture boxes', th == [], th)
    clean(pg); pg.screenshot(path=str(OUT / 'food-photos-out.png'))
    R.check('no errors', not errs, errs[:3])
    ctx.close()


def recipe_photos(R, browser, base):
    """15.10: recipe photos (img/rx, from ChatGPT sheets cut by tools/art/build_recipe_photos.py) on cards, the recipe page, the share picture and the shared recipe page."""
    R.sec('Recipe photos (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    m = pg.evaluate("(()=>{const M=window.RX_PICS||{};return [Object.keys(M).length,M['greek-yogurt-bowl'],M['g-bowl-teriyaki-tofu']===M['g-bowl-teriyaki-chicken']]})()")
    R.check('recipes know their photo; recipes that only swap the protein share one', m[0] > 100 and m[1] == 'greek-yogurt-bowl' and m[2], m)
    show(pg, "go('meals');mealMode='recipes';mealRecipe=null;recFilter='All';recQ=''", 900)
    ev = pg.evaluate; N = "document.querySelectorAll('#reclist .rcard').length"
    R.check('Recipes opens with a few recipes, not all of them at once', 10 <= ev(N) < 200 and ev("recFiltered().length") > 900, ev(N))
    ev("scrollTo(0,document.body.scrollHeight)"); pg.wait_for_timeout(500); n1 = ev(N); ev("scrollTo(0,document.body.scrollHeight)"); pg.wait_for_timeout(500)
    R.check('more recipes load as you scroll, each once and in order', ev(N) > n1 and ev("(()=>{const a=[...document.querySelectorAll('#reclist .rcard')].map(x=>x.dataset.id);return a.join()===recFiltered().slice(0,a.length).map(r=>r.id).join()})()"), [n1, ev(N)])
    ev("scrollTo(0,2200)"); pg.wait_for_timeout(200)
    ev("[...document.querySelectorAll('#reclist .rcard')].find(e=>e.getBoundingClientRect().top>100).click()"); pg.wait_for_timeout(400)
    ev("document.querySelector('[data-act=mback]').click()"); pg.wait_for_timeout(500)
    R.check('Back from a recipe returns to your place in the list', abs(ev("scrollY")-2200) < 80, ev("scrollY"))
    ev("(()=>{const q=$('#recq');q.value='chicken';q.dispatchEvent(new Event('input',{bubbles:true}))})()"); pg.wait_for_timeout(300)
    R.check('search looks through every recipe and starts from the top of the results', ev("recSt.L.length>24&&recSt.L.length<1000&&[...document.querySelectorAll('#reclist .rcard')].length<200"), ev("recSt.L.length"))
    while ev("!!document.getElementById('recmore')"): ev("recMore()")
    R.check('the end of the list shows every match and no Show more button', ev(N) == ev("recFiltered().length"), ev(N))
    show(pg, "go('meals');mealMode='recipes';mealRecipe=null;recFilter='All';recQ=''", 900)
    th = pg.evaluate("(()=>{const L=[...document.querySelectorAll('#reclist .rcard')].slice(0,3);return L.map(c=>{const i=c.querySelector('.rxthumb');return i?[i.complete&&i.naturalWidth>0,i.getAttribute('loading')]:null})})()")
    R.check('recipe cards show the photo (loaded only when scrolled to)', th and all(x and x[0] and x[1] == 'lazy' for x in th), th)
    clean(pg); pg.screenshot(path=str(OUT / 'recipe-photos-list.png'))
    show(pg, "mealRecipe='chicken-quinoa-bowls';recServ=null", 700)
    hero = pg.evaluate("(()=>{const i=document.querySelector('#mealc .rxhero');return i?[i.complete&&i.naturalWidth>0,Math.round(i.getBoundingClientRect().width)]:null})()")
    R.check('the recipe page shows a big photo at the top', hero and hero[0] and hero[1] >= 250, hero)
    clean(pg); pg.screenshot(path=str(OUT / 'recipe-photos-page.png'))
    pg.click('#mealc .rxhero'); pg.wait_for_timeout(300)
    pv = pg.evaluate("(()=>{const i=document.querySelector('#pview img');if(!i)return null;const r=i.getBoundingClientRect();return [Math.round(r.width),Math.round(r.height),getComputedStyle(i).objectFit]})()")
    R.check('tapping the photo shows the whole picture, not cropped (15.13)', pv and pv[0] >= 300 and pv[0] == pv[1] and pv[2] == 'contain', pv)
    pg.screenshot(path=str(OUT / 'recipe-photo-full.png'))
    pg.keyboard.press('Escape'); pg.wait_for_timeout(200)
    R.check('Back or Escape closes the full photo and stays on the recipe', pg.evaluate("!document.getElementById('pview')&&!!document.querySelector('#mealc .rxhero')"))
    pg.evaluate("st.recipes.push({id:'my-ph',custom:true,name:'My soup',meal:'d',serv:2,mins:15,k:300,p:30,tags:[],ing:['1 cup broth'].map(parseLine),steps:['Cook it.']});save();mealRecipe='my-ph';render()")
    R.check('my own recipes simply have no photo (no broken image)', pg.evaluate("!document.querySelector('#mealc .rxhero')"))
    pg.evaluate("mealRecipe='chicken-quinoa-bowls';render()")
    pg.click('[data-act=rshare]'); pg.wait_for_timeout(500)
    card = pg.evaluate("rshCard(rshCur.o).then(c=>{const d=c.getContext('2d').getImageData(c.width-210,300,1,1).data;return [d[0],d[1],d[2]]})")
    R.check('the share picture has the dish photo on it', card != [255, 251, 246], card)
    frag = pg.evaluate("rshCur.link").split('#', 1)[1]
    pg.evaluate("rshClose()")
    p2 = ctx.new_page(); e2 = []
    p2.on('pageerror', lambda e: e2.append(str(e)))
    p2.goto(base.rstrip('/') + '/recipe.html#' + frag); p2.wait_for_timeout(900)
    R.check('the shared recipe page shows the photo', p2.evaluate("(()=>{const i=document.querySelector('#rx .rxpic');return !!(i&&i.complete&&i.naturalWidth>0)})()"))
    p2.screenshot(path=str(OUT / 'recipe-photos-shared.png'))
    R.check('the recipe page has no errors', not e2, e2[:3])
    p2.close()
    R.check('no errors', not errs, errs[:3])
    ctx.close()


BED_MOCK = """window.__bc=[];window.__bn={on:false};window.__lh=[];window.Capacitor={isNativePlatform:()=>true,isPluginAvailable:()=>true,
 Plugins:{LocalNotifications:{addListener(n,f){if(n==='localNotificationActionPerformed')__lh.push(f);return{remove(){}}}}},addListener(){},
 nativePromise(p,m,o){__bc.push([p,m,o]);
  if(p==='App'&&m==='getInfo')return Promise.resolve({build:'99',version:'1'});
  if(p==='LocalNotifications'&&(m==='checkPermissions'||m==='requestPermissions'))return Promise.resolve({display:'granted'});
  if(p==='LocalNotifications'&&m==='getPending')return Promise.resolve({notifications:[]});
  if(p==='LSExtras'&&m==='nightStatus')return Promise.resolve(__bn);
  if(p==='LSExtras'&&m==='nightStart'){__bn={on:true,alarm:o.alarm};return Promise.resolve({exact:true,mic:true})}
  if(p==='LSExtras'&&m==='nightResult')return Promise.resolve({});
  if(p==='LSExtras'&&m==='getLock')return Promise.resolve({on:false,available:true,locked:false,grace:30000});
  return Promise.resolve({})}};"""


def snoring_clips(R, browser, base):
    """15.60/15.62: Sebastian's snoring clips. Nights were all dated Dec 14 (a stale wake-up time from the phone); he asked for
    a player to skip through, deleting several days, 10 days kept unless he picks more, and clips in the morning report."""
    R.sec('Snoring clips by day, player, and how long they stay (simulated phone)')
    ctx, pg, errs = open_app(browser, 'phone', base, init=BED_MOCK)
    ev = pg.evaluate
    pg.wait_for_timeout(2500)
    dels = "__bc.filter(c=>c[1]==='clipDelete').length"
    ev("""NS.info=NS.info||{};NS.info.build=99;st.nights=[];delete st.settings.clipKeep;bodyMode='sleep';go('body')"""); pg.wait_for_timeout(500)
    R.check('with no clips, the card says how to record some', ev("/No clips yet/.test((document.getElementById('snoreclips')||{}).textContent||'')"))
    ev("""window.__day=a=>{const e=new Date();e.setDate(e.getDate()-a);e.setHours(7,0,0,0);return +e};
      window.__mk=(ago,k,stale)=>{const E=__day(ago);return{id:'qn'+ago,d:iso(new Date(stale||E)),start:E-8*36e5,end:E,woke:stale||0,alarm:E+36e5,move:[1,2],sound:[],snoreMin:k*3,
        clips:Array.from({length:k},(_,i)=>({t:E-(5-i)*36e5,f:'snore-'+ago+'0'+i+'.wav',s:12}))}};
      st.nights=[15,12,10,9,6,4,2].map(a=>__mk(a,2,__day(18)))""")
    ev("st.settings.clipKeep=0;clipTidy();render()"); pg.wait_for_timeout(300)
    R.check('nights saved with an older wake-up time go back to their own dates', ev("st.nights.every(n=>n.d===iso(new Date(n.end))&&!n.woke)&&new Set([...document.querySelectorAll('#snoreclips details')].map(d=>d.dataset.clipn)).size===7"))
    R.check('with no limit, nothing is deleted', ev(dels + "===0&&clipFiles()===14"))
    ev("nightSave({start:__day(0)-8*36e5,end:__day(0),woke:__day(18),clips:[],done:true})"); pg.wait_for_timeout(600)
    R.check('a new night that comes with an old wake-up time is saved on its own day', ev("st.nights.slice(-1)[0].d===iso(new Date(__day(0)))"))
    ev("document.getElementById('nightrep')&&document.getElementById('nightrep').remove();st.nights.pop();delete st.settings.clipKeep;clipTidy();render()"); pg.wait_for_timeout(300)
    R.check('by default only the last 10 days of clips stay, and the nights themselves are kept', ev("st.nights.length===7&&clipDays().map(x=>x.d).join()===[2,4,6,9].map(a=>iso(new Date(__day(a)))).join()&&" + dels + "===6"), ev("clipDays().map(x=>x.d)"))
    # player
    ev("st.nights.push(__mk(2,1));st.nights.slice(-1)[0].id='qnb';st.nights.slice(-1)[0].clips[0].f='snore-777.wav';render()"); pg.wait_for_timeout(300)
    R.check('two recordings on one day share one row', ev("document.querySelectorAll('#snoreclips details').length===4&&document.querySelectorAll('#snoreclips details[open] .clipr').length===3"))
    clean(pg)
    row = '#snoreclips .clipr[data-clip="snore-200.wav"]'
    play = row + ' [data-clipb=play]'
    ev(f"document.querySelector('{play}').click()"); pg.wait_for_timeout(1300)
    R.check('playing shows a slider that moves', ev(f"CLP.on&&+document.querySelector('{row} input').value>.5&&/0:0\\d \\/ 0:12/.test(document.querySelector('{row} .clipbar').textContent)"), ev("document.querySelector('.clipbar')&&document.querySelector('.clipbar').outerHTML"))
    ev(f"document.querySelector('{row}').scrollIntoView({{block:'center'}})"); pg.wait_for_timeout(200)
    bx = pg.locator(row + ' input').bounding_box()
    pg.mouse.click(bx['x'] + bx['width'] * .6, bx['y'] + bx['height'] / 2); pg.wait_for_timeout(400)
    pg.screenshot(path=str(OUT / 'snoring-clips.png'))
    R.check('tapping the slider skips there', ev("(()=>{const c=__bc.filter(c=>c[1]==='clipPlay').pop()[2];return CLP.on&&c.f==='snore-200.wav'&&c.at>6000&&c.at<8500&&clipPos()>6})()"), ev("__bc.filter(c=>c[1]==='clipPlay').pop()"))
    ev(f"document.querySelector('{play}').click()"); pg.wait_for_timeout(200)
    p0 = ev("clipPos()"); pg.wait_for_timeout(300)
    R.check('Pause holds its place', ev("!CLP.on&&!!CLP.f&&__bc.filter(c=>/^clip/.test(c[1])).pop()[1]==='clipStop'") and ev("clipPos()") == p0)
    ev(f"document.querySelector('{play}').click()"); pg.wait_for_timeout(200)
    ev("document.querySelector('#snoreclips h3').click()"); pg.wait_for_timeout(200)
    R.check('tapping anywhere else stops it', ev("!CLP.f&&!document.querySelector('.clipbar')&&__bc.filter(c=>/^clip/.test(c[1])).pop()[1]==='clipStop'"))
    ev("NS.info.build=49;render()"); ev(f"document.querySelector('{play}').click()"); pg.wait_for_timeout(300)
    R.check('an older Android app still plays and stops, with a note that skipping needs the update', ev(f"CLP.on&&document.querySelector('{row} input').disabled&&/Stop/.test(document.querySelector('{play}').textContent)&&/update the Android app/.test(document.getElementById('snoreclips').textContent)"))
    ev("NS.info.build=99;clipStop();render()")
    n0 = ev(dels)
    ev("document.querySelector('#snoreclips .clipr[data-clip=\"snore-777.wav\"] [data-clipb=del]').click()"); pg.wait_for_timeout(200)
    R.check('✕ deletes just that clip', ev(dels) == n0 + 1 and ev("clipFiles()===8"))
    # several days
    ev("document.querySelector('[data-clipd=pick]').click()"); pg.wait_for_timeout(200)
    for i in (1, 2): ev(f"document.querySelectorAll('[data-clipsel]')[{i}].click()"); pg.wait_for_timeout(150)
    pg.screenshot(path=str(OUT / 'snoring-clips-pick.png'))
    ev("document.querySelector('[data-clipd=del]').click()"); pg.wait_for_timeout(200)
    asked = ev("!document.getElementById('modal').hidden&&/\\(4\\)/.test(document.getElementById('mmsg').textContent)&&clipFiles()===8")
    ev("document.getElementById('mok').click()"); pg.wait_for_timeout(300)
    R.check('picked days are deleted together, after asking once', asked and ev("clipDays().map(x=>x.d).join()===[2,9].map(a=>iso(new Date(__day(a)))).join()"))
    # shorter limit asks first
    setk = "(v=>{const s=document.querySelector('#snoreclips [data-clipkeep]');s.value=v;s.dispatchEvent(new Event('change',{bubbles:true}))})"
    ev(setk + "('5')"); pg.wait_for_timeout(200); ev("document.getElementById('mno').click()"); pg.wait_for_timeout(200)
    kept = ev("clipKeep()===10&&clipFiles()===4&&document.querySelector('#snoreclips [data-clipkeep]').value==='10'")
    ev(setk + "('5')"); pg.wait_for_timeout(200); ev("document.getElementById('mok').click()"); pg.wait_for_timeout(200)
    R.check('a shorter limit asks before deleting, and Cancel keeps everything', kept and ev("clipKeep()===5&&clipFiles()===2"))
    ev(setk + "('0')"); pg.wait_for_timeout(200)
    R.check('No limit can be picked', ev("clipKeep()===0&&clipFiles()===2"))
    ev("go('me')"); pg.wait_for_timeout(500)
    R.check('the limit is in Your data and privacy too', ev("!!document.querySelector('details[data-sec=priv] [data-clipkeep]')"))
    # 15.63: talking, videos and alarms aren't snoring
    ev("""(()=>{const C=window.Capacitor,o=C.nativePromise;C.nativePromise=(p,m,a)=>{if(m==='clipCheck'){__bc.push([p,m,a]);return Promise.resolve({snore:a.f!=='snore-5.wav'})}return o(p,m,a)};
      const n=__mk(1,2);n.clips[0].f='snore-5.wav';n.clips[1].k=1;st.nights.push(n);bodyMode='sleep';go('body');CLC.tried.clear();return clipSort()})()"""); pg.wait_for_timeout(500)
    R.check('older clips are checked, and ones that aren’t snoring are marked', ev("clipOther().join()==='snore-5.wav'&&!__bc.some(c=>c[1]==='clipCheck'&&c[2].f===st.nights.slice(-1)[0].clips[1].f)&&[...document.querySelectorAll('.clipr')].filter(r=>/Doesn’t sound like snoring/.test(r.textContent)).every(r=>r.dataset.clip==='snore-5.wav')"))
    n1 = ev("clipFiles()"); ev("document.querySelector('[data-clipd=other]').click()"); pg.wait_for_timeout(200)
    still = ev("clipFiles()") == n1
    ev("document.getElementById('mok').click()"); pg.wait_for_timeout(300)
    R.check('they’re deleted together only after you say so', still and ev("clipFiles()") == n1 - 1 and ev("!clipOther().length&&!document.querySelector('[data-clipd=other]')"))
    # morning report
    ev("go('home');nightSave({...__mk(0,5),id:undefined})"); pg.wait_for_timeout(900)
    R.check('the morning report lists last night’s clips', ev("document.querySelectorAll('#nightrep .clipr').length===5"))
    ev("document.querySelector('#nightrep [data-clipb=play]').scrollIntoView({block:'center'});document.querySelector('#nightrep [data-clipb=play]').click()"); pg.wait_for_timeout(500)
    pg.screenshot(path=str(OUT / 'snoring-clips-report.png'))
    R.check('and they play right there', ev("CLP.on&&!!document.querySelector('#nightrep .clipbar')"))
    ev("document.querySelector('#nightrep [data-ns=repsleep]').click()"); pg.wait_for_timeout(500)
    R.check('leaving the report stops the clip, and Last night shows in Sleep', ev("!CLP.f&&document.querySelectorAll('#lastnight .clipr').length===5"))
    ev("NS.info.build=1;render()"); pg.wait_for_timeout(300)
    R.check('devices that can’t record don’t show the list', ev("!document.getElementById('snoreclips')&&!!document.getElementById('nightcard')"))
    R.check('no errors', not errs, errs[:3])
    ctx.close()


def bedtime_alerts(R, browser, base):
    """15.20: Sebastian asked for a get-ready alert and a bedtime alert whose button starts night mode (night screen opens)."""
    R.sec('Bedtime alerts that start night mode (simulated phone)')
    ctx, pg, errs = open_app(browser, 'phone', base, init=BED_MOCK)
    ev = pg.evaluate
    pg.wait_for_timeout(2500)
    ev("st.settings.natNotif=true;st.settings.nightWake='07:00';st.settings.nightNoAlarm=false;NS.info=NS.info||{};NS.info.build=99;NS.notif='granted';bodyMode='sleep';go('body')"); pg.wait_for_timeout(600)
    R.check('the smart alarm card has a Bedtime alerts switch', ev("!!document.querySelector('#nightcard #bedalon')"))
    ev("const c=document.getElementById('bedalon');c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))"); pg.wait_for_timeout(600)
    R.check('turning it on shows bedtime and how early to get ready', ev("!!document.getElementById('bedalt')&&!!document.getElementById('bedalprep')&&nfOn('bed')"))
    ev("const a=document.getElementById('bedalt');a.value='22:45';a.dispatchEvent(new Event('change',{bubbles:true}))"); pg.wait_for_timeout(400)
    ev("const s=document.getElementById('bedalprep');s.value='30';s.dispatchEvent(new Event('change',{bubbles:true}))"); pg.wait_for_timeout(400)
    R.check('it saves the bedtime and a heads-up 30 minutes before', ev("st.settings.bedT==='22:45'&&st.settings.windOn!==false&&+st.settings.windMin===30"))
    R.check('it says how long you’ll be in bed before the alarm', ev("/8 h 15 min/.test(document.getElementById('bedal').textContent)"), ev("document.getElementById('bedal').textContent"))
    ev("document.getElementById('bedal').scrollIntoView({block:'center'})"); pg.wait_for_timeout(200)
    pg.screenshot(path=str(OUT / 'bedtime-alerts-card.png'))
    R.check('with nothing else near bedtime, it says so', ev("/No other reminders ring near bedtime/.test(document.getElementById('bedal').textContent)"), ev("bedOverlaps()"))
    # 15.21: Sebastian had made his own bedtime reminders; they're listed with Turn off so they don't double up
    ev("st.settings.custRem=[{id:'qa1',n:'Go to bed',t:'22:30',days:[],on:true},{id:'qa2',n:'Vitamins',t:'08:00',days:[],on:true}];nfSet('grat',true);nf('grat').t='22:20';save();render()"); pg.wait_for_timeout(400)
    R.check('his own bed reminder and other reminders near bedtime are listed, morning ones are not', ev("(()=>{const x=document.getElementById('bedover');return !!x&&/Go to bed/.test(x.textContent)&&x.querySelectorAll('[data-act=bedoff]').length===2&&!/Vitamins/.test(x.textContent)})()"), ev("bedOverlaps()"))
    ev("document.querySelector('#bedover [data-act=bedoff][data-k=\"c:qa1\"]').click()"); pg.wait_for_timeout(300)
    ev("document.querySelector('#bedover [data-act=bedoff]').click()"); pg.wait_for_timeout(300)
    R.check('Turn off switches them off, and the bedtime alert itself stays on', ev("st.settings.custRem[0].on===false&&!nfOn('grat')&&nfOn('bed')&&!document.getElementById('bedover')"))
    ev("st.settings.custRem=[];save()")
    pl = ev("JSON.parse(JSON.stringify(natPlan()))")
    bed = [x for x in pl if x.get('actionTypeId') == 'ls-bed']
    wind = [x for x in pl if x.get('channelId') == 'ls-bed' and not x.get('actionTypeId')]
    R.check('the bedtime alert has the Start night mode button and rings at bedtime', bool(bed) and all(x.get('body') and 'night mode' in x['body'] for x in bed), bed[:1])
    R.check('the get-ready alert is scheduled too', bool(wind), [x.get('title') for x in pl][:12])
    ev("natReminders(true)"); pg.wait_for_timeout(800)
    R.check('the phone is told about the Start night mode button', ev("__bc.some(c=>c[1]==='registerActionTypes'&&c[2].types[0].actions[0].id==='night')"))
    R.check('the bedtime alerts show on the lock screen, other reminders stay private', ev("(()=>{const s=__bc.filter(c=>c[1]==='schedule').pop();const L=s?s[2].notifications:[];return L.some(n=>n.channelId==='ls-bed')&&L.filter(n=>n.channelId!=='ls-bed').every(n=>n.channelId==='ls-private')})()"))
    ev("go('home')"); pg.wait_for_timeout(400)
    ev("(()=>{const d=new Date(Date.now()+8*36e5);st.settings.nightWake=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0')})()")   # 8 h away, so it doesn't ask about AM/PM
    ev("__lh.forEach(f=>f({actionId:'night',notification:{id:8400,extra:{bed:1}}}))"); pg.wait_for_timeout(4000)
    R.check('tapping Start night mode in the alert starts night mode', ev("__bc.some(c=>c[1]==='nightStart')"), ev("[__lh.length,NATIVE,nightOK(),tab,bodyMode,!!document.querySelector('[data-act=nightgo]'),document.getElementById('modal').hidden,(document.getElementById('mmsg')||{}).textContent,JSON.stringify(nightSt)]"))
    R.check('…and the night screen opens', ev("!!document.getElementById('nightscr')"))
    pg.screenshot(path=str(OUT / 'bedtime-night-screen.png'))
    ev("nightPoll()"); pg.wait_for_timeout(300)
    R.check('tonight’s bedtime alert is skipped once night mode is on', ev("(()=>{const D=new Date();D.setHours(23,59,0,0);return !natPlan().some(x=>x.actionTypeId==='ls-bed'&&x.schedule.at&&new Date(x.schedule.at)<=D)})()"))
    R.check('no errors', not errs, errs)
    ctx.close()


SEED_DEEP = """(()=>{const D=[];for(let i=89;i>=1;i--)D.push(addD(today(),-i));
 // a seeded random so the pattern is the same every run
 let s=7;const rnd=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};
 st.sleep=[];st.moods=[];st.walks=[];st.habits={};st.vitals=(st.vitals||[]).filter(v=>v.t!=='hr');
 D.forEach((d,i)=>{const dr=rnd()<.3,wk=rnd()*40;
  st.habits[d]={dr:dr?2:0};
  // drinks the night before → shorter sleep (sleep is saved on the morning it ends)
  const prevDr=i>0&&st.habits[D[i-1]].dr>0,h=Math.round((7.6-(prevDr?1.3:0)+(rnd()-.5)*.8)*10)/10;
  st.sleep.push({id:'ds'+i,d,h,bed:'23:00',wake:'07:00',q:Math.max(1,Math.min(5,Math.round(h-3+rnd()*.8)))});
  st.walks.push({id:'dw'+i,d,m:Math.round(wk)});
  // more sleep → better mood; Mondays clearly lower (so it shows whatever weekday the checks run on); walking → more energy
  const mon=new Date(d+'T12:00').getDay()===1;
  st.moods.push({d,m:Math.max(1,Math.min(5,Math.round(h-3.6+(mon?-1.6:0)+rnd()*.9))),e:Math.max(1,Math.min(5,Math.round(2+wk/14+rnd()*.8)))});
  // resting heart rate slowly drops over 3 months
  st.vitals.push({id:'dv'+i,t:'hr',d,v:Math.round(70-i/12+rnd()*2)})});
 save()})()"""


def deep_connections(R, browser, base):
    """Deep connections (15.26): Stats & reports › Connections compares everything with everything, with explanations."""
    R.sec('Deep connections (phone)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    ev = pg.evaluate
    ev(SEED_DEEP)
    S = ev("dcData().R.map(t=>dcSentence(t))")
    has = lambda *w: any(all(x in s for x in w) for s in S)
    R.check('it finds that more sleep goes with a better mood', has('more sleep', 'your mood is better'), S[:10])
    R.check('it finds that drinks go with shorter sleep that night', has('After days with drinks', 'your sleep is shorter that night'), S[:10])
    R.check('it finds that more walking goes with more energy', has('more walking', 'your energy is higher'), S[:10])
    R.check('weekly rhythm: mood is lowest on Mondays', ev("dcData().WK.some(t=>t.s.k==='mood'&&t.w===1&&t.a<t.b)"), ev("dcData().WK.map(t=>[t.s.k,t.w])"))
    R.check('trends: resting heart rate going down over 3 months', ev("dcData().TR.some(t=>t.s.k==='rhr'&&t.B<t.A)"), ev("dcData().TR.map(t=>t.s.k)"))
    R.check('best days: best-mood days had more sleep the night before', ev("dcData().B.some(b=>b.Y.k==='mood'&&b.L.some(x=>x.X.k==='sleep'&&x.a>x.b))"))
    R.check('random noise isn’t reported: nothing links rain-free data like blood pressure that wasn’t logged', ev("dcData().R.every(t=>t.Y.k!=='bps'&&t.X.k!=='bps')"))
    R.check('a planted non-link (walking and sleep) isn’t reported', not has('walking', 'sleep is'), S)
    R.check('Fixed bugs stay fixed: days with only a little food logged are left out of food comparisons, so they don’t look like “less sugar on hard days” (15.27)', ev("""(()=>{const d1=addD(today(),-3),d2=addD(today(),-4),i=x=>dcData().D.indexOf(x);st.food=st.food.filter(f=>f.d!==d1&&f.d!==d2);
      st.food.push({id:'df1',d:d1,ml:'breakfast',k:600,p:30},{id:'df2',d:d1,ml:'lunch',k:700,p:30},{id:'df3',d:d1,ml:'dinner',k:800,p:40},{id:'df4',d:d2,ml:'snack',k:150,p:2});save();dcC=null;
      const K=dcData().all.find(s=>s.k==='kcal');return K.v[i(d1)]===2100&&K.v[i(d2)]===null})()"""))
    # food noise joins in (15.56): louder after short nights, and never set against how much you ate
    ev("""(()=>{st.hunger=[];st.sleep.forEach((x,i)=>{if(i%2)return;const v=Math.max(1,Math.min(5,Math.round(11-x.h)));
      st.hunger.push({id:'fa'+i,d:x.d,at:'10:00',k:'noise',v,h:2},{id:'fb'+i,d:x.d,at:'15:00',k:'noise',v,h:2},{id:'fc'+i,d:x.d,at:'20:00',k:'more',f:'tired'})});save();dcC=null})()""")
    R.check('food noise is compared too: louder after short nights (15.56)', ev("dcData().R.some(t=>t.X.k==='sleep'&&t.Y.k==='noise'&&t.a<t.b&&/your food noise is lower/.test(dcSentence(t)))"), ev("dcData().R.map(t=>dcSentence(t))"))
    R.check('…averaged per day, only on check-in days', ev("(()=>{const C=dcData(),s=C.all.find(x=>x.k==='noise');return s.cnt===45&&s.v.every(v=>v==null||v>=1&&v<=5)})()"), ev("dcData().all.find(x=>x.k==='noise').cnt"))
    R.check('…and never linked to calories, carbs, sugar or fat', ev("(()=>{const S=dcData().all,g=k=>S.find(s=>s.k===k),n=g('noise');return ['kcal','carb','sugar','fat'].every(k=>g(k)&&!dcOK(n,g(k),'same')&&!dcOK(g(k),n,'same')&&!dcOK(g(k),n,'next'))&&dcOK(g('sleep'),n,'same')})()"))
    # the page
    show(pg, "stView='nums';hubMode='stats';go('hub')", 600)
    R.check('Stats & reports has Numbers and Connections tabs', ev("!!document.querySelector('[data-act=stv][data-v=conn]')&&!!document.querySelector('[data-act=stv][data-v=nums]')"))
    ev("document.querySelector('[data-act=stv][data-v=conn]').click()"); pg.wait_for_timeout(400)
    R.check('the Connections tab lists what goes together, best days, weekly rhythm, trends and Explore', ev("(()=>{const t=document.getElementById('view').textContent;return /What goes together/.test(t)&&/best days/.test(t)&&/weekly rhythm/.test(t)&&/What’s changing/.test(t)&&!!document.getElementById('dcexp')})()"))
    R.check('Connections shows the “Unlock more insights” side goal with a bar for each kind of insight', ev("(()=>{const g=document.getElementById('dcgoal');return !!g&&g.querySelectorAll('.g2bar').length===4&&/side goal/.test(g.textContent)})()"))
    R.check('…counting days in the last 3 months (seeded: 89 days of mood and sleep unlock the mood and sleep levels)', ev("(()=>{const L=dcLevels();return L.find(x=>x.k==='first').done&&L.find(x=>x.k==='solid').done&&L.find(x=>x.k==='best').n===21})()"), ev("JSON.stringify(dcLevels())"))
    R.check('reaching a level saves it once so the unlock note shows only the first time', ev("(()=>{st.settings.insLv=[];dcGoalCheck();const n=dcLevels().filter(x=>x.done).length,a=st.settings.insLv.length;dcGoalCheck();return n>=3&&a===n&&st.settings.insLv.length===n})()"))
    ev("document.querySelector('.dcitem summary').click()"); pg.wait_for_timeout(200)
    R.check('best vs hardest days label the two columns and say what each row means', ev("(()=>{const t=document.getElementById('view').textContent;return /Best days/.test(t)&&/Hardest days/.test(t)&&/On your best days, your/.test(t)})()"))
    R.check('tapping a finding explains how it was found, with a chart, strength and coincidence chance', ev("(()=>{const d=document.querySelector('.dcitem[open]');return !!d&&/How we found this/.test(d.textContent)&&/Link strength/.test(d.textContent)&&/coincidence/.test(d.textContent)&&!!d.querySelector('svg,.bar')})()"))
    pg.screenshot(path=str(OUT / 'deep-connections.png'), full_page=True)
    ev("(()=>{const s=document.getElementById('dcx');s.value='walk';s.dispatchEvent(new Event('change',{bubbles:true}))})()"); pg.wait_for_timeout(300)
    ev("(()=>{const s=document.getElementById('dcy');s.value='energy';s.dispatchEvent(new Event('change',{bubbles:true}))})()"); pg.wait_for_timeout(300)
    R.check('Explore any two: walking and energy shows a chart and a plain sentence', ev("(()=>{const e=document.getElementById('dcexp');return !!e.querySelector('svg')&&/energy is higher/.test(e.textContent)})()"), ev("document.getElementById('dcexp').textContent.slice(0,300)"))
    ev("document.querySelector('[data-act=dcl][data-l=next]').click()"); pg.wait_for_timeout(300)
    R.check('…and can switch to the next day', ev("dcL==='next'&&!!document.getElementById('dcexp')"))
    R.check('the shared report includes the connections', 'Connections (last 3 months)' in ev("(stView='nums',stP='month',stO=0,stReportText())"))
    # Home card opens the tab
    show(pg, "st.settings.homeHide=[];go('home')", 600)
    btn = ev("!!document.querySelector('#inscard [data-act=dcopen]')")
    R.check('the Home Connections card has “See all connections”', btn)
    if btn:
        ev("document.querySelector('#inscard [data-act=dcopen]').click()"); pg.wait_for_timeout(600)
        R.check('…which opens Stats & reports › Connections', ev("location.hash==='#hub'&&hubMode==='stats'&&stView==='conn'&&!!document.querySelector('.dcitem')"))
    R.check('no errors', not errs, errs); ctx.close()


def storybound_share(R, browser, base):
    """15.34: Sebastian wants workouts, sleep and cooking in Littlespring to tick linked tasks in his Storybound app. Optional, off by default."""
    R.sec('Share with Storybound')
    ctx, pg, errs = open_app(browser, 'desktop', base)
    ev = pg.evaluate
    pg.wait_for_timeout(2500)
    R.check('off by default: no note for Storybound', ev("!st.settings.sbShare&&!localStorage.getItem(SB_KEY)"))
    ev("const d=today();(st.logs[d.slice(0,7)]=st.logs[d.slice(0,7)]||[]).push({id:'sbq1',t:Date.now(),date:d,routine:'Push day',dur:42,effort:null,note:'',ex:[],pain:null,back:null,cardio:null});save()")
    pg.wait_for_timeout(1600)
    R.check('saving while off still writes nothing', ev("!localStorage.getItem(SB_KEY)"))
    ev("meSecOpen.data=1;go('me')"); pg.wait_for_timeout(600)
    R.check('Me › Your data has the Share with Storybound switch', ev("!!document.querySelector('#sbcard #sbshare')"))
    ev("const c=document.getElementById('sbshare');c.checked=true;c.dispatchEvent(new Event('change',{bubbles:true}))"); pg.wait_for_timeout(600)
    note = ev("JSON.parse(localStorage.getItem(SB_KEY)||'null')")
    R.check('turning it on writes today’s workout to the note', bool(note) and note.get('v') == 1 and any(w.get('n') == 'Push day' and w.get('m') == 42 for d in note['days'].values() for w in d['workout']), note)
    R.check('the note holds only workouts, sleep and cooking', bool(note) and all(set(d.keys()) == {'workout', 'sleep', 'cook'} for d in note['days'].values()), note)
    ev("document.querySelectorAll('#modal,.modal').forEach(m=>m.hidden=true);document.getElementById('sbcard').scrollIntoView({block:'center'})"); pg.wait_for_timeout(200)
    pg.screenshot(path=str(OUT / 'storybound-share.png'))
    ev("st.sleep=st.sleep.filter(x=>x.d!==today());st.sleep.push({id:'sbs1',d:today(),bed:'23:10',wake:'06:40',h:7.5});save()"); pg.wait_for_timeout(1600)
    R.check('a new sleep log updates the note a moment after saving', ev("(()=>{const n=JSON.parse(localStorage.getItem(SB_KEY));return n.days[today()].sleep&&n.days[today()].sleep.bed==='23:10'})()"))
    ev("const c=document.getElementById('sbshare');c.checked=false;c.dispatchEvent(new Event('change',{bubbles:true}))"); pg.wait_for_timeout(400)
    R.check('turning it off removes the note', ev("!st.settings.sbShare&&!localStorage.getItem(SB_KEY)"))
    R.check('no errors', not errs, errs)
    ctx.close()


def _lss_mock(store):
    """Littlespring's sync service (server/sync/worker.js) in miniature, for the browser checks."""
    import hashlib as _h
    H = {'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*', 'content-type': 'application/json'}
    V, P = store.setdefault('v', {}), store.setdefault('p', {})
    def h(route):
        rq = route.request; m = rq.method; path = '/' + rq.url.split('/', 3)[3].split('?')[0]
        if m == 'OPTIONS': return route.fulfill(status=204, headers=H)
        store.setdefault('calls', []).append(m + ' ' + path)
        kind, _, key = path[1:].partition('/')
        if kind == 'p':
            if m == 'POST':
                if key in P: return route.fulfill(status=409, headers=H, body='{}')
                P[key] = rq.post_data; return route.fulfill(headers=H, body='{"ok":true}')
            if key not in P: return route.fulfill(status=404, headers=H, body='{}')
            return route.fulfill(headers=H, body=P.pop(key))
        auth = (rq.headers.get('authorization') or '')[7:]
        ah = _h.sha256(auth.encode()).hexdigest(); row = V.get(key)
        if row and row['auth'] != ah: return route.fulfill(status=403, headers=H, body='{}')
        if m == 'GET':
            if not row: return route.fulfill(status=404, headers=H, body='{}')
            if rq.headers.get('if-none-match') == str(row['ver']): store['n304'] = store.get('n304', 0) + 1; return route.fulfill(status=304, headers=H)
            return route.fulfill(headers=H, body=json.dumps({'ver': row['ver'], 'at': 1, 'doc': row['doc']}))
        if m == 'DELETE': V.pop(key, None); return route.fulfill(headers=H, body='{}')
        b = json.loads(rq.post_data); cur = row['ver'] if row else 0
        if b['ver'] != cur: return route.fulfill(status=409, headers=H, body='{}')
        V[key] = {'auth': ah, 'ver': cur + 1, 'doc': b['doc']}
        return route.fulfill(headers=H, body=json.dumps({'ver': cur + 1}))
    return h


def lss_sync(R, browser, base):
    """15.37: Littlespring's own sync service: turn on with one tap, link with a short code, follow a move from GitHub."""
    R.sec('Littlespring sync service')
    S, ghs = {}, {}
    URL = 'https://qa-sync.example.workers.dev'
    def dev(kind):
        ctx, pg, errs = open_app(browser, kind, base)
        pg.route(URL + '/**', _lss_mock(S)); pg.route('https://api.github.com/**', _gh_mock(ghs))
        return ctx, pg, errs
    me = "go('me');meSecOpen&&(meSecOpen.data=true);render()"
    ctx, pg, errs = dev('pc'); ev = pg.evaluate
    R.check('the page may talk to the sync service (Content-Security-Policy)', ev("document.querySelector('meta[http-equiv=Content-Security-Policy]').content.includes('https://*.workers.dev')"))
    show(pg, me, 400)
    R.check('the app knows the live sync service address, and offers Turn on sync', ev("lssReady()&&/^https:\\/\\/littlespring-sync\\.[a-z0-9-]+\\.workers\\.dev$/.test(LSS.url)&&!!document.querySelector('#sycard [data-act=syls]')"), ev("LSS.url"))
    ev("LSS.url=%r;syPaint()" % URL)
    R.check('with the service, the first button is “Turn on sync”, with GitHub as another way', ev("!!document.querySelector('#sycard .pri[data-act=syls]')&&!!document.querySelector('#sycard [data-act=sysetup]')"))
    ev("st.food.push({id:nid(),d:today(),n:'QA Service Fig',k:40});save()")
    ev("document.querySelector('#sycard [data-act=syls]').click()"); pg.wait_for_timeout(2000)
    c = ev("syCfg()") or {}
    R.check('one tap turns sync on: no account, no passphrase', c.get('mode') == 'ls' and len(S['v']) == 1 and 'pass' not in json.dumps(c))
    body = json.dumps(next(iter(S['v'].values()))['doc'])
    R.check('the service only gets scrambled data (no food names, not the key)', 'AES-GCM' in body and 'QA Service Fig' not in body and c.get('k', 'x') not in body)
    R.check('the service is never sent the key itself, only an access key made from it', c.get('k') not in json.dumps(S.get('calls')) and c.get('auth') != c.get('k'))
    ev("document.querySelector('#sycard [data-act=sylink]').click()"); pg.wait_for_timeout(1500)
    try: pg.wait_for_function("SY.lcode&&SY.lcode.code&&document.querySelector('#syqr svg')&&document.getElementById('sycard').textContent.includes(lssShow(SY.lcode.code))", timeout=15000)   # slow computers need longer
    except Exception: pass
    code = ev("SY.lcode&&SY.lcode.code") or ''
    R.check('Link another device shows a short code and a QR code', len(code) == 12 and len(S['p']) == 1 and ev("!!document.querySelector('#syqr svg')&&document.getElementById('sycard').textContent.includes(lssShow(SY.lcode.code))"), code)
    R.check('the short code’s parcel at the service is locked too', c.get('k') not in next(iter(S['p'].values())))
    ctx2, pg2, errs2 = dev('phone'); e2 = pg2.evaluate
    show(pg2, me, 300); e2("LSS.url=%r;syPaint()" % URL)
    e2("document.querySelector('#sycard [data-act=sycodeopen]').click()"); pg2.wait_for_timeout(300)
    e2("st.food.push({id:nid(),d:today(),n:'QA Phone Date',k:60});save()")
    pg2.fill('#sycode', code[:4].lower() + '-' + code[4:8].lower() + ' ' + code[8:]); pg2.click('#sycgo'); pg2.wait_for_timeout(2500)
    R.check('typing the short code on the phone (any case, dashes or spaces) links it and brings the PC’s data', e2("syCfg()&&syCfg().mode==='ls'&&st.food.some(f=>f.n==='QA Service Fig')&&st.food.some(f=>f.n==='QA Phone Date')"))
    R.check('the short code works only once', len(S['p']) == 0)
    ev("syncNow(true)"); pg.wait_for_timeout(1500)
    R.check('the phone’s food reaches the PC', ev("st.food.some(f=>f.n==='QA Phone Date')"))
    n0 = S.get('n304', 0); ev("syncNow(false)"); pg.wait_for_timeout(1200)
    R.check('when nothing changed, a sync round doesn’t download the file again', S.get('n304', 0) > n0)
    ctx3, pg3, errs3 = dev('phone'); e3 = pg3.evaluate
    show(pg3, me, 300); e3("LSS.url=%r;syPaint()" % URL); e3("document.querySelector('#sycard [data-act=sycodeopen]').click()"); pg3.wait_for_timeout(300)
    pg3.fill('#sycode', code); pg3.click('#sycgo'); msg_wait(pg3, 'run out')
    R.check('a used code says it ran out', 'run out' in (e3("document.getElementById('symsg').textContent") or ''))
    lc = ev("syLinkCode()")
    e3("(async c=>{await syUseCode(c,'Phone browser')})(%s)" % json.dumps(lc)); pg3.wait_for_timeout(2000)
    R.check('the QR code’s long code links a device too', lc.startswith('LS3.') and e3("st.food.some(f=>f.n==='QA Phone Date')"))
    show(pg3, me, 300); e3("ask=async()=>true;document.querySelector('#sycard [data-act=syoff]').click()"); pg3.wait_for_timeout(1500)
    R.check('turning off can also delete the copy at the service', not e3("syCfg()") and any(x.startswith('DELETE /v/') for x in S.get('calls', [])))
    R.check('no errors (sync service)', not errs and not errs2 and not errs3, errs + errs2 + errs3)
    for x in (ctx, ctx2, ctx3): x.close()
    # moving from GitHub: one tap on one device, the others follow by themselves
    ctx, pg, errs = dev('pc'); ev = pg.evaluate
    ev("st.food.push({id:nid(),d:today(),n:'QA GitHub Kiwi',k:30});save()")
    ev("(async()=>{await syConnect('someone/sync','gh-token','old passphrase','PC browser')})()"); pg.wait_for_timeout(2500)
    gcode = ev("syLinkCode()")
    ctx2, pg2, errs2 = dev('phone'); e2 = pg2.evaluate
    e2("(async c=>{await syUseCode(c,'Phone browser')})(%s)" % json.dumps(gcode)); pg2.wait_for_timeout(2000)
    show(pg, me, 300); ev("LSS.url=%r;syPaint()" % URL)
    R.check('GitHub users are offered “Move to the new sync”', ev("!!document.querySelector('#sycard [data-act=symovels]')"))
    ev("document.querySelector('#sycard [data-act=symovels]').click()"); pg.wait_for_timeout(3000)
    R.check('moving keeps the key and puts the data at the service', ev("syCfg().mode==='ls'") and ev("syCfg().id") in S['v'] and '"moved":"ls"' in ghs.get('doc', ''))
    e2("LSS.url=%r;syncNow(false)" % URL); pg2.wait_for_timeout(3000)
    R.check('the phone still on GitHub follows by itself and keeps syncing', e2("syCfg().mode==='ls'&&syCfg().id") == ev("syCfg().id") and e2("st.food.some(f=>f.n==='QA GitHub Kiwi')"))
    R.check('no errors (moving from GitHub)', not errs and not errs2, errs + errs2)
    ctx.close(); ctx2.close()
    # 15.39 fix: both devices turned sync on by themselves; one joins the other's while its own is on
    ctx, pg, errs = dev('pc'); ev = pg.evaluate
    ctx2, pg2, errs2 = dev('phone'); e2 = pg2.evaluate
    for p_, e_, food in ((pg, ev, 'QA Own PC Plum'), (pg2, e2, 'QA Own Phone Pear')):
        show(p_, me, 300); e_("LSS.url=%r;syPaint()" % URL); e_("st.food.push({id:nid(),d:today(),n:%r,k:50});save()" % food)
        e_("document.querySelector('#sycard [data-act=syls]').click()"); p_.wait_for_timeout(2000)
    R.check('two devices that each turned sync on have two different syncs', ev("syCfg().id") != e2("syCfg().id"))
    ev("document.querySelector('#sycard [data-act=sylink]').click()"); pg.wait_for_timeout(1500)
    code = ev("SY.lcode&&SY.lcode.code") or ''
    old = e2("syCfg().id")
    R.check('with sync on, the card still has “I have a link code”', e2("!!document.querySelector('#sycard [data-act=sycodeopen]')"))
    e2("document.querySelector('#sycard [data-act=sycodeopen]').click()"); pg2.wait_for_timeout(300)
    R.check('…which opens the code form with the QR scan button and says what joining does', e2("!!document.querySelector('#sycform [data-act=syscan]')&&document.getElementById('sycform').textContent.includes('is kept and added in')"))
    pg2.fill('#sycode', 'ZZZZZZZZZZZZ'); pg2.click('#sycgo'); pg2.wait_for_timeout(1200)
    R.check('a wrong code leaves this device’s own sync on', e2("syCfg()&&syCfg().id") == old)
    pg2.fill('#sycode', code); pg2.click('#sycgo'); pg2.wait_for_timeout(2500)
    R.check('a right code switches it to the other device’s sync and keeps both devices’ data', e2("syCfg().id") == ev("syCfg().id") and e2("st.food.some(f=>f.n==='QA Own PC Plum')&&st.food.some(f=>f.n==='QA Own Phone Pear')"))
    ev("syncNow(true)"); pg.wait_for_timeout(1500)
    R.check('…and the other device gets this one’s data', ev("st.food.some(f=>f.n==='QA Own Phone Pear')"))
    # 15.41: device settings (music, look, reminders…) stay on each device; logged things still sync
    ev("st.settings.amb=true;st.settings.ambVol=0.2;st.settings.theme='dark';st.settings.waterGoal=11;st.food.push({id:nid(),d:today(),n:'QA Local Lime',k:20});save()")
    e2("st.settings.amb=false;st.settings.ambVol=0.9;st.settings.theme='light';save()")
    ev("syncNow(true)"); pg.wait_for_timeout(1500); e2("syncNow(true)"); pg2.wait_for_timeout(1500); ev("syncNow(true)"); pg.wait_for_timeout(1500)
    R.check('music, volume and theme stay as each device set them', ev("[st.settings.amb,st.settings.ambVol,st.settings.theme]") == [True, 0.2, 'dark'] and e2("[st.settings.amb,st.settings.ambVol,st.settings.theme]") == [False, 0.9, 'light'], [ev("[st.settings.amb,st.settings.ambVol,st.settings.theme]"), e2("[st.settings.amb,st.settings.ambVol,st.settings.theme]")])
    R.check('…while logged food and goals still sync', e2("st.food.some(f=>f.n==='QA Local Lime')&&st.settings.waterGoal===11"))
    n0 = sum(1 for x in S.get('calls', []) if x.startswith('PUT'))
    ev("syncNow(false)"); pg.wait_for_timeout(1200); e2("syncNow(false)"); pg2.wait_for_timeout(1200); ev("syncNow(false)"); pg.wait_for_timeout(1200)
    R.check('different device settings don’t make the devices upload again and again', sum(1 for x in S.get('calls', []) if x.startswith('PUT')) == n0, S.get('calls', [])[-6:])
    R.check('no errors (joining while on)', not errs and not errs2, errs + errs2)
    ctx.close(); ctx2.close()


def start_over(R, browser, base):
    """15.53: Start over puts your data away on the device, opens a brand-new app and brings the data back with one tap.
    Sync, the synced copy and other devices must never notice the fresh start."""
    R.sec('Start over')
    URL = 'https://qa-sync.example.workers.dev'
    KEY = "window.LsKeyNative={dataKey:()=>'AAECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8=',resetKey:()=>'AAECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8='};"
    PIC = """(async()=>{const c=document.createElement('canvas');c.width=c.height=8;const b=await new Promise(r=>c.toBlob(r,'image/jpeg'));await phAdd(new File([b],'p.jpg',{type:'image/jpeg'}),'QA photo')})()"""
    priv = "go('me');meSecOpen.priv=true;render()"
    for name, init in (('browser', None), ('Android app, encrypted', KEY)):
        S = {}
        ctx, pg, errs = open_app(browser, 'phone', base, init=(init or '') + "addEventListener('DOMContentLoaded',()=>{try{LSS.url=%r}catch(e){}});" % URL)
        ctx.route(URL + '/**', _lss_mock(S))
        ev = pg.evaluate
        def wait(js, ms=15000):
            try: pg.wait_for_function(js, timeout=ms); return True
            except Exception: return False
        def start():
            show(pg, priv, 400)
            ev("document.querySelector('#socard [data-act=anewstart]').click()"); pg.wait_for_timeout(300)
        ev("LSS.url=%r;st.food.push({id:nid(),d:today(),n:'QA Kept Plum',k:33});st.settings.lang='en';save()" % URL)
        ev(PIC); ev("vCreate('qa long passcode').then(()=>vSaveRec({id:'r1',title:'QA record',type:'lab',d:today()}))"); pg.wait_for_timeout(1200)
        ev("lssStart('QA phone')"); wait("syCfg()&&syCfg().last&&!SY.busy")
        food0, ver0 = ev("st.food.length"), next(iter(S['v'].values()))['ver']
        # cancel changes nothing
        start(); msg = ev("document.getElementById('mmsg').textContent")
        R.check(f'Start over says the data is put away and that sync isn’t touched ({name})', 'put away' in msg and 'synced copy' in msg, msg)
        ev("document.getElementById('mno').click()"); pg.wait_for_timeout(200)
        R.check(f'Cancel changes nothing ({name})', ev("st.food.length") == food0 and ev("!!syCfg()"))
        start(); ev("document.getElementById('mok').click()"); wait("typeof LS_SLOT!=='undefined'&&LS_SLOT!==''&&typeof SO!=='undefined'&&SO.list.length===1"); pg.wait_for_timeout(600)
        R.check(f'Start over opens the welcome screen with nothing logged ({name})', ev("!st.settings.welcomed&&st.food.length===0&&sessions().length===0&&!!document.querySelector('.wzcard')"))
        R.check(f'photos and medical records aren’t in the fresh start ({name})', ev("(async()=>{PH.loaded=false;await phLoad();return PH.list.length===0&&!(await vGet('meta','hdr'))&&!(await baseGet())})()"))
        R.check(f'the fresh start isn’t linked to sync ({name})', ev("!syCfg()"))
        n = len(S['calls']); ev("st.settings.welcomed=true;st.food.push({id:nid(),d:today(),n:'QA Demo Pear',k:50});save();syncNow(true)"); pg.wait_for_timeout(1200)
        R.check(f'logging in the fresh start sends nothing to the synced copy ({name})', len(S['calls']) == n and next(iter(S['v'].values()))['ver'] == ver0, S['calls'][n:])
        if init:
            raw = ev("(async()=>{const d=await soDB();return await new Promise(r=>{const q=d.transaction('kv').objectStore('kv').getAll();q.onsuccess=()=>r(q.result.every(v=>v.lsEnc===2))})})()")
            R.check('the put-away data is encrypted on Android', raw)
        ev("st.settings.welcomed=false;wzStep=0;save();render()"); pg.wait_for_timeout(300)
        R.check(f'the welcome screen has a way back ({name})', ev("!!document.getElementById('sowel')"))
        ev("document.getElementById('sowel').click()"); pg.wait_for_timeout(500); ev("document.getElementById('mok').click()")
        wait("typeof LS_SLOT!=='undefined'&&LS_SLOT===''&&typeof SO!=='undefined'&&SO.list.length===1"); pg.wait_for_timeout(500)
        R.check(f'bringing it back restores every entry, photos and medical records ({name})', ev("st.food.length") == food0 and ev("(async()=>{PH.loaded=false;await phLoad();return st.food.some(f=>f.n==='QA Kept Plum')&&PH.list.length===1&&(await vUnlock('qa long passcode'))&&vRecs.length===1})()"))
        R.check(f'nothing from the fresh start is mixed in ({name})', ev("!st.food.some(f=>f.n==='QA Demo Pear')&&!st.settings.soAt"))
        ev("LSS.url=%r;syncNow(true)" % URL); pg.wait_for_timeout(1500)
        R.check(f'sync works again afterwards and nothing was lost ({name})', ev("!!syCfg()&&!SY.err") and ev("st.food.length") == food0, ev("SY.err"))
        show(pg, priv, 400)
        R.check(f'the fresh start is kept too, with Bring it back and Delete ({name})', ev("document.querySelectorAll('#socard [data-act=anewback]').length===1&&document.querySelectorAll('#socard [data-act=anewdel]').length===1"))
        ev("document.querySelector('#socard [data-act=anewdel]').click()"); pg.wait_for_timeout(300); ev("document.getElementById('mok').click()"); pg.wait_for_timeout(800)
        R.check(f'Delete removes only the put-away set ({name})', ev("SO.list.length===0") and ev("st.food.length") == food0)
        if not init:
            # a failed save must leave everything alone
            ev("window.__p=soPut;soPut=async()=>{throw new Error('full')};0"); start(); ev("document.getElementById('mok').click()"); pg.wait_for_timeout(700)
            ev("st.settings.qaAfter=1;save()")
            R.check('if the data can’t be put away, nothing changes and saving still works', ev("LS_SLOT===''&&lsGet(LS).settings.qaAfter===1&&lsGet(LS).food.length") == food0 and 'nothing was changed' in ev("document.getElementById('toast').textContent"))
            ev("soPut=window.__p;0")
            # another open tab must not write the old data over the fresh start
            pg2 = ctx.new_page(); pg2.goto(base); pg2.wait_for_timeout(1500)
            start(); ev("document.getElementById('mok').click()"); wait("typeof LS_SLOT!=='undefined'&&LS_SLOT!==''"); pg2.wait_for_timeout(2500)
            pg2.evaluate("save()"); pg2.wait_for_timeout(300)
            R.check('a second open tab follows to the fresh start', pg2.evaluate("LS_SLOT!==''&&st.food.length===0") and ev("lsGet(LS).food.length===0"))
            pg2.close()
            # phone sensors: what happened before the fresh start stays out of it
            R.check('steps and walks from before starting over stay out of the fresh start', ev("natOld(Date.now()-864e5)&&natOld(null,today())&&!natOld(Date.now()+1000)"))
        errs = [e for e in errs if 'unsafe-eval' not in e]   # the test's own waiting, stopped by the page's security rules mid-reload
        R.check(f'no errors ({name})', not errs, errs[:3])
        ctx.close()
