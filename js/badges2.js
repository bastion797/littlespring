/* Littlespring · Badges for newer features (12.72), and Privacy rows for data that was missing from “What’s stored”.
   No badge for fasting on purpose: Littlespring doesn't reward eating less. No badge for sick or injured days. */
{const _bs=badgeStats;badgeStats=function(c){const x=_bs.apply(this,arguments);try{
 x.exps=(st.experiments||[]).filter(e=>e.status==='done').length;
 x.nightsT=(st.nights||[]).length;
 x.steady=(st.sleep||[]).filter(s=>{if(typeof slOff!=='function')return false;const o=slOff(s.d);return o&&Math.abs(o.bed)<=30&&Math.abs(o.wake)<=30}).length;
 x.words=(st.moods||[]).filter(m=>Array.isArray(m.w)&&m.w.length).length;
 x.pmE=(st.moods||[]).filter(m=>m.pe).length;
 x.friendsN=(st.friends||[]).length;
 x.cheers=(st.settings.fcheers||[]).length;
 x.fchalN=(st.fchal||[]).filter(c=>c.end&&c.end<today()).length;
 x.lessons=Object.keys((st.learn&&st.learn.done)||{}).length;x.checks=(st.hunger||[]).filter(h=>h.k!=='more').length;x.keepWk=typeof mtWeeksIn==='function'?mtWeeksIn():0;
 const M=st.mindNotes||{};x.tnotes=['th','ps'].reduce((a,k)=>a+((M[k]&&M[k].notes)||[]).length,0);
}catch(e){}return x}}
BFAM.push(
 ['lab','special','📓',['Curious','Scientist','Head of the lab'],n=>n===1?'Finish an experiment in Dewey’s lab notebook':`Finish ${n} experiments`,'exps',[1,3,10]],
 ['night','sleep','🌛','Night watch',n=>n===1?'Track a night with night mode':`Track ${n} nights with night mode`,'nightsT',[1,7,30,100]],
 ['steady','sleep','🛏️','Steady sleeper',n=>`Go to bed and get up within 30 minutes of your usual times on ${n} nights`,'steady',[7,30,100]],
 ['words','mind','📝','Name it',n=>n===1?'Pick a word for how you feel':`Pick a word for how you feel on ${n} days`,'words',[1,10,50,100]],
 ['pme','mind','☀️','Afternoon check',n=>`Rate your afternoon energy on ${n} days`,'pmE',[7,30,100]],
 ['tn','mind','🧠','Showing up',n=>n===1?'Write notes from a therapy or psychiatry visit':`Write notes from ${n} therapy or psychiatry visits`,'tnotes',[1,10,25]],
 ['fr2','special','💚',['First friend','Small circle','Garden party'],n=>n===1?'Add a friend':`Add ${n} friends`,'friendsN',[1,3,5]],
 ['cheer','special','🎉','Cheerleader',n=>n===1?'Send a friend a cheer':`Send ${n} cheers`,'cheers',[1,10,50]],
 ['learn','mind','🌱',['First lesson','Curious mind','Lifelong learner'],n=>n===1?'Read one of Dewey’s lessons':`Read ${n} of Dewey’s lessons`,'lessons',[1,7,21]],
 ['sos','mind','💚','Checked in',n=>n===1?'Use Help right now once':`Use Help right now ${n} times`,'checks',[1,10,50]],
 ['keep','body','⚖️','Steady keeper',n=>`Stay in your maintenance range ${n} weeks in a row`,'keepWk',[4,12,26,52]],
 ['fch','chal','🏆','Better together',n=>n===1?'Finish a challenge with friends':`Finish ${n} challenges with friends`,'fchalN',[1,5,10]]);
Object.assign(BHOW,{lessons:'Lessons you’ve opened in Mind › Lessons or on Home.',checks:'Hunger checks and cravings you rode out in Help right now.',keepWk:'Weeks in a row where your weekly average weight was inside your maintenance range.',exps:'Experiments you finished all 14 days of. Stopping early is fine, it just doesn’t count here.',nightsT:'Nights the Android app tracked with night mode on.',
 steady:'Nights within 30 minutes of your usual bedtime and wake-up, once you have a couple of weeks of sleep logged.',words:'Days you picked at least one word for your mood.',
 pmE:'Days you rated your energy in the afternoon.',tnotes:'Notes you saved in Mind › Therapy. The notes stay private, only the count is used.',
 friendsN:'Friends you’ve added by QR code or link.',cheers:'Cheers you’ve sent to friends.',fchalN:'Challenges with friends that have ended.'});
/* Privacy: newer data in “What’s stored” so it can be seen, exported and deleted */
if(typeof PRIV!=='undefined'){const add=r=>{if(!PRIV.some(x=>x[0]===r[0]))PRIV.push(r)};
 add(['therapy','🧠','Therapy and psychiatry notes','Session and visit notes, and things to bring up',()=>['th','ps'].reduce((a,k)=>a+(((st.mindNotes||{})[k]||{}).notes||[]).length+(((st.mindNotes||{})[k]||{}).items||[]).length,0),o=>({mindNotes:o.mindNotes}),()=>{st.mindNotes={}}]);
 add(['night','🌛','Night mode and snore clips','Nights tracked with the smart alarm, saved snore clips and your own alarm sound',()=>(st.nights||[]).length,o=>({nights:o.nights}),()=>{(st.nights||[]).forEach(n=>(n.clips||[]).forEach(c=>{try{nat('LSExtras','clipDelete',{f:c.f})}catch(e){}}));try{if(st.settings.alarmName){nat('LSExtras','alarmSoundClear').catch(()=>{});delete st.settings.alarmName}}catch(e){}st.nights=[]}]);
 add(['water','💧','Water','Glasses of water and the times you drank them',()=>Object.keys(st.water||{}).length,o=>({water:o.water,waterT:o.waterT}),()=>{st.water={};st.waterT={}}]);
 add(['hunger','💚','Hunger checks, cravings and food noise','From Help right now: how hungry you were, what you felt, and how strong cravings and food noise were',()=>(st.hunger||[]).length,o=>({hunger:o.hunger}),()=>{st.hunger=[]}]);
 add(['learn','🌱','Lessons','Which of Dewey’s lessons you read and your answers',()=>Object.keys((st.learn&&st.learn.done)||{}).length,o=>({learn:o.learn}),()=>{st.learn={}}]);
 add(['lab','📓','Experiments','Dewey’s lab notebook',()=>(st.experiments||[]).length,o=>({experiments:o.experiments}),()=>{st.experiments=[]}]);
 add(['friends','💚','Friends','Friends’ cards, cheers and shared challenges',()=>(st.friends||[]).length+(st.fchal||[]).length,o=>({friends:o.friends,fchal:o.fchal}),()=>{st.friends=[];st.fchal=[];delete st.settings.fcheers;delete st.settings.finbox}]);
 add(['days','📅','Day notes','Rest, sick and injured days, and your answers to Dewey’s questions',()=>Object.keys(st.dayStatus||{}).length+Object.keys(st.dayFlags||{}).length,o=>({dayStatus:o.dayStatus,dayFlags:o.dayFlags}),()=>{st.dayStatus={};st.dayFlags={}}]);
 add(['wx','☀️','Weather history','Daily weather from the forecast, used in Connections',()=>(st.wxDays&&typeof st.wxDays==='object'?Object.keys(st.wxDays).length:0),o=>({wxDays:o.wxDays}),()=>{delete st.wxDays}]);}
