/* Littlespring · Sprig's garden (spend leaves on decorations), seasonal events, and the Sunday recap story. */

/* ================= Sprig's garden ================= */
const GD=()=>st.garden||(st.garden={spent:0,own:[],placed:[],ev:{},bonus:0});
// [id, name, emoji, price, note, season-exclusive event]
const GITEMS=[
 ['flowers','Flower bed','🌷',20,'A row of little tulips'],
 ['mushroom','Mushroom ring','🍄',25,'Fairies not included'],
 ['ladybug','Ladybug friend','🐞',30,'A tiny pal who visits'],
 ['lantern','Paper lantern','🏮',40,'Glows warm at night'],
 ['bench','Garden bench','🪑',50,'For resting between sets'],
 ['chime','Wind chime','🎐',60,'Tinkles in the breeze'],
 ['butterfly','Butterfly','🦋',70,'Flutters over the flowers'],
 ['basket','Picnic basket','🧺',80,'Snacks for later'],
 ['bunny','Bunny buddy','🐇',100,'Hops by now and then'],
 ['birdhouse','Birdhouse','🐦',120,'A home for a songbird'],
 ['fairy','Fairy lights','✨',150,'Sparkles along the fence'],
 ['telescope','Telescope','🔭',200,'For stargazing nights'],
 ['snowsprig','Snow-Sprig','⛄',0,'Finish the Winter Sprout event','winter'],
 ['tulipcrown','Blossom arch','🌸',0,'Finish the Spring Bloom event','spring'],
 ['sunflower','Giant sunflower','🌻',0,'Finish the Summer Sun event','summer'],
 ['pumpkin','Harvest pumpkin','🎃',0,'Finish the Autumn Harvest event','autumn']];
const GI=id=>GITEMS.find(x=>x[0]===id);
const HAVE_GART=new Set(GITEMS.map(x=>x[0]));   // add ids here once img/art/garden-<id>.webp exists
const gFace=(it,sz)=>HAVE_GART.has(it[0])?`<img src="img/art/garden-${it[0]}.webp" alt="" style="width:${sz}px;height:${sz}px;object-fit:contain">`:`<span style="font-size:${Math.round(sz*.8)}px;line-height:1">${it[2]}</span>`;
function leaves(){let xp=0;try{xp=progress().xp}catch(e){}const g=GD();return Math.max(0,Math.floor(xp/10)+(+g.bonus||0)-(+g.spent||0))}
const MAXPLACE=6;
function gardenDecoHTML(){const g=st.garden;if(!g||!(g.placed||[]).length)return'';
 return`<div class="gdeco" aria-hidden="true">${g.placed.slice(0,MAXPLACE).map((id,i)=>{const it=GI(id);return it?`<span class="gd gd${i}">${gFace(it,34)}</span>`:''}).join('')}</div>`}
function vGarden(){const g=GD(),L=leaves(),ev=curEvent();
 const card=it=>{const own=g.own.includes(it[0]),pl=g.placed.includes(it[0]),locked=!!it[5]&&!own;
  return`<div class="gitem${own?' own':''}${locked?' locked':''}"><div class="gface">${gFace(it,52)}</div><b>${esc(it[1])}</b><span class="lab">${esc(it[4])}</span>
  ${own?`<button class="chip" data-act="gplace" data-id="${it[0]}" aria-pressed="${pl}">${pl?'✓ In the garden':'Put in garden'}</button>`
   :locked?`<span class="lab" style="font-weight:700">🔒 Event prize</span>`
   :`<button class="pri" data-act="gbuy" data-id="${it[0]}" ${L<it[3]?'disabled':''}>🍃 ${it[3]}</button>`}</div>`};
 $('#view').innerHTML=`<div class="wrap"><h1>Sprig’s garden</h1>
 ${gardenSceneHTML()}
 <div class="card wide gbank"><div><div class="lab">Your leaves</div><div class="gleaves">🍃 ${L.toLocaleString()}</div></div><p class="lab" style="margin:0;flex:1;min-width:180px">You earn 1 leaf for every 10 XP: workouts, walks, logging food, sleep, badges and events all count. Put up to ${MAXPLACE} decorations in Sprig’s garden. They show here and on Home.</p></div>
 ${ev?eventCardHTML(true):''}
 <h2 style="margin:18px 0 8px">Decorations</h2><div class="gshop">${GITEMS.filter(it=>!it[5]).map(card).join('')}</div>
 <h2 style="margin:18px 0 8px">Event prizes</h2><div class="gshop">${GITEMS.filter(it=>it[5]).map(card).join('')}</div>
 <p class="mut" style="margin-top:16px">Placed: ${g.placed.length} of ${MAXPLACE}. Tap an owned decoration to take it out or put it back.</p></div>`}

/* ================= Seasonal events ================= */
const SEASON=d=>{const m=+String(d).slice(5,7);return m===12||m<=2?'winter':m<=5?'spring':m<=8?'summer':'autumn'};
const EVN={winter:['Winter Sprout','❄️','Stay cozy and keep growing through the cold months.'],spring:['Spring Bloom','🌸','Fresh starts, longer days, lots of walks.'],summer:['Summer Sun','☀️','Stay moving, stay hydrated.'],autumn:['Autumn Harvest','🍂','Gather good habits before winter.']};
function evWindow(d){const y=+d.slice(0,4),m=+d.slice(5,7),s=SEASON(d);
 if(s==='winter'){const y0=m===12?y:y-1;const end=new Date(y0+1,2,0);return{id:'winter-'+y0,s,from:y0+'-12-01',to:iso(end)}}
 const R={spring:['03-01','05-31'],summer:['06-01','08-31'],autumn:['09-01','11-30']}[s];return{id:s+'-'+y,s,from:y+'-'+R[0],to:y+'-'+R[1]}}
const EVQ={
 winter:[['wk','Do 12 workouts',12],['walk','Walk 300 minutes',300],['food','Log food on 15 days',15],['sleep','Sleep 7+ hours on 10 nights',10]],
 spring:[['wk','Do 12 workouts',12],['walk','Walk 600 minutes',600],['food','Log food on 20 days',20],['med','Meditate 10 times',10]],
 summer:[['wk','Do 12 workouts',12],['walk','Walk 900 minutes',900],['water','Hit your water goal on 30 days',30],['food','Log food on 20 days',20]],
 autumn:[['wk','Do 12 workouts',12],['walk','Walk 600 minutes',600],['med','Meditate 15 times',15],['weigh','Weigh in on 12 days',12]]};
function evCount(k,w){const inW=d=>d>=w.from&&d<=w.to;
 if(k==='wk')return sessions().filter(s=>inW(s.date)).length;
 if(k==='walk')return st.walks.filter(x=>inW(x.d)).reduce((a,x)=>a+(+x.m||0),0);
 if(k==='food')return new Set(st.food.filter(f=>inW(f.d)).map(f=>f.d)).size;
 if(k==='sleep')return st.sleep.filter(x=>inW(x.d)&&x.h>=7).length;
 if(k==='med')return(st.medit||[]).filter(x=>inW(x.d)).length;
 if(k==='weigh')return new Set(st.weights.filter(x=>inW(x.d)).map(x=>x.d)).size;
 if(k==='water'){const W=st.water||{},g=waterGoal();return Object.keys(W).filter(d=>inW(d)&&W[d]>=g).length}return 0}
function curEvent(){const w=evWindow(today()),Q=EVQ[w.s].map(([k,t,goal])=>{const v=evCount(k,w);return{k,t,goal,v:Math.min(v,goal),done:v>=goal}});return{...w,Q,done:Q.every(q=>q.done),got:!!GD().ev[w.id]}}
function eventCardHTML(full){const e=curEvent(),N=EVN[e.s],n=e.Q.filter(q=>q.done).length,prize=GITEMS.find(x=>x[5]===e.s);
 const left=Math.max(0,Math.ceil((new Date(e.to+'T23:59')-new Date())/864e5));
 if(!full&&e.got)return'';
 return`<div class="card wide evcard ev-${e.s}"><div class="ex-top"><div><div class="lab">${N[1]} Seasonal event · ${left} day${left===1?'':'s'} left</div><h3 style="margin:2px 0 0">${N[0]}</h3></div><span class="evn">${n}/${e.Q.length}</span></div>
 <p class="lab" style="margin:4px 0 8px">${esc(N[2])} Finish all four for the ${esc(prize[1])} decoration, a badge and 🍃 100 leaves.</p>
 ${e.Q.map(q=>`<div class="evq${q.done?' done':''}"><span>${q.done?'✓':'○'} ${esc(q.t)}</span><span class="lab">${q.v.toLocaleString()} / ${q.goal.toLocaleString()}</span><div class="lbar"><i style="width:${Math.round(q.v/q.goal*100)}%"></i></div></div>`).join('')}
 ${e.got?`<p style="margin:10px 0 0;font-weight:700">🎉 Event complete! ${prize[2]} ${esc(prize[1])} is in your garden.</p>`:full?'':`<a href="#garden" class="lab" style="display:inline-block;margin-top:8px">See Sprig’s garden ›</a>`}</div>`}
function eventCheck(){try{const e=curEvent(),g=GD();if(!e.done||g.ev[e.id])return;g.ev[e.id]=today();g.bonus=(+g.bonus||0)+100;const prize=GITEMS.find(x=>x[5]===e.s);
 if(prize&&!g.own.includes(prize[0])){g.own.push(prize[0]);if(g.placed.length<MAXPLACE)g.placed.push(prize[0])}save();try{sfx('sfx-goal',.8)}catch(x){}
 setTimeout(()=>toast(`🎉 ${EVN[e.s][0]} complete! ${prize?prize[2]+' '+prize[1]+' added to your garden, ':''}+100 leaves`),300)}catch(x){}}

/* ================= Sunday recap ================= */
function recapWeek(){const d=new Date(today()+'T12:00'),dow=d.getDay();// last day of your week: this week. Otherwise: last week.
 const ws=dow===(WS()+6)%7?wkStart(today()):(()=>{const x=new Date(wkStart(today())+'T12:00');x.setDate(x.getDate()-7);return iso(x)})();const e=new Date(ws+'T12:00');e.setDate(e.getDate()+6);return{ws,we:iso(e)}}
function recapShow(){const dow=new Date().getDay(),last=(WS()+6)%7;if(dow!==last&&dow!==WS())return false;if(dow===last&&new Date().getHours()<12)return false;
 const {ws}=recapWeek();if(st.settings.recapSeen===ws)return false;return sessions().some(s=>s.date>=ws)||st.walks.some(w=>w.d>=ws)||st.food.some(f=>f.d>=ws)}
function recapCardHTML(){if(!recapShow())return'';const {ws,we}=recapWeek();
 return`<button class="card recapcard" data-act="recap"><span class="rc-sprig">${typeof animImg==='function'?animImg('anim-idle','rc-img'):''}</span><span style="flex:1;text-align:left"><span class="lab">${fmtD(ws)} – ${fmtD(we)}</span><b>Your week in review</b><span class="lab">A quick look back, with one idea for next week</span></span><span class="go">›</span></button>`}
function recapData(ws,we){const inW=x=>x>=ws&&x<=we,prevS=(()=>{const x=new Date(ws+'T12:00');x.setDate(x.getDate()-7);return iso(x)})(),prevE=(()=>{const x=new Date(ws+'T12:00');x.setDate(x.getDate()-1);return iso(x)})(),inP=x=>x>=prevS&&x<=prevE;
 const S=sessions().filter(s=>inW(s.date)),P=sessions().filter(s=>inP(s.date)),sets=S.reduce((a,s)=>a+s.ex.reduce((b,e)=>b+e.sets.filter(x=>x.done).length,0),0),mins=S.reduce((a,s)=>a+(+s.dur||0),0);
 const walk=st.walks.filter(w=>inW(w.d)).reduce((a,w)=>a+(+w.m||0),0),steps=Object.entries((st.hub&&st.hub.steps)||{}).filter(([d])=>inW(d)).reduce((a,[,v])=>a+(+v||0),0);
 const days=[...Array(7)].map((_,i)=>{const x=new Date(ws+'T12:00');x.setDate(x.getDate()+i);const d=iso(x);return{d,act:sessions().filter(s=>s.date===d).reduce((a,s)=>a+(+s.dur||30),0)+st.walks.filter(w=>w.d===d).reduce((a,w)=>a+(+w.m||0),0)}});
 const best=days.reduce((a,b)=>b.act>a.act?b:a,days[0]);
 const SL=st.sleep.filter(x=>inW(x.d)),sh=SL.length?SL.reduce((a,x)=>a+x.h,0)/SL.length:null;
 const M=(st.moods||[]).filter(x=>inW(x.d)&&x.m),mood=M.length?M.reduce((a,x)=>a+x.m,0)/M.length:null;
 const F=st.food.filter(f=>inW(f.d)),fd=new Set(F.map(f=>f.d)).size,prot=fd?Math.round(F.reduce((a,f)=>a+(+f.p||0),0)/fd):null;
 const B=(st.settings.badgeLog||st.badgeLog||[]).filter(b=>inW(b.d)).length,med=(st.medit||[]).filter(x=>inW(x.d)).reduce((a,x)=>a+(+x.m||0),0);
 const t=st.settings.target||1,pt=+st.settings.protT;
 // one idea for next week: the weakest area
 const ideas=[];if(S.length<t)ideas.push([1-S.length/t,`Plan your ${t} workout${t>1?'s':''} now: pick the days and the app will remind you.`]);
 if(sh!=null&&sh<7)ideas.push([(7-sh)/3,'Aim to be in bed 20 minutes earlier on weeknights.']);
 if(walk<150)ideas.push([(150-walk)/150*.8,'Add a 10-minute walk after lunch. Small walks add up fast.']);
 if(pt&&prot!=null&&prot<pt*.85)ideas.push([(pt-prot)/pt,`Add one protein-rich snack a day (Greek yogurt, eggs, a shake) to get closer to ${pt} g.`]);
 if(fd<4)ideas.push([.5,'Try logging food on 5 days, even roughly. It makes every suggestion smarter.']);
 if(!med)ideas.push([.3,'Try one 3-minute breathing break in Mind on a busy day.']);
 ideas.sort((a,b)=>b[0]-a[0]);
 return{S,P,sets,mins,walk,steps,best,sh,mood,fd,prot,pt,B,med,t,idea:ideas.length?ideas[0][1]:'Keep the same rhythm. This week worked.'}}
let RC=null;
function recapOpen(){const {ws,we}=recapWeek(),R=recapData(ws,we),D=x=>new Date(x+'T12:00').toLocaleDateString(undefined,{weekday:'long'});
 const MOODW=['','rough','low','okay','good','great'];
 const slides=[
  ['🌱',`Your week`,`${fmtD(ws)} – ${fmtD(we)}`,'Let’s look back at how you grew.'],
  ['💪',`${R.S.length} workout${R.S.length===1?'':'s'}`,R.S.length?`${R.sets} sets · ${R.mins} minutes`:'A rest week. That counts too.',R.S.length>=R.t?`You hit your target of ${R.t}. ${R.P.length&&R.S.length>R.P.length?'More than last week!':''}`:R.P.length?`Last week: ${R.P.length}.`:''],
  ['🚶',`${R.walk.toLocaleString()} minutes walking`,R.steps?`${R.steps.toLocaleString()} steps`:'',R.walk>=150?'That’s the weekly amount health guidelines recommend. Nice.':'Every minute counts.'],
  ['⭐',R.best.act?`Best day: ${D(R.best.d)}`:'Fresh start ahead',R.best.act?`${R.best.act} active minutes`:'',R.best.act?'Remember how that day felt.':'Next week is a clean page.'],
  ['🌙',R.sh!=null?`${R.sh.toFixed(1)} h average sleep`:'Sleep',R.mood!=null?`Mood mostly ${MOODW[Math.round(R.mood)]}`:'',R.sh!=null?(R.sh>=7?'Well rested.':'A little more sleep helps everything else.'):'Log sleep to see it here.'],
  ...(R.schedN?[['🕰️','Sleep schedule',`${R.schedOn} of ${R.schedN} nights on your usual times`,R.timingTip||(R.schedOn/R.schedN>=.7?'Nice and steady.':'Steady bedtimes help energy and mood as much as the hours do.')]]:[]),
  ['🥗',`Food logged on ${R.fd} day${R.fd===1?'':'s'}`,R.prot!=null?`${R.prot} g protein a day${R.pt?' (goal '+R.pt+' g)':''}`:'',R.med?`Plus ${R.med} minutes of meditation 🧘`:''],
  ['🏅',R.B?`${R.B} new badge${R.B===1?'':'s'}`:'Badges',`🍃 ${leaves().toLocaleString()} leaves to spend`,'Visit Sprig’s garden to decorate.'],
  ['💡','One idea for next week',R.idea,'']];
 RC={i:0,slides,ws,t:null};const o=document.createElement('div');o.id='recap';o.setAttribute('role','dialog');o.setAttribute('aria-label','Your week in review');document.body.appendChild(o);recapDraw();try{sfx('sfx-sparkle',.5)}catch(e){}}
function recapDraw(){const o=document.getElementById('recap');if(!o||!RC)return;const s=RC.slides[RC.i],last=RC.i===RC.slides.length-1;
 o.innerHTML=`<div class="rc-in rc-s${RC.i%4}"><div class="rc-bars">${RC.slides.map((_,j)=>`<i class="${j<RC.i?'d':j===RC.i?'c':''}"></i>`).join('')}</div>
 <button class="rc-x" data-rc="x" aria-label="Close">✕</button>
 <div class="rc-body" data-rc="next"><div class="rc-ic">${s[0]}</div><h2>${esc(s[1])}</h2>${s[2]?`<p class="rc-big">${esc(s[2])}</p>`:''}${s[3]?`<p>${esc(s[3])}</p>`:''}
 ${RC.i===0?`<div class="rc-sprig">${typeof animImg==='function'?animImg('anim-idle','rc-img'):''}</div>`:''}</div>
 <div class="rc-nav"><button data-rc="prev" ${RC.i?'':'disabled'} aria-label="Back">‹</button><span class="lab">${RC.i+1} / ${RC.slides.length}</span>${last?`<span class="rc-acts"><button data-sharecard="recap">Share</button>${typeof vGarden==='function'?'<button data-rc="garden">Garden</button>':''}<button class="pri" data-rc="done">Done</button></span>`:`<button data-rc="next" aria-label="Next">›</button>`}</div></div>`;
 clearTimeout(RC.t);if(!last&&!(typeof RM==='function'&&RM()))RC.t=setTimeout(()=>{if(RC&&RC.i<RC.slides.length-1){RC.i++;recapDraw()}},6500)}
function recapClose(){if(RC){clearTimeout(RC.t);st.settings.recapSeen=RC.ws;save()}RC=null;const o=document.getElementById('recap');if(o)o.remove();if(tab==='home')render()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-rc]');if(!b||!RC)return;const k=b.dataset.rc;
 if(k==='x'||k==='done'){recapClose();return}if(k==='garden'){recapClose();go('garden');return}
 if(k==='prev'&&RC.i>0)RC.i--;else if(k==='next'&&RC.i<RC.slides.length-1)RC.i++;recapDraw()});
document.addEventListener('keydown',e=>{if(!RC)return;if(e.key==='Escape')recapClose();else if(e.key==='ArrowRight'&&RC.i<RC.slides.length-1){RC.i++;recapDraw()}else if(e.key==='ArrowLeft'&&RC.i>0){RC.i--;recapDraw()}});

/* ================= actions ================= */
V0.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='recap'){recapOpen();return}
 if(a==='gbuy'){const it=GI(b.dataset.id),g=GD();if(!it||g.own.includes(it[0]))return;if(leaves()<it[3]){toast('Not enough leaves yet');return}
  if(!await ask(`Get the ${it[1]} for 🍃 ${it[3]}?`,'Get it'))return;g.spent=(+g.spent||0)+it[3];g.own.push(it[0]);if(g.placed.length<MAXPLACE)g.placed.push(it[0]);save();try{sfx('sfx-sparkle',.7)}catch(x){}toast(`${it[2]} ${it[1]} added to Sprig’s garden`);render();return}
 if(a==='gplace'){const g=GD(),id=b.dataset.id,i=g.placed.indexOf(id);if(i>=0)g.placed.splice(i,1);else{if(g.placed.length>=MAXPLACE){toast(`The garden fits ${MAXPLACE}. Take one out first.`);return}g.placed.push(id)}save();render();return}});

/* ================= the living garden scene (garden page) ================= */
const GSLOT=[[7,5,1],[21,15,.85],[35,3,1.05],[66,4,1.05],[80,14,.85],[93,5,1]];   // x %, bottom %, scale
function gardenSceneHTML(){const g=GD(),t=typeof homeTime==='function'?homeTime():'day',s=typeof homeSeason==='function'?homeSeason():'spring',u=n=>`style="background-image:url(${typeof homeImg==='function'?homeImg(n):'img/home/'+n+'.webp'})"`,sun=t==='night'?'moon-night':'sun-'+t;
 const fx=RM()?'':[...Array(8)].map((_,i)=>`<b class="fxp" style="left:${(i*13+5)%100}%;animation-delay:-${(i*2.1).toFixed(1)}s;animation-duration:${(12+i%3*2.5).toFixed(1)}s;--dx:${(i%2?1:-1)*(20+i*5)}px;background-image:url(img/home/fx-${s}-${i%6}.webp)"></b>`).join('');
 const deco=g.placed.slice(0,MAXPLACE).map((id,i)=>{const it=GI(id),sl=GSLOT[i];return it?`<button class="gsd" data-act="gtap" style="left:${sl[0]}%;bottom:${sl[1]}%;--s:${sl[2]};animation-delay:-${i*.7}s" aria-label="${esc(it[1])}">${gFace(it,72)}</button>`:''}).join('');
 return`<div class="gsc hs-${s} ht-${t}"><i class="l-sky" ${u('sky-'+t)}></i><i class="l-sun" ${u(sun)}></i><i class="l-far" ${u('far-'+s)}></i><i class="l-mid" ${u('mid-'+s)}></i>${t==='sunset'||t==='night'?`<i class="l-win" ${u('windows')}></i>`:''}<i class="l-front" ${u('front-'+s)}></i><div class="l-fx">${fx}</div>
 ${deco}${typeof sprigAvatarHTML==='function'?`<div class="gsprig">${sprigAvatarHTML(118)}</div>`:''}
 ${g.placed.length?'':'<div class="gsc-hint">Get a decoration below and it appears here</div>'}</div>`}
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=gtap]');if(!b)return;b.classList.remove('hop');void b.offsetWidth;b.classList.add('hop');try{sfx('sfx-tick',.4)}catch(x){}});
/* Monday mornings: open last week's story once by itself (if there's something to show). Turn off with “Show my week story on Mondays” next to Smart reminders. */
setTimeout(()=>{try{const S=st.settings,n=new Date();if(S.recapAutoOff||n.getDay()!==WS()||n.getHours()<5||tab!=='home')return;const {ws,we}=recapWeek();if(S.recapAuto===ws)return;
 const R=recapData(ws,we);if(!((R.S&&R.S.length)||R.fd||R.steps||R.med||R.walk))return;
 if(document.querySelector('#recap,.bcel,.bsheet,#splash:not([hidden]),#qa:not([hidden])'))return;S.recapAuto=ws;save();recapOpen()}catch(e){}},3500);
