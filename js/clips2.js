/* Littlespring · Snoring clips (15.60, rebuilt in 15.62): the list by day on Body › Sleep, a small player with a slider,
   picking days to delete, and how long clips are kept (10 days unless you choose otherwise).
   The recordings are encrypted files on the phone; st.nights[].clips [{t: when, f: file name, s: seconds}] points at them. */
const CLIPB=50;   // Android app build that can start a clip partway through (older ones only play from the start)
const CLP={f:null,s:0,at:0,t0:0,on:false,drag:false,n:0,tm:0};
const CLS={max:7,newest:null,open:new Set(),pick:false,sel:new Set()};
const clipSkip=()=>(+((typeof NS!=='undefined'&&NS.info)||{}).build||0)>=CLIPB;
const clipHM=t=>fmtHM(m2hm(new Date(t).getHours()*60+new Date(t).getMinutes()));
const clipMS=s=>{s=Math.max(0,Math.floor(s+.05));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};

/* ---------- dates ----------
   Up to Android build 49 the phone never cleared the time your alarm last rang, so a night that ended before its alarm
   (or had none) was saved with an older night's wake-up time, and so on that older day. A real one can't be before the start. */
function nightFix(n){if(n&&+n.woke&&+n.start&&+n.woke<+n.start){n.woke=0;if(+n.end>=+n.start)n.d=iso(new Date(+n.end));return true}return false}
function nightFixAll(){let k=0;nights().forEach(n=>{if(nightFix(n))k++});if(k)save();return k}

/* ---------- how long clips are kept ---------- */
const CLKEEP=[5,10,20,30,60,90,0];   // days; 0 is no limit
const clipKeep=()=>{const v=st.settings.clipKeep;return v==null||v===''||!(+v>=0)?10:+v};
const clipFiles=()=>nights().reduce((a,n)=>a+(n.clips||[]).length,0);
// a clip is old only when both its night and its own recording time are past the limit
function clipOld(keep){if(!keep)return[];const last=addD(today(),-keep),L=[];nights().forEach(n=>{if(n.d<=last)(n.clips||[]).forEach(c=>{if(!(+c.t)||iso(new Date(+c.t))<=last)L.push(c.f)})});return L}
function clipDrop(F){const S=new Set(F);if(!S.size)return;if(S.has(CLP.f))clipStop();
 S.forEach(f=>{try{const p=nat('LSExtras','clipDelete',{f});if(p&&p.catch)p.catch(()=>{})}catch(e){}});
 nights().forEach(n=>{if((n.clips||[]).some(c=>S.has(c.f)))n.clips=n.clips.filter(c=>!S.has(c.f))});save()}
// only on the phone that records: a PC showing synced nights must not decide what the phone keeps
function clipTidy(){if(!nightOK())return 0;nightFixAll();const L=clipOld(clipKeep());clipDrop(L);clipSort();return L.length}
function clipKeepHTML(){const k=clipKeep();return`<label class="row" style="gap:8px;align-items:center;justify-content:space-between;flex-wrap:nowrap"><span>Keep clips for</span><select data-clipkeep style="width:auto">${[...new Set([...CLKEEP.slice(0,-1),...(k?[k]:[])])].sort((a,b)=>a-b).concat(0).map(v=>`<option value="${v}" ${v===k?'selected':''}>${v?v+' days':'No limit'}</option>`).join('')}</select></label>`}

/* ---------- snoring, or something else? ----------
   15.63: from Android build 50 the phone checks the sound before it saves a clip (SnoreCheck.java, on the phone itself), so
   talking, videos and alarms are left out. Older clips get the same check here. c.k: 1 snoring, 2 something else. */
const CLC={busy:false,tried:new Set()};
const clipOther=()=>nights().flatMap(n=>(n.clips||[]).filter(c=>c.k===2).map(c=>c.f));
async function clipSort(){if(CLC.busy||!nightOK()||!clipSkip()||(nightSt&&nightSt.on))return;CLC.busy=true;let k=0;
 try{const F=nights().slice().reverse().flatMap(n=>(n.clips||[]).filter(c=>!c.k&&!CLC.tried.has(c.f)).map(c=>c.f));
  for(const f of F){if(document.hidden||CLP.f)break;CLC.tried.add(f);let r=null;try{r=await nat('LSExtras','clipCheck',{f})}catch(e){}
   if(r&&r.snore!=null)nights().forEach(n=>(n.clips||[]).forEach(c=>{if(c.f===f){c.k=r.snore?1:2;k++}}))}   // looked up again: sync may have swapped the list meanwhile
 }finally{CLC.busy=false;if(k){save();if(tab==='body'&&bodyMode==='sleep'&&!CLP.f&&!(document.activeElement&&/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)))render()}}}

/* ---------- player ---------- */
const clipPos=()=>Math.min(CLP.s,CLP.on?CLP.at+(Date.now()-CLP.t0)/1000:CLP.at);
function clipRowHTML(c){return`<div class="clipr" data-clip="${esc(c.f)}" data-s="${+c.s||12}"><div class="row" style="gap:8px;align-items:center;flex-wrap:nowrap"><span style="flex:1">${esc(clipHM(c.t))} · ${c.s} s${c.k===2?'<span class="lab" style="display:block">Doesn’t sound like snoring</span>':''}</span><button type="button" class="chip" data-clipb="play">${clipLabel(c.f)}</button><button type="button" class="chip" data-clipb="del" aria-label="Delete clip">✕</button></div>${CLP.f===c.f?clipBarHTML():''}</div>`}
const clipLabel=f=>CLP.f===f&&CLP.on?(clipSkip()?'⏸ Pause':'Stop'):'▶ Play';
const clipBarHTML=()=>`<div class="clipbar"><input type="range" min="0" max="${CLP.s}" step="0.1" value="${clipPos()}" aria-label="Place in the clip" ${clipSkip()?'':'disabled'}><span class="lab">${clipMS(clipPos())} / ${clipMS(CLP.s)}</span></div>`;
function clipPaint(){document.querySelectorAll('.clipr').forEach(r=>{const me=r.dataset.clip===CLP.f,b=r.querySelector('[data-clipb=play]');let bar=r.querySelector('.clipbar');
  const l=clipLabel(r.dataset.clip);if(b&&b.dataset.l!==l){b.dataset.l=l;b.textContent=typeof t==='function'?t(l):l}
  if(!me){if(bar)bar.remove();return}
  if(!bar){r.insertAdjacentHTML('beforeend',clipBarHTML());bar=r.querySelector('.clipbar')}
  const i=bar.querySelector('input'),p=CLP.drag?+i.value:clipPos();if(!CLP.drag)i.value=p;i.style.setProperty('--p',(CLP.s?p/CLP.s*100:0)+'%');bar.querySelector('.lab').textContent=clipMS(p)+' / '+clipMS(CLP.s)})}
function clipTick(){clearInterval(CLP.tm);CLP.tm=setInterval(()=>{if(!CLP.on)return clearInterval(CLP.tm);if(clipPos()>=CLP.s&&!CLP.drag){clearInterval(CLP.tm);CLP.on=false;CLP.at=0}clipPaint()},100)}
async function clipGo(f,s,at){const n=++CLP.n;if(at>=s-.1)at=0;CLP.f=f;CLP.s=s;CLP.at=at;CLP.on=false;
 try{await nat('LSExtras','clipPlay',{f,at:Math.round(at*1000)})}catch(x){if(n===CLP.n){clipStop();toast('That clip is gone')}return}
 if(n!==CLP.n)return;   // another tap came first; the phone runs these in order
 CLP.t0=Date.now();CLP.on=true;clipPaint();clipTick()}
const clipHush=()=>{try{const p=nat('LSExtras','clipStop',{});if(p&&p.catch)p.catch(()=>{})}catch(e){}};
function clipPause(){CLP.at=clipPos();CLP.on=false;CLP.n++;clearInterval(CLP.tm);clipHush();clipPaint()}
function clipStop(){if(!CLP.f)return;CLP.n++;CLP.f=null;CLP.at=0;CLP.on=CLP.drag=false;clearInterval(CLP.tm);clipHush();clipPaint()}
document.addEventListener('click',e=>{const r=e.target.closest('.clipr'),b=r&&e.target.closest('[data-clipb]');
 if(CLP.f&&(!r||(b&&r.dataset.clip!==CLP.f)))clipStop();   // tapping anywhere else stops it
 if(!b)return;const f=r.dataset.clip,s=+r.dataset.s;
 if(b.dataset.clipb==='play'){if(CLP.f===f&&CLP.on){if(clipSkip())clipPause();else clipStop()}else clipGo(f,s,CLP.f===f&&clipSkip()?CLP.at:0);return}
 clipDrop([f]);document.querySelectorAll('.clipr').forEach(x=>{if(x.dataset.clip===f)x.remove()});render()},true);
document.addEventListener('input',e=>{if(!e.target.closest('.clipbar'))return;CLP.drag=true;clipPaint()},true);
document.addEventListener('change',e=>{if(!e.target.closest('.clipbar'))return;const v=+e.target.value;CLP.drag=false;if(CLP.f)clipGo(CLP.f,CLP.s,Math.min(v,CLP.s-.2))},true);
document.addEventListener('visibilitychange',()=>{if(document.hidden)clipStop()});

/* ---------- the list on Body › Sleep ---------- */
function clipDays(){const M=new Map();nights().forEach(n=>{if(!(n.clips||[]).length)return;if(!M.has(n.d))M.set(n.d,[]);M.get(n.d).push(...n.clips)});
 return[...M].sort((a,b)=>a[0]<b[0]?1:-1).map(([d,c])=>({d,c:c.sort((a,b)=>a.t-b.t)}))}
function clipListHTML(){if(!nightOK())return'';const L=clipDays(),k=L.reduce((a,x)=>a+x.c.length,0),no=clipOther().length;
 if(L[0]&&L[0].d!==CLS.newest){CLS.newest=L[0].d;CLS.open.add(L[0].d)}if(!L.length)CLS.pick=false;
 const picked=L.filter(x=>CLS.sel.has(x.d)),pk=picked.reduce((a,x)=>a+x.c.length,0);
 return`<div class="card" id="snoreclips"><div class="ex-top"><h3>🔊 Snoring clips</h3>${k?`<span class="lab">Clips: ${k}</span>`:''}</div>
 <p class="lab" style="margin:2px 0 4px">${k?'Kept only on this phone, and locked so only Littlespring can play them.':'No clips yet. Turn on “Record snoring clips” below before you start night mode.'}</p>
 ${k&&!clipSkip()?'<p class="lab" style="margin:2px 0 4px">To skip around in a clip, update the Android app: Me › About › Check for updates.</p>':''}
 ${clipKeepHTML()}
 ${!k?'':CLS.pick?`<div class="row" style="gap:8px;margin:8px 0"><button type="button" class="chip" data-clipd="all">${picked.length===L.length?'Select none':'Select all'}</button><button type="button" class="chip" data-clipd="cancel">Cancel</button><button type="button" class="pri" data-clipd="del" ${pk?'':'disabled'}>Delete (${pk})</button></div>`
  :`<div class="row" style="margin:8px 0"><button type="button" class="chip" data-clipd="pick">Select days to delete</button></div>${no?`<button type="button" class="chip" data-clipd="other" style="margin:0 0 10px">Delete clips that aren’t snoring (${no})</button>`:''}`}
 ${CLS.pick?L.map(x=>`<label class="row clipday" style="gap:10px;flex-wrap:nowrap;align-items:center"><input type="checkbox" data-clipsel="${x.d}" ${CLS.sel.has(x.d)?'checked':''} style="width:22px;min-height:22px"><span><b>${esc(fmtD(x.d))}</b> <span class="lab">Clips: ${x.c.length}</span></span></label>`).join('')
  :L.slice(0,CLS.max).map(x=>`<details data-clipn="${x.d}" ${CLS.open.has(x.d)?'open':''} class="clipday"><summary><b>${esc(fmtD(x.d))}</b> <span class="lab">Clips: ${x.c.length}</span></summary>${x.c.map(clipRowHTML).join('')}</details>`).join('')}
 ${!CLS.pick&&L.length>CLS.max?`<button type="button" class="ghost wide" data-clipd="more">Show more (${L.length-CLS.max} left)</button>`:''}</div>`}
document.addEventListener('toggle',e=>{const d=e.target,k=d.dataset&&d.dataset.clipn;if(!k)return;if(d.open)CLS.open.add(k);else CLS.open.delete(k)},true);
document.addEventListener('click',async e=>{const b=e.target.closest('[data-clipd]');if(!b)return;const a=b.dataset.clipd;
 if(a==='more')CLS.max+=14;
 if(a==='pick'){CLS.pick=true;CLS.sel.clear()}
 if(a==='cancel')CLS.pick=false;
 if(a==='all'){const D=clipDays().map(x=>x.d);if(D.every(d=>CLS.sel.has(d)))CLS.sel.clear();else D.forEach(d=>CLS.sel.add(d))}
 if(a==='other'){const F=clipOther();if(!F.length||!await ask(BA_T('Delete the clips that don’t sound like snoring ({x})? You can’t undo this. The check can be wrong, so play any you’re unsure about first.',F.length)))return;clipDrop(F);toast('Clips deleted')}
 if(a==='del'){const F=clipDays().filter(x=>CLS.sel.has(x.d)).flatMap(x=>x.c.map(c=>c.f));if(!F.length||!await ask(BA_T('Delete the clips you picked ({x})? You can’t undo this.',F.length)))return;clipDrop(F);CLS.pick=false;CLS.sel.clear();toast('Clips deleted')}
 render()});
document.addEventListener('change',async e=>{const c=e.target.closest('[data-clipsel]');
 if(c){if(c.checked)CLS.sel.add(c.dataset.clipsel);else CLS.sel.delete(c.dataset.clipsel);render();return}
 const s=e.target.closest('[data-clipkeep]');if(!s)return;const v=+s.value,F=clipOld(v);
 if(F.length&&!await ask(BA_T('This deletes your older clips now ({x}). You can’t undo this.',F.length))){render();return}
 st.settings.clipKeep=v;save();clipDrop(F);render()});
// Me › Your data and privacy: the same setting, with the rest of what's stored
function clipPrivHTML(){return nightOK()?`<div class="privrow"><span class="pe" aria-hidden="true">🔊</span><span class="pt"><b>Snoring clips</b><span class="lab">Older clips are deleted from this phone by themselves.</span>${clipKeepHTML()}</span></div>`:''}
