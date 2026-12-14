/* Littlespring · Dewey walks you through it (12.94). When a coach's button takes you somewhere (Log a meal, Plan my
   week, today's practice, the Simple plan), Dewey goes to that tab, lights up each part in turn, centers it, and puts
   text boxes in the top third so the keyboard has room. And the personal trainer now talks it through with you: your
   goal, time, equipment and any sore spots, then picks the routine that fits best, so changing your routine is just a
   chat with him. */
const DWF={dewey:1,img:'img/art/coach-nutrition.webp'},DWTR={dewey:1,img:'img/art/coach-trainer.webp'},DWMI={dewey:1,img:'img/art/coach-yogi.webp'};
const COACHWALK={
 food:[['eat',{p:'food',sel:'[data-act=fmeal][aria-pressed=true]'},'First, pick the meal you’re adding to. I guessed from the time of day.',DWF],
  ['eat',{p:'food',sel:'[data-act=voicefood]'},'The quickest way: tap <b>Say what you ate</b> and just talk, like “two eggs and toast”. I’ll find the foods.',DWF],
  ['eat',{p:'food',sel:'#fdq'},'Or type here to search. Results show as you type, and you can change the amount before adding.',{...DWF,kb:1}],
  ['eat',{p:'food',sel:'#outdet'},'Ate at a restaurant? Open <b>Eating out</b> to find the dish.',DWF],
  ['eat',{p:'food',sel:'text:Scan a barcode or enter your own'},'Something packaged? Scan its barcode here, or type the numbers in yourself.',DWF]],
 'meals:plan':[['eat',{p:'meals',m:{mealMode:'plan'},sel:'text:⚙️ Plan settings'},'These settings decide how I plan: what to aim for (calories, protein, budget), which meals, and how often you cook.',DWF],
  ['eat',{p:'meals',m:{mealMode:'plan'},sel:'[data-act=mauto]'},'Tap <b>Fill empty meals</b> and I’ll plan the rest of your week around your goals and allergies.',DWF],
  ['eat',{p:'meals',m:{mealMode:'plan'},sel:'#mealc'},'Each day shows its meals. Tap one for the recipe, ↻ to swap it, and ✓ once you’ve eaten it.',DWF],
  ['eat',{p:'meals',m:{mealMode:'plan'},sel:'[data-act=mgroc]'},'When you’re happy with the week, <b>Make grocery list</b> turns it into a shopping list.',DWF]],
 'mind:med':[['mind',{p:'mind',m:{mindMode:'med'},sel:'[data-act=mgo]'},'Pick how long you’d like, then tap <b>Begin</b>. I’ll guide your breathing the whole way.',DWMI]],
 'body:yoga':[['body',{p:'body',m:{bodyMode:'yoga'},sel:'[data-act=ygo]'},'Pick a flow and tap <b>Start</b>. Each pose shows how to do it. Only go as far as feels good.',DWMI]],
 'mind:grat':[['mind',{p:'mind',m:{mindMode:'grat'},sel:'#gr0'},'Write your first good thing here. Small things count, like a warm coffee or a kind message.',{...DWMI,kb:1}]],
 'hub:over':[['hub',{p:'hub',m:{hubMode:'over'},sel:'text:Track a walk'},'Log your walk here. Even a few minutes counts.',DWMI]],
 simple:[['train',{p:'workout',sel:'#simplecard'},'This is your Simple plan: a few easy moves each day, and one bigger day a week.',DWTR],
  ['train',{p:'workout',sel:'#simplecard,[data-act=start]'},'Tap a move to see how it’s done, then check it off. That’s it for today.',DWTR]],
 self:[['self',{p:'body',m:{bodyMode:'self'},sel:'#sctoday'},'This is today’s self-care list. Tap each one as you do it, morning or evening.',DWMI],
  ['self',{p:'body',m:{bodyMode:'self'},sel:'text:Choose your routines'},'Open <b>Choose your routines</b> to add more, like skin care, stretching or screen breaks.',DWMI],
  ['self',{p:'body',m:{bodyMode:'self'},sel:'#scname'},'Something that isn’t listed? Type your own here and pick when you do it.',{...DWMI,kb:1}],
  ['self',{p:'body',m:{bodyMode:'self'},sel:'text:Where these tips come from'},'Every tip comes from a health group like the ADA or AAD. You can read the sources here.',DWMI]],
 routine:[['train',{p:'workout',sel:'[data-act=start]'},'Here’s your new routine. Tap <b>Start workout</b> when you’re ready and I’ll guide every set.',DWTR],
  ['train',{p:'plan'},'You can change any exercise, the sets or the weights here in <b>Plan</b> whenever you like.',DWTR]]};
function coachGo(x){const L=COACHWALK[x];if(L&&typeof tourStart==='function'){tourStart(null,L.map(s=>s.slice()));return true}return false}

/* ---------- the trainer's chat ---------- */
const TRQ=[['goal','What would you like most from your workouts?',[['strength','Get stronger'],['tone','Lose fat and tone up'],['fit','More energy and fitness'],['back','Ease back or joint pain'],['habit','Just build the habit']]],
 ['time','How long can a workout be?',[[10,'10 minutes'],[15,'15 minutes'],[20,'20 minutes'],[30,'30 minutes'],[45,'45 minutes']]],
 ['eq','What do you have to work with?',[['none','No equipment'],['db','Dumbbells and a bench'],['gym','A gym with machines']]],
 ['sore','Anything that gets sore? Pick any, or none.',[['back','Lower back'],['knees','Knees'],['shoulders','Shoulders'],['none','Nothing']]],
 ['days','How many workouts a week sounds doable?',[[1,'1'],[2,'2'],[3,'3'],[4,'4'],[5,'5']]]];
let trDraft=null,trStep=0,trPick=null;
const TRGOAL={strength:['Full body','Split'],tone:['Full body','Short on time'],fit:['Short on time','Core'],back:['Back-friendly','Core'],habit:['Short on time','Core']};
function trNeeds(r){const s=new Set();(r.ex||[]).forEach(n=>{const e=typeof LBY!=='undefined'&&LBY[n];if(e)eqNeeds(e).forEach(x=>s.add(x))});return s}
function trScore(r,D){const has=D.eq==='none'?[]:D.eq==='db'?['dumbbells','bench']:['dumbbells','bench','machines'];
 if([...trNeeds(r)].some(x=>!has.includes(x)))return -1;if(r.g==='Work gym'&&D.eq!=='gym')return -1;
 let s=0;const G=TRGOAL[D.goal]||[];if(G[0]===r.g)s+=6;else if(G.includes(r.g))s+=3;
 const t=+D.time||30;s+=r.mins<=t?4-Math.min(3,(t-r.mins)/10):-(r.mins-t)/5;
 const so=D.sore||[];if(so.includes('back')){if(r.g==='Back-friendly')s+=4;if(/Leg Day|Lower Body & Core|Split squat/.test(r.name+(r.ex||[]).join()))s-=2}
 if(so.includes('knees')&&(r.ex||[]).some(n=>/squat|lunge|step-up|split|wall sit/i.test(n)))s-=2;
 if(so.includes('shoulders')&&(r.ex||[]).some(n=>/press|push-up|overhead|lateral/i.test(n)))s-=2;
 if(D.eq==='none'&&r.g==='No equipment')s+=3;if(D.eq==='gym'&&r.g==='Work gym')s+=2;return s}
function trPicks(D){return ROUTINES.map((r,i)=>({r,i,s:trScore(r,D)})).filter(x=>x.s>=0).sort((a,b)=>b.s-a.s).slice(0,3)}
function trWhy(r,D){const W=[];const G={strength:'builds strength across your whole body',tone:'works big muscles, which burns the most',fit:'keeps your heart rate up without hard impact',back:'keeps your spine supported in every move',habit:'is short enough to fit any day'}[D.goal];if(G)W.push(G);
 if(r.mins<=(+D.time||30))W.push(tC('fits in {n} minutes').replace('{n}',r.mins));if((D.sore||[]).includes('back')&&r.g==='Back-friendly')W.push('is gentle on your back');return W.map(tC).join(', ')}
{const _t=coachBody.train;coachBody.train=function(){
  if(trDraft){const D=trDraft;
   if(trStep<TRQ.length){const [k,q,O]=TRQ[trStep],multi=k==='sore',on=v=>multi?(D.sore||[]).includes(v):D[k]===v;
    return{say:tC(q),html:`<p class="lab" style="margin:2px 0 0">${tC('Question {x} of {n}').replace('{x}',trStep+1).replace('{n}',TRQ.length)}</p><div class="chips" style="margin-top:8px">${O.map(([v,l])=>`<button class="chip" data-coach="trq" data-x="${esc(String(v))}" aria-pressed="${on(v)}">${tC(l)}</button>`).join('')}</div>`,
     acts:[...(multi?[['Next ›','trnext']]:[]),...(trStep?[['‹ Back','trback']]:[]),['Cancel','trcancel']]}}
   const P=trPicks(D);if(!P.length)return{say:'I couldn’t find a routine for that mix. Try a little more time, or different equipment.',acts:[['‹ Back','trback'],['Cancel','trcancel']]};
   const top=P[0].r;return{say:tC('My pick for you: {x}.').replace('{x}','<b>'+esc(tC(top.name))+'</b>')+' '+tC('It {x}.').replace('{x}',esc(trWhy(top,D))),
    html:`<p class="lab" style="margin:6px 0 0">${esc(tC(top.desc))} · ~${top.mins} min</p>${P.length>1?`<p class="lab" style="margin:8px 0 4px">${tC('Or one of these:')}</p><div class="chips">${P.slice(1).map(x=>`<button class="chip" data-coach="truse" data-x="${x.i}">${esc(tC(x.r.name))} · ~${x.r.mins} min</button>`).join('')}</div>`:''}`,
    acts:[['Use this routine','truse',String(P[0].i)],...(D.goal==='habit'||+D.time<=10?[['Simple plan instead','simple']]:[]),['‹ Back','trback']]}}
  const r=_t.apply(this,arguments);if(r){r.acts=(r.acts||[]).concat([['Change my routine','trstart']])}return r}}
document.addEventListener('click',async e=>{const b=e.target.closest('#coachcard [data-coach]');if(!b)return;const a=b.dataset.coach,x=b.dataset.x;
 if(a==='trstart'){e.stopImmediatePropagation();trDraft={goal:null,time:null,eq:myEq().includes('machines')?'gym':myEq().includes('dumbbells')?'db':'none',sore:[],days:+st.settings.target||2};trStep=0;render();coachCenter();return}
 if(!trDraft&&a!=='simple'&&a!=='go')return;
 if(a==='trq'){e.stopImmediatePropagation();const k=TRQ[trStep][0],v=/^\d+$/.test(x)?+x:x;
  if(k==='sore'){let S=trDraft.sore||[];if(v==='none')S=[];else{S=S.filter(y=>y!=='none');S.includes(v)?S=S.filter(y=>y!==v):S.push(v)}trDraft.sore=S;render();coachCenter();return}
  trDraft[k]=v;trStep++;render();coachCenter();return}
 if(a==='trnext'){e.stopImmediatePropagation();trStep++;render();coachCenter();return}
 if(a==='trback'){e.stopImmediatePropagation();trStep=Math.max(0,trStep-1);render();coachCenter();return}
 if(a==='trcancel'){e.stopImmediatePropagation();trDraft=null;render();return}
 if(a==='truse'){e.stopImmediatePropagation();const r=ROUTINES[+x];if(!r)return;const D=trDraft;
  if(typeof draft!=='undefined'&&draft&&!await ask('You have a workout in progress. Switch routines anyway? The current workout stays open.','Switch'))return;
  const U=snap();st.plan.name=r.name;st.plan.ex=prepEx(r.ex.map(n=>LBY[n]).filter(Boolean));if(D.days)st.settings.target=D.days;
  if(D.eq)st.settings.equip=D.eq==='none'?[]:D.eq==='db'?['dumbbells','bench']:['dumbbells','bench','machines'];
  if(st.settings.trainMode==='simple')st.settings.trainMode='full';trDraft=null;save();
  later(()=>U(tC('{x} is now your plan').replace('{x}',tC(r.name))));coachGo('routine');return}
 if(a==='simple'){e.stopImmediatePropagation();trDraft=null;st.settings.trainMode='simple';save();coachGo('simple');return}
 if(a==='go'&&COACHWALK[x]){e.stopImmediatePropagation();coachGo(x);return}},true);
function coachCenter(){setTimeout(()=>{const c=document.getElementById('coachcard');if(c)c.scrollIntoView({block:'center',behavior:'smooth'})},60)}

/* ---------- the nutritionist builds your week (12.95) ----------
   After goals, way of eating and allergies, Dewey asks what matters when he plans, which meals, and how often you
   cook, then fills your week and walks you through it. */
const NPLAN=[['How should I plan your meals? Pick what matters most.','pf',PGOALS],['Which meals should I plan for you?','fm',MEALS],['How often do you want to cook?','ce',[[1,'Every day'],[2,'Every 2 days'],[3,'Every 3 days (meal prep)']]]];
{const _e=coachBody.eat;coachBody.eat=function(){
  if(nutDraft&&nutStep>=4){const D=nutDraft,[q,k,O]=NPLAN[nutStep-4],multi=k!=='ce';
   if(!D.pf){const G=D.goals||[];D.pf=['cal',...(G.includes('gain')?['pro']:[]),'var'];D.fm=fillSet().slice();D.ce=cookEvery()}
   const on=v=>multi?D[k].includes(v):D[k]===v;
   return{say:tC(q),html:`<p class="lab" style="margin:2px 0 0">${tC('Question {x} of {n}').replace('{x}',nutStep+1).replace('{n}',7)}</p><div class="chips" style="margin-top:8px">${O.map(([v,l])=>`<button class="chip" data-coach="nplan" data-x="${esc(String(v))}" aria-pressed="${on(v)}">${tC(l)}</button>`).join('')}</div>`,
    acts:[['‹ Back','nback'],...(nutStep<6?[['Next ›','nplannext']]:[['Build my week','nbuild']])]}}
  const r=_e.apply(this,arguments);
  // 13.3: the first questions show where you are too (the whole walk is 7 questions)
  if(nutDraft&&nutStep<4&&r)r.html=`<p class="lab" style="margin:2px 0 0">${tC('Question {x} of {n}').replace('{x}',nutStep+1).replace('{n}',7)}</p>`+(r.html||'');
  // the last intake question now leads on to planning instead of stopping
  if(nutDraft&&nutStep===3&&r&&r.acts)r.acts=[['Plan my week ›','nplanstart'],...r.acts.map(a=>a[1]==='nsave'?['Just save','nsave']:a)];
  if(!nutDraft&&r&&r.acts&&!r.acts.some(a=>a[1]==='nplanredo'))r.acts=r.acts.concat([['Plan my week with me','nplanredo']]);
  return r}}
document.addEventListener('click',e=>{const b=e.target.closest('#coachcard [data-coach]');if(!b)return;const a=b.dataset.coach,x=b.dataset.x;
 if(a==='nplanstart'){e.stopImmediatePropagation();nutDraft.other=($('#nother')||{}).value||'';nutStep=4;render();coachCenter();return}
 if(a==='nplanredo'){e.stopImmediatePropagation();const N=nutData();nutDraft={goals:nGoals(N).slice(),diet:N.diet||'',all:(N.allergies||[]).slice(),other:N.other||'',skip:(N.skip||[]).slice()};nutStep=0;render();coachCenter();return}
 if(a==='nplan'){e.stopImmediatePropagation();const D=nutDraft,k=NPLAN[nutStep-4][1];if(k==='ce'){D.ce=+x;render();coachCenter();return}
  const L=D[k],i=L.indexOf(x);i>=0?L.splice(i,1):L.push(x);render();coachCenter();return}
 if(a==='nplannext'){e.stopImmediatePropagation();const D=nutDraft,k=NPLAN[nutStep-4][1];if(k!=='ce'&&!D[k].length)return toast('Pick at least one');nutStep++;render();coachCenter();return}
 if(a==='nback'&&nutDraft&&nutStep>=4){e.stopImmediatePropagation();nutStep--;render();coachCenter();return}
 if(a==='nbuild'){e.stopImmediatePropagation();const D=nutDraft,S=st.settings;S.planFor=D.pf.slice();S.fillMeals=D.fm.slice();S.cookEvery=D.ce;
  nutSave();mealWeek=wkStart(today());const U=snap(),n=autoFillB();save();
  later(()=>U(n?tC('Planned {n} meals for this week').replace('{n}',n):tC('Your week was already planned')));coachGo('meals:plan');return}},true);

// self-care: a walkthrough of the page
{const _s=coachBody.self;coachBody.self=function(){const r=_s.apply(this,arguments)||{};r.acts=(r.acts||[]).concat([['Walk me through it','go','self']]);return r}}

/* ---------- "Something hurts today" (12.95) ----------
   Tell the trainer where it hurts and he swaps just today's moves that load that spot for gentler ones of the same
   kind (your plan stays as it is). Pain that's sharp, new or getting worse is a reason to stop and see a professional. */
const HURT=[['back','Lower back',/deadlift|good morning|row|squat|lunge|split|step-up|swing|overhead|press|plank|thrust/i],
 ['knees','Knees',/squat|lunge|split|step-up|wall sit|leg extension|jump|step|march/i],
 ['shoulders','Shoulders',/press|push-up|overhead|lateral|raise|pulldown|fly|dip|plank/i],
 ['wrists','Wrists',/push-up|plank|press|curl|bird dog|extension/i],
 ['neck','Neck',/shoulder press|overhead|shrug|crunch|sit-up|y-raise|y raise/i],
 ['hips','Hips',/squat|lunge|split|step-up|thrust|bridge|clamshell|leg raise/i]];
let hurtPick=null,hurtDone=null;
function hurtSwap(areas){const R=areas.map(a=>(HURT.find(h=>h[0]===a)||[])[2]).filter(Boolean),bad=n=>R.some(r=>r.test(n));
 const src=(typeof draft!=='undefined'&&draft&&draft.ex)?draft.ex:st.plan.ex,used=new Set(src.map(e=>e.name)),out=[],sw=[];
 for(const e of src){if(!bad(e.name)){out.push(LBY[e.name]||e);continue}
  const alt=LIB.find(x=>x.cat===e.cat&&!bad(x.name)&&!used.has(x.name)&&eqOK(x))||LIB.find(x=>['Mobility','Stretch','Core'].includes(x.cat)&&!bad(x.name)&&!used.has(x.name)&&eqOK(x));
  if(alt){used.add(alt.name);out.push(alt);sw.push([e.name,alt.name])}else sw.push([e.name,null])}
 return{ex:out,sw}}
{const _t=coachBody.train;coachBody.train=function(){
  if(hurtPick){return{say:tC('Sorry it hurts. Where is it?'),html:`<div class="chips" style="margin-top:8px">${HURT.map(([k,l])=>`<button class="chip" data-coach="hurtq" data-x="${k}" aria-pressed="${hurtPick.includes(k)}">${tC(l)}</button>`).join('')}</div><p class="lab" style="margin:6px 0 0">${tC('Sharp, new or worsening pain is a sign to stop and check with a doctor or physical therapist.')}</p>`,acts:[...(hurtPick.length?[['Make today gentler','hurtgo']]:[]),['Cancel','hurtcancel']]}}
  if(hurtDone&&hurtDone.d===today()){const S=hurtDone.sw;return{say:S.length?tC('Today’s workout is gentler on that spot:'):tC('Nothing in today’s workout loads that spot, so you’re good to go. Go easy anyway.'),
   html:S.length?`<ul style="margin:6px 0 0;padding-left:18px">${S.map(([a,b])=>`<li>${esc(tC(a))} → ${b?esc(tC(b)):tC('skipped today')}</li>`).join('')}</ul>`:'',acts:[['Start workout','hurtstart'],['Undo','hurtundo']]}}
  const r=_t.apply(this,arguments);if(r)r.acts=(r.acts||[]).concat([['Something hurts today','hurt']]);return r}}
document.addEventListener('click',async e=>{const b=e.target.closest('#coachcard [data-coach]');if(!b)return;const a=b.dataset.coach,x=b.dataset.x;
 if(!/^hurt/.test(a))return;e.stopImmediatePropagation();
 if(a==='hurt'){hurtPick=[];render();coachCenter();return}
 if(a==='hurtq'){const i=hurtPick.indexOf(x);i>=0?hurtPick.splice(i,1):hurtPick.push(x);render();coachCenter();return}
 if(a==='hurtcancel'){hurtPick=null;render();return}
 if(a==='hurtgo'){if(draft&&!await ask(tC('You have a workout in progress. Start a gentler version instead? The sets you’ve done so far won’t be kept.'),tC('Make it gentler')))return;const H=hurtSwap(hurtPick),U=snap(true);hurtDone={d:today(),sw:H.sw,areas:hurtPick.slice()};hurtPick=null;
  if(H.sw.length){draft=null;startDraft({name:st.plan.name,ex:prepEx(H.ex)})}
  save();render();coachCenter();if(H.sw.length)U(tC('Today’s workout is gentler'));return}
 if(a==='hurtundo'){hurtDone=null;draft=null;lsSet(LSD,null);save();render();return}
 if(a==='hurtstart'){coachGo('routine');return}},true);
