/* Charts you can tap: tap a bar or a point to see that day's number, and every chart says what its bottom axis is. */
const CH_LAB={bpchart:'mmHg (top number)',hrchart:'bpm',exchart:'best set',wachart:()=>(st.settings.unit==='kg'?'cm':'in')+' waist',wchart:()=>st.settings.unit||'lb',schart:'hours of sleep',pchart:'/10 pain'};
function chLabel(s,o){if(o&&o.lab)return o.lab;const v=CH_LAB[s.id];return typeof v==='function'?v():v||''}
function chNum(v){return Math.abs(v)>=1000?Math.round(v).toLocaleString():String(Math.round(v*10)/10)}
function chAxis(s,txt){const f=s.closest('.fig')||s.parentElement;if(!f)return;let a=f.nextElementSibling;if(!a||!a.classList.contains('chaxis')){a=document.createElement('div');a.className='chaxis';f.after(a)}a.textContent=txt}
function chHits(s,d,o,kind){s.__ch={d,o,kind};s.classList.add('chtap');
 if(kind==='bar'){s.querySelectorAll('rect').forEach((r,i)=>{if(d[i]){r.dataset.ci=i;r.querySelector('title')?.remove()}});return}
 // line charts: an invisible tap strip for each point
 const W=s.clientWidth,H=s.clientHeight,C=[...s.querySelectorAll('circle')],P=C.length===d.length?C.map(c=>+c.getAttribute('cx')):null;
 const pl=s.querySelector('polyline'),pts=pl?pl.getAttribute('points').trim().split(/\s+/).map(p=>+p.split(',')[0]):P||[];if(pts.length!==d.length)return;
 const NS='http://www.w3.org/2000/svg';pts.forEach((x,i)=>{const l=i?(pts[i-1]+x)/2:x-12,r=i<pts.length-1?(x+pts[i+1])/2:x+12,h=document.createElementNS(NS,'rect');h.setAttribute('x',Math.max(0,l));h.setAttribute('y',0);h.setAttribute('width',Math.max(4,r-l));h.setAttribute('height',H-20);h.setAttribute('fill','transparent');h.dataset.ci=i;h.dataset.cx=x;s.appendChild(h)})}
{const _b=barChart;barChart=function(s,d,o={}){const r=_b.apply(this,arguments);try{if(s&&d&&d.length){chHits(s,d,o,'bar');chAxis(s,o.year?'Month':'Day of the month')}}catch(e){}return r}}
{const _l=lineChart;lineChart=function(s,d,o={}){const r=_l.apply(this,arguments);try{if(s&&d&&d.length>1){chHits(s,d,o,'line');const span=(new Date(d[d.length-1].d)-new Date(d[0].d))/864e5;chAxis(s,span>200?'Date (month and day)':'Date')}}catch(e){}return r}}
function chTip(s,i,x,y){const C=s.__ch;if(!C)return;const e=C.d[i];if(!e)return;const f=s.closest('.fig')||s.parentElement;if(getComputedStyle(f).position==='static')f.style.position='relative';let t=f.querySelector('.chtip');if(!t){t=document.createElement('div');t.className='chtip';t.setAttribute('role','status');f.appendChild(t)}
 const dt=new Date(e.d+'T12:00'),when=C.o.year?dt.toLocaleDateString(undefined,{month:'long',year:'numeric'}):dt.toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'}),u=chLabel(s,C.o);
 t.innerHTML=`<b>${esc(chNum(e.y))}</b>${u?' '+esc(u):''}<br><span>${esc(when)}${C.o.goal&&C.kind==='bar'?` · goal ${esc(chNum(C.o.goal))}`:''}</span>`;t.hidden=false;
 const W=f.clientWidth;t.style.left=Math.max(4,Math.min(W-t.offsetWidth-4,x-t.offsetWidth/2))+'px';t.style.top=Math.max(0,y-t.offsetHeight-10)+'px';
 s.querySelectorAll('.chsel').forEach(n=>n.classList.remove('chsel'));const R=s.querySelectorAll(`rect[data-ci="${i}"]`)[0];if(R&&C.kind==='bar')R.classList.add('chsel');
 if(C.kind==='line'){let m=s.querySelector('.chmark');const NS='http://www.w3.org/2000/svg';if(!m){m=document.createElementNS(NS,'line');m.setAttribute('class','chmark');s.appendChild(m)}const cx=+R.dataset.cx;m.setAttribute('x1',cx);m.setAttribute('x2',cx);m.setAttribute('y1',0);m.setAttribute('y2',s.clientHeight-28)}}
document.addEventListener('click',ev=>{const r=ev.target.closest&&ev.target.closest('svg.chtap [data-ci]');document.querySelectorAll('.chtip').forEach(t=>{if(!r||!t.parentElement.contains(r))t.hidden=true});if(!r)return;
 const s=r.closest('svg'),f=s.closest('.fig')||s.parentElement,fr=f.getBoundingClientRect(),rr=r.getBoundingClientRect(),C=s.__ch;
 const x=C&&C.kind==='line'?+r.dataset.cx+(s.getBoundingClientRect().left-fr.left):rr.left-fr.left+rr.width/2,y=C&&C.kind==='bar'?rr.top-fr.top:(()=>{const pl=s.querySelector('polyline'),p=pl?pl.getAttribute('points').trim().split(/\s+/)[+r.dataset.ci]:null;return p?+p.split(',')[1]+(s.getBoundingClientRect().top-fr.top):fr.height/3})();
 chTip(s,+r.dataset.ci,x,y)});
