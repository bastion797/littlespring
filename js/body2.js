/* Littlespring · Listening to your body (12.68).
   - Rest, sick and injured days: mark today on the Train tab. They keep your streaks going, quiet the workout nudge,
     and sick or injured days count like vacation days for the weekly target. Saved in st.dayStatus {'YYYY-MM-DD': 'rest'|'sick'|'injured'}.
   - Go easy today: after a short night, waking tired, a symptom or low energy, Sprig suggests yoga or a walk instead.
   - Muscle recovery: the muscle map can show how recovered each muscle is (about 3 days after a hard session). */
const dayStatus=()=>st.dayStatus&&typeof st.dayStatus==='object'&&!Array.isArray(st.dayStatus)?st.dayStatus:(st.dayStatus={});
const DST=[['rest','🛏️','Rest day'],['sick','🩺','Sick'],['injured','🩹','Injured']];
function statusCardHTML(){const s=dayStatus()[today()];
 return`<div class="card" id="dstcard"><div class="ex-top"><b>${s?'Today: '+DST.find(x=>x[0]===s)[2]:'Not training today?'}</b></div>
 <p class="lab" style="margin:2px 0 8px">${s==='rest'?'Rest is part of getting stronger. Your streak keeps going.':s?'Get well. Your streaks are paused, not lost, and workout reminders stay quiet.':'Mark it so your streaks keep going and Littlespring doesn’t nudge you.'}</p>
 <div class="row" style="gap:6px;flex-wrap:wrap">${DST.map(([k,e,l])=>`<button class="chip" data-act="dstset" data-k="${k}" aria-pressed="${s===k}">${e} ${l}</button>`).join('')}</div></div>`}
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=dstset]');if(!b)return;const D=dayStatus(),d=today(),k=b.dataset.k;if(D[d]===k)delete D[d];else D[d]=k;save();render();
 if(D[d])toast(k==='rest'?'Rest day marked. Enjoy it.':'Take care. Streaks are paused.')});
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(tab==='workout'&&!(typeof draft!=='undefined'&&draft)&&!document.getElementById('dstcard')&&!sessions().some(s=>s.date===today())){const w=document.querySelector('#view .wrap');const first=w&&w.querySelector('.card');if(first)first.insertAdjacentHTML('afterend',statusCardHTML())}}catch(e){}return r}}
// sick or injured days count like vacation days for the weekly target
{const _vw=vacWeek;vacWeek=function(ws){if(_vw.apply(this,arguments))return true;let n=0;for(let i=0;i<7;i++){const d=addD(ws,i);if(vacNow(d)||['sick','injured'].includes(dayStatus()[d]))n++}return n>=3}}
// no workout nudge on a marked day
{const _t=todayItems;todayItems=function(){const I=_t.apply(this,arguments);return dayStatus()[today()]?I.filter(i=>i.k!=='workout'):I}}

/* ---------- go easy today ---------- */
function easySignals(d){d=d||today();const L=[],sl=st.sleep.find(x=>x.d===d),mo=(st.moods||[]).find(x=>x.d===d)||{};
 if(sl&&+sl.h<6)L.push('short');if(sl&&sl.q&&+sl.q<=2)L.push('tired');if(sl&&sl.rated&&+sl.wk>=3)L.push('woke');
 if((mo.e&&+mo.e<=2)||(mo.pe&&+mo.pe<=2))L.push('energy');if((st.symptoms||[]).some(s=>s.d===d&&s.sev>=2))L.push('symptom');
 try{if(typeof cyPhaseOn==='function'&&cyPhaseOn(d)==='period')L.push('period')}catch(e){}return L}
{const _sp=sprigTips;sprigTips=function(){const T=_sp.apply(this,arguments);try{const d=today(),hr=new Date().getHours(),S=easySignals(d);
 if(!dayStatus()[d]&&!sessions().some(s=>s.date===d)&&hr>=7&&hr<20&&(S.length>=2||(S.includes('tired')&&S.includes('short')))){
  const why=S.includes('short')?'Last night was short':S.includes('tired')?'You woke up tired':S.includes('energy')?'Your energy is low':S.includes('symptom')?'You’re not feeling great':'Your body is asking for a lighter day';
  T.push({id:'easy',p:68,t:`${why}. A gentle day may suit you better: gentle yoga or an easy walk still counts.`,b:['Gentle yoga','goeasy']});T.sort((a,b)=>b.p-a.p)}}catch(e){}return T}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act=goeasy]');if(!b)return;e.preventDefault();e.stopPropagation();bodyMode='yoga';go('body')},true);

/* ---------- muscle recovery ---------- */
let musView='week';
function muscleRecovery(){const o=Object.fromEntries(Object.keys(MUS).map(k=>[k,0])),now=Date.now();
 sessions().filter(s=>s.date>=addD(today(),-4)).forEach(s=>{const t=+s.t||new Date(s.date+'T18:00').getTime(),h=(now-t)/36e5;if(h<0||h>=72)return;const w=1-h/72;
  (s.ex||[]).forEach(e=>{const n=e.sets.filter(x=>x.done).length;if(!n)return;const M=musclesOf(e.name);M.p.forEach(k=>o[k]+=n*w);M.s.forEach(k=>o[k]+=n/2*w)})});
 return Object.fromEntries(Object.entries(o).map(([k,f])=>[k,Math.max(0,Math.min(100,Math.round(100-f*12)))]))}
{const _mm=muscleMapHTML;muscleMapHTML=function(){const seg=`<div class="seg mseg" style="margin:6px 0 8px"><button data-act="musview" data-v="week" aria-pressed="${musView==='week'}">This week</button><button data-act="musview" data-v="rec" aria-pressed="${musView==='rec'}">Recovery</button></div>`;
 if(musView!=='rec')return _mm.apply(this,arguments).replace('<div class="msrow">',seg+'<div class="msrow">');
 const R=muscleRecovery(),lv=p=>p>=95?0:p>=70?1:p>=40?5:12,S=Object.fromEntries(Object.entries(R).map(([k,p])=>[k,lv(p)]));
 let svg=muscleSVG(S).replace(/<title>([^<:]+): [^<]*<\/title>/g,(m,n)=>{const k=Object.keys(MUS).find(x=>MUS[x]===n);return`<title>${n}: ${k?R[k]:100}% recovered</title>`}).replace('Muscles worked this week','How recovered each muscle is');
 const fresh=Object.keys(MUS).filter(k=>R[k]>=95&&k!=='forearms'),tired=Object.entries(R).filter(([,p])=>p<70).sort((a,b)=>a[1]-b[1]);
 return`<div class="card wide mcard"><div class="ex-top"><h3>💪 Muscle recovery</h3><span class="lab">right now</span></div>${seg}
 <div class="msrow">${svg}<div class="mside">
  <div class="mleg"><span><i class="ml0"></i>Fresh</span><span><i class="ml1"></i>Almost</span><span><i class="ml2"></i>Recovering</span><span><i class="ml3"></i>Tired</span></div>
  ${tired.length?`<p style="margin:8px 0 4px"><b>Still recovering:</b> ${tired.map(([k,p])=>`${musT(k)} (${p}%)`).join(', ')}</p>`:''}
  <p style="margin:6px 0 4px"><b>Good to train today:</b> ${fresh.length?fresh.map(musT).join(', '):'give everything a day'}</p>
  <p class="lab" style="margin:8px 0 0">Muscles usually need 2 to 3 days after a hard session. Sleep and food help them bounce back.</p></div></div></div>`}}
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=musview]');if(!b)return;musView=b.dataset.v;render()});
