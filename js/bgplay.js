/* Littlespring · the small page that keeps music going on Android after the app is swiped away (bgplay.html, opened by
   native SoundService.java). It holds none of your data: SoundService passes in only what was playing. It borrows the real
   players (js/ambient.js, js/scapes.js), so the few app pieces those files expect are stood in for here. */
var BG={k:''},st={settings:{},body:[]},NATIVE=false,IOS=false,tab='',bodyMode='',mindMode='',qaMode='';
var MD={run:false,nodes:[],ctx:null,prev:null},SUBS={body:[]},MSOUNDS=[];
var V0={addEventListener(){}},t=x=>x,esc=x=>String(x),save=()=>{},toast=()=>{},go=()=>{},$=s=>document.querySelector(s);
var render=()=>{},qaRender=()=>{},layoutHTML=()=>'',vBody=()=>{},vMindTab=()=>{},vSleep=()=>{},soundStart=()=>{};
function homeTime(){const h=new Date().getHours();return h>=5&&h<10?'morning':h>=10&&h<16?'day':h>=16&&h<19?'sunset':'night'}
function homeSeason(){const m=new Date().getMonth()+1;return m===12||m<=2?'winter':m<=5?'spring':m<=8?'summer':'autumn'}
function mctx(){try{MD.ctx=MD.ctx||new AudioContext({latencyHint:.1});MD.ctx.resume()}catch(e){}return MD.ctx}
var SNDF={};
function sndGet(n){const c=mctx();if(!SNDF[n])SNDF[n]=fetch('snd/'+n+'.mp3').then(r=>{if(!r.ok)throw new Error(r.status);return r.arrayBuffer()}).then(b=>c.decodeAudioData(b)).catch(e=>{delete SNDF[n];throw e});return SNDF[n]}
// b: what the app was playing, {k:'amb',vol} or {k:'mix',mix,vol,end}
function bgGo(b,playing){BG=b;if(b.k==='amb'){st.settings.ambVol=b.vol;ambOn(true);if(!playing)ambPause(true)}
 else if(b.k==='mix'){st.settings.mix=b.mix;st.settings.mixVol=b.vol;if(playing){scPlay();SX.end=+b.end||0}}}
window.lsMedia=a=>{if(BG.k==='amb'){if(a==='stop')ambOn(false);else ambPause(a==='pause')}
 else if(BG.k==='mix'){if(a==='play')scPlay();else scStop(.6)}};
// the sleep timer ran out: SoundService shows the player as paused
var bgWas=false;setInterval(()=>{if(BG.k!=='mix')return;if(bgWas&&!SX.run&&SX.end&&Date.now()>=SX.end&&window.LSBg)LSBg.ended();bgWas=SX.run},1000);
