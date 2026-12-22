/* Littlespring · Google Drive for sync (14.12).
   Sync keeps one encrypted file in your Google Drive's hidden app folder (appDataFolder): only Littlespring can see it,
   and it holds only scrambled bytes (sync.js encrypts with your passphrase before anything leaves the device).
   Scope: drive.appdata only (Littlespring can't see any of your other Drive files).
   Web and PC: Google's sign-in window (Google Identity Services, token model). A token lasts about an hour; a new one needs a tap.
   Android app: the LSDrive plugin (Google Play services AuthorizationClient) gets tokens without asking again once you've said yes.
   The Google Cloud project's web client id goes in GDC.id; until it is filled in, sync offers GitHub only. */

const GDC={id:'',scope:'https://www.googleapis.com/auth/drive.appdata'};
const GDK={tok:null,exp:0,gis:null};
const GDAPI='https://www.googleapis.com/drive/v3',GDUP='https://www.googleapis.com/upload/drive/v3';
// Drive is offered once the client id is set, and in the Android app only when the build has the sign-in plugin
function gdReady(){return !!GDC.id&&(!(typeof NATIVE!=='undefined'&&NATIVE)||(typeof hasPl==='function'&&hasPl('LSDrive')))}
const gdNative=()=>typeof NATIVE!=='undefined'&&NATIVE;
function gdPrep(){if(gdNative()||!GDC.id)return Promise.resolve();if(GDK.gis)return GDK.gis;
 GDK.gis=new Promise((res,rej)=>{if(window.google&&google.accounts&&google.accounts.oauth2)return res();const s=document.createElement('script');s.src='https://accounts.google.com/gsi/client';s.async=true;s.onload=()=>res();s.onerror=()=>{GDK.gis=null;rej(new Error('gdnet'))};document.head.appendChild(s)});
 GDK.gis.catch(()=>{});return GDK.gis}
function gdTokSet(t,sec){GDK.tok=t;GDK.exp=Date.now()+Math.max(60,(+sec||3600)-120)*1e3}
function gdForget(){const t=GDK.tok;GDK.tok=null;GDK.exp=0;if(t&&gdNative())Capacitor.nativePromise('LSDrive','clear',{token:t}).catch(()=>{})}
// a token without asking (Android: silent once allowed; web: only while the last one is still fresh)
async function gdToken(interactive){if(GDK.tok&&GDK.exp>Date.now())return GDK.tok;
 if(gdNative()){try{const r=await Capacitor.nativePromise('LSDrive','token',{interactive:!!interactive});gdTokSet(r.token,3300);return GDK.tok}catch(e){throw new Error(e&&/^gd/.test(e.code||'')?e.code:'gdfail')}}
 if(!interactive)throw new Error('gdneed');return gdAuthClick()}
// web: call this straight from a tap, so the browser lets Google's window open
function gdAuthClick(){if(gdNative())return gdToken(true);
 const go=()=>new Promise((res,rej)=>{const c=(typeof syCfg==='function'&&syCfg())||{};
  const cl=google.accounts.oauth2.initTokenClient({client_id:GDC.id,scope:GDC.scope,prompt:'',login_hint:c.email||(SY.gdSetup&&SY.gdSetup.email)||undefined,
   callback:r=>{if(r&&r.access_token&&google.accounts.oauth2.hasGrantedAllScopes(r,GDC.scope)){gdTokSet(r.access_token,r.expires_in);res(r.access_token)}else rej(new Error(r&&r.access_token?'gdscope':r&&r.error==='access_denied'?'gdcancel':'gdfail'))},
   error_callback:e=>rej(new Error(e&&e.type==='popup_closed'?'gdcancel':e&&e.type==='popup_failed_to_open'?'gdpopup':'gdfail'))});
  cl.requestAccessToken()});
 if(window.google&&google.accounts&&google.accounts.oauth2)return go();
 return gdPrep().then(go)}
function gdMsg(code){return({gdneed:'Sync is paused. Tap “Sync now” to carry on.',gdcancel:'Google sign-in was closed before it finished.',gdpopup:'Your browser blocked Google’s sign-in window. Allow pop-ups for Littlespring, then tap again.',
 gdscope:'Littlespring needs the “its own app data” box ticked on Google’s screen to sync. Try again and leave it ticked.',gdsetup:'Google sign-in isn’t ready in this version of the app yet. Use GitHub sync for now.',
 gdnet:'Couldn’t reach Google. Check your connection and try again.',gd403:'Google Drive said no. Sign in again from Me › Settings.',gd507:'Your Google Drive is full. Free up some space, then sync again.',gdfull:'Your Google Drive is full. Free up some space, then sync again.'})[code]||'Couldn’t reach Google Drive right now. It will try again.'}

async function gdApi(url,opt={}){const t=await gdToken(false);let r;try{r=await fetch(url,{...opt,cache:'no-store',headers:{Authorization:'Bearer '+t,...(opt.headers||{})}})}catch(e){throw new Error('gdnet')}
 if(r.status===401){gdForget();throw new Error('gdneed')}
 if(r.status===403){let j={};try{j=await r.clone().json()}catch(e){}const why=JSON.stringify(j);if(/storageQuotaExceeded/.test(why))throw new Error('gdfull');if(/rateLimit|userRateLimit/i.test(why))throw new Error('gdbusy');throw new Error('gd403')}
 if(!r.ok)throw new Error('gd'+r.status);return r}
async function gdWho(){try{const j=await (await gdApi(GDAPI+'/about?fields=user(emailAddress,displayName)')).json();return(j.user&&j.user.emailAddress)||''}catch(e){if(e.message==='gdneed')throw e;return''}}
async function gdList(){const q=encodeURIComponent(`name='${SYF}' and trashed=false`);const j=await (await gdApi(`${GDAPI}/files?spaces=appDataFolder&q=${q}&orderBy=createdTime&pageSize=10&fields=files(id,version)`)).json();return j.files||[]}
const gdRead=async id=>(await gdApi(`${GDAPI}/files/${id}?alt=media`)).json();
// the synced file, like ghGet: {sha, id, doc}. Two devices setting up at the same moment can make two files: the extras come along to be merged.
async function gdGet(){const F=await gdList();if(!F.length)return null;const f=F[0],doc=await gdRead(f.id),extra=[];
 for(const g of F.slice(1)){try{extra.push({id:g.id,doc:await gdRead(g.id)})}catch(e){}}
 return{sha:f.version,id:f.id,doc,extra}}
async function gdPut(doc,ver,id){
 if(id){const m=await (await gdApi(`${GDAPI}/files/${id}?fields=version`)).json();if(ver&&String(m.version)!==String(ver))return{conflict:true};
  const r=await gdApi(`${GDUP}/files/${id}?uploadType=media&fields=version`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:J(doc)});return{sha:(await r.json()).version,id}}
 const bd='ls'+Math.random().toString(36).slice(2),body=`--${bd}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${J({name:SYF,parents:['appDataFolder'],mimeType:'application/json'})}\r\n--${bd}\r\nContent-Type: application/json\r\n\r\n${J(doc)}\r\n--${bd}--`;
 const r=await gdApi(`${GDUP}/files?uploadType=multipart&fields=id,version`,{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+bd},body});const j=await r.json();return{sha:j.version,id:j.id}}
const gdDel=id=>gdApi(`${GDAPI}/files/${id}`,{method:'DELETE'}).catch(()=>{});
async function gdDelAll(){for(const f of await gdList())await gdDel(f.id)}
