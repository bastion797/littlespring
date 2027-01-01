/* Littlespring · Mind tab, Today rings, Home layout, quick add, mood, water, journal, monthly report, appearance, voice input, auto-backup */

/* ---------- Home layout ---------- */
const HOMEK=[['sprig','Sprig’s suggestions'],['quick','Quick log'],['rings','Today rings'],['noise','Food noise'],['next','Next workout'],['meals','Today’s meals'],['score','Health score'],['mood','Mood check-in'],['garden','Sprig’s garden'],['lesson','Dewey’s lesson'],['insights','Connections'],['treat','Treat meal'],['phase','Program phase'],['stats','Stat cards']];
const homeOrder=()=>{const o=Array.isArray(st.settings.homeOrder)?st.settings.homeOrder.filter(k=>HOMEK.some(h=>h[0]===k)):[];HOMEK.forEach(([k],i)=>{if(!o.includes(k)){const prev=i?HOMEK[i-1][0]:null,j=prev?o.indexOf(prev):-1;o.splice(j+1,0,k)}});return o};
const homeHidden=()=>Array.isArray(st.settings.homeHide)?st.settings.homeHide:['score','mood'];
// cards folded under “More” at the bottom of Home, so the top stays short (Customize Home changes it).
// Today’s meals only fold while nothing is planned for today.
const HFOLD=['garden','lesson','insights','treat','phase','score','stats'];
const homeFold=()=>Array.isArray(st.settings.homeFold)?st.settings.homeFold:HFOLD.concat(MEALS.some(([s])=>{const x=(st.mealPlan[today()]||{})[s];return x&&recipeById(x.r)})?[]:['meals']);
// Quick log on Home: one tap to add today's numbers. Each tile shows today's value once it's in.
function quickLogHTML(){const d=today(),on=(...k)=>k.some(x=>{try{return intOn(x)}catch(e){return true}}),w=st.weights.find(x=>x.d===d),m=moodOn(),s=st.sleep.find(x=>x.d===d),wk=st.walks.filter(x=>x.d===d).reduce((a,x)=>a+(+x.m||0),0);
 const T=[['weight','⚖️','Weight',w&&w.w+' '+st.settings.unit,on('weight')],['mood','🙂','Mood',m&&MOODE[m.m-1],on('mind')],['sleep','😴','Sleep',s&&(+s.h).toFixed(1)+' h',on('sleep')],['food','🍽️','Food','',on('food')],
  ['walk','🚶','Walk',wk&&wk+' min',on('move')],['qlmove','🏋️','Workout','',on('move')],['vitals','❤️','Vitals','',on('care')],['pain','🩹','Pain','',on('care','move')]].filter(x=>x[4]);
 return T.length?`<div class="card qlhome"><b>Quick log</b><div class="qagrid">${T.map(([k,i,l,v])=>`<button data-act="qlh" data-k="${k}"><span class="qli" aria-hidden="true">${i}</span><span>${l}</span><span class="lab">${v?esc(v):k==='sleep'||k==='vitals'||k==='pain'?'Open':'Log'}</span></button>`).join('')}</div></div>`:''}
function quickLogGo(k){const to=sel=>{scrollTo(0,0);setTimeout(()=>{const e=sel.map(s=>document.querySelector(s)).find(Boolean);if(e)e.scrollIntoView({block:'start'})},80)};
 // Sleep lands on night tracking and the smart alarm where the phone can do it, and on the sleep log everywhere else
 if(k==='sleep'){bodyMode='sleep';go('body');to(typeof nightOK==='function'&&nightOK()?['#nightcard','#sf']:['#sf']);return}
 if(k==='vitals'){hubMode='vitals';go('hub');scrollTo(0,0);return}if(k==='pain'){bodyMode='back';go('body');scrollTo(0,0);return}qaOpen(k)}
const homeWhere=k=>homeHidden().includes(k)?'hide':k!=='sprig'&&homeFold().includes(k)?'more':'top';
function homeMoreHTML(SEC){const h=homeOrder().filter(k=>homeWhere(k)==='more'&&SEC[k]).map(k=>`<div class="hsec" data-hk="${k}">${SEC[k]}</div>`).join('');
 return h?`<details class="homemore" id="homemore"><summary><b>More</b><span class="lab">Garden, lessons, weight, walking</span></summary><div class="hmbody">${h}</div></details>`:''}
let homeEdit=false;
function homeEditHTML(){const O=homeOrder();return `<div class="card" style="border:2px solid var(--acc)"><div class="ex-top"><h3>Customize Home</h3><button class="pri" data-act="homedone">Done</button></div><p class="lab" style="margin:2px 0 8px">Choose what stays at the top of Home, what goes under More, and the order.</p>
 ${O.map((k,i)=>`<div class="row" style="justify-content:space-between;flex-wrap:nowrap;border-top:1px solid var(--line);padding:6px 0"><label class="row" style="gap:8px;flex:1;min-width:0;flex-wrap:nowrap"><span style="flex:1;min-width:0">${esc(HOMEK.find(h=>h[0]===k)[1])}</span><select data-hk="${k}" style="width:112px;flex:none;padding:4px 6px;font-size:14px">${[['top','At the top'],...(k==='sprig'?[]:[['more','Under More']]),['hide','Hidden']].map(([v,l])=>`<option value="${v}" ${homeWhere(k)===v?'selected':''}>${l}</option>`).join('')}</select></label><button class="ghost" data-act="hmove" data-k="${k}" data-d="-1" ${i?'':'disabled'} aria-label="Move up">↑</button><button class="ghost" data-act="hmove" data-k="${k}" data-d="1" ${i<O.length-1?'':'disabled'} aria-label="Move down">↓</button></div>`).join('')}</div>`}

/* ---------- water ---------- */
const waterGoal=()=>+st.settings.waterGoal||8;
const waterOn=d=>(st.water||(st.water={}))[d||today()]||0;
function waterAdd(n,d){d=d||today();const W=st.water||(st.water={});W[d]=Math.max(0,(W[d]||0)+n);if(!W[d])delete W[d]}
function waterHTML(){const d=(typeof foodDay!=='undefined'&&foodDay&&tab==='food')?foodDay:today(),n=waterOn(d),g=waterGoal(),past=d!==today();return `<div class="card"><div class="ex-top"><h3>💧 Water${past?' · '+esc(new Date(d+'T12:00').toLocaleDateString(appLang(),{weekday:'short',month:'short',day:'numeric'})):''}</h3><span class="lab">${n} of ${g} glasses${n>=g?' ✓':''}</span></div>
 <div class="row" style="gap:4px;margin:8px 0;flex-wrap:wrap">${[...Array(Math.max(g,n))].map((_,i)=>`<span style="font-size:22px;opacity:${i<n?1:.25}" aria-hidden="true">🥛</span>`).join('')}</div>
 <div class="row" style="gap:6px"><button class="pri" data-act="wadd" data-n="1" data-d="${d}">+1 glass</button><button class="ghost" data-act="wadd" data-n="-1" data-d="${d}" ${n?'':'disabled'}>−1</button><select id="wgoal" aria-label="Daily water goal" style="width:auto;margin-left:auto">${[6,8,10,12].map(x=>`<option value="${x}" ${x===g?'selected':''}>Goal ${x}</option>`).join('')}</select></div></div>`}

/* ---------- Today rings ---------- */
function ringSvg(p,c){p=Math.max(0,Math.min(1,p||0));const r=26,C=2*Math.PI*r;return `<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><circle cx="32" cy="32" r="${r}" fill="none" stroke="var(--line)" stroke-width="7"/><circle cx="32" cy="32" r="${r}" fill="none" stroke="${c}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${(C*p).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90 32 32)"/></svg>`}
const medToday=()=>medLog().filter(x=>x.d===today()).reduce((a,x)=>a+x.m,0);
function ringsHTML(){const d=today(),F=st.food.filter(f=>f.d===d),kc=Math.round(F.reduce((a,f)=>a+(+f.k||0),0)),pr=Math.round(F.reduce((a,f)=>a+(+f.p||0),0)),kt=(+st.settings.kcalT||0)+(st.settings.kcalT?dayBonus(d):0),pt=+st.settings.protT||0;
 const n=weekCount(wkStart(d)),tgt=st.settings.target||1,wk=st.walks.filter(w=>w.d===d).reduce((a,w)=>a+w.m,0),wg=+st.settings.walkGoal||30,F2=fastSt(),fe=F2.start!=null?Date.now()-F2.start:0,mm=medToday(),gd=grat().some(g=>g.d===d);
 const R=[{l:'Calories',v:kt?kc+'/'+kt:kc,p:kt?kc/kt:0,c:kt&&kc>kt?'var(--warn)':'var(--ok)',to:'food'},{l:'Protein',v:pt?pr+'/'+pt+' g':pr+' g',p:pt?pr/pt:0,c:'#8b5cf6',to:'food'},
  {l:'Workouts',v:n+'/'+tgt+' wk',p:n/tgt,c:'var(--acc)',to:'workout'},(Object.keys((st.hub||{}).steps||{}).length?{l:'Steps',v:stepsOn(d).toLocaleString(),p:stepsOn(d)/stepGoal(),c:'#10b981',to:'hub'}:{l:'Walking',v:wk+'/'+wg+' min',p:wk/wg,c:'#10b981',to:'qa:walk'}),
  {l:'Water',v:waterOn()+'/'+waterGoal(),p:waterOn()/waterGoal(),c:'#0ea5e9',to:'qa:water'},
  F2.start!=null?{l:'Fasting',v:fmtDur(fe),p:fe/(fastGoal()*36e5),c:'#f59e0b',to:'food'}:{l:'Mind',v:mm+' min'+(gd?' · 🙏':''),p:Math.min(1,mm/10)*(gd?1:.8)+(gd&&!mm?.3:0),c:'#ec4899',to:'mind'}];
 return `<div class="card"><div class="ex-top"><b>Your goals</b><span class="lab">Tap a ring</span></div><div class="rings">${R.map(x=>`<button class="ringb" data-act="ringgo" data-to="${x.to}" aria-label="${esc(x.l)}: ${esc(x.v)}"><span class="ringw">${ringSvg(x.p,x.c)}<span class="ringp">${Math.round(Math.min(1,x.p||0)*100)}%</span></span><b>${esc(x.l)}</b><span class="lab">${esc(x.v)}</span></button>`).join('')}</div></div>`}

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
  <p style="margin:8px 0 0">${top?esc(`Biggest link so far: your mood averages ${Math.max(top.a,top.b).toFixed(1)} on days with ${top.a>top.b?top.yes:top.no}, vs ${Math.min(top.a,top.b).toFixed(1)} otherwise.`):'No strong links yet.'}</p>`:'<p class="mut">Needs at least 3 check-ins on each side of a comparison. Keep logging and this fills in.</p>'}<p class="lab" style="margin:8px 0 0">Patterns, not proof.</p></div>`;
 try{const R=M.slice(-7).reverse();if(R.length)$('#bodyc').querySelector('.card:nth-child(2)').insertAdjacentHTML('afterend',`<div class="card" id="moodrecent"><h3>Recent check-ins</h3>${R.map(m=>`<div style="padding:6px 0;border-top:1px solid var(--line,rgba(0,0,0,.08))"><div class="ex-top"><b>${m.d===today()?'Today':fmtD(m.d)}</b><span style="font-size:20px">${m.m?MOODE[m.m-1]:''}${m.e?' '+ENE[m.e-1]:''}${m.pe?' · '+ENE[m.pe-1]:''}</span></div>${(m.w||[]).length?`<span class="lab">${m.w.map(esc).join(', ')}</span>`:''}${m.x?`<p data-notr style="margin:4px 0 0;white-space:pre-wrap">${esc(m.x)}</p>`:''}</div>`).join('')}</div>`)}catch(e){console.error(e)}}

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
 if(X.days)L.push(['🍽️ Calories',`${Math.round(X.kcal).toLocaleString()} kcal a day on average · ${X.days} day${X.days===1?'':'s'} logged${X.under!=null?` · ${X.under} under your limit`:''}`]);
 L.push(['🏋️ Workouts',`${X.work} (${X.wmin} min)`]);if(X.walk)L.push(['🚶 Walking',`${X.walk} min`]);if(X.sleep!=null)L.push(['😴 Sleep',`avg ${X.sleep.toFixed(1)} h`]);if(X.pain!=null)L.push(['🩹 Pain',`avg ${X.pain.toFixed(1)} / 10`]);
 if(X.med)L.push(['🧘 Meditation',`${X.med} min`]);if(X.grat)L.push(['🙏 Gratitude',`${X.grat} entr${X.grat===1?'y':'ies'}`]);if(X.mood!=null)L.push(['🙂 Mood',`avg ${X.mood.toFixed(1)} / 5`]);if(X.water!=null)L.push(['💧 Water',`avg ${X.water.toFixed(1)} glasses`]);
 if(X.receipts)L.push(['🛒 Groceries',`${money(X.spend)} from ${X.receipts} receipt${X.receipts===1?'':'s'}`]);if(X.treats)L.push(['🍕 Treat meals',String(X.treats)]);return L}
function vReport(){const cur=today().slice(0,7);if(!repMonth)repMonth=new Date().getDate()<=7?prevMonth(cur):cur;const m=repMonth,X=monthStats(m),P=monthStats(prevMonth(m)),L=repLines(m,X),name=new Date(m+'-15T12:00').toLocaleDateString(undefined,{month:'long',year:'numeric'});
 const cmp=(a,b,unit,good)=>a!=null&&b!=null&&b!==0?` <span class="lab">(${a-b>0?'+':''}${(a-b).toFixed(unit==='int'?0:1)} vs last month)</span>`:'';
 $('#view').innerHTML=`<div class="wrap"><h1>Monthly report</h1><div class="row" style="justify-content:space-between;margin:8px 0"><button data-act="repm" data-d="-1" aria-label="Previous month">‹</button><b>${esc(name)}</b><button data-act="repm" data-d="1" aria-label="Next month" ${m>=cur?'disabled':''}>›</button></div>
 <div class="card">${L.map(([k,v])=>`<div class="row reprow" style="justify-content:space-between;flex-wrap:wrap;gap:2px 10px;border-top:1px solid var(--line);padding:8px 0"><b style="white-space:nowrap;flex:none">${k}</b><span style="text-align:right;flex:1 1 11em;min-width:0">${esc(v)}</span></div>`).join('')}</div>
 <div class="card"><h3>Compared with last month</h3><p style="margin:6px 0 0">Workouts ${X.work}${cmp(X.work,P.work,'int')}<br>Walking ${X.walk} min${cmp(X.walk,P.walk,'int')}${X.sleep!=null?`<br>Sleep ${X.sleep.toFixed(1)} h${cmp(X.sleep,P.sleep)}`:''}${X.mood!=null?`<br>Mood ${X.mood.toFixed(1)}${cmp(X.mood,P.mood)}`:''}${X.pain!=null?`<br>Pain ${X.pain.toFixed(1)}${cmp(X.pain,P.pain)}`:''}</p></div>
 ${m===today().slice(0,7)?scoreHTML():''}${insightsHTML(8)}
 <button class="pri wide" data-act="repshare">Share this report</button><p class="lab" style="margin:8px 0 0">Shares as text. Your data stays on this phone.</p></div>`}
function prevMonth(m){const d=new Date(m+'-15T12:00');d.setMonth(d.getMonth()-1);return iso(d).slice(0,7)}
function nextMonth(m){const d=new Date(m+'-15T12:00');d.setMonth(d.getMonth()+1);return iso(d).slice(0,7)}
function reportNudge(){const d=new Date();if(d.getDate()>7)return '';const m=prevMonth(today().slice(0,7));if(st.settings.repSeen===m)return '';const X=monthStats(m);if(!X.work&&!X.days&&X.w1==null)return '';return `<a class="card setup" href="#report" data-act="repopen"><b>📊 Your ${new Date(m+'-15T12:00').toLocaleDateString(undefined,{month:'long'})} report is ready</b><span class="lab">Weight, calories, workouts, sleep, mood and spending in one page.</span><span class="go">›</span></a>`}

/* ---------- appearance ---------- */
function applyLook(){const r=document.documentElement,t=st.settings.theme||'auto';if(t==='auto')delete r.dataset.theme;else r.dataset.theme=t;{const b=+st.settings.bigText||0;r.classList.toggle('bigtext',b===1);r.classList.toggle('bigtext2',b>=2);r.classList.toggle('hicon',!!st.settings.hiCon);r.classList.toggle('lessmo',!!st.settings.lessMo)}const mc=document.querySelector('meta[name=theme-color]');if(mc)mc.content='#C2401C'}
function lookHTML(){const t=st.settings.theme||'auto';return `<div class="card"><div class="lab">Theme</div><div class="seg" style="margin-top:6px">${[['auto','Match phone'],['light','Light'],['dark','Dark']].map(([k,l])=>`<button data-act="theme" data-k="${k}" aria-pressed="${t===k}">${l}</button>`).join('')}</div>
 <div class="lab" style="margin-top:12px">Text size</div><div class="seg" style="margin-top:6px" role="group" aria-label="Text size">${[[0,'Normal'],[1,'Large'],[2,'Largest']].map(([k,l])=>`<button data-act="txsize" data-k="${k}" aria-pressed="${(+st.settings.bigText||0)===k}">${l}</button>`).join('')}</div>
 <div class="row" style="justify-content:space-between;gap:10px;margin-top:12px"><label class="lab" for="wkstart" style="margin:0">Week starts on <span style="display:block;font-size:12px">For stats, the meal plan and your week story</span></label><select id="wkstart" style="width:auto">${['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].map((n,i)=>`<option value="${i}" ${i===WS()?'selected':''}>${n}</option>`).join('')}</select></div>
 <label class="row" style="gap:8px;margin-top:12px"><input type="checkbox" id="hicon" ${st.settings.hiCon?'checked':''} style="width:22px;min-height:22px"><span>High contrast (stronger text and outlines)</span></label>
 <label class="row" style="gap:8px;margin-top:8px"><input type="checkbox" id="buzzon" ${st.settings.noBuzz?'':'checked'} style="width:22px;min-height:22px"><span>Small vibrations when you finish a set, check a habit or reach a goal</span></label>
 ${typeof cheerSetHTML==='function'?cheerSetHTML():''}
 <label class="row" style="gap:8px;margin-top:8px"><input type="checkbox" id="lessmo" ${st.settings.lessMo?'checked':''} style="width:22px;min-height:22px"><span>Less motion (calmer animations)</span></label>
 <div class="lab" style="margin-top:14px">Voice</div><p class="lab" style="margin:2px 0 6px">${typeof NATIVE!=='undefined'&&NATIVE?'Voice turns into text right on your phone when it can, so nothing you say leaves it. Littlespring never records or saves audio, only the foods you add.':'Littlespring never records or saves audio, only the foods you add. Online voice in a browser is processed by the browser maker (Google for Chrome).'}</p>
 ${typeof NATIVE!=='undefined'&&NATIVE?`<p class="lab" id="vstat" style="margin:0 0 6px">${vStat()}</p>`:typeof IOS!=='undefined'&&IOS?'':(wvCheck(),`<p class="lab" id="wvstat" style="margin:0 0 6px">${wvStatHTML()}</p>`)}<label class="row" style="gap:8px;flex-wrap:nowrap"><input type="checkbox" id="vcloud" ${st.settings.voiceCloud?'checked':''} style="width:22px;min-height:22px"><span>If private voice isn’t available, use Google’s online voice (your audio goes to Google)</span></label>
 <label class="row" style="gap:8px;margin-top:8px"><input type="checkbox" id="micon" ${st.settings.noMic?'':'checked'} style="width:22px;min-height:22px"><span>Show a 🎤 button for voice typing</span></label>
 <button class="ghost" data-act="homeedit" style="margin-top:8px">Customize Home cards</button></div>`}

/* ---------- auto-backup ---------- */
function autoBackup(){if(typeof bk2Auto==='function')return bk2Auto();const S=st.settings;if(!S.autoBk)return;const last=S.lastAutoBk||0;if(Date.now()-last<7*864e5)return;if(!(sessions().length||st.weights.length||st.food.length))return;
 try{const blob=new Blob([JSON.stringify(st,null,1)],{type:'application/json'}),u=URL.createObjectURL(blob),l=document.createElement('a');l.href=u;l.download='littlespring-backup-'+today()+'.json';document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),4000);S.lastAutoBk=Date.now();S.lastBackup=Date.now();save();setTimeout(()=>toast('Weekly backup saved to your Downloads'),800)}catch(e){}}

/* ---------- voice ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const MICI='<img class="mici" src="img/emo/mic.webp" alt="" aria-hidden="true">';
const LISTENI='<span class="lsn" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
// On the Android app, use Android's own speech dialog: the in-app browser can't reach the microphone.
let VINFO=null;
function vStat(){if(VINFO===null){VINFO=false;nat('LSExtras','speechInfo').then(r=>{VINFO=r||{};const e=document.getElementById('vstat');if(e)e.innerHTML=vStat()}).catch(()=>{VINFO={old:1};const e=document.getElementById('vstat');if(e)e.innerHTML=vStat()})}
 if(!VINFO)return'Checking voice on this phone…';if(VINFO.old)return'⚠️ This app version still uses Google’s online voice. Install the latest update (Me → Settings → About → Check for updates) for private voice.';
 return VINFO.onDevice?'🔒 Private voice is available on this phone'+(VINFO.mic?'.':'. It will ask for the microphone the first time.'):'Private voice isn’t available on this phone yet. Android needs an on-device speech model: Settings → General management → Language → Speech recognition → download “English (US)”, or turn on the switch below.'}
const VERR={1:'Voice timed out. Try again.',2:'Voice needs a connection right now.',3:'Couldn’t use the microphone.',5:'Voice input stopped.',6:'Didn’t hear anything. Try again.',7:'Didn’t catch that. Try again.',8:'Voice is busy. Try again in a moment.',9:'Allow the microphone to use voice.'};
// Newer Chrome on a computer can turn speech into text on the computer itself (SpeechRecognition with processLocally).
// Each language needs a one-time download, which a browser only allows right after a tap. webLocal is true once it's ready.
let webLocal=false;
const WV={lang:'',st:'',p:null,c:null};
const WV_PC=!/Android|iP(hone|ad|od)|Mobi/.test(navigator.userAgent)&&!(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const WV_API=!!(WV_PC&&SR&&typeof SR.available==='function'&&typeof SR.install==='function'&&'processLocally' in SR.prototype);
const WV_NO='Private voice doesn’t work in this browser. Use the newest Chrome on your computer, or type it instead.';
const wvLang=()=>(typeof speechLang==='function'&&speechLang())||navigator.language||'en-US';
// Some lesser-known browsers close the page when asked about this. Count each ask before it and clear it after, so after two crashes this browser version isn't asked again.
const wvTries=n=>{try{const k='ls_wvtry',u=navigator.userAgent;if(n===0){localStorage.removeItem(k);return 0}const x=JSON.parse(localStorage.getItem(k)||'null'),c=x&&x.u===u?x.n:0;if(n)localStorage.setItem(k,JSON.stringify({u,n:c+1}));return c}catch(e){return 0}};
// what the browser says about the app's language: available, downloadable, downloading or unavailable
function wvCheck(){return WV.c||(WV.c=wvAsk().finally(()=>{WV.c=null}))}
async function wvAsk(){const l=wvLang();let best='unavailable',lang=l;
 if(lvUse()){WV.st=await lvCheck();webLocal=WV.st==='available';wvShow();return WV.st}
 if(WV_API&&wvTries()<2){wvTries(1);for(const c of ({'es-419':['es-419','es-US','es-ES'],'zh-CN':['zh-CN','cmn-Hans-CN']})[l]||[l]){let r;try{r=await SR.available({langs:[c],processLocally:true})}catch(e){r='unavailable'}
  if(r==='available'){best=r;lang=c;break}if(best==='unavailable'&&r!=='unavailable'){best=r;lang=c}}
  wvTries(0)}
 WV.lang=lang;WV.st=best;webLocal=best==='available';wvShow();return best}
// Get the download. Call it straight from a tap.
function wvInstall(){if(WV.p){toast('Private voice is downloading. You can keep using the app.');return WV.p}const own=lvUse();toast(own?'Getting private voice ready. This is a one-time download of about 150 MB.':'Getting private voice ready. This is a one-time download and can take a minute.');
 WV.p=(own?lvGet():SR.install({langs:[WV.lang],processLocally:true})).catch(e=>e&&e.name==='NotAllowedError'?'tap':false).then(async r=>{WV.p=null;wvLive('');const s=await wvCheck();
  toast(r==='tap'?'Tap the 🎤 once more to set up private voice.':r&&s==='available'?'🔒 Private voice is ready. Tap the 🎤 and talk.':'Private voice couldn’t be downloaded. Check your connection and try again.')});
 wvShow();return WV.p}
function wvStat(){if(WV.p||WV.st==='downloading')return'Private voice is downloading. You can keep using the app.'+(LV.p?' '+LV.pct+'%':'');
 return({available:'🔒 Private voice is ready. Nothing you say leaves this device.',downloadable:'Private voice needs a one-time download. After that, nothing you say leaves this device.',unavailable:'Private voice isn’t available in this browser. On a computer, use the newest Chrome.'})[WV.st]||'Checking private voice…'}
function wvStatHTML(){return`<span>${wvStat()}</span>${WV.st==='downloadable'&&!WV.p?'<br><button type="button" data-wvset style="margin-top:6px">Set up private voice</button>':''}`}
function wvShow(){const e=document.getElementById('wvstat');if(e)e.innerHTML=wvStatHTML()}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-wvset]'))wvInstall()});
// Listen on this computer. Falls back to online voice only if that switch is on.
function wvListen(onText,onEnd){let rec=null,stopped=false,ended=false;const fin=g=>{if(ended)return;ended=true;onEnd&&onEnd(g)};
 (async()=>{const s=await wvCheck();if(stopped)return;if(s==='available'){rec=(lvUse()?lvListen:wvLocal)(onText,fin);return}
  if(s!=='unavailable')wvInstall();
  if(st.settings.voiceCloud===true&&SR){rec=srStart(onText,fin);return}
  if(s==='unavailable')toast(WV_PC?WV_NO:'Private voice isn’t available in this browser, so voice is off. Type it instead, or allow online voice in Me → Settings → Appearance and layout.');fin(false)})().catch(()=>fin(false));
 return{stop(){stopped=true;if(rec)rec.stop();else fin(false)}}}
function listen(onText,onEnd){if(typeof NATIVE!=='undefined'&&NATIVE){let done=false;const fin=g=>{if(done)return;done=true;onEnd&&onEnd(g)};
  nat('LSExtras','speech',{prompt:typeof t==='function'?t('Say what you ate'):'Say what you ate',lang:typeof speechLang==='function'?speechLang():'',strict:st.settings.voiceCloud!==true}).then(r=>{r=r||{};const t=(r.text||'').trim();
   if(r.blocked){toast(r.downloading?'Your phone is downloading its private speech model. Try again in a minute.':'Private voice isn’t available on this phone. Type it instead, or allow Google’s voice in Me → Settings → Appearance and layout.');fin(false);return}
   if(t){onText(t,(r.alts||[]).slice(1));if(r.onDevice&&!st.settings.voiceToldPrivate){st.settings.voiceToldPrivate=1;save();setTimeout(()=>toast('🔒 Voice stayed on your phone: nothing was sent anywhere'),1200)}}
   else toast(VERR[r.error]||'Didn’t catch that. Try again.');fin(!!t)})
  .catch(e=>{const m=String(e&&e.message||e);toast(/not implemented|unimplemented/i.test(m)?'Update the app to use voice (Me → Settings → About → Check for updates). For now, use the mic on your keyboard.':/mic-denied/.test(m)?'Allow the microphone to use voice. Nothing is recorded or saved.':'Voice input isn’t available on this phone. Type it instead.');fin(false)});
  return{stop(){nat('LSExtras','speechStop').catch(()=>{})}}}
 if(WV_API||lvUse())return wvListen(onText,onEnd);
 if(!SR){toast(WV_PC?WV_NO:'Voice input isn’t supported in this browser. Use the mic on your keyboard instead.');onEnd&&onEnd();return null}
 if(st.settings.voiceCloud!==true){toast(WV_PC?WV_NO:'Private voice isn’t available in this browser, so voice is off. Type it instead, or allow online voice in Me → Settings → Appearance and layout.');onEnd&&onEnd();return null}
 return srStart(onText,onEnd)}
// Private voice. It never uses the internet: the browser reports an error instead of sending the audio anywhere.
// In its one-phrase mode Chrome can close without ever handing over the words, so this keeps it open, shows the words as they come
// and decides itself when you're done: 2 quiet seconds after the last word, or a tap. WV.log keeps the last try for the debug report (event names only).
const wvWhy=sound=>sound?'Sound came through, but no words. Try again, a little closer to the mic.':'No sound came through. Check which microphone your browser is using, then try again.';
// a line under the mic button: your words so far, or how far the download is. Empty text takes it away.
function wvLive(x,b){let e=document.getElementById('wvlive');if(!x){if(e)e.remove();return}b=b||(document.querySelector('#qabox .on .lsn')||{closest(){}}).closest('button');if(!b)return;
 if(!e||e.previousElementSibling!==b){if(e)e.remove();e=document.createElement('p');e.id='wvlive';e.className='lab';e.dataset.notr='';e.setAttribute('aria-live','polite');e.style.margin='8px 0 0';b.insertAdjacentElement('afterend',e)}e.textContent=x}
const WV_QUIET=2000,WV_NONE=12000;
function wvLocal(onText,onEnd){const r=new SR(),t0=Date.now(),L=WV.log=[];r.lang=WV.lang;r.processLocally=true;r.interimResults=true;r.continuous=true;r.maxAlternatives=1;
 let heard='',sound=false,done=false,closing=false,quiet=0,none=0;const log=x=>{if(L.length<30)L.push(x+'@'+((Date.now()-t0)/1000).toFixed(1))};
 const finish=msg=>{if(done)return;done=true;[quiet,none,max].forEach(clearTimeout);log(heard?'done':'nothing');wvLive('');try{r.abort()}catch(x){}
  if(heard)onText(heard);else if(msg)toast(msg);onEnd&&onEnd(!!heard)};
 const why=()=>wvWhy(sound);
 // ask for the last words, then give them a moment to arrive
 const close=msg=>{if(done||closing)return;closing=true;log('stop');clearTimeout(quiet);clearTimeout(none);quiet=setTimeout(()=>finish(msg),1500);try{r.stop()}catch(e){}};
 const max=setTimeout(()=>close(why()),60000);
 r.onaudiostart=()=>{log('mic');clearTimeout(none);none=setTimeout(()=>close(why()),WV_NONE)};
 r.onsoundstart=r.onspeechstart=()=>{if(!sound)log('sound');sound=true};
 r.onresult=e=>{if(done)return;const x=Array.from(e.results).map(y=>y[0]?y[0].transcript.trim():'').filter(Boolean).join(' ');log(e.results.length&&e.results[e.results.length-1].isFinal?'final':'words');if(!x)return;sound=true;clearTimeout(none);if(x!==heard){heard=x;wvLive('“'+x+'”');if(!closing){clearTimeout(quiet);quiet=setTimeout(()=>close(),WV_QUIET)}}};
 r.onerror=e=>{log('error:'+e.error);if(done)return;finish(e.error==='not-allowed'?'Allow microphone access to use voice input':e.error==='audio-capture'?'Couldn’t use the microphone.':e.error==='no-speech'?why():'Voice input stopped')};
 r.onend=()=>{log('end');finish(why())};
 try{r.start()}catch(e){finish('Voice input stopped')}
 return{stop(){if(!heard&&!sound)return finish('');close(why())}}}
function srStart(onText,onEnd){const r=new SR();r.lang=wvLang();r.interimResults=false;r.maxAlternatives=1;r.continuous=false;let got=false;
 r.onresult=e=>{got=true;onText(Array.from(e.results).map(x=>x[0].transcript).join(' ').trim())};r.onerror=e=>{toast(e.error==='not-allowed'?'Allow microphone access to use voice input':e.error==='no-speech'?'Didn’t catch that. Try again.':e.error==='audio-capture'?'Couldn’t use the microphone.':'Voice input stopped')};let ended=false,wd=0;const end=()=>{if(ended)return;ended=true;clearTimeout(wd);onEnd&&onEnd(got)};
 wd=setTimeout(()=>{try{r.abort()}catch(e){}end()},15000);r.onend=end;try{r.start()}catch(e){end()}return r}
let micEl=null,micTarget=null,micRec=null;
function micSetup(){micEl=document.createElement('button');micEl.id='micfab';micEl.type='button';micEl.innerHTML=MICI;micEl.setAttribute('aria-label','Voice typing');micEl.hidden=true;document.body.appendChild(micEl);
 micEl.addEventListener('pointerdown',e=>e.preventDefault());
 micEl.addEventListener('click',()=>{const t=micTarget;if(!t)return;if(micRec){micRec.stop();return}micEl.classList.add('on');micEl.innerHTML=LISTENI;micEl.setAttribute('aria-label','Listening. Tap to stop');
  micRec=listen(txt=>{if(!txt)return;const v=t.value,sep=v&&!/\s$/.test(v)?' ':'';const cap=!v||/[.!?]\s*$/.test(v)?txt.charAt(0).toUpperCase()+txt.slice(1):txt;t.value=v+sep+cap;t.dispatchEvent(new Event('input',{bubbles:true}));t.dispatchEvent(new Event('change',{bubbles:true}));t.focus()},()=>{micRec=null;micEl.classList.remove('on');micEl.innerHTML=MICI;micEl.setAttribute('aria-label','Voice typing')})});
 document.addEventListener('focusin',e=>{const t=e.target;if(st.settings.noMic||(!SR&&!lvUse()&&!(typeof NATIVE!=='undefined'&&NATIVE)))return;if(t.matches('textarea,input:not([type]),input[type=text],input[type=search]')&&!/numeric|decimal/.test(t.getAttribute('inputmode')||'')&&!t.closest('#modal,#uxsearch,#fbsheet')){micTarget=t;micEl.hidden=false}});
 document.addEventListener('focusout',()=>{setTimeout(()=>{const a=document.activeElement;if(a!==micTarget&&!micRec){micEl.hidden=true;micTarget=null}},150)})}
/* whenever you type, keep the box you're typing in visible above the on-screen keyboard (pages, sheets and pop-ups) */
{const vv=window.visualViewport,typing=el=>el&&el.matches&&el.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]):not([type=submit]):not([type=file]),textarea,select,[contenteditable=true]');
 const show=el=>{if(!typing(el))return;const r=el.getBoundingClientRect(),H=(vv?vv.height:innerHeight)-kbCover,top=vv?vv.offsetTop:0,nav=document.querySelector('nav.tabs'),navH=nav&&getComputedStyle(nav).display!=='none'&&!document.body.classList.contains('kb')?nav.offsetHeight:0;
  if(r.top<top+70||r.bottom>top+H-navH-16){el.scrollIntoView({block:'center',behavior:'auto'});if(kbCover){const r2=el.getBoundingClientRect(),want=top+(H-navH)/2,dy=r2.top+r2.height/2-want;let p=el.parentElement;while(p&&p!==document.body){const cs=getComputedStyle(p);if(/(auto|scroll)/.test(cs.overflowY)&&p.scrollHeight>p.clientHeight){p.scrollTop+=dy;return}p=p.parentElement}scrollBy(0,dy)}}};
 let kbCover=0;
 const set=()=>{const h=(vv?vv.height:innerHeight)-kbCover;document.documentElement.style.setProperty('--vvh',h+'px');document.documentElement.style.setProperty('--kbc',kbCover+'px');setTimeout(()=>show(document.activeElement),80)};
 // Android app: the native side reports how much of the page the keyboard covers
 let kbOpen=false,kbGuess=false,kbGT=null;window.__kbLog=[];
 // the phone's report wins; if none comes when you tap a box in the Android app, assume a typical keyboard (about 43% of the screen)
 const kbGuessOn=()=>{if(!(typeof NATIVE!=='undefined'&&NATIVE)||kbOpen||!typing(document.activeElement))return;kbGuess=true;kbCover=Math.round(innerHeight*.43);__kbLog.push(new Date().toLocaleTimeString()+' guess '+kbCover);document.body.classList.add('kb');set()};
 const kbGuessOff=()=>{if(!kbGuess||typing(document.activeElement))return;kbGuess=false;kbCover=0;document.body.classList.remove('kb');set()};
 document.addEventListener('focusout',()=>setTimeout(kbGuessOff,300));
 window.lsKb=(px,open)=>{window.__kbNative=true;kbGuess=false;__kbLog.push(new Date().toLocaleTimeString()+' phone '+px+' '+(open?'open':'closed'));if(__kbLog.length>8)__kbLog.shift();kbCover=Math.max(0,+px||0);kbOpen=!!open;document.body.classList.toggle('kb',kbOpen&&typing(document.activeElement));set();setTimeout(()=>show(document.activeElement),250)};
 if(vv){vv.addEventListener('resize',set)}addEventListener('resize',set);set();
 document.addEventListener('focusin',e=>{const t=e.target;if(kbOpen&&typing(t))document.body.classList.add('kb');clearTimeout(kbGT);if(!kbOpen&&typing(t))kbGT=setTimeout(kbGuessOn,700);setTimeout(()=>show(t),120);setTimeout(()=>show(t),450)})}
/* voice food logging */
const NUMW={a:1,an:1,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,half:.5,couple:2,few:3,dozen:12};
const STOPW=new Set(['of','the','some','and','with','had','ate','for','my','i','a','an','cup','cups','piece','pieces','slice','slices','bowl','plate','glass','serving','servings','large','small','medium','big','little','bit','breakfast','lunch','dinner','snack','today','just']);
// words for how food was cooked: never a food on their own (“grilled salmon” isn't “grilled” and “salmon”)
const COOKW=new Set(['grilled','fried','baked','roasted','steamed','boiled','broiled','sauteed','cooked','raw','fresh','smoked','toasted','air']);
function foodCands(){const C=[];FOODS.forEach((f,i)=>foodHidden(f[0])||C.push({n:f[0],por:f[1],k:f[2],p:f[3],src:'f',i}));TAKEOUT.forEach((t,i)=>C.push({n:t[0],por:'1 order',k:t[1],p:t[2],src:'t',i,nut:nutObj(FN[t[0]],1)}));
 const seen=new Set();st.food.slice().reverse().forEach(f=>{const k=String(f.n).toLowerCase();if(seen.has(k)||!f.k)return;seen.add(k);C.push({n:f.n,por:'as before',k:+f.k,p:+f.p||0,src:'h',nut:pickNut(f)})});allRecipes().forEach(r=>C.push({n:r.name,por:'1 serving',k:r.k,p:r.p,src:'r',nut:recipeNut(r,1)}));return C}
// FLSTEM: extra plural rules for the app's language (set by foodlang.js)
let FLSTEM=null,FLSOLO=null,FLMIN=4;const stem=w=>(FLSTEM?FLSTEM(w):w).replace(/(ies)$/,'y').replace(/(oes|ches|shes)$/,m=>m.slice(0,-2)).replace(/s$/,'');
const UNITG={oz:28.35,ounce:28.35,ounces:28.35,g:1,gram:1,grams:1,lb:453.6,lbs:453.6,pound:453.6,pounds:453.6,kg:1000};
const UNITT={cup:48,cups:48,tbsp:3,tablespoon:3,tablespoons:3,tsp:1,teaspoon:1,teaspoons:1};
function porGrams(por){por=String(por);let m=por.match(/\((\d+(?:\.\d+)?)\s*g\)/);if(m)return+m[1];m=por.match(/^(\d+(?:\.\d+)?)\s*(oz|g|lb)\b/);return m?+m[1]*{oz:28.35,g:1,lb:453.6}[m[2]]:0}
function porTsp(por){const m=String(por).match(/^(\d+\/\d+|\d+(?:\.\d+)?)\s*(cups?|tbsp|tablespoons?|tsp|teaspoons?)\b/);if(!m)return 0;const a=m[1].includes('/')?m[1].split('/').reduce((x,y)=>x/y):+m[1];return a*UNITT[m[2]]}
// words that describe a food without naming it; they don't count against a match
const NEUW=new Set(['whole','cooked','raw','fresh','plain','regular','prepared','frozen','mixture','homemade','style','unenriched','enriched','boneless','skinless','without','salt','added','ns','nfs','as','to','in','or','type']);
const NUMRX='(?:\\d+(?:\\.\\d+)?|a|an|one|two|three|four|five|six|seven|eight|nine|ten|half|couple|few|dozen)';
// Chinese and Japanese don't put spaces between words: each character counts as a word when matching
const CJKR='\\u3040-\\u30ff\\u3400-\\u9fff\\uf900-\\ufaff',cjkS=s=>String(s).replace(new RegExp('(['+CJKR+'])','g'),' $1 '),TOKX=new RegExp("[^a-z0-9'"+CJKR+"]+");
function spokenWords(ch){return cjkS(ch).split(TOKX).filter(w=>w&&!STOPW.has(w)).map(stem)}
// split a food name into words once and remember it (main words, words in brackets)
let FTOK=new Map();function foodTok(low){let T=FTOK.get(low);if(T)return T;const main=cjkS(low.replace(/\(.*?\)/g,' ')).split(TOKX).filter(Boolean).map(stem),par=cjkS((low.match(/\((.*?)\)/g)||[]).join(' ')).split(TOKX).filter(Boolean).map(stem),N=main.filter(w=>!NEUW.has(w));
 T={N,par,ALL:N.concat(par),raw:/\braw\b/.test(low)?'raw':/\bcrud[oa]s?\b/.test(low)?'crudo':''};FTOK.set(low,T);return T}
// what most people mean when they say just one word
const VDEF={rice:'White rice (cooked)',chicken:'Chicken breast',egg:'Egg',eggs:'Egg',toast:'Bread, wheat, toasted',bread:'Whole-grain bread',oatmeal:'Instant oatmeal packet',oats:'Rolled oats (dry)',milk:'2% milk',coffee:'Coffee (black)',pasta:'Pasta (cooked)',steak:'Sirloin steak',fries:'French fries',burger:'Cheeseburger',pizza:'Pizza (cheese)',salmon:'Salmon',potato:'Potato',apple:'Apple',banana:'Banana','scrambled eggs':'Egg, whole, cooked, scrambled','scrambled egg':'Egg, whole, cooked, scrambled'};
function rankFoods(ch,C){const W=spokenWords(ch);if(!W.length)return[];const R=[],said=new Set(W),key=ch.trim().split(/\s+/).filter(w=>!STOPW.has(w)).join(' '),pref=(VDEF[key]||'').toLowerCase();
 const m=(w,n)=>n===w||(w.length>=FLMIN&&n.startsWith(w))||(n.length>=FLMIN&&w.startsWith(n));
 // score one way of naming the food (English, or the app's language)
 const one=(c,low)=>{const T=foodTok(low),N=T.N,par=T.par;if(!N.length)return -1;const ALL=T.ALL;
  const hit=W.filter(w=>ALL.some(n=>m(w,n))).length;if(!hit)return -1;const hitN=N.filter(n=>W.some(w=>m(w,n))).length;
  const exact=W.filter(w=>ALL.includes(w)).length;
  let sc=hit/W.length*.65+hitN/N.length*.3+exact/W.length*.08+(N[0]===W[0]?.03:0)+(c.src==='h'?.05:0)+(c.src==='f'&&c.i<NFOOD0?.03:0)-(c.src==='r'&&hitN<N.length?.06:0);
  par.forEach(w=>{if(!said.has(w)&&!NEUW.has(w)&&!/^\d/.test(w))sc-=.04});
  if(T.raw&&!said.has('raw')&&!said.has(T.raw))sc-=.12;
  return sc};
 C.forEach(c=>{const low=c.n.toLowerCase(),alt=typeof foodAlt==='function'?foodAlt(c.n):'';let sc=one(c,low);if(alt){const s2=one(c,alt);if(s2>sc)sc=s2}if(sc<0)return;
  // the usual food for a word said on its own; Chinese and Japanese match character by character, so it needs a bigger nudge there
  if(pref&&low===pref)sc+=new RegExp('['+CJKR+']').test(ch)?.5:.25;
  R.push({...c,sc})});
 R.sort((x,y)=>y.sc-x.sc);const seen=new Set(),out=[];for(const r of R){const k=r.n.toLowerCase();if(seen.has(k))continue;seen.add(k);out.push(r);if(out.length>=7)break}return out}
function itemFrom(said,unit,q0,best,alts){const ok=!!best&&best.sc>=.5;let q=q0;
 if(ok&&unit){if(UNITG[unit]){const g=porGrams(best.por);if(g)q=Math.round(q*UNITG[unit]/g*100)/100}else if(UNITT[unit]){const t=porTsp(best.por);if(t)q=Math.round(q*UNITT[unit]/t*100)/100;else{const g=porGrams(best.por);const gt={cup:240,cups:240}[unit]||(UNITT[unit]*5);if(g&&!/^1 (medium|large|small|whole)/.test(best.por))q=Math.round(q*gt/g*100)/100}}}
 const it={said,q,q0,unit,m:ok?best:null,on:ok,alts:alts||[]};
 if(ok&&best.src==='f'&&FOODS[best.i]){const f=FOODS[best.i],{def}=unitsFor(f),c=spokenToUnit(f,unit,q0);it.u=c?c.u:def.u;it.a=c?c.a:Math.round(q*def.a*100)/100}
 return it}
function spokenChunk(ch,C){let q=1;const m=ch.match(/^(\d+(?:\.\d+)?|a|an|one|two|three|four|five|six|seven|eight|nine|ten|half|couple|few|dozen)\b(?:\s+of)?\s*/);if(m){q=isNaN(+m[1])?NUMW[m[1]]:+m[1];ch=ch.slice(m[0].length)}if(/^a half\b|^half a\b/.test(ch)){q=.5;ch=ch.replace(/^(a half|half a)\s*/,'')}
 let unit=null;{const um=ch.match(/^(oz|ounces?|g|grams?|lbs?|pounds?|kg|cups?|tbsp|tablespoons?|tsp|teaspoons?)\b\.?(?:\s+of)?\s*/);if(um){unit=um[1];ch=ch.slice(um[0].length)}else{const em=ch.match(/^(?:(small|medium|big|large)\s+)?(bowls?|plates?|handfuls?|slices?|scoops?|glass(?:es)?|mugs?|bites?|spoonfuls?|bottles?|cans?|shots?|palm(?:-size)?(?:\s+portions?)?|fist(?:-size)?(?:\s+portions?)?)\b(?:\s+of)?\s*/);if(em){let w=em[2].replace(/-size| portions?$/g,'');w=w==='glasses'?'glass':w==='glass'?w:w.replace(/s$/,'');const sz=em[1]==='big'?'large':em[1];unit=w==='bowl'?(sz||'medium')+' bowl':w==='palm'?'palm-size portion':w==='fist'?'fist-size portion':w;ch=ch.slice(em[0].length)}}}
 const q2=aliasQ(ch)||ch;const R=rankFoods(q2,C);return{ch,unit,q,R}}
function parseSpokenFood(txt){const C=foodCands();
 const parts=String(FLPREP?FLPREP(txt):txt).toLowerCase().replace(/[.?!]/g,'').split(new RegExp(',|\\band then\\b|\\bthen\\b|\\band\\b|\\bplus\\b|\\bwith\\b|\\balso\\b|\\bside of\\b|(?<!\\bhalf)\\s(?='+NUMRX+'\\s+(?!of\\b)[a-z])','g')).map(x=>x&&x.trim().replace(/^an?\s+(?=\d)/,'')).filter(Boolean);
 const out=[];
 parts.forEach(ch=>{let P=spokenChunk(ch,C);const best=P.R[0];
  // several foods said without "and" ("eggs toast coffee"): find the best way to cut it into foods
  const W=P.ch.split(/\s+/).filter(Boolean);if((!best||best.sc<.95)&&W.length>=2&&W.length<=8){const memo={};const sub=(i,j)=>{const k=i+','+j;if(!(k in memo))memo[k]=spokenChunk(W.slice(i,j).join(' '),C);return memo[k]};
   const dp=[{s:0,cuts:[]}];for(let j=1;j<=W.length;j++){let bj=null;for(let i=Math.max(0,j-4);i<j;i++){if(!dp[i])continue;if(W.slice(i,j).every(w=>COOKW.has(w)||STOPW.has(w)))continue;if(FLSOLO&&W.slice(i,j).every(w=>FLSOLO.has(stem(w))||STOPW.has(w)))continue;const X=sub(i,j),sc=X.R[0]?X.R[0].sc:0;if(sc<.8)continue;const v=dp[i].s+sc*(j-i)/W.length-.04;if(!bj||v>bj.s)bj={s:v,cuts:dp[i].cuts.concat([[i,j]])}}dp[j]=bj}
   const D=dp[W.length];if(D&&D.cuts.length>1&&D.s>(best?best.sc:0)-.04+(best&&best.sc>=.9?.06:0)){D.cuts.forEach(([i,j],n)=>{const X=sub(i,j);out.push(itemFrom((X.unit?X.unit+' ':'')+X.ch,X.unit,n===0?P.q*X.q:X.q,X.R[0],X.R))});return}}
  if(!spokenWords(P.ch).length)return;out.push(itemFrom((P.unit?P.unit+' ':'')+P.ch,P.unit,P.q,best,P.R))});
 return out}
// pick the version of what Android heard that turns into the most foods
function bestHeard(L){let best=null;(L||[]).filter(Boolean).slice(0,5).forEach(t=>{const items=parseSpokenFood(t),n=items.filter(i=>i.m).length,sc=items.reduce((a,i)=>a+(i.m?i.m.sc:0),0);if(!best||n>best.n||(n===best.n&&sc>best.sc))best={t,items,n,sc}});return best}

/* ---------- quick add sheet ---------- */
let qaMode=null,qaFood=null,qaRec=null;
// food goes on the day you're looking at in the food log (Eat page); anywhere else, today
const fLogDay=()=>(typeof foodDay!=='undefined'&&foodDay&&tab==='food')?foodDay:today();
const fLogDayNote=()=>fLogDay()===today()?'':`<p class="lab" style="margin:0 0 6px">📅 Adding to <b>${esc(new Date(fLogDay()+'T12:00').toLocaleDateString(appLang(),{weekday:'long',month:'short',day:'numeric'}))}</b></p>`;
let qaFromMenu=false;
function qaOpen(mode){qaMode=mode||'menu';qaFromMenu=false;qaRender();$('#qa').hidden=false;document.body.classList.add('qaopen')}
function qaClose(){$('#qa').hidden=true;document.body.classList.remove('qaopen');qaMode=null;qaFood=null}
function qaRender(){const b=$('#qabox');if(!b)return;const back=qaFromMenu?'<button class="ghost" data-q="menu" style="padding:0 6px">‹ Back</button>':'<button class="ghost" data-q="close" style="padding:0 6px">‹ Back</button>',hd=(t)=>`<div class="ex-top" style="margin-bottom:8px">${qaMode==='menu'?'<h3>Quick add</h3>':back+`<h3 style="margin-left:auto;margin-right:auto">${t}</h3>`}<button class="ghost" data-q="close" aria-label="Close">✕</button></div>`;
 if(qaMode==='menu')b.innerHTML=hd()+`<div class="qagrid">${[['weight','⚖️','Weight'],['voice','🎤','Say what you ate'],['food','🍽️','Food'],['walk','🚶','Walk'],['water','💧','Water'],['mood','🙂','Mood'],['grat','🙏','Gratitude'],['note','📝','Note']].map(([k,i,l])=>`<button data-q="${k}"><span style="font-size:26px">${i}</span>${l}</button>`).join('')}</div>`;
 else if(qaMode==='weight'){const W=wts(),lw=W[W.length-1];b.innerHTML=hd('Weight')+`<form data-qf="weight"><input id="qaw" inputmode="decimal" placeholder="${lw?esc(lw.w):''} ${esc(st.settings.unit)}" aria-label="Weight in ${esc(st.settings.unit)}" autofocus><button class="pri wide" style="margin-top:8px">Save for today</button></form>`}
 else if(qaMode==='food')b.innerHTML=hd('Food')+fLogDayNote()+mealChips('data-q')+`<form data-qf="food"><input id="qafn" placeholder="What did you eat?" aria-label="Food name"><div class="grid" style="margin-top:6px"><input id="qafk" inputmode="numeric" placeholder="Calories" aria-label="Calories"><input id="qafp" inputmode="decimal" placeholder="Protein g" aria-label="Protein grams"></div><button class="pri wide" style="margin-top:8px">Add</button></form><button class="ghost" data-q="voice" style="width:100%;margin-top:6px">🎤 Or say it instead</button>`;
 else if(qaMode==='voice'){if(!qaFood){b.innerHTML=hd('Say what you ate')+fLogDayNote()+mealChips('data-q')+`<p class="lab">Tap the mic and say something like “two eggs, a banana and a black coffee” or “halal chicken over salad.”</p><button class="pri wide micbtn" data-q="listen">${MICI} Tap to talk</button><form data-qf="voicetxt" style="margin-top:8px"><input id="qavt" placeholder="Or type it the same way" aria-label="Describe what you ate"><button style="margin-top:6px">Find foods</button></form>`}
  else b.innerHTML=hd('Check and add')+mealChips('data-q')+`<p class="lab" style="margin:0 0 6px">You said: “${esc(qaFood.txt)}”</p>${qaFood.items.map((it,i)=>`<div style="border-top:1px solid var(--line);padding:6px 0"><label class="row" style="gap:8px;flex-wrap:nowrap"><input type="checkbox" data-qi="${i}" ${it.on?'checked':''} style="width:22px;min-height:22px"><span style="flex:1">${it.m&&it.u?(()=>{const f=FOODS[it.m.i],c=unitCalc(f,it.u,it.a);return`<b style="font-weight:600">${esc(it.m.n)}</b><br><span class="lab" data-qcalc="${i}">${c.k} kcal · ${c.p} g protein</span>`})():it.m?`<b style="font-weight:600">${esc(it.m.n)}</b><br><span class="lab">${fmtQ(it.q)} × ${esc(typeof fU==='function'?fU(it.m.por):it.m.por)} · ${Math.round(it.m.k*it.q)} kcal · ${Math.round(it.m.p*it.q*10)/10} g protein</span>`:`<b style="font-weight:600">${esc(it.said)}</b><br><span class="lab">Not found. Enter calories:</span>`}</span>${it.alts&&it.alts.length>1||!it.m?`<button type="button" class="ghost vnot" data-q="valt" data-i="${i}">${it.m?'Not this?':'Pick a food'}</button>`:''}</label>${qaFood.open===i?`<div class="valts"><div class="lab">Did you mean…</div><div class="row" style="gap:6px;margin:4px 0">${(it.alts||[]).filter(c=>!it.m||c.n!==it.m.n).slice(0,6).map(c=>`<button type="button" class="chip" data-q="vpick" data-i="${i}" data-n="${esc(c.n)}">${esc(typeof fN==='function'?fN(c.n):c.n)} · ${Math.round(c.k)} kcal</button>`).join('')||'<span class="lab">No close matches.</span>'}</div><form data-qf="vsearch" data-i="${i}" class="row" style="gap:6px;flex-wrap:nowrap"><input name="q" placeholder="Search for the right food" aria-label="Search for the right food" style="flex:1"><button>Search</button></form></div>`:''}${it.m&&it.u?`<div class="row" style="gap:6px;flex-wrap:nowrap;margin:4px 0 0 30px"><input data-qa="${i}" inputmode="decimal" value="${esc(fmtA(it.a))}" aria-label="Amount" style="width:76px;text-align:center"><select data-qu="${i}" aria-label="Unit" style="flex:1">${unitOpts(unitsFor(FOODS[it.m.i]).U,it.u)}</select></div>`:''}${it.m?'':`<input data-qk="${i}" inputmode="numeric" placeholder="Calories" value="${it.k||''}" style="margin-top:4px">`}</div>`).join('')}
   <button class="pri wide" data-q="vadd" style="margin-top:8px">Add to today’s log</button><button class="ghost" data-q="vagain" style="width:100%;margin-top:6px">${MICI} Try again</button>`}
 else if(qaMode==='walk')b.innerHTML=hd('Walk')+`<p class="lab">Today so far: ${st.walks.filter(w=>w.d===today()).reduce((a,w)=>a+w.m,0)} min</p><div class="row" style="gap:6px">${[10,15,20,30,45,60].map(m=>`<button class="chip" data-q="walkm" data-m="${m}">+${m} min</button>`).join('')}</div>`;
 else if(qaMode==='water'){const n=waterOn(fLogDay());b.innerHTML=hd('Water')+fLogDayNote()+`<p style="font-size:22px;margin:6px 0">${'🥛'.repeat(Math.min(n,16))||'—'}</p><p class="lab">${n} of ${waterGoal()} glasses${fLogDay()===today()?' today':''}</p><div class="row" style="gap:6px"><button class="pri" data-q="wat" data-n="1">+1 glass</button><button class="ghost" data-q="wat" data-n="-1" ${n?'':'disabled'}>−1</button></div>`}
 else if(qaMode==='mood'){const mo=moodOn();b.innerHTML=hd('Mood')+moodCardHTML().replace(/^<div class="card">/,'<div>')+(mo?`<p class="lab" style="margin:12px 0 0;text-align:center">✓ Saved as you tap. You can change it any time today.</p><button class="pri wide" data-q="mooddone" style="margin-top:8px">Done</button>`:`<p class="lab" style="margin:12px 0 0;text-align:center">Tap a face to check in. It saves right away.</p>`)}
 else if(qaMode==='grat'){const td=grat().find(g=>g.d===today());b.innerHTML=hd('Gratitude')+`<form data-qf="grat">${[0,1,2].map(i=>`<input id="qg${i}" placeholder="${i+1}. Something good today" value="${esc(td&&td.t[i]||'')}" style="margin-top:${i?6:0}px">`).join('')}<button class="pri wide" style="margin-top:8px">Save</button></form>`}
 else if(qaMode==='note')b.innerHTML=hd('Note')+`<form data-qf="note"><textarea id="qan" rows="4" required placeholder="Anything on your mind"></textarea><button class="pri wide" style="margin-top:8px">Save note</button></form>`;
 setTimeout(()=>{const f=b.querySelector('input:not([type=checkbox]),textarea');if(f&&qaMode!=='menu'&&qaMode!=='voice'&&qaMode!=='mood')f.focus()},60)}
function qaSetup(){const fab=document.createElement('button');fab.id='fab';fab.type='button';fab.textContent='+';fab.setAttribute('aria-label','Quick add');document.body.appendChild(fab);fab.addEventListener('click',()=>qaOpen('menu'));
 const q=document.createElement('div');q.id='qa';q.hidden=true;q.innerHTML='<div class="box" id="qabox" role="dialog" aria-label="Quick add"></div>';document.body.appendChild(q);
 q.addEventListener('click',e=>{if(e.target===q){qaClose();return}const b=e.target.closest('[data-q],[data-act=moodset]');if(!b)return;
  if(b.dataset.act==='moodset'){moodSet(b.dataset.k,+b.dataset.v);qaRender();return}const k=b.dataset.q;
  if(k==='fmeal'){pickMeal(b.dataset.k);qaRender();return}
  if(k==='mooddone'){qaClose();render();toast('🙂 Mood check-in saved');return}
  if(k==='close'){try{qaRec&&qaRec.stop()}catch(e){}return qaClose()}if(k==='menu'){try{qaRec&&qaRec.stop()}catch(e){}qaMode='menu';qaFood=null;return qaRender()}
  if(['weight','food','voice','walk','water','mood','grat','note'].includes(k)){if(qaMode==='menu')qaFromMenu=true;qaMode=k;qaFood=null;qaRender();if(k==='voice')setTimeout(()=>{const x=$('#qabox [data-q=listen]');x&&x.click()},50);return}
  if(k==='listen'||k==='vagain'){qaFood=null;qaMode='voice';qaRender();const x=$('#qabox [data-q=listen]');if(x){x.innerHTML=LISTENI+' Listening… tap to stop';x.classList.add('on');x.dataset.q='vstop'}qaRec=listen((txt,alts)=>{loadBigFoods().then(()=>{const B=bestHeard([txt,...(alts||[])]);qaFood={txt:B?B.t:txt,items:B?B.items:parseSpokenFood(txt)};qaRender()})},()=>{qaRec=null;const x2=$('#qabox [data-q=vstop]');if(x2){x2.innerHTML=MICI+' Tap to talk';x2.classList.remove('on');x2.dataset.q='listen'}});return}
  if(k==='valt'){const i=+b.dataset.i;qaFood.open=qaFood.open===i?null:i;qaRender();return}
  if(k==='vpick'){const i=+b.dataset.i,it=qaFood.items[i],c=(it.alts||[]).find(x=>x.n===b.dataset.n);if(!c)return;qaFood.items[i]=itemFrom(it.said,it.unit,it.q0,{...c,sc:1},it.alts);qaFood.open=null;qaRender();return}
  if(k==='vstop'){try{qaRec&&qaRec.stop()}catch(e){}return}
  if(k==='vadd'){const U=snap();let n=0,kc=0;qaFood.items.forEach(it=>{if(!it.on)return;if(it.m&&it.u){const f=FOODS[it.m.i],c=unitCalc(f,it.u,it.a);if(!(it.a>0))return;rememberFood(f);addFood({id:nid(),d:fLogDay(),n:f[0],k:c.k,p:c.p,...c.nut,fk:f[0],u:c.u,a:it.a});n++;kc+=c.k}else if(it.m){const k2=Math.round(it.m.k*it.q);addFood({id:nid(),d:fLogDay(),n:(it.q!==1?fmtQ(it.q)+' × ':'')+it.m.n+(it.m.src==='f'?' ('+it.m.por+')':''),k:k2,p:Math.round(it.m.p*it.q*10)/10,...scaleNut(it.m.nut||{},it.q)});n++;kc+=k2}else if(+it.k>0){addFood({id:nid(),d:fLogDay(),n:it.said,k:Math.round(+it.k),p:0});n++;kc+=+it.k}});
   if(!n){toast('Nothing selected');return}save();qaClose();render();U(n+' item'+(n===1?'':'s')+' logged · '+Math.round(kc)+' kcal');return}
  if(k==='walkm'){const m=+b.dataset.m,U=snap(),d=today(),e2=st.walks.find(w=>w.d===d);e2?e2.m+=m:st.walks.push({d,m});save();qaRender();render();U('+'+m+' min walk logged');return}
  if(k==='wat'){const U=snap(),wd=fLogDay();waterAdd(+b.dataset.n,wd);if(+b.dataset.n>0){playOnce('anim-water',150);sfx('sfx-water',.6)}save();qaRender();render();U(waterOn(wd)+' glass'+(waterOn(wd)===1?'':'es')+(wd===today()?' today':''))}});
 q.addEventListener('change',e=>{const t=e.target;if(t.dataset.qi!=null&&qaFood){qaFood.items[+t.dataset.qi].on=t.checked}if((t.dataset.qa!=null||t.dataset.qu!=null)&&qaFood){const i=+(t.dataset.qa??t.dataset.qu),it=qaFood.items[i];if(t.dataset.qa!=null)it.a=Math.max(0,num(t.value)||0);else it.u=t.value;it.on=true;const c=unitCalc(FOODS[it.m.i],it.u,it.a),el=$('#qabox [data-qcalc="'+i+'"]');if(el)el.textContent=c.k+' kcal · '+c.p+' g protein';const cb=$('#qabox [data-qi="'+i+'"]');if(cb)cb.checked=true}if(t.dataset.qk!=null&&qaFood){const it=qaFood.items[+t.dataset.qk];it.k=+t.value;if(it.k>0)it.on=true;qaRender()}});
 q.addEventListener('input',e=>{const t=e.target;if(t.dataset.qa!=null&&qaFood){const i=+t.dataset.qa,it=qaFood.items[i];it.a=Math.max(0,num(t.value)||0);const c=unitCalc(FOODS[it.m.i],it.u,it.a),el=$('#qabox [data-qcalc="'+i+'"]');if(el)el.textContent=c.k+' kcal · '+c.p+' g protein'}});
 q.addEventListener('submit',e=>{e.preventDefault();const f=e.target.dataset.qf,U=snap();
  if(f==='weight'){const w=num($('#qaw').value);if(!(w>0)){toast('Enter your weight');return}st.weights=st.weights.filter(x=>x.d!==today());st.weights.push({d:today(),w});save();qaClose();render();U('Weight saved')}
  if(f==='food'){const n=($('#qafn').value||'').trim(),k=Math.round(num($('#qafk').value)||0);if(!n){toast('What did you eat?');return}addFood({id:nid(),d:fLogDay(),n,k,p:num($('#qafp').value)||0});save();qaClose();render();U(n+' logged')}
  if(f==='vsearch'){const i=+e.target.dataset.i,qq=(e.target.q.value||'').trim();if(!qq)return;loadBigFoods().then(()=>{const it=qaFood.items[i],q2=FLPREP?FLPREP(qq):qq.toLowerCase(),R=rankFoods(aliasQ(q2)||q2,foodCands());if(!R.length){toast('No foods found for “'+qq+'”');return}it.alts=R;qaRender()});return}
  if(f==='voicetxt'){const t=($('#qavt').value||'').trim();if(!t)return;loadBigFoods().then(()=>{qaFood={txt:t,items:parseSpokenFood(t)};qaRender()})}
  if(f==='grat'){const t=[0,1,2].map(i=>($('#qg'+i).value||'').trim());if(!t.some(Boolean))return;const G=grat(),e2=G.find(g=>g.d===today());e2?e2.t=t:G.push({id:nid(),d:today(),t});save();qaClose();render();U('Gratitude saved 🙏')}
  if(f==='note'){const t=($('#qan').value||'').trim();if(!t)return;journal().push({id:nid(),d:today(),t:Date.now(),x:t.slice(0,4000)});save();qaClose();render();U('Note saved')}})}
function moodSet(k,v){const M=moods();let m=M.find(x=>x.d===today());if(!m){m={d:today()};M.push(m)}m[k]=m[k]===v?undefined:v;if(!m.m&&!m.e)st.moods=M.filter(x=>x!==m);save()}

/* ---------- wiring ---------- */
V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='homeedit'){ev.preventDefault();homeEdit=true;if(tab!=='home')go('home');else render();scrollTo(0,0);return}
 if(a==='homedone'){homeEdit=false;render();return}
 if(a==='hmove'){const O=homeOrder(),i=O.indexOf(b.dataset.k),j=i+(+b.dataset.d);if(j<0||j>=O.length)return;[O[i],O[j]]=[O[j],O[i]];st.settings.homeOrder=O;save();render();return}
 if(a==='qlh'){quickLogGo(b.dataset.k);return}
 if(a==='ringgo'){const t=b.dataset.to;if(t.startsWith('qa:'))return qaOpen(t.slice(3));if(t==='mind'){mindMode=grat().some(g=>g.d===today())?'med':'grat'}go(t);scrollTo(0,0);return}
 if(a==='moodset'){moodSet(b.dataset.k,+b.dataset.v);render();return}
 if(a==='wadd'){const U=snap(),d=b.dataset.d||today();waterAdd(+b.dataset.n,d);if(+b.dataset.n>0)playOnce('anim-water',150);save();render();U(waterOn(d)+' glass'+(waterOn(d)===1?'':'es')+(d===today()?' today':' on '+new Date(d+'T12:00').toLocaleDateString(appLang(),{weekday:'long'})));return}
 if(a==='gomind'){ev.preventDefault();mindMode=b.dataset.m||'med';go('mind');scrollTo(0,0);return}
 if(a==='jdel'){const U=snap();st.journal=journal().filter(j=>j.id!==b.dataset.id);save();render();U('Note deleted');return}
 if(a==='repm'){repMonth=b.dataset.d==='1'?nextMonth(repMonth):prevMonth(repMonth);render();return}
 if(a==='repopen'){st.settings.repSeen=prevMonth(today().slice(0,7));repMonth=st.settings.repSeen;save();return}
 if(a==='repshare'){const m=repMonth,L=repLines(m,monthStats(m)),t='Littlespring report · '+new Date(m+'-15T12:00').toLocaleDateString(undefined,{month:'long',year:'numeric'})+'\n'+L.map(([k,v])=>k+': '+v).join('\n');if(navigator.share)navigator.share({title:'Littlespring report',text:t}).catch(()=>{});else{const ok=()=>toast('Report copied. Paste it anywhere to share.'),no=()=>toast('Couldn’t copy. Take a screenshot of the report instead.');if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(t).then(ok,no);else no()}return}
 if(a==='txsize'){st.settings.bigText=+b.dataset.k;save();applyLook();render();return}
 if(a==='theme'){st.settings.theme=b.dataset.k;save();applyLook();render();return}
 if(a==='voicefood'){qaOpen('voice');setTimeout(()=>{const x=$('#qabox [data-q=listen]');x&&x.click()},80);return}
});
V0.addEventListener('change',ev=>{const t=ev.target;if(t.dataset&&t.dataset.hk){const k=t.dataset.hk,H=homeHidden().filter(x=>x!==k),F=homeFold().filter(x=>x!==k);if(t.value==='hide')H.push(k);if(t.value==='more')F.push(k);st.settings.homeHide=H;st.settings.homeFold=F;save();render()}
 if(t.id==='wgoal'){st.settings.waterGoal=+t.value;save();render()}if(t.id==='vcloud'){st.settings.voiceCloud=t.checked;save()}if(t.id==='buzzon'){st.settings.noBuzz=!t.checked;save()}if(t.id==='hicon'){st.settings.hiCon=t.checked;save();applyLook()}if(t.id==='lessmo'){st.settings.lessMo=t.checked;save();applyLook()}if(t.id==='micon'){st.settings.noMic=!t.checked;save()}if(t.id==='autobk'){st.settings.autoBk=t.checked;if(t.checked)st.settings.lastAutoBk=0;save();if(t.checked)autoBackup();render()}});
V0.addEventListener('toggle',ev=>{const t=ev.target;if(t.classList&&t.classList.contains('mesec'))meSecOpen[t.dataset.sec]=t.open},true);
V0.addEventListener('submit',ev=>{if(ev.target.id!=='jf')return;ev.preventDefault();const t=($('#jt').value||'').trim();if(!t)return;const U=snap();journal().push({id:nid(),d:today(),t:Date.now(),x:t.slice(0,4000)});save();render();U('Note saved')});
