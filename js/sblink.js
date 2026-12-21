/* Littlespring · Share with Storybound (optional, off by default).
   Storybound is Sebastian's separate quest/habit game. With this switch on, every save also writes a small,
   UNENCRYPTED note with only these facts for the last 3 days: workouts done (name and minutes), sleep (hours,
   bed and wake time) and names of recipes cooked. Nothing else from Littlespring goes in it.
     Web and PC: both apps live on bastion797.github.io, so the note sits in shared localStorage (SB_KEY).
     Android: the apps have separate storage, so LSExtras.sendStorybound hands the note to Storybound's
              app (an explicit broadcast to app.storybound; nothing happens if Storybound isn't installed).
   Turning the switch off removes the note. Storybound has its own switch and does nothing unless that is on too. */
const SB_KEY='littlespring.storybound.v1';
let sbLastNote='',sbTimer=0;
const sbOn=()=>!!(st&&st.settings&&st.settings.sbShare);
function sbFacts(d){
 const w=sessions().filter(s=>s.date===d).slice(0,12).map(s=>({id:String(s.id),n:String(s.routine||(s.cardio&&s.cardio.kind)||'Workout').slice(0,60),m:Math.round(+s.dur||(s.cardio&&+s.cardio.min)||0)}));
 const z=st.sleep.filter(x=>x.d===d).pop(),sl=z?{h:+z.h||0,bed:z.bed||'',wake:z.wake||''}:null;
 const ck=[...new Set(st.food.filter(f=>f.d===d&&f.rx).map(f=>String(f.bn||f.n).slice(0,60)))].slice(0,12);
 return{workout:w,sleep:sl,cook:ck}}
function sbNote(){const days={},n=new Date();for(let i=0;i<3;i++){const d=iso(new Date(n.getTime()-i*864e5));days[d]=sbFacts(d)}return{v:1,at:Date.now(),days}}
function sbShareNow(){
 if(!sbOn())return;
 let note;try{note=sbNote()}catch(e){return}
 const body=JSON.stringify(note.days);if(body===sbLastNote)return;sbLastNote=body;
 const json=JSON.stringify(note);
 try{localStorage.setItem(SB_KEY,json)}catch(e){}
 if(typeof NATIVE!=='undefined'&&NATIVE)nat('LSExtras','sendStorybound',{note:json}).catch(()=>{})}
function sbShare(){clearTimeout(sbTimer);sbTimer=setTimeout(sbShareNow,1200)}
function sbSet(on){st.settings.sbShare=!!on;sbLastNote='';if(on)sbShareNow();else{try{localStorage.removeItem(SB_KEY)}catch(e){}if(typeof NATIVE!=='undefined'&&NATIVE)nat('LSExtras','sendStorybound',{note:'{"v":1,"at":'+Date.now()+',"days":{}}'}).catch(()=>{})}save()}
function sbLinkHTML(){return`<div class="card" id="sbcard"><h3>🔗 Share with Storybound</h3>
 <label class="row" style="gap:8px;flex-wrap:nowrap"><input type="checkbox" id="sbshare" ${sbOn()?'checked':''} style="width:22px;min-height:22px"><span>Let Storybound tick its linked quests and potions when you work out, log sleep or cook a recipe here</span></label>
 <p class="lab" style="margin:6px 0 0">${sbOn()?'On. Storybound sees only your workouts (name and minutes), your sleep times and the names of recipes you cooked, for the last 3 days, on this device. Turn on the Littlespring link in Storybound’s Settings too.':'Off. Storybound can’t see anything from Littlespring. Only for people who also use the Storybound app.'}</p></div>`}
document.addEventListener('change',ev=>{const t=ev.target;if(t&&t.id==='sbshare'){sbSet(t.checked);render()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&sbOn())sbShareNow()});
