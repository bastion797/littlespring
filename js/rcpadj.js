/* Littlespring · Change recipe amounts and see the calories (15.61).
   Every ingredient on a recipe shows how many calories it adds (numbers: js/rcpcal.js). "Change amounts" turns the list into an editor:
   set what you really used, leave things out, add more, say how many servings it made. Calories and the rest follow as you type.
   Changes stay on the page until you save them as your own version or go back to the original; logging, the grocery list and sharing
   use the changed amounts. The same editor builds a new recipe (+ New, or "Add up something you cooked" on the food log). */

let rxAdj=null;   // {id, r: the changed recipe, off, k0: calories per serving before, open}
const rxView=()=>{const r=recipeById(mealRecipe);return r&&rxAdj&&rxAdj.id===r.id?rxAdj.r:r};
const rxFresh=r=>{const o={};for(const k in r)if(k[0]!=='_')o[k]=r[k];return o};
const rckAll=()=>st.settings.recKcal==='all';
const rckN=x=>{const v=Math.round(x);return v<1&&x>.2?'<1':v.toLocaleString()};

/* ---- calories next to each ingredient ---- */
// per serving, or for everything being made when "Whole recipe" is on
function rckHTML(r,i,sv){if(ncOn())return'';const n=rcNut(i,r.serv);if(!n)return`<span class="rck-k mut">?</span>`;const one=n.k/r.serv,sum=Math.max(1,rcTot(r).k/r.serv);
 return`<span class="rck-k">${rckN(rckAll()?one*sv:one)} kcal</span><span class="rck-b" aria-hidden="true"><i style="width:${Math.min(100,Math.round(one/sum*100))}%"></i></span>`}
function rckChips(sv){if(ncOn())return'';const a=rckAll(),B=(v,l)=>`<button type="button" class="chip" data-act="rckmode" data-v="${v}" aria-pressed="${a===(v==='all')}">${l}</button>`;
 return`<div class="ucmode" role="group" aria-label="Show calories for" style="margin:0 0 6px"><span class="lab">Calories for</span> ${B('','1 serving')}${B('all','Whole recipe')}</div>`}
function rckTotal(r,sv){if(ncOn())return'';const T=rcTot(r),one=T.k/r.serv,typed=r.custom&&!r.auto&&r.k&&!r.adj&&Math.abs(one-r.k)>Math.max(25,r.k*.1)&&!T.miss.length;
 return`<div class="rck-t"><b>${t('All together')}</b><b>${rckN(rckAll()?one*sv:one)} kcal</b></div>${T.miss.length?`<p class="lab" style="margin:4px 0 0">A ? means the app doesn’t know that food yet. Tap Change amounts to pick it from the food list.</p>`:''}${typed?`<p class="lab" style="margin:4px 0 0">This recipe was saved with different calories than its ingredients add up to.</p><button class="wide" data-act="rckuse" style="margin-top:6px">Use the added-up calories</button>`:''}`}
function rxaDiff(r){const d=rxAdj?r.k-rxAdj.k0:0;return Math.abs(d)<1?'':t(d>0?'{n} kcal more than before':'{n} kcal less than before').replace('{n}',Math.abs(d).toLocaleString())}
function rxaBanner(r){if(!r.adj)return'';const d=rxaDiff(r);
 return`<div class="rxa-ban"><b>You changed this recipe</b><span class="lab" style="display:block">${esc(r.k+' kcal '+t('per serving')+(d?' · '+d:''))}</span><div class="row" style="gap:6px;margin-top:8px"><button class="pri" data-act="rxasave">${r.custom?'Save changes':'Save as my version'}</button><button data-act="rxaundo">Back to the original</button></div></div>`}

/* ---- the editor ---- */
const rxaQ=q=>{if(q==null)return'';const s=fmtQ(q),p=parseQ(s);return p!=null&&Math.abs(p-q)<.02?s:String(Math.round(q*100)/100)};
function rxaStep(i){const u=ucUnit(i.u)||RCSING(String(i.u||'').toLowerCase().split(/[ (]/)[0]),q=+i.q||0;return u==='g'||u==='ml'?(q<50?5:q<300?10:50):u==='oz'?1:u==='lb'||u==='kg'||u==='cup'||u==='l'?.25:u==='tsp'?.25:u==='tbsp'?.5:q>=2?1:.5}
// units this ingredient can be written in, each with grams for one (the one it has now comes first)
function rxaUnits(i){const cur=String(i.u||''),g=rcGrams(i),L=[{u:cur,g}],has=u=>L.some(x=>(ucUnit(x.u)||x.u)===u),add=(u,gg)=>{if(!has(u))L.push({u,g:gg})};
 const row=i.x||rcRow(i.n);if(i.kq!=null)return L;const pc=rcGrams({...i,u:''});if(pc)add('',pc);add('g',1);add('oz',UCW.oz);add('lb',UCW.lb);
 const D=ucDens(i.n);if(D||i.x&&i.x.cup||row&&RCLIQ.test(ucEng(i.n)))['cup','tbsp','tsp'].forEach(u=>add(u,rcGrams({...i,u})));if(D&&D.liq||RCLIQ.test(ucEng(i.n)))add('ml',rcGrams({...i,u:'ml'}));return L}
const rxaUName=u=>u===''?t('whole'):typeof fU==='function'?fU(u):u;
function rxaName(i){const n=typeof foodName==='function'?foodName(i.n):i.n;return n.charAt(0).toUpperCase()+n.slice(1)}
function rxaRow(D,i,k){const r=D.r,n=rcNut(i,r.serv),nm=esc(rxaName(i));
 if(i.out)return`<li class="rxa-r out"><div class="rxa-n"><span><s>${nm}</s></span><button type="button" class="ghost" data-rxa="back" data-i="${k}">Put back</button></div></li>`;
 const kc=ncOn()?'':`<button type="button" class="rxa-k${n?'':' q'}" data-rxa="food" data-i="${k}" aria-label="${esc(t('Change what this counts as'))}">${n?rckN((rckAll()?1:1/r.serv)*n.k)+' kcal':esc(t('Calories?'))}</button>`;
 const U=i.q==null&&i.u?[]:rxaUnits(i);
 return`<li class="rxa-r"><div class="rxa-n"><b>${nm}</b>${kc}</div><div class="rxa-a"><span class="stp rxa-s"><button type="button" data-rxa="dn" data-i="${k}" aria-label="Less">−</button><input inputmode="decimal" data-rxq="${k}" value="${esc(rxaQ(i.q))}" aria-label="${esc(t('Amount')+': '+rxaName(i))}" placeholder="–" autocomplete="off"><button type="button" data-rxa="up" data-i="${k}" aria-label="More">+</button></span>${U.length?`<select data-rxu="${k}" aria-label="${esc(t('Unit'))}">${U.map((x,j)=>`<option value="${j}"${j?'':' selected'}>${esc(rxaUName(x.u))}</option>`).join('')}</select>`:`<span class="lab" style="flex:1">${esc(t(i.u||''))}</span>`}<button type="button" class="ghost" data-rxa="out" data-i="${k}" aria-label="${esc(t('Leave out')+': '+rxaName(i))}">✕</button></div>${i.x&&i.x.n?`<span class="lab">${esc(t('Counted as: {x}').replace('{x}',typeof foodName==='function'?foodName(i.x.n):i.x.n))}</span>`:''}</li>`}
function rxaSum(D){const r=D.r,T=rcTot(r),d=D.form?'':rxaDiff(r);if(!r.ing.some(i=>!i.out))return'';
 return`<div class="rxa-sum" aria-live="polite">${ncOn()?'':`<div><b class="rxa-big">${r.k.toLocaleString()} kcal</b> <span>${t('per serving')}</span></div>`}<div class="lab">${r.p} ${t('g protein')}${r.c!=null?' · '+r.c+' '+t('g carbs')+' · '+r.f+' '+t('g fat'):''}</div>${ncOn()||r.serv===1&&!d?'':`<div class="lab">${esc([r.serv===1?'':t('{n} kcal for the whole recipe').replace('{n}',Math.round(r.k*r.serv).toLocaleString()),d].filter(Boolean).join(' · '))}</div>`}${T.miss.length?`<div class="lab rxa-w">${esc(t(T.miss.length===1?'1 ingredient isn’t counted yet. Tap “Calories?” next to it.':'{n} ingredients aren’t counted yet. Tap “Calories?” next to them.').replace('{n}',T.miss.length))}</div>`:''}</div>`}
function rxaEditor(D){const r=D.r;return`<div class="row" style="justify-content:space-between;flex-wrap:nowrap;margin:4px 0 8px"><span>${t('How many servings did it make?')}</span><span class="stp rxa-s"><button type="button" data-rxa="sdn" aria-label="Fewer servings">−</button><b style="text-align:center">${r.serv}</b><button type="button" data-rxa="sup" aria-label="More servings">+</button></span></div>
 ${r.ing.length?rckChips(r.serv):''}<div class="rxa-sumw">${rxaSum(D)}</div><ul class="ing rxa">${r.ing.map((i,k)=>rxaRow(D,i,k)).join('')}</ul>
 <label class="f" style="margin:8px 0 0"><span>${t('Add ingredients with their amounts')}</span><span class="rxa-add"><textarea id="rxadd" rows="2" placeholder="${esc(t('2 eggs, 1 tbsp olive oil, 200 g spinach'))}" style="flex:1"></textarea><button type="button" class="pri" data-rxa="add">Add</button></span></label>`}
function rxaPanel(r){return`<div id="rxed">${rxaEditor(rxAdj)}</div><p class="lab" style="margin:8px 0">Set what you really used. The steps, grocery list and food log follow your amounts.</p><div class="row" style="gap:6px"><button class="pri" data-act="rxadone">Done</button><button data-act="rxaundo">Back to the original</button></div>`}

/* ---- the draft ---- */
function rxaOpen(){const r=recipeById(mealRecipe);if(!r)return;if(!rxAdj||rxAdj.id!==r.id){const d=clone(rxFresh(r)),sv=recServ??r.serv,sc=sv/r.serv;d.ing.forEach(i=>{if(i.q!=null)i.q=i.q*sc});const ks=r.serv;d.serv=sv;d.adj=true;
  const T=rcTot(r),typed=r.custom&&!r.auto&&r.k>0;const off=typed?{k:(r.k*ks-T.k)*sc,p:(r.p*ks-T.p)*sc,nc:r.c==null}:r.custom?null:{na:r.na!=null?(r.na*ks-T.na)*sc:null};
  if(typed&&r.c!=null)[['c','c'],['sg','sg'],['f','f'],['fb','fb']].forEach(([k])=>{off[k]=((+r[k]||0)*ks-T[k])*sc});
  rxAdj={id:r.id,r:d,off,k0:r.k,open:true}}else if(recServ!=null&&recServ!==rxAdj.r.serv){const sc=recServ/rxAdj.r.serv;rxAdj.r.ing.forEach(i=>{if(i.q!=null)i.q*=sc});rxAdj.r.serv=recServ;if(rxAdj.off)for(const k in rxAdj.off)if(typeof rxAdj.off[k]==='number')rxAdj.off[k]*=sc}
 rxAdj.open=true;recServ=null;render()}
function rxfDraft(){const r=recEdit;if(!Array.isArray(r.ing))r.ing=[];r.serv=+r.serv||1;r.steps=r.steps||[];if(!r._d){r._d={form:true,r:{...rxFresh(r),auto:true,custom:true}};rcApply(r._d.r)}return r._d}
const rxaCur=()=>mealRecipe?rxAdj:recEdit?rxfDraft():null;
function rxaCalc(D){D.r=rxFresh(D.r);if(D.form)rcApply(D.r);else{const auto=D.r.auto;if(!D.r.custom||auto){D.r=nutr(D.r)}rcApply(D.r,D.off)}}
// redraw the editor; while typing an amount only the numbers change, so the keyboard stays
function rxaDraw(light){const D=rxaCur();if(!D)return;rxaCalc(D);const box=$('#rxed');if(!box)return;
 if(light){const s=box.querySelector('.rxa-sumw');if(s)s.innerHTML=rxaSum(D);box.querySelectorAll('.rxa-k').forEach(b=>{const n=rcNut(D.r.ing[+b.dataset.i],D.r.serv);if(n){b.textContent=rckN((rckAll()?1:1/D.r.serv)*n.k)+' kcal';b.classList.remove('q')}});return}
 const ta=$('#rxadd'),v=ta?ta.value:'';box.innerHTML=rxaEditor(D);if(v)$('#rxadd').value=v}
// "2 eggs, 1 tbsp oil and 200 g spinach" → separate lines
// Japanese and Chinese often put the amount last ("卵2個", "菠菜 200 克"): move it to the front
const rxaTail=x=>{const m=/^([^\d０-９]*?[\u3040-\u30ff\u3400-\u9fff][^\d]*?)\s*((?:大さじ|小さじ)?)\s*(\d[\d.\/]*)\s*(個|本|枚|片|个|颗|根|[a-zA-Z]+|克|毫升|汤匙|茶匙|杯|グラム|カップ)?$/.exec(x);if(!m)return x;return m[3]+' '+(m[2]||(/^[個本枚片个颗根]$/.test(m[4]||'')?'':m[4]||''))+' '+m[1].trim()};
const rxaSplit=s=>String(s).split(/\n|;|[、，]|,(?=\s)|\s(?:and|y|e|et|und|plus)\s(?=\d|½|¼|¾|an? )/i).map(x=>x.trim().replace(/^(?:an?|one|un|una|um|uma|une|ein|eine)\s+/i,'1 ')).map(rxaTail).filter(x=>/[\p{L}]/u.test(x)).slice(0,60);
function rxaAdd(text){const D=rxaCur();if(!D)return 0;const L=rxaSplit(text).map(x=>{const i=parseLine(x.slice(0,160).replace(/^(\d[\d.\/]*)\s*[個本枚片个颗根]\s*/,'$1 '));if(i.q==null&&!RCSEAS.test(ucEng(i.n))&&rcRow(i.n)&&rcRow(i.n).pc)i.q=1;return i});D.r.ing.push(...L);L.forEach(i=>{if(!rcNut(i,D.r.serv))rxaAuto(i)});return L.length}

/* ---- foods from the food list ---- */
// a food's numbers per 100 g, what one piece and a cup weigh. Foods with no weight count per portion instead (i.kq).
function rcFromFood(i,f){const{U}=unitsFor(f),G=+f[5]||CURG[f[0]]||(U.find(x=>x.u==='g')?1/U.find(x=>x.u==='g').pm:0);delete i.kq;
 if(!G){delete i.x;i.kq=+f[2]||0;if(i.q==null||ucUnit(i.u)){i.q=1;i.u=''}return}
 const N=nutOf(f)||[],v=[+f[2]||0,+f[3]||0,N[0],N[1],N[2],N[3],N[4]].map(x=>Math.round((+x||0)/G*10000)/100),gu=u=>{const x=U.find(y=>y.u===u);return x?x.pm*G:0},b=parseMeas(f[1]);
 const pc=gu('medium')||gu('large')||gu('piece')||(b.kind==='p'?G/b.n:0)||gu('slice')||G,x={n:f[0],v,pc:Math.round(pc*10)/10,cup:Math.round(gu('cup')*10)/10||0,U:{}};
 const w=RCSING(String(i.u||'').toLowerCase().split(/[ (]/)[0]);if(w&&!ucUnit(i.u)&&gu(w))x.U[w]=gu(w);i.x=x}
function rxaFind(q,n){q=fold(String(q||'').trim().toLowerCase());const ws=q.split(/[\s,]+/).filter(Boolean);if(!ws.length)return[];const qa=typeof aliasQ==='function'?aliasQ(q):null,wa=qa?qa.split(/[\s,]+/).filter(Boolean):null;
 return FOODS.map((f,i)=>({f,i,sc:Math.min(foodScore(f,i,q,ws),qa?foodScore(f,i,qa,wa):99)})).filter(x=>x.sc<99&&!foodHidden(x.f[0])).sort((a,b)=>a.sc-b.sc).slice(0,n)}
// a food the built-in list doesn't know: take the closest one from the full food list, and say which
function rxaAuto(i){loadBigFoods().then(()=>{if(i.x||i.kq!=null||i.out)return;const b=rxaFind(i.n,1)[0];if(!b)return;rcFromFood(i,b.f);if(!i.x){delete i.kq;return}if(i.q==null)i.q=1;rxaDraw()})}
let rxaPick=null;
function rxaFood(k){const D=rxaCur();if(!D||!D.r.ing[k])return;rxaPick={k,q:typeof foodName==='function'?foodName(D.r.ing[k].n):D.r.ing[k].n,us:[]};rxaFoodDraw();loadBigFoods().then(()=>rxaPick&&rxaRes())}
function rxaClose(){rxaPick=null;const o=document.getElementById('rxasheet');if(o)o.hidden=true}
let rxaSeq=0;
function rxaRes(){const e=document.getElementById('rxares');if(!e||!rxaPick)return;const q=rxaPick.q,line=(f,a)=>{const G=+f[5]||CURG[f[0]];return`<button type="button" class="rxa-f" ${a}><b>${esc(typeof foodName==='function'?foodName(f[0]):f[0])}</b><span class="lab">${G?Math.round(f[2]/G*100)+' kcal · 100 g':Math.round(f[2])+' kcal · '+esc(typeof fU==='function'?fU(f[1]):f[1])}</span></button>`};
 rxaPick.L=rxaFind(q,8).map(x=>x.f);e.innerHTML=rxaPick.L.map((f,j)=>line(f,`data-rxp="${j}"`)).join('')||`<p class="lab">${t('Nothing found. Try a shorter name, or type the calories below.')}</p>`;
 const my=++rxaSeq;if(q.length>2)setTimeout(async()=>{if(my!==rxaSeq)return;let R=[];try{R=await usdaSearch(q,6)}catch(x){}if(my!==rxaSeq||!rxaPick||!R.length)return;const n=rxaPick.L.length;R=R.filter(f=>!rxaPick.L.some(y=>y[0]===f[0]));rxaPick.L.push(...R);if(!n)e.innerHTML='';e.insertAdjacentHTML('beforeend',R.map((f,j)=>line(f,`data-rxp="${n+j}"`)).join(''))},350)}
function rxaFoodDraw(){let o=document.getElementById('rxasheet');if(!o){o=document.createElement('div');o.id='rxasheet';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','rxaT');document.body.appendChild(o)}
 const D=rxaCur(),i=D.r.ing[rxaPick.k];
 o.innerHTML=`<div class="box"><div class="ex-top" style="align-items:center"><h3 id="rxaT" style="margin:0">What does this count as?</h3><button type="button" class="ghost" data-rxp="x" aria-label="Close" style="font-size:20px">✕</button></div>
 <p class="uc-src"><b>${esc(ingTxt(i,1))}</b></p><input id="rxaq" type="search" value="${esc(rxaPick.q)}" aria-label="Search the food list" autocomplete="off" style="width:100%"><div id="rxares"></div>
 <form id="rxakf" style="margin-top:12px"><label class="f" style="margin:0"><span>${t('Or type the calories for this amount')}</span><span class="rxa-add"><input id="rxak" inputmode="numeric" style="flex:1"><button class="pri">Save</button></span></label></form>
 ${i.x||i.kq!=null?'<button type="button" class="wide" data-rxp="own" style="margin-top:10px">Use the app’s own numbers</button>':''}</div>`;
 o.hidden=false;rxaRes()}
function rxaPicked(){const k=rxaPick&&rxaPick.k;rxaClose();rxaDraw();const b=document.querySelector(`#rxed .rxa-k[data-i="${k}"]`);if(b)b.focus()}

/* ---- saving ---- */
// drop what was left out. Steps that name their ingredients (js/rxsteps.js) point at the new places; a missing one is remembered by name.
function rxaPack(r){const gone=[...(r.gone||[])],map={},ing=[];r.ing.forEach((i,k)=>{if(i.out){map[k]=900+gone.length;gone.push(i.n)}else{map[k]=ing.length;const{out,...j}=i;if(j.q!=null)j.q=Math.round(j.q*1000)/1000;ing.push(j)}});
 return{ing,gone,steps:(r.steps||[]).map(s=>String(s).replace(/\[(\d+)(n|\*\d+\/\d+)?\]/g,(x,k,m)=>+k>=900?x:'['+(map[k]??k)+(m||'')+']'))}}
function rxaSave(){const D=rxAdj;if(!D)return null;const r=D.r,o=recipeById(D.id),P=rxaPack(r),n=rxFresh(r);delete n.adj;delete n.keys;delete n.dairy;Object.assign(n,P);if(!n.gone.length)delete n.gone;
 const U=snap();if(r.custom){st.recipes=st.recipes.map(x=>x.id===D.id?n:x)}else{n.id='my-'+nid();n.custom=true;n.auto=true;n.from=r.id;n.name=t('{x} (my version)').replace('{x}',typeof foodName==='function'&&t(o.name)===o.name?foodName(o.name):t(o.name));st.recipes.push(n)}
 rxAdj=null;recServ=null;mealRecipe=n.id;save();render();U(t(r.custom?'Recipe saved':'Saved in your recipes'));return n}
// the form's step lines: the words as shown; a line you don't touch keeps its link to the ingredient amounts
const rxfSteps=()=>{const r=recEdit;if(!r||!r.steps)return[];return r._st=r._st||r.steps.map(s=>rxtText(r,s,1))};
const rxfName=()=>t('Home-cooked meal');
function rxfSave(ev,name,old){const D=rxfDraft(),box=$('#rxadd');if(box&&box.value.trim()){rxaAdd(box.value);box.value=''}rxaCalc(D);
 const log=ev.submitter&&ev.submitter.name==='log',P=rxaPack(D.r),shown=rxfSteps(),used=new Set();
 const steps=$('#rs').value.split('\n').map(x=>x.trim()).filter(Boolean).map(x=>{const j=shown.findIndex((s,k)=>!used.has(k)&&s.trim()===x);if(j<0)return x;used.add(j);return P.steps[j]});
 if(!name&&!P.ing.length){toast(t('Add a name or an ingredient first'));return}
 const k=Math.round(num($('#rk').value)||0),p=Math.round(num($('#rp').value)||0),typed=k>0,keep={};if(old)['from','shared','prep'].forEach(x=>{if(old[x]!=null)keep[x]=old[x]});if(P.gone.length)keep.gone=P.gone;
 let r={...keep,id:old?old.id:'my-'+nid(),custom:true,name:(name||rxfName()+' · '+fmtD(today())).slice(0,120),meal:$('#rm').value,mins:Math.max(1,Math.round(num($('#rt').value)||20)),serv:D.r.serv,k,p,
  tags:[...(old&&old.tags||[]).filter(x=>x!=='vegetarian'&&(x!=='vegan'||$('#rv').checked)),...($('#rv').checked?['vegetarian']:[])],ing:P.ing,steps};
 if(!typed){r.auto=true;rcApply(r)}else if(old&&!old.auto)['c','sg','f','fb','na'].forEach(x=>{if(old[x]!=null&&old.k===k)r[x]=old[x]});
 const U=snap();if(old)st.recipes=st.recipes.map(x=>x.id===old.id?r:x);else st.recipes.push(r);
 if(log)addFood({id:nid(),d:foodDay||today(),n:r.name,k:r.k,p:r.p,...recipeNut(r,1),b:{k:r.k,p:r.p,...recipeNut(r,1)},bn:r.name,q:1,rx:r.id});
 rxAdj=null;recEdit=null;recServ=null;mealRecipe=r.id;save();render();scrollTo(0,0);U(log?t('Saved and logged'):old?'Recipe saved':'Recipe added')}

/* ---- taps and typing ---- */
document.addEventListener('click',e=>{const b=e.target.closest('[data-rxa],[data-rxp],[data-act^=rxa],[data-act=rckmode],[data-act=rckuse]');
 if(!b){const o=document.getElementById('rxasheet');if(o&&!o.hidden&&e.target===o)rxaClose();return}
 e.preventDefault();e.stopImmediatePropagation();const a=b.dataset.act;
 if(a){if(a==='rckmode'){if(b.dataset.v)st.settings.recKcal='all';else delete st.settings.recKcal;save();if($('#rxed'))rxaDraw();else render();return}
  if(a==='rckuse'){const r=recipeById(mealRecipe);if(!r)return;const U=snap(),n=rcApply({...rxFresh(r),auto:true});st.recipes=st.recipes.map(x=>x.id===r.id?n:x);save();render();U(t('Recipe saved'));return}
  if(a==='rxaopen')rxaOpen();if(a==='rxasave')rxaSave();
  if(a==='rxaundo'){rxAdj=null;recServ=null;render()}
  if(a==='rxadone'){const ta=$('#rxadd');if(ta&&ta.value.trim())rxaAdd(ta.value);rxaCalc(rxAdj);rxAdj.open=false;const o=recipeById(rxAdj.id);if(JSON.stringify([rxAdj.r.ing,rxAdj.r.serv])===JSON.stringify([o.ing,o.serv]))rxAdj=null;render()}
  if(a==='rxacook'){mealMode='recipes';mealRecipe=null;mealPick=null;recEdit={meal:{breakfast:'b',lunch:'l',dinner:'d',snack:'s'}[typeof curMeal==='function'?curMeal():'']||'d'};go('meals');scrollTo(0,0)}
  return}
 const p=b.dataset.rxp;if(p!=null){if(p==='x'){rxaClose();return}const D=rxaCur(),i=D&&rxaPick&&D.r.ing[rxaPick.k];if(!i)return;if(p==='own'){delete i.x;delete i.kq}else{const f=rxaPick.L[+p];if(!f)return;rcFromFood(i,f);if(i.q==null)i.q=1}rxaPicked();return}
 const D=rxaCur();if(!D)return;const k=+b.dataset.i,i=D.r.ing[k],c=b.dataset.rxa;
 if(c==='food'){rxaFood(k);return}
 if(c==='add'){const ta=$('#rxadd');if(!ta.value.trim()){ta.focus();return}rxaAdd(ta.value);ta.value='';rxaDraw();$('#rxadd').focus({preventScroll:true});return}
 if(c==='sup'||c==='sdn')D.r.serv=Math.max(1,Math.min(24,Math.round(D.r.serv)+(c==='sup'?1:-1)));
 if(c==='out'){if(D.form&&!recEdit.id||k>=(D.form?recEdit.ing:(recipeById(mealRecipe)||{ing:[]}).ing).length)D.r.ing.splice(k,1);else i.out=1}
 if(c==='back')delete i.out;
 if(c==='up'||c==='dn'){const s=rxaStep(c==='dn'?{...i,q:(+i.q||0)-.001}:i),q=+i.q||0;i.q=c==='up'?Math.floor(q/s+1e-6)*s+s:Math.max(0,Math.ceil(q/s-1e-6)*s-s)}
 rxaDraw();const f=document.querySelector(`#rxed [data-rxa="${c}"]${b.dataset.i!=null?`[data-i="${k}"]`:''}`);if(f)f.focus({preventScroll:true})},true);
document.addEventListener('input',e=>{const el=e.target;if(el.dataset&&el.dataset.rxq!=null){const D=rxaCur(),i=D&&D.r.ing[+el.dataset.rxq];if(!i)return;const v=el.value.trim(),q=parseQ(v);i.q=v===''?null:q==null?0:Math.min(99999,Math.max(0,q));rxaDraw(true)}
 if(el.id==='rxaq'&&rxaPick){rxaPick.q=el.value;rxaRes()}});
document.addEventListener('change',e=>{const el=e.target;if(!el.dataset||el.dataset.rxu==null)return;const D=rxaCur(),i=D&&D.r.ing[+el.dataset.rxu];if(!i)return;const U=rxaUnits(i),a=U[0],b=U[+el.value];if(!b)return;
 if(i.q!=null)i.q=a.g&&b.g?(b.u==='g'||b.u==='ml'?Math.round(i.q*a.g/b.g):Math.round(i.q*a.g/b.g*100)/100):b.u==='g'||b.u==='ml'?100:1;i.u=b.u;rxaDraw()});
document.addEventListener('keydown',e=>{if(e.target.id==='rxadd'&&e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();const b=document.querySelector('#rxed [data-rxa=add]');if(b)b.click()}
 else if(e.target.dataset&&e.target.dataset.rxq!=null&&e.key==='Enter'){e.preventDefault();e.target.blur()}});
document.addEventListener('submit',e=>{if(e.target.id!=='rxakf')return;e.preventDefault();e.stopImmediatePropagation();const D=rxaCur(),i=D&&rxaPick&&D.r.ing[rxaPick.k],v=num($('#rxak').value);if(!i||!(v>=0)||$('#rxak').value.trim()==='')return;delete i.x;if(!(i.q>0))i.q=1;i.kq=v/i.q;rxaPicked()},true);
addEventListener('DOMContentLoaded',()=>{const _b=backInside;backInside=function(){const o=document.getElementById('rxasheet');if(o&&!o.hidden){rxaClose();return true}return _b()}});
