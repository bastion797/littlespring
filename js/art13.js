/* Littlespring · Art pack 13 (12.79): pictures for the features added in 12.65–12.76.
   Each picture is added when its card or sheet appears, so the features' own code doesn't change.
   Also: the wake-up screen shown while the smart alarm rings. */
Object.assign(BIMG2,{lab:'lab',night:'night',steady:'steady',words:'words',pme:'pme',tn:'tn',fr2:'fr2',cheer:'cheer',fch:'fch',learn:'learn',sos:'sos',keep:'keep'});
Object.assign(EMO,{'👋':'wave','🍪':'cookie','🌧️':'rain','🌧':'rain','🖐️':'hand','🖐':'hand','🐢':'turtle','🌊':'ocean-wave','🌳':'tree'});
['wave','cookie','rain','hand','turtle','ocean-wave','tree'].forEach(n=>HAVE_EMO.add(n));
const A13=[ // [where, which picture, how big, put it before this child (optional)]
 ['#labcard','lab-notebook',150],
 ['#dstcard',()=>{const s=typeof dayStatus==='function'&&dayStatus()[today()];return s?'rest-day':''},140],
 ['.feelw','feelings',110],
 ['.appt-in','appointment',150,'.appt-bar+*'],
 ['.sprletter','letter',260],
 ['#pixcard','year-in-pixels',120],
 ['#nightcard','night-mode',150],
 ['#tnnext','therapy',220],
 ['#mtoffer','maintenance',150],
 ['#labsc','labs',140],
 ['#pksheet > *',()=>typeof pkRes!=='undefined'&&pkRes?(pkRes.kind==='cook'?'what-to-eat-cook':'what-to-eat-order'):'what-to-eat',200,'AFTER1'],
 ['#lsnsheet > *',el=>el.querySelector('.lsn-done')?'lesson-done':(el.querySelector('.lsnbar[aria-valuenow="0"]')&&!el.querySelector('.lsn-pic')?'lesson':''),170,'AFTER1'],
 ['#sossheet .soswave','craving-wave',420,'BEFORE'],
 ['#sossheet > *',()=>typeof sosS!=='undefined'&&sosS.p==='home'?'help-now':'',200,'AFTER1']];
function a13Apply(){for(const[sel,pic,w,at]of A13){document.querySelectorAll(sel).forEach(el=>{
 const n=typeof pic==='function'?pic(el):pic,host=at==='BEFORE'?el.parentNode:el;if(!host)return;
 const old=at==='BEFORE'?host.querySelector(':scope > img.still13'):el.querySelector(':scope > img.still13');
 if(!n){if(old)old.remove();return}
 if(old){if(old.dataset.n!==n){old.dataset.n=n;old.src=`img/art/still-${n}.webp`}return}
 const i=document.createElement('img');i.className='still13 no-print';i.dataset.n=n;i.src=`img/art/still-${n}.webp`;i.alt='';i.loading='lazy';i.decoding='async';i.style.maxWidth=w+'px';
 if(at==='BEFORE')host.insertBefore(i,el);else if(at==='AFTER1'){const f=el.firstElementChild;el.insertBefore(i,f?f.nextSibling:null)}else{const ref=at&&el.querySelector(':scope > '+at);el.insertBefore(i,ref||el.firstChild)}})}}
let a13Q=0;const a13Obs=new MutationObserver(()=>{if(a13Q)return;a13Q=requestAnimationFrame(()=>{a13Q=0;try{a13Apply();wakeShow()}catch(e){}})});
a13Obs.observe(document.body,{childList:true,subtree:true});
/* wake-up screen: while the smart alarm rings and the app is open */
function wakeShow(){const on=typeof nightSt!=='undefined'&&nightSt&&nightSt.ringing;let o=document.getElementById('wakeov');
 if(!on){if(o)o.remove();return}if(o)return;
 o=document.createElement('div');o.id='wakeov';o.setAttribute('role','dialog');o.setAttribute('aria-label','Good morning');
 o.innerHTML=`<img src="img/art/still-alarm.webp" alt=""><div class="wake-in"><h2>Good morning ☀️</h2><p>Time to wake up gently. Snooze is in the notification.</p><button class="pri wide" data-act="nightstop">I’m up</button></div>`;document.body.appendChild(o)}
document.addEventListener('click',e=>{if(e.target.closest('#wakeov [data-act=nightstop]')){const o=document.getElementById('wakeov');if(o)o.remove()}},true);
{const _np=nightPoll;nightPoll=async function(){const r=await _np.apply(this,arguments);try{wakeShow()}catch(e){}return r}}
