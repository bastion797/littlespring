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
  <table><tbody>${L.map(f=>`<tr><td style="width:34px;padding-right:0"><input type="checkbox" class="mchk" value="${esc(f.id)}" aria-label="Select ${esc(f.n)} for a meal"></td><td><button type="button" class="ghost" data-act="fedit" data-id="${esc(f.id)}" style="padding:0;min-height:32px;text-align:left;font:inherit;color:inherit;white-space:normal" aria-label="Change amount of ${esc(f.n)}">${esc(tidyEntry(f).nm||f.n)}</button><br><button type="button" class="chip" data-act="fedit" data-id="${esc(f.id)}" style="min-height:30px;padding:0 10px;font-size:13px;margin:2px 4px 2px 0" aria-label="Change amount">${esc(amtLabel(f)||'1 portion')} ✎</button><select class="mlsel" data-id="${esc(f.id)}" aria-label="Move ${esc(f.n)} to another meal" style="min-height:32px;padding:2px 6px;font-size:13px;width:auto;margin-top:2px">${(FMEALN[f.ml]?[]:['<option value="" selected>Move to…</option>']).concat(FMEALS.map(([m,i,l])=>`<option value="${m}" ${f.ml===m?'selected':''}>${l}</option>`)).join('')}</select></td><td class="r">${esc(f.k||0)} kcal</td><td class="r">${esc(f.p||0)} g</td><td class="r"><button class="ghost del" data-act="delfood" data-id="${esc(f.id)}" aria-label="Delete ${esc(f.n)}">✕</button></td></tr>${fEd&&fEd.id===f.id?`<tr><td colspan="5" style="padding:4px 0 10px">${feHTML(f)}</td></tr>`:''}`).join('')}</tbody></table></details>`}).join('')}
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
 return`<div style="background:var(--bg2,#fff6ee);border-radius:12px;padding:8px 10px"><div class="row" style="gap:6px;flex-wrap:nowrap;align-items:center">${amt}${unit}</div>
 <div class="row" style="gap:4px;margin-top:6px;flex-wrap:wrap">${[[.25,'¼'],[.5,'½'],[1,'1'],[1.5,'1½'],[2,'2'],[3,'3']].map(([v,l])=>`<button type="button" class="chip" aria-pressed="${+fEd.a===v}" data-act="feqa" data-v="${v}" style="min-width:44px;min-height:36px;padding:0 10px">${l}</button>`).join('')}</div>
 <div class="row" style="justify-content:space-between;margin-top:6px"><b id="fec">${c.k} kcal · ${c.p} g protein</b><span class="row" style="gap:4px"><button type="button" class="ghost" data-act="fecancel">Cancel</button><button type="button" class="pri" data-act="fesave">Save</button></span></div></div>`}
function feShow(){const e=st.food.find(x=>fEd&&x.id===fEd.id),el=$('#fec');if(e&&el){const c=feCalc(e);el.textContent=c.k+' kcal · '+c.p+' g protein'}document.querySelectorAll('[data-act=feqa]').forEach(y=>y.setAttribute('aria-pressed',+y.dataset.v===+fEd.a))}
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
