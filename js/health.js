/* Littlespring · Whole-health features: Vitals (blood pressure, heart rate, lab results), Care (meds & supplements,
   checkups, emergency card) and Habits (movement breaks, daylight, screen-free evenings, drinks, bedtime wind-down).
   Everything is stored on the phone only. */
const hid=()=>nid();
const H={vitals:()=>st.vitals||(st.vitals=[]),meds:()=>st.meds||(st.meds=[]),medLog:()=>st.medLog||(st.medLog={}),checks:()=>st.checkups||(st.checkups=[]),ecard:()=>st.ecard||(st.ecard={}),habits:()=>st.habits||(st.habits={}),hlist:()=>st.habitList||(st.habitList=[])};
const fmtDs=d=>new Date(d+'T12:00').toLocaleDateString(undefined,{month:'short',day:'numeric',year:d.slice(0,4)===today().slice(0,4)?undefined:'numeric'});

/* ================= VITALS ================= */
const LABS=[['chol','Total cholesterol','mg/dL',v=>v<200?['Desirable','ok']:v<240?['Borderline high','mid']:['High','bad'],'Under 200'],
 ['ldl','LDL cholesterol','mg/dL',v=>v<100?['Optimal','ok']:v<130?['Near optimal','ok']:v<160?['Borderline high','mid']:['High','bad'],'Under 100'],
 ['hdl','HDL cholesterol','mg/dL',v=>v>=60?['Protective','ok']:v>=40?['OK','ok']:['Low','mid'],'40 or higher (60+ is best)'],
 ['trig','Triglycerides','mg/dL',v=>v<150?['Normal','ok']:v<200?['Borderline high','mid']:['High','bad'],'Under 150'],
 ['a1c','A1C','%',v=>v<5.7?['Normal','ok']:v<6.5?['Above the usual range','mid']:['Well above the usual range','bad'],'Under 5.7'],
 ['glu','Fasting glucose','mg/dL',v=>v<70?['Low','mid']:v<100?['Normal','ok']:v<126?['Above the usual range','mid']:['Well above the usual range','bad'],'70 to 99'],
 ['vitd','Vitamin D','ng/mL',v=>v<20?['Low','bad']:v<30?['Insufficient','mid']:v<=100?['Sufficient','ok']:['High','mid'],'30 to 100'],
 ['tsh','TSH (thyroid)','mIU/L',v=>v<0.4?['Low','mid']:v<=4?['Normal','ok']:['High','mid'],'About 0.4 to 4'],
 ['ferr','Ferritin (iron stores)','ng/mL',v=>v<20?['Low','mid']:v<=300?['Normal','ok']:['High','mid'],'About 20 to 300'],
 ['b12','Vitamin B12','pg/mL',v=>v<200?['Low','bad']:v<300?['Borderline','mid']:['Normal','ok'],'Over 300']];
const LABN=Object.fromEntries(LABS.map(l=>[l[0],l]));
function bpCat(s,d){if(s>180||d>120)return['Much higher than usual. If you feel unwell, get care now','bad'];if(s>=140||d>=90)return['Well above the usual range','bad'];if(s>=130||d>=80)return['Above the usual range','mid'];if(s>=120)return['A little above the usual range','mid'];if(s<90||d<60)return['Low','mid'];return['Normal','ok']}
const tone=t=>t==='ok'?'var(--ok)':t==='mid'?'light-dark(#B45309,#F59E0B)':'var(--warn)';
const pill=([l,t])=>`<span class="pill" style="background:transparent;border:1px solid ${tone(t)};color:${tone(t)}">${esc(l)}</span>`;
let labPick='chol';
function vVitals(){const V=H.vitals(),BP=V.filter(x=>x.t==='bp').sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:(a.id<b.id?-1:1)),HR=V.filter(x=>x.t==='hr'||(x.t==='bp'&&x.hr)).map(x=>({d:x.d,y:x.t==='hr'?x.v:x.hr})).sort((a,b)=>a.d<b.d?-1:1),lb=BP[BP.length-1];
 const labs=LABS.map(l=>({l,L:V.filter(x=>x.t===l[0]).sort((a,b)=>a.d<b.d?-1:1)})).filter(x=>x.L.length).concat(
  [...new Set(V.filter(x=>x.t==='custom').map(x=>x.name))].map(n=>({l:['custom',n,(V.find(x=>x.name===n)||{}).unit||'',null,''],L:V.filter(x=>x.t==='custom'&&x.name===n).sort((a,b)=>a.d<b.d?-1:1)})));
 $('#bodyc').innerHTML=`<p class="mut" style="margin:0 0 10px">Track blood pressure, heart rate and lab results. Ranges are general adult guidelines; your lab and doctor may use different ones.</p>
 <form id="bpf" class="card"><h3>Blood pressure and heart rate</h3>
 ${lb?`<div class="row" style="justify-content:space-between;margin:6px 0"><span><b style="font-size:28px">${esc(lb.v)}/${esc(lb.v2)}</b> <span class="lab">mmHg · ${fmtDs(lb.d)}</span></span>${pill(bpCat(lb.v,lb.v2))}</div>`:''}
 <div class="grid" style="grid-template-columns:1fr 1fr 1fr;margin-top:8px"><label class="f" style="margin:0"><span>Top (systolic)</span><input id="bps" inputmode="numeric" placeholder="120"></label><label class="f" style="margin:0"><span>Bottom</span><input id="bpd" inputmode="numeric" placeholder="80"></label><label class="f" style="margin:0"><span>Pulse</span><input id="bph" inputmode="numeric" placeholder="optional"></label></div>
 <div class="row" style="margin-top:10px;flex-wrap:nowrap;gap:8px"><input id="bpdt" type="date" value="${today()}" style="flex:1" aria-label="Date"><button class="pri">Save</button></div>
 <p class="lab" style="margin:8px 0 0">Best: sit quietly 5 minutes, arm at heart level, take 2 readings a minute apart. Resting heart rate is best measured right after waking.</p>
 ${BP.length>1?`<div class="lab" style="margin-top:12px">Top number over time (aim under 120)</div><svg id="bpchart" class="chart" role="img" aria-label="Blood pressure over time" style="width:100%;height:150px"></svg>`:''}
 ${HR.length>1?`<div class="lab" style="margin-top:8px">Resting heart rate</div><svg id="hrchart" class="chart" role="img" aria-label="Resting heart rate over time" style="width:100%;height:130px"></svg>`:''}
 ${BP.length?`<details style="margin-top:8px"><summary class="lab" style="cursor:pointer;min-height:40px;display:flex;align-items:center">All readings (${BP.length})</summary>${BP.slice().reverse().slice(0,40).map(x=>`<div class="row" style="justify-content:space-between;border-top:1px solid var(--line);padding:6px 0;flex-wrap:nowrap"><span>${fmtDs(x.d)} · <b>${esc(x.v)}/${esc(x.v2)}</b>${x.hr?' · '+esc(x.hr)+' bpm':''}</span><button class="ghost del" data-act="vdel" data-id="${esc(x.id)}" aria-label="Delete reading">✕</button></div>`).join('')}</details>`:''}</form>
 <form id="labf" class="card"><h3>Lab results</h3><p class="lab" style="margin:2px 0 8px">From your blood work report. Add one result at a time.</p>
 <label class="f" style="margin:0"><span>Test</span><select id="labt">${LABS.map(l=>`<option value="${l[0]}" ${labPick===l[0]?'selected':''}>${esc(l[1])} (${esc(l[2])})</option>`).join('')}<option value="custom" ${labPick==='custom'?'selected':''}>Other test…</option></select></label>
 ${labPick==='custom'?`<div class="grid" style="margin-top:8px"><label class="f" style="margin:0"><span>Test name</span><input id="labn" placeholder="e.g. Potassium"></label><label class="f" style="margin:0"><span>Unit</span><input id="labu" placeholder="e.g. mmol/L"></label></div>`:`<p class="lab" style="margin:6px 0 0">Typical target: ${esc(LABN[labPick][4])} ${esc(LABN[labPick][2])}</p>`}
 <div class="row" style="margin-top:10px;flex-wrap:nowrap;gap:8px"><input id="labv" inputmode="decimal" placeholder="Result" style="width:110px" aria-label="Result"><input id="labd" type="date" value="${today()}" style="flex:1" aria-label="Date"><button class="pri">Save</button></div>
 ${labs.length?labs.map(({l,L})=>{const x=L[L.length-1],c=l[3]?l[3](+x.v):null;return`<div style="border-top:1px solid var(--line);padding:10px 0 4px;margin-top:8px"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><span><b>${esc(l[1])}</b><br><span class="lab">${fmtDs(x.d)}${L.length>1?' · was '+esc(L[L.length-2].v)+' on '+fmtDs(L[L.length-2].d):''}</span></span><span style="text-align:right"><b style="font-size:22px">${esc(x.v)}</b> <span class="lab">${esc(l[2])}</span><br>${c?pill(c):''}</span></div>${L.length>1?spark(L.map(y=>+y.v)):''}
  <details><summary class="lab" style="cursor:pointer;min-height:36px;display:flex;align-items:center">History</summary>${L.slice().reverse().map(y=>`<div class="row" style="justify-content:space-between;flex-wrap:nowrap;padding:4px 0"><span>${fmtDs(y.d)} · <b>${esc(y.v)}</b></span><button class="ghost del" data-act="vdel" data-id="${esc(y.id)}" aria-label="Delete result">✕</button></div>`).join('')}</details></div>`}).join(''):''}
 <p class="lab" style="margin:10px 0 0">Not medical advice. Talk to your doctor about what your numbers mean for you.</p></form>`;
 if(BP.length>1)regChart(()=>lineChart($('#bpchart'),BP.map(x=>({d:x.d,y:+x.v})),{goal:120,color:'var(--warn)'}));
 if(HR.length>1)regChart(()=>lineChart($('#hrchart'),HR,{color:'#ec4899'}))}
V0.addEventListener('submit',ev=>{const id=ev.target.id;
 if(id==='bpf'){ev.preventDefault();const s=Math.round(num($('#bps').value)),d=Math.round(num($('#bpd').value)),hr=Math.round(num($('#bph').value)),dt=$('#bpdt').value||today();
  if(!(s>=60&&s<=260&&d>=30&&d<=180)){if(hr>=25&&hr<=230&&!$('#bps').value){const U=snap();H.vitals().push({id:hid(),t:'hr',d:dt,v:hr});save();render();U('Heart rate saved');return}toast('Enter both blood pressure numbers, e.g. 120 and 80');return}
  const U=snap(),e={id:hid(),t:'bp',d:dt,v:s,v2:d};if(hr>=25&&hr<=230)e.hr=hr;H.vitals().push(e);save();render();const c=bpCat(s,d);U('Saved · '+c[0]);return}
 if(id==='labf'){ev.preventDefault();const t=$('#labt').value,v=num($('#labv').value),dt=$('#labd').value||today();if(!(v>0)){toast('Enter the result number');return}
  const U=snap(),e={id:hid(),t,d:dt,v:Math.round(v*100)/100};if(t==='custom'){e.name=(($('#labn')||{}).value||'').trim().slice(0,40);e.unit=(($('#labu')||{}).value||'').trim().slice(0,15);if(!e.name){toast('Name the test');return}}
  H.vitals().push(e);save();render();U('Result saved');return}});
V0.addEventListener('change',ev=>{if(ev.target.id==='labt'){labPick=ev.target.value;render()}});

/* ================= CARE: meds, checkups, emergency card ================= */
const SLOTS=[['am','Morning','08:00'],['mid','Midday','12:00'],['pm','Evening','18:00'],['bed','Bedtime','22:00']];
const SLOTN=Object.fromEntries(SLOTS.map(s=>[s[0],s[1]]));
const medsActive=()=>H.meds().filter(m=>!m.off);
const medTaken=(d,m,s)=>!!(H.medLog()[d]||{})[m.id+'_'+s];
function medDue(d){d=d||today();const L=[];medsActive().forEach(m=>(m.when||['am']).forEach(s=>L.push({m,s,done:medTaken(d,m,s)})));return L}
function medAdh(days){let tot=0,ok=0;for(let i=0;i<days;i++){const d=iso(new Date(Date.now()-i*864e5));medsActive().forEach(m=>{if(m.since&&d<m.since)return;(m.when||['am']).forEach(s=>{tot++;if(medTaken(d,m,s))ok++})})}return tot?ok/tot:null}
const CHK_DEF=[['physical','Yearly physical',12],['dental','Dental cleaning',6],['eye','Eye exam',24],['skin','Skin check',12],['flu','Flu shot',12]];
function checkList(){const C=H.checks();CHK_DEF.forEach(([k,n,mo])=>{if(!C.some(c=>c.k===k))C.push({k,name:n,mo,last:null})});return C}
function addMonths(d,m){const x=new Date(d+'T12:00');x.setMonth(x.getMonth()+m);return iso(x)}
function chkStatus(c){if(c.skip)return{t:'Not tracking',tone:'mut',due:null};
 // a booked appointment comes first: “Booked for Jan 8”
 if(c.next&&c.next>=today()){const due=c.last?addMonths(c.last,c.mo):null;return{t:c.next===today()?'Booked for today':'Booked for '+fmtDs(c.next),tone:'ok',due,booked:c.next,dd:due?Math.round((new Date(due+'T12:00')-new Date(today()+'T12:00'))/864e5):null}}
 if(!c.last)return{t:'No date yet',tone:'mid',due:null};const due=addMonths(c.last,c.mo),dd=Math.round((new Date(due+'T12:00')-new Date(today()+'T12:00'))/864e5);
 return dd<0?{t:'Overdue since '+fmtDs(due),tone:'bad',due,dd}:dd<=30?{t:'Due '+fmtDs(due),tone:'mid',due,dd}:{t:'Next '+fmtDs(due),tone:'ok',due,dd}}
function ageScreens(){const a=+prof().age||0,sex=prof().sex;if(!a)return['Add your age in Me → Goals and calories to see screenings for your age.'];const L=['Blood pressure check at least once a year.'];
 if(a>=20)L.push('Cholesterol test every 4 to 6 years, more often if it was high.');if(a>=35)L.push('Diabetes screening (A1C or fasting glucose) every 3 years, especially if you are overweight.');
 if(a>=45)L.push('Colon cancer screening starting at 45.');if(sex==='f'&&a>=21)L.push('Cervical cancer screening every 3 to 5 years.');if(sex==='f'&&a>=40)L.push('Mammogram every 1 to 2 years from 40.');
 if(sex!=='f'&&a>=55)L.push('Ask about prostate cancer screening from 55.');if(a>=50)L.push('Shingles vaccine from 50.');L.push('Tetanus booster every 10 years.');L.push('These are general US guidelines (USPSTF and CDC). Ask your doctor what fits you.');return L}
function gcalOnce(title,details,date,time){const[h,m]=(time||'09:00').split(':').map(Number),d=new Date(date+'T12:00');d.setHours(h,m,0,0);const p=n=>String(n).padStart(2,'0'),f=x=>x.getFullYear()+p(x.getMonth()+1)+p(x.getDate())+'T'+p(x.getHours())+p(x.getMinutes())+'00',e=new Date(d.getTime()+30*6e4);
 let tz='America/New_York';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||tz}catch(_){}return'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(title)+'&details='+encodeURIComponent(details)+'&dates='+f(d)+'/'+f(e)+'&ctz='+encodeURIComponent(tz)}
let medForm=null,ecEdit=false;
function vCare(){const M=H.meds(),due=medDue(),adh=medAdh(7),C=checkList(),E=H.ecard(),app=location.origin+location.pathname;
 const slotsUsed=SLOTS.filter(([s])=>medsActive().some(m=>(m.when||['am']).includes(s)));
 $('#bodyc').innerHTML=`<div class="card"><div class="ex-top"><h3>💊 Meds and supplements</h3>${adh!=null?`<span class="lab">${Math.round(adh*100)}% taken, last 7 days</span>`:''}</div>
 ${medsActive().length?slotsUsed.map(([s,l])=>`<div class="lab" style="margin:10px 0 4px">${l}</div>${due.filter(x=>x.s===s).map(x=>`<label class="row" style="gap:10px;flex-wrap:nowrap;padding:6px 0;border-top:1px solid var(--line)"><input type="checkbox" data-medk="${esc(x.m.id)}" data-slot="${s}" ${x.done?'checked':''} style="width:24px;min-height:24px"><span style="flex:1">${esc(x.m.name)}${x.m.dose?` <span class="lab">${esc(x.m.dose)}</span>`:''}</span></label>`).join('')}`).join(''):'<p class="lab" style="margin:6px 0">Add the medicines and supplements you take to get a daily checklist.</p>'}
 ${medForm?`<form id="medf" style="margin-top:12px;border-top:1px solid var(--line);padding-top:10px"><div class="grid"><label class="f" style="margin:0"><span>Name</span><input id="mdn" value="${esc(medForm.name||'')}" placeholder="e.g. Vitamin D"></label><label class="f" style="margin:0"><span>Dose (optional)</span><input id="mdd" value="${esc(medForm.dose||'')}" placeholder="e.g. 2000 IU"></label></div>
  <div class="lab" style="margin-top:8px">When</div><div style="margin-top:4px">${SLOTS.map(([s,l])=>`<button type="button" class="chip" data-act="mdslot" data-s="${s}" aria-pressed="${(medForm.when||[]).includes(s)}">${l}</button>`).join('')}</div>
  <div class="row" style="margin-top:8px;gap:6px"><button class="pri">${medForm.id?'Save':'Add'}</button><button type="button" class="ghost" data-act="mdx">Cancel</button>${medForm.id?`<button type="button" class="ghost del" data-act="mddel" data-id="${esc(medForm.id)}">Delete</button>`:''}</div></form>`
 :`<div class="row" style="gap:6px;margin-top:10px"><button data-act="mdnew">+ Add</button>${M.length?`<details style="flex:1"><summary class="lab" style="cursor:pointer;min-height:44px;display:flex;align-items:center">Edit list and reminders</summary>${M.map(m=>`<div class="row" style="justify-content:space-between;flex-wrap:nowrap;padding:4px 0"><span>${esc(m.name)} <span class="lab">${(m.when||['am']).map(s=>SLOTN[s]).join(', ')}</span></span><button class="ghost" data-act="mdedit" data-id="${esc(m.id)}">Edit</button></div>`).join('')}
  <div class="lab" style="margin-top:8px">Daily reminders in Google Calendar</div><div style="margin-top:4px">${slotsUsed.map(([s,l,t])=>`<a class="chip" target="_blank" rel="noopener" href="${esc(gcalEvery('💊 '+l+' meds','Take: '+medsActive().filter(m=>(m.when||['am']).includes(s)).map(m=>m.name+(m.dose?' '+m.dose:'')).join(', ')+'. Tick them off in Littlespring: '+app+'#care',today(),t,5,'RRULE:FREQ=DAILY'))}">⏰ ${l} ${fmtHM(t)}</a>`).join('')}</div></details>`:''}</div>`}
 <p class="lab" style="margin:8px 0 0">This is a checklist, not medical advice. Follow your doctor’s and pharmacist’s instructions.</p></div>
 <div class="card" id="chkcard"><h3>🩺 Checkups</h3><p class="lab" style="margin:2px 0 8px">Enter when you last went. The app works out when you’re due and reminds you to book it.</p>${typeof chkRemHTML==='function'?chkRemHTML():''}
 ${C.filter(c=>!c.skip).map((c,i)=>{const S=chkStatus(c);return`<div style="border-top:1px solid var(--line);padding:8px 0"><div><b>${esc(c.name)}</b><br><span class="lab" style="color:${S.tone==='mut'?'':tone(S.tone)}">${esc(S.t)}</span> <span class="lab">· every ${c.mo>=12&&c.mo%12===0?(c.mo/12===1?'year':c.mo/12+' years'):c.mo+' months'}</span></div>
  <div class="row chkbook" style="gap:4px 8px;margin-top:4px;flex-wrap:wrap"><span class="lab" style="flex:1 1 8em">Last time</span><input type="date" data-chk="${esc(c.k)}" value="${esc(c.last||'')}" max="${today()}" aria-label="${esc(c.name)}: last time" style="width:auto;max-width:150px"></div>
  <div class="row chkbook" style="gap:4px 8px;margin-top:4px;flex-wrap:wrap"><span class="lab" style="flex:1 1 8em">Next appointment</span><input type="date" data-chknext="${esc(c.k)}" value="${esc(c.next&&c.next>=today()?c.next:'')}" min="${today()}" aria-label="${esc(c.name)}: next appointment" style="width:auto;max-width:150px"></div>
  <div class="row" style="gap:12px;margin-top:2px">${S.due||S.booked?`<a class="lab" target="_blank" rel="noopener" href="${esc(S.booked?gcalOnce('🩺 '+c.name,'Your '+c.name.toLowerCase()+' (from Littlespring).',S.booked,'09:00'):gcalOnce('🩺 Book: '+c.name,'Littlespring reminder to book your '+c.name.toLowerCase()+'.',S.due<today()?today():S.due,'09:00'))}">Add to calendar</a>`:''}<button class="ghost lab" data-act="chkhide" data-k="${esc(c.k)}" style="min-height:32px;padding:0">${CHK_DEF.some(d=>d[0]===c.k)?'Don’t track':'Remove'}</button></div></div>`}).join('')}
 <details style="margin-top:6px"><summary class="lab" style="cursor:pointer;min-height:44px;display:flex;align-items:center">Add another or restore hidden ones</summary>
 <form id="chkf" class="row" style="gap:6px;flex-wrap:nowrap"><input id="chkn" placeholder="e.g. Physical therapy" style="flex:1"><select id="chkm" aria-label="How often" style="width:auto">${[3,6,12,24,36].map(m=>`<option value="${m}" ${m===12?'selected':''}>${m<12?m+' mo':m/12+' yr'}</option>`).join('')}</select><button>Add</button></form>
 ${C.filter(c=>c.skip).map(c=>`<button class="chip" data-act="chkshow" data-k="${esc(c.k)}">+ ${esc(c.name)}</button>`).join('')}</details>
 <div class="lab" style="margin-top:10px">For your age</div><ul style="margin:6px 0 0;padding-left:20px">${ageScreens().map(x=>`<li class="lab" style="margin:3px 0">${esc(x)}</li>`).join('')}</ul></div>
 ${ecardHTML(E)}${doctorHTML()}`}
const EC=[['name','Name'],['dob','Date of birth'],['blood','Blood type'],['allergies','Allergies'],['conditions','Conditions'],['meds','Other medicines'],['c1n','Emergency contact'],['c1p','Contact phone'],['c2n','Second contact'],['c2p','Second phone'],['doc','Doctor'],['docp','Doctor phone'],['notes','Notes for responders']];
function ecardHTML(E){const meds=medsActive().map(m=>m.name+(m.dose?' '+m.dose:'')).join(', ');const tel=p=>`<a href="tel:${esc(String(p).replace(/[^\d+]/g,''))}">${esc(p)}</a>`;
 if(ecEdit)return`<form id="ecf" class="card"><h3>🆘 Emergency card</h3><p class="lab" style="margin:2px 0 8px">Saved only on this phone.</p>${EC.map(([k,l])=>`<label class="f" style="margin:6px 0 0"><span>${l}</span>${k==='notes'||k==='allergies'||k==='conditions'||k==='meds'?`<textarea data-ec="${k}" rows="2">${esc(E[k]||'')}</textarea>`:`<input data-ec="${k}" value="${esc(E[k]||'')}" ${/p$/.test(k)?'inputmode="tel"':''}>`}</label>`).join('')}
  <div class="row" style="margin-top:10px;gap:6px"><button class="pri">Save</button><button type="button" class="ghost" data-act="ecx">Cancel</button></div></form>`;
 const has=EC.some(([k])=>E[k]);
 return`<div class="card" id="ecard"><div class="ex-top"><h3>🆘 Emergency card</h3><button class="ghost" data-act="ecedit">${has?'Edit':'Set up'}</button></div>
 ${has?`<div style="font-size:17px;line-height:1.5">${E.name?`<b style="font-size:20px">${esc(E.name)}</b>${E.dob?` · born ${esc(E.dob)}`:''}<br>`:''}${E.blood?`🩸 Blood type <b>${esc(E.blood)}</b><br>`:''}
  ${E.allergies?`⚠️ <b>Allergies:</b> ${esc(E.allergies)}<br>`:''}${E.conditions?`<b>Conditions:</b> ${esc(E.conditions)}<br>`:''}${meds||E.meds?`<b>Medicines:</b> ${esc([meds,E.meds].filter(Boolean).join(', '))}<br>`:''}
  ${E.c1n||E.c1p?`📞 ${esc(E.c1n||'Contact')}: ${E.c1p?tel(E.c1p):''}<br>`:''}${E.c2n||E.c2p?`📞 ${esc(E.c2n||'Contact')}: ${E.c2p?tel(E.c2p):''}<br>`:''}${E.doc||E.docp?`🩺 ${esc(E.doc||'Doctor')}: ${E.docp?tel(E.docp):''}<br>`:''}${E.notes?`<span class="lab">${esc(E.notes)}</span>`:''}</div>
  <p class="lab" style="margin:8px 0 0">Tip: take a screenshot and set it as your lock screen, or set up Medical information in your phone’s Safety settings, so responders can see it without unlocking.</p>`
 :'<p class="lab" style="margin:4px 0 0">Allergies, medicines, blood type and who to call, in one screen that works offline.</p>'}</div>`}
V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='mdnew'){medForm={when:['am']};render();setTimeout(()=>$('#mdn')?.focus(),30);return}
 if(a==='mdedit'){const m=H.meds().find(x=>x.id===b.dataset.id);if(m){medForm={...m,when:(m.when||['am']).slice()};render()}return}
 if(a==='mdx'){medForm=null;render();return}
 if(a==='mdslot'){medForm.name=$('#mdn').value;medForm.dose=$('#mdd').value;const s=b.dataset.s,W=medForm.when||(medForm.when=[]);const i=W.indexOf(s);i<0?W.push(s):W.splice(i,1);render();return}
 if(a==='mddel'){const U=snap();st.meds=H.meds().filter(x=>x.id!==b.dataset.id);medForm=null;save();render();U('Removed');return}
 if(a==='chkhide'){const c=checkList().find(x=>x.k===b.dataset.k);if(!c)return;const U=snap();if(CHK_DEF.some(d=>d[0]===c.k))c.skip=true;else st.checkups=H.checks().filter(x=>x!==c);save();render();U('Hidden');return}
 if(a==='chkshow'){const c=checkList().find(x=>x.k===b.dataset.k);if(c){c.skip=false;save();render()}return}
 if(a==='ecedit'){ecEdit=true;render();return}
 if(a==='ecx'){ecEdit=false;render();return}
 if(a==='ecshow'){go('body');bodyMode='care';render();setTimeout(()=>$('#ecard')?.scrollIntoView({block:'start'}),60);return}});
V0.addEventListener('change',ev=>{const t=ev.target;
 if(t.dataset.medk){const L=H.medLog(),d=today(),k=t.dataset.medk+'_'+t.dataset.slot;(L[d]=L[d]||{});if(t.checked){L[d][k]=1;sfx('sfx-task',.6)}else delete L[d][k];
  Object.keys(L).forEach(x=>{if(x<iso(new Date(Date.now()-120*864e5)))delete L[x]});save();if(t.checked&&medDue().every(x=>x.done))toast('All done for today 💊');return}
 if(t.dataset.chk){const c=checkList().find(x=>x.k===t.dataset.chk);if(c){c.last=/^\d{4}-\d\d-\d\d$/.test(t.value)?t.value:null;save();render()}}});
V0.addEventListener('submit',ev=>{const id=ev.target.id;
 if(id==='medf'){ev.preventDefault();const name=$('#mdn').value.trim().slice(0,60);if(!name){toast('Add a name');return}const when=(medForm.when||[]).filter(s=>SLOTN[s]);if(!when.length){toast('Pick when you take it');return}
  const U=snap(),m={id:medForm.id||hid(),name,dose:$('#mdd').value.trim().slice(0,40),when,since:medForm.since||today()};st.meds=H.meds().filter(x=>x.id!==m.id).concat([m]);medForm=null;save();render();U(name+' saved');return}
 if(id==='chkf'){ev.preventDefault();const n=$('#chkn').value.trim().slice(0,50);if(!n)return;H.checks().push({k:'c'+hid(),name:n,mo:+$('#chkm').value||12,last:null});save();render();return}
 if(id==='ecf'){ev.preventDefault();const E={};document.querySelectorAll('[data-ec]').forEach(x=>{const v=x.value.trim().slice(0,300);if(v)E[x.dataset.ec]=v});st.ecard=E;ecEdit=false;save();render();toast('Emergency card saved')}});

/* ================= HABITS ================= */
const hday=d=>{const A=H.habits();return A[d]||(A[d]={})};
const hget=(d,k)=>(H.habits()[d]||{})[k];
const deskOn=()=>!!st.settings.deskOn;
const deskSt=()=>st.settings.deskStart||'09:00',deskEnd=()=>st.settings.deskEnd||'17:00',brkEvery=()=>+st.settings.brkEvery||60;
const bedT=()=>/^\d\d:\d\d$/.test(st.settings.bedT||'')?st.settings.bedT:'23:00';
const outMin=d=>(+hget(d,'out')||0)+st.walks.filter(w=>w.d===d).reduce((a,w)=>a+(+w.m||0),0);
const outGoal=()=>+st.settings.outGoal||20,drinkLim=()=>st.settings.drinkLim===0?0:(+st.settings.drinkLim||7);
function wkDrinks(d){const ws=wkStart(d||today());let n=0;for(let i=0;i<7;i++){const x=new Date(ws+'T12:00');x.setDate(x.getDate()+i);n+=+hget(iso(x),'dr')||0}return n}
function breakTimes(){const[sh,sm]=deskSt().split(':').map(Number),[eh,em]=deskEnd().split(':').map(Number),L=[];let t=sh*60+sm+brkEvery();while(t<eh*60+em&&L.length<48){L.push(String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0'));t+=brkEvery()}return L}
function lastBreakMins(){const b=hget(today(),'brkT');return b?Math.round((Date.now()-b)/6e4):null}
function inDesk(){if(!deskOn())return false;const n=new Date(),m=n.getHours()*60+n.getMinutes(),[sh,sm]=deskSt().split(':').map(Number),[eh,em]=deskEnd().split(':').map(Number),dw=n.getDay();return dw>0&&dw<6&&m>=sh*60+sm&&m<eh*60+em}
function windDown(){const[h,m]=bedT().split(':').map(Number),n=new Date(),now=n.getHours()*60+n.getMinutes(),bt=h*60+m,w=+st.settings.windMin||45;let diff=bt-now;if(diff<-180)diff+=1440;return diff>=0&&diff<=w}
function vHabits(){const d=today(),h=H.habits()[d]||{},app=location.origin+location.pathname,L=H.hlist();
 const days=[...Array(7)].map((_,i)=>{const x=new Date();x.setDate(x.getDate()-6+i);return iso(x)});
 const dots=(f)=>`<span style="display:inline-flex;gap:4px;margin-left:6px">${days.map(x=>`<i title="${fmtDs(x)}" style="width:9px;height:9px;border-radius:50%;display:inline-block;background:${f(x)?'var(--ok)':'var(--line)'}"></i>`).join('')}</span>`;
 const tdots=(k)=>`<span class="hdots" role="group" aria-label="Last 7 days, tap a day to change it">${days.map(x=>{const on=!!hget(x,k);return`<button class="hdot${on?' on':''}" data-act="habday" data-k="${esc(k)}" data-d="${x}" aria-pressed="${on}" aria-label="${fmtDs(x)}: ${on?'done':'not done'}" title="${fmtDs(x)}"></button>`}).join('')}</span>`;
 const out=outMin(d),br=+h.brk||0,dr=+h.dr||0,wd=wkDrinks(d),lim=drinkLim();
 $('#bodyc').innerHTML=`<p class="mut" style="margin:0 0 10px">Small daily habits that add up. The dots show the last 7 days.</p>
 <div class="card"><div class="ex-top"><h3>☀️ Daylight and outdoor time</h3><span class="lab">${out}/${outGoal()} min</span></div><div class="bar" style="margin:6px 0"><i style="width:${Math.min(100,out/outGoal()*100)}%;background:var(--ok)"></i></div>
 <div class="row" style="gap:6px">${[5,10,20,30].map(m=>`<button class="chip" data-act="hab" data-k="out" data-v="${m}">+${m} min</button>`).join('')}${+h.out?`<button class="chip ghost" data-act="hab" data-k="out" data-v="-${Math.min(+h.out,10)}">−10</button>`:''}</div>
 <div class="lab" style="margin-top:6px">Morning light helps sleep and mood. Walks count here too. ${dots(x=>outMin(x)>=outGoal())}</div></div>
 <div class="card"><div class="ex-top"><h3>🧍 Movement breaks</h3><span class="lab">${br} today</span></div>
 <div class="row" style="gap:6px;margin-top:6px"><button class="pri" data-act="brkgo">▶ 2-minute stretch break</button><button class="chip" data-act="hab" data-k="brk" data-v="1">+1 break done</button>${br?`<button class="chip ghost" data-act="hab" data-k="brk" data-v="-1" aria-label="Undo one break">−1</button>`:''}</div>
 <label class="row" style="gap:8px;margin-top:10px;flex-wrap:nowrap"><input type="checkbox" data-hset="deskOn" ${deskOn()?'checked':''} style="width:22px;min-height:22px"><span>I sit at a desk on weekdays. Remind me to move.</span></label>
 ${deskOn()?`<div class="grid" style="grid-template-columns:1fr 1fr 1fr;margin-top:8px"><label class="f" style="margin:0"><span>Start</span><input type="time" data-hset="deskStart" value="${esc(deskSt())}"></label><label class="f" style="margin:0"><span>End</span><input type="time" data-hset="deskEnd" value="${esc(deskEnd())}"></label><label class="f" style="margin:0"><span>Every</span><select data-hset="brkEvery">${[15,20,30,45,60,90,120].map(m=>`<option value="${m}" ${brkEvery()===m?'selected':''}>${m} min</option>`).join('')}</select></label></div>
 <div class="lab" style="margin-top:8px">Add weekday reminders to Google Calendar (tap each):</div><div style="margin-top:4px">${breakTimes().map(t=>`<a class="chip" target="_blank" rel="noopener" href="${esc(gcalEvery('🧍 Move break','Stand up, stretch your back and hips for 2 minutes: '+app+'#mind',today(),t,5,'RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR'))}">⏰ ${fmtHM(t)}</a>`).join('')}</div>
 <p class="lab" style="margin:6px 0 0">While the app is open during desk hours, Sprig on Home will nudge you too.</p>`:''}
 <div class="lab" style="margin-top:6px">Sitting a long time stiffens the lower back. ${dots(x=>(+hget(x,'brk')||0)>=2)}</div></div>
 <div class="card"><div class="ex-top"><h3>🌙 Evening wind-down</h3><span class="lab">Bed at ${fmtHM(bedT())}</span></div>
 <label class="row" style="gap:8px;flex-wrap:nowrap;margin-top:6px"><input type="checkbox" data-habchk="scr" ${h.scr?'checked':''} style="width:22px;min-height:22px"><span>Screen-free for the last hour before bed (last night)</span></label>
 <div class="grid" style="margin-top:8px"><label class="f" style="margin:0"><span>Bedtime</span><input type="time" data-hset="bedT" value="${esc(bedT())}"></label><label class="f" style="margin:0"><span>Start winding down</span><select data-hset="windMin">${[30,45,60,90].map(m=>`<option value="${m}" ${(+st.settings.windMin||45)===m?'selected':''}>${m} min before</option>`).join('')}</select></label></div>
 ${typeof windRoutineHTML==='function'&&(st.settings.wdOpen===today()||windDown())?windRoutineHTML():`<button class="pri" data-act="wdstart" style="margin-top:8px">▶ Start my wind-down routine</button>`}
 <div class="row" style="gap:6px;margin-top:8px"><button data-act="wdyoga">🧘 Bedtime yoga</button><button data-act="wdbreath">🌬️ 4-7-8 breathing</button><a class="btn" target="_blank" rel="noopener" href="${esc(gcalEvery('🌙 Start winding down','Screens off, lights low. Bedtime yoga or breathing in Littlespring: '+app+'#mind',today(),(()=>{const[hh,mm]=bedT().split(':').map(Number);let t=hh*60+mm-(+st.settings.windMin||45);if(t<0)t+=1440;return String(Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')})(),10,'RRULE:FREQ=DAILY'))}">⏰ Daily reminder</a></div>
 <div class="lab" style="margin-top:6px">Screen-free nights ${tdots('scr')} <span class="lab">· tap a dot to fix a day</span></div></div>
 <div class="card"><div class="ex-top"><h3>🍷 Drinks</h3><span class="lab">${wd} this week${lim?' · limit '+lim:''}</span></div>
 <div class="row" style="gap:6px;margin-top:6px;align-items:center"><button class="chip" data-act="hab" data-k="dr" data-v="-1" ${dr?'':'disabled'}>−</button><b style="font-size:22px;min-width:30px;text-align:center">${dr}</b><button class="chip" data-act="hab" data-k="dr" data-v="1">+1 drink</button><span class="lab">today</span></div>
 ${lim&&wd>lim?`<div class="lab" style="color:var(--warn);margin-top:6px">Over your weekly limit. Alcohol tends to worsen sleep and adds empty calories.</div>`:''}
 <label class="row lab" style="gap:6px;margin-top:8px;flex-wrap:nowrap">Weekly limit <input data-hset="drinkLim" inputmode="numeric" value="${lim}" style="width:70px"> <span>(0 for no limit)</span></label>
 <div class="lab" style="margin-top:6px">Alcohol-free days ${dots(x=>!(+hget(x,'dr')>0))}</div></div>
 <div class="card"><h3>✅ Your own habits</h3>${L.length?L.map(x=>`<label class="row" style="gap:8px;flex-wrap:nowrap;padding:6px 0;border-top:1px solid var(--line)"><input type="checkbox" data-habchk="u_${esc(x.id)}" ${h['u_'+x.id]?'checked':''} style="width:22px;min-height:22px"><span style="flex:1;min-width:0"><span style="display:block;overflow-wrap:anywhere">${esc(x.name)}</span>${tdots('u_'+x.id)}</span><button class="ghost del" data-act="hdel" data-id="${esc(x.id)}" aria-label="Remove ${esc(x.name)}">✕</button></label>`).join(''):'<p class="lab" style="margin:4px 0">Add anything you want to do daily, like “floss”, “read 10 pages” or “no phone in bed”.</p>'}
 <form id="hlf" class="row" style="gap:6px;margin-top:8px;flex-wrap:nowrap"><input id="hln" placeholder="New habit" style="flex:1"><button>Add</button></form></div>`}
function habAdd(k,v){const h=hday(today());h[k]=Math.max(0,(+h[k]||0)+v);if(k==='brk'&&v>0)h.brkT=Date.now();save()}
V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='hab'){habAdd(b.dataset.k,+b.dataset.v);render();if(b.dataset.k==='out'&&+b.dataset.v>0)toast('☀️ Nice. Daylight logged');return}
 if(a==='brkgo'){habAdd('brk',1);const f=YFLOWS().find(x=>x.name==='Desk break yoga');go('body');bodyMode='yoga';if(f)yStart(f);else render();return}
 if(a==='wdyoga'){const f=YFLOWS().find(x=>x.name==='Bedtime wind-down yoga');go('body');bodyMode='yoga';if(f)yStart(f);else render();return}
 if(a==='wdbreath'){mindMode='med';go('mind');setTimeout(()=>medBegin({len:3,br:'478',snd:'none'}),60);return}
 if(a==='habday'){const d=b.dataset.d,k=b.dataset.k,h=hday(d);if(h[k])delete h[k];else{h[k]=1;sfx('sfx-task',.5)}save();render();toast(`${fmtDs(d)}: ${h[k]?'marked done':'unchecked'}`);return}
 if(a==='hdel'){const U=snap();st.habitList=H.hlist().filter(x=>x.id!==b.dataset.id);save();render();U('Habit removed');return}});
V0.addEventListener('change',ev=>{const t=ev.target;
 if(t.dataset.habchk){const h=hday(today());if(t.checked){h[t.dataset.habchk]=1;sfx('sfx-task',.6)}else delete h[t.dataset.habchk];save();render();return}
 if(t.dataset.hset){const k=t.dataset.hset;let v=t.type==='checkbox'?t.checked:t.value;if(['brkEvery','windMin','drinkLim','outGoal'].includes(k))v=Math.max(0,Math.round(+v)||0);if(['deskStart','deskEnd','bedT'].includes(k)&&!/^\d\d:\d\d$/.test(v))return;st.settings[k]=v;save();render()}});
V0.addEventListener('submit',ev=>{if(ev.target.id!=='hlf')return;ev.preventDefault();const n=$('#hln').value.trim().slice(0,50);if(!n)return;H.hlist().push({id:hid(),name:n});save();render();setTimeout(()=>$('#hln')?.focus(),30)});
