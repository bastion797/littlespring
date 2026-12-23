/* Littlespring · Ambient music (13.00). One gentle soundtrack for the whole app, the same on every tab.
   It's made live from soft chords and a slow, wandering melody over a quiet nature bed (birds, a stream, crickets, wind),
   using the app's own sounds, so there are no music files. The season picks the key and the feel; the time of day picks
   the tempo, the brightness and the nature sounds. Off by default; turned on from the top bar, Dewey's menu or Me › Settings.
   It steps aside for meditation, sleep sounds and night mode. Background play (st.settings.ambBg, on unless false) keeps it
   going when you switch tabs or leave the app; on Android it then has media controls (js/media2.js). iPhones can't do that. */
const AMB={on:false,ctx:null,master:null,wet:null,dry:null,bed:null,bedName:'',tmr:[],mood:null,paused:false,started:false};
// key notes (MIDI) and four chords per season
const AMBSEASON={
 spring:{scale:[60,62,64,67,69,72,74,76],chords:[[48,55,64,67],[45,52,60,64],[41,48,57,64],[43,50,59,62]],wave:'triangle'},
 summer:{scale:[62,64,66,69,71,74,76,78],chords:[[50,57,66,69],[47,54,62,66],[43,50,59,66],[45,52,61,64]],wave:'triangle'},
 autumn:{scale:[57,60,62,64,67,69,72,74],chords:[[45,52,60,64],[41,48,57,60],[48,55,64,67],[43,50,59,62]],wave:'sine'},
 winter:{scale:[65,67,69,72,74,77,79,81],chords:[[53,60,69,72],[50,57,65,69],[46,53,62,65],[48,55,64,67]],wave:'sine'}};
const AMBTIME={morning:{tempo:1,bright:2600,bed:'forest',mel:.75},day:{tempo:1.1,bright:3000,bed:'stream',mel:.8},sunset:{tempo:.85,bright:1900,bed:'stream',mel:.6},night:{tempo:.65,bright:1200,bed:'crickets',mel:.4}};
// winter's wind. The first one, 'wind' (wind on bushes), had small crackles; it's still used for meditation, and naming it here brings it back
const AMBWIND='wind-soft';
const ambMood=()=>{const s=typeof homeSeason==='function'?homeSeason():'spring',t=typeof homeTime==='function'?homeTime():'day';return{s,t,S:AMBSEASON[s]||AMBSEASON.spring,T:AMBTIME[t]||AMBTIME.day,bed:s==='winter'&&t!=='night'?AMBWIND:(AMBTIME[t]||AMBTIME.day).bed}};
const hz=m=>440*Math.pow(2,(m-69)/12);
const ambVol=()=>{const v=+st.settings.ambVol;return isFinite(v)&&v>=0&&v<=1?v:.4};
const ambCanBg=()=>!(typeof IOS!=='undefined'&&IOS);
const ambBg=()=>ambCanBg()&&st.settings.ambBg!==false;
// two Littlespring tabs open: only the one looked at last plays
const AMBTAB={seen:0,other:0,at:0,ch:null};
try{AMBTAB.ch=new BroadcastChannel('ls_amb');AMBTAB.ch.onmessage=e=>{AMBTAB.other=+e.data||0;AMBTAB.at=Date.now()}}catch(e){}
const ambElsewhere=()=>document.hidden&&AMBTAB.other>AMBTAB.seen&&Date.now()-AMBTAB.at<5000;
// sleep sounds paused from the lock screen keep the music quiet only during the night or while the app is away
const ambNight=()=>typeof nightSt!=='undefined'&&!!nightSt&&!!nightSt.on;
const ambSleep=()=>(typeof SX!=='undefined'&&SX.run)||(typeof MP!=='undefined'&&MP.slPaused&&(document.hidden||ambNight()));
// what the switches show: music paused from the phone's controls counts as off, so one tap brings it back
const ambShown=()=>AMB.on&&!AMB.user;
function ambBusy(){try{return AMB.user||(document.hidden&&!ambBg())||ambElsewhere()||ambSleep()||!!document.getElementById('nightscr')||(typeof MD!=='undefined'&&(MD.run||(MD.nodes&&MD.nodes.length)))}catch(e){return false}}

function ambStart(){if(AMB.started)return;const c=typeof mctx==='function'?mctx():null;if(!c)return;AMB.ctx=c;AMB.started=true;
 AMB.master=c.createGain();AMB.master.gain.value=0;const comp=c.createDynamicsCompressor();AMB.master.connect(comp);comp.connect(c.destination);
 // a soft room: a reverb made from fading noise
 const len=Math.floor(c.sampleRate*3.2),ir=c.createBuffer(2,len,c.sampleRate);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)}
 const rv=c.createConvolver();rv.buffer=ir;AMB.wet=c.createGain();AMB.wet.gain.value=.55;AMB.dry=c.createGain();AMB.dry.gain.value=.45;rv.connect(AMB.wet);AMB.wet.connect(AMB.master);AMB.dry.connect(AMB.master);AMB.rv=rv;
 AMB.mood=ambMood();ambChordLoop(0);ambMelLoop();ambBedSet();ambFade(true)}
function ambFade(up,quick){if(!AMB.master)return;const c=AMB.ctx,g=AMB.master.gain;g.cancelScheduledValues(c.currentTime);g.setValueAtTime(g.value,c.currentTime);g.linearRampToValueAtTime(up?ambVol()*.6:0,c.currentTime+(quick?.15:up?4:1.5))}
// a volume slider moved: heard right away, and both sliders (Settings and Dewey's menu) agree
function ambVolSet(v,from){st.settings.ambVol=Math.max(0,Math.min(100,+v||0))/100;save();if(AMB.on&&!AMB.paused)ambFade(true,true);
 document.querySelectorAll('[data-act=ambvol]').forEach(r=>{if(r!==from)r.value=Math.round(ambVol()*100)})}
function ambVoice(freq,t0,dur,peak,wave,bright,wet){const c=AMB.ctx,o=c.createOscillator(),o2=c.createOscillator(),f=c.createBiquadFilter(),g=c.createGain();
 o.type=wave;o2.type='sine';o.frequency.value=freq;o2.frequency.value=freq;o2.detune.value=7;f.type='lowpass';f.frequency.value=bright;
 g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(peak,t0+Math.min(dur*.4,3));g.gain.linearRampToValueAtTime(peak*.7,t0+dur*.7);g.gain.exponentialRampToValueAtTime(.0001,t0+dur);
 o.connect(f);o2.connect(f);f.connect(g);g.connect(AMB.dry);if(wet)g.connect(AMB.rv);o.start(t0);o2.start(t0);o.stop(t0+dur+.1);o2.stop(t0+dur+.1)}
function ambChordLoop(i){if(!AMB.on)return;const m=AMB.mood,len=10/m.T.tempo;
 if(!AMB.paused){const t0=AMB.ctx.currentTime+.05;m.S.chords[i%4].forEach((n,j)=>ambVoice(hz(n),t0+j*.08,len+3,j?.035:.05,m.S.wave,m.T.bright*.6,true))}
 AMB.tmr.push(setTimeout(()=>ambChordLoop(i+1),len*1000))}
let ambStep=2;
function ambMelLoop(){if(!AMB.on)return;const m=AMB.mood,gap=(1.8+Math.random()*2.8)/m.T.tempo;
 if(!AMB.paused&&Math.random()<m.T.mel){ambStep=Math.max(0,Math.min(m.S.scale.length-1,ambStep+[-2,-1,-1,0,1,1,2][Math.floor(Math.random()*7)]));
  const t0=AMB.ctx.currentTime+.05;ambVoice(hz(m.S.scale[ambStep]+12),t0,2.6,.03,'sine',m.T.bright,true);if(Math.random()<.2)ambVoice(hz(m.S.scale[Math.max(0,ambStep-2)]+12),t0+.35,2.2,.018,'sine',m.T.bright,true)}
 AMB.tmr.push(setTimeout(ambMelLoop,gap*1000))}
function ambBedSet(){const name=AMB.mood.bed;if(name===AMB.bedName)return;AMB.bedName=name;const c=AMB.ctx,old=AMB.bed;
 if(old){try{old.g.gain.cancelScheduledValues(c.currentTime);old.g.gain.setValueAtTime(old.g.gain.value,c.currentTime);old.g.gain.linearRampToValueAtTime(0,c.currentTime+3);setTimeout(()=>{try{old.s.stop()}catch(e){}},3200)}catch(e){}}
 if(typeof sndGet!=='function')return;sndGet(name).then(b=>{if(!AMB.on||AMB.bedName!==name)return;const s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.loop=true;g.gain.value=0;s.connect(g);g.connect(AMB.master);s.start();g.gain.linearRampToValueAtTime(.16,c.currentTime+4);AMB.bed={s,g}}).catch(()=>{})}
function ambOn(on){if(on&&AMB.on){st.settings.amb=true;save();ambPause(false);return}AMB.on=on;AMB.user=false;AMB.paused=false;if(on&&typeof mctx==='function')mctx();st.settings.amb=on;save();ambBtnSync();
 if(on){if(!AMB.started)ambStart();else{AMB.mood=ambMood();ambChordLoop(0);ambMelLoop();AMB.bedName='';ambBedSet();ambFade(true)}}
 else{AMB.tmr.forEach(clearTimeout);AMB.tmr=[];ambFade(false);if(AMB.bed){const b=AMB.bed;setTimeout(()=>{try{b.s.stop()}catch(e){}},1600);AMB.bed=null;AMB.bedName=''}}}
// follow the season and time of day; step aside for other sounds
function ambTick(){if(!document.hidden)AMBTAB.seen=Date.now();if(!AMB.on||!AMB.started)return;if(!document.hidden&&!ambNight()&&typeof MP!=='undefined')MP.slPaused=false;const busy=ambBusy();if(busy&&!AMB.paused){AMB.paused=true;ambFade(false)}else if(!busy&&AMB.paused){AMB.paused=false;ambFade(true)}
 const m=ambMood();if(m.s!==AMB.mood.s||m.t!==AMB.mood.t){AMB.mood=m;ambBedSet()}
 if(!AMB.paused&&AMBTAB.ch)AMBTAB.ch.postMessage(AMBTAB.seen)}
setInterval(ambTick,2000);
document.addEventListener('visibilitychange',()=>{AMBTAB.seen=Date.now();ambTick()});
// pause and play from the phone's media controls
function ambPause(p){AMB.user=p;if(!p)mctx();ambTick();ambBtnSync();if(p)setTimeout(()=>{if(AMB.user&&(document.hidden||typeof BG!=='undefined')&&!ambSleep()&&!MD.run)try{AMB.ctx.suspend()}catch(e){}},2500)}
// browsers only allow sound after a tap or key press
function ambArm(){if(st.settings.amb!==true||AMB.on)return;const go=()=>{removeEventListener('pointerdown',go,true);removeEventListener('keydown',go,true);if(st.settings.amb===true&&!AMB.on)ambOn(true)};addEventListener('pointerdown',go,true);addEventListener('keydown',go,true)}
setTimeout(ambArm,800);
// a phone's browser may refuse sound until a finger lifts, and a call can stop it: any tap wakes it again
['pointerup','click','keydown'].forEach(k=>addEventListener(k,()=>{if(AMB.on&&!AMB.paused&&AMB.ctx&&AMB.ctx.state!=='running')mctx()},true));

/* ---------- the top-bar button (big screens) and the setting ---------- */
const AMBI='<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/></svg>';
function ambBtnSync(){const b=document.getElementById('ambbtn');if(b){b.setAttribute('aria-pressed',String(ambShown()));b.title=ambShown()?'Ambient music on':'Ambient music off'}
 const q=document.getElementById('ambqa');if(q)q.setAttribute('aria-checked',String(ambShown()));const c=document.querySelector('#bigset [data-act=ambset]');if(c)c.checked=ambShown()}
function ambBtn(){if(document.getElementById('ambbtn'))return;const h=document.querySelector('header.top .wrap');if(!h)return;const s=h.querySelector('#gsearch,.gsearch,[data-act=uxsearch],button[aria-label*="Search"]');
 const b=document.createElement('button');b.id='ambbtn';b.className='ambbtn';b.type='button';b.setAttribute('aria-label','Ambient music');b.innerHTML=AMBI;b.addEventListener('click',()=>ambOn(!ambShown()));
 s&&s.parentNode?s.parentNode.insertBefore(b,s):h.appendChild(b);ambBtnSync()}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{ambBtn()}catch(e){}return r}}
// the same switch, and the volume, in Dewey's menu (and the + menu), on phones too
{const _q=qaRender;qaRender=function(){const r=_q.apply(this,arguments);try{if(qaMode==='menu'&&!(typeof qlOnly!=='undefined'&&qlOnly)&&!document.getElementById('ambqa')){const g=document.querySelector('#qabox .qagrid');
 if(g){g.insertAdjacentHTML('afterend',`<button type="button" id="ambqa" class="ambqa" role="switch">${AMBI}<span>Ambient music</span><i class="ambsw" aria-hidden="true"></i></button>
 <label class="ambqv"><span>Volume</span><input type="range" id="ambqv" min="0" max="100" step="5" value="${Math.round(ambVol()*100)}" data-act="ambvol" aria-label="Ambient music volume"></label>`);document.getElementById('ambqa').addEventListener('click',()=>ambOn(!ambShown()));
  // moving the slider while the music is off starts it, so you hear what you're setting
  document.getElementById('ambqv').addEventListener('input',e=>{ambVolSet(e.target.value,e.target);if(!ambShown()&&ambVol()>0)ambOn(true)});ambBtnSync()}}}catch(e){}return r}}
function ambSetHTML(){return`<label class="row" style="gap:8px;margin-top:10px;flex-wrap:nowrap"><input type="checkbox" data-act="ambset" ${st.settings.amb===true&&!AMB.user?'checked':''} style="width:22px;min-height:22px"><span><b>Ambient music</b><br><span class="lab">Soft music and nature sounds that change with the season and time of day. The same on every tab.</span></span></label>
 <label class="row" style="gap:8px;margin-top:6px;flex-wrap:nowrap"><span class="lab" style="min-width:4.5em">Volume</span><input type="range" min="0" max="100" step="5" value="${Math.round(ambVol()*100)}" data-act="ambvol" aria-label="Ambient music volume" style="flex:1"></label>${ambCanBg()?`
 <label class="row" style="gap:8px;margin-top:6px;flex-wrap:nowrap"><input type="checkbox" data-act="ambbgset" ${st.settings.ambBg!==false?'checked':''} style="width:22px;min-height:22px"><span><b>Background play</b><br><span class="lab">Music keeps playing when you switch tabs or leave the app. On Android, pause it from the notification or lock screen.</span></span></label>`:iosNote(IOS_SND)}`}
{const _l=layoutHTML;layoutHTML=function(){return`<div class="card" id="bigset"><b>Big screens and music</b>${typeof compactSetHTML==='function'?compactSetHTML():''}${ambSetHTML()}</div>`+_l.apply(this,arguments)}}
V0.addEventListener('change',e=>{const t2=e.target;if(t2.matches('[data-act=ambset]'))ambOn(t2.checked);else if(t2.matches('[data-act=ambbgset]')){st.settings.ambBg=t2.checked;save()}});
V0.addEventListener('input',e=>{const t2=e.target;if(t2.matches('[data-act=ambvol]'))ambVolSet(t2.value,t2)});
