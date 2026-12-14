/* Littlespring · Fitness levels and the Simple plan.
   The Simple plan is the easiest way to keep moving: a few easy moves every day, and one bigger day a week.
   Pick your level (Littlespring suggests one from your age, height, weight and recent workouts), change it any time,
   and switch to the full routines whenever you like. New people start on the Simple plan. */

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

/* a suggested level from age, height, weight and recent workouts (sex doesn't change where to start) */
function fitSuggest(){const P=prof(),age=+P.age||0,cm=+P.hcm||0,w=+P.w||0,kg=st.settings.unit==='kg'?w:w*0.4536,bmi=cm&&kg?kg/((cm/100)**2):0;
 const since=new Date();since.setDate(since.getDate()-60);const s0=iso(since),n=sessions().filter(s=>s.date>=s0).length+st.walks.filter(x=>x.d>=s0).length/2;
 // the normal level unless your recent workouts say you're ready for more; Gentle is there to pick, never assumed
 let lv='2',why='A good place to start';
 if(n>=24){lv='4';why='Suggested from your recent workouts'}else if(n>=10){lv='3';why='Suggested from your recent workouts'}
 return{lv,why}}

function todayMoves(lv){const L=(FITMOVES[lv]||FITMOVES['1']).map(n=>LIB.find(x=>x.name===n)).filter(Boolean);const k=Math.floor(new Date(today()+'T12:00')/864e5);
 return[0,1,2].map(i=>L[(k*3+i)%L.length]).filter((x,i,a)=>a.indexOf(x)===i)}
const repTxt=x=>x.unit==='min'?`${x.reps} min`:x.unit==='sec'?`${x.reps} sec`:x.unit==='per side'?`${x.reps} per side`:`${x.reps} times`;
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
 ${big?'':done?`<p class="simpledone">✅ Done today. Nice work!</p>`:`<button class="pri wide" data-act="movesdone">I did it</button>`}
 <div class="weekdots" aria-label="Days you moved this week: ${n} of 7">${W.map(x=>`<span class="${movedOn(x)?'on':''}${x===d?' now':''}${isBigDay(x)?' big':''}" title="${x}">${(appLang()==='es'?'LMMJVSD':'MTWTFSS')[W.indexOf(x)]}</span>`).join('')}</div>
 <p class="lab" style="margin:4px 0 0">${n} of 7 days this week. The bigger dot is your bigger day.</p>
 ${levelUpReady()?`<div class="lvup-hint"><p style="margin:0 0 6px">You’ve moved on 10 of the last 14 days. Ready for a little more?</p><button data-act="lvnext">Try ${esc(FITLV.find(x=>x[0]===nextLv(L[0]))[1])}</button> <button class="ghost" data-act="lvstay">Stay here for now</button></div>`:''}
 <button class="ghost" data-act="trainfull" style="margin-top:8px">Switch to the full routines</button></div>`}
function lvPickHTML(S){S=S||fitSuggest();const cur=st.settings.fitLevel;
 return`<div class="lvlist" role="radiogroup" aria-label="Fitness level">${FITLV.map(([k,n,d,m,img])=>`<button class="lvrow" role="radio" aria-checked="${cur===k}" data-act="lvset" data-lv="${k}"><img src="img/art/${img}.webp" alt=""><span><b>${esc(n)}</b>${k===S.lv?` <span class="lvsug">Suggested</span>`:''}<span class="lab"><span>${esc(d)}</span> <span>About ${m} minutes a day.</span></span></span></button>`).join('')}</div>
 <p class="lab" style="margin:8px 0 0"><span>${esc(S.why)}.</span> <span>It’s only a starting point: pick what feels right.</span></p>
 <label class="f" style="margin-top:10px"><span>Your bigger day each week</span><select id="bigday">${WDAYS.map((w,i)=>`<option value="${i}" ${bigDayN()===i?'selected':''}>${w}</option>`).join('')}</select></label>`}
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

/* the Train › Today page: the Simple plan on top; on regular days the full workout folds away below */
{const _v=vWorkout;vWorkout=function(){const r=_v.apply(this,arguments);try{if(!simpleOn()||(typeof draft!=='undefined'&&draft))return r;const w=document.querySelector('#view .wrap');if(!w)return r;
 const kids=[...w.children];w.insertAdjacentHTML('afterbegin',simpleCardHTML());
 if(fitLv()&&!isBigDay()){const d=document.createElement('details');d.className='card simplefull';d.innerHTML='<summary><b>Want a full workout anyway?</b></summary>';kids.forEach(k=>d.appendChild(k));w.appendChild(d)}}catch(e){console.warn(e)}return r}}
/* Plan page: a way back to the Simple plan */
{const _p=typeof vPlan==='function'?vPlan:null;if(_p)vPlan=function(){const r=_p.apply(this,arguments);try{if(!simpleOn()){const w=document.querySelector('#view .wrap');if(w&&!w.querySelector('#simpleoffer'))w.insertAdjacentHTML('afterbegin',`<div class="card" id="simpleoffer"><div class="row" style="gap:12px;flex-wrap:nowrap;align-items:center"><img src="img/art/still-simple-day.webp" alt="" class="lvimg" style="width:80px;height:80px"><div style="flex:1;min-width:0"><b>Want it simpler?</b><p class="lab" style="margin:4px 0 8px">The Simple plan is a few easy moves a day and one bigger day a week, set to your level.</p><button data-act="trainsimple">Use the Simple plan</button></div></div></div>`)}}catch(e){}return r}}
/* new people start on the Simple plan */
{const _f=finishWelcome;finishWelcome=function(){const S=st.settings;if(S.trainMode==null&&!sessions().length)S.trainMode='simple';return _f.apply(this,arguments)}}
if(typeof PRIV!=='undefined'&&!PRIV.some(x=>x[0]==='moves'))PRIV.push(['moves','🏃','Daily moves','The days you did your simple moves',()=>Object.keys(st.moves||{}).length,o=>({moves:o.moves}),()=>{st.moves={}}]);
