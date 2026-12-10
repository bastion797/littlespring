/* Fun things: the week in review on Hub too, a garden that shows your real weather,
   Sprig watering the garden when you hit your water goal, and the same little sound and buzz for every check-off. */

/* ---------- your week in review: also on Hub → Overview any day (it lives in garden.js) ---------- */
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(tab==='hub'&&hubMode==='over'&&!document.querySelector('#view .recapcard')&&typeof recapOpen==='function'){const c=document.querySelector('#view .gcard')||document.querySelector('#view .wrap .card');
 if(c)c.insertAdjacentHTML('afterend',`<button class="card recapcard" data-act="recap"><span class="rc-sprig" aria-hidden="true" style="font-size:28px">📖</span><span style="flex:1;text-align:left"><b>Your week in review</b><span class="lab" style="display:block">Your highlights as a story you can share</span></span><span aria-hidden="true">▶</span></button>`)}}catch(e){}return r}}
/* ---------- a garden with your real weather ---------- */
const WXC=c=>c==null?null:c>=95?'storm':c>=71&&c<=77||c===85||c===86?'snow':c>=51&&c<=67||c>=80&&c<=82?'rain':c>=45&&c<=48?'fog':c>=2&&c<=3?'cloud':'clear';
async function wxGet(force){const S=st.settings;if(!S.gWeather||!S.gLoc)return null;const W=S.gWx;if(!force&&W&&Date.now()-W.at<45*6e4)return W;
 try{const r=await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${S.gLoc.lat}&longitude=${S.gLoc.lon}&current=weather_code,temperature_2m,is_day&temperature_unit=${S.unit==='kg'?'celsius':'fahrenheit'}`);const j=await r.json();const c=j.current||{};S.gWx={at:Date.now(),code:c.weather_code,t:Math.round(c.temperature_2m),day:c.is_day,k:WXC(c.weather_code)};save0();return S.gWx}catch(e){return W||null}}
async function wxOn(){if(!navigator.geolocation){toast('Location isn’t available here');return}
 navigator.geolocation.getCurrentPosition(async p=>{st.settings.gLoc={lat:Math.round(p.coords.latitude*10)/10,lon:Math.round(p.coords.longitude*10)/10};st.settings.gWeather=true;save();await wxGet(true);render();toast('The garden now shows your weather')},()=>{toast('Allow location to match the weather');render()},{maximumAge:36e5,timeout:15000})}
function wxFX(k){if(!k||k==='clear'||k==='fog'||k==='cloud')return k==='cloud'||k==='fog'?`<div class="wx wx-${k}" aria-hidden="true"></div>`:'';const n=k==='snow'?40:60;
 return`<div class="wx wx-${k}" aria-hidden="true">${Array.from({length:n},(_,i)=>`<i style="left:${(i*37)%100}%;animation-delay:${-((i*0.37)%2.5).toFixed(2)}s;animation-duration:${k==='snow'?(4+(i%5)*.6).toFixed(1):(0.6+(i%4)*.12).toFixed(2)}s"></i>`).join('')}</div>`}
function wxCardHTML(){const S=st.settings,W=S.gWx;return`<div class="card wxcard"><label class="row" style="gap:8px;flex-wrap:nowrap"><input type="checkbox" id="gwx" ${S.gWeather?'checked':''} style="width:22px;min-height:22px"><span><b>🌦️ Match my weather</b><span class="lab" style="display:block">${S.gWeather&&W?`Now: ${W.t}° and ${({clear:'clear',cloud:'cloudy',rain:'raining',snow:'snowing',storm:'stormy',fog:'foggy'})[W.k]||'—'}. `:''}Rain, snow, clouds and storms show in the garden. Uses your rough location (to about 10 km), sent only to the free Open-Meteo weather service.</span></span></label></div>`}
document.addEventListener('change',e=>{if(e.target.id==='gwx'){if(e.target.checked)wxOn();else{st.settings.gWeather=false;save();render()}}});
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(tab==='garden'){const P=document.querySelector('#view .gpanel[data-area=main]');const S=st.settings;
 if(P&&!P.querySelector('.wx')&&S.gWeather&&S.gWx){P.insertAdjacentHTML('beforeend',wxFX(S.gWx.k))}
 if(P&&!P.querySelector('.gwater')&&typeof waterOn==='function'&&waterOn()>=waterGoal()){P.insertAdjacentHTML('beforeend','<div class="gwater" aria-hidden="true"><span>🚿</span>'+Array.from({length:8},(_,i)=>`<i style="left:${10+i*5}%;animation-delay:${i*.18}s"></i>`).join('')+'</div>')}
 if(!document.querySelector('#view .wxcard')){const c=document.querySelectorAll('#view .wrap .card');const last=[...c].find(x=>/Garden look/.test(x.textContent))||c[c.length-1];if(last)last.insertAdjacentHTML('afterend',wxCardHTML())}
 if(S.gWeather&&(!S.gWx||Date.now()-S.gWx.at>45*6e4))wxGet().then(w=>{if(w&&tab==='garden'){const p=document.querySelector('#view .gpanel[data-area=main] .wx');if(p)p.remove();render()}})}}catch(e){}return r}}
// Sprig waters the garden when you reach your water goal
{const _w=waterAdd;waterAdd=function(n,d){const before=waterOn(d);const r=_w.apply(this,arguments);try{const g=waterGoal();if((!d||d===today())&&before<g&&waterOn(d)>=g){setTimeout(()=>{toast('🚿 Water goal! Sprig watered the garden');try{sfx('sfx-water',.6)}catch(e){}},300)}}catch(e){}return r}}

/* ---------- the same small sound and buzz for every check-off ---------- */
const TICKS='[data-act=gtog],[data-act=tdwater],[data-act=meat],[data-act=slsave],[data-act=fqcopy],[data-act=fqusual],[data-act=jpin],[data-act=gsdo],[data-act=gbought],.gi[data-gid] .gn';
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest(TICKS);if(!t||!t.closest('#view'))return;try{buzz(10)}catch(x){}try{if(st.settings.appSnd!==false&&!/gtog|gn/.test(t.dataset.act||t.className||''))sfx('sfx-task',.35);else if(st.settings.appSnd!==false)sfx('sfx-tick',.3)}catch(x){}},true);

/* widget and shortcut links: #sounds opens Sleep sounds */
function goSounds(){if(location.hash==='#sounds'){mindMode='sounds';go('mind')}}
addEventListener('hashchange',goSounds);setTimeout(goSounds,600);
