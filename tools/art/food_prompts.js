/* Littlespring · ChatGPT photo prompts for eating-out foods (15.12): the takeout dishes and chain restaurant items share
   158-ish photos (js/foodpics.js decides which). Writes brand/littlespring-art-pack-20.md and tools/art/food-sheets.json.
   Append-only like recipe_prompts.js: sheets already listed in food-sheets.json never move; new photo keys go on new sheets
   at the end. Run: node tools/art/food_prompts.js */
global.window=global;const fs=require('fs'),path=require('path');process.chdir(path.join(__dirname,'../..'));
const {FP_SIG,FP_RULES,fpKey}=require('../../js/foodpics.js');
const {GP_RULES,gpKey}=require('../../js/grocpics.js');
require('../../data/brands.js');
const src=fs.readFileSync('js/takeout2.js','utf8'),T=eval(src.match(/const TKO_DISHES=(\[[\s\S]*?\]\]);/)[1]);
const names=(window.THRIVE_FOODS4||[]).map(f=>f.n||f.name||f[0]).concat(T.map(d=>d[0]));
const used={};for(const n of names){const k=fpKey(n);if(k)(used[k]=used[k]||[]).push(n)}
// 15.16 everyday foods + US store products (gpKey); photo keys the eating-out sheets already have are simply shared
for(const f of ['data/foods.js','data/ingredients.js','data/dishes.js'])require('../../'+f);
const plain=[...(window.THRIVE_FOODS||[]),...(window.THRIVE_FOODS2||[]),...(window.THRIVE_FOODS3||[])].map(f=>f[0]);
const store=[];for(const f of fs.readdirSync('data/usda/r'))for(const r of JSON.parse(fs.readFileSync('data/usda/r/'+f,'utf8')))store.push(r[0]);
const gpCount={plain:0,store:0};
for(const [L,c] of [[plain,'plain'],[store,'store']])for(const n of L){const k=gpKey(n);if(k){gpCount[c]++;(used[k]=used[k]||[]).push(n)}}
const desc={},sec={};for(const [k,s,,d] of FP_RULES)if(d&&!desc[k]){desc[k]=d;sec[k]=s}
for(const [k,s,,d] of GP_RULES)if(d&&!desc[k]){desc[k]=d;sec[k]=s}
const SIGI={};FP_SIG.forEach(([k,,,d],i)=>{if(!desc[k]){desc[k]=d;sec[k]='Famous menu items';SIGI[k]=i}});
const miss=Object.keys(used).filter(k=>!desc[k]);if(miss.length)throw 'no photo description for '+miss;
const ORDER=['Burgers and hot dogs','Chicken','Pizza and Italian','Mexican','Asian','Mediterranean','Sandwiches and wraps','Steak, BBQ and seafood','Soups and salads','Sides','Breakfast','Desserts','Coffee and tea','Drinks','Sauces and extras','Kids','Famous menu items','Fruit','Vegetables','Beans, nuts and seeds','Eggs and dairy','Meat and fish','Bread, grains and baking','Snacks','Sweets','Sauces and spreads','Seasonings and baking','Drinks at home','Ready meals and more'];
const PLAN='tools/art/food-sheets.json';const old=fs.existsSync(PLAN)?JSON.parse(fs.readFileSync(PLAN,'utf8')).sheets:[];
const placed=new Set(old.flatMap(s=>s.cells.map(c=>c.pic)));
const fresh=Object.keys(used).filter(k=>!placed.has(k)).sort((a,b)=>ORDER.indexOf(sec[a])-ORDER.indexOf(sec[b])||(SIGI[a]!=null?SIGI[a]-SIGI[b]:used[b].length-used[a].length));
const sheets=old.map(s=>({file:s.file,added:s.added,cells:s.cells.map(c=>c.pic)})),firstNew=sheets.length;
const today=new Date().toISOString().slice(0,10);
for(let i=0;i<fresh.length;i+=8)sheets.push({file:'food-'+String(sheets.length+1).padStart(2,'0')+'.png',added:old.length?today:undefined,cells:fresh.slice(i,i+8)});
const STYLE=n=>(n===1?'One image of a single square food photo,':n===8?'One image made of 8 separate square food photos in a 4 by 2 grid,':n<=4?`One image made of ${n} separate square food photo${n>1?'s':''} side by side in one row,`:`One image made of ${n} separate square food photos in a 4 by 2 grid (leave the last ${8-n} spot${8-n>1?'s':''} plain white),`)+' with thin white gaps between them so each photo can be cut out on its own. Each photo is a realistic, appetizing, professional food photo of one typical restaurant or takeout food, ready to eat: true-to-life colors and textures, soft natural daylight, shot from slightly above, the food centered and filling most of its square. Simple, calm backgrounds: a light wood or pale stone table. Serve it the way the list says, in plain white or neutral dishes, plain paper, or plain unbranded cups and boxes. No people, no hands, no text, no labels, no logos, no brand names, no branded packaging or cups, no extra food in the frame. 1536 × 1024 pixels.';
const GROC=s=>s.cells.every(k=>/^gp-/.test(k));
const prompt=s=>`${GROC(s)?STYLE(s.cells.length).replace('one typical restaurant or takeout food, ready to eat','one everyday food or grocery item, the way it looks at home, out of its package').replace('plain unbranded cups and boxes.','plain unbranded cups and boxes. Never show a package, jar, can, bottle or wrapper with a label.'):STYLE(s.cells.length)} Foods in order, ${s.cells.length>4?"top row left to right, then the bottom row":"left to right"}: ${s.cells.map((k,j)=>`${j+1}) ${desc[k]}`).join('; ')}.`;
const total=names.length;
let md=`# Littlespring art pack 20: eating-out food photos

Every takeout dish, chain restaurant item, everyday food and US store product in the food log gets a realistic photo. Look-alike foods share one picture (all the colas share one, all pepperoni pizzas share one, and so on), so **${sheets.length} sheets** (${Object.keys(used).length} photos) cover all ${total.toLocaleString('en-US')} eating-out foods, plus ${(gpCount.plain+gpCount.store).toLocaleString('en-US')} everyday foods and store products. The app shows each picture as soon as its sheet is in place, so you can do a few sheets at a time, in any order.

## How to do it
1. Open a new ChatGPT chat.
2. Copy one sheet's prompt (the grey box) and send it. Keep using the same chat so the look stays the same.
3. If a food looks wrong, or shows a logo or brand name, ask ChatGPT to redo just that one, in the same spot.
4. Save each picture with its sheet name, like **food-01.png**.
5. When you have a few, send them in the Littlespring project (attach them, or zip them). They get cut out and put in the app.

**The look is already described inside every prompt**, so you only copy one box per sheet.

`;
sheets.forEach((s,i)=>{const secs=[...new Set(s.cells.map(k=>sec[k]))].join(', ');
 md+=`### Sheet ${i+1} · save as ${s.file}${s.added?' (added '+s.added+')':''}\n${secs}\n\n\`\`\`\n${prompt(s)}\n\`\`\`\n\n`});
fs.writeFileSync('brand/littlespring-art-pack-20.md',md);
fs.writeFileSync(PLAN,JSON.stringify({grid:[4,2],sheets:sheets.map(s=>Object.assign({file:s.file},s.added?{added:s.added}:{},{cells:s.cells.map(k=>({pic:k,n:(used[k]||[]).length}))}))},null,1)+'\n');
if(old.length&&sheets.length>firstNew){console.log('NEW SHEETS:');sheets.slice(firstNew).forEach((s,i)=>console.log(`\nSheet ${firstNew+i+1} · save as ${s.file}\n${prompt(s)}`))}
console.log(sheets.length,'sheets',Object.keys(used).length,'photos,',names.filter(n=>fpKey(n)).length,'of',total,'eating-out foods covered; everyday',gpCount.plain,'of',plain.length,'store',gpCount.store,'of',store.length);
