/* Littlespring · its own sync service (15.37). server/sync is a tiny Cloudflare Worker that keeps one locked file per
   sync group. Turning sync on makes a random key on this device (AES-256) and a random group id; neither a name, an
   email nor a password is involved. The key never leaves your devices except inside a link code (a QR code, or a
   short code that the service holds, itself locked, for 10 minutes and hands out once). The service only checks an
   access key derived from the key, and only stores its hash.
   LSS.url is the service's address; until it is filled in, sync offers the older ways only. */

const LSS={url:'https://littlespring-sync.idea-tournaments.workers.dev',ttl:10*60e3};
const lssReady=()=>!!LSS.url;
const syLS=c=>!!(c&&c.mode==='ls');
const lssRand=n=>b64u(b64(crypto.getRandomValues(new Uint8Array(n))));
async function lssSha(s){return new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))}
// the access key the service checks: from the sync key, so every linked device has it without being told
async function lssAuth(k){return b64u(b64(await lssSha('littlespring-sync-access|'+k)))}
async function lssFetch(path,opt={}){let r;try{r=await fetch(LSS.url.replace(/\/$/,'')+path,{...opt,cache:'no-store'})}catch(e){throw new Error('lsnet')}return r}
async function lssReq(c,path,opt={}){return lssFetch(path,{...opt,headers:{Authorization:'Bearer '+c.auth,...(opt.headers||{})}})}
// like ghGet: {sha, doc}, or {sha, same:true} when nothing changed since this device last synced
async function lssGet(c,haveBase){const h=haveBase&&c.rv?{'If-None-Match':String(c.rv)}:{};const r=await lssReq(c,'/v/'+c.id,{headers:h});
 if(r.status===304)return{sha:c.rv,same:true};if(r.status===404)return null;if(r.status===403||r.status===401)throw new Error('ls403');if(!r.ok)throw new Error('ls'+r.status);
 const j=await r.json();return{sha:j.ver,doc:j.doc}}
async function lssPut(c,doc,ver){const r=await lssReq(c,'/v/'+c.id,{method:'PUT',headers:{'Content-Type':'application/json'},body:J({ver:+ver||0,doc})});
 if(r.status===409)return{conflict:true};if(r.status===403||r.status===401)throw new Error('ls403');if(r.status===413)throw new Error('ls413');if(!r.ok)throw new Error('ls'+r.status);return{sha:(await r.json()).ver}}
async function lssDel(c){const r=await lssReq(c,'/v/'+c.id,{method:'DELETE'});if(!r.ok)throw new Error('ls'+r.status)}
function lssMsg(m){return({lsnet:'Couldn’t reach the sync service. It will try again when you’re online.',ls403:'The sync service didn’t accept this device. Turn off sync here, then link it again from your other device.',
 ls413:'Your data is too big for sync right now. Your data here is fine.',lsbad:'That code didn’t work. Check it, or make a new one on your other device.',lsold:'That code has run out. Make a new one on your other device (codes last 10 minutes).'})[m]||'Couldn’t sync right now. It will try again.'}

/* turning it on, and following a group from a link */
async function lssStart(name){const k=b64(crypto.getRandomValues(new Uint8Array(32))),id=lssRand(18);lsSet(SYK,{mode:'ls',id,k,auth:await lssAuth(k),name});await baseSet(null);await syncNow(true);syPaint()}
async function lssJoin(o,name){lsSet(SYK,{mode:'ls',id:o.i,k:o.k,auth:await lssAuth(o.k),name});
 try{const rem=await lssGet(syCfg(),false);if(rem)await open_(rem.doc)}catch(e){localStorage.removeItem(SYK);throw new Error(e.name==='OperationError'?'That code doesn’t unlock this sync. Make a new code on your other device.':/^ls/.test(e.message)?lssMsg(e.message):'Couldn’t reach the sync service')}
 await baseSet(null);await syncNow(true);syPaint()}
const lssLong=c=>'LS3.'+b64u(btoa(J({m:'ls',i:c.id,k:c.k})));

/* short link codes: 12 letters and digits (60 bits). The service keys the parcel by a hash of the code and gets it
   already locked with another hash of it, so it can't open it; the parcel is gone after one pickup or 10 minutes. */
const LSS_AB='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const lssNorm=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
const lssShow=s=>s.replace(/(.{4})(?=.)/g,'$1-');
async function lssCodeKeys(code){const look=b64u(b64(await lssSha('littlespring-link-id|'+code))).slice(0,32),raw=await lssSha('littlespring-link-key|'+code);
 return{look,key:await crypto.subtle.importKey('raw',raw,'AES-GCM',false,['encrypt','decrypt'])}}
async function lssMakeCode(){const c=syCfg(),r=crypto.getRandomValues(new Uint8Array(12));const code=[...r].map(x=>LSS_AB[x&31]).join('');const{look,key}=await lssCodeKeys(code);
 const iv=crypto.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(lssLong(c))));
 const res=await lssFetch('/p/'+look,{method:'POST',headers:{'Content-Type':'text/plain'},body:b64(iv)+'.'+bytesB64(ct)});if(!res.ok)throw new Error('ls'+res.status);
 return{code,exp:Date.now()+LSS.ttl}}
async function lssUseShort(code,name){code=lssNorm(code);if(code.length!==12)throw new Error('lsbad');const{look,key}=await lssCodeKeys(code);
 const r=await lssFetch('/p/'+look);if(r.status===404)throw new Error('lsold');if(!r.ok)throw new Error('ls'+r.status);
 const [iv,ct]=(await r.text()).split('.');let txt;try{txt=new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(iv)},key,b64Bytes(ct)))}catch(e){throw new Error('lsbad')}
 return syUseCode(txt,name)}
