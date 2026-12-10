/* Goals with a date: "reach 185 lb by March 1", "20 workouts by February 28"… with a progress bar, whether you're on
   track, and when you'll get there at your current pace. On Hub → Overview, and the weight goal on Body → Weight too. */
const GT=[['weight','⚖️','Reach a weight',()=>st.settings.unit||'lb'],['workouts','🏋️','Workouts done','workouts'],['walk','🚶','Distance walked',()=>typeof kmOrMi==='function'?kmOrMi():'mi'],['steps','👟','Total steps','steps'],['med','🧘','Minutes of meditation','min'],['food','🥗','Days of food logged','days'],['sleep','😴','Nights with 7+ hours','nights']];
const goals2=()=>Array.isArray(st.goals2)?st.goals2:(st.goals2=[]);
const gtOf=t=>GT.find(x=>x[0]===t)||GT[0],gUnit=t=>{const u=gtOf(t)[3];return typeof u==='function'?u():u};
function gNow(g){const S=g.start,inR=d=>d>=S&&d<=today();
 switch(g.type){case'weight':{const W=wts();return W.length?+W[W.length-1].w:null}
  case'workouts':return sessions().filter(s=>inR(s.date)).length;
  case'walk':{const H=HB().steps||{};let m=0;Object.keys(H).filter(inR).forEach(d=>m+=(+H[d]||0)*(typeof strideM==='function'?strideM():.75));st.walks.filter(w=>inR(w.d)&&!H[w.d]).forEach(w=>m+=(+w.m||0)*80);return Math.round((typeof toDistU==='function'?toDistU(m):m/1609.34)*10)/10}
  case'steps':{const H=HB().steps||{};return Object.keys(H).filter(inR).reduce((a,d)=>a+(+H[d]||0),0)}
  case'med':return medLog().filter(x=>inR(x.d)).reduce((a,x)=>a+(+x.m||0),0);
  case'food':return new Set(st.food.filter(f=>inR(f.d)).map(f=>f.d)).size;
  case'sleep':return st.sleep.filter(x=>inR(x.d)&&x.h>=7).length}return 0}
// how far along, whether on track, and when you'd get there at this pace
function gStat(g){const now=gNow(g),a=g.startVal!=null?+g.startVal:(g.type==='weight'?now:0),tg=+g.target,span=Math.max(1,(new Date(g.by)-new Date(g.start))/864e5),el=Math.max(0,Math.min(span,(new Date(today())-new Date(g.start))/864e5)),left=Math.ceil((new Date(g.by+'T12:00')-new Date(today()+'T12:00'))/864e5);
 if(now==null)return{now,pct:0,done:false,left,txt:'Log your weight to start tracking.'};const dir=tg>=a?1:-1,need=Math.abs(tg-a)||1,got=dir*(now-a),pct=Math.max(0,Math.min(1,got/need)),done=dir*(now-tg)>=0;
 const exp=el/span,on=pct>=exp-.03;let eta='';if(!done&&got>0&&el>=3){const perDay=got/el,days=Math.ceil((need-got)/perDay);const d=addD(today(),days);eta=`At this pace: ${fmtD(d)}`}
 let rate='';if(g.type==='weight'&&left>0&&!done){const wk=Math.abs(tg-now)/(left/7);rate=`${wk.toFixed(1)} ${gUnit('weight')} a week to go`}
 return{now,pct,done,left,on,eta,rate}}
const gNum=(t,v)=>v==null?'—':t==='steps'?Math.round(v).toLocaleString():t==='weight'||t==='walk'?(Math.round(v*10)/10).toString():Math.round(v).toLocaleString();
let gAdd=false,gType='weight';
function goalsCardHTML(only){const L=goals2().filter(g=>!only||g.type===only);if(only&&!L.length&&!gAdd)return`<div class="card gcard"><div class="ex-top"><h3 style="margin:0">🎯 Weight goal with a date</h3><button class="chip" data-act="gl2add" data-t="weight">Set one</button></div></div>`;
 return`<div class="card gcard"><div class="ex-top"><h3 style="margin:0">🎯 Goals${only?'':' with dates'}</h3>${gAdd?'':`<button class="chip" data-act="gl2add" data-t="${only||'weight'}">+ Add</button>`}</div>
 ${L.length?L.map(g=>{const T=gtOf(g.type),s=gStat(g),u=gUnit(g.type);return`<div class="g2row"><div class="row" style="justify-content:space-between;flex-wrap:nowrap;gap:8px"><b>${T[1]} ${esc(g.type==='weight'?'Reach '+gNum('weight',+g.target)+' '+u:gNum(g.type,+g.target)+' '+u)}</b><span class="lab" style="white-space:nowrap">by ${esc(fmtD(g.by))}</span></div>
  <div class="g2bar"><i style="width:${Math.round(s.pct*100)}%;background:${s.done?'var(--ok)':s.on?'var(--acc)':'var(--warn)'}"></i><b class="g2exp" style="left:${Math.round(Math.min(1,Math.max(0,(new Date(today())-new Date(g.start))/(new Date(g.by)-new Date(g.start)||1)))*100)}%" title="Where you’d be on an even pace"></b></div>
  <div class="row" style="justify-content:space-between;gap:6px;flex-wrap:wrap"><span class="lab">${s.done?'🎉 Done!':`${gNum(g.type,s.now)} now · ${s.left>0?s.left+' day'+(s.left===1?'':'s')+' left':'date passed'}`}</span><span class="g2st ${s.done?'ok':s.on?'on':'off'}">${s.done?'Reached':s.on?'On track':'Behind'}</span></div>
  ${!s.done&&(s.eta||s.rate)?`<div class="lab">${esc([s.rate,s.eta].filter(Boolean).join(' · '))}</div>`:''}<button class="ghost lab g2del" data-act="gl2del" data-id="${esc(g.id)}" aria-label="Delete this goal">Remove</button></div>`}).join(''):(gAdd?'':'<p class="lab" style="margin:6px 0 0">Set a goal with a date and see if you’re on track.</p>')}
 ${gAdd?`<form id="g2f" class="g2form"><label class="f"><span>Goal</span><select id="g2t">${GT.map(t=>`<option value="${t[0]}" ${gType===t[0]?'selected':''}>${t[1]} ${t[2]}</option>`).join('')}</select></label>
  <div class="grid"><label class="f" style="margin:0"><span>Target (${esc(gUnit(gType))})</span><input id="g2v" inputmode="decimal" required value="${gType==='weight'&&st.settings.goal?esc(st.settings.goal):''}"></label><label class="f" style="margin:0"><span>By</span><input id="g2d" type="date" required min="${addD(today(),1)}" value="${addD(today(),56)}"></label></div>
  <div class="row" style="gap:6px;margin-top:8px"><button class="pri">Save goal</button><button type="button" class="ghost" data-act="gl2x">Cancel</button></div></form>`:''}</div>`}
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{
 if(tab==='hub'&&hubMode==='over'&&!document.querySelector('#view .gcard')){const c=document.querySelectorAll('#view .wrap .card');const at=c[1]||c[0];if(at)at.insertAdjacentHTML('afterend',goalsCardHTML())}
 if(tab==='body'&&bodyMode==='weight'&&!document.querySelector('#view .gcard')){const c=document.querySelector('#bodyc .card');if(c)c.insertAdjacentHTML('afterend',goalsCardHTML('weight'))}}catch(e){}return r}}
V0.addEventListener('click',e=>{const b=e.target.closest('[data-act^=gl2]');if(!b)return;const a=b.dataset.act;
 if(a==='gl2add'){gAdd=true;gType=b.dataset.t||'weight';render();setTimeout(()=>{const i=$('#g2v');i&&i.focus()},50);return}if(a==='gl2x'){gAdd=false;render();return}
 if(a==='gl2del'){const U=snap();st.goals2=goals2().filter(g=>g.id!==b.dataset.id);save();render();U('Goal removed')}});
document.addEventListener('change',e=>{if(e.target.id==='g2t'){gType=e.target.value;const v=$('#g2v').value,dd=$('#g2d').value;render();$('#g2d').value=dd}});
V0.addEventListener('submit',e=>{if(e.target.id!=='g2f')return;e.preventDefault();const t=$('#g2t').value,v=num($('#g2v').value),by=$('#g2d').value;if(!(v>0)||!by||by<=today()){toast('Enter a target and a date after today');return}
 const g={id:nid(),type:t,target:v,by,start:today()};g.startVal=t==='weight'?gNow(g):0;if(t==='weight'&&g.startVal==null){toast('Log your weight first');return}if(t==='weight')st.settings.goal=v;
 goals2().push(g);gAdd=false;save();render();toast('Goal set 🎯')});
