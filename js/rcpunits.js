/* Littlespring · Change recipe amounts to other units (15.9).
   Tap an ingredient amount on a recipe to see it in grams, ounces, pounds, cups, spoons and ml.
   "Show amounts" on the recipe switches the whole list to metric (grams, ml) or US (ounces, cups) and is remembered.
   Weight ↔ weight and volume ↔ volume are exact. Weight ↔ cups uses a typical weight for a cup of that food (UCD below),
   so those are always shown as "about", and foods the app doesn't know a cup weight for only convert within their kind.
   Units are stored in English ("cup", "lb"); the app's language only changes how they are shown. */

const UCW={g:1,kg:1000,oz:28.3495,lb:453.592};                               // grams in one
const UCV={ml:1,l:1000,tsp:4.92892,tbsp:14.7868,'fl oz':29.5735,cup:236.588,pint:473.176,quart:946.353}; // ml in one (US cups and spoons)
const UCKIND=u=>UCW[u]?'w':UCV[u]?'v':null;

/* Unit words people type, in every app language → the English unit the app stores. Longest first when matching. */
const UCWORDS=(()=>{const W={
 cup:'cup cups c taza tazas xícara xícaras xicara xicaras tasse tasses tassen 杯 カップ',
 tbsp:'tbsp tbs tbsp. tablespoon tablespoons cda cdas cucharada cucharadas c. sopa colher de sopa colheres de sopa c. à s. c. à soupe cuillère à soupe cuillères à soupe cs el esslöffel essloffel 汤匙 大匙 大さじ',
 tsp:'tsp tsp. teaspoon teaspoons cdta cdtas cucharadita cucharaditas c. chá colher de chá colheres de chá c. à c. c. à café cuillère à café cuillères à café cc tl teelöffel teeloffel 茶匙 小匙 小さじ',
 oz:'oz oz. ounce ounces onza onzas onça onças once onces unze unzen 盎司 オンス',
 lb:'lb lbs lb. pound pounds libra libras livre livres pfund 磅 ポンド',
 g:'g gr gram grams gramo gramos grama gramas gramme grammes gramm 克 グラム',
 kg:'kg kilo kilos kilogram kilograms kilogramo kilogramos quilo quilos quilograma quilogramas kilogramme kilogrammes kilogramm 千克 公斤 キロ キログラム',
 ml:'ml mL milliliter milliliters millilitre millilitres mililitro mililitros millilitre milliliter 毫升 ミリリットル',
 l:'l liter liters litre litres litro litros 升 リットル',
 'fl oz':'fl oz fl. oz. fluid ounce fluid ounces',
 pint:'pint pints pt',quart:'quart quarts qt',
 can:'can cans lata latas canette canettes boîte boîtes dose dosen 罐 缶',clove:'clove cloves diente dientes dente dentes gousse gousses zehe zehen 瓣',
 slice:'slice slices rebanada rebanadas fatia fatias tranche tranches scheibe scheiben',head:'head heads',stalk:'stalk stalks',bunch:'bunch bunches manojo maço botte bund 束',
 pinch:'pinch pizca pitada pincée prise 撮 つまみ',handful:'handful puñado punhado poignée handvoll 把 つかみ',scoop:'scoop scoops'};
 const L=[];for(const[u,s]of Object.entries(W)){const multi=s.match(/(?:c\. (?:sopa|chá|à s\.|à soupe|à c\.|à café)|colher(?:es)? de (?:sopa|chá)|cuillères? à (?:soupe|café)|fl\.? oz\.?|fluid ounces?)/g)||[];
  multi.forEach(m=>L.push([m.toLowerCase(),u]));let rest=s;multi.forEach(m=>{rest=rest.replace(m,' ')});rest.split(/\s+/).filter(Boolean).forEach(w=>L.push([w.toLowerCase(),u]))}
 return L.sort((a,b)=>b[0].length-a[0].length)})();
// the unit word at the start of s, if any: {u, len}
function ucWord(s){const low=String(s).toLowerCase();for(const[w,u]of UCWORDS){if(!low.startsWith(w))continue;const nx=low.charAt(w.length);
  if(/[a-zà-ÿ]/i.test(w.slice(-1))&&nx&&/[\p{L}\d]/u.test(nx))continue;return{u,len:w.length}}return null}
// the stored unit ("cup", "oz", "lb (raw)") → a unit this file can convert, or null
function ucUnit(u){u=String(u||'').trim().toLowerCase();if(!u)return null;const h=ucWord(u);if(!h)return null;const r=u.slice(h.len).trim();return UCKIND(h.u)&&(!r||/^[(,]/.test(r))?h.u:null}

/* Typical weight of one US cup of a food, in grams, and whether it pours (then "oz" means fluid ounces and ml makes sense).
   First match wins, so the specific names come first. Sources: USDA FoodData Central portions and common baking charts. */
const UCD=[
 [/jerky|pizza dough|french fries|\bfries\b/,0],[/extract|^vanilla$/,208,1],[/honey mustard/,250],[/peanut butter|almond butter|cashew butter|nut butter|sunflower butter/,258],[/seasoning|spice|pepper flakes/,110],
 [/greek yogurt|skyr/,227],[/yogurt/,245],[/cottage cheese/,226],[/ricotta/,246],
 [/egg whites?|liquid egg/,243,1],[/coconut milk/,226,1],[/half-and-half|heavy cream|whipping cream|^cream$/,240,1],[/whipped cream/,60],[/sour cream/,230],[/cream cheese/,232],[/ice cream/,132],
 [/buttermilk|kefir|\bmilk\b|soy milk|almond milk|oat milk/,244,1],[/broth|stock|bouillon/,240,1],[/water|coffee|\btea\b/,237,1],[/juice/,248,1],[/vinegar/,239,1],[/wine/,235,1],
 [/soy sauce|tamari|coconut aminos/,255,1],[/fish sauce/,288,1],[/maple syrup/,315,1],[/honey/,340,1],[/molasses/,337,1],[/syrup|hot fudge|caramel/,300,1],
 [/oil/,218,1],[/melted butter/,227,1],[/\bbutter\b/,227],[/worcestershire/,265,1],
 [/tahini/,240],[/hummus/,246],[/guacamole/,230],[/tzatziki/,240],[/pumpkin puree|pumpkin purée/,245],
 [/mayo|aioli/,220],[/ranch|dressing|vinaigrette/,240,1],[/ketchup|bbq sauce|barbecue sauce/,270,1],[/tomato paste|gochujang|curry paste|harissa|miso/,262],[/pesto/,260],
 [/marinara|pizza sauce|tomato sauce|crushed tomatoes|salsa|pico de gallo/,250],[/sauce|sriracha|glaze/,265,1],[/mustard/,250],
 [/almond flour|almond meal/,96],[/oat flour/,92],[/coconut flour/,112],[/whole[- ]wheat flour/,120],[/flour/,125],[/cornmeal|polenta/,138],[/cornstarch|corn starch/,128],[/cocoa/,86],[/matcha/,90],
 [/powdered sugar|icing sugar|confectioners/,120],[/brown sugar/,213],[/sugar/,200],[/baking soda/,220],[/baking powder/,230],[/\bsalt\b/,288],[/pancake mix|baking mix|biscuit mix/,120],
 [/garlic powder|onion powder/,155],[/paprika|chili powder|curry powder|cumin|cinnamon|ginger, ground|ground ginger|turmeric|coriander|garam masala|pumpkin pie spice|seasoning|spice|pepper(corns)?$|black pepper/,110],
 [/dried (oregano|thyme|basil|rosemary|dill|parsley)|italian seasoning|herbes de provence|^oregano$|^thyme$/,45],
 [/cilantro|parsley|basil|dill|mint|chives|rosemary|fresh herbs/,16],[/ginger/,96],[/zest/,96],
 [/rolled oats|oats/,90],[/granola/,120],[/panko/,50],[/breadcrumbs|bread crumbs/,108],[/croutons/,30],[/graham cracker crumbs/,100],[/crispy rice cereal|rice cereal|cereal/,28],
 [/popcorn kernels/,200],[/popcorn/,8],[/cooked.*rice|rice.*cooked|day-old.*rice|leftover rice/,158],[/rice noodles|soba|noodles/,140],[/riced cauliflower|cauliflower rice/,107],[/rice/,185],
 [/quinoa/,170],[/farro/,200],[/couscous/,173],[/orzo/,170],[/lentils/,192],[/macaroni|rotini|penne|fusilli|farfalle|rigatoni|pasta|spaghetti|linguine|fettuccine/,100],
 [/shredded.*cheese|cheese.*shredded|shredded (cheddar|mozzarella|sharp cheddar|mexican)|mexican cheese/,113],[/parmesan|pecorino/,100],[/feta|blue cheese|goat cheese|queso fresco/,150],[/mozzarella balls|fresh mozzarella|mozzarella/,140],[/cheddar|swiss|gouda|cheese/,113],
 [/sliced almonds|slivered almonds/,92],[/chopped walnuts|walnuts/,117],[/pecans/,109],[/chopped peanuts|peanuts/,146],[/almonds/,143],[/cashews/,137],[/macadamia/,134],[/pine nuts/,135],[/nuts/,140],
 [/chia/,170],[/sesame seeds/,144],[/flax/,112],[/hemp/,160],[/pumpkin seeds|pepitas/,129],[/sunflower seeds/,140],[/poppy seeds/,140],[/seeds/,140],
 [/chocolate chips|chocolate chunks|m&m|dark chocolate|chocolate, chopped/,170],[/cacao nibs/,115],[/coconut flakes|shredded coconut/,85],[/raisins/,165],[/dried cranberries|dried cherries/,120],[/marshmallows/,50],[/sprinkles/,190],[/frosting/,265],[/freeze-dried/,25],
 [/blueberries/,148],[/strawberries/,152],[/raspberries|blackberries/,123],[/cherries/,155],[/berries/,145],[/mango/,165],[/pineapple/,165],[/peach/,154],[/grapes/,151],[/apple/,125],[/banana/,150],
 [/baby spinach|spinach/,30],[/kale/,21],[/arugula/,20],[/mixed greens|spring mix|salad greens/,36],[/romaine|lettuce/,47],[/cabbage|coleslaw|slaw/,70],[/bok choy/,70],[/bean sprouts/,104],
 [/broccoli/,71],[/cauliflower/,107],[/cherry tomatoes|grape tomatoes/,149],[/sun-dried tomatoes/,55],[/tomato/,180],[/corn/,145],[/green beans/,110],[/snap peas|snow peas/,63],[/peas and carrots|mixed vegetables|stir-fry vegetables|stir fry vegetables/,135],[/peas/,145],
 [/mushroom/,70],[/asparagus/,134],[/edamame in pods|in pods/,75],[/edamame/,155],[/brussels sprouts/,88],[/butternut squash|squash|pumpkin/,140],[/sweet potato/,133],[/potato/,150],
 [/shredded carrots?|grated carrots?/,110],[/carrot/,128],[/celery/,101],[/onion/,160],[/bell pepper|peppers/,149],[/zucchini/,124],[/cucumber/,119],[/jalape/,90],[/kimchi|sauerkraut/,150],[/pickles/,150],[/olives|capers/,135],
 [/black beans|chickpeas|garbanzo|kidney beans|white beans|pinto beans|cannellini|beans/,172],[/tofu/,248],[/tempeh/,166],
 [/shrimp|prawns/,150,0,1],[/ground (beef|turkey|chicken|pork|lamb)|lean ground|sausage/,225,0,1],[/cooked chicken|shredded chicken|rotisserie/,140,0,1],[/chicken|turkey/,140,0,1],
 [/salmon|cod|tilapia|tuna|fish|crab/,150,0,1],[/steak|ribeye|sirloin|beef|pork|lamb|ham|bacon|pancetta|pepperoni|roast/,150,0,1]];
// reverse of the food-name translations, so "camarones" in a recipe you typed in Spanish still finds shrimp
let ucRev=null,ucRevF=null;
function ucEng(n){n=String(n||'').toLowerCase();if(typeof FOODL==='undefined'||!FOODL||!FOODL.full)return n;
 if(ucRevF!==FOODL){ucRevF=FOODL;ucRev=new Map();for(const[k,v]of Object.entries(FOODL.full))if(typeof v==='string')ucRev.set(v.toLowerCase(),k.toLowerCase())}
 return ucRev.get(n)||n}
// {g: grams in a cup, liq: pours, rough: depends on how it's cut}, or null
function ucDens(n){const s=ucEng(n);for(const[re,g,liq,rough]of UCD)if(re.test(s))return g?{g,liq:!!liq,rough:!!rough}:null;return null}

/* rounding that reads well in a kitchen */
const ucR=(x,st)=>Math.round(x/st)*st;
function ucNiceUS(q,u){// cups: nearest ¼ or ⅓; spoons: ½ tbsp, ¼ tsp; oz ½ (or whole past 10); lb ¼
 if(u==='cup'){const a=ucR(q,.25),b=ucR(q,1/3);return q>=4?ucR(q,.5):Math.abs(a-q)<=Math.abs(b-q)?a:b}
 if(u==='tbsp')return Math.max(.5,ucR(q,.5));if(u==='tsp')return Math.max(.25,ucR(q,.25));if(u==='oz')return q>=10?Math.round(q):Math.max(.5,ucR(q,.5));
 if(u==='lb')return Math.max(.25,ucR(q,.25));if(u==='fl oz')return Math.max(.5,ucR(q,.5));return q}
function ucNiceM(q,u){if(u==='g'||u==='ml')return q<10?Math.max(1,Math.round(q)):q<100?Math.round(q):ucR(q,5);return Math.round(q*100)/100}
const ucNum=x=>{try{return Number(x).toLocaleString(typeof I18L!=='undefined'&&I18L!=='en'?(I18L==='zh'?'zh-CN':I18L):'en-US',{maximumFractionDigits:2})}catch(e){return String(x)}};
// one amount as text: "1¼ cups", "565 g". Unit words go through the app's language.
function ucTxt(q,u){const us=/^(cup|tbsp|tsp|oz|lb|fl oz|pint|quart)$/.test(u);let n=us?fmtQ(q):ucNum(q),w=u;if(u==='cup'&&q>1)w='cups';
 if(u==='pint'&&q>1)w='pints';if(u==='quart'&&q>1)w='quarts';if(typeof fU==='function')w=fU(w);return n+' '+w}

/* every way to show this amount: [{q,u,est,txt}], first the same kind, then across kinds when the food's cup weight is known */
function ucAll(q,u0,name){const u=ucUnit(u0),k=u&&UCKIND(u);if(!k||!(q>0))return null;const D=ucDens(name),out=[];
 let g=null,ml=null;if(k==='w'){g=q*UCW[u];if(D&&D.liq&&u==='oz')ml=q*UCV['fl oz']}else ml=q*UCV[u];
 const add=(v,uu,est)=>{const n=/^(g|ml|kg|l)$/.test(uu)?ucNiceM(v,uu):ucNiceUS(v,uu);if(!(n>0))return;const off=Math.abs(n-v)/v>.06;out.push({q:n,u:uu,est:est||off,txt:ucTxt(n,uu)})};
 const wts=(gg,est)=>{add(gg,'g',est);if(gg>=500)add(gg/1000,'kg',est);add(gg/UCW.oz,'oz',est);if(gg>=113)add(gg/UCW.lb,'lb',est)};
 const vols=(mm,est)=>{const c=mm/UCV.cup,tb=mm/UCV.tbsp,ts=mm/UCV.tsp;if(c>=.125)add(c,'cup',est);if(tb>=.5&&tb<=16)add(tb,'tbsp',est);if(ts<=9)add(ts,'tsp',est);if(!est||!D||D.liq){add(mm,'ml',est);if(mm>=500)add(mm/1000,'l',est)}if(D&&D.liq&&c<=8)add(mm/UCV['fl oz'],'fl oz',est)};
 let cross=false;if(g!=null){wts(g,false);if(ml==null&&D){ml=g/D.g*UCV.cup;cross=true}if(ml!=null)vols(ml,cross)}
 else{vols(ml,false);if(D){wts(ml/UCV.cup*D.g,true);cross=true}}
 // the amount as written comes first and isn't repeated
 const seen=new Set();return{rows:out.filter(r=>{const key=r.u;if(key===u||seen.has(key))return false;seen.add(key);return true}),kind:k,cross,known:!!D,rough:!!(D&&D.rough)}}

/* the whole list in metric or US: returns the new amount text, or null to leave the line as written */
function ucShow(q,u0,name,mode){const u=ucUnit(u0),k=u&&UCKIND(u);if(!k||!(q>0)||!mode)return null;const D=ucDens(name);
 if(mode==='metric'){
  if(k==='w'){if(u==='g'||u==='kg')return null;if(D&&D.liq&&u==='oz'){const m=q*UCV['fl oz'];return ucTxt(ucNiceM(m,'ml'),'ml')}const gg=q*UCW[u];return gg>=1000?ucTxt(Math.round(gg/100)/10,'kg'):ucTxt(ucNiceM(gg,'g'),'g')}
  if(u==='ml'||u==='l'||u==='tsp'||u==='tbsp')return null;const m=q*UCV[u];
  if(D&&!D.liq){const gg=m/UCV.cup*D.g;return gg>=1000?ucTxt(Math.round(gg/100)/10,'kg'):ucTxt(ucNiceM(gg,'g'),'g')}return m>=1000?ucTxt(Math.round(m/100)/10,'l'):ucTxt(ucNiceM(m,'ml'),'ml')}
 if(mode==='us'){
  if(k==='w'){if(u!=='g'&&u!=='kg')return null;const gg=q*UCW[u];if(D&&D.liq)return ucVolUS(gg/D.g*UCV.cup);const oz=gg/UCW.oz;return oz>=32?ucTxt(ucNiceUS(oz/16,'lb'),'lb'):ucTxt(ucNiceUS(oz,'oz'),'oz')}
  if(u!=='ml'&&u!=='l')return null;return ucVolUS(q*UCV[u])}
 return null}
function ucVolUS(m){const c=m/UCV.cup;if(c>=.25)return ucTxt(ucNiceUS(c,'cup'),'cup');const tb=m/UCV.tbsp;return tb>=1?ucTxt(ucNiceUS(tb,'tbsp'),'tbsp'):ucTxt(ucNiceUS(m/UCV.tsp,'tsp'),'tsp')}

const ucMode=()=>{const m=st.settings&&st.settings.recUnits;return m==='metric'||m==='us'?m:''};
// one ingredient line on the recipe page (scaled), converted when "Show amounts" asks for it
function ucLine(i,sc){const q=i.q!=null?i.q*sc:null,c=q!=null?ucShow(q,i.u,i.n,ucMode()):null;return c?ingTxt({...i,q:null,u:c},1):ingTxt(i,sc)}
const ucCan=i=>i&&i.q!=null&&i.q>0&&!!ucUnit(i.u);
function ucModeHTML(){const m=ucMode(),B=(v,l)=>`<button class="chip" data-act="ucmode" data-v="${v}" aria-pressed="${m===v}">${l}</button>`;
 return `<div class="ucmode" role="group" aria-label="Show amounts"><span class="lab">Show amounts</span> ${B('','As written')}${B('metric','Grams and ml')}${B('us','Ounces and cups')}</div>`}

/* the sheet that opens when you tap an amount */
let ucCur=null;
function ucOpen(k){const r=recipeById(mealRecipe);if(!r||!r.ing[k])return;const i=r.ing[k],sv=recServ??r.serv,sc=sv/r.serv;ucCur={i,q:i.q*sc,line:ingTxt(i,sc)};ucDraw()}
function ucClose(){ucCur=null;const o=document.getElementById('ucsheet');if(o)o.hidden=true}
function ucDraw(){let o=document.getElementById('ucsheet');if(!o){o=document.createElement('div');o.id='ucsheet';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','ucT');document.body.appendChild(o)}
 const c=ucCur;if(!c)return;const A=ucAll(c.q,c.i.u,c.i.n);if(!A)return;let nm=typeof foodName==='function'?foodName(c.i.n):c.i.n;if((typeof I18L==='undefined'||I18L!=='de')&&/^\p{Lu}\p{Ll}/u.test(nm))nm=nm.charAt(0).toLowerCase()+nm.slice(1); // “Las tazas de camarón”, not “de Camarón” (German keeps its capital nouns)
 const tile=x=>`<div class="uc-t${x.est?' est':''}">${x.est?`<small>${t('about')}</small>`:''}<b>${esc(x.txt)}</b></div>`;
 const W=A.rows.filter(x=>UCKIND(x.u)==='w'),V=A.rows.filter(x=>UCKIND(x.u)==='v');
 const grp=(h,L)=>L.length?`<h4 class="uc-h">${h}</h4><div class="uc-g">${L.map(tile).join('')}</div>`:'';
 const wFirst=A.kind==='w',G=[grp('By weight',W),grp('By cups, spoons and ml',V)];if(!wFirst)G.reverse();
 let note='';if(!A.known)note=t(A.kind==='w'?'The app doesn’t know how much a cup of {x} weighs, so it can only change it to other weights.':'The app doesn’t know how much a cup of {x} weighs, so it can only change it to other cup and spoon sizes.').replace('{x}',nm);
 else if(A.cross)note=t(A.rough?'Cups for {x} are a rough guess: it depends how it’s cut and packed. Weigh it if it matters.':'Switching between weight and cups uses a typical weight for {x}, so those are close, not exact.').replace('{x}',nm);
 o.innerHTML=`<div class="box"><div class="ex-top" style="align-items:center"><h3 id="ucT" style="margin:0">Change units</h3><button class="ghost" data-uc="x" aria-label="Close" style="font-size:20px">✕</button></div>
 <p class="uc-src"><b>${esc(c.line)}</b></p>${G.join('')}${note?`<p class="lab uc-note">${esc(note)}</p>`:''}
 <p class="lab" style="margin:8px 2px 0">US cups and spoons: 1 cup = 237 ml, 1 tbsp = 15 ml, 1 tsp = 5 ml.</p>
 <button class="wide" data-uc="x" style="margin-top:10px">Done</button></div>`;
 o.hidden=false;const f=o.querySelector('[data-uc=x]');if(f)f.focus()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act=ingcv],[data-act=ucmode],[data-uc]');if(!b)return;
 if(b.dataset.uc){e.preventDefault();ucClose();return}
 e.preventDefault();e.stopImmediatePropagation();
 if(b.dataset.act==='ingcv'){ucOpen(+b.dataset.i);return}
 st.settings.recUnits=b.dataset.v||'';if(!st.settings.recUnits)delete st.settings.recUnits;save();render()},true);
document.addEventListener('click',e=>{const o=document.getElementById('ucsheet');if(o&&!o.hidden&&e.target===o)ucClose()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const o=document.getElementById('ucsheet');if(o&&!o.hidden){e.preventDefault();ucClose()}}});
