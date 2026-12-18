/* Littlespring · Meals, recipes, nutrition, costs, auto-fill, cook days, receipts. Loaded in order by index.html; all files share one global scope. */
/* ---------- v11: meals, recipes, grocery ---------- */
const UNIT_SING={cups:'cup',cans:'can',cloves:'clove',slices:'slice',heads:'head',stalks:'stalk',lbs:'lb',bunches:'bunch'},UNIT_PL={cup:'cups',can:'cans',clove:'cloves',slice:'slices',head:'heads',stalk:'stalks',bunch:'bunches'};
const UFR={'¼':.25,'½':.5,'¾':.75,'⅓':1/3,'⅔':2/3,'⅛':.125,'⅜':.375,'⅝':.625,'⅞':.875};
function parseQ(t){t=String(t||'').trim().replace(/(\d)\s*-\s*(\d+\/\d+)/,'$1 $2').replace(/(\d),(\d)/,'$1.$2').replace(/[¼½¾⅓⅔⅛⅜⅝⅞]/g,c=>' '+UFR[c]);if(!t)return null;let s=0;for(const p of t.split(/\s+/)){if(p.includes('/')){const [a,b]=p.split('/').map(Number);if(b)s+=a/b}else{const n=parseFloat(p);if(isFinite(n))s+=n}}return s||null}
function parseIng(str){return str.split(';').map(x=>{const [qu,n,sec]=x.split('|');const m=(qu||'').trim().match(/^([\d.\/]+(?:\s+[\d\/]+)?)\s*(.*)$/);
 let u=m?m[2].trim():(qu||'').trim();const base=u.split(' ')[0].toLowerCase();if(UNIT_SING[base])u=u.replace(/^\S+/,UNIT_SING[base]);return{q:m?parseQ(m[1]):null,u,n:(n||'').trim(),sec:sec||'Other'}})}
const xTags=t=>{t=[...(t||[])];if(t.includes('vegan'))['vegetarian','dairy-free'].forEach(x=>{if(!t.includes(x))t.push(x)});return t};
const NUTR=window.THRIVE_NUTR||{},LOWC=25,LOWS=10,DAIRY_RE=/\b(milk|yogurt|cheese|feta|parmesan|cheddar|mozzarella|ricotta|butter|cream|cottage|kefir|whey|queso)\b/i,NOND_RE=/\b(almond|soy|oat|coconut|cashew|rice|peanut|sunflower|cocoa|non-?dairy|vegan)\b/i;
const isDairyIng=n=>DAIRY_RE.test(n)&&!NOND_RE.test(n);
const PRICES=window.THRIVE_PRICES||[];
function priceOf(n){n=String(n).toLowerCase();let b=null;for(const e of PRICES)if(n.includes(e[0])&&(!b||e[0].length>b[0].length))b=e;return b}
function ingCost(i,raw){const e=priceOf(i.n);if(!e)return 0;const adj=raw?1:(((st.settings.priceAdj||{})[e[0]])||1);const [,pr,un,o={}]=e,q=i.q==null?1:i.q,u=String(i.u||'').toLowerCase().split(/[ (]/)[0].replace(/s$/,'');
 const T={lb:{lb:1,oz:1/16,g:1/454,kg:2.2,cup:o.c||.3,tbsp:(o.c||.3)/16,'':o.w||.5,head:o.w||1.5,block:.875,can:.9,bag:.875,slice:.06},
  ea:{'':1,clove:1,head:1,stalk:1,slice:1,squeeze:.25,leave:.1,scoop:1,cup:1/(o.n||1),lb:3,oz:.2,tbsp:1/(16*(o.n||1)),tsp:1/(48*(o.n||1)),bunch:1,wedge:.25},
  can:{can:1,jar:1,bag:1,block:1,cup:1/1.75,tbsp:1/28,oz:1/15,'':1},cup:{cup:1,tbsp:1/16,tsp:1/48,oz:1/8,lb:2,scoop:.33,'':.25},
  tbsp:{tbsp:1,tsp:1/3,cup:16,oz:2,scoop:2,'':1,squeeze:.5},oz:{oz:1,lb:16,slice:1,'':1,cup:4,tbsp:.5,scoop:1}}[un]||{};
 return q*(T[u]??1)*pr*adj}
const pantry=()=>Array.isArray(st.settings.pantry)?st.settings.pantry:[];
function inPantry(n){const P=pantry();if(!P.length)return false;return P.some(t=>{const re=dlRe(t);return re&&re.test(String(n))})}
function recCost(r,skipP){const sig=JSON.stringify(st.settings.priceAdj||{})+'|'+(skipP?pantry().join(','):'');r._cc=r._cc||{};if(r._cc[sig]==null)r._cc[sig]=r.ing.reduce((a,i)=>a+(skipP&&inPantry(i.n)?0:ingCost(i)),0)/(r.serv||1);return r._cc[sig]}
const money=v=>'$'+(v>=100?Math.round(v):v.toFixed(2));
const FRESH=['Produce','Meat & fish','Dairy & eggs','Frozen','Grains & bread'];
const ingKey=i=>FRESH.includes(i.sec)?String(i.n).toLowerCase().replace(/\(.*?\)/g,'').replace(/\b(chopped|shredded|crumbled|grated|sliced|diced|fresh|large|medium|small|ripe|baby|boneless|skinless|plain|nonfat|low-fat|light|whole-wheat|cooked|raw|peeled|precooked|mini)\b/g,'').replace(/[^a-z% ]/g,' ').replace(/\s+/g,' ').trim().replace(/(es|s)$/,''):null;
function nutr(r){['mins','k','p'].forEach(k=>{r[k]=+r[k]||0});r.serv=+r.serv||1;if(!Array.isArray(r.ing))r.ing=[];if(!Array.isArray(r.steps))r.steps=[];r.keys=[...new Set(r.ing.map(ingKey).filter(Boolean))];const N=NUTR[r.id];r.c=N?N[0]:(r.c??null);r.sg=N?N[1]:(r.sg??null);r.dairy=!xTags(r.tags).includes('dairy-free')&&r.ing.some(i=>isDairyIng(i.n));r.f=N&&N[2]!=null?N[2]:r.c!=null?Math.max(1,Math.round((r.k-4*r.p-4*r.c-8)/9)):null;r.fx=!!(N&&N[2]!=null);r.fb=N&&N[3]!=null?N[3]:(r.fb??null);r.na=N&&N[4]!=null?N[4]:(r.na??null);return r}
const RECIPES=[],rxRow=([id,name,meal,tags,serv,mins,k,p,ing,steps])=>nutr({id,name,meal,tags:xTags(tags),serv,mins,k,p,ing:parseIng(ing),steps:steps.split('|')});
RX.forEach(x=>RECIPES.push(rxRow(x)));
/* faster start: the big recipe file (data/recipes2.js) loads right after the app appears, or sooner when something needs it */
let recipesFull=false,recipesP=null;
function loadAllRecipes(){if(recipesP)return recipesP;const had=new Set(RECIPES.map(r=>r.id));
 const add=()=>{(window.THRIVE_RX||[]).forEach(x=>{if(!had.has(x[0])){had.add(x[0]);RECIPES.push(rxRow(x))}});recipesFull=true};
 if(window.THRIVE_RX&&window.THRIVE_RX.some(x=>/^g-/.test(x[0]))){add();return recipesP=Promise.resolve(true)}
 recipesP=new Promise(ok=>{const sc=document.createElement('script');sc.src='data/recipes2.js';sc.onload=()=>{add();ok(true)};sc.onerror=()=>{recipesP=null;ok(false)};document.head.appendChild(sc)});return recipesP}
const allRecipes=()=>[...RECIPES,...st.recipes.map(r=>r.dairy===undefined?nutr(r):r)];
const recipeById=id=>allRecipes().find(r=>r.id===id);
// 15.10: a photo of the finished dish (img/rx, see data/rxpics.js); recipes that only swap the protein share one
const rxPhoto=r=>{const k=r&&!r.custom&&(window.RX_PICS||{})[r.id];return k?'img/rx/'+k+'.webp':null};
function fmtQ(q){if(q==null)return'';const w=Math.floor(q+1e-9),f=q-w;if(f<.06)return String(w||(q>0?Math.round(q*100)/100:0));
 const fr=[[.25,'¼'],[.333,'⅓'],[.5,'½'],[.667,'⅔'],[.75,'¾']];for(const [v,s] of fr)if(Math.abs(f-v)<.06)return (w||'')+s;return String(Math.round(q*10)/10)}
function ingTxt(i,sc){const q=i.q!=null?i.q*sc:null;let u=i.u||'';const b=u.split(' ')[0];if(q!=null&&q>1&&UNIT_PL[b])u=u.replace(/^\S+/,UNIT_PL[b]);let n=i.n;if(q!=null&&q>1&&!u&&!/(s|i|sh|ch|x)$/i.test(n)&&!/[()]/.test(n))n+=/o$/i.test(n)?'es':'s';return [q!=null?fmtQ(q):'',u,n].filter(Boolean).join(' ')}
const SEC_KW=[['Frozen',['frozen']],['Meat & fish',['chicken','turkey','beef','pork','salmon','shrimp','fish','steak','cod','tilapia','ham','bacon','sausage']],
 ['Dairy & eggs',['egg','milk','yogurt','cheese','feta','parmesan','cheddar','butter','cottage','cream','mozzarella']],
 ['Grains & bread',['bread','tortilla','rice','quinoa','oat','pasta','spaghetti','granola','breadcrumb','bagel','bun','noodle','cereal','cracker']],
 ['Produce',['apple','banana','berr','spinach','lettuce','romaine','tomato','onion','garlic','pepper','carrot','celery','cucumber','broccoli','zucchini','squash','potato','lemon','lime','avocado','ginger','cilantro','parsley','kale','mushroom','green bean','grape','orange','pineapple','peach','tofu','pico','fruit','herb','salad','cabbage','corn on']]];
function guessSec(n){{const f=FOODS.find(x=>x[0].toLowerCase()===String(n).toLowerCase().trim());if(f)return f[4]}n=' '+String(n).toLowerCase();if(/\b(canned|can of|jar)\b/.test(n))return 'Pantry';for(const [s,ks] of SEC_KW)if(ks.some(k=>n.includes(k)))return s;return 'Pantry'}
// a typed or shared ingredient line → {q,u,n,sec}. Knows 1 1/4, 1¼, 1-1/4, 1,5, and unit words in every app language (15.9)
const UQ_RE=/^(\d+(?:[.,]\d+)?(?:(?:\s+|\s*-\s*)\d+\/\d+|\s*[¼½¾⅓⅔⅛⅜⅝⅞])?|\d+\/\d+|[¼½¾⅓⅔⅛⅜⅝⅞])(?![\d\/])\s*/;
function parseLine(l){l=String(l).trim();let q=null,u='',rest=l;const m=l.match(UQ_RE);
 if(m){q=parseQ(m[1]);rest=l.slice(m[0].length)}
 const h=typeof ucWord==='function'?ucWord(rest):null;
 if(h&&m){u=h.u;rest=rest.slice(h.len)}
 else if(h){const r2=rest.slice(h.len).replace(/^\.?\s*/,''),m2=r2.match(UQ_RE);if(m2){u=h.u;q=parseQ(m2[1]);rest=r2.slice(m2[0].length)}} // 大さじ1 醤油 (no number: "Can of tomatoes" stays as written)
 rest=rest.replace(/^\.?\s*/,'');if(u)rest=rest.replace(/^(?:of|de|del|da|do|von|の)\s+/i,'').replace(/^d[’']\s*/i,'').replace(/^の/,'');
 const n=rest.trim()||l;return{q,u,n,sec:guessSec(n)}}
let gPanOpen=false,gEdit=null,mealMode='plan',mealWeek=null,mealRecipe=null,mealPick=null,recFilter='All',recQ='',recAll=false,recServ=null,recEdit=null;
const RF=['All','♥ Favorites','Breakfast','Lunch','Dinner','Snack','High protein','Low carb','Low sugar','🍔 Comfort food','500+ kcal','Budget','Under 400 kcal','Vegetarian','Vegan','Gluten-free','Dairy-free','Quick','Meal prep','Mine','👎 Not for me'];
const DIETS=[['','Everything'],['meatlight','Meat-light'],['noredmeat','No red meat'],['pescatarian','Pescatarian'],['ovo-pescatarian','Ovo-pescatarian'],['vegetarian','Vegetarian'],['lacto-vegetarian','Lacto-vegetarian'],['ovo-vegetarian','Ovo-vegetarian'],['vegan','Vegan'],['gluten-free','Gluten-free'],['dairy-free','Dairy-free']];
// 13.3: short plain-words notes for each way of eating (shown under the choice)
const DIETNOTE={meatlight:'Mostly plants, fish and eggs. Meat or chicken a few times a week.',noredmeat:'Chicken, turkey and fish, but no beef, pork or lamb.',pescatarian:'Fish and seafood, eggs and dairy. No meat or chicken.','ovo-pescatarian':'Fish, seafood and eggs. No meat, chicken or dairy.',vegetarian:'Eggs and dairy, no meat or fish.','lacto-vegetarian':'Dairy but no eggs, meat or fish.','ovo-vegetarian':'Eggs but no dairy, meat or fish.',vegan:'Only plants.'};
// what kind of protein (and dairy) a recipe has, worked out from its ingredients; used for ways of eating and skipped proteins
const PROT=[['beef','Beef',/\b(beef|steak|brisket|veal|bison|venison)\b/i],['pork','Pork',/\b(pork|bacon|ham|sausages?|chorizo|prosciutto|pancetta|pepperoni|salami)\b/i],['lamb','Lamb',/\b(lamb|mutton)\b/i],
 ['chicken','Chicken',/\bchicken\b/i],['turkey','Turkey',/\bturkey\b/i],['fish','Fish',/\b(fish|salmon|tuna|cod|tilapia|trout|sardines?|anchov(y|ies)|halibut|mackerel|haddock|pollock|mahi)\b/i],
 ['shellfish','Shellfish',/\b(shrimp|prawns?|crab|lobster|clams?|mussels?|scallops?|oysters?|calamari|squid)\b/i],['egg','Eggs',/\beggs?\b(?!plant)|\begg whites?\b/i],['tofu','Tofu and soy',/\b(tofu|tempeh|edamame)\b/i],
 ['beans','Beans and lentils',/\b(lentils?|chickpeas?|garbanzo|black beans?|kidney beans?|pinto beans?|white beans?|cannellini|navy beans?|refried beans)\b/i]];
const recProt=r=>{if(r._pr)return r._pr;const S=new Set(),txt=(r.ing||[]).map(i=>i.n||'').join(' ; ')+' ; '+(r.name||'');PROT.forEach(([k,,re])=>{if(re.test(txt))S.add(k)});
 const T=xTags(r.tags);if(T.includes('vegetarian'))['beef','pork','lamb','chicken','turkey','fish','shellfish'].forEach(k=>S.delete(k));if(T.includes('vegan'))S.delete('egg');
 try{Object.defineProperty(r,'_pr',{value:S,enumerable:false})}catch(e){}return S};
const isMeat=r=>{const P=recProt(r);return['beef','pork','lamb','chicken','turkey'].some(k=>P.has(k))};
const DIETOK={meatlight:()=>true,noredmeat:r=>{const P=recProt(r);return!['beef','pork','lamb'].some(k=>P.has(k))},pescatarian:r=>!isMeat(r),'ovo-pescatarian':r=>!isMeat(r)&&!r.dairy,
 'lacto-vegetarian':r=>xTags(r.tags).includes('vegetarian')&&!recProt(r).has('egg'),'ovo-vegetarian':r=>xTags(r.tags).includes('vegetarian')&&!r.dairy};
const skipPro=()=>{const N=st.settings.nut;return N&&Array.isArray(N.skip)?N.skip:[]};
const fitsDiet=r=>{const d=st.settings.diet,K=skipPro();if(K.length){const P=recProt(r);if(K.some(k=>P.has(k)))return false}if(!d)return true;return DIETOK[d]?DIETOK[d](r):xTags(r.tags).includes(d)};
const kLo=()=>{const a=+st.settings.kcalLo||0,b=+st.settings.kcalT||0;return a&&(!b||a<b)?a:0};
function kcalNote(k,d){const kt=(+st.settings.kcalT||0)+(st.settings.kcalT?dayBonus(d||today()):0),kl=isTreat(d||today())?0:(kLo()?kLo()+exKcal(d||today()):0);if(!+st.settings.kcalT)return'';k=Math.round(k);
 if(k>kt)return `<span style="color:var(--warn)">${(k-kt).toLocaleString()} over your limit</span>`;
 if(kl&&k<=kl)return `<span style="color:var(--ok)">✓ Within faster-loss target${k<kl?' · '+(kl-k).toLocaleString()+' kcal left':''}</span>`;
 return `<span style="color:var(--ok)">✓ Under your limit</span>${kl?' · '+(k-kl).toLocaleString()+' over faster-loss':''}`}
const FPL=[['none','None'],['less','Less'],['normal','Normal'],['more','More']];
const fprefs=()=>{let F=st.settings.foodPrefs;if(!Array.isArray(F)){F=(Array.isArray(st.settings.dislikes)?st.settings.dislikes:[]).map(n=>({n,l:'less'}));st.settings.foodPrefs=F;delete st.settings.dislikes}return F};
const dislikes=()=>fprefs().filter(f=>f.l==='less'||f.l==='none').map(f=>f.n);
const dlTerm=t=>String(t).toLowerCase().trim().replace(/(ies|y)$/,'').replace(/(oes|ches|shes|xes)$/,m=>m.slice(0,-2)).replace(/s$/,'');
const dlRe=t=>{const k=dlTerm(t);return k?new RegExp('\\b'+k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(s|es|y|ies)?\\b','i'):null};
function foodHits(r){const F=fprefs().filter(f=>f.l!=='normal');if(!F.length)return null;const key=F.map(f=>f.n+':'+f.l).join('|');if(r._fpk===key)return r._fp;const txt=(r.name+' | '+r.ing.map(i=>i.n).join(' | ')).toLowerCase(),H={none:[],less:[],more:[]};F.forEach(f=>{const re=dlRe(f.n);if(re&&re.test(txt))H[f.l].push(f.n)});r._fp=H;r._fpk=key;return H}
foodHits.v=0;
const hasNone=r=>{const H=foodHits(r);return H&&H.none.length?H.none[0]:null},hasDislike=r=>{const H=foodHits(r);return H&&(H.none[0]||H.less[0])||null},hasMore=r=>{const H=foodHits(r);return H&&H.more.length?H.more[0]:null};
const dislikeHTML=()=>`<div class="lab" style="margin-top:10px">Food preferences</div><form id="dlf" class="row" style="flex-wrap:nowrap;margin-top:6px"><input id="dli" placeholder="e.g. mushrooms, salmon, chicken" autocomplete="off" style="flex:1" aria-label="Add a food"><select id="dll" aria-label="How often" style="width:96px">${FPL.map(([k,l])=>`<option value="${k}" ${k==='less'?'selected':''}>${l}</option>`).join('')}</select><button>Add</button></form>
 ${fprefs().map((f,i)=>`<div class="row" style="justify-content:space-between;flex-wrap:nowrap;border-top:1px solid var(--line);padding:6px 0;margin-top:4px"><b style="flex:1;font-weight:600">${esc(f.n)}</b><div class="seg" style="display:flex;gap:2px">${FPL.map(([k,l])=>`<button class="chip" style="padding:0 8px;min-height:34px;margin:0" data-act="fplev" data-i="${i}" data-l="${k}" aria-pressed="${f.l===k}">${l}</button>`).join('')}</div><button class="ghost" data-act="dldel" data-i="${i}" aria-label="Remove ${esc(f.n)}" style="padding:0 6px">✕</button></div>`).join('')}
 <p class="lab" style="margin:4px 0 0">None: never planned. Less: planned less often. More: planned more often. Recipes sort to match.</p>`;

const nopes=()=>Array.isArray(st.settings.nope)?st.settings.nope:[],isNope=r=>!!r&&nopes().includes(r.id);
const favs=()=>Array.isArray(st.settings.favs)?st.settings.favs:[],isFav=r=>!!r&&(r.custom||favs().includes(r.id));
const PREFS=[['lowDairy','Less dairy'],['lowSugar','Low sugar'],['lowCarb','Lower carb']];
const prefOK=r=>{const S=st.settings;return !(S.lowDairy&&r.dairy)&&!(S.lowSugar&&r.sg!=null&&r.sg>LOWS)&&!(S.lowCarb&&r.c!=null&&r.c>LOWC)};
const prefChips=()=>PREFS.map(([k,l])=>`<button class="chip" data-act="mpref" data-k="${k}" aria-pressed="${!!st.settings[k]}">${l}</button>`).join('');
const macroTxt=(r,sv=1)=>[r.c!=null?Math.round(r.c*sv)+' g carbs':'',r.f!=null?Math.round(r.f*sv)+' g fat':''].filter(Boolean).join(' · ');
function dayTotals(d){const Pd=st.mealPlan[d]||{};let k=0,p=0,c=0,f=0;MEALS.forEach(([s])=>{const x=Pd[s],r=x&&recipeById(x.r),m=x&&(x.s||1);if(r){k+=r.k*m;p+=r.p*m;c+=(r.c||0)*m;f+=(r.f||0)*m}});return{k:Math.round(k),p:Math.round(p),c:Math.round(c),f:Math.round(f)}}
const weekDays=ws=>[...Array(7)].map((_,i)=>{const x=new Date(ws+'T12:00');x.setDate(x.getDate()+i);return iso(x)});
function recFiltered(){const q=recQ.trim().toLowerCase();let L=allRecipes();{const ok=r=>fitsDiet(r)&&prefOK(r)&&!hasDislike(r);L=[...L.filter(r=>ok(r)&&isFav(r)),...L.filter(r=>ok(r)&&!isFav(r)&&!isNope(r)&&hasMore(r)),...L.filter(r=>ok(r)&&!isFav(r)&&!isNope(r)&&!hasMore(r)),...L.filter(r=>!ok(r)&&!isNope(r)),...L.filter(isNope)]}
 if(mealPick){if(!recAll)L=L.filter(r=>r.meal===mealPick.s)}
 else{const f=recFilter,mm={Breakfast:'b',Lunch:'l',Dinner:'d',Snack:'s'};
  if(mm[f])L=L.filter(r=>r.meal===mm[f]);else if(f==='High protein')L=L.filter(r=>r.p>=25);else if(f==='Under 400 kcal')L=L.filter(r=>r.k<400);else if(f==='Low carb')L=L.filter(r=>r.c!=null&&r.c<=LOWC);else if(f==='Low sugar')L=L.filter(r=>r.sg!=null&&r.sg<=LOWS);else if(f==='🍔 Comfort food')L=L.filter(r=>xTags(r.tags).includes('treat'));else if(f==='500+ kcal')L=L.filter(r=>r.k>=500);else if(f==='♥ Favorites')L=L.filter(isFav);else if(f==='👎 Not for me')L=L.filter(isNope);else if(f==='Budget')L=L.filter(r=>recCost(r)<=3);else if(f==='Dairy-free')L=L.filter(r=>!r.dairy);else if(['Vegetarian','Vegan','Gluten-free'].includes(f))L=L.filter(r=>xTags(r.tags).includes(f.toLowerCase()));
  else if(f==='Quick')L=L.filter(r=>r.mins<=15);else if(f==='Meal prep')L=L.filter(r=>r.serv>=4);else if(f==='Mine')L=L.filter(r=>r.custom)}
 if(q){const qf=typeof fold==='function'?fold(q):q,tx=r=>{const s=r.name+' '+r.ing.map(i=>i.n).join(' ');return typeof foodAlt==='function'&&FOODL?s+' '+foodAlt(r.name)+' '+r.ing.map(i=>foodAlt(i.n)).join(' '):s};L=L.filter(r=>{const s=tx(r).toLowerCase();return s.includes(q)||s.includes(qf)})};return L}
function recTags(r){const t=[],x=xTags(r.tags);if(x.includes('treat'))t.push('Comfort food');if(r.p>=25)t.push('High protein');if(x.includes('vegan'))t.push('Vegan');else if(x.includes('vegetarian'))t.push('Vegetarian');if(x.includes('gluten-free'))t.push('Gluten-free');if(!r.dairy&&!x.includes('vegan'))t.push('Dairy-free');if(r.c!=null&&r.c<=LOWC)t.push('Low carb');if(r.sg!=null&&r.sg<=LOWS)t.push('Low sugar');if(r.mins<=15)t.push('Quick');if(r.serv>=4)t.push('Meal prep · '+r.serv+' servings');if(r.custom)t.push('Yours');if(isNope(r))t.unshift('👎 Not for me');const dl=hasDislike(r),mo=hasMore(r);if(dl)t.push((hasNone(r)?'⛔ Has ':'Has ')+dl);else if(mo)t.push('★ Has '+mo);return t}
function recListHTML(L,act){return (L.length?L.map(r=>`<button class="rcard hp" data-act="${act}" data-id="${esc(r.id)}">${rxPhoto(r)?`<img class="rxthumb" src="${rxPhoto(r)}" alt="" width="76" height="76" loading="lazy" decoding="async">`:''}<span class="rcb"><span class="lab">${esc(MEALN[r.meal]||'')}</span><b style="display:block;font-size:17px;margin:2px 0">${isFav(r)?'<span style="color:#e0457b">♥</span> ':''}${esc(r.name)}</b><span class="lab">${esc(r.mins)} min · ${esc(r.k)} kcal · ${esc(r.p)} g protein${r.c!=null?' · '+esc(macroTxt(r)):''} · ~${esc(money(recCost(r)))} per serving</span><div style="margin-top:4px">${recTags(r).map(t=>`<span class="pill">${esc(t)}</span>`).join('')}</div></span></button>`).join(''):'<p class="mut">No recipes match.</p>')}
function vMeals(){if(!mealWeek)mealWeek=wkStart(today());
 $('#view').innerHTML=`<div class="wrap"><h1>${mealRecipe?'Recipe':{plan:'Meal plan',cook:'Cook days',recipes:'Recipes',grocery:'Grocery list'}[mealMode]||'Meal plan'}</h1><div id="mealc"></div></div>`;
 if(mealRecipe)return vRecipe();if(mealMode==='recipes'&&recEdit)return vRecForm();({plan:vPlanMeals,cook:vCook,recipes:vRecipes,grocery:vGrocery}[mealMode]||vPlanMeals)()}
function pfNote(){const S=st.settings,m=[];if(pfOn('pro')&&!+S.protT)m.push('set a protein goal');if(pfOn('mac')&&!+S.carbT&&!+S.fatT)m.push('set carb or fat goals');if(pfOn('bud')&&!+S.budget)m.push('add a weekly budget below');if(pfOn('cal')&&!+S.kcalT)m.push('set a calorie goal');return m.length?(document.body.classList.contains('wz')?'Fill in About you to plan around calories and protein, or add goals later in Me.':'To use these, '+m.join(', ')+' (Me → Settings → Goals).'):'The planner balances everything that’s ticked. Tap ↻ Re-plan to apply changes to meals already planned.'}
function planSetSummary(){const FS=fillSet(),kt=st.settings.kcalT,T=typeof t==='function'?t:(x=>x);return [T('Plan for:')+' '+PGOALS.filter(([k])=>pfOn(k)).map(x=>T(x[1]).toLowerCase()).join(', '),MEALS.filter(([s])=>FS.includes(s)).map(x=>T(x[1])).join(', ')||T('No meals'),T(['','Cook every day','Cook every 2 days','Cook every 3 days'][cookEvery()]),kt?T((st.settings.fillTo==='lo'&&kLo()?'fill to '+kLo():'fill to '+kt)+' kcal'):'',PREFS.filter(([k])=>st.settings[k]).map(x=>T(x[1]).toLowerCase()).join(', ')].filter(Boolean).join(' · ')}
function planSetHTML(inMe){const kt=st.settings.kcalT;const body=` <label class="f" style="margin:${inMe?0:10}px 0 0"><span>Plan meals that are</span><select id="mdiet">${DIETS.map(([k,l])=>`<option value="${k}" ${(st.settings.diet||'')===k?'selected':''}>${l}</option>`).join('')}</select></label>${DIETNOTE[st.settings.diet]?`<p class="lab" style="margin:4px 0 0">${DIETNOTE[st.settings.diet]}</p>`:''}
 <div class="lab" style="margin-top:10px">Skip these proteins</div><div class="chips" style="margin-top:4px">${PROT.map(([k,l])=>`<button class="chip" data-act="pskip" data-k="${k}" aria-pressed="${skipPro().includes(k)}">${l}</button>`).join('')}</div>
 <div class="lab" style="margin-top:10px">Plan for</div><div style="margin:6px 0 0">${PPRESETS.map(([k,l,L])=>`<button class="chip" data-act="ppreset" data-k="${k}" aria-pressed="${L.length===planFor().length&&L.every(x=>planFor().includes(x))}">${l}</button>`).join('')}</div>
 <div class="lab" style="margin-top:6px">Or pick any mix</div><div style="margin:6px 0 0">${PGOALS.map(([k,l])=>`<button class="chip" data-act="pgoal" data-k="${k}" aria-pressed="${pfOn(k)}">${pfOn(k)?'✓ ':''}${l}</button>`).join('')}</div>
 <p class="lab" style="margin:6px 0 0">${pfNote()}</p>
 <div class="lab" style="margin-top:10px">Prefer meals that are</div><div style="margin:6px 0 0">${prefChips()}</div>${dislikeHTML()}<div class="lab" style="margin-top:10px">Fill these meals</div><div style="margin:6px 0 0">${MEALS.map(([s,l])=>`<button class="chip" data-act="mfill" data-s="${s}" aria-pressed="${fillSet().includes(s)}">${l}</button>`).join('')}</div>
 ${kt&&kLo()?`<div class="lab" style="margin-top:10px">Fill meals up to</div><div style="margin:6px 0 0"><button class="chip" data-act="mfillto" data-v="max" aria-pressed="${st.settings.fillTo!=='lo'}">Daily limit · ${Number(kt).toLocaleString()}</button><button class="chip" data-act="mfillto" data-v="lo" aria-pressed="${st.settings.fillTo==='lo'}">Faster loss · ${kLo().toLocaleString()}</button></div>`:''}
 <div class="lab" style="margin-top:10px">Cook</div><div style="margin:6px 0 0">${[[1,'Every day'],[2,'Every 2 days'],[3,'Every 3 days (meal prep)']].map(([v,l])=>`<button class="chip" data-act="mcook" data-v="${v}" aria-pressed="${cookEvery()===v}">${l}</button>`).join('')}</div>
 <label class="f" style="margin:10px 0 0"><span>Weekly grocery budget ($)</span><input id="gbud" inputmode="decimal" placeholder="Optional, e.g. 75" value="${esc(st.settings.budget??'')}"></label>`;
 return inMe?body:`<details class="card" id="plset" ${plOpen?'open':''} style="margin-top:10px"><summary style="cursor:pointer;min-height:40px;display:flex;align-items:center;justify-content:space-between;gap:8px"><span style="flex:1;min-width:0"><b>⚙️ Plan settings</b><br><span class="lab">${esc(planSetSummary())}</span></span><span class="lab" style="flex:none;white-space:nowrap">${plOpen?'Close':'Edit'}</span></summary>${body}</details>`}
let plOpen=false;
function vPlanMeals(){if(mealPick)return vPicker();const ws=mealWeek,kt=st.settings.kcalT;
 $('#mealc').innerHTML=`<div class="row" style="justify-content:space-between"><button data-act="mweek" data-d="-7" aria-label="Previous week">‹</button><b>${ws===wkStart(today())?'This week':'Week of '+fmtD(ws)}</b><button data-act="mweek" data-d="7" aria-label="Next week">›</button></div>
 ${planSetHTML()}
 <div class="row" style="margin:4px 0 10px;gap:6px"><button class="pri" data-act="mauto">✨ Fill empty meals</button><button data-act="mreplan" title="Replace meals you haven’t eaten yet, using your goals">↻ Re-plan</button><button data-act="mgroc">🛒 Make grocery list</button><button class="ghost" data-act="mclear">Clear week</button></div>
 ${(()=>{const W=weekStats(ws);return W.cooks?`<div class="card" style="padding:12px 14px"><div class="sumg"><div><span class="lab">Times you cook</span><b>${W.cooks}</b></div><div><span class="lab">Leftover meals</span><b>${W.lo}</b></div><div><span class="lab">Fresh ingredients</span><b>${W.keys}</b></div><div><span class="lab">Groceries${+st.settings.budget?' / budget':''}</span><b style="${+st.settings.budget&&W.cost>+st.settings.budget?'color:var(--warn)':''}">~${money(W.cost)}${+st.settings.budget?' / '+money(+st.settings.budget):''}</b></div></div></div>`:emptyArt('meals','No meals planned this week. Tap ✨ Fill empty meals and the app plans them for you.')})()}
 ${kt?'':`<p class="lab" style="margin:0 0 6px">Set a calorie target with the calculator in Body → Food and each day will show how it compares.</p>`}
 ${(()=>{const C=weekDays(ws).map(d=>{const Pd=st.mealPlan[d]||{},T=dayTotals(d),isT=d===today(),past=d<today();return `<div class="card"${isT?' style="box-shadow:inset 0 0 0 2px var(--acc),var(--shadow)"':''}><div class="ex-top"><h3>${isT?'Today':fmtD(d)}</h3><span class="lab">${T.k?T.k.toLocaleString()+(kt?' / '+(+kt+dayBonus(d)).toLocaleString():'')+' kcal · '+T.p+'p · '+T.c+'c · '+T.f+'f g':''}</span></div>${T.k&&kt?'<div class="lab" style="margin:-2px 0 4px">'+kcalNote(T.k,d)+(isTreat(d)?' · 🍕 treat day':'')+'</div>':''}${protNote(T.p,T.k)}
  ${kt&&T.k?`<div class="bar"><i style="width:${Math.min(100,T.k/kt*100)}%;background:${T.k>kt*1.05?'var(--warn)':'var(--ok)'}"></i></div>`:''}
  ${MEALS.filter(([s])=>fillSet().includes(s)||Pd[s]).map(([s,l])=>{const x=Pd[s],r=x&&recipeById(x.r);return `<div class="mrow"><span class="lab mslot">${l}</span>${r?`<button class="mname" data-act="mopen" data-id="${esc(r.id)}">${esc(r.name)}<br><span class="lab">${x.lo?'🥡 Leftovers · ':''}${Math.round(r.k*(x.s||1))} kcal · ${Math.round(r.p*(x.s||1))} g</span></button><span class="mbtns"><button class="mbtn" data-act="mserv" data-d="${d}" data-s="${s}" aria-label="Servings: ${fmtQ(x.s||1)}. Tap to change">×${fmtQ(x.s||1)}</button><button class="mbtn chkm${x.e?' on':''}" data-act="meat" data-d="${d}" data-s="${s}" aria-pressed="${!!x.e}" aria-label="Mark eaten">✓</button><button class="ghost mbtn" data-act="mswap" data-d="${d}" data-s="${s}" aria-label="Swap ${esc(r.name)} for something else" title="Swap for something else">↻</button><button class="ghost mbtn" data-act="mdel" data-d="${d}" data-s="${s}" aria-label="Remove ${esc(r.name)}">✕</button></span>`:`<button class="ghost madd" data-act="mpick" data-d="${d}" data-s="${s}"${past&&!isT?' style="opacity:.6"':''}>+ Add</button>`}</div>`}).join('')}${(()=>{const X=MEALS.filter(([s])=>!fillSet().includes(s)&&!Pd[s]);return X.length?`<div style="margin-top:6px">${X.map(([s,l])=>`<button class="chip" style="min-height:34px" data-act="mpick" data-d="${d}" data-s="${s}">+ ${l}</button>`).join('')}</div>`:''})()}</div>`});const pi=weekDays(ws).filter(d=>d<today()).length;return pi&&pi<7?`<details class="card" style="padding:4px 16px"><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;justify-content:space-between"><b>Earlier this week</b><span class="lab">${pi} day${pi>1?'s':''} ▾</span></summary>${C.slice(0,pi).join('')}</details>`+C.slice(pi).join(''):C.join('')})()}
 <p class="lab">Tap ✓ when you eat a meal and it’s added to your food log. Tap ×1 to change servings.</p>`}
function protNote(p,k){const pt=+st.settings.protT||0;if(!pt||!k||p>=pt*.9)return '';const gap=Math.round(pt-p);const fix=gap<=15?'2 hard-boiled eggs (+12 g) or a cup of Greek yogurt (+20 g)':gap<=30?'a protein shake (+25 g) or a can of tuna (+25 g)':'a protein shake (+25 g) plus a can of tuna or 4 oz chicken (+25 g)';return `<div class="lab" style="margin:-2px 0 4px;color:var(--warn)">⚠ About ${gap} g short on protein. Add ${fix}.</div>`}
function cookBatches(ws){const D=weekDays(ws),out={};D.forEach((d,di)=>{MEALS.forEach(([s])=>{const x=(st.mealPlan[d]||{})[s],r=x&&recipeById(x.r);if(!r||x.lo)return;let sv=x.s||1;const eat=[d];
  for(let j=di+1;j<D.length;j++){const y=(st.mealPlan[D[j]]||{})[s];if(y&&y.lo&&y.r===x.r){sv+=y.s||1;eat.push(D[j])}else break}(out[d]=out[d]||[]).push({r,s,sv,eat})})});return out}
const FISH=/\b(salmon|shrimp|cod|tilapia|tuna|fish)\b/i;
function storeTip(b){const fish=b.r.ing.some(i=>FISH.test(i.n)),n=b.eat.length;if(n<2)return 'Eat it fresh.';if(fish)return n>2?'Seafood keeps about 2 days in the fridge, so freeze the last portion and thaw it the night before.':'Seafood keeps about 2 days in the fridge, so eat this one first.';return n>3?'Keeps 3 to 4 days in the fridge. Freeze anything past that.':'Keeps 3 to 4 days in airtight containers in the fridge.'}
function vCook(){const ws=mealWeek,B=cookBatches(ws),days=Object.keys(B).sort();
 $('#mealc').innerHTML=`<div class="row" style="justify-content:space-between"><button data-act="mweek" data-d="-7" aria-label="Previous week">‹</button><b>${ws===wkStart(today())?'This week':'Week of '+fmtD(ws)}</b><button data-act="mweek" data-d="7" aria-label="Next week">›</button></div>
 <p class="lab" style="margin:8px 0">Each cook day lists what to make and how much, so one session covers your leftovers too. Change how often you cook in the meal plan’s settings (now: ${['','every day','every 2 days','every 3 days'][cookEvery()]}).</p>
 ${days.length?days.map(d=>{const L=B[d].slice().sort((a,b)=>b.r.mins-a.r.mins),tot=L.reduce((a,b)=>a+b.r.mins,0),meals=L.reduce((a,b)=>a+b.eat.length,0);return `<div class="card"${d===today()?' style="box-shadow:inset 0 0 0 2px var(--acc),var(--shadow)"':''}><div class="ex-top"><h3>${d===today()?'Today':fmtD(d)}</h3><span class="lab">~${tot} min · covers ${meals} meal${meals===1?'':'s'}</span></div>
  ${L.length>1?'<p class="lab" style="margin:2px 0 6px">Start with the longest one, then make the rest while it cooks.</p>':''}
  ${L.map(b=>`<div style="border-top:1px solid var(--line);padding:8px 0"><button class="mname" data-act="mopensv" data-id="${esc(b.r.id)}" data-sv="${b.sv}" style="text-align:left;width:100%"><b>${esc(b.r.name)}</b><br><span class="lab">${esc(MEALN[b.s])} · make ${fmtQ(b.sv)} serving${b.sv===1?'':'s'} · ${b.r.mins} min</span></button>
   <div class="lab" style="margin-top:2px">Eat: ${b.eat.map(x=>x===today()?'today':fmtD(x).split(',')[0]).join(', ')}${b.eat.length>1?' · 🥡 '+esc(storeTip(b)):''}</div></div>`).join('')}</div>`}).join(''):'<p class="mut">No meals planned this week yet. Plan them and each cook day shows what to make and how much.</p><button class="pri" data-act="mauto">✨ Fill empty meals</button>'}`}
function vPicker(){const {d,s}=mealPick;
 $('#mealc').innerHTML=`<div class="ex-top"><h3>${esc(MEALN[s])} · ${d===today()?'today':fmtD(d)}</h3><button class="ghost" data-act="mpickx" aria-label="Cancel">✕</button></div>
 <input id="recq" type="search" placeholder="Search recipes or ingredients" value="${esc(recQ)}" style="margin-top:8px" aria-label="Search recipes">
 <label class="row" style="margin:8px 0;gap:8px"><input type="checkbox" id="recall" ${recAll?'checked':''} style="width:22px;min-height:22px"> Show every meal type</label>
 <div id="reclist">${recListHTML(recFiltered(),'mset')}</div>`}
function vRecipes(){$('#mealc').innerHTML=`${rgHTML()}<div class="row" style="flex-wrap:nowrap"><input id="recq" type="search" placeholder="Search recipes or ingredients" value="${esc(recQ)}" style="flex:1" aria-label="Search recipes"><button data-act="rnew">+ New</button></div>
 <div class="scrollx" style="margin:10px 0 2px">${RF.map(f=>`<button class="chip" data-act="rfil" data-f="${esc(f)}" aria-pressed="${recFilter===f}">${esc(f)}</button>`).join('')}</div>
 ${cookHTML()}<div id="reclist">${recListHTML(recFiltered(),'mopen')}</div><p class="lab">Calories, protein, carbs (net), sugar, fat and cost are estimates per serving. Budget means about $3 or less.</p>`}
function nutFacts(r){const dv=(v,d)=>v==null?'':`<span class="lab" style="margin-left:auto">${Math.round(v/d*100)}%</span>`,row=(l,v,u,d,b,ind)=>v==null?'':`<div style="display:flex;gap:6px;padding:5px 0;border-top:1px solid var(--line,#e8d9cc);${ind?'padding-left:16px':''}"><span>${b?'<b>'+l+'</b>':l}</span><span>${esc(v)}${u}</span>${d?dv(v,d):''}</div>`;
 return`<div style="border:2px solid currentColor;border-radius:12px;padding:10px 12px;margin:4px 0 10px"><div style="display:flex;align-items:baseline;justify-content:space-between"><b style="font-size:20px">Nutrition facts</b><span class="lab">per serving</span></div>
 <div style="display:flex;align-items:baseline;justify-content:space-between;border-top:6px solid currentColor;margin-top:6px;padding-top:4px"><b style="font-size:18px">Calories</b><b style="font-size:26px">${esc(r.k)}</b></div>
 <div class="lab" style="text-align:right;font-size:12px">% Daily Value</div>
 ${row('Total fat',r.f!=null?(r.fx?r.f:'~'+r.f):null,' g',r.f!=null?78:0,1)}${row('Net carbs',r.c,' g',0,1)}${row('Dietary fiber',r.fb,' g',28,0,1)}${row('Total sugars',r.sg,' g',0,0,1)}${row('Protein',r.p,' g',50,1)}${row('Sodium',r.na,' mg',2300,1)}
 <p class="lab" style="margin:6px 0 0;font-size:12px">Estimates from typical ingredients. % Daily Value is based on a 2,000-calorie diet.</p></div>`}
function vRecipe(){const r=recipeById(mealRecipe);if(!r){mealRecipe=null;return render()}const sv=recServ??r.serv,sc=sv/r.serv;
 const next=[...Array(7)].map((_,i)=>{const x=new Date(today()+'T12:00');x.setDate(x.getDate()+i);return iso(x)});
 $('#mealc').innerHTML=`<button class="ghost" data-act="mback" style="padding:0 4px">‹ Back</button>
 <div class="card">${rxPhoto(r)?`<img class="rxhero" src="${rxPhoto(r)}" alt="" width="320" height="320">`:''}<div class="lab">${esc(MEALN[r.meal]||'')}</div><div class="ex-top" style="align-items:flex-start"><h2 style="margin:4px 0 8px">${esc(r.name)}</h2>${r.custom?'':`<div class="row" style="gap:2px;flex-wrap:nowrap"><button class="ghost" data-act="rnope" data-id="${esc(r.id)}" aria-pressed="${isNope(r)}" aria-label="${isNope(r)?'Undo not for me':'Not for me'}" style="font-size:22px;padding:0 6px;${isNope(r)?'':'opacity:.45;filter:grayscale(1)'}">👎</button><button class="ghost" data-act="rfav" data-id="${esc(r.id)}" aria-pressed="${isFav(r)}" aria-label="${isFav(r)?'Remove from favorites':'Add to favorites'}" style="font-size:26px;color:#e0457b;padding:0 6px">${isFav(r)?'♥':'♡'}</button></div>`}</div>
 ${nutFacts(r)}<div class="sumg"><div><span class="lab">Cost</span><b>~${esc(money(recCost(r)))}</b></div><div><span class="lab">Time</span><b>${esc(r.mins)} min</b></div><div><span class="lab">Makes</span><b>${esc(r.serv)} serving${r.serv>1?'s':''}</b></div></div>
 <div style="margin-top:6px">${recTags(r).map(t=>`<span class="pill">${esc(t)}</span>`).join('')}</div>
 <button data-act="rshare" class="rsh-open" style="margin-top:10px"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7"/><path d="M12 3v12"/><path d="M7 8l5-5 5 5"/></svg> Share recipe</button></div>
 <div class="card"><div class="ex-top" style="align-items:center"><h3>Ingredients</h3><div class="stp" style="width:170px"><button data-act="rsv" data-d="-1" aria-label="Fewer servings">−</button><span style="text-align:center;font-weight:600">${fmtQ(sv)} serving${sv===1?'':'s'}</span><button data-act="rsv" data-d="1" aria-label="More servings">+</button></div></div>
  <ul class="ing">${r.ing.map((i,k)=>{const x=esc(ucLine(i,sc));return `<li>${ucCan(i)?`<button class="ingcv" data-act="ingcv" data-i="${k}" title="Change units">${x}</button>`:x}</li>`}).join('')}</ul>${r.ing.some(ucCan)?`${ucModeHTML()}<p class="lab" style="margin:6px 0 0">Tap an amount to see it in other units.</p>`:''}</div>
 <div class="card"><h3>How to make it</h3>${ckSafeHTML(r)}<ol class="steps">${r.steps.map(x=>`<li>${ckChip(r,x)}<span class="stx">${esc(x)}</span></li>`).join('')}</ol></div>
 <div class="card"><h3>Plan it</h3><div class="grid" style="margin-top:8px"><label class="f" style="margin:0"><span>Day</span><select id="rpd">${next.map(d=>`<option value="${d}">${d===today()?'Today':fmtD(d)}</option>`).join('')}</select></label>
 <label class="f" style="margin:0"><span>Meal</span><select id="rps">${MEALS.map(([s,l])=>`<option value="${s}" ${s===r.meal?'selected':''}>${l}</option>`).join('')}</select></label></div>
 <button class="pri wide" data-act="radd" style="margin-top:10px">Add to meal plan</button>
 <div class="row" style="margin-top:8px;gap:6px"><button data-act="rlog">Log 1 serving eaten today</button><button data-act="rgro">🛒 Add ${fmtQ(sv)} serving${sv===1?'':'s'} to grocery list</button></div>
 ${r.custom?'<div class="row" style="margin-top:8px"><button class="ghost" data-act="redit">Edit recipe</button><button class="ghost del" data-act="rdel">Delete recipe</button></div>':''}</div>
 <p class="lab">Nutrition is an estimate. Brands and portions vary.</p>`}
function vRecForm(){const r=recEdit||{};
 $('#mealc').innerHTML=`<button class="ghost" data-act="rcancel" style="padding:0 4px">‹ Cancel</button>
 ${r.id?'':rlinkHTML()}
 <form id="rf" class="card"><h3>${r.id?'Edit recipe':'New recipe'}</h3>
 <label class="f"><span>Name</span><input id="rn" required value="${esc(r.name||'')}"></label>
 <div class="grid"><label class="f" style="margin:0"><span>Meal</span><select id="rm">${MEALS.map(([s,l])=>`<option value="${s}" ${s===(r.meal||'d')?'selected':''}>${l}</option>`).join('')}</select></label><label class="f" style="margin:0"><span>Minutes</span><input id="rt" inputmode="numeric" value="${esc(r.mins??20)}"></label></div>
 <div class="g3" style="margin-top:10px"><label class="f" style="margin:0"><span>Servings</span><input id="rsv" inputmode="numeric" value="${esc(r.serv??2)}"></label><label class="f" style="margin:0"><span>kcal / serving</span><input id="rk" inputmode="numeric" value="${esc(r.k??'')}"></label><label class="f" style="margin:0"><span>Protein g</span><input id="rp" inputmode="numeric" value="${esc(r.p??'')}"></label></div>
 <label class="f"><span>Ingredients, one per line (e.g. “1.5 lb chicken breast”)</span><textarea id="ri" rows="6">${esc((r.ing||[]).map(i=>ingTxt(i,1)).join('\n'))}</textarea></label>
 <label class="f"><span>Steps, one per line</span><textarea id="rs" rows="5">${esc((r.steps||[]).join('\n'))}</textarea></label>
 <label class="row" style="gap:8px;margin:4px 0 10px"><input type="checkbox" id="rv" ${(r.tags||[]).includes('vegetarian')?'checked':''} style="width:22px;min-height:22px"> Vegetarian</label>
 <button class="pri wide">Save recipe</button><p class="lab" style="margin:8px 0 0">Don’t know the calories? Leave them blank, or estimate with a nutrition app.</p></form>`}
const WHOLE=['','head','can','clove','slice','stalk','jar','block','bunch','bag'];
function grocAdd(items,src){let n=0;items.map(it=>it.q!=null&&WHOLE.includes(String(it.u||'').split(/[ (]/)[0].toLowerCase())?{...it,q:Math.max(1,Math.ceil(it.q-1e-6))}:it).forEach(it=>{const gk=n=>n.toLowerCase().trim().replace(/(es|s)$/,''),key=gk(it.n),u=(it.u||'').toLowerCase();
 const ex=st.grocery.find(g=>!g.done&&gk(g.n)===key&&(g.u||'').toLowerCase()===u);
 if(ex){if(ex.q!=null&&it.q!=null)ex.q=Math.round((ex.q+it.q)*100)/100;else if(it.q!=null)ex.q=it.q;if(src&&!String(ex.src||'').includes(src))ex.src=(ex.src?ex.src+',':'')+src}
 else{st.grocery.push({id:nid(),n:it.n,q:it.q,u:it.u||'',sec:SECS.includes(it.sec)?it.sec:guessSec(it.n),done:false,src:src||''});n++}});return n}
/* ---------- receipt scanning ---------- */
let rcpt=null;
const ABBR={CHKN:'chicken',CHK:'chicken',CKN:'chicken',THGH:'thigh',THGHS:'thighs',THI:'thigh',BNLS:'boneless',BNL:'boneless',SKNLS:'skinless',SKLS:'skinless',BRST:'breast',BRS:'breast',GRND:'ground',GRD:'ground',GR:'ground',TKY:'turkey',TRKY:'turkey',TRK:'turkey',BF:'beef',BEF:'beef',PRK:'pork',CHP:'chop',CHPS:'chops',SLMN:'salmon',SAL:'salmon',SHRMP:'shrimp',SHRP:'shrimp',TUN:'tuna',
 EGG:'eggs',EGGS:'eggs',LG:'',XL:'',DZ:'dozen',DOZ:'dozen',BROC:'broccoli',BRCL:'broccoli',CAUL:'cauliflower',CALI:'cauliflower',CLFLWR:'cauliflower',AVO:'avocado',AVOC:'avocado',AVOCADOS:'avocado',BNNA:'banana',BAN:'banana',BANAN:'banana',ONI:'onion',ONIN:'onion',ONN:'onion',TOM:'tomato',TOMS:'tomatoes',CUC:'cucumber',CUKE:'cucumber',ZUCC:'zucchini',ZUC:'zucchini',
 SPIN:'spinach',SPNCH:'spinach',LTC:'lettuce',ROM:'romaine',PEP:'pepper',PEPR:'pepper',PPR:'pepper',BELL:'bell',GRN:'green',RED:'red',YEL:'yellow',GRLC:'garlic',GAR:'garlic',LEM:'lemon',LMN:'lemon',LIM:'lime',
 YOG:'yogurt',YGRT:'yogurt',YGT:'yogurt',GRK:'greek',MLK:'milk',ALM:'almond',ALMD:'almond',CHS:'cheese',CHSE:'cheese',BTR:'butter',
 RCE:'rice',BRN:'brown',QNOA:'quinoa',OAT:'oats',OATS:'oats',BRD:'bread',TORT:'tortillas',TRTLA:'tortillas',FRZ:'frozen',FRZN:'frozen',FZ:'frozen',VEG:'vegetables',VEGS:'vegetables',RICED:'riced',
 OLV:'olive',OIL:'oil',EVOO:'olive oil',BNS:'beans',BLK:'black',CHKPEA:'chickpeas',CNND:'canned',MARIN:'marinara',SCE:'sauce',SAUC:'sauce',PB:'peanut butter',ORG:'',ORGNC:'',KS:'',GV:'',SIG:'',SEL:'',FRSH:'fresh',NAT:'',WHL:'whole',WHT:'wheat',FF:'',PC:'',CT:'',OZ:'',LB:'',EA:'',BAG:'',PK:'',PKG:''};
const RC_SKIP=/\b(SUB ?TOTAL|TOTAL|TAX|CHANGE|CASH|VISA|MASTERCARD|AMEX|DEBIT|CREDIT|BALANCE|SAVINGS|YOU SAVED|COUPON|DISCOUNT|AUTH|CARD|TEND|PAYMENT|REFUND|ITEMS SOLD|POINTS|REWARD|MEMBER|BOTTLE DEP|BAG FEE|APPROVED|ACCOUNT|TERMINAL|STORE|THANK)\b/i;
function rcLines(text){const out=[];let total=null,pend=null;
 String(text).split(/\n/).map(l=>l.replace(/[|_~«»]/g,' ').replace(/\s+/g,' ').trim()).filter(Boolean).forEach(l=>{
  const wt=l.match(/(\d+[.,]\d+)\s*(?:LB|LBS|1B|Ib|lb)\b.*?@\s*\$?\s*(\d+[.,]\d{2})/i);
  const pm=l.match(/(-?\$?\s?\d{1,4}[.,]\d{2})\s*-?\s*[A-Z*]{0,2}\s*$/i);
  if(/\bTOTAL\b/i.test(l)&&!/SUB/i.test(l)&&pm){total=parseFloat(pm[1].replace(/[$\s]/g,'').replace(',','.'));return}
  if(RC_SKIP.test(l))return;
  if(wt&&!/[A-Z]{3,}/i.test(l.replace(/\bLBS?\b|\b1B\b|@|\/\s*LB/gi,''))){const lb=parseFloat(wt[1].replace(',','.'));if(out.length&&out[out.length-1].lb==null)out[out.length-1].lb=lb;else pend=lb;return}
  if(!pm)return;let price=parseFloat(pm[1].replace(/[$\s]/g,'').replace(',','.'));if(!(price>0)||price>200)return;
  let name=l.slice(0,pm.index).replace(/\b\d{4,}\b/g,' ').replace(/[^A-Za-z0-9 %&.\/@-]/g,' ').replace(/\s+/g,' ').trim();
  let lb=null;if(wt){lb=parseFloat(wt[1].replace(',','.'));name=name.replace(/(\d+[.,]\d+)\s*(LBS?|1B)\b.*$/i,'').trim()}else if(pend!=null){lb=pend;pend=null}
  const qm=name.match(/^(\d{1,2})\s*@\s*\$?\d+[.,]\d{2}\s*/)||name.match(/\s(\d{1,2})\s*@\s*\$?\d+[.,]\d{2}$/);let qty=1;if(qm){qty=+qm[1];name=name.replace(qm[0],' ').trim()}
  if(!/[A-Za-z]{2,}/.test(name))return;out.push({t:name,price,lb,qty})});
 return {lines:out,total}}
function rcWords(t){return String(t).toUpperCase().split(/[^A-Z]+/).filter(Boolean).flatMap(w=>{const x=ABBR[w];return x===''?[]:(x||w.toLowerCase()).split(' ')})}
const subseq=(a,b)=>{let i=0;for(const c of b)if(c===a[i])i++;return i===a.length};
function wordHit(tok,w){if(tok.length<3||w.length<3||tok[0]!==w[0])return false;return w.startsWith(tok)||tok.startsWith(w)||subseq(tok,w)&&tok.length>=Math.min(4,w.length-1)}
function rcScore(toks,name){const W=String(name).toLowerCase().replace(/\(.*?\)/g,'').split(/[^a-z]+/).filter(w=>w.length>=3&&!/^(and|with|each|fresh|large|medium|small|plain|low|lean|light|sodium|unsweetened)$/.test(w));if(!W.length)return 0;
 let s=0;W.forEach((w,i)=>{if(toks.some(t=>wordHit(t,w)))s+=i===W.length-1?1.6:1});return s/(W.length+.6)}
function rcMatch(line){const toks=rcWords(line.t);let best=null;st.grocery.forEach(g=>{const sc=rcScore(toks,g.n);if(sc>=.45&&(!best||sc>best.sc))best={sc,id:g.id}});return best?best.id:''}
function rcUnitPrice(line,g){if(line.lb!=null)return ingCost({q:line.lb,u:'lb',n:g.n},1);const u=String(g.u||'').toLowerCase();
 if(!u||/^(ea|each)$/.test(u)){const ct=line.t.match(/(\d+)\s*(CT|PK|PACK|COUNT)\b/i),dz=/\b(DZ|DOZ|DOZEN)\b/i.test(line.t);const q=ct?+ct[1]:dz?12:line.qty>1?line.qty:(g.q>=10?g.q:1);return ingCost({q,u:'',n:g.n},1)}
 return ingCost({q:line.qty>1&&g.q==null?line.qty:g.q,u:g.u,n:g.n},1)}
async function rcRead(file){rcpt={status:'reading',pct:0};render();
 try{if(!window.Tesseract)await new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='vendor/tesseract/tesseract.min.js';sc.onload=ok;sc.onerror=()=>no(new Error('Could not load the reader. Open the app online once, then try again.'));document.head.appendChild(sc)});
  const img=await new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>ok(im);im.onerror=()=>no(new Error('That file isn’t a photo the app can read.'));im.src=u});
  const sc=Math.min(1,2200/Math.max(img.width,img.height)),cv=document.createElement('canvas');cv.width=Math.round(img.width*sc);cv.height=Math.round(img.height*sc);const cx=cv.getContext('2d');cx.filter='grayscale(1) contrast(1.6) brightness(1.05)';cx.drawImage(img,0,0,cv.width,cv.height);
  const base=new URL('vendor/tesseract/',location.href).href;
  const w=await Tesseract.createWorker('eng',1,{workerPath:base+'worker.min.js',corePath:base+'core',langPath:base+'lang',gzip:true,logger:m=>{if(m.status==='recognizing text'&&rcpt&&rcpt.status==='reading'){const p=Math.round(m.progress*100);if(p!==rcpt.pct){rcpt.pct=p;const el=$('#rcpct');if(el)el.textContent=p+'%'}}}});
  await w.setParameters({tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'});
  const {data}=await w.recognize(cv);await w.terminate();
  const R=rcLines(data.text);R.lines.forEach(l=>{l.m=rcMatch(l);l.on=!!l.m});rcpt={status:'review',...R,raw:data.text};render()}
 catch(e){rcpt=null;render();toast(e.message||'Couldn’t read that receipt. Try a flatter, brighter photo.')}}
function rcptHTML(){if(!rcpt)return `<label class="btn" style="cursor:pointer">🧾 Scan a receipt<input type="file" id="rcfile" accept="image/*" hidden></label>`;
 if(rcpt.status==='reading')return `<div class="card" style="width:100%"><b>Reading your receipt… <span id="rcpct">${rcpt.pct}%</span></b><p class="lab" style="margin:4px 0 0">The first scan downloads the text reader (about 7 MB), then it works offline. Everything stays on your phone.</p></div>`;
 const L=rcpt.lines,opts=st.grocery.slice().sort((a,b)=>a.n.localeCompare(b.n)),sum=L.reduce((a,l)=>a+l.price,0);
 return `<div class="card" style="width:100%"><div class="ex-top"><h3>Receipt: ${L.length} item${L.length===1?'':'s'} found</h3><button class="ghost" data-act="rcx" aria-label="Cancel">✕</button></div>
 <p class="lab" style="margin:2px 0 8px">Match each line to your list. Matched prices teach the app what things cost you, and those items get checked off.${rcpt.total?` Receipt total: <b>${money(rcpt.total)}</b>.`:''}</p>
 ${L.length?L.map((l,i)=>`<div style="border-top:1px solid var(--line);padding:6px 0"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:6px"><span style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" class="lab">${esc(l.t)}${l.lb!=null?' · '+l.lb+' lb':''}${l.qty>1?' · ×'+l.qty:''}</span><b>${money(l.price)}</b></div>
  <select data-rc="${i}" aria-label="Match ${esc(l.t)}" style="margin-top:4px"><option value="">Not on my list / skip</option>${opts.map(g=>`<option value="${esc(g.id)}" ${l.m===g.id?'selected':''}>${esc(ingTxt(g,1))}</option>`).join('')}</select></div>`).join(''):'<p class="mut">No prices found. Try a straight, well-lit photo of just the item lines.</p>'}
 <div class="row" style="gap:6px;margin-top:10px"><button class="pri" data-act="rcsave" ${L.some(l=>l.m)?'':'disabled'}>Save ${L.filter(l=>l.m).length} price${L.filter(l=>l.m).length===1?'':'s'}</button><button class="ghost" data-act="rcx">Cancel</button></div>
 <details style="margin-top:6px"><summary class="lab" style="cursor:pointer">Show the text the app read</summary><pre style="white-space:pre-wrap;font-size:12px;margin:6px 0 0">${esc(rcpt.raw||'')}</pre></details></div>`}
function rcSave(){const U=snap(),adj={...(st.settings.priceAdj||{})};let n=0;
 rcpt.lines.forEach(l=>{if(!l.m)return;const g=st.grocery.find(x=>x.id===l.m);if(!g)return;const e=priceOf(g.n),base=rcUnitPrice(l,g);if(e&&base>0){adj[e[0]]=Math.min(10,Math.max(.1,Math.round(l.price/base*100)/100));n++}g.done=true});
 st.settings.priceAdj=adj;const R=st.receipts||(st.receipts=[]);R.push({d:today(),total:rcpt.total||Math.round(rcpt.lines.reduce((a,l)=>a+l.price,0)*100)/100,n:rcpt.lines.length});rcpt=null;save();render();U(n+' price'+(n===1?'':'s')+' learned, items checked off')}
function spendHTML(){const R=st.receipts||[];if(!R.length)return '';const m=today().slice(0,7),M=R.filter(r=>r.d.slice(0,7)===m),t=M.reduce((a,r)=>a+r.total,0);return `<p class="lab" style="margin:0 0 6px">🧾 Groceries this month: <b>${money(t)}</b> from ${M.length} receipt${M.length===1?'':'s'}</p>`}
/* Meal plan: swipe a meal left to remove it, or right to swap it for another recipe */
(function(){let sw=null;const V=document.getElementById('view');if(!V)return;
 V.addEventListener('touchstart',e=>{const r=e.target.closest('.mrow');if(!r||!r.querySelector('.mbtns')||e.touches.length>1||e.target.closest('button,input,select'))return;sw={r,x:e.touches[0].clientX,y:e.touches[0].clientY,dx:0,on:false}},{passive:true});
 V.addEventListener('touchmove',e=>{if(!sw)return;const dx=e.touches[0].clientX-sw.x,dy=e.touches[0].clientY-sw.y;if(!sw.on){if(Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){sw=null;return}if(Math.abs(dx)<14)return;sw.on=true;sw.r.classList.add('mswiping')}
  sw.dx=Math.max(-140,Math.min(140,dx));sw.r.style.transform=`translateX(${sw.dx}px)`;sw.r.dataset.sw=sw.dx<-70?'del':sw.dx>70?'swap':''},{passive:true});
 const end=()=>{if(!sw)return;const {r,dx,on}=sw;sw=null;r.style.transform='';r.classList.remove('mswiping');delete r.dataset.sw;if(!on)return;
  const b=r.querySelector(dx<-70?'[data-act=mdel]':dx>70?'[data-act=mswap]':'_');if(b){try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}b.click()}};
 V.addEventListener('touchend',end);V.addEventListener('touchcancel',()=>{if(sw){sw.r.style.transform='';sw.r.classList.remove('mswiping');delete sw.r.dataset.sw;sw=null}})})();
{const _r=render;render=function(){const x=_r.apply(this,arguments);try{if(!st.settings.mswTip&&document.querySelector('#view .mrow .mbtns')&&'ontouchstart' in window){st.settings.mswTip=1;save();setTimeout(()=>toast('Tip: swipe a meal left to remove it, or right to swap it'),900)}}catch(e){}return x}}
/* faster start: open Eat (or wait a moment after start-up) and the full recipe library loads, then the page refreshes */
{const _r=render;render=function(){const out=_r.apply(this,arguments);if(!recipesFull&&!recipesP&&st.settings.welcomed&&curGroup()==='eat')loadAllRecipes().then(ok=>{if(ok)render()});return out}}
{const busy=()=>{const a=document.activeElement;return a&&a.matches&&a.matches('input,textarea,select,[contenteditable]')};
 const later=()=>loadAllRecipes().then(ok=>{if(!ok||!st.settings.welcomed)return;if(busy())document.addEventListener('focusout',function f(){document.removeEventListener('focusout',f);setTimeout(()=>{if(!busy())render()},0)});else render()});
 const kick=()=>setTimeout(()=>window.requestIdleCallback?requestIdleCallback(later,{timeout:2000}):later(),400);
 document.readyState==='complete'?kick():addEventListener('load',kick)}
