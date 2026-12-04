/* Littlespring · Yoga: guided flows with hold timers, voice cues and calm sound. Lives in Body → Yoga. */
const YFLOWS=()=>ROUTINES.filter(r=>r.g==='Yoga').concat((st.yogaFlows||[]).map(f=>({...f,g:'Yoga',mine:true})));
const ySteps=f=>f.ex.flatMap(n=>{const e=LBY[n];if(!e)return[];const sec=e.unit==='reps'?Math.max(30,e.reps*5):+e.reps||30;return e.unit==='per side'?[{n,sec,side:'Right side'},{n,sec,side:'Left side'}]:[{n,sec,side:''}]});
const yMins=f=>Math.max(1,Math.round(ySteps(f).reduce((a,s)=>a+s.sec+5,0)/60));
let YG=null,yIv=null,yBuild=null;
function yogaLog(){return sessions().filter(s=>s.cardio&&s.cardio.kind==='Yoga')}
function vYoga(){if(YG)return vYogaPlay();const F=YFLOWS(),L=yogaLog(),wk=L.filter(s=>s.date>=wkStart(today())).reduce((a,s)=>a+(+s.dur||0),0);
 if(yBuild)return vYogaBuild();
 $('#bodyc').innerHTML=`<div class="card"><img src="img/art/sprig-meditate.webp" alt="" class="sprig bob" style="float:right;width:70px;margin:-6px 0 0 8px"><h3>🧘 Yoga</h3><p class="lab" style="margin:2px 0 8px">Pick a flow and follow along: each pose shows a demo, a hold timer and a voice cue, and moves on by itself. Everything is gentle and back-friendly.</p>
 <div class="sumg"><div><span class="lab">This week</span><b>${wk} min</b></div><div><span class="lab">Sessions</span><b>${L.length}</b></div></div>
 <div class="lab" style="margin-top:10px">Background sound</div><div style="margin-top:6px">${MSOUNDS.map(([k,l])=>`<button class="chip" data-act="ysnd" data-k="${k}" aria-pressed="${(st.settings.yogaSnd||'drone')===k}">${l}</button>`).join('')}</div></div>
 ${soreHTML()}${F.map((f,i)=>`<div class="card"><div class="ex-top"><h3>${esc(f.name)}</h3><span class="lab">~${yMins(f)} min · ~${Math.round(2.5*bodyKg()*yMins(f)/60)} kcal</span></div>${f.desc?`<p class="mut" style="margin:4px 0">${esc(f.desc)}</p>`:''}
  <div style="margin:6px 0">${f.ex.map(n=>`<span class="pill">${esc(n)}</span>`).join('')}</div><div class="row" style="gap:6px"><button class="pri" data-act="ygo" data-i="${i}">▶ Start</button>${f.mine?`<button class="ghost del" data-act="ydel" data-id="${esc(f.id)}">Delete</button>`:''}</div></div>`).join('')}
 <button class="wide" data-act="ynew">+ Build your own flow</button>
 <p class="lab" style="margin-top:10px">Move slowly and never into pain. Skip any pose that bothers your back, and check with a doctor if you have an injury.</p>`}
function vYogaBuild(){const B=yBuild,P=LIB.filter(e=>e.cat==='Yoga'||e.cat==='Mobility');
 $('#bodyc').innerHTML=`<div class="card"><h3>Build a flow</h3><input id="yname" placeholder="Flow name, e.g. My evening stretch" value="${esc(B.name)}" style="margin:6px 0">
 <div class="lab">Your poses, in order (${B.ex.length})</div>${B.ex.length?B.ex.map((n,i)=>`<div class="row" style="justify-content:space-between;flex-wrap:nowrap;border-top:1px solid var(--line);padding:4px 0"><span>${i+1}. ${esc(n)}</span><span><button class="ghost" data-act="ybmv" data-i="${i}" data-d="-1" ${i?'':'disabled'} aria-label="Move up">↑</button><button class="ghost" data-act="ybrm" data-i="${i}" aria-label="Remove ${esc(n)}">✕</button></span></div>`).join(''):'<p class="mut">Tap poses below to add them.</p>'}
 <div class="lab" style="margin-top:10px">Add poses</div><div style="margin-top:6px">${P.map(e=>`<button class="chip" data-act="ybadd" data-n="${esc(e.name)}">+ ${esc(e.name)}</button>`).join('')}</div>
 <div class="row" style="gap:6px;margin-top:10px"><button class="pri" data-act="ybsave" ${B.ex.length?'':'disabled'}>Save flow</button><button class="ghost" data-act="ybx">Cancel</button></div></div>`}
function vYogaPlay(){const S=YG.steps,s=S[YG.i],e=LBY[s.n]||{},nx=S[YG.i+1],left=YG.paused||Math.max(0,YG.end-Date.now()),pct=1-left/(s.sec*1000);
 $('#bodyc').innerHTML=`<div class="card" style="text-align:center"><div class="ex-top"><span class="lab">${esc(YG.f.name)} · pose ${YG.i+1} of ${S.length}</span><button class="ghost" data-act="yend" aria-label="End session">✕</button></div>
 <div class="bar" style="margin:6px 0 10px"><i style="width:${(YG.i/S.length)*100}%;background:var(--ok)"></i></div>
 ${picHTML(s.n)||`<div style="font-size:72px;line-height:1;margin:16px 0">🧘</div>`}
 <h2 style="margin:8px 0 2px">${esc(s.n)}</h2>${s.side?`<div class="pill" style="font-size:14px">${s.side}</div>`:''}
 <p class="mut" style="margin:8px 0">${esc(e.cue||'')}</p>
 <div class="big" id="yclock" style="margin:6px 0">${fmtClock(left)}</div><div class="bar"><i id="ybar" style="width:${Math.min(100,pct*100)}%;background:var(--acc)"></i></div>
 <div class="row" style="gap:8px;justify-content:center;margin-top:12px"><button data-act="yprev" ${YG.i?'':'disabled'} aria-label="Previous pose">⏮</button><button class="pri" data-act="ypause">${YG.paused?'▶ Resume':'⏸ Pause'}</button><button data-act="ynext" aria-label="Next pose">⏭</button></div>
 ${nx?`<p class="lab" style="margin:12px 0 0">Next: ${esc(nx.n)}${nx.side?' · '+nx.side:''}</p>`:'<p class="lab" style="margin:12px 0 0">Last pose. Nice work.</p>'}</div>`}
function yStep(i){const S=YG.steps;if(i>=S.length)return yFinish();YG.i=Math.max(0,i);YG.paused=0;const s=S[YG.i];YG.end=Date.now()+s.sec*1000;
 if(MD.ctx)sfx('sfx-rest',.6,()=>bell(MD.ctx,MD.ctx.currentTime+.05,330,.12,4));say(s.n+(s.side?', '+s.side:'')+'. '+((LBY[s.n]||{}).cue||'').split('.')[0]);if(tab==='body'&&bodyMode==='yoga')render()}
function yTick(){clearInterval(yIv);yIv=setInterval(()=>{if(!YG)return clearInterval(yIv);if(YG.paused)return;const s=YG.steps[YG.i],left=YG.end-Date.now();const c=$('#yclock'),b=$('#ybar');if(c)c.textContent=fmtClock(left);if(b)b.style.width=Math.min(100,(1-left/(s.sec*1000))*100)+'%';if(left<=0)yStep(YG.i+1)},250)}
function yStart(f){mctx();if(MD.prev){clearTimeout(MD.prev);MD.prev=null;soundStop()}const steps=ySteps(f);if(!steps.length){toast('This flow has no poses');return}YG={f,steps,i:0,t0:Date.now()};MD.run=true;soundStart(st.settings.yogaSnd||'drone');keepAwake(true);yStep(0);yTick();render()}
function yStop(){clearInterval(yIv);MD.run=false;soundStop();keepAwake(false)}
function yFinish(){const f=YG.f,min=Math.max(1,Math.round((Date.now()-YG.t0)/6e4));yStop();if(MD.ctx)sfx('bowl',.6,()=>bell(MD.ctx,MD.ctx.currentTime+.1,220,.3,8));setTimeout(()=>sfx('sfx-workout',.7),900);YG=null;
 const d=today(),s={id:nid(),t:Date.now(),date:d,routine:f.name,dur:min,effort:null,note:'',ex:[],pain:null,back:null,cardio:{kind:'Yoga',min,dist:null,du:null}};(st.logs[d.slice(0,7)]=st.logs[d.slice(0,7)]||[]).push(s);save();
 justDone={dur:min,sets:0,prs:0,cardio:'Yoga',sid:s.id,kcal:sessKcal(s)};say('Flow complete. Nice work.');go('home');scrollTo(0,0)}
V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='ysnd'){st.settings.yogaSnd=b.dataset.k;save();render();return}
 if(a==='ygo'){const f=YFLOWS()[+b.dataset.i];if(f)yStart(f);return}
 if(a==='ypause'){if(!YG)return;if(YG.paused){YG.end=Date.now()+YG.paused;YG.paused=0;soundStart(st.settings.yogaSnd||'drone')}else{YG.paused=Math.max(1,YG.end-Date.now());soundStop()}render();return}
 if(a==='ynext'){if(YG)yStep(YG.i+1);return}
 if(a==='yprev'){if(YG)yStep(YG.i-1);return}
 if(a==='yend'){if(!YG)return;const done=YG.i>=2;if(done){yFinish();return}yStop();YG=null;render();toast('Session ended');return}
 if(a==='ynew'){yBuild={name:'',ex:[]};render();return}
 if(a==='ybx'){yBuild=null;render();return}
 if(a==='ybadd'){yBuild.name=($('#yname')||{}).value||yBuild.name;yBuild.ex.push(b.dataset.n);render();return}
 if(a==='ybrm'){yBuild.name=($('#yname')||{}).value||yBuild.name;yBuild.ex.splice(+b.dataset.i,1);render();return}
 if(a==='ybmv'){yBuild.name=($('#yname')||{}).value||yBuild.name;const i=+b.dataset.i,E=yBuild.ex;[E[i-1],E[i]]=[E[i],E[i-1]];render();return}
 if(a==='ybsave'){const name=(($('#yname')||{}).value||'').trim()||'My flow',U=snap();(st.yogaFlows||(st.yogaFlows=[])).push({id:nid(),name:name.slice(0,60),desc:'Your own flow.',ex:yBuild.ex.slice(0,30)});yBuild=null;save();render();U('Flow saved');return}
 if(a==='ydel'){const U=snap();st.yogaFlows=(st.yogaFlows||[]).filter(f=>f.id!==b.dataset.id);save();render();U('Flow deleted');return}
});
/* ---------- exercise calories (optional eat-back) ---------- */
const MET={Walk:3.5,Yoga:2.5,Jog:7,Bike:6,Elliptical:5,Swim:6,Hike:6,Sports:6,Other:4};
function bodyKg(){const W=wts(),w=W.length?+W[W.length-1].w:(+prof().w||0);if(!(w>0))return 80;return st.settings.unit==='kg'?w:w/2.2046}
/* calories burned (estimates, MET method: MET x kg x hours). Strength scales with how hard it felt. */
function sessKcal(s){const kg=bodyKg();if(s.cardio){const m=+s.cardio.min||+s.dur||0;return Math.round((MET[s.cardio.kind]||4)*kg*m/60)}const e=+s.effort||5,met=e<=3?3:e<=6?3.5+(e-4)*.25:e<=8?4.5+(e-7)*.5:6;return Math.round(met*kg*(+s.dur||0)/60)}
function walkMet(w){const km=(+w.m||0)/1000,h=(+w.mins||0)/60;if(km>0&&h>0){const v=km/h;return v<3.2?2.8:v<4.8?3.5:v<5.6?4.3:v<6.4?5:v<8?6.5:8.5}return 3.5}
function walkKcal(w){return Math.round(walkMet(w)*bodyKg()*(+w.mins||0)/60)}
function burnParts(d){const S=sessions().filter(s=>s.date===d),wk=S.filter(s=>!s.cardio).reduce((a,s)=>a+sessKcal(s),0),yo=S.filter(s=>s.cardio&&s.cardio.kind==='Yoga').reduce((a,s)=>a+sessKcal(s),0),ca=S.filter(s=>s.cardio&&!['Walk','Yoga'].includes(s.cardio.kind)).reduce((a,s)=>a+sessKcal(s),0);
 const HW=((st.hub||{}).walks||[]).filter(w=>w.d===d),hwMin=HW.reduce((a,w)=>a+(+w.mins||0),0),wm=st.walks.filter(w=>w.d===d).reduce((a,w)=>a+(+w.m||0),0),kg=bodyKg();
 const wa=HW.reduce((a,w)=>a+walkKcal(w),0)+Math.round(3.5*kg*Math.max(0,wm-hwMin)/60);
 const stepsAll=+(((st.hub||{}).steps||{})[d])||0,wSteps=HW.reduce((a,w)=>a+(+w.steps||0),0)+Math.max(0,wm-hwMin)*100,other=Math.max(0,stepsAll-wSteps),mv=Math.round(other*.04*kg/70);
 return{wk,yo,ca,wa,mv,ex:wk+yo+ca+wa,all:wk+yo+ca+wa+mv}}
function burned(d){return burnParts(d).ex}
function burnHTML(d){const B=burnParts(d);if(!B.all)return'';const L=[['🏋️ Workouts',B.wk],['🧘 Yoga',B.yo],['🏃 Cardio',B.ca],['🚶 Walks',B.wa],['👣 Other steps',B.mv]].filter(x=>x[1]);
 return`<div class="lab" style="margin-top:8px">🔥 Burned today: <b>~${B.all.toLocaleString()} kcal</b> <span>(${L.map(([l,v])=>`${l} ${v}`).join(' · ')})</span></div>`}
const exKcal=d=>st.settings.eatBack?Math.round(burned(d)*(+st.settings.eatBack||0)):0;
const dayBonus=d=>(isTreat(d)?treatKcal():0)+exKcal(d);
function eatBackHTML(){const v=+st.settings.eatBack||0;return `<div class="card"><div class="lab">Exercise calories</div><p class="lab" style="margin:2px 0 8px">Workouts, yoga and walks burn extra calories. Choose how much of that to add to the day’s limit. Estimates run high, so adding back half or less is the safer choice for weight loss.</p>
 <div class="seg">${[[0,'Off'],[.25,'25%'],[.5,'50%'],[.75,'75%']].map(([k,l])=>`<button data-act="eatback" data-v="${k}" aria-pressed="${v===k}">${l}</button>`).join('')}</div>${v?`<p class="lab" style="margin:8px 0 0">Today: about ${burned(today())} kcal burned, +${exKcal(today())} added to your limit.</p>`:''}</div>`}
/* ---------- pain-aware flow ---------- */
const RELIEF={'Lower back':['Cat-cow','Child’s pose','Knee-to-chest stretch','Supine twist','Happy baby','Legs up the wall','Savasana'],
 'Neck & upper back':['Easy seat breathing','Cat-cow','Thread the needle','Child’s pose','Supine twist','Savasana'],
 'Shoulders':['Easy seat breathing','Cat-cow','Child’s pose','Supine twist','Reclined bound angle','Savasana'],
 'Elbows & wrists':['Mountain pose','Standing side bend','Wrist and forearm stretch','Supine twist','Legs up the wall','Savasana'],
 'Hips':['Cat-cow','Child’s pose','Knee-to-chest stretch','Supine twist','Legs up the wall','Savasana'],
 'Knees':['Mountain pose','Standing side bend','Half forward fold','Supine twist','Legs up the wall','Savasana'],
 'Ankles & feet':['Ankle circles','Cat-cow','Child’s pose','Supine twist','Reclined bound angle','Legs up the wall','Savasana']};
let ySore=null;
function recentSore(){const cut=iso(new Date(Date.now()-3*864e5));for(const s of sessions()){if(s.date<cut)break;const P=s.pain||{};const top=Object.entries(P).sort((a,b)=>b[1]-a[1])[0];if(top&&top[1]>=4&&RELIEF[top[0]])return top[0]}return null}
function soreFlow(a){return{name:'Easy on your '+a.toLowerCase(),desc:'Gentle poses that avoid straining your '+a.toLowerCase()+'.',ex:RELIEF[a].filter(n=>LBY[n])}}
function soreHTML(){const rec=recentSore();if(ySore===null&&rec)ySore=rec;const a=ySore,f=a&&soreFlow(a);
 return `<div class="card" style="border-left:4px solid var(--acc)"><h3>Something sore today?</h3><p class="lab" style="margin:2px 0 8px">Tap the area and get a gentle flow that avoids straining it.${rec?' Your last workout logged '+esc(rec.toLowerCase())+' pain, so it’s picked for you.':''}</p>
 <div>${Object.keys(RELIEF).map(x=>`<button class="chip" data-act="ysore" data-a="${esc(x)}" aria-pressed="${a===x}">${esc(x)}</button>`).join('')}</div>
 ${f?`<div style="margin-top:8px"><b>${esc(f.name)}</b> <span class="lab">~${yMins(f)} min · ~${Math.round(2.5*bodyKg()*yMins(f)/60)} kcal</span><div style="margin:6px 0">${f.ex.map(n=>`<span class="pill">${esc(n)}</span>`).join('')}</div><button class="pri" data-act="ysorego">▶ Start this flow</button></div>`:''}</div>`}
/* ---------- quick breathing ---------- */
function breathCardHTML(){return `<div class="card"><h3>🌬️ Quick breathing</h3><p class="lab" style="margin:2px 0 8px">A short guided breath to reset stress. No sound, just follow the circle.</p>
 ${[['box','Box 4-4-4-4','Calm and focus'],['478','Relax 4-7-8','Wind down, before sleep'],['calm','Slow 5-5','Steady and simple']].map(([k,l,d])=>`<div class="row" style="justify-content:space-between;flex-wrap:nowrap;border-top:1px solid var(--line);padding:6px 0"><span><b style="font-weight:600">${l}</b><br><span class="lab">${d}</span></span><span class="row" style="gap:4px;flex-wrap:nowrap">${[1,2,3].map(m=>`<button class="chip" style="margin:0" data-act="qbr" data-k="${k}" data-m="${m}">${m} min</button>`).join('')}</span></div>`).join('')}</div>`}
V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='eatback'){st.settings.eatBack=+b.dataset.v||0;save();render();return}
 if(a==='ysore'){ySore=ySore===b.dataset.a?'':b.dataset.a;render();return}
 if(a==='ysorego'){if(ySore)yStart(soreFlow(ySore));return}
 if(a==='qbr'){medBegin({len:+b.dataset.m,br:b.dataset.k,snd:'none'});return}
});

/* ---------- art helpers ---------- */
const BIMG={first:'first-workout',w10:'10-workouts',s2:'streak',s4:'streak',s8:'streak',s12:'streak',sleep7:'good-sleep',food7:'meal-planner',plan1:'meal-planner',water7:'hydrated',mind10:'mindful',back:'mindful',goalw:'goal-weight',lose2:'goal-weight'};
const badgeIc=b=>BIMG[b.id]?`<img src="img/art/badge-${BIMG[b.id]}.webp" alt="" class="bimg">`:b.ic;
const emptyArt=(k,t)=>`<div class="empty fadein"><img src="img/art/empty-${k}.webp" alt="" class="art"><p class="mut">${esc(t)}</p></div>`;
