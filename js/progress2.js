/* Littlespring · Seeing your progress (12.69).
   - Year in Pixels (Mind › Mood): every day of the year as a square, colored by mood, energy, sleep or movement.
   - On this day (Hub › Overview): what you logged a year ago, or 6 months or a month ago when there's no year yet.
   - Sprig's weekly letter: the weekly check-in opens as a short letter from Sprig.
   - Nutrient finder (Eat › Food log): foods you already eat, and recipes, that are high in fiber or protein. */
let pixMode='m',pixYear=null;
const PIXC={m:['#F07C6C','#F2A93B','#E8D36A','#A9C97A','#6FA567'],e:['#F07C6C','#F2A93B','#E8D36A','#A9C97A','#6FA567'],sl:['#F07C6C','#F2A93B','#A9C97A','#6FA567'],mv:['#E9DED3','#A9C97A','#6FA567']};
function pixVal(k,d){if(k==='m'||k==='e'){const m=(st.moods||[]).find(x=>x.d===d);return m&&m[k]?+m[k]-1:null}
 if(k==='sl'){const s=st.sleep.find(x=>x.d===d);if(!s)return null;const h=+s.h;return h<6?0:h<7?1:h<=9?3:2}
 if(k==='mv'){const w=sessions().some(s=>s.date===d),wa=st.walks.some(x=>x.d===d);if(d>today())return null;return w?2:wa?1:(st.food.some(f=>f.d===d)||st.sleep.some(s=>s.d===d)?0:null)}return null}
function pixelsHTML(){const y=pixYear||+today().slice(0,4),C=PIXC[pixMode],sz=9,gap=2,W=31*(sz+gap)+22,H=12*(sz+gap)+2;let cells='',n=0;
 const ML=['J','F','M','A','M','J','J','A','S','O','N','D'];
 for(let mo=0;mo<12;mo++){cells+=`<text x="0" y="${mo*(sz+gap)+sz-1}" font-size="8" fill="currentColor" opacity=".6">${ML[mo]}</text>`;
  const dim=new Date(y,mo+1,0).getDate();for(let dd=1;dd<=dim;dd++){const d=`${y}-${String(mo+1).padStart(2,'0')}-${String(dd).padStart(2,'0')}`,v=pixVal(pixMode,d);if(v!=null)n++;
   cells+=`<rect x="${20+(dd-1)*(sz+gap)}" y="${mo*(sz+gap)}" width="${sz}" height="${sz}" rx="2" fill="${v==null?'var(--line,#eee)':C[v]}"${d===today()?' stroke="currentColor" stroke-width="1"':''}><title>${d}</title></rect>`}}
 const L={m:['Rough','Low','Okay','Good','Great'],e:['Very low','Low','Okay','Good','High'],sl:['Under 6 h','6 to 7 h','Over 9 h','7 to 9 h'],mv:['Rest','Walk','Workout']}[pixMode];
 const ord=pixMode==='sl'?[0,1,3,2]:L.map((_,i)=>i);
 return`<div class="card" id="pixcard"><div class="ex-top"><h3>📅 Year in pixels</h3><div class="row" style="gap:4px"><button class="ghost" data-act="pixy" data-d="-1" aria-label="Previous year">‹</button><b>${y}</b><button class="ghost" data-act="pixy" data-d="1" aria-label="Next year" ${y>=+today().slice(0,4)?'disabled':''}>›</button></div></div>
 <div class="seg" style="margin:6px 0 8px">${[['m','Mood'],['e','Energy'],['sl','Sleep'],['mv','Movement']].map(([k,l])=>`<button data-act="pixm" data-k="${k}" aria-pressed="${pixMode===k}">${l}</button>`).join('')}</div>
 <svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Every day of ${y}" style="width:100%;height:auto">${cells}</svg>
 <div class="row" style="gap:10px;flex-wrap:wrap;margin-top:6px">${ord.map(i=>`<span class="lab" style="display:inline-flex;align-items:center;gap:4px"><i style="width:10px;height:10px;border-radius:2px;background:${C[i]}"></i>${L[i]}</span>`).join('')}</div>
 ${n?'':'<p class="lab" style="margin:6px 0 0">Nothing logged in this year yet.</p>'}</div>`}
{const _vm=vMood;vMood=function(){const r=_vm.apply(this,arguments);try{const c=$('#bodyc');if(c&&!c.querySelector('#pixcard'))c.insertAdjacentHTML('beforeend',pixelsHTML())}catch(e){console.error(e)}return r}}
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=pixm],[data-act=pixy]');if(!b)return;if(b.dataset.act==='pixm')pixMode=b.dataset.k;else pixYear=(pixYear||+today().slice(0,4))+(+b.dataset.d);render()});

/* ---------- on this day ---------- */
function otdDay(){const t=today(),cands=[[addD(t,-365),'A year ago today'],[addD(t,-182),'Six months ago'],[addD(t,-28),'Four weeks ago']];
 for(const [d,l] of cands){const S=sessions().filter(s=>s.date===d),mo=(st.moods||[]).find(x=>x.d===d),w=st.weights.find(x=>x.d===d),g=(typeof grat==='function'?grat():[]).filter(x=>x.d===d),j=(typeof journal==='function'?journal():[]).filter(x=>x.d===d),wa=st.walks.filter(x=>x.d===d),sl=st.sleep.find(x=>x.d===d);
  const L=[];S.forEach(s=>L.push(['💪',s.routine||'Workout']));wa.forEach(x=>L.push(['🚶',`${x.m} minute walk`]));if(mo&&mo.m)L.push(['🙂',`Mood ${['','rough','low','okay','good','great'][mo.m]}`+(mo.w&&mo.w.length?' · '+mo.w.join(', ').toLowerCase():'')]);
  if(sl)L.push(['😴',`${(+sl.h).toFixed(1)} hours of sleep`]);if(w)L.push(['⚖️',`${w.w} ${st.settings.unit}`]);g.forEach(x=>(Array.isArray(x.t)?x.t:[x.t]).filter(Boolean).forEach(v=>L.push(['🙏',String(v)])));j.forEach(x=>L.push(['📝',String(x.x||'').slice(0,120)]));
  if(L.length>=1)return{d,l,L:L.filter(x=>x[1]).slice(0,5)}}return null}
function otdHTML(){const o=otdDay();if(!o)return'';return`<div class="card" id="otdcard"><div class="ex-top"><h3>📅 ${esc(o.l)}</h3><span class="lab">${esc(fmtD(o.d))}</span></div>
 ${o.L.map(([i,t])=>`<div class="row" style="gap:8px;flex-wrap:nowrap;padding:4px 0;align-items:flex-start"><span>${i}</span><span>${esc(t)}</span></div>`).join('')}</div>`}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(tab==='hub'&&hubMode==='over'&&!document.getElementById('otdcard')){const h=otdHTML();if(h){const lab=document.getElementById('labcard');if(lab)lab.insertAdjacentHTML('afterend',h);else{const w=document.querySelector('#view .wrap');if(w)w.insertAdjacentHTML('beforeend',h)}}}}catch(e){}return r}}

/* ---------- Sprig's weekly letter ---------- */
function letterHTML(){const {ws,we}=recapWeek(),R=recapData(ws,we),nm=((st.ecard&&st.ecard.name)||'').split(' ')[0],P=[];
 P.push(R.S.length>=R.t?`You hit your target this week: ${R.S.length} workout${R.S.length===1?'':'s'}${R.walk?` and ${R.walk} minutes of walking`:''}. I grew a little taller watching you.`:R.S.length?`You moved on ${R.S.length} day${R.S.length===1?'':'s'} this week${R.walk?` and walked ${R.walk} minutes`:''}. Every one of those counts.`:`This week was a quiet one for workouts, and that’s okay. Rest is part of growing too.`);
 if(R.sh!=null)P.push(R.sh>=7?`You slept ${R.sh.toFixed(1)} hours a night on average. Well rested looks good on you.`:`You slept ${R.sh.toFixed(1)} hours a night on average. A little more sleep would help everything else feel easier.`);
 if(R.timingTip)P.push(`Something I noticed: ${R.timingTip.charAt(0).toLowerCase()+R.timingTip.slice(1)}`);
 const S=wgSuggest(),g=S[(+st.settings.wgPick||0)%S.length];if(g)P.push(`For next week, how about this: ${g.t.charAt(0).toLowerCase()+g.t.slice(1)}?`);
 return`<div class="sprletter"><div class="lab">${esc(fmtD(ws))} – ${esc(fmtD(we))}</div><p><b>${nm?'Dear '+esc(nm)+',':'Hello friend,'}</b></p>${P.map(p=>`<p>${esc(p)}</p>`).join('')}<p>Love,<br><b>Sprig</b> 🌱</p></div>`}
{const _ci=checkinHTML;checkinHTML=function(){const h=_ci.apply(this,arguments);if(!h)return h;return h.replace('<button class="pri" data-act="wgset">','<button data-act="letteropen">📝 Read Sprig’s letter</button><button class="pri" data-act="wgset">')}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act=letteropen],[data-act=letterx]');if(!b)return;e.preventDefault();e.stopPropagation();let o=document.getElementById('letterov');
 if(b.dataset.act==='letterx'){if(o)o.remove();return}
 if(!o){o=document.createElement('div');o.id='letterov';o.setAttribute('role','dialog');o.setAttribute('aria-label','Sprig’s letter');document.body.appendChild(o)}
 o.innerHTML=`<div class="letter-in">${letterHTML()}<button class="pri wide" data-act="letterx" style="margin-top:12px">Close</button></div>`},true);

/* ---------- nutrient finder ---------- */
let nfK=null;
function nutFinder(k){const since=addD(today(),-120),by={};st.food.filter(f=>f.d>=since&&f[k]!=null&&+f[k]>0).forEach(f=>{const n=String(f.nm||f.n||'').replace(/^[\d.\/½¼¾]+\s*(×\s*)?/,'').trim();if(!n)return;const o=by[n]||(by[n]={n,v:0,c:0});o.v=Math.max(o.v,+f[k]);o.c++});
 const mine=Object.values(by).sort((a,b)=>b.v-a.v).slice(0,5);let rx=[];try{rx=allRecipes().filter(r=>r[k]!=null&&+r[k]>0).sort((a,b)=>b[k]-a[k]).slice(0,3)}catch(e){}return{mine,rx}}
function nutFinderHTML(){const K=[['fb','Fiber','g'],['p','Protein','g']];const F=nfK?nutFinder(nfK):null,u=nfK?K.find(x=>x[0]===nfK)[2]:'';
 return`<div class="nfind" style="margin-top:10px"><div class="row" style="gap:6px;flex-wrap:wrap;align-items:center"><span class="lab">Find foods high in</span>${K.map(([k,l])=>`<button class="chip" data-act="nfk" data-k="${k}" aria-pressed="${nfK===k}">${l}</button>`).join('')}</div>
 ${F?`<div style="margin-top:6px">${F.mine.length?`<div class="lab">Foods you already eat</div>${F.mine.map(x=>`<div class="row" style="justify-content:space-between;gap:8px;padding:2px 0"><span>${esc(x.n)}</span><b style="white-space:nowrap">${Math.round(x.v*10)/10} ${u}</b></div>`).join('')}`:'<p class="lab" style="margin:4px 0">Nothing in your log has this yet.</p>'}
  ${F.rx.length?`<div class="lab" style="margin-top:6px">Recipes</div>${F.rx.map(r=>`<div class="row" style="justify-content:space-between;gap:8px;padding:2px 0"><span>${esc(r.name)}</span><b style="white-space:nowrap">${Math.round(r[nfK])} ${u}</b></div>`).join('')}`:''}</div>`:''}</div>`}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(tab==='food'){const g=document.querySelector('#view .nutgrid');if(g&&!document.querySelector('#view .nfind'))g.insertAdjacentHTML('afterend',nutFinderHTML())}}catch(e){}return r}}
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=nfk]');if(!b)return;nfK=nfK===b.dataset.k?null:b.dataset.k;render()});
