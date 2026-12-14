/* Backups that really save: photos included, a folder you can find on the phone, automatic backups that keep
   running while the app stays open, and a look at what's in a backup before it replaces your data. */
const blobToData=b=>new Promise((r,j)=>{const f=new FileReader();f.onload=()=>r(f.result);f.onerror=()=>j(f.error);f.readAsDataURL(b)});
const dataToBlob=u=>{const [h,d]=String(u).split(','),m=(h.match(/data:([^;]+)/)||[])[1]||'image/jpeg',s=atob(d),a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i);return new Blob([a],{type:m})};
const bkWithPhotos=()=>st.settings.bkPhotos!==false;
async function bkPhotos(){const out={progress:[],pics:{}};
 try{await phLoad()}catch(e){}for(const p of (PH.list||[])){try{if(p.b)out.progress.push({id:p.id,d:p.d,t:p.t,v:p.v,data:await blobToData(p.b)})}catch(e){}}
 try{await picLoadAll()}catch(e){}Object.entries(PIC.cache||{}).forEach(([k,v])=>{if(typeof v==='string'&&v.startsWith('data:'))out.pics[k]=v});return out}
async function bkJSON(){const o=JSON.parse(JSON.stringify(st));o._backup={app:'Littlespring',v:typeof APP_VER!=='undefined'?APP_VER:'',at:Date.now()};
 if(bkWithPhotos()){const P=await bkPhotos();if(P.progress.length||Object.keys(P.pics).length)o._photos=P}return JSON.stringify(o)}
async function bkPutPhotos(P){let n=0;if(!P)return 0;
 if(Array.isArray(P.progress)&&P.progress.length){try{const db=await phDB();for(const p of P.progress){try{const pk=await phPack({id:p.id,d:p.d,t:p.t,v:p.v,b:dataToBlob(p.data)});await new Promise((res,rej)=>{const tx=db.transaction('p','readwrite');tx.objectStore('p').put(pk);tx.oncomplete=res;tx.onerror=()=>rej(tx.error)});n++}catch(e){}}PH.loaded=false;PH.list=[]}catch(e){}}
 for(const [k,v] of Object.entries(P.pics||{})){try{await picSet(k,v);n++}catch(e){}}return n}
// what's in a backup, so an old one is easy to spot before it replaces newer data
function bkSummary(o){const latest=[];const scan=v=>{if(Array.isArray(v))v.forEach(x=>{if(x&&typeof x.d==='string'&&/^\d{4}-\d\d-\d\d/.test(x.d))latest.push(x.d.slice(0,10))});};
 ['food','weights','sleep','walks','sessions','log','journal','grat','moods','medit'].forEach(k=>scan(o[k]));Object.keys(o.logs||{}).forEach(k=>{if(/^\d{4}-\d\d-\d\d$/.test(k))latest.push(k)});
 const last=latest.sort().pop(),made=o._backup&&o._backup.at,n=(a,w)=>Array.isArray(a)&&a.length?`${a.length.toLocaleString()} ${w}${a.length===1?'':'s'}`:'';
 const ph=o._photos?(o._photos.progress||[]).length+Object.keys(o._photos.pics||{}).length:0,sess=o.logs&&typeof o.logs==='object'?Object.values(o.logs).flat():[];
 return [made?'Made '+new Date(made).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}):'',last?'Newest entry: '+fmtD(last):'',[n(sess,'workout'),n(o.food,'food entry').replace('entrys','entries'),n(o.weights,'weigh-in'),n(o.sleep,'night')].filter(Boolean).join(' · '),ph?ph+' photo'+(ph===1?'':'s'):'No photos'].filter(Boolean).join('\n')}
restore=async function(obj){if(!obj||typeof obj!=='object'||!obj.plan){toast('That doesn’t look like a backup');return}
 const cur=bkSummary(st).split('\n').filter(l=>/^Newest/.test(l))[0];
 if(!await ask('Replace everything here with this backup?\n\n'+bkSummary(obj)+(cur?'\n\nOn this phone now: '+cur.replace('Newest entry: ',''):''),'Restore'))return;
 const ph=obj._photos;delete obj._photos;delete obj._backup;const U=snap();st=normalize(obj);loadMyFoods();save();
 const n=ph?await bkPutPhotos(ph):0;try{if(typeof rewardsRebuild==='function')rewardsRebuild(true)}catch(e){}render();U('Backup restored'+(n?` with ${n} photo${n===1?'':'s'}`:''))};

/* saving a file */
const bkName=()=>'littlespring-backup-'+today()+'.json';
async function bkPhoneWrite(data){ // Android app: Documents › Littlespring (easy to find in the Files app); falls back to the app's own folder
 const name=bkName();for(const [dir,where] of [['DOCUMENTS','Documents › Littlespring'],['EXTERNAL','Android › data › Littlespring']]){
  try{await nat('Filesystem','writeFile',{path:'Littlespring/'+name,data,directory:dir,encoding:'utf8',recursive:true});st.settings.bkWhere=where;st.settings.bkDir=dir;bkPrune(dir);return where}catch(e){if(typeof dbgAdd==='function')dbgAdd('warn','Backup to '+dir+' failed: '+(e&&e.message||e))}}
 throw new Error('Couldn’t save the backup file on this phone')}
async function bkPrune(dir){try{const r=await nat('Filesystem','readdir',{path:'Littlespring',directory:dir});const F=((r&&r.files)||[]).map(f=>typeof f==='string'?f:f.name).filter(n=>/^littlespring-backup-.*\.json$/.test(n)).sort();
 for(const n of F.slice(0,Math.max(0,F.length-8)))await nat('Filesystem','deleteFile',{path:'Littlespring/'+n,directory:dir}).catch(()=>{})}catch(e){}}
function bkBrowserDownload(data){const u=URL.createObjectURL(new Blob([data],{type:'application/json'})),l=document.createElement('a');l.href=u;l.download=bkName();document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}
async function bkSave(){const data=await bkJSON();if(typeof NATIVE!=='undefined'&&NATIVE){const w=await bkPhoneWrite(data);markBackup();return w}bkBrowserDownload(data);markBackup();return 'Downloads'}
async function bkShare(){const data=await bkJSON(),name=bkName();
 if(typeof NATIVE!=='undefined'&&NATIVE){const w=await nat('Filesystem','writeFile',{path:name,data,directory:'CACHE',encoding:'utf8'});await nat('Share','share',{title:name,url:w.uri,dialogTitle:'Save your backup (Google Drive works well)'});markBackup();return}
 const f=new File([data],name,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Littlespring backup'});markBackup();return}
 bkBrowserDownload(data);markBackup();toast('Backup saved to Downloads')}

/* automatic backups: once a day on the phone (keeps the last 8), once a week in a browser.
   Checked when the app opens, when you come back to it, and after you change something. */
let bkBusy=false;
async function bk2Auto(){const S=st.settings;if(bkBusy)return;
 try{if(typeof bkAuto==='function')bkAuto()}catch(e){} // the encrypted Google Drive backup, if it's set up
 if(!S.autoBk)return;const nat0=typeof NATIVE!=='undefined'&&NATIVE,gap=nat0?20*36e5:7*864e5;if(Date.now()-(+S.lastAutoBk||0)<gap)return;
 if(!(sessions().length||st.weights.length||st.food.length))return;bkBusy=true;
 try{const w=await bkSave();S.lastAutoBk=Date.now();save();if(!nat0)toast('Weekly backup saved to your Downloads');if(typeof dbgAdd==='function')dbgAdd('info','Auto backup saved to '+w)}
 catch(e){S.bkErr=String(e&&e.message||e);save();if(typeof dbgAdd==='function')dbgAdd('error','Auto backup failed: '+S.bkErr)}finally{bkBusy=false}}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')setTimeout(bk2Auto,2500)});
{let t=0;const s0=save;save=function(){const r=s0.apply(this,arguments);clearTimeout(t);t=setTimeout(bk2Auto,30000);return r}}

/* the Backup card: buttons go through the new saving, and it says where files go */
V0.addEventListener('click',async ev=>{const b=ev.target.closest('[data-act=download],[data-act=share],[data-act=bkopen]');if(!b||!b.closest('#backup,#bkauto'))return;ev.stopImmediatePropagation();
 const a=b.dataset.act;b.disabled=true;
 try{if(a==='download'){const w=await bkSave();toast('Backup saved to '+w)}else if(a==='share')await bkShare()}
 catch(e){if(!(e&&(e.name==='AbortError'||/cancel/i.test(e.message||''))))toast(String(e&&e.message||e))}finally{b.disabled=false;render()}},true);
function bkCardHTML(){const S=st.settings,nat0=typeof NATIVE!=='undefined'&&NATIVE,last=+S.lastBackup,old=!last||Date.now()-last>8*864e5;
 const ios=typeof IOS!=='undefined'&&IOS;
 return`<div class="card" id="bkauto"${ios?' style="opacity:.9"':''}><label class="row" style="gap:8px${ios?';opacity:.55':''}"><input type="checkbox" id="autobk" ${S.autoBk&&!ios?'checked':''} ${ios?'disabled':''} style="width:22px;min-height:22px"> <b>Back up automatically</b></label>
 <p class="lab" style="margin:6px 0 0">${nat0?`Saves a backup file once a day to <b>${esc(S.bkWhere||'Documents › Littlespring')}</b> on this phone and keeps the last 8. Open it from the <b>Files</b> app. For a copy off your phone, use Share backup or the encrypted Google Drive backup below.`:'Saves a backup file to your Downloads once a week when you open Littlespring.'}</p>
 ${S.autoBk&&S.lastAutoBk?`<p class="lab" style="margin:4px 0 0">✓ Last automatic backup: ${fmtD(iso(new Date(+S.lastAutoBk)))}</p>`:''}${S.autoBk&&S.bkErr?`<p class="lab" style="margin:4px 0 0;color:var(--warn)">The last automatic backup didn’t save: ${esc(S.bkErr)}</p>`:''}
 <label class="row" style="gap:8px;margin-top:8px"><input type="checkbox" id="bkphotos" ${bkWithPhotos()?'checked':''} style="width:22px;min-height:22px"> Include photos (progress photos and exercise pictures)</label>
 ${ios&&typeof iosNote==='function'?iosNote('Not available on {d}. Use <b>Share backup</b> above and save the file to Files or iCloud Drive.'):''}${old?`<p class="lab" style="margin:6px 0 0;color:var(--warn)">⚠️ ${last?'Your last backup was '+fmtD(iso(new Date(last))):'You haven’t backed up yet'}. Tap Save to phone now.</p>`:''}</div>`}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{const c=document.querySelector('#autobk');if(c&&!c.closest('#bkauto')){c.closest('.card').outerHTML=bkCardHTML()}
 const d=document.querySelector('#backup [data-act=download]');if(d)d.textContent=typeof NATIVE!=='undefined'&&NATIVE?'Save to phone':'Download';
 const p=document.querySelector('#backup p.mut');if(p&&!p.dataset.bk){p.dataset.bk=1;p.textContent='Your data is saved on this device only. Uninstalling the app or clearing the browser’s data erases it, so keep backups. Backups include your photos, and also move your data to another phone.'}}catch(e){}return r}}
document.addEventListener('change',e=>{if(e.target.id==='bkphotos'){st.settings.bkPhotos=e.target.checked;save()}if(e.target.id==='autobk'){st.settings.bkErr='';setTimeout(bk2Auto,500)}});
