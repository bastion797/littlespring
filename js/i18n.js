/* Littlespring · Languages. The app is written in English; this swaps every piece of text on screen for the chosen
   language as it appears, using i18n/<lang>.json ({"English text": "translation"}). Keys use {n} for numbers and {x} for
   anything else filled in at run time; a translation can reorder them as {1}, {2}… Untranslated text stays in English.
   Dates and numbers follow the chosen language too. Tools: tools/i18n/extract.py (keys) and tools/i18n/check.py (gaps). */

const LANGS={en:['English','en-US'],es:['Español','es-419'],pt:['Português','pt-BR'],fr:['Français','fr-FR'],de:['Deutsch','de-DE'],zh:['中文（简体）','zh-CN'],ja:['日本語','ja-JP']};
// languages people can pick; one in LANGS but not here is still being translated (testers: st.settings.langBeta=true shows all)
const I18N_READY=['en','es','pt','fr','de','zh','ja'];
// translated by AI and not yet checked by a native speaker: Me › Settings says so and offers "Report a translation" (take a language out once it's reviewed)
const LANG_AI=['es','pt','fr','de','zh','ja'];
const langOK=c=>LANGS[c]&&(I18N_READY.includes(c)||(st&&st.settings&&st.settings.langBeta));
let I18N=null,I18P={byFirst:{},any:[]},I18L='en';
function appLang(){const s=st&&st.settings&&st.settings.lang;if(s&&langOK(s))return s;const n=(navigator.language||'en').slice(0,2).toLowerCase();return langOK(n)?n:'en'}
function speechLang(){return(LANGS[I18L]||LANGS.en)[1]}

/* ---------- looking up a translation ---------- */
const i18nNum=/(?<![\w{])\d(?:[\d,.]|[\u202f\u00a0 ](?=\d{3}(?!\d)))*/g; // 1,900 · 1.900 · 1 900 (French)
function i18nFill(tr,vals){let k=0;return tr.replace(/\{(\d+|n|x)\}/g,(m,g)=>{const v=/\d/.test(g)?vals[+g-1]:vals[k++];return v==null?m:v})}
function t(s){if(!I18N||s==null)return s;const raw=String(s),m=raw.match(/^(\s*)([\s\S]*?)(\s*)$/),core=m[2];if(!core)return raw;
 let r=I18N[core];
 if(r==null){const nums=core.match(i18nNum);if(nums){const k=core.replace(i18nNum,'{n}');if(I18N[k]!=null)r=i18nFill(I18N[k],nums)}}
 // a leading emoji or arrow (“😮‍💨 Snoring”, “→ Sled”) keeps its place and the words after it are translated
 if(r==null){const q=core.match(/^((?:[\p{Extended_Pictographic}\u200d\ufe0f\u20e3]|[→•·✓✔︎]\ufe0f?)+\s*)(\S[\s\S]*)$/u);if(q){const y=t(q[2]);if(y!==q[2])r=q[1]+y}}
 if(r==null){const w=core.slice(0,core.search(/\s|$/)),cands=(I18P.byFirst[w]||[]).concat(I18P.any);for(const p of cands){const x=core.match(p.re);if(x){r=i18nFill(p.tr,x.slice(1).map(v=>{if(/^[\d,.\u202f\u00a0 ]+$/.test(v))return v;const y=t(v);if(y!==v)return y;const z=v.replace(/[.!?,]$/,'');const w=t(z);return w!==z?w+v.slice(z.length):v}));break}}}
 // “Oats · 1 cup”, “Level 2 · Rookie”: pieces joined with · are translated one by one (food names too)
 if(r==null&&core.includes(' · ')&&!t.inDot){t.inDot=1;try{const P=core.split(' · '),Q=P.map(p=>{let y=t(p);if(y===p&&typeof fN==='function')y=fN(p);return y});if(Q.some((q,i)=>q!==P[i]))r=Q.join(' · ')}finally{t.inDot=0}}
 return r==null?raw:m[1]+r+m[3]}
// spoken cues: the whole line if known, otherwise sentence by sentence ("Warm-up done. First up: Goblet squat.")
let I18F=null;const firstS=x=>x.split(/(?<=[.!?])\s+/)[0];
function sayT(s){const w=t(s);if(w!==s)return w;
 // first sentences of longer texts (a spoken form cue is the first sentence of the exercise's how-to)
 if(!I18F){I18F={};for(const[k,v]of Object.entries(I18N))if(/[.!?]\s/.test(k))I18F[firstS(k)]=firstS(v)}
 const one=x=>{let y=t(x);if(y!==x)return y;y=I18F[x];if(y)return y;const z=x.replace(/[.!?,]$/,''),e=x.slice(z.length);y=t(z);return y!==z?y+e:null};
 return s.split(/(?<=[.!?])\s+/).map(x=>one(x)||x.split(/(?<=,)\s+/).map(c=>one(c)||c).join(' ')).join(' ')}
function i18nCompile(D){const P={byFirst:{},any:[]};
 for(const[k,v]of Object.entries(D)){if(!/\{[xn]\}/.test(k)||!v)continue;const esc=k.replace(/[.*+?^$()|[\]\\]/g,'\\$&').replace(/\{x\}/g,'(.+?)').replace(/\{n\}/g,'(\\d[\\d,.]*)').replace(/\\\{/g,'{');
  // a pattern needs enough real words of its own, so “{x} of {x}” can't grab any sentence that has “of” in it
  const lit=k.replace(/\{[xn]\}/g,'').replace(/[^A-Za-z]/g,''),xs=(k.match(/\{x\}/g)||[]).length;if(xs&&lit.length<(xs>1||/^\{x\}.*\{x\}$/.test(k)?10:5))continue;
  let re;try{re=new RegExp('^'+esc+'$')}catch(e){continue}const first=k.slice(0,k.search(/\s|$/)),o={re,tr:v};if(/\{[xn]\}/.test(first))P.any.push(o);else(P.byFirst[first]=P.byFirst[first]||[]).push(o)}
 return P}

/* ---------- translating the page as it changes ---------- */
const I18O=new WeakMap(),I18M=new WeakMap(),I18A=['placeholder','aria-label','title','alt'];
function i18nNode(n){if(n.nodeType===3){const p=n.parentNode;if(!p||p.closest&&p.closest('script,style,textarea,[data-notr],[contenteditable=true]'))return;const o=I18O.has(n)?I18O.get(n):n.nodeValue;
  if(!/[A-Za-z]/.test(o))return;let tr=t(o);if(ncOn())tr=ncText(o,tr,n);if(tr!==o){I18O.set(n,o);if(n.nodeValue!==tr)n.nodeValue=tr}return}
 if(n.nodeType!==1||n.closest('[data-notr]'))return;
 // sentences with bold words inside (“Tap <b>Save</b> to keep it”) are translated whole, so the words can move
 const mx=new Set();if(n.matches&&n.matches('b,strong,i,em'))mx.add(n.parentElement);n.querySelectorAll('b,strong,i,em').forEach(e=>mx.add(e.parentElement));
 for(const e of mx){if(!e||I18M.get(e)===e.innerHTML||e.closest('script,style,textarea,[data-notr],[contenteditable=true]'))continue;
  if(![...e.childNodes].every(c=>c.nodeType===3||c.nodeType===1&&/^(B|STRONG|I|EM)$/.test(c.tagName)&&!c.attributes.length&&c.children.length===0))continue;
  const h=e.innerHTML.replace(/\s+/g,' ').replace(/<strong>/g,'<b>').replace(/<\/strong>/g,'</b>');if(!/[A-Za-z]{2}/.test(h.replace(/<[^>]+>/g,'')))continue;
  const k=h.trim(),tr=t(k);if(tr!==k){e.innerHTML=tr;I18M.set(e,e.innerHTML)}}
 const els=[n,...n.querySelectorAll('[placeholder],[aria-label],[title],[alt]')];for(const e of els)for(const a of I18A){const v=e.getAttribute&&e.getAttribute(a);if(v&&/[A-Za-z]/.test(v)){let tr=t(v);if(ncOn())tr=ncAttr(v,tr,e);if(tr!==v)e.setAttribute(a,tr)}}
 const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT);let x;while(x=w.nextNode())i18nNode(x)}
let i18nMO=null;
function i18nStart(){if(i18nMO)i18nMO.disconnect();if(!I18N&&!ncOn())return;i18nNode(document.body);document.title=t('Littlespring');
 i18nMO=new MutationObserver(R=>{for(const r of R){if(r.type==='characterData')i18nNode(r.target);else if(r.type==='attributes'){if(I18A.includes(r.attributeName))i18nNode(r.target.ownerElement||r.target)}else r.addedNodes.forEach(i18nNode)}});
 i18nMO.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:I18A})}

/* dates and numbers in the chosen language (code that asks for "the phone's default" gets the app's language) */
{const loc=()=>(LANGS[I18L]||LANGS.en)[1];for(const[P,fs]of[[Date.prototype,['toLocaleDateString','toLocaleTimeString','toLocaleString']],[Number.prototype,['toLocaleString']]])for(const f of fs){const o=P[f];P[f]=function(l,opt){return o.call(this,l===undefined&&I18L!=='en'?loc():l,opt)}}}

async function i18nLoad(code){I18L=code;I18F=null;document.documentElement.lang=(LANGS[code]||LANGS.en)[1];
 if(code==='en'){I18N=null;I18P={byFirst:{},any:[]};if(i18nMO)i18nMO.disconnect();if(typeof NCRE!=='undefined'&&NCRE&&ncOn())i18nStart();return}
 try{const r=await fetch('i18n/'+code+'.json');const D=await r.json();I18N=D;I18P=i18nCompile(D)}catch(e){I18N=null;return}
 i18nStart()}
// reminders: titles and texts in the chosen language
{const _np=natPlan;natPlan=function(){const L=_np();return I18N?L.map(n=>({...n,title:t(n.title),body:t(n.body)})):L}}

/* ---------- the setting (Me → Settings, at the top) ---------- */
function langHTML(){if(typeof LANGS==='undefined'||!LANGS||typeof st==='undefined')return'';if(Object.keys(LANGS).filter(langOK).length<2)return'';return`<div class="card" id="langcard"><label class="f" style="margin:0"><span>🌐 Language · Idioma</span><select id="langsel">${Object.entries(LANGS).filter(([c])=>langOK(c)).map(([c,[n]])=>`<option value="${c}" ${c===I18L?'selected':''}>${n}</option>`).join('')}</select></label>${LANG_AI.includes(I18L)?`<p class="lab" id="langai" style="margin:8px 0 6px">This language was translated by AI and hasn’t been checked by a native speaker yet, so a few words may be off.</p><button class="ghost wide" data-act="trfix">📝 Report a translation</button>`:''}</div>`}
V0.addEventListener('click',e=>{if(e.target.closest('[data-act=trfix]')&&typeof fbOpen==='function')fbOpen('words')});
V0.addEventListener('change',async e=>{if(e.target.id!=='langsel')return;st.settings.lang=e.target.value;save();if(st.settings.lang==='en'){location.reload();return}await i18nLoad(st.settings.lang);render();try{natReminders(true)}catch(x){}});
window.__i18nP=i18nLoad(appLang());
