let slEdit=null;
/* Littlespring · Pictures and GIFs, program phases, reminders, body, timer, levels, units, calorie calculator, pain finder, swaps. Loaded in order by index.html; all files share one global scope. */
/* ---------- v3: pictures, prompts, program, reminders, body, timer ---------- */
const HAVE_GIF=new Set(["ankle-circles", "arm-circles", "bench-step-ups-steady-pace", "bird-dog", "bodyweight-hip-hinge", "bridge-pose", "brisk-walk", "cat-cow", "chair-squat", "chest-supported-rear-delt-fly", "chest-supported-row", "childs-pose", "clamshell", "cross-body-shoulder-stretch", "dead-bug", "doorway-chest-stretch", "dumbbell-bench-press", "dumbbell-calf-raise", "easy-seat-breathing", "glute-bridge", "goblet-box-squat", "half-forward-fold", "half-kneeling-hip-flexor-stretch", "hamstring-bridge-heels-on-bench", "happy-baby", "hip-circles", "hip-thrust-back-on-bench", "incline-dumbbell-press", "incline-y-raise", "knee-to-chest-stretch", "lat-pulldown", "leg-swings-wall-support", "legs-up-the-wall", "low-lunge", "lying-hamstring-stretch", "lying-triceps-extension", "march-in-place", "mountain-pose", "neck-side-stretch", "neutral-grip-dumbbell-press", "overhead-triceps-stretch", "pelvic-tilt", "plank-on-bench", "prone-y-raise", "puppy-pose", "push-up-hands-on-bench", "reclined-bound-angle", "reclined-figure-4", "savasana", "seated-dumbbell-curl", "seated-dumbbell-shoulder-press", "seated-figure-4-stretch", "seated-hammer-curl", "seated-hamstring-stretch", "seated-knee-extension-no-weight", "seated-lateral-raise", "seated-leg-extension-band-or-machine", "seated-marching", "seated-overhead-triceps-extension", "seated-thoracic-rotation", "shoulder-rolls", "side-lying-leg-raise", "side-plank-knees", "single-arm-row-hand-on-bench", "single-leg-glute-bridge", "sit-to-stand", "sphinx-pose", "split-squat-hand-on-bench", "standing-calf-stretch-wall", "standing-knee-hug", "standing-quad-stretch-wall", "standing-side-bend", "standing-torso-rotation", "stationary-bike", "step-up-onto-bench", "suitcase-hold", "supine-twist", "thread-the-needle", "tree-pose-wall-support", "upper-back-stretch", "wall-push-up", "wall-sit", "warrior-ii", "wrist-and-forearm-stretch"]);
const PIC={db:null,cache:{}},BUNDLED=Object.fromEntries(LIB.filter(e=>HAVE_GIF.has(String(e.name).toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,''))).map(e=>[e.name,'img/'+String(e.name).toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'')+'.webp']));
function picDB(){return PIC.db||(PIC.db=new Promise((res,rej)=>{const r=indexedDB.open(lsDb('wlog_pics'),1);r.onupgradeneeded=()=>r.result.createObjectStore('p');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}))}
async function picLoadAll(){try{const db=await picDB(),L=[];await new Promise(res=>{const rq=db.transaction('p').objectStore('p').openCursor();rq.onsuccess=()=>{const c=rq.result;if(c){L.push([c.key,c.value]);c.continue()}else res()};rq.onerror=()=>res()});for(const[k,v]of L){try{PIC.cache[k]=typeof ATREST!=='undefined'?await ATREST.openVal(v):v}catch(e){}}}catch(e){}}
async function picSet(n,v){PIC.cache[n]=v;try{const db=await picDB(),sv=typeof ATREST!=='undefined'?await ATREST.sealVal(v):v;db.transaction('p','readwrite').objectStore('p').put(sv,n)}catch(e){toast('Couldn’t save the picture')}}
async function picDel(n){delete PIC.cache[n];try{const db=await picDB();db.transaction('p','readwrite').objectStore('p').delete(n)}catch(e){}}
function resizeImg(file){return new Promise((res,rej)=>{const img=new Image(),u=URL.createObjectURL(file);img.onload=()=>{const sc=Math.min(1,640/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*sc);c.height=Math.round(img.height*sc);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(u);res(c.toDataURL('image/jpeg',.82))};img.onerror=()=>{URL.revokeObjectURL(u);rej()};img.src=u})}
function picHTML(n){return picHTML0(n)}
function picHTML0(n){const v=PIC.cache[n]||BUNDLED[n];if(!v)return'';
 if(/^data:video\//.test(v))return `<video class="expic" src="${esc(v)}" autoplay loop muted playsinline aria-label="${esc(n)} demonstration"></video>`;
 if(!(/^data:image\//.test(v)||/^img\//.test(v)))return'';return `<img class="expic" src="${esc(v)}" alt="${esc(n)} demonstration" loading="lazy">`}
function readMedia(f){return new Promise((res,rej)=>{if(f.size>12*1024*1024)return rej(new Error('big'));
 if(/^image\/gif$/.test(f.type)||/^video\//.test(f.type)){const r=new FileReader();r.onload=()=>res(r.result);r.onerror=()=>rej(r.error);r.readAsDataURL(f)}else resizeImg(f).then(res,rej)})}
const PROMPT_FIX={"Chest-supported row": "Short looping animated GIF (3 seconds) of an adult doing a chest-supported dumbbell row, side view. A weight bench is set to a 30 to 45 degree incline. The person stands behind the bench with feet on the floor and leans forward so their chest and stomach rest flat on the incline pad, chin just above the top edge of the pad. Both arms hang straight down toward the floor, one on each side of the bench, holding a dumbbell in each hand below the pad. Movement: the person pulls both elbows back and up toward the ceiling, keeping the elbows close to the body, until the dumbbells reach the sides of the lower ribs. The shoulder blades squeeze together, then the dumbbells lower slowly until the arms are straight again. The chest stays on the pad the whole time. The dumbbells pass beside the bench, never through it. Draw the far arm behind the bench and the near arm in front of it. Avoid: dumbbells overlapping or passing through the bench pad, pulling toward the head or face, the chest lifting off the pad. Camera fixed, whole body and bench in frame, seamless loop. Clean friendly flat vector style, plain white background, cobalt blue (#2f5bea) workout clothes, no text, no logos, square 1:1, small file size.", "Clamshell": "Short looping animated GIF (3 seconds) of an adult doing a clamshell exercise. Camera faces the front of the person's body (chest and stomach visible), at mat level. The person lies on their LEFT side on a mat, shoulders stacked and hips stacked. ARMS (important): the bottom (left) arm lies on the mat stretched past the head, and the head rests on the upper part of that arm. The top (right) hand rests on the top of the right hip the whole time. No hand or arm ever hangs below the body or below the mat. BODY CONSTRUCTION (important): the torso, pelvis and legs form one continuous, connected body. The shorts cover the whole pelvis as one shape with no gaps or separate blocks. Each leg attaches at the hip joint on the side of the pelvis, and the legs pivot from that hip joint, not from the middle of the thigh. LEGS: hips bent about 45 degrees so the thighs angle forward, knees bent about 90 degrees, both heels touching and stacked. MOVEMENT: keeping the heels glued together, the top (right) knee swings UP toward the ceiling, opening the legs like a clamshell to a BIG, obvious opening of about 50 degrees: at the top, the gap between the two knees is at least the width of the person's thigh. Pause for half a second at the top, then slowly close until the knees touch again. Only the top thigh moves, rotating at the hip. The heels stay touching, the bottom leg stays still on the mat, and the pelvis does not roll backward. Exaggerate the knee opening so it is easy to see on a small phone screen. Avoid: a small or subtle opening, feet separating, lying on the back, arms hanging below the body. Camera fixed and level, whole body in frame, smooth steady motion, seamless loop. Clean friendly flat vector style, plain white background, light grey-blue exercise mat, cobalt blue (#2f5bea) T-shirt and shorts, no text, no logos, square 1:1, small file size.", "Side-lying leg raise": "Short looping animated GIF (3 seconds) of an adult doing a side-lying leg raise. Camera faces the front of the person's body (chest and stomach visible), at mat level. The person lies on their LEFT side on a mat in one straight line from head to heels, shoulders stacked and hips stacked. ARMS (important): the bottom (left) arm lies on the mat stretched past the head, and the head rests on the upper part of that arm. The top (right) hand rests on the top of the right hip the whole time. No hand or arm ever hangs below the body or below the mat. BODY CONSTRUCTION (important): the torso, pelvis and legs form one continuous, connected body. The shorts cover the whole pelvis as one shape with no gaps or separate blocks. Each leg attaches at the hip joint on the side of the pelvis, and the legs pivot from that hip joint, not from the middle of the thigh. LEGS: both legs straight, the right leg resting directly on top of the left leg, feet together. MOVEMENT: the top (right) leg lifts straight up toward the ceiling to about 35 degrees, staying straight, rotating only at the hip joint, in line with the body (not forward toward the chest), toes pointing forward. Pause briefly, then lower slowly until it rests on the bottom leg again. The bottom leg stays completely straight and still on the mat. The torso, hips and arms do not move. Avoid: a hand or arm hanging below the body, the leg bending at the knee, the leg looking detached from the hip, the bottom leg moving, lying on the back. Camera fixed and level, whole body in frame, smooth steady motion, seamless loop. Clean friendly flat vector style, plain white background, light grey-blue exercise mat, cobalt blue (#2f5bea) T-shirt and shorts, no text, no logos, square 1:1, small file size.", "Side plank (knees)": "Short looping animated GIF (3 seconds) of an adult doing a kneeling side plank. Camera faces the front of the person's body (chest and stomach visible), at mat level. START POSITION: the person lies on their LEFT side on a mat, propped up on the left forearm. The left elbow is on the mat directly under the left shoulder, and the left forearm lies flat on the mat pointing toward the camera. The right hand rests on the top of the right hip the whole time. BODY CONSTRUCTION (important): the torso, pelvis and legs form one continuous, connected body. The shorts cover the whole pelvis as one shape with no gaps or separate blocks. Each leg attaches at the hip joint on the side of the pelvis, and the legs pivot from that hip joint, not from the middle of the thigh. LEGS: both knees bent about 90 degrees and stacked, knees resting on the mat. The shins and feet also rest flat on the mat behind the body, so the feet are never higher than the knees (the shins may be partly hidden behind the thighs). MOVEMENT: the hips start resting on the mat. Then the person pushes the hips UP toward the ceiling until shoulders, hips and knees form one straight diagonal line, with a clearly visible gap of at least a forearm's length between the hip and the mat. Hold for one second, then lower the hips slowly back to the mat. Make the hip lift large and obvious. Only the hips and torso move: the forearm, knees and feet stay planted. Avoid: a front plank or push-up position facing the floor, feet or shins raised in the air, a static image with no hip movement, the forearm pointing sideways. Camera fixed and level, whole body in frame, smooth steady motion, seamless loop. Clean friendly flat vector style, plain white background, light grey-blue exercise mat, cobalt blue (#2f5bea) T-shirt and shorts, no text, no logos, square 1:1, small file size."};
const artPrompt0=e=>`Short looping animated GIF (2 to 4 seconds) of an adult demonstrating the "${e.name}" exercise with correct form, showing one full repetition from the starting position and back. ${e.cue} Equipment: ${String(e.eq||'none').toLowerCase()}. Side view with the whole body in frame, camera fixed, neutral spine, smooth steady motion, seamless loop. Clean friendly flat vector style, plain white background, cobalt blue (#2f5bea) workout clothes, no text, no logos, square 1:1, small file size.`;
const artPrompt=e=>PROMPT_FIX[e.name]||artPrompt0(e);
async function copyText(t,msg){try{await navigator.clipboard.writeText(t);toast(msg||'Copied')}catch(e){await ask(t,'Done')}}
function doDownload(){try{const blob=new Blob([JSON.stringify(st,null,1)],{type:'application/json'}),u=URL.createObjectURL(blob),l=document.createElement('a');l.href=u;l.download='littlespring-backup-'+today()+'.json';document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);markBackup();toast('Backup downloaded')}catch(e){toast('Download blocked: use Copy backup on the Me tab')}}
const NOBUMP=['Cardio','Mobility'];
function prepEx(ex){return clone(ex).map(e=>({...e,id:nid(),sets:(st.settings.phase||1)>=2&&!NOBUMP.includes(e.cat)?Math.max(+e.sets||1,3):e.sets}))}
// built-in routine names are stored in English and shown in the app's language; a typed name that matches one maps back
function rtShow(n){return n&&ROUTINES.some(r=>r.name===n)?t(n):n}
function rtKey(v){const r=ROUTINES.find(r=>r.name===v||t(r.name)===v);return r?r.name:v}
function exList(L){return L.map(n=>t(n)).join(I18L==='zh'||I18L==='ja'?'、':', ')}
function routineEx(name){const r=ROUTINES.find(x=>x.name===name);if(r)return r.ex.map(n=>LBY[n]);const m=st.routines.find(x=>x.name===name);return m?m.ex:null}
function setPlanByName(n){const ex=routineEx(n);if(!ex)return false;st.plan.name=n;st.plan.ex=prepEx(ex);return true}
function rotate(){const R=st.settings.rot;if(!R||!R.length)return;const i=R.indexOf(st.plan.name);setPlanByName(R[(i+1)%R.length])}
const PHASES={1:{t:'Phase 1 · Build the habit',d:'1 workout a week, 2 sets each, light weights.'},2:{t:'Phase 2 · Build strength',d:'2 workouts a week with a rest day between, 3 sets each.'},3:{t:'Phase 3 · Add variety',d:'2 workouts a week, alternating Full Body A and B.'}};
function phaseInfo(){const S=sessions().slice().reverse(),ph=st.settings.phase||1;if(!S.length)return{ph,weeks:0,ready:false};
 const first=wkStart(S[0].date),weeks=Math.round((new Date(wkStart(today())+'T12:00')-new Date(first+'T12:00'))/(7*864e5))+1,active=new Set(S.map(s=>wkStart(s.date))).size;
 let ready=false;
 if(ph===1)ready=weeks>=3&&active>=3;
 if(ph===2){const since=st.settings.phaseAt||first;let on=0;new Set(S.filter(s=>s.date>=since).map(s=>wkStart(s.date))).forEach(w=>{if(weekCount(w)>=2)on++});ready=on>=4}
 if(st.settings.phaseSnooze&&Date.now()<st.settings.phaseSnooze)ready=false;
 return{ph,weeks,active,ready}}
function phaseCard(){const p=phaseInfo(),P=PHASES[p.ph]||PHASES[1],nx=PHASES[p.ph+1];
 return `<div class="card"><div class="lab">Your program</div><h3 style="margin:2px 0 4px">${P.t}</h3><p style="margin:0" class="mut">${P.d}${p.ph===1&&p.weeks?` Week ${Math.min(p.weeks,3)} of 3.`:''}${p.ph===2?' Move up after 4 weeks with 2 workouts.':''}</p>
 ${p.ready&&nx?`<div style="margin-top:12px;padding-top:12px;border-top:1px solid var(--line)"><b>Ready to move up?</b><p style="margin:4px 0 10px">${nx.t}: ${nx.d}</p><div class="row"><button class="pri" data-act="phup">Move up</button><button class="ghost" data-act="phno">Not yet</button></div></div>`:''}</div>`}
function gcal(title,details,byday,time,mins){const [h,m]=(time||'16:00').split(':').map(Number),idx={SU:0,MO:1,TU:2,WE:3,TH:4,FR:5,SA:6},now=new Date();let d=new Date();d.setHours(h,m,0,0);
 for(let i=0;i<8&&!(byday.some(k=>idx[k]===d.getDay())&&d>now);i++){d.setDate(d.getDate()+1);d.setHours(h,m,0,0)}
 const p=n=>String(n).padStart(2,'0'),f=x=>x.getFullYear()+p(x.getMonth()+1)+p(x.getDate())+'T'+p(x.getHours())+p(x.getMinutes())+'00',e=new Date(d.getTime()+mins*6e4);
 let tz='America/New_York';try{tz=Intl.DateTimeFormat().resolvedOptions().timeZone||tz}catch(_){}
 return 'https://calendar.google.com/calendar/render?action=TEMPLATE&text='+encodeURIComponent(title)+'&details='+encodeURIComponent(details)+'&dates='+f(d)+'/'+f(e)+'&ctz='+encodeURIComponent(tz)+'&recur='+encodeURIComponent('RRULE:FREQ=WEEKLY;BYDAY='+byday.join(','))}
function reminderCard(){const D=['MO','TU','WE','TH','FR','SA','SU'],L=['M','T','W','T','F','S','S'],N=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'],days=st.settings.days||[],app=location.href.split('#')[0];
 const wl=days.length?gcal('Workout','Time for your workout. Open Littlespring: '+app,D.filter(d=>days.includes(d)),st.settings.rtime,30):null;
 const bl=gcal('Back up Littlespring','Open Littlespring and tap Share backup on the Home or Me tab.',['SU'],'19:00',10);
 return `<div class="card"><h3>Reminders</h3><p class="mut" style="font-size:14px">Pick your workout days. The app marks them on Home, and Google Calendar sends the phone notifications.</p>
 <div class="row" style="gap:6px">${D.map((d,i)=>`<button class="chip" style="min-width:44px;justify-content:center;margin:0" data-act="rday" data-d="${d}" aria-pressed="${days.includes(d)}" aria-label="${N[i]}">${L[i]}</button>`).join('')}</div>
 <label class="f"><span>Time</span><input type="time" data-s="rtime" value="${esc(st.settings.rtime||'16:00')}"></label>
 ${wl?`<a class="btn pri-link" href="${esc(wl)}" target="_blank" rel="noopener">Add workout reminders to Google Calendar</a>`:'<p class="lab">Choose at least one day to set up reminders.</p>'}
 <a class="btn" href="${esc(bl)}" target="_blank" rel="noopener">Add weekly backup reminder (Sundays, 7 PM)</a></div>`}

let bodyMode='weight',foodDay=null;
function vBody(){if(!['weight','sleep','back','photos','mind','yoga','care'].includes(bodyMode))bodyMode='weight';$('#view').innerHTML=`<div class="wrap"><h1>${{weight:'Weight',sleep:'Sleep',back:'Pain',photos:'Photos',mind:'Mind',yoga:'Yoga',vitals:'Vitals',care:'Care',hub:'Health hub'}[bodyMode]}</h1><div id="bodyc"></div></div>`;
 ({weight:vWeight,food:vFood,sleep:vSleep,back:()=>{vPain();$('#bodyc').insertAdjacentHTML('afterbegin',backProgHTML())},photos:vPhotos,mind:vMindPage,yoga:vYoga,vitals:vVitals,care:vCare,hub:vHub}[bodyMode]||vWeight)()}
function vFood(){const d=foodDay||today(),F=st.food.filter(f=>f.d===d),k=F.reduce((a,f)=>a+(+f.k||0),0),p=F.reduce((a,f)=>a+(+f.p||0),0),kt=st.settings.kcalT,pt=st.settings.protT;
 const days=[...Array(7)].map((_,i)=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()-i);return iso(x)}),logged=days.filter(x=>st.food.some(f=>f.d===x));
 const avg=logged.length?Math.round(logged.reduce((a,x)=>a+st.food.filter(f=>f.d===x).reduce((b,f)=>b+(+f.k||0),0),0)/logged.length):null;
 const recent=[];for(const f of st.food.slice().reverse()){tidyEntry(f);if(!recent.some(r=>r.n===f.n))recent.push(f);if(recent.length>=12)break}vFood.recent=recent;
 const meter=(lab,v,t,unit)=>unit==='kcal'&&ncOn()?'':`<div style="margin-top:12px"><div class="row" style="justify-content:space-between"><span class="lab">${lab}</span><span><b>${Math.round(v)}</b>${t?' / '+esc(t):''} ${unit}</span></div>${t?(unit==='kcal'?limBar(v,[[kLo()&&!isTreat(d)?kLo()+exKcal(d):0,'lo','Faster-loss target'],[+t,'hi','Limit']]):limBar(v,[[+t,'goal','Goal']],0,1)):''}</div>`;
 $('#bodyc').innerHTML=`<div class="row" style="justify-content:space-between;margin:10px 0"><button data-act="fday" data-d="-1" aria-label="Previous day">‹</button><b>${d===today()?'Today':fmtD(d)}</b><button data-act="fday" data-d="1" aria-label="Next day" ${d>=today()?'disabled':''}>›</button></div>
 <div class="card">${meter('Calories (limit)',k,kt?+kt+dayBonus(d):kt,'kcal')}${kt?'<div class="lab" style="margin-top:4px">'+kcalNote(k,d)+(exKcal(d)?' · 🏃 +'+exKcal(d)+' from exercise':'')+(kLo()&&!isTreat(d)?' · faster-loss target '+kLo().toLocaleString():'')+'</div>':''}${meter('Protein',p,pt,'g')}${burnHTML(d)}${nutMetersHTML(d)}
 <div class="row lab" style="justify-content:space-between;margin-top:10px"><span>7-day average: <b>${avg??'—'}</b>${avg!=null?' kcal':''}</span><a href="#me">${kt?'Change targets':'Set your targets'}</a></div></div>
 <div class="card"><h3 style="margin-bottom:8px">Add food</h3>${mealChips('data-act')}<button class="pri wide" data-act="voicefood" style="margin:0 0 10px"><img class="mici" src="img/emo/mic.webp" alt="" aria-hidden="true"> Say what you ate</button>
 <div class="row" style="flex-wrap:nowrap"><input id="fdq" type="search" placeholder="Or search ${FOODS.length.toLocaleString()} foods" style="flex:1" aria-label="Search the food list" autocomplete="off"></div>
 <div id="fdres"></div>
 <button class="wide" data-act="rxacook" style="margin-top:10px">🍳 Add up something you cooked</button>
 ${recent.length?`<div class="lab" style="margin-top:12px">Tap to add again</div><div class="scrollx" style="margin-top:6px">${recent.map((r,i)=>`<button type="button" class="chip" data-act="refood" data-i="${i}">${esc(r.n)} · ${esc(r.k||0)}</button>`).join('')}</div>`:''}
 ${outHTML()}
 <details style="margin-top:10px"><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;justify-content:space-between"><b style="font-weight:600">Scan a barcode or enter your own</b><span class="mut">▾</span></summary>
 <form id="ff"><label class="f"><span>What did you eat?</span><input id="fn" required placeholder="e.g. Chicken and rice" autocomplete="off"></label>
 <div class="grid"><label class="f" style="margin:0"><span>Calories</span><input id="fk" inputmode="numeric"></label><label class="f" style="margin:0"><span>Protein (g)</span><input id="fp" inputmode="decimal"></label></div>
 <div class="grid" style="grid-template-columns:1fr 1fr 1fr;margin-top:8px"><label class="f" style="margin:0"><span>Net carbs</span><input id="fc" inputmode="decimal" placeholder="g"></label><label class="f" style="margin:0"><span>Sugar</span><input id="fs" inputmode="decimal" placeholder="g"></label><label class="f" style="margin:0"><span>Fat</span><input id="ff2" inputmode="decimal" placeholder="g"></label></div>
 <div class="row" style="margin-top:12px"><button class="pri" style="flex:1 0 auto">Add</button><button type="button" data-act="scan">📷 Scan barcode</button></div></form></details></div>
 ${finishDayHTML(d)}<div class="card"><h3 style="margin-bottom:8px">${d===today()?'Today’s food':'Food on '+fmtD(d)}</h3>${F.length?foodGroupsHTML(F)+`
 <details style="margin-top:10px"><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;justify-content:space-between"><span class="lab">Save foods you often eat together as a meal</span><span class="mut">▾</span></summary>
 <p class="lab" style="margin:0 0 6px">Tick the foods above, name the meal, then save.</p><div class="row" style="flex-wrap:nowrap"><input id="mname" placeholder="Meal name, e.g. Usual breakfast" style="flex:1"><button data-act="savemeal">Save meal</button></div></details>`:'<p class="lab" style="margin:0">Nothing logged yet. Add food above.</p>'}</div>
 ${mealsHTML()}${waterHTML()}${fastHTML()}
 <p class="mut" style="font-size:14px">Rough numbers are fine: logging most days matters more than precision.</p>`}
const T={mode:'count',run:false,paused:false,t0:0,acc:0,laps:[],dur:60,rem:60,end:0,iv:{w:30,r:30,n:5},ph:'w',rd:1,lastS:-1,loop:null};
const vib=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
function fmtT(ms,tenths){ms=Math.max(0,ms);const s=Math.floor(ms/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')+(tenths?'.'+Math.floor(ms%1000/100):'')}
function tState(){if(T.mode==='sw')return{disp:fmtT(T.acc+(T.run?Date.now()-T.t0:0),true),sub:T.laps.length?`Lap ${T.laps.length+1}`:''};
 const left=T.run?T.end-Date.now():T.rem*1000,disp=fmtT(Math.ceil(left/1000)*1000);
 return T.mode==='count'?{disp,sub:T.run?'':T.paused?'Paused':''}:{disp,sub:`${T.ph==='w'?'Work':'Rest'} · round ${T.rd} of ${T.iv.n}${T.paused?' · paused':''}`}}
function tStop(){clearInterval(T.loop);T.loop=null;T.paused=false;tPaint()}
function tLoop(){if(!T.run)return;
 if(T.mode!=='sw'){const left=T.end-Date.now(),sec=Math.ceil(left/1000);
  if(sec<=3&&sec>0&&sec!==T.lastS){T.lastS=sec;sfx('sfx-tick',.7,()=>beep(660,.1))}
  if(left<=0){T.lastS=-1;
   if(T.mode==='count'){T.run=false;T.rem=T.dur;sfx('sfx-timer',.8,()=>beep(880,.6));say('Time.');vib([300,100,300]);tStop()}
   else if(T.ph==='w'&&T.iv.r>0&&T.rd<T.iv.n){T.ph='r';T.end=Date.now()+T.iv.r*1000;sfx('sfx-rest',.8,()=>beep(520,.35));say('Rest.');vib(200)}
   else if(T.rd<T.iv.n){T.rd++;T.ph='w';T.end=Date.now()+T.iv.w*1000;sfx('sfx-go',.8,()=>beep(880,.35));say('Round '+T.rd+'. Work.');vib(200)}
   else{T.run=false;T.ph='w';T.rd=1;T.rem=T.iv.w;sfx('sfx-finish',.8,()=>beep(880,.6));say('All rounds done. Nice work.');vib([300,100,300]);tStop()}}}
 tPaint()}
function tPaint(){const d=$('#tdisp');if(!d)return;const s=tState();d.textContent=s.disp;$('#tsub').textContent=s.sub;$('#tgo').textContent=T.run?'Pause':T.paused?'Resume':'Start';$('#tcard').classList.toggle('rest',T.mode==='iv'&&T.ph==='r')}
function tReset(){T.run=false;T.paused=false;T.acc=0;T.laps=[];T.ph='w';T.rd=1;T.rem=T.mode==='iv'?T.iv.w:T.dur;T.lastS=-1;clearInterval(T.loop);T.loop=null}
function vTimer(){const pre=[30,45,60,90,120,180],pl=p=>p<60?p+' s':p%60?Math.floor(p/60)+':'+String(p%60).padStart(2,'0'):p/60+' min';
 $('#view').innerHTML=`<div class="wrap"><h1>Timer</h1><div class="seg" style="margin:10px 0">${[['count','Countdown'],['iv','Intervals'],['sw','Stopwatch']].map(([k,l])=>`<button data-act="tmode" data-m="${k}" aria-pressed="${T.mode===k}">${l}</button>`).join('')}</div>
 <div class="card tcard" id="tcard"><div id="tdisp" class="tdisp" role="timer" aria-live="off">00:00</div><div id="tsub" class="lab" style="text-align:center;min-height:22px"></div>
 <div class="row" style="justify-content:center;margin-top:14px"><button class="pri" id="tgo" data-act="tgo" style="min-width:140px;min-height:56px;font-size:18px">Start</button>${T.mode==='sw'?'<button data-act="tlap" style="min-height:56px">Lap</button>':''}<button data-act="treset" style="min-height:56px">Reset</button><button class="vbtn" data-act="voice" style="min-height:56px" aria-pressed="${!!st.settings.voice}" aria-label="Voice cues ${st.settings.voice?'on':'off'}">${st.settings.voice?'🔊':'🔇'}</button></div></div>
 ${T.mode==='count'?`<div class="card"><div class="lab">Quick set</div><div style="margin-top:8px">${pre.map(p=>`<button class="chip" data-act="tpre" data-s="${p}" aria-pressed="${T.dur===p}">${pl(p)}</button>`).join('')}</div>
  <div class="grid" style="margin-top:6px"><label class="f" style="margin:0"><span>Minutes</span><input data-t="cm" inputmode="numeric" value="${Math.floor(T.dur/60)}"></label><label class="f" style="margin:0"><span>Seconds</span><input data-t="cs" inputmode="numeric" value="${T.dur%60}"></label></div></div>`:''}
 ${T.mode==='iv'?`<div class="card"><div class="g3"><label class="f"><span>Work (sec)</span><input data-t="iw" inputmode="numeric" value="${T.iv.w}"></label><label class="f"><span>Rest (sec)</span><input data-t="ir" inputmode="numeric" value="${T.iv.r}"></label><label class="f"><span>Rounds</span><input data-t="in" inputmode="numeric" value="${T.iv.n}"></label></div><p class="lab" style="margin:0">Total ${fmtT((T.iv.w*T.iv.n+T.iv.r*Math.max(0,T.iv.n-1))*1000)}. Short beeps count down the last 3 seconds of each part.</p></div>`:''}
 ${T.mode==='sw'&&T.laps.length?`<div class="card"><table><tbody>${T.laps.map((l,i)=>`<tr><td>Lap ${T.laps.length-i}</td><td class="r">${fmtT(l,true)}</td></tr>`).join('')}</tbody></table></div>`:''}
 <p class="mut" style="font-size:14px">Keep the app open while a timer runs: phones pause apps like this in the background. The screen stays on while timing.</p></div>`;
 if(T.run)keepAwake(true);tPaint()}

V0.addEventListener('click',async ev=>{
 const b=ev.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='hmode'){histMode=b.dataset.m;render();return}
 if(a==='exprog'){histEx=b.dataset.n;render();scrollTo(0,0);return}
 if(a==='exclose'){histEx=null;render();return}
 if(a==='cday'){histDay=histDay===b.dataset.d?null:b.dataset.d;render();return}
 if(a==='cmon'){const [y,m]=histMonth.split('-').map(Number),d=new Date(y,m-1+(+b.dataset.d),1);histMonth=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0');histDay=null;render();return}
 if(a==='bmode'){bodyMode=b.dataset.m;render();return}
 if(a==='fday'){const d=new Date((foodDay||today())+'T12:00');d.setDate(d.getDate()+(+b.dataset.d));foodDay=iso(d)>=today()?null:iso(d);render();return}
 if(a==='refood'){const r=vFood.recent[+b.dataset.i];if(!r)return;const U=snap();addFood({id:nid(),d:foodDay||today(),n:r.n,k:r.k,p:r.p,ml:undefined,...pickNut(r),...(r.fk?{fk:r.fk,u:r.u,a:r.a}:{}),...(r.b?{b:r.b,bn:r.bn,q:r.q,rx:r.rx,al:r.al}:{}),nm:r.nm});save();render();U(r.n+' added');return}
 if(a==='delfood'){const U=snap();st.food=st.food.filter(f=>f.id!==b.dataset.id);save();render();U('Food deleted');return}
 if(a==='tmode'){if(T.run&&!await ask('Stop the running timer?','Stop'))return;T.mode=b.dataset.m;tReset();render();return}
 if(a==='tgo'){try{actx=actx||new(window.AudioContext||window.webkitAudioContext)();actx.resume&&actx.resume()}catch(e){}
  if(T.run){if(T.mode==='sw')T.acc+=Date.now()-T.t0;else T.rem=Math.max(0,(T.end-Date.now())/1000);T.run=false;T.paused=true;clearInterval(T.loop);T.loop=null;keepAwake(false)}
  else{if(T.mode==='sw')T.t0=Date.now();else{if(!T.paused){T.ph='w';T.rd=1;T.rem=T.mode==='iv'?T.iv.w:T.dur}T.end=Date.now()+T.rem*1000}
   T.run=true;T.paused=false;T.lastS=-1;clearInterval(T.loop);T.loop=setInterval(tLoop,100);keepAwake(true)}
  tPaint();return}
 if(a==='treset'){tReset();keepAwake(false);render();return}
 if(a==='tlap'){if(T.run||T.paused){T.laps.unshift(T.acc+(T.run?Date.now()-T.t0:0));render()}return}
 if(a==='tpre'){if(T.run)return;T.dur=+b.dataset.s;tReset();render();return}
 if(a==='hold'){const e=draft&&draft.ex[+b.dataset.i];if(e){const nx=e.sets.find(x=>!x.done)||e.sets[0];startRest(num(nx.r)||e.treps,'Hold')}return}
 if(a==='phup'){const p=st.settings.phase||1,U=snap();
  if(p===1){st.settings.phase=2;st.settings.target=Math.max(2,st.settings.target||1);st.settings.phaseAt=today();st.plan.ex=prepEx(st.plan.ex)}
  else if(p===2){st.settings.phase=3;st.settings.rot=['Full Body A','Full Body B'];if(!st.settings.rot.includes(st.plan.name))setPlanByName('Full Body A');else st.plan.ex=prepEx(st.plan.ex)}
  st.settings.phaseSnooze=0;save();render();U('Moved up to '+PHASES[st.settings.phase].t.split(' · ')[0]);return}
 if(a==='phno'){st.settings.phaseSnooze=Date.now()+7*864e5;save();render();return}
 if(a==='rday'){const D=st.settings.days||(st.settings.days=[]),d=b.dataset.d,i=D.indexOf(d);i>=0?D.splice(i,1):D.push(d);save();render();return}
 if(a==='prompt'){const e=LIB[+b.dataset.i];copyText(artPrompt(e),'GIF prompt copied');return}
 if(a==='allprompts'){const A=allExercises();copyText(A.map(e=>e.name+'\n'+artPrompt(e)).join('\n\n'),'All '+A.length+' prompts copied');return}
 if(a==='picdel'){if(!await ask('Remove this picture?','Remove'))return;await picDel(LIB[+b.dataset.i].name);renderLibList();return}
});
V0.addEventListener('change',async ev=>{const t=ev.target;
 if(t.dataset.pic&&t.files&&t.files[0]){try{const v=await readMedia(t.files[0]);await picSet(t.dataset.pic,v);toast('GIF added');tab==='library'?renderLibList():render()}catch(e){toast(e&&e.message==='big'?'That file is over 12 MB. Try a shorter or smaller GIF.':'Couldn’t read that file')}t.value='';return}
 if(t.id==='kt'||t.id==='pt'||t.id==='kl'){st.settings[{kt:'kcalT',pt:'protT',kl:'kcalLo'}[t.id]]=num(t.value);save();render();return}
 if(t.dataset.s==='rtime'){st.settings.rtime=t.value||'16:00';save();render();return}
 if(t.dataset.s==='phase'){st.settings.phase=+t.value;st.settings.target=st.settings.phase>=2?Math.max(2,st.settings.target||1):st.settings.target;if(st.settings.phase<3)st.settings.rot=null;else st.settings.rot=st.settings.rot||['Full Body A','Full Body B'];save();render();return}
 if(t.dataset.s==='rot'){st.settings.rot=t.value==='ab'?['Full Body A','Full Body B']:null;if(st.settings.rot&&!st.settings.rot.includes(st.plan.name))setPlanByName('Full Body A');save();render();return}
 if(t.dataset.t){const v=Math.max(0,Math.round(num(t.value)||0)),k=t.dataset.t;
  if(k==='cm'||k==='cs'){const m=k==='cm'?v:Math.floor(T.dur/60),s2=k==='cs'?Math.min(59,v):T.dur%60;T.dur=Math.max(1,m*60+s2)}
  else if(k==='iw')T.iv.w=Math.max(1,v);else if(k==='ir')T.iv.r=v;else if(k==='in')T.iv.n=Math.max(1,v);
  if(!T.run){tReset();render()}return}
});
V0.addEventListener('submit',ev=>{if(ev.target.id!=='ff')return;ev.preventDefault();
 const n=$('#fn').value.trim();if(!n)return;const U=snap();addFood({id:nid(),d:foodDay||today(),n,k:Math.round(num($('#fk').value)||0),p:Math.round((num($('#fp').value)||0)*10)/10,...(()=>{const o={};[['c','#fc'],['sg','#fs'],['ft','#ff2']].forEach(([k,id])=>{const v=($(id)||{}).value;if(v!=null&&String(v).trim()!=='')o[k]=Math.max(0,Math.round(num(v)*10)/10)});return o})()});save();render();U(n+' added');setTimeout(()=>$('#fn')?.focus(),0)});

/* ---------- v4 ---------- */
let undoTm=null;
function snap(withDraft){const prev=clone(st),pd=withDraft?(draft?clone(draft):null):undefined;return msg=>{const u=$('#undo');$('#undoT').textContent=msg;u.hidden=false;clearTimeout(undoTm);undoTm=setTimeout(()=>{u.hidden=true},6000);
 $('#undoB').onclick=()=>{st=normalize(prev);if(pd!==undefined){draft=pd;lsSet(LSD,draft);justDone=null}save();u.hidden=true;clearTimeout(undoTm);render();toast('Undone')}}}
const later=f=>setTimeout(f,120);
function toastUndo(msg,fn){const u=$('#undo');$('#undoT').textContent=msg;u.hidden=false;clearTimeout(undoTm);undoTm=setTimeout(()=>{u.hidden=true},6000);$('#undoB').onclick=()=>{u.hidden=true;clearTimeout(undoTm);fn();toast('Undone')}}
const DBW={lb:[5,7.5,10,12.5,15,17.5,20,22.5,25,27.5,30,35,40,45,50,52.5],kg:[2,3,4,5,6,7,8,9,10,12.5,15,17.5,20,22.5,24]};
function dbList(){const raw=st.settings.dbw;let L=raw?String(raw).split(/[^0-9.]+/).map(Number).filter(x=>x>0):[];if(!L.length)L=DBW[st.settings.unit]||DBW.lb;return [...new Set(L)].sort((a,b)=>a-b)}
const wu=()=>st.settings.unit==='kg'?'cm':'in';
const wsts=()=>st.waist.slice().sort((a,b)=>a.d<b.d?-1:1);
function waistHTML(){const L=wsts();if(!L.length)return '';const f=L[0],l=L[L.length-1];
 return `<div class="card"><div class="ex-top"><h3>Waist</h3><span class="mut">${esc(l.v)} ${wu()}${L.length>1?` · ${(l.v-f.v>0?'+':'')+(l.v-f.v).toFixed(1)} since ${fmtD(f.d)}`:''}</span></div>
 <div class="fig" style="min-height:200px"><svg id="wachart" role="img" aria-label="Waist over time"></svg></div>
 <table><tbody>${L.slice().reverse().slice(0,10).map(e=>`<tr><td>${fmtD(e.d)}</td><td class="r">${esc(e.v)} ${wu()}</td><td class="r"><button class="ghost del" data-act="delwa" data-d="${esc(e.d)}" aria-label="Delete waist entry">✕</button></td></tr>`).join('')}</tbody></table></div>`}
function vSleep(){const L=st.sleep.slice().sort((a,b)=>a.d<b.d?-1:1),last=L[L.length-1],wk=iso(new Date(Date.now()-7*864e5)),l7=L.filter(x=>x.d>wk),avg=l7.length?l7.reduce((a,x)=>a+x.h,0)/l7.length:null;
 $('#bodyc').innerHTML=`${natSleepHTML()}<form id="sf" class="card">${animImg('anim-sleep','sprig','float:right;width:72px;margin:-8px 0 0 8px')}<h3>Log last night</h3><div class="grid" style="margin-top:8px"><label class="f" style="margin:0"><span>Went to bed</span><input id="sb" type="time" value="${esc(last?last.bed:'23:00')}"></label><label class="f" style="margin:0"><span>Woke up</span><input id="sw" type="time" value="${esc(last?last.wake:'07:00')}"></label></div>
 <label class="f"><span>Morning of</span><input id="sd" type="date" value="${today()}"></label>
 <div class="lab">How rested do you feel? (1 exhausted, 5 great)</div><div class="row" style="margin:6px 0 4px;gap:6px">${[1,2,3,4,5].map(q=>`<label class="chip qk"><input type="radio" name="sq" value="${q}" ${q===3?'checked':''}>${q}</label>`).join('')}</div>
 <button class="pri wide" style="margin-top:8px">Save sleep</button></form>
 <div class="grid"><div class="card"><div class="lab">Most recent night</div><div class="big" style="font-size:38px">${last?last.h.toFixed(1):'—'}<span style="font-size:18px"> h</span></div></div><div class="card"><div class="lab">7-day average</div><div class="big" style="font-size:38px">${avg==null?'—':avg.toFixed(1)}<span style="font-size:18px"> h</span></div></div></div>
 <div class="card"><div class="lab">Hours slept</div><div class="fig" style="min-height:200px"><svg id="schart" role="img" aria-label="Sleep hours over time"></svg></div></div>
 ${slLogHTML(L)}`;
 const hs=L.map(x=>x.h);regChart(()=>lineChart($('#schart'),L.map(x=>({d:x.d,y:x.h})),{lo:Math.min(4,...hs),hi:Math.max(10,...hs),ticks:[5,7,9],color:'#8b5cf6',empty:'Log two nights to see a trend'}))}
function feelTable(){const m={};sessions().forEach(s=>s.ex.forEach(e=>{if(!e.feel)return;const r=m[e.name]=m[e.name]||{ok:0,meh:0,bad:0,ar:{}};r[e.feel]=(r[e.feel]||0)+1;(e.feelAreas||[]).forEach(a=>r.ar[a]=(r.ar[a]||0)+1)}));
 const rows=Object.entries(m).map(([n,r])=>({n,...r,t:r.ok+r.meh+r.bad})).sort((a,b)=>b.bad/b.t-a.bad/a.t||b.t-a.t);
 return `<div class="card"><h3>Pain during each exercise</h3><p class="lab">From the 👍 😐 👎 check during workouts</p>${rows.length?`<table><tbody>${rows.map(r=>`<tr><td>${esc(r.n)}${r.bad>=2&&r.bad/r.t>=.5?' <span class="flag">Try swapping</span>':''}${Object.keys(r.ar).length?`<br><span class="lab">${esc(Object.entries(r.ar).sort((x,y)=>y[1]-x[1]).map(([a])=>a).join(', '))}</span>`:''}</td><td class="r">👍 ${r.ok}</td><td class="r">😐 ${r.meh}</td><td class="r">👎 ${r.bad}</td></tr>`).join('')}</tbody></table>`:'<p class="mut">Tap 👍 😐 or 👎 after each exercise to fill this in.</p>'}</div>`}
function sleepBack(){const by={};st.sleep.forEach(x=>by[x.d]=x.h);const S=sessions().slice().reverse().filter(s=>sessPain(s)!=null);if(S.length<4)return '';
 const av=a=>a.reduce((x,y)=>x+y,0)/a.length,dd=(a,b)=>Math.round((new Date(b+'T12:00')-new Date(a+'T12:00'))/864e5),walk3=d=>st.walks.filter(w=>w.d<=d&&dd(w.d,d)<=3).reduce((x,w)=>x+w.m,0);
 const tests=[['Sleep the night before','under 7 h','7 h or more',s=>by[s.date]==null?null:by[s.date]>=7],['Walking in the 3 days before','under 30 min','30 min or more',s=>walk3(s.date)>=30],
  ['Rest since the last workout','1 to 2 days','3 days or more',(s,i)=>i?dd(S[i-1].date,s.date)>=3:null]];
 const rows=[];tests.forEach(([t,l0,l1,f])=>{const A=[],B=[];S.forEach((s,i)=>{const v=f(s,i);if(v==null)return;(v?B:A).push(sessPain(s))});if(A.length>=2&&B.length>=2)rows.push({t,l0,l1,a:av(A),b:av(B),na:A.length,nb:B.length})});
 const h=Math.floor(S.length/2),early=av(S.slice(0,h).map(sessPain)),late=av(S.slice(h).map(sessPain));
 const big=rows.filter(r=>Math.abs(r.a-r.b)>=1).sort((x,y)=>Math.abs(y.a-y.b)-Math.abs(x.a-x.b))[0];
 const take=big?`Biggest link so far: pain averages ${(big.a<big.b?big.a:big.b).toFixed(1)} with ${big.a<big.b?big.l0:big.l1} vs ${(big.a<big.b?big.b:big.a).toFixed(1)} with ${big.a<big.b?big.l1:big.l0} (${big.t.toLowerCase()}).`:'No strong links yet. Keep logging and this gets sharper.';
 return `<div class="card"><h3>What lines up with your pain</h3><p class="lab" style="margin:2px 0 8px">Your worst area each workout, 0 to 10. Trend: ${early.toFixed(1)} in your earlier workouts → ${late.toFixed(1)} recently${late<early-.4?' 📉 improving':late>early+.4?' 📈 rising':''}.</p>
 ${rows.length?`<table><tbody>${rows.map(r=>`<tr><td colspan="3" style="padding-top:8px"><b>${esc(r.t)}</b></td></tr><tr><td>${esc(r.l0)}</td><td class="r">${r.a.toFixed(1)}</td><td class="r mut">${r.na}×</td></tr><tr><td>${esc(r.l1)}</td><td class="r">${r.b.toFixed(1)}</td><td class="r mut">${r.nb}×</td></tr>`).join('')}</tbody></table>`:''}
 <p style="margin:8px 0 0">${esc(take)}</p></div>`}
function wtRate(days){const W=wts(),c=iso(new Date(Date.now()-days*864e5)),L=W.filter(e=>e.d>=c);if(L.length<4)return null;const t0=new Date(L[0].d+'T12:00');const X=L.map(e=>(new Date(e.d+'T12:00')-t0)/864e5),Y=L.map(e=>+e.w);if(X[X.length-1]<12)return null;
 const mx=X.reduce((a,b)=>a+b,0)/X.length,my=Y.reduce((a,b)=>a+b,0)/Y.length;let nu=0,de=0;X.forEach((x,i)=>{nu+=(x-mx)*(Y[i]-my);de+=(x-mx)**2});return de?{wk:nu/de*7,last:Y[Y.length-1]}:null}
function autopilot(){const S=st.settings,kt=+S.kcalT||0;if(!kt||(S.apSnooze||0)>Date.now())return null;const R=wtRate(28);if(!R)return null;const p=prof(),g=+p.goal||0,kg=S.unit==='kg',u=S.unit,floor=p.sex==='f'?1200:1500;
 const F=st.food.filter(f=>f.d>=iso(new Date(Date.now()-14*864e5))),fd=new Set(F.map(f=>f.d)).size,avg=fd>=5?F.reduce((a,f)=>a+(+f.k||0),0)/fd:null;
 const loss=-R.wk,pct=loss/R.last*100,slow=kg?.1:.2,fmt=v=>Math.abs(v).toFixed(1)+' '+u+'/week';
 if(g<0){if(pct>1.1)return{d:150,msg:`You’re losing about ${fmt(loss)}, faster than 1% of your weight per week. Eating a bit more protects muscle and energy.`};
  if(loss<slow){if(avg!=null&&avg>kt+100)return{d:0,msg:`Your weight has held steady, but logged days average ${Math.round(avg).toLocaleString()} kcal, above your ${kt.toLocaleString()} limit. Staying under the limit should get things moving before you cut further.`};
   if(kt-100<floor)return{d:0,msg:`Your weight has held steady for a few weeks and your limit is already near the safe minimum. Add walking (say 20 more minutes a day) instead of eating less.`};
   return{d:-100,msg:`Your weight has held about steady over the last few weeks (${loss>0?'−':'+'}${fmt(loss)}). Lowering your calories by 100 should restart progress.`}}}
 else if(g===0&&Math.abs(R.wk)>(kg?.25:.5))return{d:R.wk>0?-100:100,msg:`You’re ${R.wk>0?'gaining':'losing'} about ${fmt(R.wk)} while aiming to maintain. Adjusting by 100 kcal should even it out.`};
 return null}
function autopilotHTML(){const A=autopilot();if(!A)return '';const kt=+st.settings.kcalT,lo=kLo();
 return `<div class="card" style="border-left:4px solid var(--acc)"><div class="lab">Calorie check</div><p style="margin:4px 0 8px">${esc(A.msg)}</p>${A.d?`<p class="lab" style="margin:0 0 8px">New limit ${(kt+A.d).toLocaleString()} kcal${lo?' · faster-loss '+(lo+A.d).toLocaleString():''}</p>`:''}<div class="row" style="gap:6px">${A.d?`<button class="pri" data-act="apapply" data-d="${A.d}">${A.d>0?'Raise':'Lower'} by ${Math.abs(A.d)}</button>`:''}<button class="ghost" data-act="apsnooze">${A.d?'Not now':'Got it'}</button></div></div>`}
function weekSummary(){const cur=wkStart(today());if(st.settings.sumSeen===cur)return '';const d0=new Date(cur+'T12:00');d0.setDate(d0.getDate()-7);const ws=iso(d0),d1=new Date(d0);d1.setDate(d1.getDate()+6);const we=iso(d1),inW=x=>x>=ws&&x<=we;
 const S=sessions().filter(s=>inW(s.date)),walk=st.walks.filter(w=>inW(w.d)).reduce((a,b)=>a+b.m,0),W=wts(),wIn=W.filter(e=>inW(e.d)),bef=W.filter(e=>e.d<ws);
 const wl=wIn.length?wIn[wIn.length-1].w:null,wb=bef.length?bef[bef.length-1].w:(wIn.length>1?wIn[0].w:null);
 const F=st.food.filter(f=>inW(f.d)),fd=new Set(F.map(f=>f.d)).size,kcal=fd?Math.round(F.reduce((a,f)=>a+(+f.k||0),0)/fd):null;
 const SL=st.sleep.filter(x=>inW(x.d)),sh=SL.length?SL.reduce((a,x)=>a+x.h,0)/SL.length:null;
 const B=S.filter(s=>sessPain(s)!=null),bk=B.length?B.reduce((a,s)=>a+sessPain(s),0)/B.length:null;
 if(!S.length&&!walk&&!wIn.length&&!fd&&!SL.length)return '';
 const t=st.settings.target||1,items=[['Workouts',`${S.length} of ${t}`],['Walking',walk+' min'],wl!=null&&wb!=null?['Weight',(wl-wb>0?'+':'')+(wl-wb).toFixed(1)+' '+st.settings.unit]:null,kcal!=null?['Avg calories',kcal+' kcal']:null,sh!=null?['Avg sleep',sh.toFixed(1)+' h']:null,(()=>{const D=[...Array(7)].map((_,i)=>{const x=new Date(ws+'T12:00');x.setDate(x.getDate()+i);return waterOn(iso(x))}).filter(n=>n>0);return D.length?['Avg water',(D.reduce((x,y)=>x+y,0)/D.length).toFixed(1)+' glasses']:null})(),bk!=null?['Avg pain',bk.toFixed(1)+' / 10']:null].filter(Boolean);
 return `<div class="card"><img src="img/art/sprig-flex.webp" alt="" class="sprig bob" style="float:right;width:60px;margin:0 30px 0 6px"><div class="ex-top"><div><div class="lab">Last week · ${fmtD(ws)} to ${fmtD(we)}</div><h3>${S.length>=t?'You hit your target.':'Weekly check-in'}</h3></div><button class="ghost" data-act="sumx" aria-label="Dismiss summary">✕</button></div><div class="sumg">${items.map(([l,v])=>`<div><span class="lab">${l}</span><b>${esc(v)}</b></div>`).join('')}</div><p style="margin:10px 0 0"><b>Next week:</b> ${esc(nextTip(S.length,t,sh,kcal,bk))}</p></div>`}
function nextTip(n,t,sh,kcal,bk){const kt=+st.settings.kcalT||0;if(n<t)return (st.settings.days||[]).length?'Treat your workout days like appointments. Even 15 minutes counts.':'Pick fixed workout days in Me so the app can remind you.';
 if(kcal!=null&&kt&&kcal>kt)return 'Calories ran over your limit. Use ✨ Fill empty meals so the plan does the math for you.';if(sh!=null&&sh<7)return `Sleep averaged ${sh.toFixed(1)} h. Aim for lights-out 30 minutes earlier.`;
 if(bk!=null&&bk>=5)return 'Pain was high. Check Body → Pain for what lines up with it, and swap any exercise flagged there.';return 'Keep the same plan. It’s working.'}

/* barcode scanning */
let scanStream=null,scanTm=null,scanItem=null;
function loadZX(){return window.ZXing?Promise.resolve(window.ZXing):new Promise((res,rej)=>{const sc=document.createElement('script');sc.src='vendor/zxing.min.js';sc.onload=()=>res(window.ZXing);sc.onerror=rej;document.head.appendChild(sc)})}
/* A detector that works everywhere: the built-in one when the browser has it, otherwise the bundled ZXing decoder (PC browsers, the Android app). */
async function makeDetector(){
 if('BarcodeDetector' in window){try{const F=await BarcodeDetector.getSupportedFormats();if(F.includes('ean_13')){const d=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e'].filter(f=>F.includes(f))});return v=>d.detect(v).then(r=>r.length?r[0].rawValue:null)}}catch(e){}}
 const Z=await loadZX(),H=new Map();H.set(Z.DecodeHintType.POSSIBLE_FORMATS,[Z.BarcodeFormat.EAN_13,Z.BarcodeFormat.EAN_8,Z.BarcodeFormat.UPC_A,Z.BarcodeFormat.UPC_E]);H.set(Z.DecodeHintType.TRY_HARDER,true);
 const R=new Z.MultiFormatReader();R.setHints(H);const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
 return async v=>{const w=v.videoWidth,h=v.videoHeight;if(!w)return null;const sc=Math.min(1,960/w);cv.width=Math.round(w*sc);cv.height=Math.round(h*sc);cx.drawImage(v,0,0,cv.width,cv.height);
  try{const bm=new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(cv)));return R.decode(bm).getText()}catch(e){return null}}}
async function openScan(){$('#scan').hidden=false;$('#scanR').innerHTML='';$('#scanC').value='';const Vd=$('#scanV');
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){Vd.hidden=true;$('#scanS').textContent='This browser can’t use the camera. Type the number under the barcode instead.';return}
 $('#scanS').textContent='Starting the camera…';
 try{const det=await makeDetector();scanStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment',width:{ideal:1280},height:{ideal:720}},audio:false});
  Vd.srcObject=scanStream;Vd.hidden=false;await Vd.play();$('#scanS').textContent='Point the camera at the barcode. Hold it steady, about a hand’s width away.';
  const loop=async()=>{if(!scanStream)return;try{const code=await det(Vd);if(code){stopScan();vib(80);try{sfx('sfx-tick',.5)}catch(e){}lookup(code);return}}catch(e){}scanTm=setTimeout(loop,200)};loop()}
 catch(e){stopScan();$('#scanS').textContent=(e&&e.name==='NotAllowedError')?'Camera access is off. Allow the camera for Littlespring (in Android settings or the browser’s address bar), or type the barcode number.':(e&&e.name==='NotFoundError')?'No camera found. Type the number under the barcode instead.':'Couldn’t open the camera. Type the barcode number instead.'}}
function stopScan(){clearTimeout(scanTm);if(scanStream){scanStream.getTracks().forEach(t=>t.stop());scanStream=null}const Vd=$('#scanV');Vd.srcObject=null;Vd.hidden=true}
function closeScan(){stopScan();$('#scan').hidden=true}
async function lookup(code){code=String(code||'').replace(/\D/g,'');if(!code)return;$('#scanS').textContent='Looking up '+code+'…';$('#scanR').innerHTML='';
 try{const r=await fetch('https://world.openfoodfacts.org/api/v2/product/'+code+'.json?fields=product_name,brands,nutriments,serving_size,serving_quantity');const j=await r.json();
  if(!j||j.status!==1||!j.product){if(await scanUsda(code))return;$('#scanS').textContent='That barcode isn’t in the food database. Add it by hand instead.';return}
  const p=j.product,n=p.nutriments||{},sq=+p.serving_quantity||null;
  const k100=n['energy-kcal_100g']!=null?+n['energy-kcal_100g']:n['energy_100g']!=null?n['energy_100g']/4.184:null,p100=n['proteins_100g']!=null?+n['proteins_100g']:null;
  const nut100=['carbohydrates_100g','sugars_100g','fat_100g','fiber_100g','sodium_100g'].map(x=>n[x]!=null&&isFinite(+n[x])?+n[x]:null);if(nut100[0]!=null&&nut100[3]!=null)nut100[0]=Math.max(0,nut100[0]-nut100[3]);if(nut100[4]!=null)nut100[4]*=1000;
  const ks=n['energy-kcal_serving']!=null?+n['energy-kcal_serving']:(sq&&k100!=null?k100*sq/100:null),ps=n['proteins_serving']!=null?+n['proteins_serving']:(sq&&p100!=null?p100*sq/100:null);
  const name=[p.product_name,p.brands&&String(p.brands).split(',')[0]].filter(Boolean).join(' · ')||'Scanned food';
  scanItem=ks!=null?{name,per:'serving',k:ks,p:ps,ss:p.serving_size||'',nm:sq?sq/100:null}:{name,per:'100g',k:k100,p:p100,ss:'',nm:1};scanItem.n100=nut100.concat([caffRule(name,100)]);
  if(scanItem.k==null){$('#scanS').textContent='Found '+name+', but it has no calorie info. Add it by hand.';return}
  $('#scanS').textContent='';renderScan()}catch(e){if(await scanUsda(code))return;$('#scanS').textContent='Couldn’t reach the food database. Check your connection and try again.'}}
// 14.6: a barcode Open Food Facts doesn’t have (or can’t be reached for) may be in the USDA list of US grocery products
async function scanUsda(code){try{const u=typeof usdaBarcode==='function'?await usdaBarcode(code):null;if(!u)return false;scanItem=u;$('#scanS').textContent='';renderScan();return true}catch(e){return false}}
function renderScan(){const s=scanItem;$('#scanR').innerHTML=`<div class="card" style="box-shadow:none;background:var(--page)"><b>${esc(s.name)}</b>
 <p class="lab" style="margin:4px 0 8px">Per ${s.per==='serving'?'serving'+(s.ss?' ('+esc(s.ss)+')':''):'100 g'}: ${Math.round(s.k)} kcal · ${s.p!=null?Math.round(s.p*10)/10+' g protein':'protein unknown'}</p>
 <label class="f"><span>How much? (${s.per==='serving'?'servings':'× 100 g'})</span><input id="scanQ" inputmode="decimal" value="1"></label><button class="pri wide" id="scanAdd">Add to food log</button></div>`;
 $('#scanAdd').onclick=()=>{const q=num($('#scanQ').value)||1;addFood({id:nid(),d:foodDay||today(),n:s.name,k:Math.round(s.k*q),p:Math.round((s.p||0)*q*10)/10,...(s.nm?nutObj(s.n100,s.nm*q):{})});save();closeScan();toast('Added '+s.name);render()}}
$('#scanX').onclick=closeScan;$('#scanF').onsubmit=e=>{e.preventDefault();stopScan();lookup($('#scanC').value)};

V0.addEventListener('click',async ev=>{
 const b=ev.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='wmode'){draft.mode=b.dataset.m;st.settings.wmode=b.dataset.m;if(draft.mode==='guided'){const f=firstOpen();draft.cur=f<0?draft.ex.length:f}lsSet(LSD,draft);save();render();return}
 if(a==='gjump'){if(draft.wu==='todo')draft.wu='done';draft.cur=Math.max(0,Math.min(draft.ex.length,+b.dataset.i));lsSet(LSD,draft);render();scrollTo(0,0);return}
 if(a==='gdone'){const c=draft.cur??0,e=draft.ex[c];if(!e)return;const j=e.sets.findIndex(x=>!x.done);if(j<0)return;e.sets[j].done=true;lsSet(LSD,draft);if(typeof ssPartner==='function'){const pi=ssPartner(draft.ex,c);if(pi!=null&&draft.ex[pi].sets.some(x=>!x.done)){draft.cur=pi;lsSet(LSD,draft);render();if(e.ss)toast('Superset: straight to '+draft.ex[pi].name);else startRest(0,'Rest','Superset: back to '+draft.ex[pi].name);return}}render();{const jn=e.sets.findIndex(x=>!x.done);let nx='';if(jn>=0)nx='Set '+(jn+1)+', '+e.name;else{const n2=draft.ex.findIndex((q,i)=>i>c&&q.sets.some(x=>!x.done)),q=draft.ex[n2>=0?n2:firstOpen()];nx=q?'Next up, '+q.name:''}if(firstOpen()>=0)startRest(0,'Rest',nx)}return}
 if(a==='gnext'){const c=draft.cur??0;let n=draft.ex.findIndex((e,i)=>i>c&&e.sets.some(x=>!x.done));if(n<0)n=firstOpen();draft.cur=n<0?draft.ex.length:n;lsSet(LSD,draft);render();scrollTo(0,0);return}
 if(a==='feel'){const e=draft.ex[+b.dataset.i];e.feel=e.feel===b.dataset.v?null:b.dataset.v;lsSet(LSD,draft);render();return}
 if(a==='scan'){openScan();return}
 if(a==='shareapp'){const url=location.href.split('#')[0].split('?')[0],t='Littlespring: a free all-in-one health app for workouts, meal plans and progress. Open it and add it to your home screen:';if(navigator.share)navigator.share({title:'Littlespring',text:t,url}).catch(()=>{});else{navigator.clipboard&&navigator.clipboard.writeText(t+' '+url);toast('Link copied')}return}
 if(a==='rewz'){st.settings.welcomed=false;st.settings.wzAgain=1;wzStep=1;save();render();return}
 if(a==='wz'){const g=b.dataset.g;if(g==='restore'){st.settings.welcomed=true;save();location.hash='#me';tab='me';render();setTimeout(()=>toast('Use Restore from file under Your data'),400);return}
  if(g==='skip')return finishWelcome();
  // 14.11: right after the welcome screen, pick what you want help with first (js/firstrun.js); steps that don't apply are skipped
  if(typeof frAsk==='function'&&wzPick&&frAsk()){if(g==='back'){wzPick=false;wzStep=0;render();scrollTo(0,0);return}if(g==='next')return frContinue()}
  if(g==='back'){wzStep=typeof frPrev==='function'?frPrev(wzStep):Math.max(0,wzStep-1);if(wzStep===0&&typeof frAsk==='function'&&frAsk())wzPick=true;render();scrollTo(0,0);return}
  if(wzStep===0&&g==='next'&&typeof frAsk==='function'&&frAsk()){wzPick=true;render();scrollTo(0,0);return}
  if(wzStep===1&&g==='next'){const P=prof(),miss=[!P.sex&&'gender',!(+P.age>0)&&'age',!(+P.hcm>0)&&'height',!(+P.w>0)&&'weight'].filter(Boolean);if(miss.length){const T=typeof t==='function'?t:(x=>x);toast(T('Please add your {x}. They’re needed for your calories.').replace('{x}',miss.map(x=>T(x)).join(', ')));const f=document.querySelector(`[data-c="${{gender:'sex',age:'age',height:st.settings.unit==='kg'?'hcm':'hft',weight:'w'}[miss[0]]}"]`);if(f){f.focus();f.scrollIntoView({block:'center'})}return}}
  if(wzStep===1){const R=calcRes();if(R){st.settings.kcalT=R.target;st.settings.kcalLo=R.fast<R.target?R.fast:null;st.settings.protT=R.prot}}
  {const nx=typeof frNext==='function'?frNext(wzStep):wzStep+1;if(wzStep>=3||nx==null)return finishWelcome();wzStep=nx}save();render();scrollTo(0,0);return}
 if(a==='wztgt'){st.settings.target=+b.dataset.n;save();render();return}
 if(a==='eqtog'){const E=[...myEq()],k=b.dataset.k,i=E.indexOf(k);i>=0?E.splice(i,1):E.push(k);st.settings.equip=E;save();render();return}
 if(a==='apapply'){const U=snap(),d=+b.dataset.d,S=st.settings;S.kcalT=(+S.kcalT||0)+d;if(kLo())S.kcalLo=+S.kcalLo+d;S.apSnooze=Date.now()+14*864e5;save();render();U('Calorie limit is now '+S.kcalT);return}
 if(a==='apsnooze'){st.settings.apSnooze=Date.now()+7*864e5;save();render();return}
 if(a==='sumx'){st.settings.sumSeen=wkStart(today());save();render();return}
 if(a==='gobody'){bodyMode=b.dataset.m;if(tab==='body')render();return}
 if(a==='delsl'){const U=snap(),x=st.sleep.find(y=>y.id===b.dataset.id);if(x&&x.src==='phone'){const D=st.settings.slDel||(st.settings.slDel=[]);if(!D.includes(x.d))D.push(x.d);if(D.length>120)D.splice(0,D.length-120)}st.sleep=st.sleep.filter(y=>y.id!==b.dataset.id);save();render();U('Night deleted');return}
 if(a==='edsl'){const x=st.sleep.find(y=>y.id===b.dataset.id);if(!x)return;slEdit=x.id;$('#sb').value=x.bed||'';$('#sw').value=x.wake||'';$('#sd').value=x.d;document.querySelectorAll('input[name=sq]').forEach(r=>r.checked=+r.value===(+x.q||3));const f=$('#sf');f.querySelector('h3').textContent='Edit night of '+fmtD(x.d);f.querySelector('button.pri').textContent='Save changes';f.classList.add('editing');f.scrollIntoView({block:'start',behavior:'smooth'});return}
 if(a==='delwa'){const U=snap();st.waist=st.waist.filter(x=>x.d!==b.dataset.d);save();render();U('Waist entry deleted');return}
});
V0.addEventListener('change',ev=>{const t=ev.target;if(t.dataset.s==='dbw'){st.settings.dbw=t.value.trim()||null;save();t.value=dbList().join(', ');toast('Dumbbell weights saved')}});
V0.addEventListener('submit',ev=>{const id=ev.target.id;
 if(id==='sf'){ev.preventDefault();const tm=x=>{const [h,m]=(x||'0:0').split(':').map(Number);return h*60+m},bed=$('#sb').value,wake=$('#sw').value,d=$('#sd').value||today();
  let mins=(tm(wake)-tm(bed)+1440)%1440;if(!mins){toast('Check the bed and wake times');return}
  const q=+(document.querySelector('input[name=sq]:checked')||{}).value||null;const U=snap(),ed=slEdit;slEdit=null;st.sleep=st.sleep.filter(x=>x.d!==d&&x.id!==ed);st.sleep.push({id:nid(),d,bed,wake,h:Math.round(mins/6)/10,q});save();render();U(ed?'Night updated':'Sleep saved');return}
 if(id==='wf'){ev.preventDefault();const w=num($('#wv').value),wa=num($('#wa').value),d=$('#wd').value||today();
  if((w==null||w<=0)&&(wa==null||wa<=0)){toast('Enter a weight or waist measurement');return}
  const U=snap();
  if(w>0){st.weights=st.weights.filter(e=>e.d!==d);st.weights.push({d,w})}
  if(wa>0){st.waist=st.waist.filter(e=>e.d!==d);st.waist.push({d,v:wa})}
  save();render();U('Saved')}
});

/* ---------- v5: voice, levels & badges, meals ---------- */
function say(t){if(!st.settings.voice||!t)return;try{const S=window.speechSynthesis;if(!S)return;S.cancel();if(typeof I18N!=='undefined'&&I18N)t=sayT(t);const u=new SpeechSynthesisUtterance(t);u.rate=1.05;u.lang=typeof speechLang==='function'?speechLang():'en-US';try{const v=S.getVoices().find(v=>v.lang&&v.lang.toLowerCase().startsWith(u.lang.slice(0,2)));if(v)u.voice=v}catch(x){}S.speak(u)}catch(e){}}
function progress(){const S=sessions().slice().reverse(),best={},routines=new Set(),tgt=st.settings.target||1;let xp=0,prs=0;
 S.forEach(s=>{xp+=50;if(s.routine)routines.add(s.routine);s.ex.forEach(e=>{const d=e.sets.filter(x=>x.done);xp+=d.length*2;
  if(e.weighted&&d.length){const m=Math.max(...d.map(x=>+x.w||0));if(best[e.name]!=null&&m>best[e.name]){prs++;xp+=20}best[e.name]=Math.max(best[e.name]??0,m)}})});
 const wd={};st.walks.forEach(w=>wd[w.d]=(wd[w.d]||0)+w.m);const walkTot=Object.values(wd).reduce((a,b)=>a+b,0);Object.values(wd).forEach(m=>xp+=Math.min(60,m));
 const foodDays=new Set(st.food.map(f=>f.d)).size,weighs=new Set(st.weights.map(w=>w.d)).size;xp+=st.sleep.length*10+foodDays*10+weighs*5;
 const onW=[...new Set(S.map(s=>wkStart(s.date)))].filter(w=>weekCount(w)>=tgt).sort();xp+=onW.length*50;
 let longest=0,run=0,prev=null;onW.forEach(w=>{if(prev){const d=new Date(prev+'T12:00');d.setDate(d.getDate()+7);run=iso(d)===w?run+1:1}else run=1;prev=w;longest=Math.max(longest,run)});
 const W=wts(),drop=W.length>1?W[0].w-Math.min(...W.map(x=>x.w)):0,kg=st.settings.unit==='kg',t1=kg?2.5:5,n=S.length,ph=st.settings.phase||1;
 const goalw=!!(+st.settings.goal&&W.length&&(st.settings.goal<W[0].w?Math.min(...W.map(x=>x.w))<=st.settings.goal:Math.max(...W.map(x=>x.w))>=st.settings.goal));
 const B=allBadges({S,longest,prs,walkTot,foodDays,weighs,drop,t1,kg,ph,routines,goalw,level0:Math.floor(Math.sqrt(xp/50))+1});xp+=B.filter(b=>b.ok).reduce((a,b)=>a+b.xp,0);
 const level=Math.floor(Math.sqrt(xp/50))+1;return{xp,level,cur:50*(level-1)**2,next:50*level**2,badges:B,longest,prs}}
const TITLES=[[1,'Rookie'],[3,'Regular'],[5,'Committed'],[8,'Iron'],[12,'Steel'],[16,'Titan'],[20,'Legend']];
const lvTitle=l=>TITLES.filter(([n])=>l>=n).pop()[1];
function newBadgesHTML(p){const seen=st.settings.badgesSeen||[],nb=p.badges.filter(b=>b.ok&&!seen.includes(b.id));if(!nb.length)return '';
 return `<div class="card"><div class="ex-top"><div class="lab">${nb.length>1?nb.length+' new badges':'New badge'}</div><button class="ghost" data-act="seenb" aria-label="Dismiss">✕</button></div>${nb.slice(0,3).map(b=>`<div class="newb pop"><span class="ic">${badgeFace(b,44)}</span><div><b>${esc(b.t)}</b><div class="lab">${esc(b.d)}</div></div></div>`).join('')}<a href="#me" data-act="gobadges">See all badges</a></div>`}
function badgesHTML(){const p=progress(),got=p.badges.filter(b=>b.ok).length;
 return `<div class="card" style="background:linear-gradient(170deg,var(--acc2),var(--acc));color:var(--on);position:relative"><div style="position:absolute;right:14px;top:10px;text-align:center;background:rgba(255,255,255,.85);border-radius:16px;padding:6px 8px 4px">${growHTML(p.level,64)}<div style="font-size:11px;color:#7a3a1d;font-weight:700">${growStage(p.level)[2]}</div></div><div class="big">Level ${p.level}</div><div style="font-weight:600">${lvTitle(p.level)} · ${p.xp} XP total</div><div class="lbar"><i style="width:${Math.round((p.xp-p.cur)/(p.next-p.cur)*100)}%"></i></div><div class="lx">${p.next-p.xp} XP to level ${p.level+1}${TITLES.find(([n])=>n>p.level)?` · “${TITLES.find(([n])=>n>p.level)[1]}” at level ${TITLES.find(([n])=>n>p.level)[0]}`:''}</div></div>
 <details class="hist"><summary><span><b>How to earn XP</b></span><span class="mut">▾</span></summary><table><tbody>
 <tr><td>Each workout</td><td class="r">50</td></tr><tr><td>Each set you finish</td><td class="r">2</td></tr><tr><td>A week on target</td><td class="r">50</td></tr><tr><td>A new best weight</td><td class="r">20</td></tr><tr><td>Walking (per minute, up to 60 a day)</td><td class="r">1</td></tr><tr><td>A night of sleep logged</td><td class="r">10</td></tr><tr><td>A day of food logged</td><td class="r">10</td></tr><tr><td>A weigh-in</td><td class="r">5</td></tr><tr><td>Each badge (Bronze → Mythic)</td><td class="r">25–400</td></tr></tbody></table></details>
${badgesPageHTML(p)}`}
function mealsHTML(){if(!st.meals.length)return '';
 return `<div class="card"><h3>Your meals</h3><p class="lab" style="margin:2px 0 8px">Tap to log the whole meal</p><div>${st.meals.map((m,i)=>`<button class="chip" data-act="logmeal" data-i="${i}">${esc(m.n)} · ${esc(m.k)} kcal</button>`).join('')}</div>
 <details style="margin-top:4px"><summary class="lab" style="cursor:pointer;min-height:36px;display:flex;align-items:center">Manage meals</summary>${st.meals.map((m,i)=>`<div class="row" style="justify-content:space-between;border-top:1px solid var(--line);padding:6px 0;flex-wrap:nowrap"><span>${esc(m.n)}<br><span class="lab">${esc(m.items.map(x=>x.n).join(', '))} · ${esc(m.k)} kcal · ${esc(m.p)} g protein</span></span><button class="ghost del" data-act="delmeal" data-i="${i}" aria-label="Delete ${esc(m.n)}">✕</button></div>`).join('')}</details></div>`}
if(!Array.isArray(DEF_SET.badgesSeen))DEF_SET.badgesSeen=null;
V0.addEventListener('click',async ev=>{
 const b=ev.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='voice'){st.settings.voice=!st.settings.voice;save();render();toast(st.settings.voice?'Voice cues on':'Voice cues off');if(st.settings.voice)say('Voice cues on');return}
 if(a==='seenb'){st.settings.badgesSeen=progress().badges.filter(x=>x.ok).map(x=>x.id);save();render();return}
 if(a==='gobadges'){st.settings.badgesSeen=progress().badges.filter(x=>x.ok).map(x=>x.id);meOpen='badges';save();if(tab==='me')render();return}
 if(a==='logmeal'){const m=st.meals[+b.dataset.i];if(!m)return;const U=snap();addFood({id:nid(),d:foodDay||today(),n:m.n,k:m.k,p:m.p,...(()=>{const o={};(m.items||[]).forEach(it=>{const q=pickNut(it);Object.keys(q).forEach(k=>{o[k]=(o[k]||0)+q[k]})});return scaleNut(o,1)})()});save();render();U(m.n+' logged');return}
 if(a==='delmeal'){const U=snap(),m=st.meals[+b.dataset.i];st.meals.splice(+b.dataset.i,1);save();render();U((m?m.n:'Meal')+' deleted');return}
 if(a==='savemeal'){const ids=[...document.querySelectorAll('.mchk:checked')].map(x=>x.value),items=st.food.filter(f=>ids.includes(f.id)).map(f=>({n:f.n,k:+f.k||0,p:+f.p||0,...pickNut(f)})),n=($('#mname').value||'').trim();
  if(!items.length){toast('Tick at least one food first');return}if(!n){toast('Give the meal a name');$('#mname').focus();return}
  const k=items.reduce((x,y)=>x+y.k,0),p=Math.round(items.reduce((x,y)=>x+y.p,0)*10)/10,i=st.meals.findIndex(m=>m.n.toLowerCase()===n.toLowerCase()),meal={id:nid(),n,items,k,p};
  const U=snap();if(i>=0)st.meals[i]=meal;else st.meals.push(meal);save();render();U('Saved “'+n+'”');return}
});

/* ---------- v6: units, calorie calculator, walking ---------- */
const LB=0.45359237,r1=x=>Math.round(x*10)/10;
function unitSeg(){const m=st.settings.unit==='kg';return `<div class="row" style="justify-content:space-between;margin:10px 0"><span class="lab">Units</span><div class="seg"><button data-act="usys" data-u="lb" aria-pressed="${!m}">Imperial (lb, in)</button><button data-act="usys" data-u="kg" aria-pressed="${m}">Metric (kg, cm)</button></div></div>`}
document.addEventListener('change',e=>{if(e.target.id!=='wkstart')return;st.settings.weekStart=+e.target.value;save();if(typeof mealWeek!=='undefined')mealWeek=wkStart(today());render();toast('Weeks now start on '+e.target.selectedOptions[0].textContent)});
function convertAll(to){const f=to==='kg'?LB:1/LB,fl=to==='kg'?2.54:1/2.54,cw=w=>w==null||w===''?w:r1(+w*f);
 st.weights.forEach(e=>e.w=cw(e.w));st.waist.forEach(e=>e.v=r1(e.v*fl));if(st.settings.goal!=null)st.settings.goal=cw(st.settings.goal);
 const exs=[...st.plan.ex,...st.routines.flatMap(r=>r.ex||[])];exs.forEach(e=>{if(e.w)e.w=Math.round(e.w*f*2)/2});
 Object.values(st.logs).flat().forEach(s=>s.ex.forEach(e=>e.sets.forEach(x=>{if(e.weighted)x.w=cw(x.w)})));
 if(draft){draft.ex.forEach(e=>{e.sets.forEach(x=>{if(e.weighted&&x.w!=='')x.w=cw(x.w)});if(e.sug)e.sug=cw(e.sug)});lsSet(LSD,draft)}
 const P=st.settings.prof;if(P&&P.w)P.w=cw(P.w);st.settings.dbw=null;st.settings.unit=to}
async function setUnit(to){if(st.settings.unit===to)return;const has=st.weights.length||st.waist.length||sessions().length;
 if(has&&!await ask(`Switch to ${to==='kg'?'metric (kg and cm)':'imperial (lb and inches)'}? Your existing weights, waist and workout weights will be converted.`,'Switch'))return render();
 const U=snap();convertAll(to);save();render();U(to==='kg'?'Now using kg and cm':'Now using lb and inches')}
const ACT=[[1.2,'Mostly sitting, little exercise'],[1.375,'Light: walks or 1–3 workouts a week'],[1.55,'Moderate: 3–5 workouts a week'],[1.725,'Very active: hard exercise most days']];
function goals(){const m=st.settings.unit==='kg';return [[0,'Keep my weight the same'],[-250,m?'Lose about 0.25 kg a week':'Lose about ½ lb a week'],[-500,m?'Lose about 0.5 kg a week':'Lose about 1 lb a week'],[-750,m?'Lose about 0.75 kg a week':'Lose about 1½ lb a week']]}
function prof(){const W=wts(),lw=W[W.length-1];return Object.assign({sex:'',age:'',hcm:'',w:lw?lw.w:'',act:1.375,goal:-500},st.settings.prof||{})}
const kcalFloor=s=>s==='f'?1200:s==='x'?1350:1500;
function calcRes(){const p=prof(),kg=st.settings.unit==='kg',wkg=+p.w*(kg?1:LB),h=+p.hcm,a=+p.age;if(!(wkg>0&&h>0&&a>0))return null;
 // Mifflin-St Jeor; for non-binary (x) the average of the male and female versions
 const bmr=10*wkg+6.25*h-5*a+(p.sex==='f'?-161:p.sex==='x'?-78:5),tdee=bmr*(+p.act||1.2),floor=kcalFloor(p.sex),raw=tdee+(+p.goal||0),target=Math.max(floor,raw);
 return{bmr:Math.round(bmr),tdee:Math.round(tdee/10)*10,target:Math.round(target/10)*10,fast:Math.round(Math.max(floor,target-(+p.goal<0?250:500))/10)*10,floored:raw<floor,prot:Math.round(wkg*1.6/5)*5}}
function calcHTML(){const p=prof(),m=st.settings.unit==='kg',R=calcRes(),ti=p.hcm?(+p.hcm)/2.54:null,ft=ti!=null?Math.floor(ti/12):'',inch=ti!=null?Math.round(ti-ft*12):'';
 const sel=(k,opts,v)=>`<select data-c="${k}">${opts.map(([x,l])=>`<option value="${x}" ${String(x)===String(v)?'selected':''}>${esc(l)}</option>`).join('')}</select>`;
 return `<div class="card" id="calc"><h3>Calorie calculator</h3><p class="lab" style="margin:2px 0 0">Estimates what you burn in a day, then suggests a target for your goal.</p>
 ${unitSeg()}
 <div class="grid"><label class="f" style="margin:0"><span>Gender</span>${sel('sex',[['','Choose…'],['m','Male'],['f','Female'],['x','Non-binary']],p.sex)}</label><label class="f" style="margin:0"><span>Age</span><input data-c="age" inputmode="numeric" value="${esc(p.age)}"></label></div>
 ${p.sex==='x'?'<p class="lab">For non-binary, Littlespring uses the average of the male and female calorie formulas. Pick the one closer to your body if you prefer.</p>':''}
 ${m?`<label class="f"><span>Height (cm)</span><input data-c="hcm" inputmode="decimal" value="${p.hcm?Math.round(p.hcm):''}"></label>`
 :`<div class="grid" style="margin:10px 0"><label class="f" style="margin:0"><span>Height (feet)</span><input data-c="hft" inputmode="numeric" value="${ft}"></label><label class="f" style="margin:0"><span>Height (inches)</span><input data-c="hin" inputmode="numeric" value="${inch}"></label></div>`}
 <label class="f"><span>Weight (${m?'kg':'lb'})</span><input data-c="w" inputmode="decimal" value="${esc(p.w)}"></label>
 <label class="f"><span>Activity</span>${sel('act',ACT,p.act)}</label>
 <label class="f"><span>Goal</span>${sel('goal',goals(),p.goal)}</label>
 ${R?`<div class="sumg" style="margin-top:12px"><div><span class="lab">You burn about</span><b>${R.tdee.toLocaleString()} kcal/day</b></div><div><span class="lab">Daily target</span><b style="color:var(--acc)">${R.target.toLocaleString()} kcal</b></div><div><span class="lab">Protein</span><b>${R.prot} g/day</b></div></div>
  ${R.floored?`<p class="lab">Raised to ${kcalFloor(p.sex).toLocaleString()} kcal, a common minimum. Going lower is best done with a doctor.</p>`:''}
  <button class="pri wide" data-act="usecalc" style="margin-top:12px">Use these as my daily targets</button>
  <p class="lab" style="margin:10px 0 0">Uses the Mifflin-St Jeor formula (resting burn ${R.bmr.toLocaleString()} kcal) times your activity level, plus 1.6 g of protein per kg of body weight. It’s an estimate: if your weight trend doesn’t match your goal after 2–3 weeks, adjust by 100–200 kcal. Check with your doctor if you have a health condition.</p>`
 :'<p class="lab" style="margin-top:10px">Fill in age, height and weight to see your numbers.</p>'}</div>`}
V0.addEventListener('click',async ev=>{
 const b=ev.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='usys'){setUnit(b.dataset.u);return}
 if(a==='usecalc'){const R=calcRes();if(!R)return;const U=snap();st.settings.kcalT=R.target;st.settings.kcalLo=R.fast<R.target?R.fast:null;st.settings.protT=R.prot;save();render();U('Limit '+R.target+' kcal'+(R.fast<R.target?', faster-loss '+R.fast:'')+', '+R.prot+' g protein');return}
 if(a==='walkadd'||a==='walkc'){const m=a==='walkc'?Math.round(num($('#wkm').value)||0):+b.dataset.m;if(!(m>0&&m<=600)){toast('Enter minutes walked');return}
  const U=snap(),d=today(),e=st.walks.find(w=>w.d===d);e?e.m+=m:st.walks.push({d,m});save();render();U('+'+m+' min walk logged');return}
});
V0.addEventListener('change',ev=>{const t=ev.target;
 if(t.dataset.s==='unit'){ev.stopImmediatePropagation();setUnit(t.value);return}
 if(t.dataset.c){const P=prof(),k=t.dataset.c,v=t.value;
  if(k==='sex')P.sex=v;else if(k==='act')P.act=+v;else if(k==='goal')P.goal=+v;else if(k==='age')P.age=Math.round(num(v)||0)||'';
  else if(k==='hcm')P.hcm=num(v)||'';else if(k==='w')P.w=num(v)||'';
  else if(k==='hft'||k==='hin'){const ft=k==='hft'?num(v)||0:Math.floor((+P.hcm||0)/2.54/12),inch=k==='hin'?num(v)||0:Math.round((+P.hcm||0)/2.54-Math.floor((+P.hcm||0)/2.54/12)*12);const tot=ft*12+inch;P.hcm=tot>0?r1(tot*2.54):''}
  st.settings.prof=P;save();if(!st.settings.welcomed)return;
  // redraw once focus has moved, then put it back in the box you tapped (with the cursor at the end), so the keyboard stays up
  setTimeout(()=>{const a=document.activeElement,ak=a&&a.dataset&&a.dataset.c,av=ak&&a.tagName==='INPUT'?a.value:null;render();const el=document.querySelector(`[data-c="${ak||k}"]`);if(!el)return;el.scrollIntoView({block:'center'});if(ak){el.focus({preventScroll:true});if(av!=null&&el.tagName==='INPUT'){el.value=av;try{el.setSelectionRange(av.length,av.length)}catch(e){}}}},0)}
});

/* ---------- v7: pain anywhere + pain finder ---------- */
const AREAS=['Lower back','Neck & upper back','Shoulders','Elbows & wrists','Hips','Knees','Ankles & feet'];
const allAreas=()=>[...AREAS,...(st.settings.customAreas||[]).filter(a=>!AREAS.includes(a))];
const LOAD={'Half forward fold':['Lower back'],'Low lunge':['Knees','Hips'],'Warrior II':['Knees','Hips'],'Tree pose (wall support)':['Ankles & feet','Knees'],'Puppy pose':['Shoulders'],'Thread the needle':['Neck & upper back','Shoulders'],'Sphinx pose':['Lower back'],'Bridge pose':['Lower back','Hips'],'Reclined figure-4':['Hips','Knees'],'Happy baby':['Hips'],'Reclined bound angle':['Hips'],'Legs up the wall':[],'Easy seat breathing':['Hips'],'Goblet box squat':['Knees','Hips'],'Split squat (hand on bench)':['Knees','Hips','Ankles & feet'],'Step-up onto bench':['Knees','Hips','Ankles & feet'],'Wall sit':['Knees'],'Dumbbell calf raise':['Ankles & feet'],'Seated leg extension (band or machine)':['Knees'],
 'Glute bridge':['Hips'],'Single-leg glute bridge':['Hips','Lower back'],'Hip thrust (back on bench)':['Hips','Lower back'],'Side-lying leg raise':['Hips'],'Clamshell':['Hips'],
 'Dumbbell bench press':['Shoulders','Elbows & wrists'],'Incline dumbbell press':['Shoulders','Elbows & wrists'],'Push-up (hands on bench)':['Shoulders','Elbows & wrists'],'Seated dumbbell shoulder press':['Shoulders','Neck & upper back','Elbows & wrists'],'Seated lateral raise':['Shoulders'],
 'Chest-supported row':['Elbows & wrists'],'Single-arm row (hand on bench)':['Elbows & wrists','Shoulders','Lower back'],'Chest-supported rear-delt fly':['Shoulders'],'Incline Y-raise':['Shoulders','Neck & upper back'],'Lat pulldown':['Shoulders','Elbows & wrists'],
 'Seated dumbbell curl':['Elbows & wrists'],'Seated hammer curl':['Elbows & wrists'],'Lying triceps extension':['Elbows & wrists','Shoulders'],'Seated overhead triceps extension':['Elbows & wrists','Shoulders'],
 'Dead bug':[],'Bird dog':['Elbows & wrists','Knees'],'Side plank (knees)':['Shoulders','Hips'],'Plank on bench':['Shoulders','Elbows & wrists'],'Suitcase hold':['Elbows & wrists'],
 'Brisk walk':['Ankles & feet','Knees'],'March in place':['Ankles & feet'],'Bench step-ups (steady pace)':['Knees','Ankles & feet'],'Stationary bike':['Knees'],
 'Cat-cow':['Elbows & wrists'],'Child’s pose':['Knees'],'Knee-to-chest stretch':[],'Half-kneeling hip flexor stretch':['Knees'],'Lying hamstring stretch':[],
 'Neutral-grip dumbbell press':['Elbows & wrists'],'Wall push-up':['Elbows & wrists'],'Hamstring bridge (heels on bench)':['Hips'],'Seated knee extension (no weight)':['Knees'],'Seated marching':[],'Seated thoracic rotation':[],'Ankle circles':[],'Wrist and forearm stretch':['Elbows & wrists']};
const loads=n=>LOAD[n]||[];
const GRP={'Legs':'lower','Glutes & hips':'lower'};
const PRI={'Hip thrust (back on bench)':3,'Hamstring bridge (heels on bench)':3,'Glute bridge':2,'Single-leg glute bridge':2,'Goblet box squat':3,'Split squat (hand on bench)':2,'Step-up onto bench':2,'Dumbbell bench press':3,'Neutral-grip dumbbell press':3,'Incline dumbbell press':2,'Wall push-up':2,'Chest-supported row':3,'Single-arm row (hand on bench)':2,'Dumbbell calf raise':0,'Clamshell':0,'Side-lying leg raise':0,'Seated lateral raise':1,'Wall sit':1,'Seated knee extension (no weight)':1,'Dead bug':3,'Bird dog':2,'Seated marching':2,'Stationary bike':2};
const SYN=[['Neck & upper back',['neck','upper back','trap','shoulder blade','thoracic','between my shoulder']],['Lower back',['lower back','low back','back','spine','lumbar','sciatic','tailbone','sacr','disc']],
 ['Shoulders',['shoulder','rotator','delt','collarbone']],['Elbows & wrists',['elbow','wrist','hand','forearm','finger','tennis','golfer','carpal','grip','thumb']],
 ['Hips',['hip','groin','glute','butt','pelvi','si joint','piriformis']],['Knees',['knee','patell','acl','mcl','menisc','kneecap','quad tendon','it band']],['Ankles & feet',['ankle','foot','feet','heel','achilles','plantar','toe','shin','calf','arch']]];
function areaFromText(t){t=' '+String(t||'').toLowerCase()+' ';for(const [a,ks] of SYN)if(ks.some(k=>t.includes(k)))return a;return null}
function allExercises(){const seen=new Set(LIB.map(e=>e.name)),out=[...LIB];[...st.plan.ex,...st.routines.flatMap(r=>r.ex||[])].forEach(e=>{if(e&&e.name&&!seen.has(e.name)){seen.add(e.name);out.push({...e,eq:e.eq||'dumbbells or bodyweight'})}});return out}
const painTxt=s=>{const p=s.pain&&Object.keys(s.pain).length?s.pain:(s.back!=null?{'Lower back':s.back}:null);if(!p)return '';const top=Object.entries(p).sort((a,b)=>b[1]-a[1]);return ' · pain: '+top.slice(0,2).map(([a,v])=>esc(a.toLowerCase())+' '+v).join(', ')+(top.length>2?'…':'')};
let libAvoid='',painFocus=null,painChart=null;
function painPicker(){const P=draft.pain||(draft.pain={});if(draft.back!=null&&!Object.keys(P).length&&draft.backMig!==1){P['Lower back']=draft.back;draft.backMig=1}
 return `<div class="lab">Any pain today? Tap each area that hurts, then rate it.</div><div style="margin:8px 0 4px">${allAreas().map(a=>`<button class="chip" data-act="parea" data-a="${esc(a)}" aria-pressed="${P[a]!=null}">${esc(a)}</button>`).join('')}<button class="chip" data-act="pother">+ Other</button></div>
 ${draft.showOther?`<div class="row" style="flex-wrap:nowrap;margin-bottom:8px"><input id="pon" placeholder="e.g. Left elbow, jaw" style="flex:1"><button data-act="paddo">Add</button></div>`:''}
 ${Object.keys(P).map(a=>`<label class="f"><span>${esc(a)}: <b data-pv="${esc(a)}">${P[a]}</b> / 10 (0 none, 10 worst)</span><input type="range" min="0" max="10" step="1" data-pa="${esc(a)}" value="${P[a]}"></label>`).join('')}
 ${Object.keys(P).length?'':'<p class="lab" style="margin:0 0 6px">No pain? Skip this.</p>'}`}
function altHTML(a){const known=AREAS.includes(a),hurtBefore=n=>sessions().some(s=>s.ex.some(e=>e.name===n&&(e.feelAreas||[]).includes(a)));
 const plan=st.plan.ex.map((e,i)=>({e,i})).filter(({e})=>known?loads(e.name).includes(a):hurtBefore(e.name));
 const safe=LIB.filter(x=>!loads(x.name).includes(a));
 const altsFor=e=>{const cat=(LBY[e.name]||{}).cat||e.cat,g=GRP[cat]||cat;return safe.filter(x=>(GRP[x.cat]||x.cat)===g&&x.name!==e.name&&!st.plan.ex.some(p=>p.name===x.name)).map(x=>({x,sc:(PRI[x.name]??1)*2+(x.cat===cat?1:0)+(!!x.weighted===!!e.weighted?1:0)})).sort((p,q)=>q.sc-p.sc).slice(0,3).map(o=>o.x)};
 const lc=esc(a.toLowerCase());
 return `<div style="margin-top:14px;border-top:1px solid var(--line);padding-top:12px"><h3>${esc(a)}</h3>
 ${known?'':`<p class="lab">The app doesn’t know which exercises work your ${lc}, so it goes by the exercises you’ve marked 👎 or 😐 for it. Tap it when rating pain after an exercise to build that up.</p>`}
 <p style="margin:8px 0 4px"><b>In your current plan</b></p>
 ${plan.length?plan.map(({e,i})=>{const al=altsFor(e);return `<div class="lib" style="box-shadow:none;background:var(--page)"><b>${esc(e.name)}</b> <span class="flag">${known?'works your '+lc:'hurt before'}</span>
  ${al.length?`<div class="lab" style="margin:6px 0 2px">Easier swaps:</div>${al.map(x=>`<div class="row" style="justify-content:space-between;flex-wrap:nowrap;padding:6px 0;border-top:1px solid var(--line)"><span>${esc(x.name)}<br><span class="lab">${esc(x.cue)}</span></span><button data-act="pswap" data-i="${i}" data-n="${esc(x.name)}">Swap</button></div>`).join('')}`:'<p class="lab" style="margin:6px 0 0">No similar exercise avoids this area. Go lighter, do fewer reps, or remove it for now.</p>'}</div>`}).join('')
 :`<p class="mut" style="margin:0">${known?`Nothing in your plan works your ${lc} much.`:'No exercises in your plan have been marked as hurting here yet.'}</p>`}
 ${known?`<details style="margin-top:8px"><summary class="lab" style="cursor:pointer;min-height:44px;display:flex;align-items:center">All ${safe.length} exercises that go easier on your ${lc} ▾</summary>${CATS.map(c=>{const L=safe.filter(x=>x.cat===c);return L.length?`<div style="margin:8px 0"><span class="tag" style="--c:${CATC[c]}">${esc(c)}</span><div>${L.map(x=>`<span class="pill">${esc(x.name)}</span>`).join('')}</div></div>`:''}).join('')}</details>`:''}
 <p class="lab" style="margin-top:10px">Gentle movement usually helps, but stop anything that makes the pain sharper. See a doctor or physical therapist if the pain is sharp, comes with swelling, numbness or tingling, or lasts more than two weeks.</p></div>`}
function vPain(){const S=sessions().slice().reverse(),logged=[...new Set(S.flatMap(s=>Object.keys(s.pain||{})))];
 if(!logged.includes(painChart))painChart=logged[0]||null;
 const ser=painChart?S.filter(s=>s.pain&&s.pain[painChart]!=null).map(s=>({d:s.date,y:s.pain[painChart]})):[];
 let exRows=[];if(painChart){const m={};S.forEach(s=>{const v=s.pain&&s.pain[painChart];if(v==null)return;s.ex.filter(e=>e.sets.some(x=>x.done)).forEach(e=>(m[e.name]=m[e.name]||[]).push(v))});
  exRows=Object.entries(m).filter(([,v])=>v.length>=2).map(([k,v])=>({k,a:v.reduce((x,y)=>x+y,0)/v.length,n:v.length})).sort((a,b)=>b.a-a.a)}
 $('#bodyc').innerHTML=`<div class="card"><h3>Something hurting?</h3><p class="lab" style="margin:2px 0 0">Type or tap where, and get exercises that go easier on it.</p>
 <form id="pf" class="row" style="flex-wrap:nowrap;margin-top:10px"><input id="pq" required placeholder="e.g. my knee hurts on stairs" style="flex:1" aria-label="Where does it hurt?"><button class="pri">Find</button></form>
 <div style="margin-top:10px">${allAreas().map(a=>`<button class="chip" data-act="pfocus" data-a="${esc(a)}" aria-pressed="${painFocus===a}">${esc(a)}</button>`).join('')}</div>
 ${(st.settings.customAreas||[]).length?`<div class="lab" style="margin-top:6px">Areas you added: ${(st.settings.customAreas||[]).map(a=>`<button class="chip" data-act="parem" data-a="${esc(a)}" aria-label="Remove ${esc(a)}">${esc(a)} ✕</button>`).join('')}</div>`:''}
 ${painFocus?altHTML(painFocus):''}</div>
 <div class="card"><h3>Pain over time</h3>${logged.length?`<div class="scrollx" style="margin-top:8px">${logged.map(a=>`<button class="chip" data-act="pchart" data-a="${esc(a)}" aria-pressed="${painChart===a}">${esc(a)}</button>`).join('')}</div>
  <div class="fig" style="min-height:220px"><svg id="pchart" role="img" aria-label="Pain over time"></svg></div>
  ${exRows.length?`<p style="margin:8px 0 4px"><b>Workouts with ${esc(painChart.toLowerCase())} pain, by exercise</b></p><table><tbody>${exRows.map(x=>`<tr><td>${esc(x.k)}${loads(x.k).includes(painChart)&&x.a>=5?' <span class="flag">Try swapping</span>':''}</td><td class="r">${x.a.toFixed(1)} / 10</td><td class="r mut">${x.n}×</td></tr>`).join('')}</tbody></table>`:''}`
  :'<p class="mut">When you finish a workout, tap any area that hurts and rate it. Your trends show up here.</p>'}</div>
 ${feelTable()}${sleepBack()}
 <p class="mut" style="font-size:14px">These are patterns, not proof: sleep, sitting and stress affect pain too.</p>`;
 if(painChart)regChart(()=>lineChart($('#pchart'),ser,{lo:0,hi:10,ticks:[0,5,10],color:'var(--warn)',empty:'Rate this area after two workouts to see a trend'}))}
V0.addEventListener('click',async ev=>{
 const b=ev.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='parea'){const P=draft.pain||(draft.pain={}),k=b.dataset.a;if(P[k]!=null)delete P[k];else P[k]=3;lsSet(LSD,draft);render();return}
 if(a==='pother'){draft.showOther=!draft.showOther;lsSet(LSD,draft);render();setTimeout(()=>$('#pon')?.focus(),0);return}
 if(a==='paddo'){const n=($('#pon').value||'').trim().replace(/\s+/g,' ');if(!n)return;const nm=n[0].toUpperCase()+n.slice(1),known=areaFromText(n)===nm?nm:null;
  if(!allAreas().includes(nm)){st.settings.customAreas=[...(st.settings.customAreas||[]),nm];save()}(draft.pain||(draft.pain={}))[nm]=3;draft.showOther=false;lsSet(LSD,draft);render();return}
 if(a==='farea'){const e=draft.ex[+b.dataset.i],k=b.dataset.a,L=e.feelAreas||(e.feelAreas=[]),i=L.indexOf(k);i>=0?L.splice(i,1):L.push(k);lsSet(LSD,draft);render();return}
 if(a==='pfocus'){painFocus=painFocus===b.dataset.a?null:b.dataset.a;render();return}
 if(a==='pchart'){painChart=b.dataset.a;render();return}
 if(a==='pswap'){const i=+b.dataset.i,old=st.plan.ex[i];if(!old)return;const U=snap();st.plan.ex[i]=prepEx([LBY[b.dataset.n]])[0];save();render();U(old.name+' swapped for '+b.dataset.n);return}
 if(a==='pprompt'){const e=st.plan.ex[+b.closest('.pe').dataset.i];if(e)copyText(artPrompt({...e,eq:e.eq||(LBY[e.name]||{}).eq||'dumbbells or bodyweight'}),'GIF prompt copied');return}
});
V0.addEventListener('input',ev=>{const t=ev.target;if(t.dataset.pa&&draft){const k=t.dataset.pa;(draft.pain||(draft.pain={}))[k]=+t.value;const l=[...document.querySelectorAll('[data-pv]')].find(x=>x.dataset.pv===k);if(l)l.textContent=t.value;lsSet(LSD,draft)}});
V0.addEventListener('change',ev=>{const t=ev.target;if(t.id==='libav'){libAvoid=t.value;renderLibList()}if(t.id==='libeq'){libAllEq=!t.checked;renderLibList()}});
V0.addEventListener('submit',ev=>{if(ev.target.id!=='pf')return;ev.preventDefault();const q=($('#pq').value||'').trim();if(!q)return;
 const a=areaFromText(q);if(a){painFocus=a}else{const c=allAreas().find(x=>x.toLowerCase()===q.toLowerCase());painFocus=c||q[0].toUpperCase()+q.slice(1)}render()});

/* ---------- v8: bulk GIF upload ---------- */
function loadJSZip(){return window.JSZip?Promise.resolve(window.JSZip):new Promise((res,rej)=>{const sc=document.createElement('script');sc.src='vendor/jszip.min.js';sc.onload=()=>res(window.JSZip);sc.onerror=rej;document.head.appendChild(sc)})}
async function unzipMedia(f){const JZ=await loadJSZip(),z=await JZ.loadAsync(f),out=[],types={gif:'image/gif',mp4:'video/mp4',webm:'video/webm'};
 for(const [p,ent] of Object.entries(z.files)){if(ent.dir||/(^|\/)(__MACOSX|posters)\//i.test(p)||/(^|\/)(sample|preview)[^\/]*$/i.test(p))continue;const m=p.match(/([^\/]+)\.(gif|mp4|webm)$/i);if(!m)continue;
  const blob=await ent.async('blob');out.push(new File([blob],m[1]+'.'+m[2].toLowerCase(),{type:types[m[2].toLowerCase()]}))}
 return out}
const slug=n=>String(n).toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
V0.addEventListener('change',async ev=>{const t=ev.target;if(t.id!=='bulkpic'||!t.files||!t.files.length)return;
 const ex=allExercises(),by=Object.fromEntries(ex.map(e=>[slug(e.name),e.name])),ok=[],miss=[],bad=[];toast('Reading files…');
 let files=[];for(const f of [...t.files]){if(/\.zip$/i.test(f.name)||/zip/.test(f.type)){try{files.push(...await unzipMedia(f))}catch(e){bad.push(f.name)}}else files.push(f)}
 for(const f of files){const base=slug(f.name.replace(/\.[^.]+$/,'')).replace(/^\d+-/,'');
  let n=by[base];if(!n){const c=Object.keys(by).filter(k=>k.startsWith(base)||base.startsWith(k));if(c.length===1)n=by[c[0]]}
  if(!n){miss.push(f.name);continue}
  try{await picSet(n,await readMedia(f));ok.push(n)}catch(e){bad.push(f.name)}}
 t.value='';renderLibList();
 await ask(`Added ${ok.length} GIF${ok.length===1?'':'s'}.`+(miss.length?`\n\nThese didn’t match an exercise name:\n${miss.join('\n')}\n\nRename them to match, like goblet-box-squat.gif, or add them one at a time.`:'')+(bad.length?`\n\nCouldn’t read (too big or broken):\n${bad.join('\n')}`:''),'OK')});
/* ---------- v9: swap today ---------- */
const CARDIO=[['Walk','🚶'],['Yoga','🧘'],['Jog','🏃'],['Bike','🚴'],['Elliptical','⚙️'],['Swim','🏊'],['Hike','🥾'],['Sports','⚽'],['Other','✨']];
const cardioIcon=k=>(CARDIO.find(c=>c[0]===k)||['','✨'])[1];
let altMode=null,altKind='Walk',altScroll=false;
function altHTMLw(){const P=st.plan.name;
 if(altMode==='cardio'){const kg=st.settings.unit==='kg';return `<form id="cf" class="card" style="margin-top:20px"><div class="ex-top" id="alt"><h3>Do cardio instead</h3><button type="button" class="ghost" data-act="altx" aria-label="Close">✕</button></div>
  <div style="margin-top:8px">${CARDIO.map(([k,ic])=>`<button type="button" class="chip" data-act="akind" data-k="${k}" aria-pressed="${altKind===k}">${ic} ${k}</button>`).join('')}</div>
  ${altKind==='Other'?`<label class="f"><span>What did you do?</span><input id="cname" placeholder="e.g. Rowing, dancing, yard work"></label>`:''}
  <div class="grid"><label class="f" style="margin:0"><span>Minutes</span><input id="cmin" inputmode="numeric" value="30"></label><label class="f" style="margin:0"><span>Distance (${kg?'km':'mi'}, optional)</span><input id="cdist" inputmode="decimal"></label></div>
  <label class="f"><span>Date</span><input id="cdate" type="date" value="${today()}"></label>
  <label class="f"><span>How hard it felt: <b id="cev">5</b> (1 easy, 10 max)</span><input id="ceff" type="range" min="1" max="10" value="5"></label>
  <label class="f"><span>Notes</span><textarea id="cnote" placeholder="Optional"></textarea></label>
  <button class="pri wide">Save ${esc(altKind==='Other'?'cardio':altKind.toLowerCase())}</button>
  <p class="lab" style="margin:8px 0 0">This counts as a workout for your weekly target${altKind==='Walk'?' and adds to your walking minutes':''}. Your plan stays the same for next time.</p></form>`}
 if(altMode==='routine'){const mine=st.routines.map((r,i)=>({n:r.name,mins:r.mins,ex:r.ex.map(e=>e.name),k:'mine',i})),lib=ROUTINES.map((r,i)=>({n:r.name,mins:r.mins,ex:r.ex,k:'lib',i,g:r.g})).filter(r=>r.n!==P);
  return `<div class="card" style="margin-top:20px"><div class="ex-top" id="alt"><h3>Different routine, just today</h3><button class="ghost" data-act="altx" aria-label="Close">✕</button></div>
  <p class="lab" style="margin:2px 0 6px">Your plan stays ${esc(P||'the same')} for next time.</p>
  ${[...mine,...lib].map(r=>`<div class="row" style="justify-content:space-between;flex-wrap:nowrap;border-top:1px solid var(--line);padding:10px 0"><span><b>${esc(r.n)}</b> <span class="lab">~${esc(r.mins||30)} min</span><br><span class="lab">${esc(exList(r.ex))}</span></span><button data-act="aroute" data-k="${r.k}" data-i="${r.i}">Start</button></div>`).join('')}</div>`}
 return `<div class="card" style="margin-top:20px" id="alt"><h3>Not feeling this one today?</h3><p class="lab" style="margin:2px 0 10px">Swap today for something else. It still counts toward your week.</p>
 <div class="row" style="gap:8px"><button data-act="altc" data-k="Walk">🚶 Walk instead</button><button data-act="altc" data-k="Bike">🚴 Other cardio</button><button data-act="altr">🔁 Different routine</button></div>
 <p class="lab" style="margin:10px 0 0">To swap just one exercise, start the workout and tap ⇄ Swap on it.</p></div>`}
function mkDraftEx(p){const l=lastFor(p.name),lw=l?Math.max(...l.sets.filter(s=>s.done).map(s=>+s.w||0)):p.w;
 return{name:p.name,unit:p.unit,weighted:p.weighted,tsets:p.sets,treps:p.reps,cue:p.cue,ss:!!p.ss,sug:suggest(p),sugR:suggestR(p),sugWhy:(suggestInfo(p)||{}).why,sets:Array.from({length:p.sets},()=>({w:p.weighted?lw:'',r:p.reps,done:false}))}}
function swapOpts(e){const cat=(LBY[e.name]||{}).cat,g=GRP[cat]||cat,have=new Set(draft.ex.map(x=>x.name));
 return LIB.filter(x=>cat&&(GRP[x.cat]||x.cat)===g&&!have.has(x.name)&&eqOK(x)).map(x=>({x,sc:(PRI[x.name]??1)*2+(x.cat===cat?1:0)+(!!x.weighted===!!e.weighted?1:0)})).sort((a,b)=>b.sc-a.sc).slice(0,6).map(o=>o.x)}
function swapPanel(i){if(draft.swapOpen!==i)return '';const e=draft.ex[i],O=swapOpts(e);
 return `<div class="lib" style="box-shadow:none;background:var(--page);margin-top:10px"><div class="ex-top"><b>Swap ${esc(e.name)} for today</b><button class="ghost" data-act="dswapo" data-i="${i}" aria-label="Close">✕</button></div>
 ${O.length?O.map(x=>`<div class="row" style="justify-content:space-between;flex-wrap:nowrap;border-top:1px solid var(--line);padding:8px 0"><span>${esc(x.name)}<br><span class="lab">${esc(tgtTxt(x))}${loads(x.name).length?' · works '+esc(loads(x.name).join(', ').toLowerCase()):' · gentle on joints'}</span></span><button data-act="dswap" data-i="${i}" data-n="${esc(x.name)}">Swap</button></div>`).join('')
 :'<p class="lab">No similar exercise to swap in. Use Skip instead.</p>'}<p class="lab" style="margin:6px 0 0">Only changes today’s workout. Use Plan to change it for good.</p></div>`}
V0.addEventListener('click',async ev=>{
 const b=ev.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='gowalt'){altMode=null;altScroll=true;if(tab==='workout')render();return}
 if(a==='altc'){altMode='cardio';altKind=b.dataset.k;render();return}
 if(a==='altr'){altMode='routine';render();return}
 if(a==='altx'){altMode=null;render();return}
 if(a==='akind'){altKind=b.dataset.k;render();return}
 if(a==='aroute'){const r=b.dataset.k==='lib'?ROUTINES[+b.dataset.i]:st.routines[+b.dataset.i];if(!r)return;const ex=b.dataset.k==='lib'?r.ex.map(n=>LBY[n]):r.ex;
  const U=snap(true);altMode=null;startDraft({name:r.name,ex:prepEx(ex)});render();scrollTo(0,0);U(r.name+' started for today');return}
 if(a==='dswapo'){const i=+b.dataset.i;draft.swapOpen=draft.swapOpen===i?null:i;lsSet(LSD,draft);render();return}
 if(a==='dswap'){const i=+b.dataset.i,old=draft.ex[i],p=prepEx([LBY[b.dataset.n]])[0];if(!old||!p)return;
  if(old.sets.some(x=>x.done)&&!await ask(`You’ve already done sets of ${old.name}. Swap it anyway? Those sets won’t be saved.`,'Swap'))return;
  const U=snap(true);draft.ex[i]=mkDraftEx(p);draft.swapOpen=null;lsSet(LSD,draft);render();U(old.name+' swapped for '+p.name);return}
});
V0.addEventListener('input',ev=>{if(ev.target.id==='ceff')$('#cev').textContent=ev.target.value});
V0.addEventListener('submit',ev=>{if(ev.target.id!=='cf')return;ev.preventDefault();const UC=snap();
 const min=Math.round(num($('#cmin').value)||0);if(!(min>0&&min<=600)){toast('Enter how many minutes');return}
 const kind=altKind==='Other'?(($('#cname')?.value||'').trim()||'Cardio'):altKind,d=$('#cdate').value||today(),dist=num($('#cdist').value),eff=+$('#ceff').value;
 const s={id:nid(),t:Date.now(),date:d,routine:kind,dur:min,effort:eff,note:($('#cnote').value||'').trim(),ex:[],pain:null,back:null,cardio:{kind,min,dist:dist>0?dist:null,du:st.settings.unit==='kg'?'km':'mi'}};
 const m=d.slice(0,7);(st.logs[m]=st.logs[m]||[]).push(s);
 if(kind==='Walk'){const w=st.walks.find(x=>x.d===d);w?w.m+=min:st.walks.push({d,m:min})}
 save();altMode=null;justDone={dur:min,sets:0,prs:0,cardio:kind,sid:s.id,kcal:sessKcal(s)};say(kind+' saved. Nice work.');go('home');later(()=>UC(kind+' saved'))});

const SECS=['Produce','Meat & fish','Dairy & eggs','Grains & bread','Pantry','Frozen','Drinks','Other'];
const MEALS=[['b','Breakfast'],['l','Lunch'],['d','Dinner'],['s','Snack']],MEALN=Object.fromEntries(MEALS);
const RX=window.THRIVE_RX||[],FOODS0=window.THRIVE_FOODS||[],NFOOD0=FOODS0.length,FOODS=FOODS0.slice();
/* the 4,000-item USDA list loads after startup (or as soon as you search food) so the app opens faster */
// the big lists load on first search: USDA ingredients, then USDA dishes from around the world (FNDDS)
/* Duplicate foods (data/fooddupes.js, made by tools/food/dedupe.py) stay in FOODS so old log entries still find
   their exact numbers, but are hidden from every search and list; the better entry shows instead. */
let FOODDUP=null;const foodHidden=n=>!!(FOODDUP&&FOODDUP.has(n));
let bigFoodsP=null;function loadBigFoods(){if(typeof loadAllRecipes==='function')loadAllRecipes();if(bigFoodsP)return bigFoodsP;const load=(src,v)=>window[v]?Promise.resolve():new Promise((ok,no)=>{const sc=document.createElement('script');sc.src=src;sc.onload=ok;sc.onerror=no;document.head.appendChild(sc)});
 bigFoodsP=load('data/fooddupes.js','THRIVE_DUPES').catch(()=>{}).then(()=>{FOODDUP=new Set(Object.keys(window.THRIVE_DUPES||{}))}).then(()=>load('data/ingredients.js','THRIVE_FOODS2')).then(()=>load('data/dishes.js','THRIVE_FOODS3').catch(()=>{})).then(()=>load('data/brands.js','THRIVE_FOODS4').catch(()=>{})).then(()=>{const s=new Set(FOODS.map(f=>f[0].toLowerCase()));[...(window.THRIVE_FOODS2||[]),...(window.THRIVE_FOODS3||[]),...(window.THRIVE_FOODS4||[])].forEach(f=>{const k=f[0].toLowerCase();if(!s.has(k)){s.add(k);FOODS.push(f)}});return true}).catch(()=>{bigFoodsP=null;return false});return bigFoodsP}
/* Exercise pictures: if one fails to load (a weak signal while the app updates), try again quietly, then offer a tap to retry instead of a broken-image box. */
document.addEventListener('error',e=>{const im=e.target;if(!(im instanceof HTMLImageElement)||!im.classList.contains('expic'))return;
 const n=+(im.dataset.tries||0);if(n<2){im.dataset.tries=n+1;setTimeout(()=>{const s=im.getAttribute('src').replace(/[?#].*$/,'');im.src=s+'?r='+Date.now()},1500*(n+1));return}
 im.classList.add('exfail');im.alt='';im.title='Tap to load the picture again';im.onclick=()=>{im.classList.remove('exfail');im.dataset.tries=0;im.src=im.getAttribute('src').replace(/[?#].*$/,'')+'?r='+Date.now()}},true);
/* mark exercise pictures as loaded so the placeholder shimmer stops and the picture fades in */
document.addEventListener('load',e=>{const im=e.target;if(im instanceof HTMLImageElement&&im.classList.contains('expic'))im.classList.add('ld')},true);
(function(){const mark=()=>document.querySelectorAll('img.expic:not(.ld)').forEach(i=>{if(i.complete&&i.naturalWidth)i.classList.add('ld')});new MutationObserver(mark).observe(document.body,{childList:true,subtree:true})})();
