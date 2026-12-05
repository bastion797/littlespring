/* Littlespring · Measurement units for foods: each food gets the units that make sense for it (pieces, cups, tbsp, oz, g …). */
const CURG={'Apple':182,'Banana':118,'Orange':131,'Pear':178,'Grapes':151,'Strawberries':152,'Blueberries':148,'Raspberries':123,'Mixed berries':145,'Pineapple':165,'Mango':165,'Watermelon':304,'Cantaloupe':160,'Peach':150,'Kiwi':138,'Clementine':148,'Cherries':138,'Avocado':100,'Raisins':18,'Dates':48,
'Broccoli':91,'Spinach (raw)':60,'Kale':42,'Mixed greens':85,'Romaine lettuce':94,'Carrots':128,'Baby carrots':100,'Bell pepper':119,'Cucumber':119,'Tomato':123,'Cherry tomatoes':149,'Zucchini':196,'Cauliflower':107,'Green beans':110,'Asparagus':96,'Brussels sprouts':88,'Mushrooms':70,'Onion':55,'Celery':80,'Cabbage':70,'Sweet potato':130,'Potato':213,'Corn':103,'Peas':80,'Edamame (shelled)':75,'Frozen mixed vegetables':135,'Riced cauliflower':107,'Salsa':32,'Pico de gallo':40,'Coleslaw mix':140,
'Bacon':16,'Turkey bacon':30,'Chicken sausage':85,'Tuna (canned in water)':142,'Sardines (canned)':92,'Tofu (extra-firm)':99,'Black beans':86,'Chickpeas':82,'Kidney beans':89,'Lentils (cooked)':99,'Pinto beans':86,'Hummus':30,'Veggie burger':71,'Egg':50,'Egg whites':122,
'Greek yogurt (nonfat, plain)':227,'Greek yogurt (2%, plain)':227,'Flavored yogurt':227,'Cottage cheese (low-fat)':113,'Skim milk':245,'2% milk':244,'Whole milk':244,'Almond milk (unsweetened)':240,'Soy milk (unsweetened)':243,'Oat milk':240,'String cheese (light)':28,'Parmesan (grated)':10,'Cream cheese (light)':30,'Butter':14,'Sour cream':24,'Ricotta (part-skim)':62,'Swiss cheese':28,'Kefir':243,
'Whole-grain bread':32,'White bread':27,'Bagel':105,'Bagel thin':46,'English muffin':57,'Whole-wheat tortilla (8 in)':45,'Flour tortilla (10 in)':72,'Corn tortilla':52,'Pita (whole-wheat)':64,'Hamburger bun':52,'Brown rice (cooked)':195,'White rice (cooked)':158,'Quinoa (cooked)':185,'Pasta (cooked)':140,'Whole-wheat pasta (cooked)':140,'Rolled oats (dry)':40,'Instant oatmeal packet':28,'Granola':30,'Cheerios':28,'Bran flakes':40,'Couscous (cooked)':157,'Rice cakes':18,'Crackers (whole-grain)':30,'Popcorn (air-popped)':24,'Soba noodles (cooked)':114,'Rice noodles (cooked)':176,'Waffle (frozen)':70,'Pancakes':76,
'Peanut butter':16,'Almond butter':16,'Pumpkin seeds':16,'Chia seeds':12,'Ground flaxseed':7,'Olive oil':14,'Mayo':14,'Light mayo':15,'Tahini':15,'Pesto':16,'Ketchup':17,'Mustard':5,'Ranch dressing':30,'Light vinaigrette':32,'Balsamic vinegar':16,'Soy sauce (low-sodium)':16,'Honey':21,'Maple syrup':20,'Sugar':4,'Jam':20,'Marinara sauce':125,'BBQ sauce':36,'Teriyaki sauce':18,'Guacamole':30,
'Protein bar':60,'Granola bar':28,'Cookie':30,'Ice cream':66,'Frozen yogurt':72,'Protein powder (whey)':30,'Coffee (black)':237,'Orange juice':248,'Pizza (cheese)':107,'Chicken nuggets':96,'French fries':117,'Chicken noodle soup':241,'Mac and cheese':200,'Fried rice':198};
const VOLT={cup:48,cups:48,tbsp:3,tablespoon:3,tablespoons:3,tsp:1,teaspoon:1,teaspoons:1,'fl oz':6};
const WTG={oz:28.35,g:1,lb:453.6};
const frac=s=>{s=String(s).trim();const m=s.match(/^(\d+)\s+(\d+)\/(\d+)$/);if(m)return +m[1]+m[2]/m[3];if(s.includes('/')){const[a,b]=s.split('/');return +a/+b}return +s};
function parseMeas(lbl){lbl=String(lbl||'').trim();const m=lbl.match(/^(\d+\s+\d+\/\d+|\d+\/\d+|\d*\.?\d+)?\s*(.*)$/),n=m[1]?frac(m[1]):1,rest=m[2].trim();
 let w=rest.match(/^(oz|g|lb)\b/);if(w)return{kind:'w',n,g:n*WTG[w[1]],u:w[1]};
 w=rest.match(/^(fl oz|cups?|tbsp|tablespoons?|tsp|teaspoons?)\b/);if(w){const u=w[1]==='fl oz'?'fl oz':w[1].startsWith('cup')?'cup':w[1].startsWith('tb')||w[1].startsWith('tablespoon')?'tbsp':'tsp';return{kind:'v',n,t:n*VOLT[w[1]],u}}
 let p=!rest&&m[1]?'piece':rest.replace(/\s*\(.*$/,'').split(',')[0].trim().toLowerCase();if(!p||/^\d/.test(p))p='serving';
 p=p.replace(/^(slices|pieces|stalks|spears|links|patties|wafers|fruits?|cookies|crackers|strips|sticks|eggs|leaves|cloves|wedges|bars|scoops|cans|bottles|packets|nuggets|tortillas)$/,x=>x==='patties'?'patty':x==='leaves'?'leaf':x.replace(/s$/,''));
 return{kind:'p',n:n||1,u:p}}
/* All units a food can be measured in, each with kcal and protein for ONE unit. Default unit/amount = the food's listed portion. */
const UCACHE=new WeakMap();
/* Everyday portions (estimates), offered alongside real measurements */
const EVR=[
 ['palm-size portion',100,/chicken|beef|steak|pork|turkey|salmon|tuna steak|fish|cod|tilapia|shrimp|tofu|tempeh|lamb|ham\b|meatball|chop|fillet|breast|thigh/i],
 ['fist-size portion',150,/rice|pasta|noodle|spaghetti|quinoa|couscous|potato|oat|cereal|grain|farro|barley|beans|lentil|chickpea|mashed|fries/i],
 ['small bowl',150,/soup|stew|chili|cereal|oatmeal|oats|yogurt|rice|pasta|noodle|salad|curry|porridge|berries|fruit|ice cream|beans|lentil/i],
 ['medium bowl',250,/soup|stew|chili|cereal|oatmeal|oats|yogurt|rice|pasta|noodle|salad|curry|porridge|ramen|pho|poke|bowl/i],
 ['large bowl',400,/soup|stew|chili|rice|oatmeal|pasta|noodle|salad|ramen|pho|poke|bowl|curry|cereal/i],
 ['plate',350,/pasta|rice|noodle|curry|stir|fried|lasagna|casserole|enchilada|burrito|stew|dinner|meal|mac|risotto|paella|salad|spaghetti/i],
 ['handful',30,/nut|almond|cashew|peanut|pistachio|walnut|pecan|trail mix|seed|berr|grape|cherr|chip|pretzel|popcorn|cracker|raisin|dried|spinach|greens|lettuce|arugula|spring mix|cereal|granola|candy|m&m|olive|tomato|carrot/i],
 ['slice',30,/bread|toast|loaf|baguette|sourdough|rye|brioche/i],['slice',110,/pizza/i],['slice',80,/cake|pie|cheesecake|banana bread|brownie|quiche/i],['slice',20,/cheese|cheddar|swiss|provolone|american|gouda|mozzarella|pepper jack/i],['slice',15,/turkey breast|deli|ham|salami|bologna|roast beef|pepperoni|prosciutto|bacon/i],['slice',150,/watermelon|cantaloupe|melon|honeydew/i],
 ['scoop',70,/ice cream|gelato|sorbet|frozen yogurt|sherbet/i],
 ['thumb-size portion',15,/butter|peanut butter|almond butter|nut butter|cheese|oil|mayo|cream cheese|nutella|hummus/i],
 ['spoonful',15,/sauce|dressing|jam|jelly|honey|syrup|ketchup|salsa|guacamole|hummus|sour cream|dip|pesto|mayo|sugar|nut butter|peanut butter/i],
 ['bite',10,/.*/]];
const EVV=[['glass',240,/milk|juice|water|soda|tea|lemonade|smoothie|shake|kombucha|beer|wine|drink|kefir|coconut water/i],['mug',300,/coffee|tea|latte|cocoa|hot chocolate|cappuccino|broth|chai|matcha/i],['bottle',500,/water|soda|juice|kombucha|drink|tea|sports|gatorade/i],['can',355,/soda|beer|seltzer|sparkling|energy|cola|sprite|red bull|monster|coke|pepsi/i],['shot',30,/espresso|liquor|vodka|whiskey|tequila|rum|gin/i]];
function everyday(f,G,pt,add){const n=f[0],sec=f[4]||'',T=n+' '+sec;
 if(pt!=null){EVV.forEach(([u,ml,re])=>{if(re.test(n))add(u,pt*ml/5,0)});if(/Drinks/.test(sec)||/milk|juice|coffee|tea|water|soda|beer|wine/i.test(n))return}
 const done=new Set();EVR.forEach(([u,g,re])=>{if(done.has(u))return;const meat=/Meat & fish/.test(sec);if(u==='palm-size portion'&&(!(meat||re.test(n))||/soup|stew|salad|sandwich|pizza|wrap|burger|nugget|broth|sauce|bowl|noodle|rice|pie|dip/i.test(n)))return;if(u!=='palm-size portion'&&!re.test(u==='handful'&&/Produce/.test(sec)&&/greens|lettuce|spinach|berr|grape|tomato|carrot/i.test(n)?n:n))return;
  if(u==='thumb-size portion'&&/pizza|sandwich|burger|pasta|cake|soup|salad|toast|bagel|wrap|taco|burrito|mac/i.test(n))return;if(u==='handful'&&/butter|oil|sauce|milk|juice|flour|soup/i.test(n))return;if(u==='bite'&&/soup|stew|broth|milk|juice|drink|sauce|oil/i.test(n))return;if(u==='bite'&&!/cake|cookie|pie|brownie|candy|chocolate|cheese|pizza|bread|sandwich|burger|bar|muffin|donut|steak|chicken/i.test(n))return;done.add(u);add(u,g/G,g)})}
function unitsFor(f){if(UCACHE.has(f))return UCACHE.get(f);const r=unitsFor0(f);UCACHE.set(f,r);return r}
function unitsFor0(f){const U=[],add=(u,pm,g)=>{if(!isFinite(pm)||pm<=0||U.some(x=>x.u===u))return;U.push({u,pm,k:f[2]*pm,p:f[3]*pm,g:g||0})};
 const b=parseMeas(f[1]),G=f[5]||CURG[f[0]]||(b.kind==='w'?b.g:0);
 const M=[[f[1],G,1]].concat((Array.isArray(f[6])?f[6]:[]).map(([l,g])=>[l,g,G?g/G:NaN]));
 let pt=null;{const cw=String(f[1]).match(/\b(can|bottle|glass|carton|pouch|bar|pack|box|cup)\b/);if(b.kind==='w'&&cw&&cw[1]!=='cup')add(cw[1],1,G)}
 M.forEach(([l,g,pmM])=>{if(!isFinite(pmM))return;const m=parseMeas(l);
  if(m.kind==='v'){if(pt==null)pt=pmM/m.t}else if(m.kind==='p')add(m.u,pmM/m.n,g?g/m.n:0)});
 if(pt!=null){const V=[['cup',48],['tbsp',3],['tsp',1]];if(b.u==='fl oz'||/milk|juice|coffee|tea|water|shake|soda|drink|beer|wine|latte/i.test(f[0]))V.push(['fl oz',6]);V.forEach(([u,t])=>add(u,pt*t))}
 if(G){add('oz',28.35/G,28.35);add('g',1/G,1);if(f[4]==='Meat & fish'||/chicken|beef|pork|turkey|salmon|steak/i.test(f[0]))add('lb',453.6/G,453.6)}
 if(G)everyday(f,G,pt,add);
 if(!U.length)add('serving',1);
 const dU=b.u,def=U.find(x=>x.u===dU)?{u:dU,a:b.n}:{u:U[0].u,a:1};
 return{U,def}}
const unitLabel=(u,a)=>{if(['g','oz','lb','tbsp','tsp','fl oz','medium','large','small'].includes(u))return u;if(/portion$/.test(u))return a>1?u.replace(/portion$/,'portions'):u;if(/bowl$|glass$|^bite$|^scoop$|^slice$|^plate$|^mug$|^bottle$|^shot$/.test(u))return a>1?(u==='glass'?'glasses':u+'s'):u;if(u==='handful')return a>1?'handfuls':u;if(u==='spoonful')return a>1?'spoonfuls':u;return a>1&&!/s$/.test(u)?(u==='patty'?'patties':u+'s'):u};
const fmtA=a=>{const r=Math.round(a*100)/100;return typeof fmtQ==='function'?fmtQ(r):String(r)};
function unitOpts(U,cur){return U.map(x=>`<option value="${esc(x.u)}" ${x.u===cur?'selected':''}>${esc(typeof fU==='function'?fU(x.u):x.u)}${x.g&&!['g','oz','lb'].includes(x.u)?(EVR.some(e=>e[0]===x.u)?' (~'+Math.round(x.g)+' g)':' ('+Math.round(x.g)+' g)'):''}</option>`).join('')}
const SIZEU=['medium','large','small','serving','regular'];
function unitName(f,u,a){return SIZEU.includes(u)?`${fmtA(a)} × ${f[0]} (${u})`:`${fmtA(a)} ${unitLabel(u,a)} ${f[0]}`}
function unitCalc(f,u,a){const{U}=unitsFor(f),x=U.find(y=>y.u===u)||U[0],m=x.pm*a;return{k:Math.round(f[2]*m),p:Math.round(f[3]*m*10)/10,u:x.u,nut:nutObj(nutOf(f),m)}}
/* map a spoken unit to one this food supports, converting where possible */
function spokenToUnit(f,su,sa){const{U,def}=unitsFor(f);if(!su)return null;const s={ounce:'oz',ounces:'oz',gram:'g',grams:'g',lbs:'lb',pound:'lb',pounds:'lb',kg:'kg',cups:'cup',tablespoon:'tbsp',tablespoons:'tbsp',teaspoon:'tsp',teaspoons:'tsp'}[su]||su;
 if(U.some(x=>x.u===s))return{u:s,a:sa};if(s==='kg'&&U.some(x=>x.u==='g'))return{u:'g',a:sa*1000};if(s==='lb'&&U.some(x=>x.u==='oz'))return{u:'oz',a:sa*16};return null}

/* ---- clean food names: amounts live in their own fields, not in the name ---- */
const QCH={'¼':.25,'½':.5,'¾':.75,'⅓':1/3,'⅔':2/3,'⅛':.125};
function qnum(t){t=String(t).trim();let m=t.match(/^(\d+)\s*([¼½¾⅓⅔⅛])$/);if(m)return +m[1]+QCH[m[2]];if(QCH[t])return QCH[t];m=t.match(/^(\d+)\s+(\d+)\/(\d+)$/);if(m)return +m[1]+m[2]/m[3];m=t.match(/^(\d+)\/(\d+)$/);if(m)return m[1]/m[2];return parseFloat(t)}
const QRE='(\\d+\\s+\\d+\\/\\d+|\\d+\\/\\d+|\\d+\\s*[¼½¾⅓⅔⅛]|[¼½¾⅓⅔⅛]|\\d+(?:\\.\\d+)?)';
const UWORDS='fl oz|cups?|tbsp|tsp|oz|g|kg|lbs?|ml|l|slices?|pieces?|servings?|scoops?|handfuls?|spoonfuls?|glass(?:es)?|mugs?|bottles?|cans?|shots?|bites?|plates?|(?:small|medium|large) bowls?|palm-size portions?|fist-size portions?|thumb-size portions?|packs?|packets?|pouches?|containers?|cartons?';
function cleanName(s){let n=String(s||'').replace(/\s+/g,' ').trim();
 n=n.replace(new RegExp('^'+QRE+'(?:\\s*(?:×|x\\b)\\s*|\\s+(?:('+UWORDS+')\\b\\.?\\s+(?:of\\s+)?)?)(?=\\S)','i'),'');
 n=n.replace(new RegExp('[\\s,\\-–]*\\(?\\s*'+QRE+'\\s*(?:fl\\.? ?oz|oz|g|kg|ml|l|lb|lbs|ct|count|pk|pack|pieces?|servings?)\\.?\\s*(?:bag|bottle|can|pack|box|cup|container|pouch|bar)?\\s*\\)?$','i'),'');
 n=n.replace(/[\s,\-–]+$/,'').trim();return n||String(s||'').trim()}
function amtLabel(e){if(!e)return'';if(e.fk&&e.u){const a=+e.a||1;return SIZEU.includes(e.u)?`${fmtA(a)} ${e.u}`:`${fmtA(a)} ${unitLabel(e.u,a)}`}
 const q=+e.q||1;if(e.rx)return`${fmtA(q)} serving${q===1?'':'s'}`;if(e.al)return`${fmtA(q)} ${unitLabel(e.al,q)}`;return q===1?'':`× ${fmtA(q)}`}
function setN(e){const a=amtLabel(e),nm=e.nm||e.n;e.n=a?(a.startsWith('×')?nm+' '+a:a+' '+nm):nm;return e}
/* turn an old-style entry name like "2 cups White rice (cooked)" into a clean name plus an amount */
function tidyEntry(e){if(!e||e.nm)return e;
 if(e.fk){e.nm=cleanName(e.fk);return setN(e)}
 if(e.bn&&e.b){e.nm=cleanName(e.bn);return setN(e)}
 const n=String(e.n||'');let m=n.match(new RegExp('^'+QRE+'(?:\\s*(×)\\s*|\\s+(?:('+UWORDS+')\\b\\.?\\s+(?:of\\s+)?)?)(\\S.*)$','i'));
 if(m){const q=qnum(m[1]);let u=m[3]?m[3].toLowerCase():'',rest=m[4].trim();
  let sz=rest.match(/^(.*) \((medium|large|small|serving|regular)\)$/);if(m[2]&&sz){rest=sz[1];u=sz[2]}
  const f=q>0&&FOODS.find(y=>y[0]===rest);
  if(f&&u){const U=unitsFor(f).U,uu=U.find(x=>x.u===u||x.u+'s'===u||x.u===u.replace(/s$/,'')||x.u===u.replace(/es$/,''));if(uu){e.fk=f[0];e.u=uu.u;e.a=q;e.nm=cleanName(f[0]);return setN(e)}}
  if(q>0&&isFinite(q)){const b={k:(+e.k||0)/q,p:(+e.p||0)/q};NUTK.forEach(([k])=>{if(e[k]!=null)b[k]=+e[k]/q});e.b=b;e.q=q;e.nm=cleanName(rest);if(u)e.al=u==='glasses'?'glass':/ies$/.test(u)?u.replace(/ies$/,'y'):/(slices|pieces|servings|scoops|cups|links|strips|eggs|wings|sticks|bars|tortillas|nuggets|mugs|cans|bottles|plates|bites|handfuls|spoonfuls|bowls|portions|lbs|packs|packets|pouches|containers|cartons)$/.test(u)?u.replace(/s$/,''):u;e.bn=e.nm;return setN(e)}}
 e.nm=cleanName(n);if(!e.b){e.b={k:+e.k||0,p:+e.p||0,...pickNut(e)};e.q=1;e.bn=e.nm}return setN(e)}
