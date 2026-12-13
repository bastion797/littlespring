/* Littlespring · Filling per calorie (12.74). Calories per gram ("energy density") as a plain number, with no colors and no
   good or bad labels: a food's details show it with an everyday comparison, and the nutrient finder on the Food log gets
   "Filling per calorie": foods you already eat that give the most food for their calories. */
let fdMap=null;
function fdFood(e){if(!e||!e.fk||typeof FOODS==='undefined')return null;if(!fdMap||fdMap.size<FOODS.length){fdMap=new Map();FOODS.forEach(f=>fdMap.set(f[0],f))}return fdMap.get(e.fk)||null}
function kcalPerG(f){try{const x=unitsFor(f).U.find(y=>y.u==='g');const v=x?f[2]*x.pm:null;return v!=null&&isFinite(v)&&v>=0&&v<10?v:null}catch(e){return null}}
const FILLAKE=[[.6,'about the same as fruit, vegetables and broth soups'],[1.5,'about the same as yogurt, rice, beans and fish'],[4,'about the same as bread, cheese and meat'],[10,'about the same as nuts, oils and chocolate']];
function fillLike(v){return(FILLAKE.find(([m])=>v<m)||FILLAKE[3])[1]}
function fillRowHTML(e){const f=fdFood(e),v=f&&kcalPerG(f);if(v==null)return'';
 return`<div class="fillrow" style="margin-top:8px"><span class="lab">Calories per gram</span> <b>${v.toFixed(1)}</b> <span class="lab">· ${fillLike(v)}</span>
  <p class="lab" style="margin:2px 0 0">Foods with fewer calories per gram fill your stomach for fewer calories. It says nothing about which food is better.</p></div>`}
{const _fe=feHTML;feHTML=function(e){const h=_fe.apply(this,arguments);try{const r=fillRowHTML(e);if(r&&h.includes('<div id="fec">'))return h.replace('<div id="fec">',r+'<div id="fec">')}catch(x){}return h}}
/* "Filling per calorie" in the nutrient finder: your foods with the fewest calories per gram (that you've eaten in the last 4 months) */
function fillFinder(){const since=addD(today(),-120),by={};st.food.filter(f=>f.d>=since&&f.fk).forEach(f=>{const F=fdFood(f),v=F&&kcalPerG(F);if(v==null||v<.05)return;const n=String(f.nm||f.fk).trim();by[n]={n,v}});
 return Object.values(by).sort((a,b)=>a.v-b.v).slice(0,6)}
{const _nf=nutFinderHTML;nutFinderHTML=function(){if(nfK!=='den'){const h=_nf.apply(this,arguments);return h.replace(/(<button class="chip" data-act="nfk" data-k="p"[^>]*>[^<]*<\/button>)/,`$1<button class="chip" data-act="nfk" data-k="den" aria-pressed="false">Filling per calorie</button>`)}
 const k0=nfK;nfK=null;let h=_nf.apply(this,arguments);nfK=k0;h=h.replace(/(<button class="chip" data-act="nfk" data-k="p"[^>]*>[^<]*<\/button>)/,`$1<button class="chip" data-act="nfk" data-k="den" aria-pressed="true">Filling per calorie</button>`);
 const L=fillFinder();const body=`<div style="margin-top:6px">${L.length?`<div class="lab">Foods you already eat, fewest calories per gram first</div>${L.map(x=>`<div class="row" style="justify-content:space-between;gap:8px;padding:2px 0"><span>${esc(x.n)}</span><b style="white-space:nowrap">${x.v.toFixed(1)} kcal/g</b></div>`).join('')}
  <p class="lab" style="margin:6px 0 0">Adding one of these to a meal makes it bigger without adding many calories.</p>`:'<p class="lab" style="margin:4px 0">Log a few foods from the food list to see this.</p>'}</div>`;
 return h.replace(/<\/div>\s*$/,body+'</div>')}}
