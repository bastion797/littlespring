/* Littlespring · Things stay put (12.94). Tapping a button that redraws the page (+1 glass, a check box, a chip) used to let
   the page jump. Now the button you tapped keeps its place on screen after the redraw; animations play in the middle of the
   screen on their own layer. Pages still move when you go to another page, when the keyboard needs room, or when the app
   deliberately scrolls to something (the tour, a coach pointing at a step). */
let stayA=null;
function staySel(el){const d=el.dataset||{},parts=[];for(const k of Object.keys(d))parts.push(`[data-${k.replace(/[A-Z]/g,m=>'-'+m.toLowerCase())}="${CSS.escape(d[k])}"]`);
 if(el.id)return'#'+CSS.escape(el.id);return parts.length?el.tagName.toLowerCase()+parts.join(''):null}
document.addEventListener('pointerdown',e=>{stayNote(e.target)},true);
document.addEventListener('click',e=>{stayNote(e.target)},true);
document.addEventListener('change',e=>{stayNote(e.target)},true);
function stayNote(t){const v=document.getElementById('view');if(!t||!t.closest||!v||!v.contains(t)){return}
 const el=t.closest('button,a,input,select,label,[data-act]');if(!el)return;const sel=staySel(el);if(!sel)return;
 let i=0;try{i=[...v.querySelectorAll(sel)].indexOf(el)}catch(x){return}
 stayA={sel,i:Math.max(0,i),top:el.getBoundingClientRect().top,at:Date.now(),tab:typeof tab!=='undefined'?tab:'',hash:location.hash,y:scrollY}}
function stayFix(){const A=stayA;if(!A||Date.now()-A.at>1500)return;if((typeof tab!=='undefined'?tab:'')!==A.tab||location.hash!==A.hash)return;
 if(document.body.classList.contains('kb'))return;// the keyboard is moving things on purpose
 let el=null;try{el=document.getElementById('view').querySelectorAll(A.sel)[A.i]||document.getElementById('view').querySelector(A.sel)}catch(x){}
 if(!el)return;const d=el.getBoundingClientRect().top-A.top;if(Math.abs(d)>1)scrollBy({top:d,behavior:'instant'})}
// no flash on taps: entrance animations (the page fading up, rings filling, pictures fading in) play when you arrive
// on a page, not every time a tap redraws the page you're already on
let stayKey='';
const stayPageKey=()=>{const v=x=>x===undefined?'':String(x);return[typeof tab!=='undefined'?tab:'',location.hash,typeof bodyMode!=='undefined'?v(bodyMode):'',typeof mindMode!=='undefined'?v(mindMode):'',typeof hubMode!=='undefined'?v(hubMode):'',typeof mealMode!=='undefined'?v(mealMode):'',typeof libMode!=='undefined'?v(libMode):'',typeof mealRecipe!=='undefined'&&mealRecipe?mealRecipe.id||1:''].join('|')};
{const _r=render;render=function(){const k=stayPageKey();document.documentElement.classList.toggle('rr',k===stayKey);stayKey=k;return _r.apply(this,arguments)}}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(stayA&&Date.now()-stayA.at<1500){stayFix();requestAnimationFrame(stayFix);setTimeout(stayFix,120);setTimeout(stayFix,400)}}catch(e){}return r}}
// anything that scrolls on purpose cancels the hold
{const si=Element.prototype.scrollIntoView;Element.prototype.scrollIntoView=function(){stayA=null;return si.apply(this,arguments)}}
{const st0=window.scrollTo.bind(window);window.scrollTo=function(){stayA=null;return st0.apply(window,arguments)}}
addEventListener('hashchange',()=>{stayA=null});
