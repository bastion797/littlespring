#!/usr/bin/env node
/* Writes explicit steps for the generated recipe library (data/recipes2.js, the g-* recipes), 15.31.
   Every step names each ingredient with its amount the first time it goes in ([3] tokens, see js/rxsteps.js),
   in the order it really goes in, with the heat and the time. Heat/time labels go to data/cook.js (window.CK2,
   keyed by the step's translation key). Run: node tools/recipes/stepgen.js [--write] [--show id,id]
   Without --write it only prints problems (an ingredient no step uses) and a sample. */
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '../..');
const F2 = path.join(ROOT, 'data/recipes2.js');
const src = fs.readFileSync(F2, 'utf8'), A = src.indexOf('concat(') + 7, B = src.lastIndexOf('])') + 1;
const ROWS = JSON.parse(src.slice(A, B));
const RX = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// ---------- per-recipe context ----------
function mk(row) {
  const ing = row[8].split(';').map(s => { const [q, n, sec] = s.split('|'); return { q: (q || '').trim(), n: (n || '').trim(), sec }; });
  const used = new Map(); // index -> times used
  const c = { row, id: row[0], name: row[1], serv: row[4], ing, oilQ: [], steps: [] };
  c.find = (spec, from = 0) => {
    let re = spec, q = null;
    if (spec && typeof spec === 'object' && !(spec instanceof RegExp)) { re = spec.n; q = spec.q; }
    if (typeof re === 'string') re = new RegExp('^' + RX(re) + '$', 'i');
    for (let i = 0; i < ing.length; i++) if (re.test(ing[i].n) && (q == null || ing[i].q === q) && (from === 'free' ? !used.has(i) : true)) return i;
    return -1;
  };
  c.has = (spec) => c.find(spec) >= 0;
  c.i = (spec) => c.find(spec);
  // A: amount the first time, name after that; F: a part of the amount ("1/2")
  c.A = (spec) => { const i = typeof spec === 'number' ? spec : c.find(spec); if (i < 0) return null; const k = used.get(i) || 0; used.set(i, k + 1); return k ? `[${i}n]` : `[${i}]`; };
  c.F = (spec, f) => { const i = typeof spec === 'number' ? spec : c.find(spec); if (i < 0) return null; used.set(i, (used.get(i) || 0) + 1); return `[${i}*${f}]`; };
  c.N = (spec) => { const i = typeof spec === 'number' ? spec : c.find(spec); if (i < 0) return null; used.set(i, (used.get(i) || 0) + 1); return `[${i}n]`; };
  c.oil = () => { c.oilQ.push(1); return '{OIL' + (c.oilQ.length - 1) + '}'; };
  c.used = used;
  c.S = (t, ck) => c.steps.push({ t, ck });
  return c;
}
const L = (...xs) => { xs = xs.flat().filter(Boolean); if (!xs.length) return null; if (xs.length === 1) return xs[0]; return xs.slice(0, -1).join(', ') + (xs.length > 2 ? ', and ' : ' and ') + xs[xs.length - 1]; };
const OILRE = /^(?:olive oil|oil|vegetable oil)$/i;
// oil placeholders → each its own oil entry, or a share of one, or "1 teaspoon of oil" if the recipe lists none
function resolveOil(c) {
  const n = c.oilQ.length; if (!n) return;
  const free = c.ing.map((x, i) => i).filter(i => OILRE.test(c.ing[i].n) && !c.used.has(i) && !/^oil for/i.test(c.ing[i].q));
  const sub = [];
  if (free.length >= n) { for (let k = 0; k < n; k++) sub.push(`[${free[k]}]`); for (let k = n; k < free.length; k++) sub[n - 1] = sub[n - 1]; }
  else if (free.length === 1) { const f = n === 1 ? null : '1/' + n; for (let k = 0; k < n; k++) sub.push(f ? `[${free[0]}*${f}]` : `[${free[0]}]`); }
  else for (let k = 0; k < n; k++) sub.push(k < free.length ? `[${free[k]}]` : '1 teaspoon of oil');
  free.slice(0, n).forEach(i => c.used.set(i, 1));
  c.steps.forEach(s => { s.t = s.t.replace(/\{OIL(\d+)\}/g, (x, k) => sub[+k]); });
}

// ---------- proteins ----------
const PROT = /^(?:chicken breast|boneless skinless chicken thighs|93% lean ground turkey|93% lean ground beef|pork tenderloin|salmon fillets|raw shrimp, peeled|2 blocks|extra-firm tofu|cod fillets|flank steak|chickpeas|tempeh|eggs|dry lentils|black beans)$/i;
function pkind(c) { return c.id.split('-').pop(); }
// cook the protein whole (or in big pieces), ready to slice or flake onto bowls, salads and wraps
function protPan(c, opt = {}) {
  const k = pkind(c), p = c.A(0), o = c.oil();
  switch (k) {
    case 'chicken': c.S(`Season ${p} with salt and pepper. Heat ${o} in a large skillet over medium-high heat and cook the chicken for 6 to 7 minutes per side, until it reaches 165°F (74°C) in the thickest part. Let it rest for 5 minutes, then slice it.`, ['mh', '6-7/side']); break;
    case 'thighs': c.S(`Season ${p} with salt and pepper. Heat ${o} in a large skillet over medium-high heat and cook the thighs for 5 to 6 minutes per side, until they reach 175°F (80°C) inside. Let them rest for 5 minutes, then slice them.`, ['mh', '5-6/side']); break;
    case 'turkey': c.S(`Heat ${o} in a large skillet over medium-high heat. Add ${p} and cook for 7 to 8 minutes, breaking it into small crumbles, until no pink is left (165°F / 74°C). Season with salt and pepper.`, ['mh', '7-8']); break;
    case 'beef': c.S(`Heat ${o} in a large skillet over medium-high heat. Add ${p} and cook for 7 to 8 minutes, breaking it into small crumbles, until no pink is left (160°F / 71°C). Spoon off any fat and season with salt and pepper.`, ['mh', '7-8']); break;
    case 'pork': c.S(`Season ${p} with salt and pepper. Heat ${o} in a large skillet over medium-high heat and cook the pork for 3 to 4 minutes per side, until they reach 145°F (63°C) inside. Let them rest for 3 minutes.`, ['mh', '3-4/side']); break;
    case 'steak': c.S(`Season ${p} well with salt and pepper. Heat ${o} in a large skillet over high heat and sear the steak for 4 to 5 minutes per side, until it reaches 145°F (63°C) inside. Let it rest for 5 minutes, then slice it thinly across the grain.`, ['h', '4-5/side']); break;
    case 'salmon': c.S(`Season ${p} with salt and pepper. Heat ${o} in a large nonstick skillet over medium-high heat. Cook the salmon skin-side down for 4 minutes, flip it and cook for 3 to 4 minutes more, until it flakes easily (145°F / 63°C). Break it into large pieces and leave the skin behind.`, ['mh', '7-8']); break;
    case 'cod': c.S(`Pat ${p} dry and season with salt and pepper. Heat ${o} in a large nonstick skillet over medium-high heat and cook the fish for 3 to 4 minutes per side, until it turns white all the way through and flakes easily (145°F / 63°C). Break it into large pieces.`, ['mh', '3-4/side']); break;
    case 'shrimp': c.S(`Pat ${p} dry and season with salt and pepper. Heat ${o} in a large skillet over medium-high heat and cook the shrimp for 1 to 2 minutes per side, until pink and curled.`, ['mh', '1-2/side']); break;
    case 'tofu': c.S(`Heat ${o} in a large nonstick skillet over medium-high heat. Add ${p} and cook for 8 to 10 minutes, turning the pieces now and then, until golden on all sides. Season with salt.`, ['mh', '8-10']); break;
    case 'tempeh': c.S(`Heat ${o} in a large nonstick skillet over medium heat. Add ${p} and cook for 6 to 8 minutes, turning the pieces now and then, until golden. Season with salt.`, ['m', '6-8']); break;
    case 'chickpea': c.S(`Drain and rinse ${p} and pat them dry. Heat ${o} in a large skillet over medium-high heat and cook the chickpeas for 6 to 8 minutes, shaking the pan now and then, until golden in spots. Season with salt.`, ['mh', '6-8']); break;
    case 'blackbean': c.S(`Drain and rinse ${p}. Warm them in a small pot with ${o} and a pinch of salt over medium heat for 4 to 5 minutes, stirring.`, ['m', '4-5']); break;
    case 'lentil': c.S(`Rinse ${p} and put them in a pot with plenty of water. Bring to a boil over high heat, then simmer over medium-low heat for 20 to 25 minutes, until tender but not mushy. Drain and toss them with ${o} and a pinch of salt.`, ['ml', '20-25']); break;
    case 'egg':
      if (opt.boiled) c.S(`Put ${p} in a pot and cover them with cold water. Bring to a boil over high heat, then turn off the heat, cover, and leave them for 10 minutes. Cool them in cold water, peel, and cut them into quarters.`, ['h', '10']);
      else if (opt.scramble) c.S(`Whisk ${p} with a pinch of salt. Heat ${o} in a large nonstick skillet over medium-low heat, pour in the eggs and stir slowly for 3 to 4 minutes, until softly set.`, ['ml', '3-4']);
      else c.S(`Heat ${o} in a large nonstick skillet over medium heat. Crack in ${p}, a few at a time, and cook for 3 to 4 minutes, until the whites are set and the yolks are as firm as you like. Season with salt and pepper.`, ['m', '3-4']);
      break;
    default: throw new Error('protein? ' + c.id);
  }
}
// bite-size pieces in a hot pan (tacos, pasta, stir-fries); `keep` = leave in the pan
function protBite(c, opt = {}) {
  const k = pkind(c), p = c.A(0), o = opt.oil || c.oil(), aside = opt.aside ? (/^(shrimp|chickpea|thighs|blackbean|lentil|egg)$/.test(k) ? ' Move them to a plate.' : ' Move it to a plate.') : '';
  switch (k) {
    case 'chicken': c.S(`Heat ${o} in a large skillet over medium-high heat. Add ${p}, cut into bite-size pieces, and cook for 5 to 6 minutes, stirring now and then, until no longer pink inside (165°F / 74°C).${aside}`, ['mh', '5-6']); break;
    case 'thighs': c.S(`Heat ${o} in a large skillet over medium-high heat. Add ${p}, cut into bite-size pieces, and cook for 6 to 7 minutes, stirring now and then, until browned and cooked through (175°F / 80°C).${aside}`, ['mh', '6-7']); break;
    case 'turkey': c.S(`Heat ${o} in a large skillet over medium-high heat. Add ${p} and cook for 7 to 8 minutes, breaking it into small crumbles, until no pink is left (165°F / 74°C).${aside}`, ['mh', '7-8']); break;
    case 'beef': c.S(`Heat ${o} in a large skillet over medium-high heat. Add ${p} and cook for 7 to 8 minutes, breaking it into small crumbles, until no pink is left (160°F / 71°C). Spoon off any fat.${aside}`, ['mh', '7-8']); break;
    case 'pork': c.S(`Heat ${o} in a large skillet over medium-high heat. Add ${p}, cut into thin strips, and cook for 4 to 5 minutes, stirring, until no longer pink inside (145°F / 63°C).${aside}`, ['mh', '4-5']); break;
    case 'steak': c.S(`Heat ${o} in a large skillet over high heat. Add ${p}, sliced thinly across the grain, in one layer and sear for 2 to 3 minutes, turning once, until browned.${aside}`, ['h', '2-3']); break;
    case 'salmon': c.S(`Season ${p} with salt and pepper. Heat ${o} in a large nonstick skillet over medium-high heat and cook the salmon skin-side down for 4 minutes, then flip and cook for 3 to 4 minutes more, until it flakes easily (145°F / 63°C). Break it into bite-size pieces and leave the skin behind.${aside}`, ['mh', '7-8']); break;
    case 'cod': c.S(`Pat ${p} dry and season with salt and pepper. Heat ${o} in a large nonstick skillet over medium-high heat and cook the fish for 3 to 4 minutes per side, until it flakes easily (145°F / 63°C). Break it into bite-size pieces.${aside}`, ['mh', '3-4/side']); break;
    case 'shrimp': c.S(`Pat ${p} dry. Heat ${o} in a large skillet over medium-high heat and cook the shrimp for 2 to 3 minutes, turning once, until pink and curled.${aside}`, ['mh', '2-3']); break;
    case 'tofu': c.S(`Heat ${o} in a large nonstick skillet over medium-high heat. Add ${p} and cook for 8 to 10 minutes, turning the pieces now and then, until golden.${aside}`, ['mh', '8-10']); break;
    case 'tempeh': c.S(`Heat ${o} in a large nonstick skillet over medium heat. Add ${p} and cook for 6 to 8 minutes, stirring now and then, until golden.${aside}`, ['m', '6-8']); break;
    case 'chickpea': c.S(`Drain and rinse ${p} and pat them dry. Heat ${o} in a large skillet over medium-high heat and cook the chickpeas for 6 to 8 minutes, shaking the pan now and then, until golden in spots.${aside}`, ['mh', '6-8']); break;
    case 'blackbean': c.S(`Drain and rinse ${p}. Heat ${o} in a skillet over medium heat, add the beans and cook for 4 to 5 minutes, lightly mashing about a quarter of them with a fork.${aside}`, ['m', '4-5']); break;
    case 'lentil': c.S(`Rinse ${p} and simmer them in a pot of water over medium-low heat for 20 to 25 minutes, until tender but not mushy. Drain well. Heat ${o} in a skillet over medium heat and cook the lentils for 2 minutes, stirring.${aside}`, ['ml', '20-25']); break;
    case 'egg': c.S(`Whisk ${p} with a pinch of salt. Heat ${o} in a large nonstick skillet over medium-low heat, pour in the eggs and stir slowly for 3 to 4 minutes, until softly set.${aside}`, ['ml', '3-4']); break;
    default: throw new Error('protein? ' + c.id);
  }
}

// ---------- bases ----------
const PASTA = /^whole-wheat (penne|spaghetti|rotini|linguine|rigatoni|orzo|fusilli|farfalle)$/i;
const PMIN = { spaghetti: '10 to 12', linguine: '10 to 12', penne: '11 to 13', rigatoni: '12 to 14', rotini: '10 to 12', fusilli: '10 to 12', farfalle: '11 to 13', orzo: '8 to 10' };
const PCK = { spaghetti: '10-12', linguine: '10-12', penne: '11-13', rigatoni: '12-14', rotini: '10-12', fusilli: '10-12', farfalle: '11-13', orzo: '8-10' };
function pastaStep(c) {
  const i = c.find(PASTA), shape = c.ing[i].n.match(PASTA)[1].toLowerCase();
  c.S(`Bring a large pot of salted water to a boil over high heat. Cook ${c.A(i)} for ${PMIN[shape]} minutes, until just tender. Scoop out 1/2 cup (120 ml) of the pasta water, then drain.`, ['h', PCK[shape]]);
  return i;
}
// the grain or base under a bowl; returns its index
function baseStep(c) {
  let i;
  if ((i = c.find('brown rice')) >= 0) c.S(`Rinse ${c.A(i)}. Put it in a pot with twice as much water and a pinch of salt and bring to a boil over high heat. Cover and simmer over low heat for 40 to 45 minutes, then let it stand, covered, for 5 minutes.`, ['l', '40-45']);
  else if ((i = c.find(/^(?:jasmine|white) rice$/)) >= 0) c.S(`Rinse ${c.A(i)} until the water runs clear. Put it in a pot with one and a half times as much water and a pinch of salt and bring to a boil over high heat. Cover and simmer over low heat for 15 minutes, then let it stand, covered, for 10 minutes.`, ['l', '15']);
  else if ((i = c.find('quinoa')) >= 0) c.S(`Rinse ${c.A(i)} in a fine strainer. Put it in a pot with twice as much water and a pinch of salt and bring to a boil over high heat. Cover and simmer over low heat for 15 minutes, then let it stand for 5 minutes and fluff it with a fork.`, ['l', '15']);
  else if ((i = c.find('farro')) >= 0) c.S(`Cook ${c.A(i)} in a large pot of boiling salted water over medium-high heat for 25 to 30 minutes, until chewy-tender, then drain.`, ['mh', '25-30']);
  else if ((i = c.find('riced cauliflower')) >= 0) c.S(`Heat a large skillet over medium-high heat. Add ${c.A(i)} and cook for 5 to 6 minutes, stirring, until tender and the extra water has cooked off. Season with salt.`, ['mh', '5-6']);
  else if ((i = c.find('rice noodles')) >= 0) c.S(`Cook ${c.A(i)} in a pot of boiling water over high heat for 4 to 6 minutes (or as the package says), until tender. Drain and rinse with cold water.`, ['h', '4-6']);
  else if ((i = c.find(/sweet potatoes$/)) >= 0) c.S(`Heat the oven to 425°F (220°C). Toss ${c.A(i)}, cut into 1-inch (2.5 cm) cubes, with ${c.oil()}, salt and pepper on a sheet pan. Roast for 25 to 30 minutes, turning once, until tender and browned at the edges.`, ['oven', '25-30', 425]);
  else if ((i = c.find('mixed greens')) >= 0) { c.base = i; return i; }
  else throw new Error('base? ' + c.id);
  c.base = i; return i;
}

module.exports = { mk, L, resolveOil, protPan, protBite, baseStep, pastaStep, PASTA, ROWS, F2, src, A, B, pkind, OILRE };
if (require.main === module) require('./stepgen-run.js');
