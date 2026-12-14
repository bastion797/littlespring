/* Your own reminders (any name, time and days), and all reminders added to your calendar (Google, Outlook,
   Samsung or Apple Calendar), which alerts you on your phone and computer even when Littlespring isn't open. */
const custRem=()=>Array.isArray(st.settings.custRem)?st.settings.custRem:(st.settings.custRem=[]);
const RWD=[['MO',2,'Mon'],['TU',3,'Tue'],['WE',4,'Wed'],['TH',5,'Thu'],['FR',6,'Fri'],['SA',7,'Sat'],['SU',1,'Sun']];
{const _p=natPlan;natPlan=function(){const L=_p.apply(this,arguments)||[];
 custRem().filter(r=>r.on!==false&&r.t).forEach((r,i)=>{const[h,m]=r.t.split(':').map(Number),base=880000+i*10,days=(r.days||[]).length?r.days:[null];
  days.forEach((wd,j)=>L.push({id:base+j,key:'c:'+r.id,title:'⏰ '+r.n,body:r.note||'Your reminder from Littlespring',schedule:{on:wd?{weekday:wd,hour:h,minute:m}:{hour:h,minute:m},allowWhileIdle:true},extra:r.go?{go:r.go}:undefined,largeIcon:'ls_buddy'}))});return L}}
function remCalICS(){const L=natPlan().filter(x=>x.schedule&&(x.schedule.on||x.schedule.at)),p2=n=>String(n).padStart(2,'0'),d0=today().replace(/-/g,''),now=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
 const esc2=s=>String(s||'').replace(/[\\;,]/g,m=>'\\'+m).replace(/\n/g,'\\n'),seen=new Set(),ev=[];
 L.forEach(x=>{const o=x.schedule.on;let start,rule='';
  if(o){start=d0+'T'+p2(o.hour)+p2(o.minute)+'00';const k=x.title+'|'+start;if(o.weekday){const w=RWD.find(r=>r[1]===o.weekday)[0];rule='RRULE:FREQ=WEEKLY;BYDAY='+w}else rule='RRULE:FREQ=DAILY';if(seen.has(k+rule))return;seen.add(k+rule)}
  else{const a=new Date(x.schedule.at);if(a<new Date())return;start=`${a.getFullYear()}${p2(a.getMonth()+1)}${p2(a.getDate())}T${p2(a.getHours())}${p2(a.getMinutes())}00`}
  ev.push(['BEGIN:VEVENT',`UID:ls-${x.id}-${start}@littlespring`,'DTSTAMP:'+now,'DTSTART:'+start,'DURATION:PT10M',rule,'SUMMARY:'+esc2(x.title),'DESCRIPTION:'+esc2(x.body+'\n\nOpen Littlespring: https://bastion797.github.io/littlespring/'+(x.extra&&x.extra.go?'#'+x.extra.go:'')),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+esc2(x.title),'TRIGGER:PT0M','END:VALARM','END:VEVENT'].filter(Boolean).join('\r\n'))});
 return{n:ev.length,ics:['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Littlespring//Reminders//EN','CALSCALE:GREGORIAN','X-WR-CALNAME:Littlespring reminders',...ev,'END:VCALENDAR'].join('\r\n')}}
async function remCalSave(){const {n,ics}=remCalICS();if(!n){toast('Turn on at least one reminder first');return}const name='littlespring-reminders.ics';
 try{if(typeof NATIVE!=='undefined'&&NATIVE){const w=await nat('Filesystem','writeFile',{path:name,data:ics,directory:'CACHE',encoding:'utf8'});await nat('Share','share',{title:'Littlespring reminders',url:w.uri,dialogTitle:'Open with your calendar'});return}
  const f=new File([ics],name,{type:'text/calendar'});if(navigator.canShare&&navigator.canShare({files:[f]})&&/Android|iPhone|iPad/.test(navigator.userAgent)){await navigator.share({files:[f],title:'Littlespring reminders'});return}
  const u=URL.createObjectURL(new Blob([ics],{type:'text/calendar'})),l=document.createElement('a');l.href=u;l.download=name;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);toast(`${n} reminder${n===1?'':'s'} saved. Open the file to add them to your calendar.`)}
 catch(e){if(!(e&&e.name==='AbortError'))toast('Couldn’t make the calendar file')}}
let crDays=[];
function remCustHTML(){const L=custRem();
 return`<div class="card" id="custrem"><h3>⏰ Your own reminders</h3><p class="lab" style="margin:2px 0 8px">Anything you want, at the time and on the days you pick.</p>
 ${L.map((r,i)=>`<div class="row crrow" style="gap:8px;flex-wrap:nowrap;border-top:1px solid var(--line);padding:6px 0"><label class="row" style="gap:6px;flex:1;min-width:0;flex-wrap:nowrap"><input type="checkbox" data-cri="${i}" ${r.on!==false?'checked':''} style="width:22px;min-height:22px" aria-label="Reminder on"><span style="min-width:0"><b>${esc(r.n)}</b><br><span class="lab">${esc(r.t)} · ${(r.days||[]).length?RWD.filter(w=>r.days.includes(w[1])).map(w=>w[2]).join(' '):'Every day'}</span></span></label><button class="ghost del" data-act="crdel" data-i="${i}" aria-label="Delete ${esc(r.n)}">✕</button></div>`).join('')}
 <form id="crf" style="margin-top:8px"><div class="row" style="gap:6px;flex-wrap:nowrap"><input id="crn" required maxlength="60" placeholder="e.g. Take vitamins, Log lunch, Stretch" style="flex:1;min-width:0" aria-label="Reminder name"><input id="crt" type="time" value="09:00" required style="width:7.5em" aria-label="Time"></div>
 <div class="row" style="gap:4px;margin:6px 0">${RWD.map(w=>`<button type="button" class="chip" data-act="crday" data-v="${w[1]}" aria-pressed="${crDays.includes(w[1])}">${w[2]}</button>`).join('')}<span class="lab" style="align-self:center">${crDays.length?'':'No days picked = every day'}</span></div>
 <button class="pri">Add reminder</button></form></div>
 <div class="card" id="remcal"><h3>📅 Add reminders to your calendar</h3><p class="lab" style="margin:2px 0 8px">Puts every reminder that’s on (with its time and days) into Google, Outlook, Samsung or Apple Calendar. Your calendar then alerts you on your phone and computer, even when Littlespring is closed. Do it again after you change reminders.</p><button data-act="remcal">📅 Make calendar file</button></div>`}
{const _n=notifHTML;notifHTML=function(){return _n.apply(this,arguments)+remCustHTML()}}
V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act=crday],[data-act=crdel],[data-act=remcal]');if(!b)return;const a=b.dataset.act;
 if(a==='crday'){const v=+b.dataset.v,i=crDays.indexOf(v);i<0?crDays.push(v):crDays.splice(i,1);const n=$('#crn').value,t=$('#crt').value;render();$('#crn').value=n;$('#crt').value=t;return}
 if(a==='crdel'){const U=snap(),r=custRem().splice(+b.dataset.i,1)[0];save();try{natReminders(true)}catch(e){}render();U((r?r.n:'Reminder')+' deleted');return}
 if(a==='remcal')remCalSave()});
V0.addEventListener('submit',ev=>{if(ev.target.id!=='crf')return;ev.preventDefault();const n=$('#crn').value.trim(),t=$('#crt').value;if(!n||!t)return;
 custRem().push({id:nid(),n:n.slice(0,60),t,days:crDays.slice().sort(),on:true});crDays=[];save();try{natReminders(true)}catch(e){}render();toast('Reminder added: '+n+' at '+t)});
V0.addEventListener('change',ev=>{const c=ev.target.closest&&ev.target.closest('[data-cri]');if(!c)return;const r=custRem()[+c.dataset.cri];if(r){r.on=c.checked;save();try{natReminders(true)}catch(e){}}});
