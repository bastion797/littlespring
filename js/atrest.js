/* Littlespring · Encryption at rest (12.92). In the Android app, everything the app saves on the phone is encrypted
   with AES-256-GCM before it's written: your logs and settings (localStorage), progress photos and the sync keys
   (IndexedDB). The 256-bit data key is made once and locked by a key inside Android's Keystore (secure hardware
   where the phone has it), so the saved files are unreadable outside Littlespring, even with the phone's storage
   copied off. Medical records keep their own passcode encryption on top of this.
   - Reading is synchronous (the app needs its data while it loads), so it uses @noble/ciphers (audited, MIT).
   - Big writes (your main data) are encrypted with the phone's WebCrypto off the main thread and written a moment
     later; anything still waiting is written right away when the app goes to the background.
   - In a web browser there's no Keystore, so data is saved as before (protected by the browser and the device).
   This file loads before everything else. */
const ATREST=(()=>{
 const P='ls1:',S=Storage.prototype,g0=S.getItem,s0=S.setItem,R={on:false,err:null,raw:null,ck:null};
 const b64=u=>{let s='';for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000));return btoa(s)};
 const ub64=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u};
 const TE=new TextEncoder(),TD=new TextDecoder();
 try{if(window.LsKeyNative&&typeof LsKeyNative.dataKey==='function'){const k=LsKeyNative.dataKey();if(k&&k!=='ERR'){R.raw=ub64(k);R.on=true}else R.err='key'}}catch(e){R.err='key'}
 if(R.on&&!(window.nobleGcm&&nobleGcm.gcm)){R.on=false;R.err='lib'}
 const iv=()=>crypto.getRandomValues(new Uint8Array(12));
 function encSync(s){const n=iv(),ct=nobleGcm.gcm(R.raw,n).encrypt(TE.encode(s)),o=new Uint8Array(12+ct.length);o.set(n);o.set(ct,12);return P+b64(o)}
 function dec(v){const b=ub64(v.slice(P.length));return TD.decode(nobleGcm.gcm(R.raw,b.subarray(0,12)).decrypt(b.subarray(12)))}
 async function ckey(){return R.ck||(R.ck=await crypto.subtle.importKey('raw',R.raw,'AES-GCM',false,['encrypt','decrypt']))}
 async function encAsync(s){const n=iv(),ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv:n},await ckey(),TE.encode(s))),o=new Uint8Array(12+ct.length);o.set(n);o.set(ct,12);return P+b64(o)}
 R.bad=false;R.locked=false;
 // saved data is encrypted but can't be unlocked here: never write over it (that would lose it for good)
 if(!R.on){try{for(let i=0;i<localStorage.length;i++){const v=g0.call(localStorage,localStorage.key(i));if(v&&v.startsWith(P)){R.locked=true;break}}}catch(e){}}
 if(R.locked){S.setItem=function(k,v){if(this===window.localStorage)return;return s0.call(this,k,v)};S.getItem=function(k){const v=g0.call(this,k);return v&&v.startsWith(P)?null:v}}
 if(R.on){
  const isLS=o=>{try{return o===window.localStorage}catch(e){return false}};
  // big values are written a moment later, encrypted off the main thread; the newest value always wins
  const pend=new Map();let seq=0;
  const writeLater=(k,v)=>{const my=++seq;pend.set(k,{v,my});encAsync(v).then(c=>{const p=pend.get(k);if(p&&p.my===my){s0.call(localStorage,k,c);pend.delete(k)}}).catch(()=>{const p=pend.get(k);if(p&&p.my===my){s0.call(localStorage,k,encSync(v));pend.delete(k)}})};
  R.flush=()=>{for(const[k,p]of pend){try{s0.call(localStorage,k,encSync(p.v))}catch(e){}}pend.clear()};
  S.getItem=function(k){if(!isLS(this))return g0.call(this,k);const p=pend.get(String(k));if(p)return p.v;const v=g0.call(this,k);if(v==null||!v.startsWith(P))return v;try{return dec(v)}catch(e){R.bad=true;R.locked=true;return null}};
  S.setItem=function(k,v){if(!isLS(this))return s0.call(this,k,v);if(R.locked)return;v=String(v);k=String(k);if(v.length>60000){writeLater(k,v);return}pend.delete(k);return s0.call(this,k,encSync(v))};
  const r0=S.removeItem;S.removeItem=function(k){if(isLS(this))pend.delete(String(k));return r0.call(this,k)};
  addEventListener('pagehide',R.flush);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')R.flush()});
  // first run with encryption: encrypt what was saved before
  try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i),v=g0.call(localStorage,k);if(v!=null&&!v.startsWith(P))s0.call(localStorage,k,encSync(v))}}catch(e){}
 }
 // blobs and values for IndexedDB (photos, sync keys): encrypt before saving, decrypt after reading
 R.sealBlob=async b=>{if(!R.on||!(b instanceof Blob))return b;const n=iv(),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv:n},await ckey(),await b.arrayBuffer());return{lsEnc:1,iv:n,ct,type:b.type}};
 R.openBlob=async x=>{if(!x||!x.lsEnc)return x;const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:x.iv},await ckey(),x.ct);return new Blob([pt],{type:x.type||''})};
 R.sealVal=async v=>{if(!R.on)return v;const n=iv(),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv:n},await ckey(),TE.encode(JSON.stringify(v)));return{lsEnc:2,iv:n,ct}};
 R.openVal=async x=>{if(!x||x.lsEnc!==2)return x;return JSON.parse(TD.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:x.iv},await ckey(),x.ct)))};
 // a clear message instead of an empty app
 R.lockedHTML=()=>`<div id="atlock" role="alertdialog" aria-labelledby="atlockh" style="position:fixed;inset:0;z-index:9999;background:var(--bg,#fff8f1);display:flex;align-items:center;justify-content:center;padding:24px"><div style="max-width:420px"><h2 id="atlockh">Your data can’t be unlocked on this phone</h2>
  <p>Littlespring keeps everything encrypted with a key stored in this phone’s secure hardware, and the phone couldn’t open that key. Nothing has been changed or deleted.</p>
  <p>Try closing the app fully and opening it again. If it keeps happening, you can start fresh and then restore a backup or turn on Sync to bring your data back.</p>
  <button class="pri wide" data-atl="retry" style="margin-top:8px">Try again</button><button class="ghost wide" data-atl="fresh" style="margin-top:8px">Start fresh on this phone</button></div></div>`;
 addEventListener('DOMContentLoaded',()=>{if(!R.locked)return;document.body.insertAdjacentHTML('beforeend',R.lockedHTML());document.addEventListener('click',e=>{const b=e.target.closest('[data-atl]');if(!b)return;
  if(b.dataset.atl==='retry'){location.reload();return}
  if(b.dataset.atl==='fresh'&&confirm('Start fresh? The data saved on this phone can’t be opened anymore, so it will be removed. Backups and Sync aren’t affected.')){try{if(window.LsKeyNative&&LsKeyNative.resetKey)LsKeyNative.resetKey()}catch(x){}for(const k of Object.keys(localStorage))localStorage.removeItem(k);location.reload()}})});
 return R})();
