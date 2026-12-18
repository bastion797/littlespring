/* Littlespring · Goal date, eating out, fasting, photos, reminders, meditation, treats, gratitude, grocery. Loaded in order by index.html; all files share one global scope. */
/* ---------- v4.2: goal date, eating out, fasting, photos, reminders ---------- */
function goalETA(){const g=+st.settings.goal,R=wtRate(28);if(!g||!R)return null;const gap=R.last-g;if(Math.abs(gap)<.3)return {txt:'You’re at your goal weight. 🎉'};if(gap*R.wk>=0||Math.abs(R.wk)<.05)return {txt:'Not heading toward your goal yet at the current pace.'};
 const wks=Math.abs(gap/R.wk),d=new Date(Date.now()+wks*7*864e5);if(wks>156)return {txt:'At this pace your goal is more than 3 years away.'};return {txt:`At your current pace (${Math.abs(R.wk).toFixed(1)} ${st.settings.unit}/week) you’ll reach ${g} ${st.settings.unit} around ${d.toLocaleDateString(undefined,{month:'long',day:'numeric',year:d.getFullYear()!==new Date().getFullYear()?'numeric':undefined})}.`,d}}
const TAKEOUT=[
['Chipotle burrito bowl (chicken, rice, beans, salsa, cheese)',740,52,80,'Skip the rice and get double fajita veggies plus lettuce: about 450 kcal and 20 g carbs.'],
['Chipotle salad bowl (chicken, fajita veggies, salsa, guac)',520,40,14,'Already low carb. Skip the vinaigrette (220 kcal).'],
['Halal cart chicken over rice (white sauce, hot sauce)',1100,55,110,'Ask for chicken over salad with extra meat, light white sauce: about 600 kcal, 15 g carbs.'],
['Halal cart chicken over salad',620,52,14,'Ask for white sauce on the side.'],
['Sweetgreen Harvest bowl',705,37,52,'Swap the rice for extra greens and ask for half the dressing.'],
['Sweetgreen Kale Caesar with chicken',430,32,16,'Good low-carb pick as-is.'],
['Deli bacon, egg and cheese on a roll',540,24,42,'Get it on a platter (no roll) with extra egg: about 330 kcal, 3 g carbs.'],
['Deli chicken salad wrap',650,32,48,'Order the chicken salad over greens instead.'],
['Bodega turkey hero',780,40,84,'Ask for it as a lettuce wrap or salad: about 350 kcal.'],
['Dunkin’ Wake-Up Wrap (egg & cheese)',180,7,13,'Turkey sausage version adds protein for 60 more kcal.'],
['Dunkin’ medium iced coffee with milk & sugar',230,3,45,'Ask for no liquid sugar and a splash of milk: about 30 kcal.'],
['Starbucks egg white & roasted red pepper bites',170,12,11,'Low carb and decent protein.'],
['Starbucks grande latte (2% milk)',190,13,19,'Almond milk drops it to about 100 kcal and 9 g carbs.'],
['Pizza slice (NY cheese)',300,12,36,'One slice plus a side salad beats two slices.'],
['Shake Shack ShackBurger',500,29,26,'Order it lettuce-wrapped: about 370 kcal, 5 g carbs.'],
['Five Guys little cheeseburger',540,28,39,'Lettuce wrap it and skip the fries.'],
['Chinese takeout chicken & broccoli (with rice)',900,45,110,'Sauce on the side and skip the rice: about 400 kcal.'],
['Chinese takeout General Tso’s chicken (with rice)',1500,50,180,'One of the highest-sugar picks. Try steamed chicken and broccoli instead.'],
['Sushi: salmon avocado roll (6 pc)',300,12,42,'Sashimi or a hand roll with no rice is the low-carb choice.'],
['Sushi: sashimi (8 pc)',280,40,0,'Great high-protein, zero-carb pick.'],
['Poke bowl (salmon, white rice)',700,35,85,'Swap rice for greens or half-and-half.'],
['Thai pad thai with chicken',1000,40,120,'Try larb or a green curry without rice.'],
['Thai green curry with chicken (no rice)',550,35,15,'Coconut-rich, so watch portions.'],
['Indian chicken tikka masala (no rice/naan)',600,40,18,'Tandoori chicken is leaner at about 350 kcal.'],
['Mexican chicken tacos (3, corn tortillas)',570,36,45,'Ask for them as a bowl with no tortillas.'],
['McDonald’s Egg McMuffin',310,17,30,'Decent protein for the calories.'],
['McDonald’s Big Mac',590,25,46,'A double cheeseburger without the bun is about 300 kcal.'],
['Chick-fil-A grilled nuggets (12 ct)',200,38,2,'One of the best fast-food protein picks.'],
['Chick-fil-A chicken sandwich',440,28,41,'Grilled version saves about 50 kcal and 15 g carbs.'],
['Subway 6" turkey on wheat',280,18,40,'Make it a salad or protein bowl: about 180 kcal.'],
['Panera chicken Caesar salad (full)',440,31,22,'Ask for half the dressing.'],
['Cava greens bowl (chicken, hummus, veggies)',550,40,25,'Skip the pita chips (230 kcal).'],
['Bagel with cream cheese',450,14,65,'Scoop the bagel or get an egg sandwich on it instead.'],
['Beer (12 oz)',150,2,13,'Light beer is about 100 kcal and 5 g carbs.'],
['Glass of wine (5 oz)',125,0,4,'Dry wine is the lower-sugar pick.']];
let outQ='';
function outHTML(){const q=outQ.trim().toLowerCase(),L=TAKEOUT.map((t,i)=>({t,i})).filter(({t})=>!q||t[0].toLowerCase().includes(q));
 return `<details id="outdet" style="margin-top:10px" ${outQ?'open':''}><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;justify-content:space-between"><span><b style="font-weight:600">🥡 Eating out</b><span class="lab" style="margin-left:8px">${TAKEOUT.length} restaurant dishes</span></span><span class="mut">▾</span></summary>
 <input id="outq" type="search" placeholder="Search, e.g. chipotle, halal, pizza" value="${esc(outQ)}" style="margin:8px 0 4px" aria-label="Search takeout">
 <div id="outres">${outList(L.slice(0,q?60:40))}${L.length>(q?60:40)?`<p class="lab" style="margin:6px 0 0">Showing ${q?60:40} of ${L.length}. Search for more, like a restaurant or a dish.</p>`:''}</div><p class="lab" style="margin:6px 0 0">Restaurant numbers are estimates and portions vary.</p></details>`}
function outList(L){return L.map(({t,i})=>`<div style="border-top:1px solid var(--line);padding:8px 0"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:8px">${fpThumb(t[0])}<span style="flex:1"><b style="font-weight:600">${esc(typeof foodName==='function'?foodName(t[0]):t[0])}</b><br><span class="lab">${t[1]} kcal · ${t[2]} g protein · ${t[3]} g carbs</span></span><button data-act="outadd" data-i="${i}">Add</button></div><div class="lab" style="margin-top:2px">💡 ${esc(t[4])}</div></div>`).join('')||'<p class="lab">No matches. Add it with your own numbers below.</p>'}
/* fasting */
const fastSt=()=>st.fast||(st.fast={start:null,hist:[]});
const fastGoal=()=>+st.settings.fastGoal||16;
function fmtDur(ms){const m=Math.max(0,Math.round(ms/6e4));return Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'m'}
function fastHTML(){const F=fastSt(),g=fastGoal(),on=F.start!=null,el=on?Date.now()-F.start:0,pct=Math.min(100,el/(g*36e5)*100),H=F.hist.slice(-7),avg=H.length?H.reduce((a,h)=>a+(h.e-h.s),0)/H.length:null,hit=H.filter(h=>h.e-h.s>=g*36e5).length;
 return `<div class="card"><div class="ex-top"><h3>⏱️ Eating window</h3><select id="fgoal" aria-label="Fasting goal" style="width:auto">${[12,14,16,18,20].map(h=>`<option value="${h}" ${h===g?'selected':''}>${h}:${24-h} goal</option>`).join('')}</select></div>
 ${on?`<div class="big" id="fastclock" style="font-size:40px">${fmtDur(el)}</div><div class="bar"><i id="fastbar" style="width:${pct}%;background:${pct>=100?'var(--ok)':'var(--acc)'}"></i></div>
  <p class="lab" style="margin:6px 0 8px">Fasting since ${new Date(F.start).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})}. ${pct>=100?'Goal reached. Eat whenever you’re ready.':'Goal at '+new Date(F.start+g*36e5).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})+'.'}</p>
  <button class="pri" data-act="fastend">I’m eating now (end fast)</button>`
 :`<p class="lab" style="margin:4px 0 8px">Start the timer after your last bite of the day. Checking off dinner in the meal plan starts it for you, and checking off breakfast ends it.</p><div class="row" style="gap:6px"><button class="pri" data-act="faststart">Start fast now</button><button class="ghost" data-act="faststart" data-ago="60">I finished 1 h ago</button></div>`}
 ${H.length?`<p class="lab" style="margin:8px 0 0">Last ${H.length} fast${H.length===1?'':'s'}: average ${fmtDur(avg)} · goal hit ${hit} of ${H.length}</p>`:''}</div>`}
setInterval(()=>{const c=document.getElementById('fastclock');if(c&&st.fast&&st.fast.start){const el=Date.now()-st.fast.start;c.textContent=fmtDur(el);const b=document.getElementById('fastbar');if(b)b.style.width=Math.min(100,el/(fastGoal()*36e5)*100)+'%'}},30000);
function fastStart(t){const F=fastSt();if(F.start==null)F.start=t||Date.now()}
function fastEnd(t){const F=fastSt();if(F.start==null)return 0;const e=t||Date.now(),d=e-F.start;if(d>36e5)F.hist.push({s:F.start,e});F.hist=F.hist.slice(-60);F.start=null;return d}
/* progress photos (stored only on this phone) */
const PH={db:null,list:[],url:{}};
/* encrypted at rest (12.92): only the id is stored in the clear */
async function phPack(p){if(typeof ATREST==='undefined'||!ATREST.on)return p;const{b,...rest}=p;return{id:p.id,m:await ATREST.sealVal(rest),b:await ATREST.sealBlob(b)}}
async function phUnpack(x){if(!x||!x.m)return x;return{...(await ATREST.openVal(x.m)),id:x.id,b:await ATREST.openBlob(x.b)}}
function phDB(){return PH.db||(PH.db=new Promise((res,rej)=>{const r=indexedDB.open('thrive_photos',1);r.onupgradeneeded=()=>r.result.createObjectStore('p',{keyPath:'id'});r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}))}
async function phLoad(){try{const db=await phDB();PH.list=await new Promise(res=>{const q=db.transaction('p').objectStore('p').getAll();q.onsuccess=()=>res(q.result||[]);q.onerror=()=>res([])});PH.list=(await Promise.all(PH.list.map(x=>phUnpack(x).catch(()=>null)))).filter(Boolean);PH.list.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.t-b.t);PH.list.forEach(p=>{if(!PH.url[p.id])PH.url[p.id]=URL.createObjectURL(p.b)})}catch(e){PH.list=[]}PH.loaded=true}
function phResize(file){return new Promise((res,rej)=>{const img=new Image(),u=URL.createObjectURL(file);img.onload=()=>{const sc=Math.min(1,1280/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*sc);c.height=Math.round(img.height*sc);c.getContext('2d').drawImage(img,0,0,c.width,c.height);c.toBlob(b=>b?res(b):rej(new Error('resize')),'image/jpeg',.85);URL.revokeObjectURL(u)};img.onerror=()=>rej(new Error('That file isn’t a photo the app can read.'));img.src=u})}
let phA=null,phB=null,phPos=50;
function vPhotos(){if(!PH.loaded){$('#bodyc').innerHTML='<p class="mut">Loading photos…</p>';phLoad().then(()=>{if(tab==='body'&&bodyMode==='photos')render()});return}
 const L=PH.list,ids=L.map(p=>p.id);if(!ids.includes(phA))phA=L.length?L[0].id:null;if(!ids.includes(phB))phB=L.length?L[L.length-1].id:null;const A=L.find(p=>p.id===phA),B=L.find(p=>p.id===phB);
 const opt=sel=>L.map(p=>`<option value="${p.id}" ${p.id===sel?'selected':''}>${fmtD(p.d)}${p.v?' · '+esc(p.v):''}</option>`).join('');
 $('#bodyc').innerHTML=`<div class="card"><h3>Progress photos</h3><p class="lab" style="margin:2px 0 8px">Private: photos stay on this phone. They’re included in your backup files (you can turn that off in Me → Backup). Same spot, same light and same pose every 2 to 4 weeks works best.</p>
 <div class="row" style="gap:6px">${['Front','Side','Back'].map(v=>`<label class="btn${v==='Front'?' pri':''}" style="cursor:pointer">📷 ${v}<input type="file" accept="image/*" data-phv="${v}" hidden></label>`).join('')}</div></div>
 ${L.length>=2?`<div class="card"><h3>Compare</h3><div class="grid" style="margin:6px 0"><label class="f" style="margin:0"><span>Before</span><select id="pha">${opt(phA)}</select></label><label class="f" style="margin:0"><span>After</span><select id="phb">${opt(phB)}</select></label></div>
  <div style="position:relative;width:100%;aspect-ratio:3/4;border-radius:12px;overflow:hidden;background:#000"><img src="${PH.url[A.id]}" alt="Before, ${fmtD(A.d)}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain">
  <div id="phclip" style="position:absolute;inset:0;clip-path:inset(0 0 0 ${phPos}%)"><img src="${PH.url[B.id]}" alt="After, ${fmtD(B.d)}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:contain"></div>
  <div id="phline" style="position:absolute;top:0;bottom:0;left:${phPos}%;width:2px;background:#fff;box-shadow:0 0 4px #000"></div>
  <span class="pill" style="position:absolute;left:8px;top:8px;background:#000a;color:#fff">${fmtD(A.d)}</span><span class="pill" style="position:absolute;right:8px;top:8px;background:#000a;color:#fff">${fmtD(B.d)}</span></div>
  <input type="range" id="phr" min="0" max="100" value="${phPos}" style="width:100%;margin-top:8px" aria-label="Slide to compare">${(()=>{const W=wts(),w=d=>{const x=W.filter(e=>e.d<=d).pop();return x?x.w:null},wa=w(A.d),wb=w(B.d);return wa!=null&&wb!=null?`<p class="lab" style="margin:4px 0 0">Weight: ${wa} → ${wb} ${esc(st.settings.unit)} (${(wb-wa>0?'+':'')+(wb-wa).toFixed(1)})</p>`:''})()}</div>`:''}
 ${L.length?`<div class="card"><h3>All photos (${L.length})</h3><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-top:8px">${L.slice().reverse().map(p=>`<div style="position:relative"><img src="${PH.url[p.id]}" alt="${fmtD(p.d)}" style="width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:8px"><span class="lab" style="display:block;font-size:12px">${fmtD(p.d)}${p.v?' · '+esc(p.v):''}</span><button class="ghost" data-act="phdel" data-id="${p.id}" aria-label="Delete photo from ${fmtD(p.d)}" style="position:absolute;top:2px;right:2px;background:#000a;color:#fff;min-height:30px;padding:0 8px">✕</button></div>`).join('')}</div></div>`:emptyArt('photos','No photos yet. Take your first one today: it’s the one you’ll be glad you have.')}`}
async function phAdd(file,v){try{const b=await phResize(file),p={id:nid(),d:today(),t:Date.now(),v,b};const db=await phDB(),pk=await phPack(p);await new Promise((res,rej)=>{const tx=db.transaction('p','readwrite');tx.objectStore('p').put(pk);tx.oncomplete=res;tx.onerror=()=>rej(tx.error)});PH.url[p.id]=URL.createObjectURL(b);PH.list.push(p);phB=p.id;render();toast('Photo saved on this phone')}catch(e){toast(e.message==='resize'?'Couldn’t save that photo':e.message||'Couldn’t save that photo')}}
async function phDel(id){const p=PH.list.find(x=>x.id===id);if(!p)return;try{const db=await phDB();db.transaction('p','readwrite').objectStore('p').delete(id)}catch(e){}PH.list=PH.list.filter(x=>x.id!==id);render();
 toastUndo('Photo deleted',async()=>{const db=await phDB(),pk=await phPack(p);db.transaction('p','readwrite').objectStore('p').put(pk);PH.list.push(p);PH.list.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:a.t-b.t);render()})}
/* more reminders */
function gcalEvery(title,details,start,time,mins,rrule){const [h,m]=(time||'18:00').split(':').map(Number),d=new Date(start+'T12:00');d.setHours(h,m,0,0);if(d<new Date())d.setDate(d.getDate()+1);
 const p=n=>String(n).padStart(2,'0'),f=x=>x.getFullYear()+p(x.getMonth()+1)+p(x.getDate())+'T'+p(x.getHours())+p(x.getMinutes())+'00',e=new Date(d.getTime()+mins*6e4);let tz='America/New_York';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||tz}catch(_){}
 return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(title)+'&details='+encodeURIComponent(details)+'&dates='+f(d)+'/'+f(e)+'&ctz='+encodeURIComponent(tz)+'&recur='+encodeURIComponent(rrule)}
function moreRemHTML(){const S=st.settings,app=location.href.split('#')[0].split('?')[0],D=[['MO','Mon'],['TU','Tue'],['WE','Wed'],['TH','Thu'],['FR','Fri'],['SA','Sat'],['SU','Sun']];
 const wd=S.remWd||'MO',wt=S.remWt||'07:30',gd=S.remGd||'SU',gt=S.remGt||'11:00',ct=S.remCt||'18:00',ce=cookEvery();
 const B=cookBatches(wkStart(today())),nextCook=Object.keys(B).sort().find(d=>d>=today())||today();
 const RN={remWd:'Weigh-in day',remWt:'Weigh-in time',remGd:'Grocery day',remGt:'Grocery time',remCt:'Cooking time'},sel=(k,v)=>`<select data-rem="${k}" aria-label="${RN[k]||'Day'}" style="width:auto">${D.map(([c,l])=>`<option value="${c}" ${c===v?'selected':''}>${l}</option>`).join('')}</select>`,tm=(k,v)=>`<input type="time" data-rem="${k}" aria-label="${RN[k]||'Time'}" value="${esc(v)}" style="width:auto">`;
 return `<div class="card"><h3>More reminders</h3><p class="lab" style="margin:2px 0 8px">Each button opens Google Calendar with a repeating reminder ready to save.</p>
 <div class="row" style="gap:6px;align-items:center"><b style="flex:1">⚖️ Weigh-in</b>${sel('remWd',wd)}${tm('remWt',wt)}</div>
 <a class="btn" style="margin:6px 0 12px" target="_blank" rel="noopener" href="${esc(gcal('Weigh in','Step on the scale before eating, then log it in Littlespring: '+app,[wd],wt,5))}">Add weekly weigh-in reminder</a>
 <div class="row" style="gap:6px;align-items:center"><b style="flex:1">🛒 Grocery day</b>${sel('remGd',gd)}${tm('remGt',gt)}</div>
 <a class="btn" style="margin:6px 0 12px" target="_blank" rel="noopener" href="${esc(gcal('Grocery shopping','Open Littlespring, tap Make grocery list, then scan the receipt after: '+app,[gd],gt,45))}">Add weekly grocery reminder</a>
 <div class="row" style="gap:6px;align-items:center"><b style="flex:1">🧘 Daily stretch</b>${tm('remSt',S.remSt||'15:00')}</div>
 <a class="btn" style="margin:6px 0 12px" target="_blank" rel="noopener" href="${esc(gcalEvery('5-minute stretch','Stand up and do Desk break yoga in Littlespring: '+app+'#yoga',today(),S.remSt||'15:00',5,'RRULE:FREQ=DAILY'))}">Add daily stretch reminder</a>
 <div class="row" style="gap:6px;align-items:center"><b style="flex:1">🍳 Cook day<br><span class="lab" style="font-weight:400"><span>Every ${ce} day${ce>1?'s':''}</span> · <span>${nextCook===today()?'Next one today':'Next one '+fmtD(nextCook)}</span></span></b>${tm('remCt',ct)}</div>
 <a class="btn" style="margin:6px 0 0" target="_blank" rel="noopener" href="${esc(gcalEvery('Cook day','Open Littlespring → Eat → Cook days to see what to make: '+app,nextCook,ct,60,'RRULE:FREQ=DAILY;INTERVAL='+ce))}">Add cook-day reminder</a>
 <p class="lab" style="margin:6px 0 0">If you change how often you cook, add the cook-day reminder again and delete the old one.</p></div>`}
/* ---------- meditation ---------- */
const MSOUNDS=[['none','Silence'],['rain','Rain'],['light-rain','Light rain'],['rain-window','Rain on a window'],['thunder','Thunderstorm'],['ocean','Ocean waves'],['stream','Stream'],['forest','Forest birds'],['wind','Wind in the trees'],['crickets','Night crickets'],['bowls','Singing bowls'],['brown','Deep calm noise'],['drone','Warm drone']];
const MBREATH=[['none','No guide'],['box','Box breathing 4-4-4-4'],['478','Relax 4-7-8'],['calm','Slow 5-5']];
let MD={run:false,end:0,start:0,len:0,iv:null,nodes:[],ctx:null,bell:0,paused:0};
function mctx(){try{MD.ctx=MD.ctx||new(window.AudioContext||window.webkitAudioContext)();MD.ctx.resume&&MD.ctx.resume()}catch(e){}return MD.ctx}
function noiseBuf(c,type){const n=c.sampleRate*4,b=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let last=0;for(let i=0;i<n;i++){const w=Math.random()*2-1;if(type==='brown'){last=(last+.02*w)/1.02;d[i]=last*3.5}else d[i]=w}}return b}
function bell(c,t,f=220,vol=.25,len=7){const out=c.createGain();out.gain.value=vol;out.connect(c.destination);[[1,1],[2.76,.45],[5.4,.25],[8.93,.12]].forEach(([m,a])=>{const o=c.createOscillator(),g=c.createGain();o.frequency.value=f*m;o.type='sine';g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+len/m**.35);o.connect(g);g.connect(out);o.start(t);o.stop(t+len+.5)})}
function soundStart(kind,synthOnly){const c=mctx();if(!c||kind==='none')return;const t=c.currentTime,master=c.createGain();master.gain.setValueAtTime(0,t);master.gain.linearRampToValueAtTime(+st.settings.medVol||.6,t+4);master.connect(c.destination);MD.nodes.push(master);
 if(REC[kind]&&!synthOnly){sndGet(REC[kind]).then(b=>{if(!MD.nodes.includes(master))return;const s=c.createBufferSource();s.buffer=b;s.loop=true;s.connect(master);s.start();MD.nodes.push(s)}).catch(()=>{if(!MD.nodes.includes(master))return;MD.nodes=MD.nodes.filter(n=>n!==master);try{master.disconnect()}catch(e){}soundStart(/rain|thunder/.test(kind)?'rain':kind==='ocean'?'ocean':'brown',true)});return}
 const src=b=>{const s=c.createBufferSource();s.buffer=b;s.loop=true;s.start();MD.nodes.push(s);return s};
 if(kind==='rain'){const s=src(noiseBuf(c,'white')),hp=c.createBiquadFilter(),lp=c.createBiquadFilter(),g=c.createGain();hp.type='highpass';hp.frequency.value=900;lp.type='lowpass';lp.frequency.value=7000;g.gain.value=.18;s.connect(hp);hp.connect(lp);lp.connect(g);g.connect(master);
  const s2=src(noiseBuf(c,'brown')),g2=c.createGain();g2.gain.value=.35;s2.connect(g2);g2.connect(master)}
 if(kind==='ocean'){const s=src(noiseBuf(c,'white')),lp=c.createBiquadFilter(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain();lp.type='lowpass';lp.frequency.value=900;g.gain.value=.12;l.frequency.value=1/9;lg.gain.value=.11;l.connect(lg);lg.connect(g.gain);
  const l2=c.createOscillator(),lg2=c.createGain();l2.frequency.value=1/9;lg2.gain.value=500;l2.connect(lg2);lg2.connect(lp.frequency);s.connect(lp);lp.connect(g);g.connect(master);l.start();l2.start();MD.nodes.push(l,l2)}
 if(kind==='brown'){const s=src(noiseBuf(c,'brown')),g=c.createGain();g.gain.value=.7;s.connect(g);g.connect(master)}
 if(kind==='drone'){[[110,.12],[164.8,.08],[220,.05],[277.2,.03]].forEach(([f,a],i)=>{const o=c.createOscillator(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain();o.frequency.value=f;o.type='sine';g.gain.value=a;l.frequency.value=.05+i*.03;lg.gain.value=a*.5;l.connect(lg);lg.connect(g.gain);o.connect(g);g.connect(master);o.start();l.start();MD.nodes.push(o,l)});
  const s=src(noiseBuf(c,'brown')),g=c.createGain();g.gain.value=.08;s.connect(g);g.connect(master)}
 if(kind==='bowls'){const fs=[196,220,261.6,293.7,329.6];let k=0;const BW=['bowl','bell-singing','bell-tibetan','bowl'],ring=()=>{const cc=MD.ctx;if(!(MD.run||MD.prev)||!cc)return;const n=BW[k%BW.length],f=fs[(k++*3)%fs.length];sndGet(n).then(b=>{if(!(MD.run||MD.prev)||!MD.nodes.includes(master))return;const s=cc.createBufferSource(),g=cc.createGain();g.gain.value=.55;s.buffer=b;s.connect(g);g.connect(master);s.start()}).catch(()=>bell(cc,cc.currentTime+.05,f,.12*(+st.settings.medVol||.6),10))};ring();MD.bowlIv=setInterval(ring,9000);
  const s=src(noiseBuf(c,'brown')),g=c.createGain();g.gain.value=.06;s.connect(g);g.connect(master)}}
function soundStop(){const c=MD.ctx;clearInterval(MD.bowlIv);MD.nodes.forEach(n=>{try{if(n.gain&&c){n.gain.cancelScheduledValues(c.currentTime);n.gain.setValueAtTime(n.gain.value,c.currentTime);n.gain.linearRampToValueAtTime(0,c.currentTime+1.5)}}catch(e){}});const N=MD.nodes;MD.nodes=[];setTimeout(()=>N.forEach(n=>{try{n.stop&&n.stop()}catch(e){}try{n.disconnect()}catch(e){}}),1700)}
const medLog=()=>st.medit||(st.medit=[]);
function medStats(){const L=medLog(),ws=wkStart(today()),wk=L.filter(x=>x.d>=ws).reduce((a,x)=>a+x.m,0),days=new Set(L.map(x=>x.d));let s=0;const d=new Date();if(!days.has(iso(d)))d.setDate(d.getDate()-1);while(days.has(iso(d))){s++;d.setDate(d.getDate()-1)}return{wk,streak:s,total:L.reduce((a,x)=>a+x.m,0),n:L.length}}
function breathPhase(kind,el){const P={box:[['Breathe in',4],['Hold',4],['Breathe out',4],['Hold',4]],'478':[['Breathe in',4],['Hold',7],['Breathe out',8]],calm:[['Breathe in',5],['Breathe out',5]]}[kind];if(!P)return null;const tot=P.reduce((a,p)=>a+p[1],0);let t=(el/1000)%tot,prev='Breathe out';for(const [l,sec] of P){if(t<sec)return{l,left:Math.ceil(sec-t),p:l==='Breathe in'?t/sec:l==='Breathe out'?1-t/sec:(prev==='Breathe in'?1:0)};t-=sec;prev=l}return null}
function fmtClock(ms){const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
function vMind(){const S=st.settings,O=MD.run&&MD.ov,len=+S.medLen||10,snd=O?O.snd:S.medSnd||'medmix',br=O?O.br:S.medBr||'none',bl=+S.medBell||0,M=medStats();
 if(MD.run){const left=MD.end-Date.now();$('#bodyc').innerHTML=`<div class="card" style="text-align:center;padding:24px 16px"><div class="lab">${esc((MSOUNDS.find(x=>x[0]===snd)||[])[1]||'')}${br!=='none'?' · '+esc((MBREATH.find(x=>x[0]===br)||[])[1]):''}</div>
  <div style="position:relative;width:220px;margin:10px auto 0"><div class="medglow" aria-hidden="true"></div>${RM()?'<img src="img/art/anim-meditate-poster.webp" alt="" style="width:200px;display:block;margin:0 auto;position:relative">':'<div style="display:flex;justify-content:center;position:relative">'+spriteDiv('anim-meditate',200,'msprite')+'</div>'}
  <div style="display:flex;flex-direction:column;align-items:center"><div id="mclock" class="big" style="font-size:44px;color:var(--ink)">${fmtClock(MD.paused||left)}</div><div id="mbr" class="lab" style="min-height:1.4em"></div></div></div>
  <div class="row" style="gap:8px;justify-content:center"><button data-act="mpause">${MD.paused?'Resume':'Pause'}</button><button class="pri" data-act="mstop">End</button></div>
  <p class="lab" style="margin:12px 0 0">Sit comfortably, let your eyes close, and follow your breath. When your mind wanders, gently come back.</p></div>`;medTick();return}
 $('#bodyc').innerHTML=`<img src="img/art/mind.webp" alt="Sprig meditating by a pond at dusk" class="banner-art fadein">`+breathCardHTML()+`<div class="card"><h3>🧘 Meditate</h3><div class="sumg" style="margin:8px 0"><div><span class="lab">This week</span><b>${M.wk} min</b></div><div><span class="lab">Streak</span><b>${M.streak} day${M.streak===1?'':'s'}</b></div><div><span class="lab">All time</span><b>${M.total} min</b></div><div><span class="lab">Sessions</span><b>${M.n}</b></div></div>
 <div class="lab" style="margin-top:6px">Length</div><div style="margin-top:6px">${[3,5,10,15,20,30].map(m=>`<button class="chip" data-act="mlen" data-m="${m}" aria-pressed="${len===m}">${m} min</button>`).join('')}</div>
 ${medSndHTML()}
 <div class="row" style="gap:8px;margin-top:6px;align-items:center"><span class="lab">Volume</span><input type="range" id="mvol" min="0.1" max="1" step="0.05" value="${+S.medVol||.6}" style="flex:1" aria-label="Volume"><button class="ghost" data-act="mprev">${MD.prev?'■ Stop':'▶ Preview'}</button></div>
 <div class="lab" style="margin-top:10px">Breathing guide</div><div style="margin-top:6px">${MBREATH.map(([k,l])=>`<button class="chip" data-act="mbrth" data-k="${k}" aria-pressed="${br===k}">${l}</button>`).join('')}</div>
 <div class="lab" style="margin-top:10px">Interval bell</div><div style="margin-top:6px">${[[0,'Off'],[1,'Every minute'],[5,'Every 5 min']].map(([v,l])=>`<button class="chip" data-act="mbell" data-v="${v}" aria-pressed="${bl===v}">${l}</button>`).join('')}</div>
 <button class="pri wide" data-act="mgo" style="margin-top:14px">Begin · ${len} min</button><p class="lab" style="margin:8px 0 0">A bell starts and ends each session. Sounds are made by your phone, so they work offline. Keep the app open: the screen stays on while you meditate.</p></div>
 ${medLog().length?`<div class="card"><h3>Recent</h3>${medLog().slice(-5).reverse().map(x=>`<div class="row" style="justify-content:space-between;border-top:1px solid var(--line);padding:6px 0"><span>${x.d===today()?'Today':fmtD(x.d)}</span><span class="lab">${x.m} min${x.s==='breath'?' · breathing':x.s&&x.s!=='none'?' · '+esc((MSOUNDS.find(y=>y[0]===x.s)||[])[1]||''):''}</span></div>`).join('')}</div>`:''}`}
function medTick(){clearInterval(MD.iv);MD.iv=setInterval(()=>{if(!MD.run)return clearInterval(MD.iv);if(MD.paused)return;const now=Date.now(),left=MD.end-now,el=now-MD.start,c=$('#mclock');if(c)c.textContent=fmtClock(left);
  const bl=+st.settings.medBell||0;if(bl&&MD.ctx){const mins=Math.floor(el/6e4);if(mins>0&&mins%bl===0&&mins!==MD.bell&&left>5000){MD.bell=mins;sfx('bell-tibetan',.7,()=>bell(MD.ctx,MD.ctx.currentTime+.05,330,.15,4))}}
  const B=breathPhase(MD.ov?MD.ov.br:st.settings.medBr||'none',el),ci=$('#msprite'),bt=$('#mbr');if(ci)spriteFrame(ci,'anim-meditate',medFrame(B,el));if(bt)bt.textContent=B?B.l+' · '+B.left:'';
  if(left<=0)medEnd(true)},250)}
/* Preview plays the sound only: it never starts or ends a session */
function prevStart(k){MD.prev=setTimeout(prevStop,12000);soundStart(k);const x=document.querySelector('[data-act=mprev]');if(x)x.textContent='■ Stop'}
function prevStop(){if(!MD.prev)return;clearTimeout(MD.prev);MD.prev=null;if(!MD.run)soundStop();const x=document.querySelector('[data-act=mprev]');if(x)x.textContent='▶ Preview'}
function medBegin(ov){if(MD.prev){clearTimeout(MD.prev);MD.prev=null;soundStop()}preloadSprite('anim-meditate');ov=ov&&ov.len?ov:null;const len=ov?ov.len:+st.settings.medLen||10,c=mctx();MD={...MD,ov,run:true,start:Date.now()+0,end:Date.now()+len*6e4,len,bell:0,paused:0};if(c)sfx('bowl',.9,()=>bell(c,c.currentTime+.1,220,.3,8));soundStart(ov?ov.snd:st.settings.medSnd||'medmix');keepAwake(true);render()}
function medEnd(done){if(!MD.run)return;const el=MD.paused?MD.len*6e4-MD.paused:Date.now()-MD.start,m=done?MD.len:Math.round(el/6e4);MD.run=false;clearInterval(MD.iv);soundStop();if(MD.ctx)sfx('bell-meditation',.9,()=>bell(MD.ctx,MD.ctx.currentTime+.1,220,.3,9));keepAwake(false);
 if(m>=1){medLog().push({d:today(),m,s:MD.ov?'breath':st.settings.medSnd||'medmix'});MD.ov=null;save();toast(done?'Session complete. '+m+' min 🧘':'Saved '+m+' min')}else toast('Session ended');render()}
/* ---------- treat meals ---------- */
const treatEvery=()=>Math.max(1,+st.settings.treatEvery||3),treatKcal=()=>+st.settings.treatKcal||600;
const treats=()=>st.treats||(st.treats=[]);
function treatPts(){const since=st.settings.treatSince||today();let p=sessions().filter(s=>s.date>=since).length;if(st.settings.treatWalks!==false){const by={};st.walks.filter(w=>w.d>=since).forEach(w=>by[w.d]=(by[w.d]||0)+w.m);p+=Object.values(by).filter(m=>m>=30).length*.5}p+=medLog().filter(x=>x.d>=since&&x.m>=10).length*(st.settings.treatMed?.25:0);return p}
function treatState(){const pts=treatPts(),ev=treatEvery(),earned=Math.floor(pts/ev+1e-9),used=treats().length,avail=Math.max(0,Math.min(2,earned-used));return{pts,ev,earned,used,avail,prog:pts-Math.floor(pts/ev+1e-9)*ev}}
const isTreat=d=>treats().includes(d);
function treatHTML(){const T=treatState(),td=isTreat(today());
 return `<div class="card">${td||T.avail?`<img src="img/art/treat.webp" alt="" class="art pop" style="float:right;width:120px;margin:-8px -6px 0 6px">`:''}<div class="ex-top"><div><div class="lab">🍕 Treat meal</div><h3 style="margin:2px 0">${td?'Today is a treat day':T.avail?`You’ve earned ${T.avail>1?T.avail+' treat meals':'a treat meal'}!`:`${(T.ev-T.prog).toFixed(T.prog%1?1:0)} more workout${T.ev-T.prog===1?'':'s'} to your next treat`}</h3></div></div>
 ${td?`<p class="lab" style="margin:4px 0 6px">Your limit is raised by ${treatKcal()} kcal today. Enjoy it, then right back to the plan tomorrow.</p><button class="ghost" data-act="treatundo">Not today after all</button>`
 :`<div class="bar" style="margin:8px 0"><i style="width:${Math.min(100,T.prog/T.ev*100)}%;background:var(--ok)"></i></div><p class="lab" style="margin:0 0 6px">1 treat per ${T.ev} workout${T.ev>1?'s':''}${st.settings.treatWalks!==false?' (a 30-min walk day counts as ½)':''}. It adds ${treatKcal()} kcal to that day’s limit. You can bank up to 2.</p>${T.avail?`<button class="pri" data-act="treatuse">Use a treat meal today</button>`:''}`}
 <a href="#me" class="lab" style="display:block;margin-top:6px">Adjust the rules</a></div>`}
function treatSetHTML(){const S=st.settings;return `<div class="card"><h3>🍕 Treat meals</h3><p class="lab" style="margin:2px 0 8px">Earn a treat meal by working out. On a treat day your calorie limit goes up for that one day.</p>
 <div class="lab">Earn one every</div><div style="margin-top:6px">${[2,3,4,5,6,8].map(n=>`<button class="chip" data-act="treatev" data-n="${n}" aria-pressed="${treatEvery()===n}">${n} workouts</button>`).join('')}</div>
 <div class="lab" style="margin-top:10px">Extra calories on a treat day</div><div style="margin-top:6px">${[400,600,800,1000].map(n=>`<button class="chip" data-act="treatkc" data-n="${n}" aria-pressed="${treatKcal()===n}">+${n}</button>`).join('')}</div>
 <label class="row" style="gap:8px;margin-top:10px"><input type="checkbox" id="trwalk" ${S.treatWalks!==false?'checked':''} style="width:22px;min-height:22px"> A day with 30+ min of walking counts as ½ workout</label>
 <label class="row" style="gap:8px;margin-top:6px"><input type="checkbox" id="trmed" ${S.treatMed?'checked':''} style="width:22px;min-height:22px"> A 10+ min meditation counts as ¼ workout</label>
 <label class="row" style="gap:8px;margin-top:6px"><input type="checkbox" id="tron" ${S.treatOff?'':'checked'} style="width:22px;min-height:22px"> Show treat meals on Home</label></div>`}
/* ---------- gratitude + workout journal ---------- */
let mindMode='med',gratAll=false;
const GPROMPTS=['Someone who made today a little better','Something your body let you do today','A small thing you usually take for granted','Something you’re looking forward to','A food you enjoyed','Something that made you laugh','A problem that turned out fine','Something about where you live','A skill you’re glad you have','A moment of quiet you noticed'];
const grat=()=>st.grat||(st.grat=[]);
function gratStreak(){const days=new Set(grat().map(g=>g.d));let s=0;const d=new Date();if(!days.has(iso(d)))d.setDate(d.getDate()-1);while(days.has(iso(d))){s++;d.setDate(d.getDate()-1)}return s}
function vGrat(){const G=grat(),td=G.find(g=>g.d===today()),seed=Math.floor(new Date(today()+'T12:00')/864e5),pr=GPROMPTS[seed%GPROMPTS.length],old=G.filter(g=>g.d<iso(new Date(Date.now()-14*864e5))),mem=old.length?old[seed%old.length]:null;
 const list=G.slice().sort((a,b)=>a.d<b.d?1:-1),shown=gratAll?list:list.slice(0,7);
 return `<img src="img/art/gratitude.webp" alt="Lanterns rising into an evening sky" class="banner-art fadein" style="max-width:420px"><div class="card"><h3>🙏 Gratitude journal</h3><p class="lab" style="margin:2px 0 8px">Three good things from today, big or small. Streak: <b>${gratStreak()} day${gratStreak()===1?'':'s'}</b> · ${G.length} entr${G.length===1?'y':'ies'}</p>
 <form id="gratf">${[0,1,2].map(i=>`<input id="gr${i}" placeholder="${i===0?esc((typeof t==='function'?t('Idea:'):'Idea:')+' '+(typeof t==='function'?t(pr):pr).toLowerCase()):i+1+'.'}" value="${esc(td&&td.t[i]||'')}" style="margin-top:${i?6:0}px" aria-label="Good thing ${i+1}" autocomplete="off">`).join('')}
 <button class="pri wide" style="margin-top:10px">${td?'Update today':'Save today'}</button></form></div>
 ${mem?`<div class="card" style="border-left:4px solid var(--acc)"><div class="lab">From ${fmtD(mem.d)}</div><p style="margin:4px 0 0">You were grateful for: ${esc(mem.t.filter(Boolean).join(' · '))}</p></div>`:''}
 ${list.length?`<div class="card"><h3>Past entries</h3>${shown.map(g=>`<div style="border-top:1px solid var(--line);padding:8px 0"><div class="row" style="justify-content:space-between;flex-wrap:nowrap"><b>${g.d===today()?'Today':fmtD(g.d)}</b><button class="ghost" data-act="grdel" data-id="${esc(g.id)}" aria-label="Delete entry from ${fmtD(g.d)}" style="min-height:32px;padding:0 6px">✕</button></div><ul style="margin:4px 0 0;padding-left:20px">${g.t.filter(Boolean).map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}
  ${list.length>7&&!gratAll?`<button class="ghost" data-act="grall">Show all ${list.length}</button>`:''}</div>`:''}`}
const MOODS=[['great','💪','Great'],['good','🙂','Good'],['okay','😐','Okay'],['tough','😓','Tough']];
function sessById(id){return sessions().find(s=>s.id===id)}
function moodChips(s){return MOODS.map(([k,ic,l])=>`<button class="chip" data-act="smood" data-id="${esc(s.id)}" data-v="${k}" aria-pressed="${s.mood===k}">${ic} ${l}</button>`).join('')}
function vWNotes(){const S=sessions().filter(s=>s.note||s.mood);
 return `<div class="card"><h3>📝 Workout notes</h3><p class="lab" style="margin:2px 0 0">Your thoughts after each workout. Add them when you finish, or from Train → History.</p></div>
 ${S.length?S.slice(0,40).map(s=>{const m=MOODS.find(x=>x[0]===s.mood);return `<div class="card"><div class="ex-top"><b>${fmtD(s.date)}${s.routine?' · '+esc(s.routine):''}</b><span class="lab">${m?m[1]+' '+m[2]:''}</span></div><span class="lab">${esc(s.dur||0)} min${s.effort!=null?' · effort '+esc(s.effort)+'/10':''}${painTxt(s)}</span>${s.note?`<p style="margin:6px 0 0;white-space:pre-wrap">${esc(s.note)}</p>`:''}</div>`}).join(''):'<p class="mut">No notes yet. After your next workout, jot down how it went.</p>'}`}
function vMindPage(){if(MD.run)return vMind();const seg=`<div class="seg" style="margin:0 0 12px">${[['med','Meditate'],['grat','Gratitude'],['notes','Workout notes']].map(([k,l])=>`<button data-act="mindm" data-m="${k}" aria-pressed="${mindMode===k}">${l}</button>`).join('')}</div>`;
 if(mindMode==='med'){vMind();$('#bodyc').insertAdjacentHTML('afterbegin',seg);return}
 $('#bodyc').innerHTML=seg+(mindMode==='grat'?vGrat():vWNotes())}
function reflectHTML(){const s=justDone&&justDone.sid&&sessById(justDone.sid);if(!s)return '';
 return `<div style="margin-top:12px;background:rgba(255,255,255,.14);border-radius:12px;padding:10px"><div class="lab" style="margin-bottom:6px">How did it go?</div><div>${MOODS.map(([k,ic,l])=>`<button class="chip" data-act="smood" data-id="${esc(s.id)}" data-v="${k}" aria-pressed="${s.mood===k}" style="background:${s.mood===k?'#fff':'rgba(255,255,255,.2)'};color:${s.mood===k?'var(--ok)':'#fff'}">${ic} ${l}</button>`).join('')}</div>
 <textarea data-sn="${esc(s.id)}" rows="2" placeholder="A quick note: what felt good, what to change next time" style="margin-top:6px;width:100%">${esc(s.note||'')}</textarea><p class="lab" style="margin:4px 0 0">Saves as you type. Find it later in Body → Mind → Workout notes.</p></div>`}
let gSel=null; // multi-select: a Set of item ids while selecting
function vGrocery(){const L=st.grocery,left=L.filter(g=>!g.done).length;
 $('#mealc').innerHTML=`<form id="gf" class="row" style="flex-wrap:nowrap"><input id="gi" required list="foodnames" autocomplete="off" placeholder="Add an item, e.g. 2 lb chicken" style="flex:1" aria-label="Add a grocery item"><datalist id="foodnames">${[...new Set([...FOODS.filter(f=>!foodHidden(f[0])).map(f=>f[0]),...allRecipes().flatMap(r=>r.ing.map(i=>i.n))])].sort().map(n=>`<option value="${esc(n)}">`).join('')}</datalist><button class="pri">Add</button></form>
 <div class="row" style="margin:10px 0;gap:6px"><button data-act="mgroc">🛒 Add this week’s meal plan</button>${rcpt?'':rcptHTML()}${L.length?`<button data-act="gshare">Share list</button><button data-act="gselon" aria-pressed="${!!gSel}">☑️ Select</button>${L.some(g=>g.done)?`<button data-act="gbought">🏠 Bought: move checked to pantry</button><button class="ghost del" data-act="gclr">Clear checked</button>`:''}`:''}</div>${gSel?`<div class="card gselbar" role="toolbar" aria-label="Selected items"><b>${gSel.size} selected</b><div class="row" style="gap:6px;margin-top:6px"><button data-act="gsall">Select all</button><button class="pri" data-act="gsdo" data-do="check" ${gSel.size?'':'disabled'}>✓ Check off</button><button data-act="gsdo" data-do="uncheck" ${gSel.size?'':'disabled'}>Uncheck</button><button data-act="gsdo" data-do="pantry" ${gSel.size?'':'disabled'}>🏠 To pantry</button><button class="ghost del" data-act="gsdo" data-do="del" ${gSel.size?'':'disabled'}>Delete</button><button class="ghost" data-act="gseloff">Done</button></div><p class="lab" style="margin:6px 0 0">Tap items to select them.</p></div>`:''}${rcpt?rcptHTML():''}${spendHTML()}
 ${L.length?`<p class="lab">${left} item${left===1?'':'s'} left to buy${left?' · about <b>'+money(L.filter(g=>!g.done).reduce((a,g)=>a+ingCost(g),0))+'</b>':''}</p>`:emptyArt('grocery','Your list is empty. Add items above, or build it from your meal plan.')}
 ${SECS.map(sc=>{const I=L.filter(g=>(g.sec||'Other')===sc).sort((a,b)=>a.n.localeCompare(b.n));return I.length?`<div class="card"><h3 style="font-size:20px">${esc(sc)}</h3>${I.map(g=>`<div class="gi${g.done?' done':''}${gSel&&gSel.has(g.id)?' gsel':''}" data-gid="${esc(g.id)}"><button class="gchk" data-act="gtog" data-id="${esc(g.id)}" aria-pressed="${g.done}" aria-label="${g.done?'Uncheck':'Check off'} ${esc(g.n)}">${g.done?'✓':''}</button><span class="gn">${esc(ingTxt(g,1))}${gEdit===g.id?`<form id="gpf" class="row" style="flex-wrap:nowrap;gap:6px;margin-top:4px"><input id="gpv" inputmode="decimal" placeholder="What you paid, $" style="flex:1;min-width:0" aria-label="What you paid for ${esc(g.n)}"><button class="pri">Save</button><button type="button" class="ghost" data-act="gpx">✕</button></form>`:priceOf(g.n)?` <button class="ghost lab" data-act="gprice" data-id="${esc(g.id)}" style="padding:0 4px;min-height:28px;text-decoration:underline dotted" aria-label="Correct the price of ${esc(g.n)}">~${money(ingCost(g))}${(st.settings.priceAdj||{})[priceOf(g.n)[0]]?' ✓':''}</button>`:''}</span>${g.done?'':`<button class="ghost" data-act="gpan" data-id="${esc(g.id)}" title="I keep this at home" aria-label="I keep ${esc(g.n)} at home" style="padding:0 6px">🏠</button>`}<button class="ghost" data-act="gdel" data-id="${esc(g.id)}" aria-label="Remove ${esc(g.n)}">✕</button></div>`).join('')}</div>`:''}).join('')}
 <details class="card" ${gPanOpen?'open':''} id="pandet"><summary style="cursor:pointer;min-height:36px;display:flex;align-items:center"><b>🏠 Pantry: things you keep at home (${pantry().length})</b></summary>
 <p class="lab" style="margin:4px 0 6px">These are left off grocery lists and out of cost estimates, and meal plans lean toward recipes that use them.</p>
 <form id="pnf" class="row" style="flex-wrap:nowrap"><input id="pni" placeholder="e.g. olive oil, eggs, spices" style="flex:1" autocomplete="off" aria-label="Add pantry items"><button>Add</button></form>
 <div style="margin-top:6px">${pantry().map((t,i)=>`<button class="chip" data-act="pndel" data-i="${i}" aria-label="Remove ${esc(t)}">${esc(t)} ✕</button>`).join('')||'<span class="lab">Tap 🏠 on any grocery item, or add them here.</span>'}</div>
 <button class="ghost" data-act="pnstap" style="margin-top:6px">+ Add common staples</button></details>
 <p class="lab">Prices are rough US supermarket averages for the amount needed. Tap a price to enter what you actually paid and the app adjusts that item from then on. Checked items drop out of the total.</p>`}
function planGroceries(ws){const sc={};weekDays(ws).forEach(d=>{const Pd=st.mealPlan[d]||{};MEALS.forEach(([s])=>{const x=Pd[s];if(x&&x.r)sc[x.r]=(sc[x.r]||0)+(x.s||1)})});
 const items=[];Object.entries(sc).forEach(([id,sv])=>{const r=recipeById(id);if(!r)return;const f=Math.min(1,sv/r.serv)<1&&r.serv>=4?Math.ceil(sv/r.serv*2)/2:sv/r.serv;r.ing.forEach(i=>items.push({...i,q:i.q!=null?Math.round(i.q*f*100)/100:null}))});return items}
const fillSet=()=>Array.isArray(st.settings.fillMeals)?st.settings.fillMeals:['b','l','d','s'];
const cookEvery=()=>[1,2,3].includes(+st.settings.cookEvery)?+st.settings.cookEvery:2;
let costW=8;
// what the planner aims for; any mix can be on at once
const PGOALS=[['cal','Calories'],['pro','Protein'],['mac','Carbs & fat'],['bud','Budget'],['var','Variety'],['easy','Fewer ingredients']];
const PPRESETS=[['all','All goals',['cal','pro','mac','bud','var']],['macro','Hit my macros',['cal','pro','mac']],['money','Save money',['cal','bud','easy']],['simple','Keep it simple',['cal','pro','easy']]];
function planFor(){const S=st.settings;if(Array.isArray(S.planFor))return S.planFor;const L=['cal','pro','var'];if(+S.budget)L.push('bud');return L}
const pfOn=k=>planFor().includes(k);
let fillAvoid=[];
function autoFillB(){const B=+st.settings.budget||0;if(!B||!pfOn('bud'))return autoFill();const before=clone(st.mealPlan);let n=0;for(const w of [8,25,60,140]){st.mealPlan=clone(before);costW=w;n=autoFill();if(weekStats(mealWeek).cost<=B)break}costW=8;return n}
// 13.3: other places this week (today onward, not eaten yet) where the same recipe is planned
function mOthers(d,s,id){const O=[];weekDays(wkStart(d)).filter(x=>x>=today()).forEach(x=>{const P=st.mealPlan[x];if(P)MEALS.forEach(([m])=>{if((x!==d||m!==s)&&P[m]&&P[m].r===id&&!P[m].e)O.push([x,m])})});return O}
function mSwapAll(O,id){O.forEach(([x,m])=>{const P=st.mealPlan[x];if(P&&P[m])P[m]=Object.assign({},P[m],{r:id})})}
function autoFill(){const FS=fillSet(),ws=mealWeek,kt=pfOn('cal')?((st.settings.fillTo==='lo'&&kLo())||+st.settings.kcalT||0):0,PT=pfOn('pro')?(+st.settings.protT||0):0,CT=pfOn('mac')?(+st.settings.carbT||0):0,FT=pfOn('mac')?(+st.settings.fatT||0):0,VAR=pfOn('var'),EASY=pfOn('easy'),base=allRecipes().filter(r=>fitsDiet(r)&&!isNope(r)&&!hasNone(r)&&(st.settings.planTreats||!xTags(r.tags).includes('treat'))),R=base.filter(prefOK),used=[],CE=cookEvery();let n=0;const h=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
 const W={b:.3,l:.35,d:.4,s:.12},opts=s=>{const U=used.filter(x=>x.s===s).slice(VAR?(CE===1?-5:-2):-1).map(x=>x.id);const AV=typeof fillAvoid!=='undefined'?fillAvoid:[];let O=R.filter(r=>r.meal===s&&!U.includes(r.id)&&!AV.includes(r.id));if(O.length<3)O=R.filter(r=>r.meal===s);if(O.length<3)O=base.filter(r=>r.meal===s);return O};
 const days=weekDays(ws),have=new Set(),ML=st.settings.diet==='meatlight';let meatN=0;days.forEach(d=>MEALS.forEach(([s])=>{const x=(st.mealPlan[d]||{})[s],r=x&&recipeById(x.r);if(r){r.keys.forEach(k=>have.add(k));if(ML&&!x.lo&&isMeat(r))meatN++}}));
 const B={};// current batch per slot: {r,sv,left}
 const pick=(s,d,aim,room,pa,ca,fa)=>{let best=null;const O0=opts(s),FV=O0.filter(r=>isFav(r)&&!used.some(u=>u.id===r.id));for(const O of [FV,O0]){best=null;O.forEach(r=>{const nw=r.keys.filter(k=>!have.has(k)&&!inPantry(k)).length;(s==='s'?[1,1.5,2]:[1,1.5,2,2.5,3]).forEach(sv=>{const kc=r.k*sv;if(room!=null&&kc>room)return;
   const pg=r.p*sv,cg=(r.c||0)*sv,fg=(r.f||0)*sv;const sc=(aim!=null?Math.abs(kc-aim):0)+(pa!=null?(pg<pa?(pa-pg)*9:(pg-pa)*.8):0)+(ca!=null&&r.c!=null?Math.abs(cg-ca)*2.5:0)+(fa!=null&&r.f!=null?Math.abs(fg-fa)*5:0)+hmix(d+s+r.id+'|'+(st.settings.planSeed||''))%(VAR?50:st.settings.planSeed?45:8)+(sv>1?20*sv+(sv>2?40:0):0)+nw*(EASY?40:(CE===1?10:18))+(EASY?r.keys.length*6:0)+recCost(r,1)*sv*(pfOn('bud')?costW:0)-(isFav(r)?60:0)+(hasDislike(r)?150:0)-(hasMore(r)?70:0)+(ML&&isMeat(r)?(meatN>=3?400:40):0);if(!best||sc<best.sc)best={r,sv,sc,kc}})});if(best&&(O===O0||aim==null||Math.abs(best.kc-aim)<=320))break}
  if(!best&&room!=null){const O=opts(s);if(O.length){const r=O.reduce((a,b)=>b.k<a.k?b:a);best={r,sv:1,kc:r.k}}}return best};
 const place=(Pd,s,c,lo)=>{Pd[s]=lo?{r:c.r.id,s:c.sv,lo:1}:{r:c.r.id,s:c.sv};if(!lo){used.push({s,id:c.r.id});c.r.keys.forEach(k=>have.add(k));B[s]={r:c.r,sv:c.sv,kc:c.r.k*c.sv,left:CE-1};if(ML&&isMeat(c.r))meatN++}else B[s].left--;n++};
 days.filter(d=>d>=today()).forEach(d=>{const Pd=st.mealPlan[d]||(st.mealPlan[d]={}),main=['b','l','d'].filter(s=>FS.includes(s)&&!Pd[s]),snack=FS.includes('s')&&!Pd.s;
  let left=kt?kt-dayTotals(d).k:null;const T0=dayTotals(d);let pl=PT?PT-T0.p:null,cl=CT?CT-T0.c:null,fl=FT?FT-T0.f:null;const sub=r=>{if(pl!=null)pl-=r.p*r.sv;if(cl!=null)cl-=(r.c||0)*r.sv;if(fl!=null)fl-=(r.f||0)*r.sv};
  main.forEach((s,i)=>{const rest=main.slice(i).reduce((a,x)=>a+W[x],0)+(snack?W.s:0),aim=kt?left*W[s]/rest:null,room=kt?left-main.slice(i+1).length*300:null,b=B[s];
   const sh=W[s]/rest,pa=pl!=null?Math.max(0,pl*sh):null,ca=cl!=null?Math.max(0,cl*sh):null,fa=fl!=null?Math.max(0,fl*sh):null;
   if(b&&b.left>0&&(room==null||b.kc<=room+50)){place(Pd,s,{r:b.r,sv:b.sv},1);if(kt)left-=b.kc;sub({p:b.r.p,c:b.r.c,f:b.r.f,sv:b.sv});return}
   const c=pick(s,d,aim,room,pa,ca,fa);if(!c)return;place(Pd,s,c,0);if(kt)left-=c.kc;sub({p:c.r.p,c:c.r.c,f:c.r.f,sv:c.sv})});
  if(snack&&(!kt||left>=150)){const c=pick('s',d,kt?Math.min(left,450):null,kt?left:null,pl!=null?Math.max(0,pl):null,null,null);if(c){Pd.s={r:c.r.id,s:c.sv};n++}}});
 return n}
function weekStats(ws){const keys=new Set();let cooks=0,lo=0;weekDays(ws).forEach(d=>MEALS.forEach(([s])=>{const x=(st.mealPlan[d]||{})[s],r=x&&recipeById(x.r);if(!r)return;x.lo?lo++:cooks++;r.keys.forEach(k=>keys.add(k))}));
 const cost=planGroceries(ws).map(it=>it.q!=null&&WHOLE.includes(String(it.u||'').split(/[ (]/)[0].toLowerCase())?{...it,q:Math.max(1,Math.ceil(it.q-1e-6))}:it).filter(i=>!inPantry(i.n)).reduce((a,i)=>a+ingCost(i),0);return{cooks,lo,keys:[...keys].filter(k=>!inPantry(k)).length,cost}}
function mealsTodayHTML(){const Pd=st.mealPlan[today()]||{},has=MEALS.some(([s])=>Pd[s]&&recipeById(Pd[s].r));
 if(!has)return `<div class="card row" style="justify-content:space-between;flex-wrap:wrap;gap:10px;align-items:center"><img src="img/art/sprig-carrot.webp" alt="" class="sprig bob" style="width:52px"><span style="flex:1 1 170px;min-width:0"><b>Today’s meals</b><br><span class="lab">Plan your meals and build your grocery list.</span></span><a class="btn" href="#meals" style="margin:0;white-space:nowrap">Plan meals</a></div>`;
 const T=dayTotals(today());return `<div class="card"><div class="ex-top"><b>Today’s meals</b><span class="lab">${T.k.toLocaleString()} kcal · ${T.p}p · ${T.c}c · ${T.f}f g</span></div>${MEALS.map(([s,l])=>{const x=Pd[s],r=x&&recipeById(x.r);return r?`<div class="mrow"><span class="lab mslot">${l}</span><span style="flex:1">${esc(r.name)}</span><button class="mbtn chkm${x.e?' on':''}" data-act="meat" data-d="${today()}" data-s="${s}" aria-pressed="${!!x.e}" aria-label="Mark ${esc(r.name)} eaten">✓</button></div>`:''}).join('')}<a href="#meals" style="display:block;margin-top:8px">Open meal plan</a></div>`}
function setEaten(d,s,on){const x=(st.mealPlan[d]||{})[s];if(!x)return;const r=recipeById(x.r);
 if(on&&!x.e&&r){const f={id:nid(),d,n:r.name,k:Math.round(r.k*(x.s||1)),p:Math.round(r.p*(x.s||1)*10)/10,src:'plan',ml:SLOTML[s]||'snack',...recipeNut(r,x.s||1),b:{k:r.k,p:r.p,...recipeNut(r,1)},bn:r.name,q:x.s||1,rx:r.id};addFood(f);x.e=true;x.fid=f.id}
 else if(!on&&x.e){st.food=st.food.filter(f=>f.id!==x.fid);x.e=false;x.fid=null}}
V0.addEventListener('click',async ev=>{
 const b=ev.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='mmode'){mealMode=b.dataset.m;mealRecipe=null;mealPick=null;recEdit=null;render();return}
 if(a==='mweek'){const d=new Date(mealWeek+'T12:00');d.setDate(d.getDate()+(+b.dataset.d));mealWeek=iso(d);render();return}
 if(a==='mauto'){const U=snap(),n=autoFillB();save();render();const B=+st.settings.budget||0,c=weekStats(mealWeek).cost;n?U('Added '+n+' meal'+(n===1?'':'s')+(B?(c<=B?' · within budget':' · '+money(c-B)+' over budget, the cheapest fit'):'')):toast(mealWeek<wkStart(today())?'That week is already over':'No empty meals to fill');return}
 if(a==='mswap'){const d=b.dataset.d,s=b.dataset.s,Pd=st.mealPlan[d];if(!Pd||!Pd[s])return;const old=Pd[s].r,O=mOthers(d,s,old),U=snap();delete Pd[s];st.settings.planSeed=(+st.settings.planSeed||0)+1;fillAvoid=[old];let n=0;try{n=autoFill()}finally{fillAvoid=[]}
  const r=Pd[s]&&recipeById(Pd[s].r);save();render();if(!r){U('No other recipe fits there');return}
  const all=O.length&&await ask('This meal is also planned on other days this week. Replace it there too?','Every day','Just this day');if(all){mSwapAll(O,r.id);save();render()}
  U('Swapped for '+r.name);return}
 if(a==='mreplan'){st.settings.planSeed=(+st.settings.planSeed||0)+1;const U=snap();weekDays(mealWeek).filter(d=>d>=today()).forEach(d=>{const Pd=st.mealPlan[d];if(Pd)MEALS.forEach(([s])=>{if(Pd[s]&&!Pd[s].e)delete Pd[s]})});const n=autoFillB();save();render();U('Re-planned '+n+' meal'+(n===1?'':'s')+' with your goals');return}
 if(a==='pskip'){const N=st.settings.nut&&typeof st.settings.nut==='object'?st.settings.nut:(st.settings.nut={}),L=Array.isArray(N.skip)?N.skip:(N.skip=[]),k=b.dataset.k,i=L.indexOf(k);i>=0?L.splice(i,1):L.push(k);save();render();return}
 if(a==='pgoal'){const k=b.dataset.k,L=planFor().slice(),i=L.indexOf(k);i>=0?L.splice(i,1):L.push(k);st.settings.planFor=L;save();render();return}
 if(a==='ppreset'){const P=PPRESETS.find(x=>x[0]===b.dataset.k);if(P){st.settings.planFor=P[2].slice();save();render();toast('Planner set to “'+P[1]+'”. Tap ↻ Re-plan to apply it.')}return}
 if(a==='mclear'){const U=snap();weekDays(mealWeek).forEach(d=>{const Pd=st.mealPlan[d];if(Pd)MEALS.forEach(([s])=>{if(Pd[s]&&!Pd[s].e)delete Pd[s]})});save();render();U('Week cleared (eaten meals kept)');return}
 if(a==='mgroc'){const U=snap(),src='plan:'+mealWeek;st.grocery=st.grocery.filter(g=>g.done||g.src!==src);const all=planGroceries(mealWeek);if(!all.length){toast('Add meals to this week first');return}const items=all.filter(i=>!inPantry(i.n)),sk=new Set(all.filter(i=>inPantry(i.n)).map(i=>i.n.toLowerCase())).size;
  grocAdd(items,src);save();mealMode='grocery';mealRecipe=null;mealPick=null;if(tab!=='meals')go('meals');else render();U('Grocery list updated'+(sk?' · skipped '+sk+' pantry item'+(sk===1?'':'s'):''));return}
 if(a==='mpick'){mealPick={d:b.dataset.d,s:b.dataset.s};recQ='';recAll=false;render();scrollTo(0,0);return}
 if(a==='mpickx'){mealPick=null;render();return}
 if(a==='mset'){const {d,s}=mealPick,Pd=st.mealPlan[d]||(st.mealPlan[d]={}),old=Pd[s]&&!Pd[s].e?Pd[s].r:null,O=old&&old!==b.dataset.id?mOthers(d,s,old):[],U=snap();Pd[s]={r:b.dataset.id,s:1};mealPick=null;save();render();
  if(O.length&&await ask('This meal is also planned on other days this week. Replace it there too?','Every day','Just this day')){mSwapAll(O,b.dataset.id);save();render();U('Replaced on every day it was planned');return}
  U('Added to '+(d===today()?'today':fmtD(d)));return}
 if(a==='mserv'){const x=st.mealPlan[b.dataset.d][b.dataset.s],O=[1,1.5,2,.5],i=O.indexOf(x.s||1),wasE=x.e;if(wasE)setEaten(b.dataset.d,b.dataset.s,false);x.s=O[(i+1)%O.length];if(wasE)setEaten(b.dataset.d,b.dataset.s,true);save();render();return}
 if(a==='meat'){const x=(st.mealPlan[b.dataset.d]||{})[b.dataset.s];if(!x)return;const U=snap();setEaten(b.dataset.d,b.dataset.s,!x.e);if(x.e&&b.dataset.d===today()){const FS=fillSet(),slots=['b','l','d','s'].filter(k=>FS.includes(k)||(st.mealPlan[today()]||{})[k]),first=slots[0],last=slots.filter(k=>k!=='s').pop()||slots[slots.length-1];if(b.dataset.s===first&&fastSt().start!=null)fastEnd();else if(b.dataset.s===last)fastStart()}save();render();U(x.e?'Logged to your food diary':'Removed from your food diary');return}
 if(a==='mdel'){const U=snap();setEaten(b.dataset.d,b.dataset.s,false);delete st.mealPlan[b.dataset.d][b.dataset.s];save();render();U('Meal removed');return}
 if(a==='rnope'){const N=[...nopes()],id=b.dataset.id,i=N.indexOf(id);i>=0?N.splice(i,1):N.push(id);st.settings.nope=N;if(i<0)st.settings.favs=favs().filter(x=>x!==id);save();render();toast(i>=0?'Back in the rotation':'Got it. Fill empty meals won’t plan this one');return}
 if(a==='rfav'){const F=[...favs()],id=b.dataset.id,i=F.indexOf(id);i>=0?F.splice(i,1):F.push(id);st.settings.favs=F;if(i<0)st.settings.nope=nopes().filter(x=>x!==id);save();render();toast(i>=0?'Removed from favorites':'Added to favorites. Fill empty meals will pick it more often');return}
 if(a==='mopensv'){mealRecipe=b.dataset.id;recServ=+b.dataset.sv||null;render();scrollTo(0,0);return}
 if(a==='mopen'){mealRecipe=b.dataset.id;recServ=null;if(tab!=='meals')go('meals');else{render();scrollTo(0,0)}return}
 if(a==='mback'){mealRecipe=null;recServ=null;render();return}
 if(a==='rfil'){recFilter=b.dataset.f;render();return}
 if(a==='rsv'){const r=recipeById(mealRecipe),v=(recServ??r.serv)+(+b.dataset.d);recServ=Math.max(1,Math.min(24,v));render();return}
 if(a==='radd'){const d=$('#rpd').value,s=$('#rps').value,Pd=st.mealPlan[d]||(st.mealPlan[d]={});const had=Pd[s]&&recipeById(Pd[s].r);
  if(had&&!await ask(`Replace ${had.name} on ${d===today()?'today':fmtD(d)}?`,'Replace'))return;const U=snap();setEaten(d,s,false);Pd[s]={r:mealRecipe,s:1};save();U('Added to your meal plan');return}
 if(a==='rlog'){const r=recipeById(mealRecipe),U=snap(),sv=Math.max(.25,Math.round(((recServ??r.serv)/r.serv)*4)/4||1),N1=recipeNut(r,1);const bb={k:r.k,p:r.p,...N1},sc={};Object.keys(N1).forEach(k=>{sc[k]=Math.round(N1[k]*sv)});addFood({id:nid(),d:today(),n:r.name,k:Math.round(r.k*sv),p:Math.round(r.p*sv*10)/10,...sc,b:bb,bn:r.name,q:sv,rx:r.id});save();U('Logged '+Math.round(r.k*sv)+' kcal');return}
 if(a==='rgro'){const r=recipeById(mealRecipe),sc=(recServ??r.serv)/r.serv,U=snap();grocAdd(r.ing.map(i=>({...i,q:i.q!=null?Math.round(i.q*sc*100)/100:null})),'r:'+r.id);save();U('Ingredients added to your grocery list');return}
 if(a==='rnew'){recEdit={};render();return}
 if(a==='rcancel'){recEdit=null;render();return}
 if(a==='redit'){recEdit=clone(recipeById(mealRecipe));mealRecipe=null;mealMode='recipes';render();return}
 if(a==='rdel'){const U=snap(),id=mealRecipe;st.recipes=st.recipes.filter(r=>r.id!==id);Object.values(st.mealPlan).forEach(Pd=>MEALS.forEach(([s])=>{if(Pd[s]&&Pd[s].r===id&&!Pd[s].e)delete Pd[s]}));mealRecipe=null;save();render();U('Recipe deleted');return}
 if(a==='rcx'){rcpt=null;render();return}
 if(a==='rcsave'){rcSave();return}
 if(a==='mindm'){mindMode=b.dataset.m;render();return}
 if(a==='grall'){gratAll=true;render();return}
 if(a==='grdel'){const U=snap();st.grat=grat().filter(g=>g.id!==b.dataset.id);save();render();U('Entry deleted');return}
 if(a==='smood'){const x=sessById(b.dataset.id);if(!x)return;x.mood=x.mood===b.dataset.v?null:b.dataset.v;save();const det=b.closest('details');const op=det&&det.open;render();if(op){const d2=[...document.querySelectorAll('details.hist')].find(e=>e.querySelector(`[data-id="${CSS.escape(x.id)}"]`));if(d2)d2.open=true}return}
 if(a==='mlen'){st.settings.medLen=+b.dataset.m;save();render();return}
 if(a==='msnd'){st.settings.medSnd=b.dataset.k;save();if(MD.prev){soundStop();if(b.dataset.k==='none')prevStop();else{soundStart(b.dataset.k);clearTimeout(MD.prev);MD.prev=setTimeout(prevStop,8000)}}render();return}
 if(a==='mbrth'){st.settings.medBr=b.dataset.k;save();render();return}
 if(a==='mbell'){st.settings.medBell=+b.dataset.v;save();render();return}
 if(a==='mprev'){const k=st.settings.medSnd||'medmix';if(MD.prev){prevStop();return}if(k==='none'||(k==='medmix'&&!mmOn().length)){toast('Silence: nothing to preview');return}if(MD.run)return;prevStart(k);return}
 if(a==='mgo'){if(MD.prev){clearTimeout(MD.prev);MD.prev=null;soundStop()}medBegin();return}
 if(a==='mpause'){if(MD.paused){MD.end=Date.now()+MD.paused;MD.start=MD.end-MD.len*6e4;MD.paused=0;soundStart(MD.ov?MD.ov.snd:st.settings.medSnd||'medmix')}else{MD.paused=MD.end-Date.now();soundStop()}render();return}
 if(a==='mstop'){medEnd(false);return}
 if(a==='treatuse'){const U=snap();if(!isTreat(today()))treats().push(today());playOnce('anim-treat',240);save();render();U('Enjoy! Today’s limit is up '+treatKcal()+' kcal');return}
 if(a==='treatundo'){const U=snap();st.treats=treats().filter(d=>d!==today());save();render();U('Treat saved for another day');return}
 if(a==='treatev'){st.settings.treatEvery=+b.dataset.n;save();render();return}
 if(a==='treatkc'){st.settings.treatKcal=+b.dataset.n;save();render();return}
 if(a==='outadd'){const t=TAKEOUT[+b.dataset.i];if(!t)return;const U=snap();addFood({id:nid(),d:foodDay||today(),n:t[0],k:t[1],p:t[2],...nutObj(FN[t[0]],1)});save();render();U(t[0].split(' (')[0]+' logged');return}
 if(a==='faststart'){const U=snap();fastStart(Date.now()-(+b.dataset.ago||0)*6e4);save();render();U('Fast started');return}
 if(a==='fastend'){const U=snap(),d=fastEnd();save();render();U('Fast ended at '+fmtDur(d)+(d>=fastGoal()*36e5?' 🎉 goal hit':''));return}
 if(a==='phdel'){phDel(b.dataset.id);return}
 if(a==='gprice'){gEdit=b.dataset.id;render();setTimeout(()=>{const i=$('#gpv');i&&i.focus()},50);return}
 if(a==='gpx'){gEdit=null;render();return}
 if(a==='gpan'){const g=st.grocery.find(x=>x.id===b.dataset.id);if(!g)return;const U=snap(),P=[...pantry()];if(!P.some(t=>dlTerm(t)===dlTerm(g.n)))P.push(g.n);st.settings.pantry=P;st.grocery=st.grocery.filter(x=>!(!x.done&&inPantry(x.n)));save();render();U(g.n+' added to your pantry');return}
 if(a==='pndel'){const U=snap(),P=[...pantry()],t=P.splice(+b.dataset.i,1)[0];st.settings.pantry=P;gPanOpen=true;save();render();U('Removed '+t);return}
 if(a==='pnstap'){const U=snap(),P=[...pantry()];['salt and pepper','olive oil','cooking spray','garlic powder','paprika','cumin','oregano','italian seasoning','chili powder','cinnamon','baking powder','soy sauce','vinegar','mustard','honey'].forEach(x=>{if(!P.some(t=>dlTerm(t)===dlTerm(x)))P.push(x)});st.settings.pantry=P;gPanOpen=true;st.grocery=st.grocery.filter(x=>!(!x.done&&inPantry(x.n)));save();render();U('Staples added to your pantry');return}
 if(a==='gtog'&&gSel){const id=b.dataset.id;gSel.has(id)?gSel.delete(id):gSel.add(id);render();return}
 if(a==='gtog'){const g=st.grocery.find(x=>x.id===b.dataset.id);if(g){g.done=!g.done;save();render()}return}
 if(a==='gdel'){const U=snap();st.grocery=st.grocery.filter(x=>x.id!==b.dataset.id);save();render();U('Item removed');return}
 if(a==='gselon'){gSel=gSel?null:new Set();render();return}
 if(a==='gseloff'){gSel=null;render();return}
 if(a==='gsall'){gSel=new Set(st.grocery.map(g=>g.id));render();return}
 if(a==='gsdo'){if(!gSel||!gSel.size)return;const U=snap(),d=b.dataset.do,S=gSel,n=S.size;
  if(d==='check'||d==='uncheck')st.grocery.forEach(g=>{if(S.has(g.id))g.done=d==='check'});
  if(d==='del')st.grocery=st.grocery.filter(g=>!S.has(g.id));
  if(d==='pantry'){const P=[...pantry()];st.grocery.filter(g=>S.has(g.id)).forEach(g=>{if(!P.some(t=>dlTerm(t)===dlTerm(g.n)))P.push(g.n)});st.settings.pantry=P;st.grocery=st.grocery.filter(g=>!S.has(g.id))}
  gSel=null;save();render();U(n+' item'+(n===1?'':'s')+' '+({check:'checked off',uncheck:'unchecked',del:'deleted',pantry:'moved to your pantry'})[d]);return}
 if(a==='gbought'){const D=st.grocery.filter(g=>g.done);if(!D.length)return;const U=snap(),P=[...pantry()];D.forEach(g=>{if(!P.some(t=>dlTerm(t)===dlTerm(g.n)))P.push(g.n)});st.settings.pantry=P;st.grocery=st.grocery.filter(g=>!g.done);save();render();U(D.length+' item'+(D.length===1?'':'s')+' moved to your pantry');return}
 if(a==='gclr'){const U=snap();st.grocery=st.grocery.filter(x=>!x.done);save();render();U('Checked items cleared');return}
 if(a==='gshare'){const txt='Grocery list\n'+SECS.map(sc=>{const I=st.grocery.filter(g=>!g.done&&(g.sec||'Other')===sc);return I.length?'\n'+sc.toUpperCase()+'\n'+I.map(g=>'☐ '+ingTxt(g,1)).join('\n'):''}).join('\n');
  try{if(navigator.share){await navigator.share({title:'Grocery list',text:txt});return}}catch(e){if(e&&e.name==='AbortError')return}copyText(txt,'Grocery list copied');return}
});
V0.addEventListener('input',ev=>{const t=ev.target;if(t.id==='recq'){recQ=t.value;const l=$('#reclist');if(l)l.innerHTML=recListHTML(recFiltered(),mealPick?'mset':'mopen')}});
V0.addEventListener('change',ev=>{const t=ev.target;if(t.id==='recall'){recAll=t.checked;$('#reclist').innerHTML=recListHTML(recFiltered(),'mset')}});
V0.addEventListener('submit',ev=>{const id=ev.target.id;
 if(id==='gf'){ev.preventDefault();const v=($('#gi').value||'').trim();if(!v)return;grocAdd([parseLine(v)],'manual');save();render();setTimeout(()=>$('#gi')?.focus(),0);return}
 if(id==='rf'){ev.preventDefault();const name=$('#rn').value.trim();if(!name)return;const old=recEdit&&recEdit.id?recEdit:null;
  const r={id:old?old.id:'my-'+nid(),custom:true,name,meal:$('#rm').value,mins:Math.max(1,Math.round(num($('#rt').value)||20)),serv:Math.max(1,Math.round(num($('#rsv').value)||1)),k:Math.round(num($('#rk').value)||0),p:Math.round(num($('#rp').value)||0),
   tags:$('#rv').checked?['vegetarian']:[],ing:$('#ri').value.split('\n').map(x=>x.trim()).filter(Boolean).map(parseLine),steps:$('#rs').value.split('\n').map(x=>x.trim()).filter(Boolean)};
  const U=snap();if(old)st.recipes=st.recipes.map(x=>x.id===old.id?r:x);else st.recipes.push(r);recEdit=null;mealRecipe=r.id;save();render();U(old?'Recipe saved':'Recipe added');return}
});

const FOODODD=/prepared from recipe|with added|ready-to|dehydrated|canned|frozen|fortified|imported|solids and liquid|reduced|low sodium|unthawed|heated|microwaved|includes|commercial/;
// a food matches by its English name or, in another language, by its translated name (accents ignored)
function foodScore(f,i,q,ws){const a=foodScore1(f[0].toLowerCase(),i,q,ws),alt=typeof foodAlt==='function'?foodAlt(f[0]):'';return alt?Math.min(a,foodScore1(alt,i,q,ws)):a}
function foodScore1(n,i,q,ws){if(/[\u3040-\u30ff\u3400-\u9fff]/.test(q))return ws.every(w=>n.includes(w))?(i<NFOOD0?0:1.5)+(n.startsWith(q)?0:.8)+n.length/60:99;const T=n.split(/[^a-z0-9]+/).filter(Boolean);
 if(!ws.every(w=>T.some(t=>t.startsWith(w)||(w.length>3&&t.startsWith(w.replace(/e?s$/,''))))))return ws.every(w=>n.includes(w))?6+n.length/100:99;
 return(i<NFOOD0?0:1.5)+(n.startsWith(q)?0:.8)+(FOODODD.test(n)?.6:0)+n.length/60}
function foodResults(q){q=String(q||'').trim().toLowerCase();if(typeof fold==='function')q=fold(q);if(!q)return '';const ws=q.split(/[\s,]+/).filter(Boolean);
 const qa=aliasQ(q),wa=qa?qa.split(/[\s,]+/).filter(Boolean):null,OR=new Set((offRes||[]).concat(usdaRes||[]));
 const L=FOODS.map((f,i)=>({f,i,sc:Math.min(foodScore(f,i,q,ws),qa?foodScore(f,i,qa,wa):99)})).filter(x=>x.sc<99&&!OR.has(x.i)&&!foodHidden(x.f[0])).sort((a,b)=>a.sc-b.sc).slice(0,12);
 const more=q.length>=3?usdaHTML()+offHTML()+offStoreHTML()+`<button class="wide" data-act="offsearch" style="margin-top:10px">🌐 Search packaged foods online${offRes&&offRes.length?' again':''}</button><p class="lab" style="margin:4px 0 0">Brand-name products from Open Food Facts, a free public food database. Only your search words, the store you pick and the app’s language are sent.</p>`:'';
 return L.length?L.map(({f,i})=>`<div style="border-top:1px solid var(--line);padding:8px 0"><div class="row" style="justify-content:space-between;flex-wrap:nowrap">${fpIsOut(f[0])?fpThumb(f[0]):''}<span style="flex:1">${esc(f[0])}<br><span class="lab">${esc(typeof fU==='function'?fU(f[1]):f[1])}${f[5]&&!/^[\d.]+\s*g$/.test(f[1])?' ('+Math.round(f[5])+' g)':''} · ${esc(f[2])} kcal · ${esc(f[3])} g protein</span></span>${fdSel===i?'':`<button data-act="fdsel" data-i="${i}">Add</button>`}</div>${fdSel===i?fdEditor(f,i):''}</div>`).join('')+more:(offRes&&offRes.length||usdaRes&&usdaRes.length?'':'<p class="lab" style="margin:8px 0 0">Not in the list. Search online, or add it below with your own numbers.</p>')+more}
V0.addEventListener('input',ev=>{if(ev.target.id==='fdq'){fdSel=null;offRes=null;if(typeof usdaRun==='function')usdaRun(ev.target.value);$('#fdres').innerHTML=foodResults(ev.target.value);if(!window.THRIVE_FOODS2)loadBigFoods().then(()=>{const q=$('#fdq');if(q&&q.value)$('#fdres').innerHTML=foodResults(q.value)})}});
V0.addEventListener('change',ev=>{if(ev.target.id==='mdiet'){st.settings.diet=ev.target.value;save();render();toast(ev.target.value?'Auto-fill will plan meals that fit your way of eating':'Auto-fill will plan any meals')}});
let fdSel=null,fdU=null,fdA=null;
function fdEditor(f,i){const{U,def}=unitsFor(f);if(!fdU||!U.some(x=>x.u===fdU)){fdU=def.u;fdA=def.a}const c=unitCalc(f,fdU,fdA);
 return`<div class="row" style="gap:6px;flex-wrap:nowrap;margin-top:6px"><input id="fda" inputmode="decimal" value="${esc(fmtA(fdA))}" aria-label="Amount" style="width:76px;text-align:center"><select id="fdu" aria-label="Unit" style="flex:1">${unitOpts(U,fdU)}</select></div><div class="row" style="gap:4px;margin-top:6px;flex-wrap:wrap">${[[.25,'¼'],[.5,'½'],[1,'1'],[1.5,'1½'],[2,'2'],[3,'3']].map(([v,l])=>`<button class="chip" aria-pressed="${+fdA===v}" data-act="fdqa" data-v="${v}" style="min-width:44px;min-height:36px;padding:0 10px">${l}</button>`).join('')}</div>
 <div class="row" style="justify-content:space-between;margin-top:6px"><b id="fdc">${c.k} kcal · ${c.p} g protein</b><span class="row" style="gap:4px"><button class="ghost" data-act="fdx">Cancel</button><button class="pri" data-act="fdadd" data-i="${i}">Add</button></span></div>`}
function fdCalcShow(){const f=FOODS[fdSel],e=$('#fdc');if(f&&e){const c=unitCalc(f,fdU,fdA);e.textContent=c.k+' kcal · '+c.p+' g protein'}}
V0.addEventListener('input',ev=>{const t=ev.target;if(t.id==='fda'){fdA=Math.max(0,num(t.value)||0);fdCalcShow()}});
V0.addEventListener('change',ev=>{const t=ev.target;if(t.id==='fdu'){const f=FOODS[fdSel],{U}=unitsFor(f),o=U.find(x=>x.u===fdU),nw=U.find(x=>x.u===t.value);
 if(o&&nw&&o.g&&nw.g)fdA=Math.round(fdA*o.g/nw.g*100)/100;else if(nw){const{def}=unitsFor(f);fdA=nw.u===def.u?def.a:1}fdU=t.value;const a=$('#fda');if(a)a.value=fmtA(fdA);fdCalcShow()}});
V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act=fdsel],[data-act=fdx],[data-act=fdadd],[data-act=fdqa]');if(!b)return;const a=b.dataset.act,q=($('#fdq')||{}).value||'';
 if(a==='fdqa'){fdA=+b.dataset.v;const x=$('#fda');if(x)x.value=fmtA(fdA);document.querySelectorAll('[data-act=fdqa]').forEach(y=>y.setAttribute('aria-pressed',+y.dataset.v===fdA));fdCalcShow();return}
 if(a==='fdsel'){fdSel=+b.dataset.i;fdU=null;fdA=null}else if(a==='fdx'){fdSel=null}
 else{const f=FOODS[+b.dataset.i];if(!f||!(fdA>0)){toast('Enter an amount');return}const c=unitCalc(f,fdU,fdA),U=snap();rememberFood(f);addFood({id:nid(),d:foodDay||today(),n:f[0],k:c.k,p:c.p,...c.nut,fk:f[0],u:c.u,a:fdA});save();fdSel=null;render();const i=$('#fdq');if(i){i.value=q}U(f[0]+' logged')}
 const r=$('#fdres');if(r)r.innerHTML=foodResults(q);if(a==='fdsel')setTimeout(()=>{const x=$('#fda');x&&x.focus();x&&x.select()},30)});
V0.addEventListener('submit',ev=>{const id=ev.target.id;if(id==='gratf'){ev.preventDefault();const t=[0,1,2].map(i=>($('#gr'+i).value||'').trim().slice(0,300));if(!t.some(Boolean)){toast('Write at least one thing');return}const U=snap(),G=grat(),e=G.find(g=>g.d===today());e?e.t=t:G.push({id:nid(),d:today(),t});save();render();U(e?'Entry updated':'Saved · '+gratStreak()+' day streak 🙏');return}
 if(id==='gpf'){ev.preventDefault();const g=st.grocery.find(x=>x.id===gEdit),v=parseFloat(String($('#gpv').value).replace(/[^\d.]/g,''));if(g&&v>0){const e=priceOf(g.n),base=ingCost(g,1);if(e&&base>0){const U=snap();st.settings.priceAdj={...(st.settings.priceAdj||{}),[e[0]]:Math.min(10,Math.max(.1,Math.round(v/base*100)/100))};gEdit=null;save();render();U('Price saved. '+e[0]+' now uses your price')}}else{gEdit=null;render()}return}
 if(id==='pnf'){ev.preventDefault();const v=($('#pni').value||'').split(',').map(x=>x.trim()).filter(Boolean);if(!v.length)return;const P=[...pantry()];v.forEach(x=>{if(!P.some(t=>dlTerm(t)===dlTerm(x)))P.push(x)});st.settings.pantry=P;gPanOpen=true;st.grocery=st.grocery.filter(x=>!(!x.done&&inPantry(x.n)));save();render();setTimeout(()=>{const i=$('#pni');i&&i.focus()},50)}});
V0.addEventListener('change',ev=>{const t=ev.target;if(t.id==='rcfile'&&t.files&&t.files[0]){rcRead(t.files[0]);t.value=''}if(t.dataset&&t.dataset.rc!=null&&rcpt){const l=rcpt.lines[+t.dataset.rc];if(l){l.m=t.value;render()}}});
V0.addEventListener('change',ev=>{const t=ev.target;if(t.id==='gbud'){const v=parseFloat(String(t.value).replace(/[^\d.]/g,''));st.settings.budget=v>0?v:null;save();render();toast(v>0?'Budget set: Fill empty meals will aim for '+money(v)+' a week':'Budget removed')}
 if(t.id==='trwalk'){st.settings.treatWalks=t.checked;save();render()}if(t.id==='trmed'){st.settings.treatMed=t.checked;save();render()}if(t.id==='tron'){st.settings.treatOff=!t.checked;save();render()}
 if(t.id==='fgoal'){st.settings.fastGoal=+t.value;save();render()}
 if(t.dataset&&t.dataset.rem){st.settings[t.dataset.rem]=t.value;save();render()}
 if(t.dataset&&t.dataset.phv&&t.files&&t.files[0]){phAdd(t.files[0],t.dataset.phv);t.value=''}
 if(t.id==='pha'){phA=t.value;render()}if(t.id==='phb'){phB=t.value;render()}});
V0.addEventListener('input',ev=>{const t=ev.target;if(t.dataset&&t.dataset.sn){const x=sessById(t.dataset.sn);if(x){x.note=t.value.slice(0,2000);clearTimeout(t._sv);t._sv=setTimeout(save,400)}}if(t.id==='mvol'){st.settings.medVol=+t.value;save();if(MD.nodes[0]&&MD.nodes[0].gain&&MD.ctx)MD.nodes[0].gain.setValueAtTime(+t.value,MD.ctx.currentTime)}if(t.id==='phr'){phPos=+t.value;const c=$('#phclip'),l=$('#phline');if(c)c.style.clipPath='inset(0 0 0 '+phPos+'%)';if(l)l.style.left=phPos+'%'}if(t.id==='outq'){outQ=t.value;const q=outQ.trim().toLowerCase();{const L=TAKEOUT.map((t,i)=>({t,i})).filter(({t})=>!q||t[0].toLowerCase().includes(q)),n=q?60:40;$('#outres').innerHTML=outList(L.slice(0,n))+(L.length>n?`<p class="lab" style="margin:6px 0 0">Showing ${n} of ${L.length}. Search for more, like a restaurant or a dish.</p>`:'')}}});
V0.addEventListener('toggle',ev=>{if(ev.target.id==='pandet')gPanOpen=ev.target.open;if(ev.target.id==='plset'){plOpen=ev.target.open;const l=ev.target.querySelector('summary>.lab');if(l)l.textContent=plOpen?'Close':'Edit'}},true);
V0.addEventListener('submit',ev=>{if(ev.target.id!=='dlf')return;ev.preventDefault();const v=($('#dli').value||'').split(',').map(x=>x.trim()).filter(Boolean),l=$('#dll').value||'less';if(!v.length)return;
 const F=fprefs();v.forEach(x=>{const e=F.find(y=>dlTerm(y.n)===dlTerm(x));e?e.l=l:F.push({n:x,l})});foodHits.v++;save();render();const n=allRecipes().filter(r=>v.some(x=>{const re=dlRe(x);return re&&re.test((r.name+' | '+r.ing.map(i=>i.n).join(' | ')))})).length;
 toast(n+' recipe'+(n===1?' has':'s have')+' '+(v.length>1?'these':'it')+({none:' and won’t be planned',less:' and will come up less',more:' and will come up more',normal:''})[l]);setTimeout(()=>{const i=$('#dli');i&&i.focus()},50)});
V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act=fplev]');if(!b)return;const F=fprefs(),f=F[+b.dataset.i];if(!f)return;f.l=b.dataset.l;foodHits.v++;save();render()});

V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act=dldel]');if(!b)return;const U=snap(),F=fprefs(),t=F.splice(+b.dataset.i,1)[0];foodHits.v++;save();render();U('Removed '+(t&&t.n))});
V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act=mcook]');if(!b)return;st.settings.cookEvery=+b.dataset.v;save();render()});
V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act=mfillto]');if(!b)return;st.settings.fillTo=b.dataset.v;save();render()});
V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act=mpref]');if(!b)return;const k=b.dataset.k;st.settings[k]=!st.settings[k];save();render()});
V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act=mfill]');if(!b)return;const F=[...fillSet()],k=b.dataset.s,i=F.indexOf(k);i>=0?F.splice(i,1):F.push(k);st.settings.fillMeals=F;save();render()});
V0.addEventListener('click',ev=>{const b=ev.target.closest('[data-act=parem]');if(!b)return;const U=snap(),k=b.dataset.a;st.settings.customAreas=(st.settings.customAreas||[]).filter(x=>x!==k);if(painFocus===k)painFocus=null;save();render();U(k+' removed from your areas')});

// grocery rows: tap anywhere on the row (not its small buttons) to check it off, or to select it in Select mode
V0.addEventListener('click',ev=>{const r=ev.target.closest('.gi[data-gid]');if(!r||ev.target.closest('button,input,form,a,select'))return;const id=r.dataset.gid;
 if(gSel){gSel.has(id)?gSel.delete(id):gSel.add(id);render();return}
 const g=st.grocery.find(x=>x.id===id);if(g){g.done=!g.done;save();render()}});

// well-mixed hash so Re-plan's seed really reshuffles picks (a plain rolling hash only nudged every score by the same amount)
function hmix(str){let x=7;for(const c of str)x=(Math.imul(x,31)+c.charCodeAt(0))>>>0;x^=x>>>16;x=Math.imul(x,0x7feb352d);x^=x>>>15;x=Math.imul(x,0x846ca68b);x^=x>>>16;return x>>>0}
