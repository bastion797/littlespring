/* Littlespring · badges, rewards and celebrations.
   Every badge family has tiers (Bronze → Mythic). Earning one gives XP, a celebration and a sound.
   Old badge ids are kept so anything earned before still counts. */
const TIERS=['Bronze','Silver','Gold','Platinum','Diamond','Master','Legend','Mythic'];
const TCOL=['#C98A55','#A9B4BE','#E3B23C','#7FC4C9','#8FB8F0','#B58AE0','#E0708A','#F0A23C'];
const TXP=[25,50,75,100,150,200,300,400];
const BCATS=[['train','Training','💪'],['strength','Strength','🏋️'],['move','Movement','🚶'],['mind','Mind','🧘'],['sleep','Sleep','😴'],['food','Food','🥗'],['water','Water','💧'],['body','Body','⚖️'],['health','Habits & health','✅'],['chal','Challenges','🏆'],['special','Special','🌟']];
const fmtK=n=>n>=1e6?(n/1e6).toLocaleString(undefined,{maximumFractionDigits:1})+'M':n>=1e4?Math.round(n/1e3)+'k':n.toLocaleString();

function badgeStats(c){const S=c.S,day=d=>new Date(d+'T12:00').getDay(),lift=S.filter(s=>!(s.cardio&&s.cardio.kind==='Yoga'));
 const sets=S.reduce((a,s)=>a+s.ex.reduce((b,e)=>b+e.sets.filter(x=>x.done).length,0),0),mins=S.reduce((a,s)=>a+(+s.dur||0),0);
 const hr=s=>s.t?new Date(s.t).getHours():12;
 // active days (workout, yoga or walk) and the longest run of them
 const act=new Set([...S.map(s=>s.date),...st.walks.map(w=>w.d)]);const runOf=set=>{const L=[...set].sort();let best=0,run=0,prev=null;L.forEach(d=>{if(prev){const x=new Date(prev+'T12:00');x.setDate(x.getDate()+1);run=iso(x)===d?run+1:1}else run=1;prev=d;best=Math.max(best,run)});return best};
 const foodD=new Set(st.food.map(f=>f.d)),prot={};st.food.forEach(f=>{prot[f.d]=(prot[f.d]||0)+(+f.p||0)});const pt=+st.settings.protT;
 const W=st.water||{},wg=typeof waterGoal==='function'?waterGoal():8,steps=(st.hub&&st.hub.steps)||{},sg=+st.settings.stepGoal||7000;
 const med=(typeof medLog==='function'?medLog():st.medit||[]),habits=st.habits||{},ml=st.medLog||{};
 let habitN=0;Object.values(habits).forEach(o=>Object.values(o||{}).forEach(v=>{if(v===true||+v>0)habitN++}));
 let doses=0;Object.values(ml).forEach(o=>Object.values(o||{}).forEach(v=>{if(v)doses++}));
 // comeback: a workout after a 14+ day break
 const sd=[...new Set(S.map(s=>s.date))].sort();let comeback=0;for(let i=1;i<sd.length;i++)if((new Date(sd[i])-new Date(sd[i-1]))/864e5>=14)comeback++;
 // all-rounder days: moved, logged food, hit water and had a mindful moment
 const medD=new Set(med.map(m=>m.d)),allR=[...act].filter(d=>foodD.has(d)&&(+W[d]||0)>=wg&&(medD.has(d)||(st.grat||[]).some(g=>g.d===d))).length;
 return{n:lift.length,yoga:S.length-lift.length,sets,mins,longest:c.longest,actRun:runOf(act),early:S.filter(s=>hr(s)<8).length,late:S.filter(s=>hr(s)>=20).length,
  weekend:S.filter(s=>[0,6].includes(day(s.date))).length,routines:c.routines.size,prs:c.prs,ph:c.ph,
  walkMin:c.walkTot,walks:st.walks.length,stepDays:Object.values(steps).filter(v=>+v>=sg).length,maxSteps:Math.max(0,...Object.values(steps).map(Number)),totSteps:Object.values(steps).reduce((a,b)=>a+(+b||0),0),
  med:med.length,medMin:med.reduce((a,m)=>a+(+m.m||0),0),grat:(st.grat||[]).length,journal:(st.journal||[]).length,moods:(st.moods||[]).length,
  sleep:st.sleep.length,goodSleep:st.sleep.filter(x=>+x.h>=7).length,
  foodDays:foodD.size,foodRun:runOf(foodD),protDays:pt?Object.values(prot).filter(v=>v>=pt).length:0,finished:Object.keys(st.settings.dayDone||{}).length,
  recipes:(st.recipes||[]).length,planDays:Object.keys(st.mealPlan||{}).length,foods:new Set(st.food.map(f=>(f.nm||f.n||'').toLowerCase())).size,
  waterDays:Object.values(W).filter(n=>+n>=wg).length,glasses:Object.values(W).reduce((a,b)=>a+(+b||0),0),
  weighs:c.weighs,drop:c.drop,t1:c.t1,kg:c.kg,goalw:c.goalw,waist:(st.waist||[]).length,
  habitN,doses,vitals:(st.vitals||[]).length,checkups:(st.checkups||[]).filter(c=>c.last).length,bpWeeks:st.backProg?Math.max(0,(+st.backProg.wk||1)-1)+(st.backProg.done?1:0):0,symptoms:(st.symptoms||[]).length,
  chal:(st.challenges||[]).filter(x=>x.ok).length,allR,comeback,
  taps:+st.settings.sprigTaps||0,ny:S.some(s=>s.date.slice(5)==='01-01'),xmas:S.some(s=>s.date.slice(5)==='12-25'),back:S.some(s=>s.routine==='Back Care & Mobility'),level:c.level0}}

/* [family id, category, icon, title(s), description(n), stat key, thresholds, old ids] */
const BFAM=[
 ['wk','train','💪',['First workout','5 workouts','10 workouts','25 workouts','50 workouts','100 workouts','250 workouts','500 workouts'],n=>n===1?'Finish your first workout':`Finish ${n} workouts in total`,'n',[1,5,10,25,50,100,250,500],['first','w5','w10','w25','w50','w100']],
 ['ws','train','🔥',['2-week streak','4-week streak','8-week streak','12-week streak','26-week streak','52-week streak'],n=>`Hit your weekly workout target ${n} weeks in a row`,'longest',[2,4,8,12,26,52],['s2','s4','s8','s12']],
 ['ar','train','📅','Daily mover',n=>`Move ${n} days in a row (a workout, yoga or a walk each day)`,'actRun',[3,7,14,30,60,100]],
 ['sets','train','🔁','Set stacker',n=>`Finish ${n.toLocaleString()} sets in total`,'sets',[50,250,1000,2500,5000]],
 ['tmin','train','⏱️','Workout time',n=>`Spend ${n.toLocaleString()} minutes working out in total`,'mins',[60,300,1000,3000,10000]],
 ['early','train','🌅','Early bird',n=>n===1?'Start a workout before 8 AM':`Start ${n} workouts before 8 AM`,'early',[1,10,25]],
 ['late','train','🌙','Night owl',n=>n===1?'Start a workout after 8 PM':`Start ${n} workouts after 8 PM`,'late',[1,10,25]],
 ['wkend','train','🗓️','Weekend warrior',n=>`Finish ${n} workouts on a Saturday or Sunday`,'weekend',[5,25,50]],
 ['mix','train','🔀',['3 routines','5 routines','10 routines'],n=>`Try ${n} different routines`,'routines',[3,5,10],['mix']],
 ['yoga','train','🧘‍♀️','Yoga flow',n=>n===1?'Finish your first yoga flow':`Finish ${n} yoga flows in total`,'yoga',[1,5,10,25,50,100]],
 ['pr','strength','📈',['First personal best','10 personal bests','25 personal bests','50 personal bests','100 personal bests'],n=>n===1?'Lift more than your best on any exercise':`Beat your best on an exercise ${n} times`,'prs',[1,10,25,50,100],['pr1','pr10']],
 ['ph','strength','📶',['Phase 2','Phase 3'],n=>`Move up to Phase ${n}`,'ph',[2,3],['ph2','ph3']],
 ['walk','move','🚶',['5 hours walking','1,000 walking minutes','50 hours walking','10,000 walking minutes','25,000 walking minutes'],n=>`Walk ${n.toLocaleString()} minutes in total`,'walkMin',[300,1000,3000,10000,25000],['walk300','walk1000']],
 ['walks','move','🥾','Walks',n=>n===1?'Log your first walk':`Log ${n} walks in total`,'walks',[1,10,50,100,250]],
 ['sg','move','👣','Step goal days',n=>n===1?'Hit your daily step goal once':`Hit your daily step goal on ${n} days (they don’t need to be in a row)`,'stepDays',[1,7,30,100,365]],
 ['bigday','move','🏃','Big step day',n=>`Walk ${n.toLocaleString()} steps in a single day`,'maxSteps',[10000,15000,20000,30000]],
 ['steps','move','🌍',['100k lifetime steps','500k lifetime steps','1 million lifetime steps','5 million lifetime steps'],n=>`${n.toLocaleString()} steps added up across every day in the app (including days imported from Health Connect)`,'totSteps',[100000,500000,1000000,5000000]],
 ['med','mind','🧘',['First calm session','10 calm sessions','25 calm sessions','50 calm sessions','100 calm sessions','365 calm sessions'],n=>n===1?'Finish a meditation or breathing session':`Finish ${n} meditation or breathing sessions in total`,'med',[1,10,25,50,100,365],[null,'mind10']],
 ['mmin','mind','⏳','Meditation minutes',n=>`Meditate ${n.toLocaleString()} minutes in total`,'medMin',[60,300,1000,3000]],
 ['grat','mind','🙏','Gratitude notes',n=>n===1?'Write your first gratitude note':`Write ${n} gratitude notes in total`,'grat',[1,10,50,100,365]],
 ['jour','mind','📓','Journal entries',n=>n===1?'Write your first journal entry':`Write ${n} journal entries in total`,'journal',[1,10,50,100]],
 ['mood','mind','🙂','Mood check-ins',n=>`Log your mood ${n} times in total`,'moods',[7,30,100]],
 ['sl','sleep','😴',['7 nights logged','30 nights logged','100 nights logged','200 nights logged','365 nights logged'],n=>`Log your sleep on ${n} nights in total`,'sleep',[7,30,100,200,365],['sleep7']],
 ['gs','sleep','🌙','Well rested',n=>`Sleep 7 hours or more on ${n} nights (not necessarily in a row)`,'goodSleep',[3,14,50,100,250]],
 ['fd','food','🥗',['7 days of food logs','30 days of food logs','100 days of food logs','200 days of food logs','365 days of food logs'],n=>`Log food on ${n} different days in total`,'foodDays',[7,30,100,200,365],['food7']],
 ['fr','food','📝','Food log streak',n=>`Log food ${n} days in a row`,'foodRun',[3,7,30,100]],
 ['pt','food','🥚','Protein goal days',n=>n===1?'Hit your daily protein target once':`Hit your daily protein target on ${n} days`,'protDays',[1,7,30,100]],
 ['fin','food','🌛','Day finisher',n=>n===1?'Tap “Finish day” in the food log':`Tap “Finish day” in the food log on ${n} days`,'finished',[1,7,30,100]],
 ['rec','food','👩‍🍳','Home cook',n=>n===1?'Save your own recipe':`Save ${n} of your own recipes`,'recipes',[1,5,10,25]],
 ['plan','food','🥕',['7 days planned','30 days planned','100 days planned'],n=>`Plan meals for ${n} days in total`,'planDays',[7,30,100],['plan1']],
 ['var','food','🍽️','Food variety',n=>`Log ${n} different foods`,'foods',[25,100,250,500]],
 ['wd','water','💧',['7 water goal days','30 water goal days','100 water goal days','200 water goal days','365 water goal days'],n=>`Hit your daily water goal on ${n} days (not necessarily in a row)`,'waterDays',[7,30,100,200,365],['water7']],
 ['gl','water','🚰','Glasses of water',n=>`Log ${n.toLocaleString()} glasses of water in total`,'glasses',[50,250,1000,5000]],
 ['wi','body','⚖️',['First weigh-in','10 weigh-ins','50 weigh-ins','100 weigh-ins'],n=>n===1?'Log your first weigh-in':`Log ${n} weigh-ins in total`,'weighs',[1,10,50,100],[null,'weigh10']],
 ['wst','body','📏','Waist measurements',n=>n===1?'Log a waist measurement':`Log ${n} waist measurements`,'waist',[1,10,25]],
 ['hab','health','✅','Habit check-offs',n=>`Check off habits ${n.toLocaleString()} times in total`,'habitN',[10,100,500,1000,2500]],
 ['dose','health','💊','Doses taken',n=>`Mark ${n} medicine or supplement doses as taken`,'doses',[7,30,100,365]],
 ['vit','health','❤️','Vital signs',n=>n===1?'Log a vital sign (like heart rate or blood pressure)':`Log ${n} vital signs`,'vitals',[1,10,50,100]],
 ['chk','health','🩺','Checked up',n=>n===1?'Log a checkup':`Log ${n} checkups`,'checkups',[1,3,10]],
 ['bp','health','🦴','Back on track',n=>`Finish ${n} week${n>1?'s':''} of the back-care program`,'bpWeeks',[1,4,8]],
 ['sym','health','🔎','Symptom tracker',n=>`Log ${n} symptoms`,'symptoms',[5,25,100]],
 ['ch','chal','🏆','Challenges',n=>n===1?'Complete a challenge':`Complete ${n} challenges`,'chal',[1,3,5,10,25]],
 ['allr','special','🌈','All-rounder',n=>`${n} day${n>1?'s':''} where you moved, logged food, hit your water goal and took a mindful moment`,'allR',[1,7,30,100]],
 ['cb','special','🔁','Comeback',n=>n===1?'Come back to training after a 2-week break':`${n} comebacks`,'comeback',[1,3]],
 ['bud','special','💚',['Hi, Sprig!','Best buds','Inseparable'],n=>n===1?'Tap Sprig on the Home screen':`Tap Sprig ${n} times`,'taps',[1,25,100]],
 ['lv','special','🌱',['Level 5','Level 10','Level 20','Level 30','Level 50'],n=>`Reach level ${n} (earn XP from anything you log)`,'level',[5,10,20,30,50]],
];
const BSINGLE=[
 ['ev-winter','chal','❄️','Winter Sprout','Finish the winter event',()=>Object.keys((st.garden&&st.garden.ev)||{}).some(k=>k.startsWith('winter'))],
 ['ev-spring','chal','🌸','Spring Bloom','Finish the spring event',()=>Object.keys((st.garden&&st.garden.ev)||{}).some(k=>k.startsWith('spring'))],
 ['ev-summer','chal','☀️','Summer Sun','Finish the summer event',()=>Object.keys((st.garden&&st.garden.ev)||{}).some(k=>k.startsWith('summer'))],
 ['ev-autumn','chal','🍂','Autumn Harvest','Finish the autumn event',()=>Object.keys((st.garden&&st.garden.ev)||{}).some(k=>k.startsWith('autumn'))],
 ['ev-all','chal','🌈','All seasons','Finish all four seasonal events',()=>['winter','spring','summer','autumn'].every(s=>Object.keys((st.garden&&st.garden.ev)||{}).some(k=>k.startsWith(s)))],
 ['lose1','body','⬇️',x=>'Down '+x.t1+(x.kg?' kg':' lb'),'Weigh this much less than your first weigh-in',x=>x.drop>=x.t1],
 ['lose2','body','🎯',x=>'Down '+x.t1*2+(x.kg?' kg':' lb'),'Weigh this much less than your first weigh-in',x=>x.drop>=x.t1*2],
 ['lose3','body','🎯',x=>'Down '+x.t1*4+(x.kg?' kg':' lb'),'Weigh this much less than your first weigh-in',x=>x.drop>=x.t1*4],
 ['lose4','body','🏅',x=>'Down '+x.t1*8+(x.kg?' kg':' lb'),'Weigh this much less than your first weigh-in',x=>x.drop>=x.t1*8],
 ['goalw','body','🏔️','Goal reached','Reach your goal weight',x=>x.goalw],
 ['back','health','🧘','Back care','Do the Back Care & Mobility routine',x=>x.back],
 ['ny','special','🎆','Fresh start','Work out on New Year’s Day',x=>x.ny],
 ['xmas','special','🎄','Holiday hustle','Work out on December 25',x=>x.xmas],
];
const BIMG2={'ar':'ar','sets':'sets','tmin':'tmin','late':'late','wkend':'wkend','mix':'mix','pr':'pr','ph':'ph','bigday':'bigday','steps':'steps','grat':'grat','jour':'jour','mood':'mood','fin':'fin','rec':'rec','var':'var','wi':'wi','wst':'wst','hab':'hab','dose':'dose','vit':'vit','chk':'chk','bp':'bp','sym':'sym','allr':'allr','cb':'cb','bud':'bud','lv':'lv','ev-winter':'ev-winter','ev-spring':'ev-spring','ev-summer':'ev-summer','ev-autumn':'ev-autumn','ev-all':'ev-all','lose1':'lose1','ny':'ny','xmas':'xmas',wk:'10-workouts',ws:'streak',sl:'good-sleep',gs:'good-sleep',fd:'meal-planner',plan:'meal-planner',wd:'hydrated',gl:'hydrated',med:'mindful',mmin:'mindful',goalw:'goal-weight',lose2:'goal-weight',lose3:'goal-weight',lose4:'goal-weight',back:'mindful',ch:'ch-workouts',sg:'ch-steps',walks:'ch-steps',walk:'ch-steps',pt:'ch-protein',fr:'ch-foodlog',yoga:'ch-yoga',early:'ch-daylight'};

function allBadges(c){const x=badgeStats(c),out=[];
 BFAM.forEach(([fid,cat,ic,tt,desc,key,th,old])=>{const v=+x[key]||0;th.forEach((t,i)=>{const id=(old&&old[i])||fid+t;const title=Array.isArray(tt)?tt[i]:tt;
  out.push({id,fam:fid,cat,ic,t:title,tl:Array.isArray(tt)?'':TIERS[i],d:desc(t),ok:v>=t,v,goal:t,tier:i,xp:TXP[i]||400,img:fid==='wk'&&i===0?'first-workout':BIMG2[fid]})})});
 BSINGLE.forEach(([id,cat,ic,t,d,f])=>{const ok=!!f(x);out.push({id,fam:id,cat,ic,t:typeof t==='function'?t(x):t,d,ok,v:ok?1:0,goal:1,tier:id==='goalw'||id==='lose4'?3:1,xp:id==='goalw'?200:75,img:BIMG2[id]})});
 return out}

/* badge face: art if we have it, otherwise the icon in a tier-colored ring */
function badgeFace(b,sz){sz=sz||56;const col=TCOL[b.tier]||TCOL[0];
 if(b.img)return`<span class="bface" style="width:${sz}px;height:${sz}px;--tc:${col}"><img src="img/art/badge-${b.img}.webp" alt=""></span>`;
 return`<span class="bface" style="width:${sz}px;height:${sz}px;--tc:${col};font-size:${Math.round(sz*.46)}px"><span>${b.ic}</span></span>`}

/* ---------- Badges page ---------- */
let bCat='all';
function badgesPageHTML(p){const B=p.badges,got=B.filter(b=>b.ok).length;
 const near=B.filter(b=>!b.ok&&b.v>0&&b.goal>1).map(b=>({b,r:b.v/b.goal})).sort((a,z)=>z.r-a.r).slice(0,3);
 const recent=(st.settings.badgeLog||[]).slice(-6).reverse().map(e=>B.find(b=>b.id===e.id)).filter(Boolean);
 const L=B.filter(b=>bCat==='all'||b.cat===bCat).sort((a,z)=>(z.ok-a.ok)||(a.cat<z.cat?-1:a.cat>z.cat?1:0)||(a.fam<z.fam?-1:a.fam>z.fam?1:a.goal-z.goal));
 const card=b=>`<div class="badge2${b.ok?'':' lock'}" title="${esc(b.d)}">${badgeFace(b,54)}<b>${esc(b.t)}</b>${b.tl?`<i class="btier" style="color:light-dark(color-mix(in srgb,${TCOL[b.tier]} 50%,#000),${TCOL[b.tier]})">${b.tl}</i>`:''}<span>${esc(b.d)}</span>${b.ok&&typeof badgeDate==='function'&&badgeDate(b.id)?`<i class="bdate">Earned ${badgeDate(b.id)}</i>`:''}${b.ok?`<em>+${b.xp} XP</em>`:b.goal>1?`<div class="bprog"><i style="width:${Math.min(100,b.v/b.goal*100)}%"></i></div><em>${fmtK(Math.min(b.v,b.goal))} / ${fmtK(b.goal)}</em>`:''}</div>`;
 return`<h3 style="margin-top:16px">Badges · ${got} of ${B.length}</h3>
 <div class="lbar" style="margin:4px 0 12px"><i style="width:${Math.round(got/B.length*100)}%"></i></div>
 ${recent.length?`<div class="lab" style="margin-bottom:6px">Recently earned</div><div class="scrollx" style="gap:10px;margin-bottom:12px">${recent.map(b=>`<div style="text-align:center;min-width:84px">${badgeFace(b,52)}<div style="font-size:12px;font-weight:600;margin-top:4px">${esc(b.t)}</div></div>`).join('')}</div>`:''}
 ${near.length?`<div class="card" style="margin-bottom:12px"><b>Almost there</b>${near.map(({b,r})=>`<div class="row" style="gap:10px;margin-top:10px;flex-wrap:nowrap">${badgeFace(b,40)}<div style="flex:1;min-width:0"><div style="font-weight:600">${esc(b.t)}</div><div class="bprog"><i style="width:${Math.round(r*100)}%"></i></div><div class="lab" style="font-size:12px">${esc(b.d)} · ${fmtK(b.v)} / ${fmtK(b.goal)}</div></div></div>`).join('')}</div>`:''}
 <div class="scrollx" style="gap:6px;margin-bottom:10px"><button class="chip" data-act="bcat" data-c="all" aria-pressed="${bCat==='all'}">All</button>${BCATS.map(([k,l,i])=>{const n=B.filter(b=>b.cat===k),g=n.filter(b=>b.ok).length;return`<button class="chip" data-act="bcat" data-c="${k}" aria-pressed="${bCat===k}">${i} ${l} ${g}/${n.length}</button>`}).join('')}</div>
 <div class="bgrid2">${L.map(card).join('')}</div>`}
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=bcat]');if(!b)return;bCat=b.dataset.c;render()});

/* ---------- Rewards: celebrate new badges, level-ups and daily goals ---------- */
let rwT=0,rwQ=[],rwBusy=false;
function rewardCheck(){clearTimeout(rwT);rwT=setTimeout(rewardRun,700)}
function rewardRun(){try{const p=progress(),S=st.settings,earned=p.badges.filter(b=>b.ok).map(b=>b.id);
 if(!Array.isArray(S.badgesGot)){S.badgesGot=earned;S.badgeLog=earned.map(id=>({id,d:today()}));save0();if(earned.length>1)setTimeout(()=>toast(`🏅 Badges got an upgrade: you already have ${earned.length} of ${p.badges.length}. See them in Me.`),1500);return}   // first run: count what you already have, quietly
 const nb=p.badges.filter(b=>b.ok&&!S.badgesGot.includes(b.id));
 if(nb.length){S.badgesGot=S.badgesGot.concat(nb.map(b=>b.id));S.badgeLog=(S.badgeLog||[]).concat(nb.map(b=>({id:b.id,d:today()}))).slice(-200);save0();
  nb.sort((a,z)=>z.tier-a.tier).slice(0,3).forEach(b=>rwQ.push({k:'badge',b}));if(nb.length>3)rwQ.push({k:'more',n:nb.length-3})}
 // daily goals, once a day each
 const d=today(),G=S.goalHit&&S.goalHit.d===d?S.goalHit:(S.goalHit={d,k:[]}),hit=(k,msg)=>{if(G.k.includes(k))return;G.k.push(k);rwQ.push({k:'goal',msg});save0()};
 const W=(st.water||{})[d]||0;if(typeof waterGoal==='function'&&W>=waterGoal())hit('water','💧 Water goal reached');
 const pr=st.food.filter(f=>f.d===d).reduce((a,f)=>a+(+f.p||0),0);if(+S.protT&&pr>=+S.protT)hit('prot','🥚 Protein goal reached');
 const sp=+(((st.hub||{}).steps||{})[d]||0);if(sp>=(+S.stepGoal||7000))hit('steps','👣 Step goal reached');
 const HL=st.habitList||[],HD=(st.habits||{})[d]||{};if(HL.length>=2&&HL.every(h=>HD[h.id||h.k||h]))hit('habits','✅ All habits done today');
 rwNext()}catch(e){}}
function save0(){try{localStorage.setItem('wlog_v1',JSON.stringify(st))}catch(e){}}
function rwNext(){if(rwBusy||!rwQ.length)return;const r=rwQ.shift();
 if(r.k==='goal'){rwBusy=true;sfx('sfx-goal',.7);toast(r.msg+'!');setTimeout(()=>{rwBusy=false;rwNext()},1800);return}
 if(r.k==='more'){rwBusy=true;toast(`…and ${r.n} more badge${r.n>1?'s':''}. See them all in Me → Badges.`);setTimeout(()=>{rwBusy=false;rwNext()},2200);return}
 rwBusy=true;const b=r.b,o=document.createElement('div');o.className='bcel';o.setAttribute('role','dialog');o.setAttribute('aria-label','New badge: '+b.t);
 o.innerHTML=`<div class="bcel-in"><div class="confetti" aria-hidden="true">${'<i></i>'.repeat(18)}</div><div class="lab" style="color:inherit;opacity:.8">${TIERS[b.tier]&&b.goal>1?TIERS[b.tier]+' badge':'New badge'}</div>${badgeFace(b,112)}<h2 style="margin:12px 0 4px">${esc(b.t)}</h2><p style="margin:0 0 10px;opacity:.85">${esc(b.d)}</p><div class="bxp">+${b.xp} XP</div><div class="row" style="gap:8px;justify-content:center;margin-top:14px"><button class="pri" data-x="ok">Nice!</button><button class="ghost" data-x="all" style="color:inherit">See badges</button><button class="ghost" data-sharecard="badge" data-id="${esc(b.id)}" style="color:inherit">Share</button></div></div>`;
 document.body.appendChild(o);requestAnimationFrame(()=>o.classList.add('on'));sfx('sfx-badge',.8);try{navigator.vibrate&&navigator.vibrate([40,60,40])}catch(e){}
 const close=go2=>{if(!o.parentNode)return;o.classList.remove('on');setTimeout(()=>{o.remove();rwBusy=false;if(go2){meOpen='badges';go('me')}rwNext()},250)};
 o.addEventListener('click',e=>{const x=e.target.closest('[data-x]');if(x)close(x.dataset.x==='all');else if(e.target===o)close()});setTimeout(()=>close(),6000)}
