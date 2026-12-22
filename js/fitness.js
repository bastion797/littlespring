/* Littlespring · Fitness levels and the Simple plan.
   The Simple plan is the easiest way to keep moving: a few easy moves every day, and one bigger day a week.
   Pick your level (Littlespring suggests one from your age, height, weight and recent workouts), change it any time,
   and switch to the full routines whenever you like. New people start on the Simple plan.
   “Guide me through it” walks through the day's moves one at a time, like the full routines do. */

// [id, name, who it's for, daily minutes, picture]
const FITLV=[['gentle','Gentle','Seated and standing moves. Good if you’re coming back after a break, working around pain, or want to start very easy.',10,'still-level-gentle'],
 ['1','Just starting','A few easy moves a day. No gym needed.',10,'still-level-1'],
 ['2','Getting going','A little more each day, still short and simple.',15,'still-level-2'],
 ['3','Steady','You move most days and want a bit more challenge.',20,'still-level-3'],
 ['4','Strong','You’re used to working out and want a solid daily habit.',25,'still-level-4']];
// moves for each level, from the exercise library
const FITMOVES={gentle:['Seated marching','Chair squat','Wall push-up','Ankle circles','Seated knee extension (no weight)','Seated thoracic rotation','Neck side stretch','Seated hamstring stretch'],
 '1':['March in place','Chair squat','Wall push-up','Bird dog','Cat-cow','Standing calf stretch (wall)','Dead bug'],
 '2':['Chair squat','Push-up (hands on bench)','Bird dog','Dead bug','Bridge pose','Side plank (knees)','March in place'],
 '3':['Wall sit','Push-up (hands on bench)','Split squat (hand on bench)','Side plank (knees)','Dead bug','Step-up onto bench','Plank on bench'],
 '4':['Split squat (hand on bench)','Step-up onto bench','Push-up (hands on bench)','Plank on bench','Wall sit','Side plank (knees)','Prone Y raise']};
const fitLv=()=>FITLV.find(x=>x[0]===st.settings.fitLevel)||null;
const simpleOn=()=>st.settings.trainMode==='simple';
const bigDayN=()=>{const n=+st.settings.bigDay;return n>=0&&n<=6&&st.settings.bigDay!=null?n:6};
const isBigDay=(d=today())=>new Date(d+'T12:00').getDay()===bigDayN();
const movesLog=()=>st.moves&&typeof st.moves==='object'&&!Array.isArray(st.moves)?st.moves:(st.moves={});
const WDAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

// a regular day on the Simple plan: today's workout is the easy moves, not the full routine
const simpleToday=()=>simpleOn()&&!!fitLv()&&!isBigDay()&&!(typeof draft!=='undefined'&&draft);

/* a suggested level from age, height, weight and recent workouts (sex doesn't change where to start) */
function fitSuggest(){const P=prof(),age=+P.age||0,cm=+P.hcm||0,w=+P.w||0,kg=st.settings.unit==='kg'?w:w*0.4536,bmi=cm&&kg?kg/((cm/100)**2):0;
 const since=new Date();since.setDate(since.getDate()-60);const s0=iso(since),n=sessions().filter(s=>s.date>=s0).length+st.walks.filter(x=>x.d>=s0).length/2;
 // the normal level unless your recent workouts say you're ready for more; Gentle is there to pick, never assumed
 let lv='2',why='A good place to start';
 if(n>=24){lv='4';why='Suggested from your recent workouts'}else if(n>=10){lv='3';why='Suggested from your recent workouts'}
 return{lv,why}}

function todayMoves(lv){const L=(FITMOVES[lv]||FITMOVES['1']).map(n=>LIB.find(x=>x.name===n)).filter(Boolean);const k=Math.floor(new Date(today()+'T12:00')/864e5);
 return[0,1,2].map(i=>L[(k*3+i)%L.length]).filter((x,i,a)=>a.indexOf(x)===i)}
const repTxt=x=>x.unit==='min'?`${x.reps} min`:x.unit==='sec'?`${x.reps} sec`:x.unit==='per side'?(x.cat==='Stretch'?`${x.reps} sec per side`:`${x.reps} per side`):`${x.reps} times`;
function wkDays(){const d=new Date(today()+'T12:00'),day=(d.getDay()+6)%7;d.setDate(d.getDate()-day);return[...Array(7)].map((_,i)=>{const x=new Date(d);x.setDate(d.getDate()+i);return iso(x)})}
const movedOn=d=>!!movesLog()[d]||sessOn(d).length>0||st.walks.some(w=>w.d===d&&(+w.m||0)>=10);
function levelUpReady(){const lv=st.settings.fitLevel;if(!lv||lv==='4')return false;const D=[...Array(14)].map((_,i)=>{const x=new Date(today()+'T12:00');x.setDate(x.getDate()-i);return iso(x)});
 return D.filter(d=>movesLog()[d]).length>=10&&(st.settings.lvNudge||'')<D[6]}
const nextLv=lv=>({gentle:'1','1':'2','2':'3','3':'4'})[lv];

/* ---------- the Simple plan card ---------- */
function simpleCardHTML(){const L=fitLv();
 if(!L){const S=fitSuggest();return`<div class="card simplecard" id="simplecard"><h3 style="margin:0 0 4px">Let’s find your level</h3><p class="lab" style="margin:0 0 10px">Pick where you are today. It sets your daily moves, and you can change it any time as you get stronger, older or come back from a break.</p>${lvPickHTML(S)}</div>`}
 const d=today(),done=movesLog()[d],big=isBigDay(),M=todayMoves(L[0]),W=wkDays(),n=W.filter(movedOn).length;
 return`<div class="card simplecard" id="simplecard"><div class="row" style="gap:10px;flex-wrap:nowrap;align-items:center"><img src="img/art/${L[4]}.webp" alt="" class="lvimg"><div style="flex:1;min-width:0"><div class="lab">Simple plan · ${esc(L[1])}</div><h3 style="margin:2px 0 0">${big?'Today is your bigger day':`Today: ${M.length} easy moves, about ${L[3]} minutes`}</h3></div><button class="ghost" data-act="lvopen">Change level</button></div>
 ${big?`<p style="margin:8px 0">Your one bigger day this week. Do the workout below, or take a ${L[0]==='gentle'||L[0]==='1'?20:30}-minute walk. Both count.</p>`:`<ol class="simplemoves">${M.map(x=>`<li><b>${esc(x.name)}</b><span class="tgt">${esc(repTxt(x))}</span><span class="lab">${esc(x.cue)}</span></li>`).join('')}</ol><p class="lab" style="margin:4px 0 8px">Do them once or twice through, then add a few minutes of walking or marching to reach about ${L[3]} minutes. Any amount counts.</p>`}
 ${big?'':done?`<p class="simpledone">✅ Done today. Nice work!</p><button class="wide" data-act="smgo">▶ Do them again</button>`:`<button class="pri wide" data-act="smgo">▶ Guide me through it</button><button class="wide" data-act="movesdone" style="margin-top:8px">I did it</button>`}
 <div class="weekdots" aria-label="Days you moved this week: ${n} of 7">${W.map(x=>`<span class="${movedOn(x)?'on':''}${x===d?' now':''}${isBigDay(x)?' big':''}" title="${x}">${(appLang()==='es'?'LMMJVSD':'MTWTFSS')[W.indexOf(x)]}</span>`).join('')}</div>
 <p class="lab" style="margin:4px 0 0">${n} of 7 days this week. The bigger dot is your bigger day.</p>
 ${levelUpReady()?`<div class="lvup-hint"><p style="margin:0 0 6px">You’ve moved on 10 of the last 14 days. Ready for a little more?</p><button data-act="lvnext">Try ${esc(FITLV.find(x=>x[0]===nextLv(L[0]))[1])}</button> <button class="ghost" data-act="lvstay">Stay here for now</button></div>`:''}
 <button class="ghost" data-act="trainfull" style="margin-top:8px">Switch to the full routines</button></div>`}
function lvPickHTML(S){S=S||fitSuggest();const cur=st.settings.fitLevel;
 return`<div class="lvlist" role="radiogroup" aria-label="Fitness level">${FITLV.map(([k,n,d,m,img])=>`<button class="lvrow" role="radio" aria-checked="${cur===k}" data-act="lvset" data-lv="${k}"><img src="img/art/${img}.webp" alt=""><span><b>${esc(n)}</b>${k===S.lv?` <span class="lvsug">Suggested</span>`:''}<span class="lab"><span>${esc(d)}</span> <span>About ${m} minutes a day.</span></span></span></button>`).join('')}</div>
 <p class="lab" style="margin:8px 0 0"><span>${esc(S.why)}.</span> <span>It’s only a starting point: pick what feels right.</span></p>
 <label class="f" style="margin-top:10px"><span>Your bigger day each week</span><select id="bigday">${WDAYS.map((w,i)=>`<option value="${i}" ${bigDayN()===i?'selected':''}>${w}</option>`).join('')}</select></label>`}
/* ---------- the guided session: one move at a time ----------
   Timed moves count down and move on by themselves; counted moves wait for Done, so nobody is rushed.
   After each round you choose: go again, march for the minutes that are left, or finish. */
const SM_PREP=5000; // time to get into place before a timed move starts counting
let SG=null,smIv=null;
const smSteps=M=>M.flatMap(x=>{const sec=x.unit==='min'?x.reps*60:x.unit==='sec'||(x.unit==='per side'&&x.cat==='Stretch')?+x.reps:0;
 return sec&&x.unit==='per side'?[{x,sec,side:'Right side'},{x,sec,side:'Left side'}]:[{x,sec,side:''}]});
const smLeft=()=>SG.paused||Math.max(0,SG.end-Date.now());
// minutes still to go to reach the level's daily minutes (never more than 10 in one go)
const smMore=()=>{const L=fitLv();return Math.max(2,Math.min(10,Math.round((L?L[3]:10)-(Date.now()-SG.t0)/6e4)))};
function smStart(){const L=fitLv();if(!L||draft)return;mctx();SG={d:today(),t0:Date.now(),round:1,steps:smSteps(todayMoves(L[0])),i:0,rest:false,end:0,paused:0};
 keepAwake(true);clearInterval(smIv);smIv=setInterval(smTick,250);if(tab!=='workout')go('workout');smStep(0)}
// the move, its clock and its buttons should all be on screen without scrolling
function smSee(){const c=document.getElementById('smplay');if(c)c.scrollIntoView({block:'start'});else scrollTo(0,0)}
function smShow(){if(tab==='workout'){render();smSee()}}
// opening Train while being guided (from Home, or coming back) goes to the move too, after the page's own scroll to the top
addEventListener('hashchange',()=>{if(SG)setTimeout(()=>{if(SG&&tab==='workout')smSee()},80)});
function smStep(i){if(i>=SG.steps.length)return SG.last?smFinish():smRest();SG.i=Math.max(0,i);SG.rest=false;SG.paused=0;SG.tick=0;const s=SG.steps[SG.i];
 SG.end=s.sec?Date.now()+s.sec*1000+SM_PREP:0;
 if(MD.ctx)sfx('sfx-go',.6,()=>bell(MD.ctx,MD.ctx.currentTime+.05,440,.12,3));
 say([s.x.name,s.side,s.sec?(s.sec>=120?`${s.sec/60} minutes`:`${s.sec} seconds`):repTxt(s.x),(s.x.cue||'').split('.')[0]].filter(Boolean).join('. ')+'.');smShow()}
function smRest(){SG.rest=true;SG.end=0;SG.paused=0;SG.more=smMore();if(MD.ctx)sfx('sfx-rest',.6,()=>bell(MD.ctx,MD.ctx.currentTime+.05,330,.12,4));
 say('Nice work! Want to keep going?');smShow()}
function smClock(){const s=SG.steps[SG.i],left=smLeft(),prep=left>s.sec*1000;return{prep,txt:prep?String(Math.ceil((left-s.sec*1000)/1000)):fmtClock(left),pct:prep?0:Math.min(100,(1-left/(s.sec*1000))*100)}}
function smTick(){if(!SG)return clearInterval(smIv);if(typeof draft!=='undefined'&&draft)return smStop();if(SG.rest||SG.paused||!SG.end)return;const left=smLeft();if(left<=0)return smStep(SG.i+1);
 const k=smClock(),c=$('#smclock'),b=$('#smbar'),g=$('#smprep');if(c)c.textContent=k.txt;if(b)b.style.width=k.pct+'%';if(g)g.style.visibility=k.prep?'visible':'hidden';
 const n=Math.ceil(left/1000);if(n<=3&&SG.tick!==n){SG.tick=n;if(MD.ctx)sfx('sfx-tick',.5,()=>bell(MD.ctx,MD.ctx.currentTime+.02,660,.06,1))}}
function smStop(){clearInterval(smIv);SG=null;keepAwake(false);try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}}
function smFinish(){const d=SG.d,min=Math.max(1,Math.min(60,Math.round((Date.now()-SG.t0)/6e4))),old=movesLog()[d];smStop();movesLog()[d]={min:Math.max(min,(old&&+old.min)||0)};save();
 if(MD.ctx)sfx('sfx-workout',.7,()=>bell(MD.ctx,MD.ctx.currentTime+.1,330,.25,5));say('Done today. Nice work!');smShow();toast('Moves logged 💪')}
// leaving early: a finished round still counts
function smEnd(){if(SG.rest||SG.round>1||SG.last)return smFinish();smStop();smShow();toast('Stopped. Your moves are here when you want them.')}
function smPlayHTML(){const L=fitLv(),top=l=>`<div class="ex-top"><span class="lab">${l}</span><div class="row" style="gap:6px;flex-wrap:nowrap"><button class="vbtn" data-act="voice" aria-pressed="${!!st.settings.voice}" aria-label="Voice cues ${st.settings.voice?'on':'off'}">${st.settings.voice?'🔊':'🔇'}</button><button class="ghost" data-act="smend" aria-label="End">✕</button></div></div>`;
 if(SG.rest)return`<div class="card smplay" id="smplay">${top('Simple plan · '+esc(L?L[1]:''))}<img src="img/art/${L?L[4]:'still-simple-day'}.webp" alt="" class="smart">
  <h2 style="margin:8px 0 2px">${SG.round>1?'Another round done. Great job!':'That’s one round. Nice work!'}</h2><p class="mut" style="margin:4px 0 12px">Want to keep going? Any amount counts.</p>
  <button class="wide ${SG.round>1?'':'pri'}" data-act="smagain">Go through them once more</button><button class="wide ${SG.round>1?'pri':''}" data-act="smmarch" style="margin-top:8px">March for ${SG.more} more minutes</button><button class="wide ghost" data-act="smfin" style="margin-top:8px">Finish here</button></div>`;
 const S=SG.steps,s=S[SG.i],nx=S[SG.i+1],k=s.sec?smClock():null;
 return`<div class="card smplay" id="smplay">${top(SG.last?'Last part':`Round ${SG.round} · move ${SG.i+1} of ${S.length}`)}
 <div class="bar" style="margin:6px 0 10px"><i style="width:${SG.i/S.length*100}%;background:var(--ok)"></i></div>
 ${picHTML(s.x.name)||`<img src="img/art/${L?L[4]:'still-simple-day'}.webp" alt="" class="smart">`}
 <h2 style="margin:8px 0 2px">${esc(s.x.name)}</h2>${s.side?`<div class="pill" style="font-size:14px">${s.side}</div>`:''}<p class="mut" style="margin:8px 0">${esc(s.x.cue||'')}</p>
 ${k?`<div class="lab" id="smprep" style="visibility:${k.prep?'visible':'hidden'}">Get into place</div><div class="big" id="smclock" style="margin:2px 0 6px">${k.txt}</div><div class="bar"><i id="smbar" style="width:${k.pct}%;background:var(--acc)"></i></div>`:`<div class="big" style="margin:6px 0">${esc(repTxt(s.x))}</div><p class="lab" style="margin:0">Go at your own pace, then tap Done.</p>`}
 <div class="row" style="gap:8px;justify-content:center;margin-top:12px"><button data-act="smprev" ${SG.i?'':'disabled'} aria-label="Previous move">⏮</button>${k?`<button class="pri" data-act="smpause">${SG.paused?'▶ Resume':'⏸ Pause'}</button>`:`<button class="pri" data-act="smnext">✓ Done</button>`}<button data-act="smnext" aria-label="Next move">⏭</button></div>
 ${nx?`<p class="lab" style="margin:12px 0 0"><span>Next:</span> <span>${esc(nx.x.name)}</span>${nx.side?` · <span>${nx.side}</span>`:''}</p>`:''}</div>`}
function smAct(a){if(a==='smgo'){if(draft){go('workout');return true}if(!SG)smStart();else go('workout');return true}
 if(!SG)return false;
 if(a==='smnext')smStep(SG.i+1);else if(a==='smprev')smStep(SG.i-1);
 else if(a==='smpause'){if(SG.paused){SG.end=Date.now()+SG.paused;SG.paused=0}else SG.paused=Math.max(1,smLeft());render()}
 else if(a==='smagain'){SG.round++;smStep(0)}
 else if(a==='smmarch'){const lv=(fitLv()||[])[0],x=LIB.find(e=>e.name===(lv==='gentle'?'Seated marching':'March in place'));SG.last=true;SG.steps=[{x,sec:SG.more*60,side:''}];smStep(0)}
 else if(a==='smfin')smFinish();else if(a==='smend')smEnd();else return false;return true}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act^=sm]');if(b&&/^sm(go|next|prev|pause|again|march|fin|end)$/.test(b.dataset.act)&&smAct(b.dataset.act)){e.stopPropagation();e.preventDefault()}},true);

let lvOpen=false;
function lvShow(){let o=document.getElementById('lvsheet');if(!lvOpen){if(o)o.hidden=true;return}if(!o){o=document.createElement('div');o.id='lvsheet';o.className='tourask';o.setAttribute('role','dialog');o.setAttribute('aria-label','Your fitness level');document.body.appendChild(o)}
 o.hidden=false;o.innerHTML=`<div class="tourcard"><div class="ex-top"><h2 style="margin:0">Your fitness level</h2><button class="ghost" data-act="lvclose" aria-label="Close">✕</button></div><p class="lab" style="margin:4px 0 10px">Everyone starts somewhere. Change this any time.</p>${lvPickHTML()}</div>`}
function fitAct(b){const a=b.dataset.act,S=st.settings;
 if(a==='lvset'){S.fitLevel=b.dataset.lv;if(S.trainMode==null)S.trainMode='simple';save();lvOpen=false;lvShow();render();toast('Level set: '+FITLV.find(x=>x[0]===S.fitLevel)[1]);return true}
 if(a==='lvopen'){lvOpen=true;lvShow();return true}if(a==='lvclose'){lvOpen=false;lvShow();return true}
 if(a==='movesdone'){const L=fitLv();movesLog()[today()]={min:L?L[3]:10};save();render();toast('Moves logged 💪');return true}
 if(a==='lvnext'){const L=fitLv();S.fitLevel=nextLv(L[0]);save();render();toast('Level up! 🌱');return true}
 if(a==='lvstay'){S.lvNudge=today();save();render();return true}
 if(a==='trainfull'){S.trainMode='full';save();render();scrollTo(0,0);toast('Full routines on. The Simple plan is in Plan any time');return true}
 if(a==='trainsimple'){S.trainMode='simple';save();go('workout');scrollTo(0,0);return true}
 return false}
document.addEventListener('click',e=>{const b=e.target.closest('#lvsheet [data-act],#simplecard [data-act],[data-act=trainsimple]');if(b&&fitAct(b)){e.stopPropagation();e.preventDefault()}},true);
document.addEventListener('change',e=>{if(e.target.id==='bigday'){st.settings.bigDay=+e.target.value;save();if(!document.getElementById('lvsheet')||document.getElementById('lvsheet').hidden)render()}});

// Home › Next up on those days
function simpleNextHTML(){const L=fitLv(),done=movesLog()[today()];return`<div class="card next"><div class="lab">Simple plan · ${esc(L[1])}</div><div class="ex-top"><h2>Today’s easy moves</h2><span class="mut" style="white-space:nowrap">~${L[3]} min</span></div>
 <ol class="nlist">${todayMoves(L[0]).map(x=>`<li><span>${esc(x.name)}</span><span class="mut" style="white-space:nowrap">${esc(repTxt(x))}</span></li>`).join('')}</ol>
 ${done?'<p class="simpledone">✅ Done today. Nice work!</p>':''}<button class="${done?'':'pri '}wide" data-act="smgo">▶ ${done?'Do them again':'Guide me through it'}</button></div>`}

/* the Train › Today page: the Simple plan on top; on regular days the full workout folds away below */
{const _v=vWorkout;vWorkout=function(){const r=_v.apply(this,arguments);try{if(!simpleOn()||(typeof draft!=='undefined'&&draft))return r;const w=document.querySelector('#view .wrap');if(!w)return r;
 if(SG){w.innerHTML=smPlayHTML();return r}
 const kids=[...w.children];w.insertAdjacentHTML('afterbegin',simpleCardHTML());
 if(fitLv()&&!isBigDay()){const d=document.createElement('details');d.className='card simplefull';d.innerHTML='<summary><b>Want a full workout anyway?</b></summary>';kids.forEach(k=>d.appendChild(k));w.appendChild(d)}}catch(e){console.warn(e)}return r}}
/* Plan page: a way back to the Simple plan */
{const _p=typeof vPlan==='function'?vPlan:null;if(_p)vPlan=function(){const r=_p.apply(this,arguments);try{if(!simpleOn()){const w=document.querySelector('#view .wrap');if(w&&!w.querySelector('#simpleoffer'))w.insertAdjacentHTML('afterbegin',`<div class="card" id="simpleoffer"><div class="row" style="gap:12px;flex-wrap:nowrap;align-items:center"><img src="img/art/still-simple-day.webp" alt="" class="lvimg" style="width:80px;height:80px"><div style="flex:1;min-width:0"><b>Want it simpler?</b><p class="lab" style="margin:4px 0 8px">The Simple plan is a few easy moves a day and one bigger day a week, set to your level.</p><button data-act="trainsimple">Use the Simple plan</button></div></div></div>`)}}catch(e){}return r}}
/* new people start on the Simple plan */
{const _f=finishWelcome;finishWelcome=function(){const S=st.settings;if(S.trainMode==null&&!sessions().length)S.trainMode='simple';return _f.apply(this,arguments)}}
if(typeof PRIV!=='undefined'&&!PRIV.some(x=>x[0]==='moves'))PRIV.push(['moves','🏃','Daily moves','The days you did your simple moves',()=>Object.keys(st.moves||{}).length,o=>({moves:o.moves}),()=>{st.moves={}}]);
