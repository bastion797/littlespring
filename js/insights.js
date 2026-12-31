/* Littlespring · Connections between areas (insights), weekly health score, and Sprig's suggestions on Home. */
const addD=(d,n)=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()+n);return iso(x)};
function dayRow(d){const F=st.food.filter(f=>f.d===d),sl=st.sleep.find(x=>x.d===d),mo=(st.moods||[]).find(x=>x.d===d),S=sessions().filter(s=>s.date===d),pn=S.map(sessPain).filter(v=>v!=null);
 return{d,food:F.length>0,kcal:F.reduce((a,f)=>a+(+f.k||0),0),prot:F.reduce((a,f)=>a+(+f.p||0),0),sugar:F.some(f=>f.sg!=null)?F.reduce((a,f)=>a+(+f.sg||0),0):null,
  sleep:sl?+sl.h:null,mood:mo&&mo.m?+mo.m:null,energy:mo&&mo.e?+mo.e:null,pain:pn.length?Math.max(...pn):null,work:S.length>0,
  out:typeof outMin==='function'?outMin(d):0,med:medLog().filter(x=>x.d===d).reduce((a,x)=>a+(+x.m||0),0),late:F.some(f=>f.t)?cafLate(d):null,drinks:+((st.habits||{})[d]||{}).dr||0,scr:!!((st.habits||{})[d]||{}).scr}}
let insCache=null;
function insights(){const key=st.food.length+'|'+st.sleep.length+'|'+(st.moods||[]).length+'|'+sessions().length+'|'+today()+'|'+JSON.stringify(st.habits||{}).length;if(insCache&&insCache.k===key)return insCache.v;
 const D=[];for(let i=0;i<60;i++)D.push(dayRow(addD(today(),-i)));const by=Object.fromEntries(D.map(r=>[r.d,r]));const nx=r=>by[addD(r.d,1)];
 const avg=a=>a.reduce((x,y)=>x+y,0)/a.length,out=[];
 const cmp=(A,B,min,mk)=>{if(A.length>=3&&B.length>=3){const a=avg(A),b=avg(B);if(Math.abs(a-b)>=min)out.push(mk(a,b))}};
 const sg=+st.settings.sugarT||40;
 // sleep → food, mood, pain
 cmp(D.filter(r=>r.sleep>=7&&r.food).map(r=>r.kcal),D.filter(r=>r.sleep!=null&&r.sleep<7&&r.food).map(r=>r.kcal),150,(a,b)=>({i:'😴',t:a<b?`After 7+ hours of sleep you eat about ${Math.round(b-a)} fewer calories than after short nights.`:`You eat about ${Math.round(a-b)} more calories after a full night of sleep.`,g:a<b,s:Math.abs(a-b)/150}));
 cmp(D.filter(r=>r.sleep>=7&&r.mood).map(r=>r.mood),D.filter(r=>r.sleep!=null&&r.sleep<7&&r.mood).map(r=>r.mood),.4,(a,b)=>({i:'😴',t:a>b?`Your mood is better after 7+ hours of sleep (${a.toFixed(1)} vs ${b.toFixed(1)} out of 5).`:`Oddly, your mood is a bit lower after long nights (${a.toFixed(1)} vs ${b.toFixed(1)}).`,g:a>b,s:Math.abs(a-b)/.4}));
 cmp(D.filter(r=>r.sleep>=7&&r.pain!=null).map(r=>r.pain),D.filter(r=>r.sleep!=null&&r.sleep<7&&r.pain!=null).map(r=>r.pain),.8,(a,b)=>({i:'🦴',t:a<b?`Pain during workouts is lower after 7+ hours of sleep (${a.toFixed(1)} vs ${b.toFixed(1)} out of 10).`:`Pain was higher after long nights of sleep (${a.toFixed(1)} vs ${b.toFixed(1)}).`,g:a<b,s:Math.abs(a-b)/.8}));
 // workouts, daylight, meditation → mood
 cmp(D.filter(r=>r.work&&r.mood).map(r=>r.mood),D.filter(r=>!r.work&&r.mood).map(r=>r.mood),.4,(a,b)=>({i:'🏋️',t:a>b?`You feel better on workout days (${a.toFixed(1)} vs ${b.toFixed(1)} out of 5).`:`Your mood dips a little on workout days (${a.toFixed(1)} vs ${b.toFixed(1)}). Maybe go easier?`,g:a>b,s:Math.abs(a-b)/.4}));
 cmp(D.filter(r=>r.out>=20&&r.mood).map(r=>r.mood),D.filter(r=>r.out<20&&r.mood).map(r=>r.mood),.4,(a,b)=>({i:'☀️',t:a>b?`Days with 20+ minutes outside come with a better mood (${a.toFixed(1)} vs ${b.toFixed(1)}).`:`Outdoor time hasn't lifted your mood so far.`,g:a>b,s:Math.abs(a-b)/.4}));
 cmp(D.filter(r=>HB().steps[r.d]>=stepGoal()&&r.mood).map(r=>r.mood),D.filter(r=>HB().steps[r.d]!=null&&HB().steps[r.d]<stepGoal()&&r.mood).map(r=>r.mood),.4,(a,b)=>({i:'👟',t:a>b?`Days you hit your step goal come with a better mood (${a.toFixed(1)} vs ${b.toFixed(1)}).`:`Step-goal days haven't lifted your mood so far.`,g:a>b,s:Math.abs(a-b)/.4}));
 cmp(D.filter(r=>r.med>0&&r.mood).map(r=>r.mood),D.filter(r=>!r.med&&r.mood).map(r=>r.mood),.4,(a,b)=>({i:'🧘',t:a>b?`You rate your mood higher on days you meditate (${a.toFixed(1)} vs ${b.toFixed(1)}).`:`Meditation days haven't shown a mood lift yet.`,g:a>b,s:Math.abs(a-b)/.4}));
 // caffeine, drinks, sugar, screens → next sleep / energy
 cmp(D.filter(r=>r.late>0&&nx(r)&&nx(r).sleep!=null).map(r=>nx(r).sleep),D.filter(r=>r.late===0&&nx(r)&&nx(r).sleep!=null).map(r=>nx(r).sleep),.4,(a,b)=>({i:'☕',t:a<b?`Late caffeine costs you about ${Math.round((b-a)*60)} minutes of sleep that night.`:`Late caffeine doesn't seem to hurt your sleep so far.`,g:a<b,s:Math.abs(a-b)/.4}));
 cmp(D.filter(r=>r.drinks>0&&nx(r)&&nx(r).sleep!=null).map(r=>nx(r).sleep),D.filter(r=>!r.drinks&&nx(r)&&nx(r).sleep!=null).map(r=>nx(r).sleep),.4,(a,b)=>({i:'🍷',t:a<b?`After drinking you sleep about ${Math.round((b-a)*60)} minutes less.`:`Drinks haven't cut your sleep so far.`,g:a<b,s:Math.abs(a-b)/.4}));
 cmp(D.filter(r=>r.sugar!=null&&r.sugar>sg&&nx(r)&&nx(r).energy).map(r=>nx(r).energy),D.filter(r=>r.sugar!=null&&r.sugar<=sg&&nx(r)&&nx(r).energy).map(r=>nx(r).energy),.4,(a,b)=>({i:'🍬',t:a<b?`Your energy is lower the day after a high-sugar day (${a.toFixed(1)} vs ${b.toFixed(1)}).`:`High-sugar days haven't hurt your next-day energy so far.`,g:a<b,s:Math.abs(a-b)/.4}));
 cmp(D.filter(r=>r.scr&&r.sleep!=null).map(r=>r.sleep),D.filter(r=>!r.scr&&r.sleep!=null).map(r=>r.sleep),.3,(a,b)=>({i:'📵',t:a>b?`Screen-free evenings come with about ${Math.round((a-b)*60)} more minutes of sleep.`:`Screen-free evenings haven't changed your sleep yet.`,g:a>b,s:Math.abs(a-b)/.3}));
 const v=out.sort((x,y)=>(y.g-x.g)||(y.s-x.s));insCache={k:key,v};return v}
function insightsHTML(lim){const L=insights();if(!L.length)return`<div class="card"><b>🔗 Connections</b><p class="lab" style="margin:4px 0 0">Keep logging sleep, mood, food and workouts. After a couple of weeks Littlespring will spot how they affect each other, like how sleep changes your appetite or back pain.</p></div>`;
 return`<div class="card"><div class="ex-top"><b>🔗 Connections</b><span class="lab">last 60 days</span></div>${L.slice(0,lim||4).map(x=>`<div class="row" style="gap:10px;flex-wrap:nowrap;align-items:flex-start;border-top:1px solid var(--line);padding:8px 0"><span style="font-size:20px">${x.i}</span><span>${esc(x.t)}${(x.c||[]).map(c=>`<span class="lab" style="display:block;margin-top:4px">${esc(c)}</span>`).join('')}</span></div>`).join('')}<p class="lab" style="margin:4px 0 0">Patterns in your own logs, not proof of cause.</p></div>`}

/* ---------- weekly health score ---------- */
function healthScore(){const D=[];for(let i=0;i<7;i++)D.push(dayRow(addD(today(),-i)));const C=[];
 const tgt=st.settings.target||1,wk=D.filter(r=>r.work).length,walk=st.walks.filter(w=>D.some(r=>r.d===w.d)).reduce((a,w)=>a+(+w.m||0),0);
 const stD=D.filter(r=>HB().steps[r.d]!=null),stA=stD.length?avgN(stD.map(r=>HB().steps[r.d])):null;
 C.push({k:'Move',i:'🏃',v:Math.min(1,wk/tgt)*.6+(stA!=null?Math.min(1,stA/stepGoal()):Math.min(1,walk/150))*.4,tip:wk<tgt?`Fit in ${tgt-wk} more workout${tgt-wk>1?'s':''}.`:stA!=null&&stA<stepGoal()?`You average ${Math.round(stA).toLocaleString()} steps a day. Goal: ${stepGoal().toLocaleString()}.`:stA==null&&walk<150?'Add a few walks: 150 minutes a week is the goal.':'Great movement week.'});
 const F=D.filter(r=>r.food);if(F.length){const kt=+st.settings.kcalT||0,pt=+st.settings.protT||0,sl=+st.settings.sugarT||0;
  const q=avgN(F.map(r=>{let n=0,ok=0;if(kt){n++;if(r.kcal<=kt+dayBonus(r.d))ok++}if(pt){n++;if(r.prot>=pt*.9)ok++}if(sl&&r.sugar!=null){n++;if(r.sugar<=sl)ok++}return n?ok/n:1}));
  C.push({k:'Eat',i:'🥗',v:Math.min(1,F.length/6)*.4+q*.6,tip:F.length<5?'Log food on more days.':q<.7?'Aim to stay under your limits and hit protein.':'Eating on track.'})}
 const S=D.filter(r=>r.sleep!=null);if(S.length){const a=avgN(S.map(r=>r.sleep));C.push({k:'Sleep',i:'😴',v:Math.max(0,Math.min(1,(a-5)/2))*(a>10?.85:1),tip:a<7?`You average ${a.toFixed(1)} h. Try for 7 to 9.`:'Sleeping well.'})}
 const md=D.filter(r=>r.med>0||(grat().some(g=>g.d===r.d))||r.mood||r.scr).length;C.push({k:'Mind',i:'🧠',v:Math.min(1,md/5),tip:md<5?'A short meditation, mood check or gratitude note most days.':'Mind on track.'});
 const ad=medAdh(7),od=D.filter(r=>r.out>=outGoal()).length,ov=checkList().filter(c=>!c.skip&&chkStatus(c).tone==='bad').length;
 const care=[];if(ad!=null)care.push(ad);if(od>0||D.some(r=>r.out>0))care.push(Math.min(1,od/5));if(care.length||checkList().some(c=>c.last)){const cv=(care.length?avgN(care):1)*(ov?.85:1);C.push({k:'Care',i:'💊',v:cv,tip:ad!=null&&ad<.9?'Keep up with your meds checklist.':od<5?'Get outside a bit most days.':ov?'Book your overdue checkup.':'Taking good care.'})}
 const score=Math.round(avgN(C.map(c=>c.v))*100),low=C.slice().sort((a,b)=>a.v-b.v)[0];return{score,C,low}}
const avgN=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
function scoreHTML(){const{score,C,low}=healthScore(),col=score>=75?'var(--ok)':score>=50?'light-dark(#B45309,#F59E0B)':'var(--warn)';
 return`<div class="card"><div class="ex-top"><b>🌱 Health score</b><span class="lab">last 7 days</span></div>
 <div class="row" style="gap:16px;flex-wrap:nowrap;align-items:center;margin-top:6px"><div style="position:relative;width:84px;height:84px;flex:none">${ringSvg(score/100,col).replace('width="64" height="64"','width="84" height="84" style="display:block"')}<b style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:26px;line-height:1">${score}</b></div>
 <div style="flex:1;min-width:0">${C.map(c=>`<div class="row lab" style="gap:6px;flex-wrap:nowrap;margin:2px 0"><span style="width:62px">${c.i} ${c.k}</span><div class="bar" style="flex:1;height:6px;margin:0"><i style="width:${Math.round(c.v*100)}%;background:${c.v>=.75?'var(--ok)':c.v>=.5?'light-dark(#B45309,#F59E0B)':'var(--warn)'}"></i></div></div>`).join('')}</div></div>
 <p class="lab" style="margin:8px 0 0">Biggest lift: <b>${low.k}</b>. <span>${esc(low.tip)}</span></p></div>`}

/* ---------- Sprig's suggestions ---------- */
function sprigTips(){const T=[],n=new Date(),hr=n.getHours()+n.getMinutes()/60,d=today(),kt=+st.settings.kcalT||0,pt=+st.settings.protT||0;
 const F=st.food.filter(f=>f.d===d),pr=F.reduce((a,f)=>a+(+f.p||0),0),sug=F.reduce((a,f)=>a+(+f.sg||0),0),sl=+st.settings.sugarT||0;
 if(!profileDone())T.push({id:'goals',p:90,t:'Let’s set your goals first. It takes 2 minutes and makes every suggestion fit you.',b:['Set goals','href','#me']});
 const bp=(st.vitals||[]).filter(x=>x.t==='bp').sort((a,b)=>a.d<b.d?-1:1).pop();if(bp&&bp.d>=addD(d,-30)){const c=bpCat(bp.v,bp.v2);if(c[1]==='bad')T.push({id:'bp',p:95,t:`Your last blood pressure was ${bp.v}/${bp.v2}. Recheck it, and talk to your doctor if it stays high.`,b:['Vitals','href','#vitals']})}
 const nowM=n.getHours()*60+n.getMinutes();{const P=medDue().filter(x=>!x.done&&(()=>{const t=SLOTS.find(y=>y[0]===x.s)[2].split(':').map(Number);return nowM>=t[0]*60+t[1]})());if(P.length)T.push({id:'meds',p:85,t:`Time for your ${[...new Set(P.map(x=>SLOTN[x.s].toLowerCase()))].join(' and ')} ${P.length>1?'meds':'dose'}: ${P.map(x=>x.m.name).join(', ')}.`,b:['Mark taken','sprmed','due']})}
 if(typeof windDown==='function'&&windDown())T.push({id:'wind',p:80,t:`Bedtime is coming up at ${fmtHM(bedT())}. Screens down, and try bedtime yoga or 4-7-8 breathing.`,b:['Bedtime yoga','wdyoga']});
 if(typeof inDesk==='function'&&inDesk()){const lb=lastBreakMins(),[sh,sm]=deskSt().split(':').map(Number),since=lb==null?nowM-(sh*60+sm):lb;if(since>=brkEvery())T.push({id:'brk',p:75,t:'You’ve been sitting a while. Your back will thank you for a 2-minute stretch.',b:['Stretch now','brkgo']})}
 const DY=['SU','MO','TU','WE','TH','FR','SA'][n.getDay()];if((st.settings.days||[]).includes(DY)&&!sessions().some(s=>s.date===d)&&hr>=11)T.push({id:'wk',p:65,t:`It’s a workout day: ${st.plan.name?(typeof t==='function'?t(st.plan.name):st.plan.name):'your workout'}, about ${Math.max(10,Math.round(st.plan.ex.reduce((a,e)=>a+(+e.sets||0),0)*2.5+5))} minutes. Warm-up included.`,b:['Start','go']});
 const ov=checkList().filter(c=>!c.skip&&chkStatus(c).tone==='bad')[0];if(ov)T.push({id:'chk'+ov.k,p:60,t:`Your ${ov.name.toLowerCase()} is overdue. Want to book it this week?`,b:['Checkups','href','#care']});
 if(pt&&hr>=17&&pr<pt*.6)T.push({id:'prot',p:55,t:`You’re at ${Math.round(pr)} of ${pt} g protein. Greek yogurt, eggs, tuna or chicken would close the gap.`,b:['Log food','href','#food']});
 if(sl&&sug>sl)T.push({id:'sug',p:50,t:`You’re over today’s sugar limit (${Math.round(sug)} of ${sl} g). Berries, nuts or cheese make good swaps for the rest of the day.`});
 if(hr>=14&&waterOn()<waterGoal()/2)T.push({id:'water',p:45,t:`Only ${waterOn()} of ${waterGoal()} glasses of water so far. Grab one now?`,b:['+1 glass','sprwat']});
 {const[ch,cm]=cafCut().split(':').map(Number),c=ch*60+cm;if(nowM>=c-60&&nowM<c)T.push({id:'caf',p:40,t:`Last call for coffee: caffeine after ${fmtHM(cafCut())} can make it harder to sleep.`})}
 if(typeof outMin==='function'&&hr>=9&&hr<17&&outMin(d)===0)T.push({id:'out',p:35,t:'Try to get 10 minutes of daylight today. It helps your sleep and mood.',b:['I went out','hab10']});
 if(hr>=16&&hr<21&&Object.keys(HB().steps).length&&stepsOn(d)<stepGoal()*.5)T.push({id:'steps',p:42,t:`${stepsOn(d).toLocaleString()} steps so far today. A 15-minute walk adds about 1,500.`,b:['Track a walk','sprwalk']});
 if(hr>=9&&!(st.moods||[]).some(x=>x.d===d))T.push({id:'mood',p:30,t:'How are you feeling today? A one-tap mood check helps Littlespring spot patterns.',b:['Check in','sprmood']});
 const W=wts(),lw=W[W.length-1];if(hr<11&&(!lw||lw.d<addD(d,-6)))T.push({id:'wt',p:25,t:'It’s been a week since your last weigh-in. Morning, before breakfast, is the best time.',b:['Log weight','qa:weight']});
 {const P=st.backProg;if(P&&!P.done&&hr>=8&&hr<21){const last=sessions().find(s=>String(s.routine).startsWith('Back-care'));if(!last||last.date<addD(d,-1))T.push({id:'bp',p:58,t:`Back-care week ${P.wk}: time for today’s 15-minute session.`,b:['Start','bpgo']})}}
 {const A=(st.challenges||[]).filter(c=>!c.end);if(A.length&&hr>=18){const c=A.find(c=>{const X=CHAL.find(x=>x[0]===c.k);return X&&!X[4](d)&&!['work12','yoga10','med10'].includes(c.k)});if(c){const X=CHAL.find(x=>x[0]===c.k);T.push({id:'ch'+c.k,p:44,t:`Challenge check: “${X[1]}” isn’t done today yet. There’s still time!`,b:['Challenges','href','#challenges']})}}}
 const I=insights()[0];if(I)T.push({id:'ins',p:20,t:I.t,b:['More','sprins']});
 const hide=(st.settings.sprigHide||{})[d]||[];return T.filter(x=>!hide.includes(x.id)).sort((a,b)=>b.p-a.p)}
function sprigGreet(){const h=new Date().getHours(),nm=(st.ecard&&st.ecard.name||'').split(' ')[0];return(h<5?'Up late':h<12?'Good morning':h<17?'Good afternoon':'Good evening')+(nm?', '+nm:'')+'!'}
const SPRIG_IC={goals:'🎯',bp:'❤️',meds:'💊',wind:'🌙',brk:'🧍',wk:'💪',prot:'🥚',sug:'🍬',water:'💧',caf:'☕',out:'☀️',steps:'👣',mood:'🙂',wt:'⚖️',ins:'💡'};
const SPRIG_SAY=['Let’s grow a little today!','You showed up. That counts.','Hi! Tap me anytime.','Small steps, big roots.','Water me? Kidding. Water you! 💧','I believe in you!','Hehe, that tickles!','One small win at a time.','Proud of you!','Deep breath in… and out.'];
let sprigI=0,sprigSay=null;
// Home already has a button for these in the Today list or the wind-down card, so Sprig doesn't say them twice
function sprigHomeTips(){let on=new Set();try{on=new Set(todayItems().map(x=>x.k))}catch(e){}const dup={water:'water',mood:'mood',wk:'workout',wt:'weigh'};
 const wd=typeof windDown==='function'&&windDown()&&st.settings.windOn!==false;return sprigTips().filter(x=>!(dup[x.id]&&on.has(dup[x.id]))&&!(x.id==='wind'&&wd)).slice(0,4)}
function sprigHTML(){const T=sprigHomeTips(),f=T.length?T[sprigI%T.length]:null;
 const btn=(x,big)=>!x.b?'':x.b[1]==='href'?`<a class="btn${big?' pri':''}" href="${esc(x.b[2])}">${esc(x.b[0])}</a>`:x.b[1].startsWith('qa:')?`<button class="${big?'pri':'chip'}" data-act="ringgo" data-to="${esc(x.b[1])}">${esc(x.b[0])}</button>`:`<button class="${big?'pri':'chip'}" data-act="${esc(x.b[1])}" ${x.b[2]?`data-s="${esc(x.b[2])}"`:''}>${esc(x.b[0])}</button>`;
 const ic=x=>SPRIG_IC[x.id]||SPRIG_IC[(x.id.match(/^[a-z]+/)||[''])[0]]||'🌱';
 return`<div class="card sprighero"><div class="sprig-bubble"><div class="sb-hi"><span>${esc(sprigSay||sprigGreet())}</span>${T.length>1?'<button class="ghost sb-next" data-act="sprnext">Next tip ›</button>':''}</div>
 ${f?`<div class="sb-tip"><span class="sb-ic" aria-hidden="true">${ic(f)}</span><span>${esc(f.t)}</span></div><div class="sb-act">${btn(f,1)}<button class="ghost" data-act="sprx" data-id="${esc(f.id)}">Not now</button></div>`:`<div class="sb-tip"><span>You’re all caught up. One small win at a time.</span></div>`}</div></div>`}
V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act=sprigtap]');if(!b)return;const img=null,fx=b.querySelector('.sprig-fx');
 st.settings.sprigTaps=(+st.settings.sprigTaps||0)+1;sprigI++;sprigSay=SPRIG_SAY[Math.floor(Math.random()*SPRIG_SAY.length)];
 const R=['cheer','heart','sparkle'],kind=R[Math.floor(Math.random()*R.length)];b.classList.remove('hop');void b.offsetWidth;b.classList.add('hop');(()=>{const zz=/sleepnight/.test((b.querySelector('.s-idle')||{}).src||''),A=zz?[['anim-sleeptalk',1680]]:[['anim-cheer',1400],['anim-wave',1300],['anim-giggle',1150]],x=A[Math.floor(Math.random()*A.length)];sprigPlay(b,x[0],x[1])})();
 if(fx){fx.innerHTML=(kind==='heart'?['💗','💕','💗']:kind==='sparkle'?['✨','⭐','✨']:['💚','✨','🌱','✨','💛']).map((e,i)=>`<i style="--dx:${(i-2)*26}px;--d:${i*60}ms">${e}</i>`).join('');}
 try{sfx('sfx-sparkle',.5);navigator.vibrate&&navigator.vibrate(15)}catch(e){}
 const card=document.querySelector('.sprighero'),bub=card&&card.querySelector('.sprig-bubble');if(bub){
  // update only the bubble in place; Sprig and the rest of Home stay as they are
  const tmp=document.createElement('div');tmp.innerHTML=sprigHTML();const n=tmp.firstElementChild;
  ['.sprig-bubble'].forEach(sel=>{const o=card.querySelector(sel),x=n.querySelector(sel);if(o&&x)o.innerHTML=x.innerHTML});
  bub.classList.remove('pop');void bub.offsetWidth;bub.classList.add('pop')}
 save()});
V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='sprnext'){sprigI++;sprigSay=null;const o=document.querySelector('.sprighero .sprig-bubble'),n=document.createElement('div');n.innerHTML=sprigHTML();if(o)o.innerHTML=n.querySelector('.sprig-bubble').innerHTML;return}
 if(a==='sprx'){const S=st.settings.sprigHide||{},d=today();Object.keys(S).forEach(k=>{if(k!==d)delete S[k]});(S[d]=S[d]||[]).push(b.dataset.id);st.settings.sprigHide=S;save();render();return}
 if(a==='sprmed'){const L=H.medLog(),d=today(),nowM=new Date().getHours()*60+new Date().getMinutes();L[d]=L[d]||{};medDue().filter(x=>{const t=SLOTS.find(y=>y[0]===x.s)[2].split(':').map(Number);return nowM>=t[0]*60+t[1]}).forEach(x=>{L[d][x.m.id+'_'+x.s]=1});save();render();toast('💊 Marked as taken');return}
 if(a==='sprwat'){const U=snap();waterAdd(1);try{playOnce('anim-water',150)}catch(e){}save();render();U(waterOn()+' glasses today');return}
 if(a==='sprwalk'){hubMode='over';go('hub');setTimeout(()=>walkStart(true),80);return}
 if(a==='hab10'){habAdd('out',10);render();toast('☀️ Daylight logged');return}
 if(a==='sprmood'){const m=document.querySelector('.card [data-act=moodset]');if(m)m.scrollIntoView({block:'center',behavior:'smooth'});else qaOpen('mood');return}
 if(a==='sprins'){const el=document.getElementById('inscard');if(el)el.scrollIntoView({block:'start',behavior:'smooth'});else{go('report')}return}});

/* Sprig avatar: two stacked layers so switching animations is a soft crossfade, never a jump */
function sprigAvatarHTML(size){return`<button class="sprig-av" data-act="sprigtap" aria-label="Tap Sprig" style="--sz:${size}px"><span class="sprig-glow" aria-hidden="true"></span><span class="sprig-swap"><img class="s-idle" src="img/art/anim-idle.webp" alt="Sprig" draggable="false"><img class="s-act" alt="" draggable="false"></span><span class="sprig-fx" aria-hidden="true"></span></button>`}
function sprigPlay(b,anim,ms){const a=b.querySelector('.s-act');if(!a)return;a.src='img/art/'+anim+'.webp?r='+Date.now();a.onload=()=>b.classList.add('acting');clearTimeout(b._t);b._t=setTimeout(()=>b.classList.remove('acting'),ms)}
function heroLevelHTML(p){const pct=Math.round((p.xp-p.cur)/(p.next-p.cur)*100);
 return`<div class="lvl hero-lvl">${sprigAvatarHTML(152)}<div style="flex:1;min-width:0"><div class="lt">Level ${p.level}<span class="ltt">${esc(lvTitle(p.level))}</span></div><div class="lbar"><i style="width:${pct}%"></i></div><div class="lx">${p.xp-p.cur} / ${p.next-p.cur} XP to level ${p.level+1}</div></div></div>`}

/* Tab banners: art for each tab (falls back to a Sprig pose until the full scene art arrives) */
const TABART={train:['Train','Every rep is a little growth','th-sprig-flex'],eat:['Eat','Good food, no rules','sprig-chef'],body:['Body','How you feel, sleep and move','sprig-stretch'],mind:['Mind','Breathe, rest, reflect','th-sprig-meditate'],hub:['Hub','All your health in one place','sprig-doctor'],me:['Me','Your goals, badges and settings','th-sprig-wave']};
const TABSCENE=new Set(['train','eat','body','mind','hub','me']);   // add 'train','eat',... here once img/art/tab-<name>.webp exists
function tabHeroHTML(g){const A=TABART[g];if(!A)return'';const scene=TABSCENE.has(g);
 return`<div class="tabhero th-${g}${scene?' has-scene':''}" ${scene?`style="background-image:url(img/art/tab-${g}.webp)"`:''}><div class="th-t"><b>${A[0]}</b><span>${A[1]}</span></div>${scene?'':`<img src="img/art/${A[2]}.webp" alt="" class="th-sprig">`}</div>`}

/* Section scenes (same style as the Meditate pond art), placed under the page title */
const SCENES={'workout':'train','food':'eat','hub:over':'hub','me':'me','body:weight':'body','body:sleep':'sleep','body:yoga':'yoga','mind:mood':'mood','mind:habits':'habits'};
const SCENE_ALT={train:'Sprig flexing on a hilltop at sunrise',eat:'Sprig cooking in a cozy kitchen',hub:'Sprig the little doctor on a cottage porch',me:'Sprig waving from a treehouse',body:'Sprig stretching in a greenhouse',sleep:'Sprig asleep under a blanket by the window',yoga:'Sprig in tree pose by a waterfall',mood:'Sprig on a hill between rain and a rainbow',habits:'Sprig watering a row of seedlings'};
function sceneInsert(){try{const k=tab==='workout'?(draft?null:'workout'):tab==='hub'?'hub:'+hubMode:tab==='body'?'body:'+bodyMode:tab==='mind'?'mind:'+mindMode:tab;const n=k&&SCENES[k];if(!n)return;
 const w=document.querySelector('#view>.wrap');if(!w||w.querySelector('.scene-art'))return;const h=w.querySelector('h1');const im=document.createElement('img');im.className='banner-art scene-art fadein';im.src='img/art/scene-'+n+'.webp';im.alt=SCENE_ALT[n]||'';im.decoding='async';
 if(h)h.after(im);else w.prepend(im)}catch(e){}}
