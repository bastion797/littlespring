/* Littlespring · Extras that only run inside the Android app (Capacitor): background step counting,
   phone notifications for reminders, and checking GitHub for a newer app build. In a browser this file does nothing. */
const NATIVE=!!(window.Capacitor&&typeof Capacitor.isNativePlatform==='function'&&Capacitor.isNativePlatform());
const nat=(p,m,o)=>Capacitor.nativePromise(p,m,o||{});
const NS={steps:null,info:null,upd:null,notif:null,nCount:0};
// 14.4: the Google Play build adds "LittlespringPlay" to its user agent (.github/workflows/android-play.yml). Play only allows
// updates through Play, so that build never looks for, offers or downloads app files; the GitHub APK keeps its own updater.
const PLAYB=NATIVE&&/LittlespringPlay/.test(navigator.userAgent||'');if(PLAYB)NS.upd=false;
// 15.0: the Android app (build 46+) carries its own copy of these files and serves them at the site root; older builds
// load the live website under /littlespring/. LSAPK is true only in the new app.
const LSAPK=NATIVE&&!/^\/littlespring(\/|$)/.test(location.pathname);
const PLAYURL='https://play.google.com/store/apps/details?id=app.littlespring';

/* ---------- steps from the phone's step sensor ---------- */
// 15.53: after Start over (js/startover.js), what the phone noticed before then belongs to the data that was put away
const natOld=(ms,d)=>{const a=+st.settings.soAt||0;return !!a&&(d?d<=iso(new Date(a)):ms<a)};
async function natSteps(ask){if(!NATIVE)return null;try{let r=await nat('LSSteps','getDaily');
  if(r&&r.available&&!r.permitted&&ask){await nat('LSSteps','requestPermission');r=await nat('LSSteps','getDaily')}
  NS.steps=r;if(r&&r.days){const S=HB();let ch=false;Object.entries(r.days).forEach(([d,v])=>{v=Math.round(+v)||0;if(/^\d{4}-\d\d-\d\d$/.test(d)&&v>(S.steps[d]||0)&&!natOld(null,d)){S.steps[d]=v;(S.stepSrc||(S.stepSrc={}))[d]='phone';ch=true}});if(ch){S.src.steps={s:'phone',at:Date.now()};save();if(['home','body'].includes(tab))render()}}
  if(r&&r.permitted){if(st.settings.autoWalk!==false&&!NS.walkOn){try{const w=await nat('LSSteps','setAutoWalk',{on:true});NS.walkOn=!!(w&&w.on)}catch(e){}}if(st.settings.autoSleep!==false&&!NS.sleepOn){try{const w=await nat('LSExtras','setSleep',{on:true});NS.sleepOn=!!(w&&w.on)}catch(e){}}await natWalks()}
  return r}catch(e){NS.steps={err:String(e&&e.message||e)};return null}}
async function natWalks(){try{const r=await nat('LSSteps','getWalks');NS.walkOn=!!(r&&r.on);const W=(r&&r.walks)||[],S=HB(),L=S.walks||(S.walks=[]);let n=0,mins=0;
  W.forEach(w=>{const s=+w.s,e=+w.e;if(!(s>0&&e>s)||natOld(s)||L.some(x=>x.auto&&x.t===s))return;const d=iso(new Date(s)),m=Math.max(1,Math.round((e-s)/6e4));
   L.push({d,t:s,mins:m,steps:Math.max(0,+w.steps||0),m:Math.round(Math.max(0,+w.steps||0)*strideM()),auto:1,run:!!w.run});const x=st.walks.find(y=>y.d===d);x?x.m+=m:st.walks.push({d,m});n++;mins+=m});
  if(n){L.sort((a,b)=>a.t-b.t);while(L.length>300)L.shift();save();toast(`👟 Added ${n} walk${n>1?'s':''} (${mins} min) your phone noticed`);if(['home','body','mind'].includes(tab))render()}}catch(e){}}
function natStepsHTML(){if(!NATIVE)return'';const r=NS.steps;
 if(!r)return`<div class="card"><b>👣 Background step counting</b><p class="lab" style="margin:4px 0 8px">Your phone can count steps all day, even when Littlespring is closed.</p><button class="pri" data-act="natsteps">Turn on</button></div>`;
 if(r.err||r.available===false)return`<div class="card"><b>👣 Background step counting</b><p class="lab" style="margin:4px 0 0">${r.available===false?'This phone has no step sensor. Use the walk tracker or import from Samsung Health instead.':'Couldn’t read steps: '+esc(r.err)}</p></div>`;
 if(!r.permitted)return`<div class="card"><b>👣 Background step counting</b><p class="lab" style="margin:4px 0 8px">Allow “Physical activity” so Littlespring can count your steps in the background.</p><button class="pri" data-act="natsteps">Allow</button></div>`;
 const AW=(HB().walks||[]).filter(w=>w.auto).slice(-3).reverse();
 return`<div class="card"><b>👣 Background step counting is on</b><p class="lab" style="margin:4px 0 0">Your phone counts steps all day, even when the app is closed. Totals update every 15 minutes or so, and when you open Littlespring.</p>
 <label class="row" style="gap:8px;margin-top:10px;flex-wrap:nowrap"><input type="checkbox" data-act="natautowalk" ${st.settings.autoWalk!==false?'checked':''} style="width:22px;min-height:22px"><span><b style="font-weight:600">Log walks automatically</b><br><span class="lab">When you walk for 5+ minutes, Littlespring logs the walk with its time and steps. No GPS, very little battery.</span></span></label>
 ${AW.length?`<div class="lab" style="margin-top:8px">Recent: ${AW.map(w=>`${fmtDs(w.d)} ${new Date(w.t).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})} · ${w.mins} min${w.steps?' · '+w.steps.toLocaleString()+' steps':''}${w.run?' 🏃':''}`).join(' &nbsp;|&nbsp; ')}</div>`:''}
 <p class="lab" style="margin:8px 0 0">On Samsung phones, set Littlespring’s battery to “Unrestricted” (Settings → Apps → Littlespring → Battery) so walks and steps are never missed.</p></div>`}

/* ---------- phone notifications for reminders ---------- */
const natOn=()=>NATIVE&&st.settings.natNotif!==false;
const NB=()=>typeof BUDDY!=='undefined'?BUDDY:'Sprig';
// 14.7: reminders in the app's language ({x} and {n} filled in order)
const natTr=(k,...v)=>{const s=typeof t==='function'?t(k):k;return v.length&&typeof i18nFill==='function'?i18nFill(s,v.map(String)):s};
function natPlan(){const L=[],hm=t=>t.split(':').map(Number),add=(id,title,body,t,wd)=>{const[h,m]=hm(t);L.push({id,title,body,schedule:{on:wd?{weekday:wd,hour:h,minute:m}:{hour:h,minute:m},allowWhileIdle:true}})};
 if(typeof SLOTS!=='undefined')SLOTS.forEach(([s,l,t],i)=>{const M=medsActive().filter(m=>(m.when||['am']).includes(s));if(M.length)add(100+i,'💊 '+natTr('{x} meds',natTr(l)),M.map(m=>m.name+(m.dose?' '+m.dose:'')).join(', '),t)});
 if(st.settings.windOn!==false&&typeof bedT==='function'){const[h,m]=hm(bedT());let x=h*60+m-(+st.settings.windMin||45);if(x<0)x+=1440;add(200,'🌙 '+natTr('{x}: time to wind down',NB()),natTr('Screens down soon! Want to try bedtime yoga or a little 4-7-8 breathing with me?'),String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0'))}
 if(typeof deskOn==='function'&&deskOn())breakTimes().forEach((t,i)=>{for(let wd=2;wd<=6;wd++)add(1000+i*10+wd,'🧍 '+natTr('{x}: move break!',NB()),natTr('Stand up and stretch with me for 2 minutes. Your back will thank you.'),t,wd)});
 const DW={SU:1,MO:2,TU:3,WE:4,TH:5,FR:6,SA:7};(st.settings.days||[]).forEach(d=>{if(DW[d])add(500+DW[d],'🏋️ '+natTr('{x}: workout day!',NB()),natTr('Today is {x}. Warm-up included, and I’ll cheer you on.',st.plan.name?(typeof rtShow==='function'?rtShow(st.plan.name):st.plan.name):natTr('your workout')),st.settings.rtime||'16:00',DW[d])});
 if(st.settings.remSt&&st.settings.natStretch)add(600,'🧘 '+natTr('{x}: stretch break',NB()),natTr('5 minutes of desk yoga? Let’s do it together.'),st.settings.remSt);
 if(st.settings.remCheckin!==false)add(700,'📖 '+natTr('{x}: your week is ready',NB()),natTr('I wrote up your week in three lines, plus one small goal for next week.'),'10:00',1);
 L.forEach(n=>{if(n.id>=200)n.largeIcon='ls_buddy'});return L.filter(n=>n.body)}
let natSig=null,natT=0;
async function natReminders(force){if(!NATIVE)return;try{const P=await nat('LocalNotifications','checkPermissions');NS.notif=P&&P.display;
  const pend=await nat('LocalNotifications','getPending').catch(()=>({notifications:[]}));const ids=((pend&&pend.notifications)||[]).map(n=>({id:n.id}));
  const L=natOn()&&NS.notif==='granted'?natPlan():[];
  // 12.93: reminders go on a channel Android keeps off the lock screen, so a medicine or habit name isn't shown to anyone
  // who picks up the locked phone; they appear as usual once it's unlocked
  if(st.settings.notifHide!==false&&L.length){try{await nat('LocalNotifications','createChannel',{id:'ls-private',name:typeof t==='function'?t('Reminders'):'Reminders',description:typeof t==='function'?t('Littlespring reminders. Kept off the lock screen.'):'Littlespring reminders. Kept off the lock screen.',importance:3,visibility:-1})}catch(e){}L.forEach(n=>{if(!n.channelId)n.channelId='ls-private'})}
  const sig=JSON.stringify(L);if(!force&&sig===natSig)return;natSig=sig;
  if(ids.length)await nat('LocalNotifications','cancel',{notifications:ids});if(L.length)await nat('LocalNotifications','schedule',{notifications:L});NS.nCount=L.length}catch(e){NS.notif='error'}}
async function natAskNotif(){try{const r=await nat('LocalNotifications','requestPermissions');NS.notif=r&&r.display;st.settings.natNotif=true;save();await natReminders(true);render();toast(NS.notif==='granted'?'Phone notifications on':'Notifications are blocked in Android settings')}catch(e){toast('Couldn’t turn on notifications')}}
function natNotifHTML(){if(!NATIVE)return'';const on=natOn()&&NS.notif==='granted';
 return`<div class="card"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><b>🔔 Phone notifications</b>${on?`<button class="vbtn" data-act="natnoff" aria-pressed="true">On</button>`:`<button class="pri" data-act="natnon">Turn on</button>`}</div>
 <p class="lab" style="margin:6px 0 0">${on?`${NS.nCount} reminders scheduled: meds, wind-down, movement breaks and workout days, from your settings in Care and Habits. They update when you change those settings.`:'Get meds, bedtime, movement-break and workout reminders as real notifications, no calendar needed.'}</p>
 ${on?`<label class="row lab" style="gap:8px;margin-top:8px;flex-wrap:nowrap"><input type="checkbox" data-natset="natStretch" ${st.settings.natStretch?'checked':''} style="width:22px;min-height:22px"> Daily stretch reminder at ${esc(fmtHM(st.settings.remSt||'15:00'))}</label><label class="row lab" style="gap:8px;flex-wrap:nowrap"><input type="checkbox" data-natset="windOn" ${st.settings.windOn!==false?'checked':''} style="width:22px;min-height:22px"> Wind-down reminder</label><label class="row lab" style="gap:8px;flex-wrap:nowrap"><input type="checkbox" data-natset="notifHide" ${st.settings.notifHide!==false?'checked':''} style="width:22px;min-height:22px"> Keep reminders off the lock screen (they show once you unlock)</label>`:''}</div>`}

/* ---------- 15.0: updates of the app's own files inside the Android app ----------
   The phone downloads only the files that changed (after they passed QA on GitHub) and switches to them when you tap
   Update or next open the app. If a new version doesn't start, it goes back to the last one that did (WebUpdate.java). */
let natWebT=0;
async function natWebCheck(manual){if(!LSAPK)return;if(manual&&!navigator.onLine){toast('You’re offline. Connect to the internet and try again.');return}
 if(!manual&&Date.now()-natWebT<30*60e3)return;natWebT=Date.now();manual&&toast('Checking for updates…');
 let r=null;try{r=await nat('LSWeb','check')}catch(e){}NS.web=r;
 if(r&&r.pending){if(manual){natWebApply();return}const u=$('#upd');if(u&&u.hidden){u.hidden=false;$('#updB').onclick=()=>{u.hidden=true;updWithApp(null)}}return}
 if(manual)toast(r&&r.error&&!r.checking?'Couldn’t reach the update server. Try again in a moment.':'You’re on the latest version ('+APP_VER+').')}
async function natWebApply(){if(!LSAPK)return;toast('Updating…');try{const r=await nat('LSWeb','apply');if(!r||!r.ok)toast('You’re on the latest version ('+APP_VER+').')}catch(e){}}
if(LSAPK){
 // this version started: tell the phone, so it keeps it (a version that never gets here is rolled back)
 setTimeout(()=>{if(window.__lsBundleOK||sessionStorage.getItem('ls_nobundle')==='1')nat('LSWeb','ready',{ver:APP_VER}).then(r=>{NS.web=r}).catch(()=>{})},1500);
 // once: the old copy the website's service worker kept (the app used to load the live site) isn't used any more
 setTimeout(async()=>{try{if(localStorage.getItem('ls_swgone'))return;const R=navigator.serviceWorker?await navigator.serviceWorker.getRegistrations():[];await Promise.all(R.map(x=>x.unregister()));
  const K=window.caches?await caches.keys():[];await Promise.all(K.filter(k=>/^littlespring-/.test(k)).map(k=>caches.delete(k)));localStorage.setItem('ls_swgone','1')}catch(e){}},5000)}

/* ---------- app updates from GitHub releases ---------- */
async function natCheckUpdate(manual,quiet){if(!NATIVE)return;if(PLAYB){NS.upd=false;if(manual&&!quiet)toast('Updates come through Google Play');return}try{NS.info=NS.info||await nat('App','getInfo');const last=+st.settings.updChk||0;if(!manual&&Date.now()-last<6*36e5&&NS.upd==null)return;
  const r=await fetch('https://api.github.com/repos/bastion797/littlespring/releases/latest',{headers:{Accept:'application/vnd.github+json'}});if(!r.ok)return;const j=await r.json();
  const b=+(String(j.tag_name||'').match(/android-(\d+)/)||[])[1]||0,a=(j.assets||[]).find(x=>/\.apk$/i.test(x.name));st.settings.updChk=Date.now();save();
  NS.upd=b>(+NS.info.build||0)&&a?{b,url:a.browser_download_url}:false;if(NS.upd&&tab==='home')render();
  // a new app build on its own also brings up the Update bar (12.93), not just the card on Home
  if(NS.upd&&!manual){const u=$('#upd');if(u&&u.hidden){const T=x=>typeof t==='function'?t(x):x,sm=u.querySelector('small');if(sm)sm.textContent=T('A new Android app is ready');u.hidden=false;$('#updB').onclick=()=>{u.hidden=true;updWithApp(null)}}}if(manual&&!quiet)toast(NS.upd?'App update available':'You have the latest app')}catch(e){if(manual&&!quiet)toast('Couldn’t check for updates')}}
function natUpdHTML(){if(!NATIVE||PLAYB||!NS.upd)return'';return`<div class="card" style="border:2px solid var(--acc)"><b>⬇️ App update ready</b><p class="lab" style="margin:4px 0 8px">Build ${NS.upd.b} of the Littlespring app is available (you have ${esc(NS.info&&NS.info.build||'?')}). Download it, then open the file to install. Your data stays.</p><button class="pri" data-act="natupd">Download update</button></div>`}
function natAboutHTML(){if(!NATIVE)return'';const v=NS.info?String(NS.info.version||''):'';return`<p class="lab" style="margin:8px 0 0">Android app ${esc(v)}${NS.info&&NS.info.build&&!v.includes('build')?' (build '+esc(NS.info.build)+')':''}</p>`}

V0.addEventListener('click',async ev=>{const b=ev.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='natsteps'){natSteps(true).then(()=>render());return}
 if(a==='natnon'){natAskNotif();return}
 if(a==='natnoff'){st.settings.natNotif=false;save();natReminders(true).then(()=>render());return}
 if(a==='natautowalk'){const on=b.checked;st.settings.autoWalk=on;save();nat('LSSteps','setAutoWalk',{on}).then(w=>{NS.walkOn=!!(w&&w.on);toast(on?'Walks will be logged automatically':'Automatic walks off')}).catch(e=>toast(String(e&&e.message||e)));return}
 if(a==='natupd'){if(PLAYB){window.open(PLAYURL,'_blank');return}if(!NS.upd){b.disabled=true;await natCheckUpdate(true);b.disabled=false}if(NS.upd){toast('Downloading build '+NS.upd.b+'. Open the download to install it.');location.href=NS.upd.url}else window.open('https://github.com/bastion797/littlespring/releases/latest','_blank');return}
 });
V0.addEventListener('change',ev=>{const t=ev.target;if(t.id==='lockgrace'){const ms=+t.value,old=(NS.lock&&NS.lock.grace)??30000;nat('LSExtras','setLockGrace',{ms}).then(r=>{const g=Number(r&&r.grace!=null?r.grace:ms);NS.lock={...(NS.lock||{}),grace:g};st.settings.lockGrace=g;save();toast(g===ms?'🔒 Saved: '+(LOCKN[g]||t.options[t.selectedIndex].text):'This Android app version couldn’t save that. Install the latest update (build 21), then try again.');render();nat('LSExtras','getLock').then(x=>{if(x){NS.lock={...NS.lock,...x,grace:Number(x.grace??g)};render()}}).catch(()=>{})}).catch(e=>{t.value=old;toast(/not implemented/i.test(String(e&&e.message||e))?'Update the app to change this (build 19).':'Not changed')});return}if(t.dataset&&t.dataset.natset){st.settings[t.dataset.natset]=t.checked;save();natReminders()}});
if(NATIVE){document.documentElement.classList.add('native');
 const s0=save;save=function(){const r=s0.apply(this,arguments);clearTimeout(natT);natT=setTimeout(()=>natReminders(),1500);return r};
 const boot=()=>{natSteps(false);natWalkResult();nat('LSSteps','walkStatus').then(s=>{if(s&&s.running&&!WALK.on){Object.assign(WALK,{on:true,nat:true,t0:+s.t0,steps:+s.steps||0,dist:+s.m||0,gps:!!s.gps,motion:true});WALK.iv=setInterval(async()=>{const x=await nat('LSSteps','walkStatus').catch(()=>null);if(!x)return;if(x.running){WALK.steps=+x.steps||0;WALK.dist=+x.m||0}else{clearInterval(WALK.iv);WALK.on=false;natWalkResult()}const e=$('#walkst');if(e)e.innerHTML=walkStats()},2000);render()}}).catch(()=>{});natReminders();natCheckUpdate(false);nat('App','getInfo').then(i=>{NS.info=i}).catch(()=>{})};
 setTimeout(boot,1200);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){natSteps(false);natWalkResult();natCheckUpdate(false)}})}

const hasPl=n=>{try{return !!(window.Capacitor&&(Capacitor.isPluginAvailable?Capacitor.isPluginAvailable(n):Capacitor.PluginHeaders&&Capacitor.PluginHeaders.some(h=>h.name===n)))}catch(e){return false}};
const XOK=()=>NATIVE&&hasPl('LSExtras');
function natOldHTML(t){return NATIVE&&!XOK()?`<div class="card"><b>${t}</b><p class="lab" style="margin:4px 0 8px">This needs a newer Android app${NS.info&&NS.info.build?` (you have build ${esc(NS.info.build)})`:''}. ${PLAYB?'Update Littlespring in Google Play, then open the app again.':'Tap below, install the update, then open the app again.'}</p><button class="pri" data-act="natupd">${PLAYB?'Open Google Play':'Check for update'}</button></div>`:''}
/* ---- v8.9: automatic sleep, widget, app lock, encrypted Drive backup ---- */
const hm2=t=>{const x=new Date(t);return String(x.getHours()).padStart(2,'0')+':'+String(x.getMinutes()).padStart(2,'0')};
async function natSleep(){if(!XOK())return;try{const r=await nat('LSExtras','getSleep');NS.sleepOn=!!(r&&r.on);NS.sleepErr=r&&r.err;
 const S=((r&&r.segs)||[]).map(x=>({s:+x.s,e:+x.e})).filter(x=>x.e>x.s).sort((a,b)=>a.s-b.s),B=[];
 S.forEach(x=>{const l=B[B.length-1];if(l&&x.s-l.e<45*6e4)l.e=Math.max(l.e,x.e);else B.push({...x})});
 let n=0;B.forEach(b=>{const mins=(b.e-b.s)/6e4;if(mins<180||mins>16*60||natOld(b.s))return;const d=iso(new Date(b.e));if(d>today()||st.sleep.some(x=>x.d===d)||(st.settings.slDel||[]).includes(d))return;
  st.sleep.push({id:nid(),d,bed:hm2(b.s),wake:hm2(b.e),h:Math.round(mins/6)/10,src:'phone'});n++});
 if(n){save();toast(n===1?'Last night’s sleep was logged for you':n+' nights of sleep logged');if(tab==='body')render()}}catch(e){}}
function natSleepHTML(){if(!XOK())return natOldHTML('Track sleep automatically');const on=NS.sleepOn&&st.settings.autoSleep!==false;
 return`<div class="card"><label class="row" style="gap:8px"><input type="checkbox" data-act="natsleep" ${on?'checked':''} style="width:22px;min-height:22px"> <b>Track sleep automatically</b></label><p class="lab" style="margin:6px 0 0">${on?'Your phone notices when you fall asleep and wake up (from stillness, light and screen use) and logs the night when you open the app. You can still edit or log by hand; a night you logged yourself is never replaced.':'Uses Android’s built-in sleep detection. Needs the Physical activity permission. Works best if the phone sits near your bed.'}${NS.sleepErr?' · '+esc(NS.sleepErr):''}</p></div>`}
let wT=0;function natWidget(){if(!XOK())return;clearTimeout(wT);wT=setTimeout(()=>{try{const d=today(),k=Math.round(foodSum(d,'k')||0),p=Math.round(foodSum(d,'p')||0),K=+st.settings.kcalT||0,P=+st.settings.protT||0,w=waterOn(d),W=waterGoal(),
 line=`${k.toLocaleString()}${K?'/'+K.toLocaleString():''} kcal · ${p}${P?'/'+P:''} g protein · 💧${w}/${W}`;let tip='';try{tip=typeof deweyTip==='function'?deweyTip().short:''}catch(e){}
 nat('LSExtras','setWidget',{day:d,line,goal:stepGoal(),k,kt:K,p,pt:P,w,wt:W,tip}).catch(()=>{})}catch(e){}},800)}
async function natWidgetWater(){if(!XOK())return;try{const r=await nat('LSExtras','takeWidgetWater');if(r&&r.n>0){waterAdd(r.n,r.day||today());save();toast(`💧 ${r.n} glass${r.n>1?'es':''} added from your home screen`);render()}}catch(e){}}
const LOCKN={0:'lock right away',30000:'30 seconds',60000:'1 minute',300000:'5 minutes',900000:'15 minutes',1800000:'30 minutes',3600000:'1 hour',14400000:'4 hours'};
function lockG(){const g=NS.lock&&NS.lock.grace!=null?Number(NS.lock.grace):st.settings.lockGrace!=null?Number(st.settings.lockGrace):30000;return isFinite(g)?g:30000}
function natLockHTML(){if(!XOK())return natOldHTML('🔒 Lock the app');const L=NS.lock||{};
 return`<div class="card"><label class="row" style="gap:8px"><input type="checkbox" data-act="natlock" ${L.on?'checked':''} ${L.available===false?'disabled':''} style="width:22px;min-height:22px"> <b>🔒 Lock the app</b></label><p class="lab" style="margin:6px 0 0">${L.available===false?'Set up a fingerprint, face or screen lock in Android settings first.':'Asks for your fingerprint, face or phone PIN when you open Littlespring.'}</p>${L.on?`<label class="f" style="margin:10px 0 0"><span>Stay unlocked after I leave the app for</span><select id="lockgrace">${[[0,'No time: lock right away'],[30000,'30 seconds'],[60000,'1 minute'],[300000,'5 minutes'],[900000,'15 minutes'],[1800000,'30 minutes'],[3600000,'1 hour'],[14400000,'4 hours']].map(([v,l])=>`<option value="${v}" ${lockG()===v?'selected':''}>${l}</option>`).join('')}</select></label><p class="lab" style="margin:4px 0 0">Saved on this phone: <b>${esc(LOCKN[lockG()]||Math.round(lockG()/60000)+' minutes')}</b>. Changing this asks for your fingerprint, face or PIN.</p>`:''}</div>`}
// Encrypted backup: AES-GCM 256, key from passphrase via PBKDF2-SHA256 (600k rounds since 12.93; older files say 310k and still open). Key stays on this phone only.
const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u))),ub64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
const KDF_IT=600000;
async function bkDerive(pass,salt,it){const km=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:+it||310000,hash:'SHA-256'},km,{name:'AES-GCM',length:256},true,['encrypt','decrypt'])}
async function bkKey(){const K=lsGet('ls_bk_key');if(!K)return null;return{salt:K.salt,it:K.it||310000,key:await crypto.subtle.importKey('raw',ub64(K.k),'AES-GCM',false,['encrypt'])}}
async function bkWrite(manual){try{const K=await bkKey();if(!K){if(manual)toast('Set a passphrase first');return}
 const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},K.key,new TextEncoder().encode(JSON.stringify(st)));
 await nat('LSExtras','writeBackup',{data:JSON.stringify({littlespring:1,enc:'AES-GCM/PBKDF2-SHA256',it:K.it,salt:K.salt,iv:b64(iv),ct:b64(ct)})});
 st.settings.encBk=Date.now();markBackup();if(manual){toast('Encrypted backup saved');render()}}catch(e){if(manual)toast(String(e&&e.message||e))}}
function bkAuto(){if(XOK()&&NS.bkUri&&lsGet('ls_bk_key')&&Date.now()-(+st.settings.encBk||0)>20*36e5)bkWrite(false)}
function natBkHTML(){if(!XOK())return natOldHTML('🔐 Automatic encrypted backup');const has=!!lsGet('ls_bk_key'),u=NS.bkUri,last=+st.settings.encBk;
 return`<div class="card"><h3>🔐 Automatic encrypted backup</h3><p class="lab" style="margin:2px 0 8px">Saves a locked copy of everything once a day to a file you choose. Pick <b>Google Drive</b> in the file picker so it’s off your phone. Only your passphrase can open it, so not even Google can read it. <b>Write the passphrase down</b>: without it the backup can’t be opened.</p>
 ${has?`<p class="lab" style="margin:0 0 8px">✓ Passphrase set${u?' · ✓ Backup file chosen':''}${last?' · Last saved '+fmtD(iso(new Date(last))):''}</p>`:`<input id="bkpass" type="password" autocomplete="new-password" placeholder="Choose a passphrase (8+ characters)" style="margin-bottom:6px"><input id="bkpass2" type="password" autocomplete="new-password" placeholder="Type it again" style="margin-bottom:8px">`}
 <div class="row">${has?'':'<button class="pri" data-act="bkset">Set passphrase</button>'}${has?`<button class="${u?'':'pri'}" data-act="bkpick">${u?'Change file':'Choose backup file'}</button>`:''}${has&&u?'<button class="pri" data-act="bknow">Back up now</button>':''}</div>
 <details style="margin-top:8px"><summary class="lab" style="cursor:pointer;min-height:40px;display:flex;align-items:center">Restore from an encrypted backup</summary><input id="bkrp" type="password" placeholder="Backup passphrase" style="margin:6px 0"><button data-act="bkrestore">Choose file and restore</button></details>
 ${has?'<button class="ghost lab" data-act="bkforget" style="min-height:32px;padding:0;margin-top:6px">Change passphrase</button>':''}</div>`}
V0.addEventListener('click',async ev=>{const b=ev.target.closest('[data-act]');if(!b||!NATIVE)return;const a=b.dataset.act;
 if(a==='natupd'){try{natCheckUpdate(true)}catch(e){}return}
 if(a==='natsleep'){const on=b.checked;st.settings.autoSleep=on;save();if(on){await natSteps(true);if(!(NS.steps&&NS.steps.permitted)){b.checked=false;toast('Allow Physical activity to track sleep');return}}
  nat('LSExtras','setSleep',{on}).then(r=>{NS.sleepOn=!!(r&&r.on);toast(on?(NS.sleepOn?'Sleep will be tracked automatically':'Couldn’t start sleep tracking'):'Automatic sleep off');render()}).catch(e=>toast(String(e&&e.message||e)));return}
 if(a==='natlock'){const on=b.checked;if(!NS.info){try{NS.info=await nat('App','getInfo')}catch(x){}}if(NS.info&&+NS.info.build<14){b.checked=!on;toast('App lock needs Android app build 14. Update in Me → About first.');return}nat('LSExtras','setLock',{on}).then(r=>{NS.lock={...(NS.lock||{}),...(r||{})};toast(r&&r.on?'App lock on':'App lock off');render()}).catch(e=>{b.checked=!on;toast(String(e&&e.message||e))});return}
 if(a==='bkset'){const p=$('#bkpass').value,p2=$('#bkpass2').value;if(p.length<8){toast('Use at least 8 characters');return}if(p!==p2){toast('The two passphrases don’t match');return}
  const salt=crypto.getRandomValues(new Uint8Array(16)),k=await bkDerive(p,salt,KDF_IT);lsSet('ls_bk_key',{salt:b64(salt),it:KDF_IT,k:b64(await crypto.subtle.exportKey('raw',k))});toast('Passphrase set. Now choose where to save.');render();return}
 if(a==='bkforget'){if(!await ask('Set a new passphrase? Older backups still need the old one.','Change'))return;lsSet('ls_bk_key',null);render();return}
 if(a==='bkpick'){try{const r=await nat('LSExtras','pickBackup');NS.bkUri=r&&r.uri;await bkWrite(true)}catch(e){toast(String(e&&e.message||e))}return}
 if(a==='bknow'){bkWrite(true);return}
 if(a==='bkrestore'){const pass=$('#bkrp').value;if(!pass){toast('Type the backup passphrase first');return}
  try{const r=await nat('LSExtras','openBackup'),o=JSON.parse(r.data);if(!o||!o.ct){await restore(o);return}
   const k=await bkDerive(pass,ub64(o.salt),o.it||310000),pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(o.iv)},k,ub64(o.ct));await restore(JSON.parse(new TextDecoder().decode(pt)))}
  catch(e){toast(/Cancel/.test(String(e&&e.message))?'Cancelled':'Wrong passphrase or not a Littlespring backup')}return}});
if(NATIVE){const s1=save;save=function(){const r=s1.apply(this,arguments);natWidget();return r};
 const boot2=()=>{if(!XOK())return;natWidgetWater();natSleep();natWidget();nat('LSExtras','getLock').then(r=>{NS.lock=r}).catch(()=>{});nat('LSExtras','backupInfo').then(r=>{NS.bkUri=r&&r.uri;bkAuto()}).catch(()=>{})};
 setTimeout(boot2,2500);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){natWidgetWater();natSleep();natWidget();bkAuto();nat('LSExtras','getLock').then(r=>{if(r){const ch=!NS.lock||NS.lock.grace!==r.grace||NS.lock.on!==r.on;NS.lock=r;if(ch&&tab==='me')render()}}).catch(()=>{})}})}

