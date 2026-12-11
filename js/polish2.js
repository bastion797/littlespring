/* Littlespring · Review fixes (12.56): the + button steps aside while you scroll down, chip rows that scroll show
   a soft fade at the edge, and the yoga background-sound picker. */

/* ---------- the + button hides while you scroll down and comes back when you scroll up or stop ---------- */
{let y0=scrollY,tq=null;const fab=()=>document.getElementById('fab');
 addEventListener('scroll',()=>{const f=fab();if(!f)return;const y=scrollY,dy=y-y0;y0=y;
  if(dy>6&&y>120)f.classList.add('fabhide');else if(dy<-6)f.classList.remove('fabhide');
  clearTimeout(tq);tq=setTimeout(()=>f.classList.remove('fabhide'),900)},{passive:true})}

/* ---------- chip rows that scroll sideways fade at the edge that has more ---------- */
function chipFade(el){const more=el.scrollWidth-el.clientWidth-el.scrollLeft>4,back=el.scrollLeft>4;el.classList.toggle('fade-r',more);el.classList.toggle('fade-l',back)}
function chipFadeAll(){document.querySelectorAll('#subnav .scrollx,#view .famrow,#view .scroll-x,#view .scrollx').forEach(el=>{if(el.scrollWidth<=el.clientWidth+1){el.classList.remove('fade-r','fade-l');return}chipFade(el);if(!el._cf){el._cf=1;el.addEventListener('scroll',()=>chipFade(el),{passive:true})}})}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{requestAnimationFrame(chipFadeAll)}catch(e){}return r}}
addEventListener('resize',()=>{try{chipFadeAll()}catch(e){}});

/* ---------- yoga: background sound picker ---------- */
V0.addEventListener('change',e=>{if(e.target.id==='ysnd'){st.settings.yogaSnd=e.target.value;save()}});
