/* Littlespring · Muscle map, strength progress (estimated 1-rep max + records), plate calculator,
   supersets, streak shields and share cards. */
// a muscle's name in the app's language, for lists built in code ("Chest, Shoulders, Biceps")
const musT=k=>typeof window.t==='function'?window.t(MUS[k]):MUS[k];

/* ================= muscles ================= */
const MUS={chest:'Chest',shoulders:'Shoulders',biceps:'Biceps',triceps:'Triceps',forearms:'Forearms',core:'Core',back:'Upper back',lowerback:'Lower back',glutes:'Glutes',quads:'Quads',hamstrings:'Hamstrings',calves:'Calves'};
const MUSX={'Goblet box squat':['quads glutes','core'],'Split squat (hand on bench)':['quads glutes','hamstrings'],'Step-up onto bench':['quads glutes','calves'],'Wall sit':['quads','glutes'],
 'Dumbbell calf raise':['calves',''],'Seated leg extension (band or machine)':['quads',''],'Glute bridge':['glutes','hamstrings lowerback'],'Single-leg glute bridge':['glutes','hamstrings'],
 'Hip thrust (back on bench)':['glutes','hamstrings'],'Side-lying leg raise':['glutes',''],'Clamshell':['glutes',''],'Dumbbell bench press':['chest','shoulders triceps'],
 'Incline dumbbell press':['chest shoulders','triceps'],'Push-up (hands on bench)':['chest','shoulders triceps core'],'Neutral-grip dumbbell press':['chest','triceps shoulders'],'Wall push-up':['chest','shoulders triceps'],
 'Seated dumbbell shoulder press':['shoulders','triceps'],'Seated lateral raise':['shoulders',''],'Chest-supported row':['back','biceps shoulders'],'Single-arm row (hand on bench)':['back','biceps'],
 'Chest-supported rear-delt fly':['shoulders back',''],'Incline Y-raise':['back shoulders',''],'Prone Y raise':['back shoulders',''],'Lat pulldown':['back','biceps'],
 'Seated dumbbell curl':['biceps','forearms'],'Seated hammer curl':['biceps forearms',''],'Lying triceps extension':['triceps',''],'Seated overhead triceps extension':['triceps',''],
 'Dead bug':['core',''],'Bird dog':['core lowerback','glutes'],'Side plank (knees)':['core',''],'Plank on bench':['core','shoulders'],'Suitcase hold':['core forearms',''],
 'Hamstring bridge (heels on bench)':['hamstrings glutes',''],'Chair squat':['quads glutes',''],'Seated knee extension (no weight)':['quads','']};
const MUSR=[[/calf/i,'calves'],[/leg curl|hamstring|nordic/i,'hamstrings glutes'],[/deadlift|rdl|romanian|good morning|hinge/i,'hamstrings glutes lowerback'],[/squat|lunge|leg press|step-?up/i,'quads glutes'],
 [/bridge|thrust|glute|kickback|abduct/i,'glutes'],[/shoulder press|overhead press|military|arnold|lateral|front raise|upright row/i,'shoulders'],[/rear.?delt|face pull|reverse fly/i,'shoulders back'],
 [/bench|push-?up|chest|fly|dip/i,'chest triceps'],[/row|pull-?up|chin-?up|pulldown|lat /i,'back biceps'],[/shrug/i,'back'],[/curl/i,'biceps'],[/tricep|skull|pushdown|kickback/i,'triceps'],
 [/plank|crunch|sit-?up|dead bug|ab |abs|twist|leg raise|hollow|core/i,'core'],[/back extension|superman/i,'lowerback'],[/wrist|grip|farmer|carry/i,'forearms']];
const NOLIFT=new Set(['Cardio','Mobility','Stretch','Yoga','Warm-up']);
function musclesOf(name){const m=MUSX[name];if(m)return{p:m[0].split(' ').filter(Boolean),s:m[1].split(' ').filter(Boolean)};const L=LBY[name];if(L&&NOLIFT.has(L.cat))return{p:[],s:[]};
 for(const [re,v] of MUSR)if(re.test(name))return{p:v.split(' '),s:[]};return{p:[],s:[]}}
function muscleSets(from,to){const o=Object.fromEntries(Object.keys(MUS).map(k=>[k,0]));
 sessions().filter(s=>s.date>=from&&s.date<=to).forEach(s=>(s.ex||[]).forEach(e=>{const n=e.sets.filter(x=>x.done).length;if(!n)return;const M=musclesOf(e.name);M.p.forEach(k=>o[k]+=n);M.s.forEach(k=>o[k]+=n/2)}));return o}
function mLevel(v){return v<=0?0:v<4?1:v<10?2:3}
function muscleSVG(S){const f=k=>`class="mu ml${mLevel(S[k])}" data-m="${k}"`,t=k=>`<title>${MUS[k]}: ${Math.round(S[k]*2)/2} sets</title>`;
 const E=(k,cx,cy,rx,ry,r)=>`<ellipse ${f(k)} cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"${r?` transform="rotate(${r} ${cx} ${cy})"`:''}>${t(k)}</ellipse>`;
 const R=(k,x,y,w,h,rr)=>`<rect ${f(k)} x="${x}" y="${y}" width="${w}" height="${h}" rx="${rr}">${t(k)}</rect>`;
 const body=cx=>`<g class="msil"><circle cx="${cx}" cy="32" r="16"/><rect x="${cx-6}" y="46" width="12" height="12" rx="4"/><rect x="${cx-30}" y="60" width="60" height="100" rx="22"/><rect x="${cx-46}" y="68" width="14" height="96" rx="7"/><rect x="${cx+32}" y="68" width="14" height="96" rx="7"/><circle cx="${cx-39}" cy="170" r="7"/><circle cx="${cx+39}" cy="170" r="7"/><rect x="${cx-24}" y="150" width="22" height="126" rx="10"/><rect x="${cx+2}" y="150" width="22" height="126" rx="10"/><ellipse cx="${cx-14}" cy="282" rx="11" ry="6"/><ellipse cx="${cx+14}" cy="282" rx="11" ry="6"/></g>`;
 const F=80,B=240;
 return`<svg class="musvg" viewBox="0 0 320 296" role="img" aria-label="Muscles worked this week">
 ${body(F)}${body(B)}
 ${E('shoulders',F-33,74,11,9)}${E('shoulders',F+33,74,11,9)}${R('chest',F-24,70,23,28,9)}${R('chest',F+1,70,23,28,9)}
 ${E('biceps',F-39,102,6.5,16)}${E('biceps',F+39,102,6.5,16)}${E('forearms',F-39,140,6,17)}${E('forearms',F+39,140,6,17)}
 ${R('core',F-15,101,30,46,10)}${E('quads',F-13,190,10,32)}${E('quads',F+13,190,10,32)}${E('calves',F-13,250,6,15)}${E('calves',F+13,250,6,15)}
 ${E('shoulders',B-33,74,11,9)}${E('shoulders',B+33,74,11,9)}${R('back',B-24,66,48,52,14)}${R('lowerback',B-15,121,30,24,8)}
 ${E('triceps',B-39,104,6.5,17)}${E('triceps',B+39,104,6.5,17)}${E('forearms',B-39,140,6,17)}${E('forearms',B+39,140,6,17)}
 ${E('glutes',B-12,160,12,13)}${E('glutes',B+12,160,12,13)}${E('hamstrings',B-13,204,9.5,28)}${E('hamstrings',B+13,204,9.5,28)}${E('calves',B-13,252,8,17)}${E('calves',B+13,252,8,17)}
 <text x="${F}" y="294" text-anchor="middle" class="mlab">Front</text><text x="${B}" y="294" text-anchor="middle" class="mlab">Back</text></svg>`}
const MUSPICK={chest:'Push-up (hands on bench)',shoulders:'Seated lateral raise',biceps:'Seated dumbbell curl',triceps:'Seated overhead triceps extension',forearms:'Suitcase hold',core:'Dead bug',back:'Chest-supported row',lowerback:'Bird dog',glutes:'Glute bridge',quads:'Goblet box squat',hamstrings:'Hamstring bridge (heels on bench)',calves:'Dumbbell calf raise'};
function muscleMapHTML(){const ws=wkStart(today()),S=muscleSets(ws,today()),any=Object.values(S).some(v=>v>0);
 const miss=Object.keys(MUS).filter(k=>!S[k]&&k!=='forearms'),top=Object.entries(S).filter(([,v])=>v>0).sort((a,b)=>b[1]-a[1]).slice(0,3);
 return`<div class="card wide mcard"><div class="ex-top"><h3>💪 Muscles this week</h3><span class="lab">Since ${fmtD(ws)}</span></div>
 <div class="msrow">${muscleSVG(S)}<div class="mside">
  <div class="mleg"><span><i class="ml0"></i>Not yet</span><span><i class="ml1"></i>1–3 sets</span><span><i class="ml2"></i>4–9</span><span><i class="ml3"></i>10+</span></div>
  ${any?`<p style="margin:8px 0 4px"><b>Worked most:</b> ${top.map(([k,v])=>`${musT(k)} (${Math.round(v*2)/2})`).join(', ')}</p>`:'<p class="lab" style="margin:8px 0">Finish a workout and the muscles you trained light up here.</p>'}
  ${any&&miss.length?`<p style="margin:6px 0 4px"><b>Not yet this week:</b> ${miss.map(musT).join(', ')}</p><p class="lab" style="margin:0">Try: ${miss.slice(0,3).map(k=>`<a href="#library" data-act="muspick" data-n="${esc(MUSPICK[k])}">${esc(MUSPICK[k])}</a>`).join(' · ')}</p>`:''}
  <p class="lab" style="margin:8px 0 0">About 10 sets per muscle a week builds strength well. Half sets count for helper muscles.</p></div></div></div>`}

/* ================= strength progress ================= */
const e1rm=(w,r)=>w>0&&r>0?(r===1?w:w*(1+Math.min(r,15)/30)):0;
function liftHistory(){const H={};sessions().slice().reverse().forEach(s=>(s.ex||[]).forEach(e=>{const d=e.sets.filter(x=>x.done);if(!d.length)return;const h=H[e.name]||(H[e.name]={w:!!e.weighted,pts:[]});
 if(e.weighted){let best=null;d.forEach(x=>{const v=e1rm(+x.w||0,+x.r||0);if(v&&(!best||v>best.v))best={v,w:+x.w,r:+x.r}});if(best)h.pts.push({d:s.date,...best})}
 else{const r=Math.max(...d.map(x=>+x.r||0));if(r)h.pts.push({d:s.date,v:r,r})}}));return H}
function prList(H){const out=[];Object.entries(H).forEach(([n,h])=>{let best=0,bw=0;h.pts.forEach(p=>{if(h.w){if(p.w>bw&&bw>0)out.push({n,d:p.d,t:'w',w:p.w,r:p.r});if(p.v>best*1.001&&best>0&&p.w<=bw)out.push({n,d:p.d,t:'e',v:p.v,w:p.w,r:p.r});bw=Math.max(bw,p.w);best=Math.max(best,p.v)}else{if(p.v>best&&best>0)out.push({n,d:p.d,t:'r',r:p.v});best=Math.max(best,p.v)}})});return out.sort((a,b)=>a.d<b.d?1:-1)}
let liftSel=null;
function liftChart(pts,u){if(pts.length<2)return'<p class="lab">Log this lift twice to see a trend.</p>';const W=320,H=150,P=28,vs=pts.map(p=>p.v),mn=Math.min(...vs)*.95,mx=Math.max(...vs)*1.03||1,
 x=i=>P+i*(W-P-8)/(pts.length-1),y=v=>H-20-(v-mn)/(mx-mn||1)*(H-34);const d=pts.map((p,i)=>(i?'L':'M')+x(i).toFixed(1)+' '+y(p.v).toFixed(1)).join(' ');
 return`<svg class="lchart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Trend"><line x1="${P}" y1="${H-20}" x2="${W-8}" y2="${H-20}" class="lax"/><text x="2" y="${y(mx)+4}" class="ltx">${Math.round(mx)}</text><text x="2" y="${H-22}" class="ltx">${Math.round(mn)}</text>
 <path d="${d} L${x(pts.length-1)} ${H-20} L${P} ${H-20}Z" class="lfill"/><path d="${d}" class="lline"/>${pts.map((p,i)=>`<circle cx="${x(i).toFixed(1)}" cy="${y(p.v).toFixed(1)}" r="3.5" class="ldot"><title>${fmtD(p.d)}: ${Math.round(p.v)} ${u}</title></circle>`).join('')}
 <text x="${P}" y="${H-4}" class="ltx">${fmtD(pts[0].d)}</text><text x="${W-8}" y="${H-4}" text-anchor="end" class="ltx">${fmtD(pts[pts.length-1].d)}</text></svg>`}
function vProgress(){const H=liftHistory(),names=Object.keys(H).filter(n=>H[n].pts.length).sort((a,b)=>H[b].pts.length-H[a].pts.length),u=esc(st.settings.unit||'lb');
 if(!liftSel||!H[liftSel])liftSel=names.find(n=>H[n].w)||names[0];const h=liftSel&&H[liftSel],P=prList(H).slice(0,12);
 let stat='';if(h&&h.pts.length){const a=h.pts[0],z=h.pts[h.pts.length-1],best=h.pts.reduce((m,p)=>p.v>m.v?p:m,h.pts[0]),ch=z.v-a.v;
  stat=h.w?`<div class="sumg"><div><span class="lab">Estimated 1-rep max</span><b>${Math.round(z.v)} ${u}</b></div><div><span class="lab">Since you started</span><b style="color:${ch>=0?'var(--ok,#2E7D4F)':'inherit'}">${ch>=0?'+':''}${Math.round(ch)} ${u}</b></div><div><span class="lab">Best set</span><b>${best.w} ${u} × ${best.r}</b></div><div><span class="lab">Sessions</span><b>${h.pts.length}</b></div></div>`
  :`<div class="sumg"><div><span class="lab">Best reps</span><b>${best.v}</b></div><div><span class="lab">Since you started</span><b>${ch>=0?'+':''}${ch} reps</b></div><div><span class="lab">Sessions</span><b>${h.pts.length}</b></div></div>`}
 $('#view').innerHTML=`<div class="wrap"><h1>Progress</h1>
 ${muscleMapHTML()}
 <div class="card wide"><h3>📈 Strength</h3>${names.length?`<div class="scrollx" style="margin:6px 0 8px">${names.slice(0,14).map(n=>`<button class="chip" data-act="liftsel" data-n="${esc(n)}" aria-pressed="${n===liftSel}">${esc(shortN?shortN(n):n)}</button>`).join('')}</div>
  ${stat}${h?liftChart(h.pts.slice(-30),h.w?u:'reps'):''}<p class="lab" style="margin:6px 0 0">${h&&h.w?'Estimated 1-rep max: the most you could likely lift once, worked out from your best set each session. You never have to test it.':'For bodyweight moves, this tracks your best set’s reps.'}</p>`
  :'<p class="lab">Your lifts will show up here after your first workout.</p>'}</div>
 <div class="card"><h3>🏆 Recent records</h3>${P.length?P.map(r=>`<div class="prr"><span><b>${esc(r.n)}</b><span class="lab">${fmtD(r.d)} · ${r.t==='w'?`Heaviest: ${r.w} ${u} × ${r.r}`:r.t==='e'?`Strongest set: ${r.w} ${u} × ${r.r}`:`Most reps: ${r.r}`}</span></span><button class="ghost" data-act="sharepr" data-n="${esc(r.n)}" data-x="${esc(r.t==='r'?r.r+' reps':r.w+' '+(st.settings.unit||'lb')+' × '+r.r)}" aria-label="Share this record">Share</button></div>`).join(''):'<p class="lab">Beat a weight or rep count you’ve done before and it shows up here.</p>'}</div>
 <div class="card"><h3>🛡️ Streak shields</h3>${shieldHTML()}</div>
 <div class="card"><h3>🏋️ Plate calculator</h3><p class="lab" style="margin:4px 0 8px">Which plates to load for a weight, on a barbell or adjustable dumbbells.</p><button class="pri" data-act="plates">Open plate calculator</button></div></div>`}

/* ================= plate calculator ================= */
const PLATES={lb:[45,35,25,10,5,2.5],kg:[25,20,15,10,5,2.5,1.25]};
const BARS={lb:{bar:['Barbell',45],ez:['EZ bar',25],db:['Dumbbell handle',5]},kg:{bar:['Barbell',20],ez:['EZ bar',10],db:['Dumbbell handle',2]}};
const PCOL={45:'#C2401C',25:'#2E7D4F',35:'#E0A21B',10:'#3E6FB0',5:'#7A5BB0',2.5:'#6B6B6B',20:'#3E6FB0',15:'#E0A21B',1.25:'#999'};
function plateSolve(target,barW,plates,sides){let per=(target-barW)/sides;if(per<0)return{list:[],made:barW,exact:target===barW};const L=[];for(const p of plates){while(per>=p-1e-9){L.push(p);per-=p}}const made=barW+L.reduce((a,b)=>a+b,0)*sides;return{list:L,made:Math.round(made*100)/100,exact:Math.abs(made-target)<.01}}
function plateHTML(w){const u=st.settings.unit==='kg'?'kg':'lb',bt=st.settings.pBar||'bar',B=BARS[u],bw=+(st.settings['pBarW_'+bt+u]||B[bt][1]),sides=2,r=plateSolve(+w||0,bw,PLATES[u],sides);
 return`<div class="box plbox"><div class="ex-top"><h3>🏋️ Plate calculator</h3><button class="ghost" data-pl="x" aria-label="Close">✕</button></div>
 <div class="seg" style="margin:6px 0">${Object.entries(B).map(([k,v])=>`<button data-pl="bar" data-b="${k}" aria-pressed="${k===bt}">${v[0]}</button>`).join('')}</div>
 <div class="grid"><label class="f"><span>Total weight (${u})</span><input id="plw" inputmode="decimal" value="${esc(w||'')}"></label><label class="f"><span>${esc(B[bt][0])} weighs (${u})</span><input id="plb" inputmode="decimal" value="${bw}"></label></div>
 ${+w>0?`<div class="plviz"><div class="plbar"></div>${r.list.length?r.list.map(p=>`<span class="plate" style="--h:${Math.round(40+Math.min(p,45)/45*90)}px;background:${PCOL[p]||'#888'}">${p}</span>`).join(''):'<span class="lab" style="margin-left:10px">Just the empty '+esc(B[bt][0].toLowerCase())+'</span>'}</div>
  <p style="margin:8px 0 0"><b>Each side:</b> ${r.list.length?r.list.join(' + ')+' '+u:'nothing'}</p>${r.exact?'':`<p class="lab" style="margin:4px 0 0">Can’t make ${w} ${u} exactly. Closest: <b>${r.made} ${u}</b>.</p>`}`:'<p class="lab">Type a total weight.</p>'}</div>`}
function plateOpen(w){let o=document.getElementById('plates');if(!o){o=document.createElement('div');o.id='plates';o.setAttribute('role','dialog');o.setAttribute('aria-label','Plate calculator');document.body.appendChild(o)}o.dataset.w=w||'';o.innerHTML=plateHTML(w);}
document.addEventListener('click',e=>{const o=document.getElementById('plates');if(!o)return;if(e.target===o){o.remove();return}const b=e.target.closest('[data-pl]');if(!b||!o.contains(b))return;
 if(b.dataset.pl==='x'){o.remove();return}if(b.dataset.pl==='bar'){st.settings.pBar=b.dataset.b;save();o.innerHTML=plateHTML($('#plw').value)}});
document.addEventListener('input',e=>{const o=document.getElementById('plates');if(!o||!o.contains(e.target))return;const u=st.settings.unit==='kg'?'kg':'lb',bt=st.settings.pBar||'bar';
 if(e.target.id==='plb'){const v=num(e.target.value);if(v>=0){st.settings['pBarW_'+bt+u]=v;save()}}clearTimeout(o._t);o._t=setTimeout(()=>{const a=document.activeElement&&document.activeElement.id,w=$('#plw').value;o.innerHTML=plateHTML(w);const el=a&&document.getElementById(a);if(el){el.focus();el.setSelectionRange(el.value.length,el.value.length)}},350)});

/* ================= supersets ================= */
function ssPartner(ex,i){if(!ex[i])return null;if(ex[i].ss&&ex[i+1])return i+1;if(i>0&&ex[i-1].ss)return i-1;return null}
function ssLabel(ex,i){const p=ssPartner(ex,i);return p==null?'':`<span class="ssb">⇄ Superset with ${esc(shortN?shortN(ex[p].name):ex[p].name)}</span>`}

/* ================= streak shields ================= */
function streakInfo(){const tgt=st.settings.target||1,S=sessions();if(!S.length)return{n:0,shields:0,used:[],next:4};
 const first=wkStart(S[S.length-1].date),cur=wkStart(today()),weeks=[];for(let w=first;w<=cur;){weeks.push(w);const d=new Date(w+'T12:00');d.setDate(d.getDate()+7);w=iso(d)}
 let run=0,sh=0,since=0;const used=[];
 weeks.forEach(w=>{const ok=weekCount(w)>=tgt;if(w===cur){if(ok){run++;since++;if(since>=4){if(sh<2)sh++;since=0}}return}
  if(ok){run++;since++;if(since>=4){if(sh<2)sh++;since=0}}else if(sh>0&&run>0){sh--;used.push(w);run++}else{run=0;since=0}});
 return{n:run,shields:sh,used,next:4-since}}
function streak(){return streakInfo().n}
function shieldHTML(){const I=streakInfo();return`<p style="margin:4px 0 6px">You have <b>${I.shields} shield${I.shields===1?'':'s'}</b> ${'🛡️'.repeat(I.shields)}</p>
 <p class="lab" style="margin:0">Every 4 weeks you hit your target, you earn a shield (you can hold 2). If you miss a week because you’re sick, traveling or just busy, a shield is used automatically and your streak keeps going. ${I.shields<2?`Next shield in ${I.next} week${I.next===1?'':'s'} on target.`:''}</p>
 ${I.used.length?`<p class="lab" style="margin:6px 0 0">Shields saved your streak in the week${I.used.length>1?'s':''} of ${I.used.slice(-3).map(fmtD).join(', ')}.</p>`:''}`}
function shieldCheck(){try{const I=streakInfo(),seen=st.settings.shSeen||[],nw=I.used.filter(w=>!seen.includes(w));if(nw.length){st.settings.shSeen=seen.concat(nw).slice(-30);save();setTimeout(()=>toast(`🛡️ A streak shield covered the week of ${fmtD(nw[nw.length-1])}. Your ${I.n}-week streak is safe.`),900)}}catch(e){}}

/* ================= share cards ================= */
function loadImg(src){return new Promise(res=>{const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=src})}
function wrapText(c,t,x,y,maxW,lh){const words=String(t).split(' ');let line='',yy=y;for(const w of words){const test=line?line+' '+w:w;if(c.measureText(test).width>maxW&&line){c.fillText(line,x,yy);line=w;yy+=lh}else line=test}if(line)c.fillText(line,x,yy);return yy}
async function shareCard(kind,o){const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
 const G={pr:['#FF9A5A','#C2401C'],badge:['#FFC24B','#E0762A'],level:['#FFB547','#C2401C'],recap:['#8FA7E8','#4F5FB8']}[kind]||['#FF9A5A','#C2401C'];
 const g=c.createLinearGradient(0,0,W*.4,H);g.addColorStop(0,G[0]);g.addColorStop(1,G[1]);c.fillStyle=g;c.fillRect(0,0,W,H);
 c.fillStyle='rgba(255,255,255,.12)';c.beginPath();c.arc(W-120,170,260,0,7);c.fill();c.beginPath();c.arc(140,H-120,220,0,7);c.fill();
 const sp=await loadImg(o.img||'img/art/sprig-cheer.webp');if(sp){const bb=600,s=Math.min(bb/sp.width,bb/sp.height);c.drawImage(sp,(W-sp.width*s)/2,170+(bb-sp.height*s)/2,sp.width*s,sp.height*s)}
 c.fillStyle='#fff';c.textAlign='center';c.font='700 44px Nunito, Inter, system-ui, sans-serif';c.globalAlpha=.9;c.fillText(o.kick||'',W/2,120);c.globalAlpha=1;
 c.font='900 104px Nunito, Inter, system-ui, sans-serif';let y=wrapText(c,o.big||'',W/2,900,W-140,110);
 c.font='600 54px Inter, system-ui, sans-serif';y=wrapText(c,o.sub||'',W/2,y+90,W-160,66);
 if(o.lines){c.font='600 44px Inter, system-ui, sans-serif';o.lines.forEach((l,i)=>c.fillText(l,W/2,y+90+i*64))}
 c.font='800 46px Nunito, Inter, system-ui, sans-serif';c.fillText('🌱 Littlespring',W/2,H-110);c.font='500 34px Inter, system-ui, sans-serif';c.globalAlpha=.85;c.fillText('Grow a little every day',W/2,H-60);c.globalAlpha=1;
 const blob=await new Promise(r=>cv.toBlob(r,'image/png')),name='littlespring-'+kind+'-'+today()+'.png';
 try{if(typeof NATIVE!=='undefined'&&NATIVE){const b64s=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(String(fr.result).split(',')[1]);fr.readAsDataURL(blob)});const w=await nat('Filesystem','writeFile',{path:name,data:b64s,directory:'CACHE'});await nat('Share','share',{title:'Littlespring',url:w.uri,dialogTitle:'Share'});return}
  const f=new File([blob],name,{type:'image/png'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'Littlespring'});return}}catch(e){if(e&&e.name==='AbortError')return}
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},2000);toast('Image saved')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sharecard]');if(!b)return;const k=b.dataset.sharecard;
 if(k==='level'){const p=progress();shareCard('level',{kick:'LEVEL UP',big:'Level '+p.level,sub:lvTitle?lvTitle(p.level):'',img:'img/art/levelup-badge.webp'})}
 else if(k==='badge'){const B=progress().badges.find(x=>x.id===b.dataset.id);if(B)shareCard('badge',{kick:'NEW BADGE',big:B.t,sub:B.d,img:B.img?'img/art/badge-'+B.img+'.webp':'img/art/sprig-cheer.webp'})}
 else if(k==='recap'&&typeof recapWeek==='function'){const {ws,we}=recapWeek(),R=recapData(ws,we);shareCard('recap',{kick:'MY WEEK · '+fmtD(ws)+' – '+fmtD(we),big:R.S.length+' workout'+(R.S.length===1?'':'s'),sub:R.walk+' minutes walking',lines:[R.sh!=null?R.sh.toFixed(1)+' h average sleep':'',R.B?R.B+' new badge'+(R.B===1?'':'s'):''].filter(Boolean)})}});

/* ================= wiring ================= */
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='liftsel'){liftSel=b.dataset.n;render();return}
 if(a==='plates'){plateOpen(b.dataset.w||'');return}
 if(a==='sharepr'){shareCard('pr',{kick:'NEW RECORD',big:b.dataset.n,sub:b.dataset.x});return}
 if(a==='muspick'){e.preventDefault();libQ=b.dataset.n;libCat='All';go('library');return}
 if(a==='sspair'){const i=+b.closest('.pe').dataset.i,E=st.plan.ex;if(!E[i+1])return;E[i].ss=!E[i].ss;if(E[i].ss&&i>0&&E[i-1].ss)E[i-1].ss=false;if(E[i].ss&&E[i+1].ss)E[i+1].ss=false;save();render();return}});
setTimeout(shieldCheck,2500);
