"""Estimates calories, protein and carbs for Wonder dishes by dish type and portion (Wonder publishes no nutrition).
Input: a JSON list of [restaurant-slug, dish, short description, price] read from wonder.com menu pages in a browser
(not kept in the repo). Output: [slug, dish, kcal, protein, carbs, kind, description]; kind is main, b (breakfast),
s (sweet) or x (side or sauce). js/wonder2.js is built from the output."""
import sys
import json,re
rows=json.load(open(sys.argv[1] if len(sys.argv)>1 else 'wonder-menus.json'))
REST={'royal-greens':('Royal Greens','Salads & bowls'),'mr-ds-fried-chicken':("Mr. D's Fried Chicken",'Southern'),'streetbird-by-marcus-samuelsson':('Streetbird','Fried chicken'),'freds-meat-bread':("Fred's Meat & Bread",'Sandwiches'),'alanza-pizza':('Alanza Pizza','Pizza'),'walnut-lane-by-jonathan-waxman':('Walnut Lane','American'),'kin-house':('Kin House','Chinese'),'alanza':('Alanza','Italian'),'burger-baby':('Burger Baby','Burgers'),'yasas-by-michael-symon':('Yasas','Mediterranean'),'room-for-dessert':('Room for Dessert','Desserts'),'bellies':('Bellies','Kids'),'tejas-barbecue':('Tejas Barbecue','BBQ'),'maydan':('Maydan','Middle Eastern'),'limesalt':('Limesalt','Mexican'),'bobby-flay-steak':('Bobby Flay Steak','Steakhouse'),'hanu-poke':('Hanu Poke','Poke'),'chios-taverna-by-michael-symon':('Chios Taverna','Greek'),'the-mainstay-by-marc-murphy':('The Mainstay','American'),'wing-trip':('Wing Trip','Wings'),'detroit-brick-pizza-co':('Detroit Brick Pizza Co.','Pizza'),'di-fara-pizza':('Di Fara Pizza','Pizza'),'sripraphai':('SriPraPhai','Thai'),'el-diez-mexican-bowls':('El Diez','Mexican'),'pop-salad':('Pop Salad','Salads'),'dabba-indian-kitchen':('Dabba Indian Kitchen','Indian'),'blue-ribbon-fried-chicken':('Blue Ribbon Fried Chicken','Fried chicken'),'pizza-mato':('Pizza Mato','Pizza'),'salt-hanks':("Salt Hank's",'Sandwiches'),'happy-tuna':('Happy Tuna','Sushi'),'mighty-quinns':("Mighty Quinn's",'BBQ'),'ess-a-bagel':('Ess-a-Bagel','Bagels'),'best-of-wonder-infinite-makeline':('Best of Wonder','Bowls')}
def price(p):
    m=re.search(r'[\d.]+',p);return float(m.group()) if m else 0
EXCL=re.compile(r'^(24|36|48) piece|party|package|starter pack|bundle|family meal|meal for|baker.s dozen|half dozen|\bset\b$|fruit bowl|berry bowl|1/2 lb|^(espresso|americano|cappuccino|mocha|hot cocoa|snapple|gatorade|chips)$|combo|\+ drink|salad \+ drink|^bowl \+|^main|^steak & side|^steak with|^entr[ée]e|xl dips|the bird \(8|royal tenders|box of mini|ess-a-nova|cream cheese$|^tofu cream cheese$|^(chicken|egg|tuna|whitefish) salad$|sliced nova',re.I)
def est(slug,n,d,p):
    s=(n+' '+d).lower();pr=price(p);N=n.lower()
    def r(k,pt,c,kind='main'):return (k,pt,c,kind)
    # sauces, dips, small sides
    if N in ('pepper steak',):return r(620,40,30)
    if re.search(r'pepper & feta|romesco$',N):return r(200,6,8,'x')
    if N=='raita':return r(110,5,8,'x')
    if re.search(r'^(baba ghanoush|muhammara)$',N):return r(260,5,16,'x')
    if N=='labneh':return r(220,8,8,'x')
    if N=='sauce sampler':return r(250,1,25,'x')
    if re.search(r'pickle|pickled red onions',N):return r(25,0,5,'x')
    if (pr<=3.5 or re.search(r'^(small |side of |extra )',N)) and re.search(r'^(small |side of |extra )|sauce$|mayo$|aioli$|^ranch$|green goddess|hot honey|chutney|^zhug|^harissa$|^toum|^tzatziki|^hummus|eggplant spread|harissa dip|^au jus|pickled ginger|sauce sampler|^marinara$|^queso( blanco)?$|^guacamole$|^tortilla$|^pita$|^flatbread$|^roll$|pickle|pickled red onions|sweet spicy peppers|horseradish|steak sauce|chimichurri$|^labneh|^muhammara|^baba ghanoush',N) or (pr<=1.5 and not re.search(r'nigiri|gunkan|wing$|drumstick',N)):
        if re.search(r'ranch|blue cheese|mayo|aioli|toum|horseradish|goddess',N):return r(180,1,2,'x')
        if re.search(r'hummus|baba|muhammara|labneh',N):return r(200,6,12,'x')
        if re.search(r'tzatziki|raita|eggplant',N):return r(110,4,7,'x')
        if re.search(r'queso',N):return r(200,8,6,'x')
        if re.search(r'guac',N):return r(160,2,9,'x')
        if re.search(r'tortilla|pita|flatbread|roll$',N):return r(200,6,36,'x')
        if re.search(r'honey|bbq|sweet|eel|marinara|red sauce|bulgogi|teriyaki|gold|chutney|steak sauce',N):return r(70,0,16,'x')
        if re.search(r'pickle|onion|ginger|pepper|zhug|harissa|chimichurri|salsa',N):return r(25,0,4,'x')
        if re.search(r'jus',N):return r(20,2,1,'x')
        if re.search(r'sampler',N):return r(250,1,25,'x')
        return r(60,0,6,'x')
    # desserts and bakery
    if slug=='room-for-dessert' or re.search(r'cookie|brownie|pudding|pie by|cupcake|cinnamon|croissant|muffin|danish|black & white|rainbow|parfait|souffl|bunnies|applesauce|fruit cup',N):
        if re.search(r'pudding',N):return r(650,9,90,'s')
        if re.search(r'cupcake',N):return r(420,4,55,'s')
        if re.search(r'brownie',N):return r(450,5,58,'s')
        if re.search(r'pie',N):return r(520,6,62,'s')
        if re.search(r'rainbow',N):return r(700,9,85,'s')
        if re.search(r'black & white',N):return r(450,5,72,'s')
        if re.search(r'croissant',N):return r(300,6,32,'b')
        if re.search(r'muffin',N):return r(450,7,62,'b')
        if re.search(r'danish|cinnamon',N):return r(420,6,55,'b')
        if re.search(r'parfait',N):return r(320,14,45,'b')
        if re.search(r'souffl',N):return r(320,4,42,'x')
        if re.search(r'bunnies',N):return r(140,3,19,'x')
        if re.search(r'applesauce',N):return r(60,0,15,'x')
        if re.search(r'fruit cup',N):return r(120,2,30,'s')
        return r(420,5,55,'s')
    # wings
    m=re.search(r'(\d+)[ -]?piece.*wings|(\d+) piece (soy garlic|buffalo|sriracha)',N)
    if 'wing' in N and not re.search(r'supreme',N):
        k=int((m.group(1) or m.group(2))) if m else (int(re.search(r'(\d+)',s).group(1)) if re.search(r'(\six|(\d+)) .*wing',s) and re.search(r'(\d+)',s) else 6)
        if re.search(r'\bsix\b',s):k=6
        if N=='wing':return r(180,12,6,'x')
        return r(100*k,8*k,3*k+8)
    # fried chicken pieces / buckets
    if re.search(r'bucket|piece (classic|nashville|white|dark|mix)|^breast$|^thigh$|^drumstick$|^tender$|supreme',N):
        if N=='breast':return r(450,40,15,'x')
        if N=='thigh':return r(300,20,10,'x')
        if N=='drumstick':return r(200,15,7,'x')
        if N=='tender':return r(150,12,8,'x')
        if 'supreme' in N:return r(1050,45,90)
        if re.search(r'^8',N):return r(2400,170,80)
        if re.search(r'^4',N):return r(1300,90,45)
        if re.search(r'^2 piece white',N):return r(1000,55,70)
        if re.search(r'^2 piece',N):return r(850,40,70)
    if re.search(r'tenders',N):
        k=3 if re.search(r'three|3',s) else 2
        if 'kids' in N:return r(350,22,22)
        return r(160*k+150,13*k,10*k+15)
    # pizza
    if 'pizza' in N or 'pizza' in s and slug in ('di-fara-pizza','detroit-brick-pizza-co','pizza-mato','alanza-pizza'):
        if 'bagel' in N:return r(450,20,60,'s')
        base={'alanza-pizza':(1050,45,115),'pizza-mato':(1050,45,115),'detroit-brick-pizza-co':(1700,75,160),'di-fara-pizza':(2300,100,240),'burger-baby':(1500,65,140)}.get(slug,(1100,45,120))
        k,pt,c=base;mult=1.15 if re.search(r'pepperoni|sausage|meat|bacon|pig|bbq|chicken|cheeseburger|supreme|ranch',s) else 1.0
        return r(round(k*mult,-1),round(pt*mult),c)
    # burgers, dogs
    if re.search(r'burger|stack|big baby|cry baby|bronco baby|veggie baby|k-bbq burger|cheesesteak',N) and 'pizza' not in N:
        if 'taco' in N:return r(380,18,25)
        if 'cheesesteak' in N:return r(900,48,70)
        dbl=bool(re.search(r'double|stack|big baby',N));veg='veggie' in N
        k=850 if dbl else 600;pt=48 if dbl else 30
        if re.search(r'bacon',s):k+=100;pt+=7
        if re.search(r'queso|crispy onions',s):k+=80
        if veg:k-=80;pt=18
        if re.search(r'kids|lil',N):k,pt=420,22
        if re.search(r'hold the cheese',N):k-=150
        return r(k,pt,42 if not veg else 60)
    if re.search(r'hot dog|cheese dog',N):return r(450 if re.search(r'cheese|cry',N) else 350,13,30)
    if re.search(r'tender dog',N):return r(480,22,42)
    # chicken sandwiches and birds
    if re.search(r'bird$|chicken sandwich|spicy chicken sandwich',N) and 'salad' not in N:
        if 'grill' in N:return r(600,42,45)
        if 'chicken salad' in N:return r(650,30,62)
        return r(700,36,58)
    # fries & fried sides
    if re.search(r'fries',N):
        if 'large' in N:return r(650,8,85,'x')
        if re.search(r'loaded|k-town|cheese|truffle|parmesan|mediterranean|garlic|masala|mexican|chica|togarashi|barbecue|old bay',N):return r(560,10,60,'x')
        return r(420,5,55,'x')
    if re.search(r'onion rings',N):return r(480,6,52,'x')
    if re.search(r'potato chips|matchstick crisps',N):return r(300,4,30,'x')
    if re.search(r'mac & cheese|mac & greens|cavatappi',N):
        if 'kids' in N:return r(420,15,48)
        return r(700 if 'large' in N else 450,18,45,'x')
    # salads
    if ('salad' in N and 'sandwich' not in N) or re.search(r'^(czr|grk|zen|fiesta|glow|hrvst|spcy rnch|byo)$',N):
        if re.search(r'side|kids|house|tomato & cucumber|chickpea salad|super slaw|wakame|seaweed',N) and not re.search(r'chicken|steak|salmon',s):
            return r(220 if not re.search(r'caesar|chickpea',N) else 320,6,18,'x')
        prot=re.search(r'chicken|steak|salmon|tuna|shrimp|egg|bacon|souvlaki|soppressata|tofu',s)
        k=560 if prot else 460
        if re.search(r'cheese|feta|parm|pecan|candied|blue cheese|goat|burrata|bacon',s):k+=60
        return r(k,34 if prot else 13,32)
    # bowls
    if re.search(r'bowl|donburi',N):
        if re.search(r'poke|donburi',N):
            return r(620 if 'tofu' not in N else 580,34 if 'tofu' not in N else 22,78)
        if re.search(r'chicken|steak|carnitas|shrimp|souvlaki|falafel',s):return r(720,40,75)
        return r(620,16,85)
    if re.search(r'wrap|souvlaki|shawarma|roll$|tikka roll|toastie|burrito|quesadilla|tacos',N) and slug!='happy-tuna':
        if 'quesadilla' in N:return r(820,38,62)
        if 'burrito' in N:return r(950,45,105)
        if 'tacos' in N:return r(620,30,55)
        if re.search(r'falafel|cauliflower|vegetable|veggie|paneer|carrots',N):return r(650,20,70)
        return r(720,42,55)
    # sandwiches
    if re.search(r'sandwich|french dip|monte cristo|the pepe|reuben|blt|club|tuna turner|nova|signature favorite|melanie|lova',N):
        if 'french dip' in N:return r(950,58,60)
        if re.search(r'brisket|pastrami|pulled pork|bbq pork|turkey|kick',N):return r(780,45,62)
        return r(680,32,64)
    # bagels
    if 'bagel' in N:
        if 'cream cheese' in N or 'spread' in N:return r(460,13,62,'b')
        if 'sandwich' in N:return r(620,28,64,'b')
        return r(290,11,58,'b')
    if re.search(r'^(morning classic|eggstacy|eggs over avo|novacado|hangry eggs|leo|eggsplaining)$',N):return r(620,28,62,'b')
    # Asian mains
    if re.search(r'fried rice',N):return r(950,32,125)
    if re.search(r'lo mein',N):return r(900,32,115)
    if re.search(r'pad thai',N):return r(950,36,120)
    if re.search(r'drunken',N):return r(850,34,100)
    if re.search(r'curry|masala$|korma|vindaloo|butter (chicken|paneer)|tikka masala',N):
        veg=re.search(r'tofu|paneer|cauliflower|vegetable',N)
        k=700 if re.search(r'panang|green|massaman|korma|butter',N) else 600
        return r(k,18 if veg and 'paneer' not in N else 38 if not veg else 26,35)
    if re.search(r"general tso|sesame chicken|sweet & sour",N):return r(1100,45,120)
    if re.search(r'beef & broccoli',N):return r(620,40,32)
    if re.search(r'green beans',N):return r(220,4,16,'x')
    if re.search(r'karaage',N):return r(800 if 'donburi' in N else 600,38,70 if 'donburi' in N else 25)
    if re.search(r'crispy rice',N):return r(450,14,55)
    if re.search(r'nigiri sampler',N):return r(260,16,32,'s')
    if re.search(r'nigiri|gunkan',N):return r(120,7,16,'x')
    if re.search(r'roll$|roll combo',N) and slug=='happy-tuna':
        if 'combo' in N:return r(1050,45,160)
        if re.search(r'^cucumber roll$|^avocado|cucumber avocado',N):return r(280,5,48)
        if 'california' in N:return r(330,9,50)
        if re.search(r'spicy|lobster|everything|eel|shrimp',N):return r(420,20,50)
        return r(330,17,45)
    if re.search(r'lunch box|roll with us|nigiri galore|hit the combo|happy luxe',N):
        return r({'roll with us set':1150,'nigiri galore set':1250,'hit the combo set':1700,'the happy luxe set':1950}.get(N,750),45,110)
    # big proteins
    if re.search(r'filet',N):return r(650,70,1)
    if re.search(r'ribeye',N):return r(1250,90,0)
    if re.search(r'ny strip',N):return r(1000,95,0)
    if re.search(r'sirloin',N):return r(560,75,0)
    if re.search(r'steak with arugula',N):return r(850,70,8)
    if re.search(r'short rib',N):return r(950,50,40)
    if re.search(r'half chicken|roast chicken|jw chicken',N):return r(720,70,6)
    if re.search(r'salmon',N):return r(520,40,4)
    if re.search(r'sea bass|branzino',N):return r(480,44,10)
    if re.search(r'pork chop',N):return r(650,55,18)
    if re.search(r'chicken parmesan with pasta',N):return r(1500,85,130)
    if re.search(r'parmesan',N) and 'chicken' in N:return r(1000,70,50)
    if re.search(r'eggplant parmesan',N):return r(800,25,70)
    if re.search(r'milanese|piccata|lemon caper',N):return r(700,48,30)
    if re.search(r'kebab',N):return r(650,48,15)
    if re.search(r'brisket$',N):return r(700,60,0)
    if re.search(r'ribs',N):return r(900 if 'spare' in N else 850,60,20)
    if re.search(r'^bbq pork$|^pulled pork$',N):return r(600,45,22)
    if re.search(r'sausage link',N):return r(420,18,3)
    if re.search(r"kick'n chicken$",N):return r(420,38,10)
    if re.search(r'meat sampler',N):return r(1250 if N.startswith('2') else 1750,95 if N.startswith('2') else 135,35)
    if re.search(r'pasta|rigatoni|fettuccine|orecchiette|fusilli',N):
        if 'side' in N:return r(400,13,60,'x')
        if 'kids' in N:return r(420,14,65)
        return r(950 if re.search(r'vodka|alfredo|truffle|bolognese|sausage|pesto',N) else 800,36 if re.search(r'shrimp|sausage|bolognese',N) else 24,110)
    if re.search(r'meatballs',N):return r(520,30,22)
    if re.search(r'kids grilled cheese',N):return r(400,15,35)
    if re.search(r'kids chicken & rice',N):return r(400,25,50)
    # small plates and sides
    SIDES=[(r'biscuits',450,8,50),(r'cornbread',480,6,62),(r'potato salad',350,4,30),(r'beans',320,13,50),(r'slaw',220,1,16),(r'street corn',350,9,40),(r'brussel',260,9,20),(r'mashed',380,5,38),(r'baked potato|baby potatoes',480,12,50),(r'potatoes',320,5,40),(r'broccoli|broccolini|cauliflower',180,6,14),(r'steamed broccoli',60,4,10),(r'veggie sticks',180,2,10),(r'rice$|jeera|basmati',320,6,68),(r'coconut rice',420,6,62),(r'naan',300,9,50),(r'samosa',520,9,62),(r'pakora',420,7,42),(r'spring rolls|egg rolls',380,10,42),(r'dumplings',450,18,48),(r'scallion pancake',450,8,55),(r'hot & sour soup|tom yum',220,12,18),(r'egg drop',130,6,10),(r'miso soup',70,5,6),(r'edamame',220,18,15),(r'garlic knots',450,11,62),(r'mozzarella sticks',620,26,48),(r'cheesy garlic bread',950,35,95),(r'garlic bread|focaccia',420,9,50),(r'burrata',480,22,12),(r'spanakopita',520,15,45),(r'dolmathes',250,4,35),(r'falafel side',420,15,40),(r'spinach artichoke',650,18,40),(r'flatbread',700,30,60),(r'chips & (xl )?(guac|queso)',650,10,62),(r'chips &|tortilla chips|chips \+',380,5,52),(r'queso & chips',700,22,60),(r'spreads|eggplant$',380,9,30),(r'bread pudding',460,8,62),(r'fruit',150,2,38)]
    for pat,k,pt,c in SIDES:
        if re.search(pat,N):
            if re.search(r'xl',N):k,pt,c=k*2.3,pt*2,c*2.3
            if re.search(r'^6-piece',N):k,pt,c=k*2,pt*2,c*2
            return r(round(k,-1),round(pt),round(c),'x')
    if re.search(r'build',N):return r(700,35,70)
    if re.search(r'kids',N):return r(420,18,45)
    return None
out=[];miss=[];skip=0
for slug,n,d,p in rows:
    if EXCL.search(n) or price(p)>=47:skip+=1;continue
    e=est(slug,n,d,p)
    if not e:miss.append((slug,n,d));continue
    k,pt,c,kind=e;out.append([slug,n,int(k),int(pt),int(c),kind,d])
json.dump(out,open(sys.argv[2] if len(sys.argv)>2 else 'wonder-est.json','w'),ensure_ascii=False)
print('kept',len(out),'skipped',skip,'unmatched',len(miss))
for m in miss:print('?',m[0][:12],'|',m[1],'|',m[2][:50])
