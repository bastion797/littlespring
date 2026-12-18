/* Copy of the recipe dish-type guesser (how each dish is served) used only to word the art prompts. */
/* Littlespring · Recipe pictures (15.10). Every recipe gets a little drawing in the app's cozy sticker style
   (cocoa outline, warm colors), made in code from the dish type and its main ingredients. No image files, no services.
   rxPicSVG(r) → SVG text; rxPicURL(r) → data: URL (cached). r needs id, name and ing ([{n}] or ["name"]). Also used by recipe.html. */
(function(){
const O='#5b3b2b',SW=2.4;let curS=1; // pieces drawn bigger keep the same outline width
const hash=s=>{let h=5381;s=String(s);for(let i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))|0;return h>>>0};
function rng(seed){let a=seed||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const f1=n=>Math.round(n*10)/10;
const st=(w)=>` stroke="${O}" stroke-width="${f1((w||SW)/curS*100)/100}" stroke-linejoin="round" stroke-linecap="round"`;
const P=(d,f,w)=>`<path d="${d}" fill="${f}"${w===0?'':st(w)}/>`;
const C=(x,y,r,f,w)=>`<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="${f}"${w===0?'':st(w)}/>`;
const E=(x,y,rx,ry,f,w)=>`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${f}"${w===0?'':st(w)}/>`;
const L=(d,c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
// outlined thick line: cocoa underlay + colored line on top (shrimp, noodles, peppers, onion rings)
const TL=(d,c,w)=>L(d,O,w+SW*1.6/curS)+L(d,c,w);
const HI=(x,y,rx,ry)=>`<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="#fff" opacity=".55"/>`;
const G=(x,y,s,a,inner)=>`<g transform="translate(${f1(x)} ${f1(y)}) rotate(${Math.round(a)}) scale(${f1(s*100)/100})">${inner}</g>`;

/* ---------- little pieces of food, drawn around (0,0), about 16 px wide ---------- */
const PC={
 leaf:c=>P('M-9 2C-7-8 5-9 9-3C5 5-3 8-9 2Z',c||'#7cb66a')+L('M-7 1.5Q0-1 7-2.6',O,1.2),
 kale:()=>P('M-9 3C-9-3-6-8 0-8C2-10 6-8 6-5C9-5 10 0 8 2C9 5 5 8 2 6C-1 9-7 8-9 3Z','#4f8a4a')+L('M-7 3Q0 0 6-4',O,1.2),
 spinach:()=>P('M-8 3C-8-5 0-9 8-4C6 3 0 7-8 3Z','#3f8a4c')+L('M-6 2Q1-1 6-3',O,1.1),
 lettuce:()=>P('M-10 4C-10-2-7-4-5-6C-3-9 2-9 4-6C7-7 10-3 9 1C10 4 6 7 2 5C-1 8-7 8-10 4Z','#a6d47e')+L('M-7 3Q0 0 7-2',O,1.1),
 arugula:()=>P('M-9 1C-6-2-6-6-2-5C-1-8 3-7 3-4C6-5 9-2 8 1C5 3-3 3-9 1Z','#5f9e4f'),
 tomato:()=>C(0,0,7,'#e4553f')+C(0,0,4.2,'#f38c6b',0)+C(-1.6,-1,1,'#fde6a2',0)+C(1.8,-.2,1,'#fde6a2',0)+C(0,2,1,'#fde6a2',0)+HI(-3,-3.5,1.8,1),
 cherry:()=>C(0,0,6,'#e2483a')+HI(-2.2,-2.4,1.8,1.1)+L('M0-5Q1-9 4-10',O,1.4),
 egg:()=>E(0,0,8.5,6.8,'#fffaf0')+C(0,.4,3.9,'#f7b733')+HI(-1.2,-.8,1.2,.8),
 fegg:()=>P('M-12 0C-13-7-5-11 1-10C8-12 13-6 11 0C12 7 4 10-2 9C-8 10-12 6-12 0Z','#fffaf2')+C(1,0,5,'#f7b733')+HI(-.6,-1.8,1.8,1.1),
 chicken:()=>P('M-8-5Q0-8 8-4Q10 3 6 6Q-2 8-8 5Q-10 0-8-5Z','#e9b878')+L('M-4-5L-6 5M1-6L-1 6M6-4L4 5',`#b97a43`,1.6),
 turkey:()=>P('M-7-4Q0-7 7-4Q9 2 5 5Q-2 7-7 4Q-9 0-7-4Z','#d9a46f')+C(-2,0,1,'#a86c3c',0)+C(3,-1,1,'#a86c3c',0),
 steak:()=>P('M-9-4Q-6-7 8-5Q10 0 8 4Q-4 7-9 4Q-11 0-9-4Z','#8a4b2e')+P('M-6-2Q0-4 6-2.5Q7 0 5 2Q-1 4-6 2Z','#d98579',0),
 crumble:()=>C(-3,0,3.2,'#8c5232')+C(2.5,-1.5,2.8,'#9a5d3a')+C(1.5,2.8,2.6,'#7d4729'),
 pork:()=>P('M-8-4Q0-7 8-4Q10 2 6 5Q-2 7-8 4Q-10 0-8-4Z','#efb894')+L('M-5-1Q0 1 5-1',`#c97f5d`,1.3),
 sausage:()=>C(0,0,6,'#b5563b')+C(0,0,3.8,'#d98a68',0)+C(-1,-1,.8,'#f3c3a6',0)+C(1.4,1,.8,'#f3c3a6',0),
 bacon:()=>TL('M-9 2Q-5-3-1 1T7 0',`#d9614a`,4)+L('M-9 2Q-5-3-1 1T7 0',`#f6c7a8`,1.4),
 ham:()=>P('M-7-5H7Q9-5 9-3V4Q9 6 7 6H-7Q-9 6-9 4V-3Q-9-5-7-5Z','#f29c9a')+L('M-6-2H6',`#fbd3cf`,1.3),
 shrimp:()=>TL('M6-4A6.5 6.5 0 1 0 5 5',`#f6956a`,6)+L('M-1-6.6L-1-3.6M-5.6-2L-3-1M-5 4L-2.6 2.6',`#fff`,1.1)+P('M5 5L9 8 8 3Z','#f2794e',1.4),
 salmon:()=>P('M-10-5Q0-8 10-5Q12 0 10 5Q0 8-10 5Q-12 0-10-5Z','#f4895f')+L('M-5-6L-7 6M0-6.5L-2 6.5M5-6L3 6',`#fde2d0`,1.4),
 fish:()=>P('M-10-5Q0-8 10-5Q12 0 10 5Q0 8-10 5Q-12 0-10-5Z','#f7efe3')+L('M-5-5Q-3 0-5 5M1-6Q3 0 1 6',`#e2cfb3`,1.4)+P('M-9-5Q0-7 9-5','none',0),
 tuna:()=>C(-2,0,3.6,'#d9a094')+C(3,-1,3,'#e2b0a4')+C(1,3,2.6,'#cc8d80'),
 smoked:()=>TL('M-8 3Q-4-4 0 1T8-1',`#f7936d`,5)+L('M-6 1Q-3-2 0 1',`#fde2d0`,1),
 tofu:c=>P('M-6-3L-2-7H8L4-3Z',c?'#f7d79a':'#fff6e0')+P('M-6-3H4V7H-6Z',c||'#fbeccb')+P('M4-3L8-7V3L4 7Z',c?'#d9a95c':'#eedcb4'),
 tempeh:()=>P('M-7-4H7V5H-7Z','#c99a5b')+C(-3,-1,1,'#9a6c3a',0)+C(2,1,1,'#9a6c3a',0)+C(4,-2,.9,'#9a6c3a',0)+C(-1,3,.9,'#9a6c3a',0),
 bean:c=>E(0,0,3.6,2.4,c||'#3d2a2a',1.4)+HI(-1,-1,1,.5),
 chickpea:()=>C(0,0,3.6,'#e9c27f',1.6)+L('M-1.4-2Q1-1 0 1.6','#c99a52',1),
 lentil:()=>C(-2,0,2,'#e08a4a',1.1)+C(1.8,-1,2,'#d77c3c',1.1)+C(.6,2.2,2,'#e9994f',1.1),
 edamame:()=>C(0,0,3.5,'#8cc06a',1.5)+HI(-1,-1,1,.6),
 pea:()=>C(0,0,3,'#7dbb5a',1.4)+HI(-1,-1,.9,.5),
 avocado:()=>P('M-10 4Q-6-8 10-6Q2 6-10 4Z','#c5df86')+L('M-10 4Q-6-8 10-6','#4f7a3a',2),
 broccoli:()=>P('M-1 2L-2 8H2L1 2Z','#9cc47a',1.6)+C(-4,-1,4,'#5f9e4f')+C(4,-1,4,'#5f9e4f')+C(0,-5,4.5,'#6aaa57')+C(-1,-5,1,'#8ec46e',0)+C(4,-2,.9,'#8ec46e',0),
 cauli:()=>P('M-1 2L-2 7H2L1 2Z','#cfe0a8',1.6)+C(-4,-1,4,'#f4ecd6')+C(4,-1,4,'#f4ecd6')+C(0,-5,4.5,'#fbf4e2'),
 carrot:()=>C(0,0,5.5,'#f08a3c')+C(0,0,2.6,'#f6a55f',0)+HI(-2,-2,1.2,.7),
 carrotstick:()=>P('M-9-2H8Q10 0 8 2H-9Z','#f08a3c'),
 swpot:()=>P('M-5-5H5V5H-5Z','#f0955a')+HI(-2,-2,1.5,.8),
 potato:()=>P('M-6-4Q0-7 6-4Q8 2 4 5Q-3 7-6 4Q-8 0-6-4Z','#f3d894')+C(-2,-1,.8,'#c9a55e',0)+C(2,1,.8,'#c9a55e',0),
 squash:()=>P('M-5-5H5V5H-5Z','#f6b04a')+HI(-2,-2,1.5,.8),
 corn:()=>C(-2,-2,2.3,'#f7cf4b',1.3)+C(2.4,-1.4,2.3,'#f5c43a',1.3)+C(0,2.4,2.3,'#f7d35a',1.3),
 cucumber:()=>C(0,0,6,'#4f8a3f')+C(0,0,4.6,'#d4ecb4',0)+C(-1.4,0,.7,'#9cc47a',0)+C(1.4,0,.7,'#9cc47a',0)+C(0,1.4,.7,'#9cc47a',0)+C(0,-1.4,.7,'#9cc47a',0),
 zucchini:()=>C(0,0,6,'#5d8f3e')+C(0,0,4.6,'#eef3c4',0)+C(0,0,1.4,'#d6e39a',0),
 pepper:c=>TL('M-8 3Q0-6 8 2',c||'#e2483a',4),
 onion:()=>TL('M0-5A5 5 0 1 1-.1-5Z','#c79ad4',2),
 scallion:()=>C(-3,0,1.8,'#9fd07a',1.2)+C(2,-2,1.8,'#9fd07a',1.2)+C(1,3,1.8,'#9fd07a',1.2),
 mushroom:()=>P('M-7 0Q-7-7 0-7Q7-7 7 0Z','#b58a62')+P('M-3 0V5H3V0Z','#f3e4c8'),
 slaw:()=>TL('M-7 2Q-3-3 3-1','#c79ad4',1.6)+TL('M-4 4Q1 0 7 1','#cfe6a0',1.6)+TL('M-6-3Q0-5 6-4','#f6a55f',1.4),
 cabbage:()=>TL('M-7 2Q-3-3 3-1','#b37acc',1.8)+TL('M-4 4Q1 0 7 1','#c99ad8',1.8),
 kimchi:()=>P('M-7-3Q0-7 7-3Q8 3 2 5Q-5 6-7 2Z','#e86a4a')+L('M-4-2Q0 0 4-2','#f6c0a0',1.2),
 asparagus:()=>TL('M-9 3L8-3','#79b35a',3.4)+P('M6-5L10-4 8-1Z','#5f9e4f',1.2),
 greenbean:()=>TL('M-9 2Q0-3 9 0','#6fae55',3.2),
 bokchoy:()=>P('M-8 0Q-8-6 0-6Q8-6 8 0Q8 6 0 6Q-8 6-8 0Z','#5f9e4f')+P('M-8 1Q0-1 8 1Q8 5 0 5Q-8 5-8 1Z','#e9f3cf',0),
 olive:()=>C(0,0,3.8,'#5e3e5a')+C(0,0,1.4,'#c9a0a8',0),
 blueberry:()=>C(0,0,3.8,'#5b6fbf',1.5)+P('M-1-1L0-2 1-1 0 0Z','#2f3d7a',0)+HI(-1.4,-1.6,1,.6),
 raspberry:()=>C(0,0,4,'#e04a6a',1.5)+C(-1.3,-1,.8,'#f58aa0',0)+C(1.3,0,.8,'#f58aa0',0)+C(0,1.6,.8,'#f58aa0',0),
 strawberry:()=>P('M0 7C-6 3-7-3-4-5C-2-6 2-6 4-5C7-3 6 3 0 7Z','#e8414c')+P('M-4-5L-1-3 0-6 1-3 4-5 2-7H-2Z','#6aaa57',1.4)+C(-2,-1,.6,'#fde6a2',0)+C(2,0,.6,'#fde6a2',0)+C(0,3,.6,'#fde6a2',0),
 banana:()=>C(0,0,5.4,'#fbe7a1')+C(0,0,1.6,'#e9cf7a',0),
 apple:()=>P('M-9 3Q0-9 9 3Q0 5-9 3Z','#fbf0cf')+TL('M-8.4 2Q0-7.6 8.4 2','#e2483a',1.8)+C(-1,0,.8,'#7a4a32',0)+C(2,0,.8,'#7a4a32',0),
 mango:()=>P('M-5-5H5V5H-5Z','#f7b24a')+HI(-2,-2,1.5,.8),
 pineapple:()=>P('M-5-5H5V5H-5Z','#f8d860')+L('M-3-3L3 3M-3 3L3-3','#e2b43a',1),
 peach:()=>P('M-8 3Q0-10 8 3Q0 1-8 3Z','#fbc27a')+L('M-8 3Q0-10 8 3','#f08a5a',2.4),
 pear:()=>P('M-8 3Q0-10 8 3Q0 1-8 3Z','#fbf3d6')+L('M-8 3Q0-10 8 3','#b9cf5a',2.4),
 cranberry:()=>C(0,0,2.8,'#b82e45',1.3),
 lemon:c=>P('M-8 2A8 8 0 0 1 8 2Z',c||'#f8dc5a')+P('M-5.6 1A5.6 5.6 0 0 1 5.6 1Z',c?'#d7ef9a':'#fdf0a6',0)+L('M0 1V-4.2M0 1L-3.6-2.6M0 1L3.6-2.6',c?'#a8cf5a':'#f1c93e',1),
 feta:()=>P('M-3-3H3V3H-3Z','#fbfaf4',1.5),
 cheese:()=>TL('M-6 2L3-3','#f6c945',2.2)+TL('M-3 4L6 0','#f6c945',2.2),
 mozz:()=>C(0,0,4.5,'#fffdf6')+HI(-1.4,-1.6,1.4,.8),
 cottage:()=>C(-2,0,2.4,'#fffdf6',1.3)+C(2,-1,2.4,'#fffdf6',1.3)+C(0,2.4,2.4,'#fffdf6',1.3),
 almond:()=>E(0,0,4.6,2.6,'#c98d55',1.5)+L('M-2-.6Q0-1.4 2-.6','#e0ad7a',1),
 walnut:()=>P('M-5-1Q-5-5 0-4Q5-5 5-1Q5 4 0 3Q-5 4-5-1Z','#b47c4a')+L('M0-4V3','#8a5a32',1),
 pecan:()=>E(0,0,5,2.8,'#9a5a32',1.5)+L('M-3 0H3','#6e3e22',1),
 peanut:()=>E(0,0,3.6,2.6,'#e2b06a',1.3),
 seed:c=>E(0,0,1.5,.9,c||'#fbf2dc',0.8),
 herb:()=>P('M-3 1Q-2-3 2-3Q2 1-3 1Z','#4f9a4a',1),
 granola:()=>P('M-4-2L1-4 4-1 2 3-3 3Z','#c48d4c',1.4)+C(3,2,1.2,'#e2b06a',0),
 oat:()=>E(0,0,2.6,1.6,'#e9d2a4',.9),
 chip:()=>P('M0-2.8Q2.8 2 0 2.4Q-2.8 2 0-2.8Z','#4a2c22',0.8),
 nori:()=>P('M-5-5H5V5H-5Z','#2f4a3a',1.4),
 crouton:()=>P('M-4-4H4V4H-4Z','#e2b06a',1.4)+C(-1,-1,.7,'#b98042',0),
 tortchip:()=>P('M-7 5L0-7 7 5Z','#f3c75a')+C(-1,1,.8,'#e2a93a',0),
 noodle:c=>TL('M-9 0Q-6-4-3 0T3 0T9 0',c||'#f3d68f',2.4),
 broth:()=>'',
 pesto:()=>L('M-8 0Q-4-4 0 0T8 0','#6aa84f',2.4),
 drizzle:c=>L('M-12-2Q-8 3-4-2T4-2T12-2',c||'#fffaf0',2),
 hummus:()=>C(0,0,7,'#ecc98a')+L('M0 0A3 3 0 1 1 3-1','#c99a52',1.2)+C(1,1,.9,'#d9603a',0),
 tortilla:()=>'',
 bread:()=>P('M-8 6V-2Q-10-8 0-8Q10-8 8-2V6Z','#e8b86a')+P('M-6 4V-2Q-7-6 0-6Q7-6 6-2V4Z','#fbe6bb',0),
 meatball:()=>C(0,0,6,'#9a5a36')+HI(-2,-2.2,2,1.2)+C(2,2,.8,'#6e3e22',0),
 ricecake:()=>C(0,0,9,'#f3e2b8')+C(-3,-2,1,'#d9bf86',0)+C(2,1,1,'#d9bf86',0)+C(-1,3,1,'#d9bf86',0)+C(3,-3,1,'#d9bf86',0),
 cracker:()=>P('M-7-7H7V7H-7Z','#ecc479')+C(-3,-3,.8,'#c9953f',0)+C(3,-3,.8,'#c9953f',0)+C(-3,3,.8,'#c9953f',0)+C(3,3,.8,'#c9953f',0),
 cheesestick:()=>P('M-10-3H10Q12 0 10 3H-10Q-12 0-10-3Z','#fbf6e6'),
 rice:()=>E(0,0,2.6,1.3,'#eadfca',0),
 brownrice:()=>E(0,0,2.6,1.3,'#cfae7c',0),
 quinoa:()=>C(0,0,1.5,'#d8bd82',0),
};

/* ---------- what's in it: ingredient words → piece kinds ---------- */
// [regex on ingredient name, kind, role] role: p protein, b base, v veg/fruit, g garnish
const ING=[
 [/smoked salmon|lox/,'smoked','p'],[/salmon/,'salmon','p'],[/\b(cod|tilapia|halibut|white fish|fish fillet|haddock|pollock|mahi|trout|snapper)\b/,'fish','p'],[/tuna/,'tuna','p'],
 [/shrimp|prawn/,'shrimp','p'],[/turkey bacon|\bbacon\b|pancetta/,'bacon','p'],[/\bham\b|prosciutto/,'ham','p'],[/sausage|chorizo|pepperoni|salami|hot dog/,'sausage','p'],
 [/ground (beef|turkey|chicken|pork|lamb)|lean ground|\d+\/\d+ ground/,'crumble','p'],[/steak|flank|sirloin|beef|brisket|bison/,'steak','p'],
 [/chicken|wings/,'chicken','p'],[/turkey/,'turkey','p'],[/pork|lamb/,'pork','p'],
 [/tempeh/,'tempeh','p'],[/tofu/,'tofu','p'],[/hard-boiled egg/,'egg','p'],[/\beggs?\b(?! white)/,'egg','p'],
 [/edamame/,'edamame','v'],[/chickpea|garbanzo/,'chickpea','p'],[/lentil/,'lentil','p'],[/black beans?/,'bean','p'],[/kidney|red beans/,'bean:#8e3b36','p'],[/pinto|refried/,'bean:#b07a5a','p'],[/white beans|cannellini|navy beans|great northern/,'bean:#f1e6cf','p'],
 [/cottage cheese/,'cottage','p'],[/meatball/,'meatball','p'],[/rice cakes?/,'ricecake','b'],[/cracker/,'cracker','b'],[/string cheese|cheese stick/,'cheesestick','p'],
 [/brown rice|wild rice/,'brownrice','b'],[/\brice\b(?! (vinegar|noodle|paper|cake|wine|flour))|risotto|arborio/,'rice','b'],[/quinoa|couscous|farro|bulgur|barley|freekeh/,'quinoa','b'],
 [/noodle|spaghetti|linguine|soba|udon|ramen|lo mein|fettuccine|pasta|penne|rotini|fusilli|farfalle|rigatoni|orzo|macaroni|lasagna|ziti|shells/,'noodle','b'],
 [/kimchi/,'kimchi','v'],[/kale|collard/,'kale','v'],[/spinach/,'spinach','v'],[/arugula/,'arugula','v'],[/romaine|lettuce|mixed greens|salad greens|spring mix|butter lettuce/,'lettuce','v'],
 [/bok choy/,'bokchoy','v'],[/broccoli/,'broccoli','v'],[/cauliflower/,'cauli','v'],[/brussels/,'broccoli','v'],
 [/sweet potato|yam/,'swpot','v'],[/butternut|pumpkin|acorn squash|kabocha/,'squash','v'],[/potato|fries|hash brown/,'potato','v'],
 [/carrot.*stick|veggie sticks/,'carrotstick','v'],[/carrot/,'carrot','v'],[/corn(?!starch|meal| tortilla|flake)/,'corn','v'],[/cucumber/,'cucumber','v'],[/zucchini|summer squash/,'zucchini','v'],
 [/asparagus/,'asparagus','v'],[/green beans?|haricot/,'greenbean','v'],[/snap peas|snow peas|\bpeas\b/,'pea','v'],
 [/yellow (bell )?pepper|orange (bell )?pepper/,'pepper:#f6c12f','v'],[/green (bell )?pepper|poblano|green chiles|jalape/,'pepper:#6fae55','v'],[/(red )?bell pepper|roasted red pepper|red pepper(?! flakes)|peppers\b/,'pepper','v'],
 [/red onion|pickled onion/,'onion','v'],[/green onion|scallion|chive/,'scallion','g'],
 [/mushroom|shiitake|portobello/,'mushroom','v'],[/coleslaw|slaw/,'slaw','v'],[/cabbage/,'cabbage','v'],
 [/cherry tomato|grape tomato|tomato(?!.*(sauce|paste|puree|crushed|diced|juice|soup))|pico/,'tomato','v'],[/olive(?! oil)/,'olive','g'],
 [/avocado|guacamole/,'avocado','v'],
 [/blueberr/,'blueberry','v'],[/raspberr/,'raspberry','v'],[/strawberr/,'strawberry','v'],[/mixed berries|berries|blackberr/,'blueberry,raspberry','v'],[/cherries|cherry(?! tomato)/,'cherry','v'],[/cranberr|pomegranate/,'cranberry','g'],
 [/banana/,'banana','v'],[/apple(?! cider| juice| vinegar)/,'apple','v'],[/mango/,'mango','v'],[/pineapple/,'pineapple','v'],[/peach|nectarine/,'peach','v'],[/pear\b|pears/,'pear','v'],
 [/feta|goat cheese|blue cheese|queso fresco|cotija/,'feta','g'],[/mozzarella|burrata|bocconcini/,'mozz','g'],[/cheddar|shredded cheese|monterey|jack|swiss|provolone|american cheese|colby|gruyere|parmesan|pecorino/,'cheese','g'],
 [/almond(?! milk| butter| flour| extract)/,'almond','g'],[/walnut/,'walnut','g'],[/pecan/,'pecan','g'],[/peanuts|cashews|mixed nuts|pistachio/,'peanut','g'],
 [/sesame seeds|hemp seeds|sunflower seeds|pumpkin seeds|pepitas/,'seed','g'],[/chia/,'seed:#4a3a3a','g'],
 [/granola/,'granola','g'],[/rolled oats|oats|oatmeal/,'oat','b'],[/chocolate chip|dark chocolate|cacao nib/,'chip','g'],[/coconut flakes|shredded coconut/,'seed:#fffaf0','g'],
 [/hummus/,'hummus','v'],[/pesto/,'pesto','g'],[/croutons/,'crouton','g'],[/tortilla chips/,'tortchip','g'],[/nori|seaweed/,'nori','g'],
 [/cilantro|parsley|basil|dill|mint|herbs/,'herb','g'],[/lime(?! juice)/,'lemon:#a8d45a','g'],[/lemon(?! juice| zest| pepper)/,'lemon','g'],
];
const FRUIT=/blueberr|raspberr|strawberr|berries|cherr|banana|mango|pineapple|peach|pear|apple|pumpkin|kiwi|orange/;
function ingNames(r){return (r.ing||[]).map(i=>String(typeof i==='string'?i:(i&&(i.en||i.n))||'').toLowerCase())}
function kindsOf(r){const out=[],seen=new Set();
 for(const n of ingNames(r)){for(const [re,k,role] of ING)if(re.test(n)){k.split(',').forEach(kk=>{if(!seen.has(kk)){seen.add(kk);out.push({k:kk,role})}});break}}
 return out}

/* ---------- what kind of dish: name words → how it's served ---------- */
const DISH=[
 ['scoop',/sundae|nice cream|ice cream|frozen yogurt(?! bark| berry bark| bites)|sorbet/],
 ['glass',/smoothie|shake|latte|lemonade|frappe|juice|\blassi\b|horchata|cooler|spritzer|cocoa\b|hot chocolate|\bmilk\b(?!.*(oat|bowl))/],
 ['jar',/overnight oats|overnight|parfait|chia pudding|chia seed pudding|pudding|yogurt cup/],
 ['soup',/soup|(?<!sweet )\bchili\b(?![- ](lime|cheese|garlic|sauce|crisp|oil))|stew|chowder|ramen|pho\b|broth|gumbo|bisque|curry|dal\b|dahl|congee|posole|pozole|minestrone|gazpacho|tikka|masala|korma|oatmeal|porridge|grits/],
 ['pizza',/pizza|flatbread/],
 ['taco',/taco|tostada/],
 ['wrap',/wrap|burrito|quesadilla|enchilada|roll-up|crepe|gyro|shawarma|fajita/],
 ['burger',/burger|slider|sloppy/],
 ['sandwich',/sandwich|sub\b|hoagie|panini|melt|pita|bagel|grilled cheese|blt/],
 ['toast',/toast|bruschetta|crostini/],
 ['stack',/pancake|waffle|french toast|crepes/],
 ['muffin',/muffin|cupcake/],
 ['cookie',/cinnamon roll|sticky bun|cookie|biscotti|brownie|blondie|\bbars?\b|bites|(?<!meat)balls|energy|truffle|fudge|bark\b|granola\b/],
 ['pie',/\bpie\b|\btart\b|(apple|berry|peach|pear|cherry|fruit) crisp|cobbler|cheesecake|(?<!rice |crab |tuna |salmon |fish |potato )cakes?\b|bread pudding|banana bread|(?<!meat)loaf|scone|galette/],
 ['pasta',/pasta|spaghetti|linguine|penne|rotini|fusilli|farfalle|rigatoni|orzo|mac\b|macaroni|noodles|fettuccine|alfredo|carbonara|bolognese|ziti|gnocchi|lo mein|soba/],
 ['tray',/sheet-pan|sheet pan|traybake|casserole|bake\b|baked|lasagna|enchiladas|frittata|egg muffins|egg bites|stuffed|roasted/],
 ['pan',/stir-fry|stir fry|skillet|scramble|hash|shakshuka|fried rice|saute|sauté|lo mein|pad thai|fajitas|omelet|frittata|one-pan|teriyaki|kung pao|chow mein/],
 ['bowl',/bowl|salad|poke|buddha|grain|slaw|yogurt|acai|bibimbap/],
];
function dishOf(r){const full=String(r.en||r.name||'').toLowerCase();const head=full.split(/\s+(with|over|and side|on)\s+/)[0];if(head!==full){const d=dishOf1(Object.assign({},r,{en:head,id:''}),true);if(d)return d}return dishOf1(r)}
function dishOf1(r,strict){const n=String(r.en||r.name||'').toLowerCase()||String(r.id||'').replace(/-/g,' ');
 if(/skillet/.test(n))return 'pan';
 if(/\bcups\b/.test(n)&&/oat|egg|muffin/.test(n))return 'muffin';
 if(r.meal==='s'&&/\bbites\b/.test(n)&&/tuna|cucumber|chicken|turkey|egg/.test(n))return 'snack';
 if(/snack box|hummus with veggies|roasted almonds|deviled eggs|with veggies$/.test(n)||r.meal==='s'&&/\bdip\b|\b(and|with) (crunchy )?(veggies|apple|pear|celery|carrots)|trail mix|rice cakes?|crackers|string cheese|edamame with|roasted chickpeas|hard-boiled eggs and/.test(n))return 'snack';
 if(/\bbowls?\b/.test(n)&&!/soup|chili|stew|curry|ramen|pho\b|oatmeal|porridge|smoothie/.test(n))return 'bowl';
 for(const [d,re] of DISH)if(re.test(n))return d;
 if(strict)return null;
 const ing=ingNames(r).join(' ');if(/protein powder|frozen banana|ice cubes/.test(ing)&&/milk|kefir/.test(ing))return 'glass';
 return r.meal==='s'?'snack':'plate'}

/* ---------- colors ---------- */
const BG=['#fdeedd','#e7f3e2','#fde4d6','#fbf0c9','#e2eef6','#f8e2e7','#efe6f6'];
const VESSEL=['#f6e6cf','#a9c79a','#e08a5f','#9cc3d8','#f3c86b','#e9a3a8','#fffaf2'];
function liquidOf(r,d){return liq1(String(r.en||r.name||'').toLowerCase(),d,true)||liq1(ingNames(r).join(' '),d)}
function liq1(n,d,nameOnly){
 if(d==='glass'){if(/chocolate|cocoa|mocha/.test(n))return '#9a6a48';if(/coffee|latte|cold brew/.test(n))return '#c49a72';if(/green|spinach|kale|matcha|avocado/.test(n))return '#a6cf72';if(/strawberr|raspberr|cherr|beet|watermelon/.test(n))return '#f28aa0';if(/blueberr|mixed berr|acai|berry/.test(n))return '#a1609e';if(/mango|peach|orange|pineapple|pumpkin|carrot/.test(n))return '#f9b24e';if(/peanut|almond butter|banana|oat/.test(n))return '#efd29b';return nameOnly?null:'#f6e3c7'}
 if(/oatmeal|porridge|oats|grits|congee/.test(n))return '#ecd5a4';
 if(/lentil|dal\b/.test(n))return '#eb9a45';
 if(/tomato|tortilla soup|minestrone|marinara|gazpacho|chili|tikka|masala/.test(n))return '#d9573f';if(/lentil|dal\b|curry|pumpkin|squash|carrot|sweet potato/.test(n))return '#eb9a45';
 if(/green|pea soup|pesto|spinach|kale|broccoli/.test(n))return '#8cbf62';if(/chowder|cream|coconut|potato|corn|white bean|alfredo/.test(n))return '#f6ebd2';if(/miso|ramen|pho|broth|noodle|chicken soup/.test(n))return '#f1c77a';if(/black bean|beef|stew|mushroom/.test(n))return '#a2603a';return nameOnly?null:'#eaa55c'}

/* ---------- layout helpers ---------- */
// spread a cluster of pieces around (cx,cy) inside an ellipse of radius rx,ry
function cluster(R,k,cx,cy,rx,ry,n,s){let o='';const [kk,col]=k.split(':');const fn=PC[kk];if(!fn)return '';
 for(let i=0;i<n;i++){const a=R()*Math.PI*2,d=Math.sqrt(R()),sc=s*(.85+R()*.3);curS=Math.max(1,sc);const inner=fn(col);curS=1;o+=G(cx+Math.cos(a)*rx*d,cy+Math.sin(a)*ry*d,sc,R()*360-180,inner)}return o}
function sprinkle(R,k,cx,cy,rx,ry,n,s){return cluster(R,k,cx,cy,rx,ry,n,s)}
const baseOf=K=>K.find(x=>x.role==='b');
function pick(K,role,max){return K.filter(x=>x.role===role).slice(0,max)}
function mainPieces(K){const p=pick(K,'p',2),v=pick(K,'v',4),g=pick(K,'g',2);return {p,v,g}}
const baseFill=b=>!b?null:{rice:'#fffaf0',brownrice:'#ead4ad',quinoa:'#efdcaa',noodle:'#f3d68f',oat:'#ecd5a4'}[b.k];

// pieces arranged in sections over an oval (buddha-bowl style)
function sections(R,K,cx,cy,rx,ry,s){const {p,v,g}=mainPieces(K);const groups=[...p,...v].slice(0,5);let o='';
 if(!groups.length)groups.push({k:'lettuce'},{k:'tomato'},{k:'cucumber'});
 const n=groups.length,a0=-Math.PI/2+R()*.6-.3;
 groups.forEach((x,i)=>{const a=a0+i*2*Math.PI/n,d=n===1?0:.5;const big=x.role==='p';const small=/bean|chickpea|lentil|corn|pea|edamame|blueberry|cranberry|olive|seed|herb|scallion/.test(x.k);
  o+=cluster(R,x.k,cx+Math.cos(a)*rx*d,cy+Math.sin(a)*ry*d,rx*(n===1?.55:.26),ry*(n===1?.55:.3),small?8:big?5:4,s*(small?1:big?1.35:1.2))});
 g.forEach(x=>{o+=sprinkle(R,x.k,cx,cy,rx*.75,ry*.7,/seed|herb|scallion|chip|cranberry/.test(x.k)?9:4,s*.95)});
 return o}
// groups side by side across the top of a heaped bowl (poke-bowl style)
function rows(R,K,cx,cy,w,h,s){const {p,v,g}=mainPieces(K);const L=[...v.slice(0,3),...p.slice(0,1)];let o='';if(!L.length)L.push({k:'tomato'},{k:'cucumber'});
 // protein in the middle, on top
 const order=L.length>2?[L[0],L[1],L[2]]:L;const n=order.length;const prot=p[0];
 order.forEach((x,i)=>{const t=n===1?0:(i/(n-1))*2-1,xx=cx+t*w*.78,yy=cy+Math.abs(t)*h*.55;const small=/bean|chickpea|lentil|corn|pea|edamame|blueberry|cranberry|olive|seed|herb|scallion/.test(x.k);
  o+=cluster(R,x.k,xx,yy,w*.22,h*.35,small?10:5,s*(small?1.05:1.25))});
 if(prot&&order.indexOf(prot)<0){const big=/salmon|fish|steak/.test(prot.k);o+=cluster(R,prot.k,cx,cy-h*.25,w*.25,h*.25,big?2:5,s*(big?1.7:1.35))}
 g.forEach(x=>{o+=sprinkle(R,x.k,cx,cy,w*.8,h*.5,/seed|herb|scallion|chip|cranberry/.test(x.k)?10:4,s*.95)});return o}
// food heaped above a bowl's rim
function mound(cx,cy,rx,ry,fill){return P(`M${cx-rx*.94} ${cy}Q${cx-rx*.7} ${cy-ry*2.4} ${cx} ${cy-ry*2.3}Q${cx+rx*.7} ${cy-ry*2.4} ${cx+rx*.94} ${cy}Z`,fill)+E(cx,cy,rx,ry,fill,0)}
function greensBed(R,cx,cy,rx,ry){let o='';for(let i=0;i<16;i++){const a=R()*Math.PI,d=.3+R()*.7;o+=G(cx+Math.cos(a)*rx*.85*d*(R()<.5?-1:1),cy-Math.sin(a)*ry*1.6*d+4,1.5,R()*360,R()<.5?PC.lettuce():PC.leaf('#8cc86a'))}return o}

/* ---------- vessels and dishes, drawn in a 160×160 box ---------- */
function steam(x,y){return L(`M${x-10} ${y}q-4-6 0-12t0-12M${x} ${y-3}q-4-6 0-12t0-12M${x+10} ${y}q-4-6 0-12t0-12`,'#fff',2.6)}
function plate(cx,cy,rx,ry,col){return E(cx,cy+3,rx,ry,'#e9dccb')+E(cx,cy,rx,ry,col||'#fffaf2')+E(cx,cy,rx*.72,ry*.68,'none',1.4).replace(`stroke="${O}"`,'stroke="#e6d6c0"')}
function bowlBack(cx,cy,rx,ry,fill){return E(cx,cy,rx,ry,fill)}
function bowlFront(cx,cy,rx,ry,col,depth){return P(`M${cx-rx} ${cy}A${rx} ${ry} 0 0 0 ${cx+rx} ${cy}Q${cx+rx-4} ${cy+depth} ${cx} ${cy+depth}Q${cx-rx+4} ${cy+depth} ${cx-rx} ${cy}Z`,col)+
 P(`M${cx-16} ${cy+depth-1}L${cx-14} ${cy+depth+6}H${cx+14}L${cx+16} ${cy+depth-1}`,col)+HI(cx-rx*.62,cy+depth*.38,4,7).replace('/>',` transform="rotate(-24 ${cx-rx*.62} ${cy+depth*.38})"/>`)}

const DRAW={
 bowl(R,r,K,v){const cx=80,cy=84,rx=60,ry=17;const b=baseOf(K);const yog=/yogurt|acai|parfait|cottage/.test(r._n)&&!/salad|chicken|egg|tuna/.test(r._n);
  let o=E(cx,cy,rx,ry,'#e9dccb');
  if(yog){o+=mound(cx,cy,rx,ry*.85,'#fbf8f2')+(/cottage/.test(r._n)?cluster(R,'cottage',cx,cy-8,rx*.6,ry*.6,8,1.1):'');const {v,g}=mainPieces(K);const L=[...v,...g].slice(0,4);if(!L.length)L.push({k:'blueberry'},{k:'granola'});
   L.forEach((x,i)=>{const t=L.length===1?0:(i/(L.length-1))*2-1;o+=cluster(R,x.k,cx+t*38,cy-10-(1-Math.abs(t))*4,12,5,7,1.3)})}
  else{const leafy=K.some(x=>/lettuce|spinach|kale|arugula/.test(x.k)),slaw=K.some(x=>/slaw|cabbage/.test(x.k));const bf=baseFill(b);o+=mound(cx,cy,rx,ry,bf||(leafy?'#9fcf7e':slaw?'#eef3d6':'#f6e6c4'));if(b&&b.k!=='oat')o+=cluster(R,b.k,cx,cy-14,rx*.75,ry*1.2,26,1.4);else if(!b&&leafy)o+=greensBed(R,cx,cy-10,rx*.9,ry);else if(!b&&slaw)o+=cluster(R,'slaw',cx,cy-12,rx*.7,ry*1.1,12,1.3);
   o+=rows(R,K,cx,cy-20,rx*.75,ry*1.1,1.1)}
  return o+bowlFront(cx,cy,rx,ry,v,44)},
 plate(R,r,K){const cx=80,cy=96;let o=plate(cx,cy,70,30);const b=baseOf(K);const {p,v,g}=mainPieces(K);const prot=p[0];
  if(b){o+=P(`M${cx-50} ${cy-4}Q${cx-48} ${cy-30} ${cx-22} ${cy-28}Q${cx+2} ${cy-28} ${cx+4} ${cy-4}Q${cx-22} ${cy+8} ${cx-50} ${cy-4}Z`,baseFill(b))+cluster(R,b.k,cx-23,cy-14,18,9,b.k==='noodle'?7:18,1.3)}
  if(prot){const big=/salmon|fish|steak|smoked/.test(prot.k);o+=cluster(R,prot.k,b?cx+24:cx-14,cy-12,big?14:18,big?5:8,big?3:6,big?2.5:1.9)}
  const vv=v.slice(0,3);vv.forEach((x,i)=>{const t=vv.length===1?0:i/(vv.length-1);o+=cluster(R,x.k,b?cx-34+t*70:cx+22+t*14-(prot?0:30),b?cy+12-(i===1?0:4):cy-18+i*12,14,6,/bean|chickpea|corn|pea|blueberry/.test(x.k)?9:4,1.75)});
  if(!prot&&!v.length&&!b)o+=sections(R,K,cx,cy-8,40,12,1.3);
  g.forEach(x=>{o+=sprinkle(R,x.k,cx,cy-8,42,12,6,.95)});return o},
 soup(R,r,K,v){const cx=80,cy=74,rx=60,ry=19;const liq=liquidOf(r,'soup');let o=steam(80,46)+bowlBack(cx,cy,rx,ry,liq)+E(cx-14,cy-4,20,5,'#fff',0).replace('fill="#fff"','fill="#fff" opacity=".22"');
  const {p,v:vv,g}=mainPieces(K);[...p,...vv].slice(0,4).forEach((x,i)=>{o+=cluster(R,x.k,cx-33+i*22,cy-2+(i%2?-5:3),11,5,/bean|chickpea|lentil|corn|pea/.test(x.k)?5:3,1.15)});
  if(/oat|porridge/.test(r._n)){o+=cluster(R,'oat',cx,cy,40,10,10,1)}
  g.forEach(x=>{o+=sprinkle(R,x.k,cx,cy-2,36,8,5,.8)});return o+bowlFront(cx,cy,rx,ry,v,46)},
 glass(R,r,K){const liq=liquidOf(r,'glass');const fr=K.filter(x=>FRUIT.test(x.k));let o=L('M96 30L88 64','#f6a3b5',5).replace('stroke="#f6a3b5"','stroke="'+O+'"').replace('stroke-width="5"','stroke-width="8.8"')+L('M96 30L88 64','#f6a3b5',5)+
  P('M50 48H110L102 136Q101 142 95 142H65Q59 142 58 136Z','#eef6f8')+P('M53 58H107L101 134Q100 138 95 138H65Q60 138 59 134Z',liq,0)+P('M53 58Q66 54 80 58T107 58','none',0)+E(80,58,27,4,'#fff',0).replace('fill="#fff"','fill="#fff" opacity=".35"')+
  P('M50 48H110L102 136Q101 142 95 142H65Q59 142 58 136Z','none')+HI(64,96,3,24);
  const top=fr[0]?fr[0].k:(/chocolate|cocoa/.test(r._n)?'chip':'banana');o+=G(102,46,1.2,0,PC[top.split(':')[0]]?PC[top.split(':')[0]]():'');
  if(/protein|whip|shake/.test(r._n))o+=P('M56 50Q60 38 70 42Q74 32 84 38Q94 32 98 42Q106 40 104 50Z','#fffaf2');return o},
 jar(R,r,K){const chia=/chia/.test(r._n);let o=P('M48 50H112V132Q112 142 102 142H58Q48 142 48 132Z','#eef6f8')+P('M51 96H109V131Q109 139 101 139H59Q51 139 51 131Z',chia?'#efe4d0':'#fbf8f2',0)+P('M51 70H109V96H51Z',chia?'#efe4d0':'#ecd5a4',0)+(chia?cluster(R,'seed:#4a3a3a',80,104,26,30,46,1.3):cluster(R,'oat',80,84,24,9,10,1.2))+(chia?'':cluster(R,'oat',80,84,24,9,6,1.2));
  const fr=K.filter(x=>x.role==='v'||x.role==='g').slice(0,3);if(!fr.length)fr.push({k:'blueberry'},{k:'banana'});
  o+=P('M51 58H109V70H51Z',/chocolate|cocoa/.test(r._n)?'#9a6a48':'#f4c7cf',0);fr.forEach((x,i)=>{o+=cluster(R,x.k,62+i*18,56,9,4,3,.95)});
  o+=P('M48 50H112V132Q112 142 102 142H58Q48 142 48 132Z','none')+P('M46 38H114V50H46Z','#c9a97a')+L('M52 44H108','#a8875a',1.4)+HI(57,108,3,20);return o},
 pan(R,r,K){const cx=74,cy=88;let o=P('M128 82L154 74Q158 74 158 78L156 82L130 92Z','#c0704a')+E(cx,cy+4,60,30,'#8f6a5a')+E(cx,cy,60,30,'#b5917f')+E(cx,cy-1,52,25,'#7a5e52',0);
  const b=baseOf(K);if(b)o+=E(cx,cy-2,44,19,baseFill(b),0)+cluster(R,b.k,cx,cy-2,38,14,16,1);
  if(/scramble|omelet|frittata|shakshuka/.test(r._n)){o+=/shakshuka/.test(r._n)?E(cx,cy-2,46,20,'#d9573f',0)+cluster(R,'fegg',cx,cy-2,26,8,3,1):E(cx,cy-2,44,19,'#f8da78',0)+cluster(R,'fegg',cx,cy-2,10,3,1,.01)}
  o+=sections(R,K,cx,cy-4,42,16,1.35);return o},
 tray(R,r,K){if(/muffin|egg bite|egg cup/.test(r._n))return DRAW.muffin(R,r,K);
  if(/lasagna|casserole|enchilada|bake\b|baked (ziti|pasta|oat)/.test(r._n)&&!/sheet/.test(r._n)){let o=P('M18 62H142V118Q142 128 132 128H28Q18 128 18 118Z','#e08a5f')+P('M26 66H134V112H26Z',/lasagna|enchilada|ziti/.test(r._n)?'#e46a48':'#ecc479',1.6)+cluster(R,'cheese',80,88,44,16,14,1.3);return o+sections(R,K,80,88,44,14,1)}
  let o=P('M30 60Q31 54 38 54H122Q129 54 130 60L142 116Q143 124 135 124H25Q17 124 18 116Z','#b9c4c8')+P('M37 63Q38 60 42 60H118Q122 60 123 63L133 112Q134 117 129 117H31Q26 117 27 112Z','#d5dde0',1.6);
  const {p,v,g}=mainPieces(K);const L=[...p,...v].slice(0,4);if(!L.length)L.push({k:'potato'},{k:'broccoli'});
  const slots=[[62,76],[100,76],[58,100],[102,100]];L.forEach((x,i)=>{const big=x.role==='p'&&/salmon|fish|steak/.test(x.k);o+=cluster(R,x.k,slots[i][0],slots[i][1],big?12:16,big?6:8,big?2:6,big?1.8:1.35)});
  g.forEach(x=>{o+=sprinkle(R,x.k,80,88,44,20,7,.95)});return o},
 taco(R,r,K){let o=plate(80,110,68,22);const {p,v,g}=mainPieces(K);const fill=[...p,...v].slice(0,3);
  [[44,98,-10],[80,90,0],[116,98,10]].forEach(([x,y,a],i)=>{let t=P('M-24 10Q-26-14 0-16Q26-14 24 10Z','#f3d27a');
   t+=cluster(R,'lettuce',0,-14,16,3,3,.9);fill.forEach((f,j)=>{t+=cluster(R,f.k,-10+j*10,-14,7,3,2,.85)});
   t+=P('M-24 10Q-26-6 0-8Q26-6 24 10Z','#f6dc8e')+L('M-16 4Q0-2 16 4','#e8be5a',1.2);o+=G(x,y,1.25,a,t)});
  g.forEach(x=>{o+=sprinkle(R,x.k,80,74,40,6,4,.8)});return o},
 wrap(R,r,K){let o=plate(80,104,68,26);const {p,v}=mainPieces(K);const f=[...p,...v].slice(0,3);if(!f.length)f.push({k:'lettuce'},{k:'chicken'});
  const half=(x,y,a)=>{let t=P('M-30 18L-30-6Q-30-24 -12-24H12Q30-24 30-6V18Z','#f3dca5')+E(0,-14,28,14,'#f7e7bd');
   t+=E(0,-14,21,10,'#a6d47e',1.4);f.forEach((q,j)=>{t+=cluster(R,q.k,-8+j*8,-14,10,5,3,.75)});return G(x,y,1,a,t)};
  if(/quesadilla/.test(r._n))return o+G(80,92,1,0,P('M-50 14L0-30 50 14Z','#f3d27a')+L('M-34 8L0-18 34 8','#f6c945',3)+C(-10,0,2,'#e2b43a',0)+C(14,-4,2,'#e2b43a',0))+G(84,96,1,0,P('M-46 14L-4-24 42 14Z','#f6dc8e')+C(4,2,2,'#e2b43a',0));
  return o+half(56,98,-10)+half(106,98,10)},
 burger(R,r,K){let o=plate(80,116,64,20);const p=pick(K,'p',1)[0];
  o+=P('M38 102H122Q124 112 114 114H46Q36 112 38 102Z','#e8b86a')+P('M34 96Q40 90 80 92Q120 90 126 96Q126 102 80 102Q34 102 34 96Z','#8cc864')+P('M40 82H120Q126 94 80 94Q34 94 40 82Z',p&&p.k==='salmon'?'#f4895f':p&&p.k==='chicken'?'#e9b878':p&&/tofu|tempeh|bean|chickpea|lentil/.test(p.k)?'#c48a4c':'#8a4b2e')+
   P('M42 80H118L112 86H48Z','#f6c945')+P('M38 78Q38 42 80 42Q122 42 122 78Z','#ecb15e')+C(66,56,1.4,'#fffaf0',0)+C(84,52,1.4,'#fffaf0',0)+C(98,60,1.4,'#fffaf0',0)+C(74,64,1.4,'#fffaf0',0)+HI(56,56,8,4);return o},
 sandwich(R,r,K){let o=plate(80,110,68,24);const {p,v}=mainPieces(K);const f=[...p,...v].slice(0,3);
  if(/bagel/.test(r._n)){o+=E(80,94,48,22,'#e4a95a')+E(80,90,46,19,'#f2dfb8',1.6);if(/salmon|lox/.test(r._n))o+=cluster(R,'smoked',80,88,30,10,4,1.2);f.forEach((x,i)=>{o+=cluster(R,x.k,60+i*20,88,8,5,2,.9)});return o+E(80,90,10,5,'#e9dccb')+sprinkle(R,'seed',80,88,30,10,10,1)}
  if(/pita/.test(r._n)){o+=G(80,96,1,-6,P('M-44 16Q-48-30 0-30Q48-30 44 16Z','#f0d29a')+cluster(R,'lettuce',0,-28,30,4,4,1)+f.map((x,j)=>cluster(R,x.k,-20+j*20,-30,10,3,2,.9)).join('')+P('M-44 16Q-46-12 0-12Q46-12 44 16Z','#f5dea8'));return o}
  const tri=(x,y,a)=>{let t=P('M-34 20L0-30 34 20Z','#f3d9a8');const lay=[['#8cc864',4],['#e9b878',4]];if(f[0])lay[1][0]={chicken:'#e9b878',turkey:'#f1c9a0',ham:'#f29c9a',tuna:'#e2b0a4',egg:'#fdf0a6',bacon:'#e2775a',tofu:'#fbeccb',steak:'#a65a3a',salmon:'#f4895f',smoked:'#f7936d'}[f[0].k]||'#e9b878';
   t+=P('M-38 22H38V28H-38Z',lay[1][0])+P('M-40 18Q-30 14-20 18T0 18T20 18T40 18V23H-40Z',lay[0][0])+P('M-38 28H38V36H-38Z','#e8b86a')+P('M-34 20L0-30 34 20Z','#fbe6bb')+L('M-30 18L0-24 30 18','#e8b86a',3);return G(x,y,1,a,t)};
  return o+tri(56,92,-8)+tri(106,92,8)},
 toast(R,r,K){let o=plate(80,110,66,24);const {p,v,g}=mainPieces(K);
  o+=G(80,86,1,-6,P('M-40 30V-14Q-46-36-24-36Q-14-42 0-36Q14-42 24-36Q46-36 40-14V30Z','#e4a95a')+P('M-34 26V-12Q-38-30-20-30Q-10-34 0-30Q10-34 20-30Q38-30 34-12V26Z','#f6dfae',0));
  const t=[...p,...v].slice(0,3);if(/avocado/.test(r._n))o+=E(80,86,30,18,'#b8d67a',0)+cluster(R,'avocado',80,84,18,10,3,1.2);
  if(/french/.test(r._n))return DRAW.stack(R,r,K);
  t.forEach((x,i)=>{if(x.k!=='avocado')o+=cluster(R,x.k,80+(i-1)*18,84+(i%2)*6,10,8,x.k==='egg'||x.k==='fegg'?1:3,x.k==='egg'?1.3:1)});
  g.forEach(x=>{o+=sprinkle(R,x.k,80,84,24,14,6,.8)});return o},
 stack(R,r,K){let o=plate(80,116,66,22);const pc=/waffle/.test(r._n)?'#ecb15e':'#e6b26a';
  [0,1,2].forEach(i=>{const y=108-i*14;o+=E(80,y+4,44,12,'#d49a50')+E(80,y,44,12,pc)});
  if(/waffle/.test(r._n))o+=L('M60 76L88 92M76 72L104 86M96 72L64 90M108 78L76 94','#c9893f',1.6);
  o+=P('M58 80Q80 66 104 78Q112 84 104 92Q100 98 98 106Q94 94 88 92Q70 96 66 104Q62 92 58 88Q50 84 58 80Z','#c7752b',0).replace('/>',' opacity=".75"/>');
  const fr=K.filter(x=>FRUIT.test(x.k)).slice(0,2);if(fr.length)fr.forEach((x,i)=>{o+=cluster(R,x.k,72+i*16,72,10,4,3,.95)});else o+=P('M72 70H88V78H72Z','#fbe08a');return o},
 muffin(R,r,K){const top=/egg/.test(r._n)?'#f8da78':null;let o=plate(80,116,66,22);const fr=K.filter(x=>FRUIT.test(x.k)||x.k==='chip').slice(0,1)[0];
  [[52,96],[108,96],[80,104]].forEach(([x,y])=>{let t=P('M-18-2L-14 22H14L18-2Z',top?'#f6dfae':'#f6c7a8')+L('M-8 0L-6 22M0 0V22M8 0L6 22','#d9946a',1.2)+P('M-22 0Q-24-22 0-22Q24-22 22 0Z',top||'#d9984f');
   if(top)t+=cluster(R,'pepper',0,-10,10,6,2,.6)+cluster(R,'spinach',0,-10,10,6,2,.6);else if(fr)t+=cluster(R,fr.k,0,-12,12,6,3,.7);t+=HI(-8,-14,4,2);o+=G(x,y,1,0,t)});return o},
 cookie(R,r,K){let o=plate(80,108,66,24);const n=String(r._n);
  if(/bar|brownie|blondie/.test(n)){[[50,94],[80,100],[110,94]].forEach(([x,y],i)=>{o+=G(x,y,1,i*6-6,P('M-14-6L-6-14H16L8-6Z','#c4874c')+P('M-14-6H8V10H-14Z',/brownie/.test(n)?'#7a4a32':'#c98d55')+P('M8-6L16-14V2L8 10Z','#a8723e'));if(/chip|chocolate/.test(n))o+=sprinkle(R,'chip',x,y,8,5,3,.8)});return o}
  if(/bites|balls|truffle|energy/.test(n)){[[54,98],[80,92],[106,98],[66,108],[94,108]].forEach(([x,y])=>{o+=C(x,y,12,/chocolate|cocoa|brownie/.test(n)?'#7a4a32':'#c98d55')+HI(x-4,y-4,3,2)+sprinkle(R,/coconut/.test(n)?'seed:#fffaf0':'oat',x,y,6,5,3,.8)});return o}
  if(/cinnamon roll|sticky bun/.test(n)){[[54,98],[106,98],[80,104]].forEach(([x,y])=>{o+=C(x,y,21,'#e3a85a')+L(`M${x} ${y}m-2 0a2 2 0 1 1 4 0a6 6 0 1 1-10 0a10 10 0 1 1 18 0a14 14 0 1 1-24 2`,'#a8642c',2.2)+L(`M${x-14} ${y-6}Q${x} ${y-14} ${x+14} ${y-6}`,'#fffaf2',3.2)});return o}
  [[54,98],[106,98],[80,104]].forEach(([x,y])=>{o+=C(x,y,20,'#d9984f')+C(x,y,15,'#e6b26a',0)+sprinkle(R,/oat/.test(n)?'oat':'chip',x,y,10,10,5,.9)+HI(x-7,y-8,4,2)});return o},
 pie(R,r,K){let o=plate(80,112,66,24);const fr=K.filter(x=>FRUIT.test(x.k))[0];const n=String(r._n);
  if(/bread|loaf|scone/.test(n))return o+P('M34 104V70Q34 54 50 54H110Q126 54 126 70V104Z','#b8743c')+P('M38 66Q80 52 122 66','none')+L('M48 66Q60 60 66 66M74 64Q86 58 92 64M100 66Q110 60 116 66','#8a5228',1.6)+(fr?sprinkle(R,fr.k,80,86,30,10,3,.8):'');
  if(/crisp|cobbler/.test(n))return o+E(80,98,50,22,'#e08a5f')+E(80,94,46,18,fr&&/berr|cherr/.test(fr.k)?'#b83a5a':'#f0a050',1.6)+cluster(R,'granola',80,92,36,12,12,1)+P('M66 82Q76 74 88 80Q92 86 82 88Q70 90 66 82Z','#fffaf2');
  o+=P('M30 104L84 60Q100 54 118 72L130 104Z','#ecb15e')+P('M34 98L84 64Q98 60 112 72L124 98Z',/cheesecake/.test(n)?'#fbf3df':/pot pie|shepherd|cottage pie/.test(n)?'#f6dc8e':fr&&/berr|cherr|rasp|straw/.test(fr.k)?'#c8405a':/pumpkin|sweet potato/.test(n)?'#e68a3a':/chocolate/.test(n)?'#6e3e2a':'#f3c87a',1.4)+P('M30 104H130V112H30Z','#e6a24e');
  if(fr)o+=cluster(R,fr.k,94,76,12,4,3,.9);if(/cream|whip/.test(n)||/pie/.test(n))o+=P('M96 64Q100 56 106 60Q112 56 114 64Z','#fffaf2');return o},
 snack(R,r,K){let o=plate(80,100,70,30);const n=String(r._n);const ing=n+' '+ingNames(r).join(' ');
  const dip=/hummus/.test(ing)?'#ecc98a':/peanut butter|almond butter|cashew butter|sunflower butter/.test(ing)?'#c98d55':/guacamole/.test(ing)?'#b8d67a':/salsa|pico/.test(ing)?'#e46a48':/ranch|tzatziki|yogurt dip|dip/.test(ing)?'#fbf8f2':null;
  const LL=K.filter(x=>!/hummus|herb|seed/.test(x.k)).slice(0,3);if(!LL.length)LL.push({k:/nut|trail/.test(n)?'almond':'apple'});
  if(/trail mix|mixed nuts|nuts\b/.test(n)){return o+E(80,92,40,16,'#f6e6cf')+cluster(R,'almond',80,86,34,11,9,2)+cluster(R,'peanut',80,86,34,11,9,2)+cluster(R,'cranberry',80,86,34,11,8,2)+cluster(R,'chip',80,86,34,11,6,1.8)}
  if(dip){{const items=[];LL.forEach(x=>{const sm=/bean|chickpea|edamame|blueberry|almond|peanut|corn|cranberry/.test(x.k);for(let j=0;j<(sm?8:Math.max(2,Math.ceil(6/LL.length)));j++)items.push([x.k,sm])});const n=items.length,cols=Math.ceil(n/2);items.forEach(([k,sm],j)=>{const row=j%2,col=Math.floor(j/2);const [kk,col2]=k.split(':');curS=1.5;const inner=PC[kk](col2);curS=1;o+=G(36+col*(54/Math.max(1,cols-1))+(row?6:0)+(sm?R()*4-2:0),84+row*14+(sm?R()*4-2:0),sm?1.4:1.5,sm?R()*180:-20+R()*40,inner)})}o+=E(110,92,22,10,'#e9dccb')+E(110,88,22,10,'#fffaf2')+E(110,88,17,7,dip,1.6)+L('M104 87Q110 83 116 88','#fff',1.4).replace('stroke="#fff"','stroke="#fff" opacity=".6"');
   ;}
  else LL.forEach((x,i)=>{const t=LL.length===1?0:(i/(LL.length-1))*2-1;o+=cluster(R,x.k,80+t*34,88-(1-Math.abs(t))*4,LL.length===1?30:16,LL.length===1?10:8,/bean|chickpea|edamame|blueberry|almond|peanut|cranberry|cottage/.test(x.k)?(LL.length===1?16:10):(LL.length===1?8:5),1.9)});
  return o},
 scoop(R,r,K,v){const n=String(r._n);const cols=/chocolate|fudge|brownie/.test(n)?['#8a5a3c','#f6ebd2','#9a6a48']:/strawberr|berry/.test(n)?['#f4a3b5','#f6ebd2','#c8405a']:/banana|vanilla/.test(n)?['#f8e6a8','#f6ebd2','#f8e6a8']:['#f6ebd2','#f4a3b5','#8a5a3c'];
  let o=E(80,90,50,14,'#e9dccb');[[62,80],[98,80],[80,66]].forEach(([x,y],i)=>{o+=P(`M${x-17} ${y+6}Q${x-20} ${y-18} ${x} ${y-18}Q${x+20} ${y-18} ${x+17} ${y+6}Q${x+8} ${y+2} ${x} ${y+7}Q${x-8} ${y+2} ${x-17} ${y+6}Z`,cols[i])+HI(x-7,y-10,3,2)});
  if(/fudge|chocolate|sundae/.test(n))o+=P('M66 58Q80 46 94 58Q96 66 90 64Q88 72 84 66Q80 72 76 66Q70 70 68 64Q62 64 66 58Z','#6e3e2a');if(/sundae/.test(n))o+=C(80,46,5,'#e2483a')+L('M80 41Q82 34 87 32',O,1.4);
  const fr=K.filter(x=>FRUIT.test(x.k))[0];if(fr)o+=cluster(R,fr.k,80,64,24,8,3,1.1);
  return o+bowlFront(80,90,50,14,v,36)},
 pizza(R,r,K){let o=plate(80,96,68,30);o+=E(80,92,58,24,'#e3a85a')+E(80,90,50,20,'#e46a48',0)+cluster(R,'cheese',80,90,40,14,10,1.2);
  const {p,v,g}=mainPieces(K);[...p,...v].slice(0,3).forEach(x=>{o+=cluster(R,x.k==='crumble'?'sausage':x.k,80,90,38,13,4,.9)});g.forEach(x=>{if(x.k!=='cheese')o+=sprinkle(R,x.k,80,90,36,12,5,.8)});
  return o+L('M80 70V110M30 90H130M46 76L114 104M114 76L46 104','#c98a42',1.1)},
 pasta(R,r,K){let o=plate(80,100,68,28);const n=String(r._n);const sauce=/alfredo|carbonara|cream|mac|cheese/.test(n)?'#f6e0a0':/pesto|green/.test(n)?'#7fb75a':/marinara|bolognese|tomato|red|arrabbiata|vodka/.test(n)?'#d9573f':null;
  o+=E(80,92,44,18,'#f3d68f',1.6);for(let i=0;i<10;i++)o+=G(80+(R()-.5)*60,92+(R()-.5)*22,1.4,R()*180,PC.noodle());
  if(sauce)o+=P('M54 90Q60 78 80 80Q100 78 106 90Q100 98 80 96Q60 98 54 90Z',sauce,1.6);
  const {p,v,g}=mainPieces(K);[...p,...v].slice(0,3).forEach(x=>{o+=cluster(R,x.k,80,88,24,8,3,.9)});g.forEach(x=>{o+=sprinkle(R,x.k,80,88,28,9,6,.8)});return o},
};

/* ---------- the whole picture ---------- */
const CACHE={};
function rxPicSVG(r){r=r||{};const seed=hash(r.id||r.name||'x'),R=rng(seed);const K=kindsOf(r);
 const rr=Object.assign({},r,{_n:(String(r.en||r.name||'')||String(r.id||'').replace(/-/g,' ')).toLowerCase()});
 let d=dishOf(rr);if(d==='soup'&&/oatmeal|porridge/.test(rr._n)&&!/soup/.test(rr._n))d='soup';
 const bg=BG[seed%BG.length],ves=VESSEL[(seed>>>3)%VESSEL.length];
 let art='';try{art=DRAW[d](R,rr,K,ves)}catch(e){art=DRAW.plate(R,rr,K)}
 const deco=G(18,24,1,R()*40-20,PC.leaf('#9fcf7e'))+G(142,30,.8,R()*40+150,PC.leaf('#9fcf7e'))+`<path d="M140 130l2 5 5 2-5 2-2 5-2-5-5-2 5-2z" fill="#fff" opacity=".8"/>`;
 return `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 160 160"><rect width="160" height="160" rx="28" fill="${bg}"/><circle cx="80" cy="90" r="64" fill="#fff" opacity=".45"/>${deco}${E(80,138,56,8,'#000',0).replace('fill="#000"','fill="#5b3b2b" opacity=".08"')}${art}</svg>`}
function rxPicURL(r){const k=(r&&r.id||'')+'|'+(r&&r.custom?(r.name||'')+(r.ing||[]).length:'');if(CACHE[k])return CACHE[k];return CACHE[k]='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(rxPicSVG(r))}
// what a shared recipe carries so the picture looks the same for whoever opens it (English words, any app language)
function rxPicSpec(r){return {id:String(r.id||'').slice(0,60),n:String(r.en||r.name||'').slice(0,120),i:ingNames(r).slice(0,30).map(x=>x.slice(0,60))}}
function rxPicFromSpec(p){return rxPicURL({id:p.id||p.n,name:p.n,ing:(p.i||[]).map(String),custom:true})}
// in the app: pictures are filled in only when they scroll into view (the recipe list can hold 1,000 cards)
if(typeof document!=='undefined'&&typeof IntersectionObserver!=='undefined'){
 const io=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;const im=e.target;io.unobserve(im);fill(im)}),{rootMargin:'300px'});
 const fill=im=>{const id=im.getAttribute('data-rx');const r=typeof recipeById==='function'?recipeById(id):null;if(r)im.src=rxPicURL(r);im.removeAttribute('data-rx')};
 const scan=root=>{(root.querySelectorAll?root:document).querySelectorAll('img[data-rx]').forEach(im=>io.observe(im))};
 const mo=new MutationObserver(ms=>{for(const m of ms)for(const n of m.addedNodes)if(n.nodeType===1){if(n.matches&&n.matches('img[data-rx]'))io.observe(n);else if(n.querySelector&&n.querySelector('img[data-rx]'))scan(n)}});
 const start=()=>{mo.observe(document.body,{childList:true,subtree:true});scan(document)};
 if(document.body)start();else document.addEventListener('DOMContentLoaded',start)}
window.rxPicSVG=rxPicSVG;window.rxPicURL=rxPicURL;window.rxPicSpec=rxPicSpec;window.rxPicFromSpec=rxPicFromSpec;window.rxPicDish=r=>dishOf(Object.assign({},r,{_n:''}));
})();
