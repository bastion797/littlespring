/* Littlespring · Dewey's coaching. The first time you open a tab, Dewey pops into the middle of the screen and asks
   if you'd like his help there: personal trainer (Train), nutritionist (Eat), meditation and yoga teacher (Mind),
   self-care guide (Body › Self-care) and statistician (Hub). Say no and he stays out of the way; turn any of them
   on or off later by tapping Dewey in the corner. When one is on, a small card at the top of that page guides you. */

// key: [role, picture, what Dewey asks]
const COACH={train:['Personal trainer','coach-trainer','Want me to be your personal trainer? I’ll start you with a few simple moves a day and build up as you get stronger.'],
 eat:['Nutritionist','coach-nutrition','Want help with food? I’ll ask a few quick questions about how you eat and any allergies, then guide you from there.'],
 mind:['Meditation and yoga teacher','coach-yogi','Want me as your meditation and yoga teacher? I’ll suggest one short, calm practice each day.'],
 self:['Self-care guide','coach-selfcare','Want help building a self-care routine? Eyes, teeth, skin and hair: small things that add up.'],
 hub:['Statistician','coach-stats','Want me to explain your numbers? I’ll point out one thing each day, or walk you through your stats.']};
const coachSt=()=>{const S=st.settings;if(!S.coach||typeof S.coach!=='object')S.coach={};return S.coach};
function coachKey(){if(typeof tab==='undefined')return null;if(tab==='body'&&bodyMode==='self')return'self';const g=groupOf(tab);return['train','eat','mind','hub'].includes(g)?g:null}
const coachImg=k=>`img/art/${COACH[k][1]}.webp`;
const tC=x=>typeof t==='function'?t(x):x;
const dayN=()=>Math.floor(new Date(today()+'T12:00')/864e5);

/* ---------- asking ---------- */
const coachAsked=new Set();
function coachBusy(){return!st.settings.welcomed||(typeof tourL!=='undefined'&&tourL)||['tourask','intsheet','lvsheet','coachask','lsnsheet','fbsheet','sossheet','pksheet'].some(id=>{const o=document.getElementById(id);return o&&!o.hidden})||(typeof draft!=='undefined'&&draft)||document.body.classList.contains('qaopen')}
function coachMaybeAsk(){const k=coachKey();if(!k||coachSt()[k]||coachAsked.has(k)||coachBusy())return;coachAsked.add(k);setTimeout(()=>{if(coachKey()===k&&!coachSt()[k]&&!coachBusy())coachAsk(k)},700)}
function coachAsk(k){let o=document.getElementById('coachask');if(!o){o=document.createElement('div');o.id='coachask';o.className='tourask';o.setAttribute('role','dialog');document.body.appendChild(o)}
 o.setAttribute('aria-label','Dewey: '+COACH[k][0]);o.dataset.k=k;o.hidden=false;
 o.innerHTML=`<img src="img/art/coach-zoom.webp" alt="Dewey" class="coachzoom"><div class="tourcard" style="text-align:center"><div class="lab">Dewey · ${esc(COACH[k][0])}</div><p style="margin:6px 0 12px;font-size:1.08em;font-weight:600">${COACH[k][2]}</p>
 <button class="pri wide" data-coach="yes">Yes, help me</button><button class="ghost wide" data-coach="no" style="margin-top:6px">No thanks</button><p class="lab" style="margin:8px 0 0">You can change this any time: tap me in the corner.</p></div>`;
 o.querySelector('[data-coach=yes]').focus()}
document.addEventListener('click',e=>{const b=e.target.closest('#coachask [data-coach]');if(!b)return;const o=document.getElementById('coachask'),k=o.dataset.k;o.hidden=true;
 coachSt()[k]=b.dataset.coach==='yes'?'on':'off';save();render();if(coachSt()[k]==='on'){setTimeout(()=>{const c=document.getElementById('coachcard');c&&c.scrollIntoView({block:'center',behavior:'smooth'})},200)}});

/* ---------- the coach card ---------- */
function coachCardHTML(k){const C=coachBody[k]();if(!C)return'';
 return`<div class="card coachcard" id="coachcard" data-k="${k}"><div class="row" style="gap:10px;flex-wrap:nowrap;align-items:flex-start"><img src="${coachImg(k)}" alt="" class="coachimg"><div style="flex:1;min-width:0"><div class="lab">Dewey · ${esc(COACH[k][0])}</div><p style="margin:2px 0 0">${C.say}</p></div><button class="ghost" data-coach="off" aria-label="Turn off Dewey’s ${esc(COACH[k][0].toLowerCase())} help" style="min-width:36px;padding:0">✕</button></div>
 ${C.html||''}${C.acts&&C.acts.length?`<div class="row" style="gap:6px;margin-top:10px;flex-wrap:wrap">${(()=>{const bk=A=>/back$/.test(A[1]),A=[...C.acts.filter(bk),...C.acts.filter(x=>!bk(x))],p=A.findIndex(x=>!bk(x));return A.map(([l,a,x],i)=>`<button class="${i===p?'pri':''}" data-coach="${a}" ${x?`data-x="${esc(x)}"`:''}>${l}</button>`).join('')})()}</div>`:''}</div>`}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{const k=coachKey(),w=document.querySelector('#view .wrap');
 if(k&&w&&coachSt()[k]==='on'&&!w.querySelector('#coachcard')&&!(typeof draft!=='undefined'&&draft)){const h=coachCardHTML(k);if(h){const at=w.querySelector('.famrow')||w.querySelector('h1');at?at.insertAdjacentHTML('afterend',h):w.insertAdjacentHTML('afterbegin',h)}}
 coachMaybeAsk()}catch(e){console.warn(e)}return r}}

/* ---------- trainer ---------- */
const TRTIPS=['Warm up with a few minutes of easy movement before anything harder.','Move slowly and with control. If you have to swing or rush, go a little easier.','Sore a day or two after something new is normal. Sharp pain or joint pain means stop and rest.','Use the talk test: during brisk moves you should be able to talk, but not sing.','Every bit counts. Even five minutes is better than none.','When your moves feel easy for a week or two, try the next level.','Rest days help your muscles get stronger. Easy walking still counts on them.','Breathe out on the hard part of each move, and don’t hold your breath.'];
/* ---------- nutritionist ---------- */
const NGOALS=[['lose','Lose some weight'],['keep','Keep my weight steady'],['gain','Build muscle'],['better','Just eat better']];
const NALL=[['peanut','Peanuts',['peanut']],['treenut','Tree nuts',['almond','walnut','cashew','pecan','pistachio','hazelnut','macadamia']],['milk','Milk',['milk','cheese','yogurt','butter','cream']],['egg','Eggs',['egg']],['wheat','Wheat or gluten',['wheat','flour','bread','pasta']],['soy','Soy',['soy','tofu','edamame']],['fish','Fish',['salmon','tuna','cod','tilapia','fish']],['shellfish','Shellfish',['shrimp','crab','lobster','clam','mussel','scallop']],['sesame','Sesame',['sesame','tahini']]];
const NTIPS={lose:['Fill half your plate with vegetables or fruit. They add volume for few calories.','Include some protein at every meal. It helps you feel full longer.','Eat slowly and put your fork down between bites. Fullness takes a while to arrive.','Watch your 7-day average weight, not single days.'],
 keep:['Keep doing what works: regular meals, and a quick weekly look at your trend.','Plan a few meals ahead so busy days don’t decide for you.','Water first when you’re snacky. Thirst and hunger can feel alike.'],
 gain:['Spread protein across your meals instead of saving it for dinner.','Pair your eating with strength moves. Muscle grows from both.','A snack with protein after a workout is an easy win.'],
 better:['Add one extra vegetable to one meal today.','Swap one sugary drink for water or sparkling water.','Choose whole grains, like oats or brown rice, for one meal.','Cook one simple meal at home this week.']};
let nutStep=0,nutDraft=null;
function nutData(){const S=st.settings;if(!S.nut||typeof S.nut!=='object')S.nut={};return S.nut}
// several goals can be chosen; they combine (losing weight while building muscle = a gentler cut with more protein)
const nGoals=N=>Array.isArray(N.goals)?N.goals:N.goal?[N.goal]:[];
function nKcal(G){const h=k=>G.includes(k);if(h('lose'))return h('gain')?-300:-500;if(h('keep'))return 0;if(h('gain'))return 250;return null}
function nutSave(){const N=nutData(),S=st.settings,D=nutDraft;Object.assign(N,{goals:D.goals.slice(),diet:D.diet,allergies:D.all,other:D.other,skip:(D.skip||[]).slice(),done:today()});delete N.goal;
 if(D.diet!=null)S.diet=D.diet;const kc=nKcal(D.goals);if(kc!=null){S.prof=S.prof||{};S.prof.goal=kc}
 const F=fprefs(),terms=NALL.filter(a=>D.all.includes(a[0])).flatMap(a=>a[2]).concat((D.other||'').split(',').map(x=>x.trim().toLowerCase()).filter(Boolean));
 terms.forEach(t=>{const e=F.find(f=>dlTerm(f.n)===dlTerm(t));e?e.l='none':F.push({n:t,l:'none'})});if(typeof foodHits!=='undefined')foodHits.v++;
 nutDraft=null;nutStep=0;save();render();toast('Saved. Your meal plan follows these now')}
/* ---------- mind teacher ---------- */
const MPRACT=[['One minute of slow breathing','Breathe in for 4, out for 6. Longer out-breaths tend to feel calming.','mind','med'],
 ['A 5-minute meditation','Sit comfortably and follow your breath. When your mind wanders, gently come back. That’s the practice.','mind','med'],
 ['A short yoga flow','Gentle stretches with your breath. Go only as far as feels good.','body','yoga'],
 ['A body scan before bed','Lie down and move your attention slowly from your feet to your head, just noticing.','mind','med'],
 ['Three good things','Write down three things that went well today, big or small.','mind','grat'],
 ['A mindful walk','Walk for a few minutes and notice five things you see, four you hear and three you feel.','hub','over']];
/* ---------- statistician ---------- */
function statFact(){const F=[];const W=wts(),d=today(),ago=n=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()-n);return iso(x)};
 const a=W.filter(x=>x.d>ago(7)),b=W.filter(x=>x.d<=ago(7)&&x.d>ago(14)),avg=L=>L.reduce((s,x)=>s+ +x.w,0)/L.length,u=st.settings.unit==='kg'?'kg':'lb';
 if(a.length>=2&&b.length>=2){const ch=avg(a)-avg(b),A=avg(a).toFixed(1),C=Math.abs(ch).toFixed(1);
  F.push(Math.abs(ch)<0.1?`Your average weight this week is ${A} ${u}, about the same as last week. Averages smooth out water and salt, so they tell the real story.`:`Your average weight this week is ${A} ${u}, ${C} ${u} ${ch<0?'below':'above'} last week. Averages smooth out water and salt, so they tell the real story.`)}
 const S=st.sleep.filter(x=>x.d>ago(7)&&+x.h>0);if(S.length>=3){const h=S.reduce((s,x)=>s+ +x.h,0)/S.length;F.push(`You averaged ${h.toFixed(1)} hours of sleep over ${S.length} nights this week. Experts suggest 7 or more for adults.`)}
 const wk=wkDays(),m=wk.filter(x=>typeof movedOn==='function'&&movedOn(x)).length;if(m)F.push(m>1?`You moved on ${m} days so far this week. Consistency matters more than any single workout.`:'You moved on 1 day so far this week. Consistency matters more than any single workout.');
 const fd=wk.filter(x=>st.food.some(f=>f.d===x)).length;if(fd)F.push(fd>1?`You logged food on ${fd} days this week. More logged days make your calorie trend more reliable.`:'You logged food on 1 day this week. More logged days make your calorie trend more reliable.');
 return tC(F.length?F[dayN()%F.length]:'Log a few days of weight, sleep or food and I’ll start pointing out what I notice.')}
const STATWALK=[['hub',{p:'hub',m:{hubMode:'stats'},sel:'text:This week'},'Start here: your week at a glance, compared with the week before.',{dewey:1,img:'img/art/coach-stats.webp'}],
 ['hub',{p:'hub',m:{hubMode:'stats'},sel:'text:Key insights'},'Key insights are patterns I found, like what lines up with better sleep or mood. They’re clues, not proof.',{dewey:1,img:'img/art/coach-stats.webp'}],
 ['hub',{p:'hub',m:{hubMode:'stats'},sel:'text:Suggestions'},'Suggestions turn those patterns into one small thing to try.',{dewey:1,img:'img/art/coach-stats.webp'}],
 ['hub',{p:'hub',m:{hubMode:'stats'},sel:'text:Breakdowns'},'Breakdowns let you dig into movement, food, body, mind and habits. Tap any one to open it.',{dewey:1,img:'img/art/coach-stats.webp'}],
 ['hub',{p:'hub',m:{hubMode:'over'},sel:'.recapcard'},'And every week, your week in review sums it all up in one place.',{dewey:1,img:'img/art/coach-stats.webp'}]];

const coachBody={
 train(){const S=st.settings;
  if(!simpleOn())return{say:'You’re on the full routines. If it ever feels like too much, the Simple plan is a few easy moves a day and one bigger day a week.',acts:[['Try the Simple plan','simple']]};
  if(!fitLv())return{say:'First, let’s find your level. I suggested one from your profile, but you know your body best.'};
  if(levelUpReady())return{say:'You’ve been so consistent! When you’re ready, try the next level up below.'};
  return{say:(movesLog()[today()]?tC('Nice work today.')+' ':'')+tC(TRTIPS[dayN()%TRTIPS.length]),acts:[['Change my level','level']]}},
 eat(){const N=nutData();
  if(!N.done||nutDraft){nutDraft=nutDraft||{goals:nGoals(N).slice(),diet:N.diet!=null?N.diet:(st.settings.diet||''),all:N.allergies||[],other:N.other||'',skip:(N.skip||[]).slice()};const D=nutDraft;
   if(nutStep===0)return{say:'Let’s start simple. What are your food goals right now? Pick as many as you like.',html:`<div class="chips" style="margin-top:8px">${NGOALS.map(([k,l])=>`<button class="chip" data-coach="ngoal" data-x="${k}" aria-pressed="${D.goals.includes(k)}">${l}</button>`).join('')}</div>${D.goals.includes('lose')&&D.goals.includes('gain')?'<p class="lab" style="margin:6px 0 0">Losing weight and building muscle work well together: a smaller calorie cut, plenty of protein and strength moves.</p>':''}`,acts:D.goals.length?[['Next ›','nnext']]:[]};
   if(nutStep===1)return{say:'Do you follow a way of eating?',html:`<div class="chips" style="margin-top:8px">${DIETS.map(([k,l])=>`<button class="chip" data-coach="ndiet" data-x="${k}" aria-pressed="${D.diet===k}">${l}</button>`).join('')}</div>`,acts:[['‹ Back','nback']]};
   if(nutStep===2)return{say:'Any proteins you’d rather skip? I’ll leave them out of your meal plan.',html:`<div class="chips" style="margin-top:8px">${PROT.map(([k,l])=>`<button class="chip" data-coach="npro" data-x="${k}" aria-pressed="${(D.skip||[]).includes(k)}">${l}</button>`).join('')}</div>`,acts:[['‹ Back','nback'],[(D.skip||[]).length?'Next ›':'None, next ›','nnext2']]};
   return{say:'Any food allergies, or foods you never eat? I’ll keep them out of your meal plan.',html:`<div class="chips" style="margin-top:8px">${NALL.map(([k,l])=>`<button class="chip" data-coach="nall" data-x="${k}" aria-pressed="${D.all.includes(k)}">${l}</button>`).join('')}</div><input id="nother" placeholder="Anything else? e.g. mushrooms, coconut" value="${esc(D.other)}" aria-label="Other foods to avoid" style="margin-top:8px;width:100%"><p class="lab" style="margin:6px 0 0">Always check labels yourself: recipes and products can change, and I can miss an ingredient.</p>`,acts:[['Save','nsave'],['‹ Back','nback']]}}
  const G=nGoals(N).length?nGoals(N):['better'],TP=[...(G.includes('lose')&&G.includes('gain')?['Losing fat while building muscle: keep protein high at every meal and do strength moves 2 or 3 times a week.']:[]),...G.flatMap(g=>NTIPS[g]||[])],al=(N.allergies||[]).map(k=>(NALL.find(a=>a[0]===k)||[,k])[1]);
  return{say:tC(TP[dayN()%TP.length])+(al.length?' '+tC('I’m keeping {x} out of your meal plan.').replace('{x}',al.map(x=>tC(x).toLowerCase()).join(', ')):''),acts:[['Plan my week','go','meals:plan'],['Log a meal','go','food'],['Change my answers','nredo']]}},
 mind(){const P=MPRACT[dayN()%MPRACT.length],done=(st.medit||[]).some(m=>m.d===today());
  return{say:`${done?tC('You practiced today. Lovely.')+' ':''}${tC('Today’s practice:')} <b>${tC(P[0])}</b>. ${tC(P[1])}`,acts:[['Start',`go`,P[2]+':'+P[3]]]}},
 self(){const M=scMine(),[a,n]=scProgress();
  if(!M.length)return{say:'Start with a few basics: brushing twice a day, cleaning between your teeth, sunscreen and screen breaks for your eyes. Tap the starter routine below.'};
  const all=scAll().filter(r=>!scData().on.includes(r[0])&&r[1]!=='Your own'),nx=all[dayN()%Math.max(1,all.length)];
  return{say:a===n?tC('Everything done for today. Your future self says thanks!'):tC(`${n-a} left today.`)+(nx?' '+tC('When you’re ready, you could add “{x}”.').replace('{x}',esc(tC(nx[2]).toLowerCase())):'')}},
 hub(){return{say:statFact(),acts:[['Walk me through my stats','walk']]}}};

document.addEventListener('click',e=>{const b=e.target.closest('#coachcard [data-coach]');if(!b)return;const k=document.getElementById('coachcard').dataset.k,a=b.dataset.coach,x=b.dataset.x;
 if(a==='off'){coachSt()[k]='off';save();render();toast('Dewey will stay quiet here. Tap him in the corner to turn this back on');return}
 if(a==='simple'){st.settings.trainMode='simple';save();go('workout');scrollTo(0,0);return}
 if(a==='level'){lvOpen=true;lvShow();return}
 if(a==='ngoal'){const G=nutDraft.goals,i=G.indexOf(x);if(i>=0)G.splice(i,1);else{G.push(x);const no={lose:'keep',keep:'lose'}[x];if(no&&G.includes(no))G.splice(G.indexOf(no),1)}render();return}
 if(a==='nnext'){nutStep=1;render();return}if(a==='nnext2'){nutStep=3;render();return}
 if(a==='npro'){const L=nutDraft.skip||(nutDraft.skip=[]),i=L.indexOf(x);i<0?L.push(x):L.splice(i,1);render();return}if(a==='ndiet'){nutDraft.diet=x;nutStep=2;render();return}
 if(a==='nall'){const A=nutDraft.all,i=A.indexOf(x);i<0?A.push(x):A.splice(i,1);nutDraft.other=($('#nother')||{}).value||nutDraft.other;render();return}
 if(a==='nback'){nutStep=Math.max(0,nutStep-1);render();return}
 if(a==='nsave'){nutDraft.other=($('#nother')||{}).value||'';nutSave();return}
 if(a==='nredo'){nutDraft={goals:nGoals(nutData()).slice(),diet:nutData().diet||'',all:(nutData().allergies||[]).slice(),other:nutData().other||'',skip:(nutData().skip||[]).slice()};nutStep=0;render();return}
 if(a==='walk'){tourStart(null,STATWALK.slice());return}
 if(a==='go'){const [p,m]=x.split(':');if(p==='meals')mealMode=m||'plan';if(p==='mind')mindMode=m||'med';if(p==='body')bodyMode=m||'weight';if(p==='hub')hubMode=m||'over';go(p);scrollTo(0,0)}});

/* ---------- Dewey's menu: turn any coach on or off ---------- */
{const _q=qaRender;qaRender=function(){const r=_q.apply(this,arguments);try{if(qaMode==='menu'){const box=document.getElementById('qabox');if(box&&!document.getElementById('qacoach')){const C=coachSt();
 box.insertAdjacentHTML('beforeend',`<div id="qacoach" style="margin-top:12px"><div class="lab" style="margin-bottom:6px">Dewey’s help on each page</div><div class="chips">${Object.entries(COACH).map(([k,c])=>`<button class="chip" data-qc="${k}" aria-pressed="${C[k]==='on'}">${C[k]==='on'?'✓ ':''}${c[0]}</button>`).join('')}</div></div>`)}}}catch(e){}return r}}
document.addEventListener('click',e=>{const b=e.target.closest('#qacoach [data-qc]');if(!b)return;const k=b.dataset.qc,C=coachSt();C[k]=C[k]==='on'?'off':'on';save();qaClose();
 if(C[k]==='on'){({train:()=>go('workout'),eat:()=>go('food'),mind:()=>{mindMode='med';go('mind')},self:()=>{bodyMode='self';go('body')},hub:()=>{hubMode='over';go('hub')}})[k]();scrollTo(0,0)}else render();
 toast(C[k]==='on'?`Dewey is your ${COACH[k][0].toLowerCase()} now`:`${COACH[k][0]} help is off`)});
