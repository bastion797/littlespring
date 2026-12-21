/* Breakfasts, snacks, baking and comfort food for tools/recipes/stepgen.js, plus the main loop. */
const fs = require('fs'), path = require('path');
const G = require('./stepgen.js'), R = require('./stepgen-run.js');
const { mk, L, resolveOil, pkind } = G;
const FRUIT = /blueberr|banana|apple|strawberr|peach|raspberr|cherr|mango|pear|pineapple|berries/i;

// ---------- oats ----------
function OAT(c) {
  const warm = c.id.startsWith('g-oat-warm');
  const idx = c.ing.map((x, i) => i), nm = i => c.ing[i].n;
  const fruit = idx.filter(i => FRUIT.test(nm(i)));
  const stir = idx.filter(i => /peanut butter|almond butter|protein powder|chia seeds|cinnamon|pumpkin|ground ginger/.test(nm(i)) || (!warm && /Greek yogurt/.test(nm(i))));
  const top = idx.filter(i => /sliced almonds|walnuts|honey|maple syrup/.test(nm(i)) || (warm && /Greek yogurt/.test(nm(i))));
  if (warm) {
    const cin = stir.filter(i => /cinnamon|pumpkin|ground ginger/.test(nm(i))), st2 = stir.filter(i => !/cinnamon|pumpkin|ground ginger/.test(nm(i)));
    c.S(`Put ${L(c.A('rolled oats'), c.A('milk'), ...cin.map(c.A))} in a small pot with 1/4 cup (60 ml) of water and a pinch of salt. Simmer over medium-low heat for 4 to 5 minutes, stirring often, until creamy.`, ['ml', '4-5']);
    if (st2.length) c.S(`Take the pot off the heat and stir in ${L(st2.map(c.A))}.`);
    const tp = L(fruit.map(c.A), top.map(c.A)); c.S(tp ? `Spoon into a bowl and top with ${tp}.` : 'Spoon into a bowl and serve warm.');
  } else {
    c.S(`In a jar, stir together ${L(c.A('rolled oats'), c.A('milk'), stir.map(c.A))} and a pinch of salt.`);
    c.S('Cover and refrigerate overnight, or for at least 6 hours.', ['fridge', '360']);
    const tp = L(fruit.map(c.A), top.map(c.A)); c.S((tp ? `In the morning, top with ${tp}. ` : 'In the morning, stir well. ') + 'Eat it cold, or warm it in the microwave for 1 to 2 minutes.');
  }
}
function SMOOTHIE(c) {
  const liq = c.ing.map((x, i) => i).filter(i => /almond milk|^milk$|soy milk|kefir|cold coffee/.test(c.ing[i].n));
  const rest = c.ing.map((x, i) => i).filter(i => !liq.includes(i));
  c.S(`Pour ${L(liq.map(c.A))} into a blender, then add ${L(rest.map(c.A))}. Blend on high for 45 to 60 seconds, until smooth. Add a few ice cubes to make it thicker, or a splash more liquid to thin it.`);
}
function SHAKE(c) {
  const x = c.id.split('-').pop();
  const extra = c.ing.map((v, i) => i).filter(i => !/vanilla ice cream|whole milk|flaky salt|chocolate chips/.test(c.ing[i].n));
  c.S(`Put ${L(c.A('whole milk'), c.A('vanilla ice cream'), extra.map(c.A))} in a blender and blend on low for 20 to 30 seconds, just until thick and smooth.`);
  if (c.has('chocolate chips')) c.S(`Stir in ${c.A('chocolate chips')} and pour into a tall glass.`);
  else if (c.has('flaky salt')) c.S(`Pour into a tall glass and sprinkle ${c.A('flaky salt')} on top.`);
  else c.S('Pour into a tall glass and drink right away.');
}

// ---------- eggs ----------
const EGGF = {
  spinachfeta: [['baby spinach'], '1 to 2', 'wilted', ['feta']], western: [['diced ham', 'green pepper', 'onion'], '4 to 5', 'soft', []],
  mushswiss: [['mushrooms'], '5 to 6', 'browned', ['Swiss cheese']], caprese: [['cherry tomatoes'], '1 to 2', 'soft', ['fresh mozzarella', 'basil']],
  veggie: [['zucchini', 'bell pepper', 'onion'], '4 to 5', 'soft', []], sausagepepper: [['chicken sausage link', 'red pepper'], '4 to 5', 'browned', []],
  salmondill: [[], '', '', ['smoked salmon', 'fresh dill', 'cream cheese']], broccheddar: [['broccoli florets'], '4 to 5', 'tender', ['shredded cheddar']],
  southwest: [['black beans'], '1 to 2', 'warm', ['salsa', 'avocado']], kalegoat: [['chopped kale'], '2 to 3', 'wilted', ['goat cheese']],
  turkeybacon: [['turkey bacon'], '3 to 4', 'crisp', ['tomato']], asparagus: [['asparagus'], '3 to 4', 'crisp-tender', ['parmesan']],
};
function EGG(c) {
  const [, kind, fill] = c.id.split('-').slice(1), [cook, m, why, end] = EGGF[fill], ckm = m.replace(' to ', '-');
  const eggs = () => L(c.A('eggs'), c.A('egg whites'));
  if (kind === 'muffins') {
    c.S(`Heat the oven to 350°F (175°C) and brush 6 cups of a muffin tin with ${c.A('olive oil')}.`, ['oven', 0, 350]);
    if (fill === 'turkeybacon' || fill === 'sausagepepper') { const t = c.A(cook[0]); c.S(`Cook ${t} in a dry skillet over medium heat for 3 to 4 minutes, until browned, then chop it.`, ['m', '3-4']); }
    c.S(`Divide ${L(cook.map(c.A), end.map(c.A))} between the 6 cups.`);
    c.S(`Whisk ${eggs()} with a pinch of salt and pour over the filling. Bake for 20 to 22 minutes, until set in the middle (160°F / 71°C).`, ['oven', '20-22', 350]);
    c.S('Let them cool for 5 minutes before lifting them out. Keep in the fridge up to 4 days and reheat for 30 seconds in the microwave.');
    return;
  }
  const oil = c.A('olive oil');
  if (cook.length) c.S(`Heat ${oil} in a small nonstick skillet over medium heat. Cook ${L(cook.map(c.A))} for ${m} minutes, stirring, until ${why}.` + (fill === 'broccheddar' ? ' Add 1 tablespoon of water and cover for the last minute.' : '') + (kind === 'omelet' ? ' Move to a plate.' : ''), ['m', ckm]);
  if (kind === 'omelet') {
    c.S(`Whisk ${eggs()} with a pinch of salt.` + (cook.length ? ' Pour the eggs into the skillet over medium-low heat and cook' : ` Heat ${oil} in a small nonstick skillet over medium-low heat. Pour in the eggs and cook`) + ` for 2 to 3 minutes without stirring, lifting the edges so the raw egg runs underneath, until nearly set.`, ['ml', '2-3']);
    c.S(`Spread ${L(cook.map(n => c.N(n)), end.map(c.A))} over one half, fold the other half over and cook for 1 minute more. Slide onto a plate.`, ['ml', '1']);
  } else {
    c.S(`Whisk ${eggs()} with a pinch of salt.` + (cook.length ? ' Pour them into the skillet and lower the heat to low.' : ` Heat ${oil} in a small nonstick skillet over low heat and pour in the eggs.`) + ` Stir slowly for 2 to 3 minutes, until softly set.` + (end.length ? ` Stir in ${L(end.map(c.A))} and serve.` : ' Serve right away.'), ['l', '2-3']);
  }
}

// ---------- toast, parfaits, bites, hummus ----------
const toastS = (c) => c.S(`Toast ${c.A('whole-grain sourdough')} until golden, 2 to 3 minutes.`, ['toast', '2-3']);
const TOAST = {
  avoegg(c) { toastS(c); c.S(`Heat a few drops of oil in a small nonstick skillet over medium heat and fry ${c.A('egg')} for 3 to 4 minutes, until the white is set.`, ['m', '3-4']); c.S(`Mash ${c.A('avocado')} onto the toast with a pinch of salt. Top with the egg and season with pepper.`); },
  ricottaberry(c) { toastS(c); c.S(`Spread ${c.A('part-skim ricotta')} on the toast, top with ${c.A('berries')} and drizzle with ${c.A('honey')}.`); },
  pbbanana(c) { toastS(c); c.S(`Spread ${c.A('peanut butter')} on the toast and top with ${c.A('banana')}, sliced.`); },
  smokedsalmon(c) { toastS(c); c.S(`Spread ${c.A('cream cheese')} on the toast, lay ${c.A('smoked salmon')} on top and sprinkle with ${c.A('capers')}.`); },
  cottagetomato(c) { toastS(c); c.S(`Spread ${c.A('cottage cheese')} on the toast, top with ${c.A('tomato')}, sliced, and sprinkle with ${c.A('everything bagel seasoning')}.`); },
  hummuscuke(c) { toastS(c); c.S(`Spread ${c.A('hummus')} on the toast and top with ${c.A('cucumber')}, thinly sliced. Season with salt and pepper.`); },
  almondapple(c) { toastS(c); c.S(`Spread ${c.A('almond butter')} on the toast, top with ${c.A('apple')}, thinly sliced, and sprinkle with ${c.A('cinnamon')}.`); },
  eggcheese(c) { toastS(c); c.S(`Heat a few drops of oil in a small nonstick skillet over medium heat and fry ${c.A('egg')} for 3 to 4 minutes, laying ${c.A('cheddar')} on top for the last minute so it melts. Slide it onto the toast.`, ['m', '3-4']); },
  beanavo(c) { toastS(c); c.S(`Drain and rinse ${c.A('white beans')} and mash them with ${c.A('avocado')}, the juice of ${c.A('lemon wedge')} and a pinch of salt. Spread it on the toast.`); },
  tunaavo(c) { toastS(c); c.S(`Drain ${c.A('tuna')} and mash it with ${L(c.A('avocado'), c.A('lemon juice'))} and a pinch of salt and pepper. Spread it on the toast.`); },
  capreseeggs(c) { toastS(c); c.S(`Top the toast with ${L(c.A('fresh mozzarella'), c.A('tomato'))}, both sliced. Drizzle with ${c.A('balsamic glaze')} and season with salt and pepper.`); },
  mushroom(c) { c.S(`Heat a few drops of oil in a small skillet over medium heat and cook ${c.A('mushrooms')}, sliced, for 5 to 6 minutes, until browned. Add ${c.A('garlic')} for the last minute.`, ['m', '5-6']); toastS(c); c.S(`Pile the mushrooms on the toast and top with ${c.A('parmesan')}.`); },
};
function PARFAIT(c) {
  const ix = c.ing.map((x, i) => i), nm = i => c.ing[i].n;
  const stir = ix.filter(i => /peanut butter|cinnamon|lemon zest/.test(nm(i)));
  const fruit = ix.filter(i => FRUIT.test(nm(i)) && !stir.includes(i));
  const crunch = ix.filter(i => /granola|chia|walnuts|pecans|coconut flakes|cacao nibs/.test(nm(i)));
  c.S(`Spoon ${c.A('plain Greek yogurt')} into a bowl or jar` + (stir.length ? ` and stir in ${L(stir.map(c.A))}.` : '.'));
  c.S(`Top with ${L(fruit.map(c.A), crunch.map(c.A))} and drizzle with ${c.A('honey')}.`);
}
function BITES(c) {
  const ix = c.ing.map((x, i) => i), nm = i => c.ing[i].n;
  const wet = ix.filter(i => / butter$|^honey$|molasses/.test(nm(i)));
  const mix = ix.filter(i => !wet.includes(i) && !/rolled oats|ground flaxseed/.test(nm(i)));
  const mixT = mix.map(i => /zested/.test(nm(i)) ? 'the zest of ' + c.A(i) : c.A(i));
  c.S(`In a large bowl, stir ${L(wet.map(c.A))} until smooth. If it's too stiff to stir, warm it in the microwave for 15 to 20 seconds first.`);
  c.S(`Add ${L(c.A('rolled oats'), c.A('ground flaxseed'))}` + (mix.length ? ` and ${mixT.length > 1 ? L(mixT) : mixT[0]}` : '') + ' and stir until the mix holds together when you squeeze it.');
  c.S('Roll into 12 balls, about 1 tablespoon each, and chill for 30 minutes. Keeps a week in the fridge.', ['fridge', '30']);
}
function HUMMUS(c) {
  const ix = c.ing.map((x, i) => i), nm = i => c.ing[i].n;
  const bean = ix.find(i => /chickpeas|white beans/.test(nm(i)));
  const extra = ix.filter(i => !/chickpeas|white beans|tahini|^lemon$|^garlic$|sticks/.test(nm(i)));
  const rg = extra.filter(i => /roasted garlic/.test(nm(i))), ex = extra.filter(i => !rg.includes(i)).map(c.A);
  c.S(`Drain and rinse ${c.A(bean)}. Put them in a food processor or blender with ${L(c.A('tahini'), c.A('garlic'), ex)}, the juice of ${c.A('lemon')}` + rg.map(i => ', the soft cloves squeezed from ' + c.A(i)).join('') + ` and 3 tablespoons of cold water. Blend for 2 to 3 minutes, scraping down the sides, until very smooth. Season with salt.`);
  c.S(`Spoon into a bowl and serve with ${c.A('carrot, cucumber and pepper sticks')}. Keeps 5 days in the fridge.`);
}
const SNACK = {
  'rollups-ham'(c) { c.S(`Spread ${c.A('mustard')} over ${c.A('sliced ham')}. Cut ${c.A('Swiss cheese')} into strips, lay one on each slice of ham and roll them up.`); },
  'cuke-cottage'(c) { c.S(`Cut ${c.A('cucumber')} into thick rounds and scoop a little out of the middle of each with a small spoon.`); c.S(`Fill the cups with ${c.A('cottage cheese')} and sprinkle with ${c.A('everything bagel seasoning')}.`); },
  'yogurt-dip-fruit'(c) { c.S(`Stir ${L(c.A('plain Greek yogurt'), c.A('honey'), c.A('cinnamon'))} together.`); c.S(`Slice ${c.A('apple')} and dip the slices in the yogurt.`); },
  'pb-celery'(c) { c.S(`Spread ${c.A('peanut butter')} into the grooves of ${c.A('celery')}, then dot ${c.A('raisins')} on top.`); },
  'caprese-skewers'(c) { c.S(`Thread ${L(c.A('cherry tomatoes'), c.A('mini mozzarella balls'))} onto small skewers or toothpicks, one of each per skewer.`); c.S(`Drizzle with ${c.A('balsamic glaze')} and season with salt and pepper.`); },
  'pear-gouda'(c) { c.S(`Slice ${c.A('pear')} and ${c.A('gouda')} and eat them together.`); },
  'edamame-chili'(c) { c.S(`Cook ${c.A('edamame in pods')} in boiling water over high heat for 4 to 5 minutes, then drain.`, ['h', '4-5']); c.S(`Toss with ${c.A('chili powder')}, a pinch of salt and the juice of ${c.A('lime')}.`); },
  'turkey-pickle'(c) { c.S(`Spread ${c.A('cream cheese')} over ${c.A('sliced turkey breast')}. Lay ${c.A('dill pickle spears')} on top and roll them up.`); },
  'chocolate-almonds'(c) { c.S(`Melt ${c.A('dark chocolate')} in the microwave in 20-second bursts, stirring between each, about 1 minute in all.`, ['mw', '1']); c.S(`Stir in ${c.A('almonds')} until coated, spread them on parchment paper and chill for 15 minutes, until set.`, ['fridge', '15']); },
  'apple-cheddar'(c) { c.S(`Slice ${c.A('apple')} and ${c.A('cheddar')} and eat them together.`); },
  'tuna-crackers'(c) { c.S(`Drain ${c.A('tuna')} and mix it with ${c.A('light mayo')} and a pinch of pepper.`); c.S(`Spoon onto ${c.A('whole-grain crackers')}.`); },
  'cottage-peach'(c) { c.S(`Spoon ${c.A('cottage cheese')} into a bowl and top with ${c.A('peaches')}.`); },
  'greek-yogurt-pb'(c) { c.S(`Stir ${c.A('peanut butter')} into ${c.A('plain Greek yogurt')} and drizzle with ${c.A('honey')}.`); },
  'roasted-almonds'(c) { c.S(`Toast ${c.A('almonds')} in a dry skillet over medium heat for 4 to 5 minutes, shaking the pan, until fragrant.`, ['m', '4-5']); c.S(`Toss with ${c.A('rosemary')} and a pinch of salt while they're warm.`); },
  'banana-pb-bites'(c) { c.S(`Cut ${c.A('banana')} into 1/2-inch (1 cm) rounds. Spread half of them with ${c.A('peanut butter')} and top with the other half.`); c.S(`Press ${c.A('dark chocolate chips')} into the tops. Eat now, or freeze for 1 hour for a frozen snack.`); },
  'seaweed-snack'(c) { c.S(`Warm ${c.A('shelled edamame')} in the microwave for 1 to 2 minutes, then sprinkle with a pinch of salt.`, ['mw', '1-2']); c.S(`Eat with ${c.A('roasted seaweed')}.`); },
};

// ---------- baking ----------
const COOKIE = {
  oatmealraisin: { mix: ['rolled oats', 'raisins'] }, snickerdoodle: { roll: 1 }, peanutbutter: { cream: ['peanut butter'], fork: 1 },
  doublechoc: { dry: ['cocoa powder'], mix: ['chocolate chips'] }, whitemac: { mix: ['white chocolate chips', 'macadamia nuts'] },
  sugar: { frost: 1 }, mm: { mix: ['M&M candies'] }, gingersnap: { cream: ['molasses'], dry: ['ground ginger'] },
};
function COOKIEF(c) {
  const k = COOKIE[c.id.split('-').pop()];
  c.S('Heat the oven to 350°F (175°C) and line 2 baking trays with parchment paper.', ['oven', 0, 350]);
  c.S(`Beat ${L(c.A('butter'), c.A({ n: 'sugar', q: '1 cup' }), (k.cream || []).map(c.A))} with a mixer for 2 to 3 minutes, until light and fluffy (the butter should be soft). Beat in ${L(c.A('eggs'), c.A('vanilla'))}.`);
  c.S(`Stir in ${L(c.A('all-purpose flour'), c.A('baking soda'), (k.dry || []).map(c.A))} and a pinch of salt` + (k.mix ? `, then fold in ${L(k.mix.map(c.A))}.` : '.'));
  let s = 'Scoop tablespoon-size balls of dough onto the trays, 2 inches (5 cm) apart';
  if (k.roll) s = `Mix ${L(c.A('cinnamon'), c.A({ n: 'sugar', q: '1/4 cup' }))} in a small bowl. Roll tablespoon-size balls of dough in it and set them on the trays, 2 inches (5 cm) apart`;
  if (k.fork) s += ', and press each one flat with a fork';
  c.S(s + '. Bake for 10 to 12 minutes, until the edges are set.', ['oven', '10-12', 350]);
  c.S(k.frost ? `Let them cool completely, then spread with ${c.A('vanilla frosting')} and top with ${c.A('sprinkles')}.` : 'Let them cool on the trays for 5 minutes, then move them to a rack.');
}
const MUFFIN = {
  blueberry: { fold: ['blueberries'] }, chocchip: { fold: ['chocolate chips'] }, banananut: { wet: ['ripe bananas'], fold: ['walnuts'] },
  lemonpoppy: { fold: ['poppy seeds', 'lemons, zested'] }, cinnamoncrumb: { top: ['brown sugar', 'cinnamon'] }, pumpkin: { wet: ['pumpkin puree'], dry: ['pumpkin pie spice'] },
  doublechoc: { dry: ['cocoa powder'], fold: ['chocolate chips'] }, applecinn: { dry: ['cinnamon'], fold: ['apples, diced'] },
};
function MUFFINF(c) {
  const k = MUFFIN[c.id.split('-').pop()];
  c.S('Heat the oven to 375°F (190°C) and line a 12-cup muffin tin with paper liners.', ['oven', 0, 375]);
  c.S(`In a large bowl, whisk ${L(c.A('all-purpose flour'), c.A('sugar'), c.A('baking powder'), (k.dry || []).map(c.A))} and a pinch of salt.`);
  c.S(`In another bowl, whisk ${L(c.A('oil'), c.A('eggs'), c.A('milk'))}` + (k.wet ? ` with ${L(k.wet.map(n => n === 'ripe bananas' ? c.A(n) + ', mashed,' : c.A(n)))}`.replace(/,$/, '') : '') + '. Pour it into the dry ingredients and stir just until combined. A few lumps are fine.');
  if (k.fold) c.S(`Gently fold in ${k.fold.map(n => /zested/.test(n) ? 'the zest of ' + c.A(n) : c.A(n)).join(' and ')}.`);
  c.S('Fill the cups about three-quarters full' + (k.top ? `, and sprinkle ${L(k.top.map(c.A))}, mixed together, over the tops` : '') + '. Bake for 20 to 22 minutes, until a toothpick in the middle comes out clean.', ['oven', '20-22', 375]);
  c.S('Let them cool in the tin for 5 minutes, then move them to a rack.');
}

// ---------- pizza, burgers ----------
const pzStart = (c) => { c.S('Put a rack in the lowest position and heat the oven to 500°F (260°C).', ['oven', 0, 500]); };
const pzDough = (c, sauce) => c.S(`Stretch ${c.A('pizza dough')} on an oiled sheet pan into a 12- to 14-inch (30 to 35 cm) round or rectangle.` + (sauce ? ` Spread ${sauce} over it, leaving a 1/2-inch (1 cm) border.` : ''));
const pzBake = (c, mins = '12 to 14') => c.S(`Bake for ${mins} minutes, until the crust is golden and the cheese is bubbling. Let it rest for 2 minutes before slicing.`, ['oven', mins.replace(' to ', '-'), 500]);
const PIZZA = {
  margherita(c) { pzStart(c); pzDough(c, c.A('pizza sauce')); c.S(`Tear ${c.A('fresh mozzarella')} into pieces and scatter it over the sauce.`); pzBake(c); c.S(`Top with ${c.A('basil')} leaves.`); },
  supreme(c) { pzStart(c); c.S(`Cook ${c.A('Italian sausage')}, crumbled, in a skillet over medium-high heat for 5 to 6 minutes, until browned (160°F / 71°C). Drain on a paper towel.`, ['mh', '5-6']); pzDough(c, c.A('pizza sauce')); c.S(`Sprinkle with ${c.A('mozzarella')}, then add ${L(c.A('pepperoni'), c.N('Italian sausage'), c.A('green pepper'), c.A('onion'), c.A('mushrooms'))}.`); pzBake(c); },
  bbqchicken(c) { pzStart(c); c.S(`Toss ${c.A('cooked chicken')}, shredded, with ${c.F('BBQ sauce', '1/2')}.`); pzDough(c); c.S(`Brush the dough with ${c.A('olive oil')} and spread ${c.F('BBQ sauce', '1/2')} over it. Sprinkle with ${c.A('mozzarella')}, then add ${L(c.N('cooked chicken'), c.A('red onion'))}.`); pzBake(c); },
  buffalo(c) { pzStart(c); c.S(`Toss ${c.A('cooked chicken')}, shredded, with ${c.A('buffalo sauce')}.`); pzDough(c, c.A('pizza sauce')); c.S(`Sprinkle with ${c.A('mozzarella')} and add ${c.N('cooked chicken')}.`); pzBake(c); c.S(`Crumble ${c.A('blue cheese')} over the top.`); },
  hawaiian(c) { pzStart(c); pzDough(c, c.A('pizza sauce')); c.S(`Sprinkle with ${c.A('mozzarella')}, then add ${L(c.A('ham'), c.A('pineapple'))}.`); pzBake(c); },
  whitepizza(c) { pzStart(c); pzDough(c); c.S(`Mix ${c.A('olive oil')} with ${c.A('garlic')} and brush it over the dough. Dot with spoonfuls of ${c.A('ricotta')}, then sprinkle with ${L(c.A('mozzarella'), c.A('parmesan'))}.`); pzBake(c); },
  meatlovers(c) { pzStart(c); c.S(`Cook ${c.A('bacon')} in a skillet over medium heat for 6 to 8 minutes, until crisp, then crumble it. Cook ${c.A('Italian sausage')}, crumbled, in the same skillet over medium-high heat for 5 to 6 minutes, until browned (160°F / 71°C).`, ['m', '11-14']); pzDough(c, c.A('pizza sauce')); c.S(`Sprinkle with ${c.A('mozzarella')}, then add ${L(c.A('pepperoni'), c.N('Italian sausage'), c.N('bacon'))}.`); pzBake(c); },
  veggie(c) { pzStart(c); pzDough(c, c.A('pizza sauce')); c.S(`Sprinkle with ${c.A('mozzarella')}, then add ${L(c.A('bell pepper'), c.A('mushrooms'), c.A('olives'), c.A('spinach'))}.`); pzBake(c); },
};
const bgShape = (c, n = 4) => c.S(`Shape ${c.A('80/20 ground beef')} into ${n} patties about 1/2 inch (1 cm) thicker than you want them cooked, press a dimple in the middle of each, and season both sides with salt and pepper.`);
const bgCook = (c, cheese) => c.S(`Heat a large cast-iron or heavy skillet over high heat until very hot. Cook the patties for 3 to 4 minutes per side, until they reach 160°F (71°C) inside` + (cheese ? `, laying ${cheese} on top for the last minute to melt.` : '.'), ['h', '3-4/side']);
const bgBuns = (c, n = 'brioche buns') => c.S(`Toast ${c.A(n)}, cut side down, in the skillet over medium heat for 1 minute.`, ['m', '1']);
const BURGER = {
  bacon(c) { c.S(`Cook ${c.A('bacon')} in a large skillet over medium heat for 6 to 8 minutes, until crisp. Drain on a paper towel.`, ['m', '6-8']); bgShape(c); bgCook(c, c.A('cheddar')); bgBuns(c); c.S(`Put the patties on the buns and top with ${c.N('bacon')}.`); },
  mushroomswiss(c) { c.S(`Cook ${c.A('mushrooms')}, sliced, in a large dry skillet over medium-high heat for 6 to 7 minutes, until browned. Season with salt and move to a plate.`, ['mh', '6-7']); bgShape(c); bgCook(c, c.A('Swiss cheese')); bgBuns(c); c.S(`Put the patties on the buns and pile ${c.N('mushrooms')} on top.`); },
  bbq(c) { c.S(`Bake ${c.A('onion rings')} as the package says (usually 425°F / 220°C for 12 to 15 minutes).`, ['oven', '12-15', 425]); bgShape(c); bgCook(c, c.A('cheddar')); bgBuns(c); c.S(`Put the patties on the buns, spoon ${c.A('BBQ sauce')} over and top with ${c.N('onion rings')}.`); },
  patty(c) { c.S(`Cook ${c.A('onion')}, thinly sliced, in a large skillet with a splash of oil over medium-low heat for 15 minutes, stirring now and then, until soft and golden. Move to a plate.`, ['ml', '15']); bgShape(c); bgCook(c); c.S(`Layer each patty with ${L(c.N('onion'), c.A('Swiss cheese'))} between ${c.A('rye bread')}. Cook the sandwiches in the skillet over medium heat for 2 to 3 minutes per side, pressing gently, until the bread is crisp and the cheese melts.`, ['m', '2-3/side']); },
  smash(c) { c.S(`Divide ${c.A('80/20 ground beef')} into 8 loose balls.`); c.S('Heat a large cast-iron skillet over high heat until very hot. Put 2 or 3 balls in, press each flat with a sturdy spatula, and season with salt and pepper. Cook for 2 minutes, flip, and cook for 1 minute more (160°F / 71°C).', ['h', '3']); c.S(`Lay ${c.A('American cheese')} over half of the patties as they finish and stack 2 patties per burger.`); bgBuns(c); c.S(`Spread ${c.A('burger sauce')} on the buns and add the patties and ${c.A('pickles')}.`); },
  jalapeno(c) { bgShape(c); bgCook(c, c.A('pepper jack')); bgBuns(c); c.S(`Put the patties on the buns and top with ${L(c.A('jalapeños'), c.A('avocado'))}, both sliced.`); },
};

// ---------- desserts and comfort food ----------
const DESSERT = {
  'lemon-bars'(c) { c.S('Heat the oven to 350°F (175°C) and line an 8-inch (20 cm) square pan with parchment paper.', ['oven', 0, 350]); c.S(`Mix 1 cup of ${c.N('flour')} with ${c.A('butter')}, melted, and 1/4 cup of ${c.N('sugar')}. Press it into the pan and bake for 15 minutes, until pale golden.`, ['oven', '15', 350]); c.S(`Whisk ${c.A('eggs')} with the rest of the sugar (1 cup) and the rest of the flour (1/2 cup), then the zest of 1 and the juice of all ${c.A('lemons')}. Pour it over the hot crust.`); c.S('Bake for 20 minutes more, until just set. Let it cool completely, then cut into 16 bars.', ['oven', '20', 350]); c.S(`Dust with ${c.A('powdered sugar')} before serving.`); c.used.set(0, 1); c.used.set(2, 1); },
  cheesecake(c) { c.S('Heat the oven to 325°F (160°C).', ['oven', 0, 325]); c.S(`Mix ${L(c.A('graham cracker crumbs'), c.A('melted butter'))}, press into a 9-inch (23 cm) springform pan and bake for 8 minutes.`, ['oven', '8', 325]); c.S(`Beat ${L(c.A('cream cheese'), c.A('sugar'))} until smooth (the cream cheese should be soft). Beat in ${c.A('eggs')} one at a time, then ${c.A('sour cream')}. Pour over the crust.`); c.S('Bake for 50 to 55 minutes, until the edges are set and the middle still wobbles a little. Turn off the oven, open the door a crack and let it cool inside for 1 hour.', ['oven', '50-55', 325]); c.S('Chill overnight, or at least 6 hours, before slicing.', ['fridge', '360']); },
  'peach-cobbler'(c) { c.S(`Heat the oven to 350°F (175°C). Put ${c.A('butter')} in a 9x13-inch (23x33 cm) baking dish and set it in the oven for 5 minutes, until melted.`, ['oven', '5', 350]); c.S(`Whisk ${L(c.A('flour'), c.F('sugar', '1/2'), c.A('baking powder'), c.A('milk'))} and a pinch of salt. Pour it over the melted butter without stirring.`); c.S(`Toss ${c.A('sliced peaches')} with ${c.F('sugar', '1/2')} and spoon them over the batter. Bake for 40 to 45 minutes, until golden and bubbling.`, ['oven', '40-45', 350]); },
  'rice-krispie'(c) { c.S(`Melt ${c.A('butter')} in a large pot over low heat. Add ${c.A('marshmallows')} and stir for 3 to 4 minutes, until completely melted.`, ['l', '3-4']); c.S(`Take the pot off the heat and stir in ${c.A('crispy rice cereal')} until coated. Press into a greased 9x13-inch (23x33 cm) pan.`); c.S('Let it cool for 30 minutes, then cut into 16 squares.'); },
  'tres-leches'(c) { c.S('Heat the oven to 350°F (175°C) and grease a 9x13-inch (23x33 cm) pan.', ['oven', 0, 350]); c.S(`Beat ${c.A('eggs')} with ${c.A('sugar')} for 5 minutes, until pale and thick. Gently fold in ${c.A('flour')} and a pinch of salt.`); c.S('Pour into the pan and bake for 25 minutes, until a toothpick comes out clean.', ['oven', '25', 350]); c.S(`Poke holes all over the warm cake with a fork. Whisk ${L(c.A('sweetened condensed milk'), c.A('evaporated milk'), c.A('heavy cream'))} and pour it slowly over the cake.`); c.S('Chill for at least 4 hours. Top with whipped cream to serve.', ['fridge', '240']); },
  churros(c) { c.S('Heat the oven to 400°F (200°C) and line a baking tray with parchment paper.', ['oven', 0, 400]); c.S(`Bring ${L(c.A('water'), c.A('butter'))} to a boil in a pot over medium-high heat. Add ${c.A('flour')} all at once and stir for 1 minute, until it forms a ball.`, ['mh', '2-3']); c.S(`Take it off the heat, let it cool for 5 minutes, then beat in ${c.A('eggs')} one at a time.`); c.S('Pipe 2-inch (5 cm) strips onto the tray and bake for 20 minutes, until golden and crisp.', ['oven', '20', 400]); c.S(`Mix ${L(c.A('sugar'), c.A('cinnamon'))} and toss the warm churros in it.`); },
  'chocolate-pudding'(c) { c.S(`In a pot, whisk ${L(c.A('sugar'), c.A('cocoa powder'), c.A('cornstarch'))}, then slowly whisk in ${c.A('whole milk')} until smooth.`); c.S('Cook over medium heat, whisking all the time, for 5 to 7 minutes, until it bubbles and thickens.', ['m', '5-7']); c.S(`Take it off the heat and stir in ${c.A('dark chocolate')}, chopped, until melted. Pour into 4 cups and chill for 2 hours.`, ['fridge', '120']); },
  'strawberry-shortcake'(c) { c.S('Heat the oven to 425°F (220°C) and line a baking tray with parchment paper.', ['oven', 0, 425]); c.S(`Whisk ${L(c.A('flour'), c.F('sugar', '1/2'), c.A('baking powder'))} and a pinch of salt. Rub in ${c.A('cold butter')} with your fingers until it looks like coarse crumbs. Stir in ${c.A('milk')} just until a dough forms.`); c.S('Pat the dough 1 inch (2.5 cm) thick, cut 6 biscuits and bake for 13 to 15 minutes, until golden.', ['oven', '13-15', 425]); c.S(`Slice ${c.A('strawberries')} and toss them with ${c.F('sugar', '1/2')}. Let them sit 10 minutes.`); c.S(`Split the biscuits and fill them with the strawberries and ${c.A('whipped cream')}.`); },
  'carrot-cake'(c) { c.S('Heat the oven to 350°F (175°C) and grease a 9x13-inch (23x33 cm) pan.', ['oven', 0, 350]); c.S(`Whisk ${L(c.A('flour'), c.A('sugar'), c.A('cinnamon'))} and a pinch of salt. Stir in ${L(c.A('oil'), c.A('eggs'))}, then ${c.A('shredded carrots')}.`); c.S('Pour into the pan and bake for 35 minutes, until a toothpick comes out clean. Let it cool completely.', ['oven', '35', 350]); c.S(`Beat ${L(c.A('cream cheese'), c.A('powdered sugar'))} until smooth (the cream cheese should be soft) and spread it over the cake.`); },
  'smores-bars'(c) { c.S('Heat the oven to 350°F (175°C).', ['oven', 0, 350]); c.S(`Mix ${c.A('graham cracker crumbs')} with ${c.A('butter')}, melted, press into an 8-inch (20 cm) square pan and bake for 8 minutes.`, ['oven', '8', 350]); c.S(`Sprinkle ${c.A('chocolate chips')} and ${c.A('mini marshmallows')} over the crust and bake for 5 to 7 minutes more, until the marshmallows puff and brown.`, ['oven', '5-7', 350]); c.S('Let it cool completely before cutting into 16 bars.'); },
};
const COMFORT = {
  'fried-rice-takeout'(c) { c.S(`Heat ${c.F('oil', '1/3')} in a large skillet or wok over medium heat. Pour in ${c.A('eggs')}, beaten, and scramble for 1 to 2 minutes, until just set. Move to a plate.`, ['m', '1-2']); c.S(`Heat ${c.F('oil', '2/3')} in the same pan over high heat. Add ${c.A('day-old white rice')} and stir-fry for 4 minutes, breaking up any clumps.`, ['h', '4']); c.S(`Add ${L(c.A('char siu or cooked pork'), c.A('peas and carrots'))} and stir-fry for 2 minutes. Add ${c.A('soy sauce')} and the eggs and toss for 1 minute more.`, ['h', '3']); },
  'general-tso'(c) { c.S(`Rinse ${c.A('white rice')} and cook it in a pot with one and a half times as much water: bring to a boil over high heat, then cover and simmer over low heat for 15 minutes.`, ['l', '15']); c.S(`Heat 2 inches (5 cm) of ${c.A('vegetable oil')} in a deep pot to 350°F (175°C). Toss ${c.A('chicken thighs')}, cut into bite-size pieces, with ${c.A('cornstarch')} and fry in batches for 4 to 5 minutes, until crisp and cooked through (165°F / 74°C). Drain on paper towels.`, ['fry', '4-5', 350]); c.S(`In a large skillet, simmer ${L(c.A('hoisin sauce'), c.A('soy sauce'), c.A('sugar'), c.A('rice vinegar'))} over medium heat for 2 minutes, until glossy. Add the chicken and toss to coat. Serve over the rice.`, ['m', '2']); },
  'loaded-fries'(c) { c.S(`Bake ${c.A('frozen french fries')} on a sheet pan at 425°F (220°C) for 25 to 30 minutes, turning once, until extra crispy.`, ['oven', '25-30', 425]); c.S(`Meanwhile, cook ${c.A('bacon')} in a skillet over medium heat for 6 to 8 minutes, until crisp, then crumble it.`, ['m', '6-8']); c.S(`Sprinkle ${c.A('shredded cheddar')} and the bacon over the fries and bake for 3 minutes more, until melted.`, ['oven', '3', 425]); c.S(`Top with ${c.A('green onions')}, sliced, and ${c.A('sour cream')}.`); },
  'quesadilla-classic'(c) { c.S(`Sprinkle ${c.A('shredded Mexican cheese')} over half of each of ${c.A('large flour tortillas')} and fold them over.`); c.S('Cook in a dry skillet over medium heat for 2 to 3 minutes per side, until golden and the cheese melts.', ['m', '2-3/side']); c.S(`Cut into wedges and serve with ${L(c.A('sour cream'), c.A('salsa'))}.`); },
  'sloppy-joes-classic'(c) { c.S(`Cook ${c.A('80/20 ground beef')} in a large skillet over medium-high heat for 7 to 8 minutes, breaking it up, until browned (160°F / 71°C). Spoon off the fat.`, ['mh', '7-8']); c.S(`Stir in ${L(c.A('tomato sauce'), c.A('ketchup'), c.A('brown sugar'), c.A('Worcestershire'))} and simmer over medium-low heat for 10 minutes, until thick.`, ['ml', '10']); c.S(`Pile onto ${c.A('hamburger buns')}.`); },
  'corn-dogs'(c) { c.S(`Whisk ${L(c.A('cornmeal'), c.A('flour'), c.A('sugar'))} and a pinch of salt, then whisk in ${L(c.A('egg'), c.A('milk'))} to make a thick batter. Pour it into a tall glass.`); c.S(`Heat 3 inches (8 cm) of ${c.A('vegetable oil')} in a deep pot to 350°F (175°C). Pat ${c.A('hot dogs')} dry and push a skewer into each.`, ['fry', 0, 350]); c.S('Dip each hot dog in the batter and fry 2 or 3 at a time for 3 minutes, turning, until golden. Drain on paper towels.', ['fry', '3', 350]); },
  'chicken-alfredo-bake'(c) { c.S('Heat the oven to 375°F (190°C).', ['oven', 0, 375]); c.S(`Cook ${c.A('penne')} in a large pot of boiling salted water over high heat for 2 minutes less than the package says, adding ${c.A('broccoli')} for the last 2 minutes. Drain.`, ['h', '9-10']); c.S(`Toss with ${L(c.A('cooked chicken'), c.A('Alfredo sauce'))} and spread in a 9x13-inch (23x33 cm) baking dish.`); c.S(`Top with ${c.A('shredded mozzarella')} and bake for 20 minutes, until bubbling.`, ['oven', '20', 375]); },
  'chicken-pot-pie'(c) { c.S('Heat the oven to 425°F (220°C).', ['oven', 0, 425]); c.S(`Melt ${c.A('butter')} in a large pot over medium heat. Whisk in ${c.A('flour')} and cook for 1 minute. Slowly whisk in ${L(c.A('chicken broth'), c.A('milk'))} and simmer for 3 to 4 minutes, until thick.`, ['m', '4-5']); c.S(`Stir in ${L(c.A('cooked chicken'), c.A('frozen mixed vegetables'))} and season with salt and pepper. Pour into a 9-inch (23 cm) pie dish lined with one of ${c.A('pie crusts')}.`); c.S('Cover with the second crust, pinch the edges together and cut 4 small slits on top. Bake for 30 to 35 minutes, until golden.', ['oven', '30-35', 425]); },
  'meatloaf-mash'(c) { c.S('Heat the oven to 350°F (175°C).', ['oven', 0, 350]); c.S(`Mix ${L(c.A('80/20 ground beef'), c.A('egg'), c.A('breadcrumbs'), c.F('ketchup', '1/2'))} with a pinch of salt and pepper and shape it into a loaf on a lined baking tray.`); c.S(`Spread ${c.F('ketchup', '1/2')} over the top and bake for 55 to 60 minutes, until it reaches 160°F (71°C) inside. Rest for 10 minutes.`, ['oven', '55-60', 350]); c.S(`Meanwhile, cover ${c.A('potatoes')}, peeled and cut into chunks, with cold salted water. Bring to a boil and cook over medium-high heat for 15 to 20 minutes, until tender. Drain and mash with ${L(c.A('milk'), c.A('butter'))}.`, ['mh', '15-20']); },
  'shepherds-pie'(c) { c.S('Heat the oven to 400°F (200°C).', ['oven', 0, 400]); c.S(`Cover ${c.A('potatoes')}, peeled and cut into chunks, with cold salted water. Bring to a boil and cook over medium-high heat for 15 to 20 minutes, until tender. Drain and mash with ${L(c.A('milk'), c.A('butter'))}.`, ['mh', '15-20']); c.S(`Meanwhile, cook ${L(c.A('ground lamb or beef'), c.A('onion'))} in a large skillet over medium-high heat for 8 minutes, breaking up the meat, until browned (160°F / 71°C).`, ['mh', '8']); c.S(`Stir in ${c.A('tomato paste')}, then ${L(c.A('beef broth'), c.A('frozen peas and carrots'))} and simmer over medium-low heat for 10 minutes. Pour into a baking dish.`, ['ml', '10']); c.S('Spread the mashed potatoes over the top and bake for 20 to 25 minutes, until golden.', ['oven', '20-25', 400]); },
  'pancake-stack-bacon'(c) { c.S(`Cook ${c.A('bacon')} in a large skillet over medium heat for 6 to 8 minutes, until crisp. Move to a plate and pour off most of the fat.`, ['m', '6-8']); c.S(`Whisk ${L(c.A('pancake mix'), c.A('milk'))} until just combined. Cook 1/4-cup (60 ml) pancakes on a lightly buttered griddle over medium heat for 2 minutes per side, until golden.`, ['m', '2/side']); c.S(`Fry ${c.A('eggs')} in the bacon skillet over medium heat for 3 to 4 minutes.`, ['m', '3-4']); c.S(`Serve the pancakes with ${L(c.A('butter'), c.A('maple syrup'))}, the bacon and the eggs.`); },
  'breakfast-sandwich-sausage'(c) { c.S(`Warm ${c.A('buttermilk biscuit')} in the oven or toaster oven at 350°F (175°C) for 5 minutes.`, ['oven', '5', 350]); c.S(`Cook ${c.A('sausage patty')} in a skillet over medium heat for 4 to 5 minutes per side, until 160°F (71°C) inside. Move it to the biscuit.`, ['m', '4-5/side']); c.S(`Fry ${c.A('egg')} in the same skillet for 3 minutes, laying ${c.A('American cheese')} on top for the last minute. Stack it on the sausage.`, ['m', '3']); },
  'chicken-wings-fried'(c) { c.S(`Heat 3 inches (8 cm) of ${c.A('vegetable oil')} in a deep pot to 375°F (190°C). Pat ${c.A('chicken wings')} very dry.`, ['fry', 0, 375]); c.S('Fry the wings in batches for 10 to 12 minutes, until crisp and 165°F (74°C) inside. Drain on paper towels.', ['fry', '10-12', 375]); c.S(`Melt ${c.A('butter')} and stir in ${c.A('buffalo sauce')}. Toss the wings in it.`); c.S(`Serve with ${c.A('blue cheese dressing')}.`); },
  'nachos-supreme'(c) { c.S('Heat the oven to 400°F (200°C).', ['oven', 0, 400]); c.S(`Spread ${c.A('tortilla chips')} on a sheet pan. Top with ${L(c.A('cooked chicken'), c.A('black beans'))} (drained and rinsed), then ${c.A('shredded cheese')}.`); c.S('Bake for 8 to 10 minutes, until the cheese melts.', ['oven', '8-10', 400]); c.S(`Top with ${L(c.A('sour cream'), c.A('guacamole'))}.`); },
  'mozzarella-grilled-cheese'(c) { c.S(`Spread ${c.A('butter')} on one side of each of ${c.A('sourdough')}. Turn them over and fill with ${L(c.A('mozzarella'), c.A('pesto'))}, buttered sides out.`); c.S('Cook in a skillet over medium-low heat for 3 to 4 minutes per side, until golden and melted.', ['ml', '3-4/side']); },
  'french-dip'(c) { c.S(`Warm ${L(c.A('beef broth'), c.A('Worcestershire'))} in a small pot over medium-low heat for 5 minutes.`, ['ml', '5']); c.S(`Heat the broiler. Split ${c.A('hoagie rolls')} and pile on ${L(c.A('deli roast beef'), c.A('provolone'))}.`); c.S('Broil for 2 to 3 minutes, until the cheese melts. Serve with the warm broth for dipping.', ['broil', '2-3']); },
};

// ---------- main ----------
function build(row) {
  const c = mk(row), id = row[0], a = id.split('-');
  const fam = a[1], tpl = a.slice(1, -1).join('-').replace(/^(?:bowl|taco|pasta|sheet|stir|soup|salad)-/, '');
  if (fam === 'bowl') R.BOWL[tpl](c);
  else if (fam === 'taco') R.TACO[tpl](c);
  else if (fam === 'pasta') R.PASTAF[tpl](c);
  else if (fam === 'sheet') R.SHEET(c, tpl);
  else if (fam === 'stir') R.STIRF(c, tpl);
  else if (fam === 'soup') R.SOUPF(c, tpl);
  else if (fam === 'salad') R.SALAD[tpl](c);
  else if (fam === 'wrap') R.WRAP[a.slice(2, -1).join('-')](c);
  else if (fam === 'oat') OAT(c);
  else if (fam === 'smoothie') SMOOTHIE(c);
  else if (fam === 'shake') SHAKE(c);
  else if (fam === 'egg') EGG(c);
  else if (fam === 'toast') TOAST[a[2]](c);
  else if (fam === 'parfait') PARFAIT(c);
  else if (fam === 'bites') BITES(c);
  else if (fam === 'hummus') HUMMUS(c);
  else if (fam === 'snack') SNACK[a.slice(2).join('-')](c);
  else if (fam === 'cookie') COOKIEF(c);
  else if (fam === 'muffin') MUFFINF(c);
  else if (fam === 'pizza') PIZZA[a[2]](c);
  else if (fam === 'burger') BURGER[a[2]](c);
  else if (fam === 'dessert') DESSERT[a.slice(2).join('-')](c);
  else if (fam === 'comfort') COMFORT[a.slice(2).join('-')](c);
  else throw new Error('family? ' + id);
  resolveOil(c);
  const unused = c.ing.map((x, i) => i).filter(i => !c.used.has(i) && !/^oil for/i.test(c.ing[i].q));
  return { c, unused };
}
const KEY = s => { let n = 0; return s.replace(/\[\d+(?:n|\*\d+\/\d+)?\](?:(?:, and |, | and )\[\d+(?:n|\*\d+\/\d+)?\])*/g, () => '[' + String.fromCharCode(65 + n++) + ']'); };
function main() {
  const args = process.argv.slice(2), write = args.includes('--write'), show = (args[args.indexOf('--show') + 1] || '').split(',');
  const out = [], keys = new Map(), probs = [];
  for (const row of G.ROWS) {
    let r; try { r = build(row); } catch (e) { probs.push(row[0] + ': ' + e.message); continue; }
    if (r.unused.length) probs.push(row[0] + ': not in any step: ' + r.unused.map(i => r.c.ing[i].n).join(', '));
    r.c.steps.forEach(s => { if (/\[\d+[^\]]*\]\[|\{OIL|undefined|null/.test(s.t)) probs.push(row[0] + ': bad step: ' + s.t); const k = KEY(s.t); const e = keys.get(k) || { n: 0, ck: s.ck }; e.n++; if (JSON.stringify(e.ck) !== JSON.stringify(s.ck)) e.mixed = 1; keys.set(k, e); });
    out.push([row, r.c.steps]);
    if (show.includes(row[0])) { console.log('\n' + row[0] + ' — ' + row[1]); r.c.steps.forEach((s, i) => console.log(`  ${i + 1}. ${s.t}  ${s.ck ? JSON.stringify(s.ck) : ''}`)); }
  }
  console.log(`${out.length} recipes, ${keys.size} distinct step keys, ${probs.length} problems`);
  probs.slice(0, 60).forEach(p => console.log('  ! ' + p));
  const mixed = [...keys].filter(([k, e]) => e.mixed); if (mixed.length) console.log('keys with different labels:', mixed.length, mixed.slice(0, 5).map(x => x[0]));
  fs.writeFileSync('/tmp/stepgen-keys.json', JSON.stringify([...keys].map(([k, e]) => [k, e.n, e.ck || null]), null, 0));
  if (write) {
    if (probs.length) { console.log('not writing: fix the problems first'); process.exit(1); }
    out.forEach(([row, steps]) => { row[9] = steps.map(s => s.t).join('|'); });
    fs.writeFileSync(G.F2, G.src.slice(0, G.A) + JSON.stringify(G.ROWS) + G.src.slice(G.B));
    // heat/time labels by step key → data/cook.js window.CK2
    const ck = {}; for (const [k, e] of keys) if (e.ck) ck[ckHash(k)] = e.ck;
    const cf = path.join(G.F2, '../cook.js'); let cs = fs.readFileSync(cf, 'utf8');
    const line = `window.CK2=${JSON.stringify(ck)};`;
    cs = /\nwindow\.CK2=.*;/.test(cs) ? cs.replace(/\nwindow\.CK2=.*;/, '\n' + line) : cs.replace(/\s*$/, '\n// 15.31: labels for the generated recipes’ steps, keyed by ckHash of the step with its ingredient tokens replaced by [A], [B]… (tools/recipes/stepgen.js)\n' + line + '\n');
    fs.writeFileSync(cf, cs);
    console.log('wrote data/recipes2.js and window.CK2 in data/cook.js (' + Object.keys(ck).length + ' labels)');
  }
}
function ckHash(s) { let x = 5381; for (let i = 0; i < s.length; i++) x = ((x * 33) ^ s.charCodeAt(i)) >>> 0; return x.toString(36); }
module.exports = { build, KEY };
main();
