/* Littlespring · Dewey's courses (12.82). Eight courses (Nutrition, Exercise science, Mind and psychology, Sleep and meditation, Cooking basics, Grocery shopping, First aid, Health numbers),
   9 lessons each, from data/courses.js (built by tools/lessons/build.py). A lesson is a run of short steps: Dewey's message on top
   of a reading card, check questions along the way, a "try this", then the sources. Home suggests the next lesson (one course
   after another); Mind › Lessons lists every course. Saved in st.learn {done:{lessonId:date}, ans:{"lessonId:card":choice},
   at:{lessonId:step}}. Lessons read in the old one-question format (l1…l21) still count for badges. */
const COURSES=()=>window.LS_COURSES||[];
const allLessons=()=>COURSES().flatMap(c=>c[4].map((l,i)=>({c,l,i})));
const lsnFind=id=>allLessons().find(x=>x.l[0]===id);
// lesson pictures (img/lsn/<id>.webp), listed in data/courses.js once their sheet is cut in
const lsnPic=(id,st_)=>(window.LS_LSNART||[]).includes(id)?`<img class="lsn-pic" src="img/lsn/${id}.webp" alt="" loading="lazy" style="${st_}">`:'';
const learnSt=()=>{let L=st.learn;if(!L||typeof L!=='object')L=st.learn={};['done','ans','at'].forEach(k=>{if(!L[k]||typeof L[k]!=='object'||Array.isArray(L[k]))L[k]={}});return L};
// suggested order: lesson 1 of each course, then lesson 2 of each, and so on
function lsnOrder(){const C=COURSES(),O=[];for(let i=0;i<9;i++)C.forEach(c=>{if(c[4][i])O.push(c[4][i][0])});return O}
function lessonToday(){const L=learnSt(),today_=today(),readToday=Object.keys(L.done).filter(k=>L.done[k]===today_&&lsnFind(k));
 const going=lsnOrder().find(id=>L.at[id]>0&&!L.done[id]),next=going||lsnOrder().find(id=>!L.done[id]);
 return{id:next||null,read:readToday.length>0,going:!!going}}
// steps: each Dewey message joins the card after it
function lsnSteps(l){const S=[];let pend=[];l[3].forEach((c,k)=>{if(c[0]==='d'){pend.push(c[1]);return}S.push({say:pend,card:c,k});pend=[]});if(pend.length)S.push({say:pend,card:null,k:-1});return S}
let lessonOpen=null;
function lessonCardHTML(){const T=lessonToday();if(!T.id)return`<div class="card lessoncard" id="lessoncard"><div class="lab">Dewey’s lessons</div><b>🏆 You finished every course!</b><p class="lab" style="margin:4px 0 0">Read any lesson again in Mind › Lessons.</p></div>`;
 const x=lsnFind(T.id),l=x.l,steps=lsnSteps(l).length,at=learnSt().at[l[0]]||0;
 return`<div class="card lessoncard" id="lessoncard"><div class="row" style="justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap">${lsnPic(l[0],'width:64px;height:64px;object-fit:contain;flex:none')}<div style="flex:1 1 11em;min-width:0"><div class="lab">Dewey’s lesson · ${esc(x.c[2])} · ${x.i+1} of ${x.c[4].length}</div><b>${l[1]} ${esc(l[2])}</b></div>
  <button ${T.read&&!T.going?'class="ghost"':'class="pri"'} data-act="lsnopen" data-id="${l[0]}">${at>0?'Continue':T.read?'Keep going':'Start'}</button></div>${T.read&&!T.going?`<p class="lab" style="margin:6px 0 0">Nice work today. This one’s here whenever you want it.</p>`:''}${at>0?`<div class="lsnbar" aria-hidden="true"><i style="width:${Math.round(at/steps*100)}%"></i></div>`:''}</div>`}
function lsnCardHTML(id,s){const c=s.card;if(!c)return'';const A=learnSt().ans,key=id+':'+s.k;
 if(c[0]==='p')return`<div class="card lsn-read"><h3 style="margin:0 0 6px">${esc(c[1])}</h3><p style="margin:0;font-size:1.05em;line-height:1.55">${esc(c[2])}</p></div>`;
 if(c[0]==='t')return`<div class="card lsn-try"><div class="lab">🌱 Try this</div><p style="margin:4px 0 0;font-size:1.05em;line-height:1.5">${esc(c[1])}</p></div>`;
 if(c[0]==='q'){const ans=A[key],ok=c[3];return`<div class="card lsn-q"><div class="lab">Quick check</div><b>${esc(c[1])}</b><div class="sosgrid" style="display:grid;gap:8px;margin-top:8px">${c[2].map((ch,i)=>`<button class="lsnch${ans!=null?(i===ok?' ok':i===ans?' no':''):''}" data-act="lsnans" data-key="${esc(key)}" data-i="${i}" ${ans!=null?'disabled':''}>${esc(ch)}</button>`).join('')}</div>
  ${ans!=null?`<p style="margin:10px 0 0" aria-live="polite">${ans===ok?'<b>That’s right.</b>':'<b>Not quite.</b>'} ${esc(c[4])}</p>`:''}</div>`}
 return''}
function lessonHTML(id){const x=lsnFind(id);if(!x)return'';const l=x.l,L=learnSt(),S=lsnSteps(l),n=S.length,at=Math.min(L.at[id]||0,n);
 const head=`<div class="row" style="justify-content:space-between;align-items:center"><span class="lab">${esc(x.c[1]+' '+x.c[2])} · Lesson ${x.i+1} of ${x.c[4].length}</span><button class="ghost" data-act="lsnx" aria-label="Close">✕</button></div>
  <h2 style="margin:4px 0 8px">${l[1]} ${esc(l[2])}</h2><div class="lsnbar" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${at}" aria-label="Lesson progress"><i style="width:${Math.round(at/n*100)}%"></i></div>`;
 if(at>=n){const nx=lessonToday().id;
  return`<div class="lsn-in" style="max-width:640px;margin:0 auto">${head}<div class="lsn-done card" style="text-align:center"><b style="font-size:1.15em">Lesson done!</b><p class="lab" style="margin:4px 0 0">${Object.keys(L.done).filter(k=>lsnFind(k)).length} of ${allLessons().length} lessons read</p></div>
   <div class="card"><h3 style="margin:0 0 6px">Sources</h3><p class="lab" style="margin:0 0 6px">Where this lesson’s facts come from.</p>${l[4].map(s=>`<p style="margin:6px 0"><a href="${esc(s[1])}" target="_blank" rel="noopener">${esc(s[0])}</a></p>`).join('')}</div>
   <div class="row" style="gap:8px;margin-top:10px">${nx&&nx!==id?`<button class="pri" style="flex:1" data-act="lsnopen" data-id="${nx}">Next lesson</button>`:''}<button class="ghost" style="flex:1" data-act="lsnx">Done</button></div></div>`}
 const s=S[at],c=s.card,q=c&&c[0]==='q',answered=!q||L.ans[id+':'+s.k]!=null;
 return`<div class="lsn-in" style="max-width:640px;margin:0 auto">${head}
  ${at===0?lsnPic(id,'display:block;margin:4px auto 8px;width:min(240px,60%);max-height:200px;object-fit:contain'):''}
  ${s.say.map(t=>`<div class="lsn-say"><img src="${typeof buddyArt==='function'?buddyArt('talk'):'img/art/buddy-idle-poster.webp'}" alt="" class="lsn-dew"><p>${esc(t)}</p></div>`).join('')}
  ${lsnCardHTML(id,s)}
  <div class="row" style="gap:8px;margin-top:12px">${at>0?`<button class="ghost" data-act="lsnback">‹ Back</button>`:''}<button class="pri" style="flex:1" data-act="lsnnext" ${answered?'':'disabled'}>${at===n-1?'Finish':'Next'}</button></div>
  ${answered?'':'<p class="lab" style="margin:6px 0 0;text-align:center">Pick an answer to keep going.</p>'}</div>`}
function lessonShow(){let o=document.getElementById('lsnsheet');if(!lessonOpen){if(o)o.remove();return}
 if(!o){o=document.createElement('div');o.id='lsnsheet';o.setAttribute('role','dialog');o.setAttribute('aria-label','Dewey’s lesson');document.body.appendChild(o)}o.innerHTML=lessonHTML(lessonOpen);o.scrollTop=0}
function vLessons(){const L=learnSt();
 $('#bodyc').innerHTML=lessonCardHTML()+COURSES().map(c=>{const d=c[4].filter(l=>L.done[l[0]]).length;
  return`<div class="card"><div class="row" style="justify-content:space-between;align-items:center"><h3 style="margin:0">${c[1]} ${esc(c[2])}</h3><span class="lab">${d} of ${c[4].length}</span></div><p class="lab" style="margin:2px 0 6px">${esc(c[3])}</p><div class="lsnbar" aria-hidden="true"><i style="width:${Math.round(d/c[4].length*100)}%"></i></div>
   ${c[4].map((l,i)=>`<button class="lsnrow" data-act="lsnopen" data-id="${l[0]}"><span style="display:flex;align-items:center;gap:8px">${lsnPic(l[0],'width:36px;height:36px;object-fit:contain;flex:none')}<span>${i+1}. ${(window.LS_LSNART||[]).includes(l[0])?'':l[1]+' '}${esc(l[2])}</span></span><span class="lab">${L.done[l[0]]?'✓ '+fmtD(L.done[l[0]]):(L.at[l[0]]>0?'Continue':'')}</span></button>`).join('')}</div>`}).join('')
  +`<p class="lab" style="margin:8px 4px">Every lesson lists its sources at the end. Lessons are general information, not medical advice.</p>`}
{const _vm=vMindTab;vMindTab=function(){if(mindMode!=='learn')return _vm.apply(this,arguments);$('#view').innerHTML=`<div class="wrap"><h1>Lessons</h1><div id="bodyc"></div></div>`;vLessons()}}
if(typeof SUBS!=='undefined'&&SUBS.mind&&!SUBS.mind.some(x=>x.nm==='learn'))SUBS.mind.push({p:'mind',l:'Lessons',nm:'learn'});
/* the next lesson on Home, after the first card */
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(tab==='home'&&st.settings.welcomed&&!st.settings.lessonsOff&&!document.getElementById('lessoncard')){const c=document.querySelector('#view #bodyc')||document.querySelector('#view .wrap');const first=c&&c.querySelector('.card');if(first)first.insertAdjacentHTML('afterend',lessonCardHTML())}}catch(e){}return r}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act^=lsn]');if(!b)return;const a=b.dataset.act;e.stopPropagation();const L=learnSt();
 if(a==='lsnopen'){const was=lessonOpen;lessonOpen=b.dataset.id;const S=lsnSteps(lsnFind(lessonOpen).l);if(L.done[lessonOpen]&&(L.at[lessonOpen]||0)>=S.length)L.at[lessonOpen]=0;save();if(!was)history.pushState({lsn:1},'');lessonShow();return}
 if(a==='lsnx'){lessonOpen=null;lessonShow();if(history.state&&history.state.lsn)history.back();render();return}
 if(a==='lsnans'){L.ans[b.dataset.key]=+b.dataset.i;save();lessonShow();return}
 if(a==='lsnback'){L.at[lessonOpen]=Math.max(0,(L.at[lessonOpen]||0)-1);save();lessonShow();return}
 if(a==='lsnnext'){const n=lsnSteps(lsnFind(lessonOpen).l).length,at=(L.at[lessonOpen]||0)+1;L.at[lessonOpen]=at;if(at>=n&&!L.done[lessonOpen])L.done[lessonOpen]=today();save();lessonShow();return}},true);
window.addEventListener('popstate',()=>{if(lessonOpen){lessonOpen=null;lessonShow();render()}});
