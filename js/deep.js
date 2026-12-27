/* Littlespring · Deep connections (15.26). Stats & reports › Connections tab.
   Compares everything you track with everything else over the last 90 days:
   - the same day, the next day (or that night, for sleep), and over a few days in a row
   - a rank correlation per pair, a chance-of-coincidence estimate, and a false-discovery check across all pairs,
     so only links that stand out after that many checks are shown
   - your best days (mood, energy, sleep rating) vs your hardest, your weekly rhythm, 3-month trends
   - "Look closer" on every finding: how it was found, the numbers, a chart, and what it can and can't tell you
   - Explore: pick any two things and see how they line up
   Nothing new is saved; it only reads your logs. The Home Connections card opens this tab. */

let stView='nums',dcCat='all',dcAll=false,dcX=null,dcY=null,dcL='same',dcC=null;

/* ---------- what can be compared ---------- */
// k, noun, more-phrase, outcome noun, [up,down] words, category, unit, decimals, higher is better (1/0/null), family, event (no entry = 0), night (belongs to the night before)
function dcSeries(){const M=Object.fromEntries(METRICS().map(m=>[m[0],m])),L=[];
 const F={steps:'mv',walk:'mv',out:'mv',work:'wk',workmin:'wk',sets:'wk',pain:'wk',yogamin:'yo',cardio:'ca',kcal:'fd',prot:'fd',carb:'fd',sugar:'fd',fat:'fd',fiber:'fd',na:'fd',caf:'fd',bps:'bp',bpd:'bp',mood:'mo',energy:'mo',med:'md',sleep:'sl',slq:'sl',wake:'sl',bed:'bd'};
 const N={steps:['steps','more steps','step count'],walk:['walking','more walking','walking time'],work:['a workout','a workout','chance of a workout'],workmin:['workout time','longer workouts','workout time'],sets:['sets','more sets','sets done'],
  yogamin:['yoga','more yoga','yoga time'],cardio:['cardio','more cardio','cardio time'],kcal:['calories','more calories','calories eaten'],prot:['protein','more protein','protein'],carb:['net carbs','more net carbs','net carbs'],
  sugar:['sugar','more sugar','sugar'],fat:['fat','more fat','fat'],fiber:['fiber','more fiber','fiber'],na:['sodium','more sodium','sodium'],caf:['caffeine','more caffeine','caffeine'],water:['water','more water','water'],
  sleep:['sleep','more sleep','sleep'],rhr:['resting heart rate','a higher resting heart rate','resting heart rate'],bps:['blood pressure','higher blood pressure','blood pressure (top)'],bpd:['blood pressure','higher blood pressure','blood pressure (bottom)'],
  pain:['pain during workouts','more pain during workouts','pain during workouts'],med:['meditation','more meditation','meditation time'],mood:['mood','a better mood','mood'],energy:['energy','more energy','energy'],
  grat:['a gratitude note','a gratitude note','chance of a gratitude note'],jour:['a journal entry','a journal entry','chance of a journal entry'],out:['time outdoors','more time outdoors','time outdoors'],brk:['movement breaks','more movement breaks','movement break count'],
  scr:['a screen-free evening','a screen-free evening','chance of a screen-free evening'],drinks:['drinks','more drinks','drink count'],meds:['meds taken','more of your meds taken','meds taken']};
 const UD={sleep:['longer','shorter'],mood:['better','lower'],steps:['up','down'],walk:['longer','shorter'],workmin:['longer','shorter']};
 const BIN=new Set(['work','grat','jour','scr']),EV=new Set(['walk','work','workmin','sets','yogamin','cardio','med','grat','jour','out','brk','scr','drinks']);
 const S=(k,o)=>L.push(Object.assign({k,cat:'Other',u:'',dec:0,dir:null,fam:k,ev:false,night:false,ud:['higher','lower']},o));
 Object.keys(N).forEach(k=>{const m=M[k];if(!m)return;const[n,more,yn]=N[k];S(k,{n,more,yn,cat:k==='sleep'?'Sleep':m[1],u:m[3],dec:m[7],dir:m[6],fam:F[k]||k,ev:EV.has(k),bin:BIN.has(k),night:k==='sleep',ud:UD[k]||['higher','lower'],f:BIN.has(k)?d=>{const v=m[5](d);return v==null?null:Math.min(1,+v)}:m[5]})});
 const sl=d=>st.sleep.find(x=>x.d===d);
 S('slq',{n:'sleep rating',more:'a better sleep rating',yn:'sleep rating',cat:'Sleep',u:'/5',dec:1,dir:1,fam:'sl',night:true,ud:['better','worse'],f:d=>{const x=sl(d);return x&&x.q?+x.q:null}});
 S('wake',{n:'night wake-ups',more:'more night wake-ups',yn:'wake-up count',cat:'Sleep',u:'',dec:1,dir:0,fam:'sl',night:true,f:d=>{const x=sl(d);return x&&x.q?+x.wk||0:null}});
 S('bed',{n:'bedtime',more:'a later bedtime',yn:'bedtime',cat:'Sleep',u:'clock',dec:0,dir:null,fam:'bd',night:true,ud:['later','earlier'],f:d=>{const x=sl(d);return x&&x.bed&&typeof bedM==='function'?bedM(x):null}});
 S('lastmeal',{n:'last meal',more:'a later last meal',yn:'last meal',cat:'Food',u:'clock',dec:0,dir:null,fam:'lm',ud:['later','earlier'],f:d=>{try{const e=eatDay(d);return e?e.last:null}catch(e){return null}}});
 // food noise check-ins: the day's average, only on days you checked in
 S('noise',{n:'food noise',more:'louder food noise',yn:'food noise',cat:'Mind',u:'/5',dec:1,dir:0,f:d=>{const L=(st.hunger||[]).filter(x=>x.k==='noise'&&x.d===d&&+x.v>0);return L.length?dcMean(L.map(x=>+x.v)):null}});
 const SY=st.symptoms||[];if(SY.length){S('symp',{n:'symptoms',more:'more symptoms',yn:'symptom count',cat:'Body',u:'',dec:1,dir:0,fam:'sy',ev:true,f:d=>{const c=SY.filter(s=>s.d===d).length;return c||null}});
  const C={};SY.forEach(s=>{(C[s.k]=C[s.k]||new Set()).add(s.d)});Object.entries(C).filter(([k,D])=>D.size>=4).slice(0,12).forEach(([k,D])=>S('sy_'+k,{n:k.toLowerCase(),more:k.toLowerCase(),yn:'chance of '+k.toLowerCase(),cat:'Body',dir:0,fam:'sy',ev:true,bin:true,f:d=>D.has(d)?1:null}))}
 const W=st.wxDays&&typeof st.wxDays==='object'?st.wxDays:{};if(Object.keys(W).length>=10){const u=(Object.values(W)[0]||{}).u==='c'?'°C':'°F';
  S('temp',{n:'hot weather',more:'hotter weather',yn:'daily high',cat:'Weather',u,dec:0,fam:'wx',xOnly:true,f:d=>W[d]&&W[d].hi!=null?+W[d].hi:null});
  S('rain',{n:'rain',more:'more rain',yn:'rain',cat:'Weather',u:'mm',dec:1,fam:'wx',xOnly:true,f:d=>W[d]&&W[d].rain!=null?+W[d].rain:null})}
 (st.habitList||[]).forEach(h=>S('u_'+h.id,{n:'“'+h.name+'”',more:'“'+h.name+'”',yn:'chance of “'+h.name+'”',cat:'Habits',dir:1,ev:true,bin:true,f:d=>(((st.habits||{})[d]||{})['u_'+h.id])?1:null}));
 return L}

const dcDays=n=>{const D=[];for(let i=n-1;i>=0;i--)D.push(addD(today(),-i));return D};
const dcMean=a=>a.reduce((x,y)=>x+y,0)/a.length;
const dcSD=a=>{if(a.length<2)return 0;const m=dcMean(a);return Math.sqrt(a.reduce((x,y)=>x+(y-m)**2,0)/(a.length-1))};
function dcRank(a){const o=a.map((v,i)=>[v,i]).sort((x,y)=>x[0]-y[0]),r=new Array(a.length);for(let i=0;i<o.length;){let j=i;while(j+1<o.length&&o[j+1][0]===o[i][0])j++;const v=(i+j)/2+1;for(let k=i;k<=j;k++)r[o[k][1]]=v;i=j+1}return r}
function dcCorr(x,y){const n=x.length;if(n<3)return 0;const mx=dcMean(x),my=dcMean(y);let a=0,b=0,c=0;for(let i=0;i<n;i++){const dx=x[i]-mx,dy=y[i]-my;a+=dx*dy;b+=dx*dx;c+=dy*dy}return b&&c?a/Math.sqrt(b*c):0}
const dcPhi=z=>{const t=1/(1+.2316419*Math.abs(z)),d=.3989423*Math.exp(-z*z/2),p=d*t*(.3193815+t*(-.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return z>0?1-p:p};
// two-sided chance of a link this strong by coincidence (Spearman, Fisher z)
function dcP(r,n){if(n<5)return 1;const rr=Math.max(-.999,Math.min(.999,r)),z=Math.atanh(rr)*Math.sqrt((n-3)/1.06);return 2*(1-dcPhi(Math.abs(z)))}
// Benjamini–Hochberg: keep the ones that still stand out after this many checks
function dcBH(T,q){const s=T.slice().sort((a,b)=>a.p-b.p),m=s.length;let cut=-1;s.forEach((x,i)=>{if(x.p<=q*(i+1)/m)cut=i});s.forEach((x,i)=>x.ok=i<=cut);return T}

/* daily values for each series (event series count as 0 on days you logged anything, from the first time you used them) */
function dcData(){const key=(typeof ins3Gen!=='undefined'?ins3Gen:0)+'|'+today()+'|'+st.food.length+'|'+st.sleep.length+'|'+(st.moods||[]).length;if(dcC&&dcC.key===key)return dcC;
 const D=dcDays(92),S=dcSeries(),idx=Object.fromEntries(D.map((d,i)=>[d,i]));
 const logged=D.map(d=>st.food.some(f=>f.d===d)||st.sleep.some(x=>x.d===d)||(st.moods||[]).some(x=>x.d===d)||sessions().some(s=>s.date===d)||!!(st.habits||{})[d]||st.walks.some(w=>w.d===d));
 // days with only a little food logged (under half your usual day, or one meal) would make food numbers look low: leave them out of food comparisons
 const kd=D.map(d=>{const F=st.food.filter(f=>f.d===d);return F.length?{k:F.reduce((a,f)=>a+(+f.k||0),0),m:new Set(F.map(f=>f.ml)).size}:null}),ks=kd.filter(Boolean).map(x=>x.k).sort((a,b)=>a-b),kmed=ks.length?ks[Math.floor(ks.length/2)]:0;
 const full=kd.map(x=>!!x&&x.m>=2&&x.k>=kmed*.5);
 S.forEach(s=>{let v=D.map((d,i)=>{if(s.cat==='Food'&&!full[i])return null;try{const x=s.f(d);return x!=null&&isFinite(x)?+x:null}catch(e){return null}});if(s.ev){const f=v.findIndex(x=>x!=null);v=v.map((x,i)=>x!=null?x:f>=0&&i>=f&&logged[i]?0:null)}s.v=v;s.cnt=v.filter(x=>x!=null).length;s.nz=v.filter(x=>x).length});
 const live=S.filter(s=>s.cnt>=8&&(!s.ev||s.nz>=3)&&new Set(s.v.filter(x=>x!=null)).size>1);
 dcC={key,D,idx,S:live,all:S};dcC.R=dcFind(dcC);dcC.B=dcBest(dcC);dcC.WK=dcWeek(dcC);dcC.TR=dcTrend(dcC);return dcC}

/* pair up X and Y for one timing: same day, next day (or that night), or the last 3 days together */
function dcPairs(C,X,Y,lag){const n=C.D.length,P=[];
 for(let i=0;i<n;i++){let x=null,y=null;
  if(lag==='same'){x=X.v[i];y=Y.v[i]}
  else if(lag==='next'){x=X.v[i];y=i+1<n?Y.v[i+1]:null}
  else{const w=[X.v[i],i>0?X.v[i-1]:null,i>1?X.v[i-2]:null].filter(v=>v!=null);x=w.length>=2?dcMean(w):null;y=X.night&&!Y.night?Y.v[i]:i+1<n?Y.v[i+1]:null}
  if(x!=null&&y!=null)P.push([x,y,C.D[i]])}return P}
// food noise is never linked to how much you ate: that could read as advice to eat less
const DCAMT=new Set(['kcal','carb','sugar','fat']);
function dcOK(X,Y,lag){if(X.k===Y.k||X.fam===Y.fam||Y.xOnly)return false;
 if(X.k==='noise'&&DCAMT.has(Y.k)||Y.k==='noise'&&DCAMT.has(X.k))return false;
 if(lag==='same')return!(Y.night&&!X.night);
 if(lag==='next')return!X.night;
 return!(X.night&&Y.night)}
/* compare: binary split (days with vs without) or top third vs bottom third */
function dcTest(X,Y,lag,P){const n=P.length;if(n<(lag==='build'?14:10))return null;const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);
 const zero=xs.filter(v=>!v).length,bin=X.bin||(X.ev&&lag!=='build'&&zero>=n*.3);let hi,lo,cutHi=null,cutLo=null;
 if(bin){hi=P.filter(p=>p[0]);lo=P.filter(p=>!p[0])}
 else{const s=xs.slice().sort((a,b)=>a-b);cutLo=s[Math.floor(n/3)];cutHi=s[Math.ceil(2*n/3)-1];if(cutHi<=cutLo){const md=s[Math.floor(n/2)];cutLo=md;cutHi=md;hi=P.filter(p=>p[0]>md);lo=P.filter(p=>p[0]<=md)}else{hi=P.filter(p=>p[0]>=cutHi);lo=P.filter(p=>p[0]<=cutLo)}}
 if(hi.length<(bin?4:3)||lo.length<(bin?4:3))return null;
 const rx=dcRank(xs),ry=dcRank(ys),ti=P.map((p,i)=>i),rxy=dcCorr(rx,ry),rxt=dcCorr(rx,ti),ryt=dcCorr(ry,ti),
  // take out slow drifts over the 3 months (both things changing over time isn't a link between them)
  r=Math.abs(rxt)>.999||Math.abs(ryt)>.999?rxy:(rxy-rxt*ryt)/Math.sqrt((1-rxt*rxt)*(1-ryt*ryt)),a=dcMean(hi.map(p=>p[1])),b=dcMean(lo.map(p=>p[1])),sd=dcSD(ys);if(!sd)return null;
 if(Math.sign(r)!==Math.sign(rxy))return null;
 return{X,Y,lag,n,r,p:Math.max(dcP(r,n),dcP(rxy,n)),a,b,nh:hi.length,nl:lo.length,bin,cutHi,cutLo,eff:(a-b)/sd,P}}
function dcFind(C){const T=[];C.S.forEach(X=>C.S.forEach(Y=>['same','next','build'].forEach(lag=>{if(!dcOK(X,Y,lag))return;
  // same day is one comparison per pair: put sleep first, then the more "cause-like" thing as X
  if(lag==='same'&&!X.night&&!Y.night&&dcRankOut(X)<dcRankOut(Y))return;if(lag==='same'&&X.night&&Y.night&&X.k>Y.k)return;
  if(lag==='build'&&(X.bin||X.ev&&X.nz<6))return;
  const t=dcTest(X,Y,lag,dcPairs(C,X,Y,lag));if(t)T.push(t)})));
 dcBH(T,.05);C.tests=T.length;
 const K=T.filter(t=>t.ok&&Math.abs(t.r)>=.25&&Math.abs(t.eff)>=.25&&Math.sign(t.r)===Math.sign(t.a-t.b));
 // one finding per pair of things: keep the clearest timing
 const best={};K.forEach(t=>{const id=[t.X.k,t.Y.k].sort().join('|');if(!best[id]||t.p<best[id].p)best[id]=t});
 return Object.values(best).sort((a,b)=>a.p-b.p)}
const DCOUT=['mood','energy','slq','sleep','wake','bed','pain','symp','noise','rhr','bps','bpd','kcal','sugar','steps','meds'];
const dcRankOut=s=>{const i=DCOUT.indexOf(s.k);return i<0?(s.k.startsWith('sy_')?7.5:99):i};

/* ---------- words ---------- */
function dcFmt(s,v){if(v==null||!isFinite(v))return'—';if(s.bin)return s.u==='none'?`${Math.round(v*100)}%`:`${Math.round(v*100)}% of days`;if(s.u==='clock'){const m=Math.round(v)%1440,h=Math.floor(m/60),mm=m%60,x=new Date();x.setHours(h,mm,0,0);return x.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}
 const num=(Math.round(v*10**s.dec)/10**s.dec).toLocaleString(undefined,{maximumFractionDigits:s.dec});
 if(s.u==='/5')return`${num} out of 5`;if(s.u==='/10')return`${num} out of 10`;if(s.u==='%')return`${num}%`;return s.u?`${num} ${s.u}`:num}
function dcLead(t){const X=t.X,w=t.bin?X.n:X.more;
 if(t.lag==='same')return X.night?`After nights with ${w},`:`On days with ${w},`;
 if(t.lag==='next')return`After days with ${w},`;
 return X.night?`After a few nights with ${w},`:`After a few days with ${w},`}
function dcTail(t){const Y=t.Y,up=t.a>t.b,w=up?Y.ud[0]:Y.ud[1],A=Y.u==='clock'?dcFmt(Y,t.a):dcFmt(Object.assign({},Y,{u:Y.bin?'none':''}),t.a),B=dcFmt(Y,t.b);
 const when=t.lag==='same'||(t.lag==='build'&&t.X.night&&!Y.night)?'':Y.night?' that night':' the next day';
 return`your ${Y.yn} is ${w}${when} (${A} vs ${B}).`}
const dcSentence=t=>dcLead(t)+' '+dcTail(t);
const dcGood=t=>t.Y.dir==null?null:(t.a>t.b)===!!t.Y.dir;
const dcStrength=r=>Math.abs(r)>=.5?'Strong link':Math.abs(r)>=.35?'Clear link':'Possible link';
function dcOdds(p){if(p<.001)return'less than 1 in 1,000';const n=1/p;const nice=[1000,500,200,100,50,20,10,5,2].find(v=>n>=v);return nice?`about 1 in ${nice.toLocaleString()}`:'about even'}
const DCLAG={same:'the same day',next:'the next day',build:'a few days in a row'};
function dcHow(t){const X=t.X,Y=t.Y,L=[];
 L.push(`We looked at ${t.n} days where you have both ${X.yn} and ${Y.yn}.`);
 const how=t.lag==='next'?(Y.night?'We matched each day with the night that followed.':'We matched each day with the day after.'):t.lag==='build'?(X.night&&!Y.night?'We used the average of the 3 nights before each day.':'We used the average of each 3-day stretch and the day after it.'):X.night&&!Y.night?'We matched each night with the day after it.':'';if(how)L.push(how);
 if(X.cat==='Food'||Y.cat==='Food')L.push('Days with little food logged (one meal, or under half your usual day) are left out.');
 if(t.bin)L.push(`On the ${t.nh} days with ${X.n}, your ${Y.yn} averaged ${dcFmt(Y,t.a)}. On the ${t.nl} days without, it averaged ${dcFmt(Y,t.b)}.`);
 else L.push(`On your ${t.nh} days with the most ${X.yn} (${dcFmt(X,t.cutHi)} or more), your ${Y.yn} averaged ${dcFmt(Y,t.a)}. On your ${t.nl} days with the least (${dcFmt(X,t.cutLo)} or less), it averaged ${dcFmt(Y,t.b)}.`);
 return L}

/* ---------- charts ---------- */
function dcScatter(t,X,Y){const P=t.P||t,W=320,H=170,l=42,r=10,tp=10,b=30;if(P.length<2)return'';
 const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]);let x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);if(x1===x0){x0-=1;x1+=1}if(y1===y0){y0-=1;y1+=1}
 const sx=v=>l+(W-l-r)*(v-x0)/(x1-x0),sy=v=>tp+(H-tp-b)*(1-(v-y0)/(y1-y0));
 // trend line (least squares, for the eye only)
 const mx=dcMean(xs),my=dcMean(ys);let a=0,c=0;xs.forEach((v,i)=>{a+=(v-mx)*(ys[i]-my);c+=(v-mx)**2});const k=c?a/c:0,f=v=>my+k*(v-mx);
 return`<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="${esc(`Chart: ${X.yn} across, ${Y.yn} up, one dot per day`)}" style="width:100%;max-width:420px;height:auto;display:block;margin:8px 0">
 <line x1="${l}" x2="${W-r}" y1="${H-b}" y2="${H-b}" stroke="currentColor" opacity=".2"/><line x1="${l}" x2="${l}" y1="${tp}" y2="${H-b}" stroke="currentColor" opacity=".2"/>
 ${P.map(p=>`<circle cx="${sx(p[0]).toFixed(1)}" cy="${sy(p[1]).toFixed(1)}" r="4" fill="var(--acc)" opacity=".55"><title>${esc(p[2]?fmtDs(p[2]):'')}: ${esc(dcFmt(X,p[0]))} · ${esc(dcFmt(Y,p[1]))}</title></circle>`).join('')}
 <line x1="${sx(x0)}" x2="${sx(x1)}" y1="${sy(Math.max(y0,Math.min(y1,f(x0)))).toFixed(1)}" y2="${sy(Math.max(y0,Math.min(y1,f(x1)))).toFixed(1)}" stroke="var(--ok)" stroke-width="2" stroke-dasharray="5 4"/>
 <text x="${l}" y="${H-10}" font-size="11" fill="currentColor" opacity=".7">${esc(dcFmt(X,x0))}</text><text x="${W-r}" y="${H-10}" font-size="11" text-anchor="end" fill="currentColor" opacity=".7">${esc(dcFmt(X,x1))}</text>
 <text x="${(l+W-r)/2}" y="${H-10}" font-size="11" text-anchor="middle" fill="currentColor" opacity=".7">${esc(X.yn)} →</text>
 <text x="${l-4}" y="${tp+8}" font-size="11" text-anchor="end" fill="currentColor" opacity=".7">${esc(dcFmt(Y,y1).split(' ')[0])}</text><text x="${l-4}" y="${H-b}" font-size="11" text-anchor="end" fill="currentColor" opacity=".7">${esc(dcFmt(Y,y0).split(' ')[0])}</text>
 <text x="12" y="${(tp+H-b)/2}" font-size="11" text-anchor="middle" fill="currentColor" opacity=".7" transform="rotate(-90 12 ${(tp+H-b)/2})">${esc(Y.yn)} →</text></svg>`}
function dcBars(rows,Y){const mx=Math.max(...rows.map(r=>Math.abs(r[1])),0)||1,lo=Y&&Y.u==='clock'?Math.min(...rows.map(r=>r[1]))-60:0;
 return`<div style="margin:8px 0">${rows.map(([l,v,c])=>`<div class="row" style="gap:8px;flex-wrap:nowrap;align-items:center;margin:4px 0"><span class="lab" style="width:38%;flex:none">${esc(l)}</span><div class="bar" style="flex:1;height:10px;margin:0"><i style="width:${Math.max(3,Math.round((v-lo)/(mx-lo||1)*100))}%;background:${c||'var(--acc)'}"></i></div><b style="min-width:72px;text-align:right;font-size:14px">${esc(Y?dcFmt(Y,v):String(v))}</b></div>`).join('')}</div>`}

/* ---------- your best days vs your hardest ---------- */
function dcBest(C){const out=[];['mood','energy','slq'].forEach(k=>{const Y=C.S.find(s=>s.k===k);if(!Y)return;const I=Y.v.map((v,i)=>[v,i]).filter(x=>x[0]!=null);if(I.length<21)return;
  const s=I.slice().sort((a,b)=>b[0]-a[0]),q=Math.max(4,Math.floor(I.length/3)),top=s.slice(0,q),bot=s.slice(-q);if(dcMean(top.map(x=>x[0]))-dcMean(bot.map(x=>x[0]))<.5)return;
  const L=[];C.S.forEach(X=>{if(X.fam===Y.fam||X.k===k)return;
   const A=top.map(x=>X.v[x[1]]).filter(v=>v!=null),B=bot.map(x=>X.v[x[1]]).filter(v=>v!=null);if(A.length<4||B.length<4)return;
   const a=dcMean(A),b=dcMean(B),sd=dcSD(A.concat(B));if(!sd)return;const e=(a-b)/sd,z=(a-b)/Math.sqrt(dcSD(A)**2/A.length+dcSD(B)**2/B.length||1e-9),p=2*(1-dcPhi(Math.abs(z)));
   if(Math.abs(e)>=.5&&p<.01)L.push({X,a,b,e,p,na:A.length,nb:B.length})});
  if(L.length)out.push({Y,n:q,top:dcMean(top.map(x=>x[0])),bot:dcMean(bot.map(x=>x[0])),L:L.sort((x,y)=>Math.abs(y.e)-Math.abs(x.e)).slice(0,6)})});return out}

/* ---------- weekly rhythm ---------- */
function dcWeek(C){const T=[];C.S.forEach(s=>{if(s.xOnly)return;const all=C.D.map((d,i)=>[new Date(d+'T12:00').getDay(),s.v[i]]).filter(x=>x[1]!=null);if(all.length<21)return;const sd=dcSD(all.map(x=>x[1]));if(!sd)return;
  for(let w=0;w<7;w++){const A=all.filter(x=>x[0]===w).map(x=>x[1]),B=all.filter(x=>x[0]!==w).map(x=>x[1]);if(A.length<3)continue;const a=dcMean(A),b=dcMean(B),e=(a-b)/sd;
   const z=(a-b)/Math.sqrt((dcSD(A)**2||sd*sd)/A.length+dcSD(B)**2/B.length);T.push({s,w,a,b,e,n:A.length,p:2*(1-dcPhi(Math.abs(z)))})}});
 dcBH(T,.05);const best={};T.filter(t=>t.ok&&Math.abs(t.e)>=.4).forEach(t=>{if(!best[t.s.k]||Math.abs(t.e)>Math.abs(best[t.s.k].e))best[t.s.k]=t});return Object.values(best).sort((a,b)=>a.p-b.p).slice(0,8)}
const dcDay=w=>{const x=new Date(2026,0,4+w,12);return x.toLocaleDateString(undefined,{weekday:'long'})};

/* ---------- 3-month trends ---------- */
function dcTrend(C){const T=[],S=C.S.slice();
 {const v=C.D.map(d=>{const w=st.weights.find(x=>x.d===d);return w?+w.w:null});if(v.filter(x=>x!=null).length>=8)S.push({k:'weight',yn:'weight',u:st.settings.unit||'lb',dec:1,dir:null,ud:['higher','lower'],v})}
 S.forEach(s=>{if(s.xOnly||s.ev)return;const P=s.v.map((v,i)=>[i,v]).filter(x=>x[1]!=null);if(P.length<14||P[P.length-1][0]-P[0][0]<30)return;
  const r=dcCorr(dcRank(P.map(x=>x[0])),dcRank(P.map(x=>x[1]))),a=P.filter(x=>x[0]<P[0][0]+30).map(x=>x[1]),b=P.filter(x=>x[0]>P[P.length-1][0]-30).map(x=>x[1]);if(a.length<3||b.length<3)return;
  const A=dcMean(a),B=dcMean(b),sd=dcSD(P.map(x=>x[1]));if(!sd)return;T.push({s,r,p:dcP(r,P.length),A,B,n:P.length,e:(B-A)/sd,P:P.map(x=>[x[0],x[1],C.D[x[0]]])})});
 dcBH(T,.1);return T.filter(t=>t.ok&&Math.abs(t.r)>=.3&&Math.abs(t.e)>=.3&&Math.sign(t.e)===Math.sign(t.r)).sort((a,b)=>a.p-b.p).slice(0,8)}
const dcTrendGood=t=>t.s.dir==null?null:(t.B>t.A)===!!t.s.dir;

/* ---------- the page ---------- */
function dcPill(txt,good){return`<span class="chip" style="font-size:12px;min-height:0;padding:2px 8px;pointer-events:none;${good===true?'border-color:var(--ok);color:var(--ok)':good===false?'border-color:var(--warn);color:var(--warn)':''}">${esc(txt)}</span>`}
function dcItem(t,i){const g=dcGood(t),H=dcHow(t),pct=Math.round(Math.abs(t.r)*100);
 return`<details class="dcitem" style="border-top:1px solid var(--line);padding:8px 0"><summary style="cursor:pointer;list-style:none;display:flex;gap:10px;align-items:flex-start;min-height:44px"><span style="font-size:18px;line-height:1.3">${g===true?'🌿':g===false?'⚠️':'🔗'}</span><span style="flex:1"><span>${esc(dcLead(t))}</span> <span>${esc(dcTail(t))}</span><span style="display:flex;gap:6px;flex-wrap:wrap;margin-top:4px">${dcPill(dcStrength(t.r),null)}${dcPill(t.lag==='next'&&t.Y.night?'that night':DCLAG[t.lag],null)}</span></span><span class="mut" aria-hidden="true">▾</span></summary>
 <div style="padding:4px 0 4px 28px"><b>How we found this</b>${H.map(h=>`<p style="margin:6px 0">${esc(h)}</p>`).join('')}
 ${t.bin?dcBars([[`Days with ${t.X.n}`,t.a,'var(--acc)'],[`Days without`,t.b,'var(--mut)']],t.Y):dcScatter(t,t.X,t.Y)}
 ${t.bin?'':`<p class="lab" style="margin:2px 0 8px">Each dot is one day. The dashed line shows the overall direction.</p>`}
 <p style="margin:6px 0"><b>Link strength:</b> <span>${pct} out of 100</span> <span class="lab">(0 means no link, 100 means they always move together)</span></p>
 <p style="margin:6px 0"><b>Chance it’s a coincidence:</b> <span>${esc(dcOdds(t.p))}</span></p>
 <p class="lab" style="margin:6px 0">This shows two things moving together in your own logs. It doesn’t prove one causes the other: something else, like a busy week or feeling unwell, can affect both. To test it, try one change for two weeks in Dewey’s lab notebook (Hub › Overview).</p></div></details>`}
function dcBestLine(x){const up=x.a>x.b,w=x.X.u==='clock'?(up?'later':'earlier'):up?'higher':'lower';return`On your best days, your ${x.X.yn} was ${w}.`}
function dcBestHTML(C){if(!C.B.length)return'';const cap=s=>s.charAt(0).toUpperCase()+s.slice(1);
 return`<div class="card"><h3>🌟 Your best days vs your hardest</h3><p class="lab" style="margin:4px 0">What was different on the days you felt best.</p>${C.B.map(b=>`<details style="border-top:1px solid var(--line);padding:8px 0" open><summary style="cursor:pointer;list-style:none;min-height:40px"><b>Your best ${esc(b.Y.yn)} days</b></summary><p class="lab" style="margin:2px 0 0">Your ${b.n} best days (${esc(dcFmt(b.Y,b.top))} on average) compared with your ${b.n} hardest (${esc(dcFmt(b.Y,b.bot))}).</p>
 <div class="row lab" style="gap:8px;flex-wrap:nowrap;justify-content:flex-end;margin:8px 0 0;font-size:13px"><span style="flex:1"></span><span style="width:92px;text-align:right">Best days</span><span style="width:92px;text-align:right">Hardest days</span></div>
 ${b.L.map(x=>`<div style="border-top:1px solid var(--line);padding:6px 0"><div class="row" style="gap:8px;flex-wrap:nowrap;align-items:baseline"><span style="flex:1;min-width:0">${esc(cap(x.X.yn))}</span><b style="width:92px;flex:none;text-align:right">${esc(dcFmt(x.X,x.a))}</b><span style="width:92px;flex:none;text-align:right">${esc(dcFmt(x.X,x.b))}</span></div><span class="lab" style="display:block">${esc(dcBestLine(x))}</span></div>`).join('')}
 ${b.L.some(x=>x.X.cat==='Food')?`<p class="lab" style="margin:6px 0 0">Food numbers only count days with your meals logged; days with little food logged are left out.</p>`:''}
 <details style="margin-top:4px"><summary class="lab" style="cursor:pointer">How we found this</summary><p class="lab" style="margin:6px 0">We took your ${b.n} days with the highest ${esc(b.Y.yn)} and your ${b.n} with the lowest from the last 3 months, and compared everything else you logged on those days. Only differences that are big and unlikely to be chance are listed (sleep is the night before). It shows what went along with your best days, not what caused them.</p></details></details>`).join('')}</div>`}
function dcWeekHTML(C){if(!C.WK.length)return'';
 return`<div class="card"><h3>📅 Your weekly rhythm</h3>${C.WK.map(t=>{const up=t.a>t.b,g=t.s.dir==null?null:up===!!t.s.dir;return`<p style="margin:8px 0">${g===true?'🌿':g===false?'⚠️':'📅'} Your ${esc(t.s.yn)} is ${up?'highest':'lowest'} on ${esc(dcDay(t.w))} (${esc(t.s.u==='clock'?dcFmt(t.s,t.a):dcFmt(Object.assign({},t.s,{u:t.s.bin?'none':''}),t.a))} vs ${esc(dcFmt(t.s.bin?Object.assign({},t.s,{u:'none'}):t.s,t.b))} on other days).</p>`}).join('')}
 <details><summary class="lab" style="cursor:pointer">How we found this</summary><p class="lab" style="margin:6px 0">For each thing you track, we compared each day of the week with all the other days over the last 3 months. A day is listed only when it stands out clearly, after allowing for how many days and things we checked.</p></details></div>`}
function dcTrendHTML(C){if(!C.TR.length)return'';
 return`<div class="card"><h3>📈 What’s changing</h3>${C.TR.map(t=>{const g=dcTrendGood(t),up=t.B>t.A;return`<details style="border-top:1px solid var(--line);padding:8px 0"><summary style="cursor:pointer;list-style:none;min-height:40px">${g===true?'🌿':g===false?'⚠️':'📈'} Your ${esc(t.s.yn)} has been going ${up?'up':'down'} over the last 3 months (${esc(dcFmt(t.s,t.A))} → ${esc(dcFmt(t.s,t.B))}).</summary>
 <p class="lab" style="margin:6px 0">The first number is your average for the first month of the last 3, the second for the most recent month, from ${t.n} days with data. Chance this is just day-to-day ups and downs: ${esc(dcOdds(t.p))}.</p></details>`}).join('')}</div>`}
function dcExploreHTML(C){const S=C.S;if(S.length<2)return'';if(!dcX||!S.some(s=>s.k===dcX))dcX=(S.find(s=>s.k==='sleep')||S[0]).k;if(!dcY||!S.some(s=>s.k===dcY)||dcY===dcX)dcY=(S.find(s=>s.k==='mood'&&s.k!==dcX)||S.find(s=>s.k!==dcX)).k;
 const X=S.find(s=>s.k===dcX),Y=S.find(s=>s.k===dcY),opt=sel=>S.map(s=>`<option value="${esc(s.k)}" ${s.k===sel?'selected':''}>${esc(s.yn.charAt(0).toUpperCase()+s.yn.slice(1))}</option>`).join('');
 let res='';const P=X.k===Y.k?[]:dcPairs(C,X,Y,dcL),t=P.length>=10?dcTest(X,Y,dcL,P):null;
 if(X.k===Y.k)res='<p class="lab">Pick two different things.</p>';
 else if(!t)res=`<p class="lab">Not enough days with both yet (${P.length} so far, 10 needed). Keep logging and check back.</p>`;
 else{const clear=t.p<.05&&Math.abs(t.r)>=.2;res=`<p style="margin:8px 0">${clear?`<span>${esc(dcLead(t))}</span> <span>${esc(dcTail(t))}</span>`:`No clear link yet between ${esc(X.yn)} and ${esc(Y.yn)} (${esc(DCLAG[dcL])}).`}</p>${dcScatter(t,X,Y)}
  <p class="lab" style="margin:4px 0">${t.n} days · link strength ${Math.round(Math.abs(t.r)*100)} out of 100 · chance it’s a coincidence: ${esc(dcOdds(t.p))}</p>`}
 return`<div class="card" id="dcexp"><h3>🔍 Explore any two</h3><p class="lab" style="margin:4px 0">Pick two things to see how they line up in your logs.</p>
 <div class="row" style="gap:8px;flex-wrap:wrap;margin:6px 0"><label style="flex:1;min-width:140px"><span class="lab">This</span><select id="dcx" style="width:100%">${opt(dcX)}</select></label><label style="flex:1;min-width:140px"><span class="lab">and</span><select id="dcy" style="width:100%">${opt(dcY)}</select></label></div>
 <div role="group" aria-label="Timing" class="row" style="gap:6px;flex-wrap:wrap">${['same','next','build'].map(l=>`<button class="chip" data-act="dcl" data-l="${l}" aria-pressed="${dcL===l}">${esc(DCLAG[l].charAt(0).toUpperCase()+DCLAG[l].slice(1))}</button>`).join('')}</div>${res}</div>`}
function dcTabs(){return`<div role="tablist" aria-label="Stats view" class="seg" style="display:flex;gap:6px;margin:0 0 10px"><button role="tab" class="chip" data-act="stv" data-v="nums" aria-selected="${stView==='nums'}" aria-pressed="${stView==='nums'}">📊 Numbers</button><button role="tab" class="chip" data-act="stv" data-v="conn" aria-selected="${stView==='conn'}" aria-pressed="${stView==='conn'}">🔗 Connections</button></div>`}
function dcPage(){const C=dcData(),R=C.R,cats=[...new Set(R.map(t=>t.Y.cat))],Rf=dcCat==='all'?R:R.filter(t=>t.Y.cat===dcCat),show=dcAll?Rf:Rf.slice(0,10),days=C.D.filter((d,i)=>C.S.some(s=>s.v[i]!=null&&!s.xOnly)).length;
 const base=typeof insights==='function'?insights():[];
 return`${dcTabs()}<div class="card"><h3>🔗 Deep connections</h3><p style="margin:6px 0">Littlespring compared the ${C.S.length} things you track with each other over the last 3 months (${days} days with data), checking ${C.tests.toLocaleString()} possible links: on the same day, the next day, and over a few days in a row.</p>
 <details><summary class="lab" style="cursor:pointer">How this works</summary><p class="lab" style="margin:6px 0">For every pair of things, we check whether one tends to go up or down when the other does. With that many checks, some links show up just by chance, so we only keep the ones that still stand out after allowing for that. Each finding says how strong the link is and how likely it is to be a coincidence. Tap any finding to look closer.</p><p class="lab" style="margin:6px 0">These are patterns in your own logs, not medical advice, and not proof that one thing causes another. The more you log, the more you’ll see.</p></details></div>
 ${R.length?`<div class="card"><div class="ex-top"><h3 style="margin:0">What goes together</h3><span class="lab">${R.length} found</span></div>
 ${cats.length>1?`<div role="group" aria-label="Show" class="row" style="gap:6px;flex-wrap:wrap;margin:8px 0"><button class="chip" data-act="dccat" data-c="all" aria-pressed="${dcCat==='all'}">All</button>${cats.map(c=>`<button class="chip" data-act="dccat" data-c="${esc(c)}" aria-pressed="${dcCat===c}">${esc(c)}</button>`).join('')}</div>`:''}
 ${show.map(dcItem).join('')}${Rf.length>show.length?`<button class="ghost" data-act="dcall" style="width:100%;margin-top:6px">Show all ${Rf.length}</button>`:''}</div>`
 :`<div class="card"><p style="margin:0">No clear links yet. ${days<21?`You have ${days} days of logs in the last 3 months; links usually start showing after about 3 weeks of logging sleep, mood and food.`:'Your logs don’t show any links that stand out from chance yet. Keep going: a mood check-in each day helps the most.'}</p></div>`}
 ${base.length?`<div class="card"><h3>⏰ Timing and context</h3><p class="lab" style="margin:4px 0">Connections about your sleep schedule, meal times, caffeine, weather and more, from the last 60 days.</p>${base.map(x=>`<p style="margin:8px 0">${x.i} ${esc(x.t)}${(x.c||[]).map(c=>`<span class="lab" style="display:block;margin-top:4px">${esc(c)}</span>`).join('')}</p>`).join('')}</div>`:''}
 ${dcBestHTML(C)}${dcWeekHTML(C)}${dcTrendHTML(C)}${dcExploreHTML(C)}
 <div class="row" style="gap:6px;margin:6px 0 12px"><button class="pri" data-act="dcshare">Share these connections</button></div>`}
function dcText(lim){const C=dcData(),L=C.R.slice(0,lim||C.R.length);if(!L.length)return'';return L.map(t=>'• '+dcSentence(t)+` (${dcStrength(t.r).toLowerCase()}, ${DCLAG[t.lag]})`).join('\n')}

/* Stats & reports gets two tabs: Numbers (as before) and Connections */
{const _v=vStats;vStats=function(){if(stView==='conn'){const b=$('#bodyc');if(b)b.innerHTML=dcPage();return}const r=_v.apply(this,arguments);const b=$('#bodyc');if(b)b.insertAdjacentHTML('afterbegin',dcTabs());return r}}
{const _t=stReportText;stReportText=function(){let t=_t.apply(this,arguments);try{const x=dcText(5);if(x)t+='\nConnections (last 3 months)\n'+x+'\n'}catch(e){}return t}}
/* the Connections card (Home, monthly report) opens the tab */
{const _h=insightsHTML;insightsHTML=function(){const h=_h.apply(this,arguments);return h.replace(/<\/div>$/,`<button class="ghost" data-act="dcopen" style="width:100%;margin-top:6px;min-height:44px">See all connections, with details ›</button></div>`)}}
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-act]');
 if(!b){const c=ev.target.closest('#inscard');if(c&&!ev.target.closest('a,button,input,select,summary')){stView='conn';hubMode='stats';go('hub');scrollTo(0,0)}return}
 const a=b.dataset.act;
 if(a==='dcopen'){stView='conn';hubMode='stats';if(location.hash==='#hub')render();else go('hub');scrollTo(0,0);return}
 if(a==='stv'){stView=b.dataset.v;render();return}
 if(a==='dccat'){dcCat=b.dataset.c;dcAll=false;render();return}
 if(a==='dcall'){dcAll=true;render();return}
 if(a==='dcl'){dcL=b.dataset.l;render();const e=document.getElementById('dcexp');if(e)e.scrollIntoView({block:'nearest'});return}
 if(a==='dcshare'){const C=dcData();let t='Littlespring connections · last 3 months\n\n'+(dcText()||'No clear links yet.')+'\n';
  if(C.B.length)t+='\n'+C.B.map(b=>`Your best ${b.Y.yn} days vs your hardest\n`+b.L.map(x=>`• ${x.X.yn}: ${dcFmt(x.X,x.a)} vs ${dcFmt(x.X,x.b)}`).join('\n')).join('\n\n')+'\n';
  if(C.TR.length)t+='\nWhat’s changing\n'+C.TR.map(x=>`• ${x.s.yn}: ${dcFmt(x.s,x.A)} → ${dcFmt(x.s,x.B)}`).join('\n')+'\n';
  t+='\nPatterns in my own logs, not proof of cause.';
  if(navigator.share)navigator.share({title:'Littlespring connections',text:t}).catch(()=>{});else navigator.clipboard.writeText(t).then(()=>toast('Connections copied')).catch(()=>toast('Couldn’t copy'));return}});
document.addEventListener('change',ev=>{if(ev.target.id==='dcx'){dcX=ev.target.value;render();const e=document.getElementById('dcexp');if(e)e.scrollIntoView({block:'nearest'})}else if(ev.target.id==='dcy'){dcY=ev.target.value;render();const e=document.getElementById('dcexp');if(e)e.scrollIntoView({block:'nearest'})}});

/* ---------- side goal: unlock more insights (15.28) ----------
   Not a main goal: a small progress card in Connections and on Hub › Overview showing how much more logging
   each kind of insight needs. Counts days in the last 90; a toast when a level is reached the first time. */
function dcLevels(){const D=dcDays(90),has=(L,d)=>L.some(x=>x.d===d),M=st.moods||[];
 const mood=D.filter(d=>M.some(x=>x.d===d&&x.m)).length,both=D.filter(d=>M.some(x=>x.d===d&&x.m)&&has(st.sleep,d)).length,
  food=D.filter(d=>{const F=st.food.filter(f=>f.d===d);return new Set(F.map(f=>f.ml)).size>=2}).length;
 return[['first','🔗','First connections','Days with a mood check-in and sleep logged',both,21],
  ['best','🌟','Best vs hardest days','Days with a mood check-in',mood,21],
  ['food','🥗','Food connections','Days with 2 or more meals logged',food,21],
  ['solid','📈','Solid connections, weekly rhythm and trends','Days with a mood check-in and sleep logged',both,56]].map(([k,i,t,what,n,need])=>({k,i,t,what,n:Math.min(n,need),need,done:n>=need}))}
function dcGoalHTML(small){const L=dcLevels(),left=L.filter(x=>!x.done);if(small&&!left.length)return'';
 const next=left[0];
 return`<div class="card" id="dcgoal"><div class="ex-top"><h3 style="margin:0">🎯 Unlock more insights</h3><span class="lab">side goal</span></div>
 <p class="lab" style="margin:4px 0 6px">${left.length?'The more days you log, the more Littlespring can find. Each bar fills as you log (last 3 months).':'All unlocked. Keep logging so your insights stay fresh.'}</p>
 ${L.filter(x=>!small||!x.done).map(x=>`<div style="margin:8px 0"><div class="row" style="justify-content:space-between;flex-wrap:wrap;gap:2px 8px"><span style="min-width:0">${x.i} ${esc(x.t)}</span><span class="lab">${x.done?'✓ Unlocked':`${x.n} of ${x.need} days`}</span></div>
  <div class="g2bar" role="progressbar" aria-label="${esc(x.t)}" aria-valuemin="0" aria-valuemax="${x.need}" aria-valuenow="${x.n}"><i style="width:${Math.round(x.n/x.need*100)}%;background:${x.done?'var(--ok)':'var(--acc)'}"></i></div>${x.done?'':`<span class="lab">${esc(x.what)}</span>`}</div>`).join('')}
 ${next?`<p style="margin:8px 0 0"><span>Next: ${esc(next.t)}, ${next.need-next.n} more day${next.need-next.n===1?'':'s'}.</span> <span>${next.k==='food'?'Log at least 2 meals today.':'A quick mood check-in today counts.'}</span></p>`:''}</div>`}
// a level reached for the first time gets a toast
function dcGoalCheck(){try{const S=st.settings,got=S.insLv||(S.insLv=[]),L=dcLevels().filter(x=>x.done&&!got.includes(x.k));if(!L.length)return;
 L.forEach(x=>got.push(x.k));save0();setTimeout(()=>toast(`🎯 New insights unlocked: ${L[L.length-1].t}`),600)}catch(e){}}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{
 if(tab==='hub'&&hubMode==='over'&&!document.getElementById('dcgoal')){const g=document.querySelector('#view .gcard');const h=dcGoalHTML(true);if(g&&h)g.insertAdjacentHTML('afterend',h)}
 if(tab==='hub'&&hubMode==='stats'&&stView==='conn'&&!document.getElementById('dcgoal')){const c=document.querySelector('#bodyc .card');if(c)c.insertAdjacentHTML('afterend',dcGoalHTML(false))}
 if(tab==='home')dcGoalCheck()}catch(e){}return r}}
