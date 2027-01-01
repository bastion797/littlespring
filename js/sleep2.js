/* Sleep quality: after a night is logged (by hand or by the phone), rate your energy and note what woke you.
   A 0–100 quality score (see sleepParts) comes from hours slept, when you went to bed, how steady your times are,
   how rested you feel, and interruptions. */
const SLINT=[['snore','😮‍💨','Snoring'],['bath','🚽','Bathroom'],['noise','🔊','Noise'],['dream','😵‍💫','Bad dream'],['temp','🌡️','Too hot or cold'],['pain','🤕','Pain'],['kids','🧸','Kids or pets'],['restless','🔄','Restless'],['phone','📱','Phone']];
const SLE=[[1,'😫','Exhausted'],[2,'😕','Tired'],[3,'😐','Okay'],[4,'🙂','Rested'],[5,'😄','Great']];
/* 15.59: timing counts too. Out of 100: hours 30, bedtime 15 (against the bedtime you set), steady times 20 (against your
   last 14 days), rested 20, undisturbed 15. A part without enough to go on is left out and the rest scaled up to 100. */
const slGap=(a,b)=>((a-b+720)%1440+1440)%1440-720;   // minutes from b to a around the clock, so midnight and day sleepers work
const slFade=(m,free,zero)=>Math.max(0,Math.min(1,(zero-m)/(zero-free)));
/* minutes off your usual bed and wake-up times: this night, and the nights before it on average (needs 4 of them) */
function slVary(x){const b=hm2m(x.bed),w=hm2m(x.wake),L=st.sleep.filter(y=>y.d<x.d&&y.d>=addD(x.d,-14)&&hm2m(y.bed)!=null&&hm2m(y.wake)!=null);if(b==null||w==null||L.length<4)return null;
 const off=(k,me)=>{const A=L.map(y=>slGap(hm2m(y[k]),me)),u=tmMed(A);return[Math.abs(u),A.reduce((s,v)=>s+Math.abs(v-u),0)/A.length]},B=off('bed',b),W=off('wake',w);
 return{night:(B[0]+W[0])/2,lately:(B[1]+W[1])/2}}
function sleepParts(x){const h=+x.h,P=[],b=hm2m(x.bed),T=BA_T;
 P.push({n:'Hours',max:30,v:h<7?Math.max(0,30-(7-h)*10):h>9?Math.max(15,30-(h-9)*5):30,s:`${h.toFixed(1)} h`});
 if(b!=null){const g=slGap(b,hm2m(bedT())),at=fmtHM(x.bed);P.push({n:'Bedtime',max:15,v:15*(g>=0?slFade(g,30,180):slFade(-g,120,300)),
  s:g>30?T('In bed at {x}, {x} past your bedtime',at,fmtMins(g)):g<-120?T('In bed at {x}, {x} before your bedtime',at,fmtMins(g)):T('In bed at {x}, a good time for you',at)})}
 const V=slVary(x);if(V){const m=Math.max(V.night,V.lately);P.push({n:'Steady times',max:20,v:20*slFade(m,30,120),
  s:m<=30?'Close to your usual times':V.night>=V.lately?T('This night was about {x} off your usual times',fmtMins(Math.round(m/5)*5)):T('Your times have shifted by about {x} lately',fmtMins(Math.round(m/5)*5))})}
 else P.push({n:'Steady times',max:0,v:0,s:'Counts once you have 5 nights with bed and wake-up times'});
 P.push({n:'How rested you feel',max:20,v:x.q?(+x.q-1)/4*20:10,s:x.q?SLE[x.q-1][2]:'Not rated yet'});
 const wk=+x.wk||0,I=x.int||[];P.push({n:'Undisturbed',max:15,v:Math.max(0,15-Math.min(4,wk)*4-I.length*3),
  s:[wk?t(`Woke ${wk}×`):'',...I.map(k=>t((SLINT.find(i=>i[0]===k)||[,,k])[2]))].filter(Boolean).join(" · ")||'No wake-ups noted'});
 return P}
function sleepQ(x){if(!x||!(x.h>0))return null;const P=sleepParts(x),sum=k=>P.reduce((a,p)=>a+p[k],0);return Math.round(sum('v')/sum('max')*100)}
function slQualHTML(){const x=st.sleep.filter(y=>+y.h>0).sort((a,b)=>a.d<b.d?-1:1).pop();if(!x)return'';
 return`<div class="card" id="slqual"><div class="ex-top"><h3>💤 Sleep quality</h3><span class="lab">${esc(fmtD(x.d))}</span></div><div class="big" style="font-size:38px">${sleepQ(x)}<span style="font-size:18px"> / 100</span></div>
 ${sleepParts(x).map(p=>{const r=p.max?p.v/p.max:0;return`<div style="margin-top:10px"><div class="row" style="justify-content:space-between;gap:8px;flex-wrap:nowrap"><b>${p.n}</b><span class="lab" style="flex:none">${p.max?`${Math.round(p.v)}/${p.max}`:'–'}</span></div>${p.max?`<div aria-hidden="true" style="height:6px;border-radius:3px;background:var(--line);overflow:hidden;margin:3px 0"><div style="height:100%;width:${Math.round(r*100)}%;background:${r>=.7?'var(--ok,#5f8f5a)':r>=.4?'#C9A227':'#c2410c'}"></div></div>`:''}<div class="lab">${esc(p.s)}</div></div>`}).join('')}
 <label class="row" style="gap:8px;margin-top:12px;align-items:center;justify-content:space-between"><span>Your bedtime</span><input type="time" data-hset="bedT" value="${esc(bedT())}" style="width:auto;max-width:150px"></label>
 <p class="lab" style="margin:6px 0 0">The bedtime part compares with this time. Your bedtime reminder uses it too.</p></div>`}
const slNeedsRating=()=>{const L=st.sleep.slice().sort((a,b)=>a.d<b.d?-1:1),x=L[L.length-1];return x&&x.d>=addD(today(),-1)&&!x.q&&!x.rated?x:null};
function slRateHTML(x,compact){const t=`${x.h.toFixed(1)} h${x.bed?` · ${esc(x.bed)}–${esc(x.wake)}`:''}`;
 return`<div class="card slrate" data-slid="${esc(x.id)}"><h3 style="margin:0">😴 How did you sleep${x.d===today()?' last night':' on '+esc(fmtD(x.d))}?</h3><p class="lab" style="margin:2px 0 8px">${x.src==='phone'?'Your phone logged ':''}${t}</p>
 <div class="lab">Energy this morning</div><div class="row slen" style="gap:6px;margin:4px 0 8px;flex-wrap:nowrap">${SLE.map(([v,e,l])=>`<button type="button" class="chip" data-act="slen" data-v="${v}" aria-pressed="${+x.q===v}" aria-label="${l}" title="${l}">${e}</button>`).join('')}</div><div class="row slenl lab"><span>Exhausted</span><span>${+x.q?esc(SLE.find(s=>s[0]===+x.q)[2]):''}</span><span>Great</span></div>
 ${compact?'':slIntHTML(x)}<div class="row" style="gap:6px;margin-top:8px">${compact?`<a class="btn" href="#body" data-act="gobody" data-m="sleep">More details</a>`:''}<button class="pri" data-act="slsave">Save</button></div></div>`}
function slIntHTML(x){const I=x&&x.int||[],wk=x&&+x.wk||0;
 return`<div class="lab">Woke up during the night</div><div class="row" style="gap:6px;margin:4px 0 8px">${[0,1,2,3,4].map(n=>`<button type="button" class="chip" data-act="slwk" data-v="${n}" aria-pressed="${wk===n}">${n===4?'4+':n===0?'Not once':n+'×'}</button>`).join('')}</div>
 <div class="lab">Anything else get in the way?</div><div class="row" style="gap:6px;margin:4px 0 0">${SLINT.map(([k,e,l])=>`<button type="button" class="chip" data-act="slint" data-k="${k}" aria-pressed="${I.includes(k)}">${e} ${l}</button>`).join('')}</div>`}
// draft while choosing, saved with Save
let slDraft=null;
const slFind=id=>st.sleep.find(x=>x.id===id);
V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act^=sl]');if(!b)return;const a=b.dataset.act;if(!['slen','slwk','slint','slsave'].includes(a))return;
 const card=b.closest('.slrate,#sf');if(!card)return;const id=card.dataset.slid||'form';if(!slDraft||slDraft.id!==id){const x=slFind(id);slDraft={id,q:x?x.q:null,wk:x?+x.wk||0:0,int:x?[...(x.int||[])]:[]}}
 if(a==='slen')slDraft.q=+b.dataset.v;if(a==='slwk')slDraft.wk=+b.dataset.v;if(a==='slint'){const k=b.dataset.k,i=slDraft.int.indexOf(k);i<0?slDraft.int.push(k):slDraft.int.splice(i,1)}
 if(a==='slsave'){const x=slFind(id);if(x){if(slDraft.q)x.q=slDraft.q;x.wk=slDraft.wk;x.int=slDraft.int;x.rated=1;save();toast(`Saved · sleep quality ${sleepQ(x)}`)}slDraft=null;render();return}
 card.querySelectorAll('[data-act=slen]').forEach(c=>c.setAttribute('aria-pressed',+c.dataset.v===slDraft.q));card.querySelectorAll('[data-act=slwk]').forEach(c=>c.setAttribute('aria-pressed',+c.dataset.v===slDraft.wk));
 card.querySelectorAll('[data-act=slint]').forEach(c=>c.setAttribute('aria-pressed',slDraft.int.includes(c.dataset.k)));
 if(id==='form'&&a==='slen'){const r=card.querySelector(`input[name=sq][value="${slDraft.q}"]`);if(r)r.checked=true}});
// the manual form: add wake-ups and interruptions, and save them with the night
document.addEventListener('submit',ev=>{if(ev.target.id!=='sf')return;const d=($('#sd')||{}).value||today(),D=slDraft&&slDraft.id==='form'?slDraft:null;
 setTimeout(()=>{const x=st.sleep.find(y=>y.d===d);if(x&&D){x.wk=D.wk;x.int=D.int;x.rated=1;save();render()}slDraft=null},0)},true);
{const _v=vSleep;vSleep=function(){const r=_v.apply(this,arguments);try{const c=$('#bodyc'),x=slNeedsRating();if(x)c.insertAdjacentHTML('afterbegin',slRateHTML(x,false));
  const f=$('#sf');if(f&&!f.querySelector('[data-act=slwk]')){const btn=f.querySelector('button.pri.wide');btn.insertAdjacentHTML('beforebegin','<details class="slmore" style="margin:6px 0"><summary class="lab" style="cursor:pointer;min-height:36px;display:flex;align-items:center">Wake-ups and interruptions</summary>'+slIntHTML(null)+'</details>')}
  {const ch=c.querySelector('#schart');if(ch&&!c.querySelector('#slqual'))ch.closest('.card').insertAdjacentHTML('beforebegin',slQualHTML())}
  // quality score and what got in the way, in the list of nights
  c.querySelectorAll('[data-act=edsl]').forEach(b=>{const x=slFind(b.dataset.id),td=b.closest('tr')&&b.closest('tr').children[3];if(!x||!td)return;const q=sleepQ(x);
   td.innerHTML=`${q!=null&&(x.q||x.rated)?`<b title="Sleep quality">${q}</b>`:''}${x.q?` <span class="lab">${SLE[x.q-1][1]}</span>`:''}${(x.int||[]).map(k=>(SLINT.find(i=>i[0]===k)||[,''])[1]).join('')}${+x.wk?` <span class="lab">woke ${x.wk}×</span>`:''}${x.src==='phone'?' <span title="Tracked by your phone">📱</span>':''}`})}catch(e){}return r}}
// Home: a small reminder to rate the night the phone logged
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(tab==='home'){const x=slNeedsRating();if(x&&!document.querySelector('#view .slrate')){const h=document.querySelector('#view .homehero,#view .tabhero,#view .hero');(h||document.querySelector('#view .wrap')).insertAdjacentHTML(h?'afterend':'afterbegin',slRateHTML(x,true))}}}catch(e){}return r}}
