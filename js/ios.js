/* Littlespring · on iPhone and iPad (Safari, or added to the Home Screen).
   Apple limits what web apps can do, so a few features work differently there. Nothing is removed:
   settings that can't work are greyed out with a note, and the rest say what to expect. */
const IOS_FAKE=(()=>{try{return localStorage.getItem('ls_debug')==='1'&&localStorage.getItem('ls_fakeios')||''}catch(e){return''}})(); // debug mode: pretend to be an iPhone
const IOS=!!IOS_FAKE||/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const IOS_HOME=IOS&&(IOS_FAKE?IOS_FAKE==='home':(navigator.standalone===true||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches)));
const IOS_VIB='vibrate' in navigator;
const IOS_DEV=/iPad/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)?'iPad':'iPhone';
// text in the app's language; {d} becomes iPhone or iPad, {add} the Home Screen steps
const IOS_ADD='In Safari, tap <b>Share</b> ⬆️, then <b>Add to Home Screen</b>, then <b>Add</b>.';
const D=x=>{const tr=s=>typeof t==='function'?t(s):s;return tr(x).split('{add}').join(tr(IOS_ADD)).split('{d}').join(IOS_DEV)};
const iosNote=(en,id)=>`<p class="lab iosnote"${id?` id="${id}"`:''}><span aria-hidden="true">📱</span> <span data-notr>${D(en)}</span></p>`;

// what's different, in one place (Me, at the top) and in Help
const IOS_LIST=[['🔊','Sounds and meditation audio stop if the screen locks or you switch apps. Keep Littlespring open (the screen can dim). Turn off the silent switch if you hear nothing.'],
 ['🔔','Reminders show only while Littlespring is open. For reminders when it’s closed, use the “Add … reminder” calendar buttons.','Reminders need Littlespring on your Home Screen first, and then show only while it’s open.'],
 ['🎤','Voice food logging uses Apple’s online dictation, so it’s off unless you allow online voice in Me → Settings. You can always tap the 🎤 on your keyboard instead.'],
 ['📳','Vibrations aren’t available: Apple doesn’t let web apps vibrate.'],
 ['💾','Automatic weekly backups aren’t available. Use <b>Share backup</b> in Me and save the file to Files or iCloud Drive.'],
 ['❤️','Apple Health, step counting, app lock and the home-screen widget are only in the Android app for now.']];
function iosAboutHTML(open){return`<details class="card" id="ioscard" ${open?'open':''}><summary style="cursor:pointer;min-height:40px;display:flex;align-items:center"><b data-notr>${D('📱 Using Littlespring on {d}')}</b></summary><div data-notr>
  ${IOS_HOME?'':`<p style="margin:8px 0">${D('<b>Add it to your Home Screen</b> so it opens like an app and your data stays safe. {add}')}</p>`}
  <p class="lab" style="margin:6px 0">${D('Everything else works the same. A few things are different because of Apple’s limits on web apps:')}</p>
  ${IOS_LIST.map(([e,a,b])=>`<p style="margin:6px 0"><span aria-hidden="true">${e}</span> ${D(!IOS_HOME&&b?b:a)}</p>`).join('')}</div></details>`}
// Home: a reminder to add it to the Home Screen while it's still a Safari tab
function iosInstallHTML(){return`<div class="card iosinstall"><div class="row" style="justify-content:space-between;align-items:flex-start;flex-wrap:nowrap;gap:8px"><div data-notr><b>${D('📲 Add Littlespring to your Home Screen')}</b>
 <p class="lab" style="margin:4px 0 0">${D('It opens full screen like an app, and Safari won’t clear your data. {add}')}</p></div><button class="ghost" data-act="iosx" aria-label="Hide this tip" style="flex:none">✕</button></div></div>`}
const IOS_SND='On {d}, sounds stop if the screen locks or you switch apps. Leave Littlespring open; the screen can dim. Turn off the silent switch if you hear nothing.';

function iosPatch(){if(!IOS)return;const V=document.getElementById('view');if(!V)return;
 if(tab==='home'&&!IOS_HOME&&!st.settings.iosTipHide&&!V.querySelector('.iosinstall')){const h=V.querySelector('.wrap')||V,first=h.querySelector('.card');if(first)first.insertAdjacentHTML('beforebegin',iosInstallHTML());else h.insertAdjacentHTML('beforeend',iosInstallHTML())}
 if((tab==='me'||tab==='help')&&!V.querySelector('#ioscard')){const h=V.querySelector('#langcard')||V.querySelector('.wrap .card');if(h)h.insertAdjacentHTML('beforebegin',iosAboutHTML(tab==='help'))}
 // settings that can't work here: greyed out with a note; the saved choice stays for other devices
 const bz=document.getElementById('buzzon');if(bz&&!IOS_VIB&&!bz.disabled){bz.disabled=true;bz.closest('label').style.opacity=.55;bz.closest('label').insertAdjacentHTML('afterend',iosNote('Not available on {d}: Apple doesn’t let web apps vibrate.'))}
 const ab=document.getElementById('autobk');if(ab&&!ab.disabled){ab.disabled=true;ab.closest('label').style.opacity=.55;ab.closest('.card').insertAdjacentHTML('beforeend',iosNote('Not available on {d}. Use <b>Share backup</b> above and save the file to Files or iCloud Drive.'))}
 // reminders
 const nb=V.querySelector('[data-act=webnon],[data-act=webnoff],[data-nfk]');if(nb&&!V.querySelector('#iosnf')){const c=nb.closest('.card');if(c)c.insertAdjacentHTML('beforeend',iosNote(IOS_HOME?'On {d}, reminders show only while Littlespring is open. For reminders when it’s closed, use the “Add … reminder” calendar buttons.':'To get reminders on {d}, add Littlespring to your Home Screen first. {add}','iosnf'))}
 // sounds: meditation, yoga and the mixer
 const mv=document.getElementById('mvol');if(mv&&!V.querySelector('#iosmed'))mv.closest('.row').insertAdjacentHTML('afterend',iosNote(IOS_SND,'iosmed'));
 const ys=V.querySelector('[data-act=ysnd]');if(ys&&!V.querySelector('#iosyoga'))ys.parentElement.insertAdjacentHTML('afterend',iosNote(IOS_SND,'iosyoga'));
 const sn=document.getElementById('scnow');if(sn&&!V.querySelector('#iossnd'))sn.insertAdjacentHTML('afterend',`<div id="iossnd" class="card">${iosNote(IOS_SND)}${'wakeLock' in navigator?`<label class="row" style="gap:8px;margin-top:6px;flex-wrap:nowrap"><input type="checkbox" id="iosawake" ${st.settings.mixAwake===false?'':'checked'} style="width:22px;min-height:22px"><span>Keep the screen on while sounds play (it can turn off again when the sleep timer ends)</span></label>`:''}</div>`);
 // voice: say how it works here
 const vc=document.getElementById('vcloud');if(vc&&!V.querySelector('#iosvoice'))vc.closest('label').insertAdjacentHTML('afterend',iosNote('On {d}, voice uses Apple’s online dictation, so it only works with this turned on. You can always tap the 🎤 on your keyboard instead.','iosvoice'))}

if(IOS){document.documentElement.classList.add('ios');
 {const _r=render;render=function(){const x=_r.apply(this,arguments);try{iosPatch()}catch(e){}return x}}
 V0.addEventListener('click',e=>{if(e.target.closest('[data-act=iosx]')){st.settings.iosTipHide=1;save();const c=document.querySelector('.iosinstall');if(c)c.remove()}});
 V0.addEventListener('change',e=>{if(e.target.id==='iosawake'){st.settings.mixAwake=e.target.checked;save();if(SX.run)iosWake(e.target.checked)}});
 // voice: on iPhone, point to the keyboard mic instead of a browser setting
 {const _l=listen;listen=function(onText,onEnd){if(!SR||(!webLocal&&st.settings.voiceCloud!==true)){toast(D(SR?'On {d}, voice uses Apple’s online dictation. Turn on online voice in Me → Settings, or tap the 🎤 on your keyboard.':'Tap the 🎤 on your keyboard to dictate instead.'));onEnd&&onEnd();return null}
  const r=_l(onText,onEnd);if(r){const oe=r.onerror;r.onerror=e=>{if(e&&/service-not-allowed|network|audio-capture/.test(e.error)){toast(D('Voice isn’t available right now. Tap the 🎤 on your keyboard to dictate instead.'));return}oe&&oe(e)}}return r}}
 // sounds: keep the screen awake while they play, and play even with the silent switch on
 let wl=null;window.iosWake=async on=>{try{if(on&&'wakeLock' in navigator&&st.settings.mixAwake!==false){if(!wl){wl=await navigator.wakeLock.request('screen');wl.addEventListener&&wl.addEventListener('release',()=>{wl=null})}}else if(!on&&wl){await wl.release();wl=null}}catch(e){}};
 const sess=k=>{try{if(navigator.audioSession)navigator.audioSession.type=k}catch(e){}};
 {const p=scPlay;scPlay=function(){sess('playback');const x=p.apply(this,arguments);if(SX.run)iosWake(true);return x}}
 {const s=scStop;scStop=function(){const x=s.apply(this,arguments);iosWake(false);if(!MD.run)sess('auto');return x}}
 {const a=soundStart;soundStart=function(){sess('playback');return a.apply(this,arguments)}}
 {const b=soundStop;soundStop=function(){const x=b.apply(this,arguments);if(!SX.run)sess('auto');return x}}
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&SX.run)iosWake(true)})}
