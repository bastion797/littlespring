/* Littlespring · Hide calorie numbers (15.54). st.settings.hideCal, off by default. Counting can make food noise and binge eating
   worse for some people, so this takes calorie numbers, limits and calorie nudges off every page. Food is still logged with its
   calories, so nothing is lost and turning it off brings everything back.
   How: js/i18n.js already looks at every piece of text as it appears; when this is on, ncText drops the parts that give a calorie
   number or limit (“520 kcal · 30 g protein” → “30 g protein”) and hides boxes that only held one. Bars, rings, tips and charts
   about calories are left out at the source below. Anything inside [data-nckeep], and Help and What's new, is left alone. */
function ncOn(){return!!(typeof st!=='undefined'&&st&&st.settings&&st.settings.hideCal)}
const NCW='kcal|calor[ií]\\p{L}*|kalorien\\p{L}*|卡路里|千卡|大卡|热量|カロリー',NCRE=new RegExp(NCW,'iu');
const NCLIM=/faster[- ]loss|calorie (limit|target|goal)|your limit|limit every day/i;
const NCLAB=/^\W*(daily |net |total |today.s )?(calories|kcal)( \(limit\)| a day| total| eaten| burned|\/day| per gram| by meal| by macro)?\W*$/i;
// boxes that are only about calories: the whole card goes
const NCCARD=/^\W*(Avg calories|Filling per calorie)\W*$/i;
const ncSkip=n=>{const p=n.nodeType===1?n:n.parentElement;return!p||(typeof tab!=='undefined'&&(tab==='help'||tab==='changes')&&!!p.closest('#view'))||!!p.closest('[data-nckeep],textarea,script,style')};
// s: the text as shown; o: the English original
function ncCut(o,s){const hit=x=>NCRE.test(x)&&/\d/.test(x);if(NCLIM.test(o)&&!o.includes(' · '))return'';
 return s.split(' · ').map(p=>{if(!hit(p)&&!NCLIM.test(p))return p;const S=p.split(/(?<=[.!?])\s+|(?<=[。！？])/);return S.length>1?S.filter(x=>!hit(x)&&!NCLIM.test(x)).join(' '):null}).filter(x=>x!==null&&x!=='').join(' · ')}
function ncShown(e){if(e.querySelector('img,svg,canvas,input,select,textarea'))return true;const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);let x;while(x=w.nextNode()){if(/[^\s·•|/()]/.test(x.nodeValue)&&!(x.parentElement.closest('[data-nc]')&&e.contains(x.parentElement.closest('[data-nc]'))))return true}return false}
function ncHide(e){for(let i=0;e&&i<5;i++){if(e.id==='view'||e.id==='toast'||e.id==='undo'||e.id==='undoT'||e.id==='sossheet'||e===document.body||e.matches('.wrap,main,section'))return;e.dataset.nc='1';e=e.parentElement;if(!e||ncShown(e))return}}
function ncText(o,s,n){const p=n.parentElement;if(!p||ncSkip(n))return s;
 if(!NCRE.test(o)&&!NCRE.test(s)&&!NCLIM.test(o)){if(p.dataset.nc&&s.trim())delete p.dataset.nc;return s}
 if(NCCARD.test(o)){queueMicrotask(()=>{const c=p.closest('button,.sumg>div,.donut,.card');ncHide(c||p)});return s}
 if(NCLIM.test(o)&&p.closest('label')&&p.closest('label').querySelector('input')){queueMicrotask(()=>ncHide(p.closest('label')));return s}
 if(NCLAB.test(o)){queueMicrotask(()=>{let e=p;for(let i=0;i<3&&e;i++){if(/\d/.test(e.textContent)&&e.textContent.length<70&&!e.matches('.card,#view,.wrap')&&!e.querySelector('input,select')){ncHide(e);return}e=e.parentElement;if(!e||e.textContent.length>=70)break}if(!p.closest('label')||p.tagName==='SPAN'&&!p.closest('label').querySelector('input,select'))ncHide(p)});return s}
 const r=ncCut(o,s);if(r===s)return s;if(!r.trim()){if(p.id==='toast'||p.id==='undoT')return t('Saved');queueMicrotask(()=>{if(!ncShown(p))ncHide(p)});return''}return r}
const ncAttr=(o,s,e)=>ncSkip(e)||!NCRE.test(o)&&!NCRE.test(s)?s:ncCut(o,s);
function ncSet(on){st.settings.hideCal=!!on;if(!on)delete st.settings.hideCal;save();document.querySelectorAll('[data-nc]').forEach(e=>delete e.dataset.nc);if(on)i18nStart();else if(!I18N&&i18nMO)i18nMO.disconnect();render();try{natWidget()}catch(e){}try{natReminders(true)}catch(e){}}
function ncCardHTML(){return`<div class="card" data-nckeep style="margin-bottom:10px"><label class="row" style="gap:10px;flex-wrap:nowrap;margin:0"><input type="checkbox" data-ncset ${ncOn()?'checked':''} style="width:22px;min-height:22px"><span><b>🙈 Hide calorie numbers</b><span class="lab" style="display:block">Takes calorie counts, limits and calorie tips off every page. Food you log is still saved, so you can turn this off any time.</span></span></label></div>`}
document.addEventListener('change',e=>{const c=e.target;if(!c.matches||!c.matches('[data-ncset]'))return;const y=scrollY;ncSet(c.checked);toast(ncOn()?'Those numbers are hidden now':'Calorie numbers are back');scrollTo(0,y)},true);

/* calorie-only pieces, left out at the source */
{const off=(f,v)=>function(){return ncOn()?v:f.apply(this,arguments)};
 kcalNote=off(kcalNote,'');burnHTML=off(burnHTML,'');treatHTML=off(treatHTML,'');treatSetHTML=off(treatSetHTML,'');eatBackHTML=off(eatBackHTML,'');autopilotHTML=off(autopilotHTML,'');fillRowHTML=off(fillRowHTML,'');
 const bad=x=>NCRE.test(x)||NCLIM.test(x),_M=METRICS;METRICS=function(){const L=_M.apply(this,arguments);return ncOn()?L.filter(m=>m[0]!=='kcal'&&m[0]!=='burn'&&m[0]!=='treat'):L};
 const _s=sprigTips;sprigTips=function(){const L=_s.apply(this,arguments);return ncOn()?L.filter(x=>!bad(JSON.stringify(x))):L};
 const _i=insights;insights=function(){const L=_i.apply(this,arguments);if(!ncOn())return L;const v=L.filter(x=>!bad(x.t));Object.keys(L).filter(k=>k.startsWith('__')).forEach(k=>v[k]=L[k]);return v};
 const _n=natPlan;natPlan=function(){const L=_n.apply(this,arguments);return ncOn()?L.filter(x=>!bad(x.title+' '+x.body)):L};
 const _f=rshFacts;rshFacts=function(o){return _f.call(this,ncOn()?{...o,k:0}:o)}}
if(ncOn())i18nStart();
