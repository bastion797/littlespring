/* Littlespring · Vacation mode: no reminders, streaks paused (not lost), and a "Enjoy your break" screen
   that's the first thing you see. You can tap past it, change the dates, or come back early. */

// st.settings.vacs = [{from:'2026-12-20', to:'2026-12-28' or null (until you turn it off)}], newest last
const VACS=()=>Array.isArray(st.settings.vacs)?st.settings.vacs:(st.settings.vacs=[]);
function vacNow(d){d=d||today();return VACS().find(v=>v&&v.from<=d&&(!v.to||v.to>=d))||null}
function vacNext(){const t=today();return VACS().filter(v=>v&&v.from>t).sort((a,b)=>a.from<b.from?-1:1)[0]||null}
const HAVE_VACART=false;   // true once art pack 12's vacation.png is in img/art
const VACART=()=>typeof HAVE_VACART!=='undefined'&&HAVE_VACART?'img/art/vacation.webp':'img/art/buddy-and-sprig.webp';

/* ---------- reminders: none while you're away, one "welcome back" on the morning you return ---------- */
{const _np=natPlan;natPlan=function(){const v=vacNow();if(!v)return _np();if(!v.to)return[];
 const d=new Date(v.to+'T09:00');d.setDate(d.getDate()+1);return[{id:990,title:'Welcome back! 🌱',body:`${typeof BUDDY!=='undefined'?BUDDY:'Sprig'} and Sprig missed you. Ready to grow a little today?`,schedule:{at:d.toISOString(),allowWhileIdle:true},extra:{go:'home'}}]}}

/* ---------- streaks: a week spent mostly on vacation is paused, not missed ---------- */
function vacWeek(ws){let n=0;for(let i=0;i<7;i++){const x=new Date(ws+'T12:00');x.setDate(x.getDate()+i);if(vacNow(iso(x)))n++}return n>=3}
streakInfo=function(){const tgt=st.settings.target||1,S=sessions();if(!S.length)return{n:0,shields:0,used:[],next:4};
 const first=wkStart(S[S.length-1].date),cur=wkStart(today()),weeks=[];for(let w=first;w<=cur;){weeks.push(w);const d=new Date(w+'T12:00');d.setDate(d.getDate()+7);w=iso(d)}
 let run=0,sh=0,since=0;const used=[],paused=[];
 weeks.forEach(w=>{const ok=weekCount(w)>=tgt;if(w===cur){if(ok){run++;since++;if(since>=4){if(sh<2)sh++;since=0}}return}
  if(ok){run++;since++;if(since>=4){if(sh<2)sh++;since=0}}else if(vacWeek(w)){paused.push(w)}else if(sh>0&&run>0){sh--;used.push(w);run++}else{run=0;since=0}});
 return{n:run,shields:sh,used,paused,next:4-since}};

/* ---------- the screen you see first ---------- */
let vacSeen=false;
function vacScreen(force){const v=vacNow();let o=document.getElementById('vacov');if(!v){if(o)o.hidden=true;return}
 if(!force&&(vacSeen||sessionStorage.getItem('ls_vac')===today()))return;
 if(!o){o=document.createElement('div');o.id='vacov';o.setAttribute('role','dialog');o.setAttribute('aria-label','Vacation mode');document.body.appendChild(o)}
 const back=v.to?(()=>{const x=new Date(v.to+'T12:00');x.setDate(x.getDate()+1);return iso(x)})():null;
 o.innerHTML=`<div class="vac-box"><img src="${VACART()}" alt="Sprig and Dewey relaxing" class="vac-art"><h1>Enjoy your break!</h1>
  <p>${v.to?`You’re on vacation until <b>${esc(fmtD(v.to))}</b>. See you when you get back on ${esc(fmtD(back))}!`:'You’re on vacation. See you when you get back!'}</p>
  <p class="lab">No reminders while you’re away, and your workout streak is paused, not lost.</p>
  <button class="pri wide" data-vac="skip">Use the app anyway</button>
  <div class="row" style="gap:8px;margin-top:8px"><button class="ghost" data-vac="edit" style="flex:1">Change dates</button><button class="ghost" data-vac="end" style="flex:1">I’m back early</button></div></div>`;
 o.hidden=false;vacSeen=true}
function vacSkip(){const o=document.getElementById('vacov');if(o)o.hidden=true;try{sessionStorage.setItem('ls_vac',today())}catch(e){}}
function vacEnd(){const v=vacNow();if(!v)return;const y=new Date(today()+'T12:00');y.setDate(y.getDate()-1);if(v.from>=today())st.settings.vacs=VACS().filter(x=>x!==v);else v.to=iso(y);save();vacSkip();
 try{natReminders(true)}catch(e){}render();toast('Welcome back! Reminders are on again 🌱')}
document.addEventListener('click',e=>{const b=e.target.closest('#vacov [data-vac]');if(!b)return;const k=b.dataset.vac;
 if(k==='skip')vacSkip();if(k==='end')vacEnd();if(k==='edit'){vacSkip();meSecOpen.vac=true;go('me');setTimeout(()=>{const c=document.getElementById('vaccard');c&&c.scrollIntoView({block:'center',behavior:'smooth'})},400)}});
{const _bi=backInside;backInside=function(){const o=document.getElementById('vacov');if(o&&!o.hidden){vacSkip();return true}return _bi()}}

/* ---------- the settings card (Me → Settings → Vacation mode) ---------- */
function vacHTML(){const v=vacNow(),n=vacNext(),t=today(),cur=v||n;
 return`<div class="card" id="vaccard"><p class="lab" style="margin:0 0 8px">Going away? Turn off every reminder, pause your workout streak, and get a calm welcome screen instead of to-dos.</p>
  ${v?`<p style="margin:0 0 8px"><b>You’re on vacation${v.to?` until ${esc(fmtD(v.to))}`:''}.</b></p>`:n?`<p style="margin:0 0 8px"><b>Vacation planned: ${esc(fmtD(n.from))}${n.to?` – ${esc(fmtD(n.to))}`:''}</b></p>`:''}
  <div class="grid"><label class="f" style="margin:0"><span>From</span><input type="date" id="vacfrom" value="${esc(cur?cur.from:t)}" min="${v?'':t}"></label>
  <label class="f" style="margin:0"><span>Until (last day away)</span><input type="date" id="vacto" value="${esc(cur&&cur.to||'')}"></label></div>
  <p class="lab" style="margin:4px 0 8px">Leave “Until” empty to stay on vacation until you turn it off.</p>
  <div class="row" style="gap:8px"><button class="pri" data-act="vacsave">${cur?'Save dates':'Start vacation'}</button>${cur?`<button data-act="vacoff">${v?'I’m back':'Cancel vacation'}</button>`:''}</div></div>`}
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=vacsave],[data-act=vacoff]');if(!b)return;
 if(b.dataset.act==='vacoff'){const v=vacNow();if(v)return vacEnd();const n=vacNext();if(n){st.settings.vacs=VACS().filter(x=>x!==n);save();render();toast('Vacation canceled')}return}
 const f=document.getElementById('vacfrom').value||today(),t=document.getElementById('vacto').value||null;
 if(t&&t<f){toast('“Until” needs to be after “From”');return}
 const cur=vacNow()||vacNext();if(cur){cur.from=f;cur.to=t}else VACS().push({from:f,to:t});save();
 try{natReminders(true)}catch(e){}render();
 if(vacNow()){sessionStorage.removeItem('ls_vac');vacSeen=false;vacScreen(true)}else toast(`Vacation set for ${fmtD(f)}${t?' – '+fmtD(t):''}. Reminders pause then.`)});

/* show it on open, and again each new day you open the app while away */
{const _r=render;render=function(){const x=_r.apply(this,arguments);try{if(st.settings.welcomed)vacScreen()}catch(e){}return x}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&sessionStorage.getItem('ls_vac')!==today()){vacSeen=false;try{vacScreen()}catch(e){}}});
