/* Littlespring · Appointment summary (12.68). One page for a doctor visit: symptoms, daily notes, blood pressure and
   lab results, medicines, sleep, mood, weight and cycle for the dates you pick, plus patterns Littlespring noticed.
   Share it as text, or print it / save it as a PDF. Nothing leaves the phone unless you share it. */
let apptOpen=null;
function apptData(from,to){const inR=d=>d>=from&&d<=to,avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null,X={from,to};
 const SY=(st.symptoms||[]).filter(s=>inR(s.d)),by={};SY.forEach(s=>{const o=by[s.k]||(by[s.k]={days:new Set(),max:0,dates:[]});o.days.add(s.d);o.max=Math.max(o.max,+s.sev||1);o.dates.push(s.d)});
 X.sym=Object.entries(by).map(([k,o])=>({k,n:o.days.size,max:o.max,dates:[...o.days].sort()})).sort((a,b)=>b.n-a.n);
 X.notes=(st.healthNotes||[]).filter(n=>inR(n.d)&&n.n).sort((a,b)=>a.d<b.d?-1:1);
 const V=(st.vitals||[]).filter(v=>inR(v.d)).sort((a,b)=>a.d<b.d?-1:1);X.bp=V.filter(v=>v.t==='bp');X.labs=V.filter(v=>v.t!=='bp'&&v.t!=='hr');
 X.meds=(typeof medsActive==='function'?medsActive():[]).map(m=>m.name+(m.dose?' '+m.dose:''));const days=cyGap(from,to)+1;X.adh=typeof medAdh==='function'&&X.meds.length&&to===today()?medAdh(Math.min(days,90)):null;
 const SL=st.sleep.filter(x=>inR(x.d)).map(x=>+x.h);X.sleep=avg(SL);X.sleepN=SL.length;
 const MO=(st.moods||[]).filter(x=>inR(x.d));X.mood=avg(MO.filter(x=>x.m).map(x=>+x.m));X.energy=avg(MO.filter(x=>x.e).map(x=>+x.e));
 const W=st.weights.filter(w=>inR(w.d)).sort((a,b)=>a.d<b.d?-1:1);X.w0=W[0];X.w1=W[W.length-1];
 try{if(typeof cyOn==='function'&&cyOn())X.periods=cyPeriods().filter(p=>p.e>=from&&p.s<=to)}catch(e){}
 try{X.pat=insights().filter(x=>x.g&&/showed up on|symptom/i.test(x.t)).slice(0,4).map(x=>x.t)}catch(e){X.pat=[]}
 return X}
const SEVW=['','mild','moderate','strong'];
function apptText(X){const L=[],u=st.settings.unit==='kg'?'kg':'lb',nm=(st.ecard||{}).name;
 L.push('Health summary'+(nm?' for '+nm:''),`${fmtD(X.from)} to ${fmtD(X.to)}`,'');
 L.push('Symptoms');if(X.sym.length)X.sym.forEach(s=>L.push(`- ${s.k}: ${s.n} day${s.n===1?'':'s'}, at worst ${SEVW[s.max]} (${s.dates.map(fmtD).join(', ')})`));else L.push('- None logged');
 if(X.notes.length){L.push('','Daily notes');X.notes.forEach(n=>L.push(`- ${fmtD(n.d)}: ${n.n}`))}
 if(X.bp.length){L.push('','Blood pressure');X.bp.forEach(v=>L.push(`- ${fmtD(v.d)}: ${v.v}/${v.v2}${v.hr?' · pulse '+v.hr:''}`))}
 if(X.labs.length){L.push('','Lab results');X.labs.forEach(v=>{const l=(typeof LABS!=='undefined'&&LABS.find(x=>x[0]===v.t))||[v.t,v.name||v.t,v.unit||''];L.push(`- ${fmtD(v.d)}: ${l[1]} ${v.v} ${l[2]}`)})}
 L.push('','Medicines and supplements');if(X.meds.length){X.meds.forEach(m=>L.push('- '+m));if(X.adh!=null)L.push(`- Taken as planned about ${Math.round(X.adh*100)}% of the time`)}else L.push('- None listed');
 L.push('','Everyday');if(X.sleep!=null)L.push(`- Sleep: ${X.sleep.toFixed(1)} hours a night on average (${X.sleepN} nights logged)`);if(X.mood!=null)L.push(`- Mood: ${X.mood.toFixed(1)} out of 5 on average`);if(X.energy!=null)L.push(`- Energy: ${X.energy.toFixed(1)} out of 5 on average`);
 if(X.w0&&X.w1)L.push(`- Weight: ${X.w0.w} ${u} → ${X.w1.w} ${u}`);
 if(X.periods&&X.periods.length){L.push('','Periods');X.periods.forEach(p=>L.push(`- ${fmtD(p.s)} to ${fmtD(p.e)} (${cyGap(p.s,p.e)+1} days)`))}
 if(X.pat&&X.pat.length){L.push('','Patterns Littlespring noticed (not a diagnosis)');X.pat.forEach(p=>L.push('- '+p))}
 L.push('','Made with Littlespring from my own logs. Not medical advice.');return L.join('\n')}
function apptHTML(){const A=apptOpen,X=apptData(A.from,A.to),txt=apptText(X);
 const body=txt.split('\n').slice(2).map(l=>!l?'':l.startsWith('- ')?`<li>${esc(l.slice(2))}</li>`:l.startsWith('Made with')?`<p class="lab" style="margin:14px 0 0">${esc(l)}</p>`:`<h3>${esc(l)}</h3>`).join('').replace(/(<li>[\s\S]*?)(?=<h3>|<p |$)/g,'<ul>$1</ul>');
 return`<div class="appt-in"><div class="appt-bar no-print"><button class="ghost" data-act="apptx" aria-label="Close">✕</button><b style="flex:1">Appointment summary</b></div>
 <div class="row no-print" style="gap:8px;flex-wrap:wrap;margin:8px 0"><label class="f" style="margin:0;flex:1 1 9em"><span>From</span><input type="date" id="apfrom" value="${A.from}" max="${today()}"></label><label class="f" style="margin:0;flex:1 1 9em"><span>To</span><input type="date" id="apto" value="${A.to}" max="${today()}"></label></div>
 <div class="row no-print" style="gap:6px;flex-wrap:wrap;margin-bottom:10px">${[[30,'Last 30 days'],[90,'3 months'],[180,'6 months']].map(([n,l])=>`<button class="chip" data-act="apprange" data-n="${n}">${l}</button>`).join('')}</div>
 <div class="appt-page"><h2 style="margin:0">Health summary${(st.ecard||{}).name?' · '+esc(st.ecard.name):''}</h2><div class="lab">${esc(fmtD(A.from))} – ${esc(fmtD(A.to))}</div>${body}</div>
 <div class="row no-print" style="gap:8px;margin-top:12px;flex-wrap:wrap"><button class="pri" data-act="apptshare">Share as text</button>${apptCanPrint()?'<button data-act="apptprint">Print or save as PDF</button>':''}</div></div>`}
// printing in the Android app needs build 31 or newer (it adds a print command); browsers can always print
const apptCanPrint=()=>!(typeof NATIVE!=='undefined'&&NATIVE)||(+((typeof NS!=='undefined'&&NS.info)||{}).build||0)>=31;
function apptShow(){let o=document.getElementById('apptsum');if(!apptOpen){if(o)o.remove();document.body.classList.remove('appt-open');return}
 if(!o){o=document.createElement('div');o.id='apptsum';o.setAttribute('role','dialog');o.setAttribute('aria-label','Appointment summary');document.body.appendChild(o)}
 o.innerHTML=apptHTML();document.body.classList.add('appt-open')}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-act^=appt],[data-act=apprange]');if(!b)return;const a=b.dataset.act;
 if(a==='apptopen'){apptOpen={from:addD(today(),-29),to:today()};apptShow();return}
 if(a==='apptx'){apptOpen=null;apptShow();return}
 if(a==='apprange'){apptOpen={from:addD(today(),-(+b.dataset.n-1)),to:today()};apptShow();return}
 if(a==='apptshare'){const txt=apptText(apptData(apptOpen.from,apptOpen.to)).split('\n').map(l=>l.startsWith('- ')?'- '+t(l.slice(2)):t(l)).join('\n');try{if(navigator.share){await navigator.share({title:'Health summary',text:txt});return}}catch(x){if(x&&x.name==='AbortError')return}copyText(txt,'Summary copied');return}
 if(a==='apptprint'){if(typeof NATIVE!=='undefined'&&NATIVE)nat('LSExtras','print',{title:'Health summary'});else window.print();return}});
document.addEventListener('change',e=>{if(!apptOpen)return;if(e.target.id==='apfrom'||e.target.id==='apto'){const f=$('#apfrom').value,t2=$('#apto').value;if(f&&t2){apptOpen={from:f<=t2?f:t2,to:f<=t2?t2:f};apptShow()}}});
// the button lives in Care, under "How's your body today?"
{const _b=bodyTodayHTML;bodyTodayHTML=function(){const h=_b.apply(this,arguments);return h.replace(/<\/div>$/,`<button style="margin-top:10px" data-act="apptopen">🗂️ Appointment summary</button></div>`)}}
window.addEventListener('popstate',()=>{if(apptOpen){apptOpen=null;apptShow()}});
