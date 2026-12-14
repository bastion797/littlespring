/* Littlespring · What this version can't do (12.96). On the web, a PC, Mac, Linux, Chromebook or iPhone, Littlespring
   runs as a web app. Help opens with a short, honest list of what only the Android app can do, so nobody hunts for a
   feature that isn't there. */
function platName(){const u=navigator.userAgent||'',p=navigator.platform||'';
 if(typeof IOS!=='undefined'&&IOS)return/iPad/.test(u)||(p==='MacIntel'&&navigator.maxTouchPoints>1)?'iPad':'iPhone';
 if(/CrOS/.test(u))return'Chromebook';if(/Android/.test(u))return'Android browser';if(/Win/.test(p)||/Windows/.test(u))return'Windows PC';
 if(/Mac/.test(p))return'Mac';if(/Linux/.test(p)||/Linux/.test(u))return'Linux';return'web browser'}
const PLAT_MISS=[['Smart alarm and night mode','wakes you in light sleep, with snore clips, your own alarm sound, gentle build-up or vibrate only'],
 ['Counting steps and spotting walks and sleep','in the background, without opening the app'],
 ['Health Connect','brings in steps, weight, sleep and heart rate from your watch or other apps'],
 ['Home screen widgets and “Say it”','log water, food and walks without opening the app'],
 ['App lock','fingerprint, face or PIN when you open the app'],
 ['Encryption on the device','everything saved is locked with a key in the phone’s secure hardware'],
 ['Automatic encrypted backups to Google Drive','once a day, without you doing anything'],
 ['Reminders that keep coming','the phone schedules them even when the app is closed, kept off the lock screen'],
 ['Blocking screenshots of medical records','the records still lock and stay encrypted here']];
function platHTML(){if(typeof NATIVE!=='undefined'&&NATIVE)return'';const P=platName(),T=x=>typeof t==='function'?t(x):x,ios=/iP(hone|ad)/.test(P),andr=P==='Android browser';
 return`<details class="card wide" id="platcard"${helpQ?'':' open'}><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;justify-content:space-between"><b>${esc(T('On your {x}, a few things need the Android app').replace('{x}',T(P)))}</b><span class="mut">▾</span></summary>
 <p class="lab" style="margin:4px 0 8px">${T('Here Littlespring runs as a web app. Workouts, food, meal plans, sleep and mood logs, Dewey, Sprig’s garden and Sync all work the same. These only work in the Android app:')}</p>
 <ul style="margin:0 0 6px;padding-left:18px">${PLAT_MISS.map(([a,b])=>`<li style="margin:4px 0"><b>${esc(T(a))}</b> <span class="lab">· ${esc(T(b))}</span></li>`).join('')}</ul>
 <p class="lab" style="margin:6px 0 0">${ios?T('An iPhone app isn’t available yet.'):andr?T('On this phone you can install the Android app and keep your data with Sync or a backup.'):T('Use Sync to keep this and your phone together.')}</p>
 ${andr?'<a class="btn pri" href="https://github.com/bastion797/littlespring/releases/latest/download/Littlespring.apk" style="margin-top:8px;display:inline-flex">'+T('Get the Android app')+'</a>':''}</details>`}
{const _h=vHelp;vHelp=function(){const r=_h.apply(this,arguments);try{const h=document.querySelector('#view .helphead');if(h&&!document.getElementById('platcard'))h.insertAdjacentHTML('afterend',platHTML())}catch(e){}return r}}
