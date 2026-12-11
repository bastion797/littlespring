/* Littlespring · Cheers (12.59): a short encouraging note from Sprig when you log something: a weigh-in or
   measurements, food, water, a workout, yoga or cardio, a walk, sleep, a mood check-in, a journal note, gratitude,
   meditation, a habit, vitals or a cycle day. It watches what each save adds, so every screen gets it.
   Me › Settings › Appearance and layout: All, A few a day (default: at most 3 a day, one per kind, progress first) or Off.
   st.settings.cheerMode = 'all' | 'few' | 'off' (an older cheers:false means Off). */
const cheerMode=()=>{const m=st.settings.cheerMode;return m==='all'||m==='off'||m==='few'?m:st.settings.cheers===false?'off':'few'};
const cheerOn=()=>cheerMode()!=='off';
const CHEER_DAY_MAX=3;
// today's notes (kept on this phone only, not synced): how many and which kinds
function cheerDay(){let o=null;try{o=JSON.parse(localStorage.getItem('ls_cheerday')||'null')}catch(e){}return o&&o.d===today()?o:{d:today(),n:0,k:[]}}
function cheerDaySet(o){try{localStorage.setItem('ls_cheerday',JSON.stringify(o))}catch(e){}}
let cheerTouch=0,cheerBase=null,cheerTm=0;const cheerLast={};
['pointerdown','keydown'].forEach(t=>addEventListener(t,()=>{cheerTouch=Date.now()},{capture:true,passive:true}));
// for each kind: how many entries there are, and the newest one (so re-logging today's weight counts too)
const cheerLastOf=k=>{const a=st[k];return Array.isArray(a)&&a.length?JSON.stringify(a[a.length-1]):''};
function cheerSigs(){return{weight:cheerLastOf('weights')+cheerLastOf('waist')+cheerLastOf('meas'),sleep:cheerLastOf('sleep'),walk:cheerLastOf('walks'),vitals:cheerLastOf('vitals'),medit:cheerLastOf('medit')}}
function cheerCounts(){const d=today(),H=(st.habits||{})[d]||{},A=k=>Array.isArray(st[k])?st[k].length:0;
 return{weight:A('weights')+A('waist')+A('meas'),food:A('food'),water:+((st.water||{})[d]||0),workout:sessions().length,walk:A('walks'),
  sleep:A('sleep')+(st.sleep||[]).filter(s=>s&&+s.q).length,mood:typeof moods==='function'?moods().length:A('moods'),journal:A('journal'),grat:A('grat'),
  medit:A('medit'),habit:Object.values(H).filter(Boolean).length,vitals:A('vitals'),cycle:typeof cyDays==='function'?Object.keys(cyDays()).length:0}}
// how long before the same kind of entry cheers again (so ten foods in a row don't get ten notes)
const CHEER_GAP={food:45,water:600,habit:30,mood:10,journal:10,grat:10,vitals:10,cycle:30,walk:5};
const CHEER_ORDER=['workout','weight','sleep','walk','medit','mood','journal','grat','food','habit','water','vitals','cycle'];
const pickOne=a=>a[Math.floor(Math.random()*a.length)];
function cheerStreak(has){let n=0,d=today();while(has(d)&&n<400){n++;d=addD(d,-1)}return n}
function cheerMsg(k){const d=today(),wk=typeof wkStart==='function'?wkStart(d):addD(d,-6),inWeek=x=>x>=wk&&x<=d;
 if(k==='workout'){const s=sessions()[0]||{},kind=s.cardio&&s.cardio.kind,n=typeof weekCount==='function'?weekCount(wk):0,t=+st.settings.target||0;
  if(kind==='Yoga')return pickOne(['Yoga done. Your body will thank you tonight.','A calm, strong session. Nicely done.']);
  if(t&&n===t)return['That’s your weekly target hit. Sprig is proud of you!',1];
  if(n>=2)return[`${n} workouts this week. You’re on a roll!`,1];
  return pickOne(['Workout done! You showed up, and that’s what counts.','Nice work. Every session makes the next one easier.'])}
 if(k==='weight'){const n=(st.weights||[]).filter(w=>w.d.slice(0,7)===d.slice(0,7)).length;
  return n>=4?[`${n} weigh-ins this month. Your trend is getting clearer.`,1]:pickOne(['Logged. The trend matters more than any single day.','Nice. Checking in regularly is what makes progress easy to see.'])}
 if(k==='food'){const n=cheerStreak(x=>st.food.some(f=>f.d===x));
  return n>=3?[`${n} days in a row of logging food. Keep it going!`,1]:pickOne(['Logged! Knowing what you eat is half the work.','Nice. Every meal you log makes your week easier to read.'])}
 if(k==='water')return'First glass of water today. Good start!';
 if(k==='walk'){const n=(st.walks||[]).filter(w=>inWeek(w.d)).length;return n>=3?[`${n} walks this week. Every step adds up!`,1]:'Walk logged. Every step adds up.'}
 if(k==='sleep')return pickOne(['Sleep logged. Rest is part of getting stronger.','Thanks for tracking your sleep. Good nights start with knowing your nights.']);
 if(k==='mood'){const n=(typeof moods==='function'?moods():[]).filter(m=>inWeek(m.d)).length;return n>=3?[`${n} check-ins this week. You know yourself a little better each time.`,1]:'Thanks for checking in with yourself.'}
 if(k==='journal')return'Nicely written. Getting it out of your head helps.';
 if(k==='grat')return'A little gratitude goes a long way.';
 if(k==='medit')return'Mindful minutes done. Well done for making the time.';
 if(k==='habit'){const HL=st.habitList||[],HD=(st.habits||{})[d]||{};return HL.length>=2&&HL.every(h=>HD[h.id||h.k||h])?'':'Habit ticked off. Small steps, big changes.'}   // all done gets its own celebration
 if(k==='vitals')return'Logged. Keeping track helps you and your doctor.';
 if(k==='cycle')return'Logged. Your patterns get clearer every time.';
 return''}
function cheerShow(msg){let e=document.getElementById('cheer');
 if(!e){e=document.createElement('div');e.id='cheer';e.setAttribute('role','status');e.setAttribute('aria-live','polite');document.body.appendChild(e)}
 const s=typeof sprigStage==='function'?sprigStage():null,src=s&&s.key!=='sprig'?`img/art/${s.img}.webp`:'img/art/grow-3-sprig.webp';
 e.innerHTML=`<img src="${src}" alt="" width="34" height="34"><span>${esc(msg)}</span>`;e.classList.remove('show');void e.offsetWidth;e.classList.add('show');
 clearTimeout(cheerTm);cheerTm=setTimeout(()=>e.classList.remove('show'),4200);e.onclick=()=>e.classList.remove('show')}
function cheerCheck(){const now=cheerCounts(),sg=cheerSigs(),was=cheerBase;cheerBase=now;now.sg=sg;if(!was||!cheerOn()||Date.now()-cheerTouch>4000)return;
 const up=CHEER_ORDER.filter(k=>(now[k]>was[k]&&now[k]-was[k]<=(k==='food'?12:k==='water'?3:4))||(now[k]===was[k]&&sg[k]&&was.sg&&sg[k]!==was.sg[k]));if(!up.length)return;
 for(const k of up){if(k==='water'&&!(was.water===0))continue;const g=(CHEER_GAP[k]||0)*6e4;if(cheerLast[k]&&Date.now()-cheerLast[k]<g)continue;
  let m=cheerMsg(k);if(!m)continue;const big=Array.isArray(m);if(big)m=m[0];
  if(cheerMode()==='few'){const D=cheerDay();if(D.n>=CHEER_DAY_MAX||D.k.includes(k))continue;if(!big&&D.n>=CHEER_DAY_MAX-1)continue;   // the last spot of the day is kept for real progress
   D.n++;D.k.push(k);cheerDaySet(D)}
  cheerLast[k]=Date.now();setTimeout(()=>cheerShow(m),350);return}}
{const _s=save;save=function(){const r=_s.apply(this,arguments);try{cheerCheck()}catch(e){}return r}}
setTimeout(()=>{try{cheerBase=cheerCounts();cheerBase.sg=cheerSigs()}catch(e){}},0);

/* the switch lives in Me › Settings › Appearance and layout */
function cheerSetHTML(){const m=cheerMode();return`<div class="lab" style="margin-top:12px">Encouraging messages from Sprig</div><p class="lab" style="margin:2px 0 6px;font-size:12px">A short note when you log something, like a weigh-in, food or a workout</p>
 <div class="seg" role="group" aria-label="Encouraging messages">${[['all','All'],['few','A few a day'],['off','Off']].map(([k,l])=>`<button data-act="cheermode" data-k="${k}" aria-pressed="${m===k}">${l}</button>`).join('')}</div>`}
V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act=cheermode]');if(!b)return;st.settings.cheerMode=b.dataset.k;delete st.settings.cheers;save();render();
 toast(b.dataset.k==='off'?'Encouraging messages are off':b.dataset.k==='all'?'Sprig will cheer every time you log':'Sprig will cheer a few times a day')});
