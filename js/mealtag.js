/* Littlespring · Meal tags for the food log: every food you add goes under Breakfast, Lunch, Dinner, Snack, Dessert or Drinks. */
const FMEALS=[['breakfast','🍳','Breakfast'],['lunch','🥪','Lunch'],['dinner','🍽️','Dinner'],['snack','🍎','Snack'],['dessert','🍨','Dessert'],['drink','🥤','Drinks']];
const FMEALN=Object.fromEntries(FMEALS.map(([k,i,l])=>[k,l])),FMEALI=Object.fromEntries(FMEALS.map(([k,i])=>[k,i]));
let fdMealPick=null,fdMealAt=0;
function mealByTime(){const n=new Date(),h=n.getHours()+n.getMinutes()/60;return h<10.5?'breakfast':h<15?'lunch':h<21?'dinner':'snack'}
function curMeal(){return fdMealPick&&Date.now()-fdMealAt<3*36e5?fdMealPick:mealByTime()}
function pickMeal(k){if(FMEALN[k]){fdMealPick=k;fdMealAt=Date.now()}}
function addFood(e){if(!e.ml||!FMEALN[e.ml])e.ml=curMeal();st.food.push(e);return e}
function mealChips(attr){const c=curMeal();return`<div class="lab" style="margin:0 0 4px">Adding to</div><div style="margin-bottom:8px">${FMEALS.map(([k,i,l])=>`<button type="button" class="chip" ${attr}="fmeal" data-k="${k}" aria-pressed="${c===k}">${i} ${l}</button>`).join('')}</div>`}
const SLOTML={b:'breakfast',l:'lunch',d:'dinner',s:'snack'};
function foodGroupsHTML(F){const G=FMEALS.map(([k])=>k).concat(['other']),by={};F.forEach(f=>{const k=FMEALN[f.ml]?f.ml:'other';(by[k]=by[k]||[]).push(f)});
 return G.filter(k=>by[k]).map(k=>{const L=by[k],kc=Math.round(L.reduce((a,f)=>a+(+f.k||0),0)),pr=Math.round(L.reduce((a,f)=>a+(+f.p||0),0));
  return`<div class="ex-top" style="margin:${k===G.find(x=>by[x])?'0':'14px'} 0 4px"><b>${k==='other'?'🗂️ Not sorted':FMEALI[k]+' '+FMEALN[k]}</b><span class="lab">${kc.toLocaleString()} kcal · ${pr} g protein</span></div>
  <table><tbody>${L.map(f=>`<tr><td style="width:34px;padding-right:0"><input type="checkbox" class="mchk" value="${esc(f.id)}" aria-label="Select ${esc(f.n)} for a meal"></td><td>${esc(f.n)}<br><select class="mlsel" data-id="${esc(f.id)}" aria-label="Move ${esc(f.n)} to another meal" style="min-height:32px;padding:2px 6px;font-size:13px;width:auto;margin-top:2px">${(FMEALN[f.ml]?[]:['<option value="" selected>Move to…</option>']).concat(FMEALS.map(([m,i,l])=>`<option value="${m}" ${f.ml===m?'selected':''}>${l}</option>`)).join('')}</select></td><td class="r">${esc(f.k||0)} kcal</td><td class="r">${esc(f.p||0)} g</td><td class="r"><button class="ghost del" data-act="delfood" data-id="${esc(f.id)}" aria-label="Delete ${esc(f.n)}">✕</button></td></tr>`).join('')}</tbody></table>`}).join('')}
V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act=fmeal]');if(!b)return;pickMeal(b.dataset.k);document.querySelectorAll('[data-act=fmeal]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.k===b.dataset.k))});
V0.addEventListener('change',ev=>{const t=ev.target;if(!t.classList.contains('mlsel')||!t.value)return;const f=st.food.find(x=>x.id===t.dataset.id);if(!f)return;const U=snap();f.ml=t.value;save();render();U('Moved to '+FMEALN[t.value])});
