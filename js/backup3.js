/* Littlespring · Locked backups and a monthly reminder (12.95).
   - Once you set a backup passphrase, every backup file (download, share, copy, automatic) is encrypted with it:
     AES-256-GCM, key from the passphrase (PBKDF2-SHA256, 600,000 rounds). Without a passphrase they stay readable
     files, and the Backup card says so.
   - Restoring an encrypted backup asks for its passphrase.
   - Home reminds you once a month to save a backup, unless Sync or automatic backups already keep a copy. */
async function bkLockedJSON(plain){const K=typeof bkKey==='function'?await bkKey():null;if(!K)return plain;
 const iv=crypto.getRandomValues(new Uint8Array(12)),ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},K.key,new TextEncoder().encode(plain));
 return JSON.stringify({littlespring:1,enc:'AES-GCM/PBKDF2-SHA256',it:K.it,salt:K.salt,iv:b64(iv),ct:b64(ct)})}
{const _j=bkJSON;bkJSON=async function(){return bkLockedJSON(await _j.apply(this,arguments))}}
const bkLocked=()=>!!lsGet('ls_bk_key');
// opening one: ask for its passphrase, then restore as usual
function bkAskPass(){return new Promise(res=>{let o=document.getElementById('bkpw');if(o)o.remove();o=document.createElement('div');o.id='bkpw';o.className='sheet-bg';o.setAttribute('role','dialog');o.setAttribute('aria-label','Backup passphrase');
 o.innerHTML=`<div class="card" style="position:fixed;left:12px;right:12px;top:18%;max-width:480px;margin:auto;z-index:60"><h3 style="margin-top:0">${t2b('This backup is locked')}</h3><p class="lab">${t2b('Type the passphrase you chose when you made it.')}</p>
  <input id="bkpwi" type="password" autocomplete="current-password" aria-label="${t2b('Backup passphrase')}" style="width:100%;margin:6px 0 10px"><div class="row" style="gap:6px;justify-content:flex-end"><button class="ghost" data-bkpw="no">${t2b('Cancel')}</button><button class="pri" data-bkpw="ok">${t2b('Open backup')}</button></div></div>`;
 document.body.appendChild(o);const i=o.querySelector('#bkpwi');setTimeout(()=>i.focus(),50);
 const done=v=>{o.remove();res(v)};o.addEventListener('click',e=>{const b=e.target.closest('[data-bkpw]');if(b)done(b.dataset.bkpw==='ok'?i.value:null)});i.addEventListener('keydown',e=>{if(e.key==='Enter')done(i.value);if(e.key==='Escape')done(null)})})}
const t2b=s=>typeof t==='function'?t(s):s;
{const _r=restore;restore=async function(obj){if(obj&&obj.ct&&obj.salt&&obj.iv){
  for(let tries=0;tries<3;tries++){const p=await bkAskPass();if(p==null)return;
   try{const k=await bkDerive(p,ub64(obj.salt),obj.it||310000),pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:ub64(obj.iv)},k,ub64(obj.ct));return _r.call(this,JSON.parse(new TextDecoder().decode(pt)))}
   catch(e){toast('That passphrase didn’t open it. Try again.')}}return}
  return _r.apply(this,arguments)}}
// every backup button goes through the locked path (the Home reminder's Share button too)
document.addEventListener('click',async ev=>{const b=ev.target.closest('[data-act=share],[data-act=copy]');if(!b||!document.getElementById('view').contains(b)||b.closest('#backup,#bkauto')&&b.dataset.act==='share')return;
 if(b.dataset.act==='share'){ev.stopImmediatePropagation();try{await bkShare()}catch(e){if(!(e&&(e.name==='AbortError'||/cancel/i.test(e.message||''))))toast(String(e&&e.message||e))}render();return}
 if(b.dataset.act==='copy'&&bkLocked()){ev.stopImmediatePropagation();const s=await bkJSON();try{await navigator.clipboard.writeText(s);markBackup();toast('Locked backup copied. Paste it somewhere safe.')}catch(e){const p=$('#paste');if(p)p.value=s;toast('Copy blocked: the backup is in the box below')}}},true);
// set a passphrase from the Backup card, on the phone or in a browser
function bkLockHTML(){if(bkLocked())return`<p class="lab" id="bklock" style="margin:8px 0 0">🔐 ${t2b('Your backups are locked with your passphrase. Keep it written down: without it they can’t be opened.')}</p>`;
 return`<div id="bklock" style="margin-top:10px;padding-top:10px;border-top:1px solid var(--line,rgba(0,0,0,.08))"><b>${t2b('Lock your backups')}</b><p class="lab" style="margin:2px 0 6px">${t2b('Right now a backup file can be read by anyone who gets it. Choose a passphrase and every backup is encrypted with it. Write it down: without it a backup can’t be opened.')}</p>
 <input id="bklp1" type="password" autocomplete="new-password" placeholder="${t2b('Choose a passphrase (8+ characters)')}" style="width:100%;margin-bottom:6px"><input id="bklp2" type="password" autocomplete="new-password" placeholder="${t2b('Type it again')}" style="width:100%;margin-bottom:8px"><button class="pri" data-act="bklockset">${t2b('Lock my backups')}</button></div>`}
V0.addEventListener('click',async ev=>{const b=ev.target.closest('[data-act=bklockset]');if(!b)return;const p=$('#bklp1').value,p2=$('#bklp2').value;
 if(p.length<8)return toast('Use at least 8 characters');if(p!==p2)return toast('The two passphrases don’t match');
 const salt=crypto.getRandomValues(new Uint8Array(16)),k=await bkDerive(p,salt,KDF_IT);lsSet('ls_bk_key',{salt:b64(salt),it:KDF_IT,k:b64(await crypto.subtle.exportKey('raw',k))});toast('Backups are locked now');render()});
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(tab==='me'){const c=document.getElementById('backup');if(c&&!document.getElementById('bklock')){const n=c.querySelector('#atnote')||c.querySelector('p');if(n)n.insertAdjacentHTML('afterend',bkLockHTML())}}}catch(e){}return r}}
// the monthly reminder (replaces the weekly one): skipped when Sync or automatic backups keep a copy
function bkCovered(){const S=st.settings,c=typeof syCfg==='function'?syCfg():null;return !!(c&&c.k&&(c.token||c.mode==='gd'||c.mode==='ls'))||(typeof autoBkOn==='function'&&autoBkOn())||(!!S.autoBk&&Date.now()-(+S.lastAutoBk||0)<9*864e5)}
function bkDue(){const lb=+st.settings.lastBackup;return !bkCovered()&&(sessions().length||st.weights.length||st.food.length)&&(!lb||Date.now()-lb>30*864e5)}
