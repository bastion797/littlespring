/* Littlespring · All your stats: every recorded number by day, week, month or year, with charts,
   comparisons to the previous period, key insights and suggestions. Lives in Body → Hub → All stats. */
const SUM=a=>a.reduce((x,y)=>x+y,0);
const dayFood=d=>st.food.filter(f=>f.d===d);
const foodSum=(d,k)=>{const F=dayFood(d);if(!F.length)return null;if(k!=='k'&&k!=='p'&&!F.some(f=>f[k]!=null))return null;return SUM(F.map(f=>+f[k]||0))};
const sessOn=d=>sessions().filter(s=>s.date===d);
const nz=v=>v>0?v:null;
const kmOrMi=()=>st.settings.unit==='kg'?'km':'mi';
const toDistU=m=>st.settings.unit==='kg'?m/1000:m/1609.34;
function medPct(d){const M=(st.meds||[]).filter(m=>!m.off&&(!m.since||m.since<=d));if(!M.length)return null;let t=0,ok=0;M.forEach(m=>(m.when||['am']).forEach(s=>{t++;if(((st.medLog||{})[d]||{})[m.id+'_'+s])ok++}));return t?Math.round(ok/t*100):null}
/* [key, category, label, unit, how to combine days (sum|avg|last|days), value for one day, higher is better?, decimals] */
function METRICS(){const H=st.hub||{},hab=(d,k)=>((st.habits||{})[d]||{})[k],U=st.settings.unit||'lb',L=[
 ['steps','Movement','Steps','','sum',d=>H.steps&&H.steps[d]!=null?+H.steps[d]:null,1,0],
 ['dist','Movement','Distance (est.)',kmOrMi(),'sum',d=>{const s=H.steps&&H.steps[d];const gw=(H.walks||[]).filter(w=>w.d===d&&w.gps&&w.m).reduce((a,w)=>a+w.m,0);return s!=null?Math.round(toDistU(Math.max(gw,s*strideM()))*100)/100:gw?Math.round(toDistU(gw)*100)/100:null},1,2],
 ['walk','Movement','Walking','min','sum',d=>nz(st.walks.filter(w=>w.d===d).reduce((a,w)=>a+(+w.m||0),0)),1,0],
 ['work','Movement','Workouts','','sum',d=>nz(sessOn(d).filter(s=>!s.cardio).length),1,0],
 ['workmin','Movement','Workout time','min','sum',d=>nz(sessOn(d).filter(s=>!s.cardio).reduce((a,s)=>a+(+s.dur||0),0)),1,0],
 ['sets','Movement','Sets done','','sum',d=>nz(sessOn(d).filter(s=>!s.cardio).reduce((a,s)=>a+(s.ex||[]).reduce((b,e)=>b+(e.sets||[]).filter(x=>x.done).length,0),0)),1,0],
 ['yoga','Movement','Yoga sessions','','sum',d=>nz(sessOn(d).filter(s=>s.cardio&&s.cardio.kind==='Yoga').length),1,0],
 ['yogamin','Movement','Yoga time','min','sum',d=>nz(sessOn(d).filter(s=>s.cardio&&s.cardio.kind==='Yoga').reduce((a,s)=>a+(+s.cardio.min||+s.dur||0),0)),1,0],
 ['cardio','Movement','Other cardio','min','sum',d=>nz(sessOn(d).filter(s=>s.cardio&&!['Yoga','Walk'].includes(s.cardio.kind)).reduce((a,s)=>a+(+s.cardio.min||+s.dur||0),0)),1,0],
 ['burn','Movement','Calories burned','kcal','sum',d=>nz(burnParts(d).all),1,0],
 ['kcal','Food','Calories eaten','kcal','avg',d=>foodSum(d,'k'),null,0],
 ['prot','Food','Protein','g','avg',d=>foodSum(d,'p'),1,0],
 ['carb','Food','Net carbs','g','avg',d=>foodSum(d,'c'),0,0],
 ['sugar','Food','Sugar','g','avg',d=>foodSum(d,'sg'),0,0],
 ['fat','Food','Fat','g','avg',d=>foodSum(d,'ft'),null,0],
 ['fiber','Food','Fiber','g','avg',d=>foodSum(d,'fb'),1,0],
 ['na','Food','Sodium','mg','avg',d=>foodSum(d,'na'),0,0],
 ['caf','Food','Caffeine','mg','avg',d=>foodSum(d,'cf'),null,0],
 ['water','Food','Water','glasses','avg',d=>nz(waterOn(d)),1,1],
 ['logged','Food','Days with food logged','days','days',d=>dayFood(d).length?1:null,1,0],
 ['treat','Food','Treat meals','','sum',d=>isTreat(d)?1:null,null,0],
 ['fast','Food','Fasting','h','avg',d=>{const h=((st.fast||{}).hist||[]).filter(x=>x.e&&iso(new Date(x.e))===d).reduce((a,x)=>a+(x.e-x.s)/36e5,0);return h?Math.round(h*10)/10:null},null,1],
 ['weight','Body','Weight',U,'last',d=>{const w=st.weights.find(x=>x.d===d);return w?+w.w:null},null,1],
 ['sleep','Body','Sleep','h','avg',d=>{const s=st.sleep.find(x=>x.d===d);return s?+s.h:null},1,1],
 ['rhr','Body','Resting heart rate','bpm','avg',d=>{const v=(st.vitals||[]).filter(x=>x.t==='hr'&&x.d===d);return v.length?Math.round(SUM(v.map(x=>+x.v))/v.length):null},0,0],
 ['bps','Body','Blood pressure (top)','mmHg','avg',d=>{const v=(st.vitals||[]).filter(x=>x.t==='bp'&&x.d===d);return v.length?Math.round(SUM(v.map(x=>+x.v))/v.length):null},0,0],
 ['bpd','Body','Blood pressure (bottom)','mmHg','avg',d=>{const v=(st.vitals||[]).filter(x=>x.t==='bp'&&x.d===d);return v.length?Math.round(SUM(v.map(x=>+x.v2))/v.length):null},0,0],
 ['pain','Body','Pain during workouts','/10','avg',d=>{const p=sessOn(d).map(sessPain).filter(v=>v!=null);return p.length?Math.max(...p):null},0,1],
 ['med','Mind','Meditation','min','sum',d=>nz(medLog().filter(x=>x.d===d).reduce((a,x)=>a+(+x.m||0),0)),1,0],
 ['medn','Mind','Meditation sessions','','sum',d=>nz(medLog().filter(x=>x.d===d).length),1,0],
 ['mood','Mind','Mood','/5','avg',d=>{const m=(st.moods||[]).find(x=>x.d===d);return m&&m.m?+m.m:null},1,1],
 ['energy','Mind','Energy','/5','avg',d=>{const m=(st.moods||[]).find(x=>x.d===d);return m&&m.e?+m.e:null},1,1],
 ['grat','Mind','Gratitude notes','','sum',d=>nz(grat().filter(g=>g.d===d).length),1,0],
 ['jour','Mind','Journal entries','','sum',d=>nz(journal().filter(j=>j.d===d).length),null,0],
 ['out','Habits','Daylight and outdoors','min','sum',d=>nz(typeof outMin==='function'?outMin(d):0),1,0],
 ['brk','Habits','Movement breaks','','sum',d=>nz(+hab(d,'brk')||0),1,0],
 ['scr','Habits','Screen-free evenings','nights','days',d=>hab(d,'scr')?1:null,1,0],
 ['drinks','Habits','Drinks','','sum',d=>nz(+hab(d,'dr')||0),0,0],
 ['meds','Care','Meds taken','%','avg',d=>medPct(d),1,0]];
 (st.habitList||[]).forEach(h=>L.push(['u_'+h.id,'Habits',h.name,'days','days',d=>hab(d,'u_'+h.id)?1:null,1,0]));return L}
const PERDAY=new Set(['steps','dist','walk','workmin','yogamin','cardio','burn','med','out']);
const STATCATS=[['Movement','🏃'],['Food','🥗'],['Body','💪'],['Mind','🧠'],['Habits','✅'],['Care','💊']];
let stP='week',stO=0,stExp=null;
function stRange(p,o){const t=new Date(today()+'T12:00');let a,b,label;
 if(p==='day'){a=new Date(t);a.setDate(a.getDate()+o);b=new Date(a);label=o===0?'Today':o===-1?'Yesterday':a.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'})}
 else if(p==='week'){a=new Date(wkStart(today())+'T12:00');a.setDate(a.getDate()+7*o);b=new Date(a);b.setDate(b.getDate()+6);label=o===0?'This week':o===-1?'Last week':'Week of '+a.toLocaleDateString(undefined,{month:'short',day:'numeric'})}
 else if(p==='month'){a=new Date(t.getFullYear(),t.getMonth()+o,1,12);b=new Date(a.getFullYear(),a.getMonth()+1,0,12);label=a.toLocaleDateString(undefined,{month:'long',year:'numeric'})}
 else{a=new Date(t.getFullYear()+o,0,1,12);b=new Date(a.getFullYear(),11,31,12);label=String(a.getFullYear())}
 const days=[];for(const x=new Date(a);x<=b;x.setDate(x.getDate()+1)){const d=iso(x);if(d>today())break;days.push(d)}return{days,label,from:iso(a),to:iso(b)}}
function stAgg(m,days){const V=days.map(d=>m[5](d)).filter(v=>v!=null&&isFinite(v));if(!V.length)return null;const ag=m[4];
 if(ag==='sum')return{v:SUM(V),per:SUM(V)/days.length,n:V.length};if(ag==='days')return{v:V.length,n:V.length};if(ag==='last'){let v=null;for(let i=days.length-1;i>=0&&v==null;i--)v=m[5](days[i]);return{v,first:V[0],n:V.length}}return{v:SUM(V)/V.length,n:V.length}}
const stFmt=(m,v)=>v==null?'—':(Math.round(v*10**m[7])/10**m[7]).toLocaleString(undefined,{maximumFractionDigits:m[7]});
function stBuckets(m,p,days){if(p==='year'){const B={};days.forEach(d=>{const k=d.slice(0,7);(B[k]=B[k]||[]).push(d)});return Object.entries(B).map(([k,D])=>{const a=stAgg(m,D);return{d:k+'-15',y:a?(m[4]==='sum'||m[4]==='days'?a.v:a.v):null}}).filter(x=>x.y!=null)}
 const D=p==='day'?[...Array(14)].map((_,i)=>addD(days[0],i-13)):days;return D.map(d=>({d,y:m[5](d)})).filter(x=>x.y!=null&&isFinite(x.y))}
function stInsights(p,cur,prev,R){const out=[],tips=[],per=p==='day'?'yesterday':'last '+p;const M=METRICS(),A={};M.forEach(m=>{A[m[0]]={m,c:stAgg(m,cur.days),p:stAgg(m,prev.days)}});
 const has=cur.days.filter(d=>M.some(m=>m[5](d)!=null)).length,need={day:1,week:3,month:7,year:20}[p];if(has<need)return{enough:false,has,need};
 Object.values(A).forEach(({m,c,p:q})=>{if(!c||!q||m[6]==null||m[4]==='last')return;const cv=m[4]==='sum'?c.per:m[4]==='days'?c.v/cur.days.length:c.v,pv=m[4]==='sum'?q.per:m[4]==='days'?q.v/prev.days.length:q.v;if(!(pv>0))return;const ch=(cv-pv)/pv;if(Math.abs(ch)<.15||c.n<2)return;
  const good=(ch>0)===!!m[6];out.push({s:Math.abs(ch)*(good?1:1.1),good,t:`${good?'✅':'⚠️'} ${m[2]} ${ch>0?'up':'down'} ${Math.round(Math.abs(ch)*100)}% vs ${per}${m[4]==='sum'&&p!=='day'&&PERDAY.has(m[0])?` (${stFmt(m,c.per)}${m[3]?' '+m[3]:''} a day)`:''}.`})});
 const w=A.weight;if(w.c&&w.c.n>=2&&p!=='day'){const ch=w.c.v-w.c.first;if(Math.abs(ch)>=.5)out.push({s:2,good:null,t:`⚖️ Weight ${ch<0?'down':'up'} ${Math.abs(Math.round(ch*10)/10)} ${st.settings.unit||'lb'} over this ${p}.`})}
 if(p!=='day'){const sm=METRICS().find(m=>m[0]==='steps'),best=cur.days.map(d=>({d,v:sm[5](d)})).filter(x=>x.v!=null).sort((a,b)=>b.v-a.v)[0];if(best&&best.v>0)out.push({s:.5,good:true,t:`🏅 Best step day: ${best.v.toLocaleString()} on ${fmtDs(best.d)}.`})}
 const g=k=>A[k]&&A[k].c;const pt=+st.settings.protT||0,sg=+st.settings.sugarT||0,kt=+st.settings.kcalT||0;
 if(g('sleep')&&g('sleep').v<7)tips.push(`😴 You averaged ${stFmt(A.sleep.m,g('sleep').v)} h of sleep. A set bedtime and the wind-down reminder (Mind → Habits) can help you reach 7.`);
 if(pt&&g('prot')&&g('prot').v<pt*.9)tips.push(`🥚 Protein averaged ${Math.round(g('prot').v)} g of your ${pt} g goal. Add eggs, Greek yogurt or chicken to breakfast.`);
 if(sg&&g('sugar')&&g('sugar').v>sg)tips.push(`🍬 Sugar averaged ${Math.round(g('sugar').v)} g, over your ${sg} g limit. Check which foods add the most in the Food log.`);
 if(kt&&g('kcal')&&g('kcal').v>kt*1.05)tips.push(`🍽️ Calories averaged ${Math.round(g('kcal').v).toLocaleString()}, above your ${kt.toLocaleString()} limit. Planning dinner ahead in the Meal plan makes it easier.`);
 if(g('steps')&&g('steps').per<stepGoal()*.8&&p!=='day')tips.push(`👟 Steps averaged ${Math.round(g('steps').per).toLocaleString()} a day. A 15-minute walk after dinner adds about 1,500.`);
 if(p!=='day'&&cur.days.length>=5&&(!g('work')||g('work').v<Math.max(1,(st.settings.target||3)*(cur.days.length/7)*.7)))tips.push(`🏋️ ${g('work')?g('work').v:0} workout${g('work')&&g('work').v===1?'':'s'} this ${p}. Short on time? The 10-minute Express routines count.`);
 if(g('pain')&&g('pain').v>=5)tips.push(`🦴 Pain averaged ${stFmt(A.pain.m,g('pain').v)}/10 during workouts. Try the Back-Friendly or Sore Back Day routines, and talk to your doctor if it keeps up.`);
 if(g('water')&&g('water').v<waterGoal()*.7)tips.push(`💧 Water averaged ${stFmt(A.water.m,g('water').v)} glasses. Keep a bottle at your desk.`);
 if(g('meds')&&g('meds').v<85)tips.push(`💊 Meds taken ${Math.round(g('meds').v)}% of the time. Phone notifications (Me → Reminders) help.`);
 if((p==='month'||p==='year')&&typeof insights==='function')insights().slice(0,2).forEach(x=>out.push({s:.4,good:null,t:x.i+' '+x.t}));
 return{enough:true,ins:out.sort((a,b)=>b.s-a.s).slice(0,5),tips:tips.slice(0,4)}}
function vStats(){const cur=stRange(stP,stO),prev=stRange(stP,stO-1),M=METRICS(),yr=stRange('year',0).days.concat(stRange('year',-1).days);
 const live=M.filter(m=>yr.some(d=>m[5](d)!=null));let I=stInsights(stP,cur,prev),Ilast=false;
 // early in a new week there isn't enough yet: show last week's insights so the page isn't empty on a Monday
 if(!I.enough&&stP==='week'&&stO===0){const I2=stInsights('week',prev,stRange('week',-2));if(I2.enough){I=I2;Ilast=true}}
 const row=m=>{const c=stAgg(m,cur.days),q=stAgg(m,prev.days);let main=c?stFmt(m,c.v):'—',sub='';
  if(c&&m[4]==='sum'&&stP!=='day'&&cur.days.length>1)sub=PERDAY.has(m[0])?stFmt(m,c.per)+' a day':stP==='year'?stFmt(m,c.v/Math.max(1,cur.days.length/7))+' a week':'';if(c&&m[4]==='days')sub='of '+cur.days.length+' days';if(c&&m[4]==='last'&&c.n>1&&stP!=='day'){const ch=c.v-c.first;sub=(ch>0?'+':'')+(Math.round(ch*10)/10)+' this '+stP}
  let dl='';if(c&&q&&m[4]!=='last'){const cv=m[4]==='sum'&&stP!=='day'?c.per:m[4]==='days'?c.v/cur.days.length:c.v,pv=m[4]==='sum'&&stP!=='day'?q.per:m[4]==='days'?q.v/prev.days.length:q.v;if(pv>0){const ch=Math.round((cv-pv)/pv*100);if(Math.abs(ch)>=1){const good=m[6]==null?null:(ch>0)===!!m[6];dl=`<span style="color:${good==null?'var(--mut)':good?'var(--ok)':'var(--warn)'};font-size:13px;white-space:nowrap">${ch>0?'▲':'▼'}${Math.abs(ch)}%</span>`}}}
  const B=stBuckets(m,stP,cur.days),open=stExp===m[0];
  return`<div style="border-top:1px solid var(--line)"><button class="ghost" data-act="stx" data-k="${esc(m[0])}" aria-expanded="${open}" style="width:100%;display:flex;align-items:center;gap:8px;padding:8px 0;min-height:48px;text-align:left;color:inherit"><span style="flex:1;min-width:0">${esc(m[2])}${sub?`<br><span class="lab">${esc(sub)}</span>`:''}</span><span class="stxv" style="text-align:right;flex:none;white-space:nowrap"><b style="font-size:18px">${main}</b> <span class="lab">${esc(m[3])}</span><br>${dl}</span><span class="stxsp" style="width:64px;flex:none">${B.length>1?spark(B.map(x=>x.y)):''}</span></button>
  ${open?`<svg id="stchart" class="chart" role="img" aria-label="${esc(m[2])} chart" style="width:100%;height:160px;margin-bottom:8px"></svg>`:''}</div>`};
 $('#bodyc').innerHTML=` <div class="card" style="padding-bottom:10px"><div role="group" aria-label="Period" class="seg" style="display:flex;gap:6px;flex-wrap:wrap">${[['day','Day'],['week','Week'],['month','Month'],['year','Year']].map(([k,l])=>`<button class="chip" data-act="stp" data-p="${k}" aria-pressed="${stP===k}">${l}</button>`).join('')}</div>
 <div class="row" style="justify-content:space-between;align-items:center;margin-top:8px;flex-wrap:nowrap"><button class="ghost" data-act="sto" data-d="-1" aria-label="Previous ${stP}">‹</button><b style="font-size:18px;text-align:center">${esc(cur.label)}</b><button class="ghost" data-act="sto" data-d="1" ${stO>=0?'disabled':''} aria-label="Next ${stP}">›</button></div></div>
 ${I.enough?`${I.ins.length?`<div class="card"><h3>💡 Key insights${Ilast?' <span class="lab">· last week</span>':''}</h3>${I.ins.map(x=>`<p style="margin:8px 0">${esc(x.t)}</p>`).join('')}</div>`:''}${I.tips.length?`<div class="card"><h3>🌱 Suggestions${Ilast?' <span class="lab">· last week</span>':''}</h3>${I.tips.map(x=>`<p style="margin:8px 0">${esc(x)}</p>`).join('')}</div>`:''}`
  :`<div class="card"><p class="lab" style="margin:0">💡 Insights and suggestions appear once this ${stP} has at least ${I.need} day${I.need>1?'s':''} of data (${I.has} so far).</p></div>`}
 ${breakdownHTML(cur.days)}
 ${live.length?STATCATS.map(([c,ic])=>{const L=live.filter(m=>m[1]===c);return L.length?`<details class="card" open><summary style="cursor:pointer;list-style:none;display:flex;justify-content:space-between;align-items:center;min-height:40px"><h3 style="margin:0">${ic} ${c}</h3><span class="mut">▾</span></summary>${L.map(row).join('')}</details>`:''}).join('')
  :'<div class="card"><p class="lab" style="margin:0">Nothing recorded yet. Log a workout, food, sleep or a mood check, and your stats appear here.</p></div>'}
 ${live.length<M.length?`<p class="lab">Not tracked yet: ${M.filter(m=>!live.includes(m)).map(m=>esc(typeof t==='function'?t(m[2]):m[2])).join(', ')}.</p>`:''}
 <div class="row" style="gap:6px;margin:6px 0 12px"><button class="pri" data-act="stshare">Share this report</button><button data-act="hubexp">Download all data (CSV)</button></div>`;
 if(stExp){const m=M.find(x=>x[0]===stExp);if(m){const B=stBuckets(m,stP,cur.days);const goal={steps:stepGoal(),sleep:7,prot:+st.settings.protT||0,kcal:+st.settings.kcalT||0,sugar:+st.settings.sugarT||0,carb:+st.settings.carbT||0,water:typeof waterGoal==='function'?waterGoal():0,out:typeof outGoal==='function'?outGoal():0,weight:+st.settings.goal||0}[m[0]]||null,over=['kcal','sugar','carb','na','caf','drinks'].includes(m[0]);
  regChart(()=>BARK.has(m[0])&&!(stP==='year'&&m[4]==='avg')?barChart($('#stchart'),B,{lab:m[3]||m[2].toLowerCase(),color:PAL[STATCATS.findIndex(c=>c[0]===m[1])%PAL.length],goal:stP==='year'&&m[4]==='sum'?null:goal,goalLab:over?'Limit':'Goal',over,year:stP==='year'}):lineChart($('#stchart'),B,{lab:m[3]||m[2].toLowerCase(),color:'var(--acc)',goal,empty:'Needs two or more '+(stP==='year'?'months':'days')+' with data'}))}}}
function stReportText(){const cur=stRange(stP,stO),M=METRICS(),I=stInsights(stP,cur,stRange(stP,stO-1));
 let t=`Littlespring report · ${cur.label}\n`;STATCATS.forEach(([c])=>{const L=M.filter(m=>m[1]===c).map(m=>[m,stAgg(m,cur.days)]).filter(x=>x[1]);if(!L.length)return;t+=`\n${c}\n`+L.map(([m,a])=>`• ${m[2]}: ${stFmt(m,a.v)}${m[3]?' '+m[3]:''}${m[4]==='sum'&&stP!=='day'&&cur.days.length>1&&PERDAY.has(m[0])?` (${stFmt(m,a.per)} a day)`:''}`).join('\n')+'\n'});
 if(I.enough){if(I.ins.length)t+='\nKey insights\n'+I.ins.map(x=>'• '+x.t.replace(/^\S+\s/,'')).join('\n')+'\n';if(I.tips.length)t+='\nSuggestions\n'+I.tips.map(x=>'• '+x.replace(/^\S+\s/,'')).join('\n')+'\n'}return t}
V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='hubstats'){hubMode='stats';render();scrollTo(0,0);return}if(a==='hubback'){hubMode='over';render();scrollTo(0,0);return}
 if(a==='stp'){stP=b.dataset.p;stO=0;render();return}if(a==='sto'){stO=Math.min(0,stO+(+b.dataset.d));render();return}
 if(a==='stx'){stExp=stExp===b.dataset.k?null:b.dataset.k;render();return}
 if(a==='stshare'){const t=stReportText();if(navigator.share)navigator.share({title:'Littlespring report',text:t}).catch(()=>{});else navigator.clipboard.writeText(t).then(()=>toast('Report copied')).catch(()=>toast('Couldn’t copy'));return}});
/* ---------- chart types: bars for totals, lines for levels, donuts for breakdowns ---------- */
const PAL=['#E2582B','#F2A93B','#7FA77A','#3B8C8C','#8E6AB8','#F07C6C','#C9A227'];
const BARK=new Set(['steps','dist','walk','work','workmin','sets','yoga','yogamin','cardio','burn','med','medn','grat','jour','out','brk','drinks','water','kcal','prot','carb','sugar','fat','fiber','na','caf','treat','fast']);
function barChart(s,d,o={}){if(!s)return;const W=s.clientWidth,H=s.clientHeight;if(!W)return;
 if(!d.length){s.innerHTML=`<text x="${W/2}" y="${H/2}" text-anchor="middle" fill="currentColor" opacity=".6" font-size="15">${esc(o.empty||'No data yet')}</text>`;return}
 const mx=Math.max(...d.map(e=>e.y),o.goal||0)||1,mg=10**Math.floor(Math.log10(mx)),nice=[1,1.2,1.5,2,2.5,3,4,5,6,8,10].map(k=>k*mg).find(v=>v>=mx)||mx,hi=nice,L=44,R=8,T=12,B=28,bw=(W-L-R)/d.length,y=v=>T+(H-T-B)*(1-v/hi),c=o.color||'var(--acc)';
 const lab=e=>o.year?new Date(e.d+'T12:00').toLocaleDateString(undefined,{month:'narrow'}):String(+e.d.slice(8,10));
 const every=Math.ceil(d.length/(o.year?12:10));
 s.innerHTML=[0,hi/2,hi].map(v=>`<line x1="${L}" x2="${W-R}" y1="${y(v)}" y2="${y(v)}" stroke="currentColor" opacity=".12"/><text x="${L-6}" y="${y(v)+4}" text-anchor="end" font-size="12" fill="currentColor" opacity=".6">${v>=1e4?Math.round(v/1e3)+'k':Math.round(v)}</text>`).join('')
  +(o.goal?`<line x1="${L}" x2="${W-R}" y1="${y(o.goal)}" y2="${y(o.goal)}" stroke="var(--ok)" stroke-dasharray="5 5"/><text x="${L+4}" y="${y(o.goal)-5}" font-size="11" fill="var(--ok)" font-weight="700">${o.goalLab||'Goal'}</text>`:'')
  +d.map((e,i)=>`<rect x="${(L+i*bw+bw*.15).toFixed(1)}" y="${y(e.y).toFixed(1)}" width="${(bw*.7).toFixed(1)}" height="${Math.max(0,H-B-y(e.y)).toFixed(1)}" rx="${Math.min(4,bw*.2).toFixed(1)}" fill="${o.over&&e.y>o.goal?'var(--warn)':c}"><title>${esc(fmtDs(e.d))}: ${Math.round(e.y*10)/10}</title></rect>`+(i%every===0?`<text x="${(L+i*bw+bw/2).toFixed(1)}" y="${H-8}" text-anchor="middle" font-size="11" fill="currentColor" opacity=".6">${lab(e)}</text>`:'')).join('')}
function donut(parts,center,sub,label){const P=parts.filter(p=>p[1]>0),T=SUM(P.map(p=>p[1]));if(!T)return'';const r=42,C=2*Math.PI*r;let off=0;
 return`<div class="row" style="gap:14px;flex-wrap:nowrap;align-items:center;margin:8px 0"><svg viewBox="0 0 110 110" width="110" height="110" role="img" aria-label="${esc((()=>{const tt=x=>typeof t==='function'?t(x):x;return tt(label)+': '+P.map(p=>tt(p[0])+' '+Math.round(p[1]/T*100)+'%').join(', ')})())}" style="flex:none"><circle cx="55" cy="55" r="${r}" fill="none" stroke="var(--line)" stroke-width="16"/>
 ${P.map((p,i)=>{const len=C*p[1]/T,el=`<circle cx="55" cy="55" r="${r}" fill="none" stroke="${p[2]||PAL[i%PAL.length]}" stroke-width="16" stroke-dasharray="${Math.max(0,len-1.5).toFixed(1)} ${C.toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}" transform="rotate(-90 55 55)"/>`;off+=len;return el}).join('')}
 <text x="55" y="${sub?53:60}" text-anchor="middle" font-size="18" font-weight="700" fill="currentColor">${esc(center)}</text>${sub?`<text x="55" y="70" text-anchor="middle" font-size="10" fill="currentColor" opacity=".65">${esc(sub)}</text>`:''}</svg>
 <div style="flex:1;min-width:0">${P.map((p,i)=>`<div class="row" style="gap:6px;flex-wrap:nowrap;margin:3px 0;font-size:14px"><i style="width:10px;height:10px;border-radius:3px;flex:none;background:${p[2]||PAL[i%PAL.length]}"></i><span style="flex:1">${esc(p[0])}</span><b>${Math.round(p[1]/T*100)}%</b></div>`).join('')}</div></div>`}
function breakdownHTML(days){const F=st.food.filter(f=>days.includes(f.d)),out=[];
 const pc=SUM(F.map(f=>+f.p||0))*4,cc=SUM(F.map(f=>+f.c||0))*4,fc=SUM(F.map(f=>+f.ft||0))*9;
 if(pc+cc+fc>0)out.push(['Where your calories came from',donut([['Protein',pc,'#E2582B'],['Net carbs',cc,'#F2A93B'],['Fat',fc,'#7FA77A']],Math.round(SUM(F.map(f=>+f.k||0))/Math.max(1,new Set(F.map(f=>f.d)).size)).toLocaleString(),'kcal a day','Calories by macro')]);
 const ML=FMEALS.map(([k,i,l])=>[l,SUM(F.filter(f=>f.ml===k).map(f=>+f.k||0))]);if(SUM(ML.map(x=>x[1]))>0)out.push(['Calories by meal',donut(ML,'','','Calories by meal')]);
 const B=days.map(burnParts);const bs=[['Workouts',SUM(B.map(b=>b.wk))],['Yoga',SUM(B.map(b=>b.yo))],['Walks',SUM(B.map(b=>b.wa))],['Cardio',SUM(B.map(b=>b.ca))],['Everyday steps',SUM(B.map(b=>b.mv))]];
 if(SUM(bs.map(x=>x[1]))>0)out.push(['Calories burned by activity',donut(bs,Math.round(SUM(bs.map(x=>x[1]))).toLocaleString(),'kcal total','Calories burned by activity')]);
 if(ncOn())out.length=0; // calorie numbers hidden: skip the three calorie charts
 const S=sessions().filter(s=>days.includes(s.date)),am=[['Strength',SUM(S.filter(s=>!s.cardio).map(s=>+s.dur||0))],['Yoga',SUM(S.filter(s=>s.cardio&&s.cardio.kind==='Yoga').map(s=>+s.cardio.min||+s.dur||0))],['Walking',SUM(st.walks.filter(w=>days.includes(w.d)).map(w=>+w.m||0))],['Other cardio',SUM(S.filter(s=>s.cardio&&!['Yoga','Walk'].includes(s.cardio.kind)).map(s=>+s.cardio.min||+s.dur||0))],['Meditation',SUM(medLog().filter(x=>days.includes(x.d)).map(x=>+x.m||0))]];
 if(SUM(am.map(x=>x[1]))>0)out.push(['Active time',donut(am,Math.round(SUM(am.map(x=>x[1]))).toLocaleString(),'minutes','Active time by type')]);
 const SL=st.sleep.filter(x=>days.includes(x.d)).map(x=>+x.h);if(SL.length>=3)out.push(['Sleep nights',donut([['Under 6 h',SL.filter(h=>h<6).length,'#F07C6C'],['6 to 7 h',SL.filter(h=>h>=6&&h<7).length,'#F2A93B'],['7 to 9 h',SL.filter(h=>h>=7&&h<=9).length,'#7FA77A'],['Over 9 h',SL.filter(h=>h>9).length,'#8E6AB8']],SL.length+'','nights','Sleep nights by length')]);
 const MO=(st.moods||[]).filter(x=>days.includes(x.d)&&x.m).map(x=>+x.m);if(MO.length>=3)out.push(['Moods',donut([['😄 Great',MO.filter(m=>m===5).length,'#7FA77A'],['🙂 Good',MO.filter(m=>m===4).length,'#C9A227'],['😐 Okay',MO.filter(m=>m===3).length,'#F2A93B'],['😕 Low',MO.filter(m=>m===2).length,'#F07C6C'],['😞 Rough',MO.filter(m=>m===1).length,'#E2582B']],(SUM(MO)/MO.length).toFixed(1),'avg of 5','Moods')]);
 try{const SB=st.sleep.filter(x=>days.includes(x.d)&&x.bed).map(bedM);if(SB.length>=3)out.push(['Bedtimes',donut([['Before 10 PM',SB.filter(m=>m<1320).length,'#7FA77A'],['10 to 11 PM',SB.filter(m=>m>=1320&&m<1380).length,'#C9A227'],['11 PM to midnight',SB.filter(m=>m>=1380&&m<1440).length,'#F2A93B'],['After midnight',SB.filter(m=>m>=1440).length,'#F07C6C']],'','','Bedtimes')]);
  const OF=days.map(slOff).filter(Boolean);if(OF.length>=3){const on=OF.filter(o=>Math.abs(o.bed)<=30&&Math.abs(o.wake)<=30).length;out.push(['Sleep schedule',donut([['Within 30 min of your usual',on,'#7FA77A'],['Off by 30 to 60 min',OF.length-on-OF.filter(slOffSched).length,'#F2A93B'],['Off by an hour or more',OF.filter(slOffSched).length,'#F07C6C']],on+'/'+OF.length,'nights on schedule','Nights on your usual sleep schedule')])}
  const LM=days.map(eatDay).filter(Boolean).map(e=>e.last);if(LM.length>=3)out.push(['Last meal of the day',donut([['Before 7 PM',LM.filter(m=>m<1140).length,'#7FA77A'],['7 to 9 PM',LM.filter(m=>m>=1140&&m<1260).length,'#F2A93B'],['After 9 PM',LM.filter(m=>m>=1260).length,'#F07C6C']],'','','Time of the last meal each day')])}catch(e){}
 if(!out.length)return'';return`<details class="card" open><summary style="cursor:pointer;list-style:none;display:flex;justify-content:space-between;align-items:center;min-height:40px"><h3 style="margin:0">🍩 Breakdowns</h3><span class="mut">▾</span></summary>${out.map(([t,h])=>`<div style="border-top:1px solid var(--line);padding-top:8px;margin-top:6px"><b style="font-weight:600">${esc(t)}</b>${h}</div>`).join('')}</details>`}
