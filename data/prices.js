/* Thrive grocery price estimates (US supermarket, late 2026, rough averages).
   Row: [keywords (the longest keyword found in the name wins), price in $, unit, options]
   unit: lb = per pound, ea = each, can = per can/jar/bag/block, cup = per cup, tbsp = per tablespoon, oz = per ounce
   options: w = pounds per piece (for lb items counted by piece), c = pounds per cup, n = pieces per cup */
window.THRIVE_PRICES=[
// meat & fish
['smoked salmon',1.6,'oz'],['beef jerky',1.9,'oz'],['sliced turkey',0.6,'oz'],['turkey bacon',0.4,'ea'],
['salmon',11,'lb',{w:.35}],['cod',10,'lb',{w:.375}],['tilapia',6,'lb',{w:.375}],['shrimp',10,'lb'],
['tuna',1.5,'can'],['sirloin',11,'lb',{w:.5}],['flank steak',11,'lb'],['steak',11,'lb',{w:.5}],
['85% lean ground beef',6,'lb'],['ground beef',6.5,'lb'],['ground turkey',5.5,'lb'],['ground chicken',5,'lb'],
['chicken sausage',1.6,'ea'],['sausage',1.4,'ea'],['chicken thigh',3.5,'lb'],['chicken breast',4.5,'lb',{w:.5}],
['pork chop',4.5,'lb',{w:.5}],['pork tenderloin',4.5,'lb'],['pork shoulder',3,'lb'],['ground pork',4,'lb'],
// dairy & eggs
['egg whites',1.2,'cup'],['egg',.3,'ea'],['greek yogurt',1.4,'cup'],['yogurt',1.1,'cup'],['cottage cheese',1.3,'cup'],
['cream cheese',.25,'tbsp'],['ricotta',2,'cup'],['feta',.35,'tbsp'],['queso fresco',.45,'oz'],['parmesan',.35,'tbsp'],['blue cheese',.35,'tbsp'],
['string cheese',.6,'ea'],['swiss cheese',.45,'ea'],['mozzarella balls',3,'cup'],['shredded mozzarella',2,'cup'],['cheddar',2.2,'cup'],
['butter',.15,'tbsp'],['almond milk',.25,'cup'],['soy milk',.3,'cup'],['coconut milk',2.5,'can'],['milk',.3,'cup'],
// produce
['avocado',1.5,'ea',{n:1.5}],['guacamole',2.5,'cup'],['banana',.3,'ea',{n:1.5}],['apple',1,'ea'],['pear',1.1,'ea'],
['lemon juice',.25,'ea'],['lemon',.7,'ea'],['lime',.4,'ea'],
['bell pepper',1.3,'ea',{n:1}],['onion',.9,'ea',{n:1}],['green onion',.15,'ea'],['garlic',.15,'ea'],['ginger',.25,'tbsp'],
['cherry tomato',1.5,'cup'],['tomato',.9,'ea',{n:1}],['cucumber',.9,'ea',{n:1}],['zucchini',1,'ea',{n:1}],
['spaghetti squash',4,'ea'],['sweet potato',1.2,'ea'],['baby potato',2,'lb'],['potato',1,'ea'],
['baby carrot',.6,'cup'],['shredded carrot',.6,'cup'],['carrot',.25,'ea',{n:1}],['celery',.3,'ea'],
['spinach',.8,'cup'],['kale',.6,'cup'],['mixed greens',.8,'cup'],['romaine',2.5,'ea',{n:6}],['butter lettuce',3,'ea'],['lettuce',.5,'cup'],
['coleslaw',2.5,'can'],['cabbage',.5,'cup'],['broccoli florets',1.2,'cup'],['broccoli',2.5,'ea',{n:4}],['cauliflower',3.5,'ea',{n:4}],
['green beans',2.5,'lb',{c:.25}],['asparagus',3.5,'lb'],['brussels',3,'lb'],['mushroom',1.2,'cup'],
['berr',2,'cup'],['raspberr',2.5,'cup'],['blueberr',2,'cup'],['cilantro',1,'ea',{n:2}],['parsley',1,'ea',{n:2}],['herbs',1.5,'cup'],['mint',2,'ea',{n:2}],['basil',3,'ea'],
['chili',.25,'ea'],['pico de gallo',2.5,'cup'],['salsa',.2,'tbsp'],['hummus',.25,'tbsp'],
// frozen
['riced cauliflower',1,'cup'],['frozen cauliflower',2.5,'lb'],['frozen mixed berr',1.3,'cup'],['frozen berr',1.3,'cup'],['frozen peas',.6,'cup'],['frozen corn',.6,'cup'],
['stir-fry vegetables',.8,'cup'],['edamame',1,'cup'],['frozen banana',.3,'ea'],
// grains & bread
['bread',.3,'ea'],['bagel',.6,'ea'],['tortilla',.35,'ea'],['pita',.6,'ea'],['bun',.6,'ea'],['rice cakes',.2,'ea'],
['oats',.35,'cup'],['granola',.25,'tbsp'],['quinoa',1.2,'cup'],['bulgur',.9,'cup'],['masarepa',.7,'cup'],['couscous',.8,'cup'],['brown rice',.5,'cup'],
['spaghetti',.15,'oz'],['rotini',.15,'oz'],['pasta',.6,'cup'],['lasagna',.3,'ea'],['soba',.4,'oz'],['rice noodles',.3,'oz'],
['breadcrumb',.6,'cup'],['almond flour',2.5,'cup'],
// pantry (canned, nuts, sauces, spices)
['beans',1.2,'can'],['chickpeas',1.2,'can'],['lentils',.8,'cup'],['crushed tomatoes',1.8,'can'],['diced tomatoes',1.3,'can'],['marinara',3.5,'can'],
['enchilada sauce',2,'can'],['green chiles',1.3,'can'],['water chestnuts',1.6,'can'],['broth',.6,'cup'],['olives',3,'cup'],['pickle',.3,'ea'],['capers',.15,'tbsp'],
['protein powder',1.2,'ea'],['peanut butter',.2,'tbsp'],['almond butter',.4,'tbsp'],['tahini',.4,'tbsp'],['pesto',.5,'tbsp'],
['walnut',.4,'tbsp'],['almonds',.6,'oz'],['sliced almonds',.4,'tbsp'],['peanuts',.25,'tbsp'],['pine nuts',.8,'tbsp'],['nuts',.4,'tbsp'],['pumpkin seeds',.35,'tbsp'],
['chia',.3,'tbsp'],['flax',.15,'tbsp'],['sesame seeds',.1,'tbsp'],['chocolate chips',.25,'tbsp'],['raisins',.15,'tbsp'],
['olive oil',.2,'tbsp'],['oil',.15,'tbsp'],['cooking spray',.05,'tbsp'],['honey',.25,'tbsp'],['maple',.35,'tbsp'],
['soy sauce',.1,'tbsp'],['tamari',.15,'tbsp'],['coconut aminos',.35,'tbsp'],['hoisin',.15,'tbsp'],['teriyaki',.15,'tbsp'],['fish sauce',.1,'tbsp'],
['sriracha',.1,'tbsp'],['hot sauce',.05,'tbsp'],['mayo',.1,'tbsp'],['mustard',.08,'tbsp'],['vinaigrette',.15,'tbsp'],['vinegar',.06,'tbsp'],
['curry paste',.4,'tbsp'],['cornstarch',.05,'tbsp'],['baking powder',.05,'tbsp'],['vanilla',.4,'tbsp'],
['salt',.02,'tbsp'],['pepper',.1,'tbsp'],['seasoning',.25,'tbsp'],['spice',.25,'tbsp'],['powder',.2,'tbsp'],['paprika',.2,'tbsp'],['cumin',.2,'tbsp'],
['oregano',.2,'tbsp'],['thyme',.2,'tbsp'],['turmeric',.2,'tbsp'],['cinnamon',.15,'tbsp'],['coriander',.2,'tbsp'],['flakes',.15,'tbsp'],['garlic powder',.2,'tbsp'],['chili powder',.2,'tbsp'],['curry powder',.25,'tbsp'],['tofu',2.5,'can'],
['white rice',.4,'cup'],['macaroni',.12,'oz'],['tomato sauce',1.1,'can'],['all-purpose flour',.15,'cup'],['ketchup',.1,'tbsp'],['worcestershire',.15,'tbsp'],['brown sugar',.05,'tbsp'],['bok choy',2.5,'lb',{w:.35}]
];
