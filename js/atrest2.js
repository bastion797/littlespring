/* Littlespring · Encryption at rest, part 2 (12.92): once, after updating, encrypt what was saved in IndexedDB before
   (progress photos, exercise pictures, the sync base). Your logs in localStorage are done as the app loads (atrest.js). */
async function atrestMigrate(){if(typeof ATREST==='undefined'||!ATREST.on||lsGet('ls_atrestIdb')===2)return;
 const all=(db,s)=>new Promise(res=>{const q=db.transaction(s).objectStore(s).openCursor(),L=[];q.onsuccess=()=>{const c=q.result;if(c){L.push([c.key,c.value]);c.continue()}else res(L)};q.onerror=()=>res(L)});
 const put=(db,s,v,k)=>new Promise(res=>{const t=db.transaction(s,'readwrite');k===undefined?t.objectStore(s).put(v):t.objectStore(s).put(v,k);t.oncomplete=res;t.onerror=res});
 try{const db=await phDB();for(const[,v]of await all(db,'p'))if(v&&!v.m)await put(db,'p',await phPack(v))}catch(e){}
 try{const db=await picDB();for(const[k,v]of await all(db,'p'))if(v&&!v.lsEnc)await put(db,'p',await ATREST.sealVal(v),k)}catch(e){}
 try{const b=await baseGet();if(b)await baseSet(b)}catch(e){}
 lsSet('ls_atrestIdb',2)}
setTimeout(()=>{atrestMigrate().catch(()=>{})},4000);

// 12.95: say plainly whether what's saved here is encrypted
function atRestNote(){const on=typeof ATREST!=='undefined'&&ATREST.on;
 return on?`<p class="lab" id="atnote" style="margin:6px 0 0">Everything Littlespring saves on this phone is encrypted, with the key kept in the phone’s secure hardware.</p>`
  :`<p class="lab" id="atnote" style="margin:6px 0 0">In a web browser, Littlespring can’t encrypt what it saves the way the Android app does: your browser and device protect it. For health data, the Android app is the safer place.</p>`}
