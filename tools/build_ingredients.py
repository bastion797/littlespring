import re,json,sys,collections
D='/tmp/sr/ex/package/data/'
def rows(f):
  for line in open(D+f,encoding='latin-1'):
    yield [x.strip('~') for x in line.rstrip('\r\n').split('^')]
des={r[0]:r for r in rows('FOOD_DES.txt')}
SEC={'0100':'Dairy & eggs','0200':'Pantry','0400':'Pantry','0500':'Meat & fish','0600':'Pantry','0700':'Meat & fish','0800':'Grains & bread','0900':'Produce','1000':'Meat & fish','1100':'Produce','1200':'Pantry','1300':'Meat & fish','1400':'Drinks','1500':'Meat & fish','1600':'Pantry','1700':'Meat & fish','1800':'Grains & bread','1900':'Pantry','2000':'Grains & bread','2200':'Frozen','2500':'Pantry'}
BAD=re.compile(r"babyfood|baby food|infant|toddler|usda commodity|school lunch|restaurant|fast food|food service|industrial|commercially prepared|mcdonald|burger king|wendy|kfc|subway|taco bell|pizza hut|domino|papa john|denny|applebee|olive garden|chick-fil|carrabba|t\.g\.i|on the border|cracker barrel|popeyes|formulated bar|meal replacement|separable fat|variety meats|by-products|imitation|ns as to|\bnfs\b|leavening|game meat|alaska native|shortening|whale|seal|walrus|caribou|moose|squirrel|beaver|opossum|raccoon|muskrat|bear,|turtle|frog|emu|ostrich|bison,.*(ground|top|rib|chuck)",re.I)
DROP=[r'broilers or fryers, ',r'meat only, ',r'mature seeds, ',r', without salt',r'separable lean only, ',r'separable lean and fat, ',r', all grades',r'trimmed to 0" fat, ',r', with skin',r', drained solids',r', unenriched',r', enriched',r'fluid, ',r', year round average',r', unprepared']
PREF=[r'^Beverages, ',r'^Spices, ',r'^Nuts, ',r'^Seeds, ',r'^Fish, ',r'^Crustaceans, ',r'^Mollusks, ',r'^Cereals, ',r'^Alcoholic beverage?s?, ',r'^Snacks, ',r'^Sweeteners, ',r'^Leavening agents, ',r'^Vegetables, ',r'^Game meat, ',r'^Lamb, domestic, ',r'^Veal, ',r'^$^']
KD={};out=[];seen=set();cnt=collections.Counter()
for r in rows('ABBREV.txt'):
  nd=r[0];d=des.get(nd)
  if not d:continue
  g=d[1];name=d[2];manu=d[5]
  if g not in SEC or manu or BAD.search(name):continue
  if re.search(r'\b[A-Z]{3,}\b',name.replace('USDA','')) and not re.search(r'\b(NFS|NS)\b',name):continue  # brand names in caps
  if g=='1300' and re.search(r', (select|prime|choice),',name):continue
  if re.search(r'trimmed to 1/[48]"',name):continue
  if re.search(r', with salt\b',name,re.I):continue
  if 'Cereals ready-to-eat' in name or 'Snacks, ' in name and ',' in name[7:] and re.search(r'\b[A-Z][a-z]+\'?s\b',name):continue
  try:kc=float(r[3]);pr=float(r[4] or 0)
  except:continue
  n=name
  mo=re.match(r'Oil, ([^,]+)(,.*)?$',n)
  if mo:n=mo.group(1)+' oil'+(mo.group(2) or '')
  for x in DROP:n=re.sub(x,'',n,flags=re.I)
  for x in PREF:n=re.sub(x,'',n,flags=re.I)
  n=re.sub(r'\s+',' ',n).strip(' ,');n=n[0].upper()+n[1:]
  n=n.replace('"','in').replace('~','')
  if len(n)>70:continue
  for a,b in [('Cabbage, chinese (pak-choi)','Bok choy, pak-choi'),('Onions, spring or scallions','Green onions (scallions)'),('Squash, summer, zucchini','Zucchini'),('Lettuce, cos or romaine','Romaine lettuce'),('Melons, cantaloupe','Cantaloupe'),('Coriander (cilantro) leaves','Cilantro'),('Melons, honeydew','Honeydew melon'),('Peppers, sweet, ','Bell peppers, '),('Beef, ground, ','Ground beef, '),('Pork, cured, bacon','Bacon'),('Cheese, ','Cheese, '),('Egg, whole','Egg, whole'),('Rice, white, ','White rice, '),('Rice, brown, ','Brown rice, '),('Mushrooms, white','Mushrooms, white'),('Eggplant','Eggplant (aubergine)'),('Garbanzo','Garbanzo')]:
    n=n.replace(a,b)
  k=n.lower()
  if k in seen:continue
  seen.add(k)
  gw=r[48] if len(r)>48 else '';gd=r[49] if len(r)>49 else ''
  try:gw=float(gw)
  except:gw=0
  if gw>0 and gd and len(gd)<30:por=gd;f=gw/100
  else:por='100 g';f=1;gw=100
  por=re.sub(r'(?<![\d])\.25\b','1/4',por);por=re.sub(r'(?<![\d])\.5\b','1/2',por);por=re.sub(r'(?<![\d])\.33\b','1/3',por);por=re.sub(r'(?<![\d])\.75\b','3/4',por)
  por=re.sub(r'^1 serving,\s*','',por);por=re.sub(r',?\s+\(',' (',por);por=re.sub(r'\s+',' ',por).strip()
  if por.startswith('('):por='1 serving '+por
  sec=SEC[g]
  if re.search(r'\bfrozen\b',n,re.I) and g in('0900','1100','2200'):sec='Frozen'
  if g=='2200' and sec!='Frozen':sec='Pantry'
  if re.search(r'\bcanned\b',n,re.I) and g in('0900','1100','1500','1600'):sec='Pantry'
  ex=[]
  try:
    g2=float(r[50]);d2=r[51]
    if g2>0 and d2 and len(d2)<30:
      d2=re.sub(r'(?<![\d])\.25\b','1/4',d2);d2=re.sub(r'(?<![\d])\.5\b','1/2',d2);d2=re.sub(r'^1 serving,\s*','',d2);d2=re.sub(r',?\s+\(',' (',d2).strip()
      if d2!=por:ex=[[d2,round(g2,1)]]
  except Exception:pass
  def fl(i):
    try:return float(r[i] or 0)
    except:return 0.0
  cb,fb,sg,ft,na=fl(7),fl(8),fl(9),fl(5),fl(15)
  row=[n,por,round(kc*f),round(pr*f,1),sec,round(gw,1),ex or 0,[round(max(0,cb-fb)*f,1),round(sg*f,1),round(ft*f,1),round(fb*f,1),round(na*f)]]
  out.append(row);KD[n.lower()]=(kc,pr);cnt[g]+=1
print(len(out),dict(cnt),file=sys.stderr)
S=json.dumps(out,ensure_ascii=False,separators=(',',':'))
open('/tmp/srb/ingredients.js','w').write('/* Littlespring ingredient list from the USDA National Nutrient Database for Standard Reference, Release 28 (public domain). [name, portion, kcal, protein g, grocery section] */\nwindow.THRIVE_FOODS2='+S+';\n')
json.dump(out,open('/tmp/srb/sr.json','w'))
