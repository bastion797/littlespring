/* Littlespring · Arrange Home by dragging: press and hold any card on Home for half a second, then drag it
   where you want it. The order is remembered (Customize Home's ↑ ↓ buttons still work too). */
let hd=null,hdNoClick=0;
// a stable name for each card on Home
function hdKey(el){if(el.dataset.hk)return'k:'+el.dataset.hk;if(el.id)return'#'+el.id;const c=[...el.classList].filter(x=>!['card','wide','row','hdrag','hd-lift','gs-hl'].includes(x)&&!/^ev-/.test(x));return c.length?'.'+c[0]:null}
// (the cards under More drag among themselves; with two columns on a big screen, Customize Home arranges them instead)
const hdTop=()=>document.querySelector('#view .wrap'),hdMore=()=>innerWidth<1000?document.querySelector('#homemore .hmbody'):null;
function hdItems(w=hdTop()){return w?[...w.children].filter(e=>e.classList.contains('hdrag')):[]}
// mark the cards and put them in the saved order (cards it doesn't know yet stay where they are)
function hdApply(){if(typeof tab==='undefined'||tab!=='home'||(typeof homeEdit!=='undefined'&&homeEdit))return;const w=document.querySelector('#view .wrap');if(!w)return;
 const seen=new Set();[...w.children,...(hdMore()||{children:[]}).children].forEach(e=>{if(!(e.matches('.card,.hsec'))||e.querySelector('[data-act=homedone]'))return;const k=hdKey(e);if(!k||seen.has(k))return;seen.add(k);e.classList.add('hdrag');e.dataset.dk=k});
 const O=Array.isArray(st.settings.homeDrag)?st.settings.homeDrag:null;if(!O)return;const L=hdItems(),known=L.filter(e=>O.includes(e.dataset.dk));if(known.length<2)return;
 const slots=known.map(e=>{const m=document.createElement('i');e.before(m);return m});known.sort((a,b)=>O.indexOf(a.dataset.dk)-O.indexOf(b.dataset.dk)).forEach((e,i)=>slots[i].replaceWith(e))}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{hdApply()}catch(e){}return r}}
function hdStart(){if(!hd)return;hd.on=true;const c=hd.c,R=c.getBoundingClientRect();hd.off=hd.y-R.top;hd.tr=0;c.classList.add('hd-lift');document.body.classList.add('hd-on');try{navigator.vibrate&&navigator.vibrate(15)}catch(e){}}
function hdMove(y){const c=hd.c,want=y-hd.off;const nat=()=>c.getBoundingClientRect().top-hd.tr;
 const L=hdItems(c.parentElement),i=L.indexOf(c),prev=L[i-1],next=L[i+1],h=c.offsetHeight;
 if(prev){const r=prev.getBoundingClientRect();if(want<r.top+r.height/2)prev.before(c)}
 if(next){const r=next.getBoundingClientRect();if(want+h>r.top+r.height/2)next.after(c)}
 hd.tr=0;c.style.transform='';const n=nat();hd.tr=want-n;c.style.transform=`translateY(${hd.tr}px)`;
 if(y<90)scrollBy(0,-10);else if(y>innerHeight-140)scrollBy(0,10)}
function hdEnd(){if(!hd)return;clearTimeout(hd.t);const h=hd;hd=null;if(!h.on)return;h.c.style.transform='';h.c.classList.remove('hd-lift');document.body.classList.remove('hd-on');hdNoClick=Date.now();
 const keys=hdItems().map(e=>e.dataset.dk);st.settings.homeDrag=keys;
 const S=[...keys,...[...document.querySelectorAll('#homemore .hsec')].map(e=>'k:'+e.dataset.hk)].filter(k=>k.startsWith('k:')).map(k=>k.slice(2)),O=homeOrder();let j=0;st.settings.homeOrder=O.map(k=>S.includes(k)?S[j++]:k);
 save();if(!st.settings.hdTold){st.settings.hdTold=1;save();toast('Home rearranged. Hold and drag any card to move it again')}}
V0.addEventListener('pointerdown',e=>{if(tab!=='home'||homeEdit||e.button>0)return;const c=e.target.closest('.hdrag');if(!c||(c.parentElement!==hdTop()&&c.parentElement!==hdMore()))return;if(e.target.closest('input,select,textarea,[contenteditable]'))return;
 hd={c,x:e.clientX,y:e.clientY,id:e.pointerId,on:false,t:setTimeout(hdStart,450)}});
addEventListener('pointermove',e=>{if(!hd||e.pointerId!==hd.id)return;if(!hd.on){if(Math.hypot(e.clientX-hd.x,e.clientY-hd.y)>10){clearTimeout(hd.t);hd=null}return}e.preventDefault();hdMove(e.clientY)},{passive:false});
addEventListener('touchmove',e=>{if(hd&&hd.on)e.preventDefault()},{passive:false});
addEventListener('pointerup',hdEnd);addEventListener('pointercancel',hdEnd);
addEventListener('contextmenu',e=>{if(hd&&(hd.on||e.target.closest('.hdrag')))e.preventDefault()},true);
// no tap fires right after a drag
document.addEventListener('click',e=>{if(Date.now()-hdNoClick<400){e.preventDefault();e.stopPropagation()}},true);
// Customize Home's arrows reset the drag order to their own
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=hmove],[data-act=homereset]');if(b)delete st.settings.homeDrag},true);

/* Tap a stat card on Home to open its page (Body weight → Body › Weight, and so on). Taps on the card's own buttons
   and boxes still do their own thing; a small › button in the corner does the same for keyboards and screen readers. */
const HLINK=[['Body weight','Body weight',()=>{bodyMode='weight';go('body')}],['Walking this week','Walking',()=>{hubMode='over';go('hub')}],
 ['Pain, last 4 workouts','Pain',()=>{bodyMode='back';go('body')}],['Your program','your program',()=>go('plan')]];
function hlApply(){if(typeof tab==='undefined'||tab!=='home')return;document.querySelectorAll('#view .wrap .card').forEach(c=>{if(c.dataset.hl)return;const l=c.querySelector(':scope>.lab');if(!l)return;const t=l.textContent.trim(),i=HLINK.findIndex(x=>x[0]===t||(typeof t==='string'&&typeof window.t==='function'&&window.t(x[0])===t));if(i<0)return;
 c.dataset.hl=i;c.classList.add('hlink');c.insertAdjacentHTML('afterbegin',`<button class="ghost hlgo" data-hl="${i}" aria-label="Open ${esc(HLINK[i][1])}">›</button>`)})}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{hlApply()}catch(e){}return r}}
V0.addEventListener('click',e=>{if(typeof tab==='undefined'||tab!=='home')return;const c=e.target.closest('.hlink');if(!c)return;
 const go1=e.target.closest('.hlgo');if(!go1&&e.target.closest('button,input,select,textarea,a,label,[data-act]'))return;
 e.preventDefault();HLINK[+c.dataset.hl][2]();scrollTo(0,0)});

/* Log today's weight right on the Body weight card (like the walking card's minutes box). */
function hlWeighForm(c){if(c.querySelector('.hlw'))return;const u=st.settings.unit==='kg'?'kg':'lb',tw=st.weights.find(x=>x.d===today());
 c.insertAdjacentHTML('beforeend',`<form class="row hlw" style="gap:8px;margin-top:10px;flex-wrap:nowrap"><input id="hlwin" type="number" inputmode="decimal" step="0.1" min="40" max="900" placeholder="${tw?esc(String(tw.w)):'Today’s weight'}" aria-label="Today’s weight in ${u}" style="flex:1;min-width:0"><button class="pri">${tw?'Update':'Log'}</button></form>${tw?`<div class="mut" style="font-size:14px;margin-top:6px">Logged today: ${esc(String(tw.w))} ${u}</div>`:''}`)}
{const _h=hlApply;hlApply=function(){_h();try{document.querySelectorAll('#view .hlink[data-hl="0"]').forEach(hlWeighForm)}catch(e){}}}
V0.addEventListener('submit',e=>{if(!e.target.classList.contains('hlw'))return;e.preventDefault();const w=num($('#hlwin').value);if(!(w>0)){toast('Enter your weight');return}
 const U=snap();st.weights=st.weights.filter(x=>x.d!==today());st.weights.push({d:today(),w});save();render();U('Weight saved')});
