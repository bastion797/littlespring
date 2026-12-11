/* Sleep quality: after a night is logged (by hand or by the phone), rate your energy and note what woke you.
   A 0–100 quality score comes from hours slept, how rested you feel, and interruptions. */
const SLINT=[['snore','😮‍💨','Snoring'],['bath','🚽','Bathroom'],['noise','🔊','Noise'],['dream','😵‍💫','Bad dream'],['temp','🌡️','Too hot or cold'],['pain','🤕','Pain'],['kids','🧸','Kids or pets'],['restless','🔄','Restless'],['phone','📱','Phone']];
const SLE=[[1,'😫','Exhausted'],[2,'😕','Tired'],[3,'😐','Okay'],[4,'🙂','Rested'],[5,'😄','Great']];
function sleepQ(x){if(!x||!(x.h>0))return null;const h=+x.h,hs=h>=7&&h<=9?45:h<7?Math.max(0,45-(7-h)*14):Math.max(25,45-(h-9)*8);
 const e=x.q?(+x.q-1)/4*35:17,w=Math.min(4,+x.wk||0)*5,i=(x.int||[]).length*4;return Math.max(0,Math.min(100,Math.round(hs+e+20-w-i)))}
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
  // quality score and what got in the way, in the list of nights
  c.querySelectorAll('[data-act=edsl]').forEach(b=>{const x=slFind(b.dataset.id),td=b.closest('tr')&&b.closest('tr').children[3];if(!x||!td)return;const q=sleepQ(x);
   td.innerHTML=`${q!=null&&(x.q||x.rated)?`<b title="Sleep quality">${q}</b>`:''}${x.q?` <span class="lab">${SLE[x.q-1][1]}</span>`:''}${(x.int||[]).map(k=>(SLINT.find(i=>i[0]===k)||[,''])[1]).join('')}${+x.wk?` <span class="lab">woke ${x.wk}×</span>`:''}${x.src==='phone'?' <span title="Tracked by your phone">📱</span>':''}`})}catch(e){}return r}}
// Home: a small reminder to rate the night the phone logged
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(tab==='home'){const x=slNeedsRating();if(x&&!document.querySelector('#view .slrate')){const h=document.querySelector('#view .homehero,#view .tabhero,#view .hero');(h||document.querySelector('#view .wrap')).insertAdjacentHTML(h?'afterend':'afterbegin',slRateHTML(x,true))}}}catch(e){}return r}}
