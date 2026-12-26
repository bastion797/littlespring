/* Littlespring · Start over (15.53). A brand-new Littlespring on this device, without losing anything: your data is put
   away here and comes back with one tap (Me › Your data and privacy, or the welcome screen).
   - Each set of data has a "slot". Photos, medical records and the sync base stay where they are, in databases named
     after their slot (lsDb in core.js); what's in localStorage is copied to the 'ls-kept' database (encrypted on Android).
   - Sync's settings are put away too. The fresh start isn't linked to anything, so nothing here can reach the synced copy
     or your other devices. Bringing the data back turns sync on again and it catches up as usual.
   - Nothing is changed until the copy has been saved and read back. */
const SO={list:[],busy:false,frozen:null};
// kept on the device whichever data is open: debug switches, one-time clean-ups, the slot itself
const SO_STAY=['ls_slot','ls_debug','ls_dbglog','ls_errs','ls_fakeios','ls_swgone','ls_wvtry','ls_atrestIdb','ls_rxin','wlog_test'];
// only Littlespring's own keys: other apps can share this website address
const soMine=k=>/^(ls_|wlog_)/.test(k)&&!SO_STAY.includes(k);
const soT=s=>typeof t==='function'?t(s):s;

function soDB(){return new Promise((res,rej)=>{const r=indexedDB.open('ls-kept',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function soTx(mode,fn){const d=await soDB();try{return await new Promise((res,rej)=>{const tx=d.transaction('kv',mode),q=fn(tx.objectStore('kv'));tx.oncomplete=()=>res(q&&q.result);tx.onerror=tx.onabort=()=>rej(tx.error||new Error('kept'))})}finally{d.close()}}
async function soGet(slot){const v=await soTx('readonly',s=>s.get('s'+slot));return v?await ATREST.openVal(v):null}
async function soPut(o){const v=await ATREST.sealVal(o);await soTx('readwrite',s=>s.put(v,'s'+o.slot))}
const soDel=slot=>soTx('readwrite',s=>s.delete('s'+slot));
async function soLoad(){const keys=await soTx('readonly',s=>s.getAllKeys())||[],L=[];
 for(const k of keys){const slot=String(k).slice(1);if(slot===LS_SLOT)continue;try{const o=await soGet(slot);if(o)L.push({slot,at:o.at,sum:o.sum})}catch(e){}}
 SO.list=L.sort((a,b)=>b.at-a.at);return L}

// stop every save on this page while the data is switched (a late save would write the old data over the new)
function soFreeze(){const S=Storage.prototype,s0=S.setItem,r0=S.removeItem,F={open:false};
 S.setItem=function(k,v){if(this===window.localStorage&&!F.open)return;return s0.call(this,k,v)};
 S.removeItem=function(k){if(this===window.localStorage&&!F.open)return;return r0.call(this,k)};
 F.undo=()=>{S.setItem=s0;S.removeItem=r0;SO.frozen=null};SO.frozen=F;return F}
function soWrite(ls){for(const k of Object.keys(localStorage))if(soMine(k))localStorage.removeItem(k);for(const[k,v]of Object.entries(ls))localStorage.setItem(k,v);if(ATREST.flush)ATREST.flush()}

function soSummary(){try{return bkSummary(st).split('\n').find(l=>/\b(workouts?|food entr|weigh-ins?|nights?)\b/.test(l)&&!/^(Made|Newest)/.test(l))||''}catch(e){return''}}
// anything worth keeping? (a fresh start nobody used isn't)
async function soUsed(){if(PRIV.some(x=>x[4]()>0)||draft)return true;
 try{if(await vGet('meta','hdr'))return true;for(const open of[phDB,picDB]){const db=await open();if(await new Promise((res,rej)=>{const q=db.transaction('p').objectStore('p').count();q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)}))return true}return false}catch(e){return true}}

/* put away what's open now, then open other data: a kept set, or a brand-new one (to = null) */
async function soSwitch(to){if(SO.busy)return;SO.busy=true;let F=null;
 try{if(ATREST.locked||ATREST.bad)throw new Error('locked');
  const next=to==null?null:await soGet(to);if(to!=null&&!(next&&next.ls&&next.ls[LS]))throw new Error('missing');
  const keep=to==null||await soUsed();
  F=soFreeze();
  const ls={};for(const k of Object.keys(localStorage))if(soMine(k)){const v=localStorage.getItem(k);if(v!=null)ls[k]=v}
  ls[LS]=JSON.stringify(st); // what's on screen, even if the last save didn't fit
  if(draft)ls[LSD]=JSON.stringify(draft);
  if(keep){await soPut({slot:LS_SLOT,at:Date.now(),sum:soSummary(),ls});const back=await soGet(LS_SLOT);if(!back||JSON.stringify(back.ls)!==JSON.stringify(ls))throw new Error('check')}
  const lang=st.settings.lang,fresh={settings:{...(lang?{lang}:{}),soAt:Date.now()}},slot=to==null?Date.now().toString(36):to;
  F.open=true;
  try{soWrite(next?next.ls:{[LS]:JSON.stringify(fresh)});localStorage.setItem('ls_slot',JSON.stringify(slot))}
  catch(e){soWrite(ls);localStorage.setItem('ls_slot',JSON.stringify(LS_SLOT));throw e}
  F.open=false;
  try{sessionStorage.setItem('ls_somsg',to==null?'new':'back')}catch(e){}
  history.replaceState(null,'',location.pathname+location.search);location.reload()}
 catch(e){if(F)F.undo();SO.busy=false;if(typeof dbgAdd==='function')dbgAdd('error','Start over: '+(e&&e.message||e));toast('That didn’t work, so nothing was changed. Try again in a moment.')}}

async function soStart(){if(SO.busy)return;if(typeof WALK!=='undefined'&&WALK.on){toast('Finish your walk first');return}
 const P=[soT('Start over with a brand-new Littlespring on this device?'),soT('Your data is put away safely on this device, with your photos and medical records. You can bring it back any time in Me › Your data and privacy.')];
 if(syCfg())P.push(soT('Sync is off in the fresh start. Your synced copy and your other devices stay as they are.'));
 if(await ask(P.join('\n\n'),'Start over'))await soSwitch(null)}
async function soBack(slot){if(SO.busy)return;if(typeof WALK!=='undefined'&&WALK.on){toast('Finish your walk first');return}
 const P=[soT('Bring this data back?')];if(await soUsed())P.push(soT('What’s here now is put away in its place, so you can switch again later.'));
 if(await ask(P.join('\n\n'),'Bring it back'))await soSwitch(slot)}
async function soForget(slot){if(slot===LS_SLOT||SO.busy)return;if(!await ask('Delete this put-away data for good? This can’t be undone.','Delete'))return;
 try{await soDel(slot);for(const n of['ls-sync','ls-vault','thrive_photos','wlog_pics'])indexedDB.deleteDatabase(lsDb(n,slot));await soLoad();toast('Put-away data deleted')}catch(e){toast('Couldn’t delete it. Try again in a moment.')}render()}

/* ---------- Me › Your data and privacy ---------- */
function soHTML(){return`<div id="socard"><div class="lab priv-h">Start over</div><p class="lab" style="margin:0 0 8px">Open a brand-new Littlespring, as if you just installed it. Handy for showing someone around or setting it up from the start. Your data is put away on this device, and you can bring it back.</p>
 <button data-act="anewstart">Start over</button>
 ${SO.list.map(o=>`<div class="privrow"><span class="pe" aria-hidden="true">🎒</span><span class="pt"><b>Put-away data</b><span class="lab" style="display:block">Put away ${fmtD(iso(new Date(o.at)))}</span>${o.sum?`<span class="lab" style="display:block">${esc(o.sum)}</span>`:''}</span><span class="pb"><button class="pri" data-act="anewback" data-k="${esc(o.slot)}">Bring it back</button><button class="ghost del" data-act="anewdel" data-k="${esc(o.slot)}">Delete</button></span></div>`).join('')}</div>`}
{const _p=privHTML;privHTML=function(){return _p.apply(this,arguments).replace(/<\/div>\s*$/,'')+soHTML()+'</div>'}}

/* ---------- the welcome screen: the way back ---------- */
{const _v=vWelcome;vWelcome=function(){const r=_v.apply(this,arguments);try{if(wzStep===0&&!wzPick&&SO.list.length&&!document.getElementById('sowel')){const b=document.querySelector('#view [data-act=wz][data-g=restore]');
 if(b)b.insertAdjacentHTML('afterend',`<button class="ghost" id="sowel" data-act="anewback" data-k="${esc(SO.list[0].slot)}" style="width:100%;margin-top:6px">Bring back the data I put away</button>`)}}catch(e){}return r}}
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=anewstart],[data-act=anewback],[data-act=anewdel]');if(!b)return;const a=b.dataset.act;a==='anewstart'?soStart():a==='anewback'?soBack(b.dataset.k):soForget(b.dataset.k)});

// another tab or window switched the data: stop saving here and open the same data
addEventListener('storage',e=>{if(e.key==='ls_slot'&&!SO.busy){soFreeze();location.reload()}});
setTimeout(async()=>{let m='';try{m=sessionStorage.getItem('ls_somsg')||'';sessionStorage.removeItem('ls_somsg')}catch(e){}
 if(m==='back')toast('Your data is back');
 try{if((await soLoad()).length&&(!st.settings.welcomed||tab==='me'))render()}catch(e){}},300);
// the open data doesn't need its put-away copy any more
setTimeout(()=>{if(!ATREST.locked&&!SO.busy&&lsGet(LS))soDel(LS_SLOT).catch(()=>{})},15000);
