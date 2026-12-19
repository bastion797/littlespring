/* 12.97: home-screen widgets that log without opening the app.
   Today: water, your chosen habits, mood, a weight stepper, meal voice notes and a Bedtime button.
   Quick bar: four buttons you pick. Sprig: just him; tap to talk, and he winks when you're done.
   Taps on the home screen wait in a small encrypted list on the phone; the app adds them here the next time it opens. */
const WGMEAL={b:'breakfast',l:'lunch',d:'dinner',s:'snack'},WGMEALN={breakfast:'Breakfast',lunch:'Lunch',dinner:'Dinner',snack:'Snack',any:'Any meal'};
// a note from the Sprig widget isn't tied to a meal yet: suggest one from the time it was said
const mnGuess=n=>{const h=new Date(n.t||Date.now()).getHours();return h>=4&&h<11?'breakfast':h<15?'lunch':h>=17&&h<22?'dinner':'snack'};
const wgT=x=>typeof t==='function'?t(x):x;
function wgHabs(){const L=H.hlist(),S=st.settings,ids=(Array.isArray(S.wgHabs)&&S.wgHabs.length?S.wgHabs:L.map(x=>x.id)).filter(id=>L.some(x=>x.id===id));return ids.slice(0,4).map(id=>L.find(x=>x.id===id))}
const WGQOPT=()=>[['water','+ Water'],['walk','+10 min walk'],['meal','Note a meal'],['say','Say it'],['bed','Bedtime'],...H.hlist().map(x=>['hab:'+x.id,x.name])];
function wgQuick(){const S=st.settings,L=H.hlist(),ok=k=>WGQOPT().some(o=>o[0]===k);
 const def=['water','walk',L[0]?'hab:'+L[0].id:'meal','say'];let Q=Array.isArray(S.wgQuick)&&S.wgQuick.length===4?S.wgQuick.slice():def;
 return Q.map((k,i)=>ok(k)?k:def[i])}
function wgLastW(){const W=st.weights.slice().sort((a,b)=>a.d<b.d?-1:1);return W.length?+W[W.length-1].w:0}
function wgSleepLine(){const L=st.sleep.filter(x=>x.d>=addD(today(),-1)).sort((a,b)=>a.d<b.d?-1:1),x=L[L.length-1];
 if(!x)return wgT('No night logged yet');const h=Math.floor(x.h),m=Math.round((x.h-h)*60);return wgT('Last night')+': '+h+' h'+(m?' '+m+' m':'')}
// 14.7: everything else the Android app shows by itself (lock screen, notifications, night mode, alarm, crash screen), sent along in the app's language
const WG_NATIVE=['Unlock Littlespring','Littlespring is locked','Sprig is keeping your data safe.','Unlock with your fingerprint, face or screen lock.','Unlock','Sprig, asleep','Use your fingerprint, face or screen lock','Change app lock timing','Turn on app lock','Turn off app lock',
 'Night mode','Smart alarm','Smart alarm between {x} and {x}','Alarm at {x}','Tracking your night','Good night','Stop night mode','Good morning','Time to wake up gently.','I’m up','Snooze {n} min',
 'Sounds playing','Play and stop sleep sounds, meditation and yoga from the notification and lock screen','Playing','Paused','Pause','Play','Stop',
 'Walk tracking','Shows while Littlespring is tracking a walk','{n} min · {n} steps','Walk in progress','Stop and save',
 'Littlespring hit a problem','Tap Copy and paste this into the chat with Claude so it can be fixed.','No crash details were saved.','Copy','Copied','Share','Share crash report','Try again'];
function wgBundle(){const d=today(),hd=H.habits()[d]||{},S=st.settings,mo=(moods().find(x=>x.d===d)||{}).m||0;
 const notes={};(st.mealNotes||[]).filter(n=>n.d===d).forEach(n=>{notes[n.ml]=(notes[n.ml]||0)+1});
 const QL=Object.fromEntries(WGQOPT());
 return{day:d,goal:stepGoal(),w:waterOn(d),wt:waterGoal(),hide:!!S.wgHide,buzz:!S.wgNoBuzz,unit:S.unit==='kg'?'kg':'lb',wlast:wgLastW(),mood:mo,
  habs:wgHabs().map(x=>({id:x.id,n:x.name,on:!!hd['u_'+x.id]})),notes,sleep:wgSleepLine(),meal:mealByTime(),voiceDlg:S.voiceCloud===true,lang:typeof speechLang==='function'?speechLang():'',applang:S.lang&&typeof langOK==='function'&&langOK(S.lang)&&typeof speechLang==='function'?speechLang():'',
  quick:wgQuick().map(k=>({k,l:wgT(QL[k]||k)})),
  L:Object.fromEntries([['Today'],['Water'],['Habits'],['Mood'],['Weight'],['Food'],['Sleep'],['Undo'],['Say it'],['Bedtime'],['✓ Save'],['Breakfast'],['Lunch'],['Dinner'],['Snack'],['Pick habits in the app'],
   ['{n} of {m} glasses'],['{n} of {m} steps'],['Added 1 glass'],['Took away 1 glass'],['{x} done'],['{x} not done'],['Mood set to {n} of 5'],['Weight saved: {x}'],['Tap Save to log {x}'],['+10 min walk added'],['Note saved for {x}'],
   ['Taps here are added when you open Littlespring'],['Say what you had for {x}'],['Or type it'],['Save note'],['Cancel'],['Listening…'],['Tap to talk'],['Done'],['Microphone is off for Littlespring'],['Use Android’s speech'],['Note a meal'],['Mood'],['What did you eat?'],['Meal note saved'],['Any meal'],['+ Water'],['+10 min walk'],...WG_NATIVE.map(k=>[k])].map(([k])=>[k,wgT(k)]))}}
// what goes to the widgets: the old fields (older Android app) and the full bundle
{const _w=natWidget;natWidget=function(){_w.apply(this,arguments);if(!XOK())return;clearTimeout(natWidget._t);natWidget._t=setTimeout(()=>{try{const B=wgBundle(),d=B.day,k=Math.round(foodSum(d,'k')||0),p=Math.round(foodSum(d,'p')||0);
 nat('LSExtras','setWidget',{day:d,line:'',goal:B.goal,k,kt:+st.settings.kcalT||0,p,pt:+st.settings.protT||0,w:B.w,wt:B.wt,tip:'',json:JSON.stringify(B)}).catch(()=>{})}catch(e){}},900)}}
// apply what was tapped on the home screen
function wgApply(E){let n=0;const by=[];
 E.forEach(e=>{try{const d=/^\d{4}-\d\d-\d\d$/.test(e.d||'')?e.d:today();
  if(e.t==='water'&&+e.n){waterAdd(Math.max(-20,Math.min(20,+e.n)),d);n++}
  else if(e.t==='hab'&&e.id){const h=hday(d);if(e.on)h['u_'+e.id]=1;else delete h['u_'+e.id];n++}
  else if(e.t==='mood'&&+e.m>=1&&+e.m<=5){const M=moods();let m=M.find(x=>x.d===d);if(!m){m={d};M.push(m)}m.m=+e.m;n++}
  else if(e.t==='weight'&&+e.w>0){st.weights=st.weights.filter(x=>x.d!==d);st.weights.push({d,w:Math.round(+e.w*10)/10});n++}
  else if(e.t==='walk'&&+e.m>0){const w=st.walks.find(x=>x.d===d);w?w.m+=+e.m:st.walks.push({d,m:+e.m});n++}
  else if(e.t==='note'&&e.x&&WGMEALN[e.ml]){(st.mealNotes||(st.mealNotes=[])).push({id:nid(),d,ml:e.ml,x:String(e.x).slice(0,600),t:+e.at||Date.now()});by.push(e.ml);n++}}catch(x){}});
 if(n){save();render();toast(by.length?wgT('Your meal note is waiting in Eat. Tap “Turn into food logs”'):wgT('{n} added from your home screen').replace('{n}',n))}return n}
// replaces the water-only pickup; an older Android app still hands over water the old way
natWidgetWater=async function(){if(!XOK())return;let r=null;try{r=await nat('LSExtras','widgetEvents')}catch(e){r=null}
 if(r&&typeof r.ev==='string'){let E=[];try{E=JSON.parse(r.ev||'[]')}catch(e){}if(Array.isArray(E)&&E.length)wgApply(E);return}
 try{const o=await nat('LSExtras','takeWidgetWater');if(o&&o.n>0){waterAdd(o.n,o.day||today());save();toast(`💧 ${o.n} glass${o.n>1?'es':''} added from your home screen`);render()}}catch(e){}};

/* ---------- meal notes: said on the home screen, turned into food here ---------- */
let mnPending=null;
function mealNotesHTML(){const N=(st.mealNotes||[]).slice().sort((a,b)=>a.t-b.t);if(!N.length)return'';
 return`<div class="card" id="mealnotes"><h3>Meal notes from your home screen</h3><p class="lab" style="margin:2px 0 8px">You said these on the widget. Turn each one into food logs when you’re ready.</p>
 ${N.map(n=>`<div class="mnote" style="border-top:1px solid var(--line);padding:8px 0"><div class="lab">${esc(t(WGMEALN[n.ml]||'Snack'))}${n.d!==today()?' · '+esc(fmtD(n.d)):''}</div><p style="margin:2px 0 6px">“${esc(n.x)}”</p>${n.ml==='any'?`<div class="lab" style="margin:0 0 4px">Which meal was it?</div><div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:6px">${['breakfast','lunch','dinner','snack'].map(m=>`<button class="chip" data-act="mnml" data-id="${esc(n.id)}" data-m="${m}" aria-pressed="${(n.pick||mnGuess(n))===m}">${esc(t(WGMEALN[m]))}</button>`).join('')}</div>`:''}
  <div class="row" style="gap:6px;flex-wrap:wrap"><button class="pri" data-act="mnconv" data-id="${esc(n.id)}">Turn into food logs</button><button class="ghost del" data-act="mndel" data-id="${esc(n.id)}" aria-label="Delete this note">✕</button></div></div>`).join('')}</div>`}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(tab==='food'&&!document.getElementById('mealnotes')){const h=mealNotesHTML();if(h){const w=document.querySelector('#view .wrap'),h1=w&&w.querySelector('h1');h1?h1.insertAdjacentHTML('afterend',h):w&&w.insertAdjacentHTML('afterbegin',h)}}}catch(e){}return r}}
V0.addEventListener('click',e=>{const c=e.target.closest('[data-act=mnml]');if(c){const n=(st.mealNotes||[]).find(x=>x.id===c.dataset.id);if(n){n.pick=c.dataset.m;save();render()}return}});
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=mnconv],[data-act=mndel]');if(!b)return;const N=st.mealNotes||[],n=N.find(x=>x.id===b.dataset.id);if(!n)return;
 if(b.dataset.act==='mndel'){const U=snap();st.mealNotes=N.filter(x=>x!==n);save();render();U('Note deleted');return}
 mnPending=n.id;fdMealPick=n.ml==='any'?(n.pick||mnGuess(n)):n.ml;fdMealAt=Date.now();foodDay=n.d<today()?n.d:null;qaOpen('voice');qaFood=null;qaRender();
 loadBigFoods().then(()=>{const B=bestHeard([n.x]);qaFood={txt:n.x,items:B?B.items:parseSpokenFood(n.x)};qaRender()})});
// once the foods are added, the note is done
document.addEventListener('click',e=>{if(!mnPending||!e.target.closest('#qabox [data-q=vadd]'))return;const id=mnPending;
 setTimeout(()=>{const q=document.getElementById('qa');if(q&&q.hidden){st.mealNotes=(st.mealNotes||[]).filter(x=>x.id!==id);mnPending=null;save();render()}},0)},true);
document.addEventListener('click',e=>{if(mnPending&&e.target.closest('#qabox [data-q=close]'))mnPending=null},true);

/* ---------- Bedtime (from the widget) and Sprig ---------- */
let wgSprig=false;
function wgRoute(){const h=location.hash.slice(1);
 if(h==='bedtime'){if(typeof bedGo==='function'){history.replaceState(null,'',location.pathname+location.search+'#body');bedGo()}else{bodyMode='sleep';go('body');setTimeout(()=>{const b=document.querySelector('[data-act=nightgo]');if(b){b.scrollIntoView({block:'center'});b.click()}else toast(wgT('Night tracking needs the newest Android app'))},900)}}
 if(h==='sprig'){wgSprig=true;setTimeout(()=>{try{history.replaceState(null,'','#'+(typeof tab!=='undefined'&&tab?tab:'home'));qaOpen('menu');const x=document.querySelector('#qabox [data-q=say]');x&&x.click()}catch(e){}},450)}}
addEventListener('hashchange',wgRoute);setTimeout(wgRoute,0);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&wgSprig&&typeof XOK==='function'&&XOK()){wgSprig=false;nat('LSExtras','sprigWink').catch(()=>{})}});

/* ---------- Me › Settings: Home-screen widgets ---------- */
function widgetSetHTML(){if(typeof NATIVE==='undefined'||!NATIVE)return'';const S=st.settings,L=H.hlist(),on=wgHabs().map(x=>x.id),Q=wgQuick(),O=WGQOPT();
 return`<div class="card" id="wgset"><h3>Home-screen widgets</h3><p class="lab" style="margin:2px 0 8px">Add them by pressing and holding your home screen, then Widgets › Littlespring. Taps on a widget log right away, without opening the app.</p>
 <div class="lab" style="margin:6px 0 4px">Habits on the Today widget (up to 4)</div>${L.length?`<div class="chips">${L.map(x=>`<button class="chip" data-act="wghab" data-id="${esc(x.id)}" aria-pressed="${on.includes(x.id)}">${esc(x.name)}</button>`).join('')}</div>`:`<p class="lab" style="margin:0">Add habits in Mind › Habits first.</p>`}
 <div class="lab" style="margin:10px 0 4px">Quick bar buttons</div><div class="grid" style="grid-template-columns:1fr 1fr;gap:6px">${Q.map((k,i)=>`<label class="f" style="margin:0"><span>Button ${i+1}</span><select data-wgq="${i}">${O.map(([v,l])=>`<option value="${esc(v)}" ${v===k?'selected':''}>${esc(l)}</option>`).join('')}</select></label>`).join('')}</div>
 <label class="row" style="gap:8px;margin-top:10px;flex-wrap:nowrap"><input type="checkbox" data-wgset="buzz" ${S.wgNoBuzz?'':'checked'} style="width:22px;min-height:22px"><span>Short buzz when you tap a widget</span></label>
 <label class="row" style="gap:8px;margin-top:6px;flex-wrap:nowrap"><input type="checkbox" data-wgset="hide" ${S.wgHide?'checked':''} style="width:22px;min-height:22px"><span>Hide numbers on widgets<br><span class="lab">Ticks, bars and mood faces stay; numbers show as dots</span></span></label></div>`}
{const _l=natLockHTML;natLockHTML=function(){return _l.apply(this,arguments)+widgetSetHTML()}}
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=wghab]');if(!b)return;const S=st.settings;let A=wgHabs().map(x=>x.id);const id=b.dataset.id;
 if(A.includes(id))A=A.filter(x=>x!==id);else{if(A.length>=4){toast('Up to 4 habits fit on the widget');return}A.push(id)}S.wgHabs=A.length?A:['_none'];save();render()});
V0.addEventListener('change',e=>{const t2=e.target;if(t2.dataset.wgq!=null){const Q=wgQuick();Q[+t2.dataset.wgq]=t2.value;st.settings.wgQuick=Q;save();render();return}
 if(t2.dataset.wgset==='buzz'){st.settings.wgNoBuzz=!t2.checked;save();natWidget()}else if(t2.dataset.wgset==='hide'){st.settings.wgHide=t2.checked;save();natWidget()}});
