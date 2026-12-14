/* Littlespring · More symptoms (12.91). The everyday list stays short; “More symptoms” opens groups (general, head and
   mood, breathing, stomach, muscles and joints, skin, heart, eyes and ears, sleep) and a search box, so you can say
   exactly how you feel. Names are saved in English like before, so patterns, export and sync keep working. */
const SYMG=[
 ['','General',['Tired','Feeling weak','Fever','Chills','Sweating','Dizziness','Low appetite','Very thirsty','Feeling run down','Weight change']],
 ['','Head and mind',['Headache','Migraine','Brain fog','Trouble focusing','Forgetful','Anxious','Low mood','Irritable','Restless','Overwhelmed','Numb or flat','Panicky']],
 ['','Nose, throat and breathing',['Runny nose','Stuffy nose','Sneezing','Sore throat','Cough','Short of breath','Wheezing','Chest tightness','Hoarse voice','Postnasal drip']],
 ['','Stomach and digestion',['Bloating','Heartburn','Nausea','Stomach pain','Cramps','Gas','Diarrhea','Constipation','Vomiting','Food cravings','Feeling too full']],
 ['','Muscles and joints',['Joint pain','Back pain','Neck pain','Shoulder pain','Knee pain','Muscle aches','Stiffness','Swelling','Muscle cramps','Tingling or numbness']],
 ['','Skin and hair',['Rash','Itchy skin','Hives','Acne','Dry skin','Bruising','Hair shedding','Cold sore']],
 ['','Heart and circulation',['Racing heart','Pounding heartbeat','Lightheaded when standing','Cold hands or feet','Hot flashes','Swollen ankles']],
 ['','Eyes, ears and mouth',['Dry eyes','Itchy eyes','Watery eyes','Eye strain','Blurry vision','Earache','Ringing in ears','Dry mouth','Toothache','Jaw pain']],
 ['','Sleep and energy',['Trouble sleeping','Waking up at night','Energy crash','Night sweats','Vivid dreams','Groggy morning']],
 ['','Bladder and cycle',['Peeing often','Burning when peeing','Pelvic pain','Spotting','Tender breasts','PMS']]];
let symMore=false,symQ='';
function symMoreHTML(){const d=today(),T=symL().filter(s=>s.d===d),q=fold(symQ.trim());
 const chip=k=>{const t=T.find(s=>s.k===k);return`<button class="chip" data-act="symtap" data-k="${esc(k)}" aria-pressed="${!!t}">${esc(k)}${t?' · '+['mild','moderate','strong'][t.sev-1]:''}</button>`};
 const G=SYMG.map(([e,n,L])=>[e,n,L.filter(k=>!q||fold(k).includes(q)||fold(typeof t==='function'?t(k):k).includes(q))]).filter(g=>g[2].length);
 return`<div id="symmore" style="margin-top:8px"><input id="symq" type="search" placeholder="Search symptoms" aria-label="Search symptoms" value="${esc(symQ)}" autocomplete="off" style="width:100%">
 ${G.length?G.map(([e,n,L])=>`<div style="margin-top:10px"><div class="lab" style="margin:0 0 4px"><b>${esc(n)}</b></div><div>${L.map(chip).join('')}</div></div>`).join(''):`<p class="lab" style="margin:8px 0 0">Not in the list. Add it with “Something else” below.</p>`}</div>`}
{const _s=symptomsHTML;symptomsHTML=function(){let h=_s.apply(this,arguments);try{
  const btn=`<button class="ghost" data-act="symmore" aria-expanded="${symMore}" style="margin-top:6px">${symMore?'Fewer symptoms':'+ More symptoms'}</button>${symMore?symMoreHTML():''}`;
  h=h.replace(/<form id="symf"/,btn+'<form id="symf"')}catch(e){}return h}}
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act=symmore]');if(!b)return;symMore=!symMore;if(!symMore)symQ='';render();if(symMore)setTimeout(()=>{const q=$('#symq');if(q)q.focus({preventScroll:true})},50)});
V0.addEventListener('input',e=>{if(e.target.id!=='symq')return;symQ=e.target.value;const m=$('#symmore');if(!m)return;const pos=e.target.selectionStart;m.outerHTML=symMoreHTML();const q=$('#symq');if(q){q.focus();try{q.setSelectionRange(pos,pos)}catch(x){}}});
