/* Littlespring · Online packaged-food search (Open Food Facts, free and open data) plus common-name aliases.
   Only runs when the user taps the button; only the search words are sent. Foods you log are saved on the phone. */
const ALIASQ=[['spring mix','mixed greens'],['mesclun','mixed greens'],['salad mix','mixed greens'],['baby greens','mixed greens'],['field greens','mixed greens'],['garbanzo','chickpeas'],['scallion','green onions'],['aubergine','eggplant'],['courgette','zucchini'],['capsicum','bell pepper'],['prawn','shrimp'],['mozzarella pearls','mozzarella'],['mozz','mozzarella'],['evoo','olive oil'],['pb','peanut butter'],['oj','orange juice'],['greek yoghurt','greek yogurt'],['yoghurt','yogurt'],['ground chicken','chicken, ground'],['chicken thighs','chicken thigh'],['chicken thigh','chicken, thigh']];
const aliasQ=q=>{q=String(q).toLowerCase();for(const[a,b]of ALIASQ)if(q.includes(a))return q.replace(a,b);return null};
let offBusy=false,offLast=0,offRes=null;
/* stores you can narrow the online search to (Open Food Facts store tags; in English, US products only when a store is picked) */
const OFFSTORES=[['walmart','Walmart'],['costco','Costco'],['trader-joe-s','Trader Joe’s'],['whole-foods','Whole Foods'],['target','Target'],['kroger','Kroger'],['aldi','Aldi'],['lidl','Lidl'],['wegmans','Wegmans'],['shoprite','ShopRite'],['stop-shop','Stop & Shop'],['safeway','Safeway'],['meijer','Meijer'],['h-e-b','H-E-B'],['publix','Publix'],['sam-s-club','Sam’s Club'],['amazon','Amazon'],['7-eleven','7-Eleven']];
const offStore=()=>{const v=(st.settings||{}).offStore||'';return OFFSTORES.some(x=>x[0]===v)?v:''};
const offStoreName=v=>(OFFSTORES.find(x=>x[0]===v)||[,''])[1];
function offStoreHTML(){const v=offStore();return`<label class="lab" for="offstore" style="display:block;margin:10px 0 4px">Store</label><select id="offstore" style="width:100%"><option value="">Any store</option>${OFFSTORES.map(([k,n])=>`<option value="${k}"${k===v?' selected':''}>${esc(n)}</option>`).join('')}</select>`}
/* the app's language for Open Food Facts: search and names in that language first, English as a fallback */
const offLang=()=>{const l=typeof appLang==='function'?appLang():'en';return /^[a-z]{2}$/.test(l)?l:'en'};
function offFood(p){const N=p.nutriments||{},L=offLang();if(L!=='en'&&p['product_name_'+L])p={...p,product_name:p['product_name_'+L]};let k100=+N['energy-kcal_100g'];if(!(k100>=0)&&+N.energy_100g>0)k100=+N.energy_100g/4.184;if(!(k100>=0))return null;
 const pr100=+N.proteins_100g||0,name=cleanName(String([p.brands&&String(p.brands).split(',')[0].trim(),p.product_name].filter(Boolean).join(' ')).replace(/\s+/g,' ').trim().slice(0,90));if(!name)return null;
 const sq=+p.serving_quantity,ss=String(p.serving_size||'').replace(/\s+/g,' ').trim().slice(0,40);
 const g=sq>0&&sq<2000?sq:100,por=sq>0&&ss?ss.replace(/\s*\(.*\)\s*$/,'')||ss:'100 g';
 const nv=x=>N[x]!=null&&isFinite(+N[x])?+N[x]*g/100:null,cb=nv('carbohydrates_100g'),fb=nv('fiber_100g'),na=nv('sodium_100g');
 const nut=[cb!=null?Math.round(Math.max(0,cb-(fb||0))*10)/10:null,nv('sugars_100g'),nv('fat_100g'),fb,na!=null?Math.round(na*1000):null,caffRule(name+' '+(p.product_name||''),g)].map(v=>v==null?null:Math.round(v*10)/10);
 return[name,/^\d/.test(por)?por:'1 serving',Math.round(k100*g/100),Math.round(pr100*g/10)/10,'Pantry',g,0,nut]}
async function offSearch(q){q=String(q||'').trim();if(q.length<2||offBusy)return;const now=Date.now();if(now-offLast<6500){toast('One moment, then try again');return}offLast=now;offBusy=true;
 const r=$('#fdres');if(r)r.innerHTML='<p class="lab" style="margin:8px 0">Searching packaged foods online…</p>';
 const L=offLang(),F='code,product_name,brands,nutriments,serving_size,serving_quantity'+(L!=='en'?',product_name_'+L:''),S=offStore();let hits=[],busy=false;
 const legacy=async n=>{try{const x=await fetch('https://world.openfoodfacts.org/cgi/search.pl?search_simple=1&action=process&json=1&page_size='+n+'&search_terms='+encodeURIComponent(q)+'&lc='+L+(S?'&tagtype_0=stores&tag_contains_0=contains&tag_0='+S+(L==='en'?'&tagtype_1=countries&tag_contains_1=contains&tag_1=united-states':''):'')+'&fields='+F);if(x.ok){const j=await x.json();hits=j.products||[]}else if(x.status===503||x.status===429)busy=true}catch(e){}};
 if(S)await legacy(20);
 else{try{const x=await fetch('https://search.openfoodfacts.org/search?q='+encodeURIComponent(q)+'&page_size=12&langs='+(L==='en'?'en':L+',en')+'&boost_phrase=true&fields='+F);if(x.ok){const j=await x.json();hits=j.hits||j.products||[]}else if(x.status===503||x.status===429)busy=true}catch(e){}
  if(!hits.length)await legacy(12)}
 offRes=null;if(!hits.length&&busy&&navigator.onLine)toast('The food database is busy. Try again in a minute.')
 offBusy=false;const seen=new Set();offRes=[];
 hits.map(offFood).filter(Boolean).forEach(f=>{const k=f[0].toLowerCase();if(seen.has(k))return;seen.add(k);let i=FOODS.findIndex(y=>y[0].toLowerCase()===k);if(i<0){FOODS.push(f);i=FOODS.length-1}offRes.push(i)});
 if(!navigator.onLine&&!offRes.length){toast('You’re offline. Try again with a connection.')}
 else if(S&&!offRes.length&&!busy)toast(`Nothing found at ${offStoreName(S)}. Try Any store.`)
 const q2=($('#fdq')||{}).value||'';if(r)r.innerHTML=foodResults(q2)}
function offHTML(){if(!offRes||!offRes.length)return'';const S=offStore();return`<div class="lab" style="margin:10px 0 0">${S?esc(`From Open Food Facts at ${offStoreName(S)}`):'From Open Food Facts'} · check the label if it looks off</div>`+offRes.map(i=>{const f=FOODS[i];return`<div style="border-top:1px solid var(--line);padding:8px 0"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><span>${esc(f[0])}<br><span class="lab">${esc(f[1])}${f[5]&&!/^[\d.]+\s*g$/.test(f[1])?' ('+Math.round(f[5])+' g)':''} · ${esc(f[2])} kcal · ${esc(f[3])} g protein</span></span>${fdSel===i?'':`<button data-act="fdsel" data-i="${i}">Add</button>`}</div>${fdSel===i?fdEditor(f,i):''}</div>`}).join('')}
/* remember packaged foods you log so they show up offline next time */
function rememberFood(f){if(!f||FOODS.indexOf(f)<NFOOD0)return;if(!(window.THRIVE_FOODS2||[]).includes(f)&&!(window.THRIVE_FOODS3||[]).includes(f)){st.myFoods=st.myFoods||[];if(!st.myFoods.some(x=>x[0]===f[0])){st.myFoods.push(f.slice(0,8));if(st.myFoods.length>300)st.myFoods.shift()}}}
function loadMyFoods(){(st.myFoods||[]).forEach(f=>{if(!FOODS.some(y=>y[0]===f[0]))FOODS.push(f)})}
V0.addEventListener('change',ev=>{if(ev.target.id!=='offstore')return;st.settings=st.settings||{};st.settings.offStore=ev.target.value;save();offRes=null;const r=$('#fdres');if(r){r.innerHTML=foodResults(($('#fdq')||{}).value);const o=$('#offstore');if(o)o.focus()}});
V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act=offsearch]');if(!b)return;offSearch(($('#fdq')||{}).value)});
