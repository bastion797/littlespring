/* Littlespring · Lab result charts (12.74). Hub › Vitals › Lab results already keeps each result with its typical range;
   this draws a trend chart under every test with 2 or more results, with the typical target as a dashed line,
   and shows the change since the first result. A "Lab results" shortcut also appears in Body › Care. */
const LABGOAL={chol:200,ldl:100,hdl:40,trig:150,a1c:5.7,glu:100,vitd:30,tsh:4,b12:300};
function labSeries(){const V=(st.vitals||[]),out=[];
 (typeof LABS!=='undefined'?LABS:[]).forEach(l=>{const L=V.filter(x=>x.t===l[0]&&isFinite(+x.v)).sort((a,b)=>a.d<b.d?-1:1);if(L.length)out.push({k:l[0],name:l[1],unit:l[2],L})});
 [...new Set(V.filter(x=>x.t==='custom').map(x=>x.name))].forEach(n=>{const L=V.filter(x=>x.t==='custom'&&x.name===n&&isFinite(+x.v)).sort((a,b)=>a.d<b.d?-1:1);if(L.length)out.push({k:'c:'+n,name:n,unit:(L[0]||{}).unit||'',L})});return out}
{const _vv=vVitals;vVitals=function(){const r=_vv.apply(this,arguments);try{const f=document.getElementById('labf');if(!f)return r;
 labSeries().filter(s=>s.L.length>1).forEach((s,i)=>{const blk=[...f.querySelectorAll('div')].find(d=>{const b=d.querySelector(':scope > .row b, :scope > div > span > b');return b&&b.textContent.trim()===s.name});if(!blk||blk.querySelector('.labch'))return;
  const a=+s.L[0].v,z=+s.L[s.L.length-1].v,ch=Math.round((z-a)*100)/100,id='labch'+i;
  blk.insertAdjacentHTML('beforeend',`<div class="labch"><svg id="${id}" class="chart" role="img" aria-label="${esc(s.name)} over time" style="width:100%;height:150px"></svg>
   <p class="lab" style="margin:2px 0 0"><span>${ch===0?`Same as your first result (${fmtDs(s.L[0].d)}).`:`${ch>0?'Up':'Down'} ${Math.abs(ch)} ${esc(s.unit)} since your first result (${fmtDs(s.L[0].d)}).`}</span>${LABGOAL[s.k]!=null?` <span>Dashed line: typical target, ${LABGOAL[s.k]} ${esc(s.unit)}.</span>`:''}</p></div>`);
  regChart(()=>lineChart(document.getElementById(id),s.L.map(x=>({d:x.d,y:+x.v})),LABGOAL[s.k]!=null?{goal:LABGOAL[s.k]}:{}))})}catch(e){}return r}}
/* shortcut from Care */
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(tab==='body'&&bodyMode==='care'){const b=document.getElementById('bodyc');if(b&&!b.querySelector('#labsc')){const S=labSeries();
 const h=`<div class="card" id="labsc"><div class="row" style="justify-content:space-between;align-items:center;gap:8px"><div><h3 style="margin:0">🩸 Lab results</h3><p class="lab" style="margin:2px 0 0">${S.length?S.slice(0,3).map(s=>`${esc(s.name)} ${esc(s.L[s.L.length-1].v)}`).join(' · '):'Cholesterol, A1C, vitamin D and more, with charts over time.'}</p></div><button data-act="labsgo">${S.length?'See all':'Add'}</button></div></div>`;
 const v=b.querySelector('#vault');if(v)v.insertAdjacentHTML('beforebegin',h);else b.insertAdjacentHTML('beforeend',h)}}}catch(e){}return r}}
V0.addEventListener('click',e=>{if(!e.target.closest('[data-act=labsgo]'))return;hubMode='vitals';go('hub');setTimeout(()=>{const f=document.getElementById('labf');f&&f.scrollIntoView({block:'start',behavior:'smooth'})},300)});
