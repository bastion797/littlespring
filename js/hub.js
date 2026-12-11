/* Littlespring · Health hub: our own take on Health Connect, inside the app.
   Imports (Samsung Health, Google Fit Takeout, Fitbit, any CSV), Bluetooth heart rate, phone sensors
   (step counter + GPS walk tracker while the app is open, camera pulse check), one timeline, and export.
   All data stays on the phone. */
const HB=()=>st.hub||(st.hub={steps:{},hr:{},src:{}});
const stepGoal=()=>+st.settings.stepGoal||7000;
const stepsOn=d=>+(HB().steps[d||today()]||0);
const SRCN={samsung:'Samsung Health',gfit:'Google Fit',fitbit:'Fitbit',csv:'CSV file',phone:'This phone',ble:'Heart rate monitor',camera:'Camera pulse check',manual:'Typed in',hc:'Health Connect'};
const kgToU=kg=>st.settings.unit==='kg'?Math.round(kg*10)/10:Math.round(kg*2.20462*10)/10;

/* ---------- file import ---------- */
function csvRows(txt){const L=String(txt).replace(/^﻿/,'').split(/\r?\n/).filter(l=>l.trim());if(!L.length)return[];
 const split=l=>{const o=[];let c='',q=false;for(let i=0;i<l.length;i++){const ch=l[i];if(ch==='"'){if(q&&l[i+1]==='"'){c+='"';i++}else q=!q}else if(ch===','&&!q){o.push(c);c=''}else c+=ch}o.push(c);return o.map(s=>s.trim())};
 let hi=0;const f0=split(L[0]);if(L.length>1&&f0.length<=3&&split(L[1]).length>f0.length+1)hi=1;  // Samsung: first line is metadata
 const head=split(L[hi]).map(h=>h.toLowerCase().replace(/^com\.samsung\.[a-z_.]*?\.(?=[a-z_]+$)/,'').replace(/^.*\.(?=[a-z_]+$)/,'').trim());
 return L.slice(hi+1).map(l=>{const v=split(l),o={};head.forEach((h,i)=>{if(h&&o[h]==null)o[h]=v[i]});return o})}
/* Samsung times are UTC text plus a "UTC-0500" offset column */
function samTime(s,off){if(s==null||s==='')return null;if(/^\d{12,}$/.test(String(s)))return new Date(+s);const m=String(s).match(/^(\d{4})-(\d\d)-(\d\d)[ T](\d\d):(\d\d)(?::(\d\d))?/);if(!m)return null;
 let t=Date.UTC(+m[1],+m[2]-1,+m[3],+m[4],+m[5],+(m[6]||0));const o=String(off||'').match(/UTC([+-])(\d\d)(\d\d)/);if(o)t+=(o[1]==='-'?-1:1)*((+o[2])*60+(+o[3]))*6e4;return{local:new Date(t)}}
const isoU=dt=>dt.getUTCFullYear()+'-'+String(dt.getUTCMonth()+1).padStart(2,'0')+'-'+String(dt.getUTCDate()).padStart(2,'0');
const dOf=x=>x&&x.local?isoU(x.local):x instanceof Date?iso(x):null;
const pnum=v=>{const n=parseFloat(String(v==null?'':v).replace(/,/g,''));return isFinite(n)?n:null};
function anyDate(v){if(v==null||v==='')return null;v=String(v).trim();if(/^\d{12,13}$/.test(v)){return iso(new Date(+v))}let m=v.match(/^(\d{4})-(\d\d)-(\d\d)/);if(m)return m[1]+'-'+m[2]+'-'+m[3];m=v.match(/^(\d\d?)\/(\d\d?)\/(\d{2,4})/);if(m){const y=m[3].length===2?'20'+m[3]:m[3];return y+'-'+m[1].padStart(2,'0')+'-'+m[2].padStart(2,'0')}return null}
/* collect everything into a batch, then merge */
function newBatch(){return{steps:{},sleep:{},weight:{},hr:{},rhr:{},bp:[],n:0,src:{}}}
function addHR(B,d,v){if(!d||!(v>25&&v<230))return;const h=B.hr[d]||(B.hr[d]={n:0,s:0,min:999,max:0});h.n++;h.s+=v;h.min=Math.min(h.min,v);h.max=Math.max(h.max,v)}
function parseFile(name,txt,B){const nm=name.toLowerCase();let used=0;
 if(nm.endsWith('.json')){let J;try{J=JSON.parse(txt)}catch(e){return 0}const A=Array.isArray(J)?J:Array.isArray(J.data)?J.data:null;if(!A)return 0;
  A.forEach(r=>{if(!r||typeof r!=='object')return;
   if(/steps/.test(nm)&&r.dateTime!=null){const d=anyDate(r.dateTime);if(d){B.steps[d]=(B.steps[d]||0)+(+r.value||0);used++;B.src.steps='fitbit'}}
   else if(/resting_heart_rate/.test(nm)&&r.value){const d=anyDate(r.dateTime),v=+(r.value.value||r.value);if(d&&v>25){B.rhr[d]=Math.round(v);used++;B.src.hr='fitbit'}}
   else if(/^.*heart_rate/.test(nm)&&r.value&&r.value.bpm){const d=anyDate(r.dateTime);addHR(B,d,+r.value.bpm);used++;B.src.hr='fitbit'}
   else if(/weight/.test(nm)&&r.weight){const d=anyDate(r.date||r.dateTime||r.logDate);if(d){B.weight[d]=+r.weight;used++;B.src.weight='fitbit'}}
   else if(/sleep/.test(nm)&&r.dateOfSleep&&r.minutesAsleep){const d=anyDate(r.dateOfSleep);if(d){B.sleep[d]=Math.max(B.sleep[d]||0,+r.minutesAsleep/60);used++;B.src.sleep='fitbit'}}});return used}
 const R=csvRows(txt);if(!R.length)return 0;const H0=Object.keys(R[0]),has=k=>H0.includes(k);
 const sam=/samsung|shealth/.test(nm);const S=sam?'samsung':/daily activity metrics|daily summaries|fit/.test(nm)?'gfit':'csv';
 // Samsung daily steps
 if(sam&&/step_daily_trend/.test(nm)&&has('count')){const all={},mx={};R.forEach(r=>{const dt=r.day_time?new Date(+r.day_time):null,d=dt&&isFinite(dt)?isoU(dt):null,c=pnum(r.count);if(!d||c==null)return;used++;if(String(r.source_type)==='-2')all[d]=Math.max(all[d]||0,c);else mx[d]=Math.max(mx[d]||0,c)});Object.keys({...mx,...all}).forEach(d=>{B.steps[d]=all[d]!=null?all[d]:mx[d]});B.src.steps=S;return used}
 if(sam&&/sleep/.test(nm)&&!/stage|combined|snoring|goal/.test(nm)&&has('start_time')&&has('end_time')){R.forEach(r=>{const a=samTime(r.start_time,r.time_offset),b=samTime(r.end_time,r.time_offset);if(!a||!b)return;const h=(b.local-a.local)/36e5;if(h>0.5&&h<16){const d=dOf(b);B.sleep[d]=Math.max(B.sleep[d]||0,h);B.sleepT=B.sleepT||{};B.sleepT[d]=[a.local,b.local];used++}});B.src.sleep=S;return used}
 if(sam&&/heart_rate/.test(nm)&&has('heart_rate')){R.forEach(r=>{const a=samTime(r.start_time,r.time_offset);addHR(B,dOf(a),pnum(r.heart_rate));used++});B.src.hr=S;return used}
 if(sam&&/weight/.test(nm)&&has('weight')){R.forEach(r=>{const a=samTime(r.start_time,r.time_offset),w=pnum(r.weight);if(a&&w>20&&w<400){B.weight[dOf(a)]=w;used++}});B.weightUnit='kg';B.src.weight=S;return used}
 if(sam&&/blood_pressure/.test(nm)&&has('systolic')){R.forEach(r=>{const a=samTime(r.start_time,r.time_offset),s=pnum(r.systolic),di=pnum(r.diastolic);if(a&&s>60&&di>30){B.bp.push({d:dOf(a),v:Math.round(s),v2:Math.round(di),hr:pnum(r.pulse)||undefined});used++}});B.src.bp=S;return used}
 // Google Fit Takeout daily metrics: Date, Step count, Average/Min/Max heart rate
 if(has('date')&&(has('step count')||has('min heart rate (bpm)')||has('average heart rate (bpm)'))){R.forEach(r=>{const d=anyDate(r.date);if(!d)return;const c=pnum(r['step count']);if(c!=null){B.steps[d]=c;used++}const mn=pnum(r['min heart rate (bpm)']);if(mn){B.rhr[d]=Math.round(mn)}});B.src.steps='gfit';if(Object.keys(B.rhr).length)B.src.hr='gfit';return used}
 // generic CSV: a date column plus steps / weight / sleep hours / heart rate / blood pressure
 const dk=H0.find(h=>/^(date|day|datetime|time|timestamp|start_time|start|day_time)$/.test(h))||H0.find(h=>/date/.test(h));if(!dk)return 0;
 const find=re=>H0.find(h=>re.test(h));const sk=find(/^steps?$|step.?count|^count$/),wk=find(/weight/),slk=find(/sleep|asleep|hours/),hk=find(/resting|heart|pulse|bpm|^hr$/),sy=find(/systolic|^sys$/),dia=find(/diastolic|^dia$/);
 R.forEach(r=>{const d=anyDate(r[dk]);if(!d)return;if(sk&&pnum(r[sk])!=null){B.steps[d]=pnum(r[sk]);used++}if(wk&&pnum(r[wk])>20){B.weight[d]=pnum(r[wk]);used++}if(slk&&pnum(r[slk])>0){let h=pnum(r[slk]);if(h>24)h/=60;B.sleep[d]=h;used++}
  if(sy&&dia&&pnum(r[sy])>60){B.bp.push({d,v:Math.round(pnum(r[sy])),v2:Math.round(pnum(r[dia]))});used++}else if(hk&&pnum(r[hk])>25){B.rhr[d]=Math.round(pnum(r[hk]));used++}});
 if(wk&&/kg/.test(wk))B.weightUnit='kg';['steps','weight','sleep','hr','bp'].forEach(k=>{B.src[k]=B.src[k]||'csv'});return used}
async function readImport(files){const B=newBatch(),notes=[];
 for(const f of files){const nm=f.name||'file';
  if(/\.zip$/i.test(nm)){try{const JZ=await loadJSZip(),z=await JZ.loadAsync(f);for(const p of Object.keys(z.files)){const e=z.files[p];if(e.dir||!/\.(csv|json)$/i.test(p))continue;if(e._data&&e._data.uncompressedSize>60e6)continue;const t=await e.async('string');B.n+=parseFile(p.split('/').pop(),t,B)?1:0}}catch(e){notes.push('Couldn’t open '+nm)}continue}
  if(!/\.(csv|json|txt)$/i.test(nm)){notes.push('Skipped '+nm);continue}if(f.size>60e6){notes.push(nm+' is too big');continue}
  const t=await f.text();if(parseFile(nm,t,B))B.n++}
 return{B,notes}}
function applyImport(B){const S=HB(),out={steps:0,sleep:0,weight:0,hr:0,bp:0};const today0=today();
 Object.entries(B.steps).forEach(([d,c])=>{if(d>today0||!(c>=0))return;S.steps[d]=Math.round(c);(S.stepSrc||(S.stepSrc={}))[d]=(B.src.steps&&B.src.steps.s)||B.src.steps||'csv';out.steps++});
 Object.entries(B.sleep).forEach(([d,h])=>{if(d>today0||st.sleep.some(x=>x.d===d&&!x.src))return;st.sleep=st.sleep.filter(x=>x.d!==d);const T=B.sleepT&&B.sleepT[d],hm=x=>String(x.getUTCHours()).padStart(2,'0')+':'+String(x.getUTCMinutes()).padStart(2,'0');st.sleep.push({id:nid(),d,h:Math.round(h*10)/10,src:B.src.sleep||'csv',...(T?{bed:hm(T[0]),wake:hm(T[1])}:{})});out.sleep++});
 const isKg=B.weightUnit==='kg'||(B.weightUnit!=='lb'&&Object.values(B.weight).every(w=>w<150)&&st.settings.unit!=='kg'&&B.src.weight==='samsung');
 Object.entries(B.weight).forEach(([d,w])=>{if(d>today0||st.weights.some(x=>x.d===d)||(st.settings.wDel||[]).includes(d))return;st.weights.push({d,w:isKg?kgToU(w):Math.round(w*10)/10,src:B.src.weight});out.weight++});
 const V=H.vitals();Object.entries(B.hr).forEach(([d,h])=>{if(!h.n)return;S.hr[d]={avg:Math.round(h.s/h.n),min:h.min,max:h.max,src:B.src.hr}});
 Object.entries(B.rhr).forEach(([d,v])=>{if(V.some(x=>x.t==='hr'&&x.d===d))return;V.push({id:nid(),t:'hr',d,v,src:B.src.hr});out.hr++});
 Object.entries(B.hr).forEach(([d,h])=>{if(B.rhr[d]||V.some(x=>x.t==='hr'&&x.d===d)||h.n<20)return;V.push({id:nid(),t:'hr',d,v:h.min,src:B.src.hr,est:1});out.hr++});
 B.bp.forEach(x=>{if(V.some(y=>y.t==='bp'&&y.d===x.d&&y.v===x.v))return;V.push({id:nid(),t:'bp',...x,src:B.src.bp});out.bp++});
 Object.keys(B.src).forEach(k=>{S.src[k]={s:B.src[k],at:Date.now()}});st.weights.sort((a,b)=>a.d<b.d?-1:1);return out}

/* ---------- Bluetooth heart rate (standard Heart Rate service) ---------- */
const BLE={dev:null,ch:null,bpm:null,last:0,samples:[],sessT0:0};
async function bleConnect(){if(!navigator.bluetooth){toast('Bluetooth isn’t available in this browser. Use Chrome on Android.');return}
 try{const dev=await navigator.bluetooth.requestDevice({filters:[{services:['heart_rate']}]});BLE.dev=dev;dev.addEventListener('gattserverdisconnected',()=>{BLE.ch=null;BLE.bpm=null;hrPill();if(tab==='hub')render();toast('Heart rate monitor disconnected')});
  const srv=await dev.gatt.connect(),s=await srv.getPrimaryService('heart_rate'),ch=await s.getCharacteristic('heart_rate_measurement');BLE.ch=ch;BLE.samples=[];BLE.sessT0=Date.now();
  ch.addEventListener('characteristicvaluechanged',e=>{const v=e.target.value,fl=v.getUint8(0),bpm=fl&1?v.getUint16(1,true):v.getUint8(1);if(bpm>25&&bpm<240){BLE.bpm=bpm;BLE.last=Date.now();BLE.samples.push([Date.now(),bpm]);if(BLE.samples.length>20000)BLE.samples.shift();hrPill()}});
  await ch.startNotifications();toast('Connected to '+(dev.name||'heart rate monitor'));render()}catch(e){if(e&&e.name!=='NotFoundError')toast('Couldn’t connect: '+(e.message||e))}}
function bleStop(save){if(save!==false)bleSave();try{BLE.dev&&BLE.dev.gatt.connected&&BLE.dev.gatt.disconnect()}catch(e){}BLE.ch=null;BLE.bpm=null;hrPill()}
function bleSave(){const S=BLE.samples;if(S.length<20)return null;const v=S.map(x=>x[1]),avg=Math.round(v.reduce((a,b)=>a+b,0)/v.length),max=Math.max(...v),min=Math.min(...v),mins=Math.round((S[S.length-1][0]-S[0][0])/6e4);
 const L=HB().sess||(HB().sess=[]);L.push({d:today(),t:S[0][0],mins,avg,max,min,src:'ble'});if(L.length>300)L.shift();const h=HB().hr[today()]||{};HB().hr[today()]={avg:h.avg?Math.round((h.avg+avg)/2):avg,min:Math.min(h.min||999,min),max:Math.max(h.max||0,max),src:'ble'};BLE.samples=[];save();return{avg,max,mins}}
function hrPill(){let p=document.getElementById('hrpill');if(!BLE.ch){if(p)p.remove();return}if(!p){p=document.createElement('div');p.id='hrpill';p.setAttribute('role','status');p.style.cssText='position:fixed;top:calc(env(safe-area-inset-top) + 8px);right:10px;z-index:60;background:#e11d48;color:#fff;border-radius:99px;padding:4px 10px;font-weight:700;font-size:15px;box-shadow:0 2px 8px rgba(0,0,0,.25)';document.body.appendChild(p)}p.textContent='❤️ '+(BLE.bpm||'--')+' bpm'}

/* ---------- phone sensors: step counter + GPS walk tracker ---------- */
const WALK={on:false,t0:0,steps:0,dist:0,last:null,watch:null,mag:[],lastStep:0,iv:null,gps:false,motion:false};
function motionH(e){const a=e.accelerationIncludingGravity||e.acceleration;if(!a)return;const m=Math.sqrt((a.x||0)**2+(a.y||0)**2+(a.z||0)**2);const M=WALK.mag;M.push(m);if(M.length>25)M.shift();const avg=M.reduce((x,y)=>x+y,0)/M.length,now=Date.now();
 if(m>avg+1.6&&now-WALK.lastStep>300){WALK.lastStep=now;WALK.steps++}}
const hav=(a,b)=>{const R=6371e3,r=x=>x*Math.PI/180,dl=r(b.latitude-a.latitude),dn=r(b.longitude-a.longitude),h=Math.sin(dl/2)**2+Math.cos(r(a.latitude))*Math.cos(r(b.latitude))*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(h))};
/* stride from height: about 41% of height; used to estimate distance from steps */
const strideM=()=>{const p=prof(),h=+p.hcm||0;return h>120&&h<230?h*(p.sex==='f'?.413:.415)/100:.76};
const fmtDist=m=>st.settings.unit==='kg'?(m/1000).toFixed(2)+' km':(m/1609.34).toFixed(2)+' mi';
const stepDist=n=>fmtDist((+n||0)*strideM());
async function walkStart(gps){if(WALK.on)return;
 if(typeof NATIVE!=='undefined'&&NATIVE){try{const r=await nat('LSSteps','walkStart',{gps:!!gps,metric:st.settings.unit==='kg'});Object.assign(WALK,{on:true,nat:true,t0:Date.now(),steps:0,dist:0,gps:!!(r&&r.gps),motion:true});keepAwake(false);
  WALK.iv=setInterval(async()=>{try{const s=await nat('LSSteps','walkStatus');if(s.err&&!s.running){clearInterval(WALK.iv);WALK.on=false;toast('Walk tracker stopped: '+s.err);render();return}if(s.running){WALK.t0=+s.t0||WALK.t0;WALK.steps=+s.steps||0;WALK.dist=+s.m||0}else{clearInterval(WALK.iv);WALK.on=false;await natWalkResult()}const e=$('#walkst');if(e)e.innerHTML=walkStats()}catch(e){}},2000);render();toast('Walk started. You can lock your phone.')}catch(e){toast(String(e&&e.message||e))}return}try{if(typeof DeviceMotionEvent!=='undefined'&&DeviceMotionEvent.requestPermission){const r=await DeviceMotionEvent.requestPermission();if(r!=='granted')throw 0}}catch(e){}
 Object.assign(WALK,{on:true,t0:Date.now(),steps:0,dist:0,last:null,mag:[],lastStep:0,gps:!!gps,motion:false});window.addEventListener('devicemotion',e=>{WALK.motion=true},{once:true});window.addEventListener('devicemotion',motionH);
 if(gps&&navigator.geolocation)WALK.watch=navigator.geolocation.watchPosition(p=>{const c=p.coords;if(c.accuracy>40)return;if(WALK.last){const d=hav(WALK.last,c);if(d>3&&d<200)WALK.dist+=d}WALK.last=c},e=>{toast('Location is off, so distance won’t be tracked');WALK.gps=false},{enableHighAccuracy:true,maximumAge:5000});
 keepAwake(true);WALK.iv=setInterval(()=>{const e=$('#walkst');if(e)e.innerHTML=walkStats()},1000);render()}
function walkStats(){const m=Math.floor((Date.now()-WALK.t0)/6e4),s=Math.floor((Date.now()-WALK.t0)/1e3)%60,mi=WALK.dist/1609.34,u=st.settings.unit==='kg';
 return`<div class="sumg"><div><span class="lab">Time</span><b>${m}:${String(s).padStart(2,'0')}</b></div><div><span class="lab">Steps</span><b>${WALK.steps.toLocaleString()}</b></div>${`<div><span class="lab">Distance${WALK.gps?'':' (est.)'}</span><b>${WALK.gps?(u?(WALK.dist/1000).toFixed(2)+' km':mi.toFixed(2)+' mi'):stepDist(WALK.steps)}</b></div>`}</div>${!WALK.motion&&Date.now()-WALK.t0>4000?'<p class="lab" style="color:var(--warn)">No motion sensor readings yet. Steps may not count on this phone.</p>':''}`}
async function walkStopNat(){clearInterval(WALK.iv);try{await nat('LSSteps','walkStop')}catch(e){}WALK.on=false;setTimeout(natWalkResult,1500);setTimeout(natWalkResult,4000)}
async function natWalkResult(){try{const r=await nat('LSSteps','walkResult');const w=r&&r.walk;if(!w||!(+w.e>+w.s))return;const S=HB(),L=S.walks||(S.walks=[]);if(L.some(x=>x.t===+w.s))return;
 const d=iso(new Date(+w.s)),mins=Math.max(1,Math.round((+w.e-+w.s)/6e4)),steps=+w.steps||0,m=+w.m||Math.round(steps*strideM()),U=snap();
 const x=st.walks.find(y=>y.d===d);x?x.m+=mins:st.walks.push({d,m:mins});L.push({d,t:+w.s,mins,steps,m,...(w.gps?{gps:1}:{})});
 if(!(NS.steps&&NS.steps.permitted)&&steps){S.steps[d]=(S.steps[d]||0)+steps}save();render();U(`Walk saved: ${mins} min, ${steps.toLocaleString()} steps, ${fmtDist(m)}, ~${walkKcal({mins,m})} kcal`)}catch(e){}}
function walkStop(){if(!WALK.on)return;if(WALK.nat){walkStopNat();return}window.removeEventListener('devicemotion',motionH);if(WALK.watch!=null)navigator.geolocation.clearWatch(WALK.watch);clearInterval(WALK.iv);keepAwake(false);WALK.on=false;
 const mins=Math.round((Date.now()-WALK.t0)/6e4),U=snap(),d=today();if(WALK.steps>0&&!(typeof NS!=='undefined'&&NS.steps&&NS.steps.permitted)){HB().steps[d]=stepsOn(d)+WALK.steps;(HB().stepSrc||(HB().stepSrc={}))[d]='walk';(HB().src.steps={s:'phone',at:Date.now()})}
 if(mins>=1){const e=st.walks.find(w=>w.d===d);e?e.m+=mins:st.walks.push({d,m:mins})}const L=HB().walks||(HB().walks=[]);L.push({d,t:WALK.t0,mins,steps:WALK.steps,m:Math.round(WALK.dist)});if(L.length>300)L.shift();
 save();render();U(`Walk saved: ${mins} min${WALK.steps?', '+WALK.steps.toLocaleString()+' steps':''}, ~${walkKcal({mins,m:Math.round(WALK.dist)})} kcal`)}

/* ---------- camera pulse check (finger over the back camera and flash) ---------- */
const PULSE={on:false,stream:null,raf:0,vals:[],t0:0};
async function pulseStart(){if(PULSE.on)return;if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){toast('Camera not available');return}
 try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:320},height:{ideal:240}},audio:false});PULSE.stream=s;const tr=s.getVideoTracks()[0];try{await tr.applyConstraints({advanced:[{torch:true}]})}catch(e){}
  Object.assign(PULSE,{on:true,vals:[],t0:performance.now()});render();const v=$('#pvid');v.srcObject=s;await v.play();const c=document.createElement('canvas');c.width=40;c.height=30;const g=c.getContext('2d',{willReadFrequently:true});
  const loop=()=>{if(!PULSE.on)return;g.drawImage(v,0,0,40,30);const D=g.getImageData(0,0,40,30).data;let r=0,gr=0;for(let i=0;i<D.length;i+=4){r+=D[i];gr+=D[i+1]}r/=D.length/4;gr/=D.length/4;const t=performance.now()-PULSE.t0;PULSE.vals.push([t,r,gr]);
   const el=$('#pst');if(el){const left=Math.max(0,25-Math.floor(t/1000));el.textContent=r<120||gr>r*.85?'Cover the camera and flash fully with your fingertip.':`Hold still… ${left}s`}if(t>25000){pulseFinish();return}PULSE.raf=requestAnimationFrame(loop)};PULSE.raf=requestAnimationFrame(loop)}
 catch(e){toast('Camera permission is needed for the pulse check');pulseStop()}}
function pulseStop(){PULSE.on=false;cancelAnimationFrame(PULSE.raf);if(PULSE.stream){PULSE.stream.getTracks().forEach(t=>t.stop());PULSE.stream=null}}
function pulseBpm(V){const S=V.filter(x=>x[0]>3000);if(S.length<120)return null;const covered=S.filter(x=>x[1]>120&&x[2]<x[1]*.85).length/S.length;if(covered<.8)return null;
 const ys=S.map(x=>x[1]),w=Math.round(S.length/((S[S.length-1][0]-S[0][0])/1000)),sm=[];for(let i=0;i<ys.length;i++){let a=0,n=0;for(let j=Math.max(0,i-w);j<=Math.min(ys.length-1,i+w);j++){a+=ys[j];n++}sm.push(ys[i]-a/n)}
 const f=[];for(let i=2;i<sm.length-2;i++)f.push((sm[i-2]+sm[i-1]+sm[i]+sm[i+1]+sm[i+2])/5);const pk=[];const sd=Math.sqrt(f.reduce((a,b)=>a+b*b,0)/f.length);
 for(let i=1;i<f.length-1;i++){if(f[i]>f[i-1]&&f[i]>=f[i+1]&&f[i]>sd*.3){const t=S[i+2][0];if(!pk.length||t-pk[pk.length-1]>330)pk.push(t)}}if(pk.length<8)return null;
 const iv=[];for(let i=1;i<pk.length;i++)iv.push(pk[i]-pk[i-1]);iv.sort((a,b)=>a-b);const med=iv[Math.floor(iv.length/2)],good=iv.filter(x=>Math.abs(x-med)<med*.25).length/iv.length;if(good<.6)return null;const bpm=Math.round(60000/med);return bpm>=40&&bpm<=180?bpm:null}
let pulseRes=null;
function pulseFinish(){const bpm=pulseBpm(PULSE.vals);pulseStop();pulseRes=bpm?{bpm}:{fail:true};render()}

/* ---------- export ---------- */
function exportAll(){const day=today(),rows=[['date','steps','sleep_hours','resting_hr','avg_hr','weight_'+(st.settings.unit||'lb'),'kcal','protein_g','walk_min','mood']];
 const D=new Set([...Object.keys(HB().steps),...st.sleep.map(x=>x.d),...st.weights.map(x=>x.d),...st.food.map(x=>x.d),...Object.keys(HB().hr),...(st.vitals||[]).filter(x=>x.t==='hr').map(x=>x.d)]);
 [...D].filter(Boolean).sort().forEach(d=>{const F=st.food.filter(f=>f.d===d),r=(st.vitals||[]).find(x=>x.t==='hr'&&x.d===d),sl=st.sleep.find(x=>x.d===d),w=st.weights.find(x=>x.d===d),mo=(st.moods||[]).find(x=>x.d===d);
  rows.push([d,HB().steps[d]??'',sl?sl.h:'',r?r.v:'',HB().hr[d]?HB().hr[d].avg:'',w?w.w:'',F.length?Math.round(F.reduce((a,f)=>a+(+f.k||0),0)):'',F.length?Math.round(F.reduce((a,f)=>a+(+f.p||0),0)):'',st.walks.filter(x=>x.d===d).reduce((a,x)=>a+x.m,0)||'',mo&&mo.m||''])});
 const csv=rows.map(r=>r.map(v=>/[",\n]/.test(String(v))?'"'+String(v).replace(/"/g,'""')+'"':v).join(',')).join('\n');
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='littlespring-health-'+day+'.csv';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}

/* ---------- hub screen ---------- */
let hubMsg=null,hubDays=14;
function vHubPage(){if(!['over','stats','vitals','chal'].includes(hubMode))hubMode='over';$('#view').innerHTML=`<div class="wrap"><h1>${{over:'Health hub',stats:'Stats and reports',vitals:'Vitals',chal:'Challenges'}[hubMode]}</h1><div id="bodyc"></div></div>`;({over:vHub,stats:vStats,vitals:()=>{vVitals();$('#bodyc').insertAdjacentHTML('beforeend',doctorHTML())},chal:vChal}[hubMode])()}
function vHub(){const S=HB(),d=today(),sl=st.sleep.slice().sort((a,b)=>a.d<b.d?-1:1).pop(),W=wts(),lw=W[W.length-1],rh=(st.vitals||[]).filter(x=>x.t==='hr').sort((a,b)=>a.d<b.d?-1:1).pop(),sg=stepGoal(),sn=stepsOn(d);
 const days=[...Array(hubDays)].map((_,i)=>addD(d,-i));
 $('#bodyc').innerHTML=`<p class="mut" style="margin:0 0 10px">All your health data in one place, from this phone, your other apps and devices. Nothing leaves your phone.</p>
 <button class="pri wide" data-act="hubstats" style="margin:0 0 12px;min-height:56px;font-size:17px">📊 All my stats and reports</button>${natStepsHTML()}
 <div class="card"><div class="ex-top"><h3>Today</h3><span class="lab">${fmtDs(d)}</span></div>
 <div class="sumg" style="margin-top:6px"><div><span class="lab">Steps</span><b>${sn.toLocaleString()}</b><span class="lab">of ${sg.toLocaleString()} · ${stepDist(sn)}</span></div><div><span class="lab">Sleep</span><b>${sl&&sl.d===d?sl.h+' h':'—'}</b></div><div><span class="lab">Resting HR</span><b>${rh?rh.v:'—'}</b><span class="lab">${rh?fmtDs(rh.d):''}</span></div><div><span class="lab">Weight</span><b>${lw?esc(lw.w):'—'}</b><span class="lab">${lw?fmtDs(lw.d):''}</span></div></div>
 <div class="bar" style="margin-top:8px"><i style="width:${Math.min(100,sn/sg*100)}%;background:#10b981"></i></div>${burnHTML(d)}
 <label class="row lab" style="gap:6px;margin-top:8px;flex-wrap:nowrap">Daily step goal <input data-hubset="stepGoal" inputmode="numeric" value="${sg}" style="width:90px"></label></div>
 <div class="card"><h3>🚶 Track a walk</h3>${WALK.on?`<div id="walkst">${walkStats()}</div><button class="pri wide" data-act="walkstop" style="margin-top:8px">■ Stop and save</button><p class="lab" style="margin:6px 0 0">${WALK.nat?'Keeps tracking with the screen off. Stop it here or from the “Walk in progress” notification.':'Keep the app open with the screen on. Steps and distance stop counting if you switch apps or lock the phone.'}</p>`
  :`<p class="lab" style="margin:2px 0 8px">${typeof NATIVE!=='undefined'&&NATIVE?'Counts steps and, with GPS, distance. Keeps going with the screen locked; a “Walk in progress” notification shows while it runs.':'Counts steps with the phone’s motion sensor and, if you allow it, distance with GPS. Works while Littlespring is open.'}</p><div class="row" style="gap:6px"><button class="pri" data-act="walkgo" data-g="1">▶ Start with GPS</button><button data-act="walkgo" data-g="0">Steps only</button></div>`}
  ${(S.walks||[]).length?`<div class="lab" style="margin-top:8px">Last walk: ${(x=>`${fmtDs(x.d)} · ${x.mins} min · ${x.steps.toLocaleString()} steps · ${x.m?fmtDist(x.m):stepDist(x.steps)}${x.auto?' · auto':''} · ~${walkKcal(x)} kcal`)(S.walks[S.walks.length-1])}</div>`:''}</div>
 <div class="card"><h3>❤️ Heart rate</h3>
 ${BLE.ch?`<div class="row" style="justify-content:space-between;align-items:center"><b style="font-size:40px;color:#e11d48">${BLE.bpm||'--'}<span class="lab" style="font-size:16px"> bpm</span></b><button data-act="blestop">Disconnect and save</button></div><p class="lab" style="margin:4px 0 0">Live from ${esc(BLE.dev&&BLE.dev.name||'your monitor')}. It stays connected during workouts and yoga, shown in the top corner.</p>`
  :`<p class="lab" style="margin:2px 0 8px">Connect a chest strap or arm band that uses standard Bluetooth heart rate (Polar, Wahoo, Garmin HRM, Coospo and most others). Galaxy Watch needs a heart-rate broadcast app to show up here.</p><button class="pri" data-act="bleconn">Connect a heart rate monitor</button>`}
 <div style="border-top:1px solid var(--line);margin-top:12px;padding-top:10px"><b>Pulse check with your camera</b>
 ${PULSE.on?`<video id="pvid" playsinline muted style="width:80px;height:60px;border-radius:12px;object-fit:cover;display:block;margin:8px 0;background:#000"></video><p id="pst" class="lab">Starting…</p><button class="ghost" data-act="pulsex">Cancel</button>`
  :pulseRes?(pulseRes.bpm?`<div class="row" style="gap:10px;align-items:center;margin-top:6px"><b style="font-size:34px">${pulseRes.bpm}<span class="lab" style="font-size:15px"> bpm</span></b><button class="pri" data-act="pulsesave">Save as resting heart rate</button><button class="ghost" data-act="pulsego">Again</button></div>`:`<p class="lab" style="color:var(--warn)">Couldn’t get a steady reading. Rest your fingertip lightly over the back camera and flash, keep still, and try again.</p><button data-act="pulsego">Try again</button>`)
  :`<p class="lab" style="margin:2px 0 8px">Sit still, rest a fingertip over the back camera and flash for 25 seconds. A rough estimate, not a medical reading.</p><button data-act="pulsego">Start pulse check</button>`}</div></div>
 ${typeof hcCardHTML==='function'?hcCardHTML():''}<div class="card"><h3>📥 Import from other apps</h3>
 <details ${!Object.keys(S.src).length?'open':''}><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;justify-content:space-between"><b style="font-weight:600">Samsung Health</b><span class="mut">▾</span></summary>
 <ol class="lab" style="margin:0 0 8px;padding-left:20px;line-height:1.5"><li>In Samsung Health, tap ☰ or your profile, then ⚙ Settings.</li><li>Tap <b>Download personal data</b>, choose CSV if asked, then Download.</li><li>Open the Samsung Health folder it made in My Files. Select the files (or the whole set), then come back here and tap Choose files.</li></ol>
 <p class="lab" style="margin:0 0 8px">Brings in daily steps, sleep, heart rate, weight and blood pressure.</p></details>
 <details><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center;justify-content:space-between"><b style="font-weight:600">Google Fit, Fitbit or a spreadsheet</b><span class="mut">▾</span></summary>
 <p class="lab" style="margin:0 0 8px"><b>Google Fit:</b> takeout.google.com → Fit → export, then pick “Daily activity metrics.csv” (or the zip). <b>Fitbit:</b> fitbit.com → Settings → Data export, then pick the zip. <b>Any CSV:</b> a date column plus steps, weight, sleep hours, heart rate or blood pressure.</p></details>
 <input type="file" id="hubfile" multiple accept=".csv,.json,.zip,.txt,text/csv,application/json,application/zip" style="display:none"><button class="pri wide" data-act="hubpick">Choose files</button>
 ${hubMsg?`<p class="lab" style="margin:8px 0 0">${hubMsg}</p>`:''}
 ${Object.keys(S.src).length?`<div class="lab" style="margin-top:8px">Last imports: ${Object.entries(S.src).map(([k,v])=>`${esc(k)} from ${esc(SRCN[v.s]||v.s)} (${new Date(v.at).toLocaleDateString()})`).join(' · ')}</div>`:''}
 <p class="lab" style="margin:8px 0 0">Re-import any time; days you already have are updated, and things you typed in yourself are kept.</p></div>
 <div class="card"><div class="ex-top"><h3>📅 Timeline</h3><select data-hubset="hubDays" aria-label="Timeline length" style="width:auto">${[7,14,30,90].map(n=>`<option value="${n}" ${hubDays===n?'selected':''}>${n} days</option>`).join('')}</select></div>
 ${Object.keys(S.steps).length>1?`<div class="lab">Steps</div><svg id="stchart" class="chart" role="img" aria-label="Steps per day" style="width:100%;height:140px"></svg>`:''}
 ${Object.keys(S.steps).length?`<p class="lab" style="margin:4px 0 8px">All steps in the app: <b>${Object.values(S.steps).reduce((a,b)=>a+(+b||0),0).toLocaleString()}</b> over ${Object.keys(S.steps).length} days. This total is what the lifetime step badges count.</p>`:''}
 <div style="overflow-x:auto"><table style="font-size:14px"><thead><tr><th style="text-align:left">Day</th><th class="r">Steps</th><th class="r">Sleep</th><th class="r">HR</th><th class="r">Weight</th></tr></thead><tbody>
 ${days.map(x=>{const sl2=st.sleep.find(y=>y.d===x),w=st.weights.find(y=>y.d===x),r=(st.vitals||[]).find(y=>y.t==='hr'&&y.d===x),hh=S.hr[x];return`<tr><td>${fmtDs(x)}</td><td class="r">${S.steps[x]!=null?S.steps[x].toLocaleString()+'<br><span class="lab">'+stepDist(S.steps[x])+((S.stepSrc||{})[x]?' · '+esc(SRCN[S.stepSrc[x]]||({walk:'Walk tracker'})[S.stepSrc[x]]||S.stepSrc[x]):'')+'</span>':'—'}</td><td class="r">${sl2?sl2.h+'h':'—'}</td><td class="r">${r?r.v:hh?hh.avg+'<span class="lab"> avg</span>':'—'}</td><td class="r">${w?esc(w.w):'—'}</td></tr>`}).join('')}</tbody></table></div></div>
 <div class="card"><h3>📤 Export</h3><p class="lab" style="margin:2px 0 8px">Everything by day as a spreadsheet (CSV): steps, sleep, heart rate, weight, calories, protein, walking and mood. For a full backup of the app, use Me → Your data.</p><button data-act="hubexp">Download CSV</button></div>`;
 if(Object.keys(S.steps).length>1){const L=days.slice().reverse().filter(x=>S.steps[x]!=null).map(x=>({d:x,y:S.steps[x]}));regChart(()=>lineChart($('#stchart'),L,{lab:'steps',lo:0,goal:sg,color:'#10b981',empty:'Needs two days of steps'}))}
 if(PULSE.on){const v=$('#pvid');if(v&&PULSE.stream&&v.srcObject!==PULSE.stream){v.srcObject=PULSE.stream;v.play().catch(()=>{})}}}
V0.addEventListener('click',async ev=>{const b=ev.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='hubpick'){$('#hubfile').click();return}
 if(a==='walkgo'){walkStart(b.dataset.g==='1');return}if(a==='walkstop'){walkStop();return}
 if(a==='bleconn'){bleConnect();return}if(a==='blestop'){const r=bleSave();bleStop(false);render();if(r)toast(`Saved: avg ${r.avg} bpm, max ${r.max} over ${r.mins} min`);return}
 if(a==='pulsego'){pulseRes=null;pulseStart();return}if(a==='pulsex'){pulseStop();pulseRes=null;render();return}
 if(a==='pulsesave'){if(pulseRes&&pulseRes.bpm){const U=snap();H.vitals().push({id:nid(),t:'hr',d:today(),v:pulseRes.bpm,src:'camera'});pulseRes=null;save();render();U('Resting heart rate saved')}return}
 if(a==='hubexp'){exportAll();return}});
V0.addEventListener('change',async ev=>{const t=ev.target;
 if(t.id==='hubfile'&&t.files&&t.files.length){hubMsg='Reading files…';render();try{const{B,notes}=await readImport([...t.files]);const U=snap(),o=applyImport(B);save();
   const parts=[o.steps&&o.steps+' days of steps',o.sleep&&o.sleep+' nights of sleep',o.hr&&o.hr+' heart-rate days',o.weight&&o.weight+' weigh-ins',o.bp&&o.bp+' blood pressure readings'].filter(Boolean);
   hubMsg=parts.length?'✓ Imported '+parts.join(', ')+'.':'No health data found in those files. Pick the CSV or JSON files from the export (or the zip).';if(notes.length)hubMsg+=' '+esc(notes.join('. '))+'.';render();if(parts.length)U('Import done')}catch(e){hubMsg='Import failed: '+esc(e.message||e);render()}t.value='';return}
 if(t.dataset&&t.dataset.hubset){const k=t.dataset.hubset;if(k==='hubDays'){hubDays=+t.value||14;render();return}const v=Math.round(+String(t.value).replace(/[^\d]/g,''));if(v>0){st.settings[k]=v;save();render()}}});
addEventListener('pagehide',()=>{if(BLE.samples.length>20)bleSave()});
