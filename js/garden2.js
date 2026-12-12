/* Littlespring · Sprig's garden, rebuilt: one painted garden with 12 spots, seasonal and holiday looks,
   50 decorations painted into the scene, and 10 expansion areas that grow with your progress. */

/* ================= decorations (main garden) ================= */
const GSPOTS={pond:'Pond',path:'Path',nook:'Bench nook',tree:'Big tree',bed:'Flower bed',fence:'Fence',porch:'Cottage porch',hill:'Hilltop',corner:'Corner',sky:'Sky',visit:'Visitors',veg:'Veg patch'};
// id, spot, name, how you get it ('shop' price | season | holiday)
// earned in other ways than seasons and holidays: [tag label, how to earn it]
const GEARN={lab:['Discovery','Finish an experiment in Dewey’s notebook'],sleep:['Sleep schedule','Keep your usual bedtime 5 nights in a week'],friend:['Friendship','Add a friend']};
const GDECO=[
 ['lilypads','pond','Lily pads & frog',40],['koi','pond','Koi',90],['bridge','pond','Little bridge',160],
 ['pathlanterns','path','Path lanterns',70],['arch','path','Garden arch',220],
 ['bench','nook','Garden bench',50],['swing','nook','Rope swing',110],['hammock','nook','Hammock',140],
 ['birdhouse','tree','Birdhouse',60],['treehouse','tree','Treehouse',300],
 ['tulips','bed','Tulips',30],['roses','bed','Rose bushes',80],
 ['fairylights','fence','Fairy lights',120],['climbingroses','fence','Climbing roses',90],['birdfeeder','fence','Bird feeder',60],
 ['wreath','porch','Door wreath',40],['rocker','porch','Rocking chair',130],
 ['windmill','hill','Windmill',200],['telescope','hill','Telescope',180],
 ['mushrooms','corner','Mushroom ring',25],['stonelantern','corner','Stone lantern',70],
 ['kite','sky','Kite',50],['bunny','visit','Bunny',100],['carrots','veg','Carrot patch',45],
 ['ducklings','pond','Ducklings','spring'],['blossomswing','nook','Blossom swing','spring'],['butterflies','visit','Butterflies','spring'],['nest','tree','Bird’s nest','spring'],
 ['sunflowers','bed','Sunflowers','summer'],['lemonade','porch','Lemonade stand','summer'],['hotairballoon','sky','Hot-air balloon','summer'],['hedgehog','visit','Hedgehog','summer'],
 ['pumpkins','veg','Pumpkin patch','autumn'],['scarecrow','veg','Scarecrow','autumn'],['leafpile','corner','Leaf pile','autumn'],['fox','visit','Fox','autumn'],
 ['snowsprig','corner','Snow-Sprig','winter'],['sled','nook','Sled','winter'],['cardinal','tree','Cardinals','winter'],['icelanterns','path','Ice lanterns','winter'],
 ['sparklers','hill','Sparklers','newyear'],['redlanterns','tree','Red lanterns','lunarny'],['heartbench','nook','Heart bench','valentines'],['clovers','corner','Lucky clovers','stpatricks'],
 ['eggs','visit','Egg basket','springfest'],['bunting','fence','Bunting','july4'],['jackolantern','porch','Jack-o’-lantern','halloween'],['cornucopia','veg','Cornucopia','thanksgiving'],
 ['ornamenttree','corner','Ornament tree','holidays'],['balloons','porch','Birthday balloons','birthday']];
const GD2=id=>GDECO.find(x=>x[0]===id);
const SEASONS=['spring','summer','autumn','winter'];
const HOLI={newyear:'New Year',lunarny:'Lunar New Year',valentines:'Valentine’s',stpatricks:'St. Patrick’s',springfest:'Spring festival',july4:'Independence Day',halloween:'Halloween',thanksgiving:'Thanksgiving',holidays:'Winter holidays',birthday:'Your birthday'};
const LOOKN={default:'Default',spring:'Spring',summer:'Summer',autumn:'Autumn',winter:'Winter',...HOLI};
const SNOWY=new Set(['winter','newyear','holidays']);
const MOTION={swing:'sway',blossomswing:'sway',hammock:'sway',redlanterns:'sway',birdfeeder:'sway',chime:'sway',kite:'kite',hotairballoon:'float',
 bunny:'bob',fox:'bob',hedgehog:'bob',ducklings:'drift',koi:'drift',lilypads:'drift',cardinal:'bob',butterflies:'flutter',nest:'',
 fairylights:'glow',pathlanterns:'glow',icelanterns:'glow',stonelantern:'glow',jackolantern:'glow',sparklers:'glow',ornamenttree:'glow',balloons:'float',windmill:'',
 'meadow-lantern':'glow','meadow-campfire':'glow','trail-lighthouse-lit':'glow','zen-chime':'sway','zen-koi':'drift','well-fountain':'glow','well-dragonflies':'flutter','well-ducks':'drift','well-frog':'bob',
 'animal-bunny':'bob','animal-squirrel':'bob','animal-owl':'bob','animal-hedgehog':'bob','animal-turtle':'bob','animal-fox':'breath','animal-deer':'bob','animal-heron':'bob','animal-badger':'bob','animal-bear':'bob','yard-rope':'sway','yard-sandbag':'sway'};

/* ================= dates: seasons and holidays ================= */
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;return `${y}-${String(mo).padStart(2,'0')}-${String(da).padStart(2,'0')}`}
const LUNAR={2025:'01-29',2026:'02-17',2027:'02-06',2028:'01-26',2029:'02-13',2030:'02-03',2031:'01-23',2032:'02-11',2033:'01-31',2034:'02-19',2035:'02-08'};
function thanksgiving(y){const d=new Date(y,10,1);const off=(4-d.getDay()+7)%7;return iso(new Date(y,10,1+off+21))}
function holidayOn(day){const y=+day.slice(0,4),md=day.slice(5),inR=(a,b)=>day>=a&&day<=b;
 const bd=st.settings.birthday;if(bd&&md===bd)return'birthday';
 if(md>='12-31'||md<='01-02')return'newyear';
 if(LUNAR[y]){const l=y+'-'+LUNAR[y];if(inR(addD(l,-2),addD(l,3)))return'lunarny'}
 if(md>='02-10'&&md<='02-14')return'valentines';if(md>='03-14'&&md<='03-17')return'stpatricks';
 const e=easter(y);if(inR(addD(e,-3),addD(e,1)))return'springfest';
 if(md>='07-01'&&md<='07-04')return'july4';if(md>='10-24'&&md<='10-31')return'halloween';
 const t=thanksgiving(y);if(inR(addD(t,-3),addD(t,3)))return'thanksgiving';
 if(md>='12-18'&&md<='12-30')return'holidays';return null}
function lookNow(){const g=GD(),c=g.look||'auto';if(c!=='auto')return c;return holidayOn(today())||SEASON(today())}

/* ================= state, migration, unlocks ================= */
function gstate(){const g=GD();g.own=g.own||[];g.spot=g.spot||{};g.fresh=g.fresh||[];g.looks=g.looks||[];
 if(!g.v2){ // move over from the first garden
  const MAP={flowers:'tulips',mushroom:'mushrooms',lantern:'pathlanterns',bench:'bench',bunny:'bunny',birdhouse:'birdhouse',fairy:'fairylights',telescope:'telescope',snowsprig:'snowsprig',tulipcrown:'blossomswing',sunflower:'sunflowers',pumpkin:'pumpkins',butterfly:'butterflies'};
  const PRICE={flowers:20,mushroom:25,ladybug:30,lantern:40,bench:50,chime:60,butterfly:70,basket:80,bunny:100,birdhouse:120,fairy:150,telescope:200};
  const old=g.own.slice();g.own=[];g.spot={};let refund=0;
  old.forEach(id=>{const n=MAP[id];if(n){if(!g.own.includes(n))g.own.push(n)}else refund+=PRICE[id]||0});
  g.spent=Math.max(0,(+g.spent||0)-refund);g.own.forEach(id=>{const d=GD2(id);if(d&&!g.spot[d[1]])g.spot[d[1]]=id});g.placed=[];g.v2=1}
 return g}
function gGive(id,why){const g=gstate();if(g.own.includes(id))return false;g.own.push(id);const d=GD2(id);if(d&&!g.spot[d[1]])g.spot[d[1]]=id;g.fresh.push(id);
 setTimeout(()=>toast(`🌱 ${d?d[2]:id} grew into Sprig’s garden${why?' · '+why:''}`),600);return true}
function gardenCheck(){try{const g=gstate();let ch=false;
 // seasonal: each finished quest of this season's event grows one seasonal decoration
 const e=curEvent(),list=GDECO.filter(x=>x[3]===e.s);e.Q.forEach((q,i)=>{if(q.done&&list[i]&&gGive(list[i][0],'event goal done'))ch=true});
 // holidays: visiting during the holiday grows its keepsake, and unlocks that look
 const h=holidayOn(today());if(h){const k=GDECO.find(x=>x[3]===h);if(k&&gGive(k[0],HOLI[h]))ch=true;if(!g.looks.includes(h)){g.looks.push(h);ch=true}}
 const s=SEASON(today());if(!g.looks.includes(s)){g.looks.push(s);ch=true}
 if(ch)save()}catch(x){}}

/* ================= progress numbers for the areas ================= */
function gstats(){const S=sessions(),days=new Set(st.food.map(f=>f.d));
 const steps=(st.hub&&st.hub.steps)||{};let miles=Object.values(steps).reduce((a,v)=>a+(+v||0),0)/2000;st.walks.forEach(w=>{if(!steps[w.d])miles+=(+w.m||0)/20});
 const sleepN=st.sleep.length,good=st.sleep.filter(x=>x.h>=7).length;let run=0,best=0;st.sleep.slice().sort((a,b)=>a.d<b.d?-1:1).forEach((x,i,a)=>{if(x.h>=7&&(i===0||addD(a[i-1].d,1)===x.d&&a[i-1].h>=7))run++;else run=x.h>=7?1:0;best=Math.max(best,run)});
 const med=(typeof medLog==='function'?medLog():st.medit||[]),medMin=med.reduce((a,x)=>a+(+x.m||0),0);
 const W=st.water||{},wg=waterGoal(),waterDays=Object.keys(W).filter(d=>W[d]>=wg).length;
 const moods=st.moods||[],wk={};moods.forEach(m=>{if(!m.m)return;const k=wkStart(m.d);(wk[k]=wk[k]||[]).push(m.m)});const calmWeeks=Object.values(wk).filter(a=>a.reduce((s,v)=>s+v,0)/a.length>=3.8).length;
 const badges=(st.settings.badgeLog||[]).map(b=>b.id);let prs=0;try{prs=prList(liftHistory()).length}catch(e){}
 let streakW=0;try{streakW=streakInfo().n}catch(e){}
 const pt=+st.settings.protT||0;let protWeek=false;if(pt){const ws=wkStart(today()),F=st.food.filter(f=>f.d>=addD(ws,-7)&&f.d<ws),fd=new Set(F.map(f=>f.d)).size;protWeek=fd>=3&&F.reduce((a,f)=>a+(+f.p||0),0)/fd>=pt*.9}
 const hl=st.habitList||[],H=st.habits||{};
 const habitWeeks=hl.map(h=>{const id=h.id||h.k||h;let w=0;for(let i=1;i<=12;i++){const ws=addD(wkStart(today()),-7*i);let n=0;for(let j=0;j<7;j++){const o=H[addD(ws,j)]||{};if(o['u_'+id]||o[id])n++}if(n>=3)w++;else if(i>1)break}return{name:h.n||h.name||String(id),w}});
 const c={workouts:S.length,miles,foodDays:days.size,sleepN,good,sleepRun:best,medN:med.length,medH:medMin/60,waterDays,calmWeeks,badges,prs,streakW,protWeek,habitWeeks,events:Object.keys(GD().ev||{})};
 return c}

/* ================= the 10 expansion areas ================= */
// each: id, name, how it opens (text), open test, layers to show (list), extra html (pieces/stars), note shown under it
const GAREAS=[
 {id:'trail',n:'Walking trail',how:'Walk 10 miles (steps count)',open:c=>c.miles>=10,
  show(c){const L=[];const T=[10,50,150,300,600];let s=0;T.forEach((t,i)=>{if(c.miles>=t)s=i+1});if(s)L.push('trail-'+s);
   const sg=c.miles>=26.2?'marathon':c.miles>=13?'manhattan':c.miles>=10?'10mi':'';if(sg)L.push('trail-sign-'+sg);
   if(c.miles>=250)L.push('trail-picnic');else if(c.miles>=100)L.push('trail-bench');if(c.miles>=500)L.push('trail-lighthouse-lit');return L},
  note:c=>`${c.miles.toFixed(1)} miles walked. ${[[10,'a signpost'],[13,'the Manhattan sign'],[26.2,'the marathon sign'],[100,'a rest bench'],[250,'a picnic'],[500,'the lighthouse lights up']].filter(x=>c.miles<x[0]).slice(0,1).map(x=>`Next at ${x[0]} miles: ${x[1]}.`).join('')}`},
 {id:'badgewalk',n:'Badge walk',how:'Earn 3 badges',open:c=>c.badges.length>=3,show:()=>[],
  extra(c){const P=progress().badges,S=GDATA.slots.stones;return c.badges.slice(0,S.length).map((id,i)=>{const b=P.find(x=>x.id===id)||{},s=S[i],w=s[2]*1.25,v=1+i%3;
   return`<span class="gpc gstone" data-gk="badge" data-gt="${esc((b.t||'Badge')+(b.tl?' · '+b.tl:''))}" data-gh="${esc((b.d||'')+(b.xp?' · +'+b.xp+' XP':''))}" data-gw="${esc(typeof badgeDate==='function'?badgeDate(id):'')}" style="${gpos(s[0]-w/2,s[1]-w*.5,w)}"><img src="img/garden/stone-${v}.webp" alt=""><i>${b.img?`<img src="img/art/badge-${b.img}.webp" alt="">`:esc(b.ic||'🏅')}</i></span>`}).join('')},
  note:c=>`${c.badges.length} badge${c.badges.length===1?'':'s'} on the walk${c.badges.length>27?' (the newest 27 show)':''}.`},
 {id:'orchard',n:'Orchard',how:'Log food on 7 days',open:c=>c.foodDays>=7,
  show(c){const L=[];[['bl',7],['br',30],['fl',60],['fr',120]].forEach(([k,at])=>{if(c.foodDays<at)return;const g=c.foodDays-at;let s=g>=42?3:g>=14?2:1;if(s===3&&c.protWeek)s=4;L.push(`orch-${k}-${s}`)});return L},
  note:c=>`${c.foodDays} days of food logged. Trees are planted at 7, 30, 60 and 120 days, and grow as you keep logging. Fruit shows on weeks you hit your protein goal.`},
 {id:'greenhouse',n:'Greenhouse',how:'Keep a habit 3+ days in a week',open:c=>c.habitWeeks.some(h=>h.w>=1),show:()=>[],
  extra(c){const sp=['fern','tulip','cactus','herb'],P=GDATA.slots.pots;return c.habitWeeks.slice(0,8).map((h,i)=>{const p=P[i],s=Math.min(4,1+h.w),w=p[2]*.95;return`<span class="gpc gplant" data-gk="plant" title="${esc(h.name)}" data-gt="${esc(h.name)}" data-gh="${esc(h.w?`Your habit · kept ${h.w} week${h.w===1?'':'s'} in a row (3+ days a week)`:'Your habit · grows a stage each week you keep it')}" style="${gpos(p[0]+p[2]/2-w/2,p[1]+18-w*1.05,w)}"><img src="img/garden/plant-${sp[i%4]}-${s}.webp" alt="${esc(h.name)}"></span>`}).join('')},
  note:c=>`One plant per habit. Each grows a stage for every week you keep it (3+ days), and pauses, never dies, when you miss.`},
 {id:'meadow',n:'Starry meadow',how:'Log 7 nights of sleep',open:c=>c.sleepN>=7,
  show:c=>[c.sleepRun>=14&&'meadow-lantern',c.good>=30&&'meadow-telescope',c.good>=60&&'meadow-campfire',c.good>=100&&'meadow-shootingstar'].filter(Boolean),
  extra(c){const n=Math.min(c.good,160);let h='';for(let i=0;i<n;i++){const r=k=>((Math.sin((i+1)*(12.9898+k))*43758.5453)%1+1)%1,x=60+r(1)*2280,y=40+r(2)*(i%3?360:230),z=1.5+r(3)*3.5;h+=`<b class="gstar" style="left:${(x/24).toFixed(2)}%;top:${(y/13.5).toFixed(2)}%;width:${z.toFixed(1)}px;height:${z.toFixed(1)}px;animation-delay:-${(r(4)*4).toFixed(2)}s"></b>`}
   for(let i=0;i<Math.min(12,Math.floor(c.good/8));i++){const r=k=>((Math.sin((i+7)*(78.233+k))*43758.5453)%1+1)%1;h+=`<b class="gfly" style="left:${(10+r(1)*80).toFixed(1)}%;top:${(62+r(2)*25).toFixed(1)}%;animation-delay:-${(r(3)*6).toFixed(1)}s"></b>`}return h},
  note:c=>`A star for every good night (7+ hours): ${c.good} so far.`},
 {id:'zen',n:'Zen pond',how:'Meditate 3 times',open:c=>c.medN>=3,
  show(c){const L=[];const s=Math.min(5,Math.max(1,Math.floor(c.medH/2)+ (c.medH>0?1:0)));L.push('zen-cairn-'+s);const lw=c.calmWeeks>=12?3:c.calmWeeks>=4?2:c.calmWeeks>=1?1:0;if(lw)L.push('zen-lotus-'+lw);if(c.medN>=25)L.push('zen-koi');if(c.medN>=50)L.push('zen-chime');return L},
  note:c=>`${c.medH.toFixed(1)} hours of meditation across ${c.medN} sessions. The stone stack grows every 2 hours; lotus flowers open on calm weeks.`},
 {id:'yard',n:'Training yard',how:'Do 3 workouts',open:c=>c.workouts>=3,
  show(c){const n=c.workouts,L=[];if(n>=1)L.push('yard-mat');L.push(n>=150?'yard-sandbag':n>=75?'yard-pullup':null);if(n>=25)L.push('yard-rope');if(n>=200)L.push('yard-wall');L.push(n>=100?'yard-beam':n>=10?'yard-logbench':null);if(n>=50)L.push('yard-tire');return L.filter(Boolean)},
  extra(c){const S=GDATA.slots.shelf;let g=Math.floor(c.prs/100),s=Math.floor((c.prs%100)/10),b=c.prs%10;const T=[...Array(Math.min(g,14)).fill('gold'),...Array(s).fill('silver'),...Array(b).fill('bronze')].slice(0,14);
   return T.map((t,i)=>`<span class="gpc gtrophy" data-gk="trophy" data-gt="${{gold:'Gold',silver:'Silver',bronze:'Bronze'}[t]} trophy" data-gh="${t==='bronze'?'1 personal record':t==='silver'?'10 personal records':'100 personal records'} · ${c.prs} in all" style="${gpos(S[i][0]-26,S[i][1]-84,52)}"><img src="img/garden/trophy-${t}.webp" alt=""></span>`).join('')},
  note:c=>`${c.workouts} workouts and ${c.prs} personal records. New equipment at 10, 25, 50, 75, 100, 150 and 200 workouts; every record adds a trophy (10 bronze make a silver).`},
 {id:'well',n:'Water well',how:'Hit your water goal on 5 days',open:c=>c.waterDays>=5,
  show(c){const L=[],s=Math.min(5,Math.floor(c.waterDays/5));if(s)L.push('well-water-'+s);if(s>=5)L.push('well-frog');if(c.waterDays>=30)L.push('well-dragonflies');if(c.waterDays>=60)L.push('well-ducks');if(c.waterDays>=100)L.push('well-fountain');return L},
  note:c=>`${c.waterDays} days at your water goal. The basin fills every 5 days.`},
 {id:'plaza',n:'Festival plaza',how:'Finish a seasonal event',open:c=>c.events.length>0,
  show:c=>SEASONS.filter(s=>c.events.some(k=>k.startsWith(s))).map(s=>'plaza-'+s),
  extra(){const R=GDATA.slots.rope,got=Object.keys(HOLI).filter(h=>gstate().own.includes((GDECO.find(x=>x[3]===h)||[])[0]));return got.slice(0,R.length).map((h,i)=>`<span class="gpc gflag" data-gk="flag" data-gt="${esc(HOLI[h])} flag" data-gh="Holiday keepsake: you visited on the holiday" style="${gpos(R[i][0]-45,R[i][1]-6,90)};animation-delay:-${i*.4}s"><img src="img/garden/flag-${h}.webp" alt="${esc(HOLI[h])}"></span>`).join('')},
  note:()=>`Booths are decorated when you finish each season’s event; a flag goes up for every holiday keepsake.`},
 {id:'animals',n:'Animal meadow',how:'Keep a 2-week workout streak',open:c=>c.streakW>=2||GD().animalsOpen,
  show(c){if(c.streakW>=2)GD().animalsOpen=1;const A=[['bunny',c.streakW>=2],['squirrel',c.streakW>=4],['owl',c.sleepN>=14],['hedgehog',c.foodDays>=30],['turtle',c.medN>=30],['fox',c.streakW>=8],['deer',c.streakW>=13],['heron',c.waterDays>=100],['badger',c.workouts>=100],['bear',c.streakW>=26]];return A.filter(a=>a[1]).map(a=>'animal-'+a[0])},
  note:c=>`Streak animals stay while your ${c.streakW}-week workout streak lasts, and come back when you start again.`}];

/* ================= drawing ================= */
const gpos=(x,y,w)=>`left:${(x/24).toFixed(3)}%;top:${(y/13.5).toFixed(3)}%;width:${(w/24).toFixed(3)}%`;
function glayer(n,cls){const v=GDATA.layers[n];if(!v)return'';const m=GDATA.move&&GDATA.move[n],x=m?m[0]:v[0],y=m?m[1]:v[1],s=m?m[2]:1;const mo=MOTION[n.replace(/^deco-/,'')]||MOTION[n]||'';
 return`<img class="gl${mo?' m-'+mo:''}${cls?' '+cls:''}" src="img/garden/${n}.webp" alt="" draggable="false" style="${gpos(x,y,v[2]*s)}">`}
function gtint(){const t=typeof homeTime==='function'?homeTime():'day';return`<i class="gtint gt-${t}"></i>`}
function mainPanel(small){const g=gstate(),look=lookNow(),snow=SNOWY.has(look),fresh=new Set(g.fresh);
 const L=Object.values(g.spot).filter(Boolean).map(id=>{const n='deco-'+id+(snow&&GDATA.layers['deco-'+id]?'':'');return glayer('deco-'+id,fresh.has(id)?'grow':'').replace(`img/garden/deco-${id}.webp`,`img/garden/deco-${id}${snow?'-snow':''}.webp`)}).join('');
 return`<div class="gpanel" data-area="main" role="group" aria-label="Sprig’s garden, ${esc(LOOKN[look]||look)} look"><img class="gbase" src="img/garden/garden-${look}.webp" alt="" draggable="false">${L}${small?'':gtint()}
  ${small?'':`${sprigLightSVG(look)}<div class="gsprig2${g.spot.porch==='jackolantern'?' gs-side':''}">${typeof sprigAvatarHTML==='function'?(typeof lsNight==='function'&&lsNight()?sprigAvatarHTML(120).replace('anim-idle.webp',SPRIG_NIGHT):typeof windDown==='function'&&windDown()?sprigAvatarHTML(120).replace('anim-idle.webp',SPRIG_EVE):sprigAvatarHTML(120)):''}</div>`}</div>`}
function areaPanel(a,c){const L=a.show(c).map(n=>glayer(n)).join('');
 return`<div class="gpanel" data-area="${a.id}" role="img" aria-label="${esc(a.n)}"><img class="gbase" src="img/garden/exp-${a.id}.webp" alt="" draggable="false" loading="lazy">${L}${a.extra?a.extra(c):''}${a.id==='meadow'?'':gtint()}</div>`}
// Sprig's lighting in the garden: a gentle color cast measured from each look's painting, plus the time of day
const GLIGHT={"autumn": [1.0, 0.867, 0.727], "birthday": [1.0, 0.994, 0.809], "default": [0.999, 1.0, 0.836], "halloween": [1.0, 0.878, 0.747], "holidays": [1.0, 0.932, 0.957], "july4": [1.0, 0.946, 0.803], "lunarny": [1.0, 0.945, 0.779], "newyear": [1.0, 0.931, 0.964], "spring": [1.0, 0.971, 0.85], "springfest": [1.0, 0.988, 0.818], "stpatricks": [0.971, 1.0, 0.796], "summer": [0.941, 1.0, 0.785], "thanksgiving": [1.0, 0.89, 0.718], "valentines": [1.0, 0.92, 0.773], "winter": [1.0, 0.981, 0.996]};   // light color per look, measured from each painting (multipliers for R, G, B)
const SPRIG_NIGHT='anim-sleepnight.webp',SPRIG_EVE='anim-yawn.webp';   // Sprig asleep in the garden at night, drowsy during wind-down (art pack 12)
const GTIME={dawn:[1,.94,.9],day:[1,1,1],sunset:[1,.84,.72],night:[.58,.64,.86]};
function sprigLight(look){const t=typeof homeTime==='function'?homeTime():'day',a=GLIGHT[look]||GLIGHT.default||[1,1,1],m=GTIME[t]||[1,1,1];return a.map((v,i)=>+(v*m[i]).toFixed(3))}
function sprigLightSVG(look){const[r,g,b]=sprigLight(look);return`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><filter id="glight" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="${r} 0 0 0 0  0 ${g} 0 0 0  0 0 ${b} 0 0  0 0 0 1 0"/></filter></svg>`}
let gArea='main';
function vGarden(){gardenCheck();const g=gstate(),c=gstats(),L=leaves(),look=lookNow(),open=GAREAS.filter(a=>a.open(c)),locked=GAREAS.filter(a=>!a.open(c));
 if(gArea!=='main'&&!open.some(a=>a.id===gArea))gArea='main';const cur=gArea==='main'?null:GAREAS.find(a=>a.id===gArea);
 const spotRow=k=>{const opts=GDECO.filter(d=>d[1]===k&&g.own.includes(d[0]));if(!opts.length)return'';return`<div class="gspotrow"><b>${GSPOTS[k]}</b><div class="scrollx">${opts.map(d=>`<button class="chip" data-act="gspot" data-k="${k}" data-id="${d[0]}" aria-pressed="${g.spot[k]===d[0]}">${esc(d[2])}</button>`).join('')}<button class="chip" data-act="gspot" data-k="${k}" data-id="" aria-pressed="${!g.spot[k]}">Empty</button></div></div>`};
 const shop=GDECO.filter(d=>typeof d[3]==='number'),earn=GDECO.filter(d=>typeof d[3]==='string');
 const thumb=d=>{const own=g.own.includes(d[0]),v=GDATA.layers['deco-'+d[0]];return`<div class="gitem${own?' own':''}${!own&&typeof d[3]==='string'?' locked':''}"><div class="gface"><img src="img/garden/deco-${d[0]}.webp" alt="" loading="lazy"></div><b>${esc(d[2])}</b><span class="lab">${esc(GSPOTS[d[1]])}${typeof d[3]==='string'?' · '+esc(GEARN[d[3]]?GEARN[d[3]][0]:SEASONS.includes(d[3])?LOOKN[d[3]]+' event':HOLI[d[3]]):''}</span>
  ${own?`<span class="lab" style="font-weight:700">✓ In your garden</span>`:typeof d[3]==='number'?`<button class="pri" data-act="gbuy2" data-id="${d[0]}" ${L<d[3]?'disabled':''}>🍃 ${d[3]}</button>`:`<span class="lab">🔒 ${GEARN[d[3]]?GEARN[d[3]][1]:SEASONS.includes(d[3])?'Finish a goal in the '+LOOKN[d[3]].toLowerCase()+' event':'Visit on '+HOLI[d[3]]}</span>`}</div>`};
 $('#view').innerHTML=`<div class="wrap"><h1>Sprig’s garden</h1>
 <div class="garea-chips scrollx" role="group" aria-label="Garden areas"><button class="chip" data-act="garea" data-a="main" aria-pressed="${gArea==='main'}">🏡 Garden</button>${open.map(a=>`<button class="chip" data-act="garea" data-a="${a.id}" aria-pressed="${gArea===a.id}">${esc(a.n)}</button>`).join('')}${locked.length?`<span class="lab" style="align-self:center;white-space:nowrap">+${locked.length} to discover</span>`:''}</div>
 <div class="gscroll" id="gscroll">${cur?areaPanel(cur,c):mainPanel()}</div>
 <p class="lab gpanhint">${'ontouchstart' in window?'Drag sideways to look around, and tap things to see what they are.':''} ${cur?esc(cur.note(c)):`Look: ${esc(LOOKN[look]||look)}${(g.look||'auto')==='auto'?' (follows the season and holidays)':''}.`}</p>
 ${cur?'':`<div class="card wide gbank"><div><div class="lab">Your leaves</div><div class="gleaves">🍃 ${L.toLocaleString()}</div></div><p class="lab" style="margin:0;flex:1;min-width:180px">1 leaf for every 10 XP. Seasonal decorations grow in when you finish event goals, and holiday keepsakes when you visit on the day.</p></div>
 <div class="card wide"><h3>Garden look</h3><div class="scrollx" style="margin-top:6px">${['auto','default',...SEASONS,...Object.keys(HOLI)].filter(k=>k==='auto'||k==='default'||g.looks.includes(k)).map(k=>`<button class="chip" data-act="glook" data-k="${k}" aria-pressed="${(g.look||'auto')===k}">${k==='auto'?'Auto':esc(LOOKN[k])}</button>`).join('')}</div><p class="lab" style="margin:6px 0 0">More looks unlock as the seasons and holidays come around.</p>
  <label class="f" style="margin-top:8px"><span>Your birthday (for a garden surprise)</span><input type="text" id="gbday" inputmode="numeric" placeholder="MM-DD" value="${esc(st.settings.birthday||'')}" maxlength="5"></label></div>
 ${Object.keys(GSPOTS).some(k=>GDECO.some(d=>d[1]===k&&g.own.includes(d[0])))?`<div class="card wide"><h3>Choose what goes in each spot</h3>${Object.keys(GSPOTS).map(spotRow).join('')}</div>`:''}
 <h2 style="margin:18px 0 8px">Garden shop</h2><div class="gshop">${shop.map(thumb).join('')}</div>
 <h2 style="margin:18px 0 8px">Earned decorations</h2><div class="gshop">${earn.map(thumb).join('')}</div>
 ${eventCardHTML(true)}`}
 ${locked.length?`<div class="card wide"><h3>Areas to discover</h3>${locked.map(a=>`<p style="margin:6px 0"><b>${esc(a.n)}</b> <span class="lab">· ${esc(a.how)}</span></p>`).join('')}</div>`:''}</div>`;
 requestAnimationFrame(()=>{const s=document.getElementById('gscroll');if(s){const p=s.firstElementChild;if(p)s.scrollLeft=(p.offsetWidth-s.clientWidth)/2}
  if(g.fresh.length){setTimeout(()=>{g.fresh=[];save()},2200)}})}
function gardenCardHTML(){if(!st.garden&&leaves()<20)return'';return`<a class="card wide gcard" href="#garden" aria-label="Open Sprig’s garden"><div class="gcard-scene">${mainPanel(true)}</div><div class="gcard-t"><b>Sprig’s garden</b><span class="lab">🍃 ${leaves().toLocaleString()} leaves · tap to visit</span></div></a>`}
function gardenDecoHTML(){return''}

/* seasonal event: each goal grows one decoration; finishing all decorates the plaza booth */
function eventCardHTML(full){const e=curEvent(),N=EVN[e.s],n=e.Q.filter(q=>q.done).length,list=GDECO.filter(x=>x[3]===e.s);
 const left=Math.max(0,Math.ceil((new Date(e.to+'T23:59')-new Date())/864e5));if(!full&&e.got)return'';
 return`<div class="card wide evcard ev-${e.s}"><div class="ex-top"><div><div class="lab">${N[1]} Seasonal event · ${left} day${left===1?'':'s'} left</div><h3 style="margin:2px 0 0">${N[0]}</h3></div><span class="evn">${n}/${e.Q.length}</span></div>
 <p class="lab" style="margin:4px 0 8px">${esc(N[2])} Each goal grows a ${e.s} decoration in Sprig’s garden. Finish all four for a badge, 🍃 100 leaves and a decorated festival booth.</p>
 ${e.Q.map((q,i)=>`<div class="evq${q.done?' done':''}"><span>${q.done?'✓':'○'} ${esc(q.t)}${list[i]?` <span class="lab">→ ${esc(list[i][2])}</span>`:''}</span><span class="lab">${q.v.toLocaleString()} / ${q.goal.toLocaleString()}</span><div class="lbar"><i style="width:${Math.round(q.v/q.goal*100)}%"></i></div></div>`).join('')}
 ${e.got?`<p style="margin:10px 0 0;font-weight:700">🎉 Event complete!</p>`:full?'':`<a href="#garden" class="lab" style="display:inline-block;margin-top:8px">See Sprig’s garden ›</a>`}</div>`}
function eventCheck(){try{gardenCheck();const e=curEvent(),g=GD();if(!e.done||g.ev[e.id])return;g.ev[e.id]=today();g.bonus=(+g.bonus||0)+100;save();try{sfx('sfx-goal',.8)}catch(x){}
 setTimeout(()=>toast(`🎉 ${EVN[e.s][0]} complete! +100 leaves, and the ${e.s} booth is decorated`),300)}catch(x){}}

V0.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='garea'){gArea=b.dataset.a;render();return}
 if(a==='glook'){gstate().look=b.dataset.k;save();render();return}
 if(a==='gspot'){const g=gstate();g.spot[b.dataset.k]=b.dataset.id||null;if(b.dataset.id)g.fresh=[b.dataset.id];save();render();return}
 if(a==='gbuy2'){const d=GD2(b.dataset.id),g=gstate();if(!d||g.own.includes(d[0]))return;if(leaves()<d[3]){toast('Not enough leaves yet');return}
  if(!await ask(`Get the ${d[2]} for 🍃 ${d[3]}? It grows into the ${GSPOTS[d[1]].toLowerCase()}.`,'Get it'))return;g.spent=(+g.spent||0)+d[3];g.own.push(d[0]);g.spot[d[1]]=d[0];g.fresh=[d[0]];save();try{sfx('sfx-sparkle',.7)}catch(x){}
  gArea='main';render();scrollTo({top:0,behavior:'smooth'});return}});
V0.addEventListener('change',e=>{if(e.target.id!=='gbday')return;const v=e.target.value.trim();if(!v){delete st.settings.birthday;save();return}const m=v.match(/^(\d{1,2})[-/](\d{1,2})$/);if(!m||+m[1]>12||+m[2]>31){toast('Type your birthday as month-day, like 07-21');return}st.settings.birthday=String(m[1]).padStart(2,'0')+'-'+String(m[2]).padStart(2,'0');save();toast('Saved. Sprig will remember 🎂')});
