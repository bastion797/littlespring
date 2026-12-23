/* Real earned dates for badges and garden rewards.
   The app replays your history day by day (on a copy of your data, cut off at each day) to find the day each
   badge, garden area and garden piece was first earned. Runs once to fix older dates, and again after you
   restore a backup or import health data, so cleared-then-restored data gets every reward back with its date. */
const RW_DAY=/^\d{4}-\d\d-\d\d$/;
function stAt(D){const f=(v,dep)=>{
  if(Array.isArray(v))return v.filter(x=>!(x&&typeof x==='object'&&((typeof x.d==='string'&&x.d.slice(0,10)>D)||(typeof x.date==='string'&&x.date.slice(0,10)>D))));
  if(v&&typeof v==='object'){const K=Object.keys(v);if(K.length&&K.every(k=>RW_DAY.test(k))){const o={};K.forEach(k=>{if(k<=D)o[k]=f(v[k],dep+1)});return o}
   if(dep<3){const o={};K.forEach(k=>o[k]=f(v[k],dep+1));return o}}return v};
 const o=f(JSON.parse(JSON.stringify(st)),0);o.settings={...o.settings,badgesGot:[],badgeLog:[]};return o}
function rwFirstDay(){let m=today();const see=d=>{if(typeof d==='string'&&RW_DAY.test(d.slice(0,10))&&d.slice(0,10)<m&&d>='2000')m=d.slice(0,10)};
 const walk=(v,dep)=>{if(dep>4||!v||typeof v!=='object')return;if(Array.isArray(v)){v.forEach(x=>{if(x&&typeof x==='object'){see(x.d);see(x.date)}});return}
  Object.keys(v).forEach(k=>{if(RW_DAY.test(k))see(k);else if(k!=='settings')walk(v[k],dep+1)})};walk(st,0);return m}
const gKey=n=>String(n).replace(/-(snow|autumn|spring|summer|winter|night)$/,'');
function rwEvalAt(D){const real=st;st=stAt(D);try{
  const ids=progress().badges.filter(b=>b.ok).map(b=>b.id);st.settings.badgeLog=ids.map(id=>({id,d:D}));
  let areas=[],P=[];try{const c=gstats();GAREAS.forEach(a=>{let o=false;try{o=a.open(c)}catch(e){}if(!o)return;areas.push(a.id);try{(a.show?a.show(c):[]).forEach(k=>P.push(gKey(k)))}catch(e){}})}catch(e){}
  return{ids,areas,P}}finally{st=real}}
let rwRunning=false;
async function rewardsRebuild(force){const S=st.settings;if(rwRunning||(!force&&S.rwBuilt>=2))return;rwRunning=true;const t0=Date.now();
 try{if(force){try{S.badgesGot=[...new Set([...(S.badgesGot||[]),...progress().badges.filter(b=>b.ok).map(b=>b.id)])]}catch(e){}} // no flood of celebrations for old rewards
  const first=rwFirstDay(),days=[];for(let d=first;d<=today()&&days.length<4000;d=addD(d,1))days.push(d);if(!days.length)return;
  const got={},area={},piece={},mark=(r,d)=>{r.ids.forEach(x=>{if(!got[x])got[x]=d});r.areas.forEach(x=>{if(!area[x])area[x]=d});r.P.forEach(x=>{if(!piece[x])piece[x]=d})};
  const idx=[];for(let i=6;i<days.length;i+=7)idx.push(i);if(idx[idx.length-1]!==days.length-1)idx.push(days.length-1);
  let prev={ids:new Set(),areas:new Set(),P:new Set()},lastI=-1,k=0;
  for(const i of idx){const r=rwEvalAt(days[i]);
   const fresh=r.ids.some(x=>!prev.ids.has(x))||r.areas.some(x=>!prev.areas.has(x))||r.P.some(x=>!prev.P.has(x));
   if(fresh)for(let j=lastI+1;j<=i;j++)mark(j===i?r:rwEvalAt(days[j]),days[j]);
   prev={ids:new Set(r.ids),areas:new Set(r.areas),P:new Set(r.P)};lastI=i;if(++k%6===0)await new Promise(z=>setTimeout(z,0))}
  // badges: true dates; keep anything earned before that the history can't explain (with its old date)
  const old=Array.isArray(S.badgeLog)?S.badgeLog:[],L=Object.entries(got).map(([id,d])=>({id,d}));old.forEach(e=>{if(e&&!got[e.id])L.push(e)});
  L.sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:0);S.badgeLog=L;S.badgesGot=[...new Set([...(S.badgesGot||[]),...Object.keys(got)])];
  const G=GD(),A=G.at||(G.at={area:{},piece:{},own:{}});Object.assign(A.area,area);Object.assign(A.piece,piece);
  S.rwBuilt=2;save();if(typeof dbgAdd==='function')dbgAdd('info',`Reward dates rebuilt: ${L.length} badges, ${Object.keys(area).length} areas, ${Object.keys(piece).length} garden pieces (${Date.now()-t0} ms)`);
  // this finishes a few seconds after opening the app: never redraw over something being typed (it wiped the sync passphrase)
  const typed=[...document.querySelectorAll('#view input,#view textarea')].some(i=>!/^(checkbox|radio|range|hidden)$/.test(i.type)&&(i===document.activeElement||i.value!==i.defaultValue));
  if(force&&tab==='garden'||tab==='me'&&!typed)render()}
 catch(e){if(typeof dbgAdd==='function')dbgAdd('error','Reward dates: '+(e&&e.message||e))}finally{rwRunning=false}}
setTimeout(()=>rewardsRebuild(false),6000);
// health data imports can add months of history at once: date the rewards it earns properly
{const _ai=applyImport;applyImport=function(){const r=_ai.apply(this,arguments);setTimeout(()=>rewardsRebuild(true),800);return r}}

/* new garden things from now on get today's date; things you buy get the day you bought them */
function rwStampGarden(){try{const G=GD(),A=G.at||(G.at={area:{},piece:{},own:{}}),c=gstats(),d=today();let ch=false;
 GAREAS.forEach(a=>{let o=false;try{o=a.open(c)}catch(e){}if(!o)return;if(!A.area[a.id]){A.area[a.id]=d;ch=true}try{(a.show?a.show(c):[]).forEach(k=>{k=gKey(k);if(!A.piece[k]){A.piece[k]=d;ch=true}})}catch(e){}});
 (G.own||[]).forEach(id=>{if(!A.own[id]){A.own[id]=d;ch=true}});if(ch&&st.settings.rwBuilt>=2)save0()}catch(e){}}
{const _r=render;render=function(){const r=_r.apply(this,arguments);if(tab==='garden'&&st.settings.rwBuilt>=2)setTimeout(rwStampGarden,50);return r}}
const rwFmt=d=>d?new Date(d+'T12:00').toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'}):'';
function gEarned(n){const A=(GD().at)||{},k=gKey(n),m=String(n).match(/^deco-(.+?)(-snow)?$/),d=m?(A.own||{})[m[1]]:(A.piece||{})[k];return d?(m?'Got it ':'Earned ')+rwFmt(d):''}
function badgeDate(id){const e=(st.settings.badgeLog||[]).find(x=>x.id===id);return e?rwFmt(e.d):''}
