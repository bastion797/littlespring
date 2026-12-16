/* Littlespring · food names in the app's language: what you see, what you search and what you say.
   i18n/<lang>-food.json has whole names (common foods, recipes, ingredients) and the comma pieces of the
   big USDA lists ("Chicken breast, roasted" → "Pechuga de pollo, asado"). Food is still saved under its
   English name, so your log, backups and sync work the same in any language. */
const FOOD_LANGS=['es'];
let FOODL=null,FLPREP=null;const FLC=new Map();
const fold=s=>String(s).toLowerCase().replace(/ß/g,'ss').replace(/œ/g,'oe').replace(/æ/g,'ae').normalize('NFD').replace(/[̀-ͯ]/g,'').normalize('NFC');
// a food's name in the app's language (or the English name if there's none)
function foodName(n){if(!FOODL||!n)return n;let r=FLC.get(n);if(r!=null)return r;r=FOODL.full[n];
 if(r==null){const P=String(n).split(','),T=P.map(p=>FOODL.seg[p.trim().toLowerCase()]);
  if(T.some(x=>x!=null)){const S=P.map((p,i)=>T[i]!=null?T[i]:p.trim());if(FOODL.agree)FOODL.agree(S);r=S.join(', ');r=r.charAt(0).toUpperCase()+r.slice(1)}else r=n}
 FLC.set(n,r);return r}
// the translated name, lower case without accents, for matching ('' when it's the same as English)
function foodAlt(n){if(!FOODL)return '';const r=foodName(n);return r===n?'':fold(r)}
// names shown with an amount, like "2 × Banana (1 medium)"
function fN(s){if(!FOODL||!s)return s;const r=foodName(s);if(r!==s)return r;
 const m=String(s).match(/^((?:\d+(?:[.,]\d+)?|\d+\/\d+|[¼½¾⅓⅔])\s*×\s*)?(.+?)(?:\s*\(([^()]*)\))?$/);
 if(m){const c=foodName(m[2]);if(c!==m[2])return(m[1]||'')+c+(m[3]?' ('+t(m[3])+')':'')}return s}

/* amounts and units in the app's language ("1 cup", "large (61 g)", "medium bowl"). Display only: amounts are saved in English. */
const FLU={es:{w:{cup:'taza',cups:'tazas',large:'grande',small:'pequeño',medium:'mediano',slice:'rebanada',slices:'rebanadas',piece:'pieza',pieces:'piezas',regular:'normal',size:'tamaño',or:'o',serving:'porción',servings:'porciones',
  inch:'pulgada',inches:'pulgadas',cooked:'cocido',miniature:'miniatura',sandwich:'sándwich',can:'lata',cans:'latas',package:'paquete',yields:'rinde',single:'individual',container:'envase',fillet:'filete',bag:'bolsa',
  tablespoon:'cucharada',tablespoons:'cucharadas',tbsp:'cda',tsp:'cdta',teaspoon:'cucharadita',teaspoons:'cucharaditas',diced:'en cubos',thin:'delgado',nfs:'sin especificar',drink:'bebida',bite:'bocado',bites:'bocados',bottle:'botella',bottles:'botellas',
  whole:'entero',of:'de',egg:'huevo',eggs:'huevos',thick:'grueso',per:'por',with:'con',bar:'barra',roll:'rollo',packet:'sobre',packets:'sobres',stick:'barra',chopped:'picado',drumstick:'pierna',breast:'pechuga',thigh:'muslo',
  snack:'botana',bone:'hueso',slider:'mini hamburguesa',pancake:'panqueque',shell:'tostada',patty:'tortita',without:'sin',crust:'masa',chicken:'pollo',fruit:'fruta',pouch:'bolsita',steak:'bistec',fish:'pescado',pie:'pay',
  potato:'papa',sauce:'salsa',skin:'piel',cookie:'galleta',cookies:'galletas',shredded:'rallado',mashed:'en puré',sliced:'rebanado',salad:'ensalada',cracker:'galleta salada',bread:'pan',link:'salchicha',wing:'ala',boneless:'sin hueso',
  frozen:'congelado',cake:'pastel',box:'caja',cream:'crema',order:'orden',meal:'comida',raw:'crudo',half:'mitad',scoop:'medida',scoops:'medidas',quarter:'cuarto',bowl:'tazón',bowls:'tazones',hamburger:'hamburguesa',nut:'nuez',
  halves:'mitades',chop:'chuleta',cubes:'cubos',cube:'cubo',juice:'jugo',bun:'pan',spear:'lanza',chunk:'trozo',chunks:'trozos',ear:'mazorca',kernel:'grano',layer:'capa',bean:'frijol',biscuit:'bísquet',leaf:'hoja',leaves:'hojas',
  cone:'cono',double:'doble',square:'cuadro',strip:'tira',strips:'tiras',wedge:'gajo',glass:'vaso',glasses:'vasos',pod:'vaina',handful:'puñado',handfuls:'puñados',plate:'plato',plates:'platos',mug:'taza grande',mugs:'tazas grandes',
  portion:'porción',portions:'porciones',spoonful:'cucharada',shot:'caballito',shots:'caballitos',fruit:'fruta',tortilla:'tortilla',tortillas:'tortillas',taco:'taco',tacos:'tacos',
  pack:'paquete',pouches:'bolsitas',containers:'envases',carton:'cartón',cartons:'cartones',dozen:'docena',pinch:'pizca',dash:'chorrito',clove:'diente',cloves:'dientes',head:'cabeza',bunch:'manojo',sprig:'ramita',sheet:'hoja'},
 fem:/^(taza|tazas|rebanada|rebanadas|pieza|piezas|porción|porciones|lata|latas|bolsa|botella|botellas|pechuga|barra|galleta|galletas|papa|pizza|tortilla|tortillas|orden|tira|tiras|mazorca|hoja|hojas|cucharada|cucharadas|cucharadita|medida|medidas|bebida|cabeza|docena)$/,
 phrase:[[/\bns as to size\b/gi,'tamaño sin especificar'],[/\bns as to [a-z ]+$/gi,'sin especificar'],[/\bpalm-size portions?\b/g,'porción del tamaño de la palma'],[/\bfist-size portions?\b/g,'porción del tamaño del puño'],[/\bthumb-size portions?\b/g,'porción del tamaño del pulgar'],[/\bguideline amount\b/g,'cantidad de referencia'],
  [/\bfl oz\b/g,'fl oz'],[/\bsnack-size\b/g,'tamaño botana'],[/\bextra-large\b/g,'extra grande'],[/\bfun size\b/g,'tamaño mini']],
 size:{small:['pequeño','pequeña'],medium:['mediano','mediana'],large:['grande','grande'],big:['grande','grande']},after:true,plS:true,gap:' ',of:'de',
 plNum:r=>r.replace(/^((?:\d+(?:[.,]\d+)?)\s+)(grande|mediano|pequeño)\b/,(m,n,w)=>parseFloat(n.replace(',','.'))>1?n+w+'s':m)}};
function fU(s){if(!FOODL||s==null)return s;const X=FLU[FOODL.lang];if(!X)return s;let r=String(s);for(const[a,b]of X.phrase)r=r.replace(a,b);
 // "medium bowl" → "tazón mediano": in Spanish, Portuguese and French the size goes after the thing and agrees with it
 if(X.size)r=r.replace(/\b(small|medium|large|big)\s+([a-z]+)\b/gi,(m,a,n)=>{const nn=X.w[n.toLowerCase()];if(!nn)return m;const h=nn.split(' ')[0],f=!!(X.fem&&X.fem.test(h)),pl=!!(X.plS&&/s$/.test(h));
  let adj=(X.size[a.toLowerCase()]||[a,a])[f?1:0];if(pl&&!/s$/.test(adj))adj+='s';return X.after?nn+' '+adj:adj+X.gap+nn});
 r=r.replace(/\b[a-zA-Z][a-zA-Z\-]*\b/g,w=>{const v=X.w[w.toLowerCase()];return v||w});
 if(X.gap==='')r=r.replace(/([\u3040-\u30ff\u3400-\u9fff])\s+(?=[\u3040-\u30ff\u3400-\u9fff])/g,'$1');
 // "2 large" → "2 grandes"
 return X.plNum?X.plNum(r):r}

/* how people say what they ate, per language. Words are lower case without accents. */
const FLX={es:{
 // words that aren't food: dropped when matching what you said
 stop:'de del la el los las lo un una unos unas uno y o con en al a mi me para por que comi come comimos desayune almorce cene merende tome bebi tomamos hoy ayer solo poco poquito algo mas tambien desayuno almuerzo comida cena merienda colacion botana taza tazas tazon tazones plato platos vaso vasos pieza piezas pedazo pedazos trozo trozos rebanada rebanadas porcion porciones grande grandes chico chica pequeno pequena mediano mediana',
 // words in food names that describe it without naming it
 neu:'cocido cocida cocidos cocidas crudo cruda fresco fresca natural casero casera preparado preparada congelado congelada entero entera sin con de del la el los las al a y o en tipo estilo sal anadida especificar hecho hecha',
 num:{un:1,una:1,uno:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,once:11,doce:12,quince:15,veinte:20,treinta:30},
 unit:{taza:'cup',tazas:'cups',cucharada:'tbsp',cucharadas:'tbsp',cucharadita:'tsp',cucharaditas:'tsp',gramo:'g',gramos:'g',onza:'oz',onzas:'oz',libra:'lb',libras:'lb',kilo:'kg',kilos:'kg',kilogramo:'kg',kilogramos:'kg',
  tazon:'bowl',tazones:'bowls',plato:'plate',platos:'plates',vaso:'glass',vasos:'glasses',rebanada:'slice',rebanadas:'slices',rodaja:'slice',rodajas:'slices',punado:'handful',punados:'handfuls',lata:'can',latas:'cans',
  botella:'bottle',botellas:'bottles',scoop:'scoop',scoops:'scoops',medida:'scoop',medidas:'scoops',cucharon:'scoop',cucharones:'scoops',bocado:'bite',bocados:'bites',caballito:'shot',caballitos:'shots'},
 size:{grande:'large',grandes:'large',mediano:'medium',mediana:'medium',medianos:'medium',medianas:'medium',chico:'small',chica:'small',chicos:'small',chicas:'small',pequeno:'small',pequena:'small',pequenos:'small',pequenas:'small'},
 // other ways to say it across Latin America (and Spain) → the word the app uses
 syn:{palta:'aguacate',paltas:'aguacates',porotos:'frijoles',poroto:'frijol',habichuelas:'frijoles',caraotas:'frijoles',choclo:'elote',choclos:'elotes',guineo:'platano',guineos:'platanos',banana:'platano',bananas:'platanos',banano:'platano',bananos:'platanos',
  patata:'papa',patatas:'papas',jitomate:'tomate',jitomates:'tomates',frutilla:'fresa',frutillas:'fresas',cacahuate:'mani',cacahuates:'mani',cacahuete:'mani',cacahuetes:'mani',zumo:'jugo',melocoton:'durazno',melocotones:'duraznos',
  arvejas:'chicharos',guisantes:'chicharos',calabacin:'calabacita',zapallito:'calabacita',remolacha:'betabel',betarraga:'betabel',gambas:'camarones',langostinos:'camarones',gamba:'camaron',gaseosa:'refresco',gaseosas:'refrescos',
  ananas:'pina',lechosa:'papaya',batata:'camote',batatas:'camotes',boniato:'camote',nata:'crema',pochoclo:'palomitas',cotufas:'palomitas',crispetas:'palomitas',nuez:'nueces',ejote:'ejotes',vainitas:'ejotes',chauchas:'ejotes',
  bacon:'tocino',bacón:'tocino',beicon:'tocino',col:'repollo',zanahorias:'zanahorias',hongos:'champinones',setas:'champinones',yogurt:'yogur',yoghurt:'yogur',queque:'pastel',bizcocho:'pastel',torta:'pastel',hotcakes:'panqueques',hotcake:'panqueque',
  tortitas:'panqueques',plancha:'parrilla',coca:'refresco',cocacola:'refresco',chela:'cerveza',chelas:'cervezas',birra:'cerveza'},
 // what most people mean when they say just one word
 vdef:{arroz:'White rice (cooked)',pollo:'Chicken breast',huevo:'Egg',huevos:'Egg',pan:'Whole-grain bread','pan tostado':'Bread, wheat, toasted',avena:'Instant oatmeal packet',leche:'2% milk',cafe:'Coffee (black)',
  pasta:'Pasta (cooked)',bistec:'Sirloin steak','papas fritas':'French fries',hamburguesa:'Cheeseburger',pizza:'Pizza (cheese)',salmon:'Salmon',papa:'Potato',papas:'Potato',manzana:'Apple',platano:'Banana',
  'huevos revueltos':'Egg, whole, cooked, scrambled','huevo revuelto':'Egg, whole, cooked, scrambled',tortilla:'Corn tortilla',tortillas:'Corn tortilla',frijoles:'Black beans',aguacate:'Avocado','arroz integral':'Brown rice (cooked)','jugo de naranja':'Orange juice','avena con leche':'Oatmeal, regular or quick, made with milk, no added fat',refresco:'Soft drink, cola','refresco cola':'Soft drink, cola',ensalada:'Lettuce, salad with assorted vegetables including tomatoes and/or carrots, no dressing','ensalada verde':'Lettuce, salad with assorted vegetables including tomatoes and/or carrots, no dressing',cereal:'Cereal, ready-to-eat, NFS',
  'frijoles refritos':'Refried beans','tacos al pastor':'Al pastor-style pork tacos','taco al pastor':'Al pastor-style pork tacos'},
 // words that describe a food but aren't one on their own ("chilaquiles verdes" is one food)
 solo:'parrilla plancha horno horneado horneada vapor hervido hervida cocido cocida crudo cruda empanizado empanizada verde verdes rojo rojos roja rojas blanco blancos blanca blancas negro negros negra negras amarillo amarilla picante picantes dulce dulces salado salada frio fria caliente grande chico mediano asado asada frito frita',
 // plural and singular end the same ("frijoles"/"frijol", "chiles"/"chile", "panes"/"pan")
 stem:w=>{w=w.replace(/s$/,'');return w.length>=4?w.replace(/([lnrdj])e$/,'$1'):w},minPre:5,
 split:'y|e|luego|despues|tambien|ademas|mas|aparte'}};
/* names built from pieces ("Plátanos, crudo") get their describing words to agree with the food ("Plátanos, crudos") */
const FLFEM=/^(leche|carne|miel|sal|col|coliflor|nuez|piel|flor|clara|yema|lechuga|harina|crema|salsa|mezcla|tortilla|tortita|pasta|pizza|piña|pina|papa|papaya|avena|manzana|pera|naranja|toronja|uva|fresa|cereza|ciruela|mandarina|lima|sopa|ensalada|hamburguesa|salchicha|pechuga|pierna|chuleta|costilla|lengua|langosta|almeja|sardina|anchoa|trucha|tilapia|caballa|res|ternera|gallina|codorniz|bebida|cerveza|mantequilla|margarina|mayonesa|mostaza|galleta|dona|tarta|torta|empanada|quesadilla|enchilada|tostada|arepa|pupusa|calabaza|calabacita|zanahoria|cebolla|lenteja|haba|nectarina|guayaba|semilla|almendra|avellana|castaña|castana|aceituna|alcachofa|berenjena|espinaca|acelga|jicama|okra|gelatina|natilla|mermelada|jalea|melaza|azucar|grasa|manteca|cobertura|barra|oblea|base|masa|levadura|proteina|soya|verdura|fruta|bellota|linaza|chia|quinoa|cebada|semola|fecula|granola|hojuela|palomita|chip|carambola|chirimoya|guanabana|frambuesa|zarzamora|mora|grosella|pitaya|jaca|yuca|malanga|papilla|sidra|limonada|naranjada|horchata|agua|nieve|paleta)(e?s)?$/;
const FLNOUN=/^(pescado|helado|dorado|bocado|estado|lado|grado|venado|higado|salvado|mercado|cuidado|pure)$/;
const FLADJ=/^(.*(?:ad|id|ert|ech|crud|enter|fresc|sec|magr|baj|alt|madur|horne))([oa])s?$/;
const FLAGREE={es:S=>{const h=fold(String(S[0]).trim().split(/\s+/)[0]);
 const pl=/s$/.test(h)&&!/^(hummus|cuscus|anis|ananas|mais|pancreas)$/.test(h),fem=FLFEM.test(h)||/(cion|dad|tud|umbre)(es)?$/.test(h)||(/as?$/.test(h)&&!/^(dia|mapa|sofa|clima|sistema)s?$/.test(h));
 for(let i=1;i<S.length;i++){const W=S[i].split(' '),w=W[0],f=fold(w);if(/^[A-ZÁÉÍÓÚÑ]/.test(w)||W[1]==='de'||W[1]==='del'||FLNOUN.test(f))continue;const m=f.match(FLADJ);if(!m)continue;
  S[i]=[w.slice(0,m[1].length)+(fem?'a':'o')+(pl?'s':''),...W.slice(1)].join(' ')}}};
const FLADD={stop:[],neu:[],vdef:[]};
function flUndo(){FLADD.stop.forEach(w=>STOPW.delete(w));FLADD.neu.forEach(w=>NEUW.delete(w));FLADD.vdef.forEach(k=>delete VDEF[k]);FLADD.stop=[];FLADD.neu=[];FLADD.vdef=[];FLSTEM=null;FLPREP=null;FLSOLO=null;FLMIN=4}
function flApply(code){flUndo();const X=FLX[code];if(!X)return;
 (X.stop||'').split(' ').filter(Boolean).forEach(w=>{if(!STOPW.has(w)){STOPW.add(w);FLADD.stop.push(w)}});(X.neu||'').split(' ').filter(Boolean).forEach(w=>{if(!NEUW.has(w)){NEUW.add(w);FLADD.neu.push(w)}});
 Object.entries(X.vdef||{}).forEach(([k0,v])=>{const k=k0.split(' ').filter(w=>!STOPW.has(w)).join(' ');if(!(k in VDEF)){VDEF[k]=v;FLADD.vdef.push(k)}
  // Chinese and Japanese are read one character at a time, so also file the spaced-out form
  const kc=cjkS(k0).trim().split(/\s+/).filter(w=>!STOPW.has(w)).join(' ');if(kc!==k&&!(kc in VDEF)){VDEF[kc]=v;FLADD.vdef.push(kc)}});FLSTEM=X.stem||null;FLPREP=s=>X.prep?X.prep(s,X):flPrep(s,X);FLSOLO=new Set((X.solo||'').split(' ').filter(Boolean).map(stem));FLMIN=X.minPre||4}
// turn what was said into the shape the food finder reads: numbers as digits, units in its words, "and" as commas
function flPrep(s,X){const W=fold(s).replace(/[.?!¡¿;:]/g,' ').replace(/,/g,' , ').split(/\s+/).filter(Boolean).map(w=>X.syn[w]||w),out=[];
 for(let i=0;i<W.length;i++){let w=W[i];const nx=W[i+1];
  if((w==='un'||w==='um')&&nx==='par'&&W[i+2]==='de'){out.push('2');i+=2;continue}
  if((w==='una'||w==='un')&&nx==='docena'){out.push('12');i+=W[i+2]==='de'?2:1;continue}
  if(w==='media'||w==='medio'||w==='meia'||w==='meio'){out.push('half');continue}
  if(w==='a')continue; // "a la plancha": not the English "a"
  if(w in X.num){out.push(String(X.num[w]));continue}
  if(w==='unos'||w==='unas'||w==='uns'||w==='umas')continue;
  if(w in X.unit){let u=X.unit[w],j=i+1;const sz=X.size[W[j]];if(sz)j++;if(W[j]==='de'||W[j]==='del'||W[j]==='do'||W[j]==='da')j++;
   if(u==='plate'&&W[i+1]==='hondo'){u='bowl';j=Math.max(j,i+2)}out.push((sz?sz+' ':'')+u+' of');i=j-1;continue}
  if(new RegExp('^(?:'+X.split+')$').test(w)){out.push(',');continue}
  out.push(w)}
 return out.join(' ').replace(/\s+,/g,',').replace(/,\s*,/g,',').replace(/^[,\s]+|[,\s]+$/g,'')}

// put every food name we know into the page translator so names show up translated wherever they appear
let flN=0;function flInject(){if(!FOODL||typeof I18N==='undefined'||!I18N)return;const add=n=>{if(n&&I18N[n]==null){const r=foodName(n);if(r!==n)I18N[n]=r}};
 Object.entries(FOODL.full).forEach(([k,v])=>{if(I18N[k]==null)I18N[k]=v});Object.entries(FOODL.steps||{}).forEach(([k,v])=>{if(I18N[k]==null)I18N[k]=v});
 if(FOODS.length!==flN){FOODS.forEach(f=>add(f[0]));flN=FOODS.length}
 try{(st.food||[]).forEach(e=>{add(e.n);add(e.nm)})}catch(e){}
 try{i18nNode(document.body)}catch(e){}}
async function flLoad(code){FOODL=null;FLC.clear();FTOK=new Map();flN=0;flUndo();if(!FOOD_LANGS.includes(code))return;
 try{const r=await fetch('i18n/'+code+'-food.json');FOODL=await r.json()}catch(e){FOODL=null;return}
 FOODL.agree=FLAGREE[code]||null;FOODL.lang=code;
 flApply(code);flInject();try{render()}catch(e){}}
{const _il=i18nLoad;i18nLoad=async function(c){await _il(c);await flLoad(c)}}
// recipe ingredient lines and grocery items: "2 cups baby spinach" → "2 tazas de espinaca baby"
const FLPL={es:w=>/[sxz]$/i.test(w)?w:/[aeiouáéó]$/i.test(w)?w+'s':w.replace(/ón$/,'on')+'es'};
{const _it=ingTxt;ingTxt=function(i,sc){if(!FOODL)return _it(i,sc);const q=i.q!=null?i.q*sc:null,pl=q!=null&&q>1;let u=i.u||'';
 const b=u.split(' ')[0];if(pl&&UNIT_PL[b])u=u.replace(/^\S+/,UNIT_PL[b]);let n=foodName(i.n);
 if(pl&&!u&&FLPL[FOODL.lang]&&!/[()]/.test(n)){const W=n.split(' ');W[0]=FLPL[FOODL.lang](W[0]);n=W.join(' ')}
 const X=FLU[FOODL.lang]||{},of=X.of==null?'de':X.of,sp=X.gap==null?' ':X.gap;
 // French "de" + a vowel → "d’" joined to the food: 1 tasse d’avoine
 if(u&&X.ofV&&/^[aeiouyhâàéèêîôœ]/i.test(n))return [q!=null?fmtQ(q):'',fU(u)+' '+X.ofV+n].filter(Boolean).join(sp);
 return [q!=null?fmtQ(q):'',u?fU(u)+(of&&sp?' ':'')+of:'',n].filter(Boolean).join(sp)}}
{const _lb=loadBigFoods;loadBigFoods=function(){return _lb().then(r=>{flInject();return r})}}
(window.__i18nP||Promise.resolve()).then(()=>flLoad(I18L));
