/* Littlespring · US grocery products from the USDA (FoodData Central, Branded Foods, public domain).
   About 366,000 products live on the app's own website in small files (data/usda/, built by tools/food/usda_branded_*.py).
   Searching loads only the word files for your words and the few row files of the best matches, so nothing goes to
   anyone else, and pieces you've already looked at work offline. Barcode scans use it when Open Food Facts has nothing. */
const USDA_DIR='data/usda/',USDA_STOP=new Set(['and','with','the','of','in','a','an','or','for','to','on','by','w']);
let usdaMetaP=null,usdaRes=null,usdaQ='',usdaTm=null,usdaSeq=0;const usdaFiles=new Map();
const usdaFold=s=>String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
function usdaGet(f){if(!usdaFiles.has(f))usdaFiles.set(f,fetch(USDA_DIR+f).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).catch(e=>{usdaFiles.delete(f);throw e}));return usdaFiles.get(f)}
function usdaMeta(){if(!usdaMetaP)usdaMetaP=usdaGet('meta.json').catch(e=>{usdaMetaP=null;throw e});return usdaMetaP}
const usdaWords=q=>[...new Set(usdaFold(q).split(/[^a-z0-9]+/).filter(w=>w&&!USDA_STOP.has(w)&&(w.length>1||/^\d+$/.test(w))))];
function usdaDec(s){const o=[];let p=-1;for(const x of s.split(',')){p+=parseInt(x,36)+1;o.push(p)}return o}
// every row whose name has a word starting with w (exact: the word itself)
async function usdaWord(M,w){const keys=M.keys.filter(k=>{const b=k.replace(/_$/,'');return k.endsWith('_')?b.startsWith(w):w.startsWith(b)||b.startsWith(w)});
 if(!keys.length||keys.length>8)return null;const all=new Set(),exact=new Set();
 for(const J of await Promise.all(keys.map(k=>usdaGet('i/'+k+'.json'))))for(const t in J)if(t.startsWith(w)){const ids=usdaDec(J[t]);ids.forEach(i=>all.add(i));if(t===w)ids.forEach(i=>exact.add(i))}
 return{all,exact}}
async function usdaRow(M,i){const R=await usdaGet('r/'+Math.floor(i/M.per)+'.json');const r=R[i%M.per];return r?[r[0],r[1],r[2],r[3],r[4],r[5],r[6]||[],r[7]]:null}
// best matches: every word found; whole words before word starts; shorter names first (rows are stored shortest first)
async function usdaSearch(q,n){const M=await usdaMeta(),W=usdaWords(q).filter(w=>w.length>=2||/^\d+$/.test(w));if(!W.length||!W.some(w=>w.length>=3))return[];
 const L=(await Promise.all(W.map(w=>usdaWord(M,w)))).filter(Boolean);if(!L.length)return[];L.sort((a,b)=>a.all.size-b.all.size);
 const C=[];for(const i of L[0].all)if(L.every(x=>x.all.has(i)))C.push([i,L.reduce((s,x)=>s+(x.exact.has(i)?1:0),0)]);
 C.sort((a,b)=>b[1]-a[1]||a[0]-b[0]);return(await Promise.all(C.slice(0,n||8).map(([i])=>usdaRow(M,i)))).filter(Boolean)}
// put found products in the food list (once) and remember where, like the online search does
function usdaAdd(rows){return rows.map(f=>{const k=f[0].toLowerCase();let i=FOODS.findIndex(y=>y[0].toLowerCase()===k);if(i<0){FOODS.push(f);i=FOODS.length-1}return i})}
function usdaRun(q){clearTimeout(usdaTm);q=String(q||'').trim();if(q===usdaQ&&usdaRes)return;usdaRes=null;usdaQ=q;if(usdaWords(q).every(w=>w.length<3))return;
 const my=++usdaSeq;usdaTm=setTimeout(async()=>{let rows=[];try{rows=await usdaSearch(q,8)}catch(e){}if(my!==usdaSeq)return;usdaRes=usdaAdd(rows);
  const i=$('#fdq'),r=$('#fdres');if(i&&r&&i.value.trim()===q&&usdaRes.length)r.innerHTML=foodResults(i.value)},250)}
function usdaHTML(){if(!usdaRes||!usdaRes.length)return'';return`<div class="lab" style="margin:10px 0 0">US grocery products (USDA) · check the label if it looks off</div>`+usdaRes.map(i=>{const f=FOODS[i];return`<div style="border-top:1px solid var(--line);padding:8px 0"><div class="row" style="justify-content:space-between;flex-wrap:nowrap">${typeof fpThumb==='function'?fpThumb(f[0]):''}<span style="flex:1">${esc(f[0])}<br><span class="lab">${esc(typeof fU==='function'?fU(f[1]):f[1])}${f[5]&&!/^[\d.]+\s*g$/.test(f[1])?' ('+Math.round(f[5])+' g)':''} · ${esc(f[2])} kcal · ${esc(f[3])} g protein</span></span>${fdSel===i?'':`<button data-act="fdsel" data-i="${i}">Add</button>`}</div>${fdSel===i?fdEditor(f,i):''}</div>`}).join('')}
// a barcode in the USDA list: the scan screen's item ({name, per, k, p, ss, nm, n100}), or null
async function usdaBarcode(code){code=String(code||'').replace(/\D/g,'').replace(/^0+/,'');if(code.length<6)return null;
 const M=await usdaMeta(),B=await usdaGet('b/'+code.slice(-3).padStart(3,'0')+'.json'),i=B[code];if(i==null)return null;const f=await usdaRow(M,i);if(!f)return null;
 const g=f[5]||100,nut=(f[7]||[]).slice(0,5).map(v=>v==null?null:v*100/g);
 return{name:f[0],per:'serving',k:f[2],p:f[3],ss:f[1]+(/^[\d.]+\s*g$/.test(f[1])?'':' ('+Math.round(g)+' g)'),nm:g/100,n100:nut.concat([caffRule(f[0],100)]),src:'usda'}}
