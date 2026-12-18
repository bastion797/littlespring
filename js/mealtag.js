/* Littlespring · Meal tags for the food log: every food you add goes under Breakfast, Lunch, Dinner, Snack, Dessert or Drinks. */
const FMEALS=[['breakfast','🍳','Breakfast'],['lunch','🥪','Lunch'],['dinner','🍽️','Dinner'],['snack','🍎','Snack'],['dessert','🍨','Dessert'],['drink','🥤','Drinks']];
const FMEALN=Object.fromEntries(FMEALS.map(([k,i,l])=>[k,l])),FMEALI=Object.fromEntries(FMEALS.map(([k,i])=>[k,i]));
let fdMealPick=null,fdMealAt=0,fdOpen={},fdOpenDay=null;
function mealByTime(){const n=new Date(),h=n.getHours()+n.getMinutes()/60;return h<10.5?'breakfast':h<15?'lunch':h<21?'dinner':'snack'}
function curMeal(){return fdMealPick&&Date.now()-fdMealAt<3*36e5?fdMealPick:mealByTime()}
function pickMeal(k){if(FMEALN[k]){fdMealPick=k;fdMealAt=Date.now()}}
function addFood(e){if(!e.t)e.t=Date.now();if(e.fk){e.nm=cleanName(e.fk);setN(e)}else if(e.b){e.bn=e.bn||e.n;tidyEntry(e)}else tidyEntry(e);Object.keys(e).forEach(k=>{if(e[k]===undefined)delete e[k]});if(!e.ml||!FMEALN[e.ml])e.ml=curMeal();fdOpen[e.ml]=true;st.food.push(e);return e}
function mealChips(attr){const c=curMeal();return`<div class="lab" style="margin:0 0 4px">Adding to</div><div style="margin-bottom:8px">${FMEALS.map(([k,i,l])=>`<button type="button" class="chip" ${attr}="fmeal" data-k="${k}" aria-pressed="${c===k}">${i} ${l}</button>`).join('')}</div>`}
const SLOTML={b:'breakfast',l:'lunch',d:'dinner',s:'snack'};
function foodGroupsHTML(F){{const m=mealByTime()+today();if(fdOpenDay!==m){fdOpen={};fdOpenDay=m}}const G=FMEALS.map(([k])=>k).concat(['other']),by={};F.forEach(f=>{const k=FMEALN[f.ml]?f.ml:'other';(by[k]=by[k]||[]).push(f)});
 return G.filter(k=>by[k]).map(k=>{const L=by[k],kc=Math.round(L.reduce((a,f)=>a+(+f.k||0),0)),pr=Math.round(L.reduce((a,f)=>a+(+f.p||0),0));
  const op=fdOpen[k]!=null?fdOpen[k]:(k===mealByTime()||k==='other');
  return`<details class="mlgrp" data-ml="${k}" ${op?'open':''} style="border-top:${k===G.find(x=>by[x])?'0':'1px solid var(--line)'}"><summary style="cursor:pointer;min-height:48px;display:flex;align-items:center;justify-content:space-between;gap:8px;list-style:none"><b>${k==='other'?'🗂️ Not sorted':FMEALI[k]+' '+FMEALN[k]} <span class="lab" style="font-weight:400">(${L.length})</span></b><span class="lab" style="white-space:nowrap">${kc.toLocaleString()} kcal · ${pr} g <span class="mlcar" aria-hidden="true">▾</span></span></summary>
  <div class="frows">${L.map(f=>{tidyEntry(f);const al=amtLabel(f).replace(/(palm|fist|thumb)-size portion/,'$1 portion');return`<div class="frow"><input type="checkbox" class="mchk" value="${esc(f.id)}" aria-label="Select ${esc(f.n)}">
   ${fpIsOut(f.n)?fpThumb(f.n,36):''}<div class="fmain"><button type="button" class="fname" data-act="fedit" data-id="${esc(f.id)}" aria-label="Details and amount for ${esc(f.n)}">${esc(typeof fN==='function'?fN(f.nm||f.n):f.nm||f.n)}</button>
   <div class="fsub"><button type="button" class="famt" data-act="fedit" data-id="${esc(f.id)}" aria-label="Change amount">${esc(typeof fU==='function'?fU(al||'1 portion'):al||'1 portion')}<span aria-hidden="true"> ✎</span></button><select class="mlsel" data-id="${esc(f.id)}" aria-label="Move ${esc(f.n)} to another meal">${(FMEALN[f.ml]?[]:['<option value="" selected>Move to…</option>']).concat(FMEALS.map(([m,i,l])=>`<option value="${m}" ${f.ml===m?'selected':''}>${l}</option>`)).join('')}</select></div></div>
   <div class="fnum"><b>${Math.round(+f.k||0).toLocaleString()}</b><span>kcal</span><span>${Math.round(+f.p||0)} g protein</span></div>
   <button class="ghost del" data-act="delfood" data-id="${esc(f.id)}" aria-label="Delete ${esc(f.n)}">✕</button></div>${fEd&&fEd.id===f.id?`<div style="padding:0 0 10px">${feHTML(f)}</div>`:''}`}).join('')}</div></details>`}).join('')}
V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act=fmeal]');if(!b)return;pickMeal(b.dataset.k);document.querySelectorAll('[data-act=fmeal]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.k===b.dataset.k))});
V0.addEventListener('change',ev=>{const t=ev.target;if(!t.classList.contains('mlsel')||!t.value)return;const f=st.food.find(x=>x.id===t.dataset.id);if(!f)return;const U=snap();f.ml=t.value;save();render();U('Moved to '+FMEALN[t.value])});
document.addEventListener('toggle',ev=>{const t=ev.target;if(t.classList&&t.classList.contains('mlgrp'))fdOpen[t.dataset.ml]=t.open},true);

/* ---- change the amount of anything already in the food log ---- */
let fEd=null;
const feFood=e=>e&&e.fk&&e.u?FOODS.find(f=>f[0]===e.fk):null;
function feCalc(e){const f=feFood(e);if(f){const c=unitCalc(f,fEd.u,fEd.a);return{k:c.k,p:c.p,nut:c.nut,n:unitName(f,c.u,fEd.a)}}
 const b=e.b||{k:+e.k||0,p:+e.p||0,...pickNut(e)},q=fEd.a,bn=e.bn||e.n,o={};NUTK.forEach(([k])=>{if(b[k]!=null)o[k]=Math.round(b[k]*q*10)/10});
 return{k:Math.round(b.k*q),p:Math.round(b.p*q*10)/10,nut:o}}
function feHTML(e){const f=feFood(e),c=feCalc(e);
 const amt=`<input id="fea" inputmode="decimal" value="${esc(fmtA(fEd.a))}" aria-label="Amount" style="width:76px;text-align:center">`;
 const unit=f?`<select id="feu" aria-label="Unit" style="flex:1">${unitOpts(unitsFor(f).U,fEd.u)}</select>`:`<span class="lab" style="flex:1">${e.rx?'servings':e.al?esc(unitLabel(e.al,2)):'× the amount you logged'}</span>`;
 return`<div class="fedbox"><div class="row" style="gap:6px;flex-wrap:nowrap;align-items:center">${amt}${unit}</div>
 <div class="row" style="gap:4px;margin-top:6px;flex-wrap:wrap">${[[.25,'¼'],[.5,'½'],[1,'1'],[1.5,'1½'],[2,'2'],[3,'3']].map(([v,l])=>`<button type="button" class="chip" aria-pressed="${+fEd.a===v}" data-act="feqa" data-v="${v}" style="min-width:44px;min-height:36px;padding:0 10px">${l}</button>`).join('')}</div>
 <div id="fec">${foodFacts(c)}</div><div class="row" style="gap:6px;margin-top:10px"><button type="button" class="pri" data-act="fesave" style="flex:1">Save</button><button type="button" class="ghost" data-act="fecancel">Cancel</button></div></div>`}
function foodFacts(c){const n=c.nut||{},r=(l,v,u,dv,b,ind)=>v==null?'':`<div class="nf-r${ind?' nf-i':''}"><span>${b?'<b>'+l+'</b>':l} ${esc(fmtNum(v))}${u}</span>${dv?`<span class="lab">${Math.round(v/dv*100)}%</span>`:''}</div>`;
 const miss=['c','ft','fb','sg','na'].filter(k=>n[k]==null).length;
 return`<div class="nf"><div class="nf-h"><b>Nutrition facts</b><span class="lab">for this amount</span></div><div class="nf-cal"><b>Calories</b><b>${Math.round(c.k).toLocaleString()}</b></div><div class="lab" style="text-align:right;font-size:12px">% Daily Value</div>
 ${r('Total fat',n.ft,' g',78,1)}${r('Net carbs',n.c,' g',0,1)}${r('Dietary fiber',n.fb,' g',28,0,1)}${r('Total sugars',n.sg,' g',0,0,1)}${r('Protein',c.p,' g',50,1)}${r('Sodium',n.na,' mg',2300,1)}${r('Caffeine',n.cf,' mg',0,1)}
 ${miss?`<p class="lab" style="margin:6px 0 0;font-size:12px">${miss===5?'Only calories and protein are known for this food.':'Some values aren’t known for this food.'}</p>`:''}</div>`}
const fmtNum=v=>{v=+v;return v>=100?Math.round(v).toLocaleString():String(Math.round(v*10)/10)};
function feShow(){const e=st.food.find(x=>fEd&&x.id===fEd.id),el=$('#fec');if(e&&el){const c=feCalc(e);el.innerHTML=foodFacts(c)}document.querySelectorAll('[data-act=feqa]').forEach(y=>y.setAttribute('aria-pressed',+y.dataset.v===+fEd.a))}
V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act=fedit],[data-act=feqa],[data-act=fesave],[data-act=fecancel]');if(!b)return;const a=b.dataset.act;
 if(a==='fedit'){const e=st.food.find(x=>x.id===b.dataset.id);if(!e)return;tidyEntry(e);if(fEd&&fEd.id===e.id){fEd=null}else{const f=feFood(e);fEd=f?{id:e.id,u:e.u||unitsFor(f).def.u,a:+e.a||unitsFor(f).def.a}:{id:e.id,a:+e.q||1}}render();return}
 if(a==='fecancel'){fEd=null;render();return}
 if(a==='feqa'){fEd.a=+b.dataset.v;const x=$('#fea');if(x)x.value=fmtA(fEd.a);feShow();return}
 if(a==='fesave'){const e=st.food.find(x=>x.id===fEd.id);if(!e||!(fEd.a>0)){toast('Enter an amount');return}const U=snap();
  if(!feFood(e)&&!e.b){e.b={k:+e.k||0,p:+e.p||0,...pickNut(e)};e.bn=e.n;e.q=1}
  tidyEntry(e);const c=feCalc(e);NUTK.forEach(([k])=>{delete e[k]});Object.assign(e,{k:c.k,p:c.p},c.nut);if(feFood(e)){e.u=fEd.u;e.a=fEd.a}else e.q=fEd.a;setN(e);
  fEd=null;save();render();U('Updated to '+c.k+' kcal')}});
V0.addEventListener('input',ev=>{if(ev.target.id==='fea'&&fEd){fEd.a=Math.max(0,num(ev.target.value)||0);feShow()}});
V0.addEventListener('change',ev=>{const t=ev.target;if(t.id!=='feu'||!fEd)return;const e=st.food.find(x=>x.id===fEd.id),f=feFood(e);if(!f)return;const{U}=unitsFor(f),o=U.find(x=>x.u===fEd.u),nw=U.find(x=>x.u===t.value);
 if(o&&nw&&o.g&&nw.g)fEd.a=Math.round(fEd.a*o.g/nw.g*100)/100;else if(nw)fEd.a=1;fEd.u=t.value;const x=$('#fea');if(x)x.value=fmtA(fEd.a);feShow()});

/* ---- Finish your day: walk through each meal, fill gaps, close the day ---- */
let fdFin=false;
const fdDone=d=>!!((st.settings.dayDone||{})[d]);
function fdSkip(d){return((st.settings.daySkip||{})[d])||[]}
function usualFor(ml){const cut=new Date();cut.setDate(cut.getDate()-45);const c=iso(cut),cnt={};
 st.food.forEach(f=>{if(f.ml!==ml||f.d<c)return;tidyEntry(f);const k=f.n;cnt[k]=cnt[k]||{n:0,f};cnt[k].n++;cnt[k].f=f});
 return Object.values(cnt).sort((a,b)=>b.n-a.n).slice(0,4).map(x=>x.f)}
function finishDayHTML(d){const F=st.food.filter(f=>f.d===d),done=fdDone(d),hr=new Date().getHours(),isT=d===today();
 if(!isT&&!done&&!fdFin)return F.length?`<button class="ghost" data-act="finopen" style="margin:0 0 8px">🌙 Finish this day ›</button>`:'';
 const k=Math.round(F.reduce((a,f)=>a+(+f.k||0),0)),p=Math.round(F.reduce((a,f)=>a+(+f.p||0),0)),kt=+st.settings.kcalT,pt=+st.settings.protT;
 if(done&&!fdFin)return`<div class="card" style="display:flex;align-items:center;gap:10px"><span style="font-size:22px">🌙</span><div style="flex:1"><b>Day finished</b><div class="lab">${k.toLocaleString()}${kt?' of '+kt.toLocaleString():''} kcal · ${p}${pt?' of '+pt:''} g protein</div></div><button class="ghost" data-act="finopen">Edit</button></div>`;
 if(!fdFin)return isT&&hr>=17?`<button class="card wide" data-act="finopen" style="display:flex;align-items:center;gap:10px;text-align:left;width:100%;border:0;cursor:pointer"><span style="font-size:24px">🌙</span><span style="flex:1"><b style="font-size:17px">Finish your day</b><br><span class="lab">Check each meal and fill in anything you missed</span></span><span class="lab">›</span></button>`:'';
 const sk=fdSkip(d),slots=FMEALS.filter(([m])=>['breakfast','lunch','dinner','snack'].includes(m)||F.some(f=>f.ml===m));
 const rows=slots.map(([m,i,l])=>{const L=F.filter(f=>f.ml===m),kk=Math.round(L.reduce((a,f)=>a+(+f.k||0),0)),skp=sk.includes(m);
  if(L.length)return`<div class="fin-row"><span class="fin-ic">✓</span><div style="flex:1"><b>${i} ${l}</b><div class="lab">${L.length} item${L.length>1?'s':''} · ${kk.toLocaleString()} kcal</div></div><button class="ghost" data-act="finadd" data-m="${m}">+ Add</button></div>`;
  if(skp)return`<div class="fin-row"><span class="fin-ic" style="background:var(--line);color:var(--mut)">–</span><div style="flex:1"><b>${i} ${l}</b><div class="lab">Didn’t have ${l.toLowerCase()}</div></div><button class="ghost" data-act="finskip" data-m="${m}">Undo</button></div>`;
  const U=usualFor(m);
  return`<div class="fin-row" style="align-items:flex-start"><span class="fin-ic" style="background:var(--sun,#F5A524)">?</span><div style="flex:1;min-width:0"><b>${i} ${l}</b><div class="lab">Nothing logged yet</div>
   ${U.length?`<div class="lab" style="margin:6px 0 2px">Your usual:</div><div style="display:flex;flex-wrap:wrap;gap:4px">${U.map(f=>`<button type="button" class="chip" data-act="finusual" data-m="${m}" data-id="${esc(f.id)}" style="max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(f.n)} · ${esc(f.k||0)}</button>`).join('')}</div>`:''}
   <div class="row" style="gap:6px;margin-top:8px"><button data-act="finadd" data-m="${m}">+ Add food</button><button class="ghost" data-act="finskip" data-m="${m}">Didn’t have it</button></div></div></div>`}).join('');
 const open=slots.filter(([m])=>!F.some(f=>f.ml===m)&&!sk.includes(m)).length;
 const bar=(v,t)=>t?`<div class="bar" style="margin-top:4px"><i style="width:${Math.min(100,v/t*100)}%"></i></div>`:'';
 return`<div class="card" id="fincard"><div class="ex-top" style="align-items:center"><h3 style="margin:0">🌙 Finish ${isT?'your day':fmtD(d)}</h3><button class="ghost" data-act="finclose" aria-label="Close">✕</button></div>
 <p class="lab" style="margin:4px 0 8px">Go through each meal. Add anything you missed, or mark meals you didn’t have.</p>${rows}
 <div style="margin-top:12px;padding-top:10px;border-top:1px solid var(--line)"><div class="row" style="justify-content:space-between"><span class="lab">Calories</span><b>${k.toLocaleString()}${kt?' / '+kt.toLocaleString():''} kcal</b></div>${bar(k,kt)}
 <div class="row" style="justify-content:space-between;margin-top:8px"><span class="lab">Protein</span><b>${p}${pt?' / '+pt:''} g</b></div>${bar(p,pt)}
 ${typeof waterOn==='function'?`<div class="row" style="justify-content:space-between;margin-top:8px"><span class="lab">Water</span><b>${waterOn(d)} / ${waterGoal()} glasses</b></div>`:''}</div>
 <button class="pri wide" data-act="findone" style="margin-top:12px;width:100%">${open?`Finish day (${open} meal${open>1?'s':''} left open)`:'✓ Finish day'}</button></div>`}
V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act^=fin]');if(!b)return;const a=b.dataset.act,d=foodDay||today();
 if(a==='finopen'){fdFin=true;render();setTimeout(()=>{const c=$('#fincard');c&&c.scrollIntoView({block:'start',behavior:'smooth'})},50);return}
 if(a==='finclose'){fdFin=false;render();return}
 if(a==='finskip'){const S=st.settings.daySkip=st.settings.daySkip||{},L=S[d]=S[d]||[],m=b.dataset.m,i=L.indexOf(m);if(i<0)L.push(m);else L.splice(i,1);
  Object.keys(S).sort().slice(0,-60).forEach(x=>delete S[x]);save();render();return}
 if(a==='finusual'){const r=st.food.find(x=>x.id===b.dataset.id);if(!r)return;const U=snap();const e=clone(r);e.id=nid();e.d=d;e.ml=b.dataset.m;delete e.t;addFood(e);e.ml=b.dataset.m;save();render();U(e.n+' added to '+FMEALN[b.dataset.m]);return}
 if(a==='finadd'){pickMeal(b.dataset.m);render();setTimeout(()=>{document.querySelectorAll('[data-act=fmeal]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.k===b.dataset.m));const q=$('#fdq');if(q){q.scrollIntoView({block:'center',behavior:'smooth'});q.focus()}},60);return}
 if(a==='findone'){const D=st.settings.dayDone=st.settings.dayDone||{};D[d]=true;Object.keys(D).sort().slice(0,-120).forEach(x=>delete D[x]);fdFin=false;save();render();scrollTo({top:0,behavior:'smooth'});toast('Day finished. Nice work logging it.');sfx('sfx-goal',.7);return}});
/* Select several foods with their checkboxes, then move them all to another meal (or delete them) at once */
function fselBar(){const C=[...document.querySelectorAll('#view .mchk:checked')];let b=document.getElementById('fselbar');
 if(!C.length||tab!=='food'){if(b)b.hidden=true;return}
 if(!b){b=document.createElement('div');b.id='fselbar';b.setAttribute('role','region');b.setAttribute('aria-label','Selected foods');document.body.appendChild(b)}
 b.hidden=false;b.innerHTML=`<b>${C.length} selected</b><select id="fselto" aria-label="Move selected foods to" data-compact="1"><option value="" hidden>Move to…</option><optgroup label="Another meal">${Object.entries(FMEALN).map(([k,l])=>`<option value="${k}">${esc(l)}</option>`).join('')}</optgroup><optgroup label="Another day">${fselDays().map(([v,l])=>`<option value="${v}">${esc(l)}</option>`).join('')}<option value="day:pick">Other date…</option></optgroup></select><button type="button" class="ghost" data-fsel="del" aria-label="Delete selected foods">Delete</button><button type="button" class="ghost" data-fsel="clear" aria-label="Clear selection">✕</button>`}
const fselIds=()=>[...document.querySelectorAll('#view .mchk:checked')].map(c=>c.value);
V0.addEventListener('change',ev=>{if(ev.target.classList&&ev.target.classList.contains('mchk'))fselBar()});
// the last week, minus the day you're looking at (foods can't go into the future)
function fselDays(){const cur=(typeof foodDay!=='undefined'&&foodDay)||today(),out=[];for(let i=0;i<8;i++){const x=new Date(today()+'T12:00');x.setDate(x.getDate()-i);const d=iso(x);if(d===cur)continue;out.push(['day:'+d,i===0?'Today':i===1?'Yesterday':(x=>x.toLocaleDateString(undefined,{weekday:'short'})+' '+x.getDate())(new Date(d+'T12:00'))])}return out}
function fselToDay(d){const ids=fselIds();if(!ids.length||!/^\d{4}-\d\d-\d\d$/.test(d))return;if(d>today()){toast('Foods can’t be moved to a future day');return}const U=snap();let n=0;st.food.forEach(f=>{if(ids.includes(f.id)&&f.d!==d){f.d=d;n++}});save();render();fselBar();U(`Moved ${n} food${n===1?'':'s'} to ${d===today()?'today':fmtD(d)}`)}
document.addEventListener('change',ev=>{if(ev.target.id!=='fselto'||!ev.target.value)return;const v=ev.target.value;
 if(v==='day:pick'){ev.target.value='';let i=document.getElementById('fseldate');if(!i){i=document.createElement('input');i.type='date';i.id='fseldate';i.setAttribute('aria-label','Move selected foods to this date');i.style.cssText='position:fixed;bottom:0;left:0;width:1px;height:1px;opacity:0';i.addEventListener('change',()=>{fselToDay(i.value);i.value=''});document.body.appendChild(i)}i.max=today();try{i.showPicker()}catch(e){i.focus();i.click()}return}
 if(v.startsWith('day:'))return fselToDay(v.slice(4));
 const to=v,ids=fselIds();if(!ids.length)return;const U=snap();let n=0;st.food.forEach(f=>{if(ids.includes(f.id)){f.ml=to;n++}});save();render();fselBar();U(`Moved ${n} food${n===1?'':'s'} to ${FMEALN[to]}`)});
document.addEventListener('click',ev=>{const b=ev.target.closest('[data-fsel]');if(!b)return;if(b.dataset.fsel==='clear'){document.querySelectorAll('#view .mchk:checked').forEach(c=>c.checked=false);fselBar();return}
 if(b.dataset.fsel==='del'){const ids=fselIds();if(!ids.length)return;const U=snap();st.food=st.food.filter(f=>!ids.includes(f.id));save();render();fselBar();U(`Deleted ${ids.length} food${ids.length===1?'':'s'}`)}});
addEventListener('hashchange',()=>setTimeout(fselBar,50));
