/* Littlespring · art animations: Sprig loops, one-shot sprite clips, splash, growth stages, living sunrise header */
const ANIM={"anim-splash":{w:280,h:280,d:[80,90,80,80,90,80,80,90,80,80,90,80,80,90,80,80,90,80,80,90,80,80,90,450]},"anim-meditate":{w:240,h:240,d:[330,340,330,330,340,330,330,340,330,330,340,330,330,340,330,330,340,330,330,340,330,330,340,330]},"anim-water":{w:200,h:200,d:[80,90,80,80,90,80,80,90,80,80,90,80,80,90,80,80,90,80,80,90,80,80,90,450]},"anim-treat":{w:280,h:210,d:[100,110,100,110,100,100,110,100,110,100,110,100,100,110,100,110,100,110,100,100,110,100,110,450]},"anim-flag":{w:200,h:200,d:[100,110,100,110,100,100,110,100,110,100,110,100,100,110,100,110,100,110,100,100,110,100,110,450]}};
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
function splash(){let seen=false;try{seen=sessionStorage.getItem('ls_splash')==='1';sessionStorage.setItem('ls_splash','1')}catch(e){}if(seen||RM())return;
 const s=document.createElement('div');s.id='splash';s.innerHTML=spriteDiv('anim-splash',200,'splsp')+'<div class="spl-name">Littlespring</div><div class="spl-tag">Grow a little every day</div>';document.body.appendChild(s);
 const n='anim-splash',a=ANIM[n],el=document.getElementById('splsp');let i=0,done=false;const close=()=>{if(done)return;done=true;s.classList.add('out');setTimeout(()=>s.remove(),450)};
 s.addEventListener('click',close);preloadSprite(n).then(()=>{splashSound();const step=()=>{if(done)return;spriteFrame(el,n,i);if(i>=a.d.length-1){setTimeout(close,a.d[i]+150);return}setTimeout(()=>{i++;step()},a.d[i])};step()});setTimeout(close,3500)}
/* meditation sprite synced to the breath */
function medFrame(B,el){if(B){if(B.l==='Breathe in')return Math.round(B.p*12);if(B.l==='Breathe out')return (12+Math.round((1-B.p)*12))%24;return B.p>.5?12:0}return Math.floor((el%8000)/(8000/24))%24}
/* Sprig grows with your level */
const GROW=[[1,'grow-1-seed','Seed'],[2,'grow-2-sprout','Sprout'],[3,'grow-3-sprig','Sprig'],[5,'grow-4-leafy','Leafy'],[8,'grow-5-bud','Budding'],[12,'grow-6-bloom','In bloom']];
const growStage=l=>GROW.filter(g=>l>=g[0]).pop();
function growHTML(l,size){const g=growStage(l),nx=GROW.find(x=>x[0]>l);return `<img src="img/art/${g[1]}.webp" alt="Your Sprig: ${g[2]}" class="grow" style="width:${size||56}px" title="${g[2]}${nx?' · grows at level '+nx[0]:''}">`}
function growCheck(){const p=progress(),last=+st.settings.growLv||0;if(!last){st.settings.growLv=p.level;save();return}if(p.level<=last)return;const a=growStage(last),b=growStage(p.level);st.settings.growLv=p.level;save();try{sfx('sfx-levelup',.8)}catch(e){}
 if(a[1]===b[1]){toast('Level '+p.level+' reached 🎉');return}if(RM()){toast('Your Sprig grew: '+b[2]+'!');return}
 const m=document.createElement('div');m.id='growmodal';m.innerHTML=`<div class="box"><div class="lab">Level ${p.level}</div><h2 style="margin:2px 0 8px">Your Sprig grew!</h2><div class="growswap"><img src="img/art/${a[1]}.webp" alt="" class="g-old"><img src="img/art/${b[1]}.webp" alt="${b[2]}" class="g-new"></div><p class="mut" style="margin:8px 0 12px">${a[2]} → <b>${b[2]}</b>. Keep showing up and it keeps growing.</p><button class="pri wide">Yay!</button></div>`;
 document.body.appendChild(m);m.addEventListener('click',e=>{if(e.target===m||e.target.closest('button'))m.remove()})}
/* living sunrise header */
const heroLayers=()=>`<div class="hero-layers" aria-hidden="true"><i class="l-sky"></i><i class="l-sun"></i><i class="l-back"></i><i class="l-front"></i><i class="l-leaves"></i></div>`;
