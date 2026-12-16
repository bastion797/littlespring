/* 12.97: the list of nights fits the screen, shows one week at a time (‹ › to page, a month picker to jump),
   and has headings for each column. Every night is still kept. */
let slPg=0,slMon='';
function slWeek(pg){const end=addD(today(),-7*pg),start=addD(end,-6);return{start,end}}
function slLogHTML(L){if(!L.length)return'';
 const oldest=L[0].d,maxPg=Math.max(0,Math.ceil(dDiff(oldest,today())/7));slPg=Math.min(Math.max(0,slPg),maxPg);
 const W=slWeek(slPg),rows=L.filter(x=>x.d>=W.start&&x.d<=W.end).reverse(),loc=appLang(),
  dm=d=>new Date(d+'T12:00').toLocaleDateString(loc,{month:'short',day:'numeric'}),
  wd=d=>new Date(d+'T12:00').toLocaleDateString(loc,{weekday:'short'}),
  months=[...new Set(L.map(x=>x.d.slice(0,7)))].reverse(),curM=slMon&&W.start.slice(0,7)<=slMon&&W.end.slice(0,7)>=slMon?slMon:W.end.slice(0,7);
 const mLab=m=>new Date(m+'-15T12:00').toLocaleDateString(loc,{month:'long',year:'numeric'});
 return`<div class="card" id="sllog"><div class="row slnav" style="gap:6px;flex-wrap:nowrap;align-items:center;justify-content:space-between">
  <button class="chip" data-act="slpg" data-d="1" ${slPg>=maxPg?'disabled':''} aria-label="Older week">‹</button>
  <label style="flex:1;min-width:0;text-align:center"><span class="lab" style="display:block">${esc(dm(W.start))} – ${esc(dm(W.end))}</span><select id="slmon" aria-label="Jump to a month" style="max-width:100%">${months.map(m=>`<option value="${m}" ${m===curM?'selected':''}>${esc(mLab(m))}</option>`).join('')}${months.includes(curM)?'':`<option value="" selected>${esc(mLab(curM))}</option>`}</select></label>
  <button class="chip" data-act="slpg" data-d="-1" ${slPg<=0?'disabled':''} aria-label="Newer week">›</button></div>
  ${rows.length?`<table class="sltab"><thead><tr><th>Night</th><th>Bed – wake</th><th class="r">Hours</th><th class="r">Quality</th><th aria-label="Edit or delete"></th></tr></thead><tbody>${rows.map(x=>`<tr><td class="sld"><b>${esc(wd(x.d))}</b> <span class="lab">${esc(dm(x.d))}</span></td><td class="slt" data-l="${esc(t('Bed – wake'))}">${esc(x.bed||'')}<wbr>–${esc(x.wake||'')}</td><td class="r slh" data-l="${esc(t('Hours'))}">${x.h.toFixed(1)}</td><td class="r mut slq" data-l="${esc(t('Quality'))}">${x.q?esc(x.q)+'/5':''}${x.src==='phone'?' <span title="Tracked by your phone">📱</span>':''}</td><td class="r sla"><div class="slact"><button class="ghost" data-act="edsl" data-id="${esc(x.id)}" aria-label="Edit night of ${esc(fmtD(x.d))}" title="Edit">✎</button><button class="ghost del" data-act="delsl" data-id="${esc(x.id)}" aria-label="Delete night" title="Delete">✕</button></div></td></tr>`).join('')}</tbody></table>`:`<p class="lab" style="margin:10px 0 0">No nights logged this week.</p>`}</div>`}
const dDiff=(a,b)=>Math.round((Date.parse(b+'T12:00')-Date.parse(a+'T12:00'))/864e5);
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=slpg]');if(!b)return;slPg+=+b.dataset.d;slMon='';render()});
V0.addEventListener('change',e=>{if(e.target.id!=='slmon'||!e.target.value)return;const m=e.target.value,L=st.sleep.filter(x=>x.d.slice(0,7)===m).sort((a,b)=>a.d<b.d?-1:1),last=L.length?L[L.length-1].d:m+'-28';
 slMon=m;slPg=Math.max(0,Math.floor(dDiff(last,today())/7));render()});
