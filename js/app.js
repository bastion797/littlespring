/* Littlespring · Navigation, Me page, updates and startup. Loaded in order by index.html; all files share one global scope. */
/* ---------- v12: groups, subnav, Me ---------- */
const GROUPS={home:['home'],train:['workout','plan','library','history','progress','timer'],eat:['food','meals'],body:['body'],mind:['mind'],hub:['hub'],me:['me','garden','report','changes','help']};
const SUBS={train:[{p:'workout',l:'Today'},{p:'plan',l:'Plan'},{p:'library',l:'Exercises'},{p:'history',l:'History'},{p:'progress',l:'Progress'},{p:'timer',l:'Timer'}],
 eat:[{p:'food',l:'Food log'},{p:'meals',l:'Meal plan',mm:'plan'},{p:'meals',l:'Cook days',mm:'cook'},{p:'meals',l:'Recipes',mm:'recipes'},{p:'meals',l:'Grocery list',mm:'grocery'}],
 body:[{p:'body',l:'Weight',bm:'weight'},{p:'body',l:'Sleep',bm:'sleep'},{p:'body',l:'Yoga',bm:'yoga'},{p:'body',l:'Pain',bm:'back'},{p:'body',l:'Care',bm:'care'},{p:'body',l:'Photos',bm:'photos'}],
 hub:[{p:'hub',l:'Overview',hm:'over'},{p:'hub',l:'Stats & reports',hm:'stats'},{p:'hub',l:'Challenges',hm:'chal'},{p:'hub',l:'Vitals',hm:'vitals'}],
 mind:[{p:'mind',l:'Meditate',nm:'med'},{p:'mind',l:'Mood',nm:'mood'},{p:'mind',l:'Gratitude',nm:'grat'},{p:'mind',l:'Habits',nm:'habits'},{p:'mind',l:'Journal',nm:'notes'}],
 me:[{p:'me',l:'Settings'},{p:'garden',l:'Sprig’s garden'},{p:'report',l:'Monthly report'},{p:'changes',l:'What’s new'},{p:'help',l:'Help'}]};
const lastPage={};let meOpen=null;
const groupOf=p=>Object.keys(GROUPS).find(g=>GROUPS[g].includes(p))||'home';
let hubMode='over';
const subActive=x=>x.p===tab&&(!x.mm||x.mm===mealMode)&&(!x.bm||x.bm===bodyMode)&&(!x.nm||x.nm===mindMode)&&(!x.hm||x.hm===hubMode);
function vFoodPage(){$('#view').innerHTML=`<div class="wrap"><h1>Food log</h1><div id="bodyc"></div></div>`;vFood()}
function profileDone(){const p=prof();return !!(+p.age&&+p.hcm&&+p.w&&st.settings.kcalT)}
function meSummary(){const p=prof(),kt=st.settings.kcalT,pt=st.settings.protT,FS=fillSet(),gl=(goals().find(x=>+x[0]===+p.goal)||[0,'Not set'])[1],
 Dn=(DIETS.find(d=>d[0]===(st.settings.diet||''))||[0,'Everything'])[1],N={MO:'Mon',TU:'Tue',WE:'Wed',TH:'Thu',FR:'Fri',SA:'Sat',SU:'Sun'},days=(st.settings.days||[]);
 return [['Goal',gl],['Daily calories',kt?Number(kt).toLocaleString()+' limit'+(kLo()?' · '+kLo().toLocaleString()+' faster':''):'Not set'],['Daily protein',pt?pt+' g':'Not set'],['Goal weight',st.settings.goal?st.settings.goal+' '+st.settings.unit:'Not set'],
  ['Training',(st.settings.target||1)+'× a week'+(days.length?' · '+['MO','TU','WE','TH','FR','SA','SU'].filter(d=>days.includes(d)).map(d=>N[d]).join(', '):'')],['Eating',Dn+(fprefs().some(f=>f.l!=='normal')?' · '+fprefs().filter(f=>f.l!=='normal').map(f=>({none:'no ',less:'less ',more:'more '})[f.l]+f.n).join(', '):'')+' · '+(MEALS.filter(([s])=>FS.includes(s)).map(x=>x[1]).join(', ')||'no meals')]]}
let meSecOpen={goals:1};
function meSec(k,l,first){return (first?'':'</div></details>')+`<details class="mesec" data-sec="${k}" ${meSecOpen[k]?'open':''}><summary><span>${l}</span><span class="lab">▾</span></summary><div>`}
function vMe(){if(meOpen==='badges')meSecOpen.prog=1;const P=st.plan,u=esc(st.settings.unit),done=profileDone();
 $('#view').innerHTML=`<div class="wrap"><h1>Me</h1>
 <div class="card mesum"><div class="ex-top"><b>Your goals</b>${done?'<span class="lab">✓ Set up</span>':''}</div><div class="sumg">${meSummary().map(([l,v])=>`<div><span class="lab">${esc(l)}</span><b>${esc(v)}</b></div>`).join('')}</div>
  ${done?'':'<p class="lab" style="margin:10px 0 0">Fill in the three steps below. It takes about 2 minutes, and the app uses it everywhere.</p>'}</div>
 ${autopilotHTML()}
 ${typeof syncCardHTML==='function'?syncCardHTML():''}
 ${typeof langHTML==='function'?langHTML():''}${meSec('goals','🎯 Goals and calories',1)}${ncCardHTML()}
 ${calcHTML()}
 <div class="card"><div class="grid"><label class="f" style="margin:0"><span>Goal weight (${u})</span><input id="goal" inputmode="decimal" value="${esc(st.settings.goal??'')}" placeholder="Optional"></label>
 <div></div><label class="f" style="margin:0"><span>Daily calorie limit</span><input id="kt" inputmode="numeric" value="${esc(st.settings.kcalT??'')}"></label><label class="f" style="margin:0"><span>Faster-loss target</span><input id="kl" inputmode="numeric" value="${esc(st.settings.kcalLo??'')}" placeholder="Optional"></label><label class="f" style="margin:0"><span>Protein / day (g)</span><input id="pt" inputmode="numeric" value="${esc(st.settings.protT??'')}"></label></div>
 <p class="lab" style="margin:8px 0 0">Stay under the limit every day. On days you can, aim for the lower faster-loss target. The calculator fills these for you, or type your own.</p>${st.settings.kcalLo&&st.settings.kcalT&&+st.settings.kcalLo>=+st.settings.kcalT?'<p class="lab" style="color:var(--warn);margin:6px 0 0">The faster-loss target should be lower than the limit.</p>':''}</div>
 ${eatBackHTML()}${meSec('train','🏋️ Training')}
 ${treatSetHTML()}
 ${wuSetHTML()}
 <div class="card"><div class="lab">Equipment you have</div><div style="margin-top:6px">${eqChips()}</div></div>
 <div class="card"><div class="grid"><label class="f" style="margin:0"><span>Workouts per week</span><input data-s="target" inputmode="numeric" value="${esc(st.settings.target)}"></label>
  <label class="f" style="margin:0"><span>Rest between sets (sec)</span><input data-s="rest" inputmode="numeric" value="${esc(P.rest)}"></label></div>
 <div class="grid" style="margin-top:10px"><label class="f" style="margin:0"><span>Program phase</span><select data-s="phase">${[1,2,3].map(n=>`<option value="${n}" ${st.settings.phase==n?'selected':''}>${PHASES[n].t}</option>`).join('')}</select></label>
  <label class="f" style="margin:0"><span>After each workout</span><select data-s="rot"><option value="" ${st.settings.rot?'':'selected'}>Keep this plan</option><option value="ab" ${st.settings.rot?'selected':''}>Alternate Full Body A and B</option></select></label></div>
 <label class="f"><span>Your dumbbell weights (${u}), used by the + and − buttons</span><input data-s="dbw" value="${esc(dbList().join(', '))}" inputmode="decimal"></label>
 <div class="row" style="justify-content:space-between"><span>Spoken cues during workouts and timers</span><button class="vbtn" data-act="voice" aria-pressed="${!!st.settings.voice}" aria-label="Voice cues ${st.settings.voice?'on':'off'}">${st.settings.voice?'🔊 On':'🔇 Off'}</button></div>
 <p class="lab" style="margin:8px 0 0">Change the exercises themselves in <a href="#plan">Train → Plan</a>.</p></div>
 ${meSec('vac','🎒 Vacation mode')}${typeof vacHTML==='function'?vacHTML():''}${meSec('rem','⏰ Reminders')}${typeof notifHTML==='function'?notifHTML():natNotifHTML()}${reminderCard()}${moreRemHTML()}
 ${meSec('eat','🥗 Eating')}
 <div class="card">${planSetHTML(1)}</div>${nutSetHTML()}
 ${meSec('look','🎨 Appearance and layout')}${lookHTML()}${layoutHTML()}${meSec('prog','🏅 Progress')}
 <details class="card" ${meOpen==='badges'?'open':''}><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;justify-content:space-between"><b>Level ${progress().level} · badges</b><span class="mut">▾</span></summary>${badgesHTML()}</details>
 ${meSec('data','💾 Your data')}
 ${typeof sbLinkHTML==='function'?sbLinkHTML():''}
 <div class="card" id="backup"><h3>Backup</h3><p class="mut" style="font-size:14px">Your data is saved on this phone only. Uninstalling the app or clearing Chrome’s data erases it, so share a backup each week (Google Drive works well). It also moves your data to another phone.</p>${typeof atRestNote==='function'?atRestNote():''}
 <div class="row"><button class="pri" data-act="share">Share backup</button><button data-act="download">Download</button><button data-act="copy">Copy</button><label class="btn" style="display:inline-flex;align-items:center">Restore from file<input type="file" id="imp" accept=".json,.txt,application/json" hidden></label></div>
 <p class="lab" style="margin-top:8px">${st.settings.lastBackup?'Last backup: '+fmtD(iso(new Date(st.settings.lastBackup))):'No backup yet'}</p>
 <details><summary class="lab" style="cursor:pointer;min-height:40px;display:flex;align-items:center">Restore from pasted text</summary><textarea id="paste" aria-label="Paste backup text here"></textarea><button data-act="paste" style="margin-top:6px">Restore</button></details></div>
 <div class="card"><label class="row" style="gap:8px"><input type="checkbox" id="autobk" ${st.settings.autoBk?'checked':''} style="width:22px;min-height:22px"> Save a backup file to Downloads automatically once a week</label><p class="lab" style="margin:6px 0 0">Happens when you open the app. Move the file to Google Drive now and then so it survives a lost phone.</p></div>
 ${natBkHTML()}${natLockHTML()}<div class="card"><a href="#report" data-act="sub" data-p="report">📊 Monthly report</a></div>
 ${meSec('about','ℹ️ About and sharing')}<div class="card" style="text-align:center"><b data-act="dbgtap" style="cursor:default;-webkit-user-select:none;user-select:none">Littlespring ${esc(APP_VER)}</b><p class="lab" style="margin:4px 0 10px">${esc(APP_NOTE)}</p><button class="pri" data-act="chkupd">Check for updates</button> <a class="btn" href="#changes">What’s new</a>${natAboutHTML()}<p class="lab" style="margin:10px 0 0">Ingredient data from the USDA FoodData database. Packaged food data from <a href="https://world.openfoodfacts.org" target="_blank" rel="noopener">Open Food Facts</a> (Open Database License).</p><button class="ghost" data-act="credopen" style="margin-top:8px">📜 Credits and data sources</button>
 <p class="lab" style="margin:8px 0 0">The app also checks by itself each time you open it.</p>${typeof DBG!=='undefined'&&DBG.on?'<button class="ghost" data-act="dbgopen" style="margin-top:8px">🐞 Debug mode is on · Open</button>':''}</div>
 ${typeof tipHTML==='function'?tipHTML():''}<div class="card"><h3>Share Littlespring</h3><p class="lab" style="margin:2px 0 8px">It’s free and works on any phone. Each person’s data stays on their own phone.</p><button class="pri" data-act="shareapp">Send the link to a friend</button>
 <details style="margin-top:8px"><summary class="lab" style="cursor:pointer;min-height:36px;display:flex;align-items:center">How to install it on a phone</summary><p style="margin:6px 0"><b>Android (Chrome):</b> open the link, tap ⋮ then <i>Add to Home screen</i> or <i>Install app</i>.</p><p style="margin:6px 0"><b>iPhone (Safari):</b> open the link, tap the Share button then <i>Add to Home Screen</i>.</p></details>
 <button class="ghost" data-act="rewz" style="margin-top:6px">Run the setup again</button></div></div></details></div>`;
 if(meOpen==='badges'){meOpen=null;setTimeout(()=>document.querySelector('details[open]')?.scrollIntoView({block:'start'}),0)}}
V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act=sub]');if(!b)return;
 if(b.dataset.mm){mealMode=b.dataset.mm;mealRecipe=null;mealPick=null;recEdit=null}if(b.dataset.bm)bodyMode=b.dataset.bm;if(b.dataset.nm)mindMode=b.dataset.nm;if(b.dataset.hm)hubMode=b.dataset.hm;
 go(b.dataset.p);scrollTo(0,0)});
$('#subnav').addEventListener('click',ev=>{const b=ev.target.closest('[data-act=sub]');if(!b)return;
 if(b.dataset.mm){mealMode=b.dataset.mm;mealRecipe=null;mealPick=null;recEdit=null}if(b.dataset.bm)bodyMode=b.dataset.bm;if(b.dataset.nm)mindMode=b.dataset.nm;if(b.dataset.hm)hubMode=b.dataset.hm;
 go(b.dataset.p);scrollTo(0,0)});
/* ---------- v14: updates ---------- */
let swReg=null,updating=false;const hadCtrl=!!(navigator.serviceWorker&&navigator.serviceWorker.controller);
if(navigator.serviceWorker)navigator.serviceWorker.addEventListener('controllerchange',()=>{if(updating||!hadCtrl)return;$('#upd').hidden=false;$('#updB').onclick=()=>{$('#upd').hidden=true;toast('Updating…');reloadFresh()}});
async function getReg(){if(!('serviceWorker' in navigator))return null;try{swReg=swReg||await navigator.serviceWorker.getRegistration()}catch(e){}return swReg}
const waitActive=w=>new Promise(res=>{if(!w||w.state==='activated')return res();const t=setTimeout(res,10000);w.addEventListener('statechange',()=>{if(w.state==='activated'||w.state==='redundant'){clearTimeout(t);res()}})});
function reloadFresh(){location.replace(location.pathname+'?u='+Date.now()+location.hash)}
async function applyUpdate(w){updating=true;toast('Updating…');try{w&&w.postMessage('skip')}catch(e){}await waitActive(w);reloadFresh()}
async function checkUpdate(manual){
 if(typeof LSAPK!=='undefined'&&LSAPK&&typeof natWebCheck==='function')return natWebCheck(manual);   // 15.0: the Android app updates its own copy
 if(!navigator.onLine){manual&&toast('You’re offline. Connect to the internet and try again.');return}
 const r=await getReg();if(!r){manual&&toast('Checking…');if(manual)setTimeout(reloadFresh,400);return}
 manual&&toast('Checking for updates…');
 try{await r.update()}catch(e){manual&&toast('Couldn’t reach the update server. Try again in a moment.');return}
 const w=r.installing||r.waiting;
 if(!w){manual&&toast('You’re on the latest version ('+APP_VER+').');return}
 if(manual)applyUpdate(w);else{$('#upd').hidden=false;$('#updB').onclick=()=>{$('#upd').hidden=true;updWithApp(w)};
  // in the Android app, also look for a new app build right away, so the bar can say so
  if(typeof NATIVE!=='undefined'&&NATIVE&&typeof natCheckUpdate==='function')natCheckUpdate(true,true).then(()=>{if(NS.upd){const t=$('#upd small');if(t)t.textContent=updT('New features and a new Android app')}}).catch(()=>{})}}
const updT=s=>typeof t==='function'?t(s):s;
// 12.93: one tap on Update also checks for a new Android app build and offers to install it, so you don't have to dig in Me
async function updWithApp(w){
 if(typeof NATIVE!=='undefined'&&NATIVE&&typeof natCheckUpdate==='function'){try{await natCheckUpdate(true,true)}catch(e){}
  if(NS.upd&&await ask(updT('This update needs the new Android app too (build {n}). Download and install it now? Your data stays.').replace('{n}',NS.upd.b),updT('Download'))){
   toast(updT('Downloading. Open the file when it finishes to install.'));location.href=NS.upd.url;setTimeout(()=>{if(w)applyUpdate(w)},2500);return}}
 if(w)applyUpdate(w);else if(typeof LSAPK!=='undefined'&&LSAPK&&typeof natWebApply==='function')natWebApply()}
// One button checks everything: the Android app (if you're in it) and the app's pages.
async function checkAllUpdates(){if(typeof NATIVE!=='undefined'&&NATIVE&&typeof natCheckUpdate==='function'){toast('Checking for updates…');await natCheckUpdate(true,true);
  if(NS.upd){if(await ask(`A new Android app is ready (build ${NS.upd.b}, you have ${NS.info&&NS.info.build||'an older one'}). Download and install it now? Your data stays.`,'Download')){toast('Downloading. Open the file when it finishes to install.');location.href=NS.upd.url}return}}
 checkUpdate(true)}
V0.addEventListener('click',ev=>{if(ev.target.closest('[data-act=chkupd],[data-act=natchk]'))checkAllUpdates()});
setTimeout(()=>checkUpdate(false),4000);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&Date.now()-(checkUpdate.t||0)>30*60e3){checkUpdate.t=Date.now();checkUpdate(false)}});
const V=V0;
V.addEventListener('click',async ev=>{
 const b=ev.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;const E=st.plan.ex;
 if(a==='go'){if(!draft)startDraft();go('workout');return}
 if(a==='start'){startDraft();render();return}
 if(a==='backup'){go('me');setTimeout(()=>$('#backup')?.scrollIntoView(),50);return}
 if(a==='walk'){const d=today(),e=st.walks.find(w=>w.d===d);e?e.m+=+b.dataset.m:st.walks.push({d,m:+b.dataset.m});save();toast('+'+b.dataset.m+' min walk logged');render();return}
 if(a==='done'){const r=b.closest('.set'),s=draft.ex[r.dataset.i].sets[r.dataset.j];s.done=!s.done;r.classList.toggle('on',s.done);b.setAttribute('aria-pressed',s.done);lsSet(LSD,draft);updProg();if(s.done)startRest();return}
 if(a==='step'){const inp=b.closest('.stp').querySelector('input'),r=b.closest('.set'),f=inp.dataset.f,e=draft.ex[r.dataset.i];
  const stepv=f==='w'?(st.settings.unit==='kg'?1:2.5):e.unit==='sec'?5:1,cur=num(inp.value)||0,dir=+b.dataset.d;let v=null;
  if(f==='w'&&/umbbell/.test((LBY[e.name]||{}).eq||'Dumbbell')){const L=dbList();v=dir>0?L.find(x=>x>cur+1e-9):[...L].reverse().find(x=>x<cur-1e-9)}
  if(v==null)v=Math.max(0,Math.round((cur+dir*stepv)*10)/10);
  inp.value=v;e.sets[r.dataset.j][f]=v;lsSet(LSD,draft);return}
 if(a==='dismiss'){justDone=null;render();return}
 if(a==='sug'){const e=draft.ex[b.dataset.i];e.sets.forEach(s=>{if(s.done)return;if(e.sug!=null)s.w=e.sug;if(e.sugR!=null)s.r=e.sugR});e.sug=null;e.sugR=null;lsSet(LSD,draft);render();return}
 if(a==='addset'){const e=draft.ex[b.dataset.i],l=e.sets[e.sets.length-1];e.sets.push({w:l?l.w:'',r:e.treps,done:false});lsSet(LSD,draft);render();return}
 if(a==='rmset'){const U=snap(true);draft.ex[b.dataset.i].sets.pop();lsSet(LSD,draft);render();U('Set removed');return}
 if(a==='finish'){
  if(!draft.ex.some(e=>e.sets.some(s=>s.done))&&!await ask('No sets are ticked yet. Save this workout anyway?','Save'))return;
  const UF=snap(true);
  const s={id:nid(),t:Date.now(),date:draft.date||today(),routine:draft.routine,dur:Math.max(1,Math.round((Date.now()-draft.start)/6e4)),back:(draft.pain||{})['Lower back']??null,pain:Object.keys(draft.pain||{}).length?{...draft.pain}:null,effort:draft.effort,note:(draft.note||'').trim(),
   ex:draft.ex.map(e=>({name:e.name,unit:e.unit,weighted:e.weighted,feel:e.feel||null,feelAreas:e.feel&&e.feel!=='ok'?(e.feelAreas||[]):[],sets:e.sets.map(x=>({w:e.weighted?num(x.w)??0:0,r:num(x.r)??0,done:x.done}))}))};
  if(typeof BLE!=='undefined'&&BLE.samples.length>20){const r=bleSave();if(r)s.hr={avg:r.avg,max:r.max}}
  let prs=0;s.ex.forEach(e=>{if(!e.weighted)return;const mx=Math.max(0,...e.sets.filter(x=>x.done).map(x=>x.w));let prev=0,seen=false;sessions().forEach(o=>o.ex.forEach(q=>{if(q.name===e.name)q.sets.filter(x=>x.done).forEach(x=>{seen=true;prev=Math.max(prev,+x.w||0)})}));if(seen&&mx>prev)prs++});
  justDone={dur:s.dur,sets:s.ex.reduce((a,e)=>a+e.sets.filter(x=>x.done).length,0),prs,sid:s.id,kcal:sessKcal(s)};
  const m=s.date.slice(0,7);(st.logs[m]=st.logs[m]||[]).push(s);if(st.settings.rot)rotate();save();draft=null;lsSet(LSD,null);$('#restStop').click();say('Workout saved. Nice work.');sfx('sfx-workout',.85);go('home');later(()=>UF('Workout saved'));return}
 if(a==='discard'){if(await ask('Cancel this workout? Nothing from it will be saved.','Cancel workout','Keep going')){const U=snap(true);draft=null;lsSet(LSD,null);$('#restStop').click();keepAwake(false);render();U('Workout cancelled')}return}
 if(a==='delsess'){const U=snap();for(const m in st.logs){st.logs[m]=st.logs[m].filter(s=>s.id!==b.dataset.id);if(!st.logs[m].length)delete st.logs[m]}save();render();U('Workout deleted');return}
 if(a==='range'){range=b.dataset.r;render();return}
 if(a==='delw'){const U=snap(),e=st.weights.find(w=>w.d===b.dataset.d);if(e&&e.src){const D=st.settings.wDel||(st.settings.wDel=[]);if(!D.includes(e.d))D.push(e.d)}st.weights=st.weights.filter(w=>w.d!==b.dataset.d);save();render();U('Weight entry deleted');return}
 if(a==='mode'){libMode=b.dataset.m;render();return}
 if(a==='cat'){libCat=b.dataset.c;document.querySelectorAll('[data-act=cat]').forEach(c=>c.setAttribute('aria-pressed',c.dataset.c===libCat));renderLibList();return}
 if(a==='userout'){const r=b.dataset.k==='lib'?ROUTINES[b.dataset.i]:st.routines[b.dataset.i];
  const ex=b.dataset.k==='lib'?r.ex.map(n=>LBY[n]):r.ex;
  if(!await ask(`Use “${r.name}” as your plan? Your current plan’s exercises will be replaced. Save it to My routines first if you want to keep it.`,'Use routine'))return;
  applyRoutine(r.name,ex);return}
 if(a==='delrout'){const U=snap();st.routines.splice(+b.dataset.i,1);save();render();U('Routine deleted');return}
 if(a==='cancelswap'){const i=swapIdx;swapIdx=null;go('plan');return}
 if(a==='swapin'){const U=snap(),old=E[swapIdx].name;E[swapIdx]=fromLib(LIB[b.dataset.i].name);swapIdx=null;save();go('plan');later(()=>U(old+' swapped out'));return}
 if(a==='addlib'){const U=snap();E.push(fromLib(LIB[b.dataset.i].name));save();renderLibList();U('Added to your plan');return}
 if(a==='browse'){swapIdx=null;libMode='exercises';go('library');return}
 const pe=b.closest('.pe'),i=pe?+pe.dataset.i:-1;
 if(a==='swap'){swapIdx=i;const c=LBY[E[i].name];libCat=c?c.cat:'All';libQ='';go('library');return}
 if(a==='up'||a==='down'){const j=a==='up'?i-1:i+1;[E[i],E[j]]=[E[j],E[i]];save();render();return}
 if(a==='rmex'){const U=snap(),n=E[i].name;E.splice(i,1);save();render();U(n+' removed');return}
 if(a==='addcustom'){E.push({id:nid(),cat:'Custom',name:'New exercise',sets:2,reps:10,unit:'reps',weighted:true,w:10,cue:''});save();render();return}
 if(a==='saverout'){const name=(st.plan.name||'My routine').trim();const ex=clone(E);const k=st.routines.findIndex(r=>r.name===name);
  const r={name,mins:30,desc:'Saved '+fmtD(today()),ex};const U=snap();if(k>=0)st.routines[k]=r;else st.routines.push(r);save();U(k>=0?'Routine updated':'Saved to My routines');return}
 if(a==='reset'){if(!await ask('Reset your plan to Full Body A?','Reset'))return;const U=snap();st.plan={...clone(DEF_PLAN),ex:ROUTINES[0].ex.map(fromLib)};save();render();U('Plan reset');return}
 if(a==='download'){try{const blob=new Blob([JSON.stringify(st,null,1)],{type:'application/json'});const u=URL.createObjectURL(blob);const l=document.createElement('a');l.href=u;l.download='littlespring-backup-'+today()+'.json';document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);markBackup();toast('Backup downloaded');render()}catch(e){toast('Download blocked: use Copy backup')}return}
 if(a==='share'){try{const f=new File([JSON.stringify(st,null,1)],'littlespring-backup-'+today()+'.json',{type:'application/json'});if(!(navigator.canShare&&navigator.canShare({files:[f]})))throw 0;await navigator.share({files:[f],title:'Workout backup'});markBackup();toast('Backup shared');render()}catch(e){if(e&&e.name==='AbortError')return;doDownload()}return}
 if(a==='copy'){try{await navigator.clipboard.writeText(JSON.stringify(st));markBackup();toast('Backup copied. Paste it somewhere safe.')}catch(e){$('#paste').value=JSON.stringify(st);toast('Copy blocked: the backup is in the box below')}return}
 if(a==='paste'){try{await restore(JSON.parse($('#paste').value))}catch(e){toast('That doesn’t look like a backup')}return}
});
V.addEventListener('input',ev=>{
 const t=ev.target;
 if(t.id==='libq'){libQ=t.value;renderLibList();return}
 if(t.dataset.f&&draft){const r=t.closest('.set');
  if(r)draft.ex[r.dataset.i].sets[r.dataset.j][t.dataset.f]=t.value;
  else if(t.dataset.f==='back'){draft.back=+t.value;$('#bv').textContent=t.value}
  else if(t.dataset.f==='effort'){draft.effort=+t.value;$('#ev').textContent=t.value}
  else draft[t.dataset.f]=t.value;
  lsSet(LSD,draft)}
});
V.addEventListener('change',ev=>{
 const t=ev.target;
 if(t.id==='imp'&&t.files[0]){const r=new FileReader();r.onload=()=>{try{restore(JSON.parse(r.result))}catch(e){toast('That doesn’t look like a backup')}};r.readAsText(t.files[0]);t.value='';return}
 if(t.id==='goal'){st.settings.goal=num(t.value);save();render();return}
 if(t.dataset.p){const e=st.plan.ex[+t.closest('.pe').dataset.i],k=t.dataset.p;
  if(k==='sets'||k==='reps')e[k]=Math.max(1,Math.round(num(t.value)||1));else if(k==='w')e.w=num(t.value)??0;else if(k==='weighted')e.weighted=t.value==='1';else e[k]=t.value.trim()||(k==='cue'?'':e[k]);
  save();return}
 if(t.dataset.s){const k=t.dataset.s;
  if(k==='warmup')st.plan.warmup=t.value.trim();else if(k==='name')st.plan.name=rtKey(t.value.trim());else if(k==='rest')st.plan.rest=Math.max(10,Math.round(num(t.value)||60));
  else if(k==='target')st.settings.target=Math.max(1,Math.min(7,Math.round(num(t.value)||1)));else if(k==='unit')st.settings.unit=t.value;
  save();return}
});
addEventListener('hashchange',route);
setInterval(tickElapsed,15000);
const APP_VER='15.61',APP_NOTE='Change any recipe and see where the calories come from';
st=normalize(lsGet(LS));loadMyFoods();draft=lsGet(LSD);if(st.plan.name==='Full Body A (your starting plan)')st.plan.name='Full Body A';
if(!lsSet('wlog_test',1)){$('#sync').textContent='This browser blocks saving: use Backup';storageOK=false}else lsSet('wlog_test',null);
try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch(e){}
if(!st.settings.treatSince){st.settings.treatSince=today();save()}
if(st.settings.welcomed==null){st.settings.welcomed=!!(st.settings.ver||sessions().length||st.weights.length||st.food.length);if(st.settings.welcomed&&!Array.isArray(st.settings.equip))st.settings.equip=['dumbbells','bench'];save()}
applyLook();applyNavOrder();micSetup();qaSetup();splash();
if(!window.__lsBundling)route(); // the one-file app calls route() itself once everything has loaded
// Scripts that load after this one add to the pages (Sprig's growth stage, Home cards…), so draw once more as soon as they've all loaded
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{try{render()}catch(e){}},{once:true});
setTimeout(autoBackup,1500);setTimeout(()=>loadBigFoods().then(()=>{if(tab==='food'&&!($('#fdq')||{}).value)render()}),1200);
if(st.settings.ver!==APP_VER){const first=!st.settings.ver&&!sessions().length;if(!first&&st.settings.ver){st.settings.wnFrom=st.settings.ver;delete st.settings.wnSeen}st.settings.ver=APP_VER;save();if(!first)setTimeout(()=>toast('Updated to version '+APP_VER+'. See what’s new on Home.'),600)}
picLoadAll().then(()=>{if(Object.keys(PIC.cache).length&&(tab==='library'||(tab==='workout'&&!draft)))render()});
// 15.0: the Android app carries its own files and updates them itself, so it needs no service worker
if(!(typeof LSAPK!=='undefined'&&LSAPK)&&'serviceWorker' in navigator&&(location.protocol==='https:'||/^(localhost|127\.0\.0\.1)$/.test(location.hostname)))navigator.serviceWorker.register('sw.js').catch(()=>{});

/* keyboard open → give the screen to what you're typing */
(()=>{const vv=window.visualViewport,full=()=>Math.max(window.screen.height*.6,0);let base=window.innerHeight;
 const isField=e=>e&&(e.tagName==='TEXTAREA'||(e.tagName==='INPUT'&&!/^(checkbox|radio|range|button|submit|file|color)$/i.test(e.type))||e.isContentEditable);
 const upd=()=>{if(window.__kbNative)return;const h=vv?vv.height:window.innerHeight;if(!isField(document.activeElement)){base=Math.max(base,h)}const on=isField(document.activeElement)&&h<base*0.8;const was=document.body.classList.contains('kb');document.body.classList.toggle('kb',on);if(on&&!was)try{document.activeElement.scrollIntoView({block:'center'})}catch(e){}};
 window.addEventListener('resize',upd);if(vv)vv.addEventListener('resize',upd);document.addEventListener('focusin',()=>setTimeout(upd,350));document.addEventListener('focusout',()=>setTimeout(upd,120))})();
