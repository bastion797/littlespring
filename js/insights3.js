/* Littlespring · Connections with timing and context (12.65).
   - sleep schedule: nights on your usual times vs nights an hour or more off, and context for "lower mood after long nights"
   - meal timing: eating close to bedtime, eating window, a late first meal → sleep, energy, mood, next-morning weight
   - cycle (when cycle tracking is on): the week before your period vs the rest of the cycle
   - symptoms and daily health notes: how they line up with sleep, timing, drinks and your cycle
   Body › Care gets "How's your body today?" (symptoms with time + a private note for the day). */

/* which part of the cycle a past day was in (only from real logged periods) */
function cyPhaseOn(d){if(typeof cyOn!=='function'||!cyOn())return null;const P=cyPeriods();if(P.length<2)return null;const S=cyStats();
 let i=-1;for(let k=0;k<P.length;k++)if(P[k].s<=d)i=k;if(i<0)return null;const p=P[i],nx=P[i+1]?P[i+1].s:addD(p.s,S.cl),day=cyGap(p.s,d)+1;
 if(cyGap(p.s,d)>60)return null;if(d<=p.e)return'period';if(cyGap(d,nx)<=7&&cyGap(d,nx)>=1)return'pre';const ov=addD(nx,-14);if(d>=addD(ov,-5)&&d<=addD(ov,1))return'fertile';return d<ov?'foll':'lut'}

const healthNotes=()=>st.healthNotes||(st.healthNotes=[]);

let ins3Gen=0,ins3C=null;{const _s=save;save=function(){ins3Gen++;insCache=null;return _s.apply(this,arguments)}}
{const _i=insights;insights=function(){const base=_i.apply(this,arguments);if(base.__t)return base;const ck=ins3Gen+'|'+today()+'|'+st.food.length+'|'+st.sleep.length;if(ins3C&&ins3C.k===ck)return ins3C.v;try{
 const avg=a=>a.reduce((x,y)=>x+y,0)/a.length,out=[],D=[];for(let i=0;i<60;i++)D.push(addD(today(),-i));
 const cmp=(A,B,min,mk)=>{if(A.length>=3&&B.length>=3){const a=avg(A),b=avg(B);if(Math.abs(a-b)>=min)out.push(mk(a,b,A.length,B.length))}};
 const mo=d=>(st.moods||[]).find(x=>x.d===d)||{},M=d=>+mo(d).m||null,E=d=>+mo(d).e||null,sl=d=>st.sleep.find(x=>x.d===d),Q=d=>{const x=sl(d);return x&&x.q?+x.q:null};
 const off=Object.fromEntries(D.map(d=>[d,slOff(d)]));const on=d=>slSteady(off[d]),offs=d=>slOffSched(off[d]);
 const f1=v=>v.toFixed(1);
 // 1. sleep schedule → mood, energy, how rested
 cmp(D.filter(d=>on(d)&&M(d)).map(M),D.filter(d=>offs(d)&&M(d)).map(M),.4,(a,b)=>({i:'🕰️',t:a>b?`Your mood is better after nights on your usual schedule (${f1(a)} vs ${f1(b)} out of 5) than after nights an hour or more off.`:`Nights off your usual schedule haven’t lowered your mood so far.`,g:a>b,s:Math.abs(a-b)/.4+.3}));
 cmp(D.filter(d=>on(d)&&E(d)).map(E),D.filter(d=>offs(d)&&E(d)).map(E),.4,(a,b)=>({i:'🕰️',t:a>b?`You have more energy after nights on your usual schedule (${f1(a)} vs ${f1(b)} out of 5).`:`Nights off your usual schedule haven’t cost you energy so far.`,g:a>b,s:Math.abs(a-b)/.4+.3}));
 cmp(D.filter(d=>on(d)&&Q(d)).map(Q),D.filter(d=>offs(d)&&Q(d)).map(Q),.4,(a,b)=>({i:'🛏️',t:a>b?`You wake up more rested when you keep your usual bedtime and wake-up (${f1(a)} vs ${f1(b)} out of 5).`:`Shifting your schedule hasn’t made you feel less rested so far.`,g:a>b,s:Math.abs(a-b)/.4+.2}));
 // sleeping in specifically (woke an hour+ later than usual)
 cmp(D.filter(d=>off[d]&&off[d].wake>=60&&(M(d)||E(d))).map(d=>E(d)||M(d)),D.filter(d=>on(d)&&(M(d)||E(d))).map(d=>E(d)||M(d)),.4,(a,b)=>({i:'⏰',t:a<b?`Sleeping in an hour or more past your usual wake-up comes with lower energy (${f1(a)} vs ${f1(b)}), even with the extra sleep.`:`Sleeping in hasn’t made you feel worse so far.`,g:a<b,s:Math.abs(a-b)/.4}));
 // 2. meal timing
 const LE={},late=d=>d in LE?LE[d]:(LE[d]=lateEat(d)),nx=d=>addD(d,1);
 cmp(D.filter(d=>late(d)===true&&sl(nx(d))).map(d=>+sl(nx(d)).h),D.filter(d=>late(d)===false&&sl(nx(d))).map(d=>+sl(nx(d)).h),.3,(a,b)=>({i:'🍽️',t:a<b?`When you eat within 2 hours of bed you sleep about ${Math.round((b-a)*60)} minutes less.`:`Eating close to bedtime hasn’t cut your sleep so far.`,g:a<b,s:Math.abs(a-b)/.3}));
 cmp(D.filter(d=>late(d)===true&&Q(nx(d))).map(d=>Q(nx(d))),D.filter(d=>late(d)===false&&Q(nx(d))).map(d=>Q(nx(d))),.4,(a,b)=>({i:'🍽️',t:a<b?`You wake up less rested after eating close to bedtime (${f1(a)} vs ${f1(b)} out of 5).`:`Late eating hasn’t made you feel less rested so far.`,g:a<b,s:Math.abs(a-b)/.4}));
 cmp(D.filter(d=>late(d)===true&&E(nx(d))).map(d=>E(nx(d))),D.filter(d=>late(d)===false&&E(nx(d))).map(d=>E(nx(d))),.4,(a,b)=>({i:'🍽️',t:a<b?`Your energy is lower the day after eating close to bedtime (${f1(a)} vs ${f1(b)}).`:`Late eating hasn’t lowered your next-day energy so far.`,g:a<b,s:Math.abs(a-b)/.4}));
 const W=Object.fromEntries((st.weights||[]).map(w=>[w.d,+w.w])),wch=d=>W[d]!=null&&W[nx(d)]!=null?W[nx(d)]-W[d]:null,u=st.settings.unit==='kg'?'kg':'lb',wmin=u==='kg'?.15:.3;
 cmp(D.filter(d=>late(d)===true&&wch(d)!=null).map(wch),D.filter(d=>late(d)===false&&wch(d)!=null).map(wch),wmin,(a,b)=>({i:'⚖️',t:a>b?`The scale reads about ${(a-b).toFixed(1)} ${u} higher the next morning after eating close to bedtime. That’s mostly food and water still in you, not fat.`:`Late eating hasn’t moved your next-morning weight so far.`,g:a>b,s:Math.abs(a-b)/wmin}));
 const ED=Object.fromEntries(D.map(d=>[d,eatDay(d)]));
 cmp(D.filter(d=>ED[d]&&ED[d].win<=12).map(d=>ED[d].k),D.filter(d=>ED[d]&&ED[d].win>=14).map(d=>ED[d].k),150,(a,b)=>({i:'⏱️',t:a<b?`On days you eat within a 12-hour window you take in about ${Math.round(b-a)} fewer calories than on long eating days.`:`A shorter eating window hasn’t changed your calories so far.`,g:a<b,s:Math.abs(a-b)/150}));
 cmp(D.filter(d=>ED[d]&&ED[d].first<=600&&E(d)).map(E),D.filter(d=>ED[d]&&ED[d].first>=720&&E(d)).map(E),.4,(a,b)=>({i:'🍳',t:a>b?`Your energy is higher on days you eat by 10 am (${f1(a)} vs ${f1(b)}) than when your first meal is after noon.`:`A later first meal hasn’t lowered your energy so far.`,g:a>b,s:Math.abs(a-b)/.4}));
 cmp(D.filter(d=>ED[d]&&ED[d].first<=600&&M(d)).map(M),D.filter(d=>ED[d]&&ED[d].first>=720&&M(d)).map(M),.4,(a,b)=>({i:'🍳',t:a>b?`Your mood is better on days you eat by 10 am (${f1(a)} vs ${f1(b)}).`:`A later first meal hasn’t lowered your mood so far.`,g:a>b,s:Math.abs(a-b)/.4}));
 // weigh-in times
 const WT=(st.weights||[]).filter(w=>w.t&&w.d>=addD(today(),-30)).map(w=>hm2m(w.t));if(WT.length>=5){const sd=tmSD(WT);if(sd>=120)out.push({i:'⚖️',t:`Your weigh-ins happen at very different times of day. Weighing at the same time each morning makes your trend much clearer.`,g:false,s:1})}
 // 3. cycle
 const ph=Object.fromEntries(D.map(d=>[d,cyPhaseOn(d)]));if(Object.values(ph).some(Boolean)){const pre=d=>ph[d]==='pre',rest=d=>ph[d]&&ph[d]!=='pre';
  cmp(D.filter(d=>pre(d)&&M(d)).map(M),D.filter(d=>rest(d)&&M(d)).map(M),.4,(a,b)=>({i:'🌸',t:a<b?`Your mood dips in the week before your period (${f1(a)} vs ${f1(b)} out of 5). Planning lighter days then may help.`:`Your mood is steady in the week before your period.`,g:a<b,s:Math.abs(a-b)/.4+.2}));
  cmp(D.filter(d=>pre(d)&&E(d)).map(E),D.filter(d=>rest(d)&&E(d)).map(E),.4,(a,b)=>({i:'🌸',t:a<b?`Your energy is lower in the week before your period (${f1(a)} vs ${f1(b)}).`:`Your energy holds up in the week before your period.`,g:a<b,s:Math.abs(a-b)/.4+.2}));
  cmp(D.filter(d=>pre(d)&&sl(d)).map(d=>+sl(d).h),D.filter(d=>rest(d)&&sl(d)).map(d=>+sl(d).h),.3,(a,b)=>({i:'🌸',t:a<b?`You sleep about ${Math.round((b-a)*60)} minutes less in the week before your period.`:`You sleep about ${Math.round((a-b)*60)} minutes more in the week before your period.`,g:true,s:Math.abs(a-b)/.3}));
  const K=d=>{const F=st.food.filter(f=>f.d===d);return F.length?F.reduce((a,f)=>a+(+f.k||0),0):null};
  cmp(D.filter(d=>pre(d)&&K(d)).map(K),D.filter(d=>rest(d)&&K(d)).map(K),150,(a,b)=>({i:'🌸',t:a>b?`You eat about ${Math.round(a-b)} more calories a day in the week before your period. That’s common and nothing to fight.`:`Your calories stay about the same through your cycle.`,g:a>b,s:Math.abs(a-b)/150}))}
 // 4. symptoms: each one against a few likely factors
 const SY=st.symptoms||[],ks=[...new Set(SY.map(s=>s.k))],logged=D.filter(d=>st.food.some(f=>f.d===d)||sl(d)||mo(d).m);
 const FAC=[['after a short night',d=>{const x=sl(d);return x?x.h<6.5:null}],['after a night off your usual schedule',d=>off[d]?slOffSched(off[d]):null],['after eating close to bedtime',d=>late(addD(d,-1))],
  ['after drinking',d=>{const h=(st.habits||{})[addD(d,-1)];return h?(+h.dr||0)>0:null}],['in the week before your period',d=>ph[d]?ph[d]==='pre':null]];
 ks.forEach(k=>{const hit=new Set(SY.filter(s=>s.k===k).map(s=>s.d));if([...hit].filter(d=>D.includes(d)).length<3)return;
  FAC.forEach(([fl,fn])=>{const yes=logged.filter(d=>fn(d)===true),no=logged.filter(d=>fn(d)===false);if(yes.length<3||no.length<3)return;
   const wy=yes.filter(d=>hit.has(d)).length,wn=no.filter(d=>hit.has(d)).length,ry=wy/yes.length,rn=wn/no.length;
   if(wy>=2&&ry-rn>=.2&&ry>=1.5*rn)out.push({i:'🩺',t:`${k} showed up on ${wy} of ${yes.length} days ${fl}, compared with ${wn} of ${no.length} other days.`,g:true,s:(ry-rn)/.2})})});
 // 5. long-night context: when "lower mood after long nights" shows, explain what else was going on
 base.forEach(x=>{if(!/^Oddly, your mood is a bit lower after long nights/.test(x.t))return;const L=D.filter(d=>sl(d)&&+sl(d).h>=7&&M(d));if(L.length<3)return;
  const afterShort=L.filter(d=>{const p=sl(addD(d,-1));return p&&+p.h<6.5}).length,offN=L.filter(d=>slOffSched(off[d])).length;
  const c=[];if(offN/L.length>=.34)c.push(`${offN} of those ${L.length} long nights started or ended an hour or more off your usual times, which can leave you groggy.`);
  if(afterShort/L.length>=.34)c.push(`${afterShort} of them came right after a short night, so you may have been catching up.`);
  const on7=L.filter(d=>slSteady(off[d])).map(M);if(on7.length>=3)c.push(`Long nights on your usual schedule averaged a mood of ${f1(avg(on7))}.`);
  if(c.length)x.c=c});
 const v=base.concat(out).sort((x,y)=>(y.g-x.g)||(y.s-x.s));v.__t=1;v.__x=base.__x;ins3C={k:ck,b:base,v};return v}catch(e){console.error(e);return base}}}

/* the symptom finder also looks at timing and your cycle */
{const _sf=symFactors;symFactors=function(day){const f=_sf.apply(this,arguments);try{if(lateEat(addD(day,-1))===true)f.add('🌙 eating close to bedtime the night before');
 if(slOffSched(slOff(day)))f.add('🕰️ a night off your usual schedule');if(cyPhaseOn(day)==='pre')f.add('🌸 the week before your period')}catch(e){}return f}}

/* ---------- Body › Care: how's your body today ---------- */
function bodyTodayHTML(){const d=today(),N=healthNotes().find(x=>x.d===d),past=healthNotes().filter(x=>x.d<d&&x.n).sort((a,b)=>a.d<b.d?1:-1).slice(0,14);
 const T=(st.symptoms||[]).filter(s=>s.d===d);
 return symptomsHTML().replace('<h3>🔎 Symptoms</h3>','<h3>🩺 How’s your body today?</h3>').replace(/<form id="symf"/,(T.length?`<p class="lab" style="margin:6px 0 0">${T.map(s=>esc(s.k)+(s.t?' · '+esc(fmtHM(s.t)):'')).join(' &nbsp; ')}</p>`:'')+'<form id="symf"')
  .replace(/<\/div>$/,`<form id="hnf" style="margin-top:12px;border-top:1px solid var(--line);padding-top:10px"><label class="f" style="margin:0"><span>Today’s notes</span><textarea id="hnn" rows="3" maxlength="1000" placeholder="How you feel, a new medicine, anything to tell your doctor">${esc(N?N.n:'')}</textarea></label>
  <div class="row" style="gap:8px;margin-top:6px;align-items:center"><button class="pri">Save note</button>${N&&N.t?`<span class="lab"><span>Saved at</span> <span>${esc(fmtHM(N.t))}</span></span>`:''}</div></form>
  ${past.length?`<details style="margin-top:8px"><summary class="lab" style="cursor:pointer;min-height:44px;display:flex;align-items:center">Earlier notes (${past.length})</summary>${past.map(x=>`<div style="border-top:1px solid var(--line);padding:6px 0"><span class="lab">${esc(fmtD(x.d))}</span><div style="white-space:pre-wrap">${esc(x.n)}</div></div>`).join('')}</details>`:''}
  <p class="lab" style="margin:6px 0 0">Kept on this phone and in your encrypted sync. Patterns show up in Connections on the Hub.</p></div>`)}
{const _c=vCare;vCare=function(){const r=_c.apply(this,arguments);try{const c=$('#bodyc');if(c&&!c.querySelector('#hnf'))c.insertAdjacentHTML('afterbegin',bodyTodayHTML())}catch(e){console.error(e)}return r}}
document.addEventListener('submit',ev=>{if(ev.target.id!=='hnf')return;ev.preventDefault();const v=$('#hnn').value.trim().slice(0,1000),d=today(),L=healthNotes(),x=L.find(n=>n.d===d);
 if(!v){if(x)st.healthNotes=L.filter(n=>n!==x);save();render();toast('Note cleared');return}
 if(x){x.n=v;x.t=nowHM()}else L.push({id:nid(),d,n:v,t:nowHM()});save();render();toast('Note saved')},true);

/* ---------- the weekly check-in and week in review use timing too ---------- */
const TIMING_ICONS=['🕰️','⏰','🛏️','🍽️','⚖️','⏱️','🍳','🌸','🩺'];
{const _rd=recapData;recapData=function(ws,we){const R=_rd.apply(this,arguments);try{const D=[];for(let i=0;i<7;i++)D.push(addD(ws,i));
 const O=D.map(d=>slOff(d)).filter(Boolean);R.schedN=O.length;R.schedOn=O.filter(o=>Math.abs(o.bed)<=30&&Math.abs(o.wake)<=30).length;
 const LE=D.map(lateEat).filter(v=>v!=null);R.eatN=LE.length;R.lateN=LE.filter(Boolean).length;
 const top=insights().find(x=>x.g&&TIMING_ICONS.includes(x.i));R.timingTip=top?top.t:null;
 if(R.schedN>=4&&R.schedOn/R.schedN<.5&&(/^Keep the same rhythm|20 minutes earlier/.test(R.idea)))R.idea='Pick a bedtime and wake-up you can keep every night, even on weekends. Steady times help energy as much as extra hours.';
 else if(R.lateN>=3&&/^Keep the same rhythm/.test(R.idea))R.idea='Try finishing dinner 2 to 3 hours before bed on weeknights.'}catch(e){}return R}}
{const _ws=wgSuggest;wgSuggest=function(){const L=_ws.apply(this,arguments);try{const {ws,we}=recapWeek(),R=recapData(ws,we),T=[];
 if(R.schedN>=3&&R.schedOn<5)T.push({k:'sched',n:5,t:'Keep your usual bedtime and wake-up on 5 nights'});
 if(R.lateN>=2)T.push({k:'lateeat',n:5,t:'Finish eating 2 hours before bed on 5 days'});
 return L.slice(0,1).concat(T,L.slice(1))}catch(e){return L}}}
{const _wp=wgProgress;wgProgress=function(g){if(g.k!=='sched'&&g.k!=='lateeat')return _wp.apply(this,arguments);const D=[];for(let i=0;i<7;i++)D.push(addD(g.ws,i));
 if(g.k==='sched')return D.filter(d=>{const o=slOff(d);return o&&Math.abs(o.bed)<=30&&Math.abs(o.wake)<=30}).length;return D.filter(d=>lateEat(d)===false).length}}
{const _ci=checkinHTML;checkinHTML=function(){const h=_ci.apply(this,arguments);if(!h)return h;try{const {ws,we}=recapWeek(),R=recapData(ws,we),L=[];
 if(R.schedN)L.push(`🕰️ On your usual sleep schedule ${R.schedOn} of ${R.schedN} nights${R.eatN?`, ate close to bedtime on ${R.lateN} of ${R.eatN} days`:''}.`);
 else if(R.eatN)L.push(`🍽️ Ate close to bedtime on ${R.lateN} of ${R.eatN} days.`);
 if(R.timingTip)L.push('🔗 '+R.timingTip);
 return L.length?h.replace('</ul>',L.map(x=>`<li>${esc(x)}</li>`).join('')+'</ul>'):h}catch(e){return h}}}

/* ---------- monthly report: sleep schedule and meal timing ---------- */
{const _ms=monthStats;monthStats=function(m){const X=_ms.apply(this,arguments);try{const D=[];for(let d=m+'-01';d.slice(0,7)===m&&d<=today();d=addD(d,1))D.push(d);
 const O=D.map(slOff).filter(Boolean),B=st.sleep.filter(x=>D.includes(x.d)&&x.bed&&x.wake);X.schedN=O.length;X.schedOn=O.filter(o=>Math.abs(o.bed)<=30&&Math.abs(o.wake)<=30).length;
 X.bedU=B.length>=3?tmMed(B.map(bedM)):null;X.wakeU=B.length>=3?tmMed(B.map(wakeM)):null;
 const E=D.map(d=>[d,eatDay(d)]).filter(x=>x[1]);X.eatN=E.length;X.first=E.length>=3?tmMed(E.map(x=>x[1].first)):null;X.last=E.length>=3?tmMed(E.map(x=>x[1].last)):null;X.lateN=D.filter(d=>lateEat(d)===true).length}catch(e){}return X}}
{const _rl=repLines;repLines=function(m,X){const L=_rl.apply(this,arguments);try{const i=L.findIndex(x=>/Sleep/.test(x[0]));const add=[];
 if(X.bedU!=null)add.push(['🕰️ Usual bedtime',fmtHM(m2hm(X.bedU))],['🕰️ Usual wake-up',fmtHM(m2hm(X.wakeU))]);if(X.schedN)add.push(['🕰️ Nights on schedule',`${X.schedOn} of ${X.schedN}`]);
 if(X.first!=null)add.push(['⏱️ Usual first meal',fmtHM(m2hm(X.first))],['⏱️ Usual last meal',fmtHM(m2hm(X.last))]);if(X.eatN)add.push(['🌙 Late meals',`${X.lateN} of ${X.eatN} days`]);
 L.splice(i>=0?i+1:L.length,0,...add)}catch(e){}return L}}
