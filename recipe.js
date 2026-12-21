/* Littlespring · the page a shared recipe link opens (recipe.html#r=…), 15.5.
   The recipe travels inside the link after the #, which browsers never send to any server.
   This page only reads it and shows it: no requests, no cookies, no tracking.
   Labels follow the language the recipe was shared in (o.l). Translations are AI-made like the app's. */
(function(){
const L={
 en:{prep:'Get it ready',safe:'Safe inside temperature',t:'A recipe from Littlespring',serv:['Makes {n} serving','Makes {n} servings'],prot:'g protein',per:'per serving',ing:'Ingredients',how:'How to make it',veg:'Vegetarian',vegan:'Vegan',
  est:'Nutrition is an estimate. Brands and portions vary.',save:'Save to my Littlespring',print:'Print',copy:'Copy link',copied:'Link copied',
  android:'Using the Littlespring Android app? Tap Copy link, then in the app open Eat › Recipes › + New and paste it.',
  about:'Someone shared this recipe with you from Littlespring, a free app for workouts, food, sleep, mood and habits. No account and no ads.',get:'Get Littlespring',
  bad:'This link is missing its recipe. Ask the person who sent it to share it again.',old:'This browser is too old to open the recipe. Try another browser.',what:'What is Littlespring?',priv:'Privacy'},
 es:{prep:'Prepara los ingredientes',safe:'Temperatura interna segura',t:'Una receta de Littlespring',serv:['Rinde {n} porción','Rinde {n} porciones'],prot:'g de proteína',per:'por porción',ing:'Ingredientes',how:'Preparación',veg:'Vegetariano',vegan:'Vegano',
  est:'La nutrición es una estimación. Las marcas y porciones varían.',save:'Guardar en mi Littlespring',print:'Imprimir',copy:'Copiar enlace',copied:'Enlace copiado',
  android:'¿Usas la app de Littlespring en Android? Toca Copiar enlace y luego, en la app, abre Comer › Recetas › + Nuevo y pégalo.',
  about:'Alguien compartió esta receta contigo desde Littlespring, una app gratuita para ejercicio, comida, sueño, ánimo y hábitos. Sin cuenta y sin anuncios.',get:'Conseguir Littlespring',
  bad:'A este enlace le falta la receta. Pídele a quien te lo envió que lo comparta de nuevo.',old:'Este navegador es demasiado antiguo para abrir la receta. Prueba con otro navegador.',what:'¿Qué es Littlespring?',priv:'Privacidad'},
 pt:{prep:'Prepare os ingredientes',safe:'Temperatura interna segura',t:'Uma receita do Littlespring',serv:['Rende {n} porção','Rende {n} porções'],prot:'g de proteína',per:'por porção',ing:'Ingredientes',how:'Modo de preparo',veg:'Vegetariano',vegan:'Vegano',
  est:'A nutrição é uma estimativa. Marcas e porções variam.',save:'Salvar no meu Littlespring',print:'Imprimir',copy:'Copiar link',copied:'Link copiado',
  android:'Usa o app Littlespring no Android? Toque em Copiar link e, no app, abra Comer › Receitas › + Novo e cole.',
  about:'Alguém compartilhou esta receita com você pelo Littlespring, um app gratuito para treinos, comida, sono, humor e hábitos. Sem conta e sem anúncios.',get:'Baixar o Littlespring',
  bad:'Este link está sem a receita. Peça para quem enviou compartilhar de novo.',old:'Este navegador é antigo demais para abrir a receita. Tente outro navegador.',what:'O que é o Littlespring?',priv:'Privacidade'},
 fr:{prep:'Préparer les ingrédients',safe:'Température à cœur sûre',t:'Une recette de Littlespring',serv:['Pour {n} portion','Pour {n} portions'],prot:'g de protéines',per:'par portion',ing:'Ingrédients',how:'Préparation',veg:'Végétarien',vegan:'Végan',
  est:'Les valeurs nutritionnelles sont estimées. Les marques et les portions varient.',save:'Enregistrer dans mon Littlespring',print:'Imprimer',copy:'Copier le lien',copied:'Lien copié',
  android:'Tu utilises l’app Littlespring sur Android ? Touche Copier le lien, puis dans l’app ouvre Manger › Recettes › + Nouveau et colle-le.',
  about:'Quelqu’un t’a partagé cette recette depuis Littlespring, une app gratuite pour le sport, l’alimentation, le sommeil, l’humeur et les habitudes. Sans compte et sans pub.',get:'Obtenir Littlespring',
  bad:'Il manque la recette dans ce lien. Demande à la personne qui l’a envoyé de le partager à nouveau.',old:'Ce navigateur est trop ancien pour ouvrir la recette. Essaie un autre navigateur.',what:'Qu’est-ce que Littlespring ?',priv:'Confidentialité'},
 de:{prep:'Zutaten vorbereiten',safe:'Sichere Kerntemperatur',t:'Ein Rezept aus Littlespring',serv:['Ergibt {n} Portion','Ergibt {n} Portionen'],prot:'g Protein',per:'pro Portion',ing:'Zutaten',how:'Zubereitung',veg:'Vegetarisch',vegan:'Vegan',
  est:'Nährwerte sind eine Schätzung. Marken und Portionen variieren.',save:'In meinem Littlespring speichern',print:'Drucken',copy:'Link kopieren',copied:'Link kopiert',
  android:'Du nutzt die Littlespring-App auf Android? Tippe auf Link kopieren, öffne dann in der App Essen › Rezepte › + Neu und füge ihn ein.',
  about:'Jemand hat dir dieses Rezept aus Littlespring geschickt, einer kostenlosen App für Training, Essen, Schlaf, Stimmung und Gewohnheiten. Ohne Konto und ohne Werbung.',get:'Littlespring holen',
  bad:'In diesem Link fehlt das Rezept. Bitte die Person, die ihn geschickt hat, ihn noch einmal zu teilen.',old:'Dieser Browser ist zu alt, um das Rezept zu öffnen. Versuch einen anderen Browser.',what:'Was ist Littlespring?',priv:'Datenschutz'},
 zh:{prep:'备料',safe:'安全中心温度',t:'来自 Littlespring 的食谱',serv:['可做 {n} 份','可做 {n} 份'],prot:'g 蛋白质',per:'每份',ing:'食材',how:'做法',veg:'素食',vegan:'纯素',
  est:'营养数据为估算值。品牌和份量各不相同。',save:'保存到我的 Littlespring',print:'打印',copy:'复制链接',copied:'链接已复制',
  android:'在用 Littlespring 安卓应用？点“复制链接”，然后在应用里打开 饮食 › 食谱 › + 新建，粘贴即可。',
  about:'有人通过 Littlespring 和你分享了这个食谱。Littlespring 是一款免费应用，可记录运动、饮食、睡眠、心情和习惯。无需账号，没有广告。',get:'获取 Littlespring',
  bad:'这个链接里没有食谱。请让发送的人重新分享一次。',old:'这个浏览器太旧，打不开食谱。请换一个浏览器试试。',what:'Littlespring 是什么？',priv:'隐私'},
 ja:{prep:'下ごしらえ',safe:'安全な中心温度',t:'Littlespring のレシピ',serv:['{n}人分','{n}人分'],prot:'g たんぱく質',per:'1人分あたり',ing:'材料',how:'作り方',veg:'ベジタリアン',vegan:'ヴィーガン',
  est:'栄養は推定値です。ブランドや量によって異なります。',save:'自分の Littlespring に保存',print:'印刷',copy:'リンクをコピー',copied:'リンクをコピーしました',
  android:'Android の Littlespring アプリをお使いですか？「リンクをコピー」をタップし、アプリで 食事 › レシピ › + 新規 を開いて貼り付けてください。',
  about:'Littlespring からこのレシピが共有されました。Littlespring は運動、食事、睡眠、気分、習慣のための無料アプリです。アカウント不要、広告なし。',get:'Littlespring を入手',
  bad:'このリンクにはレシピが入っていません。送ってくれた人にもう一度共有してもらってください。',old:'このブラウザは古いため、レシピを開けません。別のブラウザでお試しください。',what:'Littlespring とは？',priv:'プライバシー'}};
const $=s=>document.querySelector(s),esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const navL=(navigator.language||'en').slice(0,2).toLowerCase();let T=L[navL]||L.en;
function lang(c){T=L[c]||T;document.documentElement.lang=c in L?c:'en';document.title=T.t;
 $('#ft').innerHTML=`<a href="${c==='es'?'download-es.html':'download.html'}">${esc(T.what)}</a> · <a href="${c&&c!=='en'&&L[c]?'privacy-'+c+'.html':'privacy.html'}">${esc(T.priv)}</a>`}
async function unpack(s){const p=s[0],B=atob(s.slice(1).replace(/-/g,'+').replace(/_/g,'/')),b=new Uint8Array(B.length);for(let i=0;i<B.length;i++)b[i]=B.charCodeAt(i);
 let out=b;if(p==='z'){if(typeof DecompressionStream!=='function')throw new Error('old');out=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())}else if(p!=='u')throw new Error('bad');
 const o=JSON.parse(new TextDecoder().decode(out));if(!o||typeof o!=='object'||!o.n)throw new Error('bad');return o}
function fail(k){lang(navL);$('#rx').innerHTML=`<h1>${esc(T.t)}</h1><p>${esc(T[k])}</p><p><a class="btn" href="${navL==='es'?'download-es.html':'download.html'}">${esc(T.get)}</a></p>`}
async function show(){const m=/^#r=([A-Za-z0-9_-]+)/.exec(location.hash);if(!m)return fail('bad');let o;
 try{o=await unpack(m[1])}catch(e){return fail(e&&e.message==='old'?'old':'bad')}
 const c=L[o.l]?o.l:navL;lang(c);const n=Math.max(1,Math.round(+o.s||1)),A=x=>Array.isArray(x)?x.map(String).filter(Boolean):[];
 const facts=[o.t?(+o.t|0)+' min':'',o.k?(+o.k|0)+' kcal':'',o.p?(+o.p|0)+' '+T.prot:''].filter(Boolean).join(' · ');
 const tags=A(o.g).map(g=>g==='vegan'?T.vegan:g==='vegetarian'?T.veg:'').filter(Boolean);
 document.title=o.n+' · Littlespring';
 const pk=o.id&&window.RX_PICS&&window.RX_PICS[o.id];
 $('#rx').innerHTML=`${pk?`<img class="rxpic" src="img/rx/${esc(pk)}.webp" alt="" width="320" height="320">`:''}<h1>${esc(o.n)}</h1><p class="facts">${esc(facts)}${facts?' '+esc(T.per)+' · ':''}${esc(T.serv[n===1?0:1].replace('{n}',n))}</p>
 ${tags.length?`<div>${tags.map(x=>`<span class="pill">${esc(x)}</span>`).join('')}</div>`:''}
 <div class="acts"><a class="btn" id="save" href="./#rx=${m[1]}">${esc(T.save)}</a><button class="btn btn2" id="copy">${esc(T.copy)}</button><button class="btn btn2" id="print">${esc(T.print)}</button></div>
 <section><h2>${esc(T.ing)}</h2><ul>${A(o.i).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></section>
 ${A(o.pp).length?`<section><h2>${esc(T.prep)}</h2><ul class="prep">${A(o.pp).map(x=>{const i=x.indexOf(': ');return i>0?`<li><b>${esc(x.slice(0,i))}</b> ${esc(x.slice(i+2))}</li>`:`<li>${esc(x)}</li>`}).join('')}</ul></section>`:''}
 ${A(o.x).length?`<section><h2>${esc(T.how)}</h2><ol>${A(o.x).map(x=>`<li>${esc(x)}</li>`).join('')}</ol></section>`:''}
 ${A(o.sf).length?`<section><h2>${esc(T.safe)}</h2><ul>${A(o.sf).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></section>`:''}
 <p class="small">${esc(T.est)}</p><p class="small" id="andr">${esc(T.android)}</p>
 <div class="sprig"><img src="img/art/sprig-wave.webp" alt="" width="72" height="110"><p class="small">${esc(T.about)} <a href="${c==='es'?'download-es.html':'download.html'}">${esc(T.get)}</a></p></div>`;
 $('#print').onclick=()=>print();
 $('#copy').onclick=async()=>{let ok=false;try{await navigator.clipboard.writeText(location.href);ok=true}catch(e){}$('#copy').textContent=ok?T.copied:location.href}}
addEventListener('hashchange',show);show();
})();
