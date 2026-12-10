/* A voice that speaks: the counting voice for breathing and yoga, and the workout coach.
   The Android app speaks with the phone's own text-to-speech (app build 28+); browsers and iPhone use the built-in voice. */
const VC={natOk:null,last:'',lastT:0};
const vcLang=()=>{const l=typeof appLang==='function'?appLang():'en';return({en:'en-US',es:'es-US',pt:'pt-BR',fr:'fr-FR',de:'de-DE'})[l]||l};
async function vcNat(){if(VC.natOk!==null)return VC.natOk;if(!(typeof NATIVE!=='undefined'&&NATIVE)){return VC.natOk=false}try{const r=await nat('LSExtras','ttsInfo');VC.natOk=!!(r&&r.ok)}catch(e){VC.natOk=false}return VC.natOk}
// speak now; flush=true cuts off whatever was being said
async function vSay(t,flush=true,rate=1){if(!t)return;try{if(typeof I18N!=='undefined'&&I18N&&typeof sayT==='function')t=sayT(t)}catch(e){}
 if(await vcNat()){try{await nat('LSExtras','ttsSpeak',{text:String(t),lang:vcLang(),rate,flush});return}catch(e){}}
 try{const S=window.speechSynthesis;if(!S)return;if(flush)S.cancel();const u=new SpeechSynthesisUtterance(String(t));u.rate=1.05*rate;u.lang=vcLang();S.speak(u)}catch(e){}}
function vHush(){try{if(VC.natOk)nat('LSExtras','ttsStop').catch(()=>{})}catch(e){}try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}}
// the workout coach uses the same voice, so it works in the Android app too
{const _s=say;say=function(t){if(!st.settings.voice||!t)return;if(typeof NATIVE!=='undefined'&&NATIVE)return vSay(t);return _s.apply(this,arguments)}}
const countOn=()=>st.settings.countVoice!==false;
const VCNUM={en:['','one','two','three','four','five','six','seven','eight','nine','ten'],es:['','uno','dos','tres','cuatro','cinco','seis','siete','ocho','nueve','diez']};
const vcNumW=n=>(VCNUM[(typeof appLang==='function'?appLang():'en')]||VCNUM.en)[n]||String(n);

/* breathing (meditation and quick breathing): "Breathe in, two, three, four · Hold, two, three…" */
let vcBr=null;
setInterval(()=>{if(!countOn()||typeof MD==='undefined'||!MD.run||MD.paused||YG){vcBr=null;return}
 const kind=MD.ov?MD.ov.br:st.settings.medBr||'none';if(!kind||kind==='none')return;const el=Date.now()-MD.start;const B=breathPhase(kind,el);if(!B)return;
 const P={box:[4,4,4,4],'478':[4,7,8],calm:[5,5]}[kind],key=B.l+'|'+Math.floor(el/1000/((P||[]).reduce((a,b)=>a+b,0)||1));
 if(!vcBr||vcBr.k!==key){vcBr={k:key,said:1};vSay(B.l);return}
 const sec=(()=>{const d={box:{'Breathe in':4,'Hold':4,'Breathe out':4},'478':{'Breathe in':4,'Hold':7,'Breathe out':8},calm:{'Breathe in':5,'Breathe out':5}}[kind];return d&&d[B.l]})()||0,n=sec-B.left+1;
 if(n>vcBr.said&&n<=10){vcBr.said=n;vSay(vcNumW(n),false,1.1)}},200);

/* yoga: the pose (and which side) at the start, and a countdown for the last five seconds */
let vcYo=null;
setInterval(()=>{if(!countOn()||typeof YG==='undefined'||!YG||YG.paused){if(!YG)vcYo=null;return}
 const s=YG.steps[YG.i];if(!s)return;const left=Math.ceil((YG.end-Date.now())/1000);
 if(!vcYo||vcYo.i!==YG.i){vcYo={i:YG.i,c:99};vSay(`${s.n}${s.side?', '+s.side.toLowerCase():''}. ${s.sec} seconds.`);return}
 if(left<=5&&left>=1&&left<vcYo.c){vcYo.c=left;vSay(vcNumW(left),false,1.1)}},250);

/* the switch on the meditation and yoga pages */
function countVoiceHTML(){return`<label class="row cvtog" style="gap:8px;margin:8px 0 0"><input type="checkbox" id="cvon" ${countOn()?'checked':''} style="width:22px;min-height:22px"> 🗣️ Counting voice <span class="lab">(says each breath and counts)</span></label>`}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(!document.getElementById('cvon')){const m=document.querySelector('#view [data-act=mgo]'),yp=document.querySelector('#view [data-act=ypause]'),ys=document.querySelector('#view [data-act=ysnd]');if(m)m.insertAdjacentHTML('beforebegin',countVoiceHTML());else if(yp)yp.parentElement.insertAdjacentHTML('afterend',countVoiceHTML());else if(ys)ys.parentElement.insertAdjacentHTML('afterend',countVoiceHTML())}}catch(e){}return r}}
document.addEventListener('change',e=>{if(e.target.id==='cvon'){st.settings.countVoice=e.target.checked;save();if(!e.target.checked)vHush();else vSay('Counting voice on')}});
