/* Littlespring · Therapy and psychiatry notes (12.72). Mind › Therapy.
   Two sections, each with: next appointment, "Bring up next time" (check off when you've talked about it),
   and notes from each visit. Therapy notes have takeaways and things to try; psychiatry notes have medicine
   changes, side effects and how things have been since the last visit (1–5).
   Saved in st.mindNotes {th:{next, items:[{id,t,done,dd}], notes:[{id,d,txt,take,hw}]}, ps:{next, items, notes:[{id,d,txt,meds,side,feel}]}}.
   Private: never in friend cards; listed in Privacy so it can be exported or deleted. Setting tnHide hides note text until tapped. */
let tnMode='th',tnEdit=null,tnShow=new Set();
function tnData(){let M=st.mindNotes;if(!M||typeof M!=='object')M=st.mindNotes={};['th','ps'].forEach(k=>{const o=M[k]&&typeof M[k]==='object'?M[k]:(M[k]={});if(!Array.isArray(o.items))o.items=[];if(!Array.isArray(o.notes))o.notes=[]});return M}
const TNL={th:'Therapy',ps:'Psychiatry'};
const TNFEEL=['😞','😕','😐','🙂','😄'];
function tnNoteHTML(k,n){const hide=st.settings.tnHide&&!tnShow.has(n.id);
 const body=hide?`<button class="ghost" data-act="tnreveal" data-id="${n.id}" style="margin:4px 0 0">Show note</button>`:
  `${n.txt?`<p style="margin:4px 0;white-space:pre-wrap">${esc(n.txt)}</p>`:''}
  ${k==='th'&&n.take?`<div class="lab" style="margin-top:6px">Takeaways</div><p style="margin:2px 0;white-space:pre-wrap">${esc(n.take)}</p>`:''}
  ${k==='th'&&n.hw?`<div class="lab" style="margin-top:6px">Things to try</div><p style="margin:2px 0;white-space:pre-wrap">${esc(n.hw)}</p>`:''}
  ${k==='ps'&&n.feel?`<div class="lab" style="margin-top:6px">Since the last visit</div><p style="margin:2px 0;font-size:20px">${TNFEEL[n.feel-1]}</p>`:''}
  ${k==='ps'&&n.meds?`<div class="lab" style="margin-top:6px">Medicine changes</div><p style="margin:2px 0;white-space:pre-wrap">${esc(n.meds)}</p>`:''}
  ${k==='ps'&&n.side?`<div class="lab" style="margin-top:6px">Side effects</div><p style="margin:2px 0;white-space:pre-wrap">${esc(n.side)}</p>`:''}`;
 return`<div class="tnnote" style="border-top:1px solid var(--line);padding:10px 0"><div class="row" style="justify-content:space-between;align-items:center"><b>${fmtD(n.d)}</b>
  <span><button class="ghost" data-act="tnedit" data-id="${n.id}" aria-label="Edit note from ${fmtD(n.d)}">Edit</button><button class="ghost" data-act="tndel" data-id="${n.id}" aria-label="Delete note from ${fmtD(n.d)}">Delete</button></span></div>${body}</div>`}
function tnFormHTML(k,n){n=n||{d:today()};const ta=(id,lab,v,ph)=>`<label class="lab" for="${id}" style="display:block;margin-top:8px">${lab}</label><textarea id="${id}" rows="3" placeholder="${ph}" style="width:100%">${esc(v||'')}</textarea>`;
 return`<div class="card" id="tnform"><h3 style="margin:0 0 6px">${n.id?'Edit note':k==='th'?'Notes from a therapy session':'Notes from a psychiatry visit'}</h3>
 <label class="lab" for="tnd">Date</label> <input type="date" id="tnd" value="${n.d}" max="${today()}">
 ${ta('tntxt','What you talked about',n.txt,'Anything you want to remember')}
 ${k==='th'?ta('tntake','Takeaways',n.take,'What clicked, what you learned')+ta('tnhw','Things to try before next time',n.hw,'A skill, a worksheet, a small step'):
  `<div class="lab" style="margin-top:8px">How things have been since the last visit</div><div class="row" style="gap:4px;margin-top:4px">${TNFEEL.map((e,i)=>`<button class="chip" style="font-size:22px;margin:0;min-width:48px" data-act="tnfeel" data-v="${i+1}" aria-pressed="${n.feel===i+1}" aria-label="${i+1} of 5">${e}</button>`).join('')}</div>`+
  ta('tnmeds','Medicine changes',n.meds,'Started, stopped or changed doses')+ta('tnside','Side effects',n.side,'Anything you noticed')}
 <div class="row" style="gap:8px;margin-top:10px"><button class="pri" data-act="tnsave" data-id="${n.id||''}">Save</button><button class="ghost" data-act="tncancel">Cancel</button></div></div>`}
function vTherapy(){const M=tnData(),k=tnMode,o=M[k],open=o.items.filter(x=>!x.done),done=o.items.filter(x=>x.done).slice(-5).reverse(),N=o.notes.slice().sort((a,b)=>b.d.localeCompare(a.d));
 const seg=`<div class="seg" style="margin:0 0 12px">${['th','ps'].map(x=>`<button data-act="tnmode" data-m="${x}" aria-pressed="${k===x}">${TNL[x]} notes</button>`).join('')}</div>`;
 const nx=o.next&&o.next>=today()?`<p style="margin:0 0 4px"><b>Next ${k==='th'?'session':'visit'}:</b> ${fmtD(o.next)}</p>`:'';
 $('#bodyc').innerHTML=seg+`<div class="card" id="tnnext">${nx}<label class="lab" for="tnnx">${k==='th'?'Next session':'Next visit'}</label> <input type="date" id="tnnx" value="${o.next||''}" min="${today()}"></div>
 <div class="card" id="tnbring"><h3 style="margin:0 0 2px">Bring up next time</h3><p class="lab" style="margin:0 0 8px">${k==='th'?'Thoughts, worries or wins to talk about in your next session.':'Questions for your psychiatrist, and how your medicine is going.'}</p>
  ${open.map(x=>`<label class="row" style="gap:10px;flex-wrap:nowrap;align-items:flex-start;margin:6px 0"><input type="checkbox" data-act="tntick" data-id="${x.id}" style="width:22px;min-height:22px"><span style="flex:1">${esc(x.t)}</span></label>`).join('')||`<p class="lab">Nothing yet.</p>`}
  <form class="row" id="tnaddf" style="gap:6px;margin-top:6px"><input id="tnadd" aria-label="Add something to bring up" placeholder="Add something to bring up" style="flex:1" maxlength="300"><button class="pri">Add</button></form>
  ${done.length?`<details style="margin-top:8px"><summary class="lab">Talked about</summary>${done.map(x=>`<p class="lab" style="margin:4px 0"><s>${esc(x.t)}</s>${x.dd?' · '+fmtD(x.dd):''} <button class="ghost" data-act="tnundo" data-id="${x.id}">Undo</button></p>`).join('')}</details>`:''}</div>
 ${tnEdit?tnFormHTML(k,tnEdit.id?o.notes.find(n=>n.id===tnEdit.id):null):`<button class="pri wide" data-act="tnnew" style="margin:4px 0 12px">${k==='th'?'Add notes from a session':'Add notes from a visit'}</button>`}
 <div class="card" id="tnlist"><h3 style="margin:0">${k==='th'?'Session notes':'Visit notes'}</h3>${N.map(n=>tnNoteHTML(k,n)).join('')||`<p class="lab">Your notes will show here.</p>`}</div>
 <div class="card"><label class="row" style="gap:10px;flex-wrap:nowrap"><input type="checkbox" id="tnhide" ${st.settings.tnHide?'checked':''} style="width:22px;min-height:22px"><span style="flex:1">Hide note text until I tap it</span></label>
  <p class="lab" style="margin:6px 0 0">These notes stay on your phone (and in your encrypted sync). They’re never on your friend card.</p></div>`}
{const _vm=vMindTab;vMindTab=function(){if(mindMode!=='therapy')return _vm.apply(this,arguments);$('#view').innerHTML=`<div class="wrap"><h1>Therapy</h1><div id="bodyc"></div></div>`;vTherapy()}}
if(typeof SUBS!=='undefined'&&SUBS.mind&&!SUBS.mind.some(x=>x.nm==='therapy'))SUBS.mind.push({p:'mind',l:'Therapy',nm:'therapy'});
function tnRer(){const y=scrollY;vTherapy();scrollTo(0,y)}
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act^=tn]');if(!b)return;const a=b.dataset.act,M=tnData(),o=M[tnMode],id=b.dataset.id;
 if(a==='tnmode'){tnMode=b.dataset.m;tnEdit=null;tnRer();return}
 if(a==='tnnew'){tnEdit={};tnRer();setTimeout(()=>{const f=$('#tnform');f&&f.scrollIntoView({block:'start',behavior:'smooth'})},50);return}
 if(a==='tnedit'){tnEdit={id,feel:(o.notes.find(n=>n.id===id)||{}).feel};tnRer();setTimeout(()=>{const f=$('#tnform');f&&f.scrollIntoView({block:'start',behavior:'smooth'})},50);return}
 if(a==='tncancel'){tnEdit=null;tnRer();return}
 if(a==='tnfeel'){const v=+b.dataset.v;tnEdit.feel=tnEdit.feel===v?0:v;document.querySelectorAll('[data-act=tnfeel]').forEach(x=>x.setAttribute('aria-pressed',+x.dataset.v===tnEdit.feel));return}
 if(a==='tnsave'){const g=s=>{const el=$(s);return el?el.value.trim():''};const n={d:g('#tnd')||today(),txt:g('#tntxt')};
  if(tnMode==='th'){n.take=g('#tntake');n.hw=g('#tnhw')}else{n.meds=g('#tnmeds');n.side=g('#tnside');if(tnEdit.feel)n.feel=tnEdit.feel}
  if(!n.txt&&!n.take&&!n.hw&&!n.meds&&!n.side&&!n.feel){toast('Write something first');return}
  Object.keys(n).forEach(x=>{if(n[x]===''||n[x]==null)delete n[x]});
  if(id){const i=o.notes.findIndex(x=>x.id===id);if(i>=0)o.notes[i]={id,...n}}else o.notes.push({id:'tn'+nid(),...n});
  tnEdit=null;save();toast('Note saved');tnRer();return}
 if(a==='tndel'){ask('Delete this note?','Delete').then(okk=>{if(!okk)return;const U=snap();o.notes=o.notes.filter(x=>x.id!==id);save();tnRer();U('Note deleted')});return}
 if(a==='tnreveal'){tnShow.add(id);tnRer();return}
 if(a==='tntick'){const x=o.items.find(i=>i.id===id);if(x){x.done=true;x.dd=today();save();setTimeout(tnRer,250)}return}
 if(a==='tnundo'){const x=o.items.find(i=>i.id===id);if(x){x.done=false;delete x.dd;save();tnRer()}return}},true);
V0.addEventListener('submit',e=>{if(e.target.id!=='tnaddf')return;e.preventDefault();const i=$('#tnadd'),v=i.value.trim();if(!v)return;tnData()[tnMode].items.push({id:'tb'+nid(),t:v});save();tnRer();setTimeout(()=>{const x=$('#tnadd');x&&x.focus()},30)},true);
V0.addEventListener('change',e=>{const el=e.target;if(el.id==='tnnx'){tnData()[tnMode].next=el.value||'';save();tnRer()}if(el.id==='tnhide'){st.settings.tnHide=el.checked;tnShow.clear();save();tnRer()}},true);
