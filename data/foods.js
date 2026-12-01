/* Thrive common-foods list. Approximate values per listed portion: [name, portion, kcal, protein g, grocery section] */
(function(){
const P='Produce',M='Meat & fish',D='Dairy & eggs',G='Grains & bread',N='Pantry',F='Frozen',B='Drinks';
window.THRIVE_FOODS=[
// Fruit
['Apple','1 medium',95,0.5,P],['Banana','1 medium',105,1.3,P],['Orange','1 medium',62,1.2,P],['Pear','1 medium',100,0.6,P],['Grapes','1 cup',104,1.1,P],
['Strawberries','1 cup',50,1,P],['Blueberries','1 cup',85,1.1,P],['Raspberries','1 cup',64,1.5,P],['Mixed berries','1 cup',70,1,P],['Pineapple','1 cup chunks',82,0.9,P],
['Mango','1 cup',99,1.4,P],['Watermelon','2 cups',90,1.8,P],['Cantaloupe','1 cup',54,1.3,P],['Peach','1 medium',59,1.4,P],['Kiwi','2 fruit',84,1.6,P],
['Clementine','2 fruit',70,1.3,P],['Cherries','1 cup',87,1.5,P],['Avocado','1/2 fruit',120,1.5,P],['Raisins','2 tbsp',60,0.6,N],['Dates','2 Medjool',133,0.9,N],
// Vegetables
['Broccoli','1 cup',31,2.6,P],['Spinach (raw)','2 cups',14,1.7,P],['Kale','2 cups',15,1.2,P],['Mixed greens','3 cups',20,1.5,P],['Romaine lettuce','2 cups',16,1.2,P],
['Carrots','1 cup',52,1.2,P],['Baby carrots','10 pieces',35,0.6,P],['Bell pepper','1 medium',30,1,P],['Cucumber','1 cup sliced',16,0.7,P],['Tomato','1 medium',22,1.1,P],
['Cherry tomatoes','1 cup',27,1.3,P],['Zucchini','1 medium',33,2.4,P],['Cauliflower','1 cup',27,2,P],['Green beans','1 cup',31,1.8,P],['Asparagus','6 spears',20,2.2,P],
['Brussels sprouts','1 cup',38,3,P],['Mushrooms','1 cup',15,2.2,P],['Onion','1/2 medium',22,0.6,P],['Celery','2 stalks',13,0.6,P],['Cabbage','1 cup shredded',22,1.1,P],
['Sweet potato','1 medium',112,2,P],['Potato','1 medium',160,4.3,P],['Corn','1 ear',90,3.3,P],['Peas','1/2 cup',62,4.1,F],['Edamame (shelled)','1/2 cup',95,9,F],
['Frozen mixed vegetables','1 cup',80,4,F],['Riced cauliflower','1 cup',25,2,F],['Salsa','2 tbsp',10,0.5,N],['Pico de gallo','1/4 cup',10,0.4,P],['Coleslaw mix','2 cups',35,1.8,P],
// Meat & fish (cooked unless noted)
['Chicken breast','4 oz cooked',187,35,M],['Chicken thigh (skinless)','4 oz cooked',220,28,M],['Rotisserie chicken (no skin)','4 oz',190,30,M],['Ground turkey 93%','4 oz cooked',200,26,M],['Turkey breast (deli)','3 oz',90,15,M],
['Ground beef 93%','4 oz cooked',200,28,M],['Ground beef 80%','4 oz cooked',290,27,M],['Sirloin steak','4 oz cooked',210,33,M],['Flank steak','4 oz cooked',220,32,M],['Pork tenderloin','4 oz cooked',160,30,M],
['Pork chop','4 oz cooked',230,32,M],['Bacon','2 slices',90,6,M],['Turkey bacon','2 slices',70,5,M],['Chicken sausage','1 link',140,13,M],['Ham (deli)','3 oz',90,14,M],
['Salmon','4 oz cooked',235,25,M],['Tuna (canned in water)','1 can (5 oz)',120,26,N],['Cod','4 oz cooked',120,26,M],['Tilapia','4 oz cooked',145,30,M],['Shrimp','4 oz cooked',135,29,M],
['Smoked salmon','2 oz',70,11,M],['Sardines (canned)','1 can',190,22,N],['Beef jerky','1 oz',80,13,N],
// Plant protein
['Tofu (extra-firm)','1/4 block (3.5 oz)',100,11,P],['Tempeh','3 oz',165,17,P],['Black beans','1/2 cup',110,7,N],['Chickpeas','1/2 cup',135,7,N],['Kidney beans','1/2 cup',110,7,N],
['Lentils (cooked)','1/2 cup',115,9,N],['Pinto beans','1/2 cup',120,7,N],['Hummus','2 tbsp',70,2,N],['Veggie burger','1 patty',120,15,F],['Seitan','3 oz',120,21,N],
// Dairy & eggs
['Egg','1 large',72,6.3,D],['Egg whites','1/2 cup',60,13,D],['Greek yogurt (nonfat, plain)','1 cup',130,23,D],['Greek yogurt (2%, plain)','1 cup',170,22,D],['Flavored yogurt','1 cup',200,9,D],
['Cottage cheese (low-fat)','1/2 cup',90,12,D],['Skim milk','1 cup',90,9,D],['2% milk','1 cup',120,8,D],['Whole milk','1 cup',150,8,D],['Almond milk (unsweetened)','1 cup',30,1,D],
['Soy milk (unsweetened)','1 cup',80,7,D],['Oat milk','1 cup',120,3,D],['Cheddar cheese','1 oz',115,7,D],['Mozzarella (part-skim)','1 oz',72,7,D],['String cheese (light)','1 stick',60,7,D],
['Feta cheese','1 oz',75,4,D],['Parmesan (grated)','2 tbsp',42,4,D],['Cream cheese (light)','2 tbsp',60,2,D],['Butter','1 tbsp',100,0.1,D],['Sour cream','2 tbsp',60,0.7,D],
['Ricotta (part-skim)','1/4 cup',85,7,D],['Swiss cheese','1 slice',80,6,D],['Kefir','1 cup',110,11,D],
// Grains & bread
['Whole-grain bread','1 slice',80,4,G],['White bread','1 slice',75,2.5,G],['Bagel','1 medium',270,10,G],['Bagel thin','1',110,5,G],['English muffin','1',130,5,G],
['Whole-wheat tortilla (8 in)','1',130,4,G],['Flour tortilla (10 in)','1',210,6,G],['Corn tortilla','2',110,3,G],['Pita (whole-wheat)','1',170,6,G],['Hamburger bun','1',140,5,G],
['Brown rice (cooked)','1 cup',215,5,G],['White rice (cooked)','1 cup',205,4.3,G],['Quinoa (cooked)','1 cup',222,8,G],['Pasta (cooked)','1 cup',200,7,G],['Whole-wheat pasta (cooked)','1 cup',175,7.5,G],
['Rolled oats (dry)','1/2 cup',150,5,G],['Instant oatmeal packet','1',160,4,G],['Granola','1/4 cup',140,3,G],['Cheerios','1 cup',100,3,G],['Bran flakes','1 cup',130,4,G],
['Couscous (cooked)','1 cup',175,6,G],['Rice cakes','2',70,1.5,G],['Crackers (whole-grain)','10',130,3,G],['Popcorn (air-popped)','3 cups',95,3,N],['Pretzels','1 oz',110,3,N],
['Soba noodles (cooked)','1 cup',115,6,G],['Rice noodles (cooked)','1 cup',190,3,G],['Waffle (frozen)','2',180,4,F],['Pancakes','2 medium',180,5,G],
// Nuts, seeds, fats
['Peanut butter','1 tbsp',95,4,N],['Almond butter','1 tbsp',100,3.4,N],['Almonds','1 oz (23)',165,6,N],['Walnuts','1 oz',185,4.3,N],['Cashews','1 oz',160,5,N],
['Peanuts','1 oz',165,7,N],['Mixed nuts','1 oz',170,5,N],['Pumpkin seeds','2 tbsp',90,5,N],['Chia seeds','1 tbsp',60,2,N],['Ground flaxseed','1 tbsp',37,1.3,N],
['Olive oil','1 tbsp',120,0,N],['Mayo','1 tbsp',90,0,N],['Light mayo','1 tbsp',35,0,N],['Tahini','1 tbsp',90,2.6,N],['Pesto','1 tbsp',80,1,N],
// Sauces & extras
['Ketchup','1 tbsp',20,0,N],['Mustard','1 tsp',3,0.2,N],['Ranch dressing','2 tbsp',130,0.4,N],['Light vinaigrette','2 tbsp',50,0,N],['Balsamic vinegar','1 tbsp',14,0,N],
['Soy sauce (low-sodium)','1 tbsp',10,1,N],['Honey','1 tbsp',64,0,N],['Maple syrup','1 tbsp',52,0,N],['Sugar','1 tsp',16,0,N],['Jam','1 tbsp',50,0,N],
['Marinara sauce','1/2 cup',70,2,N],['BBQ sauce','2 tbsp',60,0,N],['Teriyaki sauce','1 tbsp',15,1,N],['Guacamole','2 tbsp',50,0.6,P],
// Snacks & sweets
['Protein bar','1 bar',200,20,N],['Granola bar','1 bar',120,2,N],['Dark chocolate','1 oz',170,2,N],['Potato chips','1 oz',150,2,N],['Tortilla chips','1 oz',140,2,N],
['Cookie','1 medium',150,2,N],['Ice cream','1/2 cup',140,2.5,F],['Frozen yogurt','1/2 cup',110,3,F],['Protein powder (whey)','1 scoop',120,24,N],['Protein shake (ready to drink)','1 bottle',160,30,B],
// Drinks
['Coffee (black)','1 cup',2,0.3,B],['Latte (2% milk)','16 oz',190,13,B],['Orange juice','1 cup',110,1.7,B],['Soda','12 oz can',150,0,B],['Diet soda','12 oz can',0,0,B],
['Sports drink','20 oz',140,0,B],['Beer','12 oz',150,1.6,B],['Light beer','12 oz',100,1,B],['Wine','5 oz',125,0.1,B],['Sparkling water','1 can',0,0,B],
// Common meals (eating out / convenience)
['Turkey sandwich','1 sandwich',350,24,N],['Cheeseburger','1 regular',300,15,N],['Pizza (cheese)','1 slice',285,12,N],['Chicken burrito','1 large',750,40,N],['Burrito bowl (chicken)','1 bowl',650,45,N],
['Caesar salad with chicken','1 entrée',450,35,N],['Chicken nuggets','6 pieces',260,14,N],['French fries','medium',350,4,N],['Sushi roll (California)','8 pieces',260,8,N],['Pad thai','1 cup',360,13,N],
['Chicken noodle soup','1 cup',90,6,N],['Frozen meal (lean)','1 meal',300,18,F],['Mac and cheese','1 cup',350,13,N],['Fried rice','1 cup',240,6,N],['Spaghetti with meat sauce','1.5 cups',460,22,N],
];
})();
