/* Littlespring · its own private voice on a computer (15.50). Speech is turned into text by a small speech model that runs on
   this computer (vendor/speech), so it works the same in Chrome, Edge and Firefox and never needs their speech services.
   English only: the other languages use the browser's own private voice (js/extras.js, WV). The model is a one-time download
   of about 150 MB, kept in its own cache (LV.cache; sw.js VOICE_CACHE must be the same name) so app updates don't fetch it again. */
const LV={cache:'littlespring-voice-1',dir:'vendor/speech/',p:null,pct:0,w:null,n:0,wait:new Map(),
 // every file and its size in bytes, so a download that broke off is never used
 files:{'worker.js':0,'rec.js':0,'ort.wasm.min.js':0,'ort-wasm-simd-threaded.mjs':0,'ort-wasm-simd-threaded.wasm':11905541,'tokens.txt':549350,'enc.ort':31326816,'dec.ort.0':40000000,'dec.ort.1':40000000,'dec.ort.2':29424400}};
const LV_OK=(()=>{try{return WV_PC&&!!(window.isSecureContext&&window.caches&&window.Worker&&window.WebAssembly&&window.AudioWorkletNode&&window.OfflineAudioContext&&navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)}catch(e){return false}})();
const lvUse=()=>LV_OK&&!LV.off&&wvLang().slice(0,2).toLowerCase()==='en'&&!(typeof NATIVE!=='undefined'&&NATIVE);
const lvUrl=f=>new URL(LV.dir+f,document.baseURI).href;
async function lvCheck(){try{const c=await caches.open(LV.cache);for(const f in LV.files)if(!await c.match(lvUrl(f)))return LV.p?'downloading':'downloadable';return'available'}catch(e){return'unavailable'}}
// Download what's missing. Pieces that already arrived are kept, so trying again carries on from there.
function lvGet(){if(LV.p)return LV.p;LV.pct=0;return LV.p=(async()=>{const c=await caches.open(LV.cache),all=Object.values(LV.files).reduce((a,b)=>a+b,0);let got=0;
 for(const f in LV.files){const u=lvUrl(f),size=LV.files[f];if(await c.match(u)){got+=size;continue}
  const r=await fetch(u,{cache:'no-cache'});if(!r.ok||!r.body)throw new Error('download '+f);const rd=r.body.getReader(),B=[];let n=0;
  for(;;){const x=await rd.read();if(x.done)break;B.push(x.value);n+=x.value.length;const p=Math.min(99,Math.floor((got+(size?n:0))/all*100));if(p!==LV.pct){LV.pct=p;lvPct()}}
  if(size&&n!==size)throw new Error('size '+f);
  await c.put(u,new Response(new Blob(B),{headers:{'Content-Type':r.headers.get('Content-Type')||'application/octet-stream'}}));got+=size}
 return true})().finally(()=>{LV.p=null})}
function lvPct(){wvShow();const b=document.querySelector('#qabox [data-q=listen],#qlmic');if(b)wvLive(t('Downloading private voice…')+' '+LV.pct+'%',b)}
function lvAsk(pcm,sid){if(!LV.w){LV.w=new Worker(lvUrl('worker.js'));const fail=m=>{LV.wait.forEach(x=>x[1](new Error(m)));LV.wait.clear();LV.w=null};
  LV.w.onmessage=e=>{const x=LV.wait.get(e.data.id);LV.wait.delete(e.data.id);if(x)e.data.error?x[1](new Error(e.data.error)):x[0](e.data.text)};LV.w.onerror=e=>fail(e.message||'worker')}
 return new Promise((ok,no)=>{const id=++LV.n;LV.wait.set(id,[ok,no]);LV.w.postMessage({id,pcm,sid})})}
// the sound so far as 16,000 samples a second, with quiet microphones turned up
async function lvPcm(chunks,rate){const n=chunks.reduce((a,c)=>a+c.length,0),off=new OfflineAudioContext(1,Math.max(1,Math.ceil(n*16000/rate)),16000),buf=off.createBuffer(1,n,rate),d=buf.getChannelData(0);let i=0;for(const c of chunks){d.set(c,i);i+=c.length}
 const s=off.createBufferSource();s.buffer=buf;s.connect(off.destination);s.start();const o=(await off.startRendering()).getChannelData(0).slice();let m=0;for(const x of o){const a=Math.abs(x);if(a>m)m=a}if(m>0&&m<.5){const g=Math.min(.5/m,30);for(let k=0;k<o.length;k++)o[k]*=g}return o}
/* Listen. Words are worked out again about once a second while you talk and shown right away. It stops 1.5 quiet seconds after your last word, or with a tap. */
function lvListen(onText,onEnd){const t0=Date.now(),L=WV.log=['own'],log=x=>{if(L.length<30)L.push(x+'@'+((Date.now()-t0)/1000).toFixed(1))};
 let mic=null,ctx=null,chunks=[],len=0,rate=48000,floor=.01,loud=0,spoke=false,sound=false,voiceAt=0,voiceLen=0,micAt=0,heard='',changed=0,tried=0,busy=null,closing=false,done=false,iv=0;
 const bars=v=>document.querySelectorAll('.lsn i').forEach((e,i)=>{e.style.animation='none';e.style.height=(4+Math.min(1,v*12)*[12,18,15,10][i%4]).toFixed(0)+'px'});
 const off=()=>{clearInterval(iv);if(mic)mic.getTracks().forEach(x=>x.stop());if(ctx&&ctx.state!=='closed')ctx.close().catch(()=>{});mic=ctx=null};
 const finish=msg=>{if(done)return;done=true;off();log(heard?'done':'nothing');wvLive('');if(heard)onText(heard);else if(msg)toast(msg);onEnd&&onEnd(!!heard)};
 const guess=()=>busy||(busy=(async()=>{tried=len;const x=await lvAsk(await lvPcm(chunks,rate),t0);log('words');if(done)return;if(x&&x!==heard){changed=Date.now();heard=x;wvLive('“'+x+'”')}})().finally(()=>{busy=null}));
 const fail=e=>{log('error:'+(e&&(e.name+' '+e.message)||e).slice(0,80));finish('Voice input stopped')};
 const close=async()=>{if(done||closing)return;closing=true;log('stop');off();try{if(busy)await busy;if(len>rate*.3&&(sound||heard)&&!(heard&&tried>=voiceLen+rate*.3))await guess()}catch(e){return fail(e)}finish(wvWhy(sound))};
 const hear=a=>{if(done||closing)return;let s=0;for(const x of a)s+=x*x;const v=Math.sqrt(s/a.length);bars(v);floor=v<floor?Math.max(v,.0005):Math.min(floor*1.01,.05);
  chunks.push(a);len+=a.length;const dur=a.length/rate;if(v>Math.max(.003,floor*2.5)){loud+=dur;voiceAt=Date.now();voiceLen=len;if(loud>.25&&!spoke){spoke=true;if(!sound)log('sound');sound=true}}else loud=Math.max(0,loud-dur/4);
  if(!spoke)while(len>rate*1.5){len-=chunks.shift().length}};
 const look=async()=>{if(done||closing||!micAt)return;const now=Date.now();
  if(now-t0>45000)return close();
  if(!spoke){if(now-micAt>12000&&!heard)close();return}
  if(now-voiceAt>1500){if(heard)return close();if(busy)return;await guess();if(!heard&&!closing){spoke=false;loud=0}return} // a door or a click, not words: keep listening
  if(heard&&now-changed>5000&&!busy)return close(); // noisy room: nothing new for a while
  if(!busy&&len-tried>rate*.8)await guess()};
 (async()=>{lvAsk(null).catch(()=>{}); // get the model ready while the microphone starts
  try{mic=await navigator.mediaDevices.getUserMedia({audio:{noiseSuppression:true,autoGainControl:true,echoCancellation:false}})}catch(e){log('mic:'+e.name);return finish(e.name==='NotAllowedError'?'Allow microphone access to use voice input':'Couldn’t use the microphone.')}
  if(done)return off();ctx=new AudioContext();rate=ctx.sampleRate;await ctx.audioWorklet.addModule(lvUrl('rec.js'));if(done)return off();
  const src=ctx.createMediaStreamSource(mic),n=new AudioWorkletNode(ctx,'ls-rec',{numberOfOutputs:1,channelCount:1,channelCountMode:'explicit'}),z=ctx.createGain();z.gain.value=0;n.port.onmessage=e=>hear(e.data);src.connect(n);n.connect(z);z.connect(ctx.destination);
  if(ctx.state==='suspended')await ctx.resume();micAt=Date.now();log('mic');iv=setInterval(()=>look().catch(fail),200)})().catch(fail);
 return{stop(){if(!micAt)finish('');else close()}}}
