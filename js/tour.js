/* Littlespring · Sprig's tour and "What are you interested in?"
   After setup, Sprig asks: take a tour, or explore on your own. The tour lights up the main parts of each page
   and flips through them, ends at Help (where every tutorial lives), then back on Home with a send-off.
   Either way, the person then picks what they're interested in, and pages they don't want are tucked away
   (show them again in Me › Arrange tabs, or with Dewey). Dewey in the corner can replay the whole tour or one page. */

// [page group, place (like the Help "Show me" places), what Sprig says]
const TOUR=[
 ['home',{p:'home',sel:'.todaycard,#wpanel'},'This is <b>Home</b>. Your rings and today’s list live here: tap a ring to add water, food or a walk.'],
 ['home',{p:'home',sel:'#lessoncard'},'Dewey has a short lesson for you most days. Tap <b>Start</b> when you have two minutes.'],
 ['home',{p:'home',sel:'.gcard'},'And this is my garden! You earn 🍃 leaves as you use the app, and spend them on decorations.'],
 ['train',{p:'workout',sel:'[data-act=start]'},'<b>Train</b> has today’s workout. Tap <b>Start workout</b> and check off each set. A walk counts too.'],
 ['train',{p:'plan'},'<b>Plan</b> is your weekly routine. Pick a ready-made one or build your own.'],
 ['eat',{p:'food',sel:'#fdq'},'<b>Eat</b> is your food log. Search, scan a barcode, or just say what you ate.'],
 ['eat',{p:'meals',m:{mealMode:'plan'},sel:'#mealc'},'The meal planner fills your week and makes a grocery list from it.'],
 ['body',{p:'body',m:{bodyMode:'weight'},sel:'#wf'},'<b>Body</b> keeps your weight, with a trend line that smooths out daily ups and downs.'],
 ['body',{p:'body',m:{bodyMode:'sleep'},sel:'#sf'},'Log your sleep here, or let the phone notice it for you.'],
 ['body',{p:'body',m:{bodyMode:'care'},sel:'text:Meds and supplements'},'<b>Care</b> holds meds, checkups, lab results and your emergency card.'],
 ['mind',{p:'mind',m:{mindMode:'med'},sel:'text:Quick breathing'},'<b>Mind</b> has breathing breaks and meditations, from one minute up.'],
 ['mind',{p:'mind',m:{mindMode:'mood'},sel:'text:How are you today'},'A one-tap mood check-in. Over time it shows what lines up with your better days.'],
 ['hub',{p:'hub',m:{hubMode:'over'},sel:'#bodyc'},'<b>Hub</b> pulls everything together: walks, goals, your week in review.'],
 ['hub',{p:'hub',m:{hubMode:'stats'},sel:'text:Key insights'},'Stats show trends and what’s connected, like sleep and mood.'],
 ['me',{p:'me',sel:'.mesum'},'<b>Me</b> has your goals and settings, sync, backups and reminders.'],
 ['me',{p:'help',sel:'.helphead'},'This is <b>Help</b>. Every tutorial lives here: search anything and tap <b>Show me</b>, and Dewey points right at it.'],
 ['end',{p:'home'},'That’s the tour! Good luck on your journey. Little steps every day add up, and I’ll be growing right alongside you. 🌱']];
const TOURART={home:'sprig-wave',train:'sprig-flex',eat:'sprig-chef',body:'sprig-stretch',mind:'sprig-meditate',hub:'sprig-flag',me:'sprig-doctor',end:'still-tour-done'};
const tourGroup=g=>g==='home'?'home':g;
let tourL=null,tourI=0,tourNav=0;
// 13.1: switching tabs yourself ends the tour (the tour's own moves between pages don't)
addEventListener('hashchange',()=>{if(tourL&&Date.now()-tourNav>900)tourStop()});

function tourSteps(only){const off=tourOffSet();return TOUR.filter(([g,P])=>(!only||g===only)&&!off.has(P.p+'|'+(P.m?Object.values(P.m)[0]:'')))}
function tourStart(only,list){gsClear&&gsClear();tourL=list||tourSteps(only);if(only&&!tourL.length)return toast('No tour for this page yet');tourI=0;tourShow()}
function tourStop(){tourL=null;document.documentElement.classList.remove('touring');const o=document.getElementById('tourbox');if(o)o.remove();document.querySelectorAll('.gs-hl').forEach(e=>e.classList.remove('gs-hl'))}
function tourShow(){const s=tourL&&tourL[tourI];if(!s)return tourEnd();const [g,P,say]=s;
 document.querySelectorAll('.gs-hl').forEach(e=>e.classList.remove('gs-hl'));
 if(P.m)Object.entries(P.m).forEach(([k,v])=>{if(k==='bodyMode')bodyMode=v;if(k==='mindMode')mindMode=v;if(k==='hubMode')hubMode=v;if(k==='mealMode'){mealMode=v;mealRecipe=null;mealPick=null}});
 tourNav=Date.now();document.documentElement.classList.add('touring');if(tab===P.p)render();else go(P.p);scrollTo(0,0);
 setTimeout(()=>{if(!tourL)return;const el=P.sel?gsFind(P.sel):null;if(el){const dt=el.closest('details');if(dt&&!dt.open&&el.tagName!=='DETAILS')dt.open=true;el.classList.add('gs-hl');
   // a text box sits in the top third, so the keyboard has room under it; anything else goes in the middle
   const box=(s[3]||{}).kb?(document.querySelector(P.sel)||el):el;if(/^(INPUT|TEXTAREA)$/.test(box.tagName)||(s[3]||{}).kb){if(box!==el){el.classList.remove('gs-hl');box.classList.add('gs-hl')}box.scrollIntoView({block:'start'});scrollBy({top:-Math.round(innerHeight*.22)})}else el.scrollIntoView({block:'center',behavior:'smooth'})}
  let o=document.getElementById('tourbox');if(!o){o=document.createElement('div');o.id='tourbox';o.setAttribute('role','dialog');o.setAttribute('aria-label','Sprig’s tour');document.body.appendChild(o)}
  const last=tourI===tourL.length-1;
  const X=s[3]||{};o.innerHTML=`<img src="${X.img||`img/art/${TOURART[g]||'sprig-wave'}.webp`}" alt="" class="tour-sprig"><div class="gscoach-b"><p class="lab" style="margin:0 0 2px">${X.dewey?'Dewey’s walkthrough':'Sprig’s tour'} · ${tourI+1} of ${tourL.length}</p><p style="margin:0 0 8px">${typeof t==='function'?t(say):say}</p>
   <div class="row" style="gap:6px;justify-content:flex-end;flex-wrap:nowrap">${last?'':'<button class="ghost" data-tour="stop">Skip tour</button>'}${tourI?'<button data-tour="back">‹ Back</button>':''}<button class="pri" data-tour="next">${last?'Finish':'Next ›'}</button></div></div>`;
  o.querySelector('[data-tour=next]').focus({preventScroll:true})},380)}
function tourEnd(){const whole=tourL&&tourL.some(s=>s[0]==='end');tourStop();const S=st.settings;if(whole){S.tourDone=today();save()}
 if(whole&&!S.intDone)setTimeout(intOpen,300)}
document.addEventListener('click',e=>{const b=e.target.closest('#tourbox [data-tour]');if(!b)return;const k=b.dataset.tour;
 if(k==='next'){tourI++;tourShow()}else if(k==='back'){tourI=Math.max(0,tourI-1);tourShow()}else{const whole=tourL&&tourL.some(s=>s[0]==='end');tourStop();if(whole&&!st.settings.intDone)setTimeout(intOpen,200)}});
addEventListener('keydown',e=>{if(!tourL)return;if(e.key==='Escape'){tourStop()}else if(e.key==='ArrowRight'){tourI++;tourShow()}else if(e.key==='ArrowLeft'&&tourI){tourI--;tourShow()}});

/* ---------- the first question: tour, or explore? ---------- */
function tourAsk(){const S=st.settings;S.tourAsked=1;save();let o=document.getElementById('tourask');if(!o){o=document.createElement('div');o.id='tourask';o.className='tourask';o.setAttribute('role','dialog');o.setAttribute('aria-label','Tour with Sprig?');document.body.appendChild(o)}
 o.hidden=false;o.innerHTML=`<div class="tourcard tourbubble"><img src="img/art/still-tour-hello.webp" alt="Sprig with a map, waving" class="tour-sprig"><div class="tourtalk"><p style="margin:0">Would you like to start a tour or explore on your own?</p><p class="lab" style="margin:6px 0 0">The tour takes about a minute. You can ask Dewey for it any time.</p></div></div>
  <div class="tourcard tourbtns"><button class="pri wide" data-tour="go">🌱 Tour with Sprig</button><button class="wide" data-tour="own">Explore on my own</button></div>`;
 o.querySelector('[data-tour=go]').focus()}
document.addEventListener('click',e=>{const b=e.target.closest('#tourask [data-tour]');if(!b)return;document.getElementById('tourask').hidden=true;
 if(b.dataset.tour==='go'){go('home');setTimeout(()=>tourStart(),250)}else if(!st.settings.intDone)intOpen()});
{const _f=finishWelcome;finishWelcome=function(){const S=st.settings,ask=!S.tourAsked;if(ask)S.gsTip=1;const r=_f.apply(this,arguments);if(ask)setTimeout(()=>{gsClear&&gsClear();tourAsk()},700);return r}}

/* ---------- what are you interested in? ---------- */
// each interest and the small tabs it covers (a bottom tab disappears when everything in it is off)
const INTS=[['move','🏃','Workouts and moving more',['workout|','plan|','library|','history|','progress|','timer|']],
 ['food','🍽️','Food, meals and recipes',['food|','meals|plan','meals|cook','meals|recipes','meals|grocery']],
 ['weight','⚖️','Weight and body measurements',['body|weight','body|photos']],
 ['sleep','😴','Sleep and sleep sounds',['body|sleep','body|sounds']],
 ['yoga','🧘','Yoga and stretching',['body|yoga']],
 ['mind','🧠','Mind, mood and habits',['mind|med','mind|mood','mind|grat','mind|habits','mind|notes']],
 ['care','🩺','Health care: meds, pain, checkups',['body|back','body|care','hub|vitals']],
 ['stats','📊','Stats, reports and challenges',['hub|over','hub|stats','hub|chal']]];
const tourOffSet=()=>new Set((typeof lay==='function'&&lay().off)||[]);
const intOn=k=>{const I=INTS.find(x=>x[0]===k),off=tourOffSet();return!I[3].every(id=>off.has(id))};
let intOpenNow=false;
function intOpen(){intOpenNow=true;let o=document.getElementById('intsheet');if(!o){o=document.createElement('div');o.id='intsheet';o.className='tourask';o.setAttribute('role','dialog');o.setAttribute('aria-label','What are you interested in?');document.body.appendChild(o)}
 o.hidden=false;o.innerHTML=`<div class="tourcard"><div class="row" style="gap:10px;flex-wrap:nowrap;align-items:center"><img src="img/art/still-interests.webp" alt="" style="width:72px;height:72px;object-fit:contain;flex:none"><div><h2 style="margin:0">What are you interested in?</h2><p class="lab" style="margin:2px 0 0">Keep what you want. The rest is tucked away so the app feels simpler. Turn anything back on later in Me › Arrange tabs, or ask Dewey.</p></div></div>
  <div class="intlist">${INTS.map(([k,i,l])=>`<label class="introw"><input type="checkbox" data-int="${k}" ${intOn(k)?'checked':''}><span aria-hidden="true">${i}</span><span>${l}</span></label>`).join('')}</div>
  <p class="lab" style="margin:6px 0 10px">Home, your garden, settings and Help always stay.</p>
  <button class="pri wide" data-int="save">Done</button><button class="ghost wide" data-int="all" style="margin-top:6px">Keep everything</button></div>`}
function intSave(all){const L=lay(),A=new Set(INTS.flatMap(x=>x[3])),off=new Set((L.off||[]).filter(id=>!A.has(id))),hid=new Set((L.hidden||[]).filter(id=>!(L.off||[]).includes(id)));
 if(!all)document.querySelectorAll('#intsheet [data-int]').forEach(c=>{if(c.type==='checkbox'&&!c.checked)INTS.find(x=>x[0]===c.dataset.int)[3].forEach(id=>{off.add(id);hid.add(id)})});
 st.settings.layout={...L,off:[...off],hidden:[...hid]};st.settings.intDone=1;save();intOpenNow=false;document.getElementById('intsheet').hidden=true;
 navOffApply();render();toast(off.size?'Done. Turn things back on any time in Me › Arrange tabs':'Everything stays on')}
document.addEventListener('click',e=>{const b=e.target.closest('#intsheet [data-int]');if(!b||b.type==='checkbox')return;intSave(b.dataset.int==='all')});

/* bottom tabs with nothing left in them are hidden; if you're on one, go Home */
function navOffApply(){const off=tourOffSet();document.querySelectorAll('nav.tabs a[data-t]').forEach(a=>{const g=a.dataset.t;if(g==='home'||g==='me'){a.hidden=false;return}
 const S=ALLSUBS().filter(x=>x.g0===g);a.hidden=S.length>0&&S.every(x=>off.has(x.id))})}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{navOffApply();const off=tourOffSet();if(off.size){const cur=ALLSUBS().find(x=>subActive(x));if(cur&&off.has(cur.id)&&!tourL){setTimeout(()=>{tab!=='home'&&go('home')},0)}}}catch(e){}return r}}
// showing a small tab again in Arrange tabs also turns it back on
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=layh],[data-act=layreset]');if(!b)return;const L=lay();if(!L.off)return;
 if(b.dataset.act==='layreset')return setTimeout(()=>{navOffApply()},0);if((L.off||[]).includes(b.dataset.id)){st.settings.layout={...L,off:L.off.filter(x=>x!==b.dataset.id)};save()}},true);
// a button in Arrange tabs to choose again
{const _l=layoutHTML;layoutHTML=function(){return`<div class="card"><b>What are you interested in?</b><p class="lab" style="margin:4px 0 8px">Pick the parts of the app you want. The rest is tucked away.</p><button data-act="intopen">Choose what shows</button></div>`+_l.apply(this,arguments)}}
V0.addEventListener('click',e=>{if(e.target.closest('[data-act=intopen]'))intOpen();if(e.target.closest('[data-act=tourgo]'))tourStart()});

/* ---------- Dewey's menu: tour this page, the whole tour again, choose what shows ---------- */
{const _q=qaRender;qaRender=function(){const r=_q.apply(this,arguments);try{if(qaMode==='menu'){const g=document.querySelector('#qabox .qagrid');if(g&&!document.getElementById('qatour')){const grp=tourGroup(groupOf(tab));
 g.insertAdjacentHTML('afterend',`<div id="qatour" class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${tourSteps(grp).length?'<button data-qt="page">👆 Tour this page</button>':''}<button data-qt="all">🌱 Sprig’s whole tour</button><button data-qt="int">⚙️ Choose what shows</button></div>`)}}}catch(e){}return r}}
document.addEventListener('click',e=>{const b=e.target.closest('#qatour [data-qt]');if(!b)return;qaClose();const k=b.dataset.qt;
 if(k==='page')tourStart(tourGroup(groupOf(tab)));else if(k==='all'){go('home');setTimeout(()=>tourStart(),250)}else intOpen()});
setTimeout(navOffApply,0);

/* the Getting started card on Home offers the tour too, until you've taken it */
{const _g=guideCardHTML;guideCardHTML=function(){const h=_g.apply(this,arguments);if(!h||st.settings.tourDone)return h;
 return h.replace('<ol class="gslist">','<div class="row gstour" style="gap:8px;flex-wrap:nowrap;align-items:center;margin:4px 0 8px"><img src="img/art/sprig-wave.webp" alt="" style="width:44px;height:44px;object-fit:contain;flex:none"><span class="lab" style="flex:1">New here? Sprig can show you around first.</span><button data-act="tourgo">Tour with Sprig</button></div><ol class="gslist">')}}
