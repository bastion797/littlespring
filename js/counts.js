/* Littlespring · Anonymous usage counts (14.11). Off unless you turn it on (Me › Your data and privacy, or the one-time
   card on Home). When on, the app adds 1 to a few public tally counters, at most once a day per counter:
   that a device opened the app today or this month, which kind of device (Android app, iPhone, PC app, web), the app's
   language and which main areas were opened (Train, Eat, Body, Mind, Hub, Garden). Nothing else: no health data, no
   numbers you logged, no ID, no cookie, no ads or tracking companies. The counters live on Abacus
   (abacus.jasoncameron.dev), a free open-source counting service that only stores the totals. counts.html shows them.
   Only the real web address counts (bastion797.github.io), so tests and copies of the app never send anything. */

const CNT_API='https://abacus.jasoncameron.dev/hit/littlespring-app/';
const CNT_LIVE=location.hostname==='bastion797.github.io';
const CNT_AREAS={workout:'train',library:'train',history:'train',timer:'train',plan:'train',progress:'train',meals:'eat',food:'eat',body:'body',mind:'mind',hub:'hub',garden:'garden'};
const cntOn=()=>!!(st&&st.settings&&st.settings.counts===1);
function cntPlat(){if(typeof NATIVE!=='undefined'&&NATIVE)return'android';if(typeof IOS!=='undefined'&&IOS)return'iphone';
 const inst=window.matchMedia&&matchMedia('(display-mode: standalone)').matches,phone=/Android|Mobi/i.test(navigator.userAgent||'');
 return inst&&!phone?'pc':phone?'webphone':'webcomputer'}
// what was already counted on this device (kept outside your data: only dates and area names)
function cntSeen(){try{return JSON.parse(localStorage.getItem('ls_cnt')||'{}')}catch(e){return{}}}
function cntHit(k){const url=CNT_API+k;if(window.__cntSent)__cntSent.push(k);if(!CNT_LIVE)return;
 try{fetch(url,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',keepalive:true}).catch(()=>{})}catch(e){}}
function cntTick(){if(!cntOn()||!navigator.onLine)return;const d=today(),m=d.slice(0,7),S=cntSeen(),out=[];
 if(S.d!==d){out.push('day.'+d);S.d=d;S.a=[]}
 if(S.m!==m){const lang=typeof I18L!=='undefined'&&/^[a-z]{2}$/.test(I18L)?I18L:'en';out.push('month.'+m,'plat.'+m+'.'+cntPlat(),'lang.'+m+'.'+lang);S.m=m}
 const a=typeof tab!=='undefined'&&CNT_AREAS[tab];if(a&&!(S.a||[]).includes(a)){(S.a=S.a||[]).push(a);out.push('area.'+m+'.'+a)}
 if(!out.length)return;try{localStorage.setItem('ls_cnt',JSON.stringify(S))}catch(e){return}
 out.forEach(cntHit)}
function cntSet(on,quiet){st.settings.counts=on?1:0;save();try{localStorage.removeItem('ls_cnt')}catch(e){}if(on){cntTick();toast('Thank you! Counts are on 💚')}else if(!quiet)toast('Counts are off');render()}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{cntTick()}catch(e){}return r}}

// Me › Your data and privacy: the switch
function cntHTML(){const on=cntOn();return`<div class="lab priv-h">Help improve Littlespring</div><label class="row cntrow" style="gap:10px;flex-wrap:nowrap;align-items:flex-start"><input type="checkbox" id="cnton" ${on?'checked':''} style="width:22px;min-height:22px;margin-top:2px"><span><b>Share anonymous usage counts</b><span class="lab" style="display:block">Adds 1 to a few public tallies, at most once a day: that the app was opened, the kind of device, its language and which areas you opened (like Eat or Mind). Never any health data, numbers you logged or anything that identifies you. Off unless you turn it on.</span></span></label>`}
function cntPrivRow(){return cntOn()?['📊','Usage counts','Once a day: +1 on a few public tallies (app opened, kind of device, language, areas you opened) at Abacus, a free counting service. It sees your IP address like any website, but keeps only the totals. No health data, nothing that identifies you.']:null}
document.addEventListener('change',e=>{if(e.target.id==='cnton')cntSet(e.target.checked)});

// Home: asks once, after you've used the app for a while, never at the same time as the sync tip
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{const S=st.settings;if(tab==='home'&&S.counts===undefined&&!S.cntAsked&&(sessions().length+st.food.length)>=10&&!document.querySelector('#view .syhint,#view .cntask')){
 const t=document.querySelector('#view .todaycard');if(t)t.insertAdjacentHTML('afterend',`<div class="card cntask"><div class="row" style="gap:10px;flex-wrap:nowrap"><span style="font-size:26px" aria-hidden="true">📊</span><span style="flex:1"><b>Help improve Littlespring?</b><span class="lab" style="display:block">Share anonymous counts, like how many people opened the app today and which areas they use. Never any health data or anything about you. You can change this in Me › Your data and privacy.</span></span></div><div class="row" style="gap:8px;margin-top:8px"><button class="pri" data-act="cntyes">Yes, share counts</button><button class="ghost" data-act="cntno">No thanks</button></div></div>`)}}catch(e){}return r}}
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=cntyes],[data-act=cntno]');if(!b)return;st.settings.cntAsked=1;cntSet(b.dataset.act==='cntyes',true)});
