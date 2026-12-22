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

/* ---------- the card: Dewey tells you about it, with things you can do ---------- */
// Dewey's line about what you tapped: a proper sentence for each kind of thing, with its name capitalized
const gTC=t=>String(t).replace(/(^|[\s(“"-])([a-z])/g,(m,p,c)=>p+c.toUpperCase()).replace(/\b(And|Of|The|In|On|For|To|A|An)\b(?!$)/g,(w,x,i)=>i?w.toLowerCase():w);
const GAREAN={trail:'walking trail',orchard:'orchard',greenhouse:'greenhouse',meadow:'starry meadow',zen:'zen pond',yard:'training yard',well:'water well',plaza:'festival plaza',animals:'animal meadow',badgewalk:'badge walk'};
function dewLine(o){const N=gTC(o.title||''),pick=L=>L[Math.floor(Math.random()*L.length)],night=typeof buddyNight==='function'&&buddyNight();
 if(night)return pick([`*yawn*… that’s your ${N}… so cozy…`,`Mm… your ${N}… I love it… zzz…`]);
 switch(o.kind){
  case'badge':return pick([`Oh, that’s your badge, “${N}”! You earned it.`,`Look, it’s your “${N}” badge! That one took work.`]);
  case'plant':return pick([`That’s your ${N} plant! It grows every week you keep that habit.`,`Your ${N} plant is coming along nicely!`]);
  case'trophy':return pick([`A ${N}! That’s for your personal records.`,`Look at that shine: your ${N} for personal records!`]);
  case'flag':return`That’s your ${N}, a keepsake from the holiday!`;
  case'deco':return pick([`Oh, that’s your ${N}! It looks great here.`,`I love your ${N}. Good choice!`]);
  case'animal':return pick([`Oh look, it’s your ${N}! It came to visit.`,`Shh… your ${N} is here! Isn’t it cute?`]);
  default:return pick([`That’s your ${N} in the ${GAREAN[o.area]||'garden'}!`,`Oh, the ${N}! You earned that in the ${GAREAN[o.area]||'garden'}.`])}}
let gCardT=null;
function gCard(o){let c=document.getElementById('gcard');const V=document.getElementById('view');if(!c||!V.contains(c)){c=document.createElement('div');c.id='gcard';c.setAttribute('role','dialog');c.setAttribute('aria-label','About this');V.appendChild(c)}
 const night=typeof buddyNight==='function'&&buddyNight(),pose=night?'talk-sleepy':(typeof BUDDY_HAVE!=='undefined'&&BUDDY_HAVE.has('talk-garden')?'talk-garden':'talk');
 const say=o.say||(o.title?dewLine(o):'');
 c.innerHTML=`<div class="gc-top"><img src="${buddyArt(pose)}" alt="" class="gc-dew"><div class="gc-say"><span class="gc-who">${esc(BUDDY)}</span>${esc(say)}</div><button type="button" class="ghost gc-x" data-gc="x" aria-label="Close">✕</button></div>
  ${o.title?`<div class="gc-body"><b>${esc(o.title)}</b>${o.how?`<span>${esc(o.how)}</span>`:''}${o.when?`<span class="gc-when">Earned ${esc(o.when)}</span>`:''}</div>`:''}${o.acts?`<div class="gc-acts">${o.acts}</div>`:''}`;
 c.hidden=false;c.classList.remove('in');void c.offsetWidth;c.classList.add('in');clearTimeout(gCardT);if(!o.acts)gCardT=setTimeout(()=>{c.hidden=true;helperRestDew()},9000)}
function gTipHide(){const c=document.getElementById('gcard');if(c&&!c.hidden){c.hidden=true;return true}return false}
function helperRestDew(){}
document.addEventListener('click',e=>{if(e.target.closest('#gcard [data-gc=x]'))gTipHide()});
// actions for a decoration: put it away, or swap in another one you own for the same spot
function decoActs(id){const d=GD2(id);if(!d)return'';const g=gstate(),alt=GDECO.filter(x=>x[1]===d[1]&&x[0]!==id&&g.own.includes(x[0]));
 return `${alt.slice(0,3).map(x=>`<button class="chip" data-act="gspot" data-k="${d[1]}" data-id="${x[0]}">Swap for ${esc(x[2])}</button>`).join('')}<button class="chip" data-act="gspot" data-k="${d[1]}" data-id="">Put away</button>`}
const GGO={trail:['Track a walk','startwalk'],orchard:['Log food','food'],greenhouse:['Your habits','habits'],meadow:['Log sleep','sleep'],zen:['Meditate','breathe'],yard:['Start a workout','workout'],well:['Add water','qawater'],badgewalk:['See your badges','progress']};
function gPoke(el){el.classList.remove('gpoke');void el.offsetWidth;el.classList.add('gpoke');el.addEventListener('animationend',()=>el.classList.remove('gpoke'),{once:true});try{buzz(8)}catch(e){}}

/* ---------- Dewey in the garden ---------- */
const DEWG=['Hi! Look how much your garden has grown!','I’m reading about rare flowers. Sprig really wants a sunflower.','Every leaf in this garden came from something you did.','Tap anything you’ve earned and I’ll tell you about it.','Sprig’s roof is my favorite reading spot.','Sprig and I love it here. Thanks for growing it!'];
const DEWN=['Mmm… five more minutes…','Zzz… is it morning yet?','*yawn* The stars are pretty tonight…','Sprig’s asleep too. Shh…'];
let dewT=null;
function dewTap(el,x,y){const night=typeof buddyNight==='function'&&buddyNight(),moves=night?['talk-sleepy']:['wave','cheer','talk-garden','think'],m=moves[Math.floor(Math.random()*moves.length)];
 const L=night?DEWN:DEWG;gCard({say:L[Math.floor(Math.random()*L.length)]});gPoke(el);
 const rest=night?'sleep':'read';el.src=buddyArt(m==='talk-garden'&&!(BUDDY_HAVE&&BUDDY_HAVE.has('talk-garden'))?'talk':m);clearTimeout(dewT);dewT=setTimeout(()=>{el.src=buddyArt(rest)},night?3200:2600)}

/* ---------- taps ---------- */
V0.addEventListener('click',e=>{if(tab!=='garden')return;const panel=e.target.closest('.gpanel');if(!panel||e.target.closest('button,a,.sprig-av,.gbonus'))return;
 const x=e.clientX,y=e.clientY,el=gPick(panel,x,y);if(!el){gTipHide();return}
 if(el.classList.contains('gdewey'))return dewTap(el,x,y);
 let title=el.dataset.gt,how=el.dataset.gh;
 if(!title&&el.tagName==='IMG'){const n=(el.getAttribute('src')||'').split('/').pop().replace(/\.webp.*$/,'');const I=gInfo(n,gstats());if(I){title=I[0];how=I[1]}}
 if(!title)return gTipHide();gPoke(el);if(el.tagName==='IMG'&&typeof gEarned==='function'){const e2=gEarned((el.getAttribute('src')||'').split('/').pop().replace(/\.webp.*$/,''));if(e2)how=(how?how+' · ':'')+e2}
 const n=el.tagName==='IMG'?(el.getAttribute('src')||'').split('/').pop().replace(/\.webp.*$/,''):'',m=n.match(/^deco-(.+?)(-snow)?$/),area=panel.dataset.area,go=GGO[area];
 gCard({title,how,when:el.dataset.gw||'',area,kind:el.dataset.gk||(m?'deco':/^animal-/.test(n)?'animal':'area'),acts:m?decoActs(m[1]):go?`<button class="chip" data-gc="go" data-h="${go[1]}">${esc(go[0])}</button>`:''})});
document.addEventListener('click',e=>{const b=e.target.closest('#gcard [data-gc=go]');if(!b)return;gTipHide();location.hash=b.dataset.h});
{const _r=render;render=function(){gTipHide();return _r.apply(this,arguments)}}
// Back closes the card (backInside is defined by a script that loads later)
addEventListener('DOMContentLoaded',()=>{const _b=backInside;backInside=function(){return gTipHide()||_b()}});

/* ---------- Sprig talks when you tap him (anywhere but Home, which has its own bubble) ---------- */
const SPRIGG=['Welcome to my garden!','Dewey reads to me every day.','Every leaf here is from something you did!','Hehe, that tickles!','Look how much we’ve grown!','I wonder what we’ll plant next…','The flowers say hi!','You showed up. That counts.'];
const SPRIGN=['*yawn*… is it bedtime already?','Zzz… oh! Hi… still up?','Mm… the stars are out…','Night night… see you tomorrow…'];
let sprigSayT=null;
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=sprigtap]');if(!b||b.closest('.sprighero'))return;
 const night=typeof lsNight==='function'&&lsNight(),L=night?SPRIGN:tab==='garden'?SPRIGG:SPRIG_SAY;let q=b.querySelector('.sprig-say');
 if(!q){q=document.createElement('span');q.className='sprig-say';q.setAttribute('role','status');b.appendChild(q)}
 q.textContent=L[Math.floor(Math.random()*L.length)];q.style.setProperty('--dx','0px');q.classList.remove('on');void q.offsetWidth;q.classList.add('on');requestAnimationFrame(()=>bubbleFit(q));clearTimeout(sprigSayT);sprigSayT=setTimeout(()=>q.classList.remove('on'),3800)});

/* keep a speech bubble on screen: slide it sideways (its tail stays pointing at the speaker) */
function bubbleFit(q){if(!q)return;q.style.setProperty('--dx','0px');const r=q.getBoundingClientRect(),W=document.documentElement.clientWidth;
 let lo=8,hi=W-8;const box=q.closest('.hero,.card,.gscroll,#wpanel');if(box&&getComputedStyle(box).overflow!=='visible'){const b=box.getBoundingClientRect();lo=Math.max(lo,b.left+6);hi=Math.min(hi,b.right-6)}
 let dx=0;if(r.left<lo)dx=lo-r.left;else if(r.right>hi)dx=hi-r.right;q.style.setProperty('--dx',Math.round(dx)+'px')}
