/* Android app: a media player in the notification shade and on the lock screen while sleep sounds, meditation
   or yoga play, and sounds that keep going when you leave the app or turn the screen off (app build 28+).
   On a computer, Chrome's media button (and the keyboard's media keys) control sleep sounds the same way. */
const MP={on:false,sig:''};
// 14.7: the player in the notification shade speaks the app's language
const mpT=x=>typeof t==='function'?t(x):x;
function mpWhat(){if(typeof SX!=='undefined'&&(SX.run||MP.slPaused)){const n=Object.keys(scMix()).filter(k=>scMix()[k]>0).map(scName);return{title:mpT('Sleep sounds'),text:n.slice(0,3).join(', ')+(n.length>3?' +'+(n.length-3):''),playing:!!SX.run,bg:JSON.stringify({k:'mix',mix:scMix(),vol:scMaster(),end:SX.run?SX.end:0})}}
 if(typeof YG!=='undefined'&&YG){const s=YG.steps[YG.i];return{title:mpT('Yoga')+' · '+mpT((YG.f&&YG.f.name)||'Flow'),text:s?mpT(s.n)+(s.side?' · '+mpT(s.side):''):'',playing:!YG.paused}}
 if(typeof MD!=='undefined'&&MD.run)return{title:mpT('Meditation · {n} min').replace('{n}',MD.len),text:mpT(MD.paused?'Paused':'Breathe and relax'),playing:!MD.paused};
 // night mode with a mix picked: the player waits, paused, so you can press play without opening the app
 if(mpNight()){const n=Object.keys(scMix()).filter(k=>scMix()[k]>0).map(scName);return{title:mpT('Sleep sounds'),text:n.slice(0,3).join(', ')+(n.length>3?' +'+(n.length-3):''),playing:false,bg:JSON.stringify({k:'mix',mix:scMix(),vol:scMaster(),end:0})}}
 if(typeof AMB!=='undefined'&&AMB.on&&ambBg()&&!document.getElementById('nightscr'))return{title:mpT('Ambient music'),text:'',playing:!AMB.user,bg:JSON.stringify({k:'amb',vol:ambVol()})};return null}
function mpNight(){const on=typeof nightSt!=='undefined'&&nightSt&&nightSt.on;if(!on)MP.nightOff=false;return!!on&&!nightSt.ringing&&!MP.nightOff&&Object.values(scMix()).some(v=>v>0)}
function mpSync(){if(!(typeof NATIVE!=='undefined'&&NATIVE))return;const w=mpWhat(),sig=JSON.stringify(w);if(sig===MP.sig)return;MP.sig=sig;
 if(w){MP.on=true;nat('LSExtras','mediaShow',w).catch(e=>{if(typeof dbgAdd==='function')dbgAdd('warn','Media player needs the newest Android app: '+(e&&e.message||e))})}
 else if(MP.on){MP.on=false;nat('LSExtras','mediaHide').catch(()=>{})}}
setInterval(mpSync,1500);
const mpIdle=()=>!(typeof SX!=='undefined'&&(SX.run||MP.slPaused))&&!(typeof YG!=='undefined'&&YG)&&!(typeof MD!=='undefined'&&MD.run);
// taps in the notification or on the lock screen come back here
window.lsMedia=a=>{try{const idle=mpIdle();
 if(typeof SX!=='undefined'&&(SX.run||MP.slPaused)){MP.media=1;try{if(a==='pause'){scStop(.6);MP.slPaused=true}else if(a==='stop'){MP.slPaused=false;MP.nightOff=true;scStop(.6)}else if(a==='play'){MP.slPaused=false;scPlay()}}finally{MP.media=0}}
 else if(typeof YG!=='undefined'&&YG){if(a==='stop')yFinish();else if((a==='pause')!==!!YG.paused){const b=document.querySelector('[data-act=ypause]');if(b)b.click();else{if(YG.paused){YG.end=Date.now()+YG.paused;YG.paused=0;soundStart(st.settings.yogaSnd||'drone')}else{YG.paused=Math.max(1,YG.end-Date.now());soundStop()}}}}
 else if(typeof MD!=='undefined'&&MD.run){if(a==='stop')medEnd(false);else if((a==='pause')!==!!MD.paused){const b=document.querySelector('[data-act=mpause]');if(b)b.click();else if(MD.paused){MD.end=Date.now()+MD.paused;MD.start=MD.end-MD.len*6e4;MD.paused=0;soundStart(MD.ov?MD.ov.snd:st.settings.medSnd||'medmix')}else{MD.paused=MD.end-Date.now();soundStop()}}}
 if(idle){if(mpNight()){if(a==='play')scPlay();else if(a==='stop')MP.nightOff=true}else if(typeof AMB!=='undefined'&&AMB.on){if(a==='stop')ambOn(false);else ambPause(a==='pause')}}
 try{nightScrShow()}catch(e){}
 MP.sig='';setTimeout(mpSync,300);if(typeof render==='function'&&['mind','body'].includes(tab))render()}catch(e){if(typeof dbgAdd==='function')dbgAdd('error','Media button: '+(e&&e.message||e))}};
// pausing from the lock screen keeps the player there so Play can start the mix again
{const _p=scPlay;scPlay=function(){const r=_p.apply(this,arguments);setTimeout(mpSync,200);return r}}
{const _s=scStop;scStop=function(){if(!MP.media)MP.slPaused=false;const r=_s.apply(this,arguments);setTimeout(mpSync,200);return r}}
// the music kept playing after the app was swiped away (SoundService's own small page, bgplay.html): take over from it
setTimeout(async()=>{if(!(typeof NATIVE!=='undefined'&&NATIVE))return;let r;try{r=await nat('LSExtras','mediaState')}catch(e){return}
 if(!r)return;let b={};try{b=JSON.parse(r.bg||'{}')}catch(e){}
 if(r.stopped==='amb'&&!AMB.on){st.settings.amb=false;save();return}
 if(!r.running||SX.run||AMB.on)return;
 if(b.k==='amb'&&st.settings.amb===true){ambOn(true);if(!r.playing)ambPause(true)}
 else if(b.k==='mix'&&r.playing){scPlay();SX.end=+b.end||0}
 else if(b.k==='mix')MP.slPaused=true;
 else nat('LSExtras','mediaHide').catch(()=>{});
 mpSync()},1500);
