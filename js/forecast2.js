/* Littlespring · Weather in Connections, tomorrow's forecast and the symptom detective (12.67).
   - Weather: with "Match my weather" on in the garden, the daily high, rain and air pressure for the last 3 months are kept
     in st.wxDays {'YYYY-MM-DD': {hi, rain, p}} (same rough location, same free MET Norway forecast, see cool2.js). MET Norway has no
     past weather, so each day keeps the forecast made for it the day before (from the day you turn it on). Connections compares them
     with mood, energy, sleep and symptoms.
   - Tomorrow's forecast: in the evening Sprig gives one line about tomorrow, built from your own Connections.
   - Symptom detective: when a symptom keeps coming back, Dewey asks one question that fills a gap in your logs.
     Answers are kept in st.dayFlags {'YYYY-MM-DD': {late:1|0, drink:1|0, caf:1|0}} and used by Connections. */
const wxDays=()=>st.wxDays&&typeof st.wxDays==='object'&&!Array.isArray(st.wxDays)?st.wxDays:(st.wxDays={});
async function wxHistory(force){const S=st.settings;if(!S.gWeather||!S.gLoc||!navigator.onLine)return;if(!force&&S.wxHistAt===today())return;
 try{const j=await metFetch(),W=wxDays(),td=today(),H={};
  ((j.properties||{}).timeseries||[]).forEach(x=>{const d=iso(new Date(x.time)),D=x.data||{},i=(D.instant||{}).details||{},h=H[d]=H[d]||{t:[],p:[],r:0};
   if(i.air_temperature!=null)h.t.push(i.air_temperature);if(i.air_pressure_at_sea_level!=null)h.p.push(i.air_pressure_at_sea_level);
   const n=D.next_1_hours&&D.next_1_hours.details||D.next_6_hours&&D.next_6_hours.details;if(n&&n.precipitation_amount!=null)h.r+=n.precipitation_amount});
  // past days are never changed; today keeps the forecast it got yesterday; later days get the newest forecast
  Object.keys(H).forEach(d=>{const h=H[d];if(d<td||(d===td&&W[d])||!h.t.length||(d>td&&h.t.length<3))return;
   W[d]={hi:metT(Math.max(...h.t)),rain:Math.round(h.r*10)/10,p:h.p.length?Math.round(h.p.reduce((a,b)=>a+b,0)/h.p.length):null,u:tempIsC()?'c':'f'}});
  Object.keys(W).forEach(d=>{if(d<addD(today(),-400))delete W[d]});S.wxHistAt=today();save0()}catch(e){}}
setTimeout(()=>wxHistory(),4000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)wxHistory()});
// turning garden weather on fetches the history straight away
document.addEventListener('change',e=>{if(e.target.id==='gwx'&&e.target.checked)setTimeout(()=>wxHistory(true),3000)});
const wxHot=w=>w&&w.hi!=null?(w.u==='c'?w.hi>=29:w.hi>=85):null;
const wxDrop=d=>{const W=wxDays(),a=W[d],b=W[addD(d,-1)];return a&&b&&a.p!=null&&b.p!=null?b.p-a.p>=5:null};

/* day flags from the symptom detective fill gaps in Connections */
const dayFlags=()=>st.dayFlags&&typeof st.dayFlags==='object'&&!Array.isArray(st.dayFlags)?st.dayFlags:(st.dayFlags={});
{const _le=lateEat;lateEat=function(d){const v=_le.apply(this,arguments);if(v!=null)return v;const f=dayFlags()[d];return f&&(f.late===1||f.late===0)?!!f.late:null}}

/* ---------- weather connections ---------- */
let ins5C=null;
{const _i=insights;insights=function(){const base=_i.apply(this,arguments);if(base.__w)return base;const ck=(typeof ins3Gen!=='undefined'?ins3Gen:0)+'|'+today()+'|'+Object.keys(wxDays()).length;if(ins5C&&ins5C.k===ck)return ins5C.v;try{
 const W=wxDays(),avg=a=>a.reduce((x,y)=>x+y,0)/a.length,out=[],D=[];for(let i=0;i<60;i++)D.push(addD(today(),-i));
 const cmp=(A,B,min,mk)=>{if(A.length>=3&&B.length>=3){const a=avg(A),b=avg(B);if(Math.abs(a-b)>=min)out.push(mk(a,b))}};
 const mo=d=>(st.moods||[]).find(x=>x.d===d)||{},M=d=>+mo(d).m||null,E=d=>+mo(d).e||null,H=d=>{const x=st.sleep.find(s=>s.d===addD(d,1));return x?+x.h:null},f1=v=>v.toFixed(1);
 const hot=d=>wxHot(W[d]),rain=d=>W[d]?W[d].rain>=2:null,drop=d=>wxDrop(d);
 if(Object.keys(W).length>=7){
  cmp(D.filter(d=>hot(d)===true&&M(d)).map(M),D.filter(d=>hot(d)===false&&M(d)).map(M),.4,(a,b)=>({i:'☀️',t:a<b?`Your mood is lower on hot days (${f1(a)} vs ${f1(b)} out of 5).`:`Hot days lift your mood (${f1(a)} vs ${f1(b)} out of 5).`,g:true,s:Math.abs(a-b)/.4}));
  cmp(D.filter(d=>hot(d)===true&&H(d)!=null).map(H),D.filter(d=>hot(d)===false&&H(d)!=null).map(H),.3,(a,b)=>({i:'☀️',t:a<b?`You sleep about ${Math.round((b-a)*60)} minutes less on hot nights. A cooler bedroom may help.`:`Hot nights haven’t cut your sleep so far.`,g:a<b,s:Math.abs(a-b)/.3}));
  cmp(D.filter(d=>rain(d)===true&&M(d)).map(M),D.filter(d=>rain(d)===false&&M(d)).map(M),.4,(a,b)=>({i:'🌈',t:a<b?`Rainy days come with a lower mood (${f1(a)} vs ${f1(b)}). Daylight lamps or a walk between showers may help.`:`Rainy days haven’t lowered your mood so far.`,g:a<b,s:Math.abs(a-b)/.4}));
  cmp(D.filter(d=>rain(d)===true&&E(d)).map(E),D.filter(d=>rain(d)===false&&E(d)).map(E),.4,(a,b)=>({i:'🌈',t:a<b?`Your energy is lower on rainy days (${f1(a)} vs ${f1(b)}).`:`Rain hasn’t lowered your energy so far.`,g:a<b,s:Math.abs(a-b)/.4}));
  const SY=st.symptoms||[],logged=D.filter(d=>st.food.some(f=>f.d===d)||st.sleep.some(s=>s.d===d)||M(d));
  [...new Set(SY.map(s=>s.k))].forEach(k=>{const hit=new Set(SY.filter(s=>s.k===k).map(s=>s.d));if([...hit].filter(d=>D.includes(d)).length<3)return;
   const yes=logged.filter(d=>drop(d)===true),no=logged.filter(d=>drop(d)===false);if(yes.length<3||no.length<3)return;const wy=yes.filter(d=>hit.has(d)).length,wn=no.filter(d=>hit.has(d)).length,ry=wy/yes.length,rn=wn/no.length;
   if(wy>=2&&ry-rn>=.2&&ry>=1.5*rn)out.push({i:'🌬️',t:`${k} showed up on ${wy} of ${yes.length} days when the air pressure dropped, compared with ${wn} of ${no.length} other days.`,g:true,s:(ry-rn)/.2})})}
 const v=base.concat(out).sort((x,y)=>(y.g-x.g)||(y.s-x.s));v.__t=base.__t;v.__x=base.__x;v.__u=base.__u;v.__w=1;ins5C={k:ck,v};return v}catch(e){console.error(e);return base}}}
if(typeof TIMING_ICONS!=='undefined')TIMING_ICONS.push('☀️','🌈','🌬️');
{const _sf=symFactors;symFactors=function(day){const f=_sf.apply(this,arguments);try{if(wxDrop(day))f.add('🌬️ a drop in air pressure');if(wxHot(wxDays()[day]))f.add('☀️ a hot day');
 const fl=dayFlags()[addD(day,-1)]||{};if(fl.drink===1)f.add('🍷 alcohol the day before');if(fl.caf===1)f.add('☕ late caffeine the day before')}catch(e){}return f}}

/* ---------- tomorrow's forecast ---------- */
function tomorrowCast(){const d=today(),L=[];try{const I=insights().filter(x=>x.g),has=re=>I.find(x=>re.test(x.t));
 if(lateEat(d)===true){const x=has(/close to bedtime|eat within/);if(x)L.push(['late','You ate close to bedtime tonight. In the past that meant less sleep or a heavier morning, so plan an easy start tomorrow.'])}
 if(cafLate(d)>0&&has(/caffeine/))L.push(['caf','You had caffeine after your cutoff. Your notes say that tends to cost you rest, so try to wind down early.']);
 const h=(st.habits||{})[d];if(h&&+h.dr>0&&has(/drinking|Drinks/))L.push(['drink','You had a drink today. Extra water before bed should help tomorrow morning.']);
 if(wkLate(d)===true&&has(/late workouts|workouts that end/))L.push(['wk','You worked out late. Give yourself a slower wind-down tonight so you still fall asleep on time.']);
 const S=slSched();if(S){const n=new Date(),m=n.getHours()*60+n.getMinutes(),bm=m<720?m+1440:m;if(bm>S.ub+30&&has(/usual schedule/))L.push(['sched','You’re past your usual bedtime. Nights on your schedule come with better mood and energy for you.'])}
 const W=wxDays()[addD(d,1)];if(W&&wxHot(W)&&has(/hot/))L.push(['hot','Tomorrow will be hot. Hot days have been harder on you, so keep water close.']);
 if(W&&W.rain>=2&&has(/Rainy|rainy/))L.push(['rain','Rain is expected tomorrow. A little daylight in the morning can help on rainy days.'])}catch(e){}return L}
{const _sp=sprigTips;sprigTips=function(){const T=_sp.apply(this,arguments);try{const hr=new Date().getHours();if(hr>=19||hr<2){const C=tomorrowCast();if(C.length){T.push({id:'cast',p:62,t:'Tomorrow’s forecast: '+C[0][1]});T.sort((a,b)=>b.p-a.p)}}}catch(e){}return T}}

/* ---------- symptom detective ---------- */
const DETQ=[['late','Did you eat close to bedtime last night?',d=>lateEat(d)==null],['drink','Did you have any alcohol yesterday?',d=>{const h=(st.habits||{})[d];return!(h&&h.dr!=null)}],['caf','Did you have caffeine late yesterday?',d=>!st.food.some(f=>f.d===d)]];
function detQuestion(){const d=today(),y=addD(d,-1),SY=st.symptoms||[],T=SY.filter(s=>s.d===d);if(!T.length)return null;
 const rep=T.find(s=>new Set(SY.filter(x=>x.k===s.k&&x.d<d&&x.d>=addD(d,-30)).map(x=>x.d)).size>=2);if(!rep)return null;
 const fl=dayFlags()[y]||{},q=DETQ.find(([k,,need])=>fl[k]==null&&need(y));return q?{sym:rep.k,k:q[0],t:q[1],y}:null}
function detHTML(){const q=detQuestion();if(!q)return'';return`<div class="detq row" style="gap:10px;flex-wrap:nowrap;align-items:flex-start;margin-top:10px;padding:10px;border-radius:14px;background:var(--soft,#fbeee6)"><img src="${typeof buddyArt==='function'?buddyArt('read'):'img/art/icon-buddy.webp'}" alt="" style="width:44px;height:44px;object-fit:contain;flex:none"><div style="flex:1;min-width:0"><div class="lab">${esc(q.sym)} again. Dewey wonders:</div><b>${esc(q.t)}</b>
 <div class="row" style="gap:6px;margin-top:6px"><button class="chip" data-act="detans" data-k="${q.k}" data-d="${q.y}" data-v="1">Yes</button><button class="chip" data-act="detans" data-k="${q.k}" data-d="${q.y}" data-v="0">No</button><button class="chip" data-act="detans" data-k="${q.k}" data-d="${q.y}" data-v="">Not sure</button></div></div></div>`}
{const _b=bodyTodayHTML;bodyTodayHTML=function(){const h=_b.apply(this,arguments);try{const q=detHTML();return q?h.replace('<form id="symf"',q+'<form id="symf"'):h}catch(e){return h}}}
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=detans]');if(!b)return;const F=dayFlags(),d=b.dataset.d,o=F[d]||(F[d]={});o[b.dataset.k]=b.dataset.v===''?-1:+b.dataset.v;save();render();toast('Thanks! Dewey added that to your notes.')});
