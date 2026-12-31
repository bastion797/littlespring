/* Littlespring · Sync between your devices (phone app, PC browser, ...).
   Your data is encrypted on the device (AES-GCM 256, key from your passphrase via PBKDF2-SHA256, 600k rounds since 12.93; older syncs keep 310k)
   and stored as one file in your Google Drive's hidden app folder (14.12, js/gdrive.js) or, the older way, a PRIVATE GitHub repository
   that you own, or (15.37, js/lssync.js) Littlespring's own sync service with a random key and no account.
   Nobody but your devices can read it. Config mode: 'ls' = Littlespring's service, 'gd' = Google Drive, otherwise GitHub.
   Changes from both devices are merged item by item (three-way merge against the last synced copy). */

const SYF='littlespring-data.json',SYK='ls_sync';
const SY={busy:false,t:null,last:null,err:null,iv:null,need:false,moved:false,gdSetup:null};
const syGD=c=>!!(c&&c.mode==='gd');
const syCfg=()=>lsGet(SYK);
const b64u=s=>s.replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),ub64u=s=>s.replace(/-/g,'+').replace(/_/g,'/');
function bytesB64(u8){let s='';for(let i=0;i<u8.length;i+=0x8000)s+=String.fromCharCode.apply(null,u8.subarray(i,i+0x8000));return btoa(s)}
function b64Bytes(s){const b=atob(s.replace(/\s/g,'')),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
async function gz(u8,on){if(!('CompressionStream' in window))return null;const s=new Blob([u8]).stream().pipeThrough(on?new CompressionStream('gzip'):new DecompressionStream('gzip'));return new Uint8Array(await new Response(s).arrayBuffer())}

/* ---------- the last synced copy (base of the three-way merge) lives in IndexedDB ---------- */
function syDB(){return new Promise((res,rej)=>{const r=indexedDB.open(lsDb('ls-sync'),1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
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
async function remGet(c,base){if(syLS(c))return lssGet(c,!!base);if(!syGD(c))return ghGet();const r=await gdGet();if(r&&r.extra&&r.extra.length){let d=await open_(r.doc);for(const x of r.extra){try{d=merge3(undefined,d,await open_(x.doc),true)}catch(e){}}r.mergedExtra=d}return r}
/* 15.41: settings that belong to one device (sound, look, reminders, phone features, backups) never sync.
   Merging ignores them, each device keeps its own, and the uploaded copy carries the values the shared copy already had,
   so devices on an older version don't see them change. */
const SY_LOCAL=['amb','ambVol','ambBg','mix','mixVol','mixName','mixAwake','mixTimer','medSnd','medVol','medBell','medMixName','yogaSnd','appSnd','startSnd','noBuzz','wgNoBuzz','voice','voiceCloud','countVoice','noMic','alarmName',
 'theme','hiCon','bigText','compact','layout','homeOrder','homeDrag','homeHide','homeFold','dwPos','noHelper','showSplash','lang',
 'webNotif','natNotif','notifHide','remSt','smartRem','natStretch','custRem','chkRem','remCheckin','deskOn','deskStart','deskEnd','brkEvery','brkWkd','windOn','windMin',
 'hcOn','autoWalk','autoSleep','lockGrace','wgPick','wgHide','wgQuick','iosTipHide','updChk','syHint','soAt',
 'autoBk','lastAutoBk','bkDir','bkWhere','bkErr','lastBackup','encBk','bkPhotos'];
function syStrip(d){if(!d||typeof d!=='object'||!d.settings)return d;const s={...d.settings};for(const k of SY_LOCAL)delete s[k];return{...d,settings:s}}
function syPickLocal(d){const o={},s=d&&d.settings||{};for(const k of SY_LOCAL)if(k in s)o[k]=s[k];return o}
function syKeepLocal(m){return{...m,settings:{...(m.settings||{}),...syPickLocal(st)}}}
function syUpDoc(m,Rraw){return{...m,settings:{...(m.settings||{}),...syPickLocal(Rraw||st)}}}
async function syncNow(manual){let c=syCfg();if(!c||SY.busy||!navigator.onLine)return;if(syGD(c)&&!gdReady())return;if(!syGD(c)&&SY.moved&&!manual)return;SY.busy=true;SY.err=null;syPaint();
 let rv=null;try{for(let tries=0;tries<5;tries++){
   const baseRaw=await baseGet(),base=syStrip(baseRaw);const rem=await remGet(c,base);const local=syStrip(clone(st));let merged=local,Rraw=null;
   // another device moved sync to Littlespring's service: follow it (same key), no tap needed
   if(rem&&rem.doc&&!syGD(c)&&!syLS(c)&&rem.doc.moved==='ls'&&rem.doc.to&&lssReady()){lsSet(SYK,{...c,mode:'ls',id:rem.doc.to,auth:await lssAuth(c.k),ghWas:c.repo});c=syCfg();SY.moved=false;continue}
   if(rem&&rem.doc&&!syGD(c)&&!syLS(c)&&rem.doc.moved){SY.moved=rem.doc.moved;break}   // another device moved sync elsewhere: stop writing here
   if(rem){Rraw=rem.same?baseRaw:(rem.mergedExtra||await open_(rem.doc));const R=rem.same?base:syStrip(Rraw);const localNewer=(+lsGet('ls_sync_edit')||0)>(+(rem.doc&&rem.doc.at)||0);merged=base?merge3(base,local,R,localNewer):merge3(undefined,local,R,localNewer);
    if(!base){/* first sync of this device: keep everything from both sides */}}
   const remoteSame=rem&&base&&(rem.same?eq(merged,base):!rem.mergedExtra&&eq(merged,syStrip(Rraw)));if(rem)rv=rem.sha;
   if(!eq(merged,local)){st=normalize(syKeepLocal(merged));SY.applying=true;try{save()}finally{SY.applying=false}if(typeof render==='function'&&!document.querySelector('input:focus,textarea:focus'))render()}
   if(remoteSame){await baseSet(syUpDoc(merged,Rraw));break}
   const up=syUpDoc(merged,Rraw);const put=syLS(c)?await lssPut(c,await seal(up),rem&&rem.sha):syGD(c)?await gdPut(await seal(up),rem&&rem.sha,rem&&rem.id):await ghPut(await seal(up),rem&&rem.sha);if(put.conflict){c.rv=null;lsSet(SYK,c);continue}rv=put.sha;
   if(rem&&rem.extra)for(const x of rem.extra)await gdDel(x.id);
   await baseSet(up);break}
  SY.need=false;const c2=syCfg();if(c2&&c2.id===c.id&&c2.repo===c.repo){c2.last=Date.now();if(syLS(c2))c2.rv=rv;lsSet(SYK,c2)}if(manual&&!SY.moved)toast('Synced ✓')}
 catch(e){const m=e.message||'';
  if(m==='gdneed'){SY.need=true;if(manual)toast(gdMsg(m))}
  else{SY.err=/^ls/.test(m)?lssMsg(m):/^gd/.test(m)?gdMsg(m):/gh401|gh403/.test(m)?'GitHub didn’t accept the token. It may have expired: set up sync again with a new token.':/gh404/.test(m)?'Can’t find the repository. Check the name, and that the token can use it.':e.name==='OperationError'?'Couldn’t unlock the synced data: the passphrase or link code doesn’t match.':'Couldn’t sync right now. It will try again.';if(manual)toast(SY.err)}}
 finally{SY.busy=false;syPaint()}}
function syncSoon(ms){if(!syCfg())return;clearTimeout(SY.t);SY.t=setTimeout(()=>syncNow(false),ms||15000)}
// note local edits (for tie-breaks) and sync a little after changes
{const _sv=save;save=function(){const r=_sv.apply(this,arguments);if(!SY.applying&&syCfg()){lsSet('ls_sync_edit',Date.now());syncSoon()}return r}}
document.addEventListener('visibilitychange',()=>{if(!syCfg())return;if(document.visibilityState==='hidden'){clearTimeout(SY.t);syncNow(false)}else syncSoon(800)});
addEventListener('online',()=>syncSoon(1500));
setTimeout(()=>{if(syCfg()){if(syGD(syCfg()))gdPrep();syncNow(false);SY.iv=setInterval(()=>{if(document.visibilityState==='visible')syncNow(false)},5*60e3)}},2500);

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
function syLinkCode(){const c=syCfg();return syLS(c)?lssLong(c):syGD(c)?'LS2.'+b64u(btoa(J({m:'gd',k:c.k,s:c.salt,i:c.it||310000,e:c.email||''}))):'LS1.'+b64u(btoa(J({r:c.repo,t:c.token,k:c.k,s:c.salt})))}
function syParseCode(code){const m=String(code||'').trim().match(/LS([123])\.([\w-]+)/);if(!m)throw new Error('That isn’t a Littlespring link code');try{return{v:+m[1],o:JSON.parse(atob(ub64u(m[2])))}}catch(e){throw new Error('That link code is damaged. Copy it again.')}}
async function syUseCode(code,name){const{v,o}=syParseCode(code);
 if(v===3){if(!lssReady())throw new Error('This code needs the newest version of Littlespring. Update it, then try again.');return lssJoin(o,name)}
 if(v===2){if(!gdReady())throw new Error('This code is for Google Drive sync, which needs the newest version of the app.');
  lsSet(SYK,{mode:'gd',k:o.k,salt:o.s,it:o.i||310000,email:o.e||'',name});try{await gdToken(true);const who=await gdWho();if(who){const c=syCfg();c.email=who;lsSet(SYK,c)}const rem=await gdGet();if(rem)await open_(rem.doc)}
  catch(e){localStorage.removeItem(SYK);throw new Error(e.name==='OperationError'?'That code doesn’t unlock the data in this Google account. Sign in with the same Google account as your other device.':/^gd/.test(e.message)?gdMsg(e.message):'Couldn’t reach Google Drive')}}
 else{lsSet(SYK,{repo:o.r,token:o.t,k:o.k,salt:o.s,name});try{const rem=await ghGet();if(rem)await open_(rem.doc)}catch(e){localStorage.removeItem(SYK);throw new Error(e.name==='OperationError'?'That code doesn’t unlock the synced data':'Couldn’t reach the repository with that code')}}
 await baseSet(null);await syncNow(true);syPaint()}
/* Google Drive setup: sign in first (from a tap), then a passphrase: the one from your other device, or a new one */
async function syGDStart(){await gdToken(true);const email=await gdWho();const rem=await gdGet();SY.gdSetup={email,has:!!rem};syOpen='gdpass';syPaint()}
async function syConnectGD(pass,name){const S=SY.gdSetup||{};const rem=await gdGet();let salt,it,raw;
 if(rem){if(!pass)throw new Error('Enter the passphrase you chose on your other device');salt=rem.doc.salt;it=rem.doc.it||310000;const k=await bkDerive(pass,ub64(salt),it);try{await open_(rem.doc,k)}catch(e){throw new Error('That passphrase doesn’t match the one used on your other device')}raw=new Uint8Array(await crypto.subtle.exportKey('raw',k))}
 else{if(!pass||pass.length<8)throw new Error('Choose a passphrase of at least 8 characters');const sb=crypto.getRandomValues(new Uint8Array(16));salt=b64(sb);it=KDF_IT;const k=await bkDerive(pass,sb,it);raw=new Uint8Array(await crypto.subtle.exportKey('raw',k))}
 lsSet(SYK,{mode:'gd',email:S.email||'',salt,it,k:b64(raw),name});SY.gdSetup=null;await baseSet(null);await syncNow(true);syPaint()}
/* moving from GitHub to Google Drive: same passphrase and key, one last GitHub round, then a note in the GitHub copy so other devices follow */
async function syMove(){const c=syCfg();if(!c||syGD(c))return;await gdToken(true);
 if(!SY.moved)await syncNow(false);
 const rem=await gdGet();if(rem){try{await open_(rem.doc)}catch(e){throw new Error('Your Google Drive already has Littlespring data locked with a different passphrase. Turn off sync here, then set it up again with Google and that passphrase.')}}
 const email=await gdWho();lsSet(SYK,{...c,mode:'gd',email,ghWas:c.repo});SY.moved=false;await syncNow(true);
 if(SY.err)return;
 try{const g=await ghGet();if(g&&g.doc.moved!=='gd')await ghPut({...g.doc,moved:'gd'},g.sha)}catch(e){}
 toast('Sync now uses your Google Drive ✓')}
/* moving from GitHub (or Google Drive) to Littlespring's service: same key, a new group; GitHub devices follow by themselves */
async function syMoveLS(){const c=syCfg();if(!c||syLS(c)||!lssReady())return;const gd=syGD(c);
 if(!SY.moved)await syncNow(false);
 const id=lssRand(18);lsSet(SYK,{...c,mode:'ls',id,auth:await lssAuth(c.k),rv:null,ghWas:gd?undefined:c.repo});SY.moved=false;await syncNow(true);
 if(SY.err)return;
 if(!gd)try{const g=await ghGet();if(g&&g.doc.moved!=='ls')await ghPut({...g.doc,moved:'ls',to:id},g.sha)}catch(e){}
 toast('Sync now uses Littlespring’s sync service ✓')}
function syOff(keepTok){localStorage.removeItem(SYK);localStorage.removeItem('ls_sync_edit');baseSet(null);clearInterval(SY.iv);SY.need=false;SY.moved=false;SY.err=null;if(!keepTok)gdForget();toast('Sync is off on this device. Your data here is unchanged.');syPaint()}
const devName=()=>NATIVE?'Phone app':/Android|iPhone|iPad/i.test(navigator.userAgent)?'Phone browser':'PC browser';
function ago(t){if(!t)return'never';const s=(Date.now()-t)/1e3;return s<60?'just now':s<3600?Math.round(s/60)+' min ago':s<86400?Math.round(s/3600)+' h ago':new Date(t).toLocaleDateString()}

let syOpen=null;   // null | 'setup' (GitHub) | 'link' | 'code' | 'gdpass'
const syMsgP=()=>'<p id="symsg" class="lab" role="status"></p>';
function syCodeForm(on){return`<form id="sycform" class="syform"><p style="margin:0 0 8px">On the device that already syncs, go to Me → Settings → <b>Link another device</b>. Then scan its QR code or type the code here.</p>${on?'<p class="lab" style="margin:0 0 8px">This device then joins the other device’s sync instead of its own. Everything you logged here is kept and added in. Where a setting differs, the other device’s setting is used.</p>':''}
   <button type="button" data-act="syscan">📷 Scan the QR code</button><video id="syv" playsinline muted hidden style="width:100%;border-radius:12px;margin-top:8px"></video>
   <label class="f"><span>Or type the link code</span><textarea id="sycode" rows="2" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCD-EFGH-JKLM"></textarea></label>
   <div class="row" style="gap:8px"><button class="pri" id="sycgo">Link this device</button><button type="button" class="ghost" data-act="syclose">Cancel</button></div>${syMsgP()}</form>`}
function syGHForm(){return`<form id="syform" class="syform"><ol class="systeps">
   <li><b>Make a private repository.</b> <a href="https://github.com/new?name=littlespring-sync&visibility=private&description=Encrypted%20Littlespring%20sync%20data" target="_blank" rel="noopener">Create it on GitHub ›</a> Keep it <b>Private</b>.</li>
   <li><b>Make a token just for it.</b> <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">New fine-grained token ›</a> Repository access: <i>Only select repositories</i> → littlespring-sync. Permissions → Repository → <i>Contents: Read and write</i>. Then copy the token.</li>
   <li><b>Fill these in.</b></li></ol>
   <label class="f"><span>Repository</span><input id="syrepo" placeholder="your-name/littlespring-sync" autocomplete="off" autocapitalize="off" spellcheck="false"></label>
   <label class="f"><span>Token</span><input id="sytok" type="password" placeholder="github_pat_…" autocomplete="off"></label>
   <label class="f"><span>Passphrase (at least 8 characters; use the same one on every device)</span><input id="sypass" type="password" autocomplete="new-password"></label>
   <p class="lab" style="margin:4px 0 8px">The token and passphrase stay on this device. If you forget the passphrase, the synced copy can’t be opened (your data on each device is still fine).</p>
   <div class="row" style="gap:8px"><button class="pri" id="sygo">Connect</button><button type="button" class="ghost" data-act="syclose">Cancel</button></div>${syMsgP()}</form>`}
function syGDPassForm(){const S=SY.gdSetup||{};return`<form id="sygform" class="syform">
   ${S.email?`<p class="lab" style="margin:0 0 6px">Google account: <b>${esc(S.email)}</b></p>`:''}
   ${S.has?`<p style="margin:0 0 8px"><b>Your other device already syncs with this Google account.</b> Enter the passphrase you chose there.</p>`
    :`<p style="margin:0 0 8px"><b>Choose a passphrase.</b> It locks your data before it leaves this device. You’ll type it once on each of your devices (or scan a code instead).</p>`}
   <label class="f"><span>${S.has?'Passphrase':'Passphrase (at least 8 characters)'}</span><input id="sygpass" type="password" autocomplete="${S.has?'current-password':'new-password'}"></label>
   ${S.has?'':'<p class="lab" style="margin:4px 0 8px">Write it down somewhere safe. If you forget it, the synced copy can’t be opened (your data on each device is still fine).</p>'}
   <div class="row" style="gap:8px;flex-wrap:wrap"><button class="pri" id="syggo">${S.has?'Unlock and sync':'Turn on sync'}</button>${S.has?'<button type="button" data-act="sycodeopen">Use a link code instead</button>':''}<button type="button" class="ghost" data-act="syclose">Cancel</button></div>${syMsgP()}</form>`}
function syLinkLS(){const L=SY.lcode;return`<div class="sylink"><div id="syqr" class="syqr" aria-label="QR code for linking"></div><div style="flex:1;min-width:200px"><b>On your other device:</b> open Littlespring → Me → Settings → <i>I have a link code</i>, then type this code or scan the QR code.
  <p class="sybig" aria-live="polite" style="font:700 26px/1.3 ui-monospace,monospace;letter-spacing:.06em;margin:10px 0 4px">${L&&L.code?esc(lssShow(L.code)):L&&L.err?'':'…'}</p>
  ${L&&L.err?`<p class="lab" style="margin:0 0 6px">${esc(L.err)} The QR code still works.</p>`:`<p class="lab" style="margin:0 0 6px">Works once, for 10 minutes.</p>`}
  <button data-act="synewcode">New code</button><p class="lab" style="margin:8px 0 0">⚠️ This code unlocks your data. Only use it on your own devices, and don’t send it in a message.</p></div></div>`}
async function syLinkPrep(){SY.lcode=null;syPaint();try{SY.lcode=await lssMakeCode()}catch(e){SY.lcode={err:'Couldn’t make a short code right now.'}}syPaint();clearTimeout(SY.lt);SY.lt=setTimeout(()=>{if(syOpen==='link'&&SY.lcode&&SY.lcode.code){SY.lcode={err:'That code has run out.'};syPaint()}},LSS.ttl)}
function syncCardHTML(){const c=syCfg(),G=gdReady(),L=lssReady();
 if(c){const gd=syGD(c),ls=syLS(c),L=lssReady();return`<div class="card wide sycard" id="sycard"><div class="ex-top"><h3>🔄 Sync with your other devices</h3><span class="lab">${SY.busy?'Syncing…':SY.need?'Paused':'Synced '+ago(c.last)}</span></div>
  ${ls?`<p class="lab" style="margin:4px 0 8px">On in this ${esc(c.name||'device')}. Your data is locked on this device with a key only your devices have, so Littlespring’s sync service can’t read it. Changes sync a few seconds after you make them, and when you open or leave the app.</p>`
   :gd?`<p class="lab" style="margin:4px 0 8px">On in this ${esc(c.name||'device')}, through a hidden folder in your Google Drive that only Littlespring can use. It’s encrypted, so Google can’t read it. Changes sync a few seconds after you make them, and when you open or leave the app.</p>${c.email?`<p class="lab" style="margin:0 0 8px">Google account: <b>${esc(c.email)}</b></p>`:''}`
   :`<p class="lab" style="margin:4px 0 8px">On in this ${esc(c.name||'device')}, through <b>${esc(c.repo)}</b> on GitHub (private, encrypted). Changes sync a few seconds after you make them, and when you open or leave the app.</p>`}
  ${gd&&SY.need?`<p style="margin:0 0 8px">${gdNative()?'Sync is paused. Tap <b>Sync now</b> to carry on.':'Sync is paused. Tap <b>Sync now</b> to carry on. In a browser, Google asks again about once an hour.'}</p>`:''}
  ${SY.err?`<p style="color:var(--bad,#B3261E);margin:0 0 8px">${esc(SY.err)}</p>`:''}
  ${!gd&&!ls&&SY.moved==='gd'&&!G?`<p style="margin:0 0 8px"><b>Your other device moved sync to Google Drive.</b> Update Littlespring on this device to follow it.</p>`:''}
  ${!ls&&L?`<div class="symove" style="border:1px solid var(--line);border-radius:12px;padding:10px;margin:0 0 10px">${gd?'<b>Easier sync, no Google sign-in</b><p class="lab" style="margin:4px 0 8px">Move to Littlespring’s own sync service. It keeps the same lock on your data and never asks you to sign in. Do it on each device.</p>'
   :'<b>Easier sync, no tokens</b><p class="lab" style="margin:4px 0 8px">Move to Littlespring’s own sync service. It keeps the same lock on your data and never asks you to sign in. Your other devices follow by themselves.</p>'}<button class="pri" data-act="symovels">Move to the new sync</button></div>`
  :!gd&&G?`<div class="symove" style="border:1px solid var(--line);border-radius:12px;padding:10px;margin:0 0 10px">${SY.moved?'<b>Your other device moved sync to Google Drive</b><p class="lab" style="margin:4px 0 8px">Move this one too to keep them in step. Sign in with the same Google account. Your passphrase stays the same.</p>'
   :'<b>Easier sync with Google Drive</b><p class="lab" style="margin:4px 0 8px">No tokens that expire. Sign in with Google once and your data moves over, still encrypted with the same passphrase. Do it on each device.</p>'}<button class="pri" data-act="symove">Move to Google Drive</button></div>`:''}
  <div class="row" style="gap:8px;flex-wrap:wrap"><button class="${!ls&&(L||!gd&&G)?'':'pri'}" data-act="synow" ${SY.busy?'disabled':''}>Sync now</button><button data-act="sylink">${syOpen==='link'?'Hide link code':'Link another device'}</button><button data-act="sycodeopen">I have a link code</button><button class="ghost" data-act="syoff">Turn off here</button></div>
  ${syOpen==='code'?syCodeForm(true)
  :syOpen==='link'&&ls?syLinkLS()
  :syOpen==='link'?`<div class="sylink"><div id="syqr" class="syqr" aria-label="QR code for linking"></div><div style="flex:1;min-width:200px"><b>On your other device:</b> open Littlespring → Me → Settings → <i>I have a link code</i>, then scan this code or paste it.${gd?'<p class="lab" style="margin:6px 0 0">It will ask you to sign in with the same Google account.</p>':''}<textarea readonly class="sycode" aria-label="Link code">${esc(syLinkCode())}</textarea><button data-act="sycopy">Copy code</button><p class="lab" style="margin:8px 0 0">⚠️ This code unlocks your data. Only show it to your own devices, and don’t send it in a message.</p></div></div>`:''}</div>`}
 return`<div class="card wide sycard" id="sycard"><h3>🔄 Sync with your other devices</h3>
  <p class="lab" style="margin:4px 0 10px">${L?'Use Littlespring on your phone and your computer with the same data. No account or sign-in: your data is locked on this device with a key only your devices have, then kept on Littlespring’s sync service, which can’t read it.'
   :G?'Use Littlespring on your phone and your computer with the same data. Everything is locked with your passphrase before it leaves this device, then kept in a hidden folder in your own Google Drive. Google can’t read it.'
   :'Use Littlespring on your phone and your PC with the same data. Everything is encrypted on your device before it leaves, and kept in a private GitHub repository that only you own.'}</p>
  ${syOpen==='setup'?syGHForm():syOpen==='code'?syCodeForm():syOpen==='gdpass'?syGDPassForm()
  :L?`<div class="row" style="gap:8px;flex-wrap:wrap"><button class="pri" data-act="syls">Turn on sync</button><button data-act="sycodeopen">I have a link code</button></div>
   <p class="lab" style="margin:10px 0 0">Other ways: ${G?'<button class="linklike" data-act="sygd" style="background:none;border:0;padding:0;min-height:0;color:inherit;text-decoration:underline;font:inherit">Google Drive</button> · ':''}<button class="linklike" data-act="sysetup" style="background:none;border:0;padding:0;min-height:0;color:inherit;text-decoration:underline;font:inherit">a GitHub repository</button></p>`
  :G?`<div class="row" style="gap:8px;flex-wrap:wrap"><button class="pri" data-act="sygd">Sign in with Google</button><button data-act="sycodeopen">I have a link code</button></div>
   <p class="lab" style="margin:10px 0 0">Littlespring only gets its own hidden folder, not your other files. <button class="linklike" data-act="sysetup" style="background:none;border:0;padding:0;min-height:0;color:inherit;text-decoration:underline;font:inherit">Use a GitHub repository instead</button></p>`
  :`<div class="row" style="gap:8px;flex-wrap:wrap"><button class="pri" data-act="sysetup">Set up sync</button><button data-act="sycodeopen">I have a link code</button></div>`}</div>`}
// web: when Google's hour is up, a small button (not a pop-up) lets you carry on syncing with one tap
function syPill(){let p=document.getElementById('sypill');const c=syCfg(),on=!!(c&&syGD(c)&&SY.need&&!gdNative()&&!document.getElementById('sycard'));
 if(!on){if(p)p.remove();return}if(p)return;p=document.createElement('button');p.id='sypill';p.className='sypill';p.type='button';p.textContent='🔄 Sync paused · Tap to sync';
 p.addEventListener('click',async()=>{p.disabled=true;try{await gdToken(true);SY.need=false;p.remove();syncNow(true)}catch(x){p.disabled=false;toast(gdMsg(x.message))}});document.body.appendChild(p)}
// a page redraw while the link code is open needs its QR code drawn again
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{syPill();const q=document.getElementById('syqr');if(q&&!q.firstChild)syQR().catch(()=>{})}catch(e){}return r}}
function syPaint(){syPill();const el=document.getElementById('sycard');if(!el)return;const f=document.activeElement&&el.contains(document.activeElement)&&/INPUT|TEXTAREA/.test(document.activeElement.tagName);if(f)return;el.outerHTML=syncCardHTML();syQR()}
function loadQR(){return window.qrcode?Promise.resolve(window.qrcode):new Promise((res,rej)=>{const sc=document.createElement('script');sc.src='vendor/qrcode.js';sc.onload=()=>res(window.qrcode);sc.onerror=rej;document.head.appendChild(sc)})}
async function syQR(){const el=document.getElementById('syqr');if(!el)return;const q=await loadQR(),g=q(0,'M');g.addData(syLinkCode());g.make();el.innerHTML=g.createSvgTag({cellSize:4,margin:2,scalable:true})}
let syStream=null;
async function syScan(){const v=document.getElementById('syv');if(!v||!navigator.mediaDevices)return toast('This browser can’t use the camera. Paste the code instead.');
 try{const Z=await loadZX(),H=new Map();H.set(Z.DecodeHintType.POSSIBLE_FORMATS,[Z.BarcodeFormat.QR_CODE]);const R=new Z.MultiFormatReader();R.setHints(H);
  syStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false});v.srcObject=syStream;v.hidden=false;await v.play();const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
  const loop=()=>{if(!syStream)return;const w=v.videoWidth;if(w){const s=Math.min(1,900/w);cv.width=w*s;cv.height=v.videoHeight*s;cx.drawImage(v,0,0,cv.width,cv.height);
    try{const t=R.decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(cv)))).getText();if(/^LS[123]\./.test(t)){syStop();document.getElementById('sycode').value=t;vib(60);document.getElementById('sycgo').click();return}}catch(e){}}
   setTimeout(loop,220)};loop()}catch(e){syStop();toast('Couldn’t open the camera. Paste the code instead.')}}
function syStop(){if(syStream){syStream.getTracks().forEach(t=>t.stop());syStream=null}const v=document.getElementById('syv');if(v){v.srcObject=null;v.hidden=true}}

V0.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b||!/^sy/.test(b.dataset.act))return;const a=b.dataset.act;e.preventDefault();
 // Google's window must open right from the tap: these start before anything else is awaited
 if(a==='sygd'||a==='symove'){b.disabled=true;try{await(a==='sygd'?syGDStart():syMove())}catch(x){toast(/^gd/.test(x.message)?gdMsg(x.message):x.message||'Couldn’t connect')}finally{b.disabled=false;syPaint()}return}
 if(a==='synow'){const c=syCfg();if(c&&syGD(c)&&!(GDK.tok&&GDK.exp>Date.now())){try{await gdToken(true)}catch(x){toast(gdMsg(x.message));return}}SY.need=false;syncNow(true);return}
 if(a==='sysetup'){syOpen='setup';syPaint();return}if(a==='sycodeopen'){syOpen='code';syPaint();return}if(a==='syclose'){syStop();syOpen=null;syPaint();return}
 if(a==='sylink'){syOpen=syOpen==='link'?null:'link';if(syOpen&&syLS(syCfg()))syLinkPrep();else syPaint();return}
 if(a==='synewcode'){syLinkPrep();return}
 if(a==='syls'||a==='symovels'){b.disabled=true;try{await(a==='syls'?lssStart(devName()):syMoveLS());if(a==='syls'&&!SY.err)toast('Sync is on ✓ Now link your other device.')}catch(x){toast(/^ls/.test(x.message)?lssMsg(x.message):x.message||'Couldn’t connect')}finally{b.disabled=false;syPaint()}return}
 if(a==='sycopy'){try{await navigator.clipboard.writeText(syLinkCode());toast('Link code copied. Paste it on your other device, then clear your clipboard.')}catch(x){toast('Select the code and copy it')}return}
 if(a==='syoff'){if(!await ask('Turn off sync on this device? Your data here stays as it is.','Turn off'))return;const c=syCfg();
  if(syLS(c)){syOff(true);if(await ask('Also delete the locked copy from the sync service? Only do this if none of your other devices sync with it any more.','Delete it')){try{await lssDel(c);toast('The synced copy is deleted.')}catch(x){toast('Couldn’t delete it right now. Try again when you’re online.')}}return}
  const gd=syGD(c),tok=gd&&(gdNative()||GDK.tok&&GDK.exp>Date.now());syOff(true);
  if(gd&&tok&&await ask('Also delete the encrypted copy from your Google Drive? Only do this if none of your other devices sync with it any more.','Delete it')){try{await gdDelAll();toast('The synced copy is deleted from your Google Drive.')}catch(x){toast('Couldn’t delete it right now. You can also remove it in Google Drive › Settings › Manage apps.')}}gdForget();return}
 if(a==='syscan'){syScan();return}});
V0.addEventListener('submit',async e=>{const f=e.target;if(f.id!=='syform'&&f.id!=='sycform'&&f.id!=='sygform')return;e.preventDefault();const msg=document.getElementById('symsg'),btn=f.querySelector('.pri');btn.disabled=true;msg.textContent='Connecting…';
 const prev=f.id==='sycform'?localStorage.getItem(SYK):null;   // joining another sync while this one is on: put it back if the code fails
 try{if(prev)localStorage.removeItem('ls_sync_edit');if(f.id==='syform')await syConnect($('#syrepo').value,$('#sytok').value,$('#sypass').value,devName());else if(f.id==='sygform')await syConnectGD($('#sygpass').value,devName());else{syStop();const v=$('#sycode').value;if(/LS[123]\./.test(v))await syUseCode(v,devName());else{if(!lssReady())throw new Error('That isn’t a Littlespring link code');await lssUseShort(v,devName())}}syOpen=null;syPaint();toast('Sync is on ✓')}
 catch(x){if(prev&&!localStorage.getItem(SYK))localStorage.setItem(SYK,prev);msg.textContent=/^ls/.test(x.message)?lssMsg(x.message):x.message||'Couldn’t connect';btn.disabled=false}});
