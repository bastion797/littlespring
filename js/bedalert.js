/* Littlespring · Bedtime alerts with a Start night mode button (15.20, Android app).
   In Body › Sleep › Smart alarm, turn on Bedtime alerts: a "get ready for bed" alert some minutes before bed
   (the wind-down reminder) and a bedtime alert with a Start night mode button right in the notification.
   Tapping the button opens Littlespring straight into night mode, with the night screen showing.
   Uses the reminders that already exist (wind-down = id 200, bedtime = id 210, both on st.settings), so the
   Notifications card in Me and this card stay in sync. */
const BA_T=(k,...v)=>{let x=typeof t==='function'?t(k):k;v.forEach(y=>{x=x.replace('{x}',y)});return x};
const baPrep=()=>st.settings.windOn!==false?(+st.settings.windMin||45):0;
function bedAlertHTML(){const S=st.settings,on=nfOn('bed'),bt=bedT(),p=baPrep();
 let line='';if(on&&!S.nightNoAlarm){const w=S.nightWake||'07:00',[bh,bm]=bt.split(':').map(Number),[wh,wm]=w.split(':').map(Number),m=((wh*60+wm)-(bh*60+bm)+1440)%1440;
  line=BA_T('That’s {x} in bed before your {x} alarm.',(m>=60?Math.floor(m/60)+' h ':'')+(m%60?m%60+' min':'').trim(),fmtHM(w))}
 return`<div id="bedal" style="margin-top:12px;padding-top:10px;border-top:1px solid var(--line,rgba(0,0,0,.08))">
 <label class="row" style="gap:10px;flex-wrap:nowrap"><input type="checkbox" id="bedalon" ${on?'checked':''} style="width:22px;min-height:22px"><span><b>Bedtime alerts</b><br><span class="lab">A heads-up to get ready, then a bedtime alert with a <b>Start night mode</b> button. Tap it and the night screen opens.</span></span></label>
 ${on?`<div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px"><label class="f" style="margin:0;flex:1 1 9em"><span>Bedtime</span><input type="time" id="bedalt" value="${esc(bt)}"></label>
 <label class="f" style="margin:0;flex:1 1 9em"><span>Get ready</span><select id="bedalprep">${[[0,'No heads-up'],[15,'15 min before'],[30,'30 min before'],[45,'45 min before'],[60,'60 min before'],[90,'90 min before']].map(([v,l])=>`<option value="${v}" ${p===v?'selected':''}>${l}</option>`).join('')}</select></label></div>
 ${line?`<p class="lab" style="margin:6px 0 0">${esc(line)}</p>`:''}
 ${NS.notif&&NS.notif!=='granted'?`<p class="lab" style="margin:6px 0 0">Notifications are off for Littlespring. <button class="ghost" data-act="natnon">Turn on</button></p>`:''}`:''}</div>`}
{const _n=nightCardHTML;nightCardHTML=function(){const h=_n.apply(this,arguments);if(!nightOK()||(nightSt&&nightSt.on)||!/<\/div>\s*$/.test(h))return h;return h.replace(/<\/div>\s*$/,bedAlertHTML()+'</div>')}}
V0.addEventListener('change',e=>{const x=e.target,S=st.settings;if(!['bedalon','bedalt','bedalprep'].includes(x.id))return;
 if(x.id==='bedalon'){nfSet('bed',x.checked);if(x.checked&&S.windOn===false&&!S.baSeen){S.windOn=true;S.windMin=S.windMin||30}S.baSeen=1}
 if(x.id==='bedalt'&&/^\d\d:\d\d$/.test(x.value))S.bedT=x.value;
 if(x.id==='bedalprep'){const v=+x.value;if(v){S.windOn=true;S.windMin=v}else S.windOn=false}
 save();if(typeof natReminders==='function')natReminders(true).then(()=>render()).catch(()=>{});render();
 if(x.id==='bedalon'&&x.checked){if(NS.notif!=='granted'||st.settings.natNotif===false)natAskNotif();else toast(BA_T('Bedtime alert set for {x}',fmtHM(bedT())))}});

/* the bedtime alert gets the button; it shows on the lock screen too (it only says it's bedtime) */
{const _p=natPlan;natPlan=function(){const L=_p.apply(this,arguments)||[];if(!nightOK())return L;
 L.forEach(x=>{const k=typeof rpKey==='function'?rpKey(x):(x.id===210?'bed':x.id===200?'wind':null);
  if(k==='bed'){x.actionTypeId='ls-bed';x.channelId='ls-bed';x.body=BA_T('Tap Start night mode when you lie down. I’ll keep the night screen dim.');x.extra={bed:1}}
  else if(k==='wind'){x.channelId='ls-bed';x.body=BA_T('Bed at {x}. Time to get ready: teeth, charger, lights down.',fmtHM(bedT()))}});
 return L}}
// don't ring "bedtime" tonight when night mode is already on
if(typeof SMART!=='undefined')SMART.bed=()=>typeof nightSt!=='undefined'&&!!nightSt&&!!nightSt.on;
let baReady=false;
{const _r=natReminders;natReminders=async function(){if(!baReady&&NATIVE&&nightOK()){try{
  await nat('LocalNotifications','registerActionTypes',{types:[{id:'ls-bed',actions:[{id:'night',title:BA_T('Start night mode')}]}]});
  await nat('LocalNotifications','createChannel',{id:'ls-bed',name:BA_T('Bedtime'),description:BA_T('Get-ready and bedtime alerts, with a Start night mode button.'),importance:4,visibility:1});baReady=true}catch(e){}}
 return _r.apply(this,arguments)}}

/* tapping it: the button starts night mode, the alert itself opens Sleep */
async function bedGo(n){n=n||0;try{if(!n&&typeof nightPoll==='function')await nightPoll()}catch(e){}
 if(typeof nightSt!=='undefined'&&nightSt&&nightSt.on){nsHide=false;nightScrShow();return}
 bodyMode='sleep';if(tab!=='body')go('body');else render();
 setTimeout(()=>{if(nightSt&&nightSt.on){nsHide=false;nightScrShow();return}const b=document.querySelector('[data-act=nightgo]');if(b){b.scrollIntoView({block:'center'});b.click()}else if(n<6)bedGo(n+1);else toast(BA_T('Night tracking needs the newest Android app'))},n?700:900)}
if(typeof NATIVE!=='undefined'&&NATIVE){try{const h=e=>{const x=e&&e.notification;if(!x||!x.extra||!x.extra.bed)return;
  if(e.actionId==='night')setTimeout(()=>bedGo(),500);else setTimeout(()=>{bodyMode='sleep';go('body')},400)};
 const P=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.LocalNotifications;if(P&&P.addListener)P.addListener('localNotificationActionPerformed',h);else if(Capacitor.addListener)Capacitor.addListener('LocalNotifications','localNotificationActionPerformed',h)}catch(e){}}
// after night mode starts or stops, reschedule so tonight's bedtime alert is skipped (or comes back)
V0.addEventListener('click',e=>{if(e.target.closest('[data-act=nightgo],[data-act=nightstop]'))setTimeout(()=>{try{natReminders(true)}catch(x){}},4000)});
{const _s=nsStop;nsStop=async function(){const r=await _s.apply(this,arguments);setTimeout(()=>{try{natReminders(true)}catch(x){}},4000);return r}}

/* 15.21: Sebastian had made his own bedtime reminders before; show any reminder that would ring close to the
   bedtime or get-ready alert (or is a bed/sleep reminder of his own in the evening), with a Turn off button. */
function bedOverlaps(){const bt=toM(bedT()),p=baPrep(),T=[bt].concat(p?[(bt-p+1440)%1440]:[]),out=[],seen=new Set();
 const near=m=>T.some(x=>{const d=Math.abs(m-x)%1440;return Math.min(d,1440-d)<=20}),eve=m=>m>=18*60||m<4*60;
 const sleepy=/bed|sleep|night|wind|tired|lights|dormir|cama|noche|sueño/i;
 custRem().forEach((r,i)=>{if(r.on===false||!r.t)return;const m=toM(r.t);if(near(m)||(sleepy.test(r.n)&&eve(m))){seen.add('c:'+r.id);out.push({k:'c:'+r.id,n:'⏰ '+r.n,t:r.t})}});
 let L=[];try{L=natPlan()}catch(e){}
 L.forEach(x=>{const k=typeof rpKey==='function'?rpKey(x):x.key;if(!k||k==='bed'||k==='wind'||seen.has(k))return;
  const o=x.schedule&&x.schedule.on,a=x.schedule&&x.schedule.at&&new Date(x.schedule.at),m=o?o.hour*60+o.minute:a?a.getHours()*60+a.getMinutes():null;
  if(m==null||!near(m))return;seen.add(k);out.push({k,n:x.title,t:hhmm(m)})});
 return out}
function bedOverlapHTML(){const L=bedOverlaps();
 if(!L.length)return`<p class="lab" style="margin:6px 0 0">✓ ${esc(BA_T('No other reminders ring near bedtime.'))}</p>`;
 return`<div id="bedover" style="margin-top:8px"><p class="lab" style="margin:0 0 4px">${esc(BA_T('These reminders also ring around bedtime. Turn off any you don’t need:'))}</p>
 ${L.map(o=>`<div class="row" style="gap:8px;flex-wrap:nowrap;align-items:center;padding:4px 0"><span style="flex:1;min-width:0">${esc(o.n)} · ${esc(fmtHM(o.t))}</span><button class="chip" data-act="bedoff" data-k="${esc(o.k)}">${esc(BA_T('Turn off'))}</button></div>`).join('')}</div>`}
{const _b=bedAlertHTML;bedAlertHTML=function(){const h=_b.apply(this,arguments);if(!nfOn('bed'))return h;return h.replace(/<\/div>\s*$/,bedOverlapHTML()+'</div>')}}
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=bedoff]');if(!b)return;const k=b.dataset.k;
 if(k.startsWith('c:')){const r=custRem().find(x=>'c:'+x.id===k);if(r)r.on=false}else if(NDEF.some(x=>x[0]===k))nfSet(k,false);else return;
 save();try{natReminders(true)}catch(x){}render();toast(BA_T('Reminder turned off'))});
