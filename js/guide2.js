/* Littlespring · Dewey extras: tip of the day, "Explain this" mode, the Sunday check-in with a weekly goal,
   and garden visits (a bonus leaf, and Dewey reading on the bench once his art is in). */

/* ---------- pages you've visited (so tips point at things you haven't tried) ---------- */
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{const S=st.settings,v=S.pv||(S.pv={}),k=hKey();if(!v[k]){v[k]=today();save()}gardenVisitAdd()}catch(e){}return r}}

/* ---------- tip of the day ---------- */
// [page key, tip, short widget line, place for "Show me"]
const DTIPS=[
 ['food','You can log food just by saying it, like “two eggs and toast.”','Try saying what you ate',{p:'food',art:'voice',sel:'#fdq',say:'Tap <b>Say what you ate</b> and just talk. I’ll find the foods.'}],
 ['meals:plan','The meal planner can fill your whole week in one tap.','Plan your week of meals',{p:'meals',m:{mealMode:'plan'},sel:'[data-act=mauto]',flag:'gsMeals',say:'Tap <b>Fill empty meals</b>, then make a grocery list from it.'}],
 ['meals:recipes','Tell the app what’s in your fridge and it finds recipes.','What can you cook tonight?',{p:'meals',m:{mealMode:'recipes'},sel:'text:Recipe generator',say:'Open <b>What can I cook?</b> and list what you have.'}],
 ['meals:grocery','Your grocery list builds itself from the meal plan.','Your grocery list is ready',{p:'meals',m:{mealMode:'grocery'},say:'Your list comes from the meal plan. Check things off as you shop.'}],
 ['progress','See your strength trend and personal records for every lift.','Check your strength trend',{p:'progress',sel:'text:Strength',say:'Pick a lift to see how you’re getting stronger.'}],
 ['library','Hundreds of exercises have GIFs showing exactly how to do them.','Browse exercise GIFs',{p:'library',say:'Tap any exercise to see how it’s done.'}],
 ['timer','There’s an interval timer for HIIT and rest periods.','Try the interval timer',{p:'timer',say:'Set work and rest times, then start.'}],
 ['body:sleep','Logging sleep shows how it affects your mood and workouts.','Log last night’s sleep',{p:'body',m:{bodyMode:'sleep'},sel:'#sf',say:'Put in bedtime and wake time, then save.'}],
 ['body:yoga','Short yoga routines help with soreness and stress.','A 5-minute yoga break?',{p:'body',m:{bodyMode:'yoga'},sel:'text:Yoga',say:'Pick a short routine, or tell me what’s sore.'}],
 ['body:back','If something hurts, log it and workouts go easier on it.','Something sore? Log it',{p:'body',m:{bodyMode:'back'},sel:'text:Something hurting',say:'Log what hurts and I’ll adjust your workouts.'}],
 ['body:care','Add your meds and the app reminds you to take them.','Set up med reminders',{p:'body',m:{bodyMode:'care'},sel:'text:Meds and supplements',say:'Add a med and pick when you take it.'}],
 ['mind:med','Even a 1-minute breathing break lowers stress.','Try a 1-minute breather',{p:'mind',m:{mindMode:'med'},sel:'text:Quick breathing',say:'Tap a quick breathing break. Just one minute!'}],
 ['mind:grat','Writing one good thing a day really does lift your mood.','One good thing today?',{p:'mind',m:{mindMode:'grat'},sel:'text:Gratitude',say:'Write one thing you’re thankful for.'}],
 ['mind:habits','Small daily habits grow plants in Sprig’s greenhouse.','Add a small habit',{p:'mind',m:{mindMode:'habits'},sel:'#hlf',say:'Type a habit and tap <b>Add</b>.'}],
 ['hub','Challenges earn special badges, like 10,000 steps for a week.','Start a challenge',{p:'hub',m:{hubMode:'chal'},sel:'text:Start a challenge',say:'Pick one and give it a go!'}],
 ['report','Your monthly report compares this month with the last.','See your monthly report',{p:'report',say:'Here’s your month at a glance.'}],
 ['garden','Your leaves can buy decorations for Sprig’s garden.','Decorate Sprig’s garden',{p:'garden',sel:'.gscroll',flag:'gsGarden',say:'Spend leaves in the shop below.'}],
 ['me','Sync keeps your phone and computer in step, encrypted.','Sync with your computer',{p:'me',art:'sync',sel:'text:Sync with your other devices',say:'Tap <b>Set up sync</b>.'}]];
const GTIPS=[['Drink a glass of water before each meal. Easy win!','Water before meals'],['Protein at breakfast keeps you full longer.','Protein at breakfast'],['A 10-minute walk after eating helps digestion and blood sugar.','Walk after a meal'],
 ['Same bedtime every night, even weekends, makes sleep easier.','Same bedtime tonight'],['Missed a day? Just pick up the next one. Streak shields have your back.','Small steps count'],['Stretch your hips and back after sitting a long time.','Stand up and stretch']];
function deweyTip(){const v=st.settings.pv||{},n=Math.floor(new Date(today()+'T12:00')/864e5),fresh=DTIPS.filter(t=>!v[t[0]]);
 if(fresh.length){const t=fresh[n%fresh.length];return{t:t[1],short:t[2],p:t[3]}}const g=GTIPS[n%GTIPS.length];return{t:g[0],short:g[1],p:null}}
function tipCardHTML(){if(st.settings.noTip||!st.settings.welcomed)return'';const T=deweyTip();if(st.settings.tipDone===today())return'';
 return`<div class="card wide tipcard"><img src="${buddyNight()&&DEWEY_ART?buddyArt('sleep'):T.p?teachImg(T.p):BUDDY_IMG}" alt="" class="tipimg"><div style="flex:1;min-width:0"><div class="lab">${esc(BUDDY)}’s tip of the day</div><p style="margin:2px 0 6px">${esc(T.t)}</p>
 <div class="row" style="gap:6px;flex-wrap:wrap">${T.p?`<button class="pri" data-act="tipgo">Show me</button>`:''}<button class="ghost" data-act="tipok">${T.p?'Later':'Thanks!'}</button></div></div></div>`}
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='tipgo'){const T=deweyTip();st.settings.tipDone=today();save();gsShow(T.p);return}
 if(a==='tipok'){st.settings.tipDone=today();save();render();return}
 if(a==='wgset'){const s=wgSuggest();const g=s[(+st.settings.wgPick||0)%s.length];st.settings.wgoal={...g,ws:wgNextWs()};st.settings.ciSeen=wgNextWs();save();try{sfx('sfx-sparkle',.6)}catch(x){}toast(`🎯 Goal set: ${g.t}`);render();return}
 if(a==='wgother'){st.settings.wgPick=(+st.settings.wgPick||0)+1;save();render();return}
 if(a==='wgskip'){st.settings.ciSeen=wgNextWs();save();render();return}
 if(a==='wgdrop'){delete st.settings.wgoal;save();render();return}});

/* ---------- "Explain this": tap anything and Dewey explains it ---------- */
const EXPL={start:'Starts today’s workout. You’ll check off each set, and rest timers run by themselves.',swap:'Swaps this exercise for a similar one that works the same muscles.',sspair:'Pairs this exercise with the next one as a superset: do them back to back, then rest.',
 addset:'Adds one more set to this exercise.',done:'Marks this set as done and starts the rest timer.',finish:'Ends the workout and saves it to your history. You earn XP for it.',
 voice:'Lets you say what you ate out loud. I turn it into foods with calories and protein.',voicefood:'Lets you say what you ate out loud. I turn it into foods with calories and protein.',scan:'Opens the camera to scan a barcode on packaged food.',
 mauto:'Fills every empty meal this week with recipes that fit your preferences.',mgroc:'Turns this week’s meal plan into a grocery list.',mfill:'Fills empty meals with recipes that fit your preferences.',
 ringgo:'A daily ring. It fills as you go. Tap it to log more.',walkgo:'Starts tracking a walk.',walkstop:'Stops the walk and saves it.',moodset:'Logs how you feel today. Over time it shows what lines up with your better days.',
 hab:'Checks off this habit for today. Each week you keep it, its plant grows in the greenhouse.',gjump:'Jumps to a part of the app.',homeedit:'Choose which cards show on Home and in what order.',
 sprigtap:'That’s Sprig! Tap for a cheer, hold for help.',recap:'Opens a short look back at your week.',garea:'Switches between Sprig’s garden and the areas you’ve opened.',gbuy2:'Buys this decoration with leaves. It grows right into the garden.',glook:'Changes how the garden looks: the season, a holiday, or the default look.',gspot:'Picks which decoration shows in this spot.',
 plates:'Shows which plates to put on each side of the bar.',natsteps:'Turns on step counting from your phone.',hcon:'Connects Health Connect so steps, sleep and weight come in by themselves.',synow:'Syncs with your other devices now.',bknow:'Makes a backup of all your data now.',
 theme:'Switches between light and dark.',txsize:'Makes all text bigger or smaller.',chkupd:'Checks for a new version of the app.',edsl:'Lets you change this night’s sleep times.',helpgo:'Takes you there, and I point at the thing to tap.',gsgo:'Takes you there and shows you what to tap.',
 gotab:'Opens this section.',rewz:'Runs the first-time setup again to update your goals.',sub:'Switches to this part of the section.'};
const NAVX={home:'Your day at a glance: rings, today’s plan, tips and Sprig.',train:'Training: today’s workout, your plan, exercises, history and progress.',eat:'Eating: your food log, meal plan, recipes and grocery list.',body:'Body: weight, sleep, yoga, pain, care and photos.',mind:'Mind: meditation, mood, gratitude, habits and journal.',hub:'Hub: stats, challenges, vitals, walks and your phone’s health data.',me:'Me: settings, Sprig’s garden, your monthly report and Help.'};
let EXON=false;
function explainStart(){EXON=true;document.body.classList.add('explaining');let b=document.getElementById('exbar');if(!b){b=document.createElement('div');b.id='exbar';b.setAttribute('role','status');document.body.appendChild(b)}
 b.innerHTML=`<img src="${BUDDY_IMG}" alt=""><span>Tap anything on the screen and I’ll explain it.</span><button data-ex="stop">Cancel</button>`;b.hidden=false}
function explainStop(){EXON=false;document.body.classList.remove('explaining');const b=document.getElementById('exbar');if(b)b.hidden=true}
function explainFor(el){const x=el.closest('[data-act]'),n=el.closest('nav.tabs a,nav.tabs button');
 if(n){const k=n.dataset.t||(n.getAttribute('href')||'').replace('#','');return[NAVX[k]||`The ${n.textContent.trim()} section.`,n]}
 if(x&&EXPL[x.dataset.act])return[EXPL[x.dataset.act],x];
 if(x&&/^(fab|qa)$/.test(x.id))return['Quick add: log weight, food, water and more in a couple of taps.',x];
 const inp=el.closest('input,select,textarea');if(inp){const l=inp.closest('label');const t=(l&&l.textContent.trim())||inp.getAttribute('aria-label')||inp.placeholder||'';return[t?`Type here: ${t.replace(/\s+/g,' ').slice(0,80)}.`:'Type here.',inp]}
 const card=el.closest('.card,details,.tabhero,form')||el;const h=card.querySelector&&card.querySelector('h1,h2,h3,summary,b');const name=(h&&h.textContent||el.textContent||'').trim().replace(/[▾›]/g,'').slice(0,60);
 const words=name.toLowerCase().split(/\W+/).filter(w=>w.length>3);let best=null,bs=0;HELP.forEach(([,L])=>L.forEach(e=>{const s=words.filter(w=>(e[0]+' '+e[1]).toLowerCase().includes(w)).length;if(s>bs){bs=s;best=e}}));
 if(best&&bs>0)return[`${esc(best[0])}. ${esc(best[1])}`,card];
 if(card.classList&&card.classList.contains('tabhero'))return['This is the picture for this section. Sprig changes what he’s doing in each one!',card];
 return[name?`This is “${esc(name)}”.`:'That’s just decoration. Try tapping a button or a card.',card]}
document.addEventListener('click',e=>{if(e.target.closest('[data-ex=stop]')){explainStop();return}if(!EXON)return;if(e.target.closest('#exbar,#gscoach'))return;e.preventDefault();e.stopPropagation();
 const[t,el]=explainFor(e.target);explainStop();gsCoach(t,el.closest('#view')?el:null,el.closest('#view')?teachImg({p:tab}):BUDDY_IMG);if(!el.closest('#view')){el.classList.add('gs-hl');setTimeout(()=>el.classList.remove('gs-hl'),3500)}},true);
document.addEventListener('click',e=>{const b=e.target.closest('#qa [data-sp=explain]');if(!b)return;sprigHelpClose();setTimeout(explainStart,150)});
{const _q=qaRender;qaRender=function(){_q.apply(this,arguments);if(qaMode!=='menu')return;const g=document.querySelector('#qabox .sph-grid');if(g&&!g.querySelector('[data-sp=explain]'))g.insertAdjacentHTML('beforeend','<button data-sp="explain" style="grid-column:1/-1">👆 Explain something on this screen</button>')}}

/* ---------- Sunday check-in and a goal for next week ---------- */
function wgNextWs(){const {ws}=recapWeek();const x=new Date(ws+'T12:00');x.setDate(x.getDate()+7);return iso(x)}
function wgSuggest(){const {ws,we}=recapWeek(),R=recapData(ws,we),L=[];const t=R.t;
 if(R.S.length<t)L.push({k:'workouts',n:t,t:`Do ${t} workout${t>1?'s':''}`});else L.push({k:'workouts',n:t+(t<5?1:0),t:`Do ${t+(t<5?1:0)} workouts`});
 if(R.sh==null||R.sh<7)L.push({k:'sleep',n:4,t:'Sleep 7+ hours on 4 nights'});
 if(R.walk<150)L.push({k:'walk',n:Math.min(150,Math.max(60,Math.round((R.walk+40)/10)*10)),t:`Walk ${Math.min(150,Math.max(60,Math.round((R.walk+40)/10)*10))} minutes`});
 if(R.fd<5)L.push({k:'food',n:5,t:'Log food on 5 days'});
 if(R.pt&&R.prot!=null&&R.prot<R.pt*.9)L.push({k:'protein',n:4,t:`Hit ${R.pt} g protein on 4 days`});
 if(!R.med)L.push({k:'breathe',n:2,t:'Take 2 breathing breaks'});
 L.push({k:'water',n:5,t:'Reach your water goal on 5 days'});return L}
function wgProgress(g){const ws=g.ws,x=new Date(ws+'T12:00');x.setDate(x.getDate()+6);const we=iso(x),inW=d=>d>=ws&&d<=we;
 switch(g.k){case'workouts':return sessions().filter(s=>inW(s.date)).length;case'sleep':return st.sleep.filter(s=>inW(s.d)&&s.h>=7).length;case'walk':return st.walks.filter(w=>inW(w.d)).reduce((a,w)=>a+(+w.m||0),0);
  case'food':return new Set(st.food.filter(f=>inW(f.d)).map(f=>f.d)).size;case'protein':{const D={};st.food.filter(f=>inW(f.d)).forEach(f=>D[f.d]=(D[f.d]||0)+(+f.p||0));return Object.values(D).filter(v=>v>=(+st.settings.protT||0)*.95).length}
  case'breathe':return(st.medit||[]).filter(m=>inW(m.d)).length;case'water':{const W=st.water||{},G=waterGoal();return Object.keys(W).filter(d=>inW(d)&&W[d]>=G).length}}return 0}
function checkinHTML(){if(!recapShow()||st.settings.ciSeen===wgNextWs())return'';const {ws,we}=recapWeek(),R=recapData(ws,we),MOODW=['','rough','low','okay','good','great'];
 const l1=`💪 ${R.S.length} workout${R.S.length===1?'':'s'}${R.walk?` and ${R.walk} minutes of walking`:''}${R.S.length>=R.t?'. Target hit!':'.'}`;
 const l2=R.sh!=null?`🌙 ${R.sh.toFixed(1)} hours of sleep a night${R.mood!=null?`, mood mostly ${MOODW[Math.round(R.mood)]}`:''}.`:R.mood!=null?`🙂 Mood mostly ${MOODW[Math.round(R.mood)]}.`:'🌙 No sleep logged. Try it this week!';
 const l3=R.fd?`🥗 Food logged on ${R.fd} day${R.fd===1?'':'s'}${R.prot!=null?`, ${R.prot} g protein a day`:''}.`:'🥗 No food logged yet. Even rough logging helps.';
 const S=wgSuggest(),g=S[(+st.settings.wgPick||0)%S.length];
 return`<div class="card wide cicard"><div class="ci-top"><img src="${DEWEY_ART?buddyArt(buddyNight()?'sleep':'read'):BUDDY_IMG}" alt="" class="tipimg"><div><div class="lab">${fmtD(ws)} – ${fmtD(we)}</div><h3 style="margin:2px 0 0">${esc(BUDDY)}’s weekly check-in</h3></div></div>
 <ul class="cilines"><li>${esc(l1)}</li><li>${esc(l2)}</li><li>${esc(l3)}</li></ul>
 <div class="cigoal"><span class="lab">A goal for next week</span><b>🎯 ${esc(g.t)}</b></div>
 <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><button class="pri" data-act="wgset">Make it my goal</button><button data-act="wgother">Another idea</button><button class="ghost" data-act="recap">Full week in review</button><button class="ghost" data-act="wgskip">Not now</button></div></div>`}
function goalCardHTML(){const g=st.settings.wgoal;if(!g)return'';const ws=g.ws,x=new Date(ws+'T12:00');x.setDate(x.getDate()+6);const we=iso(x);if(today()<ws)return'';
 if(today()>we){if(!g.closed){g.closed=1;const ok=wgProgress(g)>=g.n;if(ok){const G=GD();G.bonus=(+G.bonus||0)+30}save();setTimeout(()=>toast(ok?`🎯 Last week’s goal done! +30 🍃 leaves`:`Last week’s goal: ${wgProgress(g)}/${g.n}. A new week, a new try!`),700)}return''}
 const v=wgProgress(g),pct=Math.min(100,Math.round(v/g.n*100));if(v>=g.n&&!g.done){g.done=today();const G=GD();G.bonus=(+G.bonus||0)+30;g.closed=1;save();setTimeout(()=>{toast(`🎯 Weekly goal done! +30 🍃 leaves`);try{sfx('sfx-goal',.8)}catch(x){}},500)}
 return`<div class="card wide wgcard"><div class="ex-top"><div><div class="lab">This week’s goal</div><b>🎯 ${esc(g.t)}</b></div><span class="evn">${Math.min(v,g.n)}/${g.n}</span></div><div class="lbar" style="margin-top:8px"><i style="width:${pct}%"></i></div>${v>=g.n?'<p class="lab" style="margin:6px 0 0">Done! Nice work. 🎉</p>':''}</div>`}
// the check-in takes the place of the old recap card on Home; the full review is still one tap away
recapCardHTML=function(){return checkinHTML()+goalCardHTML()};

/* ---------- garden visits ---------- */
let gvT=0;
function gardenVisitAdd(){if(tab!=='garden'||typeof gArea==='undefined'||gArea!=='main')return;clearTimeout(gvT);gvT=setTimeout(()=>{const P=document.querySelector('#gscroll .gpanel[data-area=main]');if(!P||P.querySelector('.gbonus,.gdewey'))return;
 if(DEWEY_ART)P.insertAdjacentHTML('beforeend',`<img class="gdewey" src="${buddyArt(buddyNight()?'sleep':'read')}" alt="${esc(BUDDY)} ${buddyNight()?'asleep':'reading'}" style="left:23.33%;top:16.44%;width:8.33%">`);
 const S=st.settings;if(S.gLeafDay===today())return;let r=S.gLeafRoll;if(!r||r.d!==today()){r={d:today(),y:Math.random()<.6};S.gLeafRoll=r;save()}if(!r.y)return;
 const x=12+Math.random()*70,y=18+Math.random()*40;P.insertAdjacentHTML('beforeend',`<button class="gbonus" data-act="gleaf" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%" aria-label="A bonus leaf! Tap to catch it">🍃</button>`)},500)}
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=gleaf]');if(!b)return;const S=st.settings;if(S.gLeafDay===today())return;const n=3+Math.floor(Math.random()*6);S.gLeafDay=today();const G=GD();G.bonus=(+G.bonus||0)+n;save();
 b.classList.add('got');b.textContent='+'+n;try{sfx('sfx-sparkle',.6)}catch(x){}toast(`🍃 You caught a bonus leaf: +${n} leaves${DEWEY_ART?`. ${BUDDY} spotted it for you!`:''}`);setTimeout(()=>{b.remove();const L=document.querySelector('.gleaves');if(L)L.textContent='🍃 '+leaves().toLocaleString()},900)});
