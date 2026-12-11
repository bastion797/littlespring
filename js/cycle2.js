/* Littlespring · Cycle tracking (12.57). Off until you turn it on (Me › Goals and calories, or Body › Care); then
   Body gets a Cycle tab. Log period days with flow and symptoms; see the day of your cycle, when the next period is
   likely, an estimated fertile window and how sleep and mood shift before your period.
   Saved in st.cycleDays as {'YYYY-MM-DD': {f: 1 light · 2 medium · 3 heavy · 4 spotting, sy: ['cramps', …]}}. */
const CYFLOW=[[0,'No period'],[4,'Spotting'],[1,'Light flow'],[2,'Medium flow'],[3,'Heavy flow']];
const CYSYM=[['cramps','Cramps'],['bloat','Bloating'],['head','Headache'],['breast','Tender breasts'],['acne','Acne'],['crave','Cravings'],['moody','Mood swings'],['tired','Low energy'],['back','Back pain']];
const cyOn=()=>!!(st&&st.settings&&st.settings.cycleOn);
function cyDays(){const c=st.cycleDays;if(c&&typeof c==='object'&&!Array.isArray(c))return c;return st.cycleDays={}}
const cyGap=(a,b)=>Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5);
const cyIsP=v=>v&&+v.f>=1&&+v.f<=3;
let cySel=null,cyMonth=null;

/* periods are runs of days with light, medium or heavy flow; a one-day gap still counts as the same period */
function cyPeriods(){const C=cyDays(),D=Object.keys(C).filter(d=>/^\d{4}-\d\d-\d\d$/.test(d)&&cyIsP(C[d])).sort(),P=[];
 for(const d of D){const l=P[P.length-1];if(l&&cyGap(l.e,d)<=2)l.e=d;else P.push({s:d,e:d})}return P}
function cyStats(){const P=cyPeriods(),lens=[];for(let i=1;i<P.length;i++){const g=cyGap(P[i-1].s,P[i].s);if(g>=15&&g<=60)lens.push(g)}
 const L=lens.slice(-6),cl=L.length?Math.round(L.reduce((a,b)=>a+b,0)/L.length):28,R=P.slice(-6);
 const pl=R.length?Math.max(2,Math.min(10,Math.round(R.reduce((a,p)=>a+cyGap(p.s,p.e)+1,0)/R.length))):5;
 const S={P,cl,pl,n:L.length,last:P[P.length-1]||null};if(!S.last)return S;
 const t=today(),day=cyGap(S.last.s,t)+1;let next=addD(S.last.s,cl);
 S.day=day;S.inP=cyGap(S.last.e,t)<=1&&day<=Math.max(pl,cyGap(S.last.s,S.last.e)+1);
 S.late=S.inP?0:Math.max(0,cyGap(next,t));if(S.late>0&&S.late<=21)S.next=t;else{while(next<t)next=addD(next,cl);S.next=next}
 S.ov=addD(S.late>0?addD(S.last.s,cl):S.next,-14);S.fs=addD(S.ov,-5);S.fe=addD(S.ov,1);
 S.phase=S.inP?'Period':S.late>0?'Late':t<S.fs?'Follicular':t<=S.fe?'Fertile window':'Luteal';return S}
// days to shade on the calendar: predicted periods and fertile windows for the next few cycles
function cyPred(S){const pr=new Set(),fw=new Set();if(!S.last)return{pr,fw};let s=S.next;
 for(let c=0;c<4;c++){if(!(c===0&&S.late>0))for(let i=0;i<S.pl;i++)pr.add(addD(s,i));const ov=addD(s,-14);for(let i=-5;i<=1;i++)fw.add(addD(ov,i));s=addD(s,S.cl)}return{pr,fw}}

/* ---------- the page ---------- */
const CYPH={Period:'Your period. Rest when you need to, and keep water handy.',Follicular:'After your period energy often climbs, a good stretch for harder workouts.','Fertile window':'Estimated fertile days around ovulation.',Luteal:'The days before your period. Sleep, mood and cravings can shift; go easy on yourself.',Late:'Later than your average. Stress, travel, illness and sleep can all shift a cycle.'};
function cySummaryHTML(S){const t=today();
 if(!S.last)return`<div class="card cycard"><h3>🌸 Start with your last period</h3><p style="margin:4px 0 10px">Tap the day it started on the calendar below, pick the flow, and Littlespring works out the rest. The more periods you log, the better the predictions.</p><button class="pri" data-act="cystart">My period started today</button></div>`;
 const nIn=cyGap(t,S.next),nTxt=S.late>0?`${S.late} day${S.late===1?'':'s'} late`:nIn===0?'Expected today':`In about ${nIn} day${nIn===1?'':'s'}`;
 return`<div class="card cycard"><div class="ex-top"><div><div class="lab">Day of your cycle</div><div class="big">${S.day}</div></div><span class="cyph cyph-${S.phase.replace(/ /g,'').toLowerCase()}">${S.phase}</span></div>
 <p class="lab" style="margin:2px 0 10px">${CYPH[S.phase]}</p>
 <div class="sumg"><div><span class="lab">Next period</span><b>${nTxt}</b><span class="lab">${S.late>0?'':fmtD(S.next)}</span></div><div><span class="lab">Fertile window (estimate)</span><b>${fmtD(S.fs).split(',').slice(-1)[0].trim()} – ${fmtD(S.fe).split(',').slice(-1)[0].trim()}</b></div></div>
 <p class="lab" style="margin:10px 0 0">${S.n?`Average cycle ${S.cl} days · period ${S.pl} days, from your last ${S.n+1} periods.`:'Using a typical 28-day cycle until you’ve logged two periods.'}</p>
 ${S.inP?'':`<button class="pri" data-act="cystart" style="margin-top:10px">My period started today</button>`}</div>`}
function cyCalHTML(S){const m=cyMonth||today().slice(0,7),d0=new Date(m+'-01T12:00'),ws=typeof WS==='function'?WS():1,lead=(d0.getDay()-ws+7)%7,dim=new Date(d0.getFullYear(),d0.getMonth()+1,0).getDate(),C=cyDays(),{pr,fw}=cyPred(S),t=today(),sel=cySel||t;
 const names=[...Array(7)].map((_,i)=>new Date(2026,10,1+((ws+i)%7)).toLocaleDateString(undefined,{weekday:'narrow'}));
 let cells='';for(let i=0;i<lead;i++)cells+='<span></span>';
 for(let n=1;n<=dim;n++){const d=m+'-'+String(n).padStart(2,'0'),v=C[d],cl=['cyd'];if(cyIsP(v))cl.push('p'+v.f);else if(v&&+v.f===4)cl.push('spot');else if(d>t&&pr.has(d))cl.push('pred');if(fw.has(d)&&!cyIsP(v))cl.push('fert');if(d===t)cl.push('today');if(d===sel)cl.push('sel');if(v&&v.sy&&v.sy.length)cl.push('sym');
  cells+=`<button class="${cl.join(' ')}" data-act="cyday" data-d="${d}" ${d>t?'disabled':''} aria-label="${esc(fmtD(d))}${cyIsP(v)?', period':''}${d===sel?', selected':''}">${n}</button>`}
 return`<div class="card"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><button class="ghost" data-act="cymon" data-d="-1" aria-label="Previous month" style="flex:none">‹</button><b style="min-width:0;text-align:center">${esc(d0.toLocaleDateString(undefined,{month:'long',year:'numeric'}))}</b><button class="ghost" data-act="cymon" data-d="1" aria-label="Next month" style="flex:none">›</button></div>
 <div class="cygrid cyhead" aria-hidden="true">${names.map(x=>`<span>${x}</span>`).join('')}</div><div class="cygrid">${cells}</div>
 <div class="legend2"><span><i class="cyk p2"></i>Period</span><span><i class="cyk pred"></i>Expected</span><span><i class="cyk fert"></i>Fertile (estimate)</span></div></div>`}
function cyLogHTML(){const d=cySel||today(),v=cyDays()[d]||{},f=+v.f||0,sy=v.sy||[];
 return`<div class="card" id="cylog"><h3>${d===today()?'Today':esc(fmtD(d))}</h3>
 <div class="lab" style="margin-top:6px">Period flow</div><div style="margin-top:4px">${CYFLOW.map(([k,l])=>`<button class="chip" data-act="cyflow" data-v="${k}" aria-pressed="${f===k}">${l}</button>`).join('')}</div>
 <div class="lab" style="margin-top:10px">Anything else?</div><div style="margin-top:4px">${CYSYM.map(([k,l])=>`<button class="chip" data-act="cysym" data-k="${k}" aria-pressed="${sy.includes(k)}">${l}</button>`).join('')}</div></div>`}
// how sleep and mood shift in the week before a period, once there are two or more cycles to compare
function cyPatternHTML(S){if(S.n<1)return'';const pre=new Set();S.P.slice(1).forEach(p=>{for(let i=1;i<=7;i++)pre.add(addD(p.s,-i))});
 const first=S.P[0].s,av=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:null,L=[];
 const sl=st.sleep.filter(x=>x.d>=first&&x.d<=today()),slA=av(sl.filter(x=>pre.has(x.d)).map(x=>+x.h)),slB=av(sl.filter(x=>!pre.has(x.d)).map(x=>+x.h));
 if(slA!=null&&slB!=null&&sl.filter(x=>pre.has(x.d)).length>=4&&Math.abs(slA-slB)>=0.3)L.push(`In the week before your period you sleep about ${Math.abs(slA-slB).toFixed(1)} h ${slA<slB?'less':'more'} than other weeks.`);
 const mo=moods().filter(x=>x.d>=first),moA=av(mo.filter(x=>pre.has(x.d)).map(x=>+x.m)),moB=av(mo.filter(x=>!pre.has(x.d)).map(x=>+x.m));
 if(moA!=null&&moB!=null&&mo.filter(x=>pre.has(x.d)).length>=4&&Math.abs(moA-moB)>=0.4)L.push(`Your mood is ${moA<moB?'lower':'higher'} in the week before your period (${moA.toFixed(1)} vs ${moB.toFixed(1)} out of 5).`);
 const sy={};Object.entries(cyDays()).forEach(([d,v])=>(v.sy||[]).forEach(k=>{sy[k]=(sy[k]||0)+1}));const top=Object.entries(sy).sort((a,b)=>b[1]-a[1]).slice(0,3);
 if(top.length)L.push(`Most logged: ${top.map(([k,n])=>`${(typeof window.t==='function'?window.t((CYSYM.find(x=>x[0]===k)||[])[1]||k):((CYSYM.find(x=>x[0]===k)||[])[1]||k)).toLowerCase()} (${n})`).join(', ')}.`);
 return L.length?`<div class="card"><h3>Patterns</h3>${L.map(x=>`<p style="margin:6px 0 0">${esc(x)}</p>`).join('')}</div>`:''}
function vCycle(){const S=cyStats();
 $('#bodyc').innerHTML=`${cySummaryHTML(S)}${cyCalHTML(S)}${cyLogHTML()}${cyPatternHTML(S)}
 <p class="lab" style="margin:12px 4px 0">Predictions are estimates from your own past cycles. They aren’t birth control and can’t tell you whether you’re pregnant. Talk to a doctor about very painful, very heavy or missed periods. Cycle data stays on this phone like everything else.</p>
 <p class="lab" style="margin:8px 4px 0"><a href="#" data-act="cyoff">Turn off cycle tracking</a></p>`}

/* ---------- a Cycle tab in Body, only when it's on ---------- */
try{if(!SUBS.body.some(x=>x.bm==='cycle'))SUBS.body.push({p:'body',l:'Cycle',bm:'cycle'})}catch(e){}
{const _s=subsOf;subsOf=function(){const L=_s.apply(this,arguments);return cyOn()?L:L.filter(x=>x.id!=='body|cycle')}}
{const _v=vBody;vBody=function(){if(bodyMode==='cycle'){if(!cyOn()){bodyMode='weight';return _v.apply(this,arguments)}
 $('#view').innerHTML=`<div class="wrap"><h1>Cycle</h1><div id="bodyc"></div></div>`;vCycle();return}return _v.apply(this,arguments)}}

/* ---------- turning it on: Me › Goals and calories, and a one-time offer on Body › Care for women ---------- */
function cySetHTML(){return`<div class="card" id="cyset"><label class="row" style="gap:10px;flex-wrap:nowrap"><input type="checkbox" id="cyon" ${cyOn()?'checked':''} style="width:22px;min-height:22px;flex:none"><span><b>🌸 Cycle tracking</b><span class="lab" style="display:block">Log your period and symptoms, see when the next one is likely and how it affects your sleep and mood. Adds a Cycle tab in Body.</span></span></label></div>`}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{
 if(tab==='me'){const g=document.querySelector('#view details[data-sec=goals] > div');if(g&&!g.querySelector('#cyset'))g.insertAdjacentHTML('beforeend',cySetHTML())}
 if(tab==='body'&&bodyMode==='care'&&!cyOn()&&!st.settings.cyAsked&&prof().sex==='f'){const b=$('#bodyc');if(b&&!b.querySelector('#cyoffer'))b.insertAdjacentHTML('afterbegin',`<div class="card" id="cyoffer"><div class="ex-top"><h3>🌸 Track your cycle?</h3><button class="ghost" data-act="cyno" aria-label="No thanks">✕</button></div><p style="margin:4px 0 10px">See your next period, symptoms and how your cycle affects sleep and mood. You can turn it off any time.</p><button class="pri" data-act="cyyes">Turn on cycle tracking</button></div>`)}
 }catch(e){}return r}}
function cySetOn(on){st.settings.cycleOn=!!on;st.settings.cyAsked=1;save()}
V0.addEventListener('change',ev=>{if(ev.target.id!=='cyon')return;cySetOn(ev.target.checked);render();toast(ev.target.checked?'Cycle tracking is on. Find it in Body › Cycle.':'Cycle tracking is off. Your cycle data is kept.')});
V0.addEventListener('click',async ev=>{const b=ev.target.closest('[data-act^=cy]');if(!b)return;const a=b.dataset.act;
 if(a==='cyyes'){cySetOn(true);bodyMode='cycle';go('body');scrollTo(0,0);return}
 if(a==='cyno'){st.settings.cyAsked=1;save();render();return}
 if(a==='cyoff'){ev.preventDefault();cySetOn(false);bodyMode='weight';go('body');toast('Cycle tracking is off. Your cycle data is kept; turn it back on in Me.');return}
 if(a==='cymon'){const m=cyMonth||today().slice(0,7),d=new Date(m+'-15T12:00');d.setMonth(d.getMonth()+(+b.dataset.d));cyMonth=iso(d).slice(0,7);render();return}
 if(a==='cyday'){cySel=b.dataset.d;render();setTimeout(()=>document.getElementById('cylog')?.scrollIntoView({block:'nearest',behavior:'smooth'}),50);return}
 const C=cyDays();
 if(a==='cystart'){const U=snap(),t=today();C[t]={...(C[t]||{}),f:2};cySel=t;save();render();U('Period started today');return}
 const d=cySel||today(),v={...(C[d]||{})};
 if(a==='cyflow'){const f=+b.dataset.v;if(f)v.f=f;else delete v.f}
 if(a==='cysym'){const s=new Set(v.sy||[]),k=b.dataset.k;s.has(k)?s.delete(k):s.add(k);v.sy=[...s];if(!v.sy.length)delete v.sy}
 if(a==='cyflow'||a==='cysym'){if(Object.keys(v).length)C[d]=v;else delete C[d];save();render()}});

/* the privacy screen counts, exports and deletes cycle data like everything else */
try{if(!PRIV.some(x=>x[0]==='cycle'))PRIV.splice(PRIV.findIndex(x=>x[0]==='sleep')+1,0,['cycle','🌸','Cycle','Period days, flow and symptoms',()=>Object.keys(cyDays()).length,o=>({cycleDays:o.cycleDays||{}}),()=>{st.cycleDays={}}])}catch(e){}
