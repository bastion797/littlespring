/* Littlespring · A calmer first run (14.11).
   Right after the welcome screen, new people pick what they want help with first (the same interests as
   "What are you interested in?" in tour.js). Only those parts show at the start: bottom tabs, setup steps,
   Getting started, Home cards, the Today list and rings. Nothing is removed: everything else is tucked away
   and comes back with one tap ("Want help with more?" on Home, Me › Arrange tabs, or Dewey's menu).
   People who set up before 14.11 never see this: it only runs inside first-time setup. */

let wzPick=false;const frSel=new Set();
const frOn=k=>{try{return intOn(k)}catch(e){return true}};
const frAny=(...k)=>k.some(frOn);
// which setup steps apply: 1 About you (calories), 2 Training, 3 Eating
const frStepOK=i=>i===0||(i===1?frAny('move','food','weight'):i===2?frOn('move'):i===3?frOn('food'):false);
function frNext(i){for(let j=i+1;j<=3;j++)if(frStepOK(j))return j;return null}
function frPrev(i){for(let j=i-1;j>=1;j--)if(frStepOK(j))return j;return 0}
function frLast(){for(let j=3;j>=1;j--)if(frStepOK(j))return j;return-1}
// the picker is part of first-time setup only (not "Set your goals" again from Getting started)
const frAsk=()=>!st.settings.welcomed&&!st.settings.wzAgain;
// the interests offered first (Self-care, health care and stats can be added later)
const FRMAIN=['move','food','weight','sleep','yoga','mind'];

function frPickHTML(){const L=INTS.filter(x=>FRMAIN.includes(x[0]));
 return`<div class="card wzcard" id="frpick" style="padding:20px 16px"><img src="img/art/still-interests.webp" alt="" style="width:96px;height:96px;object-fit:contain;display:block;margin:0 auto 4px">
 <h2 style="margin:0 0 4px;text-align:center">What would you like help with first?</h2>
 <p class="mut" style="margin:0 0 4px;text-align:center">Pick one or two. We’ll start with just those, so things stay calm.</p>
 <div class="intlist frlist">${L.map(([k,i,l])=>`<label class="introw frrow"><input type="checkbox" data-frp="${k}" ${frSel.has(k)?'checked':''}><span aria-hidden="true">${i}</span><span>${l}</span></label>`).join('')}</div>
 <p class="lab" style="margin:10px 0 0;text-align:center">You can add the rest any time. Nothing is deleted or locked.</p>
 <div class="row" style="gap:8px;margin-top:14px;flex-wrap:nowrap"><button data-act="wz" data-g="back">‹ Back</button><button class="pri" style="flex:1" data-act="wz" data-g="next">Continue</button></div>
 <button class="ghost" data-act="frall" style="width:100%;margin-top:6px">Show me everything</button></div>`}
document.addEventListener('change',e=>{const c=e.target.closest('[data-frp]');if(!c)return;c.checked?frSel.add(c.dataset.frp):frSel.delete(c.dataset.frp)});

// at the start, Mind's Lessons and Therapy go with “Mind, mood and habits”, so the Mind tab only shows if you picked it
const frIds=(k,ids)=>k==='mind'?ids.concat(['mind|learn','mind|therapy']):ids;
// turn on what was picked, tuck away the rest (same layout.off / layout.hidden that tour.js uses)
function frApply(sel){const L=lay(),A=new Set(INTS.flatMap(x=>frIds(x[0],x[3]))),off=new Set((L.off||[]).filter(id=>!A.has(id))),hid=new Set((L.hidden||[]).filter(id=>!(L.off||[]).includes(id)));
 if(sel)INTS.forEach(([k,,,ids])=>{if(!sel.has(k))frIds(k,ids).forEach(id=>{off.add(id);hid.add(id)})});
 const S=st.settings;S.layout={...L,off:[...off],hidden:[...hid]};S.intDone=1;S.frFirst=sel?[...sel]:'all';save();try{navOffApply()}catch(e){}}
// Continue on the picker (called from the setup buttons in training.js)
function frContinue(){if(!frSel.size){toast('Pick at least one, or tap Show me everything');return}
 frApply(frSel);wzPick=false;const n=frNext(0);if(n==null)return finishWelcome();wzStep=n;save();render();scrollTo(0,0)}
V0.addEventListener('click',e=>{if(!e.target.closest('[data-act=frall]'))return;frApply(null);wzPick=false;wzStep=1;save();render();scrollTo(0,0)});

// setup: show the picker, skip steps that don't apply, the progress dots count only the steps you'll see, and the last one says Finish
{const _v=vWelcome;vWelcome=function(){if(wzPick&&frAsk()){const r=_v.apply(this,arguments);const w=document.querySelector('#view .wrap');if(w)w.innerHTML=frDots('pick')+frPickHTML();return r}
 const r=_v.apply(this,arguments);try{const w=document.querySelector('#view .wrap'),d=w&&w.firstElementChild;if(d&&!d.classList.contains('card'))d.outerHTML=frDots(wzStep);
  if(wzStep>0&&wzStep===frLast()){const b=document.querySelector('#view [data-act=wz][data-g=next]');if(b&&!/Finish/.test(b.textContent))b.textContent='Finish'}}catch(e){}return r}}
function frDots(cur){const L=[0,...(frAsk()?['pick']:[]),...[1,2,3].filter(frStepOK)],i=Math.max(0,L.indexOf(cur));
 return`<div class="row" style="gap:6px;justify-content:center;margin:6px 0 14px" aria-hidden="true">${L.map((_,j)=>`<span style="width:${j===i?22:8}px;height:8px;border-radius:4px;background:${j<=i?'var(--acc)':'var(--line)'}"></span>`).join('')}</div>`}

/* ---------- after setup: only what was picked ---------- */
// Explore on my own: don't ask about interests again when the picker already did
// (tour.js opens "What are you interested in?" only while intDone isn't set)

// Home cards that belong to a part of the app that's tucked away
const FRHOME={next:['move'],phase:['move'],treat:['move'],meals:['food'],stats:['move','weight','care']};
const FRRING={food:['food'],workout:['move'],'qa:walk':['move'],mind:['mind']};
{const _h=vHome;vHome=function(){const r=_h.apply(this,arguments);try{if(tourOffSet().size){
 // workouts tucked away: the top of Home doesn't count workouts
 if(!frOn('move')){const h=document.querySelector('#view .hero');if(h){h.querySelectorAll('svg.ring,.week,.legend').forEach(n=>n.remove());const H=h.querySelector('h1'),P=h.querySelector('.hero-in p');if(H)H.textContent='Little by little';if(P)P.textContent='Small steps add up.'}}
 Object.entries(FRHOME).forEach(([k,I])=>{if(!frAny(...I))document.querySelectorAll(`#view .hsec[data-hk="${k}"]`).forEach(n=>n.remove())});
 document.querySelectorAll('#view [data-act=ringgo]').forEach(b=>{const I=FRRING[b.dataset.to];if(I&&!frAny(...I))b.remove()});
 const more=frMoreHTML();if(more){const g=document.querySelector('#view .gscard');if(g)g.insertAdjacentHTML('afterend',more);else{const w=document.querySelector('#view .wrap');if(w)w.insertAdjacentHTML('beforeend',more)}}}}catch(e){}return r}}
// Today list: leave out meals, workouts, weigh-ins, sleep, mood or habits that are tucked away
{const _t=todayItems;todayItems=function(){const I=_t.apply(this,arguments);if(!tourOffSet().size)return I;
 const need={workout:['move'],weigh:['weight'],sleep:['sleep'],mood:['mind'],habits:['mind']};
 return I.filter(x=>/^meal-/.test(x.k)?frOn('food'):need[x.k]?frAny(...need[x.k]):true)}}
// Getting started: only the steps for what's on
const FRGS={goals:['move','food','weight'],weight:['weight'],workout:['move'],food:['food'],sleep:['sleep'],mood:['mind'],habit:['mind'],meals:['food'],health:['move','weight','sleep']};
function frGsOK(id){const I=FRGS[id];return!I||frAny(...I)}

/* ---------- want help with more? ---------- */
// a small card on Home with the parts that are tucked away, one tap each; "Not now" hides it for a week
function frMoreHTML(){const S=st.settings;if(!S.frFirst||S.frFirst==='all'||!S.welcomed)return'';if(+S.frMoreT&&Date.now()-S.frMoreT<7*864e5)return'';
 const L=INTS.filter(x=>!frOn(x[0]));if(!L.length)return'';
 return`<div class="card frmore" id="frmore"><div class="row" style="gap:10px;flex-wrap:nowrap;align-items:center"><img src="img/art/still-interests.webp" alt="" style="width:52px;height:52px;object-fit:contain;flex:none"><div style="flex:1;min-width:0"><b>Want help with more?</b><span class="lab" style="display:block">Tap to add it. It shows up in your tabs right away.</span></div></div>
 <div class="row" style="gap:6px;margin-top:8px">${L.map(([k,i,l])=>`<button class="chip" data-act="fradd" data-k="${k}"><span aria-hidden="true">${i}</span> ${l}</button>`).join('')}</div>
 <button class="ghost" data-act="frlater" style="margin-top:4px">Not now</button></div>`}
function frAdd(k){const I=INTS.find(x=>x[0]===k);if(!I)return;const L=lay(),ids=new Set(frIds(k,I[3]));
 st.settings.layout={...L,off:(L.off||[]).filter(x=>!ids.has(x)),hidden:(L.hidden||[]).filter(x=>!ids.has(x))};save();try{navOffApply()}catch(e){}render();toast(t('Added: {x}').replace('{x}',t(I[2])))}
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=fradd],[data-act=frlater]');if(!b)return;
 if(b.dataset.act==='fradd')frAdd(b.dataset.k);else{st.settings.frMoreT=Date.now();save();render()}});
// "What are you interested in?" later: with Mind on, Lessons and Therapy come back too
{const _s=intSave;intSave=function(){const r=_s.apply(this,arguments);try{if(frOn('mind')){const L=lay(),x=new Set(frIds('mind',[]));if((L.off||[]).some(id=>x.has(id))){st.settings.layout={...L,off:L.off.filter(id=>!x.has(id)),hidden:(L.hidden||[]).filter(id=>!x.has(id))};save();navOffApply();render()}}}catch(e){}return r}}
