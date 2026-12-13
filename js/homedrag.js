/* Littlespring · Arrange Home by dragging: press and hold any card on Home for half a second, then drag it
   where you want it. The order is remembered (Customize Home's ↑ ↓ buttons still work too). */
let hd=null,hdNoClick=0;
// a stable name for each card on Home
function hdKey(el){if(el.dataset.hk)return'k:'+el.dataset.hk;if(el.id)return'#'+el.id;const c=[...el.classList].filter(x=>!['card','wide','row','hdrag','hd-lift','gs-hl'].includes(x)&&!/^ev-/.test(x));return c.length?'.'+c[0]:null}
function hdItems(){const w=document.querySelector('#view .wrap');return w?[...w.children].filter(e=>e.classList.contains('hdrag')):[]}
// mark the cards and put them in the saved order (cards it doesn't know yet stay where they are)
function hdApply(){if(typeof tab==='undefined'||tab!=='home'||(typeof homeEdit!=='undefined'&&homeEdit))return;const w=document.querySelector('#view .wrap');if(!w)return;
 const seen=new Set();[...w.children].forEach(e=>{if(!(e.matches('.card,.hsec'))||e.querySelector('[data-act=homedone]'))return;const k=hdKey(e);if(!k||seen.has(k))return;seen.add(k);e.classList.add('hdrag');e.dataset.dk=k});
 const O=Array.isArray(st.settings.homeDrag)?st.settings.homeDrag:null;if(!O)return;const L=hdItems(),known=L.filter(e=>O.includes(e.dataset.dk));if(known.length<2)return;
 const slots=known.map(e=>{const m=document.createElement('i');e.before(m);return m});known.sort((a,b)=>O.indexOf(a.dataset.dk)-O.indexOf(b.dataset.dk)).forEach((e,i)=>slots[i].replaceWith(e))}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{hdApply()}catch(e){}return r}}
function hdStart(){if(!hd)return;hd.on=true;const c=hd.c,R=c.getBoundingClientRect();hd.off=hd.y-R.top;hd.tr=0;c.classList.add('hd-lift');document.body.classList.add('hd-on');try{navigator.vibrate&&navigator.vibrate(15)}catch(e){}}
function hdMove(y){const c=hd.c,want=y-hd.off;const nat=()=>c.getBoundingClientRect().top-hd.tr;
 const L=hdItems(),i=L.indexOf(c),prev=L[i-1],next=L[i+1],h=c.offsetHeight;
 if(prev){const r=prev.getBoundingClientRect();if(want<r.top+r.height/2)prev.before(c)}
 if(next){const r=next.getBoundingClientRect();if(want+h>r.top+r.height/2)next.after(c)}
 hd.tr=0;c.style.transform='';const n=nat();hd.tr=want-n;c.style.transform=`translateY(${hd.tr}px)`;
 if(y<90)scrollBy(0,-10);else if(y>innerHeight-140)scrollBy(0,10)}
function hdEnd(){if(!hd)return;clearTimeout(hd.t);const h=hd;hd=null;if(!h.on)return;h.c.style.transform='';h.c.classList.remove('hd-lift');document.body.classList.remove('hd-on');hdNoClick=Date.now();
 const keys=hdItems().map(e=>e.dataset.dk);st.settings.homeDrag=keys;
 const S=keys.filter(k=>k.startsWith('k:')).map(k=>k.slice(2)),O=homeOrder();let j=0;st.settings.homeOrder=O.map(k=>S.includes(k)?S[j++]:k);
 save();if(!st.settings.hdTold){st.settings.hdTold=1;save();toast('Home rearranged. Hold and drag any card to move it again')}}
V0.addEventListener('pointerdown',e=>{if(tab!=='home'||homeEdit||e.button>0)return;const c=e.target.closest('.hdrag');if(!c||c.parentElement!==document.querySelector('#view .wrap'))return;if(e.target.closest('input,select,textarea,[contenteditable]'))return;
 hd={c,x:e.clientX,y:e.clientY,id:e.pointerId,on:false,t:setTimeout(hdStart,450)}});
addEventListener('pointermove',e=>{if(!hd||e.pointerId!==hd.id)return;if(!hd.on){if(Math.hypot(e.clientX-hd.x,e.clientY-hd.y)>10){clearTimeout(hd.t);hd=null}return}e.preventDefault();hdMove(e.clientY)},{passive:false});
addEventListener('touchmove',e=>{if(hd&&hd.on)e.preventDefault()},{passive:false});
addEventListener('pointerup',hdEnd);addEventListener('pointercancel',hdEnd);
addEventListener('contextmenu',e=>{if(hd&&(hd.on||e.target.closest('.hdrag')))e.preventDefault()},true);
// no tap fires right after a drag
document.addEventListener('click',e=>{if(Date.now()-hdNoClick<400){e.preventDefault();e.stopPropagation()}},true);
// Customize Home's arrows reset the drag order to their own
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=hmove],[data-act=homereset]');if(b)delete st.settings.homeDrag},true);
