// Writes brand/littlespring-art-pack-19.md (ChatGPT prompts for recipe pictures, 8 dishes per sheet) and
// tools/art/recipe-sheets.json (which recipe goes in which cell). Recipes made from one template (g-bowl-teriyaki-*) share a picture.
// Run: node tools/art/recipe_prompts.js   (after adding recipes: prints the new sheets' prompts; old sheets never move)
const fs=require('fs');global.window={};
require('../../data/recipes.js');require('../../data/recipes2.js');require('./recipe_dish.js');
const RX=window.THRIVE_RX;
const {families}=require('./recipe_fam.js');const FAM=families(RX,window.rxPicDish);
const clean=n=>String(n).toLowerCase().replace(/\(.*?\)/g,'').replace(/\b(\d+% lean|\d+\/\d+|boneless|skinless|low-sodium|low-fat|nonfat|light|lighter|extra-firm|raw|peeled|precooked|cooked|medium|large|small|whole-wheat|whole-grain|high-fiber|plain|unsweetened|frozen|fresh|dry|shredded|chopped|diced|sliced|crumbled|grated|baby|mini|ripe|fillets?)\b/g,'').replace(/,.*$/,'').replace(/\s+/g,' ').trim();
const VIS=/chicken|turkey|beef|steak|pork|salmon|cod|tilapia|shrimp|tuna|tofu|tempeh|egg|bean|chickpea|lentil|rice|quinoa|farro|noodle|pasta|spaghetti|penne|orzo|rotini|fusilli|farfalle|rigatoni|linguine|tortilla|bread|toast|bagel|pita|oat|yogurt|cottage|feta|cheese|mozzarella|parmesan|avocado|tomato|spinach|kale|lettuce|romaine|greens|arugula|broccoli|cauliflower|carrot|cucumber|pepper|onion|corn|zucchini|mushroom|sweet potato|potato|squash|asparagus|green bean|peas|edamame|cabbage|slaw|bok choy|berr|strawberr|blueberr|raspberr|banana|apple|mango|pineapple|peach|pear|cherr|lemon|lime|almond|walnut|pecan|peanut|cashew|granola|chia|sesame|cilantro|basil|parsley|hummus|salsa|pesto|olive|kimchi|chocolate|cinnamon|honey|bacon|sausage|ham|croutons/;
const HOW={bowl:'in a round bowl',soup:'in a soup bowl, a little steam',glass:'in a tall glass with a straw',jar:'in a glass jar',pan:'in a skillet',tray:'on a sheet pan or in a baking dish',taco:'tacos on a small plate',wrap:'cut in half on a plate, showing the filling',burger:'on a small plate',sandwich:'cut in half on a plate',toast:'on a small plate',stack:'a stack on a plate',muffin:'two or three on a small plate',cookie:'a few on a small plate',pie:'a slice or loaf on a small plate',pizza:'whole pizza, top view, one slice pulled out',pasta:'in a shallow pasta bowl',snack:'on a small plate',scoop:'scoops in a small bowl',plate:'on a plate'};
function desc(x){const name=x[1],ing=x[8].split(';').map(s=>clean(s.split('|')[1]||'')).filter(Boolean);
 const nm=name.toLowerCase();const seen=new Set();const extra=[];
 for(const i of ing){if(/salt and pepper|black pepper|cracked pepper|pepper flakes/.test(i)||/egg white/.test(i)&&[...seen].some(w=>/eggs?$/.test(w))||!VIS.test(i)||/oil|sauce|seasoning|powder|broth|juice|vinegar|stock|spray|flour|extract|paste|syrup|zest/.test(i))continue;const w=i.split(' ').slice(-1)[0];if(nm.includes(w)||seen.has(w))continue;seen.add(w);extra.push(i);if(extra.length>=4)break}
 const d=window.rxPicDish({id:x[0],name,meal:x[2],ing:x[8].split(';').map(s=>({n:s.split('|')[1]||''}))});
 return `${name.replace(/^Lighter /,'').replace(/\blighter\b/i,'')}${extra.length?', with '+extra.join(', '):''}, ${HOW[d]||'on a plate'}`}
const MEAL={b:'Breakfast',l:'Lunch',d:'Dinner',s:'Snacks and sweets',x:'A few extra dishes'};
const byId=Object.fromEntries(RX.map(x=>[x[0],x]));
// Sheets are append-only: once a sheet is in tools/art/recipe-sheets.json its number and cells never change (photos may already be cut from it).
// Recipes added later (weekly tasks) get new sheets at the end; a new member of an existing template family joins that family's photo.
const PLAN='tools/art/recipe-sheets.json';const old=fs.existsSync(PLAN)?JSON.parse(fs.readFileSync(PLAN,'utf8')):{grid:[4,2],sheets:[]};
const sheets=old.sheets.map(sh=>({meal:sh.meal||null,added:sh.added||null,items:sh.cells.map(c=>({key:c.pic,ids:c.ids.slice()}))}));
if(!sheets.length){const items=[...FAM.entries()].map(([f,v])=>({key:f,ids:v.ids,meal:v.first[2]}));['b','l','d','s'].forEach(m=>{const I=items.filter(i=>i.meal===m);for(let k=0;k<I.length;k+=8)sheets.push({meal:m,items:I.slice(k,k+8)})});
 const X=[...FAM.values()].flatMap(v=>v.left).map(id=>({key:id,ids:[id]}));for(let k=0;k<X.length;k+=8)sheets.push({meal:'x',items:X.slice(k,k+8)})}
// old plans have no meal label: the label is the first recipe's meal (sheets after the meal sections are extras)
let lastMeal=null;sheets.forEach(sh=>{if(!sh.meal){const m=(byId[sh.items[0].ids[0]]||[])[2];sh.meal=(lastMeal==='s'&&m!=='s')||sh.items.every(i=>FAM.get(i.key)==null)?'x':m}lastMeal=sh.meal});
const have=new Set(sheets.flatMap(sh=>sh.items.flatMap(i=>i.ids)));const cellOf=new Map(sheets.flatMap(sh=>sh.items.map(i=>[i.key,i])));
const fresh=[];for(const [f,v] of FAM){for(const id of [...v.ids,...v.left]){if(have.has(id))continue;
 if(v.ids.includes(id)&&cellOf.has(f)){cellOf.get(f).ids.push(id);have.add(id);continue}
 const key=v.ids.includes(id)&&!fresh.some(i=>i.key===f)?f:id;const it=fresh.find(i=>i.key===key);if(it)it.ids.push(id);else fresh.push({key,ids:[id]});have.add(id)}}
const today=new Date().toISOString().slice(0,10),firstNew=sheets.length;
for(let k=0;k<fresh.length;k+=8)sheets.push({meal:'n',added:today,items:fresh.slice(k,k+8)});
MEAL.n='Recipes added later';
sheets.forEach(sh=>sh.items.forEach(it=>{const x=byId[it.ids[0]];it.d=x?desc(x):it.key}));
const items=sheets.flatMap(sh=>sh.items);
const STYLE=n=>(n===1?'One image of a single square food photo,':n===8?'One image made of 8 separate square food photos in a 4 by 2 grid,':n<=4?`One image made of ${n} separate square food photo${n>1?'s':''} side by side in one row,`:`One image made of ${n} separate square food photos in a 4 by 2 grid (leave the last ${8-n} spot${8-n>1?'s':''} plain white),`)+' with thin white gaps between them so each photo can be cut out on its own. Each photo is a realistic, appetizing, professional food photo of one finished home-cooked dish, ready to eat: true-to-life colors and textures, soft natural daylight, shot from slightly above, the dish centered and filling most of its square. Simple, calm backgrounds: a light wood or pale stone table with a plain light napkin at most. Serve each dish the way the list says, in plain white or neutral dishes. No people, no hands, no text, no labels, no logos, no extra dishes in the frame. 1536 × 1024 pixels.';
let md=`# Littlespring art pack 19: recipe photos

Every recipe in Eat › Recipes gets a realistic photo of the finished dish. **${sheets.length} sheets of 8 dishes** cover all ${RX.length} recipes: recipes that only swap the protein (like the teriyaki bowls with chicken, tofu or salmon) share one picture. The app shows each picture as soon as its sheet is in place, so you can do a few sheets at a time, in any order.

## How to do it
1. Open a new ChatGPT chat.
2. Copy one sheet's prompt (the grey box) and send it. Keep using the same chat so the look stays the same.
3. If a dish looks wrong, ask ChatGPT to redo just that one, in the same spot.
4. Save each picture with its sheet name, like **recipes-01.png**.
5. When you have a few, send them to me here (attach them in the thread, or zip them). I cut out each photo and put it in the app.

**The look is already described inside every prompt**, so you only copy one box per sheet.

`;
const prompt=s=>`${STYLE(s.items.length)} Dishes in order, top row left to right, then the bottom row: ${s.items.map((it,k)=>`${k+1}) ${it.d}`).join('; ')}.`;
let cur='';sheets.forEach((s,i)=>{const no=String(i+1).padStart(2,'0');if(s.meal!==cur){cur=s.meal;md+=`## ${MEAL[cur]}\n\n`}
 md+=`### Sheet ${i+1} · save as recipes-${no}.png${s.added?' (recipes added '+s.added+')':''}\n\n\`\`\`\n${prompt(s)}\n\`\`\`\n\n`});
fs.writeFileSync('brand/littlespring-art-pack-19.md',md);
fs.writeFileSync(PLAN,JSON.stringify({grid:[4,2],sheets:sheets.map((s,i)=>Object.assign({file:'recipes-'+String(i+1).padStart(2,'0')+'.png',meal:s.meal},s.added?{added:s.added}:{},{cells:s.items.map(it=>({pic:it.key,ids:it.ids}))}))},null,1)+'\n');
// the new sheets' prompts, ready to paste (the weekly recipe tasks put these in their summary)
if(sheets.length>firstNew){console.log('NEW SHEETS:');sheets.slice(firstNew).forEach((s,i)=>console.log(`\nSheet ${firstNew+i+1} · save as recipes-${String(firstNew+i+1).padStart(2,'0')}.png\n${prompt(s)}`))}
console.log(sheets.length,'sheets',items.length,'pictures,',have.size,'of',RX.length,'recipes covered');
