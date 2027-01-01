/* Littlespring · Derived data, Home, workout, library, plan and history views, actions. Loaded in order by index.html; all files share one global scope. */
/* ---------- derived ---------- */
function weekCount(ws){return sessions().filter(s=>wkStart(s.date)===ws).length}
function streak(){const tgt=st.settings.target||1;let ws=wkStart(today()),n=weekCount(ws)>=tgt?1:0;
 for(let i=0;i<520;i++){const d=new Date(ws+'T12:00');d.setDate(d.getDate()-7);ws=iso(d);if(weekCount(ws)>=tgt)n++;else break}return n}
function lastFor(name){for(const s of sessions()){const e=s.ex.find(x=>x.name===name&&x.sets.some(y=>y.done));if(e)return e}return null}
const wts=()=>st.weights.slice().sort((a,b)=>a.d<b.d?-1:1);
const sessPain=s=>s.pain&&Object.keys(s.pain).length?Math.max(...Object.values(s.pain)):(s.back??null);
function backAvg(){const s=sessions().filter(x=>sessPain(x)!=null).slice(0,4);return s.length?s.reduce((a,b)=>a+sessPain(b),0)/s.length:null}

/* ---------- views ---------- */
function render(){
 if(!st.settings.welcomed){document.body.classList.add('wz');$('#subnav').innerHTML='';chartFns=[];return vWelcome()}document.body.classList.remove('wz');
 const grp=curGroup();lastPage[grp]=tab;
 document.querySelectorAll('nav.tabs a').forEach(a=>{const g=a.dataset.t;a.setAttribute('href','#'+(lastPage[g]||GROUPS[g][0]));if(g===grp)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 const S=subsOf(grp),sn=$('#subnav');{const th=document.getElementById('tabhero');if(th)th.innerHTML=typeof tabHeroHTML==='function'?tabHeroHTML(grp):''}sn.innerHTML=(S.length?`<div class="subnav"><div class="scrollx">${S.map(x=>`<button class="chip" data-act="sub" data-p="${x.p}" data-mm="${x.mm||''}" data-bm="${x.bm||''}" data-nm="${x.nm||''}" data-hm="${x.hm||''}" aria-pressed="${subActive(x)}">${x.l}</button>`).join('')}</div></div>`:'');
 chartFns=[];({home:vHome,workout:vWorkout,library:vLibrary,meals:vMeals,history:vHistory,body:vBody,hub:vHubPage,timer:vTimer,plan:vPlan,food:vFoodPage,me:vMe,mind:vMindTab,report:vReport,garden:vGarden,progress:vProgress,help:vHelp,changes:vChanges}[tab])();if(typeof sceneInsert==='function')sceneInsert();
}
// Home shows one suggestion at a time (What's new, calorie check, week story, new badges, backup, tips…), in this order; "Not now" brings up the next one
function oneSugg(a){const L=a.filter(x=>x&&x.trim());return L.length?L[0].replace(/^(\s*<[a-z]+ class=")/,'$1sugg '):''}
// the Android app saves its own backups to Documents › Littlespring, so the weekly "Share backup" card isn't needed there
function autoBkOn(){const S=st.settings;return typeof NATIVE!=='undefined'&&NATIVE&&!!S.autoBk&&Date.now()-(+S.lastAutoBk||0)<9*864e5}
function ring(n,t){const p=Math.min(1,n/t),C=2*Math.PI*42;
 return `<svg class="ring" viewBox="0 0 100 100" role="img" aria-label="${n} of ${t} workouts this week"><circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" stroke-opacity=".22" stroke-width="10"/>${p>0?`<circle cx="50" cy="50" r="42" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round" stroke-dasharray="${(C*p).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 50 50)"/>`:''}${n>t?`<text x="50" y="52" text-anchor="middle" font-size="30" font-weight="700" fill="currentColor" font-family="Barlow Condensed,Arial Narrow,sans-serif">${n}</text><text x="50" y="72" text-anchor="middle" font-size="14" font-weight="600" fill="currentColor" font-family="Inter,sans-serif">of ${t} ✓</text>`:`<text x="50" y="59" text-anchor="middle" font-size="28" font-weight="700" fill="currentColor" font-family="Barlow Condensed,Arial Narrow,sans-serif">${n}/${t}</text>`}</svg>`}
function spark(v){if(v.length<2)return'';const lo=Math.min(...v),hi=Math.max(...v),r=(hi-lo)||1;
 return `<svg class="spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true"><polyline points="${v.map((x,i)=>`${(i/(v.length-1)*100).toFixed(1)},${(27-(x-lo)/r*24).toFixed(1)}`).join(' ')}" fill="none" stroke="var(--acc)" stroke-width="2" vector-effect="non-scaling-stroke"/></svg>`}
function weekStrip(){const ws=wkStart(today()),S=sessions();
 return `<div class="week">${[...Array(7)].map((_,i)=>{const d=new Date(ws+'T12:00');d.setDate(d.getDate()+i);const k=iso(d);
  const lift=S.some(x=>x.date===k),walk=st.walks.some(x=>x.d===k&&x.m>0);
  return `<div class="day${k===today()?' today':''}"><span>${d.toLocaleDateString(undefined,{weekday:'narrow'})}</span><i class="${lift?'lift':walk?'walk':''}" title="${lift?'Workout':walk?'Walk':''}"></i></div>`}).join('')}</div>
 <div class="legend"><span>● workout</span><span>◌ walk</span></div>`}
let justDone=null;
function vHome(){
 const tgt=st.settings.target||1,ws=wkStart(today()),n=weekCount(ws),u=st.settings.unit;
 const W=wts(),lw=W[W.length-1],fw=W[0],S=sessions(),P=st.plan;
 const walk=st.walks.filter(w=>wkStart(w.d)===ws).reduce((a,b)=>a+b.m,0);
 const ba=backAvg(),stk=streak(),lb=st.settings.lastBackup;
 const pr=progress(),sl=st.sleep.slice().sort((a,b)=>a.d<b.d?-1:1).pop(),kc=st.food.filter(f=>f.d===today()).reduce((a,f)=>a+(+f.k||0),0);
 const needBk=typeof bkDue==='function'?bkDue():(S.length||W.length)&&(!lb||Date.now()-lb>30*864e5);
 const DY=['SU','MO','TU','WE','TH','FR','SA'][new Date().getDay()],wday=(st.settings.days||[]).includes(DY)&&!S.some(x=>x.date===today());
 const mins=Math.max(10,Math.round(P.ex.reduce((a,e)=>a+(+e.sets||0),0)*2.5+5));
 const qFirst=homeOrder().find(k=>k!=='sprig')==='quick'&&homeWhere('quick')==='top';
 const SEC={sprig:sprigHTML(),quick:quickLogHTML(),garden:(typeof gardenCardHTML==='function'?gardenCardHTML():'')+(typeof eventCardHTML==='function'?eventCardHTML():''),lesson:st.settings.lessonsOff||typeof lessonCardHTML!=='function'?'':lessonCardHTML(),noise:noiseCardHTML(),score:scoreHTML(),insights:`<div id="inscard">${insightsHTML(3)}</div>`,rings:ringsHTML(),mood:moodCardHTML(),next:simpleToday()?simpleNextHTML():`<div class="card next"><div class="lab">${draft?'In progress':wday?'Today is a workout day':'Next up'}</div><div class="ex-top"><h2>${esc(P.name||'Your workout')}</h2><span class="mut" style="white-space:nowrap">~${mins} min · ~${Math.round(4*bodyKg()*mins/60)} kcal</span></div>
 <details class="nxmore"><summary>See the exercises</summary><ol class="nlist">${P.ex.map(e=>`<li><span>${esc(e.name)}</span><span class="mut" style="white-space:nowrap">${esc(tgtTxt(e))}</span></li>`).join('')}</ol>
 <div class="row" style="justify-content:center;gap:18px;margin-top:10px"><a href="#workout" data-act="gowalt">Swap today’s workout</a><a href="#library">Change routine</a></div></details>
 <button class="pri wide" data-act="go">${draft?'Resume workout':'Start workout'}</button>${draft?'<button class="ghost del" data-act="discard" style="width:100%;margin-top:6px">Cancel this workout</button>':''}</div>`,
  phase:phaseCard(),treat:st.settings.treatOff?'':treatHTML(),meals:mealsTodayHTML(),stats:`<div class="grid">
 <div class="card"><div class="lab">Body weight</div><div class="big">${lw?esc(lw.w):'—'}<span style="font-size:20px"> ${esc(u)}</span></div>
  ${spark(W.slice(-14).map(e=>e.w))}
  <div class="mut" style="font-size:14px">${lw&&fw&&W.length>1?`${(lw.w-fw.w>0?'+':'')+(lw.w-fw.w).toFixed(1)} ${esc(u)} since ${fmtD(fw.d)}`:'<a href="#body">Log your weight</a>'}${(()=>{const E=goalETA();return E&&E.d?`<br>🎯 Goal around ${E.d.toLocaleDateString(undefined,{month:'short',day:'numeric'})}`:''})()}</div></div>
 <div class="card"><div class="lab">Walking this week</div><div class="big">${walk}<span style="font-size:20px"> min</span></div>
  <div class="row" style="margin-top:8px;flex-wrap:nowrap;gap:6px"><input id="wkm" inputmode="numeric" placeholder="Minutes" aria-label="Minutes walked" style="flex:1"><button class="pri" data-act="walkc">Add</button></div>
  <div class="row" style="margin-top:6px;gap:6px">${[5,15,30,45,60].map(m=>`<button class="chip" style="margin:0" data-act="walkadd" data-m="${m}">+${m}</button>`).join('')}</div>
  <div class="lab" style="margin-top:6px">Today: ${st.walks.filter(w=>w.d===today()).reduce((a,b)=>a+b.m,0)} min</div></div>
 <div class="card"><div class="lab">Pain, last 4 workouts</div><div class="big">${ba==null?'—':ba.toFixed(1)}<span style="font-size:20px"> / 10</span></div><div class="mut" style="font-size:14px">Your worst area each workout, 0 to 10</div></div>
 </div>`};
 $('#view').innerHTML=`<section class="hero">${heroLayers()}<div class="hero-in"><div>
 <div class="eyebrow">This week</div>
 <h1>${n>=tgt?'Target hit':`${tgt-n} workout${tgt-n>1?'s':''} to go`}</h1>
 <p>${stk?`${stk} week${stk>1?'s':''} in a row on target`:'Show up once this week to start a streak'}${(()=>{try{const I=streakInfo();return I.shields?` <span class="shl" title="Streak shields">${'🛡️'.repeat(I.shields)}</span>`:''}catch(e){return''}})()}</p>${heroLevelHTML(pr)}</div>${ring(n,tgt)}</div>${weekStrip()}</section>
 <div class="wrap">
 ${natUpdHTML()}${qFirst&&SEC.quick?`<div class="hsec" data-hk="quick">${SEC.quick}</div>`:''}${homeHidden().includes('sprig')?'':SEC.sprig}
 ${justDone?`<div class="card done-card"><div class="confetti" aria-hidden="true">${'<i></i>'.repeat(14)}</div><div class="ex-top"><div><div class="lab">Workout saved</div><h2>Nice work.</h2></div>${animImg('anim-cheer','sprig pop done-sprig')}<button class="ghost" data-act="dismiss" style="color:#fff" aria-label="Dismiss">✕</button></div>
  <div class="stats3">${justDone.cardio?`<div><b>${justDone.dur}</b>min</div><div><b>${esc(cardioIcon(justDone.cardio))}</b>${esc(justDone.cardio)}</div><div><b>~${justDone.kcal||0}</b>kcal</div>`:`<div><b>${justDone.dur}</b>min</div><div><b>${justDone.sets}</b>sets</div><div><b>~${justDone.kcal||0}</b>kcal</div>`}</div>${!justDone.cardio&&justDone.prs?`<p class="lab" style="margin:6px 0 0;color:inherit">🏆 ${justDone.prs} new best${justDone.prs===1?'':'s'}!</p>`:''}${reflectHTML()}</div>`:''}
 ${oneSugg([typeof whatsNewHTML==='function'?whatsNewHTML():'',typeof windRoutineHTML==='function'&&typeof windDown==='function'&&windDown()&&st.settings.windOn!==false?windRoutineHTML(true):'',autopilotHTML(),typeof recapCardHTML==='function'?recapCardHTML():'',weekSummary(),newBadgesHTML(pr),reportNudge(),needBk&&!autoBkOn()?`<div class="card row" style="justify-content:space-between"><span style="font-size:15px;flex:1"><b>Monthly backup.</b> ${lb?'Last one was '+fmtD(iso(new Date(lb)))+'.':'Your data lives only on this phone.'} ${typeof bkLocked==='function'&&bkLocked()?'Send a locked copy to Google Drive or yourself.':'Send a copy to Google Drive or yourself, and lock it with a passphrase in Me › Your data.'}</span><button class="pri" data-act="share">Share backup</button></div>`:'',typeof guideCardHTML==='function'?guideCardHTML():(profileDone()?'':`<a class="card setup" href="#me"><b>Set up your goals</b></a>`),typeof tipCardHTML==='function'?tipCardHTML():''])}
 ${homeEdit?homeEditHTML():''}${homeOrder().filter(k=>k!=='sprig'&&!(k==='quick'&&qFirst)&&homeWhere(k)==='top').map(k=>SEC[k]?`<div class="hsec" data-hk="${k}">${SEC[k]}</div>`:'').join('')}
 ${homeMoreHTML(SEC)}
 <p class="mut" style="margin-top:20px;font-size:15px">Missed a day? Just do the next one. · <a href="#" data-act="homeedit">Customize Home</a></p></div>`;setTimeout(growCheck,400);
}
let wl=null;async function keepAwake(on){try{if(on&&!wl&&navigator.wakeLock&&document.visibilityState==='visible'){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>{wl=null})}else if(!on&&wl){await wl.release();wl=null}}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&draft&&tab==='workout')keepAwake(true)});
function startDraft(src){const P0=src||{name:st.plan.name,ex:st.plan.ex};
 draft={mode:st.settings.wmode||'guided',cur:0,wu:wuOn()&&wuPick('wu').length?'todo':'done',cd:'todo',start:Date.now(),date:today(),routine:P0.name||'',back:null,effort:null,note:'',ex:P0.ex.map(p=>{const l=lastFor(p.name);const lw=l?Math.max(...l.sets.filter(s=>s.done).map(s=>+s.w||0)):p.w;
  return{name:p.name,unit:p.unit,weighted:p.weighted,tsets:p.sets,treps:p.reps,cue:p.cue,ss:!!p.ss,sug:suggest(p),sugR:suggestR(p),sugWhy:(suggestInfo(p)||{}).why,sets:Array.from({length:p.sets},()=>({w:p.weighted?lw:'',r:p.reps,done:false}))}})};
 lsSet(LSD,draft);
}
const repLabel=u=>u==='sec'?'sec':u==='min'?'min':'reps';
const FEEL=[['ok','👍','No pain'],['meh','😐','A bit'],['bad','👎','Hurt']];
function feelRow(e,i){const fa=e.feelAreas||[];return `<div class="feel"><span class="lab">Pain during this:</span>${FEEL.map(([k,ic,l])=>`<button class="chip" data-act="feel" data-i="${i}" data-v="${k}" aria-pressed="${e.feel===k}">${ic} ${l}</button>`).join('')}</div>${e.feel==='meh'||e.feel==='bad'?`<div class="feel"><span class="lab">Where?</span>${allAreas().map(a=>`<button class="chip" data-act="farea" data-i="${i}" data-a="${esc(a)}" aria-pressed="${fa.includes(a)}">${esc(a)}</button>`).join('')}</div>`:''}`}
function finishCard(){return `<div class="card">${painPicker()}
 <label class="f"><span>How hard it felt: <b id="ev">${draft.effort??'not rated'}</b> (1 easy, 10 max)</span><input type="range" min="1" max="10" step="1" data-f="effort" value="${draft.effort??5}"></label>
 <label class="f"><span>Date</span><input type="date" data-f="date" value="${esc(draft.date)}" style="width:auto"></label>  <label class="f"><span>Notes</span><textarea data-f="note" placeholder="Anything that felt off, or went well">${esc(draft.note)}</textarea></label></div>
 <button class="pri wide" data-act="finish">Finish and save</button>
 <button class="ghost del" data-act="discard" style="width:100%;margin-top:8px">Cancel workout</button>`}
const firstOpen=()=>draft.ex.findIndex(e=>e.sets.some(s=>!s.done));
const shortN=n=>n.length>20?n.slice(0,18)+'…':n;
function guidedHTML(u){
 let c=draft.cur??0;if(c<0)c=0;const N=draft.ex.length;if(c>N)c=N;
 const allDone=draft.ex.every(e=>e.sets.every(s=>s.done)),wuT=draft.wu==='todo';
 const pills=`<div class="scrollx gpills">${draft.wu?`<button class="chip" data-act="wuback" aria-pressed="${wuT}">${draft.wu==='done'?'✓ ':''}Warm-up</button>`:''}${draft.ex.map((e,i)=>`<button class="chip" data-act="gjump" data-i="${i}" aria-pressed="${!wuT&&i===c}">${e.sets.every(s=>s.done)?'✓ ':''}${i+1}. ${esc(shortN(e.name))}</button>`).join('')}<button class="chip" data-act="gjump" data-i="${N}" aria-pressed="${c>=N}">Finish</button></div>`;
 if(wuT)return pills+wuCard('wu');
 if(c>=N)return pills+`<h2 style="margin:16px 0 4px">${allDone?'All sets done. Nice work.':'Wrap up'}</h2>${allDone?'':'<p class="mut">Some sets aren’t ticked. You can still save what you did.</p>'}`+(wuOn()?wuCard('cd'):'')+finishCard();
 const e=draft.ex[c],j=e.sets.findIndex(s=>!s.done),done=j<0,s=e.sets[done?e.sets.length-1:j];
 return pills+`<section class="ex gex" data-x="${c}"><div class="ex-top"><h2>${esc(e.name)}</h2><span class="tgt">${esc(tgtTxt({sets:e.tsets,reps:e.treps,unit:e.unit}))}</span></div>${typeof ssLabel==='function'?ssLabel(draft.ex,c):''}
 ${picHTML(e.name)}<p class="cue">${esc(e.cue)} <a href="${yt(e.name)}" target="_blank" rel="noopener">Demo video</a></p>
 ${(e.sug||e.sugR)&&!done?`<button class="chip coachchip" data-act="sug" data-i="${c}">🎯 ${esc(e.sugWhy||'You hit every rep last time. Try')} ${esc(e.sug||e.sugR)} ${e.sug?u:esc(repLabel(e.unit))}</button>`:''}
 ${done?`<div class="gdone"><b>✓ All ${e.sets.length} sets done</b></div>${feelRow(e,c)}<button class="pri wide" data-act="gnext" style="margin-top:12px">${firstOpen()<0?'Finish workout':'Next exercise'} ›</button>`
 :`<div class="gset-h">Set ${j+1} of ${e.sets.length}${e.weighted?`<button class="ghost plbtn" data-act="plates" data-w="${esc(s.w)}">🏋️ Plates</button>`:''}</div>
  <div class="set gset ${e.weighted?'':'bw'}" data-i="${c}" data-j="${j}">${e.weighted?stp('w',s.w,u,'Weight'):''}${stp('r',s.r,repLabel(e.unit),repLabel(e.unit))}</div>
  ${e.unit==='sec'?`<button class="wide" data-act="hold" data-i="${c}" style="margin-top:10px">⏱ Start ${esc(num(s.r)||e.treps)} s timer</button>`:''}
  <button class="pri wide" data-act="gdone" style="margin-top:10px">✓ Done with set ${j+1}</button>`}
 ${e.sets.some(x=>x.done)?`<div class="gprev">${e.sets.map((x,k)=>x.done?`<span class="pill">Set ${k+1}: ${e.weighted?esc(x.w)+' '+u+' × ':''}${esc(x.r)}${e.unit==='sec'?' s':''} ✓</span>`:'').join('')}</div>`:''}
 <div class="row" style="justify-content:space-between;margin-top:12px"><button class="ghost" data-act="gjump" data-i="${c-1}" ${c?'':'disabled'}>‹ Back</button><div class="row" style="gap:0"><button class="ghost" data-act="addset" data-i="${c}">+ Set</button><button class="ghost" data-act="dswapo" data-i="${c}">⇄ Swap</button><button class="ghost" data-act="gjump" data-i="${c+1}">Skip ›</button></div></div>${swapPanel(c)}</section>`}
function vWorkout(){
 if(!draft){$('#view').innerHTML=`<div class="wrap"><h1>${esc(st.plan.name||'Today’s workout')}</h1><p class="mut">Rest ${esc(st.plan.rest)} sec between sets. <a href="#library">Pick a different routine</a></p>
 ${wuOn()?wuCard('wu'):''}
 ${st.plan.ex.map(p=>`<div class="hist" style="padding:10px 16px"><div class="ex-top"><b>${esc(p.name)}</b><span class="tgt">${esc(tgtTxt(p))}</span></div>${typeof coachLine==='function'?coachLine(p):''}</div>`).join('')}
 ${st.plan.ex.length?`<button class="pri wide" data-act="start" style="margin-top:16px">Start workout</button>`:'<p>Your plan is empty. Add exercises from the Library.</p>'}
 ${altHTMLw()}</div>`;if(altScroll){altScroll=false;setTimeout(()=>$('#alt')?.scrollIntoView({block:'start'}),0)}return}
 if(WU)return vWuPlay();
 const u=esc(st.settings.unit),G=draft.mode!=='list';
 const head=`<div class="wrap"><div class="ex-top" style="align-items:center"><h1>${esc(draft.routine||'Workout')}</h1><button class="ghost wcancel" data-act="discard" style="flex:none" aria-label="Cancel this workout">Cancel</button></div>
 <div class="prog"><div class="row" style="justify-content:space-between"><b id="progT"></b><span class="mut" id="elapsed"></span></div><div class="bar"><i id="progB"></i></div></div>
 <div class="row" style="justify-content:space-between"><div class="seg"><button data-act="wmode" data-m="guided" aria-pressed="${G}">One at a time</button><button data-act="wmode" data-m="list" aria-pressed="${!G}">Full list</button></div><div class="row" style="gap:6px"><button class="vbtn" data-act="voice" aria-pressed="${!!st.settings.voice}" aria-label="Voice cues ${st.settings.voice?'on':'off'}">${st.settings.voice?'🔊':'🔇'}</button>${draft.date!==today()?`<input type="date" data-f="date" value="${esc(draft.date)}" aria-label="Workout date" style="width:auto;flex:none">`:''}</div></div>`;
 $('#view').innerHTML=head+(G?guidedHTML(u):`${wuOn()?wuCard('wu'):''}
 ${draft.ex.map((e,i)=>`<section class="ex" data-x="${i}"><div class="ex-top"><h3>${esc(e.name)}</h3><span class="tgt">${esc(tgtTxt({sets:e.tsets,reps:e.treps,unit:e.unit}))}</span></div>
 ${picHTML(e.name)}<p class="cue">${esc(e.cue)} <a href="${yt(e.name)}" target="_blank" rel="noopener">Demo video</a></p>
 ${e.sug||e.sugR?`<button class="chip coachchip" data-act="sug" data-i="${i}">🎯 ${esc(e.sugWhy||'You hit every rep last time. Try')} ${esc(e.sug||e.sugR)} ${e.sug?u:esc(repLabel(e.unit))}</button>`:''}
 ${e.sets.map((s,j)=>`<div class="set ${s.done?'on':''} ${e.weighted?'':'bw'}" data-i="${i}" data-j="${j}"><span class="n">${j+1}</span>
  ${e.weighted?stp('w',s.w,u,`Set ${j+1} weight`):''}${stp('r',s.r,repLabel(e.unit),`Set ${j+1} ${repLabel(e.unit)}`)}
  <button class="chk" data-act="done" aria-label="Mark set ${j+1} done" aria-pressed="${s.done}">✓</button></div>`).join('')}
 <div class="row" style="margin-top:6px">${e.unit==='sec'?`<button data-act="hold" data-i="${i}">⏱ ${esc(e.treps)}s timer</button>`:''}<button class="ghost" data-act="addset" data-i="${i}">+ Add set</button>${e.sets.length>1?`<button class="ghost" data-act="rmset" data-i="${i}">− Remove set</button>`:''}<button class="ghost" data-act="dswapo" data-i="${i}">⇄ Swap for today</button></div>${swapPanel(i)}
 ${feelRow(e,i)}</section>`).join('')}`+(wuOn()?wuCard('cd'):'')+finishCard())+'</div>';
 tickElapsed();keepAwake(true);updProg();
}
const stp=(f,v,unit,lab)=>`<div class="stp ${f==='w'?'wg':'rg'}"><button data-act="step" data-d="-1" aria-label="Less: ${lab}">−</button><label><input inputmode="${f==='w'?'decimal':'numeric'}" data-f="${f}" value="${esc(v)}" aria-label="${lab}"><small>${unit}</small></label><button data-act="step" data-d="1" aria-label="More: ${lab}">+</button></div>`;
function updProg(){if(!draft||!$('#progT'))return;let t=0,d=0;draft.ex.forEach((e,i)=>{const n=e.sets.filter(x=>x.done).length;t+=e.sets.length;d+=n;const el=document.querySelector(`.ex[data-x="${i}"]`);if(el)el.classList.toggle('complete',n===e.sets.length&&n>0)});$('#progT').textContent=`${d} of ${t} sets`;$('#progB').style.width=(t?d/t*100:0)+'%'}
function tickElapsed(){const e=$('#elapsed');if(e&&draft)e.textContent=Math.floor((Date.now()-draft.start)/6e4)+' min'}

function vLibrary(){
 const sw=swapIdx!=null&&st.plan.ex[swapIdx];
 if(sw)libMode='exercises';
 const groups=[...new Set(ROUTINES.map(r=>r.g))].filter(g=>g!=='Yoga');
 $('#view').innerHTML=`<div class="wrap"><h1>Exercises</h1>
 ${sw?`<div class="banner"><span>Pick a replacement for <b>${esc(sw.name)}</b></span><button data-act="cancelswap">Cancel</button></div>`:
 `<p class="mut">Every exercise here is joint-friendly, works at home and is chosen to go easy on the lower back. Use a ready-made routine, or swap single exercises into your plan.</p>
 <div class="seg" style="margin:8px 0 12px"><button data-act="mode" data-m="routines" aria-pressed="${libMode==='routines'}">Routines</button><button data-act="mode" data-m="exercises" aria-pressed="${libMode==='exercises'}">Exercises</button></div>`}
 ${libMode==='routines'?
 `${st.routines.length?`<h2 style="margin-top:16px">My routines</h2>${st.routines.map((r,i)=>routineCard(r,'mine',i)).join('')}`:''}
 ${groups.map(g=>`<h2 style="margin-top:20px">${esc(g)}</h2>${ROUTINES.map((r,i)=>r.g===g?routineCard(r,'lib',i):'').join('')}`).join('')}`
 :`<div class="scrollx" style="margin-top:8px">${['All',...CATS].map(c=>`<button class="chip" data-act="cat" data-c="${esc(c)}" aria-pressed="${libCat===c}">${esc(c)}</button>`).join('')}</div>
 <input id="libq" type="search" placeholder="Search exercises" value="${esc(libQ)}" aria-label="Search exercises" style="margin:4px 0 4px">
 <label class="row" style="margin:4px 0;gap:8px"><input type="checkbox" id="libeq" ${libAllEq?'':'checked'} style="width:22px;min-height:22px"> Only exercises I have equipment for <a href="#me" class="lab" style="margin-left:auto">Change</a></label>
 <label class="f" style="margin:4px 0"><span>Easy on a sore area</span><select id="libav"><option value="">Show everything</option>${AREAS.map(a=>`<option ${libAvoid===a?'selected':''}>${esc(a)}</option>`).join('')}</select></label>
 <details style="margin:4px 0 8px"><summary class="lab" style="cursor:pointer;min-height:36px;display:flex;align-items:center">Custom GIFs and AI prompts</summary><div class="row" style="margin:4px 0 8px"><label class="btn pri" style="background:var(--acc);color:var(--on)">Upload all GIFs<input type="file" id="bulkpic" multiple accept=".gif,.mp4,.webm,.zip,image/gif,video/mp4,video/webm,application/zip" hidden></label><button class="ghost" data-act="allprompts">Copy all GIF prompts</button></div>
 <p class="lab" style="margin:0 0 6px">Most built-in exercises already have a GIF. To add or replace some, pick GIF files named after their exercise (like goblet-box-squat.gif), or a whole zip of them.</p></details>
 <div id="liblist"></div>`}</div>`;
 if(libMode==='exercises')renderLibList();
}
let wzStep=0;
function eqChips(){return EQUIP.map(([k,l])=>`<button class="chip" data-act="eqtog" data-k="${k}" aria-pressed="${myEq().includes(k)}">${l}</button>`).join('')+`<p class="lab" style="margin:4px 0 0">${myEq().length?'':'No equipment: you’ll get bodyweight exercises that need only a chair, a wall and some floor. '}Floor, wall and chair exercises are always included.</p>`}
function vWelcome(){const N=4,dots=`<div class="row" style="gap:6px;justify-content:center;margin:6px 0 14px">${[...Array(N)].map((_,i)=>`<span style="width:${i===wzStep?22:8}px;height:8px;border-radius:4px;background:${i<=wzStep?'var(--acc)':'var(--line)'}"></span>`).join('')}</div>`;
 const nav=(next,back=true)=>`<div class="row" style="gap:8px;margin-top:14px;flex-wrap:nowrap">${back?'<button data-act="wz" data-g="back">‹ Back</button>':''}<button class="pri" style="flex:1" data-act="wz" data-g="next">${next}</button></div><button class="ghost" data-act="wz" data-g="skip" style="width:100%;margin-top:6px">Skip setup</button>`;
 const steps=[
 ()=>`<div class="card wzcard" style="text-align:center;padding:26px 18px"><img src="img/art/welcome.webp" alt="Sprig the seedling waving beside a sunrise path" class="art fadein" style="width:100%;max-width:340px;display:block;margin:0 auto"><h1 style="margin:12px 0 2px">Welcome to Littlespring</h1><p style="margin:0 0 10px;font-weight:700;color:var(--acc)">Grow a little every day.</p>
  <p class="mut" style="margin:0 0 14px">One app for your workouts, food, sleep, mood and habits. Everything stays private on this phone.</p>
  <div style="text-align:left;display:grid;gap:8px;margin:0 0 8px"><div>🏋️ <b>Short home workouts</b> that adapt when something hurts</div><div>🥗 <b>Meal plans</b> that hit your calories, use leftovers and keep groceries cheap</div><div>🧘 <b>Yoga, breathing and a journal</b> for calmer days and better sleep</div><div>🌱 <b>Sprig and his garden</b> grow as you show up, with Dewey to show you around</div><div>📉 <b>Progress</b> with weekly check-ins and calorie tune-ups</div></div>
  <button class="pri wide" data-act="wz" data-g="next" style="margin-top:12px">Get started · 2 minutes</button><button class="ghost" data-act="wz" data-g="restore" style="width:100%;margin-top:6px">I have a backup to restore</button></div>`,
 ()=>`<h2>About you</h2><p class="mut" style="margin:0 0 8px">This sets your daily calories and protein. You can change it any time in Me.</p>${calcHTML()}${nav('Next')}`,
 ()=>`<h2>Training</h2>${st.settings.kcalT?`<div class="card" style="border-left:4px solid var(--ok)"><div class="lab">Your daily targets</div><b>${Number(st.settings.kcalT).toLocaleString()} kcal limit${kLo()?' · '+kLo().toLocaleString()+' for faster loss':''}${st.settings.protT?' · '+st.settings.protT+' g protein':''}</b><p class="lab" style="margin:4px 0 0">Change these any time in Me.</p></div>`:''}<div class="card"><div class="lab">Equipment you have</div><div style="margin-top:6px">${eqChips()}</div>
  <div class="lab" style="margin-top:12px">Workouts per week</div><div style="margin-top:6px">${[1,2,3,4,5].map(n=>`<button class="chip" data-act="wztgt" data-n="${n}" aria-pressed="${(st.settings.target||2)===n}">${n}</button>`).join('')}</div>
  <p class="lab" style="margin:8px 0 0">Starting small is fine. One or two 30-minute workouts a week is a solid start.</p></div>${nav('Next')}`,
 ()=>`<h2>Eating</h2><p class="mut" style="margin:0 0 8px">Used when the app plans your meals. All optional.</p><div class="card">${planSetHTML(1)}</div>${nav('Finish')}`];
 $('#view').innerHTML=`<div class="wrap">${dots}${steps[wzStep]()}</div>`}
function finishWelcome(){const S=st.settings;S.welcomed=true;if(!S.target)S.target=2;delete S.wzAgain;try{const P=prof();if(+P.w&&!st.weights.length)st.weights.push({d:today(),w:+P.w})}catch(e){}if(!S.gsTip){S.gsTip=1;setTimeout(()=>{if(typeof gsCoach==='function')gsCoach('Welcome! The <b>Getting started</b> list on Home walks you through everything. And if you ever get lost, <b>tap me in the corner</b> and I’ll help.',document.querySelector('.gscard'))},900)}if(!Array.isArray(S.equip))S.equip=myEq();
 if(st.plan.name===ROUTINES[0].name&&!sessions().length&&!st.plan.ex.every(e=>eqOK(LBY[e.name]))){const r=ROUTINES.find(r=>r.ex.every(n=>eqOK(LBY[n])))||ROUTINES.find(r=>r.name==='Bodyweight Full Body');if(r){st.plan.name=r.name;st.plan.ex=r.ex.map(fromLib)}}
 save();location.hash='#home';tab='home';render()}
function routineCard(r,kind,i){
 const names=kind==='lib'?r.ex:r.ex.map(e=>e.name);const cur=st.plan.name===r.name;
 return `<div class="card"><div class="ex-top"><h3>${esc(r.name)}</h3><span class="mut" style="white-space:nowrap">~${esc(r.mins||30)} min</span></div>
 ${r.desc?`<p class="mut" style="margin:6px 0">${esc(r.desc)}</p>`:''}${(()=>{const miss=[...new Set(names.flatMap(n=>eqNeeds(LBY[n]||{})).filter(x=>!myEq().includes(x)))];return miss.length?`<p class="lab" style="margin:0 0 6px;color:var(--warn)">Needs ${esc(miss.map(x=>EQUIP.find(e=>e[0]===x)[1].toLowerCase()).join(' and '))}</p>`:''})()}
 <div style="margin:8px 0">${names.map(n=>`<span class="pill">${esc(n)}</span>`).join('')}</div>
 <div class="row"><button class="${cur?'':'pri'}" data-act="userout" data-k="${kind}" data-i="${i}">${cur?'Reset my plan to this':'Use this routine'}</button>${kind==='mine'?`<button class="ghost del" data-act="delrout" data-i="${i}">Delete</button>`:''}</div></div>`;
}
function renderLibList(){
 const q=libQ.trim().toLowerCase(),sw=swapIdx!=null&&st.plan.ex[swapIdx];
 const inPlan=new Set(st.plan.ex.map(e=>e.name));
 const L=LIB.map((e,i)=>({e,i})).filter(({e})=>(libAllEq||eqOK(e))&&(!libAvoid||!loads(e.name).includes(libAvoid))&&(libCat==='All'||e.cat===libCat)&&(!q||(e.name+' '+e.cat+' '+e.eq).toLowerCase().includes(q)));{const rec=new Set();sessions().slice(0,30).forEach(x=>(x.ex||[]).forEach(y=>rec.add(y.name)));const rk=e=>inPlan.has(e.name)?0:rec.has(e.name)?1:2;L.sort((a,b)=>rk(a.e)-rk(b.e))}
 $('#liblist').innerHTML=L.length?L.map(({e,i})=>`<div class="lib"><div class="ex-top"><b>${esc(e.name)}</b><span class="tgt">${esc(tgtTxt(e))}</span></div>
 <div style="margin:2px 0"><span class="tag" style="--c:${CATC[e.cat]||'#64748b'}">${esc(e.cat)}</span><span class="lab">${esc(e.eq)}${loads(e.name).length?' · works '+esc(loads(e.name).join(', ').toLowerCase()):''}</span></div>
 <p class="cue" style="margin:4px 0">${esc(e.cue)}${e.note?' '+esc(e.note):''} <a href="${yt(e.name)}" target="_blank" rel="noopener">Demo video</a></p>
 ${picHTML(e.name)}<div class="row" style="margin-top:6px">${sw?`<button class="pri" data-act="swapin" data-i="${i}">Swap in</button>`:inPlan.has(e.name)?'<span class="lab" style="margin-right:6px">In your plan</span>':`<button data-act="addlib" data-i="${i}">+ Add to plan</button>`}<button class="ghost" data-act="prompt" data-i="${i}">Copy GIF prompt</button><label class="btn ghost" style="background:none;color:var(--mut)">${PIC.cache[e.name]||BUNDLED[e.name]?'Replace GIF':'Add GIF'}<input type="file" accept="image/*,video/*" data-pic="${esc(e.name)}" hidden></label>${PIC.cache[e.name]?`<button class="ghost del" data-act="picdel" data-i="${i}">Remove GIF</button>`:''}</div></div>`).join(''):'<p class="mut">No exercises match.</p>';
}

function exLine(e,u){const d=e.sets.filter(s=>s.done);if(!d.length)return'';const w=e.weighted?Math.max(...d.map(s=>+s.w||0)):0;
 return `<tr><td>${esc(e.name)}${e.feel?' '+({ok:'👍',meh:'😐',bad:'👎'}[e.feel]||''):''}</td><td class="r">${d.length} × ${esc(d.map(s=>s.r).join('/'))}</td><td class="r">${e.weighted?esc(w)+' '+esc(u):'BW'}</td></tr>`}
let histMode='list',histMonth=today().slice(0,7),histDay=null,histEx=null;
function exSeries(name){const out=[];sessions().slice().reverse().forEach(s=>s.ex.forEach(e=>{if(e.name!==name)return;const d=e.sets.filter(x=>x.done);if(!d.length)return;
 out.push({d:s.date,y:e.weighted?Math.max(...d.map(x=>+x.w||0)):d.reduce((a,x)=>a+(+x.r||0),0),w:e.weighted})}));return out}
function sessCard(s){const u=st.settings.unit;return `<details class="hist"><summary><span><b>${fmtD(s.date)}</b>${s.routine?' · '+esc(s.routine):''}<br><span class="mut" style="font-size:14px">${esc(s.dur||0)} min · ~${sessKcal(s)} kcal${painTxt(s)}${s.effort!=null?' · effort '+esc(s.effort)+'/10':''}</span></span><span class="mut">▾</span></summary>
 ${s.cardio?`<p style="margin:8px 0">${esc(cardioIcon(s.cardio.kind))} ${esc(s.cardio.kind)} · ${esc(s.cardio.min)} min${s.cardio.dist?' · '+esc(s.cardio.dist)+' '+esc(s.cardio.du||''):''}</p>`:`<table><tbody>${s.ex.map(e=>exLine(e,u)).join('')}</tbody></table>`}${s.note?`<p>${esc(s.note)}</p>`:''}
 <div style="margin:8px 0"><div class="lab">How it went</div><div style="margin-top:4px">${moodChips(s)}</div><textarea data-sn="${esc(s.id)}" rows="2" placeholder="Notes on this workout" style="margin-top:6px;width:100%">${esc(s.note||'')}</textarea></div>
 <button class="ghost del" data-act="delsess" data-id="${esc(s.id)}">Delete this workout</button></details>`}
function calendarHTML(){const [y,m]=histMonth.split('-').map(Number),first=new Date(y,m-1,1),lead=(first.getDay()-WS()+7)%7,dim=new Date(y,m,0).getDate(),S=sessions();
 const cells=[];for(let i=0;i<lead;i++)cells.push('<div></div>');
 for(let d=1;d<=dim;d++){const k=`${histMonth}-${String(d).padStart(2,'0')}`,lift=S.some(s=>s.date===k),walk=st.walks.some(w=>w.d===k&&w.m>0);
  cells.push(`<button class="cd${k===today()?' t':''}${k===histDay?' sel':''}" data-act="cday" data-d="${k}" aria-label="${fmtD(k)}${lift?', workout':''}${walk?', walk':''}"><span>${d}</span><i>${lift?'<b class="l"></b>':''}${walk?'<b class="w"></b>':''}</i></button>`)}
 const mc=S.filter(s=>s.date.startsWith(histMonth)).length,daySess=histDay?S.filter(s=>s.date===histDay):[],dw=histDay?st.walks.filter(w=>w.d===histDay).reduce((a,b)=>a+b.m,0):0;
 return `<div class="card"><div class="row" style="justify-content:space-between"><button data-act="cmon" data-d="-1" aria-label="Previous month">‹</button><b>${esc(first.toLocaleDateString(undefined,{month:'long',year:'numeric'}))}</b><button data-act="cmon" data-d="1" aria-label="Next month">›</button></div>
 <div class="cal">${[0,1,2,3,4,5,6].map(i=>['S','M','T','W','T','F','S'][(i+WS())%7]).map(x=>`<div class="ch">${x}</div>`).join('')}${cells.join('')}</div>
 <div class="legend2"><span><b class="l"></b> workout</span><span><b class="w"></b> walk</span><span>${mc} workout${mc===1?'':'s'} this month</span></div></div>
 ${histDay?`<h3 style="margin-top:16px">${fmtD(histDay)}</h3>${dw?`<p class="mut">${dw} min walking</p>`:''}${daySess.map(sessCard).join('')||(dw?'':'<p class="mut">Nothing logged this day.</p>')}`:'<p class="mut">Tap a day to see what you did.</p>'}`}
function vHistory(){
 const S=sessions(),u=st.settings.unit;
 const names=[...new Set(S.flatMap(s=>s.ex.filter(e=>e.sets.some(x=>x.done)).map(e=>e.name)))];
 const best=names.map(n=>{const se=exSeries(n);return{n,b:se.reduce((m,x)=>x.y>m.y?x:m,se[0]),w:se[0].w}});
 $('#view').innerHTML=`<div class="wrap"><h1>History</h1>
 <div class="seg" style="margin:10px 0">${[['list','List'],['cal','Calendar']].map(([k,l])=>`<button data-act="hmode" data-m="${k}" aria-pressed="${histMode===k}">${l}</button>`).join('')}</div>
 ${histEx?`<div class="card"><div class="ex-top"><h3>${esc(histEx)}</h3><button class="ghost" data-act="exclose" aria-label="Close chart">✕</button></div>
  <div class="lab">${exSeries(histEx)[0]?.w?'Heaviest set each workout ('+esc(u)+')':'Total reps or seconds each workout'}</div><div class="fig" style="min-height:220px"><svg id="exchart" role="img" aria-label="Progress chart"></svg></div></div>`:''}
 ${histMode==='cal'?calendarHTML():`${S.length?'':emptyArt('workouts','No workouts yet. Finished workouts show up here.')}
 ${best.length?`<div class="card"><h3>Progress by exercise</h3><p class="lab">Tap an exercise to see its chart.</p><table><tbody>${best.map(x=>`<tr class="tap" data-act="exprog" data-n="${esc(x.n)}"><td>${esc(x.n)}</td><td class="r">${x.w?esc(x.b.y)+' '+esc(u):esc(x.b.y)+' total'}</td><td class="r mut">›</td></tr>`).join('')}</tbody></table></div>`:''}
 ${S.map(sessCard).join('')}`}</div>`;
 if(histEx)regChart(()=>lineChart($('#exchart'),exSeries(histEx),{empty:'Do this exercise twice to see a trend'}));
}
function vWeight(){
 const W=wts(),u=esc(st.settings.unit),g=st.settings.goal,lw=W[W.length-1];
 const l7=W.slice(-7),a=l7.length?l7.reduce((x,y)=>x+y.w,0)/l7.length:null;
 $('#bodyc').innerHTML=`<div>
 <form id="wf" class="card"><div class="g3 wform"><label class="f" style="margin:0"><span>Weight (${u})</span><input id="wv" inputmode="decimal" placeholder="${lw?esc(lw.w):''}"></label>
 <label class="f" style="margin:0"><span>Waist (${wu()})</span><input id="wa" inputmode="decimal" placeholder="Optional"></label>
 <label class="f" style="margin:0"><span>Date</span><input id="wd" type="date" value="${today()}"></label></div>
 <button class="pri" style="margin-top:12px;width:100%">Save</button><p class="lab" style="margin:8px 0 0">Measure your waist at belly-button height, relaxed, about once a week.</p></form>
 <div class="grid"><div class="card"><div class="lab">Average of last 7 entries</div><div class="big" style="font-size:40px">${a==null?'—':a.toFixed(1)}</div></div>
 <div class="card"><div class="lab">Goal weight</div><div class="row"><input id="goal" inputmode="decimal" value="${g??''}" placeholder="Optional" style="flex:1"><span>${u}</span></div>
 <div class="mut" style="font-size:14px;margin-top:6px">${g&&lw?Math.abs(lw.w-g).toFixed(1)+' '+u+' to go':''}</div></div></div>
 ${(()=>{const E=goalETA();return E?`<div class="card" style="border-left:4px solid var(--acc)"><div class="lab">🎯 Goal date</div><p style="margin:4px 0 0">${esc(E.txt)}</p></div>`:g?'<p class="lab">Weigh in a few times over 2 weeks to see when you’ll reach your goal.</p>':''})()}
 <div class="row" style="justify-content:space-between;margin-top:16px"><h3>Trend</h3><div class="seg">${[['1m','1M'],['3m','3M'],['1y','1Y'],['all','All']].map(([k,l])=>`<button data-act="range" data-r="${k}" aria-pressed="${range===k}">${l}</button>`).join('')}</div></div>
 <div class="fig" id="wfig"><svg id="wchart" role="img" aria-label="Body weight over time"></svg></div>
 <p class="mut" style="font-size:14px">Daily weight swings a few pounds with water and food. Weigh at the same time of day and watch the trend.</p>
 ${waistHTML()}
 <table><tbody>${W.slice().reverse().slice(0,30).map(e=>`<tr><td>${fmtD(e.d)}${e.src?`<span class="lab" style="display:block;font-size:12px">from ${esc(({hc:'Health Connect',samsung:'Samsung Health import',fitbit:'Fitbit import',csv:'file import',phone:'phone'})[e.src]||e.src)}</span>`:''}</td><td class="r">${esc(e.w)} ${u}</td><td class="r"><button class="ghost del" data-act="delw" data-d="${esc(e.d)}" aria-label="Delete entry">✕</button></td></tr>`).join('')}</tbody></table></div>`;
 regChart(drawChart);regChart(()=>lineChart($('#wachart'),wsts().map(e=>({d:e.d,y:e.v})),{color:'#0ea5a4',empty:'Log your waist twice to see a trend'}));
}
let chartFns=[];function regChart(f){chartFns.push(f);f()}
addEventListener('resize',()=>chartFns.forEach(f=>f()));
function lineChart(s,d,o={}){if(!s)return;const W=s.clientWidth,H=s.clientHeight;if(!W)return;
 if(d.length<2){s.innerHTML=`<text x="${W/2}" y="${H/2}" text-anchor="middle" fill="currentColor" opacity=".6" font-size="15">${esc(o.empty||'Needs two or more entries')}</text>`;return}
 const vals=d.map(e=>e.y).concat(o.goal!=null?[o.goal]:[]);let lo=o.lo??Math.min(...vals),hi=o.hi??Math.max(...vals);
 let pad=0;if(o.lo==null){if(hi-lo<2){lo-=1;hi+=1}pad=(hi-lo)*.1;lo-=pad;hi+=pad}
 const T0=new Date(d[0].d+'T12:00').getTime(),T1=new Date(d[d.length-1].d+'T12:00').getTime();
 const L=44,R=12,T=12,B=28,x=t=>L+(W-L-R)*((t-T0)/((T1-T0)||1)),y=v=>T+(H-T-B)*(1-(v-lo)/((hi-lo)||1));
 const pts=d.map(e=>[x(new Date(e.d+'T12:00').getTime()).toFixed(1),y(e.y).toFixed(1)]),c=o.color||'var(--acc)';
 const ticks=o.ticks||[lo+pad,(lo+hi)/2,hi-pad];
 s.innerHTML=`${ticks.map(v=>`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="currentColor" opacity=".12"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end" font-size="12" fill="currentColor" opacity=".6">${(+v).toFixed(0)}</text>`).join('')}
 ${o.goal!=null?`<line x1="${L}" x2="${W-R}" y1="${y(o.goal)}" y2="${y(o.goal)}" stroke="var(--ok)" stroke-dasharray="5 5"/><text x="${W-R}" y="${y(o.goal)-6}" text-anchor="end" font-size="12" fill="var(--ok)">Goal</text>`:''}
 <polyline points="${pts.map(p=>p.join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linejoin="round"/>
 ${pts.length<60?pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="${c}"/>`).join(''):''}
 <text x="${L}" y="${H-8}" font-size="12" fill="currentColor" opacity=".6">${fmtD(d[0].d)}</text><text x="${W-R}" y="${H-8}" text-anchor="end" font-size="12" fill="currentColor" opacity=".6">${fmtD(d[d.length-1].d)}</text>`;
}
function drawChart(){let d=wts();const days={'1m':31,'3m':92,'1y':366}[range];
 if(days){const c=new Date();c.setDate(c.getDate()-days);const ci=iso(c);d=d.filter(e=>e.d>=ci)}
 lineChart($('#wchart'),d.map(e=>({d:e.d,y:e.w})),{goal:st.settings.goal,empty:'Log two or more weights to see a trend'})}
function vPlan(){
 const P=st.plan,u=esc(st.settings.unit);
 $('#view').innerHTML=`<div class="wrap"><h1>Your plan</h1>
 <label class="f"><span>Routine name</span><input data-s="name" value="${esc(rtShow(P.name||''))}"></label>
 <p class="mut" style="font-size:14px">Changes apply to your next workout. Past workouts stay as logged.</p>
 ${P.ex.map((e,i)=>`<div class="pe${e.ss?' ssa':''}${i>0&&P.ex[i-1].ss?' ssb2':''}" data-i="${i}">${i>0&&P.ex[i-1].ss?'<div class="sstag">⇄ Superset with the one above: do one set of each, then rest</div>':''}<label class="f" style="margin-top:0"><span>Exercise</span><input data-p="name" value="${esc(e.name)}"></label>
 <div class="g3"><label class="f"><span>Sets</span><input data-p="sets" inputmode="numeric" value="${esc(e.sets)}"></label><label class="f"><span>Reps / time</span><input data-p="reps" inputmode="numeric" value="${esc(e.reps)}"></label>
 <label class="f"><span>Counted as</span><select data-p="unit">${['reps','per side','sec','min'].map(o=>`<option ${o===e.unit?'selected':''}>${o}</option>`).join('')}</select></label></div>
 <div class="g3"><label class="f" style="grid-column:span 2"><span>Uses weights</span><select data-p="weighted"><option value="1" ${e.weighted?'selected':''}>Yes</option><option value="0" ${e.weighted?'':'selected'}>No, bodyweight</option></select></label>
 <label class="f"><span>Start (${u})</span><input data-p="w" inputmode="decimal" value="${esc(e.w)}"></label></div>
 <label class="f"><span>Form cue</span><textarea data-p="cue">${esc(e.cue&&I18N?sayT(e.cue):e.cue)}</textarea></label>
 <div class="row"><button data-act="swap">Swap</button><button class="ghost" data-act="pprompt">GIF prompt</button><label class="btn ghost" style="background:none;color:var(--mut)">${PIC.cache[e.name]||BUNDLED[e.name]?'Replace GIF':'Add GIF'}<input type="file" accept="image/*,video/*" data-pic="${esc(e.name)}" hidden></label>${i<P.ex.length-1?`<button class="ghost" data-act="sspair" aria-pressed="${!!e.ss}">${e.ss?'⇄ Paired with next':'⇄ Pair with next'}</button>`:''}<button class="ghost" data-act="up" ${i?'':'disabled'}>Up</button><button class="ghost" data-act="down" ${i<P.ex.length-1?'':'disabled'}>Down</button><button class="ghost del" data-act="rmex">Remove</button></div></div>`).join('')}
 <div class="row" style="margin:8px 0 16px"><button data-act="browse">+ Add from library</button><button class="ghost" data-act="addcustom">+ Custom exercise</button></div>
 <button data-act="saverout" style="width:100%">Save this plan to My routines</button>
 <button class="ghost del" data-act="reset" style="margin-top:12px">Reset plan to Full Body A</button>
 <p class="lab">Rest time, warm-up, workouts per week and other settings are in <a href="#me">Me</a>.</p></div>`;
}

/* ---------- actions ---------- */
function ask(msg,ok='Delete',no='Cancel'){return new Promise(res=>{$('#mmsg').textContent=msg;$('#mok').textContent=ok;$('#mno').textContent=no;$('#modal').hidden=false;
 const done=v=>{$('#modal').hidden=true;res(v)};$('#mok').onclick=()=>done(true);$('#mno').onclick=()=>done(false)})}
function route(){if(typeof prevStop==='function'&&MD.prev)prevStop();{const q=document.getElementById('qa');if(q&&!q.hidden)qaClose()}{const sc=document.getElementById('scan');if(sc&&!sc.hidden){try{stopScan()}catch(e){}sc.hidden=true}['uxpick','uxsearch','uxkeys'].forEach(id=>{const o=document.getElementById(id);if(o)o.hidden=true});const pl=document.getElementById('plates');if(pl)pl.remove()}keepAwake(!!((typeof YG!=='undefined'&&YG)||(typeof WU!=='undefined'&&WU)||(typeof SG!=='undefined'&&SG)||MD.run));{const u=document.getElementById('undo');if(u)u.hidden=true}let h=location.hash.slice(1);if(h==='weight')bodyMode='weight';if(h==='yoga'){bodyMode='yoga';h='body'}if(h==='breathe'){mindMode='med';h='mind'}if(h==='stats'||h==='vitals'){hubMode=h;h='hub'}if(h==='challenges'){hubMode='chal';h='hub'}if(h==='pain'){bodyMode='back';h='body'}if(h==='care'||h==='sleep'){bodyMode=h;h='body'}if(h==='habits'){mindMode='habits';h='mind'}if(h==='winddown'){st.settings.wdOpen=today();mindMode='habits';h='mind';setTimeout(()=>{const r=document.getElementById('wdroutine');r&&r.scrollIntoView({block:'start',behavior:'smooth'})},450)}if(/^qa(water|weight|food|mood|walk|voice)$/.test(h)){const m=h.slice(2);h='home';setTimeout(()=>{try{qaOpen(m)}catch(e){}},350)}if(h==='logfood'){h='food';setTimeout(()=>{try{qaOpen('voice')}catch(e){}},300)}if(h==='startwalk'){hubMode='over';h='hub';setTimeout(()=>{try{if(!WALK.on)walkStart(true)}catch(e){}},400)}tab=['home','workout','library','meals','history','body','timer','plan','food','me','mind','report','hub','garden','progress','help','changes'].includes(h)?h:h==='weight'?'body':'home';if(tab!=='library')swapIdx=null;render();scrollTo(0,0)}
function go(t){if(location.hash==='#'+t)route();else location.hash=t}
function markBackup(){st.settings.lastBackup=Date.now();save()}
async function restore(obj){
 if(!obj||typeof obj!=='object'||!obj.plan){toast('That doesn’t look like a backup');return}
 if(!await ask('Replace everything here with this backup?','Restore'))return;
 const U=snap();st=normalize(obj);loadMyFoods();save();render();U('Backup restored');
}
async function applyRoutine(name,ex,mins){
 if(draft&&!await ask('You have a workout in progress. Switch routines anyway? The current workout stays open.','Switch'))return;
 const U=snap();st.plan.name=name;st.plan.ex=prepEx(ex);save();go('workout');later(()=>U(name+' is now your plan'));
}
let tmr=null,tEnd=0,actx=null;
let restLab='Rest',restMsg=null;
function startRest(sec,lab,msg){restLab=lab||'Rest';restMsg=msg||null;try{actx=actx||new(window.AudioContext||window.webkitAudioContext)()}catch(e){}
 $('#restL').textContent=lab||'Rest';tEnd=Date.now()+(sec||(+st.plan.rest||60))*1000;{const n=Math.round((tEnd-Date.now())/1000);say(restLab==='Hold'?'Hold for '+n+' seconds':'Rest '+n+' seconds')}$('#rest').hidden=false;clearInterval(tmr);tmr=setInterval(tick,250);tick()}
function tick(){const l=Math.max(0,Math.ceil((tEnd-Date.now())/1000));$('#restT').textContent=Math.floor(l/60)+':'+String(l%60).padStart(2,'0');
 if(l<=0){clearInterval(tmr);tmr=null;$('#restT').textContent='Go';sfx('sfx-go',.8,()=>beep());say(restLab==='Hold'?'Done.':restMsg?'Go. '+restMsg:'Go.');try{navigator.vibrate&&navigator.vibrate(250)}catch(e){}setTimeout(()=>{if(!tmr)$('#rest').hidden=true},4000)}}
function beep(f=880,dur=.25){try{if(!actx)return;const o=actx.createOscillator(),g=actx.createGain();o.frequency.value=f;g.gain.value=.15;o.connect(g);g.connect(actx.destination);o.start();o.stop(actx.currentTime+dur)}catch(e){}}
$('#restAdd').onclick=()=>{tEnd+=15000;if(!tmr){$('#rest').hidden=false;tmr=setInterval(tick,250)}tick()};
$('#restStop').onclick=()=>{clearInterval(tmr);tmr=null;$('#rest').hidden=true};

const V0=$('#view');
