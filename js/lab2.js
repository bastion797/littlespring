/* Littlespring · Dewey's lab notebook: experiments (12.67).
   Try one change for 14 days. Littlespring checks each day whether you did it (from your logs where it can, or by asking),
   then compares mood, energy, sleep and symptoms with the 14 days before. A finished experiment grows a discovery flower.
   Saved in st.experiments: [{id, k, name, start, days, status:'on'|'done'|'stopped', log:{date:1|0}, res}] */
const LABT=[
 ['caf','No caffeine after your cutoff',d=>{const any=st.food.some(f=>f.d===d);return any?cafLate(d)===0:null}],
 ['late','Finish eating 2 hours before bed',d=>{const v=lateEat(d);return v==null?null:!v}],
 ['sched','Same bedtime and wake-up every night',d=>{const o=slOff(addD(d,1));return o?Math.abs(o.bed)<=30&&Math.abs(o.wake)<=30:null}],
 ['out','20 minutes outside every day',d=>typeof outMin==='function'&&outMin(d)?outMin(d)>=20:null],
 ['water','Half your water by 2 pm',d=>{const T=(waterT()[d]||[]).map(hm2m);if(!T.length)return null;return T.filter(m=>m<840).length>=waterGoal()/2}],
 ['dry','No alcohol',d=>{const h=(st.habits||{})[d];return h&&h.dr!=null?!(+h.dr>0):null}],
 ['screen','Screens off an hour before bed',d=>{const h=(st.habits||{})[d];return h&&h.scr?true:null}],
 ['walk','A 10-minute walk after a meal',null],
 ['amwk','Move in the morning',d=>{const S=sessions().filter(s=>s.date===d).map(wkEndMin).filter(x=>x!=null);return S.length?S.some(x=>x<720):null}],
 ['wind','Bedtime yoga or breathing',null],
 ['custom','Something else',null]];
const labT=k=>LABT.find(x=>x[0]===k)||LABT[LABT.length-1];
const exps=()=>Array.isArray(st.experiments)?st.experiments:(st.experiments=[]);
const labOn=()=>exps().find(x=>x.status==='on');
const labDay=x=>Math.min(x.days,cyGap(x.start,today())+1);
function labDid(x,d){const v=(x.log||{})[d];if(v===1||v===0)return!!v;const f=labT(x.k)[2];return f?f(d):null}
/* the measures compared before and during */
const LABM=[['Mood','m',.3,1],['Energy','e',.3,1],['Afternoon energy','pe',.3,1],['Sleep (hours)','h',.25,1],['How rested you woke','q',.3,1],['Wake-ups a night','wk',.4,-1],['Days with symptoms (%)','sy',15,-1]];
function labVal(k,d){const mo=(st.moods||[]).find(x=>x.d===d)||{},sl=st.sleep.find(x=>x.d===addD(d,1));
 if(k==='m'||k==='e'||k==='pe')return+mo[k]||null;if(k==='h')return sl?+sl.h:null;if(k==='q')return sl&&sl.q?+sl.q:null;if(k==='wk')return sl&&sl.rated?(+sl.wk||0):null;
 if(k==='sy'){const any=st.food.some(f=>f.d===d)||st.sleep.some(s=>s.d===d)||mo.m;return any?((st.symptoms||[]).some(s=>s.d===d)?100:0):null}return null}
function labResult(x){const B=[],R=[];for(let i=1;i<=14;i++)B.push(addD(x.start,-i));for(let i=0;i<x.days;i++){const d=addD(x.start,i);if(d>today())break;if(labDid(x,d)!==false)R.push(d)}
 const avg=a=>a.reduce((s,v)=>s+v,0)/a.length,out=[];
 LABM.forEach(([l,k,min,dir])=>{const a=B.map(d=>labVal(k,d)).filter(v=>v!=null),b=R.map(d=>labVal(k,d)).filter(v=>v!=null);if(a.length<4||b.length<4)return;
  const A=avg(a),Bv=avg(b),ch=Bv-A;out.push({l,k,a:A,b:Bv,better:Math.abs(ch)>=min?(ch*dir>0?1:-1):0})});
 const did=R.length,asked=Array.from({length:x.days},(_,i)=>addD(x.start,i)).filter(d=>d<=today()).length;return{rows:out,did,asked}}
function labFmt(r){const v=x=>r.k==='h'||r.k==='wk'||r.k==='m'||r.k==='e'||r.k==='pe'||r.k==='q'?x.toFixed(1):Math.round(x)+'';return`${v(r.a)} → ${v(r.b)}`}
function labFinish(x,why){x.status=why||'done';x.end=today();x.res=labResult(x);if(x.status==='done'){const g=GD();if(!g.own.includes('discovery'))g.own.push('discovery');x.flower=1}save()}
// finish on its own once the days are up
function labTick(){const x=labOn();if(x&&cyGap(x.start,today())>=x.days){labFinish(x,'done');setTimeout(()=>toast('Your experiment is done. Dewey has the results in his notebook.'),600)}}

let expPick=null;
function labCardHTML(){labTick();const x=labOn(),past=exps().filter(e=>e.status!=='on').slice(-3).reverse();
 const head=`<div class="ex-top"><h3>🔬 Dewey’s lab notebook</h3>${x?`<span class="lab">Day ${labDay(x)} of ${x.days}</span>`:''}</div>`;
 if(expPick)return`<div class="card" id="labcard">${head}<p class="lab" style="margin:4px 0 8px">Pick one change to try for 14 days. Dewey compares your mood, energy, sleep and symptoms with the 14 days before.</p>
  <div>${LABT.map(([k,l])=>`<button class="chip" data-act="labk" data-k="${k}" aria-pressed="${expPick.k===k}">${esc(l)}</button>`).join('')}</div>
  ${expPick.k==='custom'?`<label class="f" style="margin-top:8px"><span>What will you try?</span><input id="labname" maxlength="60" value="${esc(expPick.name||'')}" placeholder="e.g. Herbal tea instead of coffee"></label>`:''}
  <div class="row" style="gap:6px;margin-top:10px"><button class="pri" data-act="labgo" ${expPick.k?'':'disabled'}>Start today</button><button class="ghost" data-act="labx">Cancel</button></div></div>`;
 if(x){const t=labT(x.k),days=[];for(let i=Math.max(0,labDay(x)-3);i<labDay(x);i++)days.push(addD(x.start,i));
  return`<div class="card" id="labcard">${head}<p style="margin:4px 0 6px"><b>${esc(x.name)}</b></p><div class="lbar"><i style="width:${Math.round(labDay(x)/x.days*100)}%"></i></div>
  <div class="lab" style="margin-top:10px">Did you do it?</div>${days.map(d=>{const v=labDid(x,d),auto=t[2]&&(x.log||{})[d]==null&&v!=null;
   return`<div class="row" style="gap:6px;flex-wrap:wrap;align-items:center;margin-top:6px"><span style="flex:1 1 7em">${d===today()?'Today':esc(fmtD(d))}</span>${auto?`<span class="lab">${v?'Yes, from your logs':'Not from your logs'}</span>`:`<button class="chip" data-act="labdid" data-d="${d}" data-v="1" aria-pressed="${v===true}">Yes</button><button class="chip" data-act="labdid" data-d="${d}" data-v="0" aria-pressed="${v===false}">No</button>`}</div>`}).join('')}
  <div class="row" style="gap:8px;margin-top:10px"><button class="ghost" data-act="labstop">Stop early</button></div>
  <p class="lab" style="margin:6px 0 0">Keep logging mood, energy and sleep as usual. Days you skip it don’t count.</p></div>`}
 return`<div class="card" id="labcard">${head}<p class="lab" style="margin:4px 0 8px">Curious whether something really helps? Try it for 14 days and Dewey will tell you what changed.</p>
  <button class="pri" data-act="labnew">Start an experiment</button>
  ${past.map(e=>{const R=e.res||{rows:[]},good=R.rows.filter(r=>r.better===1),bad=R.rows.filter(r=>r.better===-1);
   return`<details style="margin-top:10px;border-top:1px solid var(--line);padding-top:8px"${e===past[0]&&e.status==='done'&&!e.seen?' open':''}><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;gap:6px"><b style="flex:1">${esc(e.name)}</b><span class="lab">${e.status==='stopped'?'Stopped':good.length?'It helped':bad.length?'It didn’t help':'No clear change'}</span></summary>
    <p class="lab" style="margin:4px 0">You did it on ${R.did} of ${R.asked} days.</p>
    ${R.rows.length?R.rows.map(r=>`<div class="row" style="justify-content:space-between;gap:8px;flex-wrap:wrap;padding:3px 0"><span>${esc(r.l)}</span><span style="white-space:nowrap">${labFmt(r)} ${r.better===1?'<b style="color:var(--ok,#5f8f5a)">better</b>':r.better===-1?'<b style="color:#c2410c">worse</b>':'<span class="lab">about the same</span>'}</span></div>`).join(''):'<p class="lab" style="margin:4px 0">Not enough mood, energy or sleep logged to compare.</p>'}
    ${e.flower?'<p class="lab" style="margin:6px 0 0">A discovery flower grew in Sprig’s garden for this one.</p>':''}</details>`}).join('')}
  <p class="lab" style="margin:8px 0 0">A small experiment on yourself, not proof. Check with your doctor before changing medicines.</p></div>`}

V0.addEventListener('click',e=>{const b=e.target.closest('[data-act^=lab]');if(!b)return;const a=b.dataset.act;
 if(a==='labnew'){expPick={k:null};render();return}
 if(a==='labx'){expPick=null;render();return}
 if(a==='labk'){const n=$('#labname');expPick={k:b.dataset.k,name:n?n.value:''};render();return}
 if(a==='labgo'){if(!expPick||!expPick.k)return;let name=labT(expPick.k)[1];if(expPick.k==='custom'){name=($('#labname')||{}).value||'';name=name.trim();if(!name){toast('Name what you’ll try');return}}
  exps().push({id:nid(),k:expPick.k,name,start:today(),days:14,status:'on',log:{}});expPick=null;save();render();toast('Experiment started. Day 1 of 14.');return}
 if(a==='labdid'){const x=labOn();if(!x)return;x.log=x.log||{};const v=+b.dataset.v;if(x.log[b.dataset.d]===v)delete x.log[b.dataset.d];else x.log[b.dataset.d]=v;save();render();return}
 if(a==='labstop'){const x=labOn();if(x){labFinish(x,'stopped');render();toast('Experiment stopped')}return}});
V0.addEventListener('toggle',e=>{if(e.target.tagName==='DETAILS'&&e.target.closest('#labcard')){const x=exps().filter(x=>x.status==='done').pop();if(x&&!x.seen){x.seen=1;save0()}}},true);

/* Hub › Overview shows the notebook right after Connections */
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(tab==='hub'&&hubMode==='over'&&!document.querySelector('#view #labcard')){const ins=document.querySelector('#view .gcard')||document.querySelector('#view .recapcard');const html=labCardHTML();if(ins)ins.insertAdjacentHTML('afterend',html);else{const w=document.querySelector('#view .wrap');if(w)w.insertAdjacentHTML('beforeend',html)}}}catch(e){console.error(e)}return r}}
/* Today asks about the experiment when your logs can't tell (yesterday in the morning, today from 6 pm) */
{const _t=todayItems;todayItems=function(){const I=_t.apply(this,arguments);try{const x=labOn();if(x){const h=new Date().getHours(),d=h>=18?today():addD(today(),-1);
 if(d>=x.start&&labDid(x,d)==null)I.push({k:'lab',e:'🔬',l:`${x.name}: ${d===today()?'today':'yesterday'}?`,btn:'Answer',act:'data-act="tdlab"'})}}catch(e){}return I}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act=tdlab]');if(!b)return;e.preventDefault();e.stopPropagation();hubMode='over';go('hub');setTimeout(()=>{const c=document.getElementById('labcard');if(c)c.scrollIntoView({block:'center',behavior:'smooth'})},200)},true);

/* the discovery flower (reuses the flower bed art until its own art arrives) */
GITEMS.push(['discovery','Discovery flower','🔬',0,'Finish an experiment in Dewey’s notebook','lab']);HAVE_GART.add('discovery');
