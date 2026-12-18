/* Littlespring · What should I eat? (12.73). Food log › "What should I eat?" opens a sheet that picks at random:
   a recipe to cook (from the recipe library and your own recipes), or a dish to order in or pick up (a built-in list,
   nothing is sent anywhere). Filters: cook / order / either, the meal, a mood (comfort, light and fresh, high protein,
   veggie-packed, quick, sweet), diets, and "fits my calories left today". Never labels food as healthy or as a treat.
   Filters are remembered in st.settings.pick; dishes you skip are only skipped until you close the sheet. */
/* takeout dishes: [name, cuisine, meals (b l d s), kcal, protein g, tags]
   tags: c comfort, l light and fresh, p high protein, v veggie-packed, s sweet, vg vegetarian, vn vegan, gf gluten-free, df dairy-free.
   Calories are rough averages for one restaurant portion. */
const PKOUT=[
 ['Chicken burrito bowl','Mexican','ld',650,45,'p,gf'],['Veggie burrito bowl','Mexican','ld',600,20,'v,vg,gf'],['Chicken tacos (3)','Mexican','ld',550,35,'p,df'],
 ['Fish tacos','Mexican','ld',520,28,'l'],['Cheese quesadilla','Mexican','lds',700,28,'c,vg'],['Chicken enchiladas','Mexican','d',750,40,'c,p'],
 ['Pad thai with chicken','Thai','ld',850,38,'c,df'],['Green curry with tofu','Thai','ld',650,20,'v,vg,vn,gf,df'],['Fresh spring rolls','Thai','ls',250,10,'l,v,df'],
 ['Chicken satay with peanut sauce','Thai','lds',450,35,'p,gf,df'],['Pho with beef','Vietnamese','ld',500,32,'l,c,df'],['Banh mi','Vietnamese','l',550,28,'df'],
 ['Chicken teriyaki bowl','Japanese','ld',700,40,'p,df'],['Salmon sushi roll set','Japanese','ld',500,25,'l,df'],['Tonkotsu ramen','Japanese','d',800,35,'c,df'],
 ['Poke bowl','Hawaiian','ld',600,35,'l,p,df'],['Miso soup and edamame','Japanese','ls',250,17,'l,vg,vn,df'],
 ['Chicken tikka masala with rice','Indian','d',850,42,'c,p,gf'],['Chana masala with rice','Indian','ld',600,18,'c,v,vg,vn,gf,df'],['Tandoori chicken','Indian','d',450,50,'p,gf'],
 ['Palak paneer with naan','Indian','d',750,25,'v,vg'],['Kung pao chicken','Chinese','d',750,40,'p,df'],['Vegetable lo mein','Chinese','ld',650,18,'c,vg,df'],
 ['Steamed dumplings','Chinese','lds',450,20,'c,df'],['Beef and broccoli','Chinese','d',600,38,'p,v,df'],['Hot and sour soup','Chinese','ls',200,10,'l,df'],
 ['Bibimbap','Korean','ld',650,28,'v,df'],['Korean fried chicken','Korean','d',900,45,'c,p,df'],
 ['Margherita pizza (2 slices)','Italian','ld',560,24,'c,vg'],['Pepperoni pizza (2 slices)','Italian','ld',640,28,'c'],['Spaghetti and meatballs','Italian','d',900,40,'c,p'],
 ['Chicken caesar salad','American','l',550,40,'l,p'],['Minestrone soup','Italian','l',300,10,'l,v,vg,vn,df'],['Lasagna','Italian','d',850,42,'c,p'],
 ['Chicken shawarma plate','Mediterranean','ld',700,45,'p,df'],['Falafel wrap','Mediterranean','l',600,20,'v,vg,vn,df'],['Greek salad with chicken','Mediterranean','l',450,35,'l,p,gf'],
 ['Lentil soup','Mediterranean','l',350,18,'l,v,vg,vn,gf,df'],['Cheeseburger and fries','American','ld',1100,40,'c'],['Grilled chicken sandwich','American','l',550,40,'p'],
 ['Mac and cheese','American','ld',800,28,'c,vg'],['Chicken noodle soup','American','l',300,20,'c,l,df'],['Turkey club sandwich','American','l',650,38,'p'],
 ['Grain bowl with roasted veggies','American','l',550,18,'l,v,vg,vn,df'],['Cobb salad','American','l',600,40,'p,gf'],['BBQ pulled pork plate','American','d',900,45,'c,p,gf'],
 ['Rotisserie chicken with sides','American','d',650,50,'p,gf,df'],['Arroz con pollo','Latin','d',700,40,'c,p,gf,df'],['Rice, beans and plantains','Latin','ld',650,16,'c,v,vg,vn,gf,df'],
 ['Cuban sandwich','Latin','l',750,40,'c'],['Empanadas (2)','Latin','ls',500,18,'c'],['Arepa with black beans and cheese','Latin','bl',550,20,'c,vg'],
 ['Breakfast burrito','Mexican','b',700,30,'c,p'],['Egg and cheese bagel','American','b',500,22,'c,vg'],['Acai bowl','American','bs',450,8,'l,s,vg,vn,gf,df'],
 ['Pancakes with berries','American','b',650,14,'c,s,vg'],['Avocado toast with egg','American','b',400,16,'l,vg'],['Greek yogurt parfait','American','bs',350,18,'l,s,vg,gf'],
 ['Smoothie','American','bs',350,12,'l,s,vg,gf'],['Frozen yogurt','American','s',300,8,'s,vg,gf'],['Churros','Mexican','s',450,5,'c,s,vg,df'],['Mochi ice cream (3)','Japanese','s',300,4,'s,vg,gf']];
const PKMOOD=[['c','Comfort'],['l','Light and fresh'],['p','High protein'],['v','Veggie-packed'],['q','Quick'],['s','Sweet']];
const PKDIET=[['vg','Vegetarian'],['vn','Vegan'],['gf','Gluten-free'],['df','Dairy-free']];
const PKMEAL=[['b','Breakfast'],['l','Lunch'],['d','Dinner'],['s','Snack']];
const PKCOMFORT=/mac|cheese|chili|soup|stew|lasagna|pizza|pie|curry|casserole|mashed|ramen|burger|meatball|pancake|waffle|risotto|enchilada|chowder|bake|gnocchi|pot roast|noodle|dumpling|grilled cheese|shepherd|alfredo|biscuit|cobbler|brownie|cookie|french toast|quesadilla|nachos|fried rice|lo mein|sloppy|meatloaf|carbonara|bolognese|ziti/i;
let pkOpen=false,pkRes=null,pkSkip=new Set(),pkSpin=0;
function pkCfg(){const S=st.settings;let c=S.pick;if(!c||typeof c!=='object')c=S.pick={};if(!['either','cook','order'].includes(c.src))c.src='either';if(!Array.isArray(c.mood))c.mood=[];if(!Array.isArray(c.diet))c.diet=[];
 if(!c.meal||Date.now()-(c.mealAt||0)>3*36e5){const m=typeof mealByTime==='function'?mealByTime():'dinner';c.meal={breakfast:'b',lunch:'l',dinner:'d'}[m]||'s'}return c}
function pkLeft(){const kt=+st.settings.kcalT||0;if(!kt)return null;const d=today(),eaten=st.food.filter(f=>f.d===d).reduce((a,f)=>a+(+f.k||0),0);return Math.round(kt+(typeof dayBonus==='function'?dayBonus(d)||0:0)-eaten)}
function pkRecipeTags(r){const T=new Set(),tg=r.tags||[];if(tg.includes('vegetarian'))T.add('vg');if(tg.includes('vegan'))T.add('vn');if(tg.includes('gluten-free'))T.add('gf');if(tg.includes('dairy-free'))T.add('df');
 if(tg.includes('treat'))T.add('s');if(PKCOMFORT.test(r.name))T.add('c');const k=+r.k||0,p=+r.p||0;
 if(k&&k<=450&&!T.has('s')&&!T.has('c')&&!/fried|cheese|cream|alfredo|pizza/i.test(r.name))T.add('l');if(p>=30||(k&&p*4/k>=.3))T.add('p');
 const veg=(r.ing||[]).filter(i=>(i.sec||i.s||'')==='Produce').length;if((+r.fb||0)>=7||veg>=4)T.add('v');if((+r.mins||99)<=20)T.add('q');return T}
function pkPool(){const c=pkCfg(),left=c.fit?pkLeft():null,out=[];const mealOK=m=>c.mood.includes('s')&&m.includes('s')?true:c.meal==='s'?m.includes('s'):c.meal==='b'?m.includes('b'):(m.includes('l')||m.includes('d'));
 const ok=(T,k)=>c.mood.every(x=>T.has(x))&&c.diet.every(x=>T.has(x)||(x==='vg'&&T.has('vn')))&&(left==null||!k||k<=Math.max(left,250));
 if(c.src!=='order'){const no=new Set(typeof nopes==='function'?nopes():[]),fv=new Set(typeof favs==='function'?favs():[]);
  allRecipes().forEach(r=>{if(no.has(r.id))return;const m=r.meal||'d';if(!mealOK(m))return;const T=pkRecipeTags(r);if(!ok(T,+r.k))return;out.push({kind:'cook',id:r.id,name:r.name,k:+r.k||0,p:+r.p||0,mins:r.mins,T,w:fv.has(r.id)?3:1})})}
 if(c.src!=='cook'){PKOUT.forEach(([name,cu,m,k,p,tg])=>{if(!mealOK(m))return;const T=new Set(tg.split(','));if(c.mood.includes('q'))T.add('q');if(!ok(T,k))return;out.push({kind:'order',id:'to:'+name,name,cu,k,p,T,w:1})})}
  // the app's own list of common NYC orders (Eating out), with its tip for ordering
  if(c.src!=='cook'&&typeof TAKEOUT!=='undefined')TAKEOUT.forEach(([name,k,p,cb,tip,url,tg,mm,cuis])=>{if(url||cuis){if(!mm||!mealOK(mm))return;const T=new Set(tg||[]);if(T.has('k'))return;if(c.mood.includes('q'))T.add('q');if(!ok(T,k))return;out.push({kind:'order',id:'w:'+name,name,cu:cuis||'Takeout',k,p,T,w:1,tip,url});return}
   const b=/egg|bagel|breakfast|pancake|oat|yogurt|coffee/i.test(name),m=b?'b':'ld';if(!mealOK(m))return;
   const T=new Set();if(PKCOMFORT.test(name)||/halal|fries|burger|pizza|fried|bodega|roll/i.test(name))T.add('c');if(k<=550&&!T.has('c'))T.add('l');if(p>=30)T.add('p');if(/salad|veggie|greens|kale|harvest/i.test(name))T.add('v');if(c.mood.includes('q'))T.add('q');
   if(!ok(T,k))return;out.push({kind:'order',id:'nyc:'+name,name,cu:name.split(' (')[0],k,p,T,w:1,tip})});
  // chain restaurants (loaded with the big food lists): mains only, with the chain name for "Find it nearby"
  if(c.src!=='cook'&&window.THRIVE_FOODS4)window.THRIVE_FOODS4.forEach(r=>{if(r[4]!=='Other'||foodHidden(r[0]))return;const k=r[2];if(k<300||k>1500)return;const m=String(r[0]).match(/^(.*) \(([^()]*)\)$/);if(!m)return;const nm=m[1];
   if(/sauce|dressing|dip\b|syrup|cream cheese|butter|jam|ketchup|mayo|shake|smoothie|latte|coffee|mocha|frappuccino|tea\b|lemonade|soda|juice|drink|cocktail|margarita|beer|wine|cookie|brownie|donut|doughnut|cake|pie\b|sundae|blizzard|mcflurry|ice cream|cone|muffin|kids|\bmeal\b|combo|family|bucket|party|\b(large|xl) fries|refresher|cinnabon|roll\b(?!.*(egg|lobster|california|spicy))/i.test(nm))return;
   const b=/egg|breakfast|biscuit|pancake|waffle|bagel|hash brown|oatmeal|croissant|mcmuffin|burrito.*(egg|breakfast)|french toast/i.test(nm),mm=b?'b':'ld';if(!mealOK(mm))return;
   const T=new Set();if(/fried|crispy|pizza|burger|whopper|mac|pasta|fries|bbq|wings|nachos|quesadilla|burrito|cheesesteak|tenders|nugget|sandwich|sub\b|biscuit|chicken strips|melt/i.test(nm))T.add('c');if(r[3]>=30)T.add('p');
   if(/salad|bowl|veggie|vegetable|greens|kale|harvest|power/i.test(nm))T.add('v');if(k<=600&&/salad|bowl|grilled|wrap|soup|egg white|power/i.test(nm)&&!/fried|crispy/i.test(nm))T.add('l');
   if(!/chicken|beef|steak|pork|bacon|sausage|ham\b|turkey|fish|shrimp|tuna|salmon|burger|whopper|pepperoni|meat|carnitas|barbacoa|chorizo|brisket|wings|nugget|crab|lobster|big mac|quarter pounder|mcrib|filet-o|frosty/i.test(nm))T.add('vg');
   if(c.mood.includes('q'))T.add('q');if(!ok(T,k))return;out.push({kind:'order',id:'ch:'+r[0],name:r[0],cu:m[2],k,p:Math.round(r[3]),T,w:.5,tip:'',chain:m[2]})});
 return out.filter(x=>!pkSkip.has(x.id))}
function pkRoll(){const P=pkPool();if(!P.length){pkRes=null;return}
 // keep cooking and ordering balanced when both are allowed, then favorites count three times
 const c=pkCfg();let L=P;if(c.src==='either'){const kinds=[...new Set(P.map(x=>x.kind))];const kd=kinds[Math.floor(Math.random()*kinds.length)];L=P.filter(x=>x.kind===kd)}
 const tot=L.reduce((a,x)=>a+x.w,0);let r=Math.random()*tot;pkRes=L.find(x=>(r-=x.w)<0)||L[0]}
function pkWhy(x){return PKMOOD.concat(PKDIET).filter(([k])=>x.T.has(k)&&k!=='q').map(([,l])=>`<span class="chip" style="pointer-events:none;margin:2px;font-size:.85em">${l}</span>`).join('')}
function pkHTML(){const c=pkCfg(),left=pkLeft(),x=pkRes,n=pkPool().length;
 const seg=(L,cur,act)=>`<div class="seg" style="margin:6px 0">${L.map(([k,l])=>`<button data-act="${act}" data-v="${k}" aria-pressed="${cur===k}">${l}</button>`).join('')}</div>`;
 const chips=(L,sel,act)=>`<div class="row" style="gap:6px;flex-wrap:wrap;margin:6px 0">${L.map(([k,l])=>`<button class="chip" data-act="${act}" data-v="${k}" aria-pressed="${sel.includes(k)}">${l}</button>`).join('')}</div>`;
 const res=x?`<div class="card pkres" aria-live="polite" style="text-align:center"><div class="lab">${x.kind==='cook'?'🍳 Make this':'🥡 Order in or pick up'}</div>
   ${x.kind==='cook'?(rxPhoto({id:x.id})?`<img class="pkpic" src="${rxPhoto({id:x.id})}" alt="" width="160" height="160">`:''):(fpPhoto(x.name)?`<img class="pkpic" src="${fpPhoto(x.name)}" alt="" width="160" height="160">`:'')}
   <h2 class="pkname" style="margin:6px 0">${esc(typeof foodName==='function'?foodName(x.name):x.name)}</h2>
   <p class="lab" style="margin:0 0 6px">${x.kind==='cook'?(x.mins?`${x.mins} min · `:''):esc(x.cu)+' · '}about ${x.k} kcal · ${x.p} g protein${x.kind==='order'&&!x.chain?' (a rough guess for one restaurant portion)':''}</p>
   <div>${pkWhy(x)}</div>
   <div class="row" style="gap:8px;justify-content:center;flex-wrap:wrap;margin-top:10px">
    ${x.kind==='cook'?`<button class="pri" data-act="pkrecipe" data-id="${esc(x.id)}">Open recipe</button>`:`<button class="pri" data-act="pklog">Add to food log</button>${`<a class="btn" href="https://www.google.com/maps/search/${encodeURIComponent(x.chain?x.chain+' near me':/^(nyc|w):/.test(x.id)?x.cu+' near me':x.cu+' food near me')}" target="_blank" rel="noopener">${x.chain?'Find '+esc(x.chain)+' nearby':/^(nyc|w):/.test(x.id)?'Find it nearby':'Find '+esc(x.cu)+' food nearby'}</a>`}`}
    <button data-act="pkroll">🎲 Another one</button><button class="ghost" data-act="pkskip">Not this</button></div>
   ${x.tip?`<p style="margin:8px 0 0"><b>Tip:</b> ${esc(x.tip)}</p>`:''}
   ${x.kind==='order'&&!x.url?`<p class="lab" style="margin:8px 0 0">“Find nearby” opens your maps app. Littlespring doesn’t send anything.</p>`:''}</div>`
  :`<div class="card" style="text-align:center"><p style="margin:4px 0">${n?'Ready when you are.':'Nothing matches all of these. Try turning a filter off.'}</p></div>`;
 return`<div class="pk-in" style="max-width:640px;margin:0 auto"><div class="row" style="justify-content:space-between;align-items:center"><h2 style="margin:0">What should I eat?</h2><button class="ghost" data-act="pkx" aria-label="Close">✕</button></div>
  ${res}
  <button class="pri wide" data-act="pkroll" style="margin:8px 0 12px">🎲 ${x?'Pick again':'Pick something'}</button>
  <div class="card">${seg([['either','Either'],['cook','Cook'],['order','Order in']],c.src,'pksrc')}
   ${seg(PKMEAL,c.meal,'pkmeal')}
   <div class="lab" style="margin-top:8px">In the mood for</div>${chips(PKMOOD,c.mood,'pkmood')}
   <div class="lab" style="margin-top:8px">Diet</div>${chips(PKDIET,c.diet,'pkdiet')}
   ${left!=null?`<label class="row" style="gap:10px;flex-wrap:nowrap;margin-top:8px"><input type="checkbox" id="pkfit" ${c.fit?'checked':''} style="width:22px;min-height:22px"><span style="flex:1">Fits my calories left today (${Math.max(left,0)} kcal)</span></label>`:''}
   <p class="lab" style="margin:8px 0 0">${n} ${n===1?'idea matches':'ideas match'}.</p></div></div>`}
function pkShow(){let o=document.getElementById('pksheet');if(!pkOpen){if(o)o.remove();return}
 if(!o){o=document.createElement('div');o.id='pksheet';o.setAttribute('role','dialog');o.setAttribute('aria-label','What should I eat?');document.body.appendChild(o)}
 const y=o.scrollTop;o.innerHTML=pkHTML();o.scrollTop=y}
function pkAnimate(){const reduce=matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;const P=pkPool();if(reduce||P.length<3){pkRoll();pkShow();return}
 const id=++pkSpin;let i=0;const tick=()=>{if(id!==pkSpin)return;if(i++<8){pkRes=P[Math.floor(Math.random()*P.length)];pkShow();setTimeout(tick,60+i*12)}else{pkRoll();pkShow()}};tick()}
function pickBtnHTML(){return`<button class="pri wide" data-act="pkopen" id="pkbtn" style="margin:0 0 12px">🎲 What should I eat?</button>`}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(tab==='food'&&!document.getElementById('pkbtn')){const c=document.querySelector('#view #bodyc');if(c)c.insertAdjacentHTML('afterbegin',pickBtnHTML())}}catch(e){}return r}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act^=pk]');if(!b)return;const a=b.dataset.act,c=pkCfg();e.stopPropagation();
 if(a==='pkopen'){pkOpen=true;pkRes=null;pkSkip.clear();try{if(typeof loadAllRecipes==='function')loadAllRecipes().then(()=>{if(pkOpen)pkShow()});if(typeof loadBigFoods==='function')loadBigFoods().then(()=>{if(pkOpen)pkShow()})}catch(x){}history.pushState({pk:1},'');pkShow();return}
 if(a==='pkx'){pkOpen=false;pkSpin++;pkShow();if(history.state&&history.state.pk)history.back();return}
 if(a==='pkroll'){pkAnimate();return}
 if(a==='pkskip'){if(pkRes)pkSkip.add(pkRes.id);pkAnimate();return}
 if(a==='pksrc'){c.src=b.dataset.v;save();pkRes=null;pkShow();return}
 if(a==='pkmeal'){c.meal=b.dataset.v;c.mealAt=Date.now();save();pkRes=null;pkShow();return}
 if(a==='pkmood'||a==='pkdiet'){const L=a==='pkmood'?c.mood:c.diet,v=b.dataset.v,i=L.indexOf(v);i>=0?L.splice(i,1):L.push(v);save();pkRes=null;pkShow();return}
 if(a==='pkrecipe'){const id=b.dataset.id;pkOpen=false;pkShow();if(history.state&&history.state.pk)history.back();setTimeout(()=>{mealRecipe=id;recServ=null;if(tab!=='meals')go('meals');else render();scrollTo(0,0)},60);return}
 if(a==='pklog'){const x=pkRes;if(!x)return;const ml={b:'breakfast',l:'lunch',d:'dinner',s:'snack'}[c.meal];addFood({id:nid(),d:today(),n:x.name,k:x.k,p:x.p,ml});save();toast(`${x.name} added to your food log`);pkOpen=false;pkShow();if(history.state&&history.state.pk)history.back();render();return}},true);
document.addEventListener('change',e=>{if(e.target.id==='pkfit'){pkCfg().fit=e.target.checked;save();pkRes=null;pkShow()}},true);
window.addEventListener('popstate',()=>{if(pkOpen){pkOpen=false;pkSpin++;pkShow()}});
