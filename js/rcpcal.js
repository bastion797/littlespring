/* Littlespring · What each ingredient adds (15.61).
   RCN: typical nutrition for recipe ingredients, per 100 g as bought (raw meat, dry rice, drained beans):
   "kcal protein net-carbs sugar fat fiber sodium", then grams in one piece, then grams for other units (head, slice, can…).
   First match wins, so specific names come first. Values: USDA FoodData Central, rounded.
   Cups and spoons use the cup weights in rcpunits.js (UCD), so there is one list of those.
   An ingredient can carry its own numbers instead: i.x = {n: food name, v: [7 numbers per 100 g], pc: grams in one piece, cup: grams in a cup}
   (picked from the food list), or i.kq = kcal in one unit as written (typed by hand). */
const RCK=['k','p','c','sg','f','fb','na'];
const RCN=[
 // sweet and baking
 [/cooking spray/,'0 0 0 0 0 0 0',1],[/baking soda|baking powder|yeast/,'50 0 12 0 0 0 10000',7,{packet:7}],[/vanilla$|extract/,'288 0 13 13 0 0 9',4],
 [/peanut butter/,'590 24 14 9 50 6 400',32],[/almond butter|cashew butter|nut butter|sunflower butter/,'610 20 11 5 54 9 200',32],
 [/whipped cream/,'257 3 12 8 22 0 30'],[/ice cream/,'207 3.5 23 21 11 .7 80',66,{scoop:66}],[/hot fudge|chocolate syrup/,'300 3 60 50 6 2 200'],[/caramel/,'310 2 75 65 4 0 250'],
 [/condensed milk/,'321 8 54 54 9 0 127',0,{can:397}],[/evaporated milk/,'134 7 10 10 8 0 106',0,{can:340}],
 [/powdered sugar|brown sugar|(?<!no-|no |zero-)\bsugar\b(?!-)/,'387 0 100 100 0 0 1',4],[/honey mustard/,'300 1 30 25 20 1 600'],[/honey/,'304 .3 82 82 0 .2 4'],[/maple syrup/,'260 0 67 60 0 0 12'],[/molasses/,'290 0 75 75 0 0 37'],[/syrup/,'280 0 70 65 0 0 30'],
 [/frosting/,'400 1 66 60 16 .5 180'],[/sprinkles/,'480 0 88 85 15 0 20'],[/marshmallow/,'318 2 80 58 0 0 80',7],[/m&m/,'490 4 68 64 21 3 60'],
 [/white chocolate(?: chips)?/,'539 6 59 59 32 0 90'],[/dark chocolate(?: chips)?/,'580 7 36 36 40 9 20',0,{square:10}],[/chocolate chips|chocolate chunks|^chocolate$/,'490 5 57 52 28 6 11'],[/cacao nibs/,'600 14 10 1 45 30 10'],[/cocoa/,'228 20 21 2 14 33 21'],[/matcha/,'320 30 5 0 5 38 30'],
 [/chocolate sandwich cookies|oreo/,'480 5 68 40 20 3 450',11.5],[/graham cracker/,'430 7 73 25 10 3 480',14],[/pie crusts?/,'450 5 48 3 27 2 400',200],
 [/protein powder/,'390 78 8 5 5 2 400',0,{scoop:31}],[/protein bar/,'350 33 30 5 12 12 350',60],
 // oils, butter, fats
 [/\b(?:olive|sesame|vegetable|coconut|avocado|canola)\b.*\boil\b|^oil$/,'884 0 0 0 100 0 0'],[/butter lettuce/,'14 1.4 1.1 1 .2 1.1 5',160,{head:160,leaf:8}],[/butternut/,'45 1 10 2.2 .1 2 4',900],[/buttermilk biscuit|biscuits?\b/,'340 6 43 4 16 1.5 850',58,{can:460}],[/buttermilk/,'43 3.5 5 5 1.2 0 150'],[/\bbutter\b|ghee/,'717 .9 .1 .1 81 0 600',14],
 [/cocktail/,'120 1.5 25 20 .5 2 1100'],[/light mayo/,'240 1 8 4 23 0 800'],[/mayo|aioli|tartar/,'680 1 1 1 75 0 635'],
 // dressings and sauces
 [/light.*(?:ranch|vinaigrette|dressing)/,'150 1 10 5 12 0 800'],[/balsamic vinaigrette|apple cider vinaigrette|vinaigrette/,'280 .3 13 11 25 0 700'],[/lemon tahini dressing/,'350 8 10 2 32 3 400'],[/blue cheese dressing|ranch(?! season)/,'440 1.5 6 4.5 46 0 850'],[/dressing/,'300 2 18 14 24 1 900'],
 [/balsamic glaze/,'240 .5 58 50 0 0 40'],[/balsamic vinegar/,'88 .5 17 15 0 0 23'],[/vinegar/,'20 0 .6 .3 0 0 5'],
 [/soy sauce|tamari|aminos/,'60 9 5 1 .5 .8 5500'],[/fish sauce/,'35 5 4 4 0 0 7800'],[/oyster sauce/,'51 1.4 11 5 .3 .3 2700'],[/hoisin/,'220 3.3 41 27 3.4 2.8 1600'],[/teriyaki sauce/,'110 5 18 16 0 0 2500'],[/sweet chili sauce/,'190 .5 45 42 .5 1 1200'],[/chili garlic sauce|sriracha/,'93 2 17 13 1 2 2300'],[/buffalo sauce|hot sauce/,'30 1 2 1 2 .5 2600'],[/worcestershire/,'78 0 19 10 0 0 980'],
 [/bbq sauce|barbecue sauce/,'172 .8 40 33 .6 1 1000'],[/ketchup/,'101 1 27 21 .1 .3 900'],[/burger sauce/,'380 1 14 11 36 .5 800'],[/alfredo/,'150 3 4 2 14 .2 500',0,{jar:425}],
 [/pesto/,'450 5 4 2 46 2 800'],[/marinara|pizza sauce|spaghetti sauce/,'50 1.5 7 5 1.6 1.9 410',0,{jar:680}],[/enchilada sauce/,'40 1 6 2 1.5 1 500',0,{can:283}],[/salsa|pico de gallo/,'27 1.3 4.5 3.3 .2 1.6 500',240,{jar:454}],
 [/tzatziki/,'95 5 5 4 6 .3 350'],[/hummus/,'200 7.5 11 .5 13 5.5 420'],[/guacamole/,'155 2 2.5 .7 14 6 350'],[/tahini/,'595 17 12 .5 54 9 115'],[/mustard/,'70 4 2 1 4 4 1100',5],[/kimchi|sauerkraut/,'18 1.1 1 1 .5 1.6 600'],
 [/gochujang/,'210 5 42 25 2 3 2600'],[/curry paste/,'120 3 13 5 6 5 4000'],[/harissa/,'110 3 10 7 6 5 1200'],[/miso/,'198 13 20 6 6 5 3700'],[/chipotles? in adobo|green chiles/,'50 1.5 6 3 2 3 1000',12,{can:113}],
 // broths, drinks
 [/broth|stock|bouillon/,'6 .6 .5 .3 .2 0 240'],[/^water$|coffee|\btea\b/,'1 .1 0 0 0 0 2'],[/marsala|wine(?! vinegar)/,'110 .1 8 5 0 0 8'],[/lemon juice|lime juice/,'23 .4 7 2.4 .2 .3 2',0,{squeeze:5}],[/orange juice/,'45 .7 10 8.4 .2 .2 1'],[/juice/,'48 .2 12 10 .1 .2 4'],
 // dairy and eggs
 [/vanilla greek yogurt/,'95 8.5 11 10 2 0 35'],[/greek yogurt|skyr/,'65 10 3.8 3.5 1 0 37'],[/yogurt/,'61 4.5 6 6 2 0 55'],[/cottage cheese/,'78 11.5 4 3.5 2 0 350'],[/ricotta/,'145 10.5 5 .5 9 0 110'],[/kefir/,'43 3.8 4.8 4.6 1 0 40'],
 [/light cream cheese/,'200 8 7 6 15 0 430'],[/cream cheese/,'342 6 4 3.5 34 0 320'],[/sour cream/,'190 2.4 4.5 3.5 18 0 45'],[/half-and-half/,'130 3 4.3 4 11.5 0 60'],[/cream$/,'340 2.8 2.8 2.8 36 0 27'],
 [/light coconut milk/,'70 .6 1.5 1 7 0 20',0,{can:400}],[/coconut milk/,'197 2 2.8 2 21 0 13',0,{can:400}],[/almond milk/,'15 .5 .5 0 1.2 .2 70'],[/soy milk/,'38 3.1 2 1 1.8 .5 45'],[/oat milk/,'48 1 6 3 2 .8 42'],[/skim milk/,'34 3.4 5 5 .1 0 42'],[/whole milk|warm milk/,'61 3.2 4.8 5 3.3 0 43'],[/\bmilk\b/,'50 3.3 4.9 5 1.9 0 46'],
 [/egg whites?/,'52 11 .7 .7 .2 0 166',33],[/egg noodles/,'384 14 68 2 4.4 3.3 21'],[/egg roll wrapper/,'290 10 56 0 1.5 2 570',23],[/eggplant/,'25 1 3 3.5 .2 3 2',450],[/\beggs?\b/,'143 12.6 .7 .4 9.5 0 142',50],
 [/string cheese sticks|light string cheese|string cheese/,'250 25 2 1 16 0 680',28],[/parmesan|pecorino/,'420 32 9 .8 28 0 1400'],[/feta/,'265 14 4 4 21 0 1100'],[/goat cheese/,'264 18.5 .5 .5 21 0 460'],[/blue cheese/,'353 21 2.3 .5 29 0 1150'],[/queso fresco/,'299 18 3 2.3 24 0 750'],
 [/mini mozzarella balls/,'280 20 2 1 21 0 400',8],[/mozzarella/,'290 22 2.5 1 21 0 600',0,{slice:28}],[/american cheese/,'330 17 7 5 26 0 1400',0,{slice:20}],[/cheddar|swiss|gouda|provolone|pepper jack|mexican cheese|\bcheese\b/,'395 24 2.5 .5 32 0 620',0,{slice:21}],
 // meat and fish, raw unless the name says cooked
 [/turkey bacon/,'225 16 3 1 16 0 1100',0,{slice:15}],[/^pancetta|pancetta or|\bbacon\b/,'235 14 .6 .4 19.5 0 800',0,{slice:19}],[/pepperoni/,'500 20 1 0 46 0 1700'],[/beef jerky/,'270 47 8 3 5 0 1900'],
 [/chicken sausages?|chicken sausage link/,'165 17 3 2 9 0 750',85],[/breakfast sausage|sausage patty/,'320 15 1 1 28 0 750',45],[/sausages?|chorizo/,'310 15 1.5 1 27 0 750',85],[/hot dogs?$/,'310 11 3 1 28 0 900',50],[/hot dog buns|hamburger buns|brioche buns|whole-wheat buns|hoagie(?: rolls?)?|buns?\b/,'280 9 46 6 4.5 2.5 480',53],
 [/smoked salmon/,'117 18 0 0 4.3 0 700'],[/salmon/,'195 20.5 0 0 12 0 55',142],[/tuna in water|^tuna$|canned tuna/,'116 25 0 0 1 0 250',0,{can:113}],[/tuna/,'110 24 0 0 .5 0 45',142],[/cod|tilapia|halibut|white fish|\bfish\b/,'88 18.5 0 0 1 0 55',150],[/cooked shrimp/,'99 24 .2 0 .3 0 250'],[/shrimp|prawns|scallops/,'85 20 .2 0 .5 0 200',12],[/crab|lobster/,'85 18 0 0 1 0 350'],
 [/turkey breast|deli turkey/,'105 18 3 2 1.7 .3 900',0,{slice:28}],[/\bham\b/,'125 18 2.5 2 4.5 0 1100',0,{slice:28}],[/deli roast beef/,'120 20 1.5 1 3.5 0 850',0,{slice:28}],
 [/ground turkey/,'150 19 0 0 8 0 70'],[/ground chicken/,'143 17.5 0 0 8 0 60'],[/80\/20/,'254 17 0 0 20 0 66'],[/85%/,'215 18.6 0 0 15 0 66'],[/9\d%.*beef|lean ground beef/,'152 21 0 0 7 0 66'],[/ground lamb/,'270 17 0 0 22 0 60'],[/lean ground pork/,'170 20 0 0 10 0 65'],[/ground pork/,'263 17 0 0 21 0 56'],[/ground beef/,'230 18 0 0 17 0 66'],
 [/chicken broth/,'6 .6 .5 .3 .2 0 240'],[/rotisserie|cooked (?:skinless )?chicken|shredded chicken|cooked.*chicken/,'170 29 0 0 5 0 75'],[/chicken wings/,'110 10 0 0 7.5 0 45',60],[/bone-in chicken/,'145 12.5 0 0 10 0 50'],[/chicken thighs?/,'125 19.5 0 0 4.7 0 90',115],[/chicken (?:breast|tenderloin|tender)|\bchicken\b/,'120 22.5 0 0 2.6 0 45',200],[/turkey/,'115 23 0 0 2 0 100'],
 [/ribeye/,'240 19 0 0 18 0 55'],[/flank|skirt|sirloin|round steak|\bsteak\b/,'158 21 0 0 7.5 0 55',225],[/baby back ribs/,'175 13 0 0 13.5 0 60',0,{rack:900}],[/pork tenderloin/,'115 21 0 0 3 0 50'],[/pork shoulder/,'200 17.5 0 0 14 0 65'],[/bone-in pork chops/,'135 17 0 0 7 0 45',227],[/pork chops?/,'155 21 0 0 7.5 0 50',140],[/char siu|cooked pork/,'230 25 8 7 11 0 600'],[/\bpork\b|veal/,'145 21 0 0 6 0 55'],[/lamb/,'200 19 0 0 14 0 65'],[/beef/,'180 20 0 0 11 0 60'],
 // plant protein
 [/tofu/,'100 11.5 1.5 .6 5.8 1 10',0,{block:397}],[/tempeh/,'192 20 5 0 11 4 9',0,{block:227}],[/edamame in pods|in pods/,'65 6 3 1.2 2.8 2.7 4'],[/edamame/,'121 12 4 2 5 5 6'],
 [/chili with beans/,'115 6.5 9 2 5.5 4 450',0,{can:425}],[/^chili$/,'40 2 7 5 .4 1.5 9',20],[/refried beans/,'90 5 11 .5 1.5 4.5 400',0,{can:454}],[/chickpeas|garbanzo/,'139 7 16.5 3 2.5 6.5 240',0,{can:255}],[/dry.*lentils|lentils/,'352 25 53 2 1.1 11 6'],[/(?:black|kidney|white|pinto|cannellini|navy) beans|^beans$/,'115 7.5 13.5 .5 .5 7 230',0,{can:255}],
 // nuts and seeds
 [/peanuts/,'585 24 13 5 50 8.5 200',0,{handful:30}],[/pine nuts|macadamia|pecans/,'700 9 4 4 72 8 1',0,{handful:30}],[/walnuts/,'654 15 7 2.6 65 6.7 2',0,{handful:30}],[/cashews/,'570 17 27 6 45 3.2 12',0,{handful:30}],[/almonds|pistachios|\bnuts\b/,'590 20 10 4.5 51 11 1',0,{handful:30}],[/almond flour|almond meal/,'590 21 10 4.5 51 10 1'],
 [/chia/,'486 17 8 0 31 34 16'],[/flax/,'534 18 2 1.5 42 27 30'],[/sesame seeds/,'573 18 12 .3 50 12 11'],[/hemp/,'553 32 5 1.5 49 4 5'],[/(?:pumpkin|sunflower|poppy) seeds|pepitas|^seeds$/,'570 24 9 2 48 8 9'],[/coconut flakes|shredded coconut/,'600 6 10 8 58 15 35'],
 // grains and bread
 [/rice vinegar/,'20 0 .6 .3 0 0 5'],[/riced cauliflower|cauliflower rice/,'25 1.9 3 1.9 .3 2 30',0,{bag:454}],[/cooked brown rice|brown rice \(cold\)/,'123 2.7 24 .2 1 1.6 4'],[/cooked.*rice|day-old|leftover rice/,'130 2.7 28 0 .3 .4 1'],[/rice cakes?/,'387 8 77 1 2.8 4 300',9],[/rice cereal|cereal/,'385 7 84 10 1.5 2 700'],[/rice noodles/,'364 6 79 0 .6 1.6 180'],[/brown rice/,'367 7.5 73 .7 3 3.5 5'],[/\brice\b/,'365 7 79 .1 .7 1.3 4'],
 [/quinoa/,'368 14 57 0 6 7 5'],[/farro|bulgur|barley/,'345 13 62 1 2.2 9 10'],[/couscous/,'370 13 71 1 1 5 10'],[/oat flour/,'404 15 59 1 9 6.5 19'],[/oats|oatmeal/,'379 13 57 1 6.5 10 6'],[/granola/,'470 12 50 20 20 8 20'],[/popcorn kernels/,'375 11 61 1 4.3 13 8'],[/popcorn/,'387 13 63 1 4.5 15 8'],
 [/soba/,'336 14 72 0 .7 3 790'],[/whole-wheat (?:pasta|spaghetti|penne|rotini|linguine|rigatoni|fusilli|farfalle|macaroni|lasagna|orzo)|small whole-wheat pasta/,'352 14 63 2.7 2.5 9 6',20],[/lasagna noodles/,'371 13 72 2.7 1.5 3.2 6',20],[/pasta|spaghetti(?! squash)|penne|rotini|linguine|rigatoni|fusilli|farfalle|macaroni|orzo|fettuccine|noodles/,'371 13 72 2.7 1.5 3.2 6'],
 [/panko|breadcrumbs|bread crumbs/,'390 13 68 6 5 4.5 600'],[/croutons/,'420 11 62 4 13 6 800'],[/crackers?/,'440 9 62 8 16 9 650',4],[/tortilla chips/,'490 7 60 1 24 5 350',0,{bag:312,handful:28}],
 [/high-fiber tortillas?/,'150 10 10 1 5 33 650',45],[/corn tortillas?/,'218 5.7 38 .9 2.9 6.3 45',26],[/large flour tortillas|flour tortillas?/,'305 8 48 3.5 7.5 3 700',70],[/tortillas?|wraps?$/,'290 9 42 2 7.5 7 600',50],[/naan|pitas?\b|flatbread/,'265 9.8 48 1 1.7 6 420',60],[/bagel thin/,'240 11 42 6 2 11 420',46],[/bagel/,'264 11 50 6 1.4 2.3 440',100],[/english muffin/,'230 9.5 38 5 2 6.5 400',62],[/pizza dough/,'250 8 48 2 3 2 500'],
 [/brioche/,'340 9 48 11 12 1.5 400',45,{slice:45}],[/whole-grain|whole-wheat bread/,'250 12 37 5 3.5 7 450',34,{slice:38}],[/bread|sourdough|rye|toast|baguette/,'265 9 47 4 3.2 2.7 500',32,{slice:36}],
 [/masarepa|cornmeal|polenta/,'365 8 74 1 2.5 5 5'],[/cornstarch/,'381 .3 90 0 0 1 9'],[/coconut flour/,'400 18 24 8 13 38 60'],[/whole[- ]wheat flour/,'340 13 61 .4 2.5 11 2'],[/pancake mix|baking mix/,'360 10 69 9 3 4 1100'],[/flour/,'364 10 73 .3 1 2.7 2'],
 // fries and frozen sides
 [/french fries/,'150 2.3 23 .5 5 2.3 300'],[/onion rings/,'270 3.5 31 4 14 2 400',15],
 // vegetables
 [/spaghetti squash/,'31 .6 5.4 2.8 .6 1.5 17',1100],[/squash|pumpkin puree|^pumpkin$/,'40 1 7.5 3 .2 2.5 4'],[/sweet potato/,'86 1.6 17 4.2 .1 3 55',150,{large:220}],[/potato/,'77 2 15.5 .8 .1 2.1 6',200],
 [/sun-dried tomatoes/,'213 5 17 15 14 6 270'],[/tomato paste/,'82 4.3 15 12 .5 4 60',0,{can:170}],[/(?:crushed|diced|fire-roasted|canned) tomatoes|tomato sauce/,'28 1.3 4.5 3.5 .2 1.7 250',0,{can:411}],[/cherry tomatoes|grape tomatoes/,'18 .9 2.7 2.6 .2 1.2 5',17],[/tomato slice/,'18 .9 2.7 2.6 .2 1.2 5',20],[/tomato/,'18 .9 2.7 2.6 .2 1.2 5',123],
 [/green onions?|scallions?|chives/,'32 1.8 4.7 2.3 .2 2.6 16',15],[/onion powder|garlic powder/,'335 14 67 5 1 10 60'],[/shallot/,'72 2.5 13.5 8 .1 3.2 12',30],[/onion/,'40 1.1 7.6 4.2 .1 1.7 4',140,{slice:15}],[/roasted garlic/,'149 6.4 31 1 .5 2.1 17',3,{head:40}],[/garlic/,'149 6.4 31 1 .5 2.1 17',3,{clove:3,head:40}],[/ginger(?!ale)/,'80 1.8 16 1.7 .8 2 13',15],
 [/roasted red peppers/,'30 1 4.5 4 .3 1.7 300',0,{jar:240}],[/pepper flakes|peppercorns|black pepper|salt and pepper/,'280 11 35 1 7 26 20',0],[/jalape/,'29 .9 3.7 4 .4 2.8 3',14],[/dried red chil/,'320 11 41 41 6 29 90',1],[/bell pepper|^(?:red |green |yellow |orange )?peppers?$/,'28 .9 4.2 3.6 .2 1.9 3',135],
 [/carrot.*(?:cucumber|celery|pepper).*stick|celery and carrot|cucumber and pepper|snap peas and carrots/,'30 1 5 3.5 .2 2 35'],[/peas and carrots|mixed vegetables|stir-fry vegetables/,'50 2.5 7 3.5 .4 3 50'],[/carrot/,'41 .9 6.8 4.7 .2 2.8 69',65],[/celery/,'14 .7 1.4 1.3 .2 1.6 80',40,{stalk:40}],
 [/zucchini/,'17 1.2 2.1 2.5 .3 1 8',196],[/cucumber/,'15 .7 3.1 1.7 .1 .5 2',280],[/pickles?/,'12 .5 1.5 1 .3 1 800',35],[/olives/,'145 1 1 .5 15 3 1000',4],[/capers/,'23 2.4 1.7 .4 .9 3.2 2300'],
 [/baby spinach|spinach/,'23 2.9 1.4 .4 .4 2.2 79',0,{handful:30,bunch:280,bag:170}],[/kale/,'35 2.9 .5 1 1.5 4 53',0,{handful:20,bunch:130}],[/arugula|mixed greens|spring mix|salad greens/,'22 2.2 1.8 1.5 .5 1.6 27',0,{handful:20,bag:142}],[/romaine|lettuce/,'16 1.2 1.2 1.2 .3 2 8',350,{head:350,leaf:15,handful:30}],
 [/coleslaw mix|cabbage|slaw/,'26 1.3 3.5 3.2 .1 2.4 18',900,{bag:397,head:900}],[/bok choy/,'13 1.5 1.2 1.2 .2 1 65',140,{head:140}],[/bean sprouts/,'30 3 4.1 4.1 .2 1.8 6'],[/broccoli/,'34 2.8 4 1.7 .4 2.6 33',0,{head:350}],[/cauliflower/,'25 1.9 3 1.9 .3 2 30',0,{head:600}],[/brussels/,'43 3.4 5.2 2.2 .3 3.8 25'],
 [/asparagus/,'20 2.2 1.8 1.9 .1 2.1 2',0,{spear:16,bunch:400}],[/green beans/,'31 1.8 4.3 3.3 .2 2.7 6'],[/snap peas|snow peas/,'42 2.8 5 4 .2 2.6 4'],[/peas/,'77 5.2 9 5 .4 4.5 3'],[/water chestnuts/,'50 .9 9.8 2.5 .1 2.5 8',0,{can:140}],[/corn\b/,'86 3.3 17 6.3 1.3 2 15',100,{ear:100,can:250}],[/mushroom/,'22 3.1 2.3 2 .3 1 5',18],[/beet/,'44 1.7 8 8 .2 2 77',80,{small:80}],[/seaweed/,'500 30 10 1 35 30 1200',0,{pack:5}],
 [/cilantro|parsley|basil|dill|mint(?! extract)|fresh herbs/,'30 3 1.5 .5 .6 2.5 40',4,{handful:10,bunch:60}],
 // fruit
 [/avocado/,'160 2 1.8 .7 14.7 6.7 7',150],[/lemon pepper/,'250 8 45 2 4 15 8000'],[/lemon.*zest|^lime zest|zest$/,'47 1.5 5.4 4 .3 10 6',2],[/lemon wedge/,'29 1 6 2.5 .3 2.8 2',15],[/lemons?/,'25 .5 6 2.2 .2 .6 2',48],[/limes?\b/,'27 .5 7 1.7 .2 .6 2',40],
 [/dried cranberries|dried cherries/,'320 .5 78 70 1.2 5 5'],[/raisins|dates|dried/,'299 3.2 75 65 .4 4 12',8],[/freeze-dried/,'370 6 75 60 2 15 5'],[/maraschino/,'165 .2 39 39 .2 3 4',5],
 [/strawberries/,'32 .7 5.7 4.9 .3 2 1',12],[/blueberries/,'57 .7 12 10 .3 2.4 1'],[/raspberries|blackberries/,'50 1.3 5.3 4.6 .6 6 1'],[/berries/,'50 .9 9 7 .4 3.5 1'],[/cherries/,'63 1.1 14 13 .2 2.1 0'],[/banana/,'89 1.1 20 12 .3 2.6 1',118],[/apple/,'52 .3 11.5 10.4 .2 2.4 1',182],[/pear/,'57 .4 12 10 .1 3.1 1',178],[/peach/,'39 .9 8 8.4 .3 1.5 0',150],[/pineapple/,'50 .5 11.7 10 .1 1.4 1'],[/mango(?! or)/,'60 .8 13.4 13.7 .4 1.6 1',200],[/orange/,'47 .9 9.4 9.4 .1 2.4 0',140],[/grapes/,'69 .7 17 15.5 .2 .9 2',5],[/kiwi/,'61 1.1 11.7 9 .5 3 3',70],[/watermelon|melon|cantaloupe/,'32 .7 7.5 7 .2 .6 5'],[/plum|apricot/,'47 .9 10 9.5 .3 1.7 0',60],
 // seasonings last, so "garlic powder" and "lemon pepper" are already taken
 [/(?:taco|ranch|cajun|fajita).*seasoning|seasoning|spice/,'260 9 40 5 5 18 5500',0],[/^(?:flaky |fine |sea |kosher )*(?:sea )?salt$/,'0 0 0 0 0 0 38758',0,{pinch:.4}],
 [/powder|paprika|cumin|cinnamon|turmeric|coriander|garam masala|oregano|thyme|rosemary|herbes|sage|bay lea|nutmeg|cayenne|pepper/,'300 12 35 4 9 30 60',0,{pinch:.4}]];

// words that make it a different food ("chicken soup", "apple pie"): the row only counts if it is about that word too
const RCOTHER=/\b(nuggets?|soup|stew|pie|cakes?|cheesecake|sandwich|pizza|chips|crisps|cookies?|burgers?|patty|patties|muffins?|donuts?|doughnuts?|pancakes?|waffles?|jerky|jam|jelly|fried|casserole|salad|dumplings?|ravioli|tortellini|gnocchi|rolls?|candy|candied|soda|beer|smoothie|shake|pudding|gravy|dip|tempura|breaded|lasagna|burrito|taco|quesadilla|enchiladas?|curry(?! p)|liver|skin|jam|custard|substitute|vegan|plant-based)\b/;
const rcCache=new Map();
// the row for an ingredient name (any app language), or null
function rcRow(n){const s=ucEng(n).replace(/\s+/g,' ').trim();if(rcCache.has(s))return rcCache.get(s);let o=null;
 for(const[re,v,pc,U]of RCN)if(re.test(s)){const w=RCOTHER.exec(s);if(w&&!re.source.includes(w[1].replace(/(?:ies|s|y)$/,'')))break;
  o={v:v.split(' ').map(Number),pc:pc||0,U:U||null,ck:0};
  // "cooked pasta", "cooked ground beef": the rows are dry and raw, so cooked ones take up water or lose it
  if(/\bcooked\b/.test(s)&&!/cooked/.test(re.source)){const m=/pasta|spaghetti|noodles|macaroni|penne|rice|quinoa|farro|couscous|lentils/.test(s)&&o.v[0]>300?.37:/beef|pork|turkey|salmon|lamb|steak|chicken|cod|tilapia|fish/.test(s)?1.33:1;if(m!==1){o.v=o.v.map(x=>x*m);o.ck=m<1?1:0}}
  break}
 if(rcCache.size>4000)rcCache.clear();rcCache.set(s,o);return o}
// typical grams for other units when the food doesn't say
const RCUW={clove:3,slice:30,stalk:40,head:400,bunch:60,handful:30,pinch:.4,scoop:31,can:400,jar:400,bag:400,block:397,bottle:350,leaf:10,spear:16,packet:7,pack:30,pouch:100};
const RCSING=u=>u.replace(/^leaves$/,'leaf').replace(/^(bunch|patch|pouch)es$/,'$1').replace(/([^s])s$/,'$1');
const RCDRAIN=/\bbeans\b(?!.*chili)|chickpeas|garbanzo|lentils|^tuna|olives|water chestnuts|^corn/,RCLIQ=/milk|water|juice|broth|stock|sauce|soup|drink|beer|wine/,RCDRYP=/pasta|spaghetti|noodles|macaroni|penne/;
const RCFRY=/^oil for/i;
// seasoning and garnish: with no amount, or one the app can't weigh, it counts as nothing
const RCSEAS=/salt|pepper(?!oni|s$| jack)|seasoning|spice|flakes|oregano|thyme|basil|parsley|cilantro|dill|mint|cinnamon|paprika|cumin|garlic|ginger|vanilla|spray|sauce|mustard|lemon|lime|herb|sprinkle|zest|lettuce|water|\bice\b/;
const rcGC=new Map();
// grams in ONE unit as written ("lb", "can (15 oz)", "" = one piece), or null when the app can't tell
function rcGrams(i){if(i.x)return rcGrams0(i,i.x);const k=i.n+'|'+(i.u||'')+(i.q===2?'|2':'');if(rcGC.has(k))return rcGC.get(k);const g=rcGrams0(i,rcRow(i.n));if(rcGC.size>6000)rcGC.clear();rcGC.set(k,g);return g}
function rcGrams0(i,row){const u0=String(i.u||'').trim().toLowerCase(),n=ucEng(i.n),u=ucUnit(u0);
 if(u){if(UCKIND(u)==='w')return UCW[u];const D=ucDens(i.n),cup=i.x&&+i.x.cup||(row&&row.ck&&RCDRYP.test(n)?140:0)||(D?D.g:RCLIQ.test(n)?240:130);return UCV[u]/UCV.cup*cup}
 const pc=row&&+row.pc||0,sz=(s,w)=>/^(?:egg|tortilla|squash)/.test(n)?1:/\blarge|big\b/.test(s)&&!/tortilla|squash|eggs?\b/.test(w)?1.3:/\bsmall|mini\b/.test(s)&&!/mozzarella|tortilla/.test(w)?.7:1;
 if(!u0){const each=/\((\d+(?:\.\d+)?) ?oz each\)/.exec(n);return each?+each[1]*28.35:pc?pc*sz(n,n):null}
 const w=RCSING(u0.replace(/^(?:thick|thin) /,'').split(/[ (]/)[0]),oz=/\((\d+(?:\.\d+)?) ?(oz|g|ml)\)/.exec(u0);
 if(oz){const g=+oz[1]*(oz[2]==='oz'?28.35:1);return w==='can'&&RCDRAIN.test(n)?g*.6:w==='block'&&i.q===2&&g>600?g/2:g}
 if(row&&row.U&&+row.U[w])return+row.U[w];if(/^(?:large|medium|small|piece|whole)$/.test(w))return pc?pc*sz(w,n):null;
 return RCUW[w]||null}
const rcZero=()=>({k:0,p:0,c:0,sg:0,f:0,fb:0,na:0,g:0});
function rcMul(v,g){const o={g};RCK.forEach((k,j)=>{o[k]=(+v[j]||0)*g/100});return o}
/* what this ingredient adds to the whole recipe: {k,p,c,sg,f,fb,na,g}, or null when the app doesn't know the food.
   Frying oil soaks in at about a tablespoon a serving. */
function rcNut(i,serv){if(!i||i.out)return rcZero();const q=i.q;
 if(i.kq!=null)return q==null?{...rcZero(),k:+i.kq||0}:{...rcZero(),k:(+i.kq||0)*q};
 const row=i.x&&Array.isArray(i.x.v)?i.x:rcRow(i.n),sea=RCSEAS.test(ucEng(i.n));
 if(q==null)return RCFRY.test(i.u||'')?rcMul([884,0,0,0,100,0,0],14*(serv||1)):sea||row&&!row.v[0]?rcZero():null;
 if(!(q>0))return rcZero();if(!row)return sea?rcZero():null;const g=rcGrams(i);if(g==null)return sea||!row.v[0]?rcZero():null;return rcMul(row.v,g*q)}
// the whole recipe: totals, and the ingredients the app couldn't count
function rcTot(r){const T=rcZero(),miss=[];(r.ing||[]).forEach((i,k)=>{const n=rcNut(i,r.serv);if(!n)miss.push(k);else for(const x in T)T[x]+=n[x]||0});T.miss=miss;return T}
/* calories and the rest per serving, added up from the ingredients. off = what to add on top (a recipe whose calories were typed in keeps
   that difference while its amounts change). Built-in recipes keep their own sodium, since salt to taste isn't in the list. */
function rcApply(r,off){const T=rcTot(r),s=+r.serv||1,v=k=>Math.max(0,(T[k]+(off&&+off[k]||0))/s);if(T.miss.length&&!r.auto&&!off)return r;
 r.k=Math.round(v('k'));r.p=Math.round(v('p'));if(off&&off.nc)return r;r.c=Math.round(v('c'));r.sg=Math.round(v('sg'));r.f=Math.round(v('f'));r.fb=Math.round(v('fb'));r.fx=true;
 if(off&&off.na!=null||r.auto)r.na=Math.round(v('na')/10)*10;return r}
/* 15.61: built-in recipes get their numbers from their ingredients too, so the parts always add up to the total */
RECIPES.forEach(r=>rcApply(r));var rcOn=true;
if(typeof module!=='undefined')module.exports={rcTot,rcRow,rcGrams,rcNut};
