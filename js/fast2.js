/* Littlespring · Fasting timer extras and adaptive calorie target (12.70).
   - Fasting timer (already on Eat › Food log): start "since my last meal" and get a phone notification at your goal.
   - Adaptive calorie target: each week Littlespring estimates what you really burn from your food log and weight trend
     (the last 3 to 4 weeks) and can move your calorie target to match. Off until you turn it on in Me › Goals. History in st.settings.adaptHist. */
/* the fasting timer already lives at the bottom of Eat › Food log (wellbeing.js, st.fast {start, hist:[{s,e}]});
   this adds a "since my last meal" start, a phone notification when you reach your goal, and a Connection. */
function lastMealMs(){let best=null;for(const d of [today(),addD(today(),-1)]){st.food.filter(f=>f.d===d&&(+f.k||0)>15).forEach(f=>{const m=eatMin(f);if(m==null)return;const t=new Date(d+'T00:00').getTime()+m*6e4;if(t<=Date.now()&&(!best||t>best))best=t})}return best}
{const _fh=fastHTML;fastHTML=function(){const h=_fh.apply(this,arguments);try{const F=fastSt();if(F.start!=null)return h;const lm=lastMealMs();if(!lm||Date.now()-lm>20*36e5)return h;
 const ago=Math.round((Date.now()-lm)/6e4);return h.replace('<button class="ghost" data-act="faststart" data-ago="60">',`<button class="ghost" data-act="faststart" data-ago="${ago}">Since my last meal (${esc(fmtHM(m2hm(new Date(lm).getHours()*60+new Date(lm).getMinutes())))})</button><button class="ghost" data-act="faststart" data-ago="60">`)}catch(e){return h}}}
{const _p=natPlan;natPlan=function(){const L=_p.apply(this,arguments)||[];try{const F=st.fast;if(F&&F.start!=null){const g=fastGoal(),at=new Date(F.start+g*36e5);if(at>new Date())L.push({id:897000,key:'fast',title:`⏳ ${g}-hour fast reached`,body:'You reached your fasting goal. Eat when you’re ready.',schedule:{at,allowWhileIdle:true},extra:{go:'food'},largeIcon:'ls_buddy'})}}catch(e){}return L}}

/* ---------- adaptive calorie target ---------- */
function adaptEstimate(){const days=28,from=addD(today(),-days),F={};st.food.filter(f=>f.d>from&&f.d<today()).forEach(f=>{F[f.d]=(F[f.d]||0)+(+f.k||0)});
 const fd=Object.keys(F).filter(d=>F[d]>=800);if(fd.length<14)return{ok:false,why:'food',n:fd.length};
 const W=st.weights.filter(w=>w.d>from).sort((a,b)=>a.d<b.d?-1:1);if(W.length<4)return{ok:false,why:'weight',n:W.length};
 const x=W.map(w=>cyGap(from,w.d)),y=W.map(w=>+w.w),mx=x.reduce((a,b)=>a+b,0)/x.length,my=y.reduce((a,b)=>a+b,0)/y.length;
 const slope=x.reduce((a,xi,i)=>a+(xi-mx)*(y[i]-my),0)/Math.max(1e-6,x.reduce((a,xi)=>a+(xi-mx)*(xi-mx),0));
 const kcal=fd.reduce((a,d)=>a+F[d],0)/fd.length,per=st.settings.unit==='kg'?7700:3500,est=Math.round((kcal-slope*per)/10)*10;
 return{ok:est>1000&&est<6000,est,kcal:Math.round(kcal),slope,days:fd.length,weighs:W.length}}
function adaptTarget(est){const p=typeof prof==='function'?prof():{},floor=typeof kcalFloor==='function'?kcalFloor(p.sex):p.sex==='f'?1200:1500;return Math.max(floor,Math.round((est+(+p.goal||0))/10)*10)}
function adaptWeekly(){const S=st.settings;if(!S.adaptOn)return;const ws=wkStart(today());if(S.adaptWk===ws)return;const E=adaptEstimate();S.adaptWk=ws;if(!E.ok){save0();return}
 const nt=adaptTarget(E.est),old=+S.kcalT||0;(S.adaptHist=S.adaptHist||[]).push({d:today(),est:E.est,t:nt});if(S.adaptHist.length>26)S.adaptHist.shift();
 if(Math.abs(nt-old)>=50){S.kcalT=nt;save();setTimeout(()=>toast(`Calorie target updated to ${nt.toLocaleString()} from your last few weeks`),1200)}else save()}
setTimeout(adaptWeekly,3500);
function fastAdaptSetHTML(){const S=st.settings,E=adaptEstimate();
 return`<div class="card" id="fastset"><label class="row" style="gap:10px;flex-wrap:nowrap"><input type="checkbox" id="adapton" ${S.adaptOn?'checked':''} style="width:22px;min-height:22px"><span style="flex:1"><b>📈 Adjust my calorie target each week</b><br><span class="lab">Littlespring estimates what you really burn from your food log and weight trend. Off by default.</span></span></label>
 <p class="lab" style="margin:8px 0 0">${E.ok?`Your estimated burn: <b>about ${E.est.toLocaleString()} kcal a day</b> (from ${E.days} days of food and ${E.weighs} weigh-ins).`:E.why==='food'?`Log food on at least 14 of the last 28 days for an estimate (${E.n} so far).`:`Weigh in at least 4 times in the last 4 weeks for an estimate (${E.n} so far).`}</p></div>`}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(tab==='me'){const g=document.querySelector('#view details[data-sec=goals] > div');if(g&&!g.querySelector('#fastset'))g.insertAdjacentHTML('beforeend',fastAdaptSetHTML())}}catch(e){}return r}}
V0.addEventListener('change',e=>{
 if(e.target.id==='adapton'){st.settings.adaptOn=e.target.checked;delete st.settings.adaptWk;save();adaptWeekly();render();if(e.target.checked&&!adaptEstimate().ok)toast('On. Your target updates once there are a few weeks of food and weight.')}});

/* Connections: long fasts and energy */
let ins6C=null;
{const _i=insights;insights=function(){const base=_i.apply(this,arguments);const FH=((st.fast||{}).hist||[]);if(base.__f||!FH.length)return base;const ck=(typeof ins3Gen!=='undefined'?ins3Gen:0)+'|'+today()+'|'+FH.length;if(ins6C&&ins6C.k===ck)return ins6C.v;try{
 const out=[],avg=a=>a.reduce((x,y)=>x+y,0)/a.length,D=[];for(let i=0;i<60;i++)D.push(addD(today(),-i));
 const long=d=>FH.some(f=>f.e&&(f.e-f.s)/36e5>=14&&iso(new Date(f.e))===d),E=d=>{const m=(st.moods||[]).find(x=>x.d===d);return m&&(m.pe||m.e)?+(m.pe||m.e):null};
 const A=D.filter(d=>long(d)&&E(d)).map(E),B=D.filter(d=>!long(d)&&E(d)).map(E);if(A.length>=3&&B.length>=3){const a=avg(A),b=avg(B);if(Math.abs(a-b)>=.4)out.push({i:'⏳',t:a>b?`Your energy is higher on days after a 14+ hour fast (${a.toFixed(1)} vs ${b.toFixed(1)}).`:`Your energy is lower on days you end a 14+ hour fast (${a.toFixed(1)} vs ${b.toFixed(1)}). A shorter fast may suit you better.`,g:true,s:Math.abs(a-b)/.4})}
 const v=base.concat(out).sort((x,y)=>(y.g-x.g)||(y.s-x.s));['__t','__x','__u','__w'].forEach(k=>v[k]=base[k]);v.__f=1;ins6C={k:ck,v};return v}catch(e){return base}}}
