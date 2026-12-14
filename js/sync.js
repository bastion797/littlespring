/* Littlespring · Sync between your devices (phone app, PC browser, ...).
   Your data is encrypted on the device (AES-GCM 256, key from your passphrase via PBKDF2-SHA256, 600k rounds since 12.93; older syncs keep 310k)
   and stored as one file in a PRIVATE GitHub repository that you own. GitHub only ever sees scrambled bytes.
   Changes from both devices are merged item by item (three-way merge against the last synced copy). */

const SYF='littlespring-data.json',SYK='ls_sync';
const SY={busy:false,t:null,last:null,err:null,iv:null};
const syCfg=()=>lsGet(SYK);
const b64u=s=>s.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),ub64u=s=>s.replace(/-/g,'+').replace(/_/g,'/');
function bytesB64(u8){let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)}
function b64Bytes(s){const b=atob(s.replace(/\s/g,'')),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
async function gz(u8,on){if(!('CompressionStream' in window))return null;const s=new Blob([u8]).stream().pipeThrough(on?new CompressionStream('gzip'):new DecompressionStream('gzip'));return new Uint8Array(await new Response(s).arrayBuffer())}

/* ---------- the last synced copy (base of the three-way merge) lives in IndexedDB ---------- */
function syDB(){return new Promise((res,rej)=>{const r=indexedDB.open('ls-sync',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
async function baseGet(){try{const db=await syDB();return await new Promise(res=>{const q=db.transaction('kv').objectStore('kv').get('base');q.onsuccess=()=>res(q.result||null);q.onerror=()=>res(null)}).then(v=>typeof ATREST!=='undefined'?ATREST.openVal(v):v)}catch(e){return null}}
async function baseSet(v){try{const db=await syDB();if(typeof ATREST!=='undefined')v=await ATREST.sealVal(v);await new Promise(res=>{const t=db.transaction('kv','readwrite');t.objectStore('kv').put(v,'base');t.oncomplete=res;t.onerror=res})}catch(e){}}

/* ---------- three-way merge ---------- */
const J=x=>JSON.stringify(x),eq=(a,b)=>J(a)===J(b);
const isObj=x=>x&&typeof x==='object'&&!Array.isArray(x);
const ik=x=>isObj(x)&&x.id!=null?'i'+x.id:'j'+J(x);
function merge3(b,l,r,localNewer){
 if(eq(l,r))return l;if(b!==undefined&&eq(b,l))return r;if(b!==undefined&&eq(b,r))return l;
 if(Array.isArray(l)&&Array.isArray(r)){const B=new Map((Array.isArray(b)?b:[]).map(x=>[ik(x),x])),L=new Map(l.map(x=>[ik(x),x])),R=new Map(r.map(x=>[ik(x),x])),out=[];
  const keys=[...L.keys(),...[...R.keys()].filter(k=>!L.has(k))];
  for(const k of keys){const inL=L.has(k),inR=R.has(k),inB=B.has(k);
   if(inL&&inR){out.push(merge3(B.get(k),L.get(k),R.get(k),localNewer));continue}
   if(inL){if(inB&&eq(B.get(k),L.get(k)))continue;out.push(L.get(k));continue}   // removed on the other device
   if(inR){if(inB&&eq(B.get(k),R.get(k)))continue;out.push(R.get(k))}}
  return out}
 if(isObj(l)&&isObj(r)){const o={},bb=isObj(b)?b:{};for(const k of new Set([...Object.keys(l),...Object.keys(r)])){const inL=k in l,inR=k in r;
   if(inL&&inR){o[k]=merge3(bb[k],l[k],r[k],localNewer);continue}
   const v=inL?l[k]:r[k];if(k in bb&&eq(bb[k],v))continue;o[k]=v}return o}
 return localNewer?l:r}

/* ---------- GitHub (contents API) ---------- */
async function gh(path,opt={}){const c=syCfg();const r=await fetch('https://api.github.com'+path,{...opt,headers:{Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',Authorization:'Bearer '+c.token,...(opt.headers||{})},cache:'no-store'});return r}
async function ghGet(){const c=syCfg(),r=await gh(`/repos/${c.repo}/contents/${SYF}`);if(r.status===404)return null;if(!r.ok)throw new Error('gh'+r.status);
 const j=await r.json();let txt;if(j.content&&j.encoding==='base64'&&j.content.length>0)txt=new TextDecoder().decode(b64Bytes(j.content));
 else{const r2=await gh(`/repos/${c.repo}/git/blobs/${j.sha}`,{headers:{Accept:'application/vnd.github.raw+json'}});if(!r2.ok)throw new Error('gh'+r2.status);txt=await r2.text()}
 return{sha:j.sha,doc:JSON.parse(txt)}}
async function ghPut(doc,sha){const c=syCfg(),body={message:'Littlespring sync from '+(c.name||'a device'),content:bytesB64(new TextEncoder().encode(J(doc)))};if(sha)body.sha=sha;
 const r=await gh(`/repos/${c.repo}/contents/${SYF}`,{method:'PUT',body:J(body),headers:{'Content-Type':'application/json'}});if(r.status===409||r.status===422)return{conflict:true};if(!r.ok)throw new Error('gh'+r.status);return{sha:(await r.json()).content.sha}}

/* ---------- encryption ---------- */
async function syKey(){const c=syCfg();return crypto.subtle.importKey('raw',ub64(c.k),'AES-GCM',false,['encrypt','decrypt'])}
async function seal(obj){const c=syCfg(),key=await syKey(),iv=crypto.getRandomValues(new Uint8Array(12));let pt=new TextEncoder().encode(J(obj)),z=0;const zz=await gz(pt,true);if(zz){pt=zz;z=1}
 const ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,pt));return{littlespring:'sync',v:1,enc:'AES-GCM/PBKDF2-SHA256',it:c.it||310000,salt:c.salt,z,iv:b64(iv),ct:bytesB64(ct),at:Date.now(),dev:c.name||''}}
async function open_(doc,key){key=key||await syKey();let pt=new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(doc.iv)},key,b64Bytes(doc.ct)));if(doc.z)pt=await gz(pt,false);return JSON.parse(new TextDecoder().decode(pt))}

/* ---------- one sync round ---------- */
async function syncNow(manual){const c=syCfg();if(!c||SY.busy||!navigator.onLine)return;SY.busy=true;SY.err=null;syPaint();
 try{for(let tries=0;tries<4;tries++){
   const rem=await ghGet();const base=await baseGet();const local=clone(st);let merged=local;
   if(rem){const R=await open_(rem.doc);const localNewer=(+lsGet('ls_sync_edit')||0)>(+rem.doc.at||0);merged=base?merge3(base,local,R,localNewer):merge3(undefined,local,R,localNewer);
    if(!base){/* first sync of this device: keep everything from both sides */}}
   const remoteSame=rem&&base&&eq(merged,await open_(rem.doc));
   if(!eq(merged,local)){const keepDraft=null;st=normalize(merged);SY.applying=true;try{save()}finally{SY.applying=false}if(typeof render==='function'&&!document.querySelector('input:focus,textarea:focus'))render()}
   if(remoteSame){await baseSet(merged);break}
   const put=await ghPut(await seal(merged),rem&&rem.sha);if(put.conflict)continue;await baseSet(merged);break}
  c.last=Date.now();lsSet(SYK,c);if(manual)toast('Synced ✓')}
 catch(e){SY.err=/gh401|gh403/.test(e.message)?'GitHub didn’t accept the token. It may have expired: set up sync again with a new token.':/gh404/.test(e.message)?'Can’t find the repository. Check the name, and that the token can use it.':e.name==='OperationError'?'Couldn’t unlock the synced data: the passphrase or link code doesn’t match.':'Couldn’t sync right now. It will try again.';if(manual)toast(SY.err)}
 finally{SY.busy=false;syPaint()}}
function syncSoon(ms){if(!syCfg())return;clearTimeout(SY.t);SY.t=setTimeout(()=>syncNow(false),ms||15000)}
// note local edits (for tie-breaks) and sync a little after changes
{const _sv=save;save=function(){const r=_sv.apply(this,arguments);if(!SY.applying&&syCfg()){lsSet('ls_sync_edit',Date.now());syncSoon()}return r}}
document.addEventListener('visibilitychange',()=>{if(!syCfg())return;if(document.visibilityState==='hidden'){clearTimeout(SY.t);syncNow(false)}else syncSoon(800)});
addEventListener('online',()=>syncSoon(1500));
setTimeout(()=>{if(syCfg()){syncNow(false);SY.iv=setInterval(()=>{if(document.visibilityState==='visible')syncNow(false)},5*60e3)}},2500);

/* ---------- setup ---------- */
async function syConnect(repo,token,pass,name){repo=repo.trim().replace(/^https?:\/\/github\.com\//,'').replace(/\.git$/,'').replace(/\/$/,'');
 if(!/^[\w.-]+\/[\w.-]+$/.test(repo))throw new Error('Type the repository as your-name/repo-name');
 const tmp={repo,token:token.trim(),name};lsSet(SYK,tmp);
 try{const r=await gh('/repos/'+repo);if(r.status===401)throw new Error('GitHub didn’t accept that token');if(r.status===404)throw new Error('Can’t find that repository with this token. Check the name and that the token has access to it.');
  const j=await r.json();if(!j.private)throw new Error('That repository is public. Make it private first (Settings → General → Danger zone → Change visibility), so even the scrambled file stays out of sight.');
  const rem=await ghGet();let salt,raw,it;
  if(rem){if(!pass)throw new Error('Enter the passphrase you chose on your other device');salt=rem.doc.salt;it=rem.doc.it||310000;const k=await bkDerive(pass,ub64(salt),it);try{await open_(rem.doc,k)}catch(e){throw new Error('That passphrase doesn’t match the one used on your other device')}raw=new Uint8Array(await crypto.subtle.exportKey('raw',k))}
  else{if(!pass||pass.length<8)throw new Error('Choose a passphrase of at least 8 characters');const s=crypto.getRandomValues(new Uint8Array(16));salt=b64(s);it=KDF_IT;const k=await bkDerive(pass,s,it);raw=new Uint8Array(await crypto.subtle.exportKey('raw',k))}
  lsSet(SYK,{...tmp,salt,it,k:b64(raw)});await baseSet(null);await syncNow(true);syPaint();return true}
 catch(e){localStorage.removeItem(SYK);throw e}}
function syLinkCode(){const c=syCfg();return'LS1.'+b64u(btoa(J({r:c.repo,t:c.token,k:c.k,s:c.salt})))}
async function syUseCode(code,name){const m=String(code||'').trim().match(/LS1\.([\w-]+)/);if(!m)throw new Error('That isn’t a Littlespring link code');let o;try{o=JSON.parse(atob(ub64u(m[1])))}catch(e){throw new Error('That link code is damaged. Copy it again.')}
 lsSet(SYK,{repo:o.r,token:o.t,k:o.k,salt:o.s,name});try{const rem=await ghGet();if(rem)await open_(rem.doc)}catch(e){localStorage.removeItem(SYK);throw new Error(e.name==='OperationError'?'That code doesn’t unlock the synced data':'Couldn’t reach the repository with that code')}
 await baseSet(null);await syncNow(true);syPaint()}
function syOff(){localStorage.removeItem(SYK);localStorage.removeItem('ls_sync_edit');baseSet(null);clearInterval(SY.iv);toast('Sync is off on this device. Your data here is unchanged.');syPaint()}
const devName=()=>NATIVE?'Phone app':/Android|iPhone|iPad/i.test(navigator.userAgent)?'Phone browser':'PC browser';
function ago(t){if(!t)return'never';const s=(Date.now()-t)/1e3;return s<60?'just now':s<3600?Math.round(s/60)+' min ago':s<86400?Math.round(s/3600)+' h ago':new Date(t).toLocaleDateString()}

let syOpen=null;   // null | 'setup' | 'link' | 'code'
function syncCardHTML(){const c=syCfg();
 if(c)return`<div class="card wide sycard" id="sycard"><div class="ex-top"><h3>🔄 Sync with your other devices</h3><span class="lab">${SY.busy?'Syncing…':'Synced '+ago(c.last)}</span></div>
  <p class="lab" style="margin:4px 0 8px">On in this ${esc(c.name||'device')}, through <b>${esc(c.repo)}</b> on GitHub (private, encrypted). Changes sync a few seconds after you make them, and when you open or leave the app.</p>
  ${SY.err?`<p style="color:var(--bad,#B3261E);margin:0 0 8px">${esc(SY.err)}</p>`:''}
  <div class="row" style="gap:8px;flex-wrap:wrap"><button class="pri" data-act="synow" ${SY.busy?'disabled':''}>Sync now</button><button data-act="sylink">${syOpen==='link'?'Hide link code':'Link another device'}</button><button class="ghost" data-act="syoff">Turn off here</button></div>
  ${syOpen==='link'?`<div class="sylink"><div id="syqr" class="syqr" aria-label="QR code for linking"></div><div style="flex:1;min-width:200px"><b>On your other device:</b> open Littlespring → Me → Sync → <i>I have a link code</i>, then scan this code or paste it.<textarea readonly class="sycode" aria-label="Link code">${esc(syLinkCode())}</textarea><button data-act="sycopy">Copy code</button><p class="lab" style="margin:8px 0 0">⚠️ This code unlocks your data. Only show it to your own devices, and don’t send it in a message.</p></div></div>`:''}</div>`;
 return`<div class="card wide sycard" id="sycard"><h3>🔄 Sync with your other devices</h3>
  <p class="lab" style="margin:4px 0 10px">Use Littlespring on your phone and your PC with the same data. Everything is encrypted on your device before it leaves, and kept in a private GitHub repository that only you own.</p>
  ${syOpen==='setup'?`<form id="syform" class="syform"><ol class="systeps">
   <li><b>Make a private repository.</b> <a href="https://github.com/new?name=littlespring-sync&visibility=private&description=Encrypted%20Littlespring%20sync%20data" target="_blank" rel="noopener">Create it on GitHub ›</a> Keep it <b>Private</b>.</li>
   <li><b>Make a token just for it.</b> <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">New fine-grained token ›</a> Repository access: <i>Only select repositories</i> → littlespring-sync. Permissions → Repository → <i>Contents: Read and write</i>. Then copy the token.</li>
   <li><b>Fill these in.</b></li></ol>
   <label class="f"><span>Repository</span><input id="syrepo" placeholder="your-name/littlespring-sync" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
   <label class="f"><span>Token</span><input id="sytok" type="password" placeholder="github_pat_…" autocomplete="off"></label>
   <label class="f"><span>Passphrase (at least 8 characters; use the same one on every device)</span><input id="sypass" type="password" autocomplete="new-password"></label>
   <p class="lab" style="margin:4px 0 8px">The token and passphrase stay on this device. If you forget the passphrase, the synced copy can’t be opened (your data on each device is still fine).</p>
   <div class="row" style="gap:8px"><button class="pri" id="sygo">Connect</button><button type="button" class="ghost" data-act="syclose">Cancel</button></div><p id="symsg" class="lab" role="status"></p></form>`
  :syOpen==='code'?`<form id="sycform" class="syform"><p style="margin:0 0 8px">On the device that already syncs, go to Me → Sync → <b>Link another device</b>. Then scan its QR code or paste the code here.</p>
   <button type="button" data-act="syscan">📷 Scan the QR code</button><video id="syv" playsinline muted hidden style="width:100%;border-radius:12px;margin-top:8px"></video>
   <label class="f"><span>Or paste the link code</span><textarea id="sycode" rows="3" autocomplete="off" spellcheck="false" placeholder="LS1.…"></textarea></label>
   <div class="row" style="gap:8px"><button class="pri" id="sycgo">Link this device</button><button type="button" class="ghost" data-act="syclose">Cancel</button></div><p id="symsg" class="lab" role="status"></p></form>`
  :`<div class="row" style="gap:8px;flex-wrap:wrap"><button class="pri" data-act="sysetup">Set up sync</button><button data-act="sycodeopen">I have a link code</button></div>`}</div>`}
function syPaint(){const el=document.getElementById('sycard');if(!el)return;const f=document.activeElement&&el.contains(document.activeElement)&&/INPUT|TEXTAREA/.test(document.activeElement.tagName);if(f)return;el.outerHTML=syncCardHTML();syQR()}
function loadQR(){return window.qrcode?Promise.resolve(window.qrcode):new Promise((res,rej)=>{const sc=document.createElement('script');sc.src='vendor/qrcode.js';sc.onload=()=>res(window.qrcode);sc.onerror=rej;document.head.appendChild(sc)})}
async function syQR(){const el=document.getElementById('syqr');if(!el)return;const q=await loadQR(),g=q(0,'M');g.addData(syLinkCode());g.make();el.innerHTML=g.createSvgTag({cellSize:4,margin:2,scalable:true})}
let syStream=null;
async function syScan(){const v=document.getElementById('syv');if(!v||!navigator.mediaDevices)return toast('This browser can’t use the camera. Paste the code instead.');
 try{const Z=await loadZX(),H=new Map();H.set(Z.DecodeHintType.POSSIBLE_FORMATS,[Z.BarcodeFormat.QR_CODE]);const R=new Z.MultiFormatReader();R.setHints(H);
  syStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false});v.srcObject=syStream;v.hidden=false;await v.play();const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
  const loop=()=>{if(!syStream)return;const w=v.videoWidth;if(w){const s=Math.min(1,900/w);cv.width=w*s;cv.height=v.videoHeight*s;cx.drawImage(v,0,0,cv.width,cv.height);
    try{const t=R.decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(cv)))).getText();if(/^LS1\./.test(t)){syStop();document.getElementById('sycode').value=t;vib(60);document.getElementById('sycgo').click();return}}catch(e){}}
   setTimeout(loop,220)};loop()}catch(e){syStop();toast('Couldn’t open the camera. Paste the code instead.')}}
function syStop(){if(syStream){syStream.getTracks().forEach(t=>t.stop());syStream=null}const v=document.getElementById('syv');if(v){v.srcObject=null;v.hidden=true}}

V0.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b||!/^sy/.test(b.dataset.act))return;const a=b.dataset.act;e.preventDefault();
 if(a==='sysetup'){syOpen='setup';syPaint();return}if(a==='sycodeopen'){syOpen='code';syPaint();return}if(a==='syclose'){syStop();syOpen=null;syPaint();return}
 if(a==='synow'){syncNow(true);return}if(a==='sylink'){syOpen=syOpen==='link'?null:'link';syPaint();return}
 if(a==='sycopy'){try{await navigator.clipboard.writeText(syLinkCode());toast('Link code copied. Paste it on your other device, then clear your clipboard.')}catch(x){toast('Select the code and copy it')}return}
 if(a==='syoff'){if(!await ask('Turn off sync on this device? Your data here stays as it is.','Turn off'))return;syOff();return}
 if(a==='syscan'){syScan();return}});
V0.addEventListener('submit',async e=>{const f=e.target;if(f.id!=='syform'&&f.id!=='sycform')return;e.preventDefault();const msg=document.getElementById('symsg'),btn=f.querySelector('.pri');btn.disabled=true;msg.textContent='Connecting…';
 try{if(f.id==='syform')await syConnect($('#syrepo').value,$('#sytok').value,$('#sypass').value,devName());else{syStop();await syUseCode($('#sycode').value,devName())}syOpen=null;syPaint();toast('Sync is on ✓')}
 catch(x){msg.textContent=x.message||'Couldn’t connect';btn.disabled=false}});
