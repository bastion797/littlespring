/* Littlespring · Your big picture and maintenance mode (12.74). Body › Weight.
   - The goal date card also shows how far you've come: start, now and goal, as a progress bar.
   - Once your 7-day average reaches your goal, Littlespring offers maintenance mode: a weight range around your goal
     (± 1.5 kg / 3 lb, you can change it), where your average sits in it, and a calorie target to keep you there
     (from your own food log and weight trend when there's enough data, or from the calculator).
   - If the average stays above the range for 2 weeks, Sprig mentions it gently once. Nothing is ever a penalty.
   Saved in st.settings.maint {on, center, band, since, kcal0}. */
const mtCfg=()=>{const m=st.settings.maint;return m&&typeof m==='object'?m:null};
const mtOn=()=>{const m=mtCfg();return !!(m&&m.on&&+m.center)};
function mtAvg(n){const W=wts().slice(-(n||7));return W.length?W.reduce((a,e)=>a+(+e.w),0)/W.length:null}
function mtBand(){const kg=st.settings.unit==='kg';const m=mtCfg();return +(m&&m.band)||(kg?1.5:3)}
function mtMaintKcal(){try{const A=typeof adaptEstimate==='function'?adaptEstimate():null;if(A&&A.ok)return{k:A.est,from:'log'}}catch(e){}
 try{const R=typeof calcRes==='function'?calcRes():null;if(R&&R.tdee)return{k:R.tdee,from:'calc'}}catch(e){}return null}
// weeks in a row (ending this week) where the weekly average was inside the range
function mtWeeksIn(){if(!mtOn())return 0;const m=mtCfg(),b=mtBand(),W=wts();let n=0;
 for(let i=0;i<104;i++){const end=addD(today(),-7*i),start=addD(end,-6);if(start<m.since&&i>0)break;const L=W.filter(e=>e.d>=start&&e.d<=end);if(!L.length)break;const a=L.reduce((x,e)=>x+(+e.w),0)/L.length;if(Math.abs(a-m.center)<=b)n++;else break}return n}
function mtStart(){const W=wts(),m=mtCfg();return W.length?+W[0].w:null}
function bigPictureHTML(){const g=+st.settings.goal,W=wts();if(!g||W.length<2||mtOn())return'';const s=+W[0].w,now=mtAvg(3),u=esc(st.settings.unit);if(now==null||Math.abs(s-g)<.5)return'';
 const pct=Math.max(0,Math.min(100,Math.round((s-now)/(s-g)*100)));
 return`<div class="bigpic" style="margin-top:10px"><div class="row" style="justify-content:space-between"><span class="lab">Start ${s.toFixed(1)} ${u}</span><span class="lab">Goal ${g} ${u}</span></div>
  <div class="mtbar" role="img" aria-label="${pct}% of the way to your goal"><span style="width:${pct}%"></span></div>
  <p class="lab" style="margin:4px 0 0">${pct>=100?'You made it!':pct>0?`${pct}% of the way there, now around ${now.toFixed(1)} ${u}.`:'Every journey starts somewhere.'}</p></div>`}
function maintHTML(){const m=mtCfg(),u=esc(st.settings.unit),g=+st.settings.goal,a=mtAvg(7);
 if(!mtOn()){if(!g||a==null||wts().length<3)return'';const reached=Math.abs(a-g)<=.3*(st.settings.unit==='kg'?1:2.2)||((wts()[0].w>g)?a<=g:a>=g);if(!reached)return'';
  return`<div class="card" id="mtoffer" style="border-left:4px solid var(--acc)"><h3 style="margin:0">🎉 You reached your goal</h3><p style="margin:6px 0">Want to switch to maintenance? Littlespring will help you stay in a comfortable range around ${g} ${u} instead of counting down.</p>
   <div class="row" style="gap:8px"><button class="pri" data-act="mton">Start maintenance</button><button class="ghost" data-act="mtlater">Not now</button></div></div>`}
 const b=mtBand(),lo=m.center-b,hi=m.center+b,pos=a==null?50:Math.max(0,Math.min(100,(a-(lo-b))/(4*b)*100)),wk=mtWeeksIn(),K=mtMaintKcal(),kt=+st.settings.kcalT||0;
 const where=a==null?'Weigh in to see where you are.':a<lo?'A little below your range.':a>hi?'A little above your range.':'Right in your range.';
 return`<div class="card" id="mtcard"><div class="row" style="justify-content:space-between;align-items:center"><h3 style="margin:0">Maintenance</h3><span class="lab">${wk?`${wk} week${wk===1?'':'s'} in range`:''}</span></div>
  <p style="margin:6px 0 2px">Your range: <b>${lo.toFixed(1)}–${hi.toFixed(1)} ${u}</b></p>
  <div class="mtrange" role="img" aria-label="${where}"><span class="mtin"></span>${a!=null?`<span class="mtdot" style="left:${pos}%"></span>`:''}</div>
  <p class="lab" style="margin:4px 0 8px">${a!=null?`<span>7-day average ${a.toFixed(1)} ${u}.</span> `:''}<span>${where}</span> <span>Ups and downs of a few ${st.settings.unit==='kg'?'kg':'lb'} from water and salt are normal.</span></p>
  ${K&&Math.abs(K.k-kt)>=50?`<p style="margin:0 0 8px">${K.from==='log'?'From your food log and weight trend, about':'From the calculator, about'} <b>${K.k.toLocaleString()} kcal</b> a day keeps you steady.</p><button data-act="mtkcal" data-k="${K.k}">Use ${K.k.toLocaleString()} kcal as my target</button>`:''}
  <details style="margin-top:8px"><summary class="lab">Change range</summary><div class="row" style="gap:6px;margin-top:6px;align-items:center"><label class="lab" for="mtcen">Center</label><input id="mtcen" inputmode="decimal" value="${m.center}" style="width:90px"><label class="lab" for="mtbd">±</label><input id="mtbd" inputmode="decimal" value="${b}" style="width:70px"><span class="lab">${u}</span></div>
   <button class="ghost" data-act="mtoff" style="margin-top:8px">Stop maintenance and set a new goal</button></details></div>`}
{const _vw=vWeight;vWeight=function(){const r=_vw.apply(this,arguments);try{const E=document.querySelector('#bodyc .card[style*="border-left:4px solid var(--acc)"]');
 if(E&&!E.querySelector('.bigpic'))E.insertAdjacentHTML('beforeend',bigPictureHTML());
 const grid=document.querySelector('#bodyc .grid');const h=maintHTML();if(h&&grid&&!document.getElementById('mtcard')&&!document.getElementById('mtoffer')&&!(st.settings.maint&&st.settings.maint.later&&st.settings.maint.later>Date.now()))grid.insertAdjacentHTML('beforebegin',h);
 if(mtOn()){const gc=[...document.querySelectorAll('#bodyc .card')].find(c=>/🎯/.test(c.textContent)&&/Goal date/.test(c.textContent));if(gc)gc.remove()}}catch(e){}return r}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act^=mt]');if(!b)return;const a=b.dataset.act,S=st.settings;
 if(a==='mton'){S.maint={on:true,center:+S.goal,band:mtBand(),since:today(),kcal0:+S.kcalT||null};save();render();toast('Maintenance mode is on');return}
 if(a==='mtsee'){bodyMode='weight';go('body');return}
 if(a==='mtlater'){S.maint={...(S.maint||{}),later:Date.now()+7*864e5};save();render();return}
 if(a==='mtkcal'){const U=snap();S.kcalT=+b.dataset.k;if(S.kcalLo)delete S.kcalLo;save();render();U(`Calorie target set to ${(+b.dataset.k).toLocaleString()} kcal`);return}
 if(a==='mtoff'){ask('Stop maintenance? You can set a new goal weight after.','Stop').then(ok=>{if(!ok)return;S.maint={on:false};save();render()});return}},true);
document.addEventListener('change',e=>{const id=e.target.id;if(id!=='mtcen'&&id!=='mtbd')return;const m=mtCfg();if(!m)return;const v=+String(e.target.value).replace(',','.');if(!(v>0))return;
 if(id==='mtcen'){m.center=v;st.settings.goal=v}else m.band=Math.min(v,10);save();render()},true);
/* Sprig mentions it once if the 2-week average sits above the range */
{const _sp=sprigTips;sprigTips=function(){const T=_sp.apply(this,arguments);try{if(mtOn()){const m=mtCfg(),a=mtAvg(14),b=mtBand();
 if(a!=null&&a>m.center+b&&wts().slice(-14).length>=4&&wts()[wts().length-1].d>=addD(today(),-3))T.push({id:'mtdrift'+today().slice(0,7),p:40,t:`Your weight has been a little above your range lately. No stress: small steps like a walk after dinner or an extra veggie side can nudge it back.`,b:['See weight','mtsee']});}T.sort((x,y)=>y.p-x.p)}catch(e){}return T}}
