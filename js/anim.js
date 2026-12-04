/* Littlespring · art animations: Sprig loops, one-shot sprite clips, splash, growth stages, living sunrise header */
const ANIM={"anim-splash":{w:512,h:512,d:[80,90,80,80,90,80,80,90,80,80,90,80,80,90,80,80,90,80,80,90,80,80,90,450]},"anim-meditate":{w:400,h:400,d:[330,340,330,330,340,330,330,340,330,330,340,330,330,340,330,330,340,330,330,340,330,330,340,330]},"anim-water":{w:400,h:400,d:[80,90,80,80,90,80,80,90,80,80,90,80,80,90,80,80,90,80,80,90,80,80,90,450]},"anim-treat":{w:560,h:420,d:[100,110,100,110,100,100,110,100,110,100,110,100,100,110,100,110,100,110,100,100,110,100,110,450]},"anim-flag":{w:400,h:400,d:[100,110,100,110,100,100,110,100,110,100,110,100,100,110,100,110,100,110,100,100,110,100,110,450]}};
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
function splash(){try{if(st.settings.startSnd!==false&&st.settings.appSnd!==false)sndGet('sfx-splash').catch(()=>{})}catch(e){}let seen=false;try{seen=sessionStorage.getItem('ls_splash')==='1';sessionStorage.setItem('ls_splash','1')}catch(e){}if(seen||RM())return;
 const s=document.createElement('div');s.id='splash';s.innerHTML=spriteDiv('anim-splash',200,'splsp')+'<div class="spl-name">Littlespring</div><div class="spl-tag">Grow a little every day</div>';document.body.appendChild(s);
 const n='anim-splash',a=ANIM[n],el=document.getElementById('splsp');let i=0,done=false;const close=()=>{if(done)return;done=true;s.classList.add('out');setTimeout(()=>s.remove(),450)};
 s.addEventListener('click',close);splashSound();preloadSprite(n).then(()=>{const step=()=>{if(done)return;spriteFrame(el,n,i);if(i>=a.d.length-1){setTimeout(close,a.d[i]+150);return}setTimeout(()=>{i++;step()},a.d[i])};step()});setTimeout(close,3500)}
/* meditation sprite synced to the breath */
function medFrame(B,el){if(B){if(B.l==='Breathe in')return Math.round(B.p*12);if(B.l==='Breathe out')return (12+Math.round((1-B.p)*12))%24;return B.p>.5?12:0}return Math.floor((el%8000)/(8000/24))%24}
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
 ${grew?`<div class="lv-grow"><img src="img/art/${a[1]}.webp" alt=""><span style="font-size:22px">→</span><img src="img/art/${b[1]}.webp" alt="${esc(b[2])}"></div>`:`<img class="lv-sprig" src="img/art/anim-cheer.webp" alt="">`}
 <div class="lv-title">${tNew!==tOld?'New title: '+esc(tNew):esc(tNew)}</div><p class="lv-sub">${grew?`Your Sprig grew into a <b>${esc(b[2])}</b>!`:`Level ${from} → ${p.level}. Keep showing up and Sprig keeps growing.`}</p>
 <div class="lv-bar"><i></i></div><button class="pri">Let’s go!</button></div>`;
 document.body.appendChild(o);requestAnimationFrame(()=>{o.classList.add('on');const bar=o.querySelector('.lv-bar i');setTimeout(()=>{bar.style.width=Math.round((p.xp-p.cur)/(p.next-p.cur)*100)+'%'},50)});
 const close=()=>{o.classList.remove('on');setTimeout(()=>o.remove(),300)};o.addEventListener('click',e=>{if(e.target===o||e.target.closest('button'))close()})}
/* living sunrise header */
const heroLayers=()=>`<div class="hero-layers" aria-hidden="true"><i class="l-sky"></i><i class="l-sun"></i><i class="l-back"></i><i class="l-front"></i><i class="l-leaves"></i></div>`;
