/* Littlespring · food words for more languages (13.4): units shown with amounts, and how people say what they ate.
   Same shape as the Spanish entries in foodlang.js. Words in FLX are lower case without accents. */
FOOD_LANGS.push('pt');

FLU.pt={w:{cup:'xícara',cups:'xícaras',large:'grande',small:'pequeno',medium:'médio',slice:'fatia',slices:'fatias',piece:'pedaço',pieces:'pedaços',regular:'normal',size:'tamanho',or:'ou',serving:'porção',servings:'porções',
  inch:'polegada',inches:'polegadas',cooked:'cozido',miniature:'miniatura',sandwich:'sanduíche',can:'lata',cans:'latas',package:'pacote',yields:'rende',single:'individual',container:'pote',fillet:'filé',bag:'saco',
  tablespoon:'colher de sopa',tablespoons:'colheres de sopa',tbsp:'c. sopa',tsp:'c. chá',teaspoon:'colher de chá',teaspoons:'colheres de chá',diced:'em cubos',thin:'fino',nfs:'sem especificação',drink:'bebida',bite:'mordida',bites:'mordidas',bottle:'garrafa',bottles:'garrafas',
  whole:'inteiro',of:'de',egg:'ovo',eggs:'ovos',thick:'grosso',per:'por',with:'com',bar:'barra',roll:'pãozinho',packet:'sachê',packets:'sachês',stick:'palito',chopped:'picado',drumstick:'coxa',breast:'peito',thigh:'sobrecoxa',
  snack:'lanche',bone:'osso',slider:'mini-hambúrguer',pancake:'panqueca',shell:'casca',patty:'hambúrguer',without:'sem',crust:'massa',chicken:'frango',fruit:'fruta',pouch:'sachê',steak:'bife',fish:'peixe',pie:'torta',
  potato:'batata',sauce:'molho',skin:'pele',cookie:'biscoito',cookies:'biscoitos',shredded:'ralado',mashed:'amassado',sliced:'fatiado',salad:'salada',cracker:'bolacha',bread:'pão',link:'gomo',wing:'asa',boneless:'sem osso',
  frozen:'congelado',cake:'bolo',box:'caixa',cream:'creme',order:'porção',meal:'refeição',raw:'cru',half:'metade',scoop:'colher-medida',scoops:'colheres-medida',quarter:'quarto',bowl:'tigela',bowls:'tigelas',hamburger:'hambúrguer',nut:'castanha',
  halves:'metades',chop:'bisteca',cubes:'cubos',cube:'cubo',juice:'suco',bun:'pão',spear:'lança',chunk:'pedaço',chunks:'pedaços',ear:'espiga',kernel:'grão',layer:'camada',bean:'feijão',biscuit:'biscoito',leaf:'folha',leaves:'folhas',
  cone:'casquinha',double:'duplo',square:'quadrado',strip:'tira',strips:'tiras',wedge:'gomo',glass:'copo',glasses:'copos',pod:'vagem',handful:'punhado',handfuls:'punhados',plate:'prato',plates:'pratos',mug:'caneca',mugs:'canecas',
  portion:'porção',portions:'porções',spoonful:'colherada',shot:'dose',shots:'doses',tortilla:'tortilha',tortillas:'tortilhas',taco:'taco',tacos:'tacos',
  pack:'pacote',pouches:'sachês',containers:'potes',carton:'caixa',cartons:'caixas',dozen:'dúzia',pinch:'pitada',dash:'pingo',clove:'dente',cloves:'dentes',head:'cabeça',bunch:'maço',sprig:'raminho',sheet:'folha'},
 fem:/^(xícara|xícaras|fatia|fatias|porção|porções|polegada|polegadas|lata|latas|colher|colheres|bebida|mordida|mordidas|garrafa|garrafas|barra|coxa|sobrecoxa|panqueca|casca|massa|fruta|torta|batata|pele|bolacha|asa|caixa|refeição|metade|tigela|tigelas|castanha|bisteca|lança|espiga|camada|folha|folhas|casquinha|tira|tiras|vagem|caneca|canecas|colherada|dose|doses|tortilha|tortilhas|dúzia|pitada|cabeça)$/,
 phrase:[[/\bns as to size\b/gi,'tamanho não especificado'],[/\bns as to [a-z ]+$/gi,'não especificado'],[/\bpalm-size portions?\b/g,'porção do tamanho da palma'],[/\bfist-size portions?\b/g,'porção do tamanho do punho'],[/\bthumb-size portions?\b/g,'porção do tamanho do polegar'],[/\bguideline amount\b/g,'quantidade de referência'],
  [/\bfl oz\b/g,'fl oz'],[/\bsnack-size\b/g,'tamanho lanche'],[/\bextra-large\b/g,'extragrande'],[/\bfun size\b/g,'tamanho mini']],
 size:{small:['pequeno','pequena'],medium:['médio','média'],large:['grande','grande'],big:['grande','grande']},after:true,plS:true,gap:' ',of:'de',
 plNum:r=>r.replace(/^((?:\d+(?:[.,]\d+)?)\s+)(grande|médio|pequeno)\b/,(m,n,w)=>parseFloat(n.replace(',','.'))>1?n+w+'s':m)};

FLX.pt={
 stop:'de do da dos das o a os as um uma uns umas e ou com em no na nos nas ao meu minha pra para por que comi come comemos tomei bebi tomamos almocei jantei lanchei hoje ontem so pouco pouquinho algo mais tambem cafe-da-manha almoco jantar lanche refeicao xicara xicaras tigela tigelas prato pratos copo copos pedaco pedacos fatia fatias porcao porcoes grande grandes pequeno pequena medio media',
 neu:'cozido cozida cozidos cozidas cru crua fresco fresca natural caseiro caseira preparado preparada congelado congelada inteiro inteira sem com de do da o a os as ao e ou em tipo estilo sal adicionado especificar feito feita',
 num:{um:1,uma:1,dois:2,duas:2,tres:3,quatro:4,cinco:5,seis:6,sete:7,oito:8,nove:9,dez:10,onze:11,doze:12,quinze:15,vinte:20,trinta:30},
 unit:{xicara:'cup',xicaras:'cups',colher:'tbsp',colheres:'tbsp',grama:'g',gramas:'g',onca:'oz',oncas:'oz',libra:'lb',libras:'lb',quilo:'kg',quilos:'kg',
  tigela:'bowl',tigelas:'bowls',prato:'plate',pratos:'plates',copo:'glass',copos:'glasses',fatia:'slice',fatias:'slices',rodela:'slice',rodelas:'slices',punhado:'handful',punhados:'handfuls',lata:'can',latas:'cans',
  garrafa:'bottle',garrafas:'bottles',scoop:'scoop',scoops:'scoops',concha:'scoop',conchas:'scoops',mordida:'bite',mordidas:'bites',dose:'shot',doses:'shots'},
 size:{grande:'large',grandes:'large',medio:'medium',media:'medium',medios:'medium',medias:'medium',pequeno:'small',pequena:'small',pequenos:'small',pequenas:'small'},
 // Portugal and Brazil words → the word the app uses
 syn:{pequeno_almoco:'cafe-da-manha',natas:'creme',fiambre:'presunto',ananas:'abacaxi',sumo:'suco',gelado:'sorvete',bica:'cafe',pequeno:'pequeno',morangos:'morangos',feijao:'feijao',aipim:'mandioca',macaxeira:'mandioca',
  bolacha:'biscoito',bolachas:'biscoitos',refri:'refrigerante',coca:'refrigerante',cerva:'cerveja',breja:'cerveja',iogurt:'iogurte'},
 vdef:{arroz:'White rice (cooked)',frango:'Chicken breast',ovo:'Egg',ovos:'Egg',pao:'Whole-grain bread','pao torrado':'Bread, wheat, toasted',torrada:'Bread, wheat, toasted',aveia:'Instant oatmeal packet',leite:'2% milk',cafe:'Coffee (black)',
  macarrao:'Pasta (cooked)',massa:'Pasta (cooked)',bife:'Sirloin steak','batata frita':'French fries','batatas fritas':'French fries',hamburguer:'Cheeseburger',pizza:'Pizza (cheese)',salmao:'Salmon',batata:'Potato',batatas:'Potato',maca:'Apple',banana:'Banana',
  'ovos mexidos':'Egg, whole, cooked, scrambled','ovo mexido':'Egg, whole, cooked, scrambled',feijao:'Black beans',abacate:'Avocado','arroz integral':'Brown rice (cooked)','suco de laranja':'Orange juice',refrigerante:'Soft drink, cola',salada:'Lettuce, salad with assorted vegetables including tomatoes and/or carrots, no dressing',cereal:'Cereal, ready-to-eat, NFS'},
 solo:'grelhado grelhada assado assada forno cozido cozida vapor cru crua empanado empanada verde verdes vermelho vermelha branco branca preto preta amarelo amarela picante doce doces salgado salgada frio fria quente grande pequeno medio frito frita',
 stem:w=>{w=w.replace(/oes$/,'ao').replace(/aes$/,'ao').replace(/s$/,'');return w},minPre:5,
 split:'e|depois|tambem|mais|alem'};

FLPL.pt=w=>/s$/i.test(w)?w:/ão$/i.test(w)?w.replace(/ão$/,'ões'):/[aeiouáéó]$/i.test(w)?w+'s':/[rz]$/i.test(w)?w+'es':/l$/i.test(w)?w.replace(/l$/,'is'):w+'s';

/* French (13.5) */
FOOD_LANGS.push('fr');
FLU.fr={w:{cup:'tasse',cups:'tasses',large:'grand',small:'petit',medium:'moyen',slice:'tranche',slices:'tranches',piece:'morceau',pieces:'morceaux',regular:'normal',size:'taille',or:'ou',serving:'portion',servings:'portions',
  inch:'pouce',inches:'pouces',cooked:'cuit',miniature:'miniature',sandwich:'sandwich',can:'canette',cans:'canettes',package:'paquet',yields:'donne',single:'individuel',container:'pot',fillet:'filet',bag:'sachet',
  tablespoon:'cuillère à soupe',tablespoons:'cuillères à soupe',tbsp:'c. à s.',tsp:'c. à c.',teaspoon:'cuillère à café',teaspoons:'cuillères à café',diced:'en dés',thin:'fin',nfs:'non précisé',drink:'boisson',bite:'bouchée',bites:'bouchées',bottle:'bouteille',bottles:'bouteilles',
  whole:'entier',of:'de',egg:'œuf',eggs:'œufs',thick:'épais',per:'par',with:'avec',bar:'barre',roll:'petit pain',packet:'sachet',packets:'sachets',stick:'bâtonnet',chopped:'haché',drumstick:'pilon',breast:'blanc',thigh:'cuisse',
  snack:'en-cas',bone:'os',slider:'mini-burger',pancake:'pancake',shell:'coquille',patty:'galette',without:'sans',crust:'pâte',chicken:'poulet',fruit:'fruit',pouch:'gourde',steak:'steak',fish:'poisson',pie:'tarte',
  potato:'pomme de terre',sauce:'sauce',skin:'peau',cookie:'cookie',cookies:'cookies',shredded:'râpé',mashed:'écrasé',sliced:'tranché',salad:'salade',cracker:'cracker',bread:'pain',link:'saucisse',wing:'aile',boneless:'désossé',
  frozen:'surgelé',cake:'gâteau',box:'boîte',cream:'crème',order:'portion',meal:'repas',raw:'cru',half:'moitié',scoop:'boule',scoops:'boules',quarter:'quart',bowl:'bol',bowls:'bols',hamburger:'hamburger',nut:'noix',
  halves:'moitiés',chop:'côtelette',cubes:'cubes',cube:'cube',juice:'jus',bun:'pain',spear:'pointe',chunk:'morceau',chunks:'morceaux',ear:'épi',kernel:'grain',layer:'couche',bean:'haricot',biscuit:'biscuit',leaf:'feuille',leaves:'feuilles',
  cone:'cornet',double:'double',square:'carré',strip:'lanière',strips:'lanières',wedge:'quartier',glass:'verre',glasses:'verres',pod:'cosse',handful:'poignée',handfuls:'poignées',plate:'assiette',plates:'assiettes',mug:'mug',mugs:'mugs',
  portion:'portion',portions:'portions',spoonful:'cuillerée',shot:'shot',shots:'shots',tortilla:'tortilla',tortillas:'tortillas',taco:'taco',tacos:'tacos',
  pack:'paquet',pouches:'gourdes',containers:'pots',carton:'brique',cartons:'briques',dozen:'douzaine',pinch:'pincée',dash:'trait',clove:'gousse',cloves:'gousses',head:'tête',bunch:'botte',sprig:'brin',sheet:'feuille'},
 fem:/^(tasse|tasses|tranche|tranches|portion|portions|taille|canette|canettes|cuillère|cuillères|boisson|bouchée|bouchées|bouteille|bouteilles|barre|cuisse|coquille|galette|pâte|gourde|gourdes|tarte|pomme|sauce|peau|salade|saucisse|aile|boîte|crème|moitié|moitiés|boule|boules|côtelette|pointe|couche|feuille|feuilles|lanière|lanières|poignée|poignées|assiette|assiettes|cuillerée|tortilla|tortillas|brique|briques|douzaine|pincée|gousse|gousses|tête|botte)$/,
 phrase:[[/\bns as to size\b/gi,'taille non précisée'],[/\bns as to [a-z ]+$/gi,'non précisé'],[/\bpalm-size portions?\b/g,'portion de la taille de la paume'],[/\bfist-size portions?\b/g,'portion de la taille du poing'],[/\bthumb-size portions?\b/g,'portion de la taille du pouce'],[/\bguideline amount\b/g,'quantité de référence'],
  [/\bfl oz\b/g,'fl oz'],[/\bsnack-size\b/g,'format en-cas'],[/\bextra-large\b/g,'très grand'],[/\bfun size\b/g,'format mini']],
 size:{small:['petit','petite'],medium:['moyen','moyenne'],large:['grand','grande'],big:['grand','grande']},after:true,plS:true,gap:' ',of:'de',ofV:'d’',
 plNum:r=>r.replace(/^((?:\d+(?:[.,]\d+)?)\s+)(grand|grande|moyen|moyenne|petit|petite)\b/,(m,n,w)=>parseFloat(n.replace(',','.'))>1?n+w+'s':m)};

FLX.fr={
 stop:'de du des d la le les l un une et ou avec en au aux mon ma mes pour que qui j je ai mange mangee bu pris prise avons on a petit-dejeuner dejeuner diner gouter collation repas aujourd hui hier juste peu un-peu aussi encore tasse tasses bol bols assiette assiettes verre verres morceau morceaux tranche tranches portion portions grand grande grands grandes petit petite moyen moyenne',
 neu:'cuit cuite cuits cuites cru crue frais fraiche nature maison prepare preparee surgele surgelee entier entiere sans avec de du des la le les au et ou en type facon style sel ajoute precise fait faite',
 num:{un:1,une:1,una:1,deux:2,trois:3,quatre:4,cinq:5,six:6,sept:7,huit:8,neuf:9,dix:10,onze:11,douze:12,quinze:15,vingt:20,trente:30},
 unit:{tasse:'cup',tasses:'cups',cuillere:'tbsp',cuilleres:'tbsp',gramme:'g',grammes:'g',once:'oz',onces:'oz',livre:'lb',livres:'lb',kilo:'kg',kilos:'kg',
  bol:'bowl',bols:'bowls',assiette:'plate',assiettes:'plates',verre:'glass',verres:'glasses',tranche:'slice',tranches:'slices',rondelle:'slice',rondelles:'slices',poignee:'handful',poignees:'handfuls',canette:'can',canettes:'cans',boite:'can',boites:'cans',
  bouteille:'bottle',bouteilles:'bottles',boule:'scoop',boules:'scoops',bouchee:'bite',bouchees:'bites',shot:'shot',shots:'shots'},
 size:{grand:'large',grande:'large',grands:'large',grandes:'large',moyen:'medium',moyenne:'medium',moyens:'medium',moyennes:'medium',petit:'small',petite:'small',petits:'small',petites:'small'},
 syn:{du:'de',des:'de',demi:'meio',demie:'meio',une:'una',douzaine:'docena',oeufs:'oeuf',patates:'pommes de terre',patate:'pomme de terre',frites:'frites',coca:'soda',sodas:'soda',biere:'biere',yaourt:'yaourt',yogourt:'yaourt'},
 vdef:{riz:'White rice (cooked)',poulet:'Chicken breast',oeuf:'Egg',pain:'Whole-grain bread','pain grille':'Bread, wheat, toasted',toast:'Bread, wheat, toasted',flocons:'Instant oatmeal packet',lait:'2% milk',cafe:'Coffee (black)',
  pates:'Pasta (cooked)',steak:'Sirloin steak',frites:'French fries',hamburger:'Cheeseburger',burger:'Cheeseburger',pizza:'Pizza (cheese)',saumon:'Salmon','pomme de terre':'Potato',pomme:'Apple',banane:'Banana',
  'oeuf brouille':'Egg, whole, cooked, scrambled','oeuf brouilles':'Egg, whole, cooked, scrambled','oeufs brouilles':'Egg, whole, cooked, scrambled',avocat:'Avocado','riz complet':'Brown rice (cooked)','jus d orange':'Orange juice',soda:'Soft drink, cola',salade:'Lettuce, salad with assorted vegetables including tomatoes and/or carrots, no dressing',cereales:'Cereal, ready-to-eat, NFS'},
 solo:'grille grillee roti rotie four cuit cuite vapeur cru crue pane panee vert verte verts rouge rouges blanc blanche noir noire jaune epice epicee sucre sucree sale salee froid froide chaud chaude grand petit moyen frit frite',
 stem:w=>w.replace(/aux$/,'al').replace(/[sx]$/,''),minPre:5,
 split:'et|puis|ensuite|aussi|plus',
 prep:(s,X)=>flPrep(String(s).replace(/\b([dlj])['’]\s*/gi,(m,c)=>c.toLowerCase()==='d'?'de ':'').replace(/œ/g,'oe'),X)};
FLPL.fr=w=>/[sxz]$/i.test(w)?w:/(eau|au|eu)$/i.test(w)?w+'x':/al$/i.test(w)?w.replace(/al$/,'aux'):w+'s';

/* German (13.5): sizes go before the thing, nouns start with a capital */
FOOD_LANGS.push('de');
FLU.de={w:{cup:'Tasse',cups:'Tassen',large:'groß',small:'klein',medium:'mittel',slice:'Scheibe',slices:'Scheiben',piece:'Stück',pieces:'Stück',regular:'normal',size:'Größe',or:'oder',serving:'Portion',servings:'Portionen',
  inch:'Zoll',inches:'Zoll',cooked:'gekocht',miniature:'Mini',sandwich:'Sandwich',can:'Dose',cans:'Dosen',package:'Packung',yields:'ergibt',single:'einzeln',container:'Becher',fillet:'Filet',bag:'Beutel',
  tablespoon:'Esslöffel',tablespoons:'Esslöffel',tbsp:'EL',tsp:'TL',teaspoon:'Teelöffel',teaspoons:'Teelöffel',diced:'gewürfelt',thin:'dünn',nfs:'ohne Angabe',drink:'Getränk',bite:'Bissen',bites:'Bissen',bottle:'Flasche',bottles:'Flaschen',
  whole:'ganz',of:'',egg:'Ei',eggs:'Eier',thick:'dick',per:'pro',with:'mit',bar:'Riegel',roll:'Brötchen',packet:'Päckchen',packets:'Päckchen',stick:'Stange',chopped:'gehackt',drumstick:'Unterschenkel',breast:'Brust',thigh:'Oberschenkel',
  snack:'Snack',bone:'Knochen',slider:'Mini-Burger',pancake:'Pfannkuchen',shell:'Schale',patty:'Patty',without:'ohne',crust:'Boden',chicken:'Hähnchen',fruit:'Obst',pouch:'Quetschbeutel',steak:'Steak',fish:'Fisch',pie:'Kuchen',
  potato:'Kartoffel',sauce:'Soße',skin:'Haut',cookie:'Keks',cookies:'Kekse',shredded:'gerieben',mashed:'zerdrückt',sliced:'in Scheiben',salad:'Salat',cracker:'Cracker',bread:'Brot',link:'Würstchen',wing:'Flügel',boneless:'ohne Knochen',
  frozen:'tiefgekühlt',cake:'Kuchen',box:'Schachtel',cream:'Sahne',order:'Portion',meal:'Mahlzeit',raw:'roh',half:'Hälfte',scoop:'Kugel',scoops:'Kugeln',quarter:'Viertel',bowl:'Schüssel',bowls:'Schüsseln',hamburger:'Hamburger',nut:'Nuss',
  halves:'Hälften',chop:'Kotelett',cubes:'Würfel',cube:'Würfel',juice:'Saft',bun:'Brötchen',spear:'Stange',chunk:'Stück',chunks:'Stücke',ear:'Kolben',kernel:'Korn',layer:'Schicht',bean:'Bohne',biscuit:'Keks',leaf:'Blatt',leaves:'Blätter',
  cone:'Waffel',double:'doppelt',square:'Quadrat',strip:'Streifen',strips:'Streifen',wedge:'Spalte',glass:'Glas',glasses:'Gläser',pod:'Schote',handful:'Handvoll',handfuls:'Handvoll',plate:'Teller',plates:'Teller',mug:'Becher',mugs:'Becher',
  portion:'Portion',portions:'Portionen',spoonful:'Löffel',shot:'Shot',shots:'Shots',tortilla:'Tortilla',tortillas:'Tortillas',taco:'Taco',tacos:'Tacos',
  pack:'Packung',pouches:'Quetschbeutel',containers:'Becher',carton:'Packung',cartons:'Packungen',dozen:'Dutzend',pinch:'Prise',dash:'Spritzer',clove:'Zehe',cloves:'Zehen',head:'Kopf',bunch:'Bund',sprig:'Zweig',sheet:'Blatt'},
 phrase:[[/\bns as to size\b/gi,'Größe ohne Angabe'],[/\bns as to [a-z ]+$/gi,'ohne Angabe'],[/\bpalm-size portions?\b/g,'Portion so groß wie die Handfläche'],[/\bfist-size portions?\b/g,'Portion so groß wie eine Faust'],[/\bthumb-size portions?\b/g,'Portion so groß wie ein Daumen'],[/\bguideline amount\b/g,'Richtmenge'],
  [/\bfl oz\b/g,'fl oz'],[/\bsnack-size\b/g,'Snackgröße'],[/\bextra-large\b/g,'extragroß'],[/\bfun size\b/g,'Minigröße']],
 size:{small:['kleine','kleine'],medium:['mittlere','mittlere'],large:['große','große'],big:['große','große']},after:false,gap:' ',of:''};

FLX.de={
 stop:'ich hatte habe hab gegessen getrunken esse trinke ein eine einen einem einer eines und oder mit zum zur zu im in am an auf von vom der die das den dem des mein meine fur heute gestern nur etwas noch auch fruhstuck mittagessen abendessen snack mahlzeit tasse tassen schussel schusseln teller glas glaser stuck scheibe scheiben portion portionen gross grosse grossen klein kleine kleinen mittel mittlere',
 neu:'gekocht gekochte gekochter roh rohe frisch frische natur hausgemacht zubereitet tiefgekuhlt ganz ganze ohne mit von und oder in art salz gesalzen angabe gemacht',
 num:{ein:1,eine:1,einen:1,einem:1,einer:1,zwei:2,drei:3,vier:4,funf:5,sechs:6,sieben:7,acht:8,neun:9,zehn:10,elf:11,zwolf:12,funfzehn:15,zwanzig:20,dreissig:30},
 unit:{tasse:'cup',tassen:'cups',essloffel:'tbsp',loffel:'tbsp',teeloffel:'tsp',gramm:'g',unze:'oz',unzen:'oz',pfund:'lb',kilo:'kg',
  schussel:'bowl',schusseln:'bowls',schale:'bowl',schalen:'bowls',teller:'plate',glas:'glass',glaser:'glasses',scheibe:'slice',scheiben:'slices',handvoll:'handful',dose:'can',dosen:'cans',
  flasche:'bottle',flaschen:'bottles',kugel:'scoop',kugeln:'scoops',bissen:'bite',shot:'shot',shots:'shots'},
 size:{gross:'large',grosse:'large',grossen:'large',grosser:'large',grosses:'large',mittel:'medium',mittlere:'medium',mittleren:'medium',klein:'small',kleine:'small',kleinen:'small',kleiner:'small',kleines:'small'},
 syn:{halbe:'meio',halben:'meio',halb:'meio',halbes:'meio',dutzend:'docena',ruhrei:'ruhrei',ruhreier:'ruhrei',spiegeleier:'spiegelei',eier:'ei',pommes:'pommes',cola:'cola',kaffe:'kaffee'},
 vdef:{reis:'White rice (cooked)',hahnchen:'Chicken breast',huhn:'Chicken breast',ei:'Egg',brot:'Whole-grain bread',toast:'Bread, wheat, toasted',haferflocken:'Instant oatmeal packet',milch:'2% milk',kaffee:'Coffee (black)',
  nudeln:'Pasta (cooked)',pasta:'Pasta (cooked)',steak:'Sirloin steak',pommes:'French fries',burger:'Cheeseburger',hamburger:'Cheeseburger',pizza:'Pizza (cheese)',lachs:'Salmon',kartoffel:'Potato',kartoffeln:'Potato',apfel:'Apple',banane:'Banana',
  ruhrei:'Egg, whole, cooked, scrambled',avocado:'Avocado',vollkornreis:'Brown rice (cooked)',orangensaft:'Orange juice',cola:'Soft drink, cola',salat:'Lettuce, salad with assorted vegetables including tomatoes and/or carrots, no dressing',musli:'Cereal, ready-to-eat, NFS',cornflakes:'Cereal, ready-to-eat, NFS'},
 solo:'gegrillt gegrillte gebraten gebratene gebacken gekocht gedampft roh paniert grun grune rot rote weiss weisse schwarz schwarze gelb scharf susse suss salzig kalt kalte warm heiss gross klein frittiert',
 stem:w=>w.replace(/(en|er|e|n|s)$/,''),minPre:5,
 split:'und|dann|danach|ausserdem|auch|plus'};
FLPL.de=w=>w;

/* Chinese (Simplified) and Japanese (13.5): no spaces between words, so amounts and counters are read here
   and turned into "2 鸡蛋, 1 cup of 咖啡" before the usual matching (which compares characters) */
const CJKN={零:0,〇:0,一:1,二:2,两:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10,半:.5};
function cjkNum(s){if(/^\d+(?:\.\d+)?$/.test(s))return+s;if(s==='半')return .5;let n=0,t=0;for(const c of s){const v=CJKN[c];if(v==null)return null;if(v===10){n+=(t||1)*10;t=0}else t=v}return n+t}
function cjkPrep(s,X){s=String(s).normalize('NFKC').toLowerCase();
 s=s.replace(new RegExp('['+X.sep+']|'+X.split,'g'),',');
 return s.split(',').map(p=>{p=p.trim();if(!p)return'';
  const cut=x=>x.replace(new RegExp('^(?:'+X.lead+')+'),'').replace(new RegExp('(?:'+X.trail+')+$'),'').trim();p=cut(p);
  const NR='(\\d+(?:\\.\\d+)?|[零〇一二两三四五六七八九十半]+)';let q=null,u='';
  // number + counter in front (Chinese, and Japanese 一杯の…): 两个鸡蛋, 一杯咖啡
  let m=p.match(new RegExp('^'+NR+'\\s*('+X.ctr+')?\\s*(?:の)?'));
  if(m&&cjkNum(m[1])!=null&&(m[2]||/\d/.test(m[1]))){q=cjkNum(m[1]);u=X.cu[m[2]]||'';p=p.slice(m[0].length)}
  // or after the food (Japanese): バナナ1本, コーヒー2杯
  else if((m=p.match(new RegExp(NR+'\\s*('+X.ctr+')?\\s*$')))&&cjkNum(m[1])!=null&&(m[2]||/\d/.test(m[1]))){q=cjkNum(m[1]);u=X.cu[m[2]]||'';p=p.slice(0,m.index)}
  p=p.replace(new RegExp('^(?:'+X.lead+')+'),'').replace(new RegExp('(?:'+X.trail+')+$'),'').trim();
  if(!p)return'';return(q!=null?(q===.5?'half':q)+' ':'')+(u?u+' of ':'')+p}).filter(Boolean).join(', ')}
FOOD_LANGS.push('zh','ja');
FLU.zh={w:{cup:'杯',cups:'杯',large:'大',small:'小',medium:'中',slice:'片',slices:'片',piece:'块',pieces:'块',regular:'普通',size:'份量',or:'或',serving:'份',servings:'份',inch:'英寸',inches:'英寸',cooked:'熟',
  can:'罐',cans:'罐',package:'包',container:'盒',fillet:'片',bag:'袋',tablespoon:'汤匙',tablespoons:'汤匙',tbsp:'汤匙',tsp:'茶匙',teaspoon:'茶匙',teaspoons:'茶匙',bottle:'瓶',bottles:'瓶',bite:'口',bites:'口',
  whole:'整个',of:'',egg:'个鸡蛋',eggs:'个鸡蛋',bowl:'碗',bowls:'碗',plate:'盘',plates:'盘',glass:'杯',glasses:'杯',mug:'杯',mugs:'杯',handful:'把',handfuls:'把',scoop:'勺',scoops:'勺',bar:'条',stick:'根',
  portion:'份',portions:'份',shot:'小杯',shots:'小杯',dozen:'打',pinch:'撮',clove:'瓣',cloves:'瓣',head:'颗',bunch:'把',packet:'包',packets:'包',pouch:'袋',box:'盒',carton:'盒',cartons:'盒',half:'半',quarter:'四分之一',
  spoonful:'勺',strip:'条',strips:'条',leaf:'片',leaves:'片',chunk:'块',chunks:'块',cube:'块',cubes:'块',wedge:'块',square:'块',sheet:'张',roll:'个',bun:'个',patty:'个',link:'根',wing:'个鸡翅',ear:'根',with:'配',without:'不加',per:'每'},
 phrase:[[/\bns as to size\b/gi,'份量不详'],[/\bns as to [a-z ]+$/gi,'不详'],[/\bpalm-size portions?\b/g,'手掌大小的一份'],[/\bfist-size portions?\b/g,'拳头大小的一份'],[/\bthumb-size portions?\b/g,'拇指大小的一份'],[/\bguideline amount\b/g,'参考量'],[/\bfl oz\b/g,'液量盎司'],[/\bsnack-size\b/g,'小包装'],[/\bextra-large\b/g,'特大'],[/\bfun size\b/g,'迷你']],
 size:{small:['小','小'],medium:['中','中'],large:['大','大'],big:['大','大']},after:false,gap:'',of:''};
FLX.zh={stop:'的 了 我 吃 喝 过 点 些',neu:'的 熟 生 新 鲜 家 常 做 加 不 和',num:{},unit:{},size:{},syn:{},vdef:{'炒鸡蛋':'Egg, whole, cooked, scrambled','炒蛋':'Egg, whole, cooked, scrambled','鸡蛋':'Egg','蛋':'Egg','咖啡':'Coffee (black)','米饭':'White rice (cooked)','白米饭':'White rice (cooked)','糙米饭':'Brown rice (cooked)','糙米':'Brown rice (cooked)','香蕉':'Banana','牛奶':'2% milk','面包':'Whole-grain bread','吐司':'Bread, wheat, toasted','燕麦':'Instant oatmeal packet','燕麦片':'Instant oatmeal packet','鸡胸肉':'Chicken breast','鸡肉':'Chicken breast','三文鱼':'Salmon','苹果':'Apple','薯条':'French fries','汉堡':'Cheeseburger','披萨':'Pizza (cheese)','意大利面':'Pasta (cooked)','牛油果':'Avocado','橙汁':'Orange juice','可乐':'Soft drink, cola','土豆':'Potato'},solo:'',stem:w=>w,split:'和|跟|还有|然后|以及|再',
 sep:'，、,;；。',ctr:'个|根|杯|碗|片|块|份|只|条|盘|勺|瓶|罐|把|颗|粒|根|串|盒|包',cu:{杯:'cup',碗:'bowl',片:'slice',盘:'plate',勺:'tbsp',瓶:'bottle',罐:'can',把:'handful'},
 lead:'我|今天|早上|中午|晚上|早餐|午餐|晚餐|吃了|喝了|吃|喝|了|还|又|再',trail:'了|吧|啊',prep:(s,X)=>cjkPrep(s,X)};
FLU.ja={w:{cup:'カップ',cups:'カップ',large:'大',small:'小',medium:'中',slice:'枚',slices:'枚',piece:'個',pieces:'個',regular:'普通',size:'サイズ',or:'または',serving:'人前',servings:'人前',inch:'インチ',inches:'インチ',cooked:'調理済み',
  can:'缶',cans:'缶',package:'パック',container:'容器',fillet:'切れ',bag:'袋',tablespoon:'大さじ',tablespoons:'大さじ',tbsp:'大さじ',tsp:'小さじ',teaspoon:'小さじ',teaspoons:'小さじ',bottle:'本',bottles:'本',bite:'口',bites:'口',
  whole:'丸ごと',of:'',egg:'個',eggs:'個',bowl:'杯',bowls:'杯',plate:'皿',plates:'皿',glass:'杯',glasses:'杯',mug:'杯',mugs:'杯',handful:'つかみ',handfuls:'つかみ',scoop:'すくい',scoops:'すくい',bar:'本',stick:'本',
  portion:'人前',portions:'人前',shot:'ショット',shots:'ショット',dozen:'ダース',pinch:'つまみ',clove:'片',cloves:'片',head:'個',bunch:'束',packet:'袋',packets:'袋',pouch:'袋',box:'箱',carton:'パック',cartons:'パック',half:'半分',quarter:'4分の1',
  spoonful:'さじ',strip:'切れ',strips:'切れ',leaf:'枚',leaves:'枚',chunk:'切れ',chunks:'切れ',cube:'個',cubes:'個',wedge:'切れ',square:'切れ',sheet:'枚',roll:'個',bun:'個',patty:'枚',link:'本',wing:'本',ear:'本',with:'付き',without:'なし',per:'あたり'},
 phrase:[[/\bns as to size\b/gi,'サイズ不明'],[/\bns as to [a-z ]+$/gi,'不明'],[/\bpalm-size portions?\b/g,'手のひら大'],[/\bfist-size portions?\b/g,'こぶし大'],[/\bthumb-size portions?\b/g,'親指大'],[/\bguideline amount\b/g,'目安量'],[/\bfl oz\b/g,'液量オンス'],[/\bsnack-size\b/g,'小袋'],[/\bextra-large\b/g,'特大'],[/\bfun size\b/g,'ミニ']],
 size:{small:['小','小'],medium:['中','中'],large:['大','大'],big:['大','大']},after:false,gap:'',of:''};
FLX.ja={stop:'を は が に の で と も 食 飲',neu:'の 生 自 家 製 調 理 済 み 入 り な し',num:{},unit:{},size:{},syn:{},vdef:{'スクランブルエッグ':'Egg, whole, cooked, scrambled','いり卵':'Egg, whole, cooked, scrambled','卵':'Egg','たまご':'Egg','ゆで卵':'Egg','コーヒー':'Coffee (black)','ご飯':'White rice (cooked)','ごはん':'White rice (cooked)','白米':'White rice (cooked)','玄米':'Brown rice (cooked)','玄米ご飯':'Brown rice (cooked)','バナナ':'Banana','牛乳':'2% milk','パン':'Whole-grain bread','トースト':'Bread, wheat, toasted','オートミール':'Instant oatmeal packet','鶏むね肉':'Chicken breast','鶏肉':'Chicken breast','チキン':'Chicken breast','鮭':'Salmon','サーモン':'Salmon','りんご':'Apple','リンゴ':'Apple','フライドポテト':'French fries','ハンバーガー':'Cheeseburger','ピザ':'Pizza (cheese)','パスタ':'Pasta (cooked)','アボカド':'Avocado','オレンジジュース':'Orange juice','コーラ':'Soft drink, cola','じゃがいも':'Potato'},solo:'',stem:w=>w,split:'と|そして|それから|あと|に加えて',
 sep:'、，,;；。',ctr:'個|本|杯|枚|切れ|皿|つ|カップ|人前|口|缶|袋|粒|膳|切',cu:{カップ:'cup',杯:'cup',枚:'slice',切れ:'slice',切:'slice',皿:'plate',缶:'can',膳:'bowl'},
 lead:'今日|朝|昼|夜|朝ごはん|昼ごはん|晩ごはん|朝食|昼食|夕食|私は|わたしは',trail:'を食べました|を飲みました|を食べた|を飲んだ|食べた|飲んだ|を|です|でした|も',prep:(s,X)=>cjkPrep(s,X)};
