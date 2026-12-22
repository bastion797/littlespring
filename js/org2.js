/* Tidier app: fewer small tabs (the rest open from chips on the page they belong to), a search box for settings,
   and one "Today" checklist on Home with only what's left to do. */

/* ---------- fewer small tabs ---------- */
// families: the main page, and the pages that now open from a chip row on it (unless you show them again in Arrange tabs)
const FAM=[['workout|',['timer|']],['meals|plan',['meals|cook']],['body|weight',['body|photos']],['body|sleep',['body|sounds']],['body|care',['body|back']],['mind|notes',['mind|grat']],['hub|over',['hub|chal','hub|vitals']],['me|',['report|','changes|']]];
const FAM_HIDE=FAM.flatMap(f=>f[1]);
// the first chip in a row names what it shows instead of repeating the tab's name (Train › Today › Workout | Timer)
const FAM_NAME={'workout|':'Workout','meals|plan':'This week','body|weight':'Weigh-in','body|sleep':'Log sleep','body|care':'Meds and checkups','mind|notes':'Write','hub|over':'Summary','me|':'Goals and settings'};
// Mood is a daily check-in, so it gets its own small tab in Mind again
(function(){const S=st.settings;if(S.layMood)return;const L=S.layout;if(L&&Array.isArray(L.hidden))L.hidden=L.hidden.filter(x=>x!=='mind|mood');S.layMood=1;try{save0()}catch(e){}})();
(function(){const S=st.settings;if(S.layTidy)return;const L=S.layout&&typeof S.layout==='object'?S.layout:{};if(!Array.isArray(L.hidden)||!L.hidden.length){S.layout={...L,hidden:FAM_HIDE.slice()}}S.layTidy=1;try{save0()}catch(e){}})();
// Sleep sounds moved from Mind to a chip on Body › Sleep
(function(){const S=st.settings;if(S.laySounds)return;const L=S.layout&&typeof S.layout==='object'?S.layout:{};const H=Array.isArray(L.hidden)?L.hidden.filter(x=>x!=='mind|sounds'):[];if(!H.includes('body|sounds'))H.push('body|sounds');S.layout={...L,hidden:H,order:L.order&&typeof L.order==='object'?Object.fromEntries(Object.entries(L.order).map(([g,a])=>[g,Array.isArray(a)?a.filter(x=>x!=='mind|sounds'):a])):L.order};if(!S.layout.order)delete S.layout.order;S.laySounds=1;try{save0()}catch(e){}})();
function famRow(){const cur=ALLSUBS().find(x=>subActive(x));if(!cur)return'';const f=FAM.find(([p,k])=>p===cur.id||k.includes(cur.id));if(!f)return'';const hid=new Set(lay().hidden||[]);
 const ids=[f[0],...f[1]],shown=ids.filter(id=>id===f[0]||hid.has(id));if(shown.length<2)return'';const A=ALLSUBS();
 return`<div class="famrow scroll-x" role="navigation" aria-label="More on this page">${shown.map(id=>{const x=A.find(y=>y.id===id);return x?`<button class="chip" data-act="famgo" data-id="${esc(id)}" aria-pressed="${id===cur.id}">${esc(id===f[0]&&FAM_NAME[id]||x.l)}</button>`:''}).join('')}</div>`}
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=famgo]');if(!b)return;const x=ALLSUBS().find(y=>y.id===b.dataset.id);if(x)applySub(x)});
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{const w=document.querySelector('#view .wrap');if(w&&!w.querySelector('.famrow')){const h=famRow();if(h)w.insertAdjacentHTML('afterbegin',h)}}catch(e){}return r}}
// on a page that opens from a chip, the small tab of its main page stays lit
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{const cur=ALLSUBS().find(x=>subActive(x));const f=cur&&FAM.find(([p,k])=>k.includes(cur.id));if(f&&(lay().hidden||[]).includes(cur.id)){const A=ALLSUBS(),p=A.find(y=>y.id===f[0]);document.querySelectorAll('#subnav [data-act=sub]').forEach(b=>{if(b.textContent.trim()===p.l)b.setAttribute('aria-pressed','true')})}}catch(e){}return r}}

/* ---------- search settings ---------- */
const SETELSE=[['Workout voice coach, rest timer and weight units','Train → Plan','plan'],['Meditation sounds, breathing and counting voice','Mind → Meditate',()=>{mindMode='med';go('mind')}],['Sleep sounds, timer and mixes','Body → Sleep → Sleep sounds',()=>{bodyMode='sounds';go('body')}],['Yoga sounds and counting voice','Body → Yoga',()=>{bodyMode='yoga';go('body')}],['Automatic sleep tracking','Body → Sleep',()=>{bodyMode='sleep';go('body')}],['Step goal and health connections','Hub → Overview',()=>{hubMode='over';go('hub')}],['Garden look and decorations','Me → Sprig’s garden','garden'],['Grocery prices and pantry','Eat → Grocery list',()=>{mealMode='grocery';go('meals')}],['Debug mode (tap the version number 7 times)','Me → About','me']];
let setQ='';
function setSearchHTML(){return`<div class="setsearch"><input id="setq" type="search" placeholder="Search settings, e.g. reminders, backup, units" value="${esc(setQ)}" aria-label="Search settings" autocomplete="off"></div><div id="setelse"></div>`}
function setFilter(){const q=setQ.trim().toLowerCase(),secs=[...document.querySelectorAll('#view details.mesec')];let hit=0;
 secs.forEach(d=>{const ok=!q||d.textContent.toLowerCase().includes(q);d.hidden=!ok;if(q&&ok){d.open=true;hit++}});
 const E=document.getElementById('setelse');if(E){const L=q?SETELSE.filter(x=>(x[0]+' '+x[1]).toLowerCase().includes(q)):[];E.innerHTML=(q&&!hit&&!L.length?'<p class="lab" style="margin:4px 2px">No settings match. Try another word.</p>':'')+(L.length?`<div class="card" style="margin-top:6px"><div class="lab">Elsewhere in the app</div>${L.map((x,i)=>`<button class="ghost setgo" data-i="${SETELSE.indexOf(x)}">${esc(x[0])} <span class="lab">· ${esc(x[1])}</span></button>`).join('')}</div>`:'')}}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(tab==='me'&&!document.getElementById('setq')&&document.querySelector('#view details.mesec')){const w=document.querySelector('#view .wrap'),fr=w.querySelector('.famrow'),h=w.querySelector('h1');(fr||h||w).insertAdjacentHTML(fr||h?'afterend':'afterbegin',setSearchHTML());if(setQ)setFilter()}}catch(e){}return r}}
document.addEventListener('input',e=>{if(e.target.id==='setq'){setQ=e.target.value;setFilter()}});
V0.addEventListener('click',e=>{const b=e.target.closest('.setgo');if(!b)return;const x=SETELSE[+b.dataset.i];setQ='';typeof x[2]==='function'?x[2]():go(x[2])});

/* ---------- Home: one Today checklist ---------- */
// Today › Log breakfast/lunch/dinner opens Eat › Food log on today, with that meal picked in Add food
function tdMealGo(m){try{pickMeal(m);foodDay=null}catch(x){}go('food');
 setTimeout(()=>{const c=document.getElementById('fdq')?.closest('.card');if(!c)return;c.scrollIntoView({block:'start',behavior:typeof RM==='function'&&RM()?'auto':'smooth'});c.classList.remove('tdflash');void c.offsetWidth;c.classList.add('tdflash')},60)}
function todayItems(){const d=today(),h=new Date().getHours(),F=st.food.filter(f=>f.d===d),I=[];
 const ml=k=>F.some(f=>f.ml===k);
 [['breakfast','🍳','Log breakfast',7],['lunch','🥪','Log lunch',12],['dinner','🍽️','Log dinner',18]].forEach(([k,e,l,at])=>{if(h>=at&&!ml(k))I.push({k:'meal-'+k,e,l,btn:'Log',act:`data-act="tdmeal" data-m="${k}"`})});
 try{const w=waterOn(d),g=waterGoal();if(g&&w<g)I.push({k:'water',e:'💧',l:`Water ${w} of ${g}`,btn:'+1',act:'data-act="tdwater"',p:w/g})}catch(e){}
 try{const x=typeof slNeedsRating==='function'&&slNeedsRating();if(x)I.push({k:'sleep',e:'😴',l:`Rate last night (${x.h.toFixed(1)} h)`,btn:'Rate',act:'data-act="tdsleep"'})}catch(e){}
 try{const DY=['SU','MO','TU','WE','TH','FR','SA'][new Date().getDay()];if((st.settings.days||[]).includes(DY)&&!sessions().some(s=>s.date===d))if(simpleToday()){if(!movesLog()[d])I.push({k:'workout',e:'🏋️',l:'Today’s easy moves',btn:'Start',act:'data-act="smgo"'})}else I.push({k:'workout',e:'🏋️',l:`Workout: ${st.plan.name||'today'}`,btn:'Start',act:'data-act="go"'})}catch(e){}
 try{const w=nf('weigh'),wd={SU:0,MO:1,TU:2,WE:3,TH:4,FR:5,SA:6}[w.wd];if(nfOn('weigh')&&new Date().getDay()===wd&&!st.weights.some(x=>x.d===d))I.push({k:'weigh',e:'⚖️',l:'Weigh-in day',btn:'Log',act:'data-act="tdweigh"'})}catch(e){}
 try{if(h>=17&&!moodOn())I.push({k:'mood',e:'🙂',l:'How was today?',btn:'Log',act:'data-act="tdmood"'})}catch(e){}
 try{const HL=st.habitList||[],HD=(st.habits||{})[d]||{};const left=HL.filter(x=>!HD[x.id||x.k||x]);if(HL.length&&left.length)I.push({k:'habits',e:'✅',l:`Habits: ${HL.length-left.length} of ${HL.length} done`,btn:'Open',act:'data-act="tdhab"'})}catch(e){}
 return I}
function todayCardHTML(){const I=todayItems(),done=I.length===0;
 return`<div class="card todaycard"><div class="ex-top"><h3 style="margin:0">Today</h3><span class="lab">${done?'All done 🌱':I.length+' left'}</span></div>
 ${done?'<p class="lab" style="margin:6px 0 0">Nothing left for now. Nice work!</p>':`<div class="tdlist">${I.map(x=>`<div class="tdrow"><span class="tde" aria-hidden="true">${x.e}</span><span class="tdl">${esc(x.l)}${x.p!=null?`<i class="tdbar"><i style="width:${Math.round(x.p*100)}%"></i></i>`:''}</span><button class="chip" ${x.act}>${esc(x.btn)}</button></div>`).join('')}</div>`}</div>`}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(tab==='home'){document.querySelectorAll('#view .slrate').forEach(n=>n.remove());if(!document.querySelector('#view .todaycard')){const h=document.querySelector('#view .hero');(h||document.querySelector('#view .wrap')).insertAdjacentHTML(h?'afterend':'afterbegin',todayCardHTML())}}}catch(e){}return r}}
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act^=td]');if(!b)return;const a=b.dataset.act;
 if(a==='tdmeal'){tdMealGo(b.dataset.m);return}
 if(a==='tdwater'){const U=snap();waterAdd(1);save();render();U('💧 Water +1');return}
 if(a==='tdweigh'){qaOpen('weight');return}if(a==='tdmood'){qaOpen('mood');return}if(a==='tdhab'){mindMode='habits';go('mind');return}if(a==='tdsleep'){bodyMode='sleep';go('body');return}});
