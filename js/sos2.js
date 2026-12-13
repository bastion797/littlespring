/* Littlespring · Help right now (12.74). A sheet for hard moments, opened from Mind › Mood ("Help right now") and the
   Food log ("Hungry? Quick check"). Five paths:
   - not sure I'm hungry: how hungry your body is (1-5) and what you're feeling, then a matching idea, a 10-minute pause or "eat, and enjoy it"
   - craving: rate it, ride it out for 3 minutes, rate it again
   - stressed: box breathing or 5-4-3-2-1 grounding
   - rough day: your own "why" and one small next step
   - can't sleep: 4-7-8 breathing or sleep sounds
   Hunger checks and cravings are saved in st.hunger [{id,d,t,k:'hunger'|'crave',h,f,ate,b,a}] and feed Connections.
   "Your why" is st.settings.why. No judgment anywhere: eating for other reasons happens to everyone. */
const hungerLog=()=>Array.isArray(st.hunger)?st.hunger:(st.hunger=[]);
const SOSH=[[1,'Not at all'],[2,'A little'],[3,'Hungry'],[4,'Very hungry'],[5,'Starving']];
const SOSF=[['bored','Bored'],['stress','Stressed'],['tired','Tired'],['sad','Sad'],['lonely','Lonely'],['happy','Happy'],['none','Just hungry']];
const SOSIDEA={bored:['Boredom often feels like hunger. A short walk, a song or texting a friend can scratch the same itch.','walk'],
 stress:['Stress makes food look like relief. Two minutes of slow breathing takes the edge off first.','breathe'],
 tired:['Tired bodies ask for quick energy. A glass of water, some daylight or an earlier night may help more.','water'],
 sad:['Sad moments deserve kindness. Writing two lines about how you feel can help more than a snack.','journal'],
 lonely:['Food can stand in for company. Sending one message to someone you like is worth a try.','walk'],
 happy:['Celebrating is a great reason to eat. If you do, sit down and really enjoy it.','eat'],
 none:['Sounds like real hunger. Eat something you’ll enjoy.','eat']};
let sosOpen=false,sosS={p:'home'},sosTimer=null;
function lastMealH(){try{const t=typeof lastMealMs==='function'?lastMealMs():null;return t?(Date.now()-t)/36e5:null}catch(e){return null}}
function sosBtn(act,label,extra){return`<button class="sosopt" data-act="${act}"${extra||''}>${label}</button>`}
function sosHome(){const why=st.settings.why||'';return`<h2 style="margin:0 0 4px">Help right now</h2><p class="lab" style="margin:0 0 10px">What’s going on?</p>
 <div class="sosgrid">${sosBtn('sosgo','🍽️ I want to eat, but I’m not sure I’m hungry',' data-p="hunger"')}${sosBtn('sosgo','🍪 I’m craving something',' data-p="crave"')}${sosBtn('sosgo','🌬️ I’m stressed',' data-p="stress"')}${sosBtn('sosgo','🌧️ Today went off track',' data-p="rough"')}${sosBtn('sosgo','🌙 I can’t sleep',' data-p="sleep"')}</div>
 <div class="card" style="margin-top:12px"><label class="lab" for="soswhy">Your why: what matters to you about your health</label><textarea id="soswhy" rows="2" placeholder="For example: keep up with my nieces, feel strong on hikes" style="width:100%;margin-top:4px">${esc(why)}</textarea></div>`}
function sosHunger(){const S=sosS,lm=lastMealH();
 if(!S.h)return`<h2 style="margin:0 0 4px">How hungry is your body?</h2><p class="lab" style="margin:0 0 10px">${lm!=null?`You last ate about ${lm<1?'less than an hour':Math.round(lm)+' hour'+(Math.round(lm)===1?'':'s')} ago. `:''}Notice your stomach, not your thoughts.</p>
  <div class="sosgrid">${SOSH.map(([v,l])=>sosBtn('sosh',`${v} · ${l}`,` data-v="${v}"`)).join('')}</div>`;
 if(!S.f)return`<h2 style="margin:0 0 4px">What are you feeling right now?</h2><div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">${SOSF.map(([k,l])=>`<button class="chip" data-act="sosf" data-v="${k}">${l}</button>`).join('')}</div>`;
 const hungry=S.h>=3||S.f==='none',[txt,act]=hungry?SOSIDEA.none:SOSIDEA[S.f]||SOSIDEA.bored;
 return`<h2 style="margin:0 0 6px">${hungry?'Time to eat':'Your body isn’t very hungry'}</h2>
  ${hungry?'':'<p style="margin:0 0 6px">That’s OK. Eating for other reasons happens to everyone.</p>'}<p style="margin:0 0 10px">${txt}</p>
  <div class="sosgrid">${hungry||act==='eat'?sosBtn('sospick','🎲 What should I eat?'):''}
   ${act==='breathe'?sosBtn('sosbreath','🌬️ Breathe for 2 minutes'):''}${act==='water'?sosBtn('soswater','💧 Drink a glass of water'):''}${act==='journal'?sosBtn('sosjournal','📝 Write two lines'):''}${act==='walk'?sosBtn('sosdone','🚶 I’ll take a short walk'):''}
   ${hungry?'':sosBtn('soswait','⏳ Wait 10 minutes, then check again')+sosBtn('soseat','I’ll eat anyway, and enjoy it')}
   ${sosBtn('sosdone','Done')}</div>
  ${S.wait?`<p class="lab" id="soswaitt" style="margin:10px 0 0" aria-live="polite"></p>`:''}`}
function sosCrave(){const S=sosS;
 if(S.b==null)return`<h2 style="margin:0 0 4px">How strong is the craving?</h2><p class="lab" style="margin:0 0 10px">0 is barely there, 10 is all you can think about.</p>
  <div class="row" style="gap:4px;flex-wrap:wrap">${[...Array(11).keys()].map(v=>`<button class="chip" style="min-width:44px" data-act="sosb" data-v="${v}">${v}</button>`).join('')}</div>`;
 if(!S.done)return`<h2 style="margin:0 0 4px">Ride the wave</h2><p style="margin:0 0 8px">Cravings rise, peak and fade, usually within a few minutes. Stay with it for 3 minutes.</p>
  <div class="soswave" aria-live="polite"><b id="sosct">3:00</b><p id="sosstep" style="margin:6px 0 0">Notice where you feel the craving in your body.</p></div>
  <div class="sosgrid" style="margin-top:10px">${sosBtn('soscskip','I’m ready to rate it again')}</div>`;
 if(S.a==null)return`<h2 style="margin:0 0 4px">How strong is it now?</h2><div class="row" style="gap:4px;flex-wrap:wrap;margin-top:8px">${[...Array(11).keys()].map(v=>`<button class="chip" style="min-width:44px" data-act="sosa" data-v="${v}">${v}</button>`).join('')}</div>`;
 const down=S.a<S.b;return`<h2 style="margin:0 0 6px">${down?`It went from ${S.b} to ${S.a}`:'Still there, and that’s OK'}</h2>
  <p style="margin:0 0 10px">${down?'You rode it out. That gets easier every time.':'If you still want it, have some: on a plate, sitting down, slowly. A craving you enjoy is just food, no guilt.'}</p>
  <div class="sosgrid">${sosBtn('sosdone','Done')}</div>`}
function sosStress(){return`<h2 style="margin:0 0 6px">Let’s slow things down</h2><div class="sosgrid">${sosBtn('sosbreath','🌬️ Box breathing, 2 minutes')}${sosBtn('sosground','🖐️ 5-4-3-2-1 grounding')}</div>
 ${sosS.g?`<ol class="sossteps"><li>Name <b>5</b> things you can see.</li><li><b>4</b> things you can feel, like your feet on the floor.</li><li><b>3</b> things you can hear.</li><li><b>2</b> things you can smell.</li><li><b>1</b> slow breath, all the way out.</li></ol>${sosBtn('sosdone','Done')}`:''}`}
function sosRough(){const why=st.settings.why;return`<h2 style="margin:0 0 6px">One day doesn’t undo anything</h2>
 ${why?`<div class="card" style="margin:0 0 10px"><div class="lab">Your why</div><p style="margin:4px 0 0">${esc(why)}</p></div>`:''}
 <p style="margin:0 0 10px">Progress is what you do most days, not any single day. Pick one small thing for right now:</p>
 <div class="sosgrid">${sosBtn('soswater','💧 Drink a glass of water')}${sosBtn('sosdone','🚶 Take a 10-minute walk')}${sosBtn('sosjournal','📝 Write a kind note to yourself')}${sosBtn('sosdone','🛏️ Go to bed a little early')}</div>`}
function sosSleep(){return`<h2 style="margin:0 0 6px">Let’s help you drift off</h2><div class="sosgrid">${sosBtn('sos478','🌬️ 4-7-8 breathing')}${sosBtn('sossounds','🌙 Sleep sounds')}</div>
 <p class="lab" style="margin:10px 0 0">Still awake after 20 minutes? Get up, do something calm in dim light, and go back when you feel sleepy.</p>`}
function sosHTML(){const P={home:sosHome,hunger:sosHunger,crave:sosCrave,stress:sosStress,rough:sosRough,sleep:sosSleep}[sosS.p]||sosHome;
 return`<div class="sos-in" style="max-width:600px;margin:0 auto"><div class="row" style="justify-content:space-between;align-items:center;margin-bottom:6px">${sosS.p!=='home'?'<button class="ghost" data-act="sosback">‹ Back</button>':'<span></span>'}<button class="ghost" data-act="sosx" aria-label="Close">✕</button></div>${P()}</div>`}
function sosShow(){let o=document.getElementById('sossheet');if(!sosOpen){if(o)o.remove();clearInterval(sosTimer);return}
 if(!o){o=document.createElement('div');o.id='sossheet';o.setAttribute('role','dialog');o.setAttribute('aria-label','Help right now');document.body.appendChild(o)}o.innerHTML=sosHTML()}
function sosOpenAt(p){sosOpen=true;sosS={p:p||'home'};history.pushState({sos:1},'');sosShow()}
function sosClose(){sosOpen=false;clearInterval(sosTimer);sosShow();if(history.state&&history.state.sos)history.back()}
function sosSave(o){hungerLog().push({id:nid(),d:today(),t:typeof nowHM==='function'?nowHM():'',...o});save()}
function sosCount(sec,tick,end){clearInterval(sosTimer);const t0=Date.now();sosTimer=setInterval(()=>{const left=Math.max(0,sec-Math.round((Date.now()-t0)/1000));tick(left);if(!left){clearInterval(sosTimer);end&&end()}},500);tick(sec)}
const SOSWAVE=['Notice where you feel the craving in your body.','Breathe in slowly. Breathe out longer than you breathed in.','Picture it as a wave: it rises, peaks and fades.','You don’t have to act on it, or fight it. Just watch it.','Notice if it has changed even a little.'];
document.addEventListener('click',e=>{const b=e.target.closest('[data-act^=sos]');if(!b)return;const a=b.dataset.act,S=sosS;e.stopPropagation();
 if(a==='sosopen'){sosOpenAt(b.dataset.p);return}
 if(a==='sosx'){sosClose();return}
 if(a==='sosback'){clearInterval(sosTimer);sosS={p:'home'};sosShow();return}
 if(a==='sosgo'){sosS={p:b.dataset.p};sosShow();return}
 if(a==='sosh'){S.h=+b.dataset.v;sosShow();return}
 if(a==='sosf'){S.f=b.dataset.v;sosSave({k:'hunger',h:S.h,f:S.f});sosShow();return}
 if(a==='soseat'){const L=hungerLog(),x=L[L.length-1];if(x&&x.k==='hunger')x.ate=true;save();toast('Enjoy it. Sitting down and eating slowly makes it more satisfying.');sosClose();return}
 if(a==='soswait'){S.wait=true;sosShow();sosCount(600,l=>{const el=document.getElementById('soswaitt');if(el)el.textContent=l?`Checking again in ${Math.floor(l/60)}:${String(l%60).padStart(2,'0')}. Do something else for now.`:'Time to check in again.'},()=>{if(sosOpen){sosS={p:'hunger'};sosShow()}});return}
 if(a==='sosb'){S.b=+b.dataset.v;sosShow();let i=0;sosCount(180,l=>{const c=document.getElementById('sosct'),s=document.getElementById('sosstep');if(c)c.textContent=`${Math.floor(l/60)}:${String(l%60).padStart(2,'0')}`;const k=Math.min(SOSWAVE.length-1,Math.floor((180-l)/36));if(s&&s.textContent!==SOSWAVE[k])s.textContent=SOSWAVE[k]},()=>{S.done=true;sosShow()});return}
 if(a==='soscskip'){clearInterval(sosTimer);S.done=true;sosShow();return}
 if(a==='sosa'){S.a=+b.dataset.v;sosSave({k:'crave',b:S.b,a:S.a});sosShow();return}
 if(a==='sosground'){S.g=true;sosShow();return}
 if(a==='sospick'){sosClose();setTimeout(()=>{if(tab!=='food')go('food');setTimeout(()=>{const p=document.getElementById('pkbtn');p&&p.click()},250)},80);return}
 if(a==='sosbreath'||a==='sos478'){sosClose();setTimeout(()=>{mindMode='med';go('mind');setTimeout(()=>medBegin({len:2,br:a==='sos478'?'478':'box',snd:'none'}),60)},80);return}
 if(a==='sossounds'){sosClose();setTimeout(()=>{mindMode='sounds';go('mind');scrollTo(0,0)},80);return}
 if(a==='soswater'){try{if(typeof waterAdd==='function')waterAdd(1);else{const W=st.water||(st.water={});W[today()]=(+W[today()]||0)+1}save()}catch(x){}toast('One glass of water added');sosClose();render();return}
 if(a==='sosjournal'){sosClose();setTimeout(()=>{mindMode='notes';go('mind');scrollTo(0,0)},80);return}
 if(a==='sosdone'){toast('Nice. Be kind to yourself.');sosClose();return}},true);
document.addEventListener('change',e=>{if(e.target.id==='soswhy'){st.settings.why=e.target.value.trim().slice(0,300);save()}},true);
window.addEventListener('popstate',()=>{if(sosOpen){sosOpen=false;clearInterval(sosTimer);sosShow()}});
/* entry points: Mind › Mood and the Food log */
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{
 if(tab==='mind'&&mindMode==='mood'){const c=document.querySelector('#view #bodyc');if(c&&!document.getElementById('sosbtn'))c.insertAdjacentHTML('afterbegin',`<button class="wide" data-act="sosopen" id="sosbtn" style="margin:0 0 12px;width:100%">💚 Help right now</button>`)}
 if(tab==='food'){const p=document.getElementById('pkbtn');if(p&&!document.getElementById('soshbtn'))p.insertAdjacentHTML('afterend',`<button class="ghost" data-act="sosopen" data-p="hunger" id="soshbtn" style="margin:-6px 0 12px;width:100%">Hungry, or something else? Quick check</button>`)}}catch(e){}return r}}
/* Connections from hunger checks and cravings */
let insSosC=null;
{const _i=insights;insights=function(){const base=_i.apply(this,arguments);const L=hungerLog();if(base.__s||L.length<4)return base;const ck=L.length+'|'+today();if(insSosC&&insSosC.k===ck)return insSosC.v;try{
 const out=[],nh=L.filter(x=>x.k==='hunger'&&x.h<=2&&x.f&&x.f!=='none');if(nh.length>=4){const c={};nh.forEach(x=>c[x.f]=(c[x.f]||0)+1);const [f,n]=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];
  if(n/nh.length>=.4){const lab=(SOSF.find(x=>x[0]===f)||[,f])[1].toLowerCase();out.push({i:'🍽️',t:`Most times you wanted to eat without being very hungry, you felt ${lab} (${n} of ${nh.length}).`,g:true,s:n/nh.length*2})}}
 const cr=L.filter(x=>x.k==='crave'&&x.b!=null&&x.a!=null);if(cr.length>=3){const dn=cr.filter(x=>x.a<x.b).length;if(dn/cr.length>=.5)out.push({i:'🌬️',t:`Riding out a craving for 3 minutes made it weaker ${dn} of ${cr.length} times.`,g:true,s:dn/cr.length*1.5})}
 const v=base.concat(out).sort((x,y)=>(y.g-x.g)||(y.s-x.s));Object.keys(base).filter(k=>k.startsWith('__')).forEach(k=>v[k]=base[k]);v.__s=1;insSosC={k:ck,v};return v}catch(e){return base}}}
