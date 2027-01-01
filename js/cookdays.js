/* Littlespring · Cook days (15.45): which day you cook, how much to make, and how long each dish lasts.
   A "batch" is one dish cooked once: the meal on its cook day plus every later leftovers meal it covers.
   cdBatches() works them out from the meal plan, so changing a serving size or swapping a meal updates everything here. */

const cdDay=(d,long)=>new Date(d+'T12:00').toLocaleDateString(undefined,{weekday:long?'long':'short'});
const cdGap=(a,b)=>Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5);
// translate a sentence and fill its {x} gaps in order (a translation may reorder them with {1}, {2})
const cdT=(s,...v)=>i18nFill(t(s),v);
const cdServ=(one,many,n)=>cdT(n<=1?one:many,fmtQ(n));
const cdIsFish=r=>r.ing.some(i=>FISH.test(i.n));
// days in the fridge before a portion should come from the freezer instead (same limits as storeTip)
const cdFrozen=(b,d)=>cdGap(b.d,d)>=(cdIsFish(b.r)?2:4);

/* every batch of a week: {d: cook day, r, s: meal, sv: servings to make, eat:[days], each:[servings per day], orph} */
function cdBatches(ws){const L=[];MEALS.forEach(([s])=>{let cur=null;weekDays(ws).forEach(d=>{const x=(st.mealPlan[d]||{})[s],r=x&&recipeById(x.r);if(!r)return;const n=x.s||1;
  // a different meal in between doesn't end a batch: later leftovers of the same dish still come from it
  if(x.lo){const b=cur&&cur.r.id===r.id?cur:L.filter(y=>y.s===s&&y.r.id===r.id).pop();if(b){b.sv+=n;b.eat.push(d);b.each.push(n);return}}
  // leftovers with no earlier cook day (it was removed or swapped) have to be cooked on their first day
  cur={d,r,s,sv:n,eat:[d],each:[n],orph:!!x.lo};L.push(cur)})});return L}
function cookBatches(ws){const out={};cdBatches(ws).forEach(b=>{(out[b.d]=out[b.d]||[]).push(b)});return out}
const cdFind=(d,s)=>cdBatches(wkStart(d)).find(b=>b.s===s&&b.eat.includes(d));

function storeTip(b){const span=cdGap(b.d,b.eat[b.eat.length-1]);if(b.eat.length<2)return 'Eat it fresh.';
 if(cdIsFish(b.r))return span>1?'Seafood keeps about 2 days in the fridge, so freeze the last portion and thaw it the night before.':'Seafood keeps about 2 days in the fridge, so eat this one first.';
 return span>3?'Keeps 3 to 4 days in the fridge. Freeze anything past that.':'Keeps 3 to 4 days in airtight containers in the fridge.'}

// a one-day snack isn't a cooking session, so a day with only that doesn't count as a cook day
const cdMain=b=>b.s!=='s'||b.eat.length>1;
const cdLast=b=>b.eat[b.eat.length-1];
const cdData=b=>`data-act="mopensv" data-d="${b.d}" data-s="${b.s}"`;
const cdPic=(r,c)=>rxPhoto(r)?`<img class="${c}" src="${rxPhoto(r)}" alt="" loading="lazy" decoding="async">`:`<span class="${c} ckph" aria-hidden="true">🍳</span>`;
// "Lasts 3 days: Mon to Wed"
const cdSpanTxt=b=>cdT('Lasts {x} days: {x} to {x}',cdGap(b.d,cdLast(b))+1,cdDay(b.d),cdDay(cdLast(b)));
// the days one batch feeds you, as a row of small tiles
const cdTiles=b=>`<div class="cktiles">${b.eat.map((d,i)=>{const fz=i&&cdFrozen(b,d);return `<div class="cktile${i?'':' on'}"><span class="cki" aria-hidden="true">${i?fz?'❄️':'🥡':'🍳'}</span><b>${esc(cdDay(d))}</b><span>${i?fz?'From the freezer':'Leftovers':'Cook and eat'}</span><span class="lab">${esc(cdServ('{x} serving','{x} servings',b.each[i]))}</span></div>`}).join('')}</div>`;

/* the week graphic: a row per meal, a column per day, and a bar from the day you cook a dish to the last day you eat it */
function cdGraph(ws,L){const D=weekDays(ws),cook=new Set(L.filter(cdMain).map(b=>b.d)),any=new Set(L.map(b=>b.d)),T=today();
 const row=([s,l])=>{const B=L.filter(b=>b.s===s);if(!B.length)return'';const bars=[];
  B.forEach(b=>{const at=b.eat.map(d=>D.indexOf(d));let i=0;while(i<at.length){let j=i;while(j+1<at.length&&at[j+1]===at[j]+1)j++;
   const n=j-i+1,first=i===0,lbl=first?cdT('{x}: cook {x}, make {x}, last eaten {x}',t(typeof foodName==='function'?foodName(b.r.name):b.r.name),cdDay(b.d,1),cdServ('{x} serving','{x} servings',b.sv),cdDay(cdLast(b),1)):'';
   bars.push(`<button class="ckbar${first?'':' cont'}" style="grid-column:${at[i]+1}/span ${n}" ${cdData(b)} ${first?`aria-label="${esc(lbl)}"`:'tabindex="-1" aria-hidden="true"'}><span class="cktrack">${at.slice(i,j+1).map((k,q)=>first&&!q?`<span class="ckc on">${cdPic(b.r,'ckthumb')}</span>`:`<span class="ckc">${cdFrozen(b,D[k])?'❄️':'🥡'}</span>`).join('')}</span>${first?`<span class="ckname n${n}">${esc(b.r.name)}</span>`:''}</button>`);i=j+1}});
  return `<div class="ckmeal lab">${l}</div><div class="ckrow">${D.map((d,i)=>`<i class="ckcell${d===T?' now':''}" style="grid-column:${i+1}"></i>`).join('')}${bars.join('')}</div>`};
 return `<div class="card ckgraph"><h3>How long each meal lasts</h3><p class="lab" style="margin:4px 0 10px">Each bar starts the day you cook and ends the last day you eat it. Tap a bar for the recipe, or a day to see what to cook.</p>
 <div class="ckhead">${D.map(d=>{const c=cook.has(d);return `<button class="ckday${d===T?' now':''}${c?' has':''}" ${any.has(d)?`data-act="ckgo" data-d="${d}"`:'disabled'} aria-label="${esc(cdT(c?'{x}: cook day':'{x}: no cooking',cdDay(d,1)))}"><span>${esc(cdDay(d))}</span><b>${new Date(d+'T12:00').getDate()}</b></button>`}).join('')}</div>
 ${MEALS.map(row).join('')}
 <div class="cklegend lab"><span><i class="ckkey on"></i><span>Cook</span></span><span><i class="ckkey"></i><span>🥡</span> <span>Leftovers</span></span>${L.some(b=>b.eat.some(d=>cdFrozen(b,d)))?'<span>❄️ <span>From the freezer</span></span>':''}</div></div>`}

function cdDish(b){return `<div class="ckdish"><button class="ckdh" ${cdData(b)}>${cdPic(b.r,'rxthumb sm')}<span class="ckdt"><span class="lab"><span>${esc(MEALN[b.s])}</span> · <span>${esc(b.r.mins)} min</span></span><b>${esc(b.r.name)}</b></span></button>
 <div class="ckout"><b>${esc(cdServ('Make {x} serving','Make {x} servings',b.sv))}</b><span>${esc(cdSpanTxt(b))}</span></div>
 ${cdTiles(b)}<p class="lab" style="margin:8px 0">${storeTip(b)}</p>
 <button class="wide" ${cdData(b)}>${esc(cdServ('Open the recipe for {x} serving','Open the recipe for {x} servings',b.sv))}</button></div>`}
const cdOne=b=>`<button class="ckone" ${cdData(b)}>${cdPic(b.r,'rxthumb sm')}<span class="ckdt"><span class="lab"><span>${esc(MEALN[b.s])}</span> · <span>${esc(b.r.mins)} min</span></span><b>${esc(b.r.name)}</b><span class="lab">${esc(cdServ('Make {x} serving','Make {x} servings',b.sv))}</span></span><span aria-hidden="true">›</span></button>`;

function cdCard(d,B,days,open){const L=B[d].slice().sort((a,b)=>b.r.mins-a.r.mins),long=L.filter(b=>b.eat.length>1),one=L.filter(b=>b.eat.length<2),mins=L.reduce((a,b)=>a+b.r.mins,0),meals=L.reduce((a,b)=>a+b.eat.length,0),end=L.map(cdLast).sort().pop(),cook=L.some(cdMain),nx=days.slice(days.indexOf(d)+1).find(x=>B[x].some(cdMain));
 return `<details class="card ckcard${d===today()?' now':''}" id="ck-${d}" data-d="${d}" ${open?'open':''}><summary><div class="ex-top"><h3>${d===today()?'Today':esc(cdDay(d,1)+', '+new Date(d+'T12:00').toLocaleDateString(undefined,{month:'short',day:'numeric'}))}</h3><span class="lab">${esc(cdT('About {x} min',mins))}</span></div>
 <p class="ckres">${!cook?`<b>${esc(t('No cooking, just a snack to make'))}</b>`:`${esc(cdT(L.length===1?'Cook {x} dish':'Cook {x} dishes',L.length))} → <b>${esc(cdT(meals===1?'{x} meal ready':'{x} meals ready',meals))}</b>${end>d?`, <span>${esc(cdT('the last one on {x}',cdDay(end,1)))}</span>`:''}`}</p>
 <p class="lab ckshow" style="margin:4px 0 0">${L.map(b=>`<span>${esc(b.r.name)}</span>`).join(' · ')}</p>
 <p class="lab ckmore"><span class="ckshow">Show what to cook</span><span class="ckhide">Hide</span> <span aria-hidden="true">▾</span></p></summary>
 ${nx?`<p class="lab" style="margin:2px 0 0">${esc(cdT('Next cook day: {x}',cdDay(nx,1)))}</p>`:''}
 ${L.length>1?'<p class="lab" style="margin:2px 0 0">Start with the longest one, then make the rest while it cooks.</p>':''}
 ${long.length?`<h4 class="ckh">Cook once, eat for days</h4>${long.map(cdDish).join('')}`:''}
 ${one.length?`<h4 class="ckh">Just for this day</h4>${one.map(cdOne).join('')}`:''}</details>`}
// which cook days are unfolded; until you change it, just the next one is
let cdOpened={};
V0.addEventListener('toggle',e=>{const c=e.target;if(c.classList&&c.classList.contains('ckcard'))cdOpened[c.dataset.d]=c.open},true);

function vCook(){const ws=mealWeek,L=cdBatches(ws),B=cookBatches(ws),days=Object.keys(B).sort(),T=today(),old=ws===wkStart(T)?days.filter(d=>d<T):[],now=days.filter(d=>!old.includes(d));
 const meals=L.reduce((a,b)=>a+b.eat.length,0),lo=meals-L.length;
 $('#mealc').innerHTML=`<div class="row" style="justify-content:space-between"><button data-act="mweek" data-d="-7" aria-label="Previous week">‹</button><b>${ws===wkStart(T)?'This week':'Week of '+fmtD(ws)}</b><button data-act="mweek" data-d="7" aria-label="Next week">›</button></div>
 ${days.length?`<div class="card cksum"><div class="sumg"><div><span class="lab">Cook days</span><b>${days.filter(d=>B[d].some(cdMain)).length}</b></div><div><span class="lab">Dishes to cook</span><b>${L.length}</b></div><div><span class="lab">Meals covered</span><b>${meals}</b></div><div><span class="lab">Leftover meals</span><b>${lo}</b></div></div></div>
 ${cdGraph(ws,L)}
 ${old.length?`<details class="card ckold" ${old.some(d=>cdOpened[d])?'open':''}><summary><b>Earlier this week</b><span class="lab">▾</span></summary>${old.map(d=>cdCard(d,B,days,cdOpened[d])).join('')}</details>`:''}
 ${now.map((d,i)=>cdCard(d,B,days,cdOpened[d]??!i)).join('')}`:'<p class="mut">No meals planned this week yet. Plan them and each cook day shows what to make and how much.</p><button class="pri" data-act="mauto">✨ Fill empty meals</button>'}
 <div class="card"><h3>How often do you want to cook?</h3><div style="margin:8px 0 0">${[[1,'Every day'],[2,'Every 2 days'],[3,'Every 3 days (meal prep)']].map(([v,l])=>`<button class="chip" data-act="mcook" data-v="${v}" aria-pressed="${cookEvery()===v}">${l}</button>`).join('')}</div>
 <p class="lab" style="margin:8px 0">Breakfast, lunch and dinner stretch over the days you pick. Snacks are planned one day at a time. To change meals already planned, tap Re-plan: it swaps the ones you haven’t eaten yet.</p>${days.length?'<button data-act="mreplan">↻ Re-plan</button>':''}</div>`}

/* on the recipe page, when it was opened from a cook day or the meal plan: what this batch is for */
let recCook=null;
function cdRecipeHTML(r){const c=recCook;if(!c||c.id!==r.id)return'';const b=cdFind(c.d,c.s);if(!b||b.r.id!==r.id)return'';
 return rsec('cook',esc(cdServ('Make {x} serving','Make {x} servings',b.sv)),`<p style="margin:4px 0 0">${esc(b.eat.length>1?cdT('Cook it on {x}. It covers {x} meals, the last one on {x}.',cdDay(b.d,1),b.eat.length,cdDay(cdLast(b),1)):cdT('Cook on {x} and eat it the same day.',cdDay(b.d,1)))}</p>
 ${b.eat.length>1?cdTiles(b):''}${b.eat.length>1?`<p class="lab" style="margin:8px 0 0">${storeTip(b)}</p>`:''}
 ${b.sv!==r.serv?`<p class="lab" style="margin:6px 0 0">${esc(cdT('The recipe normally makes {x}. The amounts below are already changed to {x}.',fmtQ(r.serv),fmtQ(b.sv)))}</p>`:''}${b.sv>r.serv?'<p class="lab" style="margin:6px 0 0">It’s a bigger batch, so use a larger pan or cook it in two rounds, and allow a little more time.</p>':''}`,'','card ckbanner')}
/* the small line under a planned meal: "Make 3 servings, lasts to Wed" or "Cooked Mon" */
function cdPlanNote(d,s){const b=cdFind(d,s);if(!b||b.eat.length<2)return'';return `<br><span class="lab ckpn">${esc(d===b.d?cdT('🍳 Make {x} servings, lasts to {x}',fmtQ(b.sv),cdDay(cdLast(b))):cdT('🥡 Leftovers from {x}',cdDay(b.d)))}</span>`}

let cdBackY=0;
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=mopensv],[data-act=ckgo],[data-act=mback],[data-act=mopen]');if(!b)return;const a=b.dataset.act;
 if(a==='mopen'){recCook=null;cdBackY=b.closest('#reclist')?scrollY:0;return}
 if(a==='mback'){recCook=null;const y=cdBackY;cdBackY=0;if(y)setTimeout(()=>scrollTo(0,y),0);return}
 e.stopImmediatePropagation();
 if(a==='ckgo'){const c=document.getElementById('ck-'+b.dataset.d);if(!c)return;const o=c.closest('.ckold');if(o)o.open=true;c.open=true;const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;c.scrollIntoView({behavior:calm?'auto':'smooth',block:'start'});c.querySelector('summary').focus({preventScroll:true});c.classList.remove('flash');void c.offsetWidth;c.classList.add('flash');return}
 const x=cdFind(b.dataset.d,b.dataset.s);if(!x)return;cdBackY=scrollY;recCook={id:x.r.id,d:b.dataset.d,s:b.dataset.s};mealRecipe=x.r.id;recServ=x.sv;render();scrollTo(0,0)},true);
