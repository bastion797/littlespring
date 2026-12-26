/* Littlespring · Helpers, settings, exercise library and routines. Loaded in order by index.html; all files share one global scope. */
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clone=o=>JSON.parse(JSON.stringify(o));
const iso=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const today=()=>iso(new Date());
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const fmtD=s=>new Date(s+'T12:00').toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'});
// the day your week starts on (0 Sunday … 6 Saturday); Monday unless you pick another in Me › Settings
const WS=()=>{try{const v=st&&st.settings&&st.settings.weekStart;return v==null||v===''?1:(+v)%7}catch(e){return 1}};
const wkStart=s=>{const d=new Date(s+'T12:00');d.setDate(d.getDate()-(d.getDay()-WS()+7)%7);return iso(d)};
const yt=n=>'https://www.youtube.com/results?search_query='+encodeURIComponent(n+' exercise form');
const num=v=>{const n=parseFloat(v);return isFinite(n)?n:null};
const tgtTxt=e=>`${e.sets} × ${e.reps}${e.unit==='reps'?'':e.unit==='sec'?' sec':' '+e.unit}`;

/* ---------- exercise library: all chosen to go easy on the lower back ---------- */
const CATS=['Legs','Glutes & hips','Push','Pull','Arms','Core','Cardio','Warm-up','Stretch','Mobility','Yoga'];
const CATC={'Legs':'#2f5bea','Glutes & hips':'#8b5cf6','Push':'#e0569b','Pull':'#0ea5a4','Arms':'#f08a24','Core':'#d93b3b','Cardio':'#17875a','Warm-up':'#E0742C','Stretch':'#3B8C8C','Mobility':'#64748b','Yoga':'#2E7D52'};
const X=(cat,name,eq,sets,reps,unit,w,cue,note)=>({cat,name,eq,sets,reps,unit,weighted:w>0,w,cue,note:note||''});
const LIB=[
X('Legs','Goblet box squat','Dumbbell + bench',2,10,'reps',15,'Dumbbell at your chest, sit back to the bench, stand tall. Keep your chest up.'),
X('Legs','Split squat (hand on bench)','Bench',2,8,'per side',0,'Hold the bench for balance, drop the back knee straight down, torso upright.'),
X('Legs','Step-up onto bench','Bench',2,8,'per side',0,'Whole foot on the bench, push through the heel, step down slowly.','Use a low step first if the bench is tall.'),
X('Legs','Wall sit','Wall',2,30,'sec',0,'Back flat against the wall, knees over ankles, slide down only as far as feels good.'),
X('Legs','Dumbbell calf raise','Dumbbell',2,15,'reps',15,'Hold a dumbbell at your side, hold a wall with the other hand, rise onto toes, lower slowly.'),
X('Legs','Seated leg extension (band or machine)','Gym machine',2,12,'reps',30,'Sit tall against the pad, straighten the knees, lower slowly.','For the work gym.'),
X('Glutes & hips','Glute bridge','Floor',2,12,'reps',0,'On your back, knees bent, squeeze your hips up. Pause at the top.'),
X('Glutes & hips','Single-leg glute bridge','Floor',2,8,'per side',0,'One foot down, other knee pulled in, lift hips without twisting.'),
X('Glutes & hips','Hip thrust (back on bench)','Dumbbell + bench',2,10,'reps',15,'Upper back on the bench, dumbbell on hips, drive up, ribs down, chin tucked.'),
X('Glutes & hips','Side-lying leg raise','Floor',2,12,'per side',0,'Lie on your side, top leg straight, lift it slightly behind you.'),
X('Glutes & hips','Clamshell','Floor',2,12,'per side',0,'On your side, knees bent, heels together, open the top knee without rolling back.'),
X('Push','Dumbbell bench press','Dumbbells + bench',2,10,'reps',15,'Flat on the bench, feet planted, press both dumbbells up.'),
X('Push','Incline dumbbell press','Dumbbells + bench',2,10,'reps',15,'Bench on a low incline, press up and slightly back.'),
X('Push','Push-up (hands on bench)','Bench',2,8,'reps',0,'Hands on the bench, body in one line, lower your chest to the edge.','Squeeze glutes so the lower back does not sag.'),
X('Push','Seated dumbbell shoulder press','Dumbbells + bench',2,10,'reps',10,'Bench upright, back against it, press overhead without arching.'),
X('Push','Seated lateral raise','Dumbbells + bench',2,12,'reps',5,'Sit tall, raise dumbbells out to shoulder height, lower slowly.'),
X('Pull','Chest-supported row','Dumbbells + bench',2,10,'reps',15,'Bench on incline, chest down on it, row both dumbbells toward your hips.'),
X('Pull','Single-arm row (hand on bench)','Dumbbell + bench',2,10,'per side',15,'One knee and hand on the bench, back flat, pull the dumbbell to your hip.'),
X('Pull','Chest-supported rear-delt fly','Dumbbells + bench',2,12,'reps',5,'Chest on the incline bench, arms out wide like wings, squeeze shoulder blades.'),
X('Pull','Incline Y-raise','Dumbbells + bench',2,10,'reps',3,'Chest on the incline bench, raise light dumbbells in a Y shape.'),
X('Pull','Lat pulldown','Gym machine',2,10,'reps',50,'Sit tall, pull the bar to your upper chest, do not lean way back.','For the work gym.'),
X('Arms','Seated dumbbell curl','Dumbbells + bench',2,12,'reps',10,'Sit tall, elbows by your sides, no swinging.'),
X('Arms','Seated hammer curl','Dumbbells + bench',2,12,'reps',10,'Palms facing each other, elbows still.'),
X('Arms','Lying triceps extension','Dumbbells + bench',2,12,'reps',10,'Lie on the bench, arms up, bend elbows to lower dumbbells beside your head.'),
X('Arms','Seated overhead triceps extension','Dumbbell + bench',2,12,'reps',10,'Bench upright, one dumbbell in both hands, lower behind your head.'),
X('Core','Dead bug','Floor',2,6,'per side',0,'Lower opposite arm and leg slowly. Lower back stays gently pressed to the floor.'),
X('Core','Bird dog','Floor',2,6,'per side',0,'On hands and knees, reach opposite arm and leg, keep hips level.'),
X('Core','Side plank (knees)','Floor',2,20,'sec',0,'Knees bent, hips lifted in a straight line.'),
X('Core','Plank on bench','Bench',2,20,'sec',0,'Forearms on the bench, body straight, squeeze glutes.','Hands raised makes it easier on the back than a floor plank.'),
X('Core','Suitcase hold','Dumbbell',2,30,'per side',20,'Stand tall holding one dumbbell at your side. Do not lean.'),
X('Cardio','Brisk walk','None',1,20,'min',0,'A pace where you can talk but not sing.'),
X('Cardio','March in place','None',1,5,'min',0,'Knees up, arms swinging. Good warm-up or rest-day movement.'),
X('Cardio','Bench step-ups (steady pace)','Bench',3,60,'sec',0,'Alternate legs at a steady rhythm.'),
X('Cardio','Stationary bike','Gym machine',1,15,'min',0,'Easy to moderate effort, sit upright.','For the work gym.'),
X('Mobility','Cat-cow','Floor',1,8,'reps',0,'On hands and knees, slowly round then gently arch the back.'),
X('Mobility','Child’s pose','Floor',1,30,'sec',0,'Sit hips back toward heels, arms forward, breathe.'),
X('Mobility','Knee-to-chest stretch','Floor',1,30,'per side',0,'On your back, hug one knee in gently.'),
X('Mobility','Half-kneeling hip flexor stretch','Floor',1,30,'per side',0,'One knee down, tuck the pelvis, shift forward gently.'),
X('Mobility','Lying hamstring stretch','Floor',1,30,'per side',0,'On your back, one leg up, hold behind the thigh.'),
X('Push','Neutral-grip dumbbell press','Dumbbells + bench',2,10,'reps',15,'Lie on the bench, palms facing each other, press up. Often kinder to shoulders and wrists.'),
X('Push','Wall push-up','Wall',2,10,'reps',0,'Hands on a wall at chest height, body straight, bend elbows to bring your chest in.'),
X('Legs','Chair squat','Chair',2,10,'reps',0,'Feet hip-width in front of a sturdy chair. Sit back until you lightly touch it, then stand tall. Chest up, knees over toes.'),
X('Pull','Prone Y raise','Floor',2,10,'reps',0,'Lie face down, arms overhead in a Y with thumbs up. Squeeze your shoulder blades and lift your arms a few inches. Keep your neck long.'),
X('Legs','Hamstring bridge (heels on bench)','Bench',2,10,'reps',0,'On your back, heels on the bench, lift your hips. Works the backs of the legs without bending the knees much.'),
X('Legs','Seated knee extension (no weight)','Bench',2,12,'per side',0,'Sit tall on the bench, slowly straighten one knee, pause, lower.'),
X('Cardio','Seated marching','Bench',1,3,'min',0,'Sit tall and march your knees up and down, swinging your arms. Easy on knees and feet.'),
X('Mobility','Seated thoracic rotation','Bench',1,6,'per side',0,'Sit tall, arms crossed on your chest, slowly turn your upper body side to side.'),
X('Mobility','Ankle circles','None',1,10,'per side',0,'Seated, lift one foot and draw slow circles in both directions.'),
X('Mobility','Wrist and forearm stretch','None',1,30,'per side',0,'Arm straight, gently pull the fingers back, then down. No bouncing.'),
X('Warm-up','Arm circles','None',1,30,'sec',0,'Arms out to the sides at shoulder height. Small circles forward, growing bigger, then switch direction halfway.'),
X('Warm-up','Shoulder rolls','None',1,30,'sec',0,'Stand tall, arms relaxed. Roll your shoulders up, back and down in slow circles.'),
X('Warm-up','Hip circles','None',1,30,'sec',0,'Hands on hips, feet hip-width. Draw slow, small circles with your hips, then switch direction.'),
X('Warm-up','Standing torso rotation','None',1,30,'sec',0,'Feet planted, arms bent in front of your chest. Turn your upper body gently side to side. Hips stay facing forward.'),
X('Warm-up','Leg swings (wall support)','Wall',1,20,'per side',0,'One hand on a wall. Swing the outside leg gently forward and back, small at first. Stand tall, no back arching.'),
X('Warm-up','Bodyweight hip hinge','None',1,40,'sec',0,'Hands on hips, soft knees. Push your hips back with a flat back, then stand tall and squeeze your glutes.'),
X('Warm-up','Sit-to-stand','Chair',1,45,'sec',0,'Sit on the front of a chair or bench, feet flat. Stand up without using your hands, then sit down slowly.'),
X('Warm-up','Pelvic tilt','Floor',1,40,'sec',0,'On your back, knees bent. Gently flatten your lower back into the floor, then relax. Small and slow.'),
X('Warm-up','Standing knee hug','None',1,30,'sec',0,'Stand tall, lift one knee and hug it toward your chest for a breath. Alternate sides. Hold a wall if needed.'),
X('Stretch','Standing quad stretch (wall)','Wall',1,30,'per side',0,'One hand on a wall. Bend one knee and hold that ankle behind you. Knees side by side, hips tucked.'),
X('Stretch','Standing calf stretch (wall)','Wall',1,30,'per side',0,'Hands on a wall, one foot back with the heel down and the leg straight. Lean in until the calf stretches.'),
X('Stretch','Doorway chest stretch','Wall',1,30,'sec',0,'Forearms on each side of a doorway, elbows at shoulder height. Step one foot through until the chest opens.'),
X('Stretch','Cross-body shoulder stretch','None',1,30,'per side',0,'Bring one straight arm across your chest and hold it above the elbow with the other hand. Shoulders down.'),
X('Stretch','Overhead triceps stretch','None',1,30,'per side',0,'Reach one hand down your upper back and gently press that elbow with the other hand. Ribs stay down.'),
X('Stretch','Neck side stretch','None',1,20,'per side',0,'Sit or stand tall. Tip one ear toward that shoulder and let the other shoulder relax down. Never force it.'),
X('Stretch','Seated figure-4 stretch','Chair',1,30,'per side',0,'Sit tall on a chair. Cross one ankle over the other knee and lean forward with a long back.'),
X('Stretch','Seated hamstring stretch','Chair',1,30,'per side',0,'Sit near the front of a chair, one leg straight with the heel down. Hinge forward with a flat back.'),
X('Stretch','Upper back stretch','None',1,30,'sec',0,'Clasp your hands in front at chest height and push them away, rounding the upper back gently. Breathe into it.'),
X('Yoga','Mountain pose','None',1,30,'sec',0,"Stand tall, feet hip-width, arms relaxed by your sides. Lengthen the crown of your head up and breathe slowly."),
X('Yoga','Standing side bend','None',1,20,'per side',0,"Reach one arm overhead and lean gently to the opposite side. Keep both feet grounded and hips level."),
X('Yoga','Half forward fold','None',1,30,'sec',0,"Soft knees, hinge at the hips and rest your hands on your thighs or shins. Keep your back long, not rounded."),
X('Yoga','Low lunge','Floor',1,30,'per side',0,"Back knee down on a soft surface, front knee over the ankle. Lift your chest and sink your hips forward gently."),
X('Yoga','Warrior II','None',1,30,'per side',0,"Wide stance, front knee bent over the ankle, back leg straight. Arms reach out at shoulder height, gaze over the front hand."),
X('Yoga','Tree pose (wall support)','Wall',1,30,'per side',0,"Stand next to a wall for balance. Rest one foot on the opposite ankle or calf, never on the knee. Hands at your chest."),
X('Yoga','Puppy pose','Floor',1,30,'sec',0,"From hands and knees, walk your hands forward and lower your chest toward the floor, hips over knees."),
X('Yoga','Thread the needle','Floor',1,30,'per side',0,"From hands and knees, slide one arm under your chest and rest that shoulder and cheek down. Breathe into the upper back."),
X('Yoga','Sphinx pose','Floor',1,30,'sec',0,"Lie on your stomach, elbows under shoulders, forearms down. Lift your chest gently. Skip it if your lower back pinches."),
X('Yoga','Bridge pose','Floor',1,20,'sec',0,"On your back, knees bent, feet flat. Press through your feet and lift your hips. Keep your ribs down, no arching."),
X('Yoga','Reclined figure-4','Floor',1,30,'per side',0,"On your back, cross one ankle over the opposite knee and gently pull the bottom thigh toward you."),
X('Yoga','Supine twist','Floor',1,30,'per side',0,"On your back, knees bent, let both knees fall to one side. Arms out wide, shoulders stay down."),
X('Yoga','Happy baby','Floor',1,30,'sec',0,"On your back, hold the outsides of your feet with knees wide toward your armpits. Rock gently side to side."),
X('Yoga','Reclined bound angle','Floor',1,60,'sec',0,"On your back, soles of the feet together and knees falling open. Support the knees with pillows if needed."),
X('Yoga','Legs up the wall','Wall',1,120,'sec',0,"Lie with your hips near a wall and rest your legs up it. Arms relaxed, breathe slowly."),
X('Yoga','Easy seat breathing','Floor',1,60,'sec',0,"Sit cross-legged on a cushion, spine tall, hands on knees. Breathe in for 4, out for 6."),
X('Yoga','Savasana','Floor',1,180,'sec',0,"Lie flat on your back, arms by your sides, palms up. Let your whole body go heavy and simply rest.")];
const LBY=Object.fromEntries(LIB.map(e=>[e.name,e]));
const EQUIP=[['dumbbells','Dumbbells'],['bench','Bench'],['machines','Gym machines']];
const myEq=()=>Array.isArray(st.settings.equip)?st.settings.equip:['dumbbells','bench'];
const eqNeeds=e=>{const q=String(e.eq||'').toLowerCase(),n=[];if(q.includes('dumbbell'))n.push('dumbbells');if(q.includes('bench'))n.push('bench');if(q.includes('machine'))n.push('machines');return n};
const eqOK=e=>!e||eqNeeds(e).every(x=>myEq().includes(x));
const fromLib=n=>({id:nid(),...clone(LBY[n])});
const ROUTINES=[
{g:'Full body',name:'Full Body A',mins:30,desc:'Your starting plan: squat, press, row, bridge, core.',ex:['Goblet box squat','Dumbbell bench press','Chest-supported row','Glute bridge','Dead bug']},
{g:'Full body',name:'Full Body B',mins:30,desc:'Same muscles, different moves. Alternate with A.',ex:['Split squat (hand on bench)','Incline dumbbell press','Single-arm row (hand on bench)','Hip thrust (back on bench)','Bird dog']},
{g:'Full body',name:'Full Body C',mins:35,desc:'Adds shoulders and a carry-style core hold.',ex:['Step-up onto bench','Push-up (hands on bench)','Chest-supported row','Seated dumbbell shoulder press','Suitcase hold','Side plank (knees)']},
{g:'Full body',name:'Full Body D',mins:35,desc:'Neutral-grip pressing and hamstring work. Easy on shoulders and back.',ex:['Goblet box squat','Neutral-grip dumbbell press','Single-arm row (hand on bench)','Hamstring bridge (heels on bench)','Suitcase hold','Dead bug']},
{g:'Split',name:'Upper Body',mins:35,desc:'Chest, back, shoulders and arms, all seated or supported.',ex:['Dumbbell bench press','Chest-supported row','Seated dumbbell shoulder press','Chest-supported rear-delt fly','Seated dumbbell curl','Lying triceps extension']},
{g:'Split',name:'Lower Body & Core',mins:35,desc:'Legs and glutes without loading the spine.',ex:['Goblet box squat','Step-up onto bench','Hip thrust (back on bench)','Dumbbell calf raise','Dead bug','Side plank (knees)']},
{g:'Split',name:'Push Day',mins:30,desc:'Chest, shoulders and triceps, all with back support.',ex:['Dumbbell bench press','Incline dumbbell press','Seated dumbbell shoulder press','Seated lateral raise','Seated overhead triceps extension','Plank on bench']},
{g:'Split',name:'Pull Day',mins:30,desc:'Back, rear shoulders and biceps. Great for posture.',ex:['Chest-supported row','Single-arm row (hand on bench)','Chest-supported rear-delt fly','Incline Y-raise','Seated hammer curl','Seated dumbbell curl']},
{g:'Split',name:'Leg Day',mins:30,desc:'Squat, lunge, hinge and calves without a barbell on your back.',ex:['Goblet box squat','Split squat (hand on bench)','Hip thrust (back on bench)','Hamstring bridge (heels on bench)','Dumbbell calf raise','Wall sit']},
{g:'Split',name:'Arms & Shoulders',mins:25,desc:'A seated pump session for arms and shoulders.',ex:['Seated dumbbell curl','Lying triceps extension','Seated hammer curl','Seated overhead triceps extension','Seated lateral raise','Chest-supported rear-delt fly']},
{g:'Back-friendly',name:'Back-Friendly Strength',mins:30,desc:'Every move keeps the spine supported or neutral.',ex:['Goblet box squat','Chest-supported row','Neutral-grip dumbbell press','Glute bridge','Bird dog','Side plank (knees)']},
{g:'Back-friendly',name:'Glutes & Core for Back Support',mins:25,desc:'Strong glutes and core take load off the lower back.',ex:['Glute bridge','Clamshell','Side-lying leg raise','Bird dog','Dead bug','Suitcase hold']},
{g:'Back-friendly',name:'Sore Back Day',mins:20,desc:'Seated or lying down only, for days the back is grumpy.',ex:['Seated dumbbell shoulder press','Chest-supported row','Seated lateral raise','Seated knee extension (no weight)','Seated marching','Glute bridge']},
{g:'Core',name:'Core Strength',mins:15,desc:'Anti-twist and anti-arch core work that protects the back.',ex:['Dead bug','Bird dog','Side plank (knees)','Plank on bench','Suitcase hold']},
{g:'Core',name:'Walk & Core',mins:30,desc:'A brisk walk, then a short core finisher.',ex:['Brisk walk','Dead bug','Bird dog','Side plank (knees)']},
{g:'Short on time',name:'Quick 15',mins:15,desc:'Four moves, two sets. Better than skipping.',ex:['Goblet box squat','Push-up (hands on bench)','Chest-supported row','Bird dog']},
{g:'Short on time',name:'Cardio Burst',mins:15,desc:'Gets the heart rate up with low back stress.',ex:['March in place','Bench step-ups (steady pace)','Wall sit','Plank on bench']},
{g:'Short on time',name:'Upper Body Express',mins:10,desc:'Three upper-body moves in ten minutes.',ex:['Push-up (hands on bench)','Chest-supported row','Seated lateral raise']},
{g:'Short on time',name:'Lower Body Express',mins:10,desc:'Three lower-body moves in ten minutes.',ex:['Goblet box squat','Glute bridge','Dumbbell calf raise']},
{g:'Short on time',name:'Step Circuit',mins:20,desc:'Low-impact moves that keep the heart rate up.',ex:['March in place','Bench step-ups (steady pace)','Wall sit','Seated marching','Plank on bench']},
{g:'Work gym',name:'Work Gym Full Body',mins:30,desc:'For the gym after work, if machines are free.',ex:['Stationary bike','Seated leg extension (band or machine)','Lat pulldown','Incline dumbbell press','Dead bug']},
{g:'Work gym',name:'Work Gym Upper',mins:30,desc:'Machines and dumbbells for the upper body.',ex:['Lat pulldown','Incline dumbbell press','Chest-supported row','Seated lateral raise','Seated hammer curl']},
{g:'Work gym',name:'Work Gym Lower',mins:30,desc:'Bike warm-up, then legs and glutes.',ex:['Stationary bike','Seated leg extension (band or machine)','Goblet box squat','Hip thrust (back on bench)','Dumbbell calf raise']},
{g:'No equipment',name:'Bodyweight Full Body',mins:25,desc:'No weights needed: a chair, a wall and some floor space.',ex:['Chair squat','Wall push-up','Prone Y raise','Glute bridge','Bird dog','Side plank (knees)']},
{g:'No equipment',name:'Bodyweight Quick 15',mins:15,desc:'Four moves, no equipment. Do it anywhere.',ex:['Chair squat','Wall push-up','Glute bridge','Dead bug']},
{g:'No equipment',name:'Bodyweight Lower & Core',mins:20,desc:'Legs, glutes and core with just a chair and a wall.',ex:['Chair squat','Wall sit','Glute bridge','Single-leg glute bridge','Clamshell','Dead bug']},
{g:'No equipment',name:'Bodyweight Upper & Back',mins:20,desc:'Pushing, posture and core with no weights.',ex:['Wall push-up','Prone Y raise','Bird dog','Side plank (knees)','Plank on bench']},
{g:'Recovery',name:'Back Care & Mobility',mins:20,desc:'For sore days or rest days. Gentle and slow.',ex:['Cat-cow','Bird dog','Dead bug','Glute bridge','Knee-to-chest stretch','Child’s pose']},
{g:'Recovery',name:'Hips & Hamstrings Stretch',mins:15,desc:'Tight hips and hamstrings often feed lower back pain.',ex:['Half-kneeling hip flexor stretch','Lying hamstring stretch','Clamshell','Knee-to-chest stretch','Child’s pose']},
{g:'Recovery',name:'Desk Worker Reset',mins:12,desc:'Undo a day of sitting: wrists, upper back, hips and ankles.',ex:['Seated thoracic rotation','Wrist and forearm stretch','Neck side stretch','Ankle circles','Half-kneeling hip flexor stretch','Cat-cow','Child’s pose']},
{g:'Recovery',name:'Full Body Stretch',mins:15,desc:'A head-to-toe stretch for rest days or after cardio.',ex:['Neck side stretch','Cross-body shoulder stretch','Overhead triceps stretch','Doorway chest stretch','Upper back stretch','Standing quad stretch (wall)','Standing calf stretch (wall)','Seated hamstring stretch','Seated figure-4 stretch']},
{g:'Yoga',name:'Morning wake-up yoga',mins:10,desc:'Gentle standing poses to wake up the body.',ex:['Mountain pose','Standing side bend','Half forward fold','Low lunge','Warrior II','Tree pose (wall support)','Cat-cow','Child’s pose']},
{g:'Yoga',name:'Back relief yoga',mins:14,desc:'Slow floor poses that ease a stiff lower back.',ex:['Cat-cow','Child’s pose','Thread the needle','Sphinx pose','Reclined figure-4','Supine twist','Bridge pose','Happy baby','Savasana']},
{g:'Yoga',name:'Bedtime wind-down yoga',mins:13,desc:'Calm, restful poses to get ready for sleep.',ex:['Easy seat breathing','Puppy pose','Child’s pose','Supine twist','Happy baby','Reclined bound angle','Legs up the wall','Savasana']},
{g:'Yoga',name:'Desk break yoga',mins:5,desc:'Five minutes, standing, no mat needed.',ex:['Mountain pose','Standing side bend','Half forward fold','Tree pose (wall support)']}];
const DEF_PLAN={name:ROUTINES[0].name,rest:60,warmup:'5 min: march in place, arm circles, then 10 slow sit-to-stands from the bench.',ex:ROUTINES[0].ex.map(fromLib)};
const DEF_SET={unit:'lb',target:1,goal:null,lastBackup:null,kcalT:null,protT:null,days:[],rtime:'16:00',phase:1,phaseAt:null,phaseSnooze:0,rot:null,voice:true,badgesSeen:null};

let libAllEq=false,st,draft=null,tab='home',range='3m',libMode='routines',libCat='All',libQ='',swapIdx=null;
const LS='wlog_v1',LSD='wlog_draft';
let storageOK=true;
// 15.53: which set of data is open (js/startover.js). Photos, medical records and the sync base live in databases named after it; '' = the original.
const LS_SLOT=(()=>{try{return JSON.parse(localStorage.getItem('ls_slot'))||''}catch(e){return''}})();
function lsDb(n,slot=LS_SLOT){return slot?n+'~'+slot:n}
const NUMSET=['stepGoal','brkEvery','windMin','drinkLim','outGoal','carbT','sugarT','fatT','fiberT','naT','cafT','kcalT','kcalLo','protT','goal','target','budget','waterGoal','walkGoal','fastGoal','treatEvery','treatKcal','medLen','medVol','medBell','cookEvery','phase','lastBackup','lastAutoBk','apSnooze'];
function cleanSettings(S){S=S&&typeof S==='object'&&!Array.isArray(S)?S:{};NUMSET.forEach(k=>{if(S[k]==null||S[k]==='')return;const v=+S[k];S[k]=isFinite(v)?v:null});if(!['lb','kg'].includes(S.unit))delete S.unit;if(S.theme&&!['auto','light','dark'].includes(S.theme))delete S.theme;return S}
function normalize0(o){o=o?clone(o):{};o.settings=cleanSettings(o.settings);if(o.logs&&typeof o.logs==='object')Object.values(o.logs).forEach(a=>Array.isArray(a)&&a.forEach(x=>{if(x&&!x.pain&&x.back!=null)x.pain={'Lower back':x.back}}));return{plan:o.plan&&Array.isArray(o.plan.ex)?o.plan:clone(DEF_PLAN),settings:{...DEF_SET,...(o.settings||{})},weights:Array.isArray(o.weights)?o.weights:[],walks:Array.isArray(o.walks)?o.walks:[],logs:o.logs&&typeof o.logs==='object'?o.logs:{},routines:Array.isArray(o.routines)?o.routines:[],recipes:Array.isArray(o.recipes)?o.recipes:[],mealPlan:o.mealPlan&&typeof o.mealPlan==='object'?o.mealPlan:{},grocery:Array.isArray(o.grocery)?o.grocery:[],meals:Array.isArray(o.meals)?o.meals:[],food:Array.isArray(o.food)?o.food:[],waist:Array.isArray(o.waist)?o.waist:[],sleep:Array.isArray(o.sleep)?o.sleep:[],receipts:Array.isArray(o.receipts)?o.receipts:[],water:o.water&&typeof o.water==='object'&&!Array.isArray(o.water)?o.water:{},moods:Array.isArray(o.moods)?o.moods:[],journal:Array.isArray(o.journal)?o.journal:[],yogaFlows:Array.isArray(o.yogaFlows)?o.yogaFlows.filter(f=>f&&Array.isArray(f.ex)).map(f=>({id:String(f.id||''),name:String(f.name||'My flow'),desc:String(f.desc||''),ex:f.ex.map(String)})):[],medit:Array.isArray(o.medit)?o.medit:[],grat:Array.isArray(o.grat)?o.grat:[],treats:Array.isArray(o.treats)?o.treats:[],vitals:Array.isArray(o.vitals)?o.vitals.filter(x=>x&&typeof x==='object'&&/^\d{4}-\d\d-\d\d$/.test(x.d)&&isFinite(+x.v)).map(x=>({id:String(x.id||nid()),t:String(x.t).slice(0,12),d:x.d,v:+x.v,...(x.v2!=null?{v2:+x.v2||0}:{}),...(x.hr!=null?{hr:+x.hr||0}:{}),...(x.name?{name:String(x.name).slice(0,40)}:{}),...(x.unit?{unit:String(x.unit).slice(0,15)}:{}),...(x.src?{src:String(x.src).slice(0,12)}:{})})):[],meds:Array.isArray(o.meds)?o.meds.filter(m=>m&&m.name).map(m=>({id:String(m.id||nid()),name:String(m.name).slice(0,60),dose:String(m.dose||'').slice(0,40),when:Array.isArray(m.when)?m.when.filter(s=>['am','mid','pm','bed'].includes(s)):['am'],since:/^\d{4}-\d\d-\d\d$/.test(m.since)?m.since:null,...(m.off?{off:true}:{})})):[],medLog:o.medLog&&typeof o.medLog==='object'&&!Array.isArray(o.medLog)?o.medLog:{},checkups:Array.isArray(o.checkups)?o.checkups.filter(c=>c&&c.k&&c.name).map(c=>({k:String(c.k).slice(0,20),name:String(c.name).slice(0,50),mo:Math.max(1,Math.min(120,Math.round(+c.mo)||12)),last:/^\d{4}-\d\d-\d\d$/.test(c.last)?c.last:null,...(c.skip?{skip:true}:{})})):[],ecard:o.ecard&&typeof o.ecard==='object'&&!Array.isArray(o.ecard)?Object.fromEntries(Object.entries(o.ecard).filter(([k,v])=>/^[a-z0-9]{1,12}$/.test(k)).map(([k,v])=>[k,String(v).slice(0,300)])):{},habits:o.habits&&typeof o.habits==='object'&&!Array.isArray(o.habits)?o.habits:{},habitList:Array.isArray(o.habitList)?o.habitList.filter(x=>x&&x.name).map(x=>({id:String(x.id||nid()),name:String(x.name).slice(0,50)})):[],hub:o.hub&&typeof o.hub==='object'&&!Array.isArray(o.hub)?{...o.hub,hcAt:+o.hub.hcAt||0,steps:o.hub.steps&&typeof o.hub.steps==='object'?Object.fromEntries(Object.entries(o.hub.steps).filter(([d,v])=>/^\d{4}-\d\d-\d\d$/.test(d)&&isFinite(+v)).map(([d,v])=>[d,Math.max(0,Math.round(+v))])):{},hr:o.hub.hr&&typeof o.hub.hr==='object'?Object.fromEntries(Object.entries(o.hub.hr).filter(([d,v])=>/^\d{4}-\d\d-\d\d$/.test(d)&&v&&isFinite(+v.avg)).map(([d,v])=>[d,{avg:Math.round(+v.avg),min:Math.round(+v.min)||0,max:Math.round(+v.max)||0,src:String(v.src||'').slice(0,10)}])):{},src:o.hub.src&&typeof o.hub.src==='object'?Object.fromEntries(Object.entries(o.hub.src).filter(([k,v])=>/^[a-z]{1,10}$/.test(k)&&v).map(([k,v])=>[k,{s:String(v.s||'').slice(0,10),at:+v.at||0}])):{},sess:Array.isArray(o.hub.sess)?o.hub.sess.slice(-300).filter(x=>x&&typeof x==='object').map(x=>({d:String(x.d).slice(0,10),t:+x.t||0,mins:+x.mins||0,avg:+x.avg||0,max:+x.max||0,min:+x.min||0,src:'ble'})):[],walks:Array.isArray(o.hub.walks)?o.hub.walks.slice(-300).filter(x=>x&&typeof x==='object').map(x=>({d:String(x.d).slice(0,10),t:+x.t||0,mins:+x.mins||0,steps:+x.steps||0,m:+x.m||0,...(x.auto?{auto:1}:{}),...(x.run?{run:true}:{})})):[]}:{steps:{},hr:{},src:{}},backProg:o.backProg&&typeof o.backProg==='object'&&+o.backProg.wk>=1?{start:String(o.backProg.start||'').slice(0,10),wk:Math.min(8,Math.round(+o.backProg.wk)),since:+o.backProg.since||0,...(o.backProg.done?{done:String(o.backProg.done).slice(0,10)}:{}),...(o.backProg.msg?{msg:String(o.backProg.msg).slice(0,200)}:{})}:null,symptoms:Array.isArray(o.symptoms)?o.symptoms.filter(x=>x&&x.k&&/^\d{4}-\d\d-\d\d$/.test(x.d)).map(x=>({id:String(x.id||nid()),d:x.d,k:String(x.k).slice(0,30),sev:Math.min(3,Math.max(1,Math.round(+x.sev)||1))})):[],challenges:Array.isArray(o.challenges)?o.challenges.filter(x=>x&&x.k&&/^\d{4}-\d\d-\d\d$/.test(x.start)).map(x=>({id:String(x.id||nid()),k:String(x.k).slice(0,12),start:x.start,...(x.end?{end:String(x.end).slice(0,10),ok:!!x.ok}:{})})):[],myFoods:Array.isArray(o.myFoods)?o.myFoods.filter(f=>Array.isArray(f)&&f[0]).slice(-300).map(f=>[String(f[0]).slice(0,90),String(f[1]||'1 serving').slice(0,40),Math.max(0,Math.round(+f[2]||0)),Math.max(0,Math.round((+f[3]||0)*10)/10),'Pantry',Math.max(0,+f[5]||0)||100,0,Array.isArray(f[7])?f[7].slice(0,6).map(v=>v==null||!isFinite(+v)?null:Math.max(0,+v)):0]):[],fast:o.fast&&typeof o.fast==='object'&&Array.isArray(o.fast.hist)?o.fast:{start:null,hist:[]}}}
// keep everything else the app stores (garden, badge log, ...) instead of dropping it on load, sync and restore
function normalize(o){const n=normalize0(o),src=o&&typeof o==='object'&&!Array.isArray(o)?clone(o):{};Object.keys(src).forEach(k=>{if(!(k in n)&&!/^(__proto__|constructor|prototype)$/.test(k))n[k]=src[k]});
 if(n.garden!=null&&(typeof n.garden!=='object'||Array.isArray(n.garden)))delete n.garden;else if(n.garden){const g=n.garden;['own','placed','looks','fresh'].forEach(k=>{if(!Array.isArray(g[k]))g[k]=[]});if(!g.spot||typeof g.spot!=='object'||Array.isArray(g.spot))g.spot={};if(!g.ev||typeof g.ev!=='object')g.ev={};g.spent=+g.spent||0;g.bonus=+g.bonus||0}
 return n}
function lsGet(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}}
function lsSet(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}
function save(){if(!lsSet(LS,st)){storageOK=false;$('#sync').textContent='Not saving: use Backup on the Me tab'}if(typeof sbShare==='function')sbShare()}
function toast(t){const e=$('#toast'),u=$('#undo');if(u&&!u.hidden)u.hidden=true;e.textContent=t;e.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>e.classList.remove('show'),2400)}
const sessions=()=>Object.values(st.logs).flat().sort((a,b)=>b.t-a.t);

