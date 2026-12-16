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
