/* Littlespring · Body measurements (12.57): chest, hips, arm, thigh and body fat % next to weight and waist, on
   Body › Weight. Saved in st.meas as {id, d, chest, hips, arm, thigh, bf}; lengths in your units (in or cm), body fat in %. */
const MEASK=[['chest','Chest'],['hips','Hips'],['arm','Arm'],['thigh','Thigh'],['bf','Body fat']];
const measU=k=>k==='bf'?'%':wu();
const trW=x=>typeof window.t==='function'?window.t(x):x;   // a word in the app's language, for text built in code
const measOK=(k,v)=>v!=null&&isFinite(v)&&(k==='bf'?v>=2&&v<=75:v>0&&v<300);
function meas(){return(Array.isArray(st.meas)?st.meas:[]).filter(m=>m&&typeof m==='object'&&/^\d{4}-\d\d-\d\d$/.test(m.d)).slice().sort((a,b)=>a.d<b.d?-1:1)}
let measPick=null;

/* ---------- the form: “More measurements” folds open under weight and waist ---------- */
function measFormHTML(){const L=meas(),last={};L.forEach(m=>MEASK.forEach(([k])=>{if(m[k]!=null)last[k]=m[k]}));
 return`<details class="moremeas" id="mmore" ${L.length?'':''}><summary>📏 More measurements <span class="lab">(optional)</span></summary>
 <div class="g2 mgrid">${MEASK.map(([k,l])=>`<label class="f" style="margin:0"><span>${l} (${measU(k)})</span><input id="m-${k}" inputmode="decimal" placeholder="${last[k]!=null?esc(last[k]):'Optional'}"></label>`).join('')}</div>
 <p class="lab" style="margin:8px 0 0">Measure relaxed, at the widest point, on the same side each time. Every 2 to 4 weeks is plenty. Body fat % from a scale or a caliper works.</p></details>`}

/* ---------- the card: latest of each, change since the first, a chart and recent entries ---------- */
function measHTML(){const L=meas();if(!L.length)return'';
 const has=MEASK.filter(([k])=>L.some(m=>m[k]!=null));if(!has.length)return'';
 if(!measPick||!has.some(([k])=>k===measPick))measPick=has[0][0];
 const rows=has.map(([k,l])=>{const V=L.filter(m=>m[k]!=null),f=V[0],z=V[V.length-1],ch=z[k]-f[k];
  return`<tr><td>${l}</td><td class="r"><b>${esc(z[k])}</b> ${measU(k)}<span class="lab" style="display:block;font-size:12px">${V.length>1?`${(ch>0?'+':'')+ch.toFixed(1)} since ${fmtD(f.d)}`:fmtD(z.d)}</span></td></tr>`}).join('');
 return`<div class="card" id="meascard"><div class="ex-top"><h3>📏 Measurements</h3><span class="lab">${L.length} entr${L.length===1?'y':'ies'}</span></div>
 <table><tbody>${rows}</tbody></table>
 ${has.length>1?`<div class="row scroll-x" style="gap:6px;margin-top:10px">${has.map(([k,l])=>`<button class="chip" data-act="measpick" data-k="${k}" aria-pressed="${measPick===k}">${l}</button>`).join('')}</div>`:''}
 <div class="fig" style="min-height:180px"><svg id="mchart" role="img" aria-label="${esc((MEASK.find(x=>x[0]===measPick)||[])[1]||'')} over time"></svg></div>
 <details style="margin-top:6px"><summary class="lab" style="cursor:pointer;min-height:40px;display:flex;align-items:center">Recent entries</summary>
 <table><tbody>${L.slice().reverse().slice(0,10).map(m=>`<tr><td>${fmtD(m.d)}</td><td class="lab">${MEASK.filter(([k])=>m[k]!=null).map(([k,l])=>`${esc(trW(l))} ${esc(m[k])}${k==='bf'?'%':''}`).join(' · ')}</td><td class="r"><button class="ghost del" data-act="delmeas" data-id="${esc(m.id||m.d)}" aria-label="Delete measurements from ${esc(fmtD(m.d))}">✕</button></td></tr>`).join('')}</tbody></table></details></div>`}

{const _w=vWeight;vWeight=function(){const r=_w.apply(this,arguments);try{
 const b=document.querySelector('#wf button.pri');if(b)b.insertAdjacentHTML('beforebegin',measFormHTML());
 const h=measHTML();if(h){const box=document.querySelector('#bodyc > div'),tb=box&&[...box.children].reverse().find(x=>x.tagName==='TABLE');if(tb)tb.insertAdjacentHTML('beforebegin',h);else if(box)box.insertAdjacentHTML('beforeend',h)}
 if(h)regChart(()=>lineChart($('#mchart'),meas().filter(m=>m[measPick]!=null).map(m=>({d:m.d,y:+m[measPick]})),{color:'#7c5cbf',empty:'Log this twice to see a trend'}));
 }catch(e){}return r}}

/* saving: when any measurement is filled in, this saves weight, waist and measurements together (one Undo) */
V0.addEventListener('submit',ev=>{if(ev.target.id!=='wf')return;const got={};let bad=null;
 MEASK.forEach(([k,l])=>{const el=document.getElementById('m-'+k);if(!el||el.value.trim()==='')return;const v=num(el.value);if(measOK(k,v))got[k]=Math.round(v*10)/10;else bad=l});
 if(bad){ev.preventDefault();ev.stopImmediatePropagation();toast(`That number for ${bad} doesn’t look right`);return}
 if(!Object.keys(got).length)return;
 ev.preventDefault();ev.stopImmediatePropagation();
 const w=num($('#wv').value),wa=num($('#wa').value),d=$('#wd').value||today(),U=snap();
 if(w>0){st.weights=st.weights.filter(e=>e.d!==d);st.weights.push({d,w})}
 if(wa>0){st.waist=st.waist.filter(e=>e.d!==d);st.waist.push({d,v:wa})}
 if(!Array.isArray(st.meas))st.meas=[];const ex=st.meas.find(m=>m&&m.d===d);
 if(ex)Object.assign(ex,got);else st.meas.push({id:nid(),d,...got});
 save();render();U('Saved')},true);

V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act=measpick],[data-act=delmeas]');if(!b)return;
 if(b.dataset.act==='measpick'){measPick=b.dataset.k;render();return}
 const U=snap();st.meas=(st.meas||[]).filter(m=>(m.id||m.d)!==b.dataset.id);save();render();U('Deleted')});

/* the privacy screen counts, exports and deletes measurements with weight and waist */
try{const P=PRIV.find(x=>x[0]==='body');if(P){P[2]='Weight and measurements';P[3]='Weigh-ins, waist and body measurements';P[4]=()=>st.weights.length+(st.waist||[]).length+(st.meas||[]).length;P[5]=o=>({weights:o.weights,waist:o.waist,meas:o.meas});P[6]=()=>{st.weights=[];st.waist=[];st.meas=[]}}}catch(e){}
