/* Littlespring · Food noise (15.54). Asked for by Sebastian's family. Lives inside the Help right now sheet (js/sos2.js):
   - "Food noise" on Home: how loud is it (1-5), how hungry is your body, then eat, or a 3-minute pause and something else to do
   - "I ate more than I wanted": a kind next step, never making up for it (no skipping meals, no extra exercise)
   - patterns: time of day, sleep and long gaps without food compared with how loud it was
   - check-in reminders at times you pick (off until you turn them on), and a switch that hides calorie numbers (js/nocal2.js)
   - support: free US helplines, 988 and findahelpline.com for everywhere else. Numbers checked 2026-12-26; recheck now and then.
   Approach follows NHS and NICE guidance for binge eating: regular meals, no "don't overeat" alerts, no guilt, no rewards for eating less.
   Saved in st.hunger: {k:'noise',v,h,g,a} (g = hours since the last logged meal, a = how loud after the pause) and {k:'more',f}. */
const FNV=[[1,'Quiet'],[2,'A little'],[3,'Noticeable'],[4,'Loud'],[5,'Very loud']];
const FNF=[['stress','Stressed'],['tired','Tired'],['sad','Sad'],['lonely','Lonely'],['bored','Bored'],['hungry','Very hungry'],['gap','Went a long time without eating'],['happy','Enjoying myself'],['idk','Not sure']];
const FNWAVE=['Let your shoulders drop.','Breathe in slowly. Breathe out longer than you breathed in.','Name the thought: “That’s food noise.” You don’t have to argue with it.','Look around and find three things you like.','Notice if it’s any quieter now.'];
const fnLog=()=>hungerLog().filter(x=>x.k==='noise'&&+x.v>0);
const fnRow=(act,L,lab)=>`<div class="sosgrid">${L.map(([v,l])=>sosBtn(act,lab(v,l),` data-v="${v}"`)).join('')}</div>`;
const fnFoot=()=>`<div class="row" style="gap:6px;flex-wrap:wrap;margin-top:14px"><button class="chip" data-act="fngo" data-p="npat">📊 Patterns</button><button class="chip" data-act="fngo" data-p="nset">⚙️ Check-ins and settings</button><button class="chip" data-act="fngo" data-p="nhelp">💚 Support</button></div>`;

/* the card on Home */
function noiseCardHTML(){try{if(typeof intOn==='function'&&!intOn('food'))return''}catch(e){}
 return`<div class="card" id="noisecard"><div class="row" style="flex-wrap:nowrap;gap:10px;justify-content:space-between;align-items:center"><div style="min-width:0"><h3 style="margin:0">💭 Food noise</h3><p class="lab" style="margin:2px 0 0">Can’t stop thinking about food? Take a minute.</p></div>
 <button class="pri" data-act="sosopen" data-p="noise" style="flex:none">Check in</button></div><button class="ghost" data-act="sosopen" data-p="more" style="width:100%;margin-top:6px">I ate more than I wanted</button></div>`}

/* ---------- the check-in ---------- */
function fnNoise(){const S=sosS,lm=lastMealH();
 if(!S.v)return`<img src="img/art/still-dewey-listen.webp" alt="Dewey" style="width:140px;height:140px;object-fit:contain;display:block;margin:0 auto"><h2 style="margin:0 0 4px">How loud is the food noise?</h2><p class="lab" style="margin:0 0 10px">Food noise is thinking about food when you’d rather not. Lots of people have it.</p>${fnRow('fnv',FNV,(v,l)=>`${v} · ${l}`)}${fnFoot()}`;
 if(!S.h)return`<h2 style="margin:0 0 4px">How hungry is your body?</h2><p class="lab" style="margin:0 0 10px">Notice your stomach, not your thoughts.</p>${fnRow('fnh',SOSH,(v,l)=>`${v} · ${l}`)}`;
 if(S.wave&&!S.done)return`<h2 style="margin:0 0 4px">A 3-minute pause</h2><p style="margin:0 0 8px">Nothing to decide yet. Just let it be there.</p>
  <div class="soswave" aria-live="polite"><b id="sosct">3:00</b><p id="sosstep" style="margin:6px 0 0">${FNWAVE[0]}</p></div><div class="sosgrid" style="margin-top:10px">${sosBtn('fnskip','I’m ready to check again')}</div>`;
 if(S.done&&!S.a)return`<h2 style="margin:0 0 4px">How loud is it now?</h2>${fnRow('fna',FNV,(v,l)=>`${v} · ${l}`)}`;
 if(S.done)return`<h2 style="margin:0 0 6px">${S.a<S.v?'A bit quieter':'Still there, and that’s OK'}</h2><p style="margin:0 0 10px">${S.a<S.v?'Pausing helped this time. It’s here whenever you need it.':'If you’d like to eat something, that’s fine too. Put it on a plate, sit down and enjoy it.'}</p><div class="sosgrid">${S.a<S.v?'':sosBtn('sospick','🎲 What should I eat?')}${sosBtn('sosdone','Done')}</div>`;
 const gap=lm!=null&&lm>=4,eat=S.h>=3||gap;
 if(eat)return`<h2 style="margin:0 0 6px">Time to eat</h2><p style="margin:0 0 6px">${S.h>=3?'Your body is asking for food, and hunger makes food noise louder.':'It’s been a while since your last logged meal, and long gaps can make food noise louder.'}</p><p style="margin:0 0 10px">Have a meal or a snack you like. Eating regularly through the day helps keep it quieter.</p>
  <div class="sosgrid">${sosBtn('sospick','🎲 What should I eat?')}${S.h>=3?'':sosBtn('fnwave','⏳ Pause for 3 minutes')}${sosBtn('sosdone','Done')}</div>`;
 return`<h2 style="margin:0 0 6px">Let’s turn it down a little</h2><p style="margin:0 0 10px">Your body isn’t very hungry, so something else may help more. Pick one:</p>
  <div class="sosgrid">${sosBtn('fnwave','⏳ Pause for 3 minutes')}${sosBtn('sosbreath','🌬️ Breathe for 2 minutes')}${sosBtn('sosdone','🚶 I’ll take a short walk')}${sosBtn('sossounds','🎵 Play calm sounds')}${sosBtn('sosjournal','📝 Write two lines')}${sosBtn('fneat','I’ll eat something, and enjoy it')}</div>`}

/* ---------- after eating more than you wanted ---------- */
function fnMore(){const S=sosS;return`<img src="img/art/still-hug.webp" alt="" style="width:140px;height:140px;object-fit:contain;display:block;margin:0 auto 4px"><h2 style="margin:0 0 6px">That happens to a lot of people</h2><p style="margin:0 0 8px">You didn’t fail, and there’s nothing to make up for.</p>
 <ul style="margin:0 0 12px;padding-left:20px"><li style="margin:6px 0">Get comfortable. Loose clothes, a soft seat, a few slow breaths.</li><li style="margin:6px 0">Have your next meal at the usual time. Skipping it often makes food noise louder.</li><li style="margin:6px 0">No extra workout needed.</li></ul>
 ${S.f?'<p class="lab" style="margin:0 0 10px">Saved. Thanks for being honest with yourself.</p>':`<p class="lab" style="margin:0 0 4px">What was going on? (optional)</p><div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:10px">${FNF.map(([k,l])=>`<button class="chip" data-act="fnf" data-v="${k}">${l}</button>`).join('')}</div>`}
 <div class="sosgrid">${sosBtn('sosbreath','🌬️ Breathe for 2 minutes')}${sosBtn('sosjournal','📝 Write a kind note to yourself')}${sosBtn('sosdone','Done')}</div>
 <p class="lab" style="margin:12px 0 6px">If this happens often, or feels out of your control, you’re not alone and it can get better with help.</p><button class="chip" data-act="fngo" data-p="nhelp">💚 Find support</button>`}

/* ---------- support ---------- */
function fnHelp(){const row=(n,tel,d)=>`<div class="card" style="margin:0 0 10px"><b>${n}</b><p class="lab" style="margin:4px 0 8px">${d}</p><a class="btn" href="tel:${tel.replace(/[^\d]/g,'')}">📞 <span data-notr>${tel}</span></a></div>`;
 return`<h2 style="margin:0 0 6px">Talking to someone helps</h2><p style="margin:0 0 10px">If you often eat until it hurts, eat in secret, or feel like you can’t stop, a doctor or an eating disorder helpline can help. It’s common and treatable.</p>
 ${row('National Alliance for Eating Disorders','1-866-662-1235','US, free. Weekdays 9 am to 7 pm Eastern. Answered by licensed therapists, in English and Spanish.')}
 ${row('ANAD Eating Disorders Helpline','1-888-375-7767','US, free. Weekdays 9 am to 9 pm Central. Support and help finding treatment.')}
 ${row('988 Suicide and Crisis Lifeline','988','US, free, day and night. Call or text if you’re in crisis or thinking about hurting yourself. In an emergency, call 911.')}
 <p style="margin:0 0 8px">Outside the US, find a free helpline in your country:</p><a class="btn" href="https://findahelpline.com" target="_blank" rel="noopener">findahelpline.com</a>
 <p class="lab" style="margin:12px 0 0">Littlespring is not medical care. Nothing you save here is sent to these services.</p>`}

/* ---------- patterns ---------- */
const FNT=[['Morning',5,12],['Afternoon',12,17],['Evening',17,22],['Late night',22,29]];
function fnPatterns(){const L=fnLog().filter(x=>x.d>=addD(today(),-90)),avg=a=>a.reduce((s,x)=>s+x,0)/a.length,out=[];
 const T=FNT.map(([l,a,b])=>{const v=L.filter(x=>{const h=parseInt(x.t,10);return x.t&&!isNaN(h)&&(h<5?h+24:h)>=a&&(h<5?h+24:h)<b}).map(x=>+x.v);return{l,n:v.length,m:v.length?avg(v):0}});
 const D=new Set(L.map(x=>x.d)).size,ok=L.length>=8&&D>=5;if(!ok)return{ok,n:L.length,T,out};
 const cmp=(A,B,min)=>A.length>=3&&B.length>=3&&avg(A)-avg(B)>=min,top=T.filter(x=>x.n>=3).sort((a,b)=>b.m-a.m)[0];
 if(top){const rest=T.filter(x=>x!==top&&x.n>0),n=rest.reduce((s,x)=>s+x.n,0),m=n?rest.reduce((s,x)=>s+x.m*x.n,0)/n:0;
  if(n>=3&&top.m-m>=.6)out.push({i:'🕐',t:{Morning:'Food noise is usually loudest in the morning.',Afternoon:'Food noise is usually loudest in the afternoon.',Evening:'Food noise is usually loudest in the evening.','Late night':'Food noise is usually loudest late at night.'}[top.l],tip:'A check-in reminder just before then may help.',s:top.m-m})}
 const sl=x=>{const s=st.sleep.find(y=>y.d===x.d);return s&&+s.h?+s.h:null},S=L.map(x=>[sl(x),+x.v]).filter(x=>x[0]!=null),a=S.filter(x=>x[0]<6.5).map(x=>x[1]),b=S.filter(x=>x[0]>=7).map(x=>x[1]);
 if(cmp(a,b,.5))out.push({i:'😴',t:'Food noise tends to be louder after short nights.',tip:'An earlier night may help more than willpower.',s:avg(a)-avg(b)});
 const G=L.filter(x=>x.g!=null),c=G.filter(x=>x.g>=4).map(x=>+x.v),d=G.filter(x=>x.g<4).map(x=>+x.v);
 if(cmp(c,d,.5))out.push({i:'🍽️',t:'Food noise tends to be louder after 4 or more hours without food.',tip:'A snack between meals may help keep it quieter.',s:avg(c)-avg(d)});
 const P=L.filter(x=>+x.a>0),q=P.filter(x=>x.a<x.v).length;if(P.length>=3&&q/P.length>=.5)out.push({i:'🌬️',t:`Pausing for 3 minutes made food noise quieter ${q} of ${P.length} times.`,tip:'',s:q/P.length});
 return{ok,n:L.length,T,out}}
function fnPat(){const P=fnPatterns();
 return`<h2 style="margin:0 0 6px">When is it loudest?</h2>${P.n?`<div class="card" style="margin:0 0 10px"><div class="lab" style="margin-bottom:6px">Average loudness, last 90 days</div>${P.T.map(x=>`<div style="display:grid;grid-template-columns:92px 1fr 34px;gap:8px;align-items:center;margin:8px 0"><span>${x.l}</span><i style="display:block;height:10px;border-radius:5px;background:var(--line);overflow:hidden"><i style="display:block;height:100%;width:${x.n?x.m/5*100:0}%;background:var(--acc)"></i></i><b style="text-align:right">${x.n?x.m.toFixed(1):'–'}</b></div>`).join('')}</div>`:''}
 ${P.out.map(o=>`<div class="card" style="margin:0 0 10px"><b>${o.i} ${o.t}</b>${o.tip?`<p class="lab" style="margin:4px 0 0">${o.tip}</p>`:''}</div>`).join('')}
 ${P.ok?(P.out.length?'<p class="lab" style="margin:0">These come from your own check-ins. They’re clues, not proof.</p>':'<p style="margin:0">Nothing stands out yet. Keep checking in when it’s loud and when it’s quiet.</p>'):`<p style="margin:0">Check in 8 times over at least 5 days and patterns will show up here. So far: ${P.n}.</p>`}`}

/* ---------- settings ---------- */
function fnSet(){const o=nf('noise'),on=nfOn('noise'),nat=typeof NATIVE!=='undefined'&&NATIVE,tm=(f,l)=>`<label class="nf-t"><span>${l}</span><input type="time" data-fnt="${f}" value="${esc(o[f]||'')}" aria-label="${l}"></label>`;
 return`<h2 style="margin:0 0 8px">Check-ins and settings</h2><div class="card" style="margin:0 0 10px"><label class="row" style="gap:10px;flex-wrap:nowrap;margin:0"><input type="checkbox" id="fnon" ${on?'checked':''} style="width:22px;min-height:22px"><span><b>Food noise check-ins</b><span class="lab" style="display:block">Dewey asks how you’re doing at the times you pick</span></span></label>
 ${on?`<div class="nf-x">${tm('t','Time 1')}${tm('t2','Time 2')}${tm('t3','Time 3')}</div><p class="lab" style="margin:8px 0 0">Leave a time empty to skip it.</p><p class="lab" style="margin:4px 0 0">${nat?'You’ll get a phone notification, and Dewey asks in the app too if it’s open.':'Dewey asks while Littlespring is open. The Android app also sends phone notifications. On other phones, add them to your calendar to get an alert any time.'}</p>${nat?'':'<button data-act="fncal" style="margin-top:8px">📅 Add my reminders to my calendar</button>'}`:''}</div>
 ${ncCardHTML()}`}

{const _h=sosHTML,M={noise:fnNoise,more:fnMore,npat:fnPat,nset:fnSet,nhelp:fnHelp};
 sosHTML=function(){const f=M[sosS.p];if(!f)return _h.apply(this,arguments);
  return`<div class="sos-in" style="max-width:600px;margin:0 auto"><div class="row" style="justify-content:space-between;align-items:center;margin-bottom:6px"><button class="ghost" data-act="${sosS.from?'fngo':'sosback'}" data-p="${sosS.from||''}">‹ Back</button><button class="ghost" data-act="sosx" aria-label="Close">✕</button></div>${f()}</div>`};
 const _s=sosShow;sosShow=function(){const r=_s.apply(this,arguments),o=document.getElementById('sossheet');if(o&&sosS.top){o.scrollTop=0;delete sosS.top}return r};
 const _p=sosOpenAt;sosOpenAt=function(){fnAskHide();return _p.apply(this,arguments)};
 const _o=sosHome;sosHome=function(){return _o.apply(this,arguments).replace('<div class="sosgrid">','<div class="sosgrid">'+sosBtn('fngo','💭 Food noise: I can’t stop thinking about food',' data-p="noise"')+sosBtn('fngo','🫂 I ate more than I wanted',' data-p="more"'))}}
function fnRemind(){save();try{if(typeof natReminders==='function')natReminders(true)}catch(e){}sosShow();if(tab==='me')render()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act^=fn]');if(!b||!b.closest('#sossheet'))return;const a=b.dataset.act,S=sosS;e.stopPropagation();
 if(a==='fngo'){clearInterval(sosTimer);const p=b.dataset.p,from=/^(noise|more)$/.test(S.p)&&/^n[a-z]{3,4}$/.test(p)?S.p:'';sosS={p,from,top:1};sosShow();return}
 if(a==='fnv'){S.v=+b.dataset.v;S.top=1;sosShow();return}
 if(a==='fnh'){S.h=+b.dataset.v;S.top=1;const lm=lastMealH();sosSave({k:'noise',v:S.v,h:S.h,...(lm!=null?{g:Math.round(lm*10)/10}:{})});S.id=hungerLog()[hungerLog().length-1].id;sosShow();return}
 if(a==='fnwave'){S.wave=1;S.top=1;sosShow();sosCount(180,l=>{const c=document.getElementById('sosct'),s=document.getElementById('sosstep'),k=Math.min(FNWAVE.length-1,Math.floor((180-l)/36));if(c)c.textContent=`${Math.floor(l/60)}:${String(l%60).padStart(2,'0')}`;if(s&&s.dataset.k!==String(k)){s.dataset.k=k;s.textContent=FNWAVE[k]}},()=>{S.done=1;if(sosOpen&&sosS===S)sosShow()});return}
 if(a==='fnskip'){clearInterval(sosTimer);S.done=1;sosShow();return}
 if(a==='fna'){S.a=+b.dataset.v;const x=hungerLog().find(y=>y.id===S.id);if(x){x.a=S.a;save()}sosShow();return}
 if(a==='fneat'){const x=hungerLog().find(y=>y.id===S.id);if(x){x.ate=true;save()}toast('Enjoy it. Sitting down and eating slowly makes it more satisfying.');sosClose();return}
 if(a==='fnf'){S.f=b.dataset.v;sosSave({k:'more',f:S.f});sosShow();return}
 if(a==='fncal'){remCalSave();return}},true);
document.addEventListener('change',e=>{const c=e.target;if(!c.closest||!c.closest('#sossheet'))return;
 if(c.id==='fnon'){nfSet('noise',c.checked);fnRemind();const nat=typeof NATIVE!=='undefined'&&NATIVE;if(c.checked){if(nat){if(NS.notif!=='granted')natAskNotif()}else if('Notification'in window&&Notification.permission!=='granted')webAskNotif()}return}
 if(c.dataset.fnt){nf('noise')[c.dataset.fnt]=c.value;fnRemind();return}},true);
// the reminder, Quick links and calendar events open #noise: Home with the check-in on top
function fnHash(){if(location.hash!=='#noise')return;history.replaceState(null,'','#home');if(tab!=='home'){tab='home';render()}setTimeout(()=>{if(!sosOpen)sosOpenAt('noise')},350)}
addEventListener('hashchange',fnHash);setTimeout(fnHash,700);

/* patterns also show up in Connections */
{const _i=insights;let c=null;insights=function(){const base=_i.apply(this,arguments);if(base.__n)return base;try{const L=fnLog();if(L.length<8)return base;const k=L.length+'|'+today()+'|'+base.length+'|'+(base[0]&&base[0].t);if(c&&c.k===k)return c.v;
 const v=base.concat(fnPatterns().out.map(o=>({i:o.i,t:o.t,g:true,s:o.s}))).sort((x,y)=>(y.g-x.g)||(y.s-x.s));Object.keys(base).filter(q=>q.startsWith('__')).forEach(q=>v[q]=base[q]);v.__n=1;c={k,v};return v}catch(e){return base}}}

/* in-app alert: when the app is open at a check-in time (or opened within 2 hours after one), Dewey pops up and asks.
   Shows once per time, and not if you've checked in since then or something else is on screen. Kept per device in localStorage. */
function fnDue(){if(!nfOn('noise')||!st.settings.welcomed)return null;const rep=typeof rpAll==='function'&&rpAll().noise,n=new Date();if(rep&&!rpMatch(rep,rpD(today())))return null;
 const w=nf('noise'),m=n.getHours()*60+n.getMinutes(),T=[w.t,w.t2,w.t3].filter(Boolean).filter(x=>{const d=m-toM(x);return d>=0&&d<120}).sort(),s=T[T.length-1];if(!s)return null;
 if(fnLog().some(x=>x.d===today()&&x.t&&toM(x.t)>=toM(s)))return null;const key=today()+' '+s;return localStorage.getItem('ls_fnask')===key?null:key}
function fnAskHide(){const o=document.getElementById('fnask');if(o)o.remove()}
function fnAsk(){try{if(document.hidden||sosOpen||document.getElementById('fnask')||document.body.classList.contains('quickonly'))return;const key=fnDue();if(!key)return;
 if([...document.querySelectorAll('#nightscr,#wakeov,#splash,.lvup.on,.bcel,#lockov,#gscoach,#qa,#modal,#scan,#recap')].some(e=>!e.hidden&&e.getClientRects().length)||(typeof SG!=='undefined'&&SG)||(typeof YG!=='undefined'&&YG)||(typeof MD!=='undefined'&&MD.run))return;
 localStorage.setItem('ls_fnask',key);const o=document.createElement('div');o.id='fnask';o.setAttribute('role','alertdialog');o.setAttribute('aria-label','Dewey: how’s the food noise?');
 o.innerHTML=`<img src="img/art/still-dewey-listen.webp" alt="Dewey"><div><b>How’s the food noise?</b><p class="lab">Want to take a quiet minute with me?</p><div class="row"><button class="pri" data-fna="go">Check in</button><button class="ghost" data-fna="no">Not now</button></div></div>`;document.body.appendChild(o)}catch(e){}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-fna]');if(!b)return;fnAskHide();if(b.dataset.fna==='go')sosOpenAt('noise')});
setInterval(fnAsk,20000);setTimeout(fnAsk,4000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(fnAsk,1500)});
/* art pack 22 (15.55): its own pictures, and the Help right now sheet uses the app's emoji art like the pages do */
Object.assign(EMO,{'💭':'thought','🎵':'music','🕐':'clock','🫂':'hug','🙈':'peek'});['thought','music','clock','hug','peek'].forEach(n=>HAVE_EMO.add(n));EMO_RE=null;
