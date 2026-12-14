/* Littlespring · Self-care (Body › Self-care): small routines for your eyes, teeth, skin, hair and nails.
   Pick the routines you want; check them off each day, week or month. Everything stays on this device. */

const SCSRC={ada:['American Dental Association: brushing your teeth','https://www.mouthhealthy.org/all-topics-a-z/brushing-your-teeth/'],
 aad:['American Academy of Dermatology: sunscreen','https://www.aad.org/media/stats-sunscreen'],
 aao:['American Academy of Ophthalmology: screen time and your eyes','https://aao.org/newsroom/news-releases/detail/protect-your-eyes-from-too-much-screen-time']};
// [id, group, what, when (am, pm, day, week, month, 3mo), a short tip, source]
const SCR=[['teeth-am','Teeth','Brush your teeth for 2 minutes','am','Use a fluoride toothpaste and a soft-bristled brush.','ada'],
 ['teeth-pm','Teeth','Brush your teeth before bed','pm','Two minutes again, last thing at night.','ada'],
 ['floss','Teeth','Clean between your teeth','pm','Floss, a small brush or a water flosser, once a day.','ada'],
 ['brushnew','Teeth','Change your toothbrush','3mo','Every three or four months, or sooner if the bristles fray.','ada'],
 ['eye2020','Eyes','Take 20-20-20 screen breaks','day','Every 20 minutes, look at something about 20 feet away for 20 seconds, and remember to blink.','aao'],
 ['sunscreen','Skin','Sunscreen, SPF 30 or higher','am','Broad spectrum and water resistant. Reapply about every two hours when you’re outside.','aad'],
 ['washface','Skin','Wash your face','pm','A gentle cleanser and lukewarm water.',''],
 ['moisturize','Skin','Moisturize','am','',''],
 ['lipbalm','Skin','Lip balm','day','',''],
 ['skincheck','Skin','Look over your skin for new or changing spots','month','Show a doctor any spot that’s new, changing, itching or bleeding.',''],
 ['shower','Body','Shower or bathe','day','',''],
 ['hairwash','Hair','Wash your hair','week','As often as suits your hair type.',''],
 ['haircare','Hair','Condition or care for your scalp','week','',''],
 ['nails','Hands and nails','Trim your nails','week','',''],
 ['handcream','Hands and nails','Moisturize your hands','day','','']];
const SCSTART=['teeth-am','teeth-pm','floss','eye2020','sunscreen','washface'];
const SCWHEN={am:'Morning',pm:'Evening',day:'Any time today',week:'This week',month:'This month','3mo':'Every 3 months'};
const SCEMO={am:'☀️',pm:'🌙',day:'✨',week:'📅',month:'📅','3mo':'📅'};
function scData(){let S=st.selfcare;if(!S||typeof S!=='object'||Array.isArray(S))S=st.selfcare={};if(!Array.isArray(S.on))S.on=[];if(!Array.isArray(S.custom))S.custom=[];if(!S.log||typeof S.log!=='object')S.log={};return S}
const scAll=()=>SCR.concat(scData().custom.map(c=>[c.id,'Your own',c.name,c.when,'','']));
const scMine=()=>{const on=new Set(scData().on);return scAll().filter(r=>on.has(r[0]))};
// is it done for its period (today, this week, this month, last 90 days)?
function scDone(id,when,d=today()){const L=scData().log;if(['am','pm','day'].includes(when))return(L[d]||[]).includes(id);
 const D=Object.keys(L).filter(k=>(L[k]||[]).includes(id));if(!D.length)return false;
 if(when==='week'){const W=wkDays();return D.some(x=>x>=W[0]&&x<=W[6])}if(when==='month')return D.some(x=>x.slice(0,7)===d.slice(0,7));
 const c=new Date(d+'T12:00');c.setDate(c.getDate()-90);return D.some(x=>x>=iso(c))}
function scToggle(id){const S=scData(),d=today(),r=scAll().find(x=>x[0]===id);if(!r)return;
 if(scDone(id,r[3])&&!['am','pm','day'].includes(r[3])){Object.keys(S.log).forEach(k=>{S.log[k]=(S.log[k]||[]).filter(x=>x!==id);if(!S.log[k].length)delete S.log[k]})}
 else{const a=S.log[d]||(S.log[d]=[]);const i=a.indexOf(id);i<0?a.push(id):a.splice(i,1);if(!a.length)delete S.log[d]}
 const cut=new Date();cut.setDate(cut.getDate()-400);Object.keys(S.log).forEach(k=>{if(k<iso(cut))delete S.log[k]});save()}
function scProgress(){const M=scMine().filter(r=>['am','pm','day'].includes(r[3]));return[M.filter(r=>scDone(r[0],r[3])).length,M.length]}
let scEdit=false;
// 12.98: a small picture for each kind of care
const SCGICO={Teeth:'teeth',Eyes:'eye-care',Skin:'skin-care',Hair:'hair-care','Hands and nails':'nails'};
const scIco=r=>{const n=r[0]==='sunscreen'?'sunscreen':SCGICO[r[1]];return n?`<img src="img/emo/${n}.webp" alt="" class="scico">`:''};
function vSelfCare(){const M=scMine(),[a,n]=scProgress();
 const groups=Object.keys(SCWHEN).map(w=>[w,M.filter(r=>r[3]===w)]).filter(g=>g[1].length);
 $('#bodyc').innerHTML=`<div class="card wide schead"><img src="img/art/still-selfcare.webp" alt="" class="schban"><div><h3 style="margin:0">Small things, every day</h3><p class="lab" style="margin:4px 0 0">${M.length?`${a} of ${n} done today. Tap to check things off.`:'Pick a few routines for your eyes, teeth, skin and hair. Start small.'}</p></div></div>
 ${M.length?`<div class="card" id="sctoday">${groups.map(([w,L])=>`<div class="lab" style="margin:8px 0 2px">${SCEMO[w]} ${SCWHEN[w]}</div>${L.map(r=>{const ok=scDone(r[0],r[3]);return`<label class="scrow${ok?' ok':''}"><input type="checkbox" data-sc="${esc(r[0])}" ${ok?'checked':''}>${scIco(r)}<span><b>${esc(r[2])}</b>${r[4]?`<span class="lab">${esc(r[4])}</span>`:''}</span></label>`}).join('')}`).join('')}</div>`
 :`<div class="card" id="sctoday"><p style="margin:0 0 8px">Not sure where to start? These six cover teeth, eyes and skin.</p><button class="pri" data-act="scstart">Add a simple starter routine</button></div>`}
 <details class="card" id="scpick" ${scEdit?'open':''}><summary><b>Choose your routines</b></summary>
 ${[...new Set(scAll().map(r=>r[1]))].map(g=>`<div class="lab" style="margin:10px 0 2px">${SCGICO[g]?`<img src="img/emo/${SCGICO[g]}.webp" alt="" class="emo"> `:''}${esc(g)}</div>${scAll().filter(r=>r[1]===g).map(r=>`<label class="scrow"><input type="checkbox" data-scon="${esc(r[0])}" ${scData().on.includes(r[0])?'checked':''}><span><span>${esc(r[2])}</span> <span class="lab sctag">${esc(SCWHEN[r[3]])}</span></span>${r[1]==='Your own'?`<button class="ghost" data-act="scdel" data-id="${esc(r[0])}" aria-label="Remove ${esc(r[2])}">✕</button>`:''}</label>`).join('')}`).join('')}
 <form id="scadd" class="row" style="gap:6px;margin-top:10px;flex-wrap:nowrap"><input id="scname" placeholder="Add your own, e.g. stretch my neck" aria-label="Your own routine" style="flex:1;min-width:0"><select id="scwhen" aria-label="When">${Object.entries(SCWHEN).map(([k,l])=>`<option value="${k}">${l}</option>`).join('')}</select><button>Add</button></form></details>
 <div class="card"><b>Where these tips come from</b><ul class="lab" style="margin:6px 0 0;padding-left:18px">${Object.values(SCSRC).map(([t,u])=>`<li><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></li>`).join('')}</ul><p class="lab" style="margin:6px 0 0">General tips, not medical advice. Ask your doctor, dentist or eye doctor about anything that worries you.</p></div>`}
SUBS.body.splice(SUBS.body.findIndex(x=>x.bm==='care')+1,0,{p:'body',l:'Self-care',bm:'self'});
{const _v=vBody;vBody=function(){if(bodyMode!=='self')return _v.apply(this,arguments);$('#view').innerHTML='<div class="wrap"><h1>Self-care</h1><div id="bodyc"></div></div>';vSelfCare()}}
V0.addEventListener('change',e=>{const t=e.target;if(t.dataset.sc){scToggle(t.dataset.sc);render();return}
 if(t.dataset.scon){const S=scData(),id=t.dataset.scon;S.on=t.checked?[...new Set(S.on.concat(id))]:S.on.filter(x=>x!==id);save();scEdit=true;render()}});
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=scstart],[data-act=scdel]');if(!b)return;const S=scData();
 if(b.dataset.act==='scstart'){S.on=[...new Set(S.on.concat(SCSTART))];save();render();toast('Starter routine added. Change it under Choose your routines')}
 else{S.custom=S.custom.filter(c=>c.id!==b.dataset.id);S.on=S.on.filter(x=>x!==b.dataset.id);scEdit=true;save();render()}});
V0.addEventListener('submit',e=>{if(e.target.id!=='scadd')return;e.preventDefault();const n=$('#scname').value.trim();if(!n)return;const S=scData(),id='c'+Date.now().toString(36);
 S.custom.push({id,name:n.slice(0,80),when:$('#scwhen').value});S.on.push(id);scEdit=true;save();render()});
// what are you interested in? / Sprig's tour
if(typeof INTS!=='undefined')INTS.splice(INTS.findIndex(x=>x[0]==='care')+1,0,['self','✨','Self-care: eyes, teeth, skin and hair',['body|self']]);
if(typeof TOUR!=='undefined')TOUR.splice(TOUR.findIndex(x=>x[1].m&&x[1].m.bodyMode==='care')+1,0,['body',{p:'body',m:{bodyMode:'self'},sel:'#sctoday'},'<b>Self-care</b> keeps small routines for your eyes, teeth, skin and hair, with a starter set if you’re not sure where to begin.']);
if(typeof PRIV!=='undefined'&&!PRIV.some(x=>x[0]==='selfcare'))PRIV.push(['selfcare','✨','Self-care routines','Your routines and the days you checked them off',()=>Object.keys((st.selfcare||{}).log||{}).length,o=>({selfcare:o.selfcare}),()=>{st.selfcare={}}]);
