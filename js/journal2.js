/* Littlespring · Journal: filters, search, and pivotal moments.
   Pin any note, workout note or gratitude day as a ⭐ pivotal moment. Highlights collects them at the top
   as a timeline of the big moments in your life. */
let jF={k:'all',q:'',y:'',n:40};
const JKINDS=[['all','All'],['j','📝 Notes'],['w','🏋️ Workouts'],['g','🙏 Gratitude'],['pin','⭐ Pivotal']];
function jItems(){const J=journal().map(j=>({t:j.t,d:j.d,kind:'j',id:j.id,txt:j.x,pin:!!j.pin,ttl:j.ttl||''})),
 S=sessions().filter(s=>s.note||s.mood).map(s=>({t:s.t,d:s.date,kind:'w',id:s.id,s,txt:(s.note||'')+' '+(s.routine||''),pin:!!s.pin,ttl:s.pinT||''})),
 G=grat().filter(g=>(g.t||[]).some(Boolean)).map(g=>({t:Date.parse(g.d+'T21:00'),d:g.d,kind:'g',id:g.id||'g'+g.d,g,txt:(g.t||[]).filter(Boolean).join(' · '),pin:!!g.pin,ttl:g.pinT||''}));
 return[...J,...S,...G].sort((a,b)=>b.t-a.t)}
function jFiltered(A){const q=(typeof fold==='function'?fold:(x=>String(x).toLowerCase()))(jF.q.trim());
 return A.filter(x=>(jF.k==='all'?x.kind!=='g':jF.k==='pin'?x.pin:x.kind===jF.k)&&(!jF.y||String(x.d).startsWith(jF.y))&&(!q||(typeof fold==='function'?fold:(s=>String(s).toLowerCase()))(x.txt+' '+x.ttl).includes(q)))}
const jPinBtn=x=>`<button class="ghost jpin" data-act="jpin" data-k="${x.kind}" data-id="${esc(x.id)}" aria-pressed="${x.pin}" aria-label="${x.pin?'Unpin this moment':'Pin as a pivotal moment'}" title="${x.pin?'Pivotal moment':'Pin as a pivotal moment'}">${x.pin?'⭐':'☆'}</button>`;
const jD=d=>d===today()?'Today':fmtD(d)+(String(d).slice(0,4)!==today().slice(0,4)?', '+String(d).slice(0,4):'');
function jCard(x){const head=x.kind==='w'?`🏋️ ${jD(x.d)}${x.s.routine?' · '+esc(x.s.routine):''}`:x.kind==='g'?`🙏 ${jD(x.d)}`:jD(x.d);
 const ttl=x.pin&&x.ttl?`<div class="jttl">⭐ ${esc(x.ttl)}</div>`:'';
 const body=x.kind==='j'?`<p style="margin:4px 0 0;white-space:pre-wrap">${esc(x.txt)}</p>`:x.kind==='g'?`<ol class="jgr">${x.g.t.filter(Boolean).map(t=>`<li>${esc(t)}</li>`).join('')}</ol>`
  :(()=>{const s=x.s,m=MOODS.find(y=>y[0]===s.mood);return`<span class="lab">${esc(s.dur||0)} min${s.effort!=null?' · effort '+esc(s.effort)+'/10':''}${painTxt(s)}${m?' · '+m[1]+' '+m[2]:''}</span>${s.note?`<p style="margin:6px 0 0;white-space:pre-wrap">${esc(s.note)}</p>`:''}`})();
 return`<div class="card jcard${x.pin?' pinned':''}"><div class="ex-top"><b>${head}</b><span class="row" style="gap:2px;flex-wrap:nowrap">${jPinBtn(x)}${x.kind==='j'?`<button class="ghost" data-act="jdel" data-id="${esc(x.id)}" aria-label="Delete note" style="min-height:32px;padding:0 6px">✕</button>`:''}</span></div>${ttl}${body}
  ${x.pin?`<details class="jname"><summary class="lab">${x.ttl?'Rename this moment':'Give this moment a name'}</summary><form class="row jttlf" data-k="${x.kind}" data-id="${esc(x.id)}" style="gap:6px;flex-wrap:nowrap;margin-top:4px"><input name="t" maxlength="60" value="${esc(x.ttl)}" placeholder="e.g. First 5K, New job, Moved to NYC" aria-label="Name this moment" style="flex:1;min-width:0"><button>Save</button></form></details>`:''}</div>`}
// the big moments, oldest first, as a little timeline
function jHighlights(A){const P=A.filter(x=>x.pin).sort((a,b)=>a.t-b.t);if(!P.length)return`<div class="card jhl"><h3>⭐ Highlights</h3><p class="lab" style="margin:4px 0 0">Tap ☆ on any note, workout or gratitude day to pin it as a pivotal moment. Your big moments collect here as a timeline to look back on.</p></div>`;
 const rnd=P[Math.floor((Date.now()/864e5|0)%P.length)];
 return`<details class="card jhl" ${st.settings.jhlOpen===false?'':'open'}><summary style="cursor:pointer;min-height:40px;display:flex;align-items:center"><h3 style="margin:0">⭐ Highlights · ${P.length} pivotal moment${P.length===1?'':'s'}</h3></summary>
  <p class="lab" style="margin:4px 0 8px">Remember this? <b>${esc(rnd.ttl||jShort(rnd))}</b> · ${jD(rnd.d)}</p>
  <ol class="jtl">${P.map(x=>`<li><button class="ghost" data-act="jgo" data-k="${x.kind}" data-id="${esc(x.id)}"><span class="lab">${fmtD(x.d)}${x.d.slice(0,4)!==today().slice(0,4)?' '+x.d.slice(0,4):''}</span><b>${esc(x.ttl||jShort(x))}</b></button></li>`).join('')}</ol></details>`}
const jShort=x=>{const s=(x.kind==='w'?(x.s.note||x.s.routine||'Workout'):x.txt).replace(/\s+/g,' ').trim();return s.length>70?s.slice(0,68)+'…':s};
vNotesAll=function(){const A=jItems(),L=jFiltered(A),yrs=[...new Set(A.map(x=>String(x.d).slice(0,4)))].sort().reverse();
 $('#bodyc').innerHTML=`<div class="card"><h3>📝 Journal</h3><form id="jf"><textarea id="jt" rows="3" required placeholder="Anything on your mind today"></textarea>
  <label class="row" style="gap:8px;margin-top:6px;flex-wrap:nowrap"><input type="checkbox" id="jpinnew" style="width:22px;min-height:22px"><span>⭐ This is a pivotal moment</span></label>
  <button class="pri" style="margin-top:6px">Save note</button></form><p class="lab" style="margin:6px 0 0">Workout notes from after each workout show up here too.</p></div>
 ${A.length?jHighlights(A):''}
 ${A.length?`<div class="card jfil"><input type="search" id="jq" value="${esc(jF.q)}" placeholder="Search your journal" aria-label="Search your journal">
  <div class="row" style="gap:6px;margin-top:8px">${JKINDS.map(([k,l])=>`<button class="chip" data-act="jkind" data-k="${k}" aria-pressed="${jF.k===k}">${l}</button>`).join('')}</div>
  ${yrs.length>1?`<div class="row" style="gap:6px;margin-top:6px"><button class="chip" data-act="jyear" data-y="" aria-pressed="${!jF.y}">Any year</button>${yrs.map(y=>`<button class="chip" data-act="jyear" data-y="${y}" aria-pressed="${jF.y===y}">${y}</button>`).join('')}</div>`:''}
  <p class="lab" style="margin:8px 0 0" id="jcount">${L.length} ${L.length===1?'entry':'entries'}</p></div>`:''}
 <div id="jlist">${jList(L,A)}</div>`};
function jList(L,A){if(!A.length)return emptyArt('journal','Nothing here yet. Write a note above, or add one after your next workout.');
 if(!L.length)return`<p class="lab" style="text-align:center;margin:16px 0">${jF.k==='pin'?'No pivotal moments yet. Tap ☆ on an entry to pin it.':'Nothing matches. Try another word or filter.'}</p>`;
 return L.slice(0,jF.n).map(jCard).join('')+(L.length>jF.n?`<button class="wide" data-act="jmore" style="margin-top:8px">Show more (${L.length-jF.n} left)</button>`:'')}
function jRefresh(){const A=jItems(),L=jFiltered(A),l=document.getElementById('jlist'),c=document.getElementById('jcount');if(l)l.innerHTML=jList(L,A);if(c)c.textContent=L.length+' '+(L.length===1?'entry':'entries')}
function jFind(k,id){if(k==='j')return journal().find(j=>j.id===id);if(k==='w')return sessions().find(s=>String(s.id)===id);if(k==='g')return grat().find(g=>(g.id||'g'+g.d)===id)}
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act^=j]');if(!b||!document.getElementById('jlist'))return;const a=b.dataset.act;
 if(a==='jkind'){jF.k=b.dataset.k;jF.n=40;render();return}
 if(a==='jyear'){jF.y=b.dataset.y;jF.n=40;render();return}
 if(a==='jmore'){jF.n+=40;jRefresh();return}
 if(a==='jpin'){const o=jFind(b.dataset.k,b.dataset.id);if(!o)return;const U=snap();o.pin=!o.pin;if(!o.pin){delete o.pin}save();const y=scrollY;render();scrollTo(0,y);U(o.pin?'⭐ Pinned as a pivotal moment':'Unpinned');return}
 if(a==='jgo'){jF.k='pin';jF.q='';jF.y='';render();setTimeout(()=>{const c=document.querySelector(`#jlist [data-act=jpin][data-id="${CSS.escape(b.dataset.id)}"]`);if(c){const card=c.closest('.card');card.scrollIntoView({block:'center',behavior:'smooth'});card.classList.add('jflash');setTimeout(()=>card.classList.remove('jflash'),1600)}},120);return}});
V0.addEventListener('input',e=>{if(e.target.id==='jq'){jF.q=e.target.value;jF.n=40;jRefresh()}});
V0.addEventListener('toggle',e=>{if(e.target.classList&&e.target.classList.contains('jhl')){st.settings.jhlOpen=e.target.open;save()}},true);
// saving a note (with the pivotal-moment box) and naming a moment
V0.addEventListener('submit',e=>{const f=e.target;
 if(f.id==='jf'){e.preventDefault();e.stopImmediatePropagation();const t=($('#jt').value||'').trim();if(!t)return;const U=snap(),pin=$('#jpinnew')&&$('#jpinnew').checked;
  journal().push({id:nid(),d:today(),t:Date.now(),x:t.slice(0,4000),...(pin?{pin:true}:{})});save();render();U(pin?'⭐ Saved as a pivotal moment':'Note saved');return}
 if(f.classList.contains('jttlf')){e.preventDefault();const o=jFind(f.dataset.k,f.dataset.id);if(!o)return;const v=(f.t.value||'').trim().slice(0,60);
  if(f.dataset.k==='j'){if(v)o.ttl=v;else delete o.ttl}else{if(v)o.pinT=v;else delete o.pinT}save();const y=scrollY;render();scrollTo(0,y);toast(v?'Moment named':'Name removed')}},true);
