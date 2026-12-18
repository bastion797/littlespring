/* Littlespring · Your own layout: reorder the bottom tabs, and reorder, move or hide the small tabs inside each one. */
const NAVG=['home','train','eat','body','mind','hub','me'],NAVN={home:'Home',train:'Train',eat:'Eat',body:'Body',mind:'Mind',hub:'Hub',me:'Me'};
const subId=x=>x.p+'|'+(x.mm||x.bm||x.nm||x.hm||'');
const ALLSUBS=()=>Object.entries(SUBS).flatMap(([g,L])=>L.map(x=>({...x,g0:g,id:subId(x)})));
const LOCKED=new Set(['me|']);
const lay=()=>{const L=st.settings.layout;return L&&typeof L==='object'?L:{}};
function subsOf(g,all){const A=ALLSUBS(),L=lay(),O=L.order||{},hid=new Set(all?[]:(L.hidden||[])),placed=new Set(Object.values(O).flat());
 const ids=(O[g]||[]).filter(id=>A.some(x=>x.id===id)).concat(A.filter(x=>x.g0===g&&!placed.has(x.id)).map(x=>x.id));
 return ids.map(id=>A.find(x=>x.id===id)).filter(x=>x&&!hid.has(x.id))}
function navOrder(){const o=(lay().nav||[]).filter(g=>NAVG.includes(g));NAVG.forEach(g=>{if(!o.includes(g))o.push(g)});return o}
// the last sub-tab you used in each section, remembered between visits (so Eat opens on Meal plan if that's where you were)
const lastSub=(()=>{try{return JSON.parse(localStorage.getItem('ls_lastSub')||'{}')||{}}catch(e){return{}}})();
const lastSubSave=()=>{try{localStorage.setItem('ls_lastSub',JSON.stringify(lastSub))}catch(e){}};
function curGroup(){for(const g of NAVG){const hit=subsOf(g,true).find(x=>subActive(x));if(hit){if(lastSub[g]!==hit.id){lastSub[g]=hit.id;lastSubSave()}return g}}return groupOf(tab)}
function applySub(x){if(x.mm){mealMode=x.mm;mealRecipe=null;mealPick=null;recEdit=null}if(x.bm)bodyMode=x.bm;if(x.nm)mindMode=x.nm;if(x.hm)hubMode=x.hm;go(x.p);scrollTo(0,0)}
function applyNavOrder(){const nav=document.querySelector('nav.tabs');if(!nav)return;navOrder().forEach(g=>{const a=nav.querySelector(`a[data-t="${g}"]`);if(a)nav.appendChild(a)})}
/* tapping a bottom tab opens the last small tab you used there (or its first one) */
document.querySelector('nav.tabs')?.addEventListener('click',ev=>{const a=ev.target.closest('a[data-t]');if(!a)return;const g=a.dataset.t,S=subsOf(g);if(!S.length){const h=(a.getAttribute('href')||'').slice(1);if(!h)return;ev.preventDefault();go(h);scrollTo(0,0);return}
 const x=S.find(y=>y.id===lastSub[g])||S[0];ev.preventDefault();applySub(x)},true);
let layEdit=false;
function layoutHTML(){if(!layEdit)return`${typeof soundSetHTML==='function'?soundSetHTML():''}<div class="card"><b>Arrange tabs</b><p class="lab" style="margin:4px 0 8px">Reorder the bottom tabs, and move, reorder or hide the small tabs inside them.</p><button data-act="layon">Arrange tabs</button></div>`;
 const O=navOrder(),hid=new Set(lay().hidden||[]);
 return`<div class="card"><div class="ex-top"><b>Arrange tabs</b><button class="pri" data-act="layoff">Done</button></div>
 <p class="lab" style="margin:4px 0 8px">↑ ↓ to reorder. “Move to” puts a small tab under another bottom tab. 👁 hides it (you can show it again here).</p>
 ${O.map((g,gi)=>{const S=subsOf(g,true);return`<div style="border-top:1px solid var(--line);padding:10px 0 4px"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><b style="font-size:17px">${NAVN[g]}</b><span><button class="ghost" data-act="layg" data-g="${g}" data-d="-1" ${gi?'':'disabled'} aria-label="Move ${NAVN[g]} tab left">↑</button><button class="ghost" data-act="layg" data-g="${g}" data-d="1" ${gi<O.length-1?'':'disabled'} aria-label="Move ${NAVN[g]} tab right">↓</button></span></div>
  ${S.length?S.map((x,i)=>`<div class="row" style="gap:4px;flex-wrap:nowrap;padding:3px 0 3px 10px;${hid.has(x.id)?'opacity:.5':''}"><span style="flex:1;min-width:0">${esc(x.l)}</span>
   <button class="ghost" data-act="lays" data-g="${g}" data-id="${esc(x.id)}" data-d="-1" ${i?'':'disabled'} aria-label="Move ${esc(x.l)} up" style="min-width:36px;padding:0">↑</button><button class="ghost" data-act="lays" data-g="${g}" data-id="${esc(x.id)}" data-d="1" ${i<S.length-1?'':'disabled'} aria-label="Move ${esc(x.l)} down" style="min-width:36px;padding:0">↓</button>
   ${LOCKED.has(x.id)?'<span style="width:92px"></span>':`<select data-laymv="${esc(x.id)}" data-g="${g}" aria-label="Move ${esc(x.l)} to" style="width:92px;min-height:36px;padding:2px 4px;font-size:13px"><option value="">Move to…</option>${NAVG.filter(y=>y!==g&&y!=='home').map(y=>`<option value="${y}">${NAVN[y]}</option>`).join('')}</select>
   <button class="ghost" data-act="layh" data-id="${esc(x.id)}" aria-label="${hid.has(x.id)?'Show':'Hide'} ${esc(x.l)}" aria-pressed="${!hid.has(x.id)}" style="min-width:36px;padding:0">${hid.has(x.id)?'🚫':'👁'}</button>`}</div>`).join(''):'<p class="lab" style="margin:2px 0 0 10px">No small tabs</p>'}</div>`}).join('')}
 <button class="ghost" data-act="layreset" style="margin-top:6px">Reset to the original layout</button></div>`}
function layOrders(){const L=lay(),O={};NAVG.forEach(g=>{O[g]=subsOf(g,true).map(x=>x.id)});return{...L,order:O}}
V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='layon'){layEdit=true;render();return}if(a==='layoff'){layEdit=false;render();return}
 if(a==='layg'){const o=navOrder(),i=o.indexOf(b.dataset.g),j=i+(+b.dataset.d);if(j<0||j>=o.length)return;[o[i],o[j]]=[o[j],o[i]];st.settings.layout={...lay(),nav:o};save();applyNavOrder();render();return}
 if(a==='lays'){const L=layOrders(),A=L.order[b.dataset.g],i=A.indexOf(b.dataset.id),j=i+(+b.dataset.d);if(i<0||j<0||j>=A.length)return;[A[i],A[j]]=[A[j],A[i]];st.settings.layout=L;save();render();return}
 if(a==='layh'){const L=lay(),H=new Set(L.hidden||[]);H.has(b.dataset.id)?H.delete(b.dataset.id):H.add(b.dataset.id);st.settings.layout={...L,hidden:[...H]};save();render();return}
 if(a==='layreset'){st.settings.layout={};save();applyNavOrder();render();toast('Original layout restored');return}});
V0.addEventListener('change',ev=>{const t=ev.target;if(t.dataset.laymv==null||!t.value)return;const L=layOrders(),id=t.dataset.laymv;Object.keys(L.order).forEach(g=>{L.order[g]=L.order[g].filter(x=>x!==id)});L.order[t.value].push(id);st.settings.layout=L;save();render();toast('Moved to '+NAVN[t.value])});

/* ================= PC: keyboard shortcuts ================= */
(function(){const TABS=['home','workout','food','body','mind','hub','me'];
 const wide=()=>matchMedia('(min-width:1000px)').matches;
 const marks=()=>{document.querySelectorAll('nav.tabs a').forEach((a,i)=>{let k=a.querySelector('.kbd');if(wide()&&i<9){if(!k){k=document.createElement('span');k.className='kbd';k.setAttribute('aria-hidden','true');k.textContent=i+1;a.appendChild(k)}}else if(k)k.remove()})};
 marks();matchMedia('(min-width:1000px)').addEventListener('change',marks);
 document.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target;if(t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)))return;
  const open=[...document.querySelectorAll('#qa,#modal,#scan,.bcel,.lvup,#recap')].some(x=>!x.hidden&&x.offsetParent!==null);
  if(e.key==='Escape'){const q=document.getElementById('qa');if(q&&!q.hidden&&typeof qaClose==='function'){qaClose();e.preventDefault()}const s=document.getElementById('scan');if(s&&!s.hidden&&typeof closeScan==='function'){closeScan();e.preventDefault()}return}
  if(open)return;
  const L=[...document.querySelectorAll('nav.tabs a')];const n=+e.key;
  if(n>=1&&n<=L.length){L[n-1].click();e.preventDefault();return}
  if(e.key==='n'||e.key==='+'){const f=document.getElementById('fab');if(f){f.click();e.preventDefault()}}});
})();
