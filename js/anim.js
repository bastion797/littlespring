/* Littlespring · art animations: Sprig loops, one-shot sprite clips, splash, growth stages, living sunrise header */
const ANIM={"anim-splash":{w:512,h:512,d:[150,150,150,150,150,150,150,150,150,150,150,150,150,150,150,600]},"anim-meditate":{w:400,h:400,d:[360,360,360,360,360,360,360,360,360,360,360,360,360,360,360]},"anim-water":{w:400,h:400,d:[95,95,95,95,95,95,95,95,95,95,95,95,95,95,450]},"anim-treat":{w:560,h:420,d:[115,115,115,115,115,115,115,115,115,115,115,115,115,115,450]},"anim-flag":{w:400,h:400,d:[105,105,105,105,105,105,105,105,105,105,105,105,105,105,450]}};
const RM=()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){return false}};
const animImg=(n,cls,style,alt)=>`<img src="img/art/${n}${RM()?'-poster':''}.webp" alt="${alt||''}" class="${cls||''}" style="${style||''}" draggable="false">`;
function spriteDiv(n,size,id){const a=ANIM[n];return `<div ${id?`id="${id}"`:''} class="sprite" style="width:${size}px;height:${Math.round(size*a.h/a.w)}px;background-image:url(img/art/${n}-sprite.webp);background-size:${a.d.length*100}% 100%" aria-hidden="true"></div>`}
function spriteFrame(el,n,i){if(el)el.style.backgroundPosition=(i/(ANIM[n].d.length-1)*100)+'% 0'}
const SPR_READY={};
function preloadSprite(n){return SPR_READY[n]||(SPR_READY[n]=new Promise(ok=>{const i=new Image();i.onload=i.onerror=()=>ok();i.src='img/art/'+n+'-sprite.webp';setTimeout(ok,600)}))}
let animLayer=null;
function playOnce(n,size,onEnd){if(RM()){onEnd&&onEnd();return}if(!animLayer){animLayer=document.createElement('div');animLayer.id='animlayer';document.body.appendChild(animLayer)}
 preloadSprite(n).then(()=>{const w=document.createElement('div');w.className='animpop';w.innerHTML=spriteDiv(n,size);animLayer.appendChild(w);const el=w.firstChild,a=ANIM[n];let i=0;
  const step=()=>{spriteFrame(el,n,i);if(i>=a.d.length-1){setTimeout(()=>{w.classList.add('out');setTimeout(()=>{w.remove();onEnd&&onEnd()},380)},a.d[i]);return}setTimeout(()=>{i++;step()},a.d[i])};step()})}
/* splash once per app launch */
function splash(){
 // With app lock on (Android), keep the loading screen still behind the lock and play it once you've unlocked.
 if(typeof NATIVE!=='undefined'&&NATIVE&&typeof XOK==='function'&&XOK()){nat('LSExtras','getLock').then(r=>{if(!(r&&r.on&&r.locked))splashGo(false)}).catch(()=>splashGo(false));return}
 splashGo(false)}
window.addEventListener('lsunlock',()=>splashGo(true));
function splashGo(force){
 if(force){try{sessionStorage.removeItem('ls_song')}catch(e){}if(typeof splashReset==='function')splashReset()}
 splashSound();let seen=false;try{seen=!force&&sessionStorage.getItem('ls_splash')==='1';sessionStorage.setItem('ls_splash','1')}catch(e){}
 let s=document.getElementById('splash');let done=false;const close=()=>{if(done||!s)return;done=true;s.classList.add('out');setTimeout(()=>s.remove(),450)};
 if(!s){if(seen||RM()||st.settings.showSplash===false)return;s=document.createElement('div');s.id='splash';s.innerHTML='<div class="spl-name">Littlespring</div><div class="spl-tag">Grow a little every day</div>';document.body.appendChild(s)}
 if(seen||RM()||st.settings.showSplash===false){setTimeout(close,seen||st.settings.showSplash===false?0:600);return}
 const n='anim-splash',a=ANIM[n],post=document.getElementById('splpost');
 const holder=document.createElement('div');holder.innerHTML=spriteDiv(n,200,'splsp');const el=holder.firstChild;
 s.addEventListener('click',close);let i=0;
 preloadSprite(n).then(()=>{if(done)return;const old=s.querySelector('.sprite');if(post&&post.isConnected)post.replaceWith(el);else if(old)old.replaceWith(el);else s.prepend(el);const step=()=>{if(done)return;spriteFrame(el,n,i);if(i>=a.d.length-1){setTimeout(close,a.d[i]+150);return}setTimeout(()=>{i++;step()},a.d[i])};step()});setTimeout(close,3500)}
/* meditation sprite synced to the breath */
function medFrame(B,el){const N=ANIM['anim-meditate'].d.length,H=Math.floor(N/2);if(B){if(B.l==='Breathe in')return Math.round(B.p*H);if(B.l==='Breathe out')return (H+Math.round((1-B.p)*H))%(2*H);return B.p>.5?H:0}return Math.floor((el%8000)/(8000/N))%N}
/* Sprig grows with your level */
const GROW=[[1,'grow-1-seed','Seed'],[2,'grow-2-sprout','Sprout'],[3,'grow-3-sprig','Sprig'],[5,'grow-4-leafy','Leafy'],[8,'grow-5-bud','Budding'],[12,'grow-6-bloom','In bloom']];
const growStage=l=>GROW.filter(g=>l>=g[0]).pop();
function growHTML(l,size){const g=growStage(l),nx=GROW.find(x=>x[0]>l);return `<img src="img/art/${g[1]}.webp" alt="Your Sprig: ${g[2]}" class="grow" style="width:${size||56}px" title="${g[2]}${nx?' · grows at level '+nx[0]:''}">`}
function growCheck(){const p=progress(),last=+st.settings.growLv||0;if(!last){st.settings.growLv=p.level;save();return}if(p.level<=last)return;st.settings.growLv=p.level;save();levelUp(last,p)}
/* Level up: rays, big number, Sprig cheering (or growing to a new stage), new title, song */
function levelUp(from,p){const a=growStage(from),b=growStage(p.level),grew=a[1]!==b[1],tNew=lvTitle(p.level),tOld=lvTitle(from);
 try{sfx('sfx-levelup',.85);navigator.vibrate&&navigator.vibrate([30,50,30,50,80])}catch(e){}
 const o=document.createElement('div');o.className='lvup';o.setAttribute('role','dialog');o.setAttribute('aria-label','Level up: level '+p.level);
 const art=typeof HAVE_LVART!=='undefined'&&HAVE_LVART?'img/art/anim-levelup.webp':'img/art/anim-cheer.webp';
 o.innerHTML=`<div class="lv-in"><img class="lv-rays2" src="img/art/levelup-rays.webp" alt="" aria-hidden="true"><div class="confetti" aria-hidden="true">${'<i></i>'.repeat(18)}</div>
 <img class="lv-emblem" src="img/art/levelup-badge.webp" alt=""><div class="lv-kick">LEVEL UP</div><div class="lv-num">${p.level}</div>
 ${grew?`<div class="lv-grow"><img src="img/art/${a[1]}.webp" alt=""><span style="font-size:22px">→</span><img src="img/art/${b[1]}.webp" alt="${esc(b[2])}"></div>`:`<img class="lv-sprig" src="img/art/anim-levelup.webp?r=${Date.now()}" alt="">`}
 <div class="lv-title">${tNew!==tOld?'New title: '+esc(tNew):esc(tNew)}</div><p class="lv-sub">${grew?`Your Sprig grew into a <b>${esc(b[2])}</b>!`:`Level ${from} → ${p.level}. Keep showing up and Sprig keeps growing.`}</p>
 <div class="lv-bar"><i></i></div><div class="row" style="gap:8px;justify-content:center"><button class="pri">Let’s go!</button><button class="ghost" data-sharecard="level" style="color:#fff">Share</button></div></div>`;
 document.body.appendChild(o);requestAnimationFrame(()=>{o.classList.add('on');const bar=o.querySelector('.lv-bar i');setTimeout(()=>{bar.style.width=Math.round((p.xp-p.cur)/(p.next-p.cur)*100)+'%'},50)});
 const close=()=>{o.classList.remove('on');setTimeout(()=>o.remove(),300)};o.addEventListener('click',e=>{if(e.target===o||e.target.closest('button'))close()})}
/* living sunrise header */

/* Living Home scene: season from the date, time of day from the clock. */
function homeTime(){const h=new Date().getHours();return h>=5&&h<10?'morning':h>=10&&h<16?'day':h>=16&&h<19?'sunset':'night'}
function homeSeason(){const m=new Date().getMonth()+1;return m===12||m<=2?'winter':m<=5?'spring':m<=8?'summer':'autumn'}
// 12.99: wide windows (big monitors up to 21:9 ultrawide) use wider layers with more scenery at the sides, once art pack 17 is in.
// The original scene sits at the same spot inside each wide layer, so Sprig's garden pieces line up the same way.
const HOMEWIDE=new Set(['far-autumn','far-spring','far-summer','far-winter','front-autumn','front-spring','front-summer','front-winter','sky-day','sky-morning','sky-night','sky-sunset','windows','mid-spring','mid-summer','mid-autumn','mid-winter']);   // names of layers in img/home/wide/, e.g. 'sky-day','far-winter','windows'
const homeWideOn=()=>{try{return HOMEWIDE.size>0&&matchMedia('(min-width:1800px)').matches}catch(e){return false}};
try{matchMedia('(min-width:1800px)').addEventListener('change',()=>{if(HOMEWIDE.size&&typeof tab!=='undefined'&&(tab==='home'||tab==='garden'))render()})}catch(e){}
function homeImg(n){return homeWideOn()&&HOMEWIDE.has(n)?`img/home/wide/${n}.webp`:`img/home/${n}.webp`}
function heroLayers(){const t=homeTime(),s=homeSeason(),u=n=>`style="background-image:url(${homeImg(n)})"`,sun=t==='night'?'moon-night':'sun-'+t;
 const fx=RM()?'':[...Array(9)].map((_,i)=>`<b class="fxp" style="left:${(i*11+7)%100}%;animation-delay:-${(i*2.3).toFixed(1)}s;animation-duration:${(11+i%4*2.5).toFixed(1)}s;--dx:${(i%2?1:-1)*(20+i*6)}px;background-image:url(img/home/fx-${s}-${i%6}.webp)"></b>`).join('');
 return`<div class="hero-layers hs hs-${s} ht-${t}" aria-hidden="true"><i class="l-sky" ${u('sky-'+t)}></i><i class="l-sun" ${u(sun)}></i><i class="l-far" ${u('far-'+s)}></i><i class="l-mid" ${u('mid-'+s)}></i>${t==='sunset'||t==='night'?`<i class="l-win" ${u('windows')}></i>`:''}<i class="l-front" ${u('front-'+s)}></i><div class="l-fx">${fx}</div>${typeof gardenDecoHTML==='function'?gardenDecoHTML():''}</div>`}
