/* Littlespring · More timing connections (12.66).
   - workouts: how close to bedtime you finished → that night's sleep, how rested you wake and wake-ups
   - caffeine: uses the time you ate or drank it; late caffeine → how rested you wake and next-day energy; hours before bed → sleep
   - water: each glass logged for today records its time (st.waterT {'YYYY-MM-DD': ['HH:MM', …]}); evening water → wake-ups;
     water early in the day → afternoon energy
   - an afternoon energy check-in (moods[].pe, time in pet) from noon; Connections looks at what comes before a slump */

/* caffeine uses "time eaten" when you set one */
cafLate=function(d){const[h,m]=cafCut().split(':').map(Number),c=h*60+m;return Math.round(st.food.filter(f=>f.d===d&&+f.cf>0).reduce((a,f)=>{const x=eatMin(f);return x!=null&&x>=c?a+(+f.cf):a},0))};
const cafLast=d=>{const T=st.food.filter(f=>f.d===d&&+f.cf>0).map(eatMin).filter(x=>x!=null);return T.length?Math.max(...T):null};

/* water times */
const waterT=()=>st.waterT&&typeof st.waterT==='object'&&!Array.isArray(st.waterT)?st.waterT:(st.waterT={});
{const _wa=waterAdd;waterAdd=function(n,d){const r=_wa.apply(this,arguments);try{d=d||today();if(d===today()){const W=waterT(),L=W[d]||(W[d]=[]);
 if(n>0)for(let i=0;i<Math.min(n,20);i++)L.push(nowHM());else if(n<0)L.splice(Math.max(0,L.length+n));const tot=waterOn(d);if(L.length>tot)L.splice(0,L.length-tot);if(!L.length)delete W[d]}}catch(e){}return r}}

/* workouts: when they ended (only when finished on the day they're dated) */
function wkEndMin(s){if(!s||!s.t)return null;const x=new Date(+s.t);return iso(x)===s.date?x.getHours()*60+x.getMinutes():null}
/* finished within 3 hours of that night's bedtime (or after 7 pm if no bedtime) */
function wkLate(d){const E=sessions().filter(s=>s.date===d).map(wkEndMin).filter(x=>x!=null);if(!E.length)return null;const last=Math.max(...E),sl=st.sleep.find(x=>x.d===addD(d,1)),b=sl?bedM(sl):null;return b!=null?last>=b-180:last>=1140}

/* ---------- afternoon energy check-in ---------- */
const peOn=()=>new Date().getHours()>=12;
{const _mc=moodCardHTML;moodCardHTML=function(){const h=_mc.apply(this,arguments);try{const m=(st.moods||[]).find(x=>x.d===today())||{};if(!peOn()&&!m.pe)return h;
 const row=`<div class="lab" style="margin-top:8px">Afternoon energy</div><div class="row" style="gap:4px;margin-top:4px">${ENE.map((e,i)=>`<button class="chip" style="font-size:22px;margin:0;min-width:48px" data-act="peset" data-v="${i+1}" aria-pressed="${m.pe===i+1}" aria-label="Afternoon energy ${i+1} of 5">${e}</button>`).join('')}</div>`;
 return h.replace(/(data-k="e"[\s\S]*?<\/div>)/,'$1'+row)}catch(e){return h}}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act=peset]');if(!b)return;e.preventDefault();e.stopPropagation();const v=+b.dataset.v,M=st.moods||(st.moods=[]);let m=M.find(x=>x.d===today());
 if(!m){m={d:today()};M.push(m)}if(m.pe===v){delete m.pe;delete m.pet}else{m.pe=v;m.pet=nowHM()}if(!m.m&&!m.e&&!m.pe)st.moods=M.filter(x=>x!==m);save();if(typeof qaRender==='function'&&b.closest('#qabox'))qaRender();else render()},true);
// keep an afternoon-only check-in when the morning mood/energy are cleared
{const _ms=moodSet;moodSet=function(k,v){const before=(st.moods||[]).find(x=>x.d===today()),pe=before&&before.pe,pet=before&&before.pet;const r=_ms.apply(this,arguments);
 if(pe&&!(st.moods||[]).some(x=>x.d===today())){st.moods.push({d:today(),pe,pet});save()}return r}}
{const _sp=sprigTips;sprigTips=function(){const T=_sp.apply(this,arguments);try{const n=new Date(),hr=n.getHours(),m=(st.moods||[]).find(x=>x.d===today());
 if(hr>=14&&hr<18&&!(m&&m.pe)&&!((st.settings.sprigHide||{})[today()]||[]).includes('pe')){T.push({id:'pe',p:31,t:'How’s your energy this afternoon? One tap helps Littlespring spot what causes slumps.',b:['Check in','sprpe']});T.sort((a,b)=>b.p-a.p)}}catch(e){}return T}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act=sprpe]');if(!b)return;e.preventDefault();e.stopPropagation();qaOpen('mood')},true);

/* ---------- the new connections ---------- */
let ins4C=null;
{const _i=insights;insights=function(){const base=_i.apply(this,arguments);if(base.__u)return base;const ck=(typeof ins3Gen!=='undefined'?ins3Gen:0)+'|'+today()+'|'+st.food.length+'|'+st.sleep.length;if(ins4C&&ins4C.k===ck)return ins4C.v;try{
 const avg=a=>a.reduce((x,y)=>x+y,0)/a.length,out=[],D=[];for(let i=0;i<60;i++)D.push(addD(today(),-i));
 const cmp=(A,B,min,mk)=>{if(A.length>=3&&B.length>=3){const a=avg(A),b=avg(B);if(Math.abs(a-b)>=min)out.push(mk(a,b))}};
 const mo=d=>(st.moods||[]).find(x=>x.d===d)||{},E=d=>+mo(d).e||null,PE=d=>+mo(d).pe||null,sl=d=>st.sleep.find(x=>x.d===d),nx=d=>addD(d,1);
 const Q=d=>{const x=sl(d);return x&&x.q?+x.q:null},WK=d=>{const x=sl(d);return x&&x.rated?(+x.wk||0):null},H=d=>{const x=sl(d);return x?+x.h:null},f1=v=>v.toFixed(1);
 // 1. workout timing → that night
 const WL={};D.forEach(d=>WL[d]=wkLate(d));const late=d=>WL[d]===true,early=d=>WL[d]===false;
 cmp(D.filter(d=>late(d)&&H(nx(d))!=null).map(d=>H(nx(d))),D.filter(d=>early(d)&&H(nx(d))!=null).map(d=>H(nx(d))),.25,(a,b)=>({i:'🌛',t:a<b?`You sleep about ${Math.round((b-a)*60)} minutes less after workouts that end within 3 hours of bed.`:`Evening workouts haven’t cut your sleep so far.`,g:a<b,s:Math.abs(a-b)/.25}));
 cmp(D.filter(d=>late(d)&&Q(nx(d))).map(d=>Q(nx(d))),D.filter(d=>early(d)&&Q(nx(d))).map(d=>Q(nx(d))),.4,(a,b)=>({i:'🌛',t:a<b?`You wake up less rested after late workouts (${f1(a)} vs ${f1(b)} out of 5). Earlier in the day may suit you better.`:`Late workouts haven’t left you less rested so far.`,g:a<b,s:Math.abs(a-b)/.4}));
 cmp(D.filter(d=>late(d)&&WK(nx(d))!=null).map(d=>WK(nx(d))),D.filter(d=>early(d)&&WK(nx(d))!=null).map(d=>WK(nx(d))),.5,(a,b)=>({i:'🌛',t:a>b?`You wake up more during the night after late workouts (${f1(a)} vs ${f1(b)} times).`:`Late workouts haven’t woken you up more so far.`,g:a>b,s:Math.abs(a-b)/.5}));
 // 2. caffeine timing → how rested, next-day energy, hours before bed
 const cl={};D.forEach(d=>cl[d]=cafLate(d));const hasCaf=d=>st.food.some(f=>f.d===d&&+f.cf>0);
 cmp(D.filter(d=>cl[d]>0&&Q(nx(d))).map(d=>Q(nx(d))),D.filter(d=>hasCaf(d)&&cl[d]===0&&Q(nx(d))).map(d=>Q(nx(d))),.4,(a,b)=>({i:'☕',t:a<b?`You wake up less rested after caffeine past your cutoff (${f1(a)} vs ${f1(b)} out of 5).`:`Late caffeine hasn’t left you less rested so far.`,g:a<b,s:Math.abs(a-b)/.4}));
 cmp(D.filter(d=>cl[d]>0&&E(nx(d))).map(d=>E(nx(d))),D.filter(d=>hasCaf(d)&&cl[d]===0&&E(nx(d))).map(d=>E(nx(d))),.4,(a,b)=>({i:'☕',t:a<b?`Your energy is lower the day after late caffeine (${f1(a)} vs ${f1(b)}).`:`Late caffeine hasn’t lowered your next-day energy so far.`,g:a<b,s:Math.abs(a-b)/.4}));
 const gap=d=>{const c=cafLast(d),x=sl(nx(d)),b=x?bedM(x):null;return c!=null&&b!=null?(b-c)/60:null};
 cmp(D.filter(d=>gap(d)!=null&&gap(d)>=8&&H(nx(d))!=null).map(d=>H(nx(d))),D.filter(d=>gap(d)!=null&&gap(d)<6&&H(nx(d))!=null).map(d=>H(nx(d))),.25,(a,b)=>({i:'☕',t:a>b?`When your last caffeine is 8+ hours before bed you sleep about ${Math.round((a-b)*60)} minutes more than when it’s under 6 hours.`:`The time of your last caffeine hasn’t changed your sleep so far.`,g:a>b,s:Math.abs(a-b)/.25}));
 // 3. water timing
 const WT=waterT(),wt=d=>(WT[d]||[]).map(hm2m).filter(x=>x!=null),wLate=d=>{const T=wt(d);return T.length>=3?T.filter(m=>m>=1080).length/T.length>=.4:null},wEarly=d=>{const T=wt(d);return T.length>=3?T.filter(m=>m<840).length/T.length>=.5:null};
 cmp(D.filter(d=>wLate(d)===true&&WK(nx(d))!=null).map(d=>WK(nx(d))),D.filter(d=>wLate(d)===false&&WK(nx(d))!=null).map(d=>WK(nx(d))),.5,(a,b)=>({i:'💧',t:a>b?`You wake up more at night when a lot of your water comes after 6 pm (${f1(a)} vs ${f1(b)} times). Drinking more earlier may help.`:`Evening water hasn’t woken you up more so far.`,g:a>b,s:Math.abs(a-b)/.5}));
 cmp(D.filter(d=>wEarly(d)===true&&(PE(d)||E(d))).map(d=>PE(d)||E(d)),D.filter(d=>wEarly(d)===false&&(PE(d)||E(d))).map(d=>PE(d)||E(d)),.4,(a,b)=>({i:'💧',t:a>b?`Your energy is better on days you drink half your water by 2 pm (${f1(a)} vs ${f1(b)}).`:`Drinking water earlier hasn’t changed your energy so far.`,g:a>b,s:Math.abs(a-b)/.4}));
 // 4. afternoon energy
 const P=D.filter(d=>PE(d));if(P.length>=3){
  const both=P.filter(d=>E(d));if(both.length>=5){const drop=avg(both.map(d=>E(d)-PE(d)));if(drop>=.5)out.push({i:'🪫',t:`Your energy usually drops in the afternoon (${f1(avg(both.map(E)))} in the morning, ${f1(avg(both.map(PE)))} after noon).`,g:true,s:drop/.5})}
  const lunch=d=>{const F=st.food.filter(f=>f.d===d&&f.ml==='lunch');return F.length?F.reduce((a,f)=>a+(+f.k||0),0):null};
  cmp(P.filter(d=>lunch(d)!=null&&lunch(d)>=800).map(PE),P.filter(d=>lunch(d)!=null&&lunch(d)<=550).map(PE),.4,(a,b)=>({i:'🪫',t:a<b?`Your afternoon energy is lower after a big lunch (${f1(a)} vs ${f1(b)}). A lighter lunch and a snack later may help.`:`Big lunches haven’t lowered your afternoon energy so far.`,g:a<b,s:Math.abs(a-b)/.4}));
  cmp(P.filter(d=>H(d)!=null&&H(d)<6.5).map(PE),P.filter(d=>H(d)!=null&&H(d)>=7).map(PE),.4,(a,b)=>({i:'🪫',t:a<b?`After a short night your afternoon energy drops (${f1(a)} vs ${f1(b)}).`:`Short nights haven’t hurt your afternoons so far.`,g:a<b,s:Math.abs(a-b)/.4}));
  const bkf=d=>{const E2=eatDay(d);return E2?E2.first<=660:null};
  cmp(P.filter(d=>bkf(d)===true).map(PE),P.filter(d=>bkf(d)===false).map(PE),.4,(a,b)=>({i:'🪫',t:a>b?`Your afternoon energy is better when you eat before 11 am (${f1(a)} vs ${f1(b)}).`:`Eating later in the morning hasn’t hurt your afternoons so far.`,g:a>b,s:Math.abs(a-b)/.4}));
  const mwk=d=>{const S=sessions().filter(s=>s.date===d).map(wkEndMin).filter(x=>x!=null);return S.length?S.some(x=>x<720):null};
  cmp(P.filter(d=>mwk(d)===true).map(PE),P.filter(d=>!sessions().some(s=>s.date===d)).map(PE),.4,(a,b)=>({i:'🪫',t:a>b?`Morning workouts come with better afternoon energy (${f1(a)} vs ${f1(b)}).`:`Morning workouts haven’t changed your afternoon energy so far.`,g:a>b,s:Math.abs(a-b)/.4}))}
 const v=base.concat(out).sort((x,y)=>(y.g-x.g)||(y.s-x.s));v.__t=base.__t;v.__x=base.__x;v.__u=1;ins4C={k:ck,v};return v}catch(e){console.error(e);return base}}}
if(typeof TIMING_ICONS!=='undefined')TIMING_ICONS.push('🌛','☕','💧','🪫');

/* monthly report: afternoon energy */
{const _ms=monthStats;monthStats=function(m){const X=_ms.apply(this,arguments);try{const P=(st.moods||[]).filter(x=>x.d.slice(0,7)===m&&x.pe).map(x=>+x.pe);X.pe=P.length?P.reduce((a,b)=>a+b,0)/P.length:null}catch(e){}return X}}
{const _rl=repLines;repLines=function(m,X){const L=_rl.apply(this,arguments);if(X.pe!=null){const i=L.findIndex(x=>/Mood/.test(x[0]));L.splice(i>=0?i+1:L.length,0,['🪫 Afternoon energy',`avg ${X.pe.toFixed(1)} / 5`])}return L}}
