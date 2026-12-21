/* The recipe families for tools/recipes/stepgen.js (see there). */
const fs = require('fs'), path = require('path');
const G = require('./stepgen.js');
const { mk, L, resolveOil, protPan, protBite, baseStep, pastaStep, PASTA, pkind } = G;

const steam = (c, tok, m) => c.S(`Put ${tok} in a pot with 1/2 inch (1 cm) of boiling water, cover, and steam over medium-high heat for ${m} minutes, until bright and crisp-tender. Drain.`, ['mh', m.replace(' to ', '-')]);
const sauceOn = (c, tok, warm) => pkind(c) === 'egg' ? `Spoon ${tok} over ${c.N(0)}.` : warm ? `Add ${tok} to ${c.N(0)} in the warm skillet and toss over low heat for 1 minute.` : `Toss ${c.N(0)} with ${tok}.`;
const KEEP = ' Keeps 3 to 4 days in the fridge.';
function bowlEnd(c, tops, more = '') {
  c.S(`Divide ${L(c.A(c.base), c.N(0))} between the bowls.` + (tops.length ? ` Top with ${L(tops)}.` : '') + more + KEEP);
}

// ---------- bowls ----------
const BOWL = {
  teriyaki(c) { baseStep(c); steam(c, c.A('broccoli florets'), '4 to 5'); protPan(c); c.S(sauceOn(c, c.A('teriyaki sauce'), 1), ['l', '1']); bowlEnd(c, [c.N('broccoli florets'), c.A('green onions'), c.A('sesame seeds')]); },
  burrito(c) { baseStep(c); c.S(`Drain and rinse ${c.A('black beans')}. Warm them with ${c.A('corn')} in a small pot over medium heat for 4 to 5 minutes, stirring.`, ['m', '4-5']); protPan(c); c.S(sauceOn(c, c.A('taco seasoning'), 1), ['l', '1']); bowlEnd(c, [c.N('black beans'), c.N('corn'), c.A('pico de gallo'), c.A('avocado')], ` Cut ${c.A('lime')} into wedges to squeeze over.`); },
  greek(c) { baseStep(c); protPan(c); c.S(`Sprinkle ${c.A('dried oregano')} over ${c.N(0)}, then squeeze the juice of ${c.A('lemon')} over the top.`); bowlEnd(c, [c.A('cucumber'), c.A('cherry tomatoes'), c.A('red onion'), c.A('feta'), c.A('tzatziki')]); },
  peanut(c) { baseStep(c); protPan(c); c.S(`Whisk ${L(c.A('peanut butter'), c.A('soy sauce'), c.A('honey'), c.A('lime juice'))} with 2 to 3 tablespoons of hot water until smooth and pourable.`); bowlEnd(c, [c.A('red bell pepper'), c.A('shredded cabbage'), c.A('carrot'), c.A('cilantro')], ' Drizzle the peanut sauce over everything.'); },
  korean(c) { baseStep(c); protPan(c); c.S(`Whisk ${L(c.A('gochujang'), c.A('soy sauce'), c.A('sesame oil'), c.A(/^(?:honey|maple syrup)$/))}. ` + (pkind(c) === 'egg' ? `Set the sauce aside for drizzling.` : `Toss ${c.N(0)} with half of the sauce.`)); bowlEnd(c, [c.A('cucumber'), c.A('kimchi'), c.A('green onions')], pkind(c) === 'egg' ? ' Drizzle the sauce over the bowls.' : ' Drizzle the rest of the sauce over the bowls.'); },
  bbq(c) { baseStep(c); protPan(c); c.S(sauceOn(c, c.A('BBQ sauce'), 1), ['l', '1']); c.S(`Warm ${c.A('corn')} in a small pot over medium heat for 3 to 4 minutes.`, ['m', '3-4']); bowlEnd(c, [c.N('corn'), c.A('coleslaw mix'), c.A('red onion')]); },
  pesto(c) { baseStep(c); protPan(c); c.S(sauceOn(c, c.F('pesto', '1/2'))); c.S(`Toss ${L(c.A('baby spinach'), c.A('cherry tomatoes'))} with ${c.F('pesto', '1/2')}.`); bowlEnd(c, [c.N('baby spinach'), c.N('cherry tomatoes'), c.A('parmesan')]); },
  curry(c) { baseStep(c); protPan(c); c.S(`Heat ${c.oil()} in a large pot over medium heat and cook ${c.A('onion')} for 4 to 5 minutes, until soft. Stir in ${c.A('curry paste')} and cook for 1 minute.`, ['m', '5-6']); c.S(`Add ${L(c.A('light coconut milk'), c.A('cauliflower florets'))} and simmer over medium-low heat for 10 minutes, until the cauliflower is tender. Stir in ${L(c.A('baby spinach'), c.N(0))} and cook for 1 minute, until the spinach wilts.`, ['ml', '10']); c.S(`Divide ${c.A(c.base)} between the bowls and spoon the curry over it.` + KEEP); },
  med(c) { baseStep(c); protPan(c); c.S(`Squeeze the juice of ${c.A('lemon')} over ${c.N(0)} and season with salt.`); bowlEnd(c, [c.A('cucumber'), c.A('cherry tomatoes'), c.A('kalamata olives'), c.A('hummus')]); },
  honeygarlic(c) { baseStep(c); steam(c, c.A('green beans'), '5 to 6'); protPan(c); c.S(`Lower the heat under the skillet to medium. Add ${c.A('garlic')} and cook for 30 seconds. Stir in ${L(c.A('honey'), c.A('soy sauce'))} and simmer for 2 minutes, until slightly thick. ` + (pkind(c) === 'egg' ? `Spoon it over ${c.N(0)}.` : `Return ${c.N(0)} to the skillet and toss to coat.`), ['m', '2']); bowlEnd(c, [c.N('green beans')]); },
  lemonherb(c) { baseStep(c); c.S(`Heat a dry skillet over medium-high heat and cook ${c.A('asparagus')} with a pinch of salt for 5 to 6 minutes, turning, until crisp-tender. Move to a plate.`, ['mh', '5-6']); protPan(c); c.S(`Whisk the zest and juice of ${c.A('lemons')} with ${L(c.A({ n: 'olive oil', q: '2 tbsp' }), c.A('dried oregano'))} and a pinch of salt.` + (pkind(c) === 'egg' ? '' : ` Toss ${c.N(0)} with half of the dressing.`)); bowlEnd(c, [c.N('asparagus')], pkind(c) === 'egg' ? ' Drizzle the dressing over the bowls.' : ' Drizzle the rest of the dressing over the bowls.'); },
  chipotle(c) { baseStep(c); c.S(`Heat a dry skillet over high heat and cook ${L(c.A('corn'), c.A('red bell pepper'))} for 5 to 6 minutes, stirring now and then, until charred in spots. Move to a plate.`, ['h', '5-6']); protPan(c); c.S(`Finely chop ${c.A('chipotles in adobo')} and stir them into ${c.A('plain Greek yogurt')} with the juice of ${c.A('lime')} and a pinch of salt.`); bowlEnd(c, [c.N('corn'), c.N('red bell pepper')], ' Spoon the chipotle sauce over the bowls.'); },
  cajun(c) { baseStep(c); c.S(`Heat ${c.oil()} in a large skillet over medium heat and cook ${L(c.A('green bell pepper'), c.A('onion'), c.A('celery'))} with ${c.F('Cajun seasoning', '1/2')} for 6 to 8 minutes, until soft. Move to a plate.`, ['m', '6-8']); protPan(c); c.S(sauceOn(c, c.F('Cajun seasoning', '1/2'))); bowlEnd(c, [c.N('green bell pepper'), c.N('onion'), c.N('celery')]); },
  sesame(c) { baseStep(c); protPan(c); c.S(`In a large bowl, whisk ${L(c.A('soy sauce'), c.A('sesame oil'), c.A('rice vinegar'), c.A('ginger'))}. Add ${L(c.A('snap peas'), c.A('carrot'))} and toss.` + (pkind(c) === 'egg' ? '' : ` Add ${c.N(0)} and toss again.`)); bowlEnd(c, [c.N('snap peas'), c.N('carrot')], ' Pour any dressing left in the bowl over the top.'); },
  harissa(c) { baseStep(c); c.S(`Heat ${c.oil()} in a large skillet over medium-high heat and cook ${L(c.A('zucchini'), c.A('red onion'))} for 6 to 8 minutes, until tender and browned. Move to a plate.`, ['mh', '6-8']); protPan(c); c.S(sauceOn(c, c.A('harissa'))); bowlEnd(c, [c.N('zucchini'), c.N('red onion')]); },
};

// ---------- tacos ----------
const tort = (c) => c.S(`Warm ${c.A('corn tortillas')} in a dry skillet over medium-high heat for 30 seconds per side, then wrap them in a clean towel.`, ['mh', '0.5/side']);
const TACO = {
  street(c) { protBite(c); c.S(`Sprinkle ${c.A('cumin')} and a pinch of salt over ${c.N(0)}, squeeze the juice of ${c.F('limes', '1/2')} over it and stir for 30 seconds.`, ['mh', '0.5']); tort(c); c.S(`Fill the tortillas with ${c.N(0)} and top with ${L(c.A('white onion'), c.A('cilantro'), c.A('salsa verde'))}. Cut ${c.F('limes', '1/2')} into wedges to squeeze over.`); },
  slaw(c) { c.S(`Finely chop ${c.A('chipotle in adobo')} and mix it with ${c.A('light mayo')} and the juice of ${c.A('lime')} to make the chipotle sauce. Toss half of it with ${c.A('shredded cabbage')}.`); protBite(c); tort(c); c.S(`Fill the tortillas with ${c.N(0)} and the slaw, then drizzle with the rest of the chipotle sauce.`); },
  mango(c) { c.S(`Toss ${L(c.A('mango'), c.A('red onion'), c.A('jalapeño'), c.A('cilantro'))} with the juice of ${c.A('lime')} and a pinch of salt to make the salsa.`); protBite(c); tort(c); c.S(`Fill the tortillas with ${c.N(0)} and spoon the mango salsa over.`); },
  baja(c) { c.S(`Mix ${c.A('plain Greek yogurt')} with the juice of ${c.F('limes', '1/2')} and a pinch of salt to make the lime crema.`); protBite(c); c.S(`Sprinkle ${c.A('chili powder')} over ${c.N(0)} and stir for 30 seconds.`, ['mh', '0.5']); tort(c); c.S(`Fill the tortillas with ${L(c.A('shredded cabbage'), c.N(0), c.A('avocado'))} and spoon the lime crema over. Cut ${c.F('limes', '1/2')} into wedges to squeeze over.`); },
  pastor(c) { protBite(c); c.S(`Add ${L(c.A('chili powder'), c.A('orange juice'))} to ${c.N(0)} in the skillet and stir for 1 minute, until coated. Move to a plate.`, ['mh', '1']); c.S(`Put ${c.A('pineapple')} in the hot skillet and cook over high heat for 3 to 4 minutes, until charred in spots.`, ['h', '3-4']); tort(c); c.S(`Fill the tortillas with ${L(c.N(0), c.N('pineapple'), c.A('white onion'), c.A('cilantro'))}.`); },
  kimchi(c) { c.S(`Stir ${L(c.A('gochujang'), c.A(/^(?:honey|maple syrup)$/))} with 1 tablespoon of water.`); protBite(c); c.S(`Pour the sauce over ${c.N(0)} in the skillet and toss for 1 minute.`, ['mh', '1']); tort(c); c.S(`Fill the tortillas with ${c.N(0)} and top with ${L(c.A('kimchi'), c.A('green onions'), c.A('sesame seeds'))}.`); },
  avocado(c) { c.S(`Mash ${c.A('avocados')} with ${c.A('plain Greek yogurt')}, the juice of ${c.A('lime')} and a pinch of salt until smooth to make the avocado crema.`); protBite(c); tort(c); c.S(`Fill the tortillas with ${L(c.N(0), c.A('pico de gallo'))} and a spoonful of the avocado crema.`); },
};

// ---------- pasta ----------
function pastaToss(c, pi, top, off) {
  c.S(`Add ${L(c.N(pi), c.N(0))} to the sauce and toss ${off ? 'off the heat' : 'over low heat'} for 1 to 2 minutes, adding splashes of the pasta water until it coats everything.` + (top ? ` Top with ${top}.` : ''), off ? ['off', '1-2'] : ['l', '1-2']);
}
function pastaWithVeg(c, vtok) { // the vegetable cooks in the pasta water for the last 3 minutes
  const i = c.find(PASTA), shape = c.ing[i].n.match(PASTA)[1].toLowerCase();
  const M = { spaghetti: '10 to 12', linguine: '10 to 12', penne: '11 to 13', rigatoni: '12 to 14', rotini: '10 to 12', fusilli: '10 to 12', farfalle: '11 to 13', orzo: '8 to 10' };
  const K = { spaghetti: '10-12', linguine: '10-12', penne: '11-13', rigatoni: '12-14', rotini: '10-12', fusilli: '10-12', farfalle: '11-13', orzo: '8-10' };
  c.S(`Bring a large pot of salted water to a boil over high heat. Cook ${c.A(i)} for ${M[shape]} minutes, until just tender, adding ${vtok} for the last 3 minutes. Scoop out 1/2 cup (120 ml) of the pasta water, then drain.`, ['h', K[shape]]);
  return i;
}
const PASTAF = {
  marinara(c) { const pi = pastaStep(c); protBite(c, { aside: 1 }); c.S(`Heat ${c.oil()} in the same skillet over medium heat and cook ${c.A('garlic')} for 30 seconds. Add ${c.A('marinara')} and simmer over medium-low heat for 5 minutes.`, ['ml', '5']); pastaToss(c, pi, L(c.A('basil'), c.A('parmesan'))); },
  pesto(c) { const pi = pastaStep(c); protBite(c, { aside: 1 }); c.S(`Return ${c.N(pi)} to its pot off the heat. Add ${L(c.A('pesto'), c.A('cherry tomatoes'), c.A('baby spinach'), c.N(0))} and toss for 1 minute, adding splashes of the pasta water, until the spinach wilts. Top with ${c.A('parmesan')}.`, ['off', '1']); },
  lemongarlic(c) { const pi = pastaWithVeg(c, c.A('broccoli florets')); protBite(c, { aside: 1 }); c.S(`Heat ${c.A({ n: 'olive oil', q: '2 tbsp' })} in the same skillet over medium-low heat and cook ${L(c.A('garlic'), c.A('red pepper flakes'))} for 1 to 2 minutes, until fragrant but not brown. Stir in the zest and juice of ${c.A('lemon')}.`, ['ml', '1-2']); pastaToss(c, pi, c.A('parmesan')); },
  creamytomato(c) { const pi = pastaStep(c); protBite(c, { aside: 1 }); c.S(`Heat ${c.oil()} in the same skillet over medium heat and cook ${c.A('garlic')} for 30 seconds. Add ${L(c.A('tomato sauce'), c.A('Italian seasoning'))} and simmer over medium-low heat for 5 minutes. Turn off the heat and stir in ${L(c.A('plain Greek yogurt'), c.A('baby spinach'))} until the spinach wilts.`, ['ml', '5']); pastaToss(c, pi, null, 1); },
  arrabbiata(c) { const pi = pastaStep(c); protBite(c, { aside: 1 }); c.S(`Heat ${c.oil()} in the same skillet over medium heat and cook ${L(c.A('garlic'), c.A('red pepper flakes'))} for 1 minute. Add ${c.A('crushed tomatoes')} and simmer over medium-low heat for 10 minutes, stirring now and then.`, ['ml', '10']); pastaToss(c, pi, c.A('parsley')); },
  alfredo(c) { const pi = pastaWithVeg(c, c.A('broccoli florets')); protBite(c, { aside: 1 }); c.S(`Blend ${L(c.A('milk'), c.A('cottage cheese'), c.A('parmesan'), c.A('garlic'))} until smooth. Pour it into the same skillet and warm over medium-low heat for 3 to 4 minutes, stirring, until it thickens slightly. Don't let it boil.`, ['ml', '3-4']); pastaToss(c, pi); },
  puttanesca(c) { const pi = pastaStep(c); protBite(c, { aside: 1 }); c.S(`Heat ${c.oil()} in the same skillet over medium heat and cook ${c.A('garlic')} for 30 seconds. Add ${L(c.A('crushed tomatoes'), c.A('kalamata olives'), c.A('capers'))} and simmer over medium-low heat for 10 minutes.`, ['ml', '10']); pastaToss(c, pi); },
  vodka(c) { const pi = pastaStep(c); protBite(c, { aside: 1 }); c.S(`Heat ${c.oil()} in the same skillet over medium heat and cook ${c.A('shallot')} for 3 minutes, until soft. Stir in ${c.A('tomato paste')} and cook for 1 minute. Add ${c.A('tomato sauce')} and simmer over medium-low heat for 5 minutes, then stir in ${L(c.A('half-and-half'), c.A('parmesan'))}.`, ['ml', '5']); pastaToss(c, pi); },
  roastedpepper(c) { const pi = pastaStep(c); protBite(c, { aside: 1 }); c.S(`Blend ${L(c.A('roasted red peppers'), c.A('feta'), c.A('garlic'), c.oil())} until smooth. Pour it into the same skillet with ${c.A('baby spinach')} and warm over medium-low heat for 3 minutes, stirring, until the spinach wilts.`, ['ml', '3']); pastaToss(c, pi); },
  garlicspinach(c) { const pi = pastaStep(c); protBite(c, { aside: 1 }); c.S(`Heat ${c.A({ n: 'olive oil', q: '2 tbsp' })} in the same skillet over medium heat and cook ${c.A('garlic')} for 1 minute. Add ${c.A('white beans')}, drained and rinsed, ${c.A('baby spinach')} and 1/4 cup (60 ml) of the pasta water, and cook for 2 to 3 minutes, until the spinach wilts.`, ['m', '2-3']); pastaToss(c, pi, c.A('parmesan')); },
};

// ---------- sheet pans (oven 425°F) ----------
const SHEET_VEG = { broccsweet: [['medium sweet potatoes', 30], ['broccoli florets', 18]], brussels: [['Brussels sprouts', 30], ['cubed butternut squash', 30]], peppers: [['bell peppers', 25], ['onions', 25]], beanspotato: [['baby potatoes', 30], ['green beans', 18]], zucchini: [['zucchini', 18], ['cherry tomatoes', 15]], cauli: [['cauliflower', 30], ['carrots', 30]] };
const SHEET_P = {
  chicken: [22, '20 to 22', 'the chicken reaches 165°F (74°C) in the thickest part'], thighs: [25, '20 to 25', 'the thighs reach 175°F (80°C) inside'],
  pork: [25, '20 to 25', 'the pork reaches 145°F (63°C) inside. Let it rest for 5 minutes, then slice it'], salmon: [14, '12 to 14', 'the salmon flakes easily (145°F / 63°C)'],
  cod: [12, '10 to 12', 'the fish flakes easily (145°F / 63°C)'], shrimp: [8, '6 to 8', 'the shrimp are pink and curled'],
  tofu: [25, '25', 'the tofu is golden at the edges'], chickpea: [25, '25', 'the chickpeas are crisp'],
};
const PREP_IN = { chickpea: ', drained, rinsed and patted dry' };
function SHEET(c, tpl) {
  const k = pkind(c), [pt, ptw, done] = SHEET_P[k];
  const season = c.ing.map((x, i) => i).filter(i => i > 0 && !G.OILRE.test(c.ing[i].n) && !SHEET_VEG[tpl].some(v => v[0] === c.ing[i].n) && !/^(?:lemon|grated parmesan)$/.test(c.ing[i].n));
  c.S(`Heat the oven to 425°F (220°C). In a small bowl, mix ${L(c.oil(), ...season.map(i => c.A(i)))} with a pinch of salt and pepper to make the seasoning.`, ['oven', 0, 425]);
  const end = Math.max(pt, ...SHEET_VEG[tpl].map(v => v[1]));
  const groups = {}; SHEET_VEG[tpl].forEach(([n, need]) => { (groups[end - need] = groups[end - need] || []).push(n); });
  const pin = end - pt; (groups[pin] = groups[pin] || []).push(0);
  const T = Object.keys(groups).map(Number).sort((a, b) => a - b);
  T.forEach((t, j) => {
    const next = j + 1 < T.length ? T[j + 1] : end, roast = next - t, items = groups[t], hasP = items.includes(0), veg = items.filter(x => x !== 0);
    const vt = veg.map(n => c.A(n));
    const last = j === T.length - 1;
    const time = last ? (hasP ? ptw : String(roast)) : String(roast);
    const tail = last ? `, until ${done}.` : '.';
    let s;
    if (j === 0) {
      s = hasP && veg.length ? `Toss ${L(vt)} with half of the seasoning on a large sheet pan. Add ${c.A(0)}${PREP_IN[k] ? PREP_IN[k] + ',' : ''} and brush with the rest of the seasoning. Roast for ${time} minutes${tail}`
        : hasP ? `Put ${c.A(0)}${PREP_IN[k] ? PREP_IN[k] + ',' : ''} on a large sheet pan and brush with the seasoning. Roast for ${time} minutes${tail}`
          : `Toss ${L(vt)} with half of the seasoning on a large sheet pan and spread them out. Roast for ${time} minutes${tail}`;
    } else {
      s = hasP && veg.length ? `Add ${L(vt)} to the pan. Add ${c.A(0)}${PREP_IN[k] ? PREP_IN[k] + ',' : ''} and brush with the rest of the seasoning. Roast for ${time} ${time === '1' ? 'minute' : 'minutes'} more${tail}`
        : hasP ? `Make room on the pan and add ${c.A(0)}${PREP_IN[k] || ''}. Brush with the rest of the seasoning and roast for ${time} ${time === '1' ? 'minute' : 'minutes'} more${tail}`
          : `Add ${L(vt)} to the pan, toss them with the oil on the pan, and roast for ${time} ${time === '1' ? 'minute' : 'minutes'} more${tail}`;
    }
    c.S(s, ['oven', last && hasP ? ptw.replace(/ to /, '-') : String(roast), 425]);
  });
  const fin = [];
  if (c.has('lemon')) fin.push(`Squeeze the juice of ${c.A('lemon')} over everything`);
  if (c.has('grated parmesan')) fin.push(`Sprinkle ${c.A('grated parmesan')} over the vegetables`);
  c.S((fin.length ? fin.join('. ') + ', and serve.' : 'Serve hot.') + KEEP);
}

// ---------- stir-fries ----------
const STIR = {
  garlic: { veg: ['broccoli florets', 'snap peas', 'carrot'], aro: ['garlic'], sauce: ['low-sodium soy sauce', 'oyster sauce', 'cornstarch'] },
  sweetchili: { veg: ['bell peppers', 'snow peas'], aro: [], sauce: ['sweet chili sauce', 'soy sauce'], lime: 1 },
  blackpepper: { veg: ['onion', 'green bell peppers'], aro: [], sauce: ['low-sodium soy sauce', 'oyster sauce', 'sugar', 'cracked black pepper'] },
  kungpao: { veg: ['zucchini', 'celery', 'red bell pepper'], aro: ['dried red chilies'], sauce: ['soy sauce', 'rice vinegar', 'honey'], top: ['peanuts'] },
  cashew: { veg: ['broccoli florets', 'red bell pepper'], aro: [], sauce: ['hoisin sauce', 'soy sauce'], top: ['cashews'] },
  szechuan: { veg: ['green beans', 'mushrooms'], aro: ['Szechuan peppercorns'], sauce: ['chili garlic sauce', 'soy sauce', 'rice vinegar'] },
  gingerscallion: { veg: ['baby bok choy', 'shiitake mushrooms'], aro: ['ginger', 'green onions'], sauce: ['soy sauce', 'sesame oil'] },
  orange: { veg: ['broccoli florets', 'snap peas'], aro: [], sauce: ['orange juice', 'soy sauce', 'honey', 'ginger', 'cornstarch'] },
};
function STIRF(c, tpl) {
  const T = STIR[tpl];
  c.S(`In a small bowl, stir ${L(T.sauce.map(n => c.A(n)))} with 1/4 cup (60 ml) of water` + (T.lime ? ` and the juice of ${c.A('lime')}` : '') + (T.sauce.includes('cornstarch') ? ' until the cornstarch dissolves.' : '.'));
  protBite(c, { aside: 1 });
  const aro = T.aro.map(n => c.A(n)).filter(Boolean);
  c.S(`Heat ${c.oil()} in the same skillet over high heat. Add ${L(T.veg.map(n => c.A(n)))} and stir-fry for 4 to 5 minutes, until crisp-tender.` + (aro.length ? ` Add ${L(aro)} for the last 30 seconds.` : ''), ['h', '4-5']);
  const top = (T.top || []).map(n => c.A(n)).filter(Boolean);
  c.S(`Return ${c.N(0)} to the skillet, pour in the sauce and toss for 1 to 2 minutes, until glossy.` + (top.length ? ` Sprinkle with ${L(top)}.` : '') + ' Serve as is or over rice or cauliflower rice.', ['mh', '1-2']);
}

// ---------- soups ----------
const SOUP = {
  veg: { arom: ['onion', 'carrots', 'celery'], spice: ['thyme'], liq: [/low-sodium (?:vegetable )?broth/, 'diced tomatoes'], adds: [[['green beans'], '8 to 10']] },
  tortilla: { arom: ['onion', 'jalapeño'], spice: ['cumin'], liq: [/low-sodium (?:vegetable )?broth/, 'fire-roasted tomatoes'], adds: [[['corn'], '5']], tort: 1, top: ['avocado'] },
  whitebean: { arom: ['onion', 'garlic'], spice: ['rosemary'], liq: [/low-sodium (?:vegetable )?broth/], beans: 'white beans', adds: [[['kale'], '5 to 6']] },
  curry: { arom: ['red bell pepper'], spice: ['red curry paste'], liq: [/low-sodium (?:vegetable )?broth/, 'light coconut milk'], adds: [[['baby spinach'], '1 to 2']], lime: 'lime' },
  miso: { arom: ['ginger'], spice: [], liq: [/low-sodium (?:vegetable )?broth/], adds: [[['soba noodles', 'bok choy'], '4 to 5']], miso: 1, top: ['green onions'] },
  tomato: { arom: ['onion', 'red bell peppers'], spice: ['smoked paprika'], liq: ['crushed tomatoes', /low-sodium (?:vegetable )?broth/], adds: [] },
  lemonorzo: { arom: ['carrots', 'celery'], spice: [], liq: [/low-sodium (?:vegetable )?broth/], adds: [[['orzo'], '8 to 10'], [['baby spinach'], '1 to 2']], lemon: 'lemons' },
  chili: { arom: ['onion', 'bell pepper'], spice: ['chili powder', 'cumin'], liq: ['crushed tomatoes'], beans: 'kidney beans', water: 1, adds: [] },
};
function SOUPF(c, tpl) {
  const T = SOUP[tpl], k = pkind(c), arom = T.arom.map(n => c.A(n)).filter(Boolean), spice = T.spice.map(n => c.A(n)).filter(Boolean);
  const sp = spice.length ? ` Stir in ${L(spice)} and cook for 1 minute more.` : '';
  if (k === 'turkey' || k === 'beef') {
    c.S(`Heat ${c.oil()} in a large pot over medium-high heat. Add ${c.A(0)} and cook for 6 to 7 minutes, breaking it into small crumbles, until browned.`, ['mh', '6-7']);
    c.S(`Add ${L(arom)} and cook over medium heat for 5 minutes, stirring, until soft.` + sp, ['m', '5-6']);
  } else c.S(`Heat ${c.oil()} in a large pot over medium heat. Add ${L(arom)} and cook for 5 to 6 minutes, stirring, until soft.` + sp, ['m', '5-6']);
  const liq = T.liq.map(n => c.A(n)).filter(Boolean);
  if (T.beans) liq.push(c.A(T.beans));
  const withLiq = { chicken: 1, thighs: 1, chickpea: 1, blackbean: 1, lentil: 1 }[k];
  if (withLiq) liq.push(c.A(0));
  const mins = k === 'lentil' ? '25 to 30' : '20';
  const notes = [];
  if (T.beans && k === 'chickpea') notes.push('drain and rinse the beans and the chickpeas');
  else if (T.beans) notes.push('drain and rinse the beans');
  else if (k === 'chickpea') notes.push('drain and rinse the chickpeas');
  if (k === 'blackbean') notes.push('drain and rinse the black beans'); if (k === 'lentil') notes.push('rinse the lentils');
  let s = `Add ${L(liq)}` + (T.water ? ' and 1 cup (240 ml) of water' : '') + (notes.length ? ` (${notes.join(' and ')} first)` : '') + `. Bring to a boil over high heat, then lower the heat to medium-low and simmer for ${mins} minutes.`;
  if (k === 'chicken' || k === 'thighs') s += ` Lift out the ${k === 'thighs' ? 'thighs' : 'chicken'}, shred ${k === 'thighs' ? 'them' : 'it'} with two forks and return ${k === 'thighs' ? 'them' : 'it'} to the pot.`;
  c.S(s, ['ml', mins.replace(' to ', '-')]);
  if (T.tort) c.S(`Meanwhile, cut ${c.A('corn tortillas')} into thin strips and toast them in a dry skillet over medium heat for 4 to 5 minutes, stirring, until crisp.`, ['m', '4-5']);
  const late = { shrimp: ['3 to 4', 'until pink and curled'], cod: ['4 to 5', 'until the fish flakes easily'], tofu: ['5', ''] }[k];
  const adds = T.adds.slice();
  if (late) adds.push([[0], late[0], late[1]]);
  adds.sort((a, b) => parseFloat(b[1]) - parseFloat(a[1]));
  adds.forEach(([names, m, why]) => {
    const toks = names.map(n => n === 0 ? c.A(0) : c.A(n)).filter(Boolean);
    const one = toks.length === 1 && /,$/.test(toks[0]);
    c.S(`Add ${one ? toks[0].replace(/,$/, '') : L(toks)} and simmer for ${m} minutes${why ? ', ' + why : /spinach|kale/.test(names.join()) ? ', until wilted' : ', until tender'}.`, ['ml', m.replace(' to ', '-')]);
  });
  const fin = [];
  if (T.miso) fin.push(`Turn off the heat. Whisk ${c.A('white miso')} with a ladle of the hot broth until smooth, then stir it into the pot (boiling miso dulls its flavor).`);
  if (T.lime) fin.push(`Stir in the juice of ${c.F(T.lime, '1/2')}.`);
  if (T.lemon) fin.push(`Stir in the juice of ${c.A(T.lemon)} and the zest of one of them.`);
  fin.push('Taste and add salt.');
  const tops = (T.top || []).map(n => c.A(n)).filter(Boolean);
  fin.push(`Ladle into bowls` + (tops.length || T.tort ? ` and top with ${L(tops.concat(T.tort ? ['the tortilla strips'] : []))}` : '') + (T.lime ? `. Cut ${c.F(T.lime, '1/2')} into wedges to squeeze over` : '') + '. Keeps 4 days in the fridge and freezes well.');
  c.S(fin.join(' '));
}

// ---------- salads ----------
const SALAD = {
  caesar(c) { protPan(c, { boiled: 1 }); c.S(`Whisk ${L(c.A('plain Greek yogurt'), c.A('parmesan'), c.A('Dijon mustard'))} with the juice of ${c.A('lemon')}, a pinch of salt and 1 to 2 tablespoons of water to make the dressing.`); c.S(`Toss ${L(c.A('romaine'), c.A('whole-grain croutons'))} with the dressing and top with ${c.N(0)}.`); },
  cobb(c) { protPan(c, { boiled: 1 }); c.S(`Spread ${c.A('chopped romaine')} on a platter and lay ${L(c.A('hard-boiled eggs'), c.A('avocado'), c.A('cherry tomatoes'), c.A('blue cheese'))} over it in rows. Add ${c.N(0)} and drizzle with ${c.A('light ranch')}.`); },
  greek(c) { protPan(c, { boiled: 1 }); c.S(`Whisk ${L(c.A({ n: 'olive oil', q: '2 tbsp' }), c.A('red wine vinegar'))} with a pinch of salt and pepper.`); c.S(`Toss ${L(c.A('cucumber'), c.A('cherry tomatoes'), c.A('green pepper'), c.A('red onion'), c.A('kalamata olives'))} with the dressing. Top with ${L(c.A('feta'), c.N(0))}.`); },
  southwest(c) { protPan(c, { boiled: 1 }); c.S(`Thaw ${c.A('corn')} in a strainer under warm running water and drain. Drain and rinse ${c.A('black beans')}.`); c.S(`Toss ${L(c.A('chopped romaine'), c.N('black beans'), c.N('corn'), c.A('pico de gallo'), c.A('avocado'))} and drizzle with ${c.A('light chipotle ranch')}. Top with ${c.N(0)}.`); },
  asian(c) { c.S(`Cook ${c.A('edamame')} in boiling water over high heat for 3 to 4 minutes, then drain and cool under cold water.`, ['h', '3-4']); protPan(c, { boiled: 1 }); c.S(`Toss ${L(c.A('shredded cabbage'), c.A('carrots'), c.N('edamame'), c.A('green onions'))} with ${c.A('sesame ginger dressing')}. Top with ${L(c.N(0), c.A('sliced almonds'))}.`); },
  strawberry(c) { protPan(c, { boiled: 1 }); c.S(`Toss ${L(c.A('baby spinach'), c.A('strawberries'), c.A('goat cheese'), c.A('pecans'))} with ${c.A('balsamic vinaigrette')}. Top with ${c.N(0)}.`); },
  kale(c) { protPan(c, { boiled: 1 }); c.S(`Rub ${c.A('lemon tahini dressing')} into ${c.A('kale')} with your hands for 1 to 2 minutes, until the leaves soften.`); c.S(`Toss in ${L(c.A('apples'), c.A('dried cranberries'), c.A('sunflower seeds'))} and top with ${c.N(0)}.`); },
  harvest(c) { protPan(c, { boiled: 1 }); c.S(`Toss ${L(c.A('mixed greens'), c.A('roasted butternut squash'), c.A('feta'), c.A('walnuts'))} with ${c.A('apple cider vinaigrette')}. Top with ${c.N(0)}.`); },
};

// ---------- wraps, pitas, sandwiches ----------
const WRAP = {
  'wrap-club'(c) { c.S(`Cook ${c.A('turkey bacon')} in a large skillet over medium heat for 3 to 4 minutes per side, until crisp. Move to a plate.`, ['m', '3-4/side']); protPan(c, { scramble: 1 }); c.S(`Spread ${c.A('light mayo')} over ${c.A('high-fiber tortillas')}. Layer ${L(c.A('romaine'), c.A('tomatoes'), c.N('turkey bacon'), c.N(0))} down the middle, roll them up tightly and cut in half.`); },
  'wrap-hummus'(c) { protPan(c, { scramble: 1 }); c.S(`Spread ${c.A('hummus')} over ${c.A('high-fiber tortillas')}. Layer ${L(c.A('baby spinach'), c.A('cucumber'), c.A('red bell pepper'), c.N(0))} down the middle, roll them up tightly and cut in half.`); },
  'wrap-ranch'(c) { protPan(c, { scramble: 1 }); c.S(`Lay out ${c.A('high-fiber tortillas')}. Fill them with ${L(c.A('shredded lettuce'), c.A('cherry tomatoes'), c.A('shredded cheddar'), c.N(0))}, drizzle with ${c.A('light ranch')}, roll them up tightly and cut in half.`); },
  'pita-greek'(c) { protPan(c, { scramble: 1 }); c.S(`Warm ${c.A('whole-wheat pitas')} in a dry skillet over medium heat for 30 seconds per side.`, ['m', '0.5/side']); c.S(`Fill the pitas with ${L(c.N(0), c.A('cucumber'), c.A('tomato'), c.A('red onion'))} and spoon ${c.A('tzatziki')} over.`); },
  'sand-pesto'(c) { protPan(c, { scramble: 1 }); c.S(`Spread ${c.A('pesto')} over ${c.A('whole-grain bread')}. Layer ${L(c.N(0), c.A('fresh mozzarella'), c.A('tomato'), c.A('arugula'))} on half of the slices and close with the other half.`); },
  lettuce(c) { protBite(c); c.S(`Add ${L(c.A('hoisin sauce'), c.A('soy sauce'))} to ${c.N(0)} in the skillet and toss over medium heat for 1 minute.`, ['m', '1']); c.S(`Separate ${c.A('butter lettuce')} into leaves. Spoon the filling into the leaves and top with ${L(c.A('carrot'), c.A('green onions'))}.`); },
};

module.exports = { BOWL, TACO, PASTAF, SHEET, STIRF, SOUPF, SALAD, WRAP, steam, sauceOn, bowlEnd, KEEP };
require('./stepgen-more.js');
