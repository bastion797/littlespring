/* Littlespring · Big screens (web app and the PC app), 13.00.
   Wide windows get two side columns around the page:
   - on the right (1600 px and wider): Today at a glance — what's left today, quick buttons, the next workout and Dewey's tip.
   - on the left (2000 px and wider): a living painted scene for the area you're in. The sky follows the time of day,
     the land follows the season, with gentle movement (leaves, petals, snow, fireflies at night).
   The page itself keeps a comfortable width in between. Phones and small windows are unchanged.
   Art pack 18 paints a tall scene for each area and season; until then the scene is built from the Home art. */
const WAREA={home:'home',workout:'train',food:'eat',meals:'eat',body:'body',mind:'mind',hub:'hub',me:'me',garden:'me',help:'me',report:'me',library:'train'};
const WSPRIG={home:'sprig-wave',train:'sprig-flex',eat:'sprig-chef',body:'sprig-stretch',mind:'sprig-meditate',hub:'sprig-doctor',me:'sprig-cheer'};
const SIDEART=new Set(['body-autumn','body-spring','body-summer','body-winter','eat-autumn','eat-spring','eat-summer','eat-winter','home-autumn','home-spring','home-summer','home-winter','hub-autumn','hub-spring','hub-summer','hub-winter','me-autumn','me-spring','me-summer','me-winter','mind-autumn','mind-spring','mind-summer','mind-winter','sky-day','sky-morning','sky-night','sky-sunset','train-autumn','train-spring','train-summer','train-winter']);   // art pack 18 files in img/side/: 'sky-morning', … and '<area>-<season>', e.g. 'train-winter'
const wArea=()=>WAREA[typeof tab!=='undefined'?tab:'home']||'home';
const wHello=()=>{const h=new Date().getHours();return h<5?'Good night':h<12?'Good morning':h<17?'Good afternoon':h<22?'Good evening':'Good night'};

/* ---------- the right panel: Today at a glance ---------- */
function wPanelHTML(){
 let I=[];try{I=todayItems()}catch(e){}
 const d=today(),k=Math.round(typeof foodSum==='function'?foodSum(d,'k')||0:0),K=+st.settings.kcalT||0,p=Math.round(typeof foodSum==='function'?foodSum(d,'p')||0:0),P=+st.settings.protT||0,
  w=typeof waterOn==='function'?waterOn(d):0,W=typeof waterGoal==='function'?waterGoal():8;
 const bar=(l,n,of,u)=>`<div class="wpbar"><div class="row" style="justify-content:space-between;gap:6px"><span class="lab">${l}</span><span class="lab"><b>${n.toLocaleString()}</b>${of?' / '+of.toLocaleString():''}${u?' '+u:''}</span></div><i class="tdbar"><i style="width:${of?Math.min(100,Math.round(n/of*100)):0}%"></i></i></div>`;
 let tip='';try{tip=typeof deweyTip==='function'?deweyTip().short||'':''}catch(e){}
 const easy=simpleToday(),nextW=easy?(movesLog()[d]?'':'Today’s easy moves'):st.plan&&st.plan.name?st.plan.name:'';
 return`<aside id="wpanel" aria-label="Today at a glance">
 <div class="wphead">${typeof sprigAvatarHTML==='function'?sprigAvatarHTML(58):''}<div><div class="lab">${esc(wHello())}</div><b>Today</b></div></div>
 <div class="wpsec">${K?bar('Calories',k,K,''):''}${P?bar('Protein',p,P,'g'):''}${bar('Water',w,W,'glasses')}</div>
 <div class="wpquick"><button data-act="tdwater">+1 water</button><button data-act="tdmood">Mood</button><button data-act="tdmeal" data-m="${esc(typeof mealByTime==='function'?mealByTime():'snack')}">Log food</button></div>
 ${I.length?`<div class="wpsec"><div class="lab" style="margin-bottom:6px">Still to do</div>${I.slice(0,5).map(x=>`<div class="wprow"><span class="tde" aria-hidden="true">${x.e}</span><span class="tdl">${esc(x.l)}</span><button class="chip" ${x.act}>${esc(x.btn)}</button></div>`).join('')}</div>`:`<p class="lab wpsec">All done for now. Nice work 🌱</p>`}
 ${nextW&&tab!=='workout'?`<div class="wpsec wpnext"><div class="lab">Next workout</div><div class="row" style="justify-content:space-between;gap:8px;flex-wrap:nowrap"><b style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(nextW)}</b><button class="chip" data-act="${easy?'smgo':'go'}">Start</button></div></div>`:''}
 ${tip?`<div class="wpsec wptip"><img src="img/art/buddy-idle-poster.webp" alt="" class="wpdewey"><p style="margin:0">${tip}</p></div>`:''}
 </aside>`}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{const v=document.getElementById('view');if(v&&!document.getElementById('wpanel')&&!document.body.classList.contains('wz'))v.insertAdjacentHTML('beforeend',wPanelHTML());wScene()}catch(e){}return r}}

/* ---------- the left scene ---------- */
let wSceneKey='';
function wScene(){let o=document.getElementById('wscene');
 if(!o){o=document.createElement('div');o.id='wscene';o.setAttribute('aria-hidden','true');document.body.appendChild(o)}
 const a=wArea(),t=typeof homeTime==='function'?homeTime():'day',s=typeof homeSeason==='function'?homeSeason():'spring',key=a+'|'+t+'|'+s+'|'+(typeof RM==='function'&&RM());
 if(key===wSceneKey)return;wSceneKey=key;
 const own=n=>SIDEART.has(n),sky=own('sky-'+t)?`img/side/sky-${t}.webp`:`img/home/sky-${t}.webp`;
 const fx=typeof RM==='function'&&RM()?'':[...Array(7)].map((_,i)=>`<b class="fxp" style="left:${(i*14+6)%100}%;animation-delay:-${(i*2.7).toFixed(1)}s;animation-duration:${(13+i%3*3).toFixed(1)}s;--dx:${(i%2?1:-1)*(16+i*5)}px;background-image:url(img/home/fx-${s}-${i%6}.webp)"></b>`).join('');
 const night=t==='night'||t==='sunset';
 const land=own(a+'-'+s)?`<i class="ws-land" style="background-image:url(img/side/${a}-${s}.webp)"></i>`
  :`<i class="ws-far" style="background-image:url(img/home/far-${s}.webp)"></i><i class="ws-front" style="background-image:url(img/home/front-${s}.webp)"></i><img class="ws-sprig" src="img/art/${WSPRIG[a]||'sprig-wave'}.webp" alt="">`;
 o.className=`ws-${a} wst-${t} wss-${s}`;
 o.innerHTML=`<i class="ws-sky" style="background-image:url(${sky})"></i>${t==='night'?'<i class="ws-stars"></i>':''}${land}<div class="ws-fx">${fx}</div>${night?'<i class="ws-dusk"></i>':''}${t==='night'?'<div class="ws-flies">'+[...Array(9)].map((_,i)=>`<b style="left:${(i*11+5)%96}%;bottom:${10+(i*17)%45}%;animation-delay:-${i*.9}s"></b>`).join('')+'</div>':''}`}
// the sky changes with the clock: check every few minutes
setInterval(()=>{try{wScene()}catch(e){}},5*60e3);

/* ---------- compact layout (Me › Settings › Appearance and layout) ---------- */
function compactApply(){document.documentElement.classList.toggle('compact',st.settings.compact!==false)}
{const _l=typeof applyLook==='function'?applyLook:null;if(_l)applyLook=function(){const r=_l.apply(this,arguments);try{compactApply()}catch(e){}return r}}
try{compactApply()}catch(e){}
function compactSetHTML(){return`<label class="row" style="gap:8px;margin-top:10px;flex-wrap:nowrap" id="compactset"><input type="checkbox" data-act="compactset" ${st.settings.compact!==false?'checked':''} style="width:22px;min-height:22px"><span><b>Compact layout on big screens</b><br><span class="lab">Today as tiles, and forms and big buttons kept to a comfortable width</span></span></label>`}
V0.addEventListener('change',e=>{if(!e.target.matches('[data-act=compactset]'))return;st.settings.compact=e.target.checked;save();compactApply();render()});
