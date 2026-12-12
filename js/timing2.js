/* Littlespring · Timing (12.65). Records when things happen so Connections can look at timing, not just amounts:
   - mood and energy check-ins get the time you tapped them (mt / et, "HH:MM")
   - weigh-ins and symptoms logged for today get the time you saved them (t)
   - food entries can carry a "time eaten" (at, "HH:MM"); otherwise the time you logged it is used when it fits the meal
   - Sleep gets a "Your sleep schedule" card: usual bedtime and wake-up, how steady they are, and the weekend shift */
const hm2m=s=>{const m=/^(\d{1,2}):(\d{2})/.exec(String(s||''));return m?+m[1]*60+ +m[2]:null};
const m2hm=m=>{m=((Math.round(m)%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')};
const nowHM=()=>{const d=new Date();return m2hm(d.getHours()*60+d.getMinutes())};
const tmMed=a=>{const s=a.slice().sort((x,y)=>x-y),n=s.length;return n?(n%2?s[(n-1)/2]:(s[n/2-1]+s[n/2])/2):null};
const tmSD=a=>{if(a.length<2)return null;const m=a.reduce((x,y)=>x+y,0)/a.length;return Math.sqrt(a.reduce((x,y)=>x+(y-m)*(y-m),0)/a.length)};

/* stamp the time on today's new entries when you save (not on entries arriving by sync) */
{const _s=save;save=function(){try{if(!(typeof SY!=='undefined'&&SY.applying)&&st&&st.settings&&st.settings.welcomed){const d=today(),t=nowHM();
 (st.weights||[]).forEach(w=>{if(w.d===d&&!w.t&&!w.src)w.t=t});
 (st.symptoms||[]).forEach(s=>{if(s.d===d&&!s.t)s.t=t});
 (st.moods||[]).forEach(m=>{if(m.d!==d)return;if(m.m&&!m.mt)m.mt=t;if(!m.m)delete m.mt;if(m.e&&!m.et)m.et=t;if(!m.e)delete m.et})}}catch(e){}return _s.apply(this,arguments)}}
// changing today's mood or energy moves its time to now
{const _ms=moodSet;moodSet=function(k,v){const M=st.moods||[],m=M.find(x=>x.d===today());if(m)delete m[k==='e'?'et':'mt'];return _ms.apply(this,arguments)}}

/* ---------- when you ate ---------- */
const MEALWIN={breakfast:[300,660,480],lunch:[660,900,750],dinner:[1020,1320,1110],b:[300,660,480],l:[660,900,750],d:[1020,1320,1110]};   // [from, to, usual] in minutes
function eatMin(f){if(!f)return null;const a=hm2m(f.at);if(a!=null)return a;const w=MEALWIN[f.ml];
 if(f.t){const x=new Date(+f.t);if(iso(x)===f.d){const m=x.getHours()*60+x.getMinutes();if(!w||(m>=w[0]-60&&m<=w[1]+120))return m}}
 return w?w[2]:null}
/* a day's eating: first and last bite, window, calories after 9 pm */
function eatDay(d){const F=st.food.filter(f=>f.d===d),T=F.map(f=>({m:eatMin(f),k:+f.k||0})).filter(x=>x.m!=null);if(T.length<2)return null;
 const ms=T.map(x=>x.m),first=Math.min(...ms),last=Math.max(...ms);return{first,last,win:(last-first)/60,lateK:T.filter(x=>x.m>=1260).reduce((a,x)=>a+x.k,0),k:F.reduce((a,f)=>a+(+f.k||0),0)}}
/* ate within 2 hours of going to bed that night (bedtime from the next morning's sleep log), or after 9 pm if no bedtime */
function lateEat(d){const E=eatDay(d);if(!E)return null;const sl=st.sleep.find(x=>x.d===addD(d,1)),b=sl?bedM(sl):null;return b!=null?E.last>=b-120:E.last>=1260}

/* ---------- sleep schedule ---------- */
const bedM=x=>{const m=hm2m(x&&x.bed);return m==null?null:(m<720?m+1440:m)};   // after midnight counts as late
const wakeM=x=>hm2m(x&&x.wake);
/* how far a night was from your usual: compares with the median of the 14 nights before it (needs 4) */
function slOff(d){const L=st.sleep.filter(x=>x.d<d&&x.d>=addD(d,-14)&&x.bed&&x.wake),me=st.sleep.find(x=>x.d===d);if(!me||!me.bed||L.length<4)return null;
 const ub=tmMed(L.map(bedM)),uw=tmMed(L.map(wakeM));return{bed:bedM(me)-ub,wake:wakeM(me)-uw}}
const slSteady=o=>o&&Math.abs(o.bed)<=30&&Math.abs(o.wake)<=45;
const slOffSched=o=>o&&(Math.abs(o.bed)>=60||Math.abs(o.wake)>=60);
function slSched(days){days=days||28;const from=addD(today(),-days),L=st.sleep.filter(x=>x.d>from&&x.bed&&x.wake).sort((a,b)=>a.d<b.d?-1:1);if(L.length<5)return null;
 const B=L.map(bedM),W=L.map(wakeM),ub=tmMed(B),uw=tmMed(W),steady=L.filter((x,i)=>Math.abs(B[i]-ub)<=30&&Math.abs(W[i]-uw)<=30).length;
 const mid=x=>(bedM(x)+((wakeM(x)+1440)>bedM(x)?wakeM(x)+1440:wakeM(x)+2880))/2,dow=x=>new Date(x.d+'T12:00').getDay(),we=L.filter(x=>[0,6].includes(dow(x))),wd=L.filter(x=>![0,6].includes(dow(x)));
 const shift=we.length>=2&&wd.length>=3?tmMed(we.map(mid))-tmMed(wd.map(mid)):null;
 const mad=(A,u)=>A.reduce((a,v)=>a+Math.abs(v-u),0)/A.length;return{L,ub,uw,sdB:mad(B,ub),sdW:mad(W,uw),steady,n:L.length,shift}}
const fmtMins=m=>{m=Math.round(Math.abs(m));const h=Math.floor(m/60),r=m%60;return h?(r?`${h} h ${r} min`:`${h} h`):`${r} min`};
function slSchedHTML(){const S=slSched();
 if(!S)return`<div class="card" id="slsched"><h3>🕰️ Your sleep schedule</h3><p class="lab" style="margin:4px 0 0">Log bedtime and wake-up for 5 nights to see your usual times and how steady they are. A steady schedule matters as much as the hours.</p></div>`;
 const pct=Math.round(S.steady/S.n*100),tone=pct>=70?'var(--ok,#5f8f5a)':pct>=40?'#C9A227':'#c2410c';
 const w=300,h=110,x=i=>58+i*(w-70)/Math.max(1,S.n-1),lo=Math.min(...S.L.map(bedM))-30,hi=Math.max(...S.L.map(x=>wakeM(x)+1440))+30,y=m=>8+(m-lo)/(hi-lo)*(h-16);
 const bars=S.L.map((n,i)=>`<line x1="${x(i)}" x2="${x(i)}" y1="${y(bedM(n))}" y2="${y(wakeM(n)+1440)}" stroke="#8b5cf6" stroke-width="5" stroke-linecap="round" opacity=".75"/>`).join('');
 return`<div class="card" id="slsched"><div class="ex-top"><h3>🕰️ Your sleep schedule</h3><span class="lab">last 4 weeks</span></div>
 <div class="grid" style="margin-top:6px"><div><div class="lab">Usual bedtime</div><b class="slt">${fmtHM(m2hm(S.ub))}</b></div><div><div class="lab">Usual wake-up</div><b class="slt">${fmtHM(m2hm(S.uw))}</b></div></div>
 <div style="margin-top:10px"><div class="lab">On schedule</div><b style="color:${tone}">${S.steady} of ${S.n} nights</b> <span class="lab">within 30 minutes of both</span></div>
 <svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Bedtime to wake-up for each night" style="width:100%;height:auto;margin-top:8px"><g font-size="11" fill="var(--mut,#8a7a6a)"><text x="0" y="${y(S.ub)+4}">${esc(fmtHM(m2hm(S.ub)))}</text><text x="0" y="${y(S.uw+1440)+4}">${esc(fmtHM(m2hm(S.uw)))}</text></g><line x1="50" x2="${w-4}" y1="${y(S.ub)}" y2="${y(S.ub)}" stroke="var(--line)" stroke-dasharray="4 4"/><line x1="50" x2="${w-4}" y1="${y(S.uw+1440)}" y2="${y(S.uw+1440)}" stroke="var(--line)" stroke-dasharray="4 4"/>${bars}</svg>
 ${S.sdB!=null?`<p class="lab" style="margin:6px 0 0">On average your bedtime lands ${Math.round(S.sdB)} minutes from your usual, your wake-up ${Math.round(S.sdW)} minutes.</p>`:''}
 ${S.shift!=null&&S.shift>=60?`<p style="margin:6px 0 0">Weekends run about ${Math.round(S.shift)} minutes later than weekdays. A shift that size can feel like jet lag on Monday.</p>`:''}
 <p class="lab" style="margin:6px 0 0">${pct>=70?'Nice and steady. Keeping these times on weekends helps too.':'Going to bed and getting up at about the same time, even on weekends, helps energy and mood as much as the hours do.'}</p></div>`}
{const _v=vSleep;vSleep=function(){const r=_v.apply(this,arguments);try{const c=$('#bodyc'),ch=c&&c.querySelector('#schart');if(ch&&!c.querySelector('#slsched'))ch.closest('.card').insertAdjacentHTML('beforebegin',slSchedHTML())}catch(e){}return r}}

/* ---------- food: "time eaten" in the entry editor ---------- */
{const _fe=feHTML;feHTML=function(e){const h=_fe.apply(this,arguments),m=eatMin(e);
 const row=`<label class="row feat" style="gap:8px;margin-top:8px;align-items:center;flex-wrap:wrap"><span class="lab" style="flex:1 1 8em">Time eaten</span><input id="feat" type="time" value="${m==null?'':m2hm(m)}" aria-label="Time eaten" style="width:auto;max-width:150px"></label>`;
 return h.replace('<div id="fec">',row+'<div id="fec">')}}
V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act=fesave]');if(!b||!fEd)return;const e=st.food.find(x=>x.id===fEd.id),i=$('#feat');if(!e||!i)return;
 const v=i.value;if(v===i.defaultValue)return;if(v)e.at=v;else delete e.at},true);
