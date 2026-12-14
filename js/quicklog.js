/* Littlespring · Log anything, fast.
   "Log anything" in the + menu (and the Sprig widget): say it in one go, like “two glasses of water, I walked
   20 minutes, meditated 5 minutes and had eggs and toast for breakfast”. Littlespring splits it into water,
   walks, workouts, meditation, weight, sleep and food, and shows each one to check before adding.
   If the food can't be matched, save what you said as a note in your food log and fix it later.
   The quick-log screen (#quick, the Sprig widget and app shortcuts) shows only the + menu, so you can log
   without going into the whole app. */

const QLNUM={a:1,an:1,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,fifteen:15,twenty:20,'twenty-five':25,thirty:30,forty:40,'forty-five':45,fifty:50,sixty:60,ninety:90,half:0.5,
 un:1,una:1,uno:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,quince:15,veinte:20,treinta:30,cuarenta:40,sesenta:60,media:0.5};
const qlN=w=>{if(w==null)return null;w=String(w).toLowerCase();if(/^\d+([.,]\d+)?$/.test(w))return+w.replace(',','.');return QLNUM[w]!=null?QLNUM[w]:null};
const QLW='(?<!\\p{L})(\\d+(?:[.,]\\d+)?|[a-zñ-]+)(?!\\p{L})';
// minutes in a phrase: "20 minutes", "an hour", "half an hour", "1.5 hours", "20 minutos", "una hora"
function qlMin(s){if(/half an? hour|media hora/.test(s))return 30;let m=s.match(new RegExp(QLW+'\\s*(minutes?|mins?|minutos?)','u'));if(m&&qlN(m[1])!=null)return qlN(m[1]);
 m=s.match(new RegExp(QLW+'\\s*(hours?|hrs?|horas?)','u'));if(m&&qlN(m[1])!=null)return Math.round(qlN(m[1])*60);if(/\b(an|one|una) (hour|hora)\b/.test(s))return 60;return null}
// a whole-word match that also works for accented words (caminé, comí)
const qlW=alts=>new RegExp('(?<!\\p{L})(?:'+alts+')(?!\\p{L})','u');
const QLACT=[[qlW('walk|walked|walking|caminé|camine|caminar|caminata'),'Walk'],[qlW('ran|run|jog|jogged|jogging|running|corrí|corri|correr'),'Jog'],[qlW('bike|biked|biking|cycled|cycling|spin|bici|bicicleta'),'Bike'],[qlW('swim|swam|swimming|nadé|nade|nadar'),'Swim'],
 [qlW('hike|hiked|hiking|caminata en la montaña'),'Hike'],[qlW('yoga'),'Yoga'],[qlW('elliptical|elíptica'),'Elliptical'],[qlW('basketball|soccer|football|tennis|pickleball|sports?|fútbol|futbol'),'Sports'],
 [qlW('work ?out|worked out|working out|lifted|lifting|gym|strength|exercised?|exercising|entrené|entrene|entrenamiento|ejercicio|pesas|gimnasio'),'Other']];
const QLMEALS=[[qlW('breakfast|desayuno|desayuné'),'breakfast'],[qlW('lunch|almuerzo|almorcé'),'lunch'],[qlW('dinner|supper|cena|cené'),'dinner'],[qlW('snack|merienda'),'snack']];
// split into pieces at commas, "then", and "and" before a new action ("eggs and toast" stays together)
function qlSplit(t){return t.toLowerCase().replace(/[!?;]/g,',').replace(/\.(\s|$)/g,',$1')
 .split(/,|\bthen\b|\bluego\b|\band (?=(?:i |i'm |drank|had|did|walked|ran|meditated|slept|weighed|went|took|ate|y ))|\by (?=(?:tomé|comí|caminé|medité|dormí|corrí|hice))/).map(x=>x.replace(/^\s*(and|y|also|i|yo)\s+/,'').trim()).filter(Boolean)}
function qlParse(txt){const acts=[],food=[];let meal=null;
 for(const s of qlSplit(txt)){let m;
  if(qlW('water|agua').test(s)&&!qlW('melon|chestnut|crackers?').test(s)){m=s.match(new RegExp(QLW+'\\s*(glass(?:es)?|cups?|bottles?|vasos?|tazas?|botellas?)','u'));const n=m&&qlN(m[1])||1;acts.push({k:'water',n:Math.min(n,20),on:true});continue}
  if(/meditat|medit[eé]|breath(ing)? (exercise|break)|respir/u.test(s)){acts.push({k:'med',m:qlMin(s)||5,on:true});continue}
  if(qlW('slept|sleep|dormí|dormi').test(s)){m=s.match(new RegExp(QLW+'\\s*(hours?|hrs?|horas?)','u'));const h=m&&qlN(m[1]);if(h>0&&h<16){acts.push({k:'sleep',h,on:true});continue}}
  if(qlW('weigh|weighed|weight|weigh-in|peso|pesé|pese').test(s)){m=s.match(/(\d{2,3}(?:[.,]\d)?)/);if(m){acts.push({k:'weight',w:+m[1].replace(',','.'),on:true});continue}}
  const A=QLACT.find(([re])=>re.test(s));if(A&&!qlW('ate|had|comí|comi').test(s)){acts.push({k:'move',kind:A[1],m:qlMin(s)||(A[1]==='Walk'?15:20),on:true});continue}
  const ML=QLMEALS.find(([re])=>re.test(s));if(ML)meal=ML[1];
  const f=s.replace(/(?<!\p{L})(i\s+)?(ate|had|eaten|comí|comi|desayuné|cené|almorcé)(?!\p{L})/gu,' ').replace(/(?<!\p{L})(for|de|en el|para el|para la)\s+(breakfast|lunch|dinner|supper|snack|desayuno|almuerzo|comida|cena|merienda)(?!\p{L})/gu,' ').replace(/\s+/g,' ').trim();
  if(f.length>1)food.push(f)}
 return{acts,food:food.join(', '),meal}}
const QLLAB={water:a=>`💧 ${a.n} glass${a.n===1?'':'es'} of water`,med:a=>`🧘 Meditated ${a.m} min`,sleep:a=>`😴 Slept ${a.h} hours`,weight:a=>`⚖️ Weight ${a.w} ${st.settings.unit==='kg'?'kg':'lb'}`,
 move:a=>({Walk:'🚶 Walk',Jog:'🏃 Run',Bike:'🚴 Bike ride',Swim:'🏊 Swim',Hike:'🥾 Hike',Yoga:'🧘 Yoga',Elliptical:'⚙️ Elliptical',Sports:'⚽ Sports',Other:'💪 Workout'})[a.kind]};
function qlApply(acts){const d=today();let n=0;
 acts.filter(a=>a.on).forEach(a=>{
  if(a.k==='water'){waterAdd(a.n,d);n++}
  else if(a.k==='med'){medLog().push({d,m:a.m,s:'voice'});n++}
  else if(a.k==='sleep'){st.sleep=st.sleep.filter(x=>!(x.d===d&&x.src==='voice'));st.sleep.push({id:nid(),d,h:a.h,src:'voice'});n++}
  else if(a.k==='weight'){st.weights=st.weights.filter(x=>x.d!==d);st.weights.push({d,w:a.w});n++}
  else if(a.k==='move'&&a.m>0){if(a.kind==='Walk'){const e=st.walks.find(w=>w.d===d);e?e.m+=a.m:st.walks.push({d,m:a.m})}
   else{const s={id:nid(),t:Date.now(),date:d,routine:a.kind==='Other'?'Workout':a.kind,dur:a.m,effort:null,note:'Logged by voice',ex:[],pain:null,back:null,cardio:{kind:a.kind,min:a.m,dist:null,du:null}};(st.logs[d.slice(0,7)]=st.logs[d.slice(0,7)]||[]).push(s)}n++}});
 return n}

/* ---------- the Log anything screen (a mode of the + menu) ---------- */
let qlS=null;
function qlHTML(){const back=`<div class="row" style="justify-content:space-between;align-items:center;margin-bottom:6px"><button class="ghost" data-q="menu" style="padding:0 6px">‹ Back</button><b>Log anything</b><span style="width:52px"></span></div>`;
 if(!qlS||!qlS.txt)return back+`<p class="lab" style="margin:0 0 8px">Say it all at once, like “two glasses of water, I walked 20 minutes, meditated 5 minutes and had eggs and toast for breakfast”.</p>
  <button class="pri wide" data-ql="listen" id="qlmic">${MICI} Tap to talk</button>
  <form id="qltype" class="row" style="gap:6px;margin-top:8px;flex-wrap:nowrap"><input id="qltxt" placeholder="Or type it here" aria-label="What did you do?" style="flex:1;min-width:0"><button>Go</button></form>`;
 const P=qlS.p;return back+`<p class="lab" style="margin:0 0 6px">You said: “${esc(qlS.txt)}”</p>
 ${P.acts.map((a,i)=>`<label class="scrow"><input type="checkbox" data-qli="${i}" ${a.on?'checked':''}><span><b>${esc(QLLAB[a.k](a))}</b></span>${a.k==='move'||a.k==='med'?`<input type="number" inputmode="numeric" min="1" max="600" data-qlm="${i}" value="${a.m}" aria-label="Minutes" style="width:76px"><span class="lab" style="align-self:center">min</span>`:''}</label>`).join('')}
 ${P.food?`<label class="scrow"><input type="checkbox" data-qlf ${qlS.foodOn?'checked':''}><span><b>🍽️ Food: ${esc(P.food)}</b><span class="lab">Next, you’ll check the foods before they’re added.</span></span></label>`:''}
 ${!P.acts.length&&!P.food?'<p>I couldn’t find anything to log in that. Try again, or save it as a note.</p>':''}
 <button class="pri wide" data-ql="add" style="margin-top:8px">${P.food&&qlS.foodOn?'Next: check the food':'Add to today'}</button>
 <div class="row" style="gap:6px;margin-top:6px;flex-wrap:wrap"><button class="ghost" data-ql="again">${MICI} Try again</button><button class="ghost" data-ql="note">📝 Save as a note to fix later</button></div>`}
{const _q=qaRender;qaRender=function(){document.body.classList.toggle('qlmenu',qlOnly&&qaMode==='menu');if(qaMode==='say'||qaMode==='qlmove'||qaMode==='qlmed'){const b=$('#qabox');if(b){b.innerHTML=qaMode==='say'?qlHTML():qaMode==='qlmove'?qlMoveHTML():qlMedHTML()}return}const r=_q.apply(this,arguments);try{
  if(qaMode==='menu'){const g=document.querySelector('#qabox .qagrid');if(g&&!g.querySelector('[data-q=say]'))g.insertAdjacentHTML('afterbegin','<button data-q="say"><img src="img/emo/quick-voice.webp" alt="" class="qlico">Log anything</button>');g.insertAdjacentHTML('beforeend','<button data-ql="moveform"><img src="img/emo/quick-workout.webp" alt="" class="qlico">Workout</button><button data-ql="medform"><img src="img/emo/quick-meditate.webp" alt="" class="qlico">Meditation</button>')}
  if(qaMode==='voice'&&qaFood&&qaFood.txt&&!document.getElementById('qlnote')){const a=document.querySelector('#qabox [data-q=vagain]');a&&a.insertAdjacentHTML('afterend','<button class="ghost" id="qlnote" data-ql="fnote" style="width:100%;margin-top:6px">📝 Save what I said as a note to fix later</button>')}}catch(e){}return r}}
const QLKIND=[['Other','💪','Workout'],['Walk','🚶','Walk'],['Jog','🏃','Run'],['Bike','🚴','Bike ride'],['Yoga','🧘','Yoga'],['Swim','🏊','Swim'],['Sports','⚽','Sports']];
let qlMove={kind:'Other',m:20},qlMedM=10;
const qlHead=t=>`<div class="row" style="justify-content:space-between;align-items:center;margin-bottom:6px"><button class="ghost" data-q="menu" style="padding:0 6px">‹ Back</button><b>${t}</b><span style="width:52px"></span></div>`;
function qlMoveHTML(){return qlHead('Workout')+`<div class="chips">${QLKIND.map(([k,i,l])=>`<button class="chip" data-ql="mkind" data-k="${k}" aria-pressed="${qlMove.kind===k}">${i} ${l}</button>`).join('')}</div>
 <div class="lab" style="margin:10px 0 4px">How long?</div><div class="chips">${[10,15,20,30,45,60].map(m=>`<button class="chip" data-ql="mmin" data-m="${m}" aria-pressed="${qlMove.m===m}">${m} min</button>`).join('')}</div>
 <button class="pri wide" data-ql="madd" style="margin-top:10px">Add to today</button>`}
function qlMedHTML(){return qlHead('Meditation')+`<div class="lab" style="margin:0 0 4px">How long?</div><div class="chips">${[1,3,5,10,15,20,30].map(m=>`<button class="chip" data-ql="dmin" data-m="${m}" aria-pressed="${qlMedM===m}">${m} min</button>`).join('')}</div>
 <button class="pri wide" data-ql="dadd" style="margin-top:10px">Add to today</button><button class="ghost wide" data-ql="dgo" style="margin-top:6px">Start a meditation now</button>`}
function qlHeard(txt){qlS={txt,p:qlParse(txt),foodOn:true};if(qlS.p.meal){fdMealPick=qlS.p.meal;fdMealAt=Date.now()}qaRender()}
function qlFoodNote(txt){const U=snap();addFood({id:nid(),d:fLogDay(),n:'🎤 '+txt.slice(0,200),k:0,p:0,fix:1});save();qaClose();render();U('Saved in your food log. Tap it later to fix the calories')}
document.addEventListener('click',e=>{const b=e.target.closest('#qabox [data-ql],#qabox [data-q=say]');if(!b)return;e.stopPropagation();
 if(b.dataset.q==='say'){if(qaMode==='menu')qaFromMenu=true;qaMode='say';qlS=null;qaRender();setTimeout(()=>{const m=document.getElementById('qlmic');m&&m.click()},50);return}
 const k=b.dataset.ql;
 if(k==='moveform'||k==='medform'){if(qaMode==='menu')qaFromMenu=true;qaMode=k==='moveform'?'qlmove':'qlmed';qaRender();return}
 if(k==='mkind'){qlMove.kind=b.dataset.k;qaRender();return}if(k==='mmin'){qlMove.m=+b.dataset.m;qaRender();return}if(k==='dmin'){qlMedM=+b.dataset.m;qaRender();return}
 if(k==='madd'){const U=snap();qlApply([{k:'move',kind:qlMove.kind,m:qlMove.m,on:true}]);save();qaClose();render();U(QLLAB.move(qlMove)+' · '+qlMove.m+' min logged');return}
 if(k==='dadd'){const U=snap();qlApply([{k:'med',m:qlMedM,on:true}]);save();qaClose();render();U(qlMedM+' min meditation logged 🧘');return}
 if(k==='dgo'){if(qlOnly)qlOnlyStop();else qaClose();mindMode='med';go('mind');scrollTo(0,0);return}
 if(k==='listen'||k==='again'){if(qaRec){try{qaRec.stop()}catch(x){}return}qlS=null;qaRender();const m=document.getElementById('qlmic');if(m){m.innerHTML=LISTENI+' Listening… tap to stop';m.classList.add('on')}
  qaRec=listen(t=>qlHeard(t),()=>{qaRec=null;const m2=document.getElementById('qlmic');if(m2){m2.innerHTML=MICI+' Tap to talk';m2.classList.remove('on')}});return}
 if(k==='note'){const t=qlS.txt;const U=snap();journal().push({id:nid(),d:today(),t:Date.now(),x:'🎤 '+t.slice(0,4000)});save();qaClose();render();U('Saved as a note in Mind › Journal');return}
 if(k==='fnote'){qlFoodNote(qaFood.txt);return}
 if(k==='add'){const U=snap(),n=qlApply(qlS.p.acts);save();render();
  if(qlS.p.food&&qlS.foodOn){const txt=qlS.p.food;if(n)toast(n+' logged');qaMode='voice';qaFood=null;qaRender();loadBigFoods().then(()=>{const B=bestHeard([txt]);qaFood={txt,items:B?B.items:parseSpokenFood(txt)};qaRender()});return}
  qaClose();U(n?n+' thing'+(n===1?'':'s')+' logged 🌱':'Nothing selected');return}},true);
document.addEventListener('change',e=>{const t=e.target;if(!qlS||!qlS.p)return;if(t.dataset.qli!=null)qlS.p.acts[+t.dataset.qli].on=t.checked;if(t.dataset.qlm!=null){const a=qlS.p.acts[+t.dataset.qlm];a.m=Math.max(1,Math.min(600,+t.value||1));a.on=true}if(t.matches('[data-qlf]'))qlS.foodOn=t.checked});
document.addEventListener('submit',e=>{if(e.target.id!=='qltype')return;e.preventDefault();const v=($('#qltxt').value||'').trim();if(v)qlHeard(v)});

/* ---------- the quick-log screen: just the + menu, for the widget, app shortcuts and a desktop window ---------- */
let qlOnly=false;
function qlOnlyStart(){qlOnly=true;document.body.classList.add('quickonly');qaOpen('menu')}
function qlOnlyStop(){qlOnly=false;document.body.classList.remove('quickonly');if(location.hash==='#quick')location.hash='#home';qaClose();render()}
{const _c=qaClose;qaClose=function(){const r=_c.apply(this,arguments);if(qlOnly)setTimeout(()=>{if(qlOnly&&$('#qa').hidden)qaOpen('menu')},60);return r}}
{const _q=qaRender;qaRender=function(){const r=_q.apply(this,arguments);try{if(qlOnly&&qaMode==='menu'&&!document.getElementById('qlonlyhead')){const b=$('#qabox');b&&b.insertAdjacentHTML('afterbegin',`<div id="qlonlyhead" class="row" style="gap:10px;align-items:center;flex-wrap:nowrap;margin-bottom:10px"><img src="img/art/sprig-wave.webp" alt="" style="width:56px;height:56px;object-fit:contain"><div style="flex:1"><b>Quick log</b><div class="lab">Log something and get on with your day.</div></div><button class="ghost" data-qlo="full">Open the app</button></div>`)}}catch(e){}return r}}
document.addEventListener('click',e=>{if(e.target.closest('[data-qlo=full]')){e.stopPropagation();qlOnlyStop()}},true);
function qlRoute(){const h=location.hash.slice(1),q=new URLSearchParams(location.search).get('q');const m=h.match(/^qa(say|workout|med)$/);
 if(h==='quick'||q==='quick'){setTimeout(qlOnlyStart,400);return}
 if(m||q){const k=m?m[1]:q;setTimeout(()=>{try{if(m)history.replaceState(null,'','#'+(typeof tab!=='undefined'&&tab?tab:'home'));}catch(e){}try{if(k==='say'){qaOpen('menu');const x=document.querySelector('#qabox [data-q=say]');x&&x.click()}else if(k==='workout'){go('workout')}else if(k==='med'){mindMode='med';go('mind')}else if(['water','voice','food','walk','weight','mood'].includes(k))qaOpen(k)}catch(e){}},450)}}
addEventListener('hashchange',qlRoute);setTimeout(qlRoute,0);
