/* Dewey, the floating helper: hold and drag him anywhere on screen and he stays there.
   He starts at the top right, just under the header. His speech bubble opens toward the middle of the screen. */
const DW={on:false,id:null,t:null,sx:0,sy:0,bx:0,by:0,just:0};
// on a computer the tabs are a column on the left, not a bar at the bottom: this is its width, or 0
function dwSide(){const n=document.querySelector('nav.tabs');if(!n||getComputedStyle(n).display==='none')return 0;const r=n.getBoundingClientRect();return r.height>r.width?r.right:0}
function dwBounds(){const h=document.getElementById('sprighelper'),b=h&&h.querySelector('.sh-sprig');if(!b)return null;
 const W=document.documentElement.clientWidth,H=window.visualViewport?visualViewport.height:innerHeight,hd=document.querySelector('header.top'),nav=document.querySelector('nav.tabs');
 const bw=b.offsetWidth||74,bh=b.offsetHeight||74,top=(hd?hd.offsetHeight:56)+6,side=dwSide(),navH=!side&&nav&&getComputedStyle(nav).display!=='none'?nav.offsetHeight:0,
  R=W-(parseFloat(getComputedStyle(document.body).paddingRight)||0),x0=side+8,y0=side?top:8; // R: where the Today panel starts on a wide window
 return{W,H,bw,bh,R,x0,x1:Math.max(x0,R-bw-8),y0,y1:Math.max(y0,H-navH-bh-10),top}}
// put Dewey's picture at (x, y); without numbers, use the saved spot or the default
function dwPlace(x,y){const h=document.getElementById('sprighelper');if(!h||h.hidden)return;const B=dwBounds();if(!B)return;
 const btn=h.querySelector('.sh-sprig');if(btn.classList.contains('sprig-hold'))btn.classList.remove('sprig-hold'); // holding him now moves him
 if(x==null){let P=st.settings&&st.settings.dwPos;if(!P)try{P=JSON.parse(localStorage.getItem('ls_dwpos')||'null')}catch(e){}if(P){x=B.x0+P.fx*(B.x1-B.x0);y=B.y0+P.fy*(B.y1-B.y0)}else{x=B.x1-2;y=B.top}}
 x=Math.min(B.x1,Math.max(B.x0,x));y=Math.min(B.y1,Math.max(B.y0,y));DW.bx=x;DW.by=y;
 const right=x+B.bw/2>B.W/2,topH=y+B.bh/2<B.H/2,s=h.style;
 h.classList.toggle('dw-right',right);h.classList.toggle('dw-top',topH);
 s.left=right?'auto':x+'px';s.right=right?(B.W-x-B.bw)+'px':'auto';s.top=topH?y+'px':'auto';s.bottom=topH?'auto':(B.H-y-B.bh)+'px';h.classList.add('dw-ok')}
document.addEventListener('pointerdown',e=>{const b=e.target.closest('#sprighelper .sh-sprig');if(!b||e.button>0)return;
 DW.id=e.pointerId;DW.sx=e.clientX;DW.sy=e.clientY;DW.ox=DW.bx;DW.oy=DW.by;DW.on=false;DW.far=false;clearTimeout(DW.t);
 DW.t=setTimeout(()=>dwStart(b),280)},true);
function dwStart(b){if(DW.on||DW.id==null)return;DW.on=true;clearTimeout(DW.t);try{clearTimeout(spH)}catch(e){}try{b.setPointerCapture(DW.id)}catch(e){}
 document.getElementById('sprighelper').classList.add('dw-drag');try{buzz(15)}catch(e){}try{helperSay(null)}catch(e){}}
document.addEventListener('pointermove',e=>{if(DW.id!==e.pointerId)return;const dx=e.clientX-DW.sx,dy=e.clientY-DW.sy;
 if(Math.abs(dx)+Math.abs(dy)>12)DW.far=true;
 if(!DW.on){if(DW.far)dwStart(document.querySelector('#sprighelper .sh-sprig'));else return}
 e.preventDefault();dwPlace(DW.ox+dx,DW.oy+dy)},{passive:false});
function dwEnd(e){if(DW.id!==e.pointerId)return;clearTimeout(DW.t);DW.id=null;if(!DW.on)return;DW.on=false;DW.just=Date.now();
 document.getElementById('sprighelper').classList.remove('dw-drag');
 // a slow press that didn't go anywhere is still a tap: put him back and open his menu
 if(!DW.far){dwPlace(DW.ox,DW.oy);if(e.type==='pointerup'){helperSay(null);sprigHelpOpen()}return}
 const B=dwBounds();
 if(B){st.settings.dwPos={fx:B.x1>B.x0?(DW.bx-B.x0)/(B.x1-B.x0):0,fy:B.y1>B.y0?(DW.by-B.y0)/(B.y1-B.y0):0};save();try{localStorage.setItem('ls_dwpos',JSON.stringify(st.settings.dwPos))}catch(e){}}}
['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,dwEnd,true));
// a drag isn't a tap
document.addEventListener('click',e=>{if(Date.now()-DW.just<450&&e.target.closest('#sprighelper')){e.stopPropagation();e.preventDefault()}},true);
{const _r=render;render=function(){const x=_r.apply(this,arguments);try{if(!DW.on)dwPlace()}catch(e){}return x}}
addEventListener('resize',()=>{if(!DW.on)dwPlace()});if(window.visualViewport)visualViewport.addEventListener('resize',()=>{if(!DW.on)dwPlace()});
// Help → put him back in his usual spot
V0.addEventListener('click',e=>{if(e.target.closest('[data-act=dwreset]')){delete st.settings.dwPos;save();dwPlace();toast(`${BUDDY} is back at the top right`)}});
{const _h=vHelp;vHelp=function(){const x=_h.apply(this,arguments);const t=document.querySelector('#view [data-act=helpertog]');if(t&&!document.querySelector('#view [data-act=dwreset]'))t.insertAdjacentHTML('afterend',`<button data-act="dwreset">Move ${BUDDY} back to the top right</button>`);return x}}
{const _u=helperUpdate;helperUpdate=function(){const x=_u.apply(this,arguments);try{if(!DW.on)dwPlace()}catch(e){}return x}}
// put him in his spot as soon as he exists and whenever he reappears (startup, unlocking, coming back to the app)
const dwSoon=()=>{try{if(!DW.on)dwPlace()}catch(e){}};
dwSoon();[0,300,1000,2500,5000].forEach(t=>setTimeout(dwSoon,t));
['load','pageshow','lsunlock','orientationchange'].forEach(t=>addEventListener(t,()=>setTimeout(dwSoon,50)));
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')setTimeout(dwSoon,50)});
// place him the moment he's made, before he's drawn, so he never shows in the old corner first
{const _he=helperEl;helperEl=function(){const had=document.getElementById('sprighelper'),h=_he.apply(this,arguments);if(!had)try{dwPlace()}catch(e){}return h}}
setTimeout(()=>{const h=document.getElementById('sprighelper');if(h)h.classList.add('dw-ok')},4000); // never stay invisible
{let mo=null;const watch=()=>{const h=document.getElementById('sprighelper');if(!h){setTimeout(watch,200);return}
 mo=new MutationObserver(()=>{if(!h.hidden&&!h.style.top&&!h.style.bottom)dwSoon()});mo.observe(h,{attributes:true,attributeFilter:['hidden']});
 new MutationObserver(dwSoon).observe(document.body,{attributes:true,attributeFilter:['class']})};watch()}

// his speech bubble always fits on screen: flip it above/below if needed, and nudge it sideways
function dwBubbleFit(){const h=document.getElementById('sprighelper'),q=h&&h.querySelector('.sh-bubble');if(!q||q.hidden)return;q.style.setProperty('--bx','0px');
 const H=window.visualViewport?visualViewport.height:innerHeight,B=dwBounds(),nav=document.querySelector('nav.tabs'),nb=!dwSide()&&nav&&getComputedStyle(nav).display!=='none'?nav.getBoundingClientRect().top:H;
 let r=q.getBoundingClientRect();
 if(r.bottom>nb-6||r.top<6){h.classList.toggle('dw-top');const s=h.style;if(h.classList.contains('dw-top')){s.top=DW.by+'px';s.bottom='auto'}else{s.top='auto';s.bottom=(H-DW.by-(h.querySelector('.sh-sprig').offsetHeight||74))+'px'}r=q.getBoundingClientRect()}
 let dx=0;if(r.left<B.x0)dx=B.x0-r.left;else if(r.right>B.R-8)dx=B.R-8-r.right;q.style.setProperty('--bx',Math.round(dx)+'px')}
{const _s=helperSay;helperSay=function(){const x=_s.apply(this,arguments);requestAnimationFrame(()=>{try{dwBubbleFit()}catch(e){}});return x}}
