/* Littlespring · Getting started guide, Help page, and hold-Sprig-for-help.
   "Show me" takes you to the right page and Sprig points at the thing to tap. */

// Dewey's moves: idle talk wave point cheer read think sleep popin. Still pictures when motion is turned off.
const buddyArt=m=>`img/art/buddy-${m}${typeof RM==='function'&&RM()?'-poster':''}.webp`;
const BUDDY_IMG=buddyArt('idle'),BUDDY='Dewey';
// Sleeping time: from your bedtime (Mind → Habits → Evening wind-down, 11 PM if not set) until 6 AM
let lsNight=()=>{const b=(typeof bedT==='function'?bedT():'23:00').split(':').map(Number),bt=b[0]*60+b[1],n=new Date(),now=n.getHours()*60+n.getMinutes(),span=(360-bt+1440)%1440||1440;return (now-bt+1440)%1440<span};
let buddyNight=()=>lsNight();
// Talking poses for each part of the app (art pack 11). Only poses listed here are used; the rest fall back to the plain talk.
const BUDDY_HAVE=new Set(['talk-body','talk-eat','talk-garden','talk-hub','talk-me','talk-mind','talk-sleepy','talk-train']);
const TALKAREA={home:'',workout:'train',plan:'train',library:'train',history:'train',progress:'train',timer:'train',food:'eat',meals:'eat',body:'body',mind:'mind',hub:'hub',report:'hub',me:'me',help:'me',changes:'me',garden:'garden'};
function talkPose(){const v=buddyNight()?'talk-sleepy':TALKAREA[typeof tab!=='undefined'?tab:'home']?'talk-'+TALKAREA[tab]:'';return v&&BUDDY_HAVE.has(v)?v:'talk'}
const TEACH={workout:'workout',plan:'plan',library:'plan',history:'progress',progress:'progress',timer:'timer',food:'food',meals:'mealplan','meals:grocery':'grocery','meals:recipes':'mealplan','meals:cook':'mealplan',
 'body:weight':'weight','body:sleep':'sleep','body:yoga':'yoga','body:back':'care','body:care':'care','body:photos':'photos','mind:med':'meditate','mind:mood':'mood','mind:habits':'habits','mind:grat':'journal','mind:notes':'journal',
 hub:'stats','hub:over':'walk',report:'stats',garden:'garden',me:'settings',help:'workout',home:'water'};
function teachImg(P){if(P&&P.art)return`img/art/teach-${P.art}.webp`;const m=P&&P.m?Object.values(P.m)[0]:null,k=P?(m?P.p+':'+m:P.p):null;const t=(k&&TEACH[k])||(P&&TEACH[P.p]);return t?`img/art/teach-${t}.webp`:BUDDY_IMG}
/* ---------- finding and pointing at things ---------- */
// sel: a CSS selector, or 'text:Heading' to find a heading/summary/label by its words (opens a closed section if needed)
// 13.1: text matches ignore emoji (the app draws them as pictures, so they're not in the text) and spacing, and also
// match the words in the app's language
const gsNorm=x=>String(x||'').replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu,'').replace(/\s+/g,' ').trim().toLowerCase();
// the same words in the app's language: the dictionary keeps some headings with their emoji, so compare without them
let gsTrC=null,gsTrL='';
function gsTr(raw){if(typeof I18N==='undefined'||!I18N)return[];if(gsTrL!==I18L||!gsTrC){gsTrL=I18L;gsTrC=new Map();for(const [k,v] of Object.entries(I18N)){if(typeof v!=='string'||k.length>80)continue;const nk=gsNorm(k);if(nk&&!gsTrC.has(nk))gsTrC.set(nk,gsNorm(v))}}
 const n=gsNorm(raw),out=[];if(gsTrC.has(n))out.push(gsTrC.get(n));else for(const [k,v] of gsTrC){if(k.startsWith(n)&&k.length-n.length<=2){out.push(v);break}}return out}
function gsFind(sel){if(!sel)return null;let el;
 if(sel.startsWith('text:')){const raw=sel.slice(5),W=[...new Set([gsNorm(raw),gsNorm(typeof t==='function'?t(raw):raw),...gsTr(raw)])].filter(Boolean);
  el=[...document.querySelectorAll('#view summary, #view h1, #view h2, #view h3, #view b, #view button')].find(e=>{const x=gsNorm(e.textContent);return W.some(w=>x.startsWith(w))});
  if(!el)return null;const d=el.closest('details');if(d&&!d.open)d.open=true;if(el.tagName==='SUMMARY')return el.parentElement;if(el.tagName==='BUTTON')return el;return el.closest('.card,details,form')||el}
 // several choices ("a,b"): the first one that's actually showing, e.g. Home's Today tiles on a phone, the Today panel on a big screen
 let L=[];try{L=[...document.querySelectorAll(sel)]}catch(e){}el=L.find(x=>{const r=x.getBoundingClientRect();return r.width>1&&r.height>1})||L[0]||null;if(!el)return null;const d=el.closest('details');if(d&&!d.open)d.open=true;
 if(el.matches('input'))return el.closest('.card,form')||el;return el}
function gsClear(){document.querySelectorAll('.gs-hl').forEach(e=>e.classList.remove('gs-hl'));const c=document.getElementById('gscoach');if(c)c.remove()}
function gsCoach(text,el,img){gsClear();if(el){el.classList.add('gs-hl');el.scrollIntoView({block:'center',behavior:'smooth'})}
 const c=document.createElement('div');c.id='gscoach';c.setAttribute('role','status');
 c.innerHTML=`<img src="${img||(el?buddyArt('point'):buddyArt(talkPose()))}" alt="" class="gscoach-sprig"><div class="gscoach-b"><p>${typeof t==='function'?t(text):text}</p><div class="row" style="gap:6px;justify-content:flex-end;flex-wrap:nowrap"><button data-gs="help">More help</button><button class="pri" data-gs="ok">Got it</button></div></div>`;
 document.body.appendChild(c)}
document.addEventListener('click',e=>{const b=e.target.closest('#gscoach [data-gs]');if(!b)return;const k=b.dataset.gs;gsClear();if(k==='help')go('help')});
addEventListener('hashchange',()=>setTimeout(()=>{const c=document.getElementById('gscoach');if(c&&c.dataset.h!==location.hash)gsClear()},0));
// a place: where to go (page + mode), what to point at, what Sprig says
function gsShow(P){if(!P)return;gsClear();document.querySelectorAll('#qa,#modal').forEach(m=>{if(m.id==='qa')m.hidden=true});
 if(P.m)Object.entries(P.m).forEach(([k,v])=>{if(k==='bodyMode')bodyMode=v;if(k==='mindMode')mindMode=v;if(k==='hubMode')hubMode=v;if(k==='mealMode'){mealMode=v;mealRecipe=null;mealPick=null}});
 if(P.flag){st.settings[P.flag]=1;save()}
 if(tab===P.p)render();go(P.p);scrollTo(0,0);
 setTimeout(()=>{if(P.qa&&typeof qaOpen==='function'){qaOpen(P.qa)}const el=P.qa?null:gsFind(P.sel);gsCoach(P.say,el,teachImg(P));const c=document.getElementById('gscoach');if(c)c.dataset.h=location.hash},380)}

/* ---------- the getting-started steps ---------- */
const GSTEPS=[
 {id:'goals',t:'Set your goals',d:'Your calories, protein and weekly workouts',done:()=>profileDone(),run:()=>{st.settings.welcomed=false;st.settings.wzAgain=1;wzStep=1;save();render();scrollTo(0,0)}},
 {id:'weight',t:'Log your weight',d:'Your starting point for the trend line',done:()=>st.weights.length>0,
  p:{p:'body',m:{bodyMode:'weight'},sel:'#wf',say:'Type today’s weight here and tap <b>Save</b>. Weigh in once or twice a week, at the same time of day. The trend line smooths out daily ups and downs.'}},
 {id:'workout',t:'Do your first workout',d:'Or log a walk if that’s more your speed',done:()=>sessions().length>0||st.walks.length>0,
  p:{p:'workout',sel:'[data-act=start]',say:'This is today’s workout from your plan. Tap <b>Start workout</b> and check off each set as you go. Not feeling it? <b>Walk instead</b> counts too.'}},
 {id:'food',t:'Log something you ate',d:'Search, scan a barcode, or just say it',done:()=>st.food.length>0,
  p:{p:'food',sel:'#fdq',say:'Pick the meal, then search 4,000+ foods, tap <b>Say what you ate</b>, or <b>Scan barcode</b>. You can also type calories in yourself.'}},
 {id:'water',t:'Add a glass of water',d:'Tap the Water ring on Home',done:()=>Object.values(st.water||{}).some(v=>v>0),
  p:{p:'home',art:'water',sel:'[data-act=ringgo][data-to="qa:water"]',say:'Tap the <b>Water</b> ring any time to add a glass. I’ll also ask you on Home now and then.'}},
 {id:'sleep',t:'Log last night’s sleep',d:'Bedtime and wake time',done:()=>st.sleep.length>0,
  p:{p:'body',m:{bodyMode:'sleep'},sel:'#sf',say:'Put in when you went to bed and woke up, then save. On Android with Health Connect on, nights can fill in by themselves.'}},
 {id:'mood',t:'Check in on your mood',d:'One tap a day',done:()=>(st.moods||[]).length>0,
  p:{p:'mind',m:{mindMode:'mood'},sel:'text:How are you today',say:'Tap the face that fits today. Over time I’ll show what lines up with your better days.'}},
 {id:'habit',t:'Add a habit',d:'Something small you want to do most days',done:()=>(st.habitList||[]).length>0,
  p:{p:'mind',m:{mindMode:'habits'},sel:'#hlf',say:'Type a habit, like “stretch” or “read 10 pages”, and tap <b>Add</b>. Check it off each day here or on Home.'}},
 {id:'meals',t:'Try the meal planner',d:'A week of meals and a grocery list',done:()=>!!st.settings.gsMeals,
  p:{p:'meals',m:{mealMode:'plan'},sel:'[data-act=mauto]',flag:'gsMeals',say:'Choose your preferences up top, then tap <b>Fill empty meals</b>. <b>Make grocery list</b> turns the week into a shopping list.'}},
 {id:'health',t:'Connect Health Connect',d:'Steps, sleep and weight from your phone',native:1,done:()=>!!(HCS&&HCS.st&&HCS.st.on&&st.settings.hcOn!==false),
  p:{p:'hub',m:{hubMode:'over'},sel:'text:Health Connect',say:'Tap <b>Connect</b> and allow the data you want. Littlespring only reads it, and it stays on your phone.'}},
 {id:'garden',t:'Visit Sprig’s garden',d:'Spend leaves on decorations',done:()=>!!st.settings.gsGarden,
  p:{p:'garden',sel:'.gscroll',flag:'gsGarden',say:'This is my garden! You earn 🍃 leaves as you use the app. Spend them in the shop below and decorations grow right into the scene.'}}];
const gsSteps=()=>GSTEPS.filter(s=>(!s.native||NATIVE)&&(typeof frGsOK!=='function'||frGsOK(s.id)));
function gsReward(){const S=st.settings,D=S.gsDone||(S.gsDone=[]);let n=0;gsSteps().forEach(s=>{try{if(!D.includes(s.id)&&s.done()){D.push(s.id);n++}}catch(e){}});
 if(n){const g=GD();g.bonus=(+g.bonus||0)+10*n;save();setTimeout(()=>toast(`✓ Guide step done · +${10*n} 🍃 leaves`),500)}}
function guideCardHTML(){const S=st.settings;if(S.gsHide)return'';gsReward();const L=gsSteps(),done=L.filter(s=>{try{return s.done()}catch(e){return false}});
 if(done.length===L.length){if(!S.gsFin){S.gsFin=today();save()}if(S.gsFin!==today())return'';}
 const next=L.find(s=>!done.includes(s));
 return`<div class="card wide gscard"><div class="ex-top"><img src="img/art/buddy-${next?'checklist':'party'}.webp" alt="" class="gsimg"><div style="flex:1;min-width:0"><div class="lab">Getting started · ${done.length} of ${L.length}</div><h3 style="margin:2px 0 0">${next?'Let’s set things up':'All set up! 🎉'}</h3></div><button class="ghost" data-act="gshide" aria-label="Hide the guide">Hide</button></div>
 <div class="lbar" style="margin:8px 0 6px"><i style="width:${Math.round(done.length/L.length*100)}%"></i></div>
 <ol class="gslist">${L.map(s=>{const ok=done.includes(s);return`<li class="${ok?'ok':''}${s===next?' nx':''}"><span class="gsck" aria-hidden="true">${ok?'✓':''}</span><div><b>${esc(s.t)}</b>${ok?'':`<span class="lab">${esc(s.d)}</span>`}</div>${ok?'':`<button class="${s===next?'pri':''}" data-act="gsgo" data-id="${s.id}">Show me</button>`}</li>`}).join('')}</ol>
 <p class="lab" style="margin:8px 0 0">Each step earns 10 🍃 leaves. Tap ${BUDDY} in the corner any time for help, or find everything in <a href="#help">Help</a>.</p></div>`}

/* ---------- Help: where to find things ---------- */
const HELP=[
 ['Workouts',[
  ['Simple plan and your fitness level','Train → Today, at the top.',{p:'workout',sel:'#simplecard,[data-act=start]',say:'A few easy moves a day and one bigger day a week. Tap <b>Guide me through it</b> to do them one at a time, with a demo, a timer and voice. Tap <b>Change level</b> any time as you get stronger, or switch to the full routines.'}],
  ['Start today’s workout','Train → Today → Start workout. Check off sets as you go; rest timers start by themselves.',{p:'workout',sel:'[data-act=start]',say:'Tap <b>Start workout</b>. Check off each set as you finish it.'}],
  ['Swap today’s workout for a walk or other cardio','Train → Today → “Not feeling this one today?”',{p:'workout',sel:'text:Not feeling this one',say:'Pick <b>Walk instead</b>, other cardio, or a different routine just for today.'}],
  ['Change your plan or swap an exercise','Train → Plan. Swap, reorder, remove, add from the library, or pair two as a superset.',{p:'plan',sel:'[data-act=swap]',say:'Tap <b>Swap</b> to replace an exercise, or use the arrows to reorder. <b>Pair with next</b> makes a superset.'}],
  ['Change your routine with Dewey','Train → Dewey’s card → Change my routine.',{p:'workout',sel:'#coachcard,#simplecard,[data-act=start]',say:'Turn on Dewey’s personal trainer help (tap him in the corner), then tap <b>Change my routine</b>. Answer a few questions and he picks the routine that fits.'}],
  ['Something hurts today','Train → Dewey’s card → Something hurts today.',{p:'workout',sel:'#coachcard,#simplecard,[data-act=start]',say:'With the personal trainer on, tap <b>Something hurts today</b> and pick where. Dewey swaps just today’s moves that load that spot for gentler ones.'}],
  ['Plan your week with the nutritionist','Eat → Dewey’s card → Plan my week with me.',{p:'food',sel:'#coachcard,#fdq',say:'With the nutritionist on, tap <b>Plan my week with me</b>. Answer a few questions and Dewey fills your week, then shows you around the plan.'}],
  ['Lock your backups with a passphrase','Me → Your data → Backup → Lock your backups.',{p:'me',sel:'#backup',say:'Choose a passphrase under <b>Lock your backups</b>. From then on every backup file is encrypted, and restoring one asks for the passphrase.'}],
  ['Pick a ready-made routine','Train → Exercises lists routines and every exercise with GIFs.',{p:'library',sel:'text:Full body',say:'Tap a routine’s <b>Use this routine</b> to make it your plan.'}],
  ['See past workouts','Train → History.',{p:'history',say:'Every workout you’ve logged is here. Tap one to see or edit it.'}],
  ['Strength progress, records and the muscle map','Train → Progress.',{p:'progress',sel:'text:Strength',say:'Pick a lift to see its trend. Records and this week’s muscle map are here too.'}],
  ['Muscle recovery: what’s ready to train','Train → Progress → muscle map → Recovery.',{p:'progress',sel:'[data-act=musview][data-v=rec]',say:'Tap <b>Recovery</b> to see which muscles are still recovering and which are good to train.'}],
  ['Rest, sick or injured days','Train → Today → “Not training today?” (shows when you haven’t worked out yet).',{p:'workout',say:'Mark a rest, sick or injured day. Your streaks keep going and the workout nudge stays quiet.'}],
  ['Plate calculator','Train → Progress → Plate calculator.',{p:'progress',sel:'text:Plate calculator',say:'Type the weight you want and it shows which plates go on each side.'}],
  ['Streak shields','Train → Progress → Streak shields. Shields protect your streak on a missed week.',{p:'progress',sel:'text:Streak shields',say:'You earn a shield every few weeks. It saves your streak if you miss a week.'}],
  ['Interval or rest timer','Train → Timer.',{p:'timer',say:'Set your work and rest times and start.'}],
  ['Track a walk with GPS or steps','Hub → Overview → Track a walk. Or tap the Walking ring on Home to add minutes.',{p:'hub',m:{hubMode:'over'},art:'walk',sel:'text:Track a walk',say:'<b>Start with GPS</b> maps the walk; <b>Steps only</b> just counts.'}]]],
 ['Food',[
  ['Log food','Eat → Food log. Search, say it, scan a barcode, or type it in.',{p:'food',sel:'#fdq',say:'Pick the meal, then search or tap <b>Say what you ate</b>.'}],
  ['Scan a barcode','Eat → Food log → Scan barcode.',{p:'food',art:'barcode',sel:'[data-act=scan]',say:'Tap <b>Scan barcode</b> and point the camera at the code.'}],
  ['Eating out','Eat → Food log → Add food → Eating out.',{p:'food',sel:'#outdet',say:'Open <b>Eating out</b> under Add food, search a restaurant or dish and tap <b>Add</b>. The main food search finds restaurant dishes too.'}],
  ['Plan your meals for the week','Eat → Meal plan → Fill empty meals.',{p:'meals',m:{mealMode:'plan'},sel:'[data-act=mauto]',flag:'gsMeals',say:'Tap <b>Fill empty meals</b>, or <b>+ Add</b> on any day to choose yourself.'}],
  ['Change recipe amounts and see calories','Eat → Recipes → open a recipe → Change amounts.',{p:'meals',m:{mealMode:'recipes'},sel:'.rcard',say:'Every ingredient shows how many calories it adds. Tap <b>Change amounts</b> to set what you really used, leave something out or add more, and the calories follow. Save it as your own version if you like it.'}],
  ['Add up something you cooked','Eat → Food log → Add up something you cooked.',{p:'food',sel:'[data-act=rxacook]',say:'Type what went in, like <b>2 eggs, 1 tbsp olive oil</b>, and how many servings it made. The app adds up the calories, shows what each part adds, and can log a serving.'}],
  ['Change recipe units','Eat → Recipes → open a recipe → tap an amount.',{p:'meals',m:{mealMode:'recipes'},sel:'.rcard',say:'Open any recipe and tap an underlined amount to see it in grams, ounces, pounds, cups, spoons or ml. <b>Show amounts</b> under the ingredients switches the whole list to grams and ml, or to ounces and cups.'}],
  ['Share a recipe','Eat → Recipes → open a recipe → Share recipe.',{p:'meals',m:{mealMode:'recipes'},sel:'.rcard',say:'Open any recipe and tap <b>Share recipe</b> to send it by email, text or social apps, copy a link, or share it as a picture. Anyone can open the link, no app needed.'}],
  ['Fresh, frozen or canned, and swaps','Eat → Recipes → open a recipe → Fresh, frozen or canned?',{p:'meals',m:{mealMode:'recipes'},sel:'.rcard',say:'Under the ingredients, each recipe says whether to buy fresh, frozen or canned where it matters. Tap <b>Can’t find something?</b> to see what to use instead.'}],
  ['Getting ingredients ready','Eat → Recipes → open a recipe → Get it ready.',{p:'meals',m:{mealMode:'recipes'},sel:'.rcard',say:'Before the steps, every built-in recipe says how to cut and prepare each ingredient: how to dice the onion, slice the chicken, rinse the beans and so on. Do these first and the steps go smoothly.'}],
  ['Cooking heat, times and temperatures','Eat → Recipes → open a recipe → How to make it.',{p:'meals',m:{mealMode:'recipes'},sel:'.rcard',say:'Each cooking step shows its heat and time, like <b>Medium heat · 5–6 min</b> or <b>Oven 400°F · 20 min</b>. Recipes with meat, fish or eggs also show the safe inside temperature. °F or °C follows your setting in Me › Settings.'}],
  ['Cook days and meal prep','Eat → Cook days.',{p:'meals',m:{mealMode:'cook'},say:'The week graphic shows how long each meal lasts, from the day you cook it to the last day you eat it. Tap a day to see what to make, then open the recipe with the amounts already set for all those servings.'}],
  ['Find a recipe','Eat → Recipes, including “What can I cook?” from what you have.',{p:'meals',m:{mealMode:'recipes'},sel:'text:Recipe generator',say:'Search 1,000 recipes, or open <b>What can I cook?</b> and tell me what’s in your kitchen and I’ll find recipes that use it.'}],
  ['Grocery list and pantry','Eat → Grocery list.',{p:'meals',m:{mealMode:'grocery'},say:'Your list comes from the meal plan. Things you keep at home go in the pantry so they’re skipped.'}],
  ['Change your calorie or protein targets','Me → Settings → Goals and calories.',{p:'me',sel:'text:Goals and calories',say:'Update your details in the calculator, or type your own targets.'}],
  ['What should I eat? (random ideas)','Eat → Food log → What should I eat?',{p:'food',sel:'#pkbtn',say:'Pick cook, order in or either, choose a mood like <b>Comfort</b> or <b>High protein</b>, and tap <b>Pick something</b>.'}],
  ['Hungry, or something else? (quick check)','Eat → Food log → Hungry, or something else?',{p:'food',sel:'#soshbtn',say:'Rate how hungry your body is and what you’re feeling. Littlespring suggests something that fits.'}],
  ['Food noise: when you can’t stop thinking about food','Home → Food noise → Check in.',{p:'home',sel:'#noisecard',say:'Say how loud it is and how hungry you are. You’ll get a gentle next step. <b>Check-ins and settings</b> has reminders, and <b>Support</b> has free helplines.'}],
  ['Hide calorie numbers','Me → Settings → Goals and calories → Hide calorie numbers.',{p:'me',sel:'[data-ncset]',say:'Tick <b>Hide calorie numbers</b> to take calorie counts, limits and calorie tips off every page. Your food log is still saved.'}],
  ['How filling a food is (calories per gram)','Eat → Food log → Find foods high in → Filling per calorie, or tap any food.',{p:'food',sel:'.nfind',say:'Tap <b>Filling per calorie</b> to see the foods you eat that give the most food for their calories.'}],
  ['Takeout dishes','Eat → Food log → Eating out, or search for a dish when you add food.',{p:'food',sel:'#outdet',say:'Search a dish, like <b>pad thai</b> or <b>tikka</b>, and tap <b>Add</b>. Takeout numbers are estimates.'}],
  ['Photos of everyday foods','Eat → Food log → food search and your food log',{p:'food',sel:'#fdq',say:'Everyday foods and store products show a photo of that kind of food, like a bowl of yogurt or a sliced apple. Look-alike foods share one photo, so it never shows a brand or package.'}],
  ['Photos of restaurant and takeout foods','Eat → Food log → Eating out, food search, and What should I eat?',{p:'food',sel:'#outdet',say:'Restaurant and takeout foods show a photo of a typical serving. Look-alike foods share one photo, so it shows the kind of food, not that exact restaurant’s version.'}],
  ['Chain restaurants and grocery brands','Eat → Food log → Add food, then search, like “Big Mac” or “Trader Joe’s”.',{p:'food',say:'Search a dish or product with its brand. 70 chains (McDonald’s, Starbucks, Chipotle and more) and store brands like Trader Joe’s, Kirkland and Goya are included.'}],
  ['Good-morning screen','Body → Sleep → Smart alarm and snoring → Start night mode.',{p:'body',say:'When the smart alarm rings and you open Littlespring, a good-morning screen shows. Tap I’m up to stop the alarm. Snooze is in the notification.'}],
  ['Credits and data sources','Me → About → Credits and data sources.',{p:'me',say:'Where Littlespring’s food data, weather, sounds, fonts and code come from, with their licenses.'}],
  ['Start over with a fresh app','Me → Your data and privacy → Start over.',{p:'me',say:'Opens a brand-new Littlespring on this device, to show someone around or set it up from the start. Your data is put away, not deleted. Bring it back from the same place, or from the welcome screen. Sync and your other devices aren’t touched.'}],
  ['Anonymous usage counts','Me → Your data and privacy → Help improve Littlespring.',{p:'me',say:'Off unless you turn it on. When on, the app adds 1 to a few public tallies once a day: that it was opened, the kind of device, its language and which areas you opened. Never any health data or anything that identifies you.'}],
  ['Tip jar','Me → About and sharing → Tip jar.',{p:'me',say:'Littlespring is free. If you’d like to support it, you can leave an optional tip. It unlocks nothing and changes nothing in the app. If you don’t see the tip jar yet, tips aren’t open yet.'}],
  ['US grocery products','Eat → Food log → type a brand or product.',{p:'food',sel:'#fdq',say:'Type a brand or product, like <b>fairlife milk</b>. Matches from the USDA list of US grocery products show under your results, and barcode scans use it too.'}],
  ['Search one store','Eat → Food log → Add food → type a food → Store → Search packaged foods online.',{p:'food',say:'Pick a store like Trader Joe’s, Costco or Walmart to see only products sold there. Your choice is remembered.'}],
  ['Fasting timer','Eat → Food log, near the bottom. Start it now or from your last meal.',{p:'food',say:'Start the fasting timer after your last bite. You get a notification when you reach your goal.'}],
  ['Foods high in fiber or protein','Eat → Food log → “Find foods high in”.',{p:'food',sel:'.nfind',say:'Pick <b>Fiber</b> or <b>Protein</b> to see foods you already eat, and recipes, that are high in it.'}],
  ['Change when you ate something','Eat → Food log → tap a food → Time eaten.',{p:'food',say:'Tap a food’s name, change <b>Time eaten</b> and save. Connections use it to look at meal timing.'}],
  ['Let your calorie target adjust itself','Me → Settings → Goals and calories → Adjust my calorie target each week.',{p:'me',sel:'text:Goals and calories',say:'Turn on <b>Adjust my calorie target each week</b>. It learns from your food log and weight trend.'}],
  ['Water','Tap the Water ring on Home.',{p:'home',art:'water',sel:'[data-act=ringgo][data-to="qa:water"]',say:'Tap the <b>Water</b> ring to add a glass.'}]]],
 ['Body',[
  ['Log your weight and goal weight','Body → Weight.',{p:'body',m:{bodyMode:'weight'},sel:'#wf',say:'Type your weight and tap <b>Save</b>. Your goal weight goes here too.'}],
  ['Log sleep, or fix a night','Body → Sleep. Tap the pencil on any night to change it, even ones from your phone.',{p:'body',m:{bodyMode:'sleep'},sel:'#sf',say:'Log last night here. Scroll down and tap the pencil on a night to fix it.'}],
  ['See older nights','Body → Sleep → the list of nights. Use ‹ and › or pick a month.',{p:'body',m:{bodyMode:'sleep'},sel:'#sllog',say:'The list shows one week. Tap <b>‹</b> for the week before, or pick a month to jump there. Every night is kept.'}],
  ['Maintenance mode (after you reach your goal)','Body → Weight. It appears when your average reaches your goal weight.',{p:'body',m:{bodyMode:'weight'},say:'Littlespring offers a weight range around your goal and a calorie target to stay there.'}],
  ['Lab result charts','Body → Care → Lab results, or Hub → Vitals.',{p:'body',m:{bodyMode:'care'},sel:'#labsc',say:'Each test with two or more results gets a chart, with its typical target as a dashed line.'}],
  ['Sleep quality score','Body → Sleep → Sleep quality.',{p:'body',m:{bodyMode:'sleep'},sel:'#slqual',say:'Hours, bedtime, steady times, how rested you feel and wake-ups all count.'}],
  ['Your sleep schedule','Body → Sleep → Your sleep schedule.',{p:'body',m:{bodyMode:'sleep'},say:'Your usual bedtime and wake-up, and how many nights you kept them.'}],
  ['Smart alarm and snoring (Android app)','Body → Sleep → Smart alarm and snoring.',{p:'body',m:{bodyMode:'sleep'},sel:'#nightcard',say:'Pick a wake-up time and window, put the phone on the bed, and tap <b>Start night mode</b>.'}],
  ['Snoring clips (Android app)','Body → Sleep → Snoring clips.',{p:'body',m:{bodyMode:'sleep'},sel:'#snoreclips, #nightcard',say:'Clips are listed by day. Tap <b>Play</b>, then drag the slider to skip around, or tap anywhere else to stop. <b>Select days to delete</b> clears several at once, and <b>Keep clips for</b> sets how long they stay. The phone tries to leave out talking, videos and alarms.'}],
  ['Alarm sound and vibration (Android app)','Body → Sleep → Smart alarm and snoring → Alarm sound and Vibrate.',{p:'body',m:{bodyMode:'sleep'},sel:'#nightcard',say:'Pick <b>Full volume</b>, <b>Gentle build-up</b> or <b>No sound</b>, then choose <b>Vibrate</b> or <b>No vibration</b>. Mix them however you like.'}],
  ['Your own alarm sound (Android app)','Body → Sleep → Smart alarm and snoring → Alarm sound.',{p:'body',m:{bodyMode:'sleep'},sel:'#nightcard',say:'Tap <b>Use my own sound</b> and pick a song or sound file from your phone. Tap <b>Test</b> to hear it.'}],
  ['Body measurements','Body → Weight → More measurements.',{p:'body',m:{bodyMode:'weight'},sel:'#wf',say:'Open <b>More measurements</b> to add chest, hips, arm, thigh or body fat.'}],
  ['Cycle tracking','Turn it on in Me → Settings → Goals and calories, then use Body → Cycle.',{p:'me',sel:'text:Goals and calories',say:'Tick <b>Track my cycle</b>. A Cycle tab appears in Body.'}],
  ['Yoga','Body → Yoga.',{p:'body',m:{bodyMode:'yoga'},sel:'text:Yoga',say:'Pick a short routine, or tell me what’s sore.'}],
  ['Bedtime alerts with a Start night mode button (Android app)','Body → Sleep → Smart alarm and snoring → Bedtime alerts.',{p:'body',m:{bodyMode:'sleep'},sel:'#nightcard',say:'Turn on <b>Bedtime alerts</b>, set your bedtime and how early to get a heads-up. At bedtime, tap <b>Start night mode</b> in the notification and the night screen opens.'}],
  ['Night screen and the alarm','Body → Sleep → Start night mode.',{p:'body',m:{bodyMode:'sleep'},sel:'#nightcard',say:'While night mode is on, the app shows a dark night screen. Hold <b>End night mode</b> at the bottom to end it early. Sleep sounds can be played and changed right there. When the alarm rings, tap <b>I’m up</b> or <b>Snooze</b>, then see your morning report.'}],
  ['Sleep sounds','Body → Sleep → Sleep sounds.',{p:'body',m:{bodyMode:'sounds'},say:'Pick a ready-made mix or build your own, then set a timer that slowly fades out while you fall asleep.'}],
  ['Self-care routines','Body → Self-care.',{p:'body',m:{bodyMode:'self'},sel:'#sctoday',say:'Pick routines for your eyes, teeth, skin and hair, then check them off. Tap <b>Add a simple starter routine</b> if you’re not sure where to begin.'}],
  ['Back care and pain tracking','Body → Pain.',{p:'body',m:{bodyMode:'back'},sel:'text:Something hurting',say:'Log what hurts and I’ll go easier on it in your workouts.'}],
  ['Meds, checkups and emergency card','Body → Care.',{p:'body',m:{bodyMode:'care'},sel:'text:Meds and supplements',say:'Add meds and reminders, track checkups, and fill in your emergency card.'}],
  ['Symptoms and notes for the day','Body → Care → How’s your body today?',{p:'body',m:{bodyMode:'care'},sel:'#hnf',say:'Tap any symptoms and write a private note about how you feel today. Tap <b>More symptoms</b> for about 90 more, grouped and searchable.'}],
  ['Appointment summary for your doctor','Body → Care → Appointment summary.',{p:'body',m:{bodyMode:'care'},sel:'[data-act=apptopen]',say:'Pick the dates, then share it as text or print it.'}],
  ['Checkup reminders','Body → Care → Checkups.',{p:'body',m:{bodyMode:'care'},sel:'#chkcard',say:'Enter when you last went. Littlespring reminds you to book it.'}],
  ['Read lab results from a record','Body → Care → Medical records → open a record → Read this record.',{p:'body',m:{bodyMode:'care'},sel:'#vault',say:'Open a record with a PDF or photo of your blood work and tap <b>Read this record</b>. Littlespring reads it on this phone and finds cholesterol, A1C, vitamin D and more for you to check before adding.'}],
  ['Medical records (encrypted)','Body → Care → Medical records.',{p:'body',m:{bodyMode:'care'},sel:'#vault',say:'Set a passcode, then add records with photos or PDFs. Only your passcode opens them.'}],
  ['Progress photos','Body → Photos.',{p:'body',m:{bodyMode:'photos'},say:'Add a photo every few weeks. They stay private on this device.'}]]],
 ['Mind',[
  ['Meditate or do a quick breathing break','Mind → Meditate.',{p:'mind',m:{mindMode:'med'},sel:'text:Quick breathing',say:'Try a 1-minute breathing break, or set up a longer session below.'}],
  ['Mood check-in','Mind → Mood, or on Home.',{p:'mind',m:{mindMode:'mood'},sel:'text:How are you today',say:'Tap the face that fits today.'}],
  ['Help right now','Mind → Mood → Help right now.',{p:'mind',m:{mindMode:'mood'},sel:'#sosbtn',say:'For cravings, stress, a rough day or a sleepless night. You can also write down your why.'}],
  ['Dewey’s lessons','On Home, and in Mind → Lessons.',{p:'mind',m:{mindMode:'learn'},sel:'#lessoncard',say:'Eight short courses: nutrition, exercise, mind, sleep, cooking, grocery shopping, first aid and health numbers. Each lesson is a few cards with quick checks, and lists its sources at the end.'}],
  ['Emotion words and one-minute tools','Mind → Mood: tap your mood, then pick a word that fits.',{p:'mind',m:{mindMode:'mood'},say:'After your mood, pick a word like <b>anxious</b> or <b>proud</b> and try the short tool that appears.'}],
  ['Afternoon energy check-in','Mind → Mood, from noon.',{p:'mind',m:{mindMode:'mood'},say:'From noon you can also rate your afternoon energy. It helps spot what causes slumps.'}],
  ['Therapy and psychiatry notes','Mind → Therapy.',{p:'mind',m:{mindMode:'therapy'},sel:'#tnbring',say:'Add things to <b>bring up next time</b>, and save notes after each session or visit. They stay private.'}],
  ['Year in Pixels','Mind → Mood → Year in pixels.',{p:'mind',m:{mindMode:'mood'},sel:'#pixcard',say:'Every day of the year, colored by mood, energy, sleep or movement.'}],
  ['Gratitude journal','Mind → Gratitude.',{p:'mind',m:{mindMode:'grat'},sel:'text:Gratitude',say:'Write one thing you’re thankful for.'}],
  ['Habits','Mind → Habits. Add your own at the bottom.',{p:'mind',m:{mindMode:'habits'},sel:'#hlf',say:'Type a habit and tap <b>Add</b>.'}],
  ['Journal','Mind → Journal.',{p:'mind',m:{mindMode:'notes'},say:'A private place for notes.'}]]],
 ['Stats and health data',[
  ['All your stats and reports','Hub → Stats & reports.',{p:'hub',m:{hubMode:'stats'},say:'Charts for everything you track.'}],
  ['Deep connections: everything you track, compared','Hub → Stats & reports → Connections, or tap the Connections card on Home.',{p:'hub',m:{hubMode:'stats'},sel:'[data-act=stv][data-v=conn]',say:'Tap <b>Connections</b>. Every finding opens to show how it was found, with a chart and the numbers.'}],
  ['Connections: what affects your mood, sleep and energy','Me → Monthly report, and the Connections card on Home.',{p:'report',say:'Patterns from your own logs, like sleep schedule, meal timing, caffeine, weather and your cycle.'}],
  ['Experiments (Dewey’s lab notebook)','Hub → Overview → Dewey’s lab notebook.',{p:'hub',m:{hubMode:'over'},sel:'#labcard',say:'Try one change for 14 days. Dewey compares mood, energy, sleep and symptoms with the 14 days before.'}],
  ['Weather in Connections','Turn on Match my weather in Sprig’s garden.',{p:'garden',say:'With <b>Match my weather</b> on, Connections also compares hot days, rain and air pressure.'}],
  ['On this day','Hub → Overview.',{p:'hub',m:{hubMode:'over'},say:'What you did a year ago today, or six months or four weeks ago.'}],
  ['Weekly check-in and Sprig’s letter','On Home at the end of your week.',{p:'home',say:'Read Dewey’s check-in and Sprig’s letter, and pick a goal for next week.'}],
  ['Monthly report','Me → Monthly report.',{p:'report',say:'Last month compared with the one before.'}],
  ['Challenges','Hub → Challenges.',{p:'hub',m:{hubMode:'chal'},sel:'text:Start a challenge',say:'Pick a challenge to earn a special badge.'}],
  ['Blood pressure, heart rate and lab results','Hub → Vitals.',{p:'hub',m:{hubMode:'vitals'},sel:'text:Blood pressure',say:'Log readings and lab results here.'}],
  ['Health Connect (Android)','Hub → Overview → Health Connect.',{p:'hub',m:{hubMode:'over'},sel:'text:Health Connect',say:'Connect to bring in steps, sleep, weight and more from your phone.'},1],
  ['Import from other apps, or export a CSV','Hub → Overview → Import / Export.',{p:'hub',m:{hubMode:'over'},sel:'text:Import from other apps',say:'Choose files from another app to bring your history in.'}]]],
 ['Sprig, badges and the garden',[
  ['Badges and levels','Me → Settings → Progress.',{p:'me',sel:'text:Progress',say:'Your level, every badge and how to earn XP.'}],
  ['Sprig’s garden','Me → Sprig’s garden.',{p:'garden',sel:'.gscroll',flag:'gsGarden',say:'Spend 🍃 leaves on decorations. New areas open as you make progress.'}],
  ['Friends','Me → Sprig’s garden → Friends.',{p:'garden',sel:'#friendscard',say:'Tap <b>Share my card</b> to show your QR code, or <b>Add a friend</b> to scan theirs.'}],
  ['Challenges with friends','Me → Sprig’s garden → Friends → Challenges.',{p:'garden',sel:'[data-act=fchopen]',say:'Start a 7-day challenge. Friends see it on your card and can join.'}],
  ['Seasonal events','On Home, and at the bottom of Sprig’s garden.',{p:'garden',sel:'.evcard',say:'Finish the season’s goals to grow seasonal decorations.'}]]],
 ['Settings and your data',[
  ['Sync with your computer or another phone','Me → Settings → Sync with your other devices.',{p:'me',art:'sync',sel:'text:Sync with your other devices',say:'Tap <b>Turn on sync</b> here, then <b>Link another device</b>, and type the short code on your other device. Your data is locked before it leaves this device.'}],
  ['Share with Storybound','Me → Settings → Your data → Share with Storybound.',{p:'me',art:'sync',sel:'text:Your data',say:'Turn it on so workouts, sleep and recipes you cook here can tick linked quests and potions in the Storybound app. Turn on the Littlespring link in Storybound too.'}],
  ['Back up or restore','Me → Settings → Your data.',{p:'me',art:'sync',sel:'text:Your data',say:'Make a backup, or restore one from a file.'}],
  ['Reminders','Me → Settings → Reminders.',{p:'me',sel:'text:Reminders',say:'Turn on the reminders you want.'}],
  ['Sounds, loading animation and app lock','Me → Settings → Appearance and layout.',{p:'me',sel:'text:Opening the app',say:'Turn the loading animation, song, and app lock on or off here.'}],
  ['Dewey’s coaching on each page','Tap Dewey in the corner → Dewey’s help on each page.',{p:'home',sel:'#sprighelper',say:'Tap me in the corner, then pick where you’d like my help: trainer, nutritionist, meditation teacher, self-care guide or statistician.'}],
  ['Log anything by voice','Tap + → Log anything, and say it all at once.',{p:'home',qa:'say',say:'Say something like “two glasses of water, I walked 20 minutes and had eggs for breakfast”. Check each one, then add them. If the food isn’t right, save it as a note to fix later.'}],
  ['Home-screen widgets (Android app)','Long-press your home screen → Widgets → Littlespring. Choose habits and Quick bar buttons in Me → Settings → Home-screen widgets.',{p:'me',sel:'#wgset',say:'<b>Today</b> logs water, habits, mood, weight and meal notes right on your home screen. The <b>Quick bar</b> has four buttons you choose. <b>Sprig</b> opens Say it.'},1],
  ['Meal notes from the widget','Eat → Meal notes from your home screen.',{p:'food',say:'Tap <b>Turn into food logs</b> to check the foods and add them to that meal.'}],
  ['Sprig widget and quick log','Computer: right-click the app icon → Quick log. Android: the Sprig widget opens Say it.',{p:'home',qa:'menu',say:'This quick-log screen lets you log and get on with your day.'}],
  ['Sprig’s tour of the app','Tap Dewey in the corner → Sprig’s whole tour, or Tour this page.',{p:'help',sel:'[data-act=tourgo]',say:'Tap <b>Take Sprig’s tour</b> here, or tap Dewey in the corner on any page for a tour of just that page.'}],
  ['Add more help after a calm start','When you start, you pick what you want help with first, and the rest is tucked away. Add more from the Want help with more? card on Home, or Me → Settings → Appearance and layout → Choose what shows.',{p:'me',sel:'text:Appearance and layout',say:'Open <b>Appearance and layout</b> and tap <b>Choose what shows</b> to add anything back. The <b>Want help with more?</b> card on Home does it in one tap too.'}],
  ['Choose what shows in the app','Me → Settings → Appearance and layout → What are you interested in?',{p:'me',sel:'text:Appearance and layout',say:'Open <b>Appearance and layout</b> and tap <b>Choose what shows</b>. Anything you turn off is tucked away, and you can turn it back on here.'}],
  ['Rearrange or hide tabs','Me → Settings → Appearance and layout → Arrange tabs.',{p:'me',sel:'text:Arrange tabs',say:'Drag tabs into the order you like, or hide ones you don’t use.'}],
  ['Quick log on Home','Home → Quick log, near the top.',{p:'home',sel:'.qlhome',say:'Tap a tile to add today’s weight, mood, food, a walk or a workout. Sleep, Vitals and Pain open their pages.'}],
  ['Customize Home','Press and hold any card on Home, then drag it where you want it. Home → Customize Home, at the bottom, chooses which cards show.',{p:'home',sel:'[data-act=homeedit]',say:'Press and hold any card on Home for a moment, then drag it where you want it. Tap <b>Customize Home</b> to choose which cards show.'}],
  ['Units (lb/kg, °F/°C)','Me → Settings → Goals and calories.',{p:'me',sel:'text:Goals and calories',say:'Switch between Imperial and Metric in the calculator, and pick °F or °C for temperature.'}],
  ['Is my data encrypted?','Me → Settings → Your data.',{p:'me',sel:'text:Your data',say:'In the Android app, everything Littlespring saves on your phone is encrypted with a key kept in the phone’s secure hardware. Sync and backups are encrypted with your passphrase, and medical records with their own passcode.'}],
  ['Ambient music','Me → Settings → Appearance and layout → Big screens and music, the music button in the top bar on a computer, or tap Dewey.',{p:'me',sel:'#bigset',say:'Tick <b>Ambient music</b> for soft music and nature sounds that change with the season and time of day. It pauses for meditation, sleep sounds and night mode. Set the volume here or in Dewey’s menu. <b>Background play</b> keeps the music going when you switch tabs or leave the app; untick it to stop that.'}],
  ['Big screens: Today panel and side scene','Open Littlespring in a wide window on a computer.',{p:'me',sel:'#bigset',say:'On a wide window, Today at a glance sits on the right, and a painted scene for the area you’re in fills the left.'}],
  ['Compact layout on big screens','Me → Settings → Appearance and layout → Big screens and music.',{p:'me',sel:'#bigset',say:'<b>Compact layout</b> shows Today as tiles and keeps forms and big buttons to a comfortable width. Untick it for the roomier layout.'}],
  ['What only the Android app can do','Help → the top card (on the web, PC, Mac, Linux or iPhone).',{p:'help',sel:'#platcard,.helphead',say:'On a computer or iPhone, Littlespring runs as a web app. This card lists the few things only the Android app can do, like the smart alarm, widgets and step counting.'}],
  ['App language','Me → Settings → Language: English, Español, Português, Français, Deutsch, 中文 or 日本語.',{p:'me',sel:'#langsel',say:'Pick your language. The whole app switches right away.'}],
  ['Gender and calories','Me → Settings → Goals and calories.',{p:'me',sel:'text:Goals and calories',say:'Gender, age, height and weight work out your calories. Non-binary uses the average of the male and female formulas.'}],
  ['What changed in the latest update','Me → What’s new lists every update.',{p:'changes',say:'Every update, newest first.'}],
  ['Report a bug or send feedback','Help → Send feedback or report a problem, or tap Dewey.',{p:'help',sel:'[data-act=feedback]',say:'Pick bug, idea, confusing or love it, answer a few short questions, and add screenshots or a video if you like.'}],
  ['Check for updates','Me → Settings → About and sharing.',{p:'me',sel:'text:About and sharing',say:'Tap <b>Check for updates</b>.'}]]]];
let helpQ='';
const HSART={'Workouts':'workout','Food':'food','Body':'weight','Mind':'meditate','Stats and health data':'stats','Sprig, badges and the garden':'garden','Settings and your data':'settings'};
function vHelp(){const q=helpQ.trim().toLowerCase(),words=q.split(/\s+/).filter(Boolean);
 const match=e=>!words.length||words.every(w=>(e[0]+' '+e[1]).toLowerCase().includes(w));
 const secs=HELP.map(([h,L],si)=>[h,L.map((e,i)=>[e,si+'.'+i]).filter(([e])=>(!e[3]||NATIVE)&&match(e))]).filter(x=>x[1].length);
 $('#view').innerHTML=`<div class="wrap"><h1>Help</h1>
 <div class="card wide helphead"><img src="img/art/buddy-and-sprig.webp" alt="Dewey the bookworm reading with Sprig" class="helpart"><div><b>Where do you want to go?</b><p class="lab" style="margin:2px 0 0">Search, or tap <b>Show me</b> and ${BUDDY} points at it. You can also tap ${BUDDY} in the corner any time.</p></div></div>
 <label class="f" style="margin:10px 0"><span>Search help</span><input type="search" id="helpq" value="${esc(helpQ)}" placeholder="e.g. weight, barcode, sync" autocomplete="off"></label>
 <div class="row helpbtns" style="gap:8px;flex-wrap:wrap;margin-bottom:8px"><button class="pri" data-act="gsopen">Getting-started guide</button><button data-act="tourgo">Take Sprig’s tour</button><button data-act="rewz">Run the setup again</button><button data-act="helpertog" aria-pressed="${!st.settings.noHelper}">${st.settings.noHelper?'Show':'Hide'} ${BUDDY} on each page</button></div>
 <div id="helplist">${secs.length?secs.map(([h,L])=>`<h2 class="helph" style="margin:16px 0 6px"><img src="img/art/teach-${HSART[h]||'workout'}.webp" alt="" loading="lazy">${esc(h)}</h2>${L.map(([e,k])=>`<div class="card helpi"><div><b>${esc(e[0])}</b><p class="lab" style="margin:2px 0 0">${esc(e[1])}</p></div><button data-act="helpgo" data-k="${k}">Show me</button></div>`).join('')}`).join(''):`<img src="img/art/buddy-magnify.webp" alt="" class="emptyart"><p class="lab">Nothing matched “${esc(helpQ)}”. Try another word, or tap ${BUDDY} and ask.</p>`}</div>${kbDiagHTML()}</div>`}
function kbDiagHTML(){if(!(typeof NATIVE!=='undefined'&&NATIVE))return'';const L=window.__kbLog||[];return`<details class="card" style="margin-top:16px"><summary>Troubleshooting: keyboard</summary><p class="lab" style="margin:6px 0 0">Tap a box so the keyboard opens, close it, then come back here and send a screenshot of this.</p><p style="font-size:13px;margin:6px 0 0;white-space:pre-line">Screen ${innerHeight}px · page ${Math.round(visualViewport?visualViewport.height:innerHeight)}px\n${L.length?L.map(esc).join('\n'):'The phone hasn’t reported the keyboard yet.'}</p></details>`}
V0.addEventListener('input',e=>{if(e.target.id!=='helpq')return;helpQ=e.target.value;const p=e.target.selectionStart;vHelp();const n=document.getElementById('helpq');n.focus();try{n.setSelectionRange(p,p)}catch(x){}});
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==='gsgo'){const s=GSTEPS.find(x=>x.id===b.dataset.id);if(!s)return;if(s.run)s.run();else gsShow(s.p);return}
 if(a==='gshide'){st.settings.gsHide=1;save();render();toast('Guide hidden. Find it again in Help.');return}
 if(a==='gsopen'){delete st.settings.gsHide;delete st.settings.gsFin;save();go('home');setTimeout(()=>{const c=document.querySelector('.gscard');c&&c.scrollIntoView({block:'center',behavior:'smooth'})},350);return}
 if(a==='helpgo'){const[si,i]=b.dataset.k.split('.').map(Number),e=HELP[si][1][i];gsShow(e[2]);return}});

/* ---------- hold Sprig for help ---------- */
let spH=null,spHeld=0,bView='menu';
function buddySay(view){const L=gsSteps(),next=L.find(s=>{try{return!s.done()}catch(e){return false}});
 if(view==='next')return next?`Next up: <b>${esc(next.t)}</b>. ${esc(next.d)}.`:`You’ve done every getting-started step. Nice! Try a seasonal event or decorate Sprig’s garden.`;
 if(view==='today'){const t=[];if(!st.food.some(f=>f.d===today()))t.push('log what you eat');if(!(st.water||{})[today()])t.push('drink some water');if(!(st.moods||[]).some(m=>m.d===today()))t.push('check in on your mood');const ws=wkStart(today());if(sessions().filter(s=>wkStart(s.date)===ws).length<(st.settings.target||1))t.push('fit in a workout this week');
  return t.length?`Today you could ${t.slice(0,3).join(', ').replace(/, ([^,]*)$/,' and $1')}. Little steps add up!`:`You’ve covered the basics today. Maybe a short walk or a breathing break?`}
 const L2=HTIPS[hKey()]||HTIPS[tab];return L2&&Math.random()<.5?L2[Math.floor(Math.random()*L2.length)]+' What would you like to do?':'Hi! Add something quick, or ask me for help.'}
function sprigHelpOpen(view){bView=view||'menu';if(typeof qaOpen==='function')qaOpen('menu')}
function sprigHelpClose(){if(typeof qaClose==='function')qaClose()}
{const _qr=qaRender;qaRender=function(){_qr.apply(this,arguments);if(qaMode!=='menu')return;const b=document.getElementById('qabox');if(!b)return;
 const L=gsSteps(),next=L.find(s=>{try{return!s.done()}catch(e){return false}});
 b.insertAdjacentHTML('afterbegin',`<div class="sph-top"><img src="${buddyArt(bView==='menu'||buddyNight()?talkPose():'think')}" alt="" class="sph-sprig"><div class="sph-bubble">${buddySay(bView)}</div></div>${bView==='next'&&next?`<button class="pri wide" data-sp="step" data-id="${next.id}" style="margin-bottom:10px">Show me</button>`:''}`);
 b.insertAdjacentHTML('beforeend',`<div class="lab" style="margin:14px 0 6px">Need help?</div><div class="sph-grid"><button data-sp="next">What should I do next?</button><button data-sp="today">What should I do today?</button><button data-sp="guide">Getting-started guide</button><button data-sp="help">Where do I find…?</button></div>
 <div class="lab" style="margin:12px 0 6px">Show me how to</div><div class="scrollx" style="gap:6px">${[['Log food','food'],['Log weight','weight'],['Start a workout','workout'],['Log sleep','sleep'],['Add a habit','habit'],['Plan meals','meals']].map(([l,id])=>`<button class="chip" data-sp="step" data-id="${id}">${l}</button>`).join('')}</div>
 ${st.settings.noHelper?'':`<button class="ghost wide" data-sp="hidehelper" style="margin-top:10px">Hide ${BUDDY} (use a + button instead)</button>`}`);bView='menu'}}
document.addEventListener('click',e=>{const b=e.target.closest('#qa [data-sp]');if(!b)return;const k=b.dataset.sp;
 if(k==='next'||k==='today')return sprigHelpOpen(k);
 sprigHelpClose();if(k==='help')return go('help');if(k==='guide'){delete st.settings.gsHide;delete st.settings.gsFin;save();go('home');setTimeout(()=>{const c=document.querySelector('.gscard');c&&c.scrollIntoView({block:'center',behavior:'smooth'})},350);return}
 if(k==='step'){const s=GSTEPS.find(x=>x.id===b.dataset.id);if(s){if(s.run)s.run();else gsShow(s.p)}}});
document.addEventListener('pointerdown',e=>{const s=e.target.closest('.sprig-av,.sprig-hold,img.sprig');if(!s)return;clearTimeout(spH);spHeld=0;
 spH=setTimeout(()=>{spHeld=Date.now();try{navigator.vibrate&&navigator.vibrate(20)}catch(x){}sprigHelpOpen()},550)});
['pointerup','pointercancel','pointerleave'].forEach(t=>document.addEventListener(t,()=>clearTimeout(spH)));
document.addEventListener('pointermove',e=>{if(spH&&(Math.abs(e.movementX)+Math.abs(e.movementY))>6)clearTimeout(spH)});
// a long press shouldn't also count as a tap
document.addEventListener('click',e=>{if(spHeld&&Date.now()-spHeld<800&&e.target.closest('.sprig-av,.sprig-hold,img.sprig')){e.stopPropagation();e.preventDefault();spHeld=0}},true);
document.addEventListener('contextmenu',e=>{if(e.target.closest('.sprig-av,.sprig-hold,img.sprig'))e.preventDefault()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){sprigHelpClose();gsClear()}});

/* ---------- little Sprig helper floating on each page ---------- */
const HTIPS={
 home:['Tap a ring to log it.','Hold me or tap me if you need help!','Customize Home is at the very bottom.'],
 workout:['Not feeling it? A walk counts too.','Check off sets as you go. Rest timers start by themselves.'],
 plan:['Swap any exercise you don’t like.','“Pair with next” makes a superset.'],
 library:['Tap a routine to make it your plan.','Every exercise has a GIF.'],
 history:['Tap a workout to see or edit it.'],
 progress:['Pick a lift to see your strength trend.','Shields protect your streak on a missed week.'],
 timer:['Set work and rest, then start.'],
 food:['Try “Say what you ate”, it’s quick!','Scan a barcode for packaged food.','Eating out? Search restaurants below.'],
 'meals:plan':['“Fill empty meals” plans the week for you.','Then make a grocery list from it.'],'meals:recipes':['Try “What can I cook?” with what you have.'],'meals:grocery':['Things you keep at home go in the pantry.'],'meals:cook':['Cook once, eat leftovers. Smart!'],
 'body:weight':['Weigh in once or twice a week.','The trend line matters more than any one day.'],'body:sleep':['Tap Edit on a night to fix it.','7+ hours puts a star in Sprig’s meadow.'],'body:yoga':['Something sore? Tell me and I’ll pick gentle yoga.'],'body:back':['Log pain and I’ll go easier on it.'],'body:care':['Fill in your emergency card, just in case.'],'body:photos':['Photos stay private on this device.'],
 'mind:med':['Even one minute of breathing helps.'],'mind:mood':['One tap a day is all it takes.'],'mind:grat':['What made you smile today?'],'mind:habits':['Add your own habits at the bottom.'],'mind:notes':['A private place for your thoughts.'],
 hub:['Connect your phone’s health data here.','Track a walk with GPS.'],me:['Settings live in these sections.','Back up your data now and then!'],
 garden:['Drag sideways to look around!','New areas open as you make progress.'],report:['Your month, compared with the last one.'],help:['Tap “Show me” and I’ll point at it.']};
function hKey(){const m={meals:typeof mealMode!=='undefined'&&mealMode,body:typeof bodyMode!=='undefined'&&bodyMode,mind:typeof mindMode!=='undefined'&&mindMode}[tab];return m?tab+':'+m:tab}
let hT=null,hLast=0,hKeyPrev='';
function helperEl(){let h=document.getElementById('sprighelper');if(h)return h;h=document.createElement('div');h.id='sprighelper';
 h.innerHTML=`<div class="sh-bubble" hidden></div><button class="sh-sprig sprig-hold" aria-label="${BUDDY}, tap for quick add and help"><img src="${!sessionStorage.getItem('ls_pop')&&!buddyNight()?buddyArt('popin'):helperRest()}" alt="" draggable="false"></button>`;document.body.appendChild(h);
 if(!sessionStorage.getItem('ls_pop')&&!buddyNight()){try{sessionStorage.setItem('ls_pop','1')}catch(e){}hPop=Date.now()+2200;setTimeout(()=>helperPose(),2300)}
 h.addEventListener('click',e=>{if(e.target.closest('.sh-sprig,.sh-bubble')){helperSay(null);sprigHelpOpen()}});return h}
// his resting look is his outfit for the tab you're on, as a still picture that floats gently (his mouth moves only when he talks); asleep at night, plain idle on Home
function helperRest(){if(buddyNight())return buddyArt('sleep');const ar=TALKAREA[typeof tab!=='undefined'?tab:'home'];return ar&&BUDDY_HAVE.has('talk-'+ar)?`img/art/buddy-talk-${ar}-poster.webp`:buddyArt('idle')}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{const b=document.querySelector('#sprighelper .sh-bubble');if(b&&b.hidden)helperPose()}catch(e){}return r}}
let hPop=0;
function helperPose(m){if(Date.now()<hPop)return setTimeout(()=>helperPose(m),hPop-Date.now()+50);const i=document.querySelector('#sprighelper .sh-sprig img');if(!i)return;const src=m?buddyArt(m):helperRest();if(!i.src.endsWith(src))i.src=src;i.classList.toggle('dw-outfit',!m&&/-poster\.webp$/.test(src)&&/talk-/.test(src))}
// fall asleep (or wake up) at bedtime even if you stay on the same page
setInterval(()=>{const b=document.querySelector('#sprighelper .sh-bubble');if(b&&b.hidden)helperPose()},60000);
function helperSay(t,pose){const h=helperEl(),b=h.querySelector('.sh-bubble');clearTimeout(hT);if(!t){b.hidden=true;helperPose();return}b.textContent=t;b.hidden=false;b.style.animation='none';void b.offsetWidth;b.style.animation='';helperPose(pose||talkPose());hT=setTimeout(()=>{b.hidden=true;helperPose()},7000)}
function helperUpdate(){const S=st.settings,h=helperEl();
 document.body.classList.toggle('buddy',!S.noHelper&&!!S.welcomed);const off=S.noHelper||!S.welcomed||(typeof draft!=='undefined'&&draft&&tab==='workout')||(tab==='garden'&&typeof gArea!=='undefined'&&gArea==='main');h.hidden=!!off;if(off)return;
 const k=hKey();if(k===hKeyPrev)return;hKeyPrev=k;helperSay(null);
 const seen=S.hlpSeen||(S.hlpSeen={}),first=!seen[k],now=Date.now();
 if(document.getElementById('gscoach'))return;
 if(k==='home'&&S.tipBub!==today()&&typeof deweyTip==='function'){S.tipBub=today();hLast=now;const T=deweyTip();setTimeout(()=>helperSay(T.t),900);save();return}
 if(first||(now-hLast>180000&&Math.random()<.35)){const L=HTIPS[k]||HTIPS[tab]||['Tap me if you need help!'];const intro=first&&!S.hlpIntro,t=intro?'Hi, I’m Dewey, Sprig’s friend! '+'Tap me to add things quickly, or for help. Hold and drag me to move me anywhere.':L[Math.floor(Math.random()*L.length)];
  if(intro)S.hlpIntro=1;seen[k]=1;hLast=now;setTimeout(()=>helperSay(t,intro?'wave':null),900);save()}}
{const _render=render;render=function(){const r=_render.apply(this,arguments);try{helperUpdate()}catch(e){}return r}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-sp=hidehelper]');if(!b)return;st.settings.noHelper=1;save();sprigHelpClose();helperUpdate();toast(`Okay! The + button is back. Turn ${BUDDY} on again in Help.`)});
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=helpertog]');if(!b)return;st.settings.noHelper=st.settings.noHelper?0:1;save();render()});
