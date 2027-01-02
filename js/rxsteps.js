/* Littlespring · Steps that say exactly what goes in, how much and when (15.31).
   A built-in recipe step can name its ingredients with tokens: [3] = ingredient 3 with its amount ("1 onion"),
   [3*1/2] = half of that amount, [3n] = the name only ("onion"). Amounts follow the servings buttons and the
   "Show amounts" units, and the names follow the app's language.
   Translations are looked up by the step's key, where each run of tokens ("[2], [3] and [5]") becomes one slot
   [A], [B]…: "Add [A] and simmer over medium-low heat for 15 minutes." Translators keep the slots and may move them. */

const RXT_ONE=/\[(\d+)(n|\*(\d+)\/(\d+))?\]/;
const RXT_RUN=/\[\d+(?:n|\*\d+\/\d+)?\](?:(?:, and |, | and )\[\d+(?:n|\*\d+\/\d+)?\])*/g;
const RXT_AND={en:' and ',es:' y ',pt:' e ',fr:' et ',de:' und ',zh:'和',ja:'と'};
const rxtHas=s=>RXT_ONE.test(String(s||''));
// the translation key: each run of tokens becomes [A], [B]…
function rxtKey(s){let n=0;return String(s).replace(RXT_RUN,()=>'['+String.fromCharCode(65+n++)+']')}
// one token as text; en = English names (for sharing, prep and labels)
function rxtTok(r,tok,sc,en){const m=RXT_ONE.exec(tok);if(!m)return tok;let i=(r.ing||[])[+m[1]];
 // 15.61: left out while changing amounts, or gone from a saved version (those point at r.gone from 900 up)
 {const g=+m[1]>=900?(r.gone||[])[+m[1]-900]:i&&i.out?i.n:null;if(g)return(!en&&typeof FOODL!=='undefined'&&FOODL?foodName(g):g)+' '+(en?'(left out)':t('(left out)'))}
 if(!i)return'';
 const loc=!en&&typeof FOODL!=='undefined'&&FOODL;
 if(m[2]==='n')return loc&&typeof foodName==='function'?foodName(i.n):i.n;
 const f=m[3]?(+m[3])/(+m[4]):1,q=i.q!=null&&!/^(?:oil for|to taste|for )/i.test(i.u||'');
 if(!q)return loc&&typeof foodName==='function'?foodName(i.n):i.n;
 // part of a count ("half of 2 limes" = 1 lime): use the singular name
 if(f<1&&!i.u&&i.q*sc*f<=1){const one=String(i.n).replace(/(tomato|potato)es$/i,'$1').replace(/([^s])s$/i,'$1');if(one!==i.n&&(!loc||FOODL.full[one]!=null))i={...i,n:one}}
 if(en){const was=typeof FOODL!=='undefined'?FOODL:null;try{if(was)FOODL=null;return typeof ucLine==='function'?ucLine(i,sc*f):ingTxt(i,sc*f)}finally{if(was)FOODL=was}}
 let s=typeof ucLine==='function'?ucLine(i,sc*f):ingTxt(i,sc*f);
 // German: an adjective in front of the food is lowercase mid-sentence ("6 Tassen salzarme Brühe")
 if(loc&&typeof I18L!=='undefined'&&I18L==='de'&&typeof foodName==='function'){const nm=foodName(i.n),lo=nm.replace(/^\p{Lu}\p{Ll}+(?:e|er|es|en|em)(?=\s\p{Lu})/u,w=>w.toLowerCase());if(lo!==nm)s=s.replace(nm,lo)}
 const L=loc&&typeof I18L!=='undefined'?I18L:'';if(L!=='ja'&&L!=='zh')return s;const nm=typeof foodName==='function'?foodName(i.n):i.n;return L==='ja'?rxtJa(s,nm):rxtZh(s,nm)}
// Chinese counts take a measure word: 1 个胡萝卜
function rxtZh(s,nm){if(!nm||!s.endsWith(nm))return s;const a=s.slice(0,-nm.length).trim();return/^[\d¼½¾⅓⅔⅛⅜⅝⅞.\/\s]+$/.test(a)?a.replace(/\s+/g,'')+' 个'+nm:s}
// Japanese puts the amount after the food, with 大さじ/小さじ before the number: オリーブオイル大さじ1, 卵8個
function rxtJa(s,nm){if(!nm||!s.endsWith(nm))return s;let a=s.slice(0,-nm.length).trim();if(!a)return s;
 const m=/^(.+?)\s*(大さじ|小さじ)$/.exec(a);if(m)a=m[2]+m[1].trim();else if(/^[\d¼½¾⅓⅔⅛⅜⅝⅞.\/\s]+$/.test(a))a=a.replace(/\s+/g,'')+'個';return nm+a}
function rxtRun(r,run,sc,lang){let X=run.match(new RegExp(RXT_ONE.source,'g'));{const on=X.filter(x=>{const k=+RXT_ONE.exec(x)[1];return k<900&&!((r.ing||[])[k]||{}).out});if(on.length)X=on}
 const nm=X.map(x=>/n\]$/.test(x));
 // English: a name without its amount reads "the onion"; a run of names only gets one "the"
 let T=X.map((x,j)=>{const v=rxtTok(r,x,sc,lang==='en');return v&&lang==='en'&&nm[j]&&!nm.every(Boolean)?'the '+v:v}).filter(Boolean);
 if(lang==='en'&&nm.every(Boolean)&&T.length)T[0]='the '+T[0];
 if(T.length<2)return T[0]||'';const and=RXT_AND[lang]||RXT_AND.en,sep=/^(?:zh|ja)$/.test(lang)?'、':', ';
 return T.slice(0,-1).join(sep)+(lang==='en'&&T.length>2?',':'')+and+T[T.length-1]}
// the step as the cook reads it, in the app's language when a translation of its key exists
function rxtText(r,s,sc,forceEn){s=String(s);if(!rxtHas(s))return s;sc=sc||1;
 const lang=!forceEn&&typeof I18L!=='undefined'&&I18L!=='en'&&typeof I18N!=='undefined'&&I18N?I18L:'en';
 if(lang!=='en'){const tr=I18N[rxtKey(s)];if(tr){const runs=s.match(RXT_RUN)||[];return tr.replace(/\[([A-Z])\]/g,(x,c)=>{const run=runs[c.charCodeAt(0)-65];return run?rxtRun(r,run,sc,lang):''})}}
 return s.replace(RXT_RUN,run=>rxtRun(r,run,sc,'en'))}
// plain English with names only, for the prep list and heat labels to read
function rxtPlain(r,s){return String(s).replace(new RegExp(RXT_ONE.source,'g'),(x,k)=>{const i=(r.ing||[])[+k];return i&&!i.out?'the '+i.n:''})}
// the steps card list items
function rxtItem(r,s,sc){if(!rxtHas(s))return`<span class="stx">${esc(s)}</span>`;return`<span class="stx" data-notr>${esc(rxtText(r,s,sc))}</span>`}
// every ingredient that has an amount is named in some step (QA and the recipe tasks use this)
function rxtMissing(r){const used=new Set();(r.steps||[]).forEach(s=>String(s).replace(new RegExp(RXT_ONE.source,'g'),(x,k)=>{used.add(+k);return x}));
 return(r.ing||[]).map((i,k)=>[i,k]).filter(([i,k])=>!used.has(k)).map(([i])=>i.n)}
if(typeof module!=='undefined')module.exports={rxtKey,rxtText,rxtPlain,rxtHas,rxtMissing};
