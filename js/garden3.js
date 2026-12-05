/* Littlespring · Tap things in the garden: everything you've earned says what it is and how you got it,
   it gives a little bounce, and Dewey reacts when you tap him. */

const SEASONN={spring:'Spring',summer:'Summer',autumn:'Autumn',winter:'Winter'};
const ANIMALN={bunny:['Bunny','Comes with a 2-week workout streak'],squirrel:['Squirrel','A 4-week workout streak'],owl:['Owl','14 nights of sleep logged'],hedgehog:['Hedgehog','30 days of food logged'],
 turtle:['Turtle','30 meditation sessions'],fox:['Fox','An 8-week workout streak'],deer:['Deer','A 13-week workout streak'],heron:['Heron','100 days at your water goal'],badger:['Badger','100 workouts'],bear:['Bear','A 26-week workout streak']};

// what a picture in the garden is, and how you earned it
function gInfo(n,c){let m;
 if((m=n.match(/^deco-(.+?)(-snow)?$/))){const d=GD2(m[1]);if(!d)return null;const how=typeof d[3]==='number'?`Bought in the shop for ${d[3]} 🍃`:SEASONN[d[3]]?`Prize for finishing a goal in the ${SEASONN[d[3]]} event`:HOLI[d[3]]?`${HOLI[d[3]]} keepsake: you visited on the holiday`:'';return[d[2],how+` · ${GSPOTS[d[1]]||''}`]}
 if((m=n.match(/^trail-(\d)$/)))return['Walking trail',`Grows as you walk: ${[10,50,150,300,600][+m[1]-1]}+ miles. You’ve walked ${c.miles.toFixed(1)}.`];
 if((m=n.match(/^trail-sign-(.+)$/)))return[{['10mi']:'10-mile signpost',manhattan:'Manhattan sign',marathon:'Marathon sign'}[m[1]]||'Signpost',{['10mi']:'10 miles walked',manhattan:'13 miles walked, the length of Manhattan',marathon:'26.2 miles walked, a whole marathon'}[m[1]]||''];
 if(n==='trail-bench')return['Rest bench','100 miles walked'];if(n==='trail-picnic')return['Picnic spot','250 miles walked'];if(n==='trail-lighthouse-lit')return['Lighthouse, lit up','500 miles walked!'];
 if((m=n.match(/^orch-(..)-(\d)$/))){const at={bl:7,br:30,fl:60,fr:120}[m[1]];return[+m[2]===4?'Fruit tree with fruit':'Fruit tree',`Planted at ${at} days of food logging; grows as you keep logging${+m[2]===4?'. Fruit shows on weeks you hit your protein goal':''}. You’ve logged ${c.foodDays} days.`]}
 if(n==='meadow-lantern')return['Lantern','14 good nights of sleep in a row'];if(n==='meadow-telescope')return['Telescope','30 good nights (7+ hours)'];
 if(n==='meadow-campfire')return['Campfire','60 good nights'];if(n==='meadow-shootingstar')return['Shooting star','100 good nights'];
 if((m=n.match(/^zen-cairn-(\d)$/)))return['Stone stack',`Grows every 2 hours of meditation. You’re at ${c.medH.toFixed(1)} hours.`];
 if((m=n.match(/^zen-lotus-(\d)$/)))return['Lotus flowers',`Open on calm weeks: ${c.calmWeeks} so far`];if(n==='zen-koi')return['Koi','25 meditation sessions'];if(n==='zen-chime')return['Wind chime','50 meditation sessions'];
 if(n.startsWith('yard-')){const Y={mat:['Exercise mat',1],logbench:['Log bench',10],rope:['Climbing rope',25],tire:['Training tire',50],pullup:['Pull-up bar',75],beam:['Balance beam',100],sandbag:['Sandbag',150],wall:['Climbing wall',200]}[n.slice(5)];return Y?[Y[0],`${Y[1]} workout${Y[1]===1?'':'s'}. You’ve done ${c.workouts}.`]:null}
 if((m=n.match(/^well-water-(\d)$/)))return['Well water',`Fills every 5 days at your water goal. You’re at ${c.waterDays} days.`];
 if(n==='well-frog')return['Frog','25 days at your water goal'];if(n==='well-dragonflies')return['Dragonflies','30 days at your water goal'];if(n==='well-ducks')return['Ducks','60 days at your water goal'];if(n==='well-fountain')return['Fountain','100 days at your water goal'];
 if((m=n.match(/^plaza-(.+)$/)))return[`${SEASONN[m[1]]||m[1]} booth`,`You finished the ${SEASONN[m[1]]||m[1]} event`];
 if((m=n.match(/^animal-(.+)$/))&&ANIMALN[m[1]])return ANIMALN[m[1]];
 return null}

/* ---------- finding what you tapped (only the painted part of a picture counts, not its see-through edges) ---------- */
const GHIT={};
function gOpaque(img,x,y){const src=img.currentSrc||img.src;let h=GHIT[src];
 if(!h){if(!img.complete||!img.naturalWidth)return true;const W=Math.min(300,img.naturalWidth),H=Math.round(W*img.naturalHeight/img.naturalWidth),cv=document.createElement('canvas');cv.width=W;cv.height=H;
  try{const g=cv.getContext('2d',{willReadFrequently:true});g.drawImage(img,0,0,W,H);h=GHIT[src]={W,H,d:g.getImageData(0,0,W,H).data}}catch(e){return true}}
 const r=img.getBoundingClientRect();if(!r.width)return false;const px=Math.floor((x-r.left)/r.width*h.W),py=Math.floor((y-r.top)/r.height*h.H);
 if(px<0||py<0||px>=h.W||py>=h.H)return false;
 // a little forgiveness for small fingers: check a few pixels around the spot
 for(const[dx,dy]of[[0,0],[3,0],[-3,0],[0,3],[0,-3]]){const qx=Math.min(h.W-1,Math.max(0,px+dx)),qy=Math.min(h.H-1,Math.max(0,py+dy));if(h.d[(qy*h.W+qx)*4+3]>40)return true}return false}
function gPick(panel,x,y){const C=[...panel.querySelectorAll('img.gl,.gpc,.gdewey')].reverse();
 for(const el of C){const img=el.tagName==='IMG'?el:el.querySelector('img');if(!img)continue;const r=img.getBoundingClientRect();if(x<r.left||x>r.right||y<r.top||y>r.bottom)continue;if(gOpaque(img,x,y))return el}
 return null}

/* ---------- the little info bubble ---------- */
let gTipT=null;
function gTip(x,y,title,how){let t=document.getElementById('gtip');if(!t){t=document.createElement('div');t.id='gtip';t.setAttribute('role','status');document.body.appendChild(t)}
 t.innerHTML=`<b>${esc(title)}</b>${how?`<span>${esc(how)}</span>`:''}`;t.hidden=false;t.style.left='0px';t.style.top='0px';
 const w=t.offsetWidth,h=t.offsetHeight,L=Math.max(8,Math.min(innerWidth-w-8,x-w/2)),T=y-h-18>60?y-h-18:y+22;t.style.left=L+'px';t.style.top=T+'px';t.classList.toggle('below',T>y);
 t.style.setProperty('--ax',Math.max(14,Math.min(w-14,x-L))+'px');clearTimeout(gTipT);gTipT=setTimeout(()=>{t.hidden=true},5500)}
function gTipHide(){const t=document.getElementById('gtip');if(t)t.hidden=true}
function gPoke(el){el.classList.remove('gpoke');void el.offsetWidth;el.classList.add('gpoke');el.addEventListener('animationend',()=>el.classList.remove('gpoke'),{once:true});try{buzz(8)}catch(e){}}

/* ---------- Dewey in the garden ---------- */
const DEWG=['Look how much your garden has grown!','I’m reading about rare flowers. Sprig wants a sunflower.','Every leaf here came from something you did.','Tap the things you’ve earned and I’ll tell you about them.','Shh… I think the frog is napping.','Sprig and I love it here.'];
const DEWN=['Mmm… five more minutes…','Zzz… is it morning yet?','*yawn* The stars are pretty tonight…','Sprig’s asleep too. Shh…'];
let dewT=null;
function dewTap(el,x,y){const night=typeof buddyNight==='function'&&buddyNight(),moves=night?['talk-sleepy']:['wave','cheer','talk-garden','think'],m=moves[Math.floor(Math.random()*moves.length)];
 const L=night?DEWN:DEWG;gTip(x,y,BUDDY,L[Math.floor(Math.random()*L.length)]);gPoke(el);
 const rest=night?'sleep':'read';el.src=buddyArt(m==='talk-garden'&&!(BUDDY_HAVE&&BUDDY_HAVE.has('talk-garden'))?'talk':m);clearTimeout(dewT);dewT=setTimeout(()=>{el.src=buddyArt(rest)},night?3200:2600)}

/* ---------- taps ---------- */
V0.addEventListener('click',e=>{if(tab!=='garden')return;const panel=e.target.closest('.gpanel');if(!panel||e.target.closest('button,a,.sprig-av,.gbonus'))return;
 const x=e.clientX,y=e.clientY,el=gPick(panel,x,y);if(!el){gTipHide();return}
 if(el.classList.contains('gdewey'))return dewTap(el,x,y);
 let title=el.dataset.gt,how=el.dataset.gh;
 if(!title&&el.tagName==='IMG'){const n=(el.getAttribute('src')||'').split('/').pop().replace(/\.webp.*$/,'');const I=gInfo(n,gstats());if(I){title=I[0];how=I[1]}}
 if(!title)return gTipHide();gPoke(el);gTip(x,y,title,how)});
document.addEventListener('scroll',gTipHide,true);
{const _r=render;render=function(){gTipHide();return _r.apply(this,arguments)}}
