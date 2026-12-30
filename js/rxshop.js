/* Shopping help on every recipe (15.44): "Fresh, frozen or canned?" says which form of an ingredient suits this recipe,
   and "Can't find something?" says what to use instead.
   FORMS row: [ingredient name regex, [[how the recipe uses it (regex on the sentences that mention it) or null, form key], …]]; first match wins.
   SWAPS row: [ingredient name regex, [[flags, text, dish], …]]. Flags are what the swap brings in, so it is left out of recipes
   that promise otherwise: d dairy, g gluten, a not vegan (egg, honey), m meat or fish. dish = only for these prepDish() kinds.
   A swap must never bring in nuts, peanuts, sesame or shellfish the original didn't have, unless the text is about swapping one for another.
   Every text is translated whole (tools/i18n/<lang>/done.json). QA recipe_shop fails if a new built-in ingredient is in neither
   SWAPS nor SWAP_NONE. */
const FF_V={fr:['Buy fresh','fresh'],fz:['Buy frozen','frozen'],cn:['Buy canned','canned'],jr:['Buy jarred','canned'],dr:['Buy dried','canned'],
 ff:['Fresh or frozen','either'],fc:['Fresh or canned','either'],cf:['Canned or frozen','either']};
const FF_T={
 crisp:['fr','Fresh gets brown and crisp. Frozen works too, but it lets out water, so cook it straight from the bag and give it a few more minutes.'],
 tender:['ff','It cooks until tender here, so frozen is just as good and already cut. Add it straight from the bag.'],
 riced:['fz','Frozen is already riced and saves a lot of chopping. Cook off the extra water in a hot pan.'],
 leafcook:['ff','It wilts down here, so frozen works well. Thaw it, squeeze out the water and use about ¼ cup for each cup of fresh.'],
 leafraw:['fr','It isn’t cooked down here, and frozen leaves turn limp and wet.'],
 leafblend:['fr','A bag of fresh leaves is ready to blend. Most frozen spinach is meant to be cooked first.'],
 corn:['fz','Frozen corn is sweet and has no added salt. Canned works too: drain it first.'],
 cornraw:['cf','Canned corn is ready to eat: just drain it. If you buy frozen, cook it as the bag says first, then let it cool.'],
 frveg:['fz','Frozen is already cut and keeps its color. Cook it straight from the bag.'],
 edamame:['fz','Edamame is almost always sold frozen. Cook it as the bag says before you eat it.'],
 beansg:['fr','Fresh stays snappy. Frozen works too: skip the trimming and cook them straight from the bag. Canned are too soft.'],
 asp:['fr','Frozen and canned asparagus turn soft and stringy.'],
 brus:['fr','Fresh gets crisp edges. Frozen sprouts stay soft.'],
 pods:['fr','Fresh keeps the crunch. Frozen pods go soft.'],
 mush:['fr','Fresh mushrooms brown well. Canned ones are soft and salty and won’t brown.'],
 shii:['fr','Dried work too: soak them in hot water for 20 minutes, then slice them.'],
 pepcook:['ff','The peppers cook until soft here, so frozen pepper strips save you the cutting.'],
 pepraw:['fr','Fresh keeps its crunch and shape. Frozen peppers are soft once thawed.'],
 onion:['ff','It cooks until soft here, so frozen chopped onion saves you the cutting.'],
 carsoup:['ff','Frozen sliced carrots work well in soup. Add them when you would add the fresh ones.'],
 potato:['fr','Fresh has the best texture here. Canned is too soft.'],
 squash:['ff','Frozen cubes save the peeling and cutting. Cook them straight from the bag and give them a few more minutes.'],
 zuke:['fr','Frozen turns watery once it thaws.'],
 tomcan:['cn','Canned tomatoes are picked ripe, so they taste better in a sauce than most fresh ones.'],
 tomraw:['fr','Canned tomatoes are too wet for this one.'],
 cherry:['fr','Small tomatoes taste good all year. Canned ones are too wet here.'],
 sprout:['fr','Canned bean sprouts are limp and lose the crunch.'],
 avomash:['ff','It gets mashed or blended here, so frozen avocado chunks work once thawed.'],
 avo:['fr','Frozen avocado turns too soft to slice.'],
 frblend:['fz','Frozen fruit makes it thick and cold without ice. With fresh fruit, add a handful of ice.'],
 fruitblend:['ff','Fresh works. Frozen makes it thicker and colder.'],
 banfz:['fz','Freeze your own: peel ripe bananas, break them into chunks and freeze them in a bag.'],
 frbake:['fz','Frozen costs less and works just as well here. Stir it in straight from the freezer so the color doesn’t run.'],
 frtop:['ff','Fresh holds its shape on top. Frozen, thawed in the fridge overnight, is juicier and costs less out of season.'],
 berryfr:['fr','Frozen berries turn soft and wet once they thaw.'],
 cherries:['fz','Frozen cherries are already pitted, and good all year.'],
 mango:['fr','Fresh holds its shape. Frozen chunks work when mangoes aren’t in season: thaw them and drain them well.'],
 peach:['fc','Canned peaches in juice (not syrup) are ready to use all year. Drain them first.'],
 pine:['fc','Canned pineapple in juice (not syrup) is already cut. Drain it well so it browns.'],
 beet:['cn','Canned or vacuum-packed beets are already cooked and peeled.'],
 rrp:['jr','Jarred peppers are already roasted and peeled. Drain them and pat them dry.'],
 pump:['cn','Buy plain pumpkin puree, not pumpkin pie filling, which has sugar in it.'],
 beans:['cn','Canned beans are already cooked. From dried, 1 can is about 1½ cups cooked, or ½ cup dried beans you cook first.'],
 lentils:['dr','The cooking time here is for dried lentils. Canned are already soft: add them near the end and use less liquid.'],
 coco:['cn','Buy it in a can. The coconut milk sold in cartons for drinking is too thin.'],
 wchest:['cn','Canned water chestnuts are peeled and stay crunchy. Drain them.'],
 chiles:['cn','Canned green chiles are already roasted and peeled.'],
 tuna:['cn','Canned in water is the lightest. Drain it well. A pouch works too.'],
 shrimp:['fz','Most shrimp at the fish counter was frozen and thawed, so a frozen bag is often fresher. Thaw it in the fridge overnight, or in a sealed bag in cold water.'],
 cshrimp:['fz','Frozen cooked shrimp only needs thawing in the fridge overnight.'],
 salmon:['ff','Frozen salmon is just as good. Thaw it in the fridge overnight and pat it dry.'],
 sushi:['ff','If you eat it raw, buy fish sold for eating raw. It has been deep-frozen to kill parasites, which a home freezer may not do. Otherwise cook it.'],
 wfish:['fz','White fish is usually frozen soon after the catch, so frozen fillets are a good buy. Thaw them in the fridge overnight and pat them dry.'],
 meat:['ff','Both work. Thaw frozen meat all the way in the fridge, usually overnight, so it cooks evenly.'],
 steak:['fr','Fresh browns best. If yours is frozen, thaw it in the fridge overnight and pat it very dry.'],
 ckchick:['fc','Leftover or store-roasted chicken has the most flavor. Canned chicken works too: drain it well.'],
 dough:['ff','Thaw frozen dough in the fridge overnight, then let it sit out for 30 minutes so it stretches.'],
 crust:['fz','Frozen crusts keep for months and bake up well.'],
 fries:['fz','Frozen ones are already partly cooked, so they crisp in the oven.']};
const FF_BLEND=/\bblend(?:er|ed)?\b/i,FF_BAKE=/\b(?:batter|muffins?|baked?|baking dish|oven|simmer|dish:bake)\b/i;
const FORMS=[
 [/^riced cauliflower$/,[[null,'riced']]],
 [/^(?:broccoli|cauliflower)(?: florets)?$/,[[/\broast|sheet pan|stir-fry|dish:sheet/i,'crisp'],[null,'tender']]],
 [/^frozen (?:cauliflower florets|green beans|mixed vegetables|peas|peas and carrots|stir-fry vegetables)$|^mixed stir-fry vegetables$|^peas and carrots$|^peas$/,[[null,'frveg']]],
 [/^(?:baby spinach|spinach|spinach, chopped|kale|chopped kale)$/,[[FF_BLEND,'leafblend'],[/\bwilt|\bcook|simmer|ricotta|patties|the (?:6 )?cups|quesadilla/i,'leafcook'],[null,'leafraw']]],
 [/^(?:frozen )?corn$/,[[/\bthaw/i,'cornraw'],[null,'corn']]],
 [/edamame/,[[null,'edamame']]],
 [/^green beans$/,[[null,'beansg']]],[/^asparagus$/,[[null,'asp']]],[/^brussels sprouts$/,[[null,'brus']]],[/^(?:sugar )?(?:snap|snow) peas(?: and carrots)?$/,[[null,'pods']]],
 [/^(?:sliced |cremini |white )?mushrooms$/,[[null,'mush']]],[/^shiitake mushrooms$/,[[null,'shii']]],
 [/^(?:(?:red|green|yellow|orange) )?(?:bell )?peppers?$/,[[/\bhalve\b|thin strips|charred|roast|sheet pan|sticks|stir-fry|dish:(?:sheet|fajita)/i,'pepraw'],[/until (?:very )?soft|until tender|simmer|\bcook|dish:(?:soup|egg|taco)/i,'pepcook'],[null,'pepraw']]],
 [/^(?:yellow |white )?onions?$/,[[/roast|sheet pan|rings|charred|stir-fry|raw|sprinkle|top with|fill the/i,null],[/until (?:very )?soft|until tender|simmer|dish:soup/i,'onion'],[null,null]]],
 [/^(?:large )?carrots?$/,[[/simmer|broth|until soft/i,'carsoup'],[null,null]]],
 [/^(?:(?:large|medium|small|baby|russet|red) )?(?:sweet )?potato(?:es)?$/,[[null,'potato']]],
 [/butternut squash$/,[[null,'squash']]],[/^(?:zucchinis?|eggplants?)$/,[[null,'zuke']]],
 [/^(?:crushed|diced|fire-roasted) tomatoes(?: with chiles)?$|^tomato sauce$/,[[null,'tomcan']]],
 [/^(?:roma |plum |large )?tomato(?:es| slice)?$/,[[null,'tomraw']]],[/^(?:cherry|grape) tomatoes$/,[[null,'cherry']]],
 [/^bean sprouts$/,[[null,'sprout']]],
 [/^avocados?$/,[[/\bmash|\bblend|\bsmooth/i,'avomash'],[null,'avo']]],
 [/^frozen bananas?$/,[[null,'banfz']]],
 [/^(?:ripe )?bananas?$/,[[FF_BLEND,'fruitblend'],[null,null]]],
 [/^frozen (?:mixed berries|blueberries|strawberries|raspberries|mango|pineapple|peaches|cherries)$/,[[FF_BLEND,'frblend'],[/cherries/,'cherries'],[FF_BAKE,'frbake'],[null,'frtop']]],
 [/^strawberries$/,[[FF_BLEND,'fruitblend'],[/shortcake/i,'frtop'],[/\bdip\b|goat cheese|vinaigrette/i,'berryfr'],[FF_BAKE,'frbake'],[null,'frtop']]],
 [/^(?:blueberries|raspberries|mixed berries|berries|blackberries)$/,[[FF_BLEND,'fruitblend'],[FF_BAKE,'frbake'],[null,'frtop']]],
 [/^(?:fresh )?cherries$/,[[null,'cherries']]],
 [/^mangos?$/,[[FF_BLEND,'fruitblend'],[/oat|in the morning|into a bowl/i,'frtop'],[null,'mango']]],
 [/^(?:diced |sliced )?peaches$/,[[FF_BLEND,'fruitblend'],[null,'peach']]],
 [/^pineapple(?: chunks)?$/,[[FF_BLEND,'fruitblend'],[null,'pine']]],
 [/^cooked beets?$/,[[null,'beet']]],[/^roasted red peppers$/,[[null,'rrp']]],[/^pumpkin puree$/,[[null,'pump']]],
 [/^(?:black|kidney|pinto|white|cannellini) beans$|^chickpeas$/,[[null,'beans']]],[/\blentils$/,[[null,'lentils']]],
 [/^(?:light |full-fat )?coconut milk$/,[[null,'coco']]],[/^water chestnuts$/,[[null,'wchest']]],[/^diced green chiles$/,[[null,'chiles']]],
 [/^tuna(?: in water)?$/,[[null,'tuna']]],
 [/^cooked shrimp$/,[[null,'cshrimp']]],[/\bshrimp\b/,[[null,'shrimp']]],
 [/^cooked or sushi-grade salmon$/,[[null,'sushi']]],[/^salmon fillets?/,[[null,'salmon']]],[/^(?:cod|tilapia)\b/,[[null,'wfish']]],
 [/^cooked chicken/,[[null,'ckchick']]],
 [/^(?:flank|sirloin|skirt) steak$|ribeye$/,[[null,'steak']]],
 [/^(?:boneless skinless )?chicken (?:breasts?|thighs|tenderloins|wings)$|^bone-in chicken pieces$|\bground (?:beef|turkey|chicken|pork|lamb or beef)$|^pork tenderloin$|pork chops|pork shoulder$|^baby back ribs$/,[[null,'meat']]],
 [/^pizza dough$/,[[null,'dough']]],[/^pie crusts?$/,[[null,'crust']]],[/^frozen french fries$|^onion rings$/,[[null,'fries']]]];
/* sold everywhere, or the recipe is that ingredient: no swap */
const SWAP_NONE=/^(?:water|salt|fine salt|flaky (?:sea )?salt|salt and pepper|(?:cracked )?black pepper|sugar|oil|cooking spray|hot coffee|cold coffee|onion rings|chili with beans|hot dogs|sprinkles|maraschino cherry|popcorn kernels|air-popped popcorn|frozen french fries|m&m candies|hard-boiled eggs?)$/;
const SWAPS=[
 // vegetables and herbs
 [/^(?:baby spinach|spinach|spinach, chopped)$/,[['','Baby kale or Swiss chard']]],[/^(?:chopped )?kale$/,[['','Spinach (it cooks in half the time) or Swiss chard']]],
 [/^arugula$/,[['','Baby spinach or watercress']]],[/^mixed greens$/,[['','Baby spinach or any lettuce']]],
 [/^butter lettuce$/,[['','Romaine or iceberg leaves']]],[/lettuce|romaine/,[['','Any crisp lettuce, or shredded cabbage']]],
 [/^broccoli/,[['','Cauliflower or green beans']]],[/^riced cauliflower$/,[['','Cooked rice (it has many more carbs)'],['','A head of cauliflower, pulsed in a food processor']]],[/cauliflower/,[['','Broccoli']]],
 [/^(?:(?:red|green|yellow) )?(?:bell )?peppers?$/,[['','Any color of bell pepper, or poblano peppers']]],
 [/^roasted red peppers$/,[['','Bell peppers, roasted at 450°F (230°C) for 25 minutes and peeled']]],
 [/^red onion$/,[['','White onion or shallots']]],[/^(?:white |yellow )?onions?$/,[['','Shallots or leeks'],['','1 tablespoon onion powder for each onion']]],[/^shallot/,[['','Half a small onion for each 2 shallots']]],
 [/^green onions$/,[['','Chives or finely chopped onion']]],[/^chives$/,[['','Green onions, the green part only']]],
 [/^roasted garlic$/,[['','1 teaspoon garlic powder']]],[/^garlic$/,[['','⅛ teaspoon garlic powder for each clove']]],
 [/^(?:grated |fresh )?ginger$/,[['','¼ teaspoon ground ginger for each tablespoon of fresh']]],[/^ground ginger$/,[['','Fresh ginger: 1 tablespoon for each ¼ teaspoon']]],
 [/^jalapeños?$|^chili$/,[['','Serrano pepper (hotter, so use half)'],['','A pinch of red pepper flakes']]],[/^pickled jalapeños$/,[['','Fresh jalapeño, thinly sliced'],['','Banana pepper rings']]],
 [/carrot, cucumber and pepper sticks|cucumber and pepper sticks|celery and carrot sticks/,[['','Any crunchy vegetables you have']]],
 [/^snap peas and carrots$|^(?:snap|snow) peas$/,[['','Green beans, or any other pea pods']]],
 [/^peas and carrots$|^frozen peas and carrots$|^frozen mixed vegetables$|stir-fry vegetables$/,[['','Any mix of small-cut vegetables']]],
 [/carrots?$/,[['','Parsnips, or bell pepper if you want crunch']]],[/^celery/,[['','Fennel, or bell pepper for the crunch']]],
 [/^(?:zucchini)$/,[['','Yellow squash or eggplant']]],[/^eggplant$/,[['','Zucchini or portobello mushrooms']]],[/^cucumbers?$/,[['','Raw zucchini or celery']]],
 [/^cherry tomatoes$/,[['','Regular tomatoes, cut into chunks']]],[/^tomato(?:es| slice)?$/,[['','Cherry tomatoes, halved']]],
 [/^crushed tomatoes$/,[['','Canned whole or diced tomatoes, crushed by hand or blended'],['','Tomato sauce']]],[/^diced tomatoes with chiles$/,[['','Diced tomatoes plus a chopped jalapeño']]],[/^fire-roasted tomatoes$/,[['','Regular diced tomatoes plus ½ teaspoon smoked paprika']]],[/^diced tomatoes$/,[['','Crushed tomatoes, or fresh tomatoes, chopped']]],
 [/^tomato sauce$/,[['','Half tomato paste and half water']]],[/^tomato paste$/,[['','3 times as much tomato sauce, simmered until thick'],['','Ketchup, in a pinch (it’s sweeter)']]],[/^sun-dried tomatoes$/,[['','Roasted red peppers or olives']]],
 [/^avocados?$/,[['','Guacamole or hummus']]],[/^guacamole$/,[['','Mashed avocado with lime and salt']]],
 [/mushrooms$/,[['','Any other mushrooms'],['','Zucchini or eggplant']]],
 [/^asparagus$/,[['','Green beans or broccoli']]],[/green beans$/,[['','Asparagus or snap peas']]],[/^brussels sprouts$/,[['','Broccoli or cabbage wedges']]],
 [/^cooked beet$/,[['','Cooked carrot or cherry tomatoes']]],[/^bean sprouts$/,[['','Shredded cabbage or thinly sliced snow peas']]],[/bok choy$/,[['','Napa cabbage, Swiss chard or spinach']]],
 [/^shredded cabbage$/,[['','Bagged coleslaw mix']]],[/^coleslaw mix$/,[['','Any cabbage, thinly sliced, plus a grated carrot']]],[/^kimchi$/,[['','Sauerkraut with a little hot sauce']]],
 [/^sweet potato|sweet potatoes$|sweet potato$/,[['','Butternut squash or regular potatoes']]],[/butternut squash$/,[['','Sweet potatoes, or another winter squash']]],[/spaghetti squash$/,[['','Zucchini noodles'],['g','Spaghetti']]],[/potatoes$/,[['','Any other potatoes, cut to the same size']]],
 [/corn$/,[['','Peas or diced bell pepper']],/^(?:frozen )?corn$/],[/^edamame in pods$|^frozen edamame in pods$/,[['','Snap peas']]],[/edamame$/,[['','Green peas or chickpeas']]],[/^frozen peas$/,[['','Edamame or chopped green beans']]],
 [/^cilantro$/,[['','Flat-leaf parsley with a squeeze of lime'],['','Green onions']]],[/^parsley$/,[['','Cilantro or celery leaves'],['','Dried parsley: use a third as much']]],[/^basil$/,[['','Dried basil: use a third as much'],['','Fresh oregano or parsley']]],[/^fresh dill$/,[['','Dried dill: use a third as much']]],[/^fresh mint leaves$|^fresh herbs/,[['','Fresh basil or parsley']]],
 [/^water chestnuts$/,[['','Celery or radishes, sliced']]],[/^diced green chiles$/,[['','A green bell pepper and a jalapeño, finely chopped']]],
 // fruit
 [/^lemon zest$/,[['','Lime or orange zest']]],[/^lemon juice$/,[['','Lime juice, or a light vinegar (use half)']]],[/^lime juice$/,[['','Lemon juice, or a light vinegar (use half)']]],[/^lemon wedge$/,[['','Lime']]],
 [/^lemons?(?:, zested)?$/,[['','Lime'],['','Bottled lemon juice: 3 tablespoons for each lemon']]],[/^lime/,[['','Lemon'],['','Bottled lime juice: 2 tablespoons for each lime']]],
 [/^orange$/,[['','2 clementines or ⅓ cup orange juice']]],[/^orange juice$/,[['','Pineapple juice'],['','Apple juice with a squeeze of lemon']]],
 [/apple$|apples$|^apples?, diced$/,[['','Pear']],/^(?:green )?apples?(?:, diced)?$/],[/^pear/,[['','Apple']]],
 [/bananas?$/,[['','Unsweetened applesauce: ½ cup for each banana','bake pancake'],['','Mango or avocado, for the same creaminess','smoothie'],['','Berries or any soft fruit','oat toast parfait snack bowl dip']]],
 [/^freeze-dried strawberries$/,[['','Any other freeze-dried fruit']]],[/(?<!cran)berries$/,[['','Any other berries, fresh or frozen']]],
 [/cherries$/,[['','Blueberries or raspberries']],/^(?:frozen )?cherries$/],[/^mango or 1 cup pico/,[['','Peaches or pineapple, diced']]],[/mango$/,[['','Peaches or pineapple']]],[/peaches$/,[['','Nectarines or mango']]],[/pineapple(?: chunks)?$/,[['','Mango']]],[/^pumpkin puree$/,[['','Mashed sweet potato or butternut squash']]],
 [/^raisins$|^dried cranberries$/,[['','Any chopped dried fruit']]],
 // beans, soy
 [/^chickpeas$/,[['','White beans']]],[/^(?:white|cannellini) beans$/,[['','Chickpeas or navy beans']]],[/^(?:black|kidney|pinto) beans$/,[['','Any other canned beans']]],[/^refried beans$/,[['','Canned pinto or black beans, mashed with a little water']]],
 [/red lentils$/,[['','Yellow lentils (moong dal), which turn just as soft']]],[/lentils$/,[['','Any brown or green lentils. Red ones cook in 15 minutes and turn soft']]],[/tofu$/,[['','Tempeh, or chickpeas if you can’t find either']]],[/^tempeh$/,[['','Extra-firm tofu, pressed']]],
 // meat, fish
 [/^ground turkey$|lean ground turkey$/,[['m','Ground chicken'],['','Crumbled firm tofu or cooked lentils']]],[/^ground chicken$/,[['m','Ground turkey']]],[/ground pork$/,[['m','Ground turkey or chicken']]],[/ground beef$|^ground lamb or beef$/,[['m','Ground turkey or chicken'],['','Crumbled firm tofu or cooked lentils']]],
 [/^chicken wings$/,[['m','Chicken drumsticks (cook 15 to 20 minutes longer)']]],[/^bone-in chicken pieces$/,[['m','Boneless chicken thighs (they cook faster)']]],
 [/^cooked chicken/,[['m','Leftover turkey'],['','Chickpeas']]],
 [/chicken thighs$/,[['m','Chicken breast (it cooks a little faster and is drier)'],['','Extra-firm tofu']]],[/^(?:boneless skinless )?chicken (?:breasts?|tenderloins)$/,[['m','Chicken thighs or turkey breast'],['','Extra-firm tofu']]],
 [/steak$|ribeye$/,[['m','Any other lean steak, like sirloin, skirt or flat iron'],['m','Chicken thighs (cook to 165°F / 74°C)']]],
 [/^pork tenderloin$/,[['m','Pork loin chops, or chicken breast (cook to 165°F / 74°C)']]],[/pork chops/,[['m','Pork loin or chicken breast (cook chicken to 165°F / 74°C)']]],[/^boneless pork shoulder$/,[['m','Boneless chicken thighs (they need far less time)']]],[/^baby back ribs$/,[['m','Spare ribs (cook 30 to 60 minutes longer)']]],[/^char siu or cooked pork$/,[['m','Cooked chicken']]],
 [/^cooked shrimp$/,[['m','Cooked chicken or crab']]],[/shrimp/,[['m','Scallops, or firm white fish in chunks'],['m','Chicken breast in small pieces (cook to 165°F / 74°C)']]],
 [/^smoked salmon$/,[['m','Smoked trout or canned salmon']]],[/^cooked or sushi-grade salmon$/,[['m','Cooked shrimp or canned salmon']]],[/^salmon fillets/,[['m','Trout or arctic char']]],[/^(?:cod|tilapia)/,[['m','Haddock, tilapia, cod or any firm white fish']]],[/^tuna/,[['m','Canned salmon or canned chicken'],['','Chickpeas, mashed']]],
 [/^turkey bacon$/,[['m','Regular bacon or sliced ham']]],[/^(?:bacon|pancetta or bacon)$/,[['m','Turkey bacon or diced ham']]],[/sausage|^beef hot dogs$/,[['m','Any other sausage you like. Cook raw ones all the way through']]],[/^pepperoni$/,[['m','Salami or cooked sausage']]],[/ham$|^sliced turkey breast$|^deli roast beef$/,[['m','Any other sliced deli meat']]],[/beef jerky$/,[['m','Turkey jerky']]],
 // dairy, eggs
 [/^eggs?$/,[['','For each egg: 1 tablespoon ground flaxseed mixed with 3 tablespoons water, left 5 minutes','batter']]],[/egg whites$/,[['a','Whole eggs: 1 egg for each 2 whites']]],
 [/greek yogurt$/,[['d','Skyr, or regular yogurt strained through a paper towel'],['','Thick dairy-free yogurt']]],[/^plain kefir$/,[['d','Plain yogurt thinned with a little milk'],['','Dairy-free kefir or yogurt drink']]],
 [/^sour cream$/,[['d','Plain Greek yogurt'],['','Dairy-free sour cream']]],[/^tzatziki$/,[['d','Greek yogurt with grated cucumber, garlic and lemon'],['','Hummus']]],[/cottage cheese$/,[['d','Ricotta or thick Greek yogurt']]],[/ricotta$/,[['d','Cottage cheese, blended smooth']]],
 [/^sweetened condensed milk$/,[['','Sweetened condensed coconut milk']]],[/^evaporated milk$/,[['d','Half-and-half']]],[/^buttermilk$/,[['d','1 cup milk plus 1 tablespoon lemon juice, left 5 minutes']]],[/^half-and-half$/,[['d','Half milk and half cream'],['','Oat milk creamer']]],[/^heavy cream$/,[['','Full-fat coconut milk'],['d','Half-and-half (thinner, and it won’t whip)']]],[/^whipped cream$/,[['','Whipped coconut cream'],['d','Thick Greek yogurt']]],
 [/^(?:unsweetened )?(?:almond|soy) milk$/,[['','Oat milk or any other plant milk'],['d','Dairy milk']]],[/coconut milk$/,[['d','Half-and-half (don’t let it boil)'],['','Oat milk creamer']]],[/milk$/,[['','Oat or soy milk'],['d','Any other dairy milk']]],
 [/^cold butter$/,[['','Cold plant-based butter sticks']]],[/butter$/,[['','Olive oil: use three quarters as much'],['','Plant-based butter']],/^(?:melted )?butter$/],
 [/^almond butter$|^cashew butter$|^peanut butter$/,[['','Any other nut butter, or sunflower seed butter if you avoid nuts']]],
 [/parmesan/,[['d','Pecorino, asiago or grana padano'],['','Nutritional yeast: use half as much']]],[/feta/,[['d','Goat cheese or cotija']]],[/blue cheese crumbles|crumbled blue cheese|^blue cheese$/,[['d','Feta or gorgonzola']]],[/^goat cheese$/,[['d','Feta or cream cheese']]],[/cream cheese$/,[['d','Goat cheese, or ricotta blended smooth']]],
 [/mozzarella balls$|^fresh mozzarella$/,[['d','Burrata or regular mozzarella']]],[/string cheese/,[['d','Any firm cheese, cut into sticks']]],[/mozzarella$/,[['d','Provolone or Monterey Jack']]],[/^(?:shredded |sharp )*cheddar$|^shredded (?:sharp )?cheddar$|^shredded (?:mexican )?cheese$|^american cheese$/,[['d','Colby, Monterey Jack or any melting cheese']]],[/^(?:swiss cheese|gouda|provolone|pepper jack)$/,[['d','Any other sliced cheese that melts']]],
 [/ice cream$/,[['','Dairy-free ice cream'],['d','Frozen yogurt']]],[/^alfredo sauce$/,[['d','Cream cheese and parmesan, melted with a little milk']]],
 [/queso fresco$/,[['d','Mild feta or shredded mozzarella']]],
 // grains
 [/^masarepa/,[['','Masa harina (the dough is softer, so shape it a little thicker). Regular cornmeal won’t hold together']]],
 [/bulgur$/,[['g','Couscous (it only needs 5 minutes)'],['','Cooked quinoa (the mixture will be softer)']]],
 [/^cooked rice$|day-old/,[['','Frozen or microwave cooked rice'],['','Cooked quinoa']]],[/^cooked brown rice/,[['','Frozen or microwave cooked rice'],['','Cooked quinoa']]],[/^brown rice cakes$/,[['g','Whole-grain toast or crackers'],['','Corn cakes']]],
 [/^brown rice$/,[['','White rice (cook it 15 minutes) or quinoa (15 minutes)']]],[/rice$/,[['','Any other rice: check the cooking time on the bag'],['','Quinoa (cook it 15 minutes)']],/^(?:jasmine |white )?rice$/],[/^quinoa$/,[['','Rice: check the cooking time on the bag'],['g','Couscous or bulgur']]],[/^farro$/,[['g','Pearl barley'],['','Brown rice or quinoa: check the cooking time on the bag']]],[/couscous$/,[['g','Bulgur'],['','Quinoa (cook it 15 minutes)']]],
 [/corn tortillas$/,[['g','Small flour tortillas'],['','Lettuce leaves, or a bowl with rice']]],[/tortillas?$/,[['g','Any other tortilla, pita or flatbread'],['','Large lettuce leaves']]],[/^tortilla chips$/,[['','Corn tortillas, cut into triangles and baked until crisp']]],
 [/^rice noodles$/,[['g','Thin spaghetti'],['','Glass noodles']]],[/^soba noodles$|^egg noodles$|^lo mein or spaghetti noodles$/,[['g','Whole-wheat spaghetti, or ramen without the packet']]],[/lasagna noodles$/,[['','Thin slices of zucchini'],['g','No-boil lasagna sheets']]],[/orzo$/,[['g','Any small pasta'],['','Rice: check the cooking time on the bag']]],[/spaghetti$|linguine$|fettuccine$|penne$|rigatoni$|rotini$|fusilli$|farfalle$|macaroni$|pasta$/,[['g','Any other pasta shape: check the cooking time on the box'],['','Gluten-free pasta']]],
 [/oats$/,[['','Quick oats (they cook faster) or quinoa flakes']]],[/^oat flour$/,[['','Rolled oats, blended until fine']]],[/^granola$/,[['','Toasted oats with a little maple syrup'],['g','Any crunchy cereal']]],
 [/bread$|sourdough$|brioche$/,[['g','Any other bread'],['','Gluten-free bread']],/^(?!.*crumbs).*(?:bread|sourdough|brioche)$/],[/bagel(?: thin)?$|english muffin$/,[['g','Whole-grain toast or a pita']]],[/pitas?$/,[['g','A tortilla or any flatbread']]],[/buns$|rolls$/,[['g','Any roll or sliced bread'],['','Large lettuce leaves']]],[/crackers$/,[['g','Toasted pita or bread'],['','Rice cakes']]],[/croutons$/,[['g','Toasted bread cubes'],['','Roasted chickpeas']]],
 [/breadcrumbs$|^panko$/,[['g','Crushed crackers or cornflakes'],['','Rolled oats, blended until coarse']]],[/^graham cracker crumbs$/,[['g','Any plain cookies, crushed']]],[/^chocolate sandwich cookies$/,[['g','Any chocolate cookies']]],[/^crispy rice cereal$/,[['g','Any light, crunchy cereal']]],
 [/^almond flour$/,[['','Sunflower seed flour']]],[/flour$/,[['g','White whole-wheat flour'],['','A 1-to-1 gluten-free flour blend']],/^(?:all-purpose )?flour$/],[/^cornmeal$/,[['','Polenta or coarse corn grits, blended finer']]],[/^cornstarch$/,[['','Potato starch or arrowroot'],['g','Flour: use twice as much']]],[/^pancake mix$/,[['g','For each cup: 1 cup flour, 2 teaspoons baking powder, 1 tablespoon sugar and a pinch of salt']]],
 [/^pizza dough$/,[['g','Flatbread, pita or a store-bought crust (they bake faster)']]],[/^pie crusts$/,[['g','Puff pastry']]],[/^refrigerated biscuits$|^buttermilk biscuit$/,[['g','Dinner rolls or crescent roll dough']]],
 // baking and sweet
 [/^baking powder$/,[['','For each teaspoon: ¼ teaspoon baking soda plus ½ teaspoon cream of tartar']]],[/^baking soda$/,[['','Baking powder: use 3 times as much']]],[/^instant yeast$/,[['','Active dry yeast, stirred into the warm liquid for 10 minutes first']]],
 [/^honey$/,[['','Maple syrup or agave']]],[/^maple syrup$/,[['a','Honey'],['','Agave or date syrup']]],[/^molasses$/,[['','Dark brown sugar or maple syrup']]],[/^brown sugar$/,[['','White sugar plus a spoonful of molasses or maple syrup']]],[/^powdered sugar$/,[['','White sugar, blended until powdery']]],
 [/^vanilla(?: extract)?$/,[['','Maple syrup']]],[/^mint extract$/,[['','Peppermint extract: use half as much']]],
 [/^white chocolate chips$/,[['d','A white chocolate bar, chopped'],['','Dark chocolate chips']]],[/^dark chocolate$/,[['','Dark chocolate chips']]],[/chocolate chips$/,[['','A dark chocolate bar, chopped']]],[/^cacao nibs$/,[['','Chopped dark chocolate']]],[/^cocoa powder$/,[['','Cacao powder, or melted dark chocolate (use a little less sugar)']]],[/^chocolate syrup$|^hot fudge$/,[['','Melted dark chocolate']]],[/^caramel sauce$/,[['','Maple syrup or date syrup']]],[/frosting$/,[['d','Butter beaten with powdered sugar and a splash of milk']]],[/marshmallows$/,[['','Marshmallow fluff']]],
 [/protein powder$/,[['','Any protein powder you like'],['d','½ cup Greek yogurt for each scoop']]],[/^matcha/,[['','Strong green tea instead of some of the liquid']]],
 [/^coconut flakes$/,[['','Toasted oats or sunflower seeds']]],
 // nuts and seeds
 [/^pine nuts$/,[['','Sunflower seeds']]],[/almonds$|walnuts$|pecans$|cashews$|peanuts$|macadamia nuts$|^mixed nuts/,[['','Any other nuts, or sunflower or pumpkin seeds if you avoid nuts']]],
 [/^chia seeds$/,[['','Ground flaxseed']]],[/flaxseed$/,[['','Chia seeds']]],[/^(?:hemp|sunflower|pumpkin) seeds$/,[['','Any other small seeds']]],[/^sesame seeds$|^poppy seeds$/,[['','Hemp seeds, or leave them out']]],[/^everything bagel seasoning$/,[['','Garlic powder, onion powder and a pinch of salt']]],[/^tahini$/,[['','Sunflower seed butter or plain hummus']]],
 // oils, sauces, condiments
 [/^olive oil$|vegetable oil$|avocado oil$/,[['','Avocado, canola or any mild cooking oil']]],[/^coconut oil$/,[['','Any mild cooking oil'],['d','Butter']]],[/^sesame oil$/,[['','Any mild oil, with a sprinkle of toasted sesame seeds']]],
 [/soy sauce$/,[['','Tamari or coconut aminos']]],[/^coconut aminos/,[['g','Low-sodium soy sauce'],['','Gluten-free tamari']]],[/^fish sauce$/,[['g','Soy sauce with a squeeze of lime'],['','Coconut aminos with a pinch of salt']]],[/^oyster sauce$/,[['g','Hoisin sauce, or soy sauce with a little sugar']]],[/^hoisin sauce$/,[['g','BBQ sauce mixed with a little soy sauce']]],[/^teriyaki sauce$/,[['g','Soy sauce with brown sugar, garlic and ginger']]],
 [/^gochujang$/,[['','Sriracha with a little sugar']]],[/^sriracha$|^chili garlic sauce$|^hot sauce$|^buffalo sauce$/,[['','Any hot sauce you like, to taste']]],[/^sweet chili sauce$/,[['a','Honey with a little sriracha and vinegar'],['','Apricot jam with a little hot sauce and vinegar']]],[/^harissa$/,[['','Tomato paste with chili powder, cumin and a little oil']]],[/^white miso$/,[['g','Soy sauce: use half as much']]],
 [/curry paste$/,[['','Curry powder: 1 tablespoon for each 2 tablespoons of paste, plus a little oil']]],[/^curry powder$|^garam masala$/,[['','Equal parts cumin and coriander, with a pinch of turmeric and cinnamon']]],[/^chipotles? in adobo$/,[['','For each pepper: 1 teaspoon smoked paprika plus a pinch of cayenne']]],
 [/worcestershire/,[['g','Soy sauce with a splash of vinegar'],['','Balsamic vinegar with a pinch of salt']]],[/^dijon mustard$|^mustard$/,[['','Any other mustard']]],[/^honey mustard$/,[['a','Equal parts mustard and honey']]],[/^bbq sauce$/,[['','Ketchup with brown sugar, vinegar and smoked paprika']]],[/^ketchup$|^burger sauce or ketchup$/,[['','Tomato paste with a little sugar and vinegar']]],[/^burger sauce$/,[['a','Mayonnaise mixed with ketchup and chopped pickles']]],[/mayo(?:nnaise)?$/,[['d','Plain Greek yogurt'],['','Vegan mayo or mashed avocado']]],[/^cocktail or tartar sauce$/,[['a','Mayonnaise with chopped pickles and lemon']]],
 [/ranch$|^blue cheese dressing$/,[['d','Greek yogurt with lemon, garlic powder and dill'],['','Any creamy dressing you like']]],[/vinaigrette$/,[['','3 parts olive oil, 1 part any vinegar and a little mustard']]],[/^lemon tahini dressing$/,[['','Tahini thinned with lemon juice and water']]],[/^sesame (?:ginger )?dressing$/,[['g','Soy sauce, rice vinegar and a little sesame oil and ginger'],['','Rice vinegar with a little sesame oil and ginger']]],
 [/^balsamic glaze$/,[['','Balsamic vinegar simmered until syrupy']]],[/^balsamic vinegar$/,[['','Red wine vinegar with a pinch of sugar']]],[/vinegar$/,[['','Any light vinegar, or lemon juice']]],[/^marsala wine$/,[['','Dry sherry, or broth with a splash of balsamic vinegar']]],
 [/^low-sodium chicken broth$|^chicken broth$|^beef broth$/,[['','Vegetable broth, or water with a bouillon cube']]],[/broth$/,[['','Water with a vegetable bouillon cube']]],
 [/marinara/,[['','Crushed tomatoes with garlic, olive oil and Italian seasoning']]],[/^pizza sauce$/,[['','Marinara, or tomato sauce with oregano']]],[/pesto$/,[['','Chopped basil with garlic, olive oil and a squeeze of lemon']]],[/enchilada sauce$/,[['','Tomato sauce with chili powder, cumin and garlic powder']]],[/^salsa verde$/,[['','Regular salsa with a squeeze of lime']]],[/^salsa$|^pico de gallo$/,[['','Chopped tomato, onion and cilantro with lime']]],[/^hummus$/,[['','White beans mashed with olive oil and lemon']]],
 [/olives$/,[['','Any other olives, or capers (use half)']]],[/^capers$/,[['','Chopped green olives']]],[/pickle/,[['','Sliced cucumber with a splash of vinegar and salt']]],[/^roasted seaweed$/,[['','Kale chips, or lettuce leaves for wrapping']]],
 // spices
 [/^chili powder$/,[['','2 parts paprika, 1 part cumin and a pinch of cayenne']]],[/^taco seasoning$|^fajita seasoning$/,[['','Chili powder, cumin, garlic powder and oregano']]],[/^cajun seasoning$/,[['','Paprika, garlic powder, oregano and a pinch of cayenne']]],[/^italian seasoning$|^herbes de provence$/,[['','Dried oregano, basil and thyme']]],[/^shawarma spice$/,[['','Cumin, paprika, garlic powder and a pinch of cinnamon']]],[/^ranch seasoning$/,[['','Garlic powder, onion powder and dried dill']]],[/^lemon pepper seasoning$/,[['','Lemon zest with black pepper and salt']]],[/^pumpkin pie spice$/,[['','Cinnamon with a pinch of ginger and nutmeg']]],
 [/cumin$/,[['','Ground coriander or chili powder']]],[/^ground coriander$/,[['','Ground cumin: use half as much']]],[/^smoked paprika$/,[['','Regular paprika, or chili powder for more heat']]],[/^paprika$/,[['','Chili powder: use half as much']]],[/^turmeric$/,[['','Mild curry powder']]],[/^cinnamon$/,[['','Pumpkin pie spice, or nutmeg (use a quarter)']]],
 [/oregano$/,[['','Dried marjoram, basil or Italian seasoning']]],[/thyme$|^rosemary$/,[['','Dried oregano or Italian seasoning']]],[/^garlic powder$/,[['','1 fresh garlic clove for each ⅛ teaspoon']]],[/^red pepper flakes$|^dried red chilies$/,[['','A pinch of cayenne or a little hot sauce']]],[/^szechuan peppercorns$/,[['','Black pepper with a little lemon zest (without the tingle)']]]];
// the sentences of the recipe that mention ingredient k, in plain English
function rxUse(r,k){const n=String(r.ing[k].n).toLowerCase(),hw=(n.replace(/,.*/,'').match(/[a-zé]+$/)||[n])[0].replace(/(?:es|s)$/,''),tok=new RegExp('\\['+k+'(?:n|\\*[^\\]]+)?\\]'),name=n.replace(/^frozen |^fresh |^baby /,'');
 return(r.steps||[]).flatMap(s=>String(s).split(/(?<=[.!?])\s+/)).filter(s=>{if(tok.test(s))return true;const x=s.toLowerCase().replace(/\[[^\]]*\]/g,'');return x.includes(name)||(hw.length>3&&!/^(?:sauce|powder|pepper)$/.test(hw)&&x.includes(hw))}).map(s=>s.replace(/\[(\d+)(?:n|\*[^\]]+)?\]/g,(x,i)=>(r.ing[+i]||{}).n||'')).join(' ')}
const rxShopNm=n=>{const s=typeof foodName==='function'?foodName(n):n;return s.charAt(0).toUpperCase()+s.slice(1)};
/* [{n:[ingredient names], v:'Fresh or frozen', c:'either', t:reason}, …]; ingredients with the same advice share a line */
function rxForms(r){const out=[],by={};if(!r||!Array.isArray(r.ing))return out;
 r.ing.forEach((i,k)=>{const n=String(i.n||'').trim().toLowerCase(),F=FORMS.find(f=>f[0].test(n));if(!F)return;const use=rxUse(r,k)+' | '+r.name+' dish:'+prepDish(r)+(/smoothie|shake/i.test(r.name)?' blender':'');
  const hit=F[1].find(([re])=>!re||re.test(use)||re.test(n)),key=hit&&hit[1];if(!key)return;const[v,t]=FF_T[key];
  if(by[key]){if(!by[key].n.includes(i.n))by[key].n.push(i.n);return}out.push(by[key]={k:key,n:[i.n],v:FF_V[v][0],c:FF_V[v][1],t})});
 return out}
/* [{n:ingredient name, s:[what to use instead, best first]}, …], leaving out what would break the recipe's own tags */
function rxSwapRow(n){n=String(n||'').trim().toLowerCase();return SWAPS.find(s=>s[0].test(n)&&(!s[2]||s[2].test(n)))}
function rxSwaps(r){const out=[],seen=new Set();if(!r||!Array.isArray(r.ing))return out;const T=xTags(r.tags),dish=prepDish(r),
  no=f=>(f.includes('d')&&(T.includes('dairy-free')||T.includes('vegan')))||(f.includes('g')&&T.includes('gluten-free'))||(f.includes('a')&&T.includes('vegan'))||(f.includes('m')&&(T.includes('vegetarian')||T.includes('vegan')));
 r.ing.forEach(i=>{const n=String(i.n||'').trim().toLowerCase();if(seen.has(n)||SWAP_NONE.test(n))return;seen.add(n);const S=rxSwapRow(n);if(!S)return;
  const L=S[1].filter(([f,,d])=>!no(f)&&(!d||d.split(' ').includes(dish)||d==='batter'&&/cookie|muffin|pancake|brownie|banana bread|waffle|carrot cake|chocolate cake|oatmeal cups/i.test(r.name)&&!/egg muffin/i.test(r.name))).map(x=>x[1]).slice(0,2);if(L.length)out.push({n:i.n,s:L})});
 return out}
const swapKnown=n=>SWAP_NONE.test(String(n||'').trim().toLowerCase())||!!rxSwapRow(n);
function rxShopHTML(r){const F=rxForms(r),S=rxSwaps(r);if(!F.length&&!S.length)return'';
 const sep=typeof I18L!=='undefined'&&/^(?:zh|ja)$/.test(I18L)?'、':', ',nm=n=>`<b data-notr>${esc(n.map(rxShopNm).join(sep))}</b>`;
 return rsec('shop','Fresh, frozen or canned?',F.length?`<p class="lab" style="margin:2px 0 8px">What to buy for this recipe, where it makes a difference.</p><ul class="prep ffl">${F.map(f=>`<li><span class="ffh">${nm(f.n)}<span class="ffb ff-${f.c}">${esc(f.v)}</span></span><span class="ppx">${esc(f.t)}</span></li>`).join('')}</ul>`:`<p class="lab" style="margin:2px 0 8px">It makes no real difference for this recipe. Buy whatever is easiest.</p>`,'','card rxshop')+
 (S.length?rsec('swap','Can’t find something?',`<p class="lab" style="margin:2px 0 8px">What to use instead. Use the same amount unless it says otherwise. Swaps can change the nutrition, so check labels if you have an allergy.</p><ul class="prep">${S.map(x=>`<li>${nm([x.n])}${x.s.map((y,i)=>(i?'<span class="swor">or</span>':'')+`<span class="ppx">${esc(y)}</span>`).join('')}</li>`).join('')}</ul>`,'','card swl'):'')}
if(typeof module!=='undefined')module.exports={FF_T,FF_V,FORMS,SWAPS,rxForms,rxSwaps,swapKnown};
