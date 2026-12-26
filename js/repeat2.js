/* Repeat for every reminder: daily, weekly, monthly or yearly, every 1–30 days / 1–12 weeks / 1–24 months /
   1–10 years, on the days you pick, at your time, from a start date. A reminder with its own repeat is scheduled
   as exact dates for the next 6 weeks (topped up each time the app opens); calendars get a real repeating event. */
const RPF=[['day','Daily','day'],['week','Weekly','week'],['month','Monthly','month'],['year','Yearly','year']];
const RPMAX={day:30,week:12,month:24,year:10};
const RPWD=[['Sun','SU'],['Mon','MO'],['Tue','TU'],['Wed','WE'],['Thu','TH'],['Fri','FR'],['Sat','SA']];
const RPNTH=[[1,'first'],[2,'second'],[3,'third'],[4,'fourth'],[5,'last']];
const RPMON=['January','February','March','April','May','June','July','August','September','October','November','December'];
// which reminder a scheduled notification belongs to (built-in ones by id range)
function rpKey(x){if(x.key)return x.key;const i=x.id;
 if(i===200)return'wind';if(i===210)return'bed';if((i>=1000&&i<1500)||(i>=3000&&i<4000))return'move';if(i>=800&&i<812)return'water';if(i>=820&&i<823)return'meals';if(i>=825&&i<828)return'noise';
 return({830:'weigh',831:'grocery',840:'mood',841:'grat',842:'habits',843:'med',844:'daylight',845:'walk',846:'tip',600:'stretch',700:'checkin'})[i]||(i>500&&i<510?'workout':null)}
const RPNO=new Set(['behind']); // "only if you're behind" picks its own day
const rpAll=()=>st.settings.nfRep||(st.settings.nfRep={});
function rpGet(k){if(k.startsWith('c:')){const r=custRem().find(x=>'c:'+x.id===k);return r&&r.rep||null}return rpAll()[k]||null}
function rpSet(k,v){if(k.startsWith('c:')){const r=custRem().find(x=>'c:'+x.id===k);if(r){if(v)r.rep=v;else delete r.rep}}else{if(v)rpAll()[k]=v;else delete rpAll()[k]}save();try{natReminders(true)}catch(e){}}
// one time for the reminder (several times, like meals or water, keep their own times)
const RPMULTI=new Set(['move','water','meals','noise','wind','workout']);
function rpTime(k){const S=st.settings;if(k.startsWith('c:')){const r=custRem().find(x=>'c:'+x.id===k);return r?r.t:'09:00'}if(k==='bed')return typeof bedT==='function'?bedT():'23:00';if(k==='stretch')return S.remSt||'15:00';if(k==='checkin')return'10:00';return nf(k).t||'09:00'}
function rpTimeSet(k,v){const S=st.settings;if(!v)return;if(k.startsWith('c:')){const r=custRem().find(x=>'c:'+x.id===k);if(r)r.t=v}else if(k==='bed')S.bedT=v;else if(k==='stretch')S.remSt=v;else if(k!=='checkin')nf(k).t=v}
const p2=n=>String(n).padStart(2,'0'),rpD=d=>new Date(d+'T12:00'),rpDim=(y,m)=>new Date(y,m+1,0).getDate();
function rpMatch(r,D){const S=rpD(r.start||today()),days=Math.round((D-S)/864e5);if(days<0)return false;const n=Math.max(1,+r.n||1);
 if(r.f==='day')return days%n===0;
 if(r.f==='week'){const W=(r.days&&r.days.length)?r.days:[S.getDay()];if(!W.includes(D.getDay()))return false;const wk=x=>{const t=new Date(x);t.setDate(t.getDate()-((t.getDay()+6)%7));return t};return Math.round((wk(D)-wk(S))/6048e5)%n===0}
 const mo=(D.getFullYear()-S.getFullYear())*12+D.getMonth()-S.getMonth();
 if(r.f==='month'){if(mo%n)return false;if(r.mode==='nth'){if(D.getDay()!==+r.wd)return false;const k=Math.ceil(D.getDate()/7);return +r.nth===5?D.getDate()+7>rpDim(D.getFullYear(),D.getMonth()):k===+r.nth}
  const want=r.dom==='last'?rpDim(D.getFullYear(),D.getMonth()):Math.min(+r.dom||S.getDate(),rpDim(D.getFullYear(),D.getMonth()));return D.getDate()===want}
 if(r.f==='year'){if((D.getFullYear()-S.getFullYear())%n)return false;const m=r.mon!=null?+r.mon:S.getMonth();return D.getMonth()===m&&D.getDate()===Math.min(+r.dom||S.getDate(),rpDim(D.getFullYear(),m))}return false}
function rpRule(r){const n=Math.max(1,+r.n||1),I=n>1?';INTERVAL='+n:'';
 if(r.f==='day')return'FREQ=DAILY'+I;if(r.f==='week')return'FREQ=WEEKLY'+I+';BYDAY='+((r.days&&r.days.length?r.days:[rpD(r.start||today()).getDay()]).map(d=>RPWD[d][1]).join(','));
 if(r.f==='month')return'FREQ=MONTHLY'+I+(r.mode==='nth'?';BYDAY='+(+r.nth===5?'-1':r.nth)+RPWD[+r.wd][1]:';BYMONTHDAY='+(r.dom==='last'?-1:(+r.dom||rpD(r.start||today()).getDate())));
 return'FREQ=YEARLY'+I+';BYMONTH='+((r.mon!=null?+r.mon:rpD(r.start||today()).getMonth())+1)+';BYMONTHDAY='+(+r.dom||rpD(r.start||today()).getDate())}
function rpSay(r,k){if(!r)return rpDefault(k);const n=Math.max(1,+r.n||1),u=RPF.find(f=>f[0]===r.f)[2],ev=n===1?(r.f==='day'?'Every day':'Every '+u):n===2&&r.f!=='day'?'Every other '+u:`Every ${n} ${u}s`;
 let on='';if(r.f==='week'){const W=(r.days&&r.days.length?r.days:[rpD(r.start||today()).getDay()]).slice().sort((a,b)=>((a+6)%7)-((b+6)%7));on=W.length===7?' on every day':W.join()==='1,2,3,4,5'?' on weekdays':W.join()==='6,0'||W.join()==='0,6'?' on weekends':' on '+W.map(d=>RPWD[d][0]).join(', ')}
 if(r.f==='month')on=r.mode==='nth'?` on the ${RPNTH.find(x=>x[0]===+r.nth)[1]} ${RPWD[+r.wd][0]}`:r.dom==='last'?' on the last day':` on day ${+r.dom||rpD(r.start||today()).getDate()}`;
 if(r.f==='year')on=` on ${RPMON[r.mon!=null?+r.mon:rpD(r.start).getMonth()].slice(0,3)} ${+r.dom||rpD(r.start).getDate()}`;return ev+on}
function rpDefault(k){if(k==='move')return st.settings.brkWkd?'Every day':'Weekdays';if(k==='workout')return'Your workout days';if(k==='checkin')return'Every Sunday';
 if(k==='weigh'||k==='grocery'){const o=nf(k),l=(NWDL.find(x=>x[0]===o.wd)||[0,'Mon'])[1];return'Every '+l}
 if(k.startsWith('c:')){const r=custRem().find(x=>'c:'+x.id===k);return r&&(r.days||[]).length?'Every '+RWD.filter(w=>r.days.includes(w[1])).map(w=>w[2]).join(', '):'Every day'}return'Every day'}

/* smart reminders: skip today's reminder when you've already done that thing (on by default) */
const smartOn=()=>st.settings.smartRem!==false;
const SMART={meals:x=>{const k={820:'breakfast',821:'lunch',822:'dinner'}[x.id];return!!k&&st.food.some(f=>f.d===today()&&f.ml===k)},
 water:()=>{try{return waterOn()>=waterGoal()}catch(e){return false}},mood:()=>{try{return!!moodOn()}catch(e){return false}},
 grat:()=>(st.grat||[]).some(g=>g.d===today()&&(g.t||[]).some(Boolean)),habits:()=>{const HL=st.habitList||[],HD=(st.habits||{})[today()]||{};return HL.length>0&&HL.every(h=>HD[h.id||h.k||h])},
 weigh:()=>st.weights.some(w=>w.d===today()),med:()=>{try{return medLog().some(m=>m.d===today())}catch(e){return false}}};
/* schedule: reminders with their own repeat become exact dates for the next 6 weeks */
{const _p=natPlan;natPlan=function(){const L=_p.apply(this,arguments)||[],out=[],seen=new Set(),now=new Date();
 L.forEach(x=>{const k=rpKey(x),own=k&&!RPNO.has(k)&&rpGet(k),r=own||(k&&smartOn()&&SMART[k]?{f:'day',n:1,start:'2000-01-03',auto:1}:null);if(!r||!x.schedule||!x.schedule.on){out.push(x);return}
  const o=x.schedule.on;let h=o.hour,m=o.minute;if(!RPMULTI.has(k)){const[t1,t2]=rpTime(k).split(':').map(Number);h=t1;m=t2}
  const ignoreWd=r.f!=='day'||!o.weekday;let c=0;
  for(let i=0;i<(r.auto?8:42)&&c<30;i++){const D=new Date();D.setHours(12,0,0,0);D.setDate(D.getDate()+i);if(!ignoreWd&&o.weekday&&D.getDay()+1!==o.weekday)continue;if(!rpMatch(r,D))continue;
   const at=new Date(D);at.setHours(h,m,0,0);if(at<=now)continue;if(i===0&&smartOn()&&SMART[k]&&SMART[k](x))continue; // already done today: skip it
  const sig=k+'|'+at.getTime();if(seen.has(sig))continue;seen.add(sig);
   out.push({...x,id:(x.id%100000)*40+c,schedule:{at,allowWhileIdle:true},rr:rpRule(r),key:k});c++}});
 return out.slice(0,450)}}
// calendar file: one repeating event per reminder with its own repeat
{const _c=remCalICS;remCalICS=function(){const R=_c.apply(this,arguments),L=natPlan().filter(x=>x.rr),done=new Set(),ev=[],now=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z',e2=s=>String(s||'').replace(/[\\;,]/g,m=>'\\'+m).replace(/\n/g,'\\n');
 L.forEach(x=>{const a=new Date(x.schedule.at),tm=p2(a.getHours())+p2(a.getMinutes()),g=x.title+'|'+x.rr+'|'+tm;if(done.has(g))return;done.add(g);
  ev.push(['BEGIN:VEVENT',`UID:ls-${x.key}-${tm}@littlespring`,'DTSTAMP:'+now,`DTSTART:${a.getFullYear()}${p2(a.getMonth()+1)}${p2(a.getDate())}T${tm}00`,'DURATION:PT10M','RRULE:'+x.rr,'SUMMARY:'+e2(x.title),'DESCRIPTION:'+e2(x.body),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+e2(x.title),'TRIGGER:PT0M','END:VALARM','END:VEVENT'].join('\r\n'))});
 // drop the one-off copies of those dates the base file made, and add the repeating events instead
 const body=R.ics.replace(/\r?\nEND:VCALENDAR\s*$/,''),keep=body.split('BEGIN:VEVENT').filter((b,i)=>i===0||!L.some(x=>b.includes('SUMMARY:'+e2(x.title))&&!/RRULE:/.test(b)));let ics=keep.join('BEGIN:VEVENT').replace(/\r?\n$/,'')+'\r\n'+ev.join('\r\n')+(ev.length?'\r\n':'')+'END:VCALENDAR';ics=ics.replace(/\r\n\r\n/g,'\r\n');
 return{n:(ics.match(/BEGIN:VEVENT/g)||[]).length,ics}}}

/* the editor: a sheet that opens from a reminder's 🔁 chip */
let RP=null;
const rpName=k=>k.startsWith('c:')?((custRem().find(x=>'c:'+x.id===k)||{}).n||'Reminder'):((NDEF.find(x=>x[0]===k)||[])[2]||'Reminder');
function rpOpen(k){const r=rpGet(k),wd=new Date().getDay();const base={f:'day',n:1,days:[],dom:new Date().getDate(),mode:'day',nth:1,wd,mon:new Date().getMonth(),start:today()};RP={k,d:r?{...base,...JSON.parse(JSON.stringify(r))}:base,t:rpTime(k),on:!!r};if(r&&r.start&&r.dom==null){const sd=rpD(r.start);RP.d.dom=sd.getDate();RP.d.mon=sd.getMonth()}
 if(!r&&(k==='weigh'||k==='grocery')){RP.d={...RP.d,f:'week',days:[(NWD[nf(k).wd]||2)-1]}}let o=document.getElementById('rpsheet');if(!o){o=document.createElement('div');o.id='rpsheet';document.body.appendChild(o)}o.hidden=false;rpDraw()}
function rpClose(){RP=null;const o=document.getElementById('rpsheet');if(o)o.hidden=true}
const RPPRE=[['Every day',{f:'day',n:1}],['Weekdays',{f:'week',n:1,days:[1,2,3,4,5]}],['Weekends',{f:'week',n:1,days:[6,0]}],['Every week',{f:'week',n:1}],['Every 2 weeks',{f:'week',n:2}],['Every 3 weeks',{f:'week',n:3}],['Every 4 weeks',{f:'week',n:4}],['Every month',{f:'month',n:1,mode:'day'}],['Every 2 months',{f:'month',n:2,mode:'day'}],['Every 3 months',{f:'month',n:3,mode:'day'}],['Every 6 months',{f:'month',n:6,mode:'day'}],['Every year',{f:'year',n:1}]];
function rpDraw(){const o=document.getElementById('rpsheet');if(!o||!RP)return;const d=RP.d,k=RP.k,u=RPF.find(f=>f[0]===d.f)[2],one=!RPMULTI.has(k),wd0=d.days&&d.days.length?d.days:[rpD(d.start||today()).getDay()];
 const sel=(id,opts,v,lab)=>`<select id="${id}" aria-label="${lab}">${opts.map(([val,l])=>`<option value="${val}" ${String(val)===String(v)?'selected':''}>${l}</option>`).join('')}</select>`;
 const preOn=p=>Object.entries(p).every(([a,b])=>a==='days'?JSON.stringify((d.days||[]).slice().sort())===JSON.stringify(b.slice().sort()):String(d[a])===String(b))&&(p.days||d.f!=='week'||(d.days||[]).length<=1);
 o.innerHTML=`<div class="box" role="dialog" aria-label="Repeat for ${esc(rpName(k))}"><div class="ex-top"><b style="font-size:18px">🔁 ${esc(rpName(k))}</b><button type="button" class="ghost" data-rp="x" aria-label="Close">✕</button></div>
 <div class="rp-sum" aria-live="polite">${esc(rpSay(d,k))}${one?' at '+esc(typeof fmtHM==='function'?fmtHM(RP.t):RP.t):''}</div>
 <div class="lab rp-h">Quick picks</div><div class="scroll-x rp-pre">${RPPRE.map(([l,p],i)=>`<button type="button" class="chip" data-rpp="${i}" aria-pressed="${preOn(p)}">${l}</button>`).join('')}</div>
 <div class="lab rp-h">Repeats</div><div class="seg rp-seg">${RPF.map(([f,l])=>`<button type="button" data-rpf="${f}" aria-pressed="${d.f===f}">${l}</button>`).join('')}</div>
 <div class="rp-line"><span>Every</span>${sel('rpn',Array.from({length:RPMAX[d.f]},(_,i)=>[i+1,String(i+1)]),d.n||1,'How often')}<span>${u}${(+d.n||1)>1?'s':''}</span></div>
 ${d.f==='week'?`<div class="lab rp-h">On</div><div class="rp-days">${[1,2,3,4,5,6,0].map(i=>`<button type="button" class="chip" data-rpd="${i}" aria-pressed="${wd0.includes(i)}" aria-label="${RPWD[i][0]}">${RPWD[i][0].slice(0,2)}</button>`).join('')}</div>`:''}
 ${d.f==='month'?`<div class="rp-line"><label class="row" style="gap:6px;flex-wrap:nowrap;margin:0"><input type="radio" name="rpm" value="day" ${d.mode!=='nth'?'checked':''}> On day</label>${sel('rpdom',[...Array.from({length:31},(_,i)=>[i+1,String(i+1)]),['last','Last day']],d.dom||1,'Day of the month')}</div>
  <div class="rp-line"><label class="row" style="gap:6px;flex-wrap:nowrap;margin:0"><input type="radio" name="rpm" value="nth" ${d.mode==='nth'?'checked':''}> On the</label>${sel('rpnth',RPNTH.map(([v,l])=>[v,l[0].toUpperCase()+l.slice(1)]),d.nth||1,'Which week')}${sel('rpwd',RPWD.map(([l],i)=>[i,l]),d.wd!=null?d.wd:1,'Weekday')}</div>`:''}
 ${d.f==='year'?`<div class="rp-line"><span>On</span>${sel('rpmon',RPMON.map((l,i)=>[i,l]),d.mon!=null?d.mon:new Date().getMonth(),'Month')}${sel('rpydom',Array.from({length:31},(_,i)=>[i+1,String(i+1)]),d.dom||new Date().getDate(),'Day')}</div>`:''}
 <div class="rp-line rp-two">${one?`<label class="nf-t"><span>Time</span><input type="time" id="rpt" value="${esc(RP.t)}"></label>`:`<p class="lab" style="margin:0;flex:1">Times stay as set on the reminder.</p>`}<label class="nf-t"><span>Starting</span><input type="date" id="rps" value="${esc(d.start||today())}"></label></div>
 <div class="row rp-act"><button class="pri" data-rp="save">Save</button>${RP.on?'<button class="ghost" data-rp="reset">Back to the usual schedule</button>':''}</div></div>`}
document.addEventListener('click',e=>{const t=e.target;
 const op=t.closest('[data-act=rpopen]');if(op){e.preventDefault();rpOpen(op.dataset.k);return}
 if(!RP||!t.closest('#rpsheet'))return;const d=RP.d;
 if(t.id==='rpsheet'){rpClose();return}
 const b=t.closest('[data-rp],[data-rpp],[data-rpf],[data-rpd]');if(!b)return;
 if(b.dataset.rp==='x')return rpClose();
 if(b.dataset.rp==='save'){if(!RPMULTI.has(RP.k))rpTimeSet(RP.k,RP.t);rpSet(RP.k,{...d,n:Math.min(+d.n||1,RPMAX[d.f])});toast('Repeats '+rpSay(rpGet(RP.k),RP.k).toLowerCase());rpClose();render();return}
 if(b.dataset.rp==='reset'){rpSet(RP.k,null);toast('Back to the usual schedule');rpClose();render();return}
 if(b.dataset.rpp){const p=RPPRE[+b.dataset.rpp][1];RP.d={...d,days:[],...p};if(p.f==='week'&&!p.days)RP.d.days=[new Date().getDay()]}
 if(b.dataset.rpf){d.f=b.dataset.rpf;d.n=Math.min(+d.n||1,RPMAX[d.f]);if(d.f==='week'&&!(d.days||[]).length)d.days=[new Date().getDay()]}
 if(b.dataset.rpd){const i=+b.dataset.rpd,W=d.days&&d.days.length?d.days:[rpD(d.start||today()).getDay()];d.days=W.includes(i)?W.filter(x=>x!==i):[...W,i];if(!d.days.length)d.days=[i]}
 rpDraw()});
document.addEventListener('change',e=>{if(!RP||!e.target.closest||!e.target.closest('#rpsheet'))return;const d=RP.d,t=e.target;
 if(t.id==='rpn')d.n=+t.value;if(t.id==='rpdom'){d.dom=t.value==='last'?'last':+t.value;d.mode='day'}if(t.id==='rpnth'){d.nth=+t.value;d.mode='nth'}if(t.id==='rpwd'){d.wd=+t.value;d.mode='nth'}
 if(t.name==='rpm')d.mode=t.value;if(t.id==='rpmon')d.mon=+t.value;if(t.id==='rpydom')d.dom=+t.value;if(t.id==='rpt')RP.t=t.value;if(t.id==='rps')d.start=t.value||today();rpDraw()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&RP)rpClose()});
// the 🔁 chip on each reminder that's on, and on your own reminders
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{
 document.querySelectorAll('#view .nf-row').forEach(row=>{const c=row.querySelector('input[data-nfon]');if(!c||!c.checked||RPNO.has(c.dataset.nfon)||row.querySelector('.rpchip'))return;const k=c.dataset.nfon,R=rpGet(k);
  row.classList.toggle('rp-own',!!R);row.insertAdjacentHTML('beforeend',`<button class="chip rpchip${R?' on':''}" data-act="rpopen" data-k="${k}" aria-label="Repeat: ${esc(rpSay(R,k))}. Change">🔁 ${esc(rpSay(R,k))}</button>`)});
 document.querySelectorAll('#custrem .crrow').forEach((row,i)=>{const r=custRem()[i];if(!r||row.querySelector('.rpchip'))return;const k='c:'+r.id,R=rpGet(k);const s=row.querySelector('.lab');if(s)s.textContent=r.t+' · '+rpSay(R,k);
  row.querySelector('label').insertAdjacentHTML('afterend',`<button class="chip rpchip${R?' on':''}" data-act="rpopen" data-k="${k}" aria-label="Repeat for ${esc(r.n)}">🔁</button>`)})}catch(e){}return r}}

// re-check after you log something, so a reminder you no longer need is taken off the phone
{let t=0;const s0=save;save=function(){const r=s0.apply(this,arguments);clearTimeout(t);t=setTimeout(()=>{try{if(typeof NATIVE!=='undefined'&&NATIVE)natReminders(false)}catch(e){}},4000);return r}}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{const c=document.querySelector('#view .nfcard');if(c&&!document.getElementById('smartrem')){const p=c.querySelector('p.lab');(p||c).insertAdjacentHTML('afterend',`<label class="row smartrem" style="gap:8px;flex-wrap:nowrap;margin:6px 0 2px"><input type="checkbox" id="smartrem" ${smartOn()?'checked':''} style="width:22px;min-height:22px"><span><b>Smart reminders</b><span class="lab" style="display:block">Skip today’s reminder when you’ve already done it (logged lunch, hit your water goal, and so on)</span></span></label>`)}}catch(e){}return r}}
document.addEventListener('change',e=>{if(e.target.id==='smartrem'){st.settings.smartRem=e.target.checked;save();try{natReminders(true)}catch(x){}}});

{const _r=render;render=function(){const r=_r.apply(this,arguments);try{const sm=document.querySelector('#view .smartrem');if(sm&&!document.getElementById('recapauto'))sm.insertAdjacentHTML('afterend',`<label class="row smartrem" style="gap:8px;flex-wrap:nowrap;margin:6px 0 2px"><input type="checkbox" id="recapauto" ${st.settings.recapAutoOff?'':'checked'} style="width:22px;min-height:22px"><span><b>Show my week story at the start of each week</b><span class="lab" style="display:block">Opens last week’s story once, the first time you open the app on the first day of your week</span></span></label>`)}catch(e){}return r}}
document.addEventListener('change',e=>{if(e.target.id==='recapauto'){st.settings.recapAutoOff=!e.target.checked;save()}});
