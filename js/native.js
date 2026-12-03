/* Littlespring · Extras that only run inside the Android app (Capacitor): background step counting,
   phone notifications for reminders, and checking GitHub for a newer app build. In a browser this file does nothing. */
const NATIVE=!!(window.Capacitor&&typeof Capacitor.isNativePlatform==='function'&&Capacitor.isNativePlatform());
const nat=(p,m,o)=>Capacitor.nativePromise(p,m,o||{});
const NS={steps:null,info:null,upd:null,notif:null,nCount:0};

/* ---------- steps from the phone's step sensor ---------- */
async function natSteps(ask){if(!NATIVE)return null;try{let r=await nat('LSSteps','getDaily');
  if(r&&r.available&&!r.permitted&&ask){await nat('LSSteps','requestPermission');r=await nat('LSSteps','getDaily')}
  NS.steps=r;if(r&&r.days){const S=HB();let ch=false;Object.entries(r.days).forEach(([d,v])=>{v=Math.round(+v)||0;if(/^\d{4}-\d\d-\d\d$/.test(d)&&v>(S.steps[d]||0)){S.steps[d]=v;ch=true}});if(ch){S.src.steps={s:'phone',at:Date.now()};save();if(['home','body'].includes(tab))render()}}
  if(r&&r.permitted){if(st.settings.autoWalk!==false&&!NS.walkOn){try{const w=await nat('LSSteps','setAutoWalk',{on:true});NS.walkOn=!!(w&&w.on)}catch(e){}}await natWalks()}
  return r}catch(e){NS.steps={err:String(e&&e.message||e)};return null}}
async function natWalks(){try{const r=await nat('LSSteps','getWalks');NS.walkOn=!!(r&&r.on);const W=(r&&r.walks)||[],S=HB(),L=S.walks||(S.walks=[]);let n=0,mins=0;
  W.forEach(w=>{const s=+w.s,e=+w.e;if(!(s>0&&e>s)||L.some(x=>x.auto&&x.t===s))return;const d=iso(new Date(s)),m=Math.max(1,Math.round((e-s)/6e4));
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
function natPlan(){const L=[],hm=t=>t.split(':').map(Number),add=(id,title,body,t,wd)=>{const[h,m]=hm(t);L.push({id,title,body,schedule:{on:wd?{weekday:wd,hour:h,minute:m}:{hour:h,minute:m},allowWhileIdle:true}})};
 if(typeof SLOTS!=='undefined')SLOTS.forEach(([s,l,t],i)=>{const M=medsActive().filter(m=>(m.when||['am']).includes(s));if(M.length)add(100+i,'💊 '+l+' meds',M.map(m=>m.name+(m.dose?' '+m.dose:'')).join(', '),t)});
 if(st.settings.windOn!==false&&typeof bedT==='function'){const[h,m]=hm(bedT());let x=h*60+m-(+st.settings.windMin||45);if(x<0)x+=1440;add(200,'🌙 Time to wind down','Screens down. Bedtime yoga or 4-7-8 breathing in Littlespring.',String(Math.floor(x/60)).padStart(2,'0')+':'+String(x%60).padStart(2,'0'))}
 if(typeof deskOn==='function'&&deskOn())breakTimes().forEach((t,i)=>{for(let wd=2;wd<=6;wd++)add(300+i*10+wd,'🧍 Move break','Stand up and stretch for 2 minutes.',t,wd)});
 const DW={SU:1,MO:2,TU:3,WE:4,TH:5,FR:6,SA:7};(st.settings.days||[]).forEach(d=>{if(DW[d])add(500+DW[d],'🏋️ Workout today',(st.plan.name||'Your workout')+' · warm-up included',st.settings.rtime||'16:00',DW[d])});
 if(st.settings.remSt&&st.settings.natStretch)add(600,'🧘 Stretch break','5-minute desk break yoga',st.settings.remSt);
 return L.filter(n=>n.body)}
let natSig=null,natT=0;
async function natReminders(force){if(!NATIVE)return;try{const P=await nat('LocalNotifications','checkPermissions');NS.notif=P&&P.display;
  const pend=await nat('LocalNotifications','getPending').catch(()=>({notifications:[]}));const ids=((pend&&pend.notifications)||[]).map(n=>({id:n.id}));
  const L=natOn()&&NS.notif==='granted'?natPlan():[],sig=JSON.stringify(L);if(!force&&sig===natSig)return;natSig=sig;
  if(ids.length)await nat('LocalNotifications','cancel',{notifications:ids});if(L.length)await nat('LocalNotifications','schedule',{notifications:L});NS.nCount=L.length}catch(e){NS.notif='error'}}
async function natAskNotif(){try{const r=await nat('LocalNotifications','requestPermissions');NS.notif=r&&r.display;st.settings.natNotif=true;save();await natReminders(true);render();toast(NS.notif==='granted'?'Phone notifications on':'Notifications are blocked in Android settings')}catch(e){toast('Couldn’t turn on notifications')}}
function natNotifHTML(){if(!NATIVE)return'';const on=natOn()&&NS.notif==='granted';
 return`<div class="card"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><b>🔔 Phone notifications</b>${on?`<button class="vbtn" data-act="natnoff" aria-pressed="true">On</button>`:`<button class="pri" data-act="natnon">Turn on</button>`}</div>
 <p class="lab" style="margin:6px 0 0">${on?`${NS.nCount} reminders scheduled: meds, wind-down, movement breaks and workout days, from your settings in Care and Habits. They update when you change those settings.`:'Get meds, bedtime, movement-break and workout reminders as real notifications, no calendar needed.'}</p>
 ${on?`<label class="row lab" style="gap:8px;margin-top:8px;flex-wrap:nowrap"><input type="checkbox" data-natset="natStretch" ${st.settings.natStretch?'checked':''} style="width:22px;min-height:22px"> Daily stretch reminder at ${esc(fmtHM(st.settings.remSt||'15:00'))}</label><label class="row lab" style="gap:8px;flex-wrap:nowrap"><input type="checkbox" data-natset="windOn" ${st.settings.windOn!==false?'checked':''} style="width:22px;min-height:22px"> Wind-down reminder</label>`:''}</div>`}

/* ---------- app updates from GitHub releases ---------- */
async function natCheckUpdate(manual){if(!NATIVE)return;try{NS.info=NS.info||await nat('App','getInfo');const last=+st.settings.updChk||0;if(!manual&&Date.now()-last<6*36e5&&NS.upd==null)return;
  const r=await fetch('https://api.github.com/repos/bastion797/workout-log/releases/latest',{headers:{Accept:'application/vnd.github+json'}});if(!r.ok)return;const j=await r.json();
  const b=+(String(j.tag_name||'').match(/android-(\d+)/)||[])[1]||0,a=(j.assets||[]).find(x=>/\.apk$/i.test(x.name));st.settings.updChk=Date.now();save();
  NS.upd=b>(+NS.info.build||0)&&a?{b,url:a.browser_download_url}:false;if(NS.upd&&tab==='home')render();if(manual)toast(NS.upd?'App update available':'You have the latest app')}catch(e){if(manual)toast('Couldn’t check for updates')}}
function natUpdHTML(){if(!NATIVE||!NS.upd)return'';return`<div class="card" style="border:2px solid var(--acc)"><b>⬇️ App update ready</b><p class="lab" style="margin:4px 0 8px">Build ${NS.upd.b} of the Littlespring app is available (you have ${esc(NS.info&&NS.info.build||'?')}). Download it, then open the file to install. Your data stays.</p><button class="pri" data-act="natupd">Download update</button></div>`}
function natAboutHTML(){if(!NATIVE)return'';return`<p class="lab" style="margin:8px 0 0">Android app ${esc(NS.info?NS.info.version:'')} · <button class="ghost lab" data-act="natchk" style="min-height:32px;padding:0">Check for app update</button></p>`}

V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='natsteps'){natSteps(true).then(()=>render());return}
 if(a==='natnon'){natAskNotif();return}
 if(a==='natnoff'){st.settings.natNotif=false;save();natReminders(true).then(()=>render());return}
 if(a==='natautowalk'){const on=b.checked;st.settings.autoWalk=on;save();nat('LSSteps','setAutoWalk',{on}).then(w=>{NS.walkOn=!!(w&&w.on);toast(on?'Walks will be logged automatically':'Automatic walks off')}).catch(e=>toast(String(e&&e.message||e)));return}
 if(a==='natupd'&&NS.upd){location.href=NS.upd.url;return}
 if(a==='natchk'){natCheckUpdate(true);return}});
V0.addEventListener('change',ev=>{const t=ev.target;if(t.dataset&&t.dataset.natset){st.settings[t.dataset.natset]=t.checked;save();natReminders()}});
if(NATIVE){document.documentElement.classList.add('native');
 const s0=save;save=function(){const r=s0.apply(this,arguments);clearTimeout(natT);natT=setTimeout(()=>natReminders(),1500);return r};
 const boot=()=>{natSteps(false);natWalkResult();nat('LSSteps','walkStatus').then(s=>{if(s&&s.running&&!WALK.on){Object.assign(WALK,{on:true,nat:true,t0:+s.t0,steps:+s.steps||0,dist:+s.m||0,gps:!!s.gps,motion:true});WALK.iv=setInterval(async()=>{const x=await nat('LSSteps','walkStatus').catch(()=>null);if(!x)return;if(x.running){WALK.steps=+x.steps||0;WALK.dist=+x.m||0}else{clearInterval(WALK.iv);WALK.on=false;natWalkResult()}const e=$('#walkst');if(e)e.innerHTML=walkStats()},2000);render()}}).catch(()=>{});natReminders();natCheckUpdate(false);nat('App','getInfo').then(i=>{NS.info=i}).catch(()=>{})};
 setTimeout(boot,1200);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){natSteps(false);natWalkResult();natCheckUpdate(false)}})}
