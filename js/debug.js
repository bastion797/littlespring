/* Littlespring · Debug mode (web, Android app and iPhone: they all run this same code).
   Turn on: tap the version number in Me → About 7 times, or open the app with #debug at the end of the link.
   It keeps a log on this phone only (errors, warnings, console messages, failed downloads, page changes),
   shows phone and app details, and has tools for testing. Nothing is sent anywhere. Loads right after boot.js
   so it catches errors during startup; everything that needs the rest of the app runs later. */
const DBG={on:false,log:[],t0:Date.now(),open:false,tab:'info',filter:'all',seen:0};
try{DBG.on=localStorage.getItem('ls_debug')==='1'||/[#&?]debug\b/.test(location.hash+location.search);if(DBG.on)localStorage.setItem('ls_debug','1')}catch(e){}
// the log: always catches errors (so turning debug on later still shows what went wrong); the rest only while on
function dbgAdd(lv,msg){const s=typeof msg==='string'?msg:(()=>{try{return msg instanceof Error?msg.message+(msg.stack?'\n'+msg.stack.split('\n').slice(1,4).join('\n'):''):JSON.stringify(msg)}catch(e){return String(msg)}})();
 DBG.log.push({t:Date.now(),lv,m:String(s).slice(0,1500)});if(DBG.log.length>400)DBG.log.splice(0,DBG.log.length-400);
 if(lv==='error'){try{const L=JSON.parse(localStorage.getItem('ls_dbglog')||'[]');L.push({t:Date.now(),lv,m:String(s).slice(0,400)});localStorage.setItem('ls_dbglog',JSON.stringify(L.slice(-40)))}catch(e){}}
 if(DBG.on){clearTimeout(DBG.bt);DBG.bt=setTimeout(dbgBadge,150);if(DBG.open&&DBG.tab==='log'){clearTimeout(DBG.lt);DBG.lt=setTimeout(dbgDraw,300)}}}
addEventListener('error',e=>{if(e.target&&e.target!==window&&(e.target.src||e.target.href)){if(DBG.on)dbgAdd('warn','Couldn’t load '+String(e.target.src||e.target.href).split('/').slice(-2).join('/'));return}
 dbgAdd('error',(e.message||'error')+(e.filename?' @ '+e.filename.split('/').pop()+':'+e.lineno+':'+e.colno:'')+(e.error&&e.error.stack?'\n'+e.error.stack.split('\n').slice(1,4).join('\n'):''))},true);
addEventListener('unhandledrejection',e=>dbgAdd('error','Promise: '+(e.reason&&(e.reason.stack||e.reason.message)||e.reason)));
['log','info','warn','error'].forEach(lv=>{const o=console[lv];console[lv]=function(...a){try{if(DBG.on||lv==='error')dbgAdd(lv==='log'?'info':lv,a.map(x=>typeof x==='string'?x:(()=>{try{return x instanceof Error?x.message:JSON.stringify(x)}catch(e){return String(x)}})()).join(' '))}catch(e){}return o.apply(console,a)}});
{const f=window.fetch;if(f)window.fetch=function(u,o){const t=Date.now(),url=String(u&&u.url||u);return f.apply(this,arguments).then(r=>{if(DBG.on&&!r.ok&&r.status!==304)dbgAdd('warn',`Download ${r.status}: ${url.split('?')[0].slice(-90)} (${Date.now()-t} ms)`);return r},e=>{if(DBG.on)dbgAdd('warn',`Download failed: ${url.split('?')[0].slice(-90)} (${e&&e.message||e})`);throw e})}}
addEventListener('hashchange',()=>{if(DBG.on)dbgAdd('nav','Page '+(location.hash||'#home'))});
addEventListener('online',()=>DBG.on&&dbgAdd('nav','Back online'));addEventListener('offline',()=>DBG.on&&dbgAdd('warn','Went offline'));
document.addEventListener('visibilitychange',()=>DBG.on&&dbgAdd('nav','App '+(document.hidden?'in the background':'back on screen')));
if(DBG.on)dbgAdd('info','Started · '+navigator.userAgent);

/* details about the phone and the app (no health data) */
const dbgPlat=()=>{const n=typeof NATIVE!=='undefined'&&NATIVE,io=typeof IOS!=='undefined'&&IOS,fake=(()=>{try{return localStorage.getItem('ls_fakeios')}catch(e){return''}})();
 return fake&&io?'Pretend iPhone for testing ('+(fake==='home'?'Home Screen':'Safari')+')'+(n?' inside the Android app':''):n?'Android app':io?(fake?'iPhone (pretend, for testing: '+(fake==='home'?'Home Screen':'Safari')+')':(typeof IOS_HOME!=='undefined'&&IOS_HOME?'iPhone Home Screen app':'iPhone Safari')):/Android/.test(navigator.userAgent)?(matchMedia('(display-mode: standalone)').matches?'Android, installed web app':'Android browser'):'Computer browser'};
const dbgUp=()=>{const s=Math.round((Date.now()-DBG.t0)/1000);return s<60?s+' s':s<3600?Math.floor(s/60)+' min':Math.floor(s/3600)+' h '+Math.floor(s%3600/60)+' min'};
async function dbgInfo(){const I=[],add=(k,v)=>I.push([k,v==null||v===''?'—':String(v)]),ua=navigator.userAgent;
 add('App version',typeof APP_VER!=='undefined'?APP_VER+' · '+(typeof APP_NOTE!=='undefined'?APP_NOTE:''):'?');
 add('Running as',dbgPlat());
 if(typeof NATIVE!=='undefined'&&NATIVE&&typeof NS!=='undefined'){try{NS.info=NS.info||await Capacitor.nativePromise('App','getInfo',{})}catch(e){}add('Android app build',NS.info?(NS.info.version||'')+' (build '+(NS.info.build||'?')+')':'?');add('Native step counter',NS.steps?(NS.steps.err?'error: '+NS.steps.err:NS.steps.permitted?'allowed':'not allowed'):'not checked yet')}
 add('Phone',((ua.match(/;\s*([^;)]+)\s+Build\//)||[,''])[1]||'')+' '+((ua.match(/Android [\d.]+|OS [\d_]+ like Mac/)||[''])[0]).replace(/_/g,'.'));
 add('Browser engine',(ua.match(/(Chrome|CriOS|Version|Firefox)\/[\d.]+/)||[''])[0]);
 add('Screen',`${screen.width}×${screen.height} · window ${innerWidth}×${innerHeight} · zoom ${devicePixelRatio}`);
 add('Language',(navigator.language||'')+' · app '+(typeof appLang==='function'?appLang():'en'));
 add('Time zone',Intl.DateTimeFormat().resolvedOptions().timeZone);
 add('Online',navigator.onLine?'yes':'no');
 add('Open for',dbgUp());
 try{const k=await caches.keys();add('Offline copy',k.join(', ')||'none')}catch(e){add('Offline copy','not available')}
 add('Update helper',!('serviceWorker'in navigator)?'not supported':navigator.serviceWorker.controller?'running':'not running yet');
 try{const e=await navigator.storage.estimate();add('Storage used',(e.usage/1048576).toFixed(1)+' MB of '+(e.quota/1048576).toFixed(0)+' MB')}catch(e){}
 try{let n=0;for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);n+=(localStorage.getItem(k)||'').length+k.length}add('Your saved data',(n*2/1024).toFixed(0)+' KB')}catch(e){}
 try{if(navigator.storage&&navigator.storage.persisted)add('Data protected from clean-up',(await navigator.storage.persisted())?'yes':'no')}catch(e){}
 if(typeof st!=='undefined'&&st){try{add('Data counts',`${(st.sessions||[]).length} workouts · ${Object.keys(st.foodLog||st.food||{}).length} food days · ${(st.journal||[]).length} notes`)}catch(e){}}
 add('Sound',typeof MD!=='undefined'&&MD.ctx?MD.ctx.state+' · '+MD.ctx.sampleRate+' Hz':'not started yet');
 add('Sounds playing',[typeof SX!=='undefined'&&SX.run?'sleep sounds':'',typeof MD!=='undefined'&&(MD.run||MD.prev)?'meditation':''].filter(Boolean).join(', ')||'none');
 add('Notifications',typeof Notification!=='undefined'?Notification.permission:'not supported');
 add('Vibration','vibrate'in navigator?'yes':'no');
 add('Keep screen on','wakeLock'in navigator?'yes':'no');
 add('Voice typing',(window.SpeechRecognition||window.webkitSpeechRecognition)?'yes':'no');
 if(typeof WV_API!=='undefined'&&!(typeof NATIVE!=='undefined'&&NATIVE))add('Private voice (browser)',await wvCheck()+(WV.log?' · '+WV.log.join(' '):''));
 add('Lock-screen controls','mediaSession'in navigator?'yes':'no');
 add('Page',(location.hash||'#home')+(typeof tab!=='undefined'?' · tab '+tab:''));
 if(performance.memory)add('Memory',(performance.memory.usedJSHeapSize/1048576).toFixed(0)+' MB');
 const nav=performance.getEntriesByType&&performance.getEntriesByType('navigation')[0];if(nav)add('Start-up time',Math.round(nav.domContentLoadedEventEnd)+' ms');
 return I}
const dbgSaved=()=>{try{return JSON.parse(localStorage.getItem('ls_dbglog')||'[]')}catch(e){return[]}};
const dbgT=t=>{const d=new Date(t);return d.toTimeString().slice(0,8)};
async function dbgReport(){const I=await dbgInfo();return['Littlespring debug report · '+new Date().toLocaleString(),'',...I.map(([k,v])=>k+': '+v),'','Errors kept from earlier:',...(dbgSaved().map(x=>new Date(x.t).toLocaleString()+' '+x.m)),'','Log since the app opened:',...DBG.log.map(x=>dbgT(x.t)+' ['+x.lv+'] '+x.m)].join('\n')}

/* the floating bug button and the debug panel */
function dbgBadge(){if(!DBG.on||!document.body)return;let b=document.getElementById('dbgbtn');if(!b){b=document.createElement('button');b.id='dbgbtn';b.type='button';b.setAttribute('aria-label','Open debug panel');b.onclick=()=>dbgOpen();document.body.appendChild(b)}
 const n=DBG.log.filter(x=>x.lv==='error').length-DBG.seen;b.innerHTML='🐞'+(n>0?`<span class="dbgn">${n}</span>`:'');b.classList.toggle('bad',n>0)}
function dbgOpen(t){if(t)DBG.tab=t;DBG.open=true;let o=document.getElementById('dbgsheet');if(!o){o=document.createElement('div');o.id='dbgsheet';o.setAttribute('data-notr','');document.body.appendChild(o)}o.hidden=false;dbgDraw()}
function dbgClose(){DBG.open=false;const o=document.getElementById('dbgsheet');if(o)o.hidden=true}
async function dbgDraw(){const o=document.getElementById('dbgsheet');if(!o||o.hidden)return;const T=DBG.tab,E=x=>String(x).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 let body='';
 if(T==='info'){const I=await dbgInfo();body=`<table class="dbgt">${I.map(([k,v])=>`<tr><th>${E(k)}</th><td>${E(v)}</td></tr>`).join('')}</table>`}
 if(T==='log'){if(DBG.filter==='errors')DBG.seen=DBG.log.filter(x=>x.lv==='error').length;const F={all:()=>1,errors:x=>x.lv==='error',warn:x=>x.lv==='error'||x.lv==='warn',nav:x=>x.lv==='nav'}[DBG.filter],L=DBG.log.filter(F).slice().reverse(),S=dbgSaved();
  body=`<div class="row dbgf">${[['all','All'],['errors','Errors'],['warn','Problems'],['nav','Pages']].map(([k,l])=>`<button class="chip" data-dbf="${k}" aria-pressed="${DBG.filter===k}">${l}</button>`).join('')}<button class="ghost" data-dbg="clear">Clear</button></div>
  <div class="dbglog">${L.length?L.map(x=>`<div class="dbgl ${x.lv}"><span>${dbgT(x.t)}</span><pre>${E(x.m)}</pre></div>`).join(''):'<p class="lab">Nothing here yet.</p>'}
  ${S.length&&DBG.filter!=='nav'?`<div class="lab" style="margin:10px 0 4px">Errors kept from earlier times the app was open</div>${S.slice().reverse().map(x=>`<div class="dbgl error old"><span>${new Date(x.t).toLocaleDateString(undefined,{month:'short',day:'numeric'})} ${dbgT(x.t).slice(0,5)}</span><pre>${E(x.m)}</pre></div>`).join('')}`:''}</div>`;DBG.seen=DBG.log.filter(x=>x.lv==='error').length;dbgBadge()}
 if(T==='tools'){const fake=(()=>{try{return localStorage.getItem('ls_fakeios')||''}catch(e){return''}})(),out=document.body.classList.contains('dbg-outline');
  const B=(k,l,d)=>`<button class="dbgtool" data-dbg="${k}"><b>${l}</b>${d?`<span class="lab">${d}</span>`:''}</button>`;
  body=`<div class="lab dbgh">Share what’s wrong</div>${B('copy','📋 Copy debug report','Phone and app details plus the log. No health data.')}${B('share','📤 Share or save the report','As a text file')}
  <div class="lab dbgh">Fix things</div>${B('reload','🔄 Reload the app')}${B('fresh','🧹 Get the newest version','Clears the offline copy and downloads it again. Your data stays.')}
  <div class="lab dbgh">Test the phone</div>${B('beep','🔊 Play a test tone')}${B('vib','📳 Vibrate')}${B('notif','🔔 Send a test notification')}${B('err','💥 Make a test error','Checks that errors show up in the log')}
  <div class="lab dbgh">Test the look</div>${B('outline',(out?'✅':'⬜')+' Show the outline of everything on screen')}
  <div class="row dbgios"><span><b>📱 Pretend to be an iPhone</b><span class="lab">See the iPhone version on this phone. Reloads the app.</span></span><select id="dbgios" aria-label="Pretend to be an iPhone"><option value="" ${!fake?'selected':''}>Off</option><option value="safari" ${fake==='safari'?'selected':''}>iPhone Safari</option><option value="home" ${fake==='home'?'selected':''}>iPhone Home Screen app</option></select></div>
  <div class="lab dbgh">Debug mode</div>${B('off','🚪 Turn off debug mode','The bug button goes away. Tap the version number 7 times to turn it on again.')}`}
 o.innerHTML=`<div class="box" role="dialog" aria-label="Debug panel"><div class="ex-top"><b style="font-size:18px">🐞 Debug</b><button type="button" class="ghost" data-dbg="x" aria-label="Close">✕</button></div>
  <div class="row dbgtabs" role="tablist">${[['info','Phone and app'],['log','Log'],['tools','Tools']].map(([k,l])=>`<button class="chip" role="tab" data-dbt="${k}" aria-selected="${T===k}" aria-pressed="${T===k}">${l}${k==='log'&&DBG.log.some(x=>x.lv==='error')?' ⚠️':''}</button>`).join('')}</div>
  <div class="dbgbody">${body}</div></div>`}
const dbgMsg=m=>typeof toast==='function'?toast(m):alert(m);
async function dbgTool(k){
 if(k==='x')return dbgClose();
 if(k==='clear'){DBG.log=[];DBG.seen=0;try{localStorage.removeItem('ls_dbglog')}catch(e){}dbgBadge();return dbgDraw()}
 if(k==='copy'){const r=await dbgReport();try{await navigator.clipboard.writeText(r);dbgMsg('Debug report copied')}catch(e){const t=document.createElement('textarea');t.value=r;document.body.appendChild(t);t.select();try{document.execCommand('copy');dbgMsg('Debug report copied')}catch(x){dbgMsg('Couldn’t copy')}t.remove()}return}
 if(k==='share'){const r=await dbgReport(),name='littlespring-debug-'+new Date().toISOString().slice(0,16).replace(/[T:]/g,'-')+'.txt';
  try{const f=new File([r],name,{type:'text/plain'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Littlespring debug report'});return}}catch(e){if(e&&e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([r],{type:'text/plain'}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000);return}
 if(k==='reload')return location.reload();
 if(k==='fresh'){dbgMsg('Getting the newest version…');try{const k2=await caches.keys();await Promise.all(k2.map(x=>caches.delete(x)))}catch(e){}try{const R=await navigator.serviceWorker.getRegistrations();await Promise.all(R.map(r=>r.unregister()))}catch(e){}setTimeout(()=>location.reload(),400);return}
 if(k==='beep'){try{const c=typeof mctx==='function'?mctx():new(window.AudioContext||window.webkitAudioContext)();await c.resume();const o=c.createOscillator(),g=c.createGain(),t=c.currentTime;o.frequency.value=660;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.25,t+.05);g.gain.linearRampToValueAtTime(0,t+.8);o.connect(g);g.connect(c.destination);o.start(t);o.stop(t+.85);dbgAdd('info','Test tone · sound is '+c.state)}catch(e){dbgAdd('error','Test tone failed: '+(e&&e.message||e))}return}
 if(k==='vib'){const ok='vibrate'in navigator&&navigator.vibrate([120,80,120]);dbgAdd('info','Vibrate: '+(ok?'asked the phone to vibrate':'not supported here'));if(!ok)dbgMsg('Vibration isn’t supported here');return}
 if(k==='notif'){try{if(typeof NATIVE!=='undefined'&&NATIVE){const P='LocalNotifications';const p=await Capacitor.nativePromise(P,'requestPermissions',{});await Capacitor.nativePromise(P,'schedule',{notifications:[{id:990001,title:'Littlespring test',body:'Notifications work 🌱',schedule:{at:new Date(Date.now()+3000)}}]});dbgAdd('info','Test notification in 3 s · permission '+JSON.stringify(p));dbgMsg('A test notification arrives in 3 seconds')}
  else if(typeof Notification==='undefined'){dbgMsg('Notifications aren’t supported here');dbgAdd('warn','Notifications not supported')}
  else{const p=await Notification.requestPermission();dbgAdd('info','Notification permission: '+p);if(p==='granted'){const r=await navigator.serviceWorker.getRegistration();r?r.showNotification('Littlespring test',{body:'Notifications work 🌱',icon:'icon-192.png'}):new Notification('Littlespring test',{body:'Notifications work 🌱'})}else dbgMsg('Notifications are '+p)}}catch(e){dbgAdd('error','Test notification failed: '+(e&&e.message||e))}dbgDraw();return}
 if(k==='err'){setTimeout(()=>{throw new Error('Test error from the debug panel')});setTimeout(()=>{DBG.tab='log';dbgDraw()},300);return}
 if(k==='outline'){document.body.classList.toggle('dbg-outline');return dbgDraw()}
 if(k==='off'){try{localStorage.removeItem('ls_debug');localStorage.removeItem('ls_fakeios')}catch(e){}DBG.on=false;dbgClose();const b=document.getElementById('dbgbtn');b&&b.remove();document.body.classList.remove('dbg-outline');if(location.hash.includes('debug'))history.replaceState(null,'',location.pathname);dbgMsg('Debug mode is off');if(typeof render==='function')render();return}}
function dbgOnNow(){DBG.on=true;try{localStorage.setItem('ls_debug','1')}catch(e){}dbgAdd('info','Debug mode turned on · '+navigator.userAgent);dbgBadge()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-dbg],[data-dbt],[data-dbf],[data-act=dbgtap],[data-act=dbgopen]');if(!b)return;
 if(b.dataset.act==='dbgopen'){dbgOpen('info');return}
 if(b.dataset.act==='dbgtap'){if(DBG.on){dbgOpen('info');return}const n=(DBG.taps=(Date.now()-(DBG.tapT||0)<1500?(DBG.taps||0):0)+1);DBG.tapT=Date.now();
  if(n>=7){DBG.taps=0;dbgOnNow();dbgMsg('🐞 Debug mode is on');if(typeof render==='function')render()}else if(n>=4)dbgMsg((7-n)+' more tap'+(7-n===1?'':'s')+' for debug mode');return}
 if(b.dataset.dbt){DBG.tab=b.dataset.dbt;dbgDraw();return}
 if(b.dataset.dbf){DBG.filter=b.dataset.dbf;dbgDraw();return}
 dbgTool(b.dataset.dbg)});
document.addEventListener('change',e=>{if(e.target.id!=='dbgios')return;try{e.target.value?localStorage.setItem('ls_fakeios',e.target.value):localStorage.removeItem('ls_fakeios')}catch(x){}dbgAdd('info','Pretend iPhone: '+(e.target.value||'off'));setTimeout(()=>location.reload(),300)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&DBG.open)dbgClose()});
addEventListener('hashchange',()=>{if(/debug/.test(location.hash)&&!DBG.on){dbgOnNow();dbgMsg('🐞 Debug mode is on')}});
if(DBG.on)(document.readyState==='loading'?document.addEventListener('DOMContentLoaded',dbgBadge):dbgBadge());
