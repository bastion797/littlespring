/* Littlespring · Sounds: mix nature and calm sounds for meditation and sleep, with a sleep timer that fades out.
   Recordings live in snd/scape/ (seamless loops, see tools/sound/build_scapes.py and brand/SOUND_CREDITS.md).
   Noise and binaural tones are made on the phone, so they need no download. */
const SCG=[['sleep','🌙','Best for sleep'],['water','💧','Water'],['rain','🌧️','Rain'],['wind','🌬️','Wind and weather'],['nature','🌿','Nature and night'],['cozy','🔥','Cozy'],['bowls','🪷','Singing bowls'],['tones','🔔','Calm tones'],['noise','📻','Noise']];
// id, name, group, kind (''=loop, ring=plays now and then, gen=made on the phone), credit
const SCAPES=[
 ['waves','Waves on the shore','water'],['rowboat','Water lapping a rowboat','water'],['sailboat','Sailboat on calm water','water'],['underwater','Underwater','water'],['whale','Whale song','water'],
 ['pacific','Crashing Pacific waves','water','','SecureSubset · freesound 817075 · CC0'],['luftrum','Rolling sea waves','water','','Luftrum · freesound 48412 · CC BY 3.0'],['stormsea','Storm at sea','water','','Layered: SecureSubset (CC0) waves, Moodist wind and thunder'],['coast','Windy coast with seagulls','water','','Layered: Luftrum (CC BY 3.0) waves, Moodist wind and seagulls'],
 ['waterfall','Small waterfall','water','','ali-k · freesound 155940 · CC0'],['mstream','Mountain stream','water','','Wikimedia Commons · public domain'],['weir','River weir','water','','Wikimedia Commons · public domain'],
 ['river','River','water'],['droplets','Cave droplets','water'],['fishtank','Fish tank','water','','7778 · freesound 197804 · CC0'],['shower','Shower','water','','Wikimedia Commons · public domain'],
 ['nightrain','Spring night rain','rain','','ali-k · freesound 156049 · CC0'],['heavyrain','Heavy rain','rain'],['heavyrain2','Downpour','rain','','D W · freesound 136971 · CC BY 3.0'],['raintent','Rain on a tent','rain'],
 ['raincar','Rain on a car roof','rain'],['rainumb','Rain on an umbrella','rain'],['rainwin','Rain on a window','rain'],['rainleaves','Rain on leaves','rain'],['gutter','Rain in a gutter','rain','','aldor · Wikimedia Commons · public domain'],
 ['howl','Howling desert wind','wind'],['wind1','Open wind','wind'],['windtrees2','Wind in the trees','wind'],['quietforest','Quiet forest breeze','wind','','Wikimedia Commons · public domain'],
 ['bushwind','Breeze through bushes','wind','','felix.blume · freesound 711106 · CC0'],['grasswind','Soft wind in the grass','wind','','felix.blume · freesound 217506 · CC0'],['meadowday','Summer meadow','wind','','Layered: felix.blume (CC0) wind and birds, Moodist bees'],['meadownight','Meadow at night','wind','','Layered: felix.blume (CC0) wind, Lisa Redfern crickets (public domain)'],
 ['storm2','Summer thunderstorm','wind','','stephan · Wikimedia Commons · public domain'],['thunder','Distant thunder','wind'],
 ['birds','Forest birds','nature','','sonidosreales245 · freesound 517042 · CC0'],['frogs','Frogs and crickets','nature','','greysound · freesound 32655 · CC0'],['owl','Owl at night','nature','ring'],['jungle','Jungle','nature'],
 ['campfire','Campfire','cozy','','cagancelik · freesound 433783 · CC0'],['fireplace','Fireplace','cozy','','inchadney · freesound 132534 · CC0'],['purr','Cat purring','cozy','','yetcop · freesound 252645 · CC0'],['train','Train ride','cozy','','Wikimedia Commons · public domain'],
 ['bowlsing','Bowl singing around the rim','bowls','','Made for Littlespring'],['bowlcrystalsing','Crystal bowl singing','bowls','','Made for Littlespring'],['bowlsleep','Low bowl hum for sleep','bowls','','Made for Littlespring'],['bowltrio','Three bowls, one at a time','bowls','','Made for Littlespring'],
 ['bowlcrystal','Crystal bowl','bowls','ring','Made for Littlespring'],['bowllow','Large low bowl','bowls','ring','Made for Littlespring'],['bowlbright','Small bright bowl','bowls','ring','Made for Littlespring'],
 ['bowldeep','Deep singing bowl','bowls','ring','buddhassoundofsilence · freesound 521549 · CC0'],['bowl2','Singing bowl','bowls','ring'],['chimes','Wind chimes','tones','','smand · freesound 525052 · CC0'],
 ['voices','Ethereal voices','tones','','sanctuarymuch · freesound 273643 · CC0'],['choir','Soft choir','tones','','jjbbllkk · freesound 530715 · CC0'],
 ['theta','Theta waves (headphones)','tones','gen'],['delta','Delta waves for sleep (headphones)','tones','gen'],
 ['white','White noise','noise','gen'],['pink','Pink noise','noise','gen'],['brown','Brown noise','noise','gen'],['fan','Box fan','noise','gen']];
const SCAPE={};SCAPES.forEach(s=>SCAPE[s[0]]=s);
const SC_CREDIT_DEF='Moodist sound library · Pixabay Content License or CC0';
// ready-made mixes
const SCMIX=[['🏕️','Rainy tent',{raintent:.7,thunder:.25,frogs:.2}],['🌊','Ocean night',{waves:.7,nightrain:.25,brown:.2}],
 ['😴','Deep sleep',{brown:.55,nightrain:.45}],['🔥','Campfire under the stars',{campfire:.6,frogs:.4,owl:.35}],
 ['🐋','Underwater dream',{underwater:.6,whale:.45}],['🏜️','Desert night',{howl:.45,wind1:.35,campfire:.2}],['⛈️','Storm on the roof',{heavyrain2:.6,storm2:.5,raincar:.25}],
 ['🚆','Night train',{train:.6,rainwin:.4}],['🐈','Cozy cat',{purr:.6,fireplace:.45,rainwin:.3}],['🌴','Jungle rain',{jungle:.5,rainleaves:.5}],['🌬️','Stormy coast',{stormsea:.6,coast:.35}],['🌾','Summer meadow',{meadowday:.6,grasswind:.3}],['🌙','Bowls for sleep',{bowlsleep:.6,bowlcrystalsing:.25,nightrain:.25}]];
const SLEEPPICK=['brown','fan','pink','nightrain','rainwin','raintent','waves','luftrum','bowlsleep','delta','purr','frogs','meadownight','fireplace'];
const SX={run:false,master:null,on:{},end:0,iv:null,el:null};
const scMix=()=>st.settings.mix||(st.settings.mix={});
const scName=id=>SCAPE[id]?t(SCAPE[id][1]):id;

/* one sound into a destination. alive() says whether it should keep going (for sounds that ring now and then) */
function scNode(id,c,dest,nodes,alive){const s=SCAPE[id];if(!s)return;const kind=s[3]||'';
 const loop=b=>{const x=c.createBufferSource();x.buffer=b;x.loop=true;x.connect(dest);x.start();nodes.push(x)};
 if(kind==='gen'){
  if(id==='theta'||id==='delta'){const[f,beat]=id==='theta'?[200,6]:[150,2.5];[[-1,f],[1,f+beat]].forEach(([p,fr])=>{const o=c.createOscillator(),g=c.createGain(),pn=c.createStereoPanner?c.createStereoPanner():null;o.frequency.value=fr;g.gain.value=.35;o.connect(g);if(pn){pn.pan.value=p;g.connect(pn);pn.connect(dest);nodes.push(pn)}else g.connect(dest);o.start();nodes.push(o,g)});return}
  loop(scNoise(c,id));return}
 if(kind==='ring'){const go=()=>{if(!alive())return;sndGet('scape/'+id).then(b=>{if(!alive())return;const x=c.createBufferSource();x.buffer=b;x.connect(dest);x.start();nodes.push(x);setTimeout(go,(b.duration+8+Math.random()*25)*1000)}).catch(()=>{})};go();return}
 sndGet('scape/'+id).then(b=>{if(alive())loop(b)}).catch(()=>{})}
// noise made on the phone: 8 seconds, different in each ear
function scNoise(c,type){const n=c.sampleRate*8,b=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let l=0,b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0,h=0;
 for(let i=0;i<n;i++){const w=Math.random()*2-1;
  if(type==='white')d[i]=w*.25;
  else if(type==='pink'){b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;d[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.06;b6=w*.115926}
  else if(type==='brown'){l=(l+.02*w)/1.02;d[i]=l*3}
  else{l=(l+.06*w)/1.06;h=.92*h+.08*l;d[i]=(l-h)*2.2+.025*Math.sin(2*Math.PI*58*i/c.sampleRate)*(1+.15*Math.sin(2*Math.PI*.3*i/c.sampleRate))}}
  // smooth the loop point so it doesn't click
  const m=Math.min(4000,n>>2);for(let i=0;i<m;i++){const a=i/m;d[i]=d[i]*a+d[n-m+i]*(1-a)}}
 return b}

/* the mixer */
function scPlay(){const c=mctx();if(!c)return;if(SX.run)return;const M=scMix();if(!Object.values(M).some(v=>v>0)){toast('Pick a sound or a mix first');return}
 if(MD.prev)try{prevStop()}catch(e){}
 SX.run=true;SX.master=c.createGain();SX.master.gain.setValueAtTime(0,c.currentTime);SX.master.gain.linearRampToValueAtTime(scMaster(),c.currentTime+2);SX.master.connect(c.destination);SX.on={};
 Object.entries(M).forEach(([id,v])=>{if(v>0)scOn(id,v)});
 const mins=+st.settings.mixTimer||0;SX.end=mins?Date.now()+mins*60000:0;SX.faded=false;clearInterval(SX.iv);SX.iv=setInterval(scTick,1000);scSession(true);scTick()}
const scMaster=()=>st.settings.mixVol==null?.8:+st.settings.mixVol;
function scOn(id,v){const c=mctx();if(!SX.run||SX.on[id])return;const g=c.createGain(),T=c.currentTime;g.gain.setValueAtTime(0,T);g.gain.linearRampToValueAtTime(v,T+1.5);g.connect(SX.master);const o={g,nodes:[]};SX.on[id]=o;scNode(id,c,g,o.nodes,()=>SX.on[id]===o)}
function scOff(id){const o=SX.on[id],c=MD.ctx;if(!o||!c)return;delete SX.on[id];const T=c.currentTime;o.g.gain.cancelScheduledValues(T);o.g.gain.setValueAtTime(o.g.gain.value,T);o.g.gain.linearRampToValueAtTime(0,T+1.2);
 setTimeout(()=>{o.nodes.forEach(n=>{try{n.stop&&n.stop()}catch(e){}try{n.disconnect()}catch(e){}});try{o.g.disconnect()}catch(e){}},1400)}
function scStop(fade){const c=MD.ctx;if(!SX.run)return;SX.run=false;clearInterval(SX.iv);const m=SX.master;
 if(c&&m){const T=c.currentTime;m.gain.cancelScheduledValues(T);m.gain.setValueAtTime(m.gain.value,T);m.gain.linearRampToValueAtTime(0,T+(fade||1.5))}
 const old=SX.on;SX.on={};setTimeout(()=>{Object.values(old).forEach(o=>{o.nodes.forEach(n=>{try{n.stop&&n.stop()}catch(e){}try{n.disconnect()}catch(e){}});try{o.g.disconnect()}catch(e){}});try{m&&m.disconnect()}catch(e){}},(fade||1.5)*1000+300);
 scSession(false);scUI()}
// sleep timer: the last minute fades out slowly
function scTick(){if(!SX.run)return;if(SX.end){const left=SX.end-Date.now(),c=MD.ctx;
  if(left<=60000&&!SX.faded&&c){SX.faded=true;const T=c.currentTime;SX.master.gain.cancelScheduledValues(T);SX.master.gain.setValueAtTime(SX.master.gain.value,T);SX.master.gain.linearRampToValueAtTime(0,T+Math.max(1,left/1000))}
  if(left<=0){scStop(.5);return}}
 const e=document.getElementById('sctime');if(e)e.textContent=SX.end?scLeft():''}
const scLeft=()=>{const s=Math.max(0,Math.round((SX.end-Date.now())/1000));return 'Stops in '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
// lock-screen controls, and a silent track that helps keep sound going with the screen off
function scSession(on){try{if(on){if(!SX.el){SX.el=new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=');SX.el.loop=true}SX.el.play().catch(()=>{});
  if('mediaSession'in navigator){navigator.mediaSession.metadata=new MediaMetadata({title:'Soundscape',artist:'Littlespring',artwork:[{src:'icon-192.png',sizes:'192x192',type:'image/png'}]});navigator.mediaSession.setActionHandler('pause',()=>scStop());navigator.mediaSession.setActionHandler('play',()=>{scPlay();scUI()});navigator.mediaSession.setActionHandler('stop',()=>scStop());navigator.mediaSession.playbackState='playing'}}
 else{SX.el&&SX.el.pause();if('mediaSession'in navigator)navigator.mediaSession.playbackState='paused'}}catch(e){}}
function scSet(id,v){const M=scMix();v=Math.max(0,Math.min(1,+v||0));if(v>0)M[id]=v;else delete M[id];st.settings.mixName='';save();
 if(SX.run){if(v>0&&!SX.on[id])scOn(id,v);else if(v>0){const c=MD.ctx,g=SX.on[id].g;g.gain.cancelScheduledValues(c.currentTime);g.gain.setTargetAtTime(v,c.currentTime,.1)}else scOff(id);if(!Object.keys(M).length)scStop()}}
function scLoad(m,name){const was=SX.run;if(was)scStop(.8);st.settings.mix={...m};st.settings.mixName=name||'';save();setTimeout(()=>{scPlay();scUI()},was?900:0)}

/* the page: Mind → Sounds */
function vSounds(){const M=scMix(),S=st.settings,on=Object.keys(M).filter(k=>M[k]>0),T=+S.mixTimer||0,mine=S.mixes||[],vo=S.scVolOpen!==false;
 const tm=[[0,'Off'],[15,'15 min'],[30,'30 min'],[45,'45 min'],[60,'1 hr'],[90,'1½ hr'],[120,'2 hr']];
 // the player sticks to the top while you scroll, so you can add sounds and adjust them in one place
 $('#bodyc').innerHTML=`<div class="card scbar" id="scnow"><div class="scbar1"><button class="pri scpl" data-act="scplay" ${on.length?'':'disabled'} aria-label="${SX.run?'Stop':'Play'}">${SX.run?'■':'▶'}</button>
  <div class="scsum"><b>${SX.run?'Playing':'Your mix'}</b><span class="lab">${on.length?esc(S.mixName?t(S.mixName):on.map(scName).join(' · ')):'Tap sounds below to start a mix'}</span><span class="lab" id="sctime" aria-live="polite">${SX.run&&SX.end?scLeft():''}</span></div>
  <label class="sctm"><span aria-hidden="true">⏱</span><select id="sctm" aria-label="Sleep timer, fades out at the end">${tm.map(([v,l])=>`<option value="${v}" ${T===v?'selected':''}>${v?l:'No timer'}</option>`).join('')}</select></label></div>
  <div class="row scbar2"><span class="lab" aria-hidden="true">🔊</span><input type="range" id="scmv" min="0.05" max="1" step="0.05" value="${scMaster()}" style="flex:1" aria-label="Overall volume">
   ${on.length?`<button class="ghost scmini" data-act="scsave" aria-label="Save this mix" title="Save this mix">💾</button><button class="ghost scmini" data-act="scclear" aria-label="Clear the mix" title="Clear">🗑</button><button class="ghost scvt" data-act="scvol" aria-expanded="${vo}" aria-label="Volume of each sound">🎚 ${on.length} ${vo?'▴':'▾'}</button>`:''}</div>
  ${on.length&&vo?`<div class="scon">${on.map(id=>`<div class="scrow on"><span class="scnm">${esc(scName(id))}</span><input type="range" class="scv" data-id="${id}" min="0.05" max="1" step="0.05" value="${M[id]}" aria-label="${esc(scName(id))} volume"><button class="ghost scx" data-act="sctog" data-id="${id}" aria-label="Remove ${esc(scName(id))}">✕</button></div>`).join('')}
</div>`:''}</div>
 <h3 class="sch">Ready-made mixes</h3><div class="scmixes scroll-x">${SCMIX.map(([e,n,m],i)=>`<button class="scmix" data-act="scpreset" data-i="${i}" aria-pressed="${S.mixName===n}"><span aria-hidden="true">${e}</span><b>${esc(n)}</b></button>`).join('')}${mine.map((x,i)=>`<button class="scmix mine" data-act="scmine" data-i="${i}" aria-pressed="${S.mixName===x.n}"><span aria-hidden="true">💾</span><b>${esc(x.n)}</b></button>`).join('')}</div>
 ${mine.length?`<details class="scmine"><summary class="lab">Manage my mixes</summary>${mine.map((x,i)=>`<div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:6px;padding:2px 0"><span>${esc(x.n)}</span><button class="ghost" data-act="scdel" data-i="${i}" aria-label="Delete ${esc(x.n)}">✕</button></div>`).join('')}</details>`:''}
 ${SCG.map(([g,e,l])=>`<h3 class="sch">${e} ${esc(l)}</h3><div class="scchips">${(g==='sleep'?SLEEPPICK.map(i=>SCAPES.find(s=>s[0]===i)).filter(Boolean):SCAPES.filter(s=>s[2]===g)).map(s=>`<button class="scchip" data-act="sctog" data-id="${s[0]}" aria-pressed="${(M[s[0]]||0)>0}">${esc(s[1])}</button>`).join('')}</div>`).join('')}
 <details class="card" style="margin-top:14px"><summary><b>Sound credits</b></summary><p class="lab">Recordings are free to use (CC0, public domain, Pixabay or CC BY). Thank you to the people who shared them.</p>${SCAPES.filter(s=>s[3]!=='gen'&&!s[4]?.startsWith('Made')).map(s=>`<p class="lab" style="margin:4px 0">${esc(s[1])}: ${esc(s[4]||SC_CREDIT_DEF)}</p>`).join('')}<p class="lab" style="margin:4px 0">Noise, binaural tones and the Littlespring singing bowls: made by Littlespring.</p></details>`}
function scUI(){if(tab==='body'&&bodyMode==='sounds'){const y=scrollY;vSounds();scrollTo(0,y)}}
V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act^=sc]');if(!b)return;const a=b.dataset.act,S=st.settings;
 if(a==='scplay'){SX.run?scStop():scPlay();scUI();return}
 if(a==='sctog'){const id=b.dataset.id,M=scMix(),v=M[id]>0?0:(SX.last&&SX.last[id])||.6;SX.last=SX.last||{};if(M[id])SX.last[id]=M[id];scSet(id,v);if(v>0&&!SX.run)scPlay();scUI();return}
 if(a==='scvol'){S.scVolOpen=!(S.scVolOpen!==false);save();scUI();return}
 if(a==='sctimer'){S.mixTimer=+b.dataset.v;save();if(SX.run){SX.end=S.mixTimer?Date.now()+S.mixTimer*60000:0;SX.faded=false;const c=MD.ctx;if(c){SX.master.gain.cancelScheduledValues(c.currentTime);SX.master.gain.setValueAtTime(scMaster(),c.currentTime)}}scUI();return}
 if(a==='scpreset'){const p=SCMIX[+b.dataset.i];scLoad(p[2],p[1]);scUI();return}
 if(a==='scmine'){const p=(S.mixes||[])[+b.dataset.i];if(p)scLoad(p.m,p.n);scUI();return}
 if(a==='scdel'){const U=snap();S.mixes.splice(+b.dataset.i,1);save();scUI();U('Mix deleted');return}
 if(a==='scclear'){scStop();S.mix={};S.mixName='';save();scUI();return}
 if(a==='scsave'){const box=document.getElementById('scsavef');if(box){box.remove();return}(b.closest('.scbar2')||b).insertAdjacentHTML('afterend',`<form id="scsavef" class="row" style="gap:6px;width:100%;flex-wrap:nowrap;margin-top:6px"><input id="scname" placeholder="Name this mix" aria-label="Mix name" maxlength="40" style="flex:1"><button class="pri">Save</button></form>`);document.getElementById('scname').focus();return}});
V0.addEventListener('submit',ev=>{if(ev.target.id!=='scsavef')return;ev.preventDefault();const n=(document.getElementById('scname').value||'').trim()||'My mix',S=st.settings;S.mixes=S.mixes||[];S.mixes.push({n:n.slice(0,40),m:{...scMix()}});S.mixName=n;save();toast('Saved “'+n+'”');scUI()});
V0.addEventListener('input',ev=>{const t=ev.target;if(t.classList&&t.classList.contains('scv')){scSet(t.dataset.id,t.value);return}
 if(t.id==='sctm'){const S=st.settings;S.mixTimer=+t.value;save();if(SX.run){SX.end=S.mixTimer?Date.now()+S.mixTimer*60000:0;SX.faded=false;const c=MD.ctx;if(c){SX.master.gain.cancelScheduledValues(c.currentTime);SX.master.gain.setValueAtTime(scMaster(),c.currentTime)}}scTick();return}
 if(t.id==='scmv'){st.settings.mixVol=+t.value;save();if(SX.run&&!SX.faded){const c=MD.ctx;SX.master.gain.cancelScheduledValues(c.currentTime);SX.master.gain.setTargetAtTime(+t.value,c.currentTime,.1)}}});

/* Mind → Sounds tab, and the same sounds as meditation and yoga backgrounds */
{const i=SUBS.body.findIndex(x=>x.bm==='sleep');SUBS.body.splice(i+1,0,{p:'body',l:'Sleep sounds',bm:'sounds'})}
// Sleep sounds lives in Body, next to Sleep (old links to Mind › Sleep sounds still land here)
{const _vb=vBody;vBody=function(){if(bodyMode!=='sounds')return _vb.apply(this,arguments);$('#view').innerHTML=`<div class="wrap"><h1>Sleep sounds</h1><div id="bodyc"></div></div>`;vSounds()}}
{const _vm=vMindTab;vMindTab=function(){if(mindMode!=='sounds')return _vm();mindMode='med';bodyMode='sounds';setTimeout(()=>go('body'),0);return _vm()}}
// meditation/yoga background choices: your mix and the favourites from the library (old ones map to the closest new one)
MSOUNDS.splice(0,MSOUNDS.length,['none','Silence'],['mix','My sounds mix'],['nightrain','Spring night rain'],['waves','Waves on the shore'],['mstream','Mountain stream'],['birds','Forest birds'],['windtrees2','Wind in the trees'],['fireplace','Fireplace'],['bowls','Singing bowls'],['bowlsing','Bowl singing around the rim'],['bowlcrystalsing','Crystal bowl singing'],['bowlsleep','Low bowl hum for sleep'],['bowltrio','Three bowls, one at a time'],['voices','Ethereal voices'],['choir','Soft choir'],['brown','Brown noise']);
const MSMAP={rain:'nightrain','light-rain':'nightrain','rain-window':'rainwin',thunder:'storm2',ocean:'waves',stream:'mstream',forest:'birds',wind:'windtrees2',crickets:'frogs',drone:'voices'};
{const s=st.settings;if(MSMAP[s.medSnd])s.medSnd=MSMAP[s.medSnd];if(MSMAP[s.yogaSnd])s.yogaSnd=MSMAP[s.yogaSnd]}
{const _ss=soundStart;soundStart=function(kind,synthOnly){kind=MSMAP[kind]||kind;if(kind!=='mix'&&!(SCAPE[kind]&&kind!=='brown'))return _ss(kind,synthOnly);
 const c=mctx();if(!c)return;if(SX.run)scStop(.6);const t=c.currentTime,master=c.createGain();master.gain.setValueAtTime(0,t);master.gain.linearRampToValueAtTime(+st.settings.medVol||.6,t+4);master.connect(c.destination);MD.nodes.push(master);
 const M=kind==='mix'?{...scMix()}:{[kind]:.8},alive=()=>MD.nodes.includes(master);if(kind==='mix'&&!Object.keys(M).length){M.nightrain=.7}
 Object.entries(M).forEach(([id,v])=>{const g=c.createGain();g.gain.value=v;g.connect(master);MD.nodes.push(g);const N=[];scNode(id,c,g,N,alive);const push=setInterval(()=>{if(!alive()){clearInterval(push);N.forEach(n=>{try{n.stop&&n.stop()}catch(e){}})}},1000);MD.nodes.push(...N)})}}
// Body → Sleep: a shortcut to sleep sounds
{const _vs=vSleep;vSleep=function(){_vs();const b=document.getElementById('bodyc');if(b)b.insertAdjacentHTML('afterbegin',`<div class="card row" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:nowrap"><div><b>🎧 Sleep sounds</b><div class="lab">Rain, waves, fans and more, with a timer that fades out.</div></div><button class="pri" data-act="scgo" style="flex:none">Open</button></div>`)}}
V0.addEventListener('click',ev=>{if(ev.target.closest('[data-act=scgo]')){bodyMode='sounds';go('body');scrollTo(0,0)}});

// the player sticks just under the page's tab chips
{const setH=()=>{const n=document.getElementById('subnav');document.documentElement.style.setProperty('--subH',(n?n.offsetHeight:0)+'px')};addEventListener('resize',setH);{const _r=render;render=function(){const x=_r.apply(this,arguments);try{setH()}catch(e){}return x}}setTimeout(setH,500)}
