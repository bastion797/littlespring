/* Littlespring · Health Connect (Android app only): read steps, weight, sleep, heart rate, blood pressure
   and walks/runs that Samsung Health, your watch or other apps save there. Read-only, stays on the phone. */
const HCT=['steps','weight','sleep','heartRate','restingHeartRate','bloodPressure','workouts'];
const HCS={st:null,busy:false,last:null};
const hcOK=()=>NATIVE&&hasPl('Health');
async function hcStatus(){if(!hcOK())return null;try{const a=await nat('Health','isAvailable');if(!a||!a.available)return HCS.st={avail:false,why:a&&a.reason};const c=await nat('Health','checkAuthorization',{read:HCT,write:[]});const got=(c&&c.readAuthorized)||[];return HCS.st={avail:true,on:got.length>0,got}}catch(e){return HCS.st={avail:false,why:String(e&&e.message||e)}}}
const dOfISO=s=>iso(new Date(s));
async function hcSync(manual){if(!hcOK()||HCS.busy)return;HCS.busy=true;hcPaint();
 try{const end=new Date(),start=new Date(Date.now()-30*864e5),R={startDate:start.toISOString(),endDate:end.toISOString()},B=newBatch(),got=(HCS.st&&HCS.st.got)||HCT;
  const rd=async t=>{if(!got.includes(t))return[];try{const r=await nat('Health','readSamples',{dataType:t,...R,limit:5000});return(r&&r.samples)||[]}catch(e){return[]}};
  // steps per day (aggregated, so phone + watch aren't double counted)
  if(got.includes('steps')){try{const r=await nat('Health','queryAggregated',{dataType:'steps',...R,bucket:'day',aggregation:'sum'});((r&&r.samples)||[]).forEach(x=>{const d=dOfISO(x.startDate);if(x.value>0)B.steps[d]=Math.round(x.value)})}catch(e){}B.src.steps='hc'}
  (await rd('weight')).forEach(x=>{if(x.value>20)B.weight[dOfISO(x.startDate)]=x.value});if(Object.keys(B.weight).length){B.src.weight='hc';B.weightUnit='kg'}
  const sl=await rd('sleep'),nights={};sl.forEach(x=>{if(x.sleepState&&!['asleep','rem','deep','light'].includes(x.sleepState))return;const d=dOfISO(x.endDate),a=new Date(x.startDate),b=new Date(x.endDate),n=nights[d]||(nights[d]={m:0,a,b});n.m+=(b-a)/6e4;if(a<n.a)n.a=a;if(b>n.b)n.b=b});
  Object.entries(nights).forEach(([d,n])=>{if(n.m>=120){B.sleep[d]=n.m/60;(B.sleepT||(B.sleepT={}))[d]=[new Date(n.a.getTime()-n.a.getTimezoneOffset()*6e4),new Date(n.b.getTime()-n.b.getTimezoneOffset()*6e4)]}});if(Object.keys(nights).length)B.src.sleep='hc';
  (await rd('heartRate')).forEach(x=>addHR(B,dOfISO(x.startDate),x.value));(await rd('restingHeartRate')).forEach(x=>{if(x.value>25)B.rhr[dOfISO(x.startDate)]=Math.round(x.value)});B.src.hr='hc';
  (await rd('bloodPressure')).forEach(x=>{if(x.systolic>60&&x.diastolic>30)B.bp.push({d:dOfISO(x.startDate),v:Math.round(x.systolic),v2:Math.round(x.diastolic)})});if(B.bp.length)B.src.bp='hc';
  const out=applyImport(B);
  // walks, runs and hikes from your watch or other apps
  let wk=0;if(got.includes('workouts')){try{const r=await nat('Health','queryWorkouts',{...R,limit:200});const S=HB(),seen=S.hcw||(S.hcw=[]);((r&&r.workouts)||[]).forEach(w=>{if(!/walking|running|hiking|runningTreadmill|wheelchair/.test(w.workoutType))return;const k=w.startDate;if(seen.includes(k))return;const d=dOfISO(w.startDate),mins=Math.round((+w.duration||0)/60);if(mins<5)return;seen.push(k);
   const x=st.walks.find(y=>y.d===d);x?x.m+=mins:st.walks.push({d,m:mins});const L=S.walks||(S.walks=[]);L.push({d,t:new Date(w.startDate).getTime(),mins,steps:Math.round((+w.totalDistance||mins*80)/0.75),m:Math.round(+w.totalDistance||0),src:'hc',run:/running/.test(w.workoutType)});wk++});if(seen.length>600)seen.splice(0,seen.length-600)}catch(e){}}
  HB().hcAt=Date.now();save();HCS.last=Date.now();
  const n=out.steps+out.weight+out.sleep+out.hr+out.bp+wk;if(manual)toast(n?`From Health Connect: ${[out.steps&&out.steps+(out.steps===1?' day':' days')+' of steps',out.weight&&out.weight+(out.weight===1?' weigh-in':' weigh-ins'),out.sleep&&out.sleep+(out.sleep===1?' night':' nights')+' of sleep',out.hr&&'heart rate',out.bp&&out.bp+(out.bp===1?' blood pressure reading':' blood pressure readings'),wk&&wk+(wk===1?' walk':' walks')].filter(Boolean).join(', ')}`:'Up to date with Health Connect');if(['hub','body','home'].includes(tab))render()}
 catch(e){if(manual)toast('Couldn’t read Health Connect right now')}finally{HCS.busy=false;hcPaint()}}
async function hcConnect(){try{const a=await nat('Health','isAvailable');if(!a||!a.available){toast('Health Connect isn’t set up on this phone. Install “Health Connect” from the Play Store, then try again.');return}
 await nat('Health','requestAuthorization',{read:HCT,write:[]});await hcStatus();if(HCS.st&&HCS.st.on){st.settings.hcOn=true;save();hcSync(true)}else toast('No access was given. You can try again any time.');hcPaint()}catch(e){toast('Couldn’t open Health Connect')}}
function hcCardHTML(){if(!NATIVE)return'';if(!hasPl('Health'))return typeof natOldHTML==='function'?natOldHTML('❤️ Health Connect'):'';const S=HCS.st;
 const on=S&&S.on&&st.settings.hcOn!==false;
 return`<div class="card" id="hccard"><h3>❤️ Health Connect</h3>
 <p class="lab" style="margin:4px 0 10px">${S&&S.avail===false?'Health Connect isn’t available on this phone yet. On Android 14 and newer it’s built in; on older phones install “Health Connect” from the Play Store.':on?`Reading steps, weight, sleep, heart rate, blood pressure and walks from Samsung Health, your watch and other apps. Read-only: Littlespring never writes there. Last read: ${HB().hcAt?ago(HB().hcAt):'not yet'}.`:'Bring in steps, weight, sleep, heart rate, blood pressure and walks from Samsung Health, Galaxy Watch, Fitbit, Google Fit and other apps, automatically. Read-only, and it stays on your phone.'}</p>
 ${on?`<div class="row" style="gap:8px;flex-wrap:wrap"><button class="pri" data-act="hcsync" ${HCS.busy?'disabled':''}>${HCS.busy?'Reading…':'Update now'}</button><button data-act="hcperm">Choose what to share</button><button class="ghost" data-act="hcoff">Stop reading</button></div>`
 :S&&S.avail===false?'':`<button class="pri" data-act="hcon">Connect Health Connect</button>`}</div>`}
function hcPaint(){const el=document.getElementById('hccard');if(el)el.outerHTML=hcCardHTML()}
V0.addEventListener('click',async e=>{const b=e.target.closest('[data-act]');if(!b||!/^hc/.test(b.dataset.act))return;const a=b.dataset.act;
 if(a==='hcon'){hcConnect();return}if(a==='hcsync'){hcSync(true);return}
 if(a==='hcperm'){try{await nat('Health','openHealthConnectSettings')}catch(x){}return}
 if(a==='hcoff'){st.settings.hcOn=false;save();hcPaint();toast('Stopped reading Health Connect. To remove access fully, use Choose what to share.');return}});
// read on open and when coming back to the app (at most every 30 minutes)
async function hcAuto(){if(!hcOK()||st.settings.hcOn===false)return;await hcStatus();if(HCS.st&&HCS.st.on&&Date.now()-(HB().hcAt||0)>30*6e4)hcSync(false);hcPaint()}
setTimeout(hcAuto,3000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')hcAuto()});
