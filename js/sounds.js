/* Littlespring · recorded sounds (public-domain / CC0, see brand/SOUND_CREDITS.md).
   Loaded on demand, kept in their own offline cache; the older generated sounds are the fallback. */
const REC={rain:'rain','light-rain':'light-rain','rain-window':'rain-window',thunder:'thunder',ocean:'ocean',stream:'stream',forest:'forest',wind:'wind',crickets:'crickets'};
const SNDF={};
function sndGet(n){const c=mctx();if(!c)return Promise.reject(new Error('no audio'));
 if(!SNDF[n])SNDF[n]=fetch('snd/'+n+'.mp3').then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>c.decodeAudioData(b,ok,no))).catch(e=>{delete SNDF[n];throw e});
 return SNDF[n]}
function sfx(n,vol,fb){const c=mctx();if(!c){if(fb)fb();return}if(st.settings.appSnd===false&&/^sfx-(water|sparkle|celebrate|done)$/.test(n))return;
 sndGet(n).then(b=>{const s=c.createBufferSource(),g=c.createGain();g.gain.value=vol==null?.8:vol;s.buffer=b;s.connect(g);g.connect(c.destination);s.start()}).catch(()=>{if(fb)try{fb()}catch(e){}})}
/* warm up the short sounds after the first tap so timers play instantly */
document.addEventListener('pointerdown',function warm(){document.removeEventListener('pointerdown',warm,true);setTimeout(()=>['sfx-tick','sfx-go','sfx-rest','sfx-timer','sfx-finish','sfx-water','sfx-celebrate','sfx-done'].forEach(n=>sndGet(n).catch(()=>{})),600)},true);
