/* Littlespring · recorded sounds (public-domain / CC0, see brand/SOUND_CREDITS.md).
   Loaded on demand, kept in their own offline cache; the older generated sounds are the fallback. */
const REC={rain:'rain','light-rain':'light-rain','rain-window':'rain-window',thunder:'thunder',ocean:'ocean',stream:'stream',forest:'forest',wind:'wind',crickets:'crickets'};
const SNDF={};
function sndGet(n){const c=mctx();if(!c)return Promise.reject(new Error('no audio'));
 if(!SNDF[n])SNDF[n]=fetch('snd/'+n+'.mp3').then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>c.decodeAudioData(b,ok,no))).catch(e=>{delete SNDF[n];throw e});
 return SNDF[n]}
function sfx(n,vol,fb){const c=mctx();if(!c){if(fb)fb();return}if(st.settings.appSnd===false&&/^sfx-(water|sparkle|celebrate|done|goal|task|badge|levelup|workout)$/.test(n))return;
 sndGet(n).then(b=>{const s=c.createBufferSource(),g=c.createGain();g.gain.value=vol==null?.8:vol;s.buffer=b;s.connect(g);g.connect(c.destination);s.start()}).catch(()=>{if(fb)try{fb()}catch(e){}})}
/* warm up the short sounds after the first tap so timers play instantly */
document.addEventListener('pointerdown',function warm(){document.removeEventListener('pointerdown',warm,true);setTimeout(()=>['sfx-tick','sfx-go','sfx-rest','sfx-timer','sfx-finish','sfx-water','sfx-celebrate','sfx-done','sfx-goal','sfx-task','sfx-badge','sfx-workout','sfx-levelup'].forEach(n=>sndGet(n).catch(()=>{})),600)},true);

/* Startup song: plays with the splash only if sound can start right away (never a late surprise) */
function splashSound(){if(st.settings.startSnd===false||st.settings.appSnd===false)return;try{const c=mctx();if(!c)return;const go=()=>{if(c.state!=='running')return;sndGet('sfx-splash').then(b=>{if(!document.getElementById('splash'))return;const s=c.createBufferSource(),g=c.createGain();g.gain.value=.55;s.buffer=b;s.connect(g);g.connect(c.destination);s.start()}).catch(()=>{})};
 if(c.state==='running')go();else{const p=c.resume&&c.resume();if(p&&p.then)Promise.race([p,new Promise(r=>setTimeout(r,250))]).then(go)}}catch(e){}}
function soundSetHTML(){const S=st.settings;return`<div class="card"><b>Sounds</b>
 <label class="row" style="gap:8px;margin-top:8px"><input type="checkbox" data-act="sndset" data-k="startSnd" ${S.startSnd!==false?'checked':''} style="width:22px;min-height:22px"> Startup song when the app opens</label>
 <label class="row" style="gap:8px;margin-top:6px"><input type="checkbox" data-act="sndset" data-k="appSnd" ${S.appSnd!==false?'checked':''} style="width:22px;min-height:22px"> Reward sounds: finishing workouts, goals, badges and level-ups</label>
 <p class="lab" style="margin:6px 0 0">Timer and meditation sounds always play. They follow your phone’s media volume.</p></div>`}
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=sndset]');if(!b)return;st.settings[b.dataset.k]=b.checked;save();if(b.checked&&b.dataset.k==='startSnd'){mctx();sndGet('sfx-splash').then(x=>{const c=MD.ctx,s=c.createBufferSource(),g=c.createGain();g.gain.value=.55;s.buffer=x;s.connect(g);g.connect(c.destination);s.start()}).catch(()=>{})}});

/* every save checks for new badges and daily goals */
{const _sv=save;save=function(){const r=_sv.apply(this,arguments);try{rewardCheck()}catch(e){}return r}}
