/* Littlespring · Mind tab, Today rings, Home layout, quick add, mood, water, journal, monthly report, appearance, voice input, auto-backup */

/* ---------- Home layout ---------- */
const HOMEK=[['sprig','Sprig’s suggestions'],['rings','Today rings'],['next','Next workout'],['meals','Today’s meals'],['score','Health score'],['mood','Mood check-in'],['insights','Connections'],['treat','Treat meal'],['phase','Program phase'],['stats','Stat cards']];
const homeOrder=()=>{const o=Array.isArray(st.settings.homeOrder)?st.settings.homeOrder.filter(k=>HOMEK.some(h=>h[0]===k)):[];HOMEK.forEach(([k],i)=>{if(!o.includes(k)){const prev=i?HOMEK[i-1][0]:null,j=prev?o.indexOf(prev):-1;o.splice(j+1,0,k)}});return o};
const homeHidden=()=>Array.isArray(st.settings.homeHide)?st.settings.homeHide:[];
let homeEdit=false;
function homeEditHTML(){const O=homeOrder(),H=homeHidden();return `<div class="card" style="border:2px solid var(--acc)"><div class="ex-top"><h3>Customize Home</h3><button class="pri" data-act="homedone">Done</button></div><p class="lab" style="margin:2px 0 8px">Show, hide and reorder the cards on Home.</p>
 ${O.map((k,i)=>`<div class="row" style="justify-content:space-between;flex-wrap:nowrap;border-top:1px solid var(--line);padding:6px 0"><label class="row" style="gap:8px;flex:1"><input type="checkbox" data-hk="${k}" ${H.includes(k)?'':'checked'} style="width:22px;min-height:22px"> ${esc(HOMEK.find(h=>h[0]===k)[1])}</label><button class="ghost" data-act="hmove" data-k="${k}" data-d="-1" ${i?'':'disabled'} aria-label="Move up">↑</button><button class="ghost" data-act="hmove" data-k="${k}" data-d="1" ${i<O.length-1?'':'disabled'} aria-label="Move down">↓</button></div>`).join('')}</div>`}

/* ---------- water ---------- */
const waterGoal=()=>+st.settings.waterGoal||8;
const waterOn=d=>(st.water||(st.water={}))[d||today()]||0;
function waterAdd(n,d){d=d||today();const W=st.water||(st.water={});W[d]=Math.max(0,(W[d]||0)+n);if(!W[d])delete W[d]}
function waterHTML(){const n=waterOn(),g=waterGoal();return `<div class="card"><div class="ex-top"><h3>💧 Water</h3><span class="lab">${n} of ${g} glasses</span></div>
 <div class="row" style="gap:4px;margin:8px 0;flex-wrap:wrap">${[...Array(Math.max(g,n))].map((_,i)=>`<span style="font-size:22px;opacity:${i<n?1:.25}" aria-hidden="true">🥛</span>`).join('')}</div>
 <div class="row" style="gap:6px"><button class="pri" data-act="wadd" data-n="1">+1 glass</button><button class="ghost" data-act="wadd" data-n="-1" ${n?'':'disabled'}>−1</button><select id="wgoal" aria-label="Daily water goal" style="width:auto;margin-left:auto">${[6,8,10,12].map(x=>`<option value="${x}" ${x===g?'selected':''}>Goal ${x}</option>`).join('')}</select></div></div>`}

/* ---------- Today rings ---------- */
function ringSvg(p,c){p=Math.max(0,Math.min(1,p||0));const r=26,C=2*Math.PI*r;return `<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><circle cx="32" cy="32" r="${r}" fill="none" stroke="var(--line)" stroke-width="7"/><circle cx="32" cy="32" r="${r}" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(C*p).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 32 32)"/></svg>`}
const medToday=()=>medLog().filter(x=>x.d===today()).reduce((a,x)=>a+x.m,0);
function ringsHTML(){const d=today(),F=st.food.filter(f=>f.d===d),kc=Math.round(F.reduce((a,f)=>a+(+f.k||0),0)),pr=Math.round(F.reduce((a,f)=>a+(+f.p||0),0)),kt=(+st.settings.kcalT||0)+(st.settings.kcalT?dayBonus(d):0),pt=+st.settings.protT||0;
 const n=weekCount(wkStart(d)),tgt=st.settings.target||1,wk=st.walks.filter(w=>w.d===d).reduce((a,w)=>a+w.m,0),wg=+st.settings.walkGoal||30,F2=fastSt(),fe=F2.start!=null?Date.now()-F2.start:0,mm=medToday(),gd=grat().some(g=>g.d===d);
 const R=[{l:'Calories',v:kt?kc+'/'+kt:kc,p:kt?kc/kt:0,c:kt&&kc>kt?'var(--warn)':'var(--ok)',to:'food'},{l:'Protein',v:pt?pr+'/'+pt+' g':pr+' g',p:pt?pr/pt:0,c:'#8b5cf6',to:'food'},
  {l:'Workouts',v:n+'/'+tgt+' wk',p:n/tgt,c:'var(--acc)',to:'workout'},(Object.keys((st.hub||{}).steps||{}).length?{l:'Steps',v:stepsOn(d).toLocaleString(),p:stepsOn(d)/stepGoal(),c:'#10b981',to:'hub'}:{l:'Walking',v:wk+'/'+wg+' min',p:wk/wg,c:'#10b981',to:'qa:walk'}),
  {l:'Water',v:waterOn()+'/'+waterGoal(),p:waterOn()/waterGoal(),c:'#0ea5e9',to:'qa:water'},
  F2.start!=null?{l:'Fasting',v:fmtDur(fe),p:fe/(fastGoal()*36e5),c:'#f59e0b',to:'food'}:{l:'Mind',v:mm+' min'+(gd?' · 🙏':''),p:Math.min(1,mm/10)*(gd?1:.8)+(gd&&!mm?.3:0),c:'#ec4899',to:'mind'}];
 return `<div class="card"><div class="ex-top"><b>Today</b><span class="lab">Tap a ring</span></div><div class="rings">${R.map(x=>`<button class="ringb" data-act="ringgo" data-to="${x.to}" aria-label="${esc(x.l)}: ${esc(x.v)}"><span class="ringw">${ringSvg(x.p,x.c)}<span class="ringp">${Math.round(Math.min(1,x.p||0)*100)}%</span></span><b>${esc(x.l)}</b><span class="lab">${esc(x.v)}</span></button>`).join('')}</div></div>`}

/* ---------- mood ---------- */
const MOODE=['😞','😕','😐','🙂','😄'],ENE=['🪫','😴','🙂','⚡','🚀'];
const moods=()=>st.moods||(st.moods=[]);
const moodOn=d=>moods().find(m=>m.d===(d||today()));
function moodCardHTML(){const m=moodOn();return `<div class="card"><div class="ex-top"><h3>How are you today?</h3>${m?'<span class="lab">✓ Logged</span>':''}</div>
 <div class="lab" style="margin-top:6px">Mood</div><div class="row" style="gap:4px;margin-top:4px">${MOODE.map((e,i)=>`<button class="chip" style="font-size:22px;margin:0;min-width:48px" data-act="moodset" data-k="m" data-v="${i+1}" aria-pressed="${m&&m.m===i+1}" aria-label="Mood ${i+1} of 5">${e}</button>`).join('')}</div>
 <div class="lab" style="margin-top:8px">Energy</div><div class="row" style="gap:4px;margin-top:4px">${ENE.map((e,i)=>`<button class="chip" style="font-size:22px;margin:0;min-width:48px" data-act="moodset" data-k="e" data-v="${i+1}" aria-pressed="${m&&m.e===i+1}" aria-label="Energy ${i+1} of 5">${e}</button>`).join('')}</div>
 ${m?`<p class="lab" style="margin:8px 0 0">See what lines up with your mood in <a href="#mind" data-act="gomind" data-m="mood">Mind → Mood</a>.</p>`:''}</div>`}
function dayFacts(d){const sl=st.sleep.find(x=>x.d===d),F=st.food.filter(f=>f.d===d),kc=F.reduce((a,f)=>a+(+f.k||0),0),kt=+st.settings.kcalT||0;
 return{sleep:sl?sl.h>=7:null,work:sessions().some(s=>s.date===d),walk:st.walks.filter(w=>w.d===d).reduce((a,w)=>a+w.m,0)>=30,cal:F.length&&kt?kc<=kt+dayBonus(d):null,grat:grat().some(g=>g.d===d),med:medLog().some(x=>x.d===d),water:waterOn(d)>=waterGoal()}}
function vMood(){const M=moods().slice().sort((a,b)=>a.d<b.d?-1:1),last=M.slice(-30),av=a=>a.reduce((x,y)=>x+y,0)/a.length;
 const T=[['sleep','7+ hours of sleep','under 7 hours'],['work','a workout day','no workout'],['walk','30+ min walking','less walking'],['cal','under your calorie limit','over your limit'],['grat','a gratitude entry','no entry'],['med','meditated','didn’t meditate'],['water','hit your water goal','missed it']];
 const rows=[];T.forEach(([k,yes,no])=>{const A=[],B=[];M.forEach(m=>{const f=dayFacts(m.d)[k];if(f==null)return;(f?A:B).push(m.m)});if(A.length>=3&&B.length>=3)rows.push({yes,no,a:av(A),b:av(B),na:A.length,nb:B.length})});
 rows.sort((x,y)=>Math.abs(y.a-y.b)-Math.abs(x.a-x.b));const top=rows.find(r=>Math.abs(r.a-r.b)>=.4);
 $('#bodyc').innerHTML=moodCardHTML()+`<div class="card"><h3>Last 30 check-ins</h3>${last.length?`<div style="display:flex;align-items:flex-end;gap:3px;height:90px;margin-top:10px">${last.map(m=>`<div title="${fmtD(m.d)}" style="flex:1;max-width:22px;display:flex;flex-direction:column;justify-content:flex-end;gap:2px;height:100%"><div style="height:${m.m*18}%;background:#ec4899;border-radius:3px 3px 0 0;opacity:.85"></div></div>`).join('')}</div><p class="lab" style="margin:6px 0 0">Average mood ${av(last.map(m=>m.m)).toFixed(1)} / 5${last.some(m=>m.e)?' · energy '+av(last.filter(m=>m.e).map(m=>m.e)).toFixed(1)+' / 5':''}</p>`:emptyArt('mood','Check in once a day above. After a couple of weeks you’ll see patterns here.')}</div>
 <div class="card"><h3>What lines up with a better mood</h3>${rows.length?`<table><tbody>${rows.map(r=>`<tr><td>Days with ${esc(r.yes)}</td><td class="r">${r.a.toFixed(1)}</td><td class="r mut">${r.na}×</td></tr><tr><td class="mut">vs ${esc(r.no)}</td><td class="r">${r.b.toFixed(1)}</td><td class="r mut">${r.nb}×</td></tr>`).join('')}</tbody></table>
  <p style="margin:8px 0 0">${top?esc(`Biggest link so far: your mood averages ${Math.max(top.a,top.b).toFixed(1)} on days with ${top.a>top.b?top.yes:top.no}, vs ${Math.min(top.a,top.b).toFixed(1)} otherwise.`):'No strong links yet.'}</p>`:'<p class="mut">Needs at least 3 check-ins on each side of a comparison. Keep logging and this fills in.</p>'}<p class="lab" style="margin:8px 0 0">Patterns, not proof.</p></div>`}

/* ---------- free journal ---------- */
const journal=()=>st.journal||(st.journal=[]);
function vNotesAll(){const J=journal().map(j=>({t:j.t,d:j.d,kind:'j',id:j.id,txt:j.x})),S=sessions().filter(s=>s.note||s.mood).map(s=>({t:s.t,d:s.date,kind:'w',s}));const A=[...J,...S].sort((a,b)=>b.t-a.t).slice(0,60);
 $('#bodyc').innerHTML=`<div class="card"><h3>📝 Journal</h3><form id="jf"><textarea id="jt" rows="3" required placeholder="Anything on your mind today"></textarea><button class="pri" style="margin-top:6px">Save note</button></form><p class="lab" style="margin:6px 0 0">Workout notes from after each workout show up here too.</p></div>
 ${A.length?A.map(x=>x.kind==='j'?`<div class="card"><div class="ex-top"><b>${x.d===today()?'Today':fmtD(x.d)}</b><button class="ghost" data-act="jdel" data-id="${esc(x.id)}" aria-label="Delete note" style="min-height:32px;padding:0 6px">✕</button></div><p style="margin:4px 0 0;white-space:pre-wrap">${esc(x.txt)}</p></div>`
  :(()=>{const s=x.s,m=MOODS.find(y=>y[0]===s.mood);return `<div class="card"><div class="ex-top"><b>🏋️ ${fmtD(s.date)}${s.routine?' · '+esc(s.routine):''}</b><span class="lab">${m?m[1]+' '+m[2]:''}</span></div><span class="lab">${esc(s.dur||0)} min${s.effort!=null?' · effort '+esc(s.effort)+'/10':''}${painTxt(s)}</span>${s.note?`<p style="margin:6px 0 0;white-space:pre-wrap">${esc(s.note)}</p>`:''}</div>`})()).join(''):emptyArt('journal','Nothing here yet. Write a note above, or add one after your next workout.')}`}

/* ---------- Mind tab ---------- */
function vMindTab(){if(mindMode==='sleep'){mindMode='med';bodyMode='sleep';go('body');return}if(!['med','grat','mood','notes','habits'].includes(mindMode))mindMode='med';$('#view').innerHTML=`<div class="wrap"><h1>${{med:'Meditate',grat:'Gratitude',sleep:'Sleep',mood:'Mood',notes:'Journal',habits:'Habits'}[mindMode]}</h1><div id="bodyc"></div></div>`;
 if(mindMode==='habits')vHabits();else if(mindMode==='med')vMind();else if(mindMode==='grat')$('#bodyc').innerHTML=vGrat();else if(mindMode==='sleep')vSleep();else if(mindMode==='mood')vMood();else vNotesAll()}

/* ---------- monthly report ---------- */
let repMonth=null;
function monthStats(m){const inM=d=>d&&d.slice(0,7)===m,W=wts(),wIn=W.filter(e=>inM(e.d)),bef=W.filter(e=>e.d<m+'-01'),w0=bef.length?bef[bef.length-1].w:wIn.length?wIn[0].w:null,w1=wIn.length?wIn[wIn.length-1].w:null;
 const F=st.food.filter(f=>inM(f.d)),fd=[...new Set(F.map(f=>f.d))],kt=+st.settings.kcalT||0,dk=fd.map(d=>F.filter(f=>f.d===d).reduce((a,f)=>a+(+f.k||0),0)),under=kt?fd.filter((d,i)=>dk[i]<=kt+dayBonus(d)).length:null;
 const S=sessions().filter(s=>inM(s.date)),SL=st.sleep.filter(x=>inM(x.d)),P=S.map(sessPain).filter(x=>x!=null),MD2=medLog().filter(x=>inM(x.d)),MO=moods().filter(x=>inM(x.d)),R=(st.receipts||[]).filter(r=>inM(r.d)),WA=Object.entries(st.water||{}).filter(([d])=>inM(d));
 const av=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null;
 return{w0,w1,days:fd.length,kcal:av(dk),under,work:S.length,wmin:S.reduce((a,s)=>a+(+s.dur||0),0),walk:st.walks.filter(w=>inM(w.d)).reduce((a,w)=>a+w.m,0),sleep:av(SL.map(x=>x.h)),pain:av(P),med:MD2.reduce((a,x)=>a+x.m,0),grat:grat().filter(g=>inM(g.d)).length,mood:av(MO.map(x=>x.m)),water:av(WA.map(([,n])=>n)),spend:R.reduce((a,r)=>a+r.total,0),receipts:R.length,treats:treats().filter(inM).length}}
function repLines(m,X){const u=st.settings.unit,L=[];if(X.w0!=null&&X.w1!=null)L.push(['⚖️ Weight',`${X.w0} → ${X.w1} ${u} (${(X.w1-X.w0>0?'+':'')+(X.w1-X.w0).toFixed(1)})`]);
 if(X.days)L.push(['🍽️ Calories',`avg ${Math.round(X.kcal).toLocaleString()} kcal over ${X.days} logged day${X.days===1?'':'s'}${X.under!=null?` · under your limit ${X.under} of ${X.days}`:''}`]);
 L.push(['🏋️ Workouts',`${X.work} (${X.wmin} min)`]);if(X.walk)L.push(['🚶 Walking',`${X.walk} min`]);if(X.sleep!=null)L.push(['😴 Sleep',`avg ${X.sleep.toFixed(1)} h`]);if(X.pain!=null)L.push(['🩹 Pain',`avg ${X.pain.toFixed(1)} / 10`]);
 if(X.med)L.push(['🧘 Meditation',`${X.med} min`]);if(X.grat)L.push(['🙏 Gratitude',`${X.grat} entr${X.grat===1?'y':'ies'}`]);if(X.mood!=null)L.push(['🙂 Mood',`avg ${X.mood.toFixed(1)} / 5`]);if(X.water!=null)L.push(['💧 Water',`avg ${X.water.toFixed(1)} glasses`]);
 if(X.receipts)L.push(['🛒 Groceries',`${money(X.spend)} from ${X.receipts} receipt${X.receipts===1?'':'s'}`]);if(X.treats)L.push(['🍕 Treat meals',String(X.treats)]);return L}
function vReport(){const cur=today().slice(0,7);if(!repMonth)repMonth=new Date().getDate()<=7?prevMonth(cur):cur;const m=repMonth,X=monthStats(m),P=monthStats(prevMonth(m)),L=repLines(m,X),name=new Date(m+'-15T12:00').toLocaleDateString(undefined,{month:'long',year:'numeric'});
 const cmp=(a,b,unit,good)=>a!=null&&b!=null&&b!==0?` <span class="lab">(${a-b>0?'+':''}${(a-b).toFixed(unit==='int'?0:1)} vs last month)</span>`:'';
 $('#view').innerHTML=`<div class="wrap"><h1>Monthly report</h1><div class="row" style="justify-content:space-between;margin:8px 0"><button data-act="repm" data-d="-1" aria-label="Previous month">‹</button><b>${esc(name)}</b><button data-act="repm" data-d="1" aria-label="Next month" ${m>=cur?'disabled':''}>›</button></div>
 <div class="card">${L.map(([k,v])=>`<div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:10px;border-top:1px solid var(--line);padding:8px 0"><b style="white-space:nowrap">${k}</b><span style="text-align:right">${esc(v)}</span></div>`).join('')}</div>
 <div class="card"><h3>Compared with last month</h3><p style="margin:6px 0 0">Workouts ${X.work}${cmp(X.work,P.work,'int')}<br>Walking ${X.walk} min${cmp(X.walk,P.walk,'int')}${X.sleep!=null?`<br>Sleep ${X.sleep.toFixed(1)} h${cmp(X.sleep,P.sleep)}`:''}${X.mood!=null?`<br>Mood ${X.mood.toFixed(1)}${cmp(X.mood,P.mood)}`:''}${X.pain!=null?`<br>Pain ${X.pain.toFixed(1)}${cmp(X.pain,P.pain)}`:''}</p></div>
 ${m===today().slice(0,7)?scoreHTML():''}${insightsHTML(8)}
 <button class="pri wide" data-act="repshare">Share this report</button><p class="lab" style="margin:8px 0 0">Shares as text. Your data stays on this phone.</p></div>`}
function prevMonth(m){const d=new Date(m+'-15T12:00');d.setMonth(d.getMonth()-1);return iso(d).slice(0,7)}
function nextMonth(m){const d=new Date(m+'-15T12:00');d.setMonth(d.getMonth()+1);return iso(d).slice(0,7)}
function reportNudge(){const d=new Date();if(d.getDate()>7)return '';const m=prevMonth(today().slice(0,7));if(st.settings.repSeen===m)return '';const X=monthStats(m);if(!X.work&&!X.days&&X.w1==null)return '';return `<a class="card setup" href="#report" data-act="repopen"><b>📊 Your ${new Date(m+'-15T12:00').toLocaleDateString(undefined,{month:'long'})} report is ready</b><span class="lab">Weight, calories, workouts, sleep, mood and spending in one page.</span><span class="go">›</span></a>`}

/* ---------- appearance ---------- */
function applyLook(){const r=document.documentElement,t=st.settings.theme||'auto';if(t==='auto')delete r.dataset.theme;else r.dataset.theme=t;r.classList.toggle('bigtext',!!st.settings.bigText);const mc=document.querySelector('meta[name=theme-color]');if(mc)mc.content='#C2401C'}
function lookHTML(){const t=st.settings.theme||'auto';return `<div class="card"><div class="lab">Theme</div><div class="seg" style="margin-top:6px">${[['auto','Match phone'],['light','Light'],['dark','Dark']].map(([k,l])=>`<button data-act="theme" data-k="${k}" aria-pressed="${t===k}">${l}</button>`).join('')}</div>
 <label class="row" style="gap:8px;margin-top:12px"><input type="checkbox" id="bigtx" ${st.settings.bigText?'checked':''} style="width:22px;min-height:22px"> Larger text</label>
 <label class="row" style="gap:8px;margin-top:8px"><input type="checkbox" id="micon" ${st.settings.noMic?'':'checked'} style="width:22px;min-height:22px"><span>Show a 🎤 button for voice typing</span></label>
 <button class="ghost" data-act="homeedit" style="margin-top:8px">Customize Home cards</button></div>`}

/* ---------- auto-backup ---------- */
function autoBackup(){const S=st.settings;if(!S.autoBk)return;const last=S.lastAutoBk||0;if(Date.now()-last<7*864e5)return;if(!(sessions().length||st.weights.length||st.food.length))return;
 try{const blob=new Blob([JSON.stringify(st,null,1)],{type:'application/json'}),u=URL.createObjectURL(blob),l=document.createElement('a');l.href=u;l.download='littlespring-backup-'+today()+'.json';document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);S.lastAutoBk=Date.now();S.lastBackup=Date.now();save();setTimeout(()=>toast('Weekly backup saved to your Downloads'),800)}catch(e){}}

/* ---------- voice ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
function listen(onText,onEnd){if(!SR){toast('Voice input isn’t supported in this browser. Use the mic on your keyboard instead.');onEnd&&onEnd();return null}
 const r=new SR();r.lang=navigator.language||'en-US';r.interimResults=false;r.maxAlternatives=1;r.continuous=false;let got=false;
 r.onresult=e=>{got=true;onText(Array.from(e.results).map(x=>x[0].transcript).join(' ').trim())};r.onerror=e=>{toast(e.error==='not-allowed'?'Allow microphone access to use voice input':e.error==='no-speech'?'Didn’t catch that. Try again.':'Voice input stopped')};r.onend=()=>{onEnd&&onEnd(got)};try{r.start()}catch(e){onEnd&&onEnd()}return r}
let micEl=null,micTarget=null,micRec=null;
function micSetup(){micEl=document.createElement('button');micEl.id='micfab';micEl.type='button';micEl.textContent='🎤';micEl.setAttribute('aria-label','Voice typing');micEl.hidden=true;document.body.appendChild(micEl);
 micEl.addEventListener('pointerdown',e=>e.preventDefault());
 micEl.addEventListener('click',()=>{const t=micTarget;if(!t)return;if(micRec){micRec.stop();return}micEl.classList.add('on');micEl.textContent='⏺';
  micRec=listen(txt=>{if(!txt)return;const v=t.value,sep=v&&!/\s$/.test(v)?' ':'';const cap=!v||/[.!?]\s*$/.test(v)?txt.charAt(0).toUpperCase()+txt.slice(1):txt;t.value=v+sep+cap;t.dispatchEvent(new Event('input',{bubbles:true}));t.dispatchEvent(new Event('change',{bubbles:true}));t.focus()},()=>{micRec=null;micEl.classList.remove('on');micEl.textContent='🎤'})});
 document.addEventListener('focusin',e=>{const t=e.target;if(st.settings.noMic||!SR)return;if(t.matches('textarea,input:not([type]),input[type=text],input[type=search]')&&!/numeric|decimal/.test(t.getAttribute('inputmode')||'')&&!t.closest('#modal')){micTarget=t;micEl.hidden=false}});
 document.addEventListener('focusout',()=>{setTimeout(()=>{const a=document.activeElement;if(a!==micTarget&&!micRec){micEl.hidden=true;micTarget=null}},150)})}
/* voice food logging */
const NUMW={a:1,an:1,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,half:.5,couple:2,few:3,dozen:12};
const STOPW=new Set(['of','the','some','and','with','had','ate','for','my','i','a','an','cup','cups','piece','pieces','slice','slices','bowl','plate','glass','serving','servings','large','small','medium','big','little','bit','breakfast','lunch','dinner','snack','today','just']);
function foodCands(){const C=[];FOODS.forEach((f,i)=>C.push({n:f[0],por:f[1],k:f[2],p:f[3],src:'f',i}));TAKEOUT.forEach((t,i)=>C.push({n:t[0],por:'1 order',k:t[1],p:t[2],src:'t',i,nut:nutObj(FN[t[0]],1)}));
 const seen=new Set();st.food.slice().reverse().forEach(f=>{const k=String(f.n).toLowerCase();if(seen.has(k)||!f.k)return;seen.add(k);C.push({n:f.n,por:'as before',k:+f.k,p:+f.p||0,src:'h',nut:pickNut(f)})});allRecipes().forEach(r=>C.push({n:r.name,por:'1 serving',k:r.k,p:r.p,src:'r',nut:recipeNut(r,1)}));return C}
const stem=w=>w.replace(/(ies)$/,'y').replace(/(oes|ches|shes)$/,m=>m.slice(0,-2)).replace(/s$/,'');
const UNITG={oz:28.35,ounce:28.35,ounces:28.35,g:1,gram:1,grams:1,lb:453.6,lbs:453.6,pound:453.6,pounds:453.6,kg:1000};
const UNITT={cup:48,cups:48,tbsp:3,tablespoon:3,tablespoons:3,tsp:1,teaspoon:1,teaspoons:1};
function porGrams(por){por=String(por);let m=por.match(/\((\d+(?:\.\d+)?)\s*g\)/);if(m)return+m[1];m=por.match(/^(\d+(?:\.\d+)?)\s*(oz|g|lb)\b/);return m?+m[1]*{oz:28.35,g:1,lb:453.6}[m[2]]:0}
function porTsp(por){const m=String(por).match(/^(\d+\/\d+|\d+(?:\.\d+)?)\s*(cups?|tbsp|tablespoons?|tsp|teaspoons?)\b/);if(!m)return 0;const a=m[1].includes('/')?m[1].split('/').reduce((x,y)=>x/y):+m[1];return a*UNITT[m[2]]}
function parseSpokenFood(txt){const C=foodCands();return String(txt).toLowerCase().replace(/[.?!]/g,'').split(/,|\band then\b|\band\b|\bplus\b|\bwith\b|\balso\b/).map(x=>x.trim().replace(/^an?\s+(?=\d)/,'')).filter(Boolean).map(ch=>{
  let q=1;const m=ch.match(/^(\d+(?:\.\d+)?|a|an|one|two|three|four|five|six|seven|eight|nine|ten|half|couple|few|dozen)\b(?:\s+of)?\s*/);if(m){q=isNaN(+m[1])?NUMW[m[1]]:+m[1];ch=ch.slice(m[0].length)}if(/^a half\b|^half a\b/.test(ch)){q=.5;ch=ch.replace(/^(a half|half a)\s*/,'')}
  let unit=null;{const um=ch.match(/^(oz|ounces?|g|grams?|lbs?|pounds?|kg|cups?|tbsp|tablespoons?|tsp|teaspoons?)\b\.?(?:\s+of)?\s*/);if(um){unit=um[1];ch=ch.slice(um[0].length)}else{const em=ch.match(/^(?:(small|medium|big|large)\s+)?(bowls?|plates?|handfuls?|slices?|scoops?|glass(?:es)?|mugs?|bites?|spoonfuls?|bottles?|cans?|shots?|palm(?:-size)?(?:\s+portions?)?|fist(?:-size)?(?:\s+portions?)?)\b(?:\s+of)?\s*/);if(em){let w=em[2].replace(/-size| portions?$/g,'');w=w==='glasses'?'glass':w==='glass'?w:w.replace(/s$/,'');const sz=em[1]==='big'?'large':em[1];unit=w==='bowl'?(sz||'medium')+' bowl':w==='palm'?'palm-size portion':w==='fist'?'fist-size portion':w;ch=ch.slice(em[0].length)}}}
  ch=aliasQ(ch)||ch;const W=ch.split(/[^a-z0-9']+/).filter(w=>w&&!STOPW.has(w)).map(stem);if(!W.length)return null;let best=null;
  C.forEach(c=>{const N=c.n.toLowerCase().replace(/\(.*?\)/g,'').split(/[^a-z0-9']+/).filter(Boolean).map(stem);if(!N.length)return;const hit=W.filter(w=>N.some(n=>n===w||(w.length>3&&n.startsWith(w))||(n.length>3&&w.startsWith(n)))).length;if(!hit)return;
   const sc=hit/W.length*.7+hit/N.length*.3+(c.src==='h'?.05:0)+(c.src==='f'&&c.i<NFOOD0?.03:0);if(!best||sc>best.sc)best={...c,sc}});
  const ok=best&&best.sc>=.5,sa=q;if(ok&&unit){if(UNITG[unit]){const g=porGrams(best.por);if(g)q=Math.round(q*UNITG[unit]/g*100)/100}else if(UNITT[unit]){const t=porTsp(best.por);if(t)q=Math.round(q*UNITT[unit]/t*100)/100;else{const g=porGrams(best.por);const gt={cup:240,cups:240}[unit]||(UNITT[unit]*5);if(g&&!/^1 (medium|large|small|whole)/.test(best.por))q=Math.round(q*gt/g*100)/100}}}
  const it={said:(unit?unit+' ':'')+ch,q,m:ok?best:null,on:!!ok};
  if(ok&&best.src==='f'&&FOODS[best.i]){const f=FOODS[best.i],{def}=unitsFor(f),c=spokenToUnit(f,unit,sa);it.u=c?c.u:def.u;it.a=c?c.a:Math.round(q*def.a*100)/100}
  return it}).filter(Boolean)}

/* ---------- quick add sheet ---------- */
let qaMode=null,qaFood=null;
function qaOpen(mode){qaMode=mode||'menu';qaRender();$('#qa').hidden=false}
function qaClose(){$('#qa').hidden=true;qaMode=null;qaFood=null}
function qaRender(){const b=$('#qabox');if(!b)return;const back='<button class="ghost" data-q="menu" style="padding:0 6px">‹ Back</button>',hd=(t)=>`<div class="ex-top" style="margin-bottom:8px">${qaMode==='menu'?'<h3>Quick add</h3>':back+`<h3 style="margin-left:auto;margin-right:auto">${t}</h3>`}<button class="ghost" data-q="close" aria-label="Close">✕</button></div>`;
 if(qaMode==='menu')b.innerHTML=hd()+`<div class="qagrid">${[['weight','⚖️','Weight'],['voice','🎤','Say what you ate'],['food','🍽️','Food'],['walk','🚶','Walk'],['water','💧','Water'],['mood','🙂','Mood'],['grat','🙏','Gratitude'],['note','📝','Note']].map(([k,i,l])=>`<button data-q="${k}"><span style="font-size:26px">${i}</span>${l}</button>`).join('')}</div>`;
 else if(qaMode==='weight'){const W=wts(),lw=W[W.length-1];b.innerHTML=hd('Weight')+`<form data-qf="weight"><input id="qaw" inputmode="decimal" placeholder="${lw?esc(lw.w):''} ${esc(st.settings.unit)}" aria-label="Weight in ${esc(st.settings.unit)}" autofocus><button class="pri wide" style="margin-top:8px">Save for today</button></form>`}
 else if(qaMode==='food')b.innerHTML=hd('Food')+mealChips('data-q')+`<form data-qf="food"><input id="qafn" placeholder="What did you eat?" aria-label="Food name"><div class="grid" style="margin-top:6px"><input id="qafk" inputmode="numeric" placeholder="Calories" aria-label="Calories"><input id="qafp" inputmode="decimal" placeholder="Protein g" aria-label="Protein grams"></div><button class="pri wide" style="margin-top:8px">Add</button></form><button class="ghost" data-q="voice" style="width:100%;margin-top:6px">🎤 Or say it instead</button>`;
 else if(qaMode==='voice'){if(!qaFood){b.innerHTML=hd('Say what you ate')+mealChips('data-q')+`<p class="lab">Tap the mic and say something like “two eggs, a banana and a black coffee” or “halal chicken over salad.”</p><button class="pri wide" data-q="listen" style="font-size:20px;min-height:64px">🎤 Tap to talk</button><form data-qf="voicetxt" style="margin-top:8px"><input id="qavt" placeholder="Or type it the same way" aria-label="Describe what you ate"><button style="margin-top:6px">Find foods</button></form>`}
  else b.innerHTML=hd('Check and add')+mealChips('data-q')+`<p class="lab" style="margin:0 0 6px">You said: “${esc(qaFood.txt)}”</p>${qaFood.items.map((it,i)=>`<div style="border-top:1px solid var(--line);padding:6px 0"><label class="row" style="gap:8px;flex-wrap:nowrap"><input type="checkbox" data-qi="${i}" ${it.on?'checked':''} style="width:22px;min-height:22px"><span style="flex:1">${it.m&&it.u?(()=>{const f=FOODS[it.m.i],c=unitCalc(f,it.u,it.a);return`<b style="font-weight:600">${esc(it.m.n)}</b><br><span class="lab" data-qcalc="${i}">${c.k} kcal · ${c.p} g protein</span>`})():it.m?`<b style="font-weight:600">${esc(it.m.n)}</b><br><span class="lab">${fmtQ(it.q)} × ${esc(it.m.por)} · ${Math.round(it.m.k*it.q)} kcal · ${Math.round(it.m.p*it.q*10)/10} g protein</span>`:`<b style="font-weight:600">${esc(it.said)}</b><br><span class="lab">Not found. Enter calories:</span>`}</span></label>${it.m&&it.u?`<div class="row" style="gap:6px;flex-wrap:nowrap;margin:4px 0 0 30px"><input data-qa="${i}" inputmode="decimal" value="${esc(fmtA(it.a))}" aria-label="Amount" style="width:76px;text-align:center"><select data-qu="${i}" aria-label="Unit" style="flex:1">${unitOpts(unitsFor(FOODS[it.m.i]).U,it.u)}</select></div>`:''}${it.m?'':`<input data-qk="${i}" inputmode="numeric" placeholder="Calories" value="${it.k||''}" style="margin-top:4px">`}</div>`).join('')}
   <button class="pri wide" data-q="vadd" style="margin-top:8px">Add to today’s log</button><button class="ghost" data-q="vagain" style="width:100%;margin-top:6px">🎤 Try again</button>`}
 else if(qaMode==='walk')b.innerHTML=hd('Walk')+`<p class="lab">Today so far: ${st.walks.filter(w=>w.d===today()).reduce((a,w)=>a+w.m,0)} min</p><div class="row" style="gap:6px">${[10,15,20,30,45,60].map(m=>`<button class="chip" data-q="walkm" data-m="${m}">+${m} min</button>`).join('')}</div>`;
 else if(qaMode==='water'){const n=waterOn();b.innerHTML=hd('Water')+`<p style="font-size:22px;margin:6px 0">${'🥛'.repeat(Math.min(n,16))||'—'}</p><p class="lab">${n} of ${waterGoal()} glasses today</p><div class="row" style="gap:6px"><button class="pri" data-q="wat" data-n="1">+1 glass</button><button class="ghost" data-q="wat" data-n="-1" ${n?'':'disabled'}>−1</button></div>`}
 else if(qaMode==='mood')b.innerHTML=hd('Mood')+moodCardHTML().replace(/^<div class="card">/,'<div>');
 else if(qaMode==='grat'){const td=grat().find(g=>g.d===today());b.innerHTML=hd('Gratitude')+`<form data-qf="grat">${[0,1,2].map(i=>`<input id="qg${i}" placeholder="${i+1}. Something good today" value="${esc(td&&td.t[i]||'')}" style="margin-top:${i?6:0}px">`).join('')}<button class="pri wide" style="margin-top:8px">Save</button></form>`}
 else if(qaMode==='note')b.innerHTML=hd('Note')+`<form data-qf="note"><textarea id="qan" rows="4" required placeholder="Anything on your mind"></textarea><button class="pri wide" style="margin-top:8px">Save note</button></form>`;
 setTimeout(()=>{const f=b.querySelector('input:not([type=checkbox]),textarea');if(f&&qaMode!=='menu'&&qaMode!=='voice')f.focus()},60)}
function qaSetup(){const fab=document.createElement('button');fab.id='fab';fab.type='button';fab.textContent='+';fab.setAttribute('aria-label','Quick add');document.body.appendChild(fab);fab.addEventListener('click',()=>qaOpen('menu'));
 const q=document.createElement('div');q.id='qa';q.hidden=true;q.innerHTML='<div class="box" id="qabox" role="dialog" aria-label="Quick add"></div>';document.body.appendChild(q);
 q.addEventListener('click',e=>{if(e.target===q){qaClose();return}const b=e.target.closest('[data-q],[data-act=moodset]');if(!b)return;
  if(b.dataset.act==='moodset'){moodSet(b.dataset.k,+b.dataset.v);qaRender();return}const k=b.dataset.q;
  if(k==='fmeal'){pickMeal(b.dataset.k);qaRender();return}
  if(k==='close')return qaClose();if(k==='menu'){qaMode='menu';qaFood=null;return qaRender()}
  if(['weight','food','voice','walk','water','mood','grat','note'].includes(k)){qaMode=k;qaFood=null;qaRender();if(k==='voice')setTimeout(()=>{const x=$('#qabox [data-q=listen]');x&&x.click()},50);return}
  if(k==='listen'||k==='vagain'){qaFood=null;qaMode='voice';qaRender();const x=$('#qabox [data-q=listen]');if(x){x.textContent='⏺ Listening…';x.disabled=true}listen(txt=>{loadBigFoods().then(()=>{qaFood={txt,items:parseSpokenFood(txt)};qaRender()})},()=>{const x2=$('#qabox [data-q=listen]');if(x2){x2.textContent='🎤 Tap to talk';x2.disabled=false}});return}
  if(k==='vadd'){const U=snap();let n=0,kc=0;qaFood.items.forEach(it=>{if(!it.on)return;if(it.m&&it.u){const f=FOODS[it.m.i],c=unitCalc(f,it.u,it.a);if(!(it.a>0))return;rememberFood(f);addFood({id:nid(),d:today(),n:f[0],k:c.k,p:c.p,...c.nut,fk:f[0],u:c.u,a:it.a});n++;kc+=c.k}else if(it.m){const k2=Math.round(it.m.k*it.q);addFood({id:nid(),d:today(),n:(it.q!==1?fmtQ(it.q)+' × ':'')+it.m.n+(it.m.src==='f'?' ('+it.m.por+')':''),k:k2,p:Math.round(it.m.p*it.q*10)/10,...scaleNut(it.m.nut||{},it.q)});n++;kc+=k2}else if(+it.k>0){addFood({id:nid(),d:today(),n:it.said,k:Math.round(+it.k),p:0});n++;kc+=+it.k}});
   if(!n){toast('Nothing selected');return}save();qaClose();render();U(n+' item'+(n===1?'':'s')+' logged · '+Math.round(kc)+' kcal');return}
  if(k==='walkm'){const m=+b.dataset.m,U=snap(),d=today(),e2=st.walks.find(w=>w.d===d);e2?e2.m+=m:st.walks.push({d,m});save();qaRender();render();U('+'+m+' min walk logged');return}
  if(k==='wat'){const U=snap();waterAdd(+b.dataset.n);if(+b.dataset.n>0){playOnce('anim-water',150);sfx('sfx-water',.6)}save();qaRender();render();U(waterOn()+' glass'+(waterOn()===1?'':'es')+' today')}});
 q.addEventListener('change',e=>{const t=e.target;if(t.dataset.qi!=null&&qaFood){qaFood.items[+t.dataset.qi].on=t.checked}if((t.dataset.qa!=null||t.dataset.qu!=null)&&qaFood){const i=+(t.dataset.qa??t.dataset.qu),it=qaFood.items[i];if(t.dataset.qa!=null)it.a=Math.max(0,num(t.value)||0);else it.u=t.value;it.on=true;const c=unitCalc(FOODS[it.m.i],it.u,it.a),el=$('#qabox [data-qcalc="'+i+'"]');if(el)el.textContent=c.k+' kcal · '+c.p+' g protein';const cb=$('#qabox [data-qi="'+i+'"]');if(cb)cb.checked=true}if(t.dataset.qk!=null&&qaFood){const it=qaFood.items[+t.dataset.qk];it.k=+t.value;if(it.k>0)it.on=true;qaRender()}});
 q.addEventListener('input',e=>{const t=e.target;if(t.dataset.qa!=null&&qaFood){const i=+t.dataset.qa,it=qaFood.items[i];it.a=Math.max(0,num(t.value)||0);const c=unitCalc(FOODS[it.m.i],it.u,it.a),el=$('#qabox [data-qcalc="'+i+'"]');if(el)el.textContent=c.k+' kcal · '+c.p+' g protein'}});
 q.addEventListener('submit',e=>{e.preventDefault();const f=e.target.dataset.qf,U=snap();
  if(f==='weight'){const w=num($('#qaw').value);if(!(w>0)){toast('Enter your weight');return}st.weights=st.weights.filter(x=>x.d!==today());st.weights.push({d:today(),w});save();qaClose();render();U('Weight saved')}
  if(f==='food'){const n=($('#qafn').value||'').trim(),k=Math.round(num($('#qafk').value)||0);if(!n){toast('What did you eat?');return}addFood({id:nid(),d:today(),n,k,p:num($('#qafp').value)||0});save();qaClose();render();U(n+' logged')}
  if(f==='voicetxt'){const t=($('#qavt').value||'').trim();if(!t)return;loadBigFoods().then(()=>{qaFood={txt:t,items:parseSpokenFood(t)};qaRender()})}
  if(f==='grat'){const t=[0,1,2].map(i=>($('#qg'+i).value||'').trim());if(!t.some(Boolean))return;const G=grat(),e2=G.find(g=>g.d===today());e2?e2.t=t:G.push({id:nid(),d:today(),t});save();qaClose();render();U('Gratitude saved 🙏')}
  if(f==='note'){const t=($('#qan').value||'').trim();if(!t)return;journal().push({id:nid(),d:today(),t:Date.now(),x:t.slice(0,4000)});save();qaClose();render();U('Note saved')}})}
function moodSet(k,v){const M=moods();let m=M.find(x=>x.d===today());if(!m){m={d:today()};M.push(m)}m[k]=m[k]===v?undefined:v;if(!m.m&&!m.e)st.moods=M.filter(x=>x!==m);save()}

/* ---------- wiring ---------- */
V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='homeedit'){ev.preventDefault();homeEdit=true;if(tab!=='home')go('home');else render();scrollTo(0,0);return}
 if(a==='homedone'){homeEdit=false;render();return}
 if(a==='hmove'){const O=homeOrder(),i=O.indexOf(b.dataset.k),j=i+(+b.dataset.d);if(j<0||j>=O.length)return;[O[i],O[j]]=[O[j],O[i]];st.settings.homeOrder=O;save();render();return}
 if(a==='ringgo'){const t=b.dataset.to;if(t.startsWith('qa:'))return qaOpen(t.slice(3));if(t==='mind'){mindMode=grat().some(g=>g.d===today())?'med':'grat'}go(t);scrollTo(0,0);return}
 if(a==='moodset'){moodSet(b.dataset.k,+b.dataset.v);render();return}
 if(a==='wadd'){const U=snap();waterAdd(+b.dataset.n);if(+b.dataset.n>0)playOnce('anim-water',150);save();render();U(waterOn()+' glass'+(waterOn()===1?'':'es')+' today');return}
 if(a==='gomind'){ev.preventDefault();mindMode=b.dataset.m||'med';go('mind');scrollTo(0,0);return}
 if(a==='jdel'){const U=snap();st.journal=journal().filter(j=>j.id!==b.dataset.id);save();render();U('Note deleted');return}
 if(a==='repm'){repMonth=b.dataset.d==='1'?nextMonth(repMonth):prevMonth(repMonth);render();return}
 if(a==='repopen'){st.settings.repSeen=prevMonth(today().slice(0,7));repMonth=st.settings.repSeen;save();return}
 if(a==='repshare'){const m=repMonth,L=repLines(m,monthStats(m)),t='Littlespring report · '+new Date(m+'-15T12:00').toLocaleDateString(undefined,{month:'long',year:'numeric'})+'\n'+L.map(([k,v])=>k+': '+v).join('\n');if(navigator.share)navigator.share({title:'Littlespring report',text:t}).catch(()=>{});else{const ok=()=>toast('Report copied. Paste it anywhere to share.'),no=()=>toast('Couldn’t copy. Take a screenshot of the report instead.');if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,no);else no()}return}
 if(a==='theme'){st.settings.theme=b.dataset.k;save();applyLook();render();return}
 if(a==='voicefood'){qaOpen('voice');setTimeout(()=>{const x=$('#qabox [data-q=listen]');x&&x.click()},80);return}
});
V0.addEventListener('change',ev=>{const t=ev.target;if(t.dataset&&t.dataset.hk){const H=homeHidden().filter(k=>k!==t.dataset.hk);if(!t.checked)H.push(t.dataset.hk);st.settings.homeHide=H;save();render()}
 if(t.id==='wgoal'){st.settings.waterGoal=+t.value;save();render()}if(t.id==='bigtx'){st.settings.bigText=t.checked;save();applyLook()}if(t.id==='micon'){st.settings.noMic=!t.checked;save()}if(t.id==='autobk'){st.settings.autoBk=t.checked;if(t.checked)st.settings.lastAutoBk=0;save();if(t.checked)autoBackup();render()}});
V0.addEventListener('toggle',ev=>{const t=ev.target;if(t.classList&&t.classList.contains('mesec'))meSecOpen[t.dataset.sec]=t.open},true);
V0.addEventListener('submit',ev=>{if(ev.target.id!=='jf')return;ev.preventDefault();const t=($('#jt').value||'').trim();if(!t)return;const U=snap();journal().push({id:nid(),d:today(),t:Date.now(),x:t.slice(0,4000)});save();render();U('Note saved')});
