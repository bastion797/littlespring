/* Littlespring · The night screen, the wake-up screen and the morning report (12.87).
   While night mode is on, the app shows a full-screen night picture with the time and your alarm, instead of the
   bright app. When the alarm rings, a big wake-up screen opens (over the lock screen on Android) with I'm up and
   Snooze. When night mode stops, a morning report shows how the night went. */
const HAVE_NIGHTART=true,HAVE_NIGHTWIDE=true;    // HAVE_NIGHTWIDE: set true when img/art/night-screen-wide.webp arrives (art pack 17) // set true when img/art/night-screen.webp and img/art/morning-report.webp arrive (art pack 15)
let nsHide=false,nsTimer=0,nsHold=0,nsRepId=null;
const nsHM=t=>fmtHM(m2hm(new Date(t).getHours()*60+new Date(t).getMinutes()));
// a sentence with times filled in, translated as a whole
const nsTx=(k,...v)=>{let x=typeof t==='function'?t(k):k;v.forEach(y=>{x=x.replace('{x}',y)});return x};
const nsNow=()=>{const d=new Date();return fmtHM(m2hm(d.getHours()*60+d.getMinutes()))};
window.lsNightRing=async()=>{try{await nightPoll()}catch(e){}nsHide=false;wakeShow();nightScrShow()};

/* ---------- the night screen ---------- */
function nightScrShow(){const on=typeof nightSt!=='undefined'&&nightSt&&nightSt.on&&!nightSt.ringing;let o=document.getElementById('nightscr');
 if(!on||nsHide){if(o)o.remove();clearInterval(nsTimer);nsTimer=0;document.body.classList.remove('ns-on');return}
 if(!o){o=document.createElement('div');o.id='nightscr';o.setAttribute('role','dialog');o.setAttribute('aria-label','Night mode');document.body.appendChild(o)}
 document.body.classList.add('ns-on');
 const a=+nightSt.alarm,S=st.settings,win=+S.nightWin||0,perm=nightSt.fsi===false||(typeof NS!=='undefined'&&NS.notif&&NS.notif!=='granted');
 o.innerHTML=`<div class="ns-sky" aria-hidden="true"></div>${HAVE_NIGHTART?(HAVE_NIGHTWIDE?'<picture><source media="(min-aspect-ratio: 4/3)" srcset="img/art/night-screen-wide.webp"><img class="ns-art full wide" src="img/art/night-screen.webp" alt=""></picture>':'<img class="ns-art full" src="img/art/night-screen.webp" alt="">'):'<img class="ns-art" src="img/art/scene-sleep.webp" alt="">'}
 <div class="ns-in"><div class="ns-time" aria-live="off">${esc(nsNow())}</div>
 <p class="ns-alarm">${a?'⏰ '+esc(win&&a-Date.now()>win*6e4?nsTx('Alarm {x} · between {x} and {x} if you’re in light sleep',nsHM(a),nsHM(a-win*6e4),nsHM(a)):nsTx('Alarm {x}',nsHM(a))):'Tracking your night, no alarm'}</p>
 <p class="ns-tip">Phone on the bed near your pillow, plugged in. Sleep well 🌙</p>
 ${perm?`<div class="ns-warn"><p>So the alarm can wake you even when the phone is locked, allow ${nightSt.fsi===false?'full-screen alarms':'notifications'} for Littlespring.</p><button data-ns="perm">Allow</button></div>`:''}
 ${nsSoundsHTML()}
 <div class="ns-btns"><button class="ghost" data-ns="hide">Use the app</button><button class="ns-hold" data-ns="hold"><span class="ns-fill" aria-hidden="true"></span><span class="ns-lab">Hold to end night mode</span></button></div></div>`;
 if(!nsTimer)nsTimer=setInterval(()=>{const t=document.querySelector('#nightscr .ns-time');if(t)t.textContent=nsNow();if(!document.hidden)nightPoll().then(()=>{wakeShow();nightScrShow()})},30000)}

/* ---------- sleep sounds, right on the night screen ---------- */
function nsSoundsHTML(){if(typeof SX==='undefined'||typeof SCMIX==='undefined')return'';const S=st.settings,M=scMix(),on=Object.keys(M).filter(k=>M[k]>0),T=+S.mixTimer||0;
 const tm=[[0,'No timer'],[15,'15 min'],[30,'30 min'],[45,'45 min'],[60,'1 hr'],[90,'1½ hr'],[120,'2 hr']];
 return`<div class="ns-snd"><div class="ns-sndtop"><button class="ns-play" data-ns="scplay" ${on.length?'':'disabled'} aria-label="${SX.run?'Stop sleep sounds':'Play sleep sounds'}">${SX.run?'■':'▶'}</button>
 <div class="ns-sndsum"><b>Sleep sounds</b><span>${on.length?esc(S.mixName?t(S.mixName):on.map(scName).join(' · ')):'Pick a mix below'}</span><span id="nstime">${SX.run&&SX.end?esc(scLeft()):''}</span></div>
 <select id="nstm" aria-label="Sleep timer, fades out at the end">${tm.map(([v,l])=>`<option value="${v}" ${T===v?'selected':''}>${l}</option>`).join('')}</select></div>
 <div class="ns-mixes scroll-x">${SCMIX.map(([e,n],i)=>`<button data-ns="scmix" data-i="${i}" aria-pressed="${S.mixName===n}"><span aria-hidden="true">${e}</span> ${esc(n)}</button>`).join('')}</div>
 <div class="row ns-vol"><span aria-hidden="true">🔊</span><input type="range" id="nsvol" min="0.05" max="1" step="0.05" value="${scMaster()}" aria-label="Sleep sounds volume" style="flex:1"><button class="ghost" data-ns="scmore">More sounds</button></div></div>`}
document.addEventListener('change',e=>{const x=e.target;if(x.id==='nstm'){const S=st.settings;S.mixTimer=+x.value;save();if(SX.run){SX.end=S.mixTimer?Date.now()+S.mixTimer*60000:0;SX.faded=false;const c=MD.ctx;if(c){SX.master.gain.cancelScheduledValues(c.currentTime);SX.master.gain.setValueAtTime(scMaster(),c.currentTime)}}setTimeout(nightScrShow,100)}});
document.addEventListener('input',e=>{const x=e.target;if(x.id!=='nsvol')return;st.settings.mixVol=+x.value;save0();if(SX.run&&!SX.faded){const c=MD.ctx;SX.master.gain.cancelScheduledValues(c.currentTime);SX.master.gain.setTargetAtTime(+x.value,c.currentTime,.1)}});
setInterval(()=>{const t2=document.getElementById('nstime');if(t2&&typeof SX!=='undefined')t2.textContent=SX.run&&SX.end?scLeft():''},1000);

/* ---------- the wake-up screen (replaces the 12.79 one: its I'm up never reached the alarm) ---------- */
wakeShow=function(){const on=typeof nightSt!=='undefined'&&nightSt&&nightSt.ringing;let o=document.getElementById('wakeov');
 if(!on){if(o)o.remove();return}if(o)return;
 o=document.createElement('div');o.id='wakeov';o.setAttribute('role','alertdialog');o.setAttribute('aria-label','Good morning');
 o.innerHTML=`<img src="img/art/still-alarm.webp" alt=""><div class="wake-in"><div class="ns-time">${esc(nsNow())}</div><h2>Good morning ☀️</h2><p>Time to wake up gently.</p><button class="pri wide wake-up" data-ns="up">I’m up</button><button class="wide" data-ns="snooze" style="margin-top:8px">Snooze 9 minutes</button></div>`;
 document.body.appendChild(o);setTimeout(()=>{const b=o.querySelector('[data-ns=up]');b&&b.focus()},50)};

async function nsStop(){try{await nat('LSExtras','nightStop',{})}catch(e){}if(nightSt){nightSt.on=false;nightSt.ringing=false}nsHide=false;wakeShow();nightScrShow();
 setTimeout(async()=>{try{await nightPoll()}catch(e){}render();if(!nsRepId){const n=nights().slice(-1)[0];if(n&&Date.now()-(+n.woke||+n.end)<36e5)nsReport(n.id)}},900)}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-ns]');if(!b)return;const k=b.dataset.ns;
 if(k==='up'){e.stopPropagation();nsStop();return}
 if(k==='snooze'){try{await nat('LSExtras','nightSnooze',{})}catch(x){}if(nightSt){nightSt.ringing=false;nightSt.alarm=Date.now()+9*6e4}wakeShow();nsHide=false;nightScrShow();toast('Snoozing for 9 minutes 😴');setTimeout(()=>nightPoll().then(nightScrShow),1500);return}
 if(k==='hide'){nsHide=true;nightScrShow();render();return}
 if(k==='hold'&&e.detail===0){nsStop();return} // keyboard: Enter or Space stops right away
 if(k==='scplay'){try{SX.run?scStop(1.5):scPlay()}catch(x){}setTimeout(nightScrShow,250);return}
 if(k==='scmix'){const p=SCMIX[+b.dataset.i];try{scLoad(p[2],p[1])}catch(x){}setTimeout(nightScrShow,1100);return}
 if(k==='scmore'){nsHide=true;nightScrShow();bodyMode='sounds';go('body');scrollTo(0,0);return}
 if(k==='show'){nsHide=false;nightScrShow();return}
 if(k==='perm'){if(nightSt&&nightSt.fsi===false){try{await nat('LSExtras','fsiPermission',{})}catch(x){}}else{try{await natAskNotif()}catch(x){}}setTimeout(()=>nightPoll().then(nightScrShow),1500);return}
 if(k==='rq'){const x=st.sleep.find(s=>s.id===b.dataset.id);if(x){x.q=+b.dataset.v;x.rated=1;save()}document.querySelectorAll('#nightrep [data-ns=rq]').forEach(c=>c.setAttribute('aria-pressed',c===b));return}
 if(k==='repclose'||k==='repsleep'){const o=document.getElementById('nightrep');if(o)o.remove();nsRepId=null;if(k==='repsleep'){bodyMode='sleep';go('body');scrollTo(0,0)}else render();return}});
// hold for 1.5 seconds so a bump in the night doesn't stop it.
// 15.7: on Android a long press selected the button's words and opened Copy/Translate, which cancelled the hold.
// Now the night and wake-up screens can't be selected, the press menu is blocked, and only lifting your finger
// (or sliding it off the button itself) cancels the hold.
let nsHoldB=null;
const nsHoldEnd=()=>{if(!nsHold)return;clearTimeout(nsHold);nsHold=0;nsHoldB=null;document.querySelectorAll('#nightscr .holding').forEach(b=>b.classList.remove('holding'))};
document.addEventListener('pointerdown',e=>{const b=e.target.closest('#nightscr [data-ns=hold]');if(!b||e.button>0)return;nsHoldEnd();nsHoldB=b;b.classList.add('holding');try{b.setPointerCapture(e.pointerId)}catch(x){}
 nsHold=setTimeout(()=>{nsHold=0;nsHoldB=null;b.classList.remove('holding');try{navigator.vibrate&&navigator.vibrate(30)}catch(x){}nsStop()},1500)});
['pointerup','pointercancel'].forEach(t=>document.addEventListener(t,nsHoldEnd,true));
document.addEventListener('pointerleave',e=>{if(nsHold&&e.target===nsHoldB)nsHoldEnd()},true);
['contextmenu','selectstart'].forEach(t=>document.addEventListener(t,e=>{if(e.target.closest&&e.target.closest('#nightscr,#wakeov')&&!e.target.closest('input,select,textarea'))e.preventDefault()},true));

/* ---------- the morning report ---------- */
function nsReport(id){const n=nights().find(x=>x.id===id);if(!n)return;nsRepId=id;let o=document.getElementById('nightrep');if(!o){o=document.createElement('div');o.id='nightrep';o.className='tourask';o.setAttribute('role','dialog');o.setAttribute('aria-label','Your night');document.body.appendChild(o)}
 const end=+n.woke||+n.end,h=(end-n.start)/36e5,M=n.move||[],mx=Math.max(1,...M),calm=M.length?Math.round(M.filter(v=>v<mx*.25).length/M.length*100):null,
  sl=st.sleep.find(x=>x.d===n.d&&x.src==='night')||st.sleep.find(x=>x.d===n.d),early=n.alarm&&n.woke&&n.alarm-n.woke>6e4?Math.round((n.alarm-n.woke)/6e4):0;
 const L=[['🛏️','In bed',`${nsHM(n.start)} – ${nsHM(end)} · ${h.toFixed(1)} h`],n.alarm?['⏰','Alarm',n.woke?(early?`Woke you ${early} min early, in light sleep`:'Rang on time'):'Stopped before it rang']:null,
  calm!=null?['🌙','Calm',`${calm}% of the night was still`]:null,n.snoreMin?['🔊','Snoring',`About ${n.snoreMin} min${(n.clips||[]).length?` · ${(n.clips||[]).length} clips saved`:''}`]:null].filter(Boolean);
 o.hidden=false;o.innerHTML=`<div class="tourcard nsrep">${HAVE_NIGHTART?'<img src="img/art/morning-report.webp" alt="" class="nsrep-art">':'<img src="img/art/still-alarm.webp" alt="" class="nsrep-art">'}
 <h2 style="margin:8px 0 2px">Good morning! Here’s your night</h2><p class="lab" style="margin:0 0 8px">${esc(fmtD(n.d))}</p>
 ${L.map(([i,a,b])=>`<div class="nsrep-row"><span aria-hidden="true">${i}</span><span><b>${a}</b><span class="lab">${esc(b)}</span></span></div>`).join('')}
 ${M.length?`<div class="lab" style="margin-top:8px">Movement through the night</div><svg viewBox="0 0 ${M.length*6} 40" preserveAspectRatio="none" role="img" aria-label="Movement through the night" style="width:100%;height:56px">${M.map((v,i)=>`<rect x="${i*6}" y="${40-Math.max(1,v/mx*38)}" width="5" height="${Math.max(1,v/mx*38)}" rx="1.5" fill="#8b5cf6" opacity=".75"/>`).join('')}</svg>`:''}
 ${(n.clips||[]).length?`<div style="margin-top:10px"><b>🔊 Snoring clips</b></div>${n.clips.slice(0,3).map(clipRowHTML).join('')}${n.clips.length>3?`<details class="clipday"><summary>Show all ${n.clips.length}</summary>${n.clips.slice(3).map(clipRowHTML).join('')}</details>`:''}`:''}
 ${sl&&typeof SLE!=='undefined'?`<div class="lab" style="margin-top:8px">How’s your energy this morning?</div><div class="row" style="gap:6px;margin-top:4px;flex-wrap:nowrap">${SLE.map(([v,e,l])=>`<button class="chip" data-ns="rq" data-id="${esc(sl.id)}" data-v="${v}" aria-pressed="${+sl.q===v}" aria-label="${esc(l)}">${e}</button>`).join('')}</div>`:''}
 <button class="pri wide" data-ns="repclose" style="margin-top:12px">Start my day</button><button class="ghost wide" data-ns="repsleep" style="margin-top:6px">See it in Sleep</button></div>`}
{const _s=nightSave;nightSave=function(n){const had=nights().length;const r=_s.apply(this,arguments);try{if(nights().length>had){const x=nights().slice(-1)[0];setTimeout(()=>nsReport(x.id),400)}}catch(e){}return r}}

/* show the night screen whenever night mode is on and the app is open */
{const _np=nightPoll;nightPoll=async function(){const r=await _np.apply(this,arguments);try{wakeShow();nightScrShow()}catch(e){}return r}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){nsHide=false;setTimeout(()=>{try{nightScrShow()}catch(e){}},700)}});
// starting night mode: make sure notifications are allowed, then show the night screen
V0.addEventListener('click',async e=>{if(!e.target.closest('[data-act=nightgo]'))return;try{if(typeof NS!=='undefined'&&NS.notif!=='granted'&&typeof natAskNotif==='function')await natAskNotif()}catch(x){}
 setTimeout(async()=>{try{await nightPoll()}catch(x){}nsHide=false;nightScrShow()},1500)},true);

// while night mode is on but hidden, a card at the top of every page leads back to the night screen
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{const w=document.querySelector('#view .wrap');if(w&&nsHide&&nightSt&&nightSt.on&&!nightSt.ringing&&!w.querySelector('#nsback'))w.insertAdjacentHTML('afterbegin','<div class="card row" id="nsback" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:nowrap"><span>🌙 <b>Night mode is on</b></span><button class="pri" data-ns="show">Back to the night screen</button></div>')}catch(e){}return r}}

/* Sprig and Dewey wake up when you do. They sleep between your usual bedtime and usual wake-up (from your sleep log),
   but once today's sleep is logged (or night mode saved it) with a wake-up time that has passed, they're up too. */
{const _n=lsNight;lsNight=function(){const r=_n.apply(this,arguments);if(!r)return r;try{if(nightSt&&nightSt.on)return true;const now=new Date(),m=now.getHours()*60+now.getMinutes();if(m>=15*60)return r;
 const s=st.sleep.find(x=>x.d===today()&&x.wake),w=s?hm2m(s.wake):null;if(w!=null&&w<=m)return false;
 const N=nights().slice(-1)[0];if(N&&N.d===today()&&(+N.woke||+N.end)<=Date.now())return false}catch(e){}return r}}
