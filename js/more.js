/* Littlespring · What can I cook?, back-care program, doctor visit report (PDF), symptom finder, challenges, smarter progression. */

/* ================= smarter workout progression ================= */
/* Coach: looks at your last few sessions of this exercise (reps, weight, effort, pain, time off) and picks the next step. */
function histFor(name,n){const H=[];for(const s of sessions()){const e=(s.ex||[]).find(x=>x.name===name&&x.sets.some(y=>y.done));if(e){H.push({s,e});if(H.length>=n)break}}return H}
function suggestInfo(p){const H=histFor(p.name,4);if(!H.length)return null;const L=H[0],d=L.e.sets.filter(s=>s.done);if(!d.length)return null;
 const inc=st.settings.unit==='kg'?2.5:5,rd=v=>Math.max(0,Math.round(v/inc)*inc),pain=sessPain(L.s),bad=L.e.feel==='bad',eff=+L.s.effort||0,
  days=Math.floor((Date.now()-(+L.s.t||Date.now()))/864e5),tr=+p.reps||0,
  hit=x=>{const q=x.e.sets.filter(s=>s.done);return q.length>=p.sets&&q.every(s=>(+s.r||0)>=tr)},
  reps=d.map(s=>+s.r||0),avgR=reps.reduce((a,b)=>a+b,0)/reps.length,hitAll=hit(L),beat=hitAll&&reps.every(r=>r>=tr+3);
 if(!p.weighted){const mx=Math.max(...reps);
  if((pain!=null&&pain>=6)||bad)return{r:Math.max(1,tr-2),why:`It hurt last time. Fewer reps today:`};
  if(days>=21)return{r:Math.max(1,Math.round(mx*.8)),why:`It’s been ${Math.round(days/7)} weeks. Ease back in with`};
  if(beat)return{r:mx+2,why:'You beat every set by 3+ reps. Go for'};
  if(hitAll)return{r:mx+1,why:'You hit every rep last time. Add one:'};return null}
 const w=Math.max(...d.map(s=>+s.w||0));if(!w)return null;
 if((pain!=null&&pain>=6)||bad)return{w:rd(w*.85),why:`It hurt last time. Go lighter:`};
 if(days>=21)return{w:rd(w*.9),why:`It’s been ${Math.round(days/7)} weeks. Ease back in with`};
 if(pain!=null&&pain>=4)return null;
 if(beat)return{w:w+2*inc,why:'You beat every set by 3+ reps. Jump to'};
 if(hitAll&&eff>=9)return{w,why:`Every rep done, but it felt very hard (${eff}/10). Own it at`};
 if(hitAll)return{w:w+inc,why:'You hit every rep last time. Try'};
 if(H.length>=3&&H.slice(0,3).every(x=>Math.max(...x.e.sets.filter(s=>s.done).map(s=>+s.w||0))===w)&&!H.slice(0,3).some(hit))return{w:rd(w*.9),why:`Stuck at ${w} for 3 workouts. Drop 10% and build back up:`};
 if(avgR<tr*.7)return{w:rd(w-inc),why:'Those reps were a struggle last time. Drop a little:'};return null}
function coachLine(p){const i=suggestInfo(p);if(!i)return'';const u=p.weighted?esc(st.settings.unit||'lb'):'';
 return`<div class="coach"><span aria-hidden="true">🎯</span> ${esc(i.why)} <b>${i.w!=null?esc(i.w)+' '+u+' × '+esc(p.reps):esc(i.r)+' '+esc(repLabel(p.unit))}</b></div>`}
function suggest(p){const i=suggestInfo(p);return i&&i.w!=null?i.w:null}
function suggestR(p){const i=suggestInfo(p);return i&&i.r!=null?i.r:null}

/* ================= What can I cook? ================= */
const STAPLE=/\b(salt|pepper|water|oil|olive oil|cooking spray|spice|seasoning|paprika|cumin|oregano|chili powder|garlic powder|onion powder|cinnamon|thyme|basil|italian|red pepper flakes|vinegar|soy sauce|hot sauce|ice)\b/i;
const haveList=()=>Array.isArray(st.settings.have)?st.settings.have:[];
function cookMatches(){const H=[...new Set([...pantry(),...haveList()].map(x=>String(x).toLowerCase().trim()).filter(Boolean))];if(!H.length)return{H,L:[]};
 const left=(+st.settings.kcalT||0)?(+st.settings.kcalT)+dayBonus(today())-st.food.filter(f=>f.d===today()).reduce((a,f)=>a+(+f.k||0),0):null;
 const L=allRecipes().filter(r=>fitsDiet(r)&&prefOK(r)&&!hasDislike(r)&&!isNope(r)).map(r=>{const need=r.ing.filter(i=>i.n&&!STAPLE.test(i.n));if(!need.length)return null;
  const miss=need.filter(i=>{const n=i.n.toLowerCase();return!H.some(h=>n.includes(h)||h.includes(n.split(',')[0].trim()))});return{r,have:need.length-miss.length,n:need.length,miss,fits:left==null||r.k<=left}}).filter(x=>x&&x.have/x.n>=.5)
  .sort((a,b)=>(b.have/b.n-a.have/a.n)||(b.fits-a.fits)||(a.miss.length-b.miss.length)).slice(0,8);return{H,L,left}}
let cookOpen=false;
function cookHTML(){const{H,L,left}=cookOpen?cookMatches():{H:[],L:[]};
 return`<details class="card" ${cookOpen?'open':''} data-cook><summary style="cursor:pointer;list-style:none;display:flex;justify-content:space-between;align-items:center;min-height:44px"><h3 style="margin:0">🍳 What can I cook?</h3><span class="mut">▾</span></summary>
 ${sprigPose('chef',64)}<p class="lab" style="margin:4px 0 8px">Recipes you can make mostly from what you have: your pantry list plus anything you add here, like leftovers.</p>
 <form id="havef" class="row" style="gap:6px;flex-wrap:nowrap"><input id="haven" placeholder="e.g. chicken, rice, spinach" style="flex:1" autocomplete="off"><button>Add</button></form>
 <div style="margin-top:6px">${haveList().map((h,i)=>`<button class="chip" data-act="havedel" data-i="${i}" aria-label="Remove ${esc(h)}">${esc(h)} ✕</button>`).join('')}${pantry().length?`<span class="lab"> + ${pantry().length} pantry item${pantry().length>1?'s':''}</span>`:''}</div>
 ${cookOpen?(L.length?`${left!=null?`<p class="lab" style="margin:8px 0 0">${Math.max(0,Math.round(left)).toLocaleString()} kcal left today. ✓ means it fits.</p>`:''}${L.map(x=>`<button class="rcard hp" data-act="mopen" data-id="${esc(x.r.id)}" style="margin-top:8px;text-align:left;width:100%">${rxPhoto(x.r)?`<img class="rxthumb sm" src="${rxPhoto(x.r)}" alt="" width="60" height="60" loading="lazy" decoding="async">`:''}<span class="rcb"><b style="display:block">${esc(x.r.name)} ${x.fits?'<span style="color:var(--ok)">✓</span>':''}</b><span class="lab">You have ${x.have} of ${x.n} · ${x.r.k} kcal · ${x.r.p} g protein${x.miss.length?' · need: '+esc(x.miss.slice(0,3).map(i=>i.n).join(', ')):''}</span></span></button>`).join('')}`
  :`<p class="lab" style="margin:8px 0 0">${H.length?'Nothing matches yet. Add a few more ingredients.':'Add ingredients you have to see ideas.'}</p>`):''}
 ${haveList().length?'<button class="ghost lab" data-act="haveclr" style="margin-top:6px">Clear my list</button>':''}</details>`}
document.addEventListener('toggle',ev=>{const t=ev.target;if(t.hasAttribute&&t.hasAttribute('data-cook')&&t.open!==cookOpen){cookOpen=t.open;if(cookOpen)render()}},true);

/* ================= Back-care program ================= */
const BPS=[['Calm and move','Gentle movement to ease stiffness.',['Pelvic tilt','Cat-cow','Knee-to-chest stretch','Glute bridge','Bird dog','Child’s pose']],
 ['Core control','Teach your core to protect your back.',['Dead bug','Bird dog','Glute bridge','Side plank (knees)','Clamshell','Half-kneeling hip flexor stretch']],
 ['Build strength','Stronger glutes and trunk take load off your back.',['Single-leg glute bridge','Side plank (knees)','Dead bug','Suitcase hold','Bodyweight hip hinge','Hamstring bridge (heels on bench)']],
 ['Back to lifting','Load-bearing moves with good form.',['Goblet box squat','Hip thrust (back on bench)','Suitcase hold','Bird dog','Side plank (knees)','Chest-supported row']]];
const BP=()=>st.backProg||null;
const bpName=w=>'Back-care · Week '+w;
function bpEval(){const P=BP();if(!P||P.done)return;const S=sessions().filter(s=>s.routine===bpName(P.wk)&&s.t>(P.since||0));if(S.length<3)return;
 const pn=S.slice(0,3).map(s=>sessPain(s)??0),avg=pn.reduce((a,b)=>a+b,0)/pn.length;let msg;
 if(avg>=6){P.wk=Math.max(1,P.wk-1);msg=`Pain averaged ${avg.toFixed(1)}/10, so we stepped back to week ${P.wk}. Go gently.`}
 else if(avg>=4){msg=`Pain averaged ${avg.toFixed(1)}/10. Repeat week ${P.wk} before moving on.`}
 else if(P.wk>=8){P.done=today();msg='You finished the 8-week program! 🎉 Keep 2 sessions a week to hold onto the gains.'}
 else{P.wk++;msg=`Week ${P.wk-1} done with low pain. On to week ${P.wk}!`}
 P.since=Date.now();P.msg=msg;save()}
function bpEx(wk){const st0=BPS[Math.min(3,Math.floor((wk-1)/2))],second=(wk-1)%2===1;return st0[2].filter(n=>LBY[n]).map(n=>{const e=LBY[n];return{...e,sets:Math.min(3,(+e.sets||2)+(second?1:0))}})}
function backProgHTML(){bpEval();const P=BP();
 if(!P)return`<div class="card">${sprigPose('stretch')}<h3>🦴 Back-care program</h3><p class="lab" style="margin:4px 0 8px">An 8-week plan, 3 short sessions a week (about 15 minutes). It moves forward when your pain stays low and steps back when it flares. Talk to your doctor first if your pain is severe, new, or comes with numbness or weakness.</p><button class="pri" data-act="bpstart">Start the program</button></div>`;
 const wk=P.wk,stg=BPS[Math.min(3,Math.floor((wk-1)/2))],cnt=sessions().filter(s=>s.routine===bpName(wk)&&s.t>(P.since||0)).length;
 return`<div class="card">${sprigPose('stretch',60)}<div class="ex-top"><h3>🦴 Back-care program</h3><span class="lab">${P.done?'Finished':'Week '+wk+' of 8'}</span></div>
 <div class="bar" style="margin:8px 0"><i style="width:${P.done?100:Math.round(((wk-1)*3+cnt)/24*100)}%;background:var(--ok)"></i></div>
 ${P.msg?`<p style="margin:6px 0"><b>${esc(P.msg)}</b></p>`:''}
 <p style="margin:6px 0"><b>${esc(stg[0])}.</b> <span class="lab">${esc(stg[1])}</span></p>
 <p class="lab" style="margin:4px 0">${bpEx(wk).map(e=>esc(e.name)).join(' · ')}</p>
 ${P.done?'':`<p class="lab" style="margin:4px 0 8px">Session ${Math.min(3,cnt+1)} of 3 this week. Rate your pain when you finish so the plan can adjust.</p><button class="pri" data-act="bpgo">▶ Start today’s session</button>`}
 <button class="ghost lab" data-act="bpstop" style="margin-left:6px">${P.done?'Start over':'Stop program'}</button></div>`}

/* ================= Symptom finder ================= */
const SYMS=['Headache','Bloating','Heartburn','Energy crash','Brain fog','Nausea','Joint pain','Trouble sleeping'];
const symL=()=>st.symptoms||(st.symptoms=[]);
function symFactors(day){const F=st.food.filter(f=>f.d===day),f=new Set();F.forEach(x=>{const t=String(x.n).toLowerCase().replace(/^[\d.\/½¼¾]+\s*(×\s*)?(cups?|tbsp|tsp|oz|g|lb|fl oz|large|medium|small|slices?|pieces?)?\s*/,'').split(/[,(]/)[0].trim();if(t)f.add('🍽️ '+t.split(' ').slice(0,3).join(' '))});
 const sl=st.sleep.find(x=>x.d===day);if(sl&&sl.h<6.5)f.add('😴 short sleep the night before');if(typeof cafLate==='function'&&cafLate(day)>0)f.add('☕ caffeine after your cutoff');
 const sg=F.reduce((a,x)=>a+(+x.sg||0),0);if(sg>(+st.settings.sugarT||40))f.add('🍬 a high-sugar day');if((+((st.habits||{})[day]||{}).dr||0)>0)f.add('🍷 alcohol');if(waterOn(day)&&waterOn(day)<4)f.add('💧 little water');
 const sod=F.reduce((a,x)=>a+(+x.na||0),0);if(sod>3000)f.add('🧂 a high-sodium day');return f}
function symFinder(k){const days=[];for(let i=1;i<=90;i++)days.push(addD(today(),-i));days.unshift(today());
 const logged=days.filter(d=>st.food.some(f=>f.d===d)||st.sleep.some(s=>s.d===d));const hit=new Set(symL().filter(s=>s.k===k).map(s=>s.d));if(hit.size<3)return null;
 const C={};logged.forEach(d=>{const fs=new Set([...symFactors(d),...[...symFactors(addD(d,-1))].filter(x=>x.startsWith('🍽️')).map(x=>x+' (day before)')]);fs.forEach(x=>{C[x]=C[x]||{w:0,n:0};C[x].n++;if(hit.has(d))C[x].w++})});
 const base=logged.filter(d=>hit.has(d)).length/Math.max(1,logged.length);
 return Object.entries(C).filter(([x,c])=>c.w>=3&&c.n>=3).map(([x,c])=>({x,rate:c.w/c.n,lift:(c.w/c.n)/(base||1),w:c.w,n:c.n})).filter(o=>o.lift>=1.6&&o.rate>=.4).sort((a,b)=>b.lift-a.lift).slice(0,4)}
function symptomsHTML(){const d=today(),T=symL().filter(s=>s.d===d),ks=[...new Set(symL().map(s=>s.k))];
 const finds=ks.map(k=>({k,F:symFinder(k),n:new Set(symL().filter(s=>s.k===k).map(s=>s.d)).size}));
 return`<div class="card"><h3>🔎 Symptoms</h3><p class="lab" style="margin:4px 0 8px">Tap anything you notice today. Over time Littlespring looks for links to foods, sleep, caffeine, alcohol and more.</p>
 <div>${SYMS.concat(ks.filter(k=>!SYMS.includes(k))).map(k=>{const t=T.find(s=>s.k===k);return`<button class="chip" data-act="symtap" data-k="${esc(k)}" aria-pressed="${!!t}">${esc(k)}${t?' · '+['mild','moderate','strong'][t.sev-1]:''}</button>`}).join('')}</div>
 <form id="symf" class="row" style="gap:6px;margin-top:6px;flex-wrap:nowrap"><input id="symn" placeholder="Something else" style="flex:1"><button>Add</button></form>
 <p class="lab" style="margin:6px 0 0">Tap again to change how strong it was; a fourth tap removes it.</p>
 ${finds.length?finds.map(({k,F,n})=>`<div style="border-top:1px solid var(--line);margin-top:10px;padding-top:8px"><b>${esc(k)}</b> <span class="lab">· ${n} day${n>1?'s':''} logged</span>${F==null?'<p class="lab" style="margin:4px 0 0">Log it on at least 3 days to look for patterns.</p>':F.length?F.map(o=>`<p style="margin:6px 0">${esc(o.x)}: on ${Math.round(o.rate*100)}% of those days (${o.w} of ${o.n}), ${o.lift.toFixed(1)}× your usual.</p>`).join(''):'<p class="lab" style="margin:4px 0 0">No clear pattern yet. Keep logging food and sleep.</p>'}</div>`).join('')+'<p class="lab" style="margin:8px 0 0">Patterns, not proof. Try cutting one suspect for 2 weeks and see if it helps, and check with your doctor about anything persistent.</p>':''}</div>`}

/* ================= Challenges ================= */
const hgetD=(d,k)=>((st.habits||{})[d]||{})[k];
const CHAL=[['steps8k','8,000 steps a day','👟',30,d=>(((st.hub||{}).steps||{})[d]||0)>=8000],
 ['sleep7','7+ hours of sleep','😴',14,d=>{const s=st.sleep.find(x=>x.d===d);return!!s&&s.h>=7}],
 ['med10','Meditate 10 days','🧘',10,d=>medLog().some(x=>x.d===d)],
 ['sugar','Stay under your sugar limit','🍬',14,d=>{const F=st.food.filter(f=>f.d===d);return F.length>0&&F.some(f=>f.sg!=null)&&F.reduce((a,f)=>a+(+f.sg||0),0)<=(+st.settings.sugarT||30)}],
 ['prot','Hit your protein goal','🥚',14,d=>{const pt=+st.settings.protT||0;return pt>0&&st.food.filter(f=>f.d===d).reduce((a,f)=>a+(+f.p||0),0)>=pt}],
 ['work12','12 workouts','🏋️',12,d=>sessions().some(s=>s.date===d&&!s.cardio),56],
 ['water','Drink your water goal','💧',21,d=>waterOn(d)>=waterGoal()],
 ['food30','Log food every day','📝',30,d=>st.food.some(f=>f.d===d)],
 ['day20','20 minutes of daylight','☀️',21,d=>typeof outMin==='function'&&outMin(d)>=20],
 ['dry30','Alcohol-free days','🌿',30,d=>d<today()&&!(+hgetD(d,'dr')>0)&&(st.food.some(f=>f.d===d)||st.sleep.some(s=>s.d===d))],
 ['yoga10','Yoga 10 times','🧘',10,d=>sessions().some(s=>s.date===d&&s.cardio&&s.cardio.kind==='Yoga'),30]];
const chL=()=>st.challenges||(st.challenges=[]);
function chProg(c){const T=CHAL.find(x=>x[0]===c.k);if(!T)return null;const win=T[5]||Math.round(T[3]*1.25);let n=0,days=0;for(let i=0;i<win;i++){const d=addD(c.start,i);if(d>today())break;days++;if(T[4](d))n++}
 const left=win-days;return{T,n,goal:T[3],win,days,left,done:n>=T[3],failed:n<T[3]&&n+left<T[3]}}
function chCheck(){let ch=false;chL().forEach(c=>{if(c.end)return;const p=chProg(c);if(!p)return;if(p.done){c.end=today();c.ok=true;ch=true;try{playOnce('anim-flag',260);sfx('sfx-celebrate',.7)}catch(e){}toast(`🏆 Challenge complete: ${p.T[1]}!`)}else if(p.failed){c.end=today();c.ok=false;ch=true}});if(ch)save()}
function vChal(){chCheck();const A=chL().filter(c=>!c.end),D=chL().filter(c=>c.end).slice(-8).reverse();
 $('#bodyc').innerHTML=`<p class="mut" style="margin:0 0 10px;overflow:hidden">${sprigPose('flag',64)}Pick a challenge. Days count automatically from what you log, and you get a little slack for missed days.</p>
 ${A.map(c=>{const p=chProg(c);return`<div class="card"><div class="ex-top"><h3>${chBadge(c.k,40)||p.T[2]+' '}${esc(p.T[1])}</h3><span class="lab">${p.n}/${p.goal}</span></div><div class="bar" style="margin:8px 0"><i style="width:${Math.round(p.n/p.goal*100)}%;background:var(--ok)"></i></div>
  <p class="lab" style="margin:0">Today: ${p.T[4](today())?'✅ done':'not yet'} · ${p.left} day${p.left===1?'':'s'} left to finish</p><button class="ghost lab" data-act="chquit" data-id="${esc(c.id)}" style="margin-top:4px;padding-left:0">Give up</button></div>`}).join('')}
 <div class="card"><h3>Start a challenge</h3>${CHAL.filter(T=>!A.some(c=>c.k===T[0])).map(T=>`<div class="row" style="justify-content:space-between;flex-wrap:nowrap;border-top:1px solid var(--line);padding:8px 0"><span style="display:flex;align-items:center">${chBadge(T[0],40)||T[2]+' '}<span><b style="font-weight:600">${esc(T[1])}</b><br><span class="lab">${T[3]} ${['work12','med10','yoga10'].includes(T[0])?'times':'days'} within ${T[5]||Math.round(T[3]*1.25)} days</span></span></span><button data-act="chgo" data-k="${T[0]}">Start</button></div>`).join('')}</div>
 ${D.length?`<div class="card"><h3>Past challenges</h3>${D.map(c=>{const T=CHAL.find(x=>x[0]===c.k);return T?`<p style="margin:6px 0">${c.ok?chBadge(c.k,28)||'🏆 ':'· '}${esc(T[1])} <span class="lab">${c.ok?'completed':'ended'} ${fmtDs(c.end)}</span></p>`:''}).join('')}</div>`:''}`}

const CHB={steps8k:'steps',sleep7:'sleep',med10:'meditate',sugar:'sugar',prot:'protein',work12:'workouts',water:'water',food30:'foodlog',day20:'daylight',dry30:'dry',yoga10:'yoga'};
const chBadge=(k,sz)=>CHB[k]?`<img src="img/art/badge-ch-${CHB[k]}.webp" alt="" style="width:${sz}px;height:${sz}px;vertical-align:middle;margin-right:6px">`:'';
const sprigPose=(n,h)=>`<img src="img/art/sprig-${n}.webp" alt="" style="float:right;height:${h||72}px;margin:-6px 0 4px 10px" draggable="false">`;
/* ================= Doctor visit report (PDF) ================= */
function pdfMake(pages){const enc=s=>String(s).replace(/[’‘]/g,"'").replace(/[“”]/g,'"').replace(/[–—]/g,'-').replace(/·/g,'-').replace(/[^\x20-\x7E]/g,'').replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)');
 const objs=[];const add=s=>{objs.push(s);return objs.length};const cat=add(''),pagesI=add(''),f1=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>'),f2=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
 const kids=pages.map(ops=>{const body=ops.map(o=>o.t==='text'?`BT /${o.b?'F2':'F1'} ${o.s} Tf ${o.c||'0.23 0.16 0.13'} rg ${o.x} ${o.y} Td (${enc(o.v)}) Tj ET`:o.t==='line'?`${o.c||'0.85 0.8 0.75'} RG ${o.w||1} w ${o.x1} ${o.y1} m ${o.x2} ${o.y2} l S`:o.t==='poly'?`${o.c} RG ${o.w||1.5} w ${o.p.map((q,i)=>q[0].toFixed(1)+' '+q[1].toFixed(1)+(i?' l':' m')).join(' ')} S`:o.t==='rect'?`${o.c} rg ${o.x} ${o.y} ${o.w} ${o.h} re f`:'').join('\n');
  const c=add(`<< /Length ${body.length} >>\nstream\n${body}\nendstream`);return add(`<< /Type /Page /Parent ${pagesI} 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${f1} 0 R /F2 ${f2} 0 R >> >> /Contents ${c} 0 R >>`)});
 objs[cat-1]=`<< /Type /Catalog /Pages ${pagesI} 0 R >>`;objs[pagesI-1]=`<< /Type /Pages /Kids [${kids.map(k=>k+' 0 R').join(' ')}] /Count ${kids.length} >>`;
 let out='%PDF-1.4\n';const off=[];objs.forEach((o,i)=>{off.push(out.length);out+=`${i+1} 0 obj\n${o}\nendobj\n`});const xr=out.length;
 out+=`xref\n0 ${objs.length+1}\n0000000000 65535 f \n`+off.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<< /Size ${objs.length+1} /Root ${cat} 0 R >>\nstartxref\n${xr}\n%%EOF`;return out}
function doctorPdf(days){days=days||90;const from=addD(today(),-days+1),inR=d=>d>=from&&d<=today(),P=[];let ops=[],y=750;const BR='0.76 0.25 0.11';
 const np=()=>{P.push(ops);ops=[];y=750};const need=h=>{if(y-h<50)np()};const T=(v,s=10,b,x=50,c)=>{need(s+6);ops.push({t:'text',v,s,b,x,y,c});y-=s+5};
 const H=v=>{need(40);y-=8;T(v,13,true,50,BR);ops.push({t:'line',x1:50,y1:y+6,x2:562,y2:y+6});y-=8};
 const row=(cells,xs,b)=>{need(16);cells.forEach((v,i)=>ops.push({t:'text',v,s:10,b,x:xs[i],y}));y-=14};
 const chart=(L,lab,goal)=>{if(L.length<2)return;need(110);const x0=60,x1=550,yb=y-90,yt=y-10,lo=Math.min(...L.map(p=>p.y),goal??Infinity),hi=Math.max(...L.map(p=>p.y),goal??-Infinity),r=(hi-lo)||1,t0=new Date(L[0].d).getTime(),t1=new Date(L[L.length-1].d).getTime()||t0+1;
  const X=d=>x0+(x1-x0)*((new Date(d).getTime()-t0)/((t1-t0)||1)),Y=v=>yb+(yt-yb)*((v-lo)/r);ops.push({t:'line',x1:x0,y1:yb,x2:x1,y2:yb});if(goal!=null)ops.push({t:'line',x1:x0,y1:Y(goal),x2:x1,y2:Y(goal),c:'0.5 0.65 0.48'});
  ops.push({t:'poly',p:L.map(q=>[X(q.d),Y(q.y)]),c:BR,w:1.8});ops.push({t:'text',v:String(Math.round(hi)),s:8,x:40,y:yt-3});ops.push({t:'text',v:String(Math.round(lo)),s:8,x:40,y:yb});ops.push({t:'text',v:lab,s:8,x:x0,y:yb-12});y=yb-24};
 const E=st.ecard||{},nm=E.name||'';T('Health summary for my doctor',18,true,50,BR);T(`${nm?nm+' - ':''}${fmtDs(from)} to ${fmtDs(today())} (last ${days} days) - from the Littlespring app`,10,false,50,'0.45 0.4 0.36');
 if(E.dob||E.allergies||E.conditions){T((E.dob?'Born '+E.dob+'   ':'')+(E.allergies?'Allergies: '+E.allergies:''),10)}if(E.conditions)T('Conditions: '+E.conditions,10);
 H('Medicines and supplements');const M=(st.meds||[]).filter(m=>!m.off);if(M.length){M.forEach(m=>T(`- ${m.name}${m.dose?' '+m.dose:''} (${(m.when||['am']).map(s=>SLOTN[s]).join(', ')})`));const a=medAdh(Math.min(30,days));if(a!=null)T(`Taken as planned: ${Math.round(a*100)}% of doses in the last ${Math.min(30,days)} days`,10,false,50,'0.45 0.4 0.36')}else T('None recorded');
 H('Blood pressure and heart rate');const BPx=(st.vitals||[]).filter(v=>v.t==='bp'&&inR(v.d)).sort((a,b)=>a.d<b.d?-1:1);
 if(BPx.length){const av=k=>Math.round(BPx.reduce((a,v)=>a+(+v[k]||0),0)/BPx.length);T(`${BPx.length} readings. Average ${av('v')}/${av('v2')} mmHg. Highest ${Math.max(...BPx.map(v=>v.v))}/${Math.max(...BPx.map(v=>v.v2))}, lowest ${Math.min(...BPx.map(v=>v.v))}/${Math.min(...BPx.map(v=>v.v2))}.`);
  row(['Date','Top','Bottom','Pulse'],[50,200,270,350],true);BPx.slice(-12).forEach(v=>row([fmtDs(v.d),String(v.v),String(v.v2),v.hr?String(v.hr):''],[50,200,270,350]));chart(BPx.map(v=>({d:v.d,y:+v.v})),'Top number (systolic) over time',120)}else T('No blood pressure readings in this period.');
 const HRx=(st.vitals||[]).filter(v=>v.t==='hr'&&inR(v.d)).sort((a,b)=>a.d<b.d?-1:1);if(HRx.length)T(`Resting heart rate: average ${Math.round(HRx.reduce((a,v)=>a+v.v,0)/HRx.length)} bpm over ${HRx.length} days (latest ${HRx[HRx.length-1].v} on ${fmtDs(HRx[HRx.length-1].d)}).`);
 H('Lab results');const LB=(st.vitals||[]).filter(v=>v.t!=='bp'&&v.t!=='hr');if(LB.length){row(['Test','Latest','Date','Previous','Typical'],[50,210,280,370,450],true);
  const keys=[...new Set(LB.map(v=>v.t==='custom'?'c:'+v.name:v.t))];keys.forEach(k=>{const L=LB.filter(v=>(v.t==='custom'?'c:'+v.name:v.t)===k).sort((a,b)=>a.d<b.d?-1:1),x=L[L.length-1],p=L[L.length-2],lab=k.startsWith('c:')?[k,x.name,x.unit,null,'']:LABN[k]||[k,k,'',null,''];
   row([lab[1].slice(0,30),`${x.v} ${lab[2]||''}`,fmtDs(x.d),p?`${p.v} (${fmtDs(p.d)})`:'',String(lab[4]||'').slice(0,22)],[50,210,280,370,450])})}else T('None recorded.');
 H('Weight, sleep and activity');const W=st.weights.filter(w=>inR(w.d)).sort((a,b)=>a.d<b.d?-1:1),u=st.settings.unit||'lb';
 if(W.length)T(`Weight: ${W[0].w} ${u} on ${fmtDs(W[0].d)} to ${W[W.length-1].w} ${u} on ${fmtDs(W[W.length-1].d)} (${(W[W.length-1].w-W[0].w>0?'+':'')+(Math.round((W[W.length-1].w-W[0].w)*10)/10)} ${u}).`);chart(W.map(w=>({d:w.d,y:+w.w})),'Weight over time',null);
 const SL=st.sleep.filter(s=>inR(s.d));if(SL.length)T(`Sleep: average ${(SL.reduce((a,s)=>a+(+s.h||0),0)/SL.length).toFixed(1)} hours over ${SL.length} nights; ${SL.filter(s=>s.h<6).length} nights under 6 hours.`);
 const stp=Object.entries((st.hub||{}).steps||{}).filter(([d])=>inR(d));if(stp.length)T(`Steps: average ${Math.round(stp.reduce((a,[d,v])=>a+v,0)/stp.length).toLocaleString()} a day over ${stp.length} days.`);
 const S=sessions().filter(s=>inR(s.date));T(`Workouts: ${S.filter(s=>!s.cardio).length} strength, ${S.filter(s=>s.cardio&&s.cardio.kind==='Yoga').length} yoga, ${S.filter(s=>s.cardio&&s.cardio.kind!=='Yoga').length} cardio sessions.`);
 H('Pain');const PN=S.filter(s=>s.pain||s.back!=null);if(PN.length){const by={};PN.forEach(s=>Object.entries(s.pain||{'Lower back':s.back}).forEach(([k,v])=>{if(v!=null)(by[k]=by[k]||[]).push(+v)}));Object.entries(by).forEach(([k,v])=>T(`${k}: average ${(v.reduce((a,b)=>a+b,0)/v.length).toFixed(1)}/10 during ${v.length} workouts, highest ${Math.max(...v)}/10.`))
  ;const PL=PN.slice().reverse().map(s=>({d:s.date,y:sessPain(s)??0}));chart(PL,'Pain during workouts (0-10)',null)}else T('No pain logged during workouts.');
 const SY=symL().filter(s=>inR(s.d));if(SY.length){H('Symptoms');const c={};SY.forEach(s=>{c[s.k]=(c[s.k]||0)+1});Object.entries(c).forEach(([k,n])=>T(`${k}: ${n} day${n>1?'s':''}`))}
 const mo=(st.moods||[]).filter(m=>inR(m.d)&&m.m);if(mo.length){H('Mood');T(`Average mood ${(mo.reduce((a,m)=>a+m.m,0)/mo.length).toFixed(1)} of 5 over ${mo.length} days.`)}
 y-=10;T('Recorded by the patient in a wellness app. Values are self-reported or from consumer devices, not clinical measurements.',8,false,50,'0.5 0.45 0.4');np();return pdfMake(P)}
async function shareFile(name,mime,text){const b64=btoa(text);
 if(typeof NATIVE!=='undefined'&&NATIVE){try{const w=await nat('Filesystem','writeFile',{path:name,data:b64,directory:'CACHE'});await nat('Share','share',{title:name,url:w.uri,dialogTitle:'Share or save'});return}catch(e){toast('Sharing needs the latest app update');return}}
 const blob=new Blob([Uint8Array.from(text,c=>c.charCodeAt(0))],{type:mime}),file=new File([blob],name,{type:mime});
 if(navigator.canShare&&navigator.canShare({files:[file]})){try{await navigator.share({files:[file],title:name});return}catch(e){if(e&&e.name==='AbortError')return}}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
function doctorHTML(){return`<div class="card" style="overflow:hidden">${sprigPose('doctor')}<h3>🩺 Doctor visit report</h3><p class="lab" style="margin:4px 0 8px">A PDF with your blood pressure, heart rate, labs, meds, weight, sleep, activity, pain and symptoms. Bring it to appointments or send it to your doctor’s office.</p><div class="row" style="gap:6px">${[30,90,365].map(n=>`<button ${n===90?'class="pri"':''} data-act="docpdf" data-n="${n}">Last ${n===365?'year':n+' days'}</button>`).join('')}</div></div>`}

/* ================= events ================= */
V0.addEventListener('click',async ev=>{const b=ev.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='havedel'){const L=haveList().slice();L.splice(+b.dataset.i,1);st.settings.have=L;save();render();return}
 if(a==='haveclr'){st.settings.have=[];save();render();return}
 if(a==='bpstart'){st.backProg={start:today(),wk:1,since:Date.now()};save();render();toast('Program started. Week 1: calm and move');return}
 if(a==='bpstop'){if(!await ask(BP()&&BP().done?'Start the 8-week program over?':'Stop the back-care program? Your progress will be cleared.',BP()&&BP().done?'Start over':'Stop'))return;st.backProg=BP()&&BP().done?{start:today(),wk:1,since:Date.now()}:null;save();render();return}
 if(a==='bpgo'){if(draft&&!await ask('You have a workout in progress. Replace it with the back-care session?','Replace'))return;const P=BP();P.msg=null;startDraft({name:bpName(P.wk),ex:bpEx(P.wk)});draft.wu='done';lsSet(LSD,draft);save();go('workout');return}
 if(a==='symtap'){const k=b.dataset.k,d=today(),L=symL(),t=L.find(s=>s.d===d&&s.k===k);if(!t)L.push({id:nid(),d,k,sev:1});else if(t.sev<3)t.sev++;else st.symptoms=L.filter(s=>s!==t);save();render();return}
 if(a==='chgo'){chL().push({id:nid(),k:b.dataset.k,start:today()});save();render();toast('Challenge started. You’ve got this!');return}
 if(a==='chquit'){if(!await ask('Give up this challenge?','Give up'))return;const c=chL().find(x=>x.id===b.dataset.id);if(c){c.end=today();c.ok=false}save();render();return}
 if(a==='docpdf'){try{const pdf=doctorPdf(+b.dataset.n||90);await shareFile('Littlespring-health-summary-'+today()+'.pdf','application/pdf',pdf)}catch(e){toast('Couldn’t make the report: '+(e.message||e))}return}});
V0.addEventListener('submit',ev=>{const id=ev.target.id;
 if(id==='havef'){ev.preventDefault();const v=$('#haven').value.split(',').map(x=>x.trim().toLowerCase().slice(0,40)).filter(Boolean);if(!v.length)return;st.settings.have=[...new Set([...haveList(),...v])].slice(0,60);cookOpen=true;save();render();setTimeout(()=>$('#haven')?.focus(),30);return}
 if(id==='symf'){ev.preventDefault();const k=$('#symn').value.trim().slice(0,30);if(!k)return;symL().push({id:nid(),d:today(),k,sev:1});save();render()}});

/* ================= Recipe generator ================= */
const RG_STY={bowl:['Bowl',/bowl/i],tacos:['Tacos',/taco/i],pasta:['Pasta',/pasta|penne|spaghetti|rotini|linguine|rigatoni|orzo|fusilli|farfalle|lasagna|macaroni|mac and|fettuccine|carbonara|noodle/i],stir:['Stir-fry',/stir-fry|fried rice|lo mein|mongolian|beef and broccoli/i],sheet:['Sheet-pan',/sheet-pan|roast/i],soup:['Soup or chili',/soup|chili|stew/i],salad:['Salad',/salad/i],wrap:['Wrap or sandwich',/wrap|sandwich|pita|burger|melt|toast|quesadilla|dip/i],oats:['Oats',/oat/i],smoothie:['Smoothie or shake',/smoothie|shake/i],eggs:['Eggs',/omelet|scramble|frittata|egg muffin|egg/i],pizza:['Pizza',/pizza/i]};
const RG_PRO={chicken:['Chicken',/chicken/i],beef:['Beef or steak',/\bbeef|steak|burger|cheesesteak/i],turkey:['Turkey',/turkey/i],pork:['Pork',/\bpork|ham\b|bacon|carnitas|sausage/i],salmon:['Salmon',/salmon/i],shrimp:['Shrimp',/shrimp/i],fish:['White fish',/\bcod\b|tilapia|fish|tuna/i],tofu:['Tofu or tempeh',/tofu|tempeh/i],beans:['Beans or lentils',/bean|chickpea|lentil|hummus|falafel/i],egg:['Eggs',/\beggs?\b|omelet|frittata/i]};
let RG={meal:'',sty:'',pro:'',kc:'',pr:'',treat:'any',pick:null,seen:[]};
function rgMatches(){return allRecipes().filter(r=>{if(typeof fitsDiet==='function'&&!fitsDiet(r))return false;if(isNope(r)||(typeof hasDislike==='function'&&hasDislike(r)))return false;
 const T=r.name+' '+r.ing.map(i=>i.n).join(' '),tr=xTags(r.tags).includes('treat');
 if(RG.treat==='no'&&tr)return false;if(RG.treat==='only'&&!tr)return false;if(RG.meal&&r.meal!==RG.meal)return false;
 if(RG.sty&&!RG_STY[RG.sty][1].test(r.name))return false;if(RG.pro&&!RG_PRO[RG.pro][1].test(T))return false;
 if(RG.kc&&r.k>+RG.kc)return false;if(RG.pr&&r.p<+RG.pr)return false;return true})}
function rgHTML(){const o=(m,v)=>Object.entries(m).map(([k,x])=>`<option value="${k}" ${v===k?'selected':''}>${esc(Array.isArray(x)?x[0]:x)}</option>`).join(''),
 sel=(id,lab,opts)=>`<label class="lab" style="display:block">${lab}<select id="${id}" data-rg="${id.slice(2)}" style="width:100%;margin-top:2px">${opts}</select></label>`,
 n=rgMatches().length,r=RG.pick&&recipeById(RG.pick);
 return`<details class="card" id="rgbox" ${RG.open?'open':''}><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;gap:8px;list-style:none"><b style="font-size:17px">🎲 Recipe generator</b><span class="lab" style="margin-left:auto">${allRecipes().length.toLocaleString()} recipes</span></summary>
 <p class="lab" style="margin:4px 0 8px">Pick what you’re in the mood for, or leave it on Any, and get a recipe that fits your diet and dislikes.</p>
 <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">${sel('rgmeal','Meal',`<option value="">Any</option>${o({b:'Breakfast',l:'Lunch',d:'Dinner',s:'Snack'},RG.meal)}`)}${sel('rgsty','Style',`<option value="">Any</option>${o(RG_STY,RG.sty)}`)}
 ${sel('rgpro','Protein',`<option value="">Any</option>${o(RG_PRO,RG.pro)}`)}${sel('rgkc','Calories',`<option value="">Any</option>${o({300:'Up to 300',400:'Up to 400',500:'Up to 500',600:'Up to 600',800:'Up to 800'},RG.kc)}`)}
 ${sel('rgpr','Protein amount',`<option value="">Any</option>${o({15:'15 g+',25:'25 g+',35:'35 g+',45:'45 g+'},RG.pr)}`)}${sel('rgtreat','Comfort food',o({any:'Include',no:'Leave out',only:'Only comfort food'},RG.treat))}</div>
 <button class="pri" data-act="rggo" style="width:100%;margin-top:10px" ${n?'':'disabled'}>${n?`🎲 Generate (${n} match${n===1?'':'es'})`:'No recipes match. Try Any on something.'}</button>
 ${r?`<div class="card" style="margin:10px 0 0;background:var(--bg2,#fff6ee)"><div class="lab">${esc(MEALN[r.meal]||'')}${xTags(r.tags).includes('treat')?' · Comfort food':''}</div><h3 style="margin:2px 0 6px">${esc(r.name)}</h3>
  <div class="lab" style="margin-bottom:8px"><b>${r.k} kcal</b> · ${r.p} g protein${r.c!=null?` · ${r.c} g carbs`:''}${r.f!=null?` · ${r.f} g fat`:''} · ${r.mins} min</div>
  <div class="row"><button class="pri" data-act="mopen" data-id="${esc(r.id)}">Open recipe</button><button data-act="rggo">Another one</button></div></div>`:''}</details>`}
document.addEventListener('change',e=>{const s=e.target.closest('[data-rg]');if(!s)return;RG[s.dataset.rg]=s.value;RG.pick=null;RG.seen=[];const b=$('#rgbox');if(b)b.outerHTML=rgHTML()});
document.addEventListener('toggle',e=>{if(e.target.id==='rgbox')RG.open=e.target.open},true);
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act="rggo"]');if(!b)return;let L=rgMatches();if(!L.length)return;
 let C=L.filter(r=>!RG.seen.includes(r.id));if(!C.length){RG.seen=[];C=L}const r=C[Math.floor(Math.random()*C.length)];RG.pick=r.id;RG.seen.push(r.id);RG.open=true;const x=$('#rgbox');if(x)x.outerHTML=rgHTML()});
