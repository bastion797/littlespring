/* Littlespring · ease-of-use layer: snapping, finding new entries, remembering where you were, workout auto-advance,
   swipes, steppers, bottom-sheet pickers, haptics, search everything, shortcuts, drag and drop, wide layouts, hints. */

const COARSE=matchMedia('(pointer:coarse)').matches,FINE=matchMedia('(pointer:fine)').matches;
const pageKey=()=>{try{return hKey()}catch(e){return tab}};

/* ---------- haptics ---------- */
function buzz(ms){if(st.settings.noBuzz)return;try{navigator.vibrate&&navigator.vibrate(ms||12)}catch(e){}}
{const _s=sfx;sfx=function(n){const r=_s.apply(this,arguments);if(/task|goal|badge|level|sparkle|water/.test(String(n)))buzz(/goal|badge|level/.test(n)?[20,40,30]:12);return r}}
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=done],[data-act=gdone],[data-act=meat],[data-act=hab],[data-act=wdstep],[data-act=habday]');if(b)buzz(10)});
V0.addEventListener('change',e=>{if(e.target.matches&&e.target.matches('input[type=checkbox]'))buzz(8)});

/* ---------- remember scroll position and open sections per page ---------- */
const UXS={scroll:{},open:{},last:null,counts:null};
// only when you switch tabs yourself (tab bar, sub-tabs, swipes, Back) — not when the app sends you somewhere
document.addEventListener('click',e=>{if(e.target.closest('nav.tabs a,#subnav [data-act=sub]'))UXS.restoreNext=true},true);{const hb=history.back.bind(history);history.back=function(){UXS.restoreNext=true;return hb()}}
let scT=0;addEventListener('scroll',()=>{clearTimeout(scT);scT=setTimeout(()=>{if(UXS.last)UXS.scroll[UXS.last]=scrollY},120)},{passive:true});
document.addEventListener('toggle',e=>{const d=e.target;if(!(d instanceof HTMLDetailsElement)||!d.closest('#view'))return;const s=d.querySelector('summary');if(!s)return;UXS.open[pageKey()+'|'+s.textContent.trim().slice(0,40)]=d.open},true);
function uxAfterRender(){const k=pageKey();document.body.dataset.tab=tab;
 // open/closed sections as you left them
 document.querySelectorAll('#view details').forEach(d=>{const s=d.querySelector('summary');if(!s)return;const v=UXS.open[k+'|'+s.textContent.trim().slice(0,40)];if(v!=null&&d.open!==v)d.open=v});
 if(k!==UXS.last){const y=UXS.scroll[k];UXS.last=k;const want=UXS.restoreNext;UXS.restoreNext=false;if(want&&y!=null)requestAnimationFrame(()=>scrollTo(0,y))}
 uxNewEntries();uxHints();uxSteppers();uxDrag();uxWide();setTimeout(()=>{try{uxWide();uxSteppers();uxDrag()}catch(e){}},60)}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{uxAfterRender()}catch(e){}return r}}

/* ---------- jump to what you just added ---------- */
function uxCounts(){return{f:st.food.length,w:st.weights.length,s:st.sleep.length}}
function flash(el){if(!el)return;const r=el.getBoundingClientRect();if(r.top<70||r.bottom>innerHeight-110)el.scrollIntoView({block:'center',behavior:'smooth'});el.classList.remove('uxnew');void el.offsetWidth;el.classList.add('uxnew');setTimeout(()=>el.classList.remove('uxnew'),1800)}
function uxNewEntries(){const c=uxCounts(),p=UXS.counts;UXS.counts=c;if(!p)return;
 if(c.f>p.f&&tab==='food'){const f=st.food.slice().sort((a,b)=>(b.t||0)-(a.t||0))[0];if(f){const b=document.querySelector(`#view [data-act=fedit][data-id="${CSS.escape(f.id)}"]`);if(b){const g=b.closest('details');if(g&&!g.open)g.open=true;flash(b.closest('.frow'))}}}
 if(c.w>p.w&&tab==='body'){const w=st.weights.slice().sort((a,b)=>a.d<b.d?1:-1)[0];const b=w&&document.querySelector(`#view [data-act=delw][data-d="${w.d}"]`);if(b)flash(b.closest('tr'))}
 if(c.s>p.s&&tab==='body'){const s=st.sleep[st.sleep.length-1];const b=s&&document.querySelector(`#view [data-act=delsl][data-id="${CSS.escape(s.id)}"]`);if(b)flash(b.parentElement.closest('div')||b.parentElement)}}

/* ---------- workout: move on to the next set by itself ---------- */
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=done]');if(!b)return;setTimeout(()=>{const r=b.closest('.set');if(!r||!r.classList.contains('on'))return;const all=[...document.querySelectorAll('#view .set')],i=all.indexOf(r),nx=all.slice(i+1).find(x=>!x.classList.contains('on'));
 if(nx){const rr=nx.getBoundingClientRect();if(rr.bottom>innerHeight-150||rr.top<80)nx.scrollIntoView({block:'center',behavior:'smooth'});nx.classList.add('uxnext');setTimeout(()=>nx.classList.remove('uxnext'),1500)}},60)});
V0.addEventListener('click',e=>{if(!e.target.closest('[data-act=gdone],[data-act=gjump]'))return;setTimeout(()=>{const s=document.querySelector('#view .gex');if(s){const r=s.getBoundingClientRect();if(r.top<0||r.top>innerHeight*.5)s.scrollIntoView({block:'start',behavior:'smooth'})}},80)});

/* ---------- swipe between sub-tabs, swipe a row to delete ---------- */
if(COARSE){let T=null;
 // anything that scrolls sideways by itself (rows of cards or chips) keeps the swipe instead of switching pages
 const hScroll=el=>{for(let n=el;n&&n!==V0&&n.nodeType===1;n=n.parentElement){if(n.scrollWidth>n.clientWidth+2){const o=getComputedStyle(n).overflowX;if(o==='auto'||o==='scroll')return true}}return false};
 const noSwipe=el=>hScroll(el)||el.closest('input,textarea,select,.scrollx,.scroll-x,.gscroll,.subnav,canvas,svg,.chart,#qa,#modal,.gpanel,[data-noswipe],.hdots,.seg,.stp');
 const rowOf=el=>{const r=el.closest('.frow,#view tr,.slrow');return r&&r.querySelector('.del[data-act^=del]')?r:null};
 V0.addEventListener('touchstart',e=>{if(e.touches.length!==1){T=null;return}const t=e.touches[0];T={x:t.clientX,y:t.clientY,t:Date.now(),row:rowOf(e.target),skip:!!noSwipe(e.target),dx:0,lock:null}},{passive:true});
 V0.addEventListener('touchmove',e=>{if(!T)return;const t=e.touches[0];T.dx=t.clientX-T.x;const dy=t.clientY-T.y;if(T.lock==null&&(Math.abs(T.dx)>12||Math.abs(dy)>12))T.lock=Math.abs(T.dx)>Math.abs(dy)*1.6?'x':'y';
  if(T.lock==='x'&&T.row&&T.dx<0){T.row.style.transform=`translateX(${Math.max(T.dx,-140)}px)`;T.row.classList.add('uxswiping')}},{passive:true});
 V0.addEventListener('touchend',()=>{if(!T)return;const S=T;T=null;if(S.row){S.row.style.transform='';S.row.classList.remove('uxswiping')}
  if(S.lock!=='x'||Date.now()-S.t>800)return;
  if(S.row&&S.dx<-100){const d=S.row.querySelector('.del[data-act^=del]');S.row.classList.add('uxgone');buzz(15);setTimeout(()=>d&&d.click(),160);return}
  if(S.skip||Math.abs(S.dx)<70)return;const L=[...document.querySelectorAll('#subnav [data-act=sub]')];if(L.length<2)return;const i=L.findIndex(x=>x.getAttribute('aria-pressed')==='true');if(i<0)return;
  const j=S.dx<0?i+1:i-1;if(j<0||j>=L.length)return;buzz(8);document.body.classList.add(S.dx<0?'uxslide-l':'uxslide-r');L[j].click();L[j].scrollIntoView({inline:'center',block:'nearest',behavior:'smooth'});setTimeout(()=>document.body.classList.remove('uxslide-l','uxslide-r'),320)},{passive:true})}

/* ---------- + / − on number boxes ---------- */
const STEPF=[['#wv',.2],['#qaw',.2],['#fea',.5],['#qabox [data-qa]',.5],['#view input[data-k=w]',.2]];
function uxSteppers(root){(root||document).querySelectorAll(STEPF.map(x=>x[0]).join(',')).forEach(inp=>{if(inp.dataset.stp)return;inp.dataset.stp=1;const st0=(STEPF.find(([s])=>inp.matches(s))||[0,1])[1];
 const w=document.createElement('span');w.className='uxstp';inp.parentNode.insertBefore(w,inp);
 const mk=(t,d)=>{const b=document.createElement('button');b.type='button';b.textContent=t;b.setAttribute('aria-label',(d<0?'Less':'More')+(inp.getAttribute('aria-label')?': '+inp.getAttribute('aria-label'):''));
  b.addEventListener('click',()=>{const ph=parseFloat(String(inp.placeholder||'').replace(',','.'));let v=parseFloat(String(inp.value).replace(',','.'));if(!isFinite(v))v=isFinite(ph)?ph:0;v=Math.max(0,Math.round((v+d*st0)*100)/100);inp.value=v;inp.dispatchEvent(new Event('input',{bubbles:true}));inp.dispatchEvent(new Event('change',{bubbles:true}));buzz(6)});return b};
 w.append(mk('−',-1),inp,mk('+',1))})}
{const _q=qaRender;qaRender=function(){const r=_q.apply(this,arguments);try{uxSteppers(document.getElementById('qabox'))}catch(e){}return r}}

/* ---------- pickers that open from the bottom (phones) ---------- */
if(COARSE){const open=sel=>{if(sel.disabled||sel.multiple)return;let o=document.getElementById('uxpick');if(!o){o=document.createElement('div');o.id='uxpick';document.body.appendChild(o)}
  const lab=sel.getAttribute('aria-label')||(sel.closest('label')&&sel.closest('label').querySelector('span')?.textContent)||'Choose';
  o.innerHTML=`<div class="box" role="dialog" aria-label="${esc(lab)}"><div class="ex-top"><b>${esc(lab)}</b><button type="button" class="ghost" data-uxp="x" aria-label="Close">✕</button></div><div class="uxopts">${[...sel.options].map((op,i)=>op.hidden?'':`${op.parentNode.tagName==='OPTGROUP'&&op===op.parentNode.firstElementChild?`<div class="lab uxgrp">${esc(op.parentNode.label)}</div>`:''}<button type="button" class="uxopt" data-uxp="${i}" aria-pressed="${op.selected}" ${op.disabled?'disabled':''}>${esc(op.textContent)}${op.selected?' <span aria-hidden="true">✓</span>':''}</button>`).join('')}</div></div>`;
  o.classList.toggle('compact',!!sel.dataset.compact);o.hidden=false;o._sel=sel;o._t=Date.now();o._dn=null;const cur=o.querySelector('[aria-pressed=true]');cur&&cur.scrollIntoView({block:'center'})};
 document.addEventListener('pointerdown',e=>{const o=document.getElementById('uxpick');if(o&&!o.hidden&&e.target.closest('#uxpick')){o._dn={at:Date.now(),el:e.target.closest('[data-uxp]')||(e.target===o?o:null)}}},true);
 document.addEventListener('pointerdown',e=>{const s=e.target.closest('select');if(!s||e.pointerType==='mouse'||s.closest('#uxpick'))return;e.preventDefault();s.blur();open(s)},true);
 document.addEventListener('click',e=>{const s=e.target.closest('select');if(s&&!s.closest('#uxpick')&&e.detail!==0)e.preventDefault();
  const b=e.target.closest('[data-uxp]'),o=document.getElementById('uxpick');if(!o||o.hidden)return;
  // only a fresh tap inside the sheet counts: the finger that opened it must not pick an option or close it as it lifts
  if(e.detail!==0&&(!o._dn||o._dn.at<o._t||(b||o)!==o._dn.el)){if(e.target.closest('#uxpick')){e.preventDefault();e.stopPropagation()}return}if(e.target===o||(b&&b.dataset.uxp==='x')){o.hidden=true;return}
  if(b){const i=+b.dataset.uxp,s2=o._sel;o.hidden=true;if(s2&&s2.selectedIndex!==i){s2.selectedIndex=i;s2.dispatchEvent(new Event('input',{bubbles:true}));s2.dispatchEvent(new Event('change',{bubbles:true}));buzz(6)}}},true)}

/* ---------- search everything ---------- */
function uxIndex(){const L=[];
 Object.entries(SUBS).forEach(([g,S])=>S.forEach(x=>L.push({k:'page',t:x.l,d:'Page',go:()=>{if(x.mm)mealMode=x.mm;if(x.bm)bodyMode=x.bm;if(x.nm)mindMode=x.nm;if(x.hm)hubMode=x.hm;go(x.p);render()}})));
 HELP.forEach(([h,E])=>E.forEach(e=>{if(e[3]&&!NATIVE)return;L.push({k:'help',t:e[0],d:h,go:()=>gsShow(e[2])})}));
 ['Goals and calories','Reminders','Notifications','Appearance and layout','Progress','Your data','Sync with your other devices','About and sharing','Lock the app','Sounds','Opening the app'].forEach(t=>L.push({k:'set',t,d:'Setting',go:()=>gsShow({p:'me',sel:'text:'+t,say:'Here’s '+t.toLowerCase()+'.'})}));
 return L}
let UXI=null;
// filters: which kinds of results to show (one picked = more of that kind)
const UXF=[['all','All'],['food','Foods'],['ex','Exercises'],['rec','Recipes'],['page','Pages'],['set','Settings'],['help','Help']];let uxF='all';
function uxSearch(q){q=q.trim().toLowerCase();if(!q)return[];if(typeof fold==='function')q=fold(q);const W=q.split(/\s+/),hit0=s=>{s=s.toLowerCase();return W.every(w=>s.includes(w))},
 // in another language, also match the translated words (accents ignored) and food names
 hit=s=>hit0(s)||(typeof I18N!=='undefined'&&I18N&&typeof fold==='function'&&hit0(fold(s.split(' · ').map(x=>t(x)).join(' ')+' '+(typeof foodAlt==='function'?foodAlt(s):'')))),out=[],on=k=>uxF==='all'||uxF===k,n=k=>uxF===k?25:k==='food'?6:5;
 UXI=UXI||uxIndex();UXI.filter(x=>on(x.k)&&(hit0(x.t+' '+x.d)||hit(x.t)||hit(x.d))).slice(0,uxF==='all'?6:25).forEach(x=>out.push(x));
 if(on('ex'))LIB.filter(e=>hit(e.name+' '+e.cat)).slice(0,n('ex')).forEach(e=>out.push({k:'ex',t:e.name,d:'Exercise · '+e.cat,go:()=>{libMode='exercises';libQ=e.name;libCat='All';go('library');render()}}));
 if(on('rec'))allRecipes().filter(r=>hit(r.name)).slice(0,n('rec')).forEach(r=>out.push({k:'rec',t:r.name,d:'Recipe · '+Math.round(r.k)+' kcal',go:()=>{mealMode='recipes';mealRecipe=r.id;go('meals');render();scrollTo(0,0)}}));
 const F=[];if(on('food'))for(let i=0;i<FOODS.length&&F.length<n('food');i++){if(hit(FOODS[i][0]))F.push(FOODS[i])}
 F.forEach(f=>out.push({k:'food',t:f[0],d:'Food · '+f[2]+' kcal per '+f[1],go:()=>{go('food');setTimeout(()=>{const s=document.getElementById('fdq');if(s){s.value=f[0];s.dispatchEvent(new Event('input',{bubbles:true}));s.focus();s.scrollIntoView({block:'center'})}},250)}}));
 return out}
const UXIC={page:'menu',help:'tip',set:'settings',ex:'workout',rec:'cook',food:'salad'};
function uxSearchOpen(){let o=document.getElementById('uxsearch');if(!o){o=document.createElement('div');o.id='uxsearch';o.innerHTML=`<div class="box" role="dialog" aria-label="Search everything"><div class="row" style="gap:8px;flex-wrap:nowrap"><input id="uxq" type="search" placeholder="Search foods, exercises, recipes, settings, help…" aria-label="Search everything" autocomplete="off"><button type="button" class="ghost" data-uxs="x" aria-label="Close">✕</button></div><details class="uxfil"><summary>Filters <span class="lab" id="uxfnow"></span></summary><div class="row" role="radiogroup" aria-label="Show only">${UXF.map(([k,l])=>`<button type="button" class="chip" role="radio" data-uxf="${k}" aria-checked="${k===uxF}" aria-pressed="${k===uxF}">${l}</button>`).join('')}</div></details><div id="uxres" role="listbox" aria-label="Results"></div><p class="lab uxkb">${FINE?'↑ ↓ to move · Enter to open · Esc to close':''}</p></div>`;document.body.appendChild(o);
  const q=o.querySelector('#uxq'),res=o.querySelector('#uxres');let R=[],sel=0;
  const draw=()=>{R=uxSearch(q.value);sel=Math.min(sel,Math.max(0,R.length-1));res.innerHTML=R.length?R.map((x,i)=>`<button type="button" class="uxr${i===sel?' on':''}" data-uxs="${i}" role="option" aria-selected="${i===sel}"><span aria-hidden="true"><img class="emo" src="img/emo/${UXIC[x.k]}.webp" alt="" width="26" height="26"></span><span><b>${esc(x.t)}</b><span class="lab">${esc(x.d)}</span></span></button>`).join(''):q.value.trim()?`${typeof DEWEY_ART!=='undefined'&&DEWEY_ART?'<img src="img/art/buddy-magnify.webp" alt="" class="emptyart">':''}<p class="lab" style="padding:8px;text-align:center">Nothing found for “${esc(q.value)}”.</p>`:`<p class="lab" style="padding:8px">Try “protein”, “squat”, “sync”, “water” or “meal plan”.</p>`};
  const pick=i=>{const x=R[i];if(!x)return;o.hidden=true;document.body.classList.remove('qaopen');x.go()};
  q.addEventListener('input',()=>{sel=0;draw()});q.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){sel=Math.min(R.length-1,sel+1);draw();e.preventDefault()}else if(e.key==='ArrowUp'){sel=Math.max(0,sel-1);draw();e.preventDefault()}else if(e.key==='Enter'){pick(sel);e.preventDefault()}else if(e.key==='Escape'){o.hidden=true;e.preventDefault()}});
  o.addEventListener('click',e=>{const f=e.target.closest('[data-uxf]');if(f){uxF=f.dataset.uxf;o.querySelectorAll('[data-uxf]').forEach(c=>{c.setAttribute('aria-pressed',c===f);c.setAttribute('aria-checked',c===f)});const L=(UXF.find(x=>x[0]===uxF)||[])[1];o.querySelector('#uxfnow').textContent=uxF==='all'?'':'· '+L;sel=0;draw();q.focus();return}
  const b=e.target.closest('[data-uxs]');if(e.target===o||(b&&b.dataset.uxs==='x')){o.hidden=true;return}if(b)pick(+b.dataset.uxs)});o._draw=draw}
 o.hidden=false;const q=o.querySelector('#uxq');q.value='';o._draw();setTimeout(()=>q.focus(),30)}
{const h=document.querySelector('header.top .wrap');if(h&&!document.getElementById('uxsbtn')){const b=document.createElement('button');b.id='uxsbtn';b.type='button';b.setAttribute('aria-label','Search everything');b.title='Search (Ctrl+K)';b.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M16.5 16.5 21 21" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>';b.addEventListener('click',uxSearchOpen);h.appendChild(b)}}

/* ---------- keyboard shortcuts ---------- */
const UXKEYS=[['Ctrl + K  or  /','Search everything'],['1 – 7','Jump to Home, Train, Eat, Body, Mind, Hub, Me'],['N  or  +','Quick add'],['Esc','Close what’s open'],['Enter','Save the form you’re in'],['?','Show these shortcuts']];
function uxKeysOpen(){let o=document.getElementById('uxkeys');if(!o){o=document.createElement('div');o.id='uxkeys';o.innerHTML=`<div class="box" role="dialog" aria-label="Keyboard shortcuts"><div class="ex-top"><h3>Keyboard shortcuts</h3><button type="button" class="ghost" data-uxk="x" aria-label="Close">✕</button></div>${UXKEYS.map(([k,d])=>`<div class="uxkrow"><kbd>${esc(k)}</kbd><span>${esc(d)}</span></div>`).join('')}</div>`;document.body.appendChild(o);o.addEventListener('click',e=>{if(e.target===o||e.target.closest('[data-uxk]'))o.hidden=true})}o.hidden=false}
document.addEventListener('keydown',e=>{const typing=e.target.closest&&e.target.closest('input,textarea,select,[contenteditable=true]');
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();uxSearchOpen();return}
 if(e.key==='Escape'){['uxsearch','uxkeys','uxpick'].forEach(id=>{const o=document.getElementById(id);if(o&&!o.hidden){o.hidden=true;e.preventDefault()}});return}
 if(typing||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='/'){e.preventDefault();uxSearchOpen()}else if(e.key==='?'){e.preventDefault();uxKeysOpen()}});
// Back on the phone closes these too
{const _b=backInside;backInside=function(){for(const id of ['uxpick','uxsearch','uxkeys']){const o=document.getElementById(id);if(o&&!o.hidden){o.hidden=true;return true}}return _b()}}

/* ---------- drag and drop on a computer ---------- */
function uxDrag(){if(!FINE)return;
 document.querySelectorAll('#view .pe').forEach(r=>{if(r.draggable)return;r.draggable=true;r.classList.add('uxdrag')});
 document.querySelectorAll('#view .mrow').forEach(r=>{const has=r.querySelector('[data-act=mopen]');r.draggable=!!has;r.classList.toggle('uxdrag',!!has);r.classList.add('uxdrop')})}
let uxDragSrc=null;
const slotOf=r=>{const b=r.querySelector('[data-d][data-s]');return b?{d:b.dataset.d,s:b.dataset.s}:null};
V0.addEventListener('dragstart',e=>{const r=e.target.closest&&e.target.closest('.pe,.mrow');if(!r)return;uxDragSrc=r.classList.contains('pe')?{k:'pe',i:+r.dataset.i}:{k:'m',...slotOf(r)};r.classList.add('uxdragging');try{e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','x')}catch(x){}});
V0.addEventListener('dragend',e=>{document.querySelectorAll('.uxdragging,.uxover').forEach(x=>x.classList.remove('uxdragging','uxover'));uxDragSrc=null});
V0.addEventListener('dragover',e=>{if(!uxDragSrc)return;const r=e.target.closest(uxDragSrc.k==='pe'?'.pe':'.mrow');if(!r)return;e.preventDefault();document.querySelectorAll('.uxover').forEach(x=>x!==r&&x.classList.remove('uxover'));r.classList.add('uxover')});
V0.addEventListener('drop',e=>{if(!uxDragSrc)return;const S=uxDragSrc;uxDragSrc=null;
 if(S.k==='pe'){const r=e.target.closest('.pe');if(!r)return;e.preventDefault();const to=+r.dataset.i,E=st.plan.ex;if(to===S.i)return;const U=snap(),[x]=E.splice(S.i,1);E.splice(to,0,x);save();render();U('Moved '+x.name);return}
 const r=e.target.closest('.mrow');if(!r)return;e.preventDefault();const T=slotOf(r);if(!T||!S.d||(T.d===S.d&&T.s===S.s))return;const U=snap(),P=st.mealPlan,a=(P[S.d]||{})[S.s],bb=(P[T.d]||{})[T.s];P[T.d]=P[T.d]||{};P[S.d]=P[S.d]||{};
 if(bb)P[S.d][S.s]=bb;else delete P[S.d][S.s];P[T.d][T.s]=a;save();render();U(bb?'Swapped meals':'Moved meal')});

/* ---------- wide screens: use the space ---------- */
function uxWide(){/* the PC layout already puts cards side by side; the workout demo sits beside the sets (CSS) */}
addEventListener('resize',()=>{try{uxWide()}catch(e){}});

/* ---------- hover hints for icon-only buttons ---------- */
function uxHints(){if(!FINE)return;document.querySelectorAll('button[aria-label]:not([title]),a[aria-label]:not([title])').forEach(b=>{if(b.textContent.trim().length<3)b.title=b.getAttribute('aria-label')})}
new MutationObserver(()=>{clearTimeout(uxHints.t);uxHints.t=setTimeout(uxHints,200)}).observe(document.body,{childList:true,subtree:true});

/* ---------- favorites and recent first ---------- */
let UXREC=null,UXRECN=-1;
function uxRecent(){if(UXRECN===st.food.length&&UXREC)return UXREC;const M=new Map();st.food.slice(-400).forEach((f,i)=>{const k=String(f.fk||f.n||'').toLowerCase();if(k)M.set(k,(M.get(k)||0)+1+i/400)});(st.myFoods||[]).forEach(f=>{const k=String(f[0]).toLowerCase();M.set(k,(M.get(k)||0)+2)});UXREC=M;UXRECN=st.food.length;return M}
{const _fs=foodScore;foodScore=function(f,i,q,ws){const s=_fs(f,i,q,ws);if(s>=99)return s;const n=uxRecent().get(f[0].toLowerCase());return n?s-Math.min(1.6,.6+n*.2):s}}

/* ---------- instant feedback while the big food list loads ---------- */
V0.addEventListener('input',e=>{if(e.target.id!=='fdq'||window.THRIVE_FOODS2)return;setTimeout(()=>{const r=document.getElementById('fdres');if(r&&!window.THRIVE_FOODS2&&e.target.value.trim()&&!r.querySelector('.uxshim'))r.insertAdjacentHTML('beforeend','<div class="uxshim" aria-hidden="true"><i></i><i></i><i></i></div><p class="lab uxshim-t">Loading 4,000 more foods…</p>')},30)});
