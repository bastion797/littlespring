/* Littlespring · Medical records (12.62): a locked place on Body › Care for visit summaries, lab results, scans,
   vaccinations, prescriptions… with photos and PDFs. Just for you.

   How it's kept safe:
   • Everything (titles, dates, notes, file names and the files) is encrypted with AES-256-GCM before it's saved.
     Only random ids are stored in the clear. Nothing readable is ever written to the phone.
   • The key comes from your passcode (PBKDF2-SHA256, 600,000 rounds, random salt) and is never stored. A random
     recovery code (shown once) can also unlock it. Changing the passcode re-wraps the same key.
   • While unlocked the key lives only in memory, can't be exported, and is dropped when you leave Care, when the
     app goes to the background, or after 3 minutes without a tap. On Android, screenshots and the Recents preview
     are blocked while records are open (needs app build 30+).
   • Records are kept apart from st: they're not in sync, the regular backup, Undo or the debug report. You can export
     an encrypted copy (.lsvault) that only your passcode or recovery code opens.
   • PDFs are shown inside the app (pdf.js), so a readable copy never lands in a file. */
const VDBN='ls-vault',VITER=600000,VIDLE=3*60e3,VMAXF=25*1024*1024;
const VTYPES=[['visit','Visit summary'],['lab','Lab results'],['imaging','Imaging or scan'],['vax','Vaccination'],['rx','Prescription'],['dental','Dental'],['eye','Eye'],['ins','Insurance'],['other','Other']];
let vKey=null,vHdr=undefined,vRecs=null,vOpen=null,vForm=null,vSetup=null,vMsg='',vBusy=false,vLast=0,vPicking=0,vURLs=[],vFails=+(localStorage.getItem('ls_vfail')||0);
const vTE=new TextEncoder(),vTD=new TextDecoder();
const vB64=u=>{u=u instanceof Uint8Array?u:new Uint8Array(u);let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)};
const vUnB64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
const vRand=n=>crypto.getRandomValues(new Uint8Array(n));
const vId=()=>vB64(vRand(12)).replace(/[+/=]/g,c=>({'+':'-','/':'_','=':''})[c]);

/* ---------- storage: IndexedDB with three stores, ciphertext only ---------- */
function vdb(){return new Promise((res,rej)=>{const r=indexedDB.open(lsDb(VDBN),1);r.onupgradeneeded=()=>{const d=r.result;['meta','rec','file'].forEach(s=>{if(!d.objectStoreNames.contains(s))d.createObjectStore(s)})};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function vio(store,mode,fn){const d=await vdb();try{return await new Promise((res,rej)=>{const tx=d.transaction(store,mode),s=tx.objectStore(store);let out;const q=fn(s);if(q)q.onsuccess=()=>{out=q.result};tx.oncomplete=()=>res(out);tx.onerror=tx.onabort=()=>rej(tx.error)})}finally{d.close()}}
const vGet=(s,k)=>vio(s,'readonly',o=>o.get(k)),vPut=(s,k,v)=>vio(s,'readwrite',o=>o.put(v,k)),vDel=(s,k)=>vio(s,'readwrite',o=>o.delete(k));
async function vAll(s){const d=await vdb();try{return await new Promise((res,rej)=>{const tx=d.transaction(s,'readonly'),o=tx.objectStore(s),out=[];const c=o.openCursor();c.onsuccess=()=>{const x=c.result;if(x){out.push([x.key,x.value]);x.continue()}};tx.oncomplete=()=>res(out);tx.onerror=()=>rej(tx.error)})}finally{d.close()}}
async function vClear(){const d=await vdb();try{await new Promise((res,rej)=>{const tx=d.transaction(['meta','rec','file'],'readwrite');['meta','rec','file'].forEach(s=>tx.objectStore(s).clear());tx.oncomplete=res;tx.onerror=()=>rej(tx.error)})}finally{d.close()}}

/* ---------- crypto ---------- */
async function vKek(secret,salt,it){const base=await crypto.subtle.importKey('raw',vTE.encode(secret.normalize('NFKC')),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:it},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function vSeal(key,data,aad){const iv=vRand(12);const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:vTE.encode(aad)},key,data);return{iv:vB64(iv),ct}}
async function vOpenBox(key,box,aad){const ct=box.ct instanceof ArrayBuffer?box.ct:typeof box.ct==='string'?vUnB64(box.ct):box.ct;return crypto.subtle.decrypt({name:'AES-GCM',iv:vUnB64(box.iv),additionalData:vTE.encode(aad)},key,ct)}
async function vWrap(raw,secret){const salt=vRand(16),kek=await vKek(secret,salt,VITER),b=await vSeal(kek,raw,'dek');return{salt:vB64(salt),it:VITER,iv:b.iv,ct:vB64(b.ct)}}
async function vUnwrap(w,secret){const kek=await vKek(secret,vUnB64(w.salt),w.it||VITER);const raw=new Uint8Array(await vOpenBox(kek,w,'dek'));
 try{return await crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['encrypt','decrypt'])}finally{raw.fill(0)}}
const vRecCode=()=>{const A='ABCDEFGHJKMNPQRSTUVWXYZ23456789',r=vRand(24);let s='';for(let i=0;i<24;i++)s+=A[r[i]%A.length];return s.match(/.{4}/g).join('-')};
const vNormCode=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').match(/.{1,4}/g)?.join('-')||'';

async function vLoadHdr(){if(vHdr!==undefined)return vHdr;try{vHdr=(await vGet('meta','hdr'))||null}catch(e){vHdr=null}return vHdr}
async function vCreate(pass){const raw=vRand(32),code=vRecCode();try{const hdr={v:1,wp:await vWrap(raw,pass),wr:await vWrap(raw,code),made:Date.now()};
 vKey=await crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['encrypt','decrypt']);await vPut('meta','hdr',hdr);vHdr=hdr;vRecs=[];return code}finally{raw.fill(0)}}
async function vUnlock(secret,useCode){const h=await vLoadHdr();if(!h)return false;try{vKey=await vUnwrap(useCode?h.wr:h.wp,useCode?vNormCode(secret):secret);vFails=0;localStorage.removeItem('ls_vfail');vTouch();vSecure(true);await vLoadRecs();return true}
 catch(e){vKey=null;vFails++;localStorage.setItem('ls_vfail',vFails);localStorage.setItem('ls_vfailAt',Date.now());return false}}
// slow down guessing: after 5 wrong tries, wait 30 s, then 1, 2, 4… minutes
function vWait(){if(vFails<5)return 0;const w=Math.min(60*60e3,30e3*Math.pow(2,vFails-5)),at=+(localStorage.getItem('ls_vfailAt')||0);return Math.max(0,at+w-Date.now())}
function vSecure(on){try{if(typeof NATIVE!=='undefined'&&NATIVE)nat('LSExtras','setSecure',{on}).catch(()=>{})}catch(e){}}
function vTouch(){vLast=Date.now()}
function vLock(why){if(!vKey&&!vRecs)return;vKey=null;vRecs=null;vOpen=null;vForm=null;vURLs.forEach(u=>URL.revokeObjectURL(u));vURLs=[];vSecure(false);
 document.querySelectorAll('#vault img,#vault canvas').forEach(x=>{x.removeAttribute('src');if(x.getContext)x.width=x.width});
 if(why==='idle'&&tab==='body'&&bodyMode==='care'){vMsg='Locked after 3 minutes without a tap.';render()}else if(why==='btn')render()}
['pointerdown','keydown','input'].forEach(t=>addEventListener(t,()=>{if(vKey)vTouch()},{capture:true,passive:true}));
setInterval(()=>{if(vKey&&!vPicking&&Date.now()-vLast>VIDLE)vLock('idle')},10e3);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&vKey&&!(vPicking&&Date.now()-vPicking<5*60e3))vLock('bg')});
addEventListener('pagehide',()=>vLock('bg'));

/* ---------- records: each one is a sealed JSON box; files are separate sealed boxes ---------- */
async function vLoadRecs(){const L=[];for(const[id,box]of await vAll('rec')){try{L.push(JSON.parse(vTD.decode(await vOpenBox(vKey,box,'rec:'+id))))}catch(e){}}
 vRecs=L.sort((a,b)=>(b.d||'').localeCompare(a.d||'')||(b.made||0)-(a.made||0));return vRecs}
async function vSaveRec(r){await vPut('rec',r.id,await vSeal(vKey,vTE.encode(JSON.stringify(r)),'rec:'+r.id))}
async function vSaveFile(f){if(f.size>VMAXF)throw new Error('big');const id=vId(),buf=await f.arrayBuffer();await vPut('file',id,await vSeal(vKey,buf,'file:'+id));new Uint8Array(buf).fill(0);return{id,n:String(f.name||'file').slice(0,120),m:f.type||'application/octet-stream',s:f.size}}
async function vReadFile(id){const box=await vGet('file',id);if(!box)throw new Error('missing');return vOpenBox(vKey,box,'file:'+id)}
async function vDelRec(r){for(const f of r.files||[])await vDel('file',f.id);await vDel('rec',r.id)}

/* ---------- the card on Body › Care ---------- */
const vTypeN=k=>(VTYPES.find(x=>x[0]===k)||[k,'Other'])[1];
const vSize=n=>n>1048576?(n/1048576).toFixed(1)+' MB':Math.max(1,Math.round(n/1024))+' KB';
function vaultHTML(){const intro=`<p class="lab" style="margin:2px 0 8px">Keep visit summaries, lab results, scans and more as you get them. Locked with your own passcode and fully encrypted on this phone.</p>`;
 if(vHdr===undefined)return`<div class="card" id="vault"><h3>🔒 Medical records</h3><p class="lab">Opening…</p></div>`;
 if(vSetup&&vSetup.code)return`<div class="card" id="vault"><h3>🔒 Save your recovery code</h3><p style="margin:4px 0 8px">If you ever forget your passcode, this code is the <b>only</b> other way in. Write it down and keep it somewhere safe, away from your phone.</p>
  <div class="vcode" aria-label="Recovery code ${esc(vSetup.code)}"><span>${esc(vSetup.code.split('-').slice(0,3).join('-'))}-</span><span>${esc(vSetup.code.split('-').slice(3).join('-'))}</span></div><p class="lab" style="margin:8px 0">Nobody, including the Littlespring developer, can open your records without your passcode or this code.</p>
  <label class="row" style="gap:8px;flex-wrap:nowrap"><input type="checkbox" id="vgot" style="width:22px;min-height:22px"><span>I wrote it down</span></label><button class="pri" data-act="vcodeok" style="margin-top:10px">Done</button></div>`;
 if(!vHdr){if(!vSetup)return`<div class="card" id="vault"><h3>🔒 Medical records</h3>${intro}<ul class="lab" style="margin:0 0 10px;padding-left:20px"><li>Everything is encrypted before it’s saved, even titles and dates.</li><li>Only your passcode or recovery code can open it. There’s no way to reset it without them.</li><li>It locks itself when you leave this page or the app.</li></ul><button class="pri" data-act="vsetup">Set up a passcode</button></div>`;
  return`<form class="card" id="vault" data-form="vsetup" autocomplete="off"><h3>🔒 Choose a passcode</h3><p class="lab" style="margin:2px 0 8px">At least 8 characters. A few words you’ll remember (like “blue kettle on Tuesdays”) are strong and easy.</p>
  <label class="f"><span>Passcode</span><input id="vp1" type="password" autocomplete="new-password"></label><label class="f"><span>Type it again</span><input id="vp2" type="password" autocomplete="new-password"></label>
  ${vMsg?`<p class="vmsg" role="alert">${esc(vMsg)}</p>`:''}<div class="row" style="gap:6px;margin-top:8px"><button class="pri" ${vBusy?'disabled':''}>${vBusy?'Locking it up…':'Create'}</button><button type="button" class="ghost" data-act="vcancel">Cancel</button></div></form>`}
 if(!vKey){const w=vWait(),code=vSetup&&vSetup.recover;
  return`<form class="card" id="vault" data-form="vunlock" autocomplete="off"><div class="ex-top"><h3>🔒 Medical records</h3><span class="lab">Locked</span></div>
  <label class="f"><span>${code?'Recovery code':'Passcode'}</span><input id="vpass" type="${code?'text':'password'}" autocomplete="off" autocapitalize="${code?'characters':'off'}" spellcheck="false" ${w?'disabled':''}></label>
  ${vMsg?`<p class="vmsg" role="alert">${esc(vMsg)}</p>`:''}${w?`<p class="vmsg" role="alert">Too many tries. Wait ${Math.ceil(w/60e3)} min and try again.</p>`:''}
  <div class="row" style="gap:6px;margin-top:8px"><button class="pri" ${w||vBusy?'disabled':''}>${vBusy?'Unlocking…':'Unlock'}</button><button type="button" class="ghost" data-act="vrecover">${code?'Use my passcode':'Forgot it? Use recovery code'}</button></div></form>`}
 // unlocked
 if(vForm)return vFormHTML();
 const R=vRecs||[];
 return`<div class="card" id="vault"><div class="ex-top"><h3>🔓 Medical records</h3><button class="ghost" data-act="vlock">🔒 Lock</button></div>
 <div class="row" style="gap:6px;margin:4px 0 8px"><button class="pri" data-act="vnew">+ Add a record</button></div>
 ${R.length?R.map(r=>`<div class="vrec"><button class="vrow" data-act="vopen" data-id="${esc(r.id)}" aria-expanded="${vOpen===r.id}"><span><b>${esc(r.title||vTypeN(r.type))}</b><span class="lab" style="display:block">${esc(vTypeN(r.type))}${r.d?' · '+esc(fmtD(r.d)):''}${r.prov?' · '+esc(r.prov):''}${(r.files||[]).length?` · 📎 ${(r.files||[]).length}`:''}</span></span><span aria-hidden="true">${vOpen===r.id?'▴':'▾'}</span></button>
  ${vOpen===r.id?`<div class="vbody">${r.notes?`<p style="white-space:pre-wrap;margin:6px 0">${esc(r.notes)}</p>`:''}
   ${(r.files||[]).map(f=>`<div class="vfile" data-fid="${esc(f.id)}"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:8px"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">📎 ${esc(f.n)} <span class="lab">${vSize(f.s)}</span></span><button class="ghost" data-act="vview" data-id="${esc(r.id)}" data-fid="${esc(f.id)}">View</button></div><div class="vshow" id="vs-${esc(f.id)}"></div></div>`).join('')}
   <div class="row" style="gap:6px;margin-top:8px"><button class="ghost" data-act="vedit" data-id="${esc(r.id)}">Edit</button><button class="ghost del" data-act="vdel" data-id="${esc(r.id)}">Delete</button></div></div>`:''}</div>`).join('')
 :'<p class="lab" style="margin:6px 0">No records yet. Add the next visit summary or lab result you get, or snap a photo of a paper one.</p>'}
 <details style="margin-top:10px"><summary class="lab" style="cursor:pointer;min-height:44px;display:flex;align-items:center">Passcode, backup and safety</summary>
  <p class="lab" style="margin:4px 0">Records aren’t in sync or your regular backup. Export an encrypted copy to keep them safe; only your passcode or recovery code can open it.</p>
  <div class="row" style="gap:6px;flex-wrap:wrap"><button data-act="vexport">Export encrypted copy</button><label class="btn" style="cursor:pointer">Import a copy<input type="file" id="vimport" accept=".lsvault,application/json" hidden></label><button data-act="vchpass">Change passcode</button><button class="ghost del" data-act="vwipe">Delete all records</button></div>
  ${vSetup&&vSetup.chpass?`<form data-form="vchpass" style="margin-top:10px" autocomplete="off"><label class="f"><span>Recovery code</span><input id="vcc" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><label class="f"><span>New passcode</span><input id="vcp1" type="password" autocomplete="new-password"></label><label class="f"><span>Type it again</span><input id="vcp2" type="password" autocomplete="new-password"></label>${vMsg?`<p class="vmsg" role="alert">${esc(vMsg)}</p>`:''}<div class="row" style="gap:6px;margin-top:6px"><button class="pri">Save new passcode</button><button type="button" class="ghost" data-act="vcancel">Cancel</button></div></form>`:''}
 </details></div>`}
function vFormHTML(){const r=vForm,C=checkList().filter(c=>!c.skip);
 return`<form class="card" id="vault" data-form="vrec" autocomplete="off"><h3>${r.id?'Edit record':'Add a record'}</h3>
 <div class="grid"><label class="f" style="margin:0"><span>Type</span><select id="vrt">${VTYPES.map(([k,l])=>`<option value="${k}" ${r.type===k?'selected':''}>${l}</option>`).join('')}</select></label><label class="f" style="margin:0"><span>Date</span><input id="vrd" type="date" value="${esc(r.d||today())}" max="${today()}"></label></div>
 <label class="f"><span>Title</span><input id="vrn" value="${esc(r.title||'')}" placeholder="e.g. Blood work, yearly physical" maxlength="120"></label>
 <label class="f"><span>Doctor, clinic or lab (optional)</span><input id="vrp" value="${esc(r.prov||'')}" maxlength="120"></label>
 <label class="f"><span>Notes (optional)</span><textarea id="vrx" rows="3" maxlength="4000" placeholder="What they said, results, next steps">${esc(r.notes||'')}</textarea></label>
 <div class="lab" style="margin-top:6px">Files</div>${(r.files||[]).map(f=>`<div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:8px"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">📎 ${esc(f.n)}</span><button type="button" class="ghost del" data-act="vfdel" data-fid="${esc(f.id)}" aria-label="Remove ${esc(f.n)}">✕</button></div>`).join('')}
 ${(r.add||[]).map((f,i)=>`<div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:8px"><span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">➕ ${esc(f.name)} <span class="lab">${vSize(f.size)}</span></span><button type="button" class="ghost del" data-act="vfrm" data-i="${i}" aria-label="Remove ${esc(f.name)}">✕</button></div>`).join('')}
 <div class="row" style="gap:6px;margin-top:6px"><label class="btn" style="cursor:pointer">📷 Take a photo<input type="file" id="vcam" accept="image/*" capture="environment" hidden></label><label class="btn" style="cursor:pointer">📎 Add files<input type="file" id="vfiles" accept="image/*,application/pdf" multiple hidden></label></div>
 ${C.length?`<label class="f"><span>Was this a checkup? (optional)</span><select id="vrc"><option value="">No</option>${C.map(c=>`<option value="${esc(c.k)}" ${r.chk===c.k?'selected':''}>${esc(c.name)}</option>`).join('')}</select></label><p class="lab" style="margin:2px 0 0">Picking one updates its “last time” to this date, so your next reminder is worked out.</p>`:''}
 ${vMsg?`<p class="vmsg" role="alert">${esc(vMsg)}</p>`:''}<div class="row" style="gap:6px;margin-top:10px"><button class="pri" ${vBusy?'disabled':''}>${vBusy?'Encrypting…':'Save'}</button><button type="button" class="ghost" data-act="vcancel">Cancel</button></div></form>`}

/* ---------- on the Care page; leaving the page locks it ---------- */
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{
 const onCare=tab==='body'&&bodyMode==='care';if(!onCare){if(vKey)vLock('leave');vSetup=vSetup&&vSetup.code?vSetup:null;return r}
 const b=document.getElementById('bodyc');if(!b)return r;const ec=b.querySelector('#ecard')||b.querySelector('form#ecf');
 const html=vaultHTML();if(ec)ec.insertAdjacentHTML('beforebegin',html);else b.insertAdjacentHTML('beforeend',html);
 if(vHdr===undefined)vLoadHdr().then(()=>{if(tab==='body'&&bodyMode==='care')render()})}catch(e){}return r}}

/* ---------- actions ---------- */
const vErr=m=>{vMsg=m;vBusy=false;render()};
V0.addEventListener('submit',async ev=>{const f=ev.target.dataset&&ev.target.dataset.form;if(!f||!/^v/.test(f))return;ev.preventDefault();ev.stopImmediatePropagation();if(vBusy)return;vMsg='';
 if(f==='vsetup'){const p1=$('#vp1').value,p2=$('#vp2').value;if(p1.length<8)return vErr('Use at least 8 characters.');if(p1!==p2)return vErr('The two passcodes don’t match.');
  vBusy=true;render();try{const code=await vCreate(p1);vSetup={code};vBusy=false;vTouch();vSecure(true);render()}catch(e){vErr('Couldn’t set it up on this phone.')}return}
 if(f==='vunlock'){const p=$('#vpass').value;if(!p)return;const code=!!(vSetup&&vSetup.recover);vBusy=true;render();const ok=await vUnlock(p,code);vBusy=false;
  if(ok){vSetup=null;vMsg=''}else vMsg=code?'That recovery code isn’t right.':'That passcode isn’t right.';render();return}
 if(f==='vchpass'){const c=$('#vcc').value,p1=$('#vcp1').value,p2=$('#vcp2').value;if(p1.length<8)return vErr('Use at least 8 characters.');if(p1!==p2)return vErr('The two passcodes don’t match.');
  vBusy=true;render();try{const h=await vLoadHdr(),kek=await vKek(vNormCode(c),vUnB64(h.wr.salt),h.wr.it),raw=new Uint8Array(await vOpenBox(kek,h.wr,'dek'));
   try{h.wp=await vWrap(raw,p1)}finally{raw.fill(0)}await vPut('meta','hdr',h);vHdr=h;vSetup=null;vBusy=false;render();toast('Passcode changed')}catch(e){vErr('That recovery code isn’t right.')}return}
 if(f==='vrec'){const r=vForm,title=$('#vrn').value.trim(),d=$('#vrd').value||today();if(!title)return vErr('Add a title.');
  vBusy=true;render();try{const files=[...(r.files||[])];for(const x of r.add||[])files.push(await vSaveFile(x));
   for(const fid of r.gone||[])await vDel('file',fid);
   const rec={id:r.id||vId(),type:$('#vrt')?.value||r.type||'other',d,title:title.slice(0,120),prov:($('#vrp')?.value||'').trim().slice(0,120),notes:($('#vrx')?.value||'').slice(0,4000),files,chk:$('#vrc')?.value||'',made:r.made||Date.now(),upd:Date.now()};
   await vSaveRec(rec);
   if(rec.chk){const c=checkList().find(x=>x.k===rec.chk);if(c&&(!c.last||c.last<rec.d)){c.last=rec.d;if(c.next&&c.next<=rec.d)delete c.next;save()}}
   vForm=null;vOpen=rec.id;await vLoadRecs();vBusy=false;render();toast('Saved and encrypted')}catch(e){vErr(e&&e.message==='big'?'One file is over 25 MB. Try a smaller photo or PDF.':'Couldn’t save that record.')}return}},true);

// keep the form's typed text when the page re-draws (adding a file re-draws it)
function vKeep(){if(!vForm)return;const g=id=>document.getElementById(id);if(g('vrn'))Object.assign(vForm,{title:g('vrn').value,type:g('vrt').value,d:g('vrd').value,prov:g('vrp').value,notes:g('vrx').value,chk:g('vrc')?g('vrc').value:vForm.chk})}
V0.addEventListener('click',async ev=>{const b=ev.target.closest('[data-act^=v]');if(!b)return;const a=b.dataset.act;
 if(!['vsetup','vcancel','vrecover','vcodeok','vlock','vnew','vopen','vview','vedit','vdel','vfdel','vfrm','vexport','vchpass','vwipe'].includes(a))return;
 if(a==='vsetup'){vSetup={};vMsg='';render();setTimeout(()=>$('#vp1')?.focus(),50);return}
 if(a==='vcancel'){vSetup=vSetup&&vSetup.code?vSetup:null;vForm=null;vMsg='';render();return}
 if(a==='vrecover'){vSetup=vSetup&&vSetup.recover?null:{recover:true};vMsg='';render();return}
 if(a==='vcodeok'){if(!$('#vgot')?.checked){toast('Tick “I wrote it down” first');return}vSetup=null;render();return}
 if(!vKey)return;vTouch();
 if(a==='vlock'){vLock('btn');return}
 if(a==='vnew'){vForm={type:'visit',d:today(),add:[]};vMsg='';render();return}
 if(a==='vopen'){vOpen=vOpen===b.dataset.id?null:b.dataset.id;render();return}
 if(a==='vedit'){const r=vRecs.find(x=>x.id===b.dataset.id);vForm={...r,files:[...(r.files||[])],add:[],gone:[]};vMsg='';render();return}
 if(a==='vfdel'){vKeep();vForm.gone=[...(vForm.gone||[]),b.dataset.fid];vForm.files=vForm.files.filter(f=>f.id!==b.dataset.fid);render();return}
 if(a==='vfrm'){vKeep();vForm.add.splice(+b.dataset.i,1);render();return}
 if(a==='vdel'){const r=vRecs.find(x=>x.id===b.dataset.id);if(!r)return;if(!await ask(`Delete “${r.title}” and its files? This can’t be undone.`))return;await vDelRec(r);vOpen=null;await vLoadRecs();render();toast('Record deleted');return}
 if(a==='vview'){const r=vRecs.find(x=>x.id===b.dataset.id),f=r&&(r.files||[]).find(x=>x.id===b.dataset.fid),box=document.getElementById('vs-'+b.dataset.fid);if(!f||!box)return;
  if(box.childElementCount){box.innerHTML='';b.textContent='View';return}
  box.innerHTML='<p class="lab">Opening…</p>';try{const buf=await vReadFile(f.id);
   if(/^image\//.test(f.m)){const u=URL.createObjectURL(new Blob([buf],{type:f.m}));vURLs.push(u);box.innerHTML=`<img src="${u}" alt="${esc(f.n)}" class="vimg">`}
   else if(f.m==='application/pdf'||/\.pdf$/i.test(f.n)){box.innerHTML='';await vPdf(new Uint8Array(buf),box)}
   else box.innerHTML='<p class="lab">This kind of file can’t be shown here.</p>';b.textContent='Hide'}catch(e){box.innerHTML='<p class="vmsg">Couldn’t open this file.</p>'}return}
 if(a==='vexport'){vExport();return}
 if(a==='vchpass'){vSetup={chpass:true};vMsg='';render();return}
 if(a==='vwipe'){if(!await ask('Delete every medical record on this phone? Exported copies aren’t affected. This can’t be undone.','Delete all'))return;await vClear();vHdr=null;vLock('btn');vHdr=null;render();toast('All records deleted');return}});
V0.addEventListener('click',e=>{const l=e.target.closest('label.btn');if(l&&l.querySelector('#vcam,#vfiles,#vimport'))vPicking=Date.now()},true);
V0.addEventListener('change',async e=>{const el=e.target;
 if(el.id==='vcam'||el.id==='vfiles'){vPicking=0;vTouch();if(!vForm)return;vKeep();const big=[...el.files].find(f=>f.size>VMAXF);if(big){vMsg=`“${big.name}” is over 25 MB.`}vForm.add.push(...[...el.files].filter(f=>f.size<=VMAXF));render();return}
 if(el.id==='vimport'){vPicking=0;const f=el.files[0];if(f)vImport(f)}});

/* ---------- PDFs are drawn page by page inside the app, from memory ---------- */
async function vPdf(bytes,box){const at=p=>new URL(p,location.href).href,lib=await import(at('vendor/pdfjs/pdf.min.mjs'));lib.GlobalWorkerOptions.workerSrc=at('vendor/pdfjs/pdf.worker.min.mjs');
 const doc=await lib.getDocument({data:bytes,isEvalSupported:false,disableAutoFetch:true}).promise,w=Math.min(box.clientWidth||340,700),n=Math.min(doc.numPages,30);
 for(let i=1;i<=n;i++){const p=await doc.getPage(i),v1=p.getViewport({scale:1}),sc=w/v1.width*(window.devicePixelRatio||1),v=p.getViewport({scale:sc}),c=document.createElement('canvas');
  c.width=v.width;c.height=v.height;c.style.width='100%';c.className='vimg';c.setAttribute('aria-label',`Page ${i} of ${doc.numPages}`);box.appendChild(c);await p.render({canvasContext:c.getContext('2d'),viewport:v}).promise}
 if(doc.numPages>n)box.insertAdjacentHTML('beforeend',`<p class="lab">Showing the first ${n} of ${doc.numPages} pages.</p>`);await doc.destroy()}

/* ---------- encrypted copy: the same sealed boxes, so it's safe to keep anywhere ---------- */
async function vExport(){try{const pack={littlespringVault:1,made:new Date().toISOString(),hdr:await vLoadHdr(),rec:[],file:[]};
 const enc=box=>({iv:box.iv,ct:typeof box.ct==='string'?box.ct:vB64(box.ct)});
 for(const[k,v]of await vAll('rec'))pack.rec.push([k,enc(v)]);for(const[k,v]of await vAll('file'))pack.file.push([k,enc(v)]);
 const name=`littlespring-records-${today()}.lsvault`,txt=JSON.stringify(pack);
 if(typeof NATIVE!=='undefined'&&NATIVE){const w=await nat('Filesystem','writeFile',{path:name,data:txt,directory:'CACHE',encoding:'utf8'});await nat('Share','share',{title:'Encrypted medical records',url:w.uri,dialogTitle:'Save your encrypted copy'});setTimeout(()=>nat('Filesystem','deleteFile',{path:name,directory:'CACHE'}).catch(()=>{}),120e3);return}
 const u=URL.createObjectURL(new Blob([txt],{type:'application/json'})),l=document.createElement('a');l.href=u;l.download=name;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),3000);toast('Encrypted copy saved')}
 catch(e){if(!(e&&e.name==='AbortError'))toast('Couldn’t export the records')}}
async function vImport(file){try{const p=JSON.parse(await file.text());if(!p||p.littlespringVault!==1||!p.hdr||!p.hdr.wp)throw new Error('bad');
 const h=await vLoadHdr(),same=h&&h.wp&&h.wp.salt===p.hdr.wp.salt&&h.wp.ct===p.hdr.wp.ct;
 if(h&&!same&&!await ask('Replace the records on this phone with this copy? The ones here now will be deleted.','Replace'))return;
 if(!same)await vClear();if(!same)await vPut('meta','hdr',p.hdr);
 for(const[k,v]of p.rec)await vPut('rec',k,v);for(const[k,v]of p.file)await vPut('file',k,v);
 vLock('btn');vHdr=undefined;await vLoadHdr();render();toast('Imported. Unlock with that copy’s passcode.')}catch(e){toast('That isn’t a Littlespring records file')}}
