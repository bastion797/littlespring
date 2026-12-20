/* Littlespring · Extra nutrients in the food log: net carbs, sugar, fat, fiber, sodium, caffeine. */
const NUTK=[['c','Net carbs','g','carbT','limit'],['sg','Sugar','g','sugarT','limit'],['ft','Fat','g','fatT','limit'],['fb','Fiber','g','fiberT','goal'],['na','Sodium','mg','naT','limit'],['cf','Caffeine','mg','cafT','limit']];
const NUTDEF={fiberT:30,naT:2300,cafT:400};
const nutT=k=>{const v=st.settings[k];return v===0?0:(+v||NUTDEF[k]||0)};
const FN=window.THRIVE_FN||{};
/* caffeine per 100 g by name, for USDA and packaged foods */
function caffRule(n,g){n=String(n).toLowerCase();if(/decaf|caffeine[- ]free|coffee cake|coffeecake|ice cream|liqueur/.test(n))return 0;let r=0;
 if(/espresso/.test(n))r=212;else if(/coffee/.test(n))r=/instant|powder|dry/.test(n)?3000:40;else if(/energy drink|red bull|monster/.test(n))r=32;else if(/matcha/.test(n))r=3200;
 else if(/\btea\b/.test(n))r=/green/.test(n)?12:/herb|chamomile|rooibos|mint/.test(n)?0:/instant|powder|dry/.test(n)?2000:20;else if(/\bcola\b|pepsi|coke|dr\.? pepper|mountain dew/.test(n))r=10;
 else if(/chocolate/.test(n))r=/dark|baking|cocoa/.test(n)?80:20;else if(/cocoa/.test(n))r=230;
 return r&&g?Math.round(r*g/100):0}
/* nutrients for one listed portion of a food row: [c, sg, ft, fb, na, cf] or null */
function nutOf(f){if(!f)return null;let N=Array.isArray(f[7])?f[7].slice():FN[f[0]]?FN[f[0]].slice():null;if(!N)return null;
 if(N[5]==null){const g=f[5]||(typeof CURG!=='undefined'&&CURG[f[0]])||0;N[5]=caffRule(f[0],g)}return N}
function nutObj(N,m){if(!N)return{};const o={};NUTK.forEach(([k],i)=>{const v=+N[i];if(isFinite(v)&&N[i]!=null)o[k]=k==='na'||k==='cf'?Math.round(v*m):Math.round(v*m*10)/10});return o}
const pickNut=e=>{const o={};NUTK.forEach(([k])=>{if(e&&e[k]!=null&&isFinite(+e[k]))o[k]=+e[k]});return o};
const scaleNut=(o,m)=>{const r={};Object.keys(o).forEach(k=>{r[k]=k==='na'||k==='cf'?Math.round(o[k]*m):Math.round(o[k]*m*10)/10});return r};
const recipeNut=(r,m)=>{const o={};if(r.c!=null)o.c=Math.round(r.c*m);if(r.sg!=null)o.sg=Math.round(r.sg*m);if(r.f!=null)o.ft=Math.round(r.f*m);if(r.fb!=null)o.fb=Math.round(r.fb*m);if(r.na!=null)o.na=Math.round(r.na*m);return o};
function dayNut(d){const F=st.food.filter(f=>f.d===d),o={},has={};NUTK.forEach(([k])=>{o[k]=0});F.forEach(f=>NUTK.forEach(([k])=>{if(f[k]!=null){o[k]+=+f[k]||0;has[k]=1}}));return{o,has,n:F.length}}
/* 15.21: bars that show where limits and goals sit. M = [[value, kind, label]] with kind 'lo' (faster-loss target), 'hi' (limit) or 'goal'.
   A small tick marks each one; once the total reaches it the tick turns solid and the bar changes colour past it. Over a limit, the bar grows past the tick. */
function limBar(v,M,base,small){v=Math.max(0,+v||0);M=M.filter(m=>+m[0]>0).sort((a,b)=>a[0]-b[0]);if(!M.length)return'';const top=M[M.length-1][0];
 const sc=v>top?Math.max(Math.min(v,top*1.5),top*1.12):top,pc=x=>Math.min(100,x/sc*100);
 const col=x=>{let c=base||'var(--ok)';M.forEach(([at,k])=>{if(x>at)c=k==='hi'?'var(--warn)':k==='lo'?'var(--sun,#F5A524)':c});return c};
 const cuts=[0,...M.map(m=>m[0]).filter(at=>at<v),Math.min(v,sc)];let segs='';
 for(let i=0;i<cuts.length-1;i++){const a=cuts[i],b=cuts[i+1];if(b>a)segs+=`<i style="left:${pc(a)}%;width:${pc(b)-pc(a)}%;background:${col((a+b)/2)}"></i>`}
 const tp=at=>{const p=pc(at);return p>=99.5?'calc(100% - 3px)':p<=.5?'0':`calc(${p}% - 1.5px)`};
 const ticks=M.map(([at,k,l])=>`<b class="limt${v>=at?' hit':''}" style="left:${tp(at)}"></b>`).join('');
 const L=M.length,lft=(i,p)=>p<15||(i===L-1&&p<=90),labs=small?'':M.filter((m,i)=>{const n=M[i+1];return!n||lft(i+1,pc(n[0]))||pc(n[0])-pc(m[0])>=10}).map(([at])=>{const i=M.findIndex(m=>m[0]===at),p=pc(at);return`<span class="limlab${v>=at?' hit':''}" style="left:${p}%;transform:translateX(${lft(i,p)?'0':'-100%'})">${Math.round(at).toLocaleString()}</span>`}).join('');
 const W={lo:['Faster-loss target {n}','Faster-loss target {n}, reached','Faster-loss target {n}, passed'],hi:['Limit {n}','Limit {n}, reached','Limit {n}, passed'],goal:['Goal {n}','Goal {n}, reached','Goal {n}, reached']},T=typeof t==='function'?t:(x=>x);
 const say=M.map(([at,k])=>T(W[k][v>at?2:v>=at?1:0].replace('{n}',Math.round(at).toLocaleString()))).join('; ');
 return`<div class="limb${small?' sm':''}${labs?' haslab':''}" role="img" aria-label="${esc(say)}"><div class="limtr">${segs}</div>${ticks}${labs?`<div class="limls">${labs}</div>`:''}</div>`}
const fmtN=(k,v)=>k==='na'||k==='cf'?Math.round(v).toLocaleString():String(Math.round(v));
function nutMetersHTML(d){const{o,has,n}=dayNut(d);if(!n)return'';
 const cells=NUTK.map(([k,l,u,tk,kind])=>{const t=nutT(tk),v=o[k],over=kind==='limit'&&t&&v>t;
  return`<div style="min-width:0"><div class="row lab" style="justify-content:space-between;flex-wrap:nowrap;gap:4px"><span>${l}</span><span style="white-space:nowrap"><b style="color:${over?'var(--warn)':'var(--ink)'}">${fmtN(k,v)}</b>${t?'/'+fmtN(k,t):''} ${u}</span></div>${t?limBar(v,[[t,kind==='goal'?'goal':'hi']],kind==='goal'?'var(--ok)':'#94a3b8',1):''}</div>`}).join('');
 const late=cafLate(d);
 return`<div class="nutgrid" style="display:grid;grid-template-columns:1fr 1fr;gap:10px 16px;margin-top:14px">${cells}</div>${late?`<div class="lab" style="margin-top:8px;color:var(--warn)">☕ ${late} mg caffeine after ${esc(fmtHM(cafCut()))}. That can make it harder to fall asleep.</div>`:''}${st.food.some(f=>f.d===d&&f.c==null)?'<p class="lab" style="margin:6px 0 0">Some foods today have no carb or sugar info (some were typed by hand), so these totals may be low.</p>':''}`}
const cafCut=()=>/^\d\d:\d\d$/.test(st.settings.cafCut||'')?st.settings.cafCut:'14:00';
function cafLate(d){const[h,m]=cafCut().split(':').map(Number);let t=0;st.food.filter(f=>f.d===d&&+f.cf>0&&f.t).forEach(f=>{const x=new Date(f.t);if(x.getHours()*60+x.getMinutes()>=h*60+m)t+=+f.cf});return Math.round(t)}
function nutSetHTML(){const S=st.settings,inp=(k,ph)=>`<input data-nut="${k}" inputmode="numeric" value="${S[k]!=null&&S[k]!==''?esc(S[k]):''}" placeholder="${ph}">`;
 return`<div class="card"><b>Nutrient targets</b><p class="lab" style="margin:2px 0 8px">Leave blank for no limit. Shown on the Food log under calories and protein.</p>
 <div class="grid"><label class="f" style="margin:0"><span>Net carbs limit (g)</span>${inp('carbT','e.g. 100')}</label><label class="f" style="margin:0"><span>Sugar limit (g)</span>${inp('sugarT','e.g. 25')}</label>
 <label class="f" style="margin:0"><span>Fat limit (g)</span>${inp('fatT','none')}</label><label class="f" style="margin:0"><span>Fiber goal (g)</span>${inp('fiberT','30')}</label>
 <label class="f" style="margin:0"><span>Sodium limit (mg)</span>${inp('naT','2300')}</label><label class="f" style="margin:0"><span>Caffeine limit (mg)</span>${inp('cafT','400')}</label></div>
 <label class="f"><span>No caffeine after</span><input type="time" data-nut="cafCut" value="${esc(cafCut())}"></label></div>`}
V0.addEventListener('change',ev=>{const t=ev.target;if(!t.dataset||t.dataset.nut==null)return;const k=t.dataset.nut;
 if(k==='cafCut'){st.settings.cafCut=/^\d\d:\d\d$/.test(t.value)?t.value:'14:00'}else{const v=String(t.value).trim();st.settings[k]=v===''?null:Math.max(0,Math.round(+v.replace(/[^\d.]/g,''))||0)}save();toast('Saved')});
function fmtHM(hm){const[h,m]=String(hm).split(':').map(Number);const d=new Date();d.setHours(h,m||0,0,0);return d.toLocaleTimeString([],{hour:'numeric',minute:m?'2-digit':undefined})}
