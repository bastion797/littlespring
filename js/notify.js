/* Littlespring · Notifications: one place to choose every reminder the app can send.
   Most are off until you turn them on. On Android they're real notifications; on a computer they show
   while Littlespring is open in a tab (after you allow notifications). */

const NB2=()=>typeof BUDDY!=='undefined'?BUDDY:'Sprig';
const hhmm=m=>{m=((m%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const toM=t=>{const[h,m]=String(t||'00:00').split(':').map(Number);return h*60+(m||0)};
// key, group, label, description, default settings
const NDEF=[
 ['move','Movement','Move breaks','While you sit at a desk on weekdays',{every:60,from:'09:00',to:'17:00',wkd:false}],
 ['daylight','Movement','Morning daylight','A nudge to get outside for a few minutes',{t:'08:30'}],
 ['walk','Movement','Evening walk','A short walk after dinner',{t:'19:30'}],
 ['stretch','Movement','Stretch break','5 minutes of desk yoga once a day',{}],
 ['wind','Sleep','Start winding down','Opens your wind-down routine before bed',{}],
 ['bed','Sleep','Bedtime','Lights out, at your bedtime',{}],
 ['water','Food and water','Water','Every few hours during the day',{every:2,from:'09:00',to:'20:00'}],
 ['meals','Food and water','Log your meals','After breakfast, lunch and dinner',{b:'09:30',l:'13:30',d:'19:45'}],
 ['noise','Food and water','Food noise check-ins','Dewey asks how you’re doing at the times you pick',{t:'15:00',t2:'20:30',t3:''}],
 ['weigh','Body','Weigh-in','Once a week, same time of day',{wd:'MO',t:'07:30'}],
 ['mood','Mind','Mood check-in','One tap a day',{t:'20:00'}],
 ['grat','Mind','Gratitude','Write one good thing',{t:'21:00'}],
 ['habits','Mind','Habits','Check off today’s habits',{t:'20:30'}],
 ['med','Mind','Meditate','A short breathing or meditation break',{t:'12:30'}],
 ['workout','Motivation','Workout days','On the days you picked, at your workout time',{}],
 ['behind','Motivation','Weekend nudge','Saturday morning, only if you’re behind on workouts',{}],
 ['checkin','Motivation','Sunday check-in','Your week in three lines and a goal',{}],
 ['tip','Motivation','Tip of the day','One small tip each morning',{t:'10:00'}],
 ['grocery','Planning','Grocery day','Your list is ready to shop',{wd:'SU',t:'11:00'}]];
const NWD={SU:1,MO:2,TU:3,WE:4,TH:5,FR:6,SA:7},NWDL=[['MO','Mon'],['TU','Tue'],['WE','Wed'],['TH','Thu'],['FR','Fri'],['SA','Sat'],['SU','Sun']];
function nf(k){const S=st.settings,N=S.nf||(S.nf={});const d=NDEF.find(x=>x[0]===k);if(!N[k])N[k]={on:false,...(d?d[4]:{})};return N[k]}
// settings that already lived elsewhere stay in sync with these switches
function nfOn(k){const S=st.settings;if(k==='move')return typeof deskOn==='function'&&deskOn();if(k==='wind')return S.windOn!==false;if(k==='workout')return(S.days||[]).length>0&&S.workNotif!==false;if(k==='checkin')return S.remCheckin===true;if(k==='stretch')return!!S.natStretch;return!!nf(k).on}
function nfSet(k,on){const S=st.settings;if(k==='move'){S.deskOn=on}else if(k==='wind'){S.windOn=on}else if(k==='workout'){S.workNotif=on}else if(k==='checkin'){S.remCheckin=on}else if(k==='stretch'){S.natStretch=on;if(on&&!S.remSt)S.remSt='15:00'}else nf(k).on=on}

/* ---------- the schedule ---------- */
function notifExtra(){const L=[],add=(id,title,body,t,wd,go)=>{const m=toM(t);L.push({id,title,body,schedule:{on:wd?{weekday:wd,hour:Math.floor(m/60),minute:m%60}:{hour:Math.floor(m/60),minute:m%60},allowWhileIdle:true},extra:go?{go}:undefined,largeIcon:'ls_buddy'})};
 const S=st.settings,B=NB2();
 if(nfOn('move')&&S.brkWkd)breakTimes().forEach((t,i)=>{add(3000+i*10+1,`🧍 ${B}: move break!`,'Stand up and stretch with me for 2 minutes.',t,1,'mind');add(3000+i*10+7,`🧍 ${B}: move break!`,'Stand up and stretch with me for 2 minutes.',t,7,'mind')});
 if(nfOn('bed'))add(210,`😴 ${B}: bedtime`,'Lights out. Sleep well! I’ll see you in the morning.',bedT());
 if(nfOn('daylight'))add(844,`☀️ ${B}: a little daylight?`,'Five minutes outside in the morning helps you sleep better tonight.',nf('daylight').t,0,'mind');
 if(nfOn('walk'))add(845,`🚶 ${B}: evening walk?`,'A 10-minute walk after dinner is great for digestion.',nf('walk').t,0,'startwalk');
 if(nfOn('water')){const w=nf('water');let t=toM(w.from),i=0;while(t<=toM(w.to)&&i<12){add(800+i,`💧 ${B}: water break`,'Time for a glass of water. Tap +Water on Home.',hhmm(t),0,'qawater');t+=(+w.every||2)*60;i++}}
 if(nfOn('meals')){const m=nf('meals');add(820,`🍳 ${B}: log breakfast?`,'What did you have? You can just say it.',m.b,0,'qavoice');add(821,`🥗 ${B}: log lunch?`,'What did you have? You can just say it.',m.l,0,'qavoice');add(822,`🍝 ${B}: log dinner?`,'What did you have? You can just say it.',m.d,0,'qavoice')}
 if(nfOn('noise')){const w=nf('noise');[...new Set([w.t,w.t2,w.t3].filter(Boolean))].forEach((x,i)=>add(825+i,`💭 ${B}: how’s the food noise?`,'Want to take a quiet minute with me?',x,0,'noise'))}
 if(nfOn('weigh')){const w=nf('weigh');add(830,`⚖️ ${B}: weigh-in day`,'Step on the scale before eating, then log it.',w.t,NWD[w.wd]||2,'qaweight')}
 if(nfOn('grocery')){const g=nf('grocery');add(831,`🛒 ${B}: grocery day`,'Your grocery list is ready in Littlespring.',g.t,NWD[g.wd]||1,'meals')}
 if(nfOn('mood'))add(840,`🙂 ${B}: how was today?`,'One tap to log your mood.',nf('mood').t,0,'qamood');
 if(nfOn('grat'))add(841,`🙏 ${B}: one good thing?`,'Write down one thing you’re thankful for today.',nf('grat').t,0,'mind');
 if(nfOn('habits'))add(842,`✅ ${B}: habits check`,'Tap to check off today’s habits.',nf('habits').t,0,'mind');
 if(nfOn('med'))add(843,`🧘 ${B}: breathing break`,'One calm minute with me?',nf('med').t,0,'mind');
 if(nfOn('tip'))add(846,`💡 ${B}’s tip`,(()=>{try{return deweyTip().t}catch(e){return'A small tip is waiting for you.'}})(),nf('tip').t,0,'home');
 if(nfOn('behind')){try{const ws=wkStart(today()),n=sessions().filter(s=>s.date>=ws).length,t=+S.target||1;if(n<t){const d=new Date(ws+'T11:00');d.setDate(d.getDate()+5);if(d>new Date())L.push({id:850,title:`💪 ${B}: still time this week`,body:`${t-n} workout${t-n>1?'s':''} to go. Even a short one counts!`,schedule:{at:d,allowWhileIdle:true},extra:{go:'workout'},largeIcon:'ls_buddy'})}}catch(e){}}
 return L}
// add the new ones to the phone schedule, tag the old ones with where tapping goes, and honor the switches
{const _np=natPlan;natPlan=function(){let L=_np();const S=st.settings;
 if(S.workNotif===false)L=L.filter(n=>!(n.id>500&&n.id<510));if(S.remCheckin!==true)L=L.filter(n=>n.id!==700);
 L.forEach(n=>{if(n.id===200)n.extra={go:'winddown'};else if(n.id>=1000&&n.id<1500)n.extra={go:'mind'};else if(n.id>500&&n.id<510)n.extra={go:'workout'};else if(n.id===700)n.extra={go:'home'}});
 return L.concat(notifExtra()).slice(0,400)}}

/* ---------- tapping a notification opens the right place ---------- */
if(typeof NATIVE!=='undefined'&&NATIVE){try{const h=e=>{const g=e&&e.notification&&e.notification.extra&&e.notification.extra.go;if(g&&/^[a-z]{2,12}$/.test(g))setTimeout(()=>{location.hash='#'+g},400)};
 const P=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.LocalNotifications;if(P&&P.addListener)P.addListener('localNotificationActionPerformed',h);else if(Capacitor.addListener)Capacitor.addListener('LocalNotifications','localNotificationActionPerformed',h)}catch(e){}}

/* ---------- on a computer: show them while the app is open ---------- */
function webNotifTick(){if((typeof NATIVE!=='undefined'&&NATIVE)||!('Notification' in window)||Notification.permission!=='granted'||!st.settings.webNotif)return;
 const n=new Date(),hm=hhmm(n.getHours()*60+n.getMinutes()),wd=n.getDay()+1,key=today()+' '+hm,S=st.settings;if(S.webNLast===key)return;
 let L=[];try{L=natPlan()}catch(e){L=notifExtra()}
 const due=L.filter(x=>{const o=x.schedule&&x.schedule.on;if(o)return hhmm(o.hour*60+o.minute)===hm&&(!o.weekday||o.weekday===wd);const at=x.schedule&&x.schedule.at;return at&&Math.abs(new Date(at)-n)<60000});
 if(!due.length)return;S.webNLast=key;save();
 due.slice(0,2).forEach(x=>{try{const N=new Notification(x.title,{body:x.body,icon:'icon-192.png',tag:'ls'+x.id});N.onclick=()=>{window.focus();const g=x.extra&&x.extra.go;if(g)location.hash='#'+g;N.close()}}catch(e){}})}
setInterval(webNotifTick,20000);

/* ---------- the settings card ---------- */
function notifHTML(){const S=st.settings,nat=typeof NATIVE!=='undefined'&&NATIVE,web=!nat&&'Notification' in window;
 const natOk=nat&&natOn()&&NS.notif==='granted',webOk=web&&Notification.permission==='granted'&&S.webNotif;const ok=natOk||webOk;
 const groups=[...new Set(NDEF.map(x=>x[1]))];const count=NDEF.filter(x=>nfOn(x[0])).length;
 const tm=(k,f,v,l)=>`<label class="nf-t"><span>${l}</span><input type="time" data-nfk="${k}" data-nff="${f}" value="${esc(v)}" aria-label="${esc(l)}"></label>`;
 const extra=k=>{if(!nfOn(k))return'';const o=nf(k);switch(k){
  case'move':return`<div class="nf-x">${tm('move','from',typeof deskSt==='function'?deskSt():'09:00','From')}${tm('move','to',typeof deskEnd==='function'?deskEnd():'17:00','To')}<label class="nf-t"><span>Every</span><select data-nfk="move" data-nff="every" aria-label="How often">${[15,20,30,45,60,90,120].map(m=>`<option value="${m}" ${brkEvery()===m?'selected':''}>${m} min</option>`).join('')}</select></label><label class="row lab" style="gap:6px;flex-wrap:nowrap;margin:0"><input type="checkbox" data-nfk="move" data-nff="wkd" ${S.brkWkd?'checked':''} style="width:20px;min-height:20px"><span>Weekends too</span></label></div><p class="lab nf-n">${breakTimes().length*(S.brkWkd?7:5)} reminders a week</p>`;
  case'wind':return`<div class="nf-x">${tm('bed','bedT',bedT(),'Bedtime')}<label class="nf-t"><span>Start</span><select data-nfk="wind" data-nff="windMin" aria-label="How long before bed">${[15,30,45,60,90].map(m=>`<option value="${m}" ${(+S.windMin||45)===m?'selected':''}>${m} min before</option>`).join('')}</select></label></div>`;
  case'bed':return`<div class="nf-x">${tm('bed','bedT',bedT(),'Bedtime')}</div>`;
  case'water':return`<div class="nf-x">${tm(k,'from',o.from,'From')}${tm(k,'to',o.to,'To')}<label class="nf-t"><span>Every</span><select data-nfk="water" data-nff="every" aria-label="How often">${[1,2,3].map(h=>`<option value="${h}" ${(+o.every||2)===h?'selected':''}>${h} hour${h>1?'s':''}</option>`).join('')}</select></label></div>`;
  case'meals':return`<div class="nf-x">${tm(k,'b',o.b,'Breakfast')}${tm(k,'l',o.l,'Lunch')}${tm(k,'d',o.d,'Dinner')}</div>`;
  case'noise':return`<div class="nf-x">${tm(k,'t',o.t||'','Time 1')}${tm(k,'t2',o.t2||'','Time 2')}${tm(k,'t3',o.t3||'','Time 3')}</div>`;
  case'weigh':case'grocery':return`<div class="nf-x"><label class="nf-t"><span>Day</span><select data-nfk="${k}" data-nff="wd" aria-label="Day">${NWDL.map(([c,l])=>`<option value="${c}" ${o.wd===c?'selected':''}>${l}</option>`).join('')}</select></label>${tm(k,'t',o.t,'Time')}</div>`;
  case'workout':return`<p class="lab nf-n">${(S.days||[]).length?`On ${(S.days||[]).length} day${(S.days||[]).length>1?'s':''} a week at ${esc(fmtHM(S.rtime||'16:00'))}. Change the days in Workout reminders below.`:'Pick your days in Workout reminders below.'}</p>`;
  case'stretch':return`<div class="nf-x">${tm('stretch','remSt',S.remSt||'15:00','Time')}</div>`;
  case'behind':case'checkin':return'';
  default:return o.t?`<div class="nf-x">${tm(k,'t',o.t,'Time')}</div>`:''}};
 return`<div class="card nfcard"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:8px"><b>🔔 Notifications</b>
 ${nat?(natOk?`<button class="vbtn" data-act="natnoff" aria-pressed="true">On</button>`:`<button class="pri" data-act="natnon">Turn on</button>`):web?(webOk?`<button class="vbtn" data-act="webnoff" aria-pressed="true">On</button>`:`<button class="pri" data-act="webnon">Allow</button>`):''}</div>
 <p class="lab" style="margin:6px 0 4px">${nat?(natOk?`${NS.nCount||0} reminders scheduled. Pick the ones you want; they update right away.`:'Turn on notifications, then pick the reminders you want. They’re all optional.'):web?(webOk?'On a computer these show while Littlespring is open in a tab. On your phone, the Android app sends them even when it’s closed.':'Allow notifications to get reminders while Littlespring is open in a tab. The Android app sends them even when it’s closed.'):'This browser can’t show notifications.'} ${count} turned on.</p>
 ${groups.map(g=>`<div class="nf-g">${esc(g)}</div>${NDEF.filter(x=>x[1]===g).map(([k,,l,d])=>`<div class="nf-row"><label class="row" style="gap:10px;flex-wrap:nowrap;margin:0"><input type="checkbox" data-nfon="${k}" ${nfOn(k)?'checked':''} style="width:22px;min-height:22px"><span><b>${esc(l)}</b><span class="lab" style="display:block">${esc(d)}</span></span></label>${extra(k)}</div>`).join('')}`).join('')}
 ${nat||web?'':''}</div>`}
V0.addEventListener('change',e=>{const t=e.target;
 if(t.dataset.nfon){const k=t.dataset.nfon;nfSet(k,t.checked);save();if(typeof natReminders==='function')natReminders(true).then(()=>render());render();
  if(t.checked&&typeof NATIVE!=='undefined'&&NATIVE&&NS.notif!=='granted')natAskNotif();else if(t.checked&&!(typeof NATIVE!=='undefined'&&NATIVE)&&'Notification' in window&&Notification.permission!=='granted')webAskNotif();return}
 if(t.dataset.nfk){const k=t.dataset.nfk,f=t.dataset.nff,S=st.settings,v=t.type==='checkbox'?t.checked:t.value;
  if(k==='move'){if(f==='from')S.deskStart=v;else if(f==='to')S.deskEnd=v;else if(f==='every')S.brkEvery=+v;else if(f==='wkd')S.brkWkd=v}
  else if(f==='bedT')S.bedT=v;else if(f==='remSt')S.remSt=v;else if(f==='windMin')S.windMin=+v;else nf(k)[f]=f==='every'?+v:v;
  save();if(typeof natReminders==='function')natReminders(true);render()}});
async function webAskNotif(){try{const r=await Notification.requestPermission();st.settings.webNotif=r==='granted';save();render();toast(r==='granted'?'Notifications allowed on this device':'Notifications are blocked in this browser')}catch(e){}}
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='webnon'){webAskNotif();return}if(a==='webnoff'){st.settings.webNotif=false;save();render();return}});

/* ---------- wind-down routine ---------- */
const WDSTEPS=[['💡','Dim the lights','Lamps instead of ceiling lights. Turn on night mode on your phone.'],['🎒','Set up tomorrow','Clothes, bag, water bottle. Two minutes, then it’s off your mind.'],
 ['🧘','Bedtime yoga','Five gentle minutes to loosen up.','wdyoga'],['📵','Screens away','Put your phone on the charger across the room.'],['🌬️','4-7-8 breathing','Three slow minutes to settle in.','wdbreath'],['🛏️','Lights out','Sleep well!']];
// short (Home): only the next step, with the full list folded under it
function windRoutineHTML(short){const S=st.settings,d=today(),W=(S.wdDone&&S.wdDone.d===d)?S.wdDone.s:[];const[bh,bm]=bedT().split(':').map(Number),n=new Date();let left=bh*60+bm-(n.getHours()*60+n.getMinutes());if(left<-180)left+=1440;
 const li=([i,t,dsc,act],k)=>{const ok=W.includes(k);return`<li class="${ok?'ok':''}"><button class="gsck wdck" data-act="wdstep" data-k="${k}" aria-pressed="${ok}" aria-label="${esc(t)}: ${ok?'done':'not done'}">${ok?'✓':''}</button><div><b>${i} ${esc(t)}</b>${ok?'':`<span class="lab">${esc(dsc)}</span>`}</div>${act&&!ok?`<button data-act="${act}" data-wd="${k}">Start</button>`:''}</li>`},ol=L=>`<ol class="gslist" style="margin-top:8px">${L.join('')}</ol>`,all=WDSTEPS.map(li),nx=WDSTEPS.findIndex((_,k)=>!W.includes(k)),
  lst=!short?ol(all):(nx<0?'':ol([all[nx]]))+`<details class="nxmore"><summary>See all the steps</summary>${ol(all.filter((_,k)=>k!==nx))}</details>`;
 return`<div class="card wide wdcard" id="wdroutine"><div class="ex-top"><div><div class="lab">${left>0?`Bed in ${left>=60?Math.floor(left/60)+' h ':''}${left%60} min`:'It’s bedtime'}</div><h3 style="margin:2px 0 0">🌙 Wind-down routine</h3></div><span class="evn">${W.length}/${WDSTEPS.length}</span></div>
 ${lst}
 ${W.length===WDSTEPS.length?'<p style="margin:8px 0 0;font-weight:700">All done. Sweet dreams! 🌙</p>':''}</div>`}
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act,S=st.settings,d=today();
 if(a==='wdstep'||(b.dataset.wd&&(a==='wdyoga'||a==='wdbreath'))){if(!S.wdDone||S.wdDone.d!==d)S.wdDone={d,s:[]};const k=+(b.dataset.k??b.dataset.wd),L=S.wdDone.s,i=L.indexOf(k);if(a==='wdstep'&&i>=0)L.splice(i,1);else if(i<0)L.push(k);
  if(L.includes(3)){const h=hday(addD(d,1));h.scr=1}save();if(a==='wdstep'){try{sfx('sfx-task',.5)}catch(x){}render()}
  if(L.length===WDSTEPS.length&&S.wdFin!==d){S.wdFin=d;save();toast('🌙 Wind-down complete. Sleep well!')}}
 if(a==='wdstart'){S.wdOpen=d;save();mindMode='habits';if(tab==='mind')render();else go('mind');setTimeout(()=>{const r=document.getElementById('wdroutine');r&&r.scrollIntoView({block:'start',behavior:'smooth'})},300)}});

/* ---------- Back (phone button, or Esc on a computer): close whatever is open inside the tab first ---------- */
const INNER_CLOSE=['[data-act=fecancel]','[data-act=fdx]','[data-act=mpickx]','[data-act=mback]','[data-act=rcancel]','[data-act=cancelswap]','[data-act=syclose]','[data-act=pulsex]','[data-act=ecx]','[data-act=mdx]','[data-act=exclose]','[data-act=finclose]','[data-act=sumx]'];
function backInside(){const vis=el=>el&&!el.hidden&&el.offsetParent!==null||(el&&getComputedStyle(el).position==='fixed'&&!el.hidden&&getComputedStyle(el).display!=='none');
 if(typeof pvClose==='function'&&pvClose())return true;
 if(document.getElementById('gscoach')){gsClear();return true}
 if(typeof EXON!=='undefined'&&EXON){explainStop();return true}
 const qa=document.getElementById('qa');if(qa&&!qa.hidden){if(typeof qaMode!=='undefined'&&qaMode!=='menu'&&qaFromMenu){qaMode='menu';qaFood=null;qaRender()}else qaClose();return true}
 const md=document.getElementById('modal');if(md&&!md.hidden){const c=document.getElementById('mno');c?c.click():md.hidden=true;return true}
 const sc=document.getElementById('scan');if(sc&&!sc.hidden){try{stopScan()}catch(e){sc.hidden=true}sc.hidden=true;return true}
 if(document.getElementById('recap')){try{recapClose()}catch(e){document.getElementById('recap').remove()}return true}
 const lv=document.querySelector('.lvup.on');if(lv){const b=lv.querySelector('button');b?b.click():lv.remove();return true}
 const bc=document.querySelector('.bcel');if(bc){bc.click();bc.dispatchEvent(new MouseEvent('click',{bubbles:true}));setTimeout(()=>{const x=document.querySelector('.bcel');if(x)x.remove()},400);return true}
 const pl=document.getElementById('plates');if(pl&&!pl.hidden&&getComputedStyle(pl).display!=='none'){const c=pl.querySelector('[data-act=platesx],[aria-label=Close],.ghost');if(c)c.click();else pl.remove();if(document.getElementById('plates'))document.getElementById('plates').remove();return true}
 if(typeof homeEdit!=='undefined'&&homeEdit&&tab==='home'){homeEdit=false;render();return true}
 if(typeof yBuild!=='undefined'&&yBuild){yBuild=null;render();return true}
 if(typeof YG!=='undefined'&&YG){ask('End this yoga session?','End','Keep going').then(ok=>{if(ok){try{yStop()}catch(e){}YG=null;render()}});return true}
 if(typeof WU!=='undefined'&&WU){const b=document.querySelector('#view [data-act=wuend],#view [data-act=wuskip]');if(b){b.click();return true}}
 if(typeof SG!=='undefined'&&SG&&tab==='workout'){smEnd();return true}
 if(typeof MD!=='undefined'&&MD.run&&tab==='mind'){ask('End this session?','End','Keep going').then(ok=>{if(ok)try{medEnd(false)}catch(e){}});return true}
 if(!st.settings.welcomed&&typeof wzStep!=='undefined'){if(wzStep>(st.settings.wzAgain?1:0)){wzStep--;render()}else if(st.settings.wzAgain){delete st.settings.wzAgain;st.settings.welcomed=true;save();render()}return true}
 const fb=document.getElementById('fselbar');if(fb&&!fb.hidden){document.querySelectorAll('#view .mchk:checked').forEach(c=>c.checked=false);fselBar();return true}
 if(typeof slEdit!=='undefined'&&slEdit){slEdit=null;render();return true}
 for(const q of INNER_CLOSE){const b=document.querySelector('#view '+q);if(b&&b.offsetParent!==null){b.click();return true}}
 if(tab==='garden'&&typeof gArea!=='undefined'&&gArea!=='main'){gArea='main';render();return true}
 return false}
if(typeof NATIVE!=='undefined'&&NATIVE){try{const P=window.Capacitor&&Capacitor.Plugins&&Capacitor.Plugins.App;
 const onBack=e=>{if(backInside())return;if(tab!=='home'){if(e&&e.canGoBack&&history.length>1)history.back();else go('home');return}nat('App','minimizeApp').catch(()=>{})};
 if(P&&P.addListener)P.addListener('backButton',onBack);else if(Capacitor.addListener)Capacitor.addListener('App','backButton',onBack)}catch(e){}}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.defaultPrevented){if(backInside())e.preventDefault()}});
