/* Littlespring · First-run choices (12.90).
   1. Before anything else, pick your language (every language in LANGS that's ready shows up here automatically).
   2. On "About you": units (metric or imperial, plus °C or °F), the details calories need (gender, age, height,
      weight: required), and whether to track periods (on by default for female and non-binary; turn it off any time). */

/* ---------- temperature follows the unit system unless you pick otherwise ---------- */
function tempIsC(){const S=st.settings;return S.tempU?S.tempU==='c':S.unit==='kg'}

/* ---------- 1. the language screen ---------- */
const LANGFLAG={en:'Hello!',es:'¡Hola!',pt:'Olá!',fr:'Bonjour !',de:'Hallo!',zh:'你好！',ja:'こんにちは！'};
// "choose your language" and "change it any time" in each language; only the languages on offer are shown
const LANGPICK={es:['Elige tu idioma','Puedes cambiarlo cuando quieras en Yo › Ajustes.'],pt:['Escolha seu idioma','Você pode mudar quando quiser em Eu › Ajustes.'],
 fr:['Choisis ta langue','Tu peux la changer quand tu veux dans Moi › Réglages.'],de:['Wähle deine Sprache','Du kannst sie jederzeit unter Ich › Einstellungen ändern.'],
 zh:['选择你的语言','你可以随时在 我 › 设置 中更改。'],ja:['言語を選んでください','「マイページ › 設定」でいつでも変更できます。']};
// every language but English was translated by AI and isn't checked by a native speaker yet (LANG_AI in i18n.js)
const LANGAINOTE={en:'Languages other than English were translated by AI and are still being checked.',es:'Traducido con IA; aún no lo revisa un hablante nativo.',pt:'Traduzido com IA; ainda não revisado por um falante nativo.',fr:'Traduit par IA ; pas encore relu par une personne de langue maternelle.',de:'Mit KI übersetzt; noch nicht von Muttersprachlern geprüft.',zh:'由 AI 翻译，尚未经母语人士检查。',ja:'AIで翻訳しました。まだネイティブスピーカーの確認を受けていません。'};
function langPickShow(){const S=st.settings;let o=document.getElementById('langpick');
 if(S.welcomed||S.langSet){if(o)o.remove();return}
 const L=Object.keys(LANGS).filter(langOK);if(L.length<2){S.langSet=1;return}
 if(!o){o=document.createElement('div');o.id='langpick';o.className='tourask';o.setAttribute('role','dialog');o.setAttribute('aria-label','Language · Idioma');o.dataset.notr='1';document.body.appendChild(o)}
 const cur=appLang();
 o.innerHTML=`<div class="tourcard" style="text-align:center"><img src="img/art/still-lang-hello.webp" alt="" style="width:120px;height:120px;object-fit:contain"><h2 style="margin:6px 0 2px">Choose your language</h2><p class="lab" style="margin:0 0 12px" data-notr>${L.filter(c=>LANGPICK[c]).map(c=>`<span lang="${LANGS[c][1]}">${LANGPICK[c][0]}</span>`).join(' · ')}</p>
  <div class="langlist">${L.map(c=>`<button class="langbtn${c===cur?' pri':''}" data-lang="${c}" lang="${LANGS[c][1]}"><b>${esc(LANGS[c][0])}</b><span>${esc(LANGFLAG[c]||'')}</span></button>`).join('')}</div>
  ${L.some(c=>typeof LANG_AI!=='undefined'&&LANG_AI.includes(c))?`<p class="lab" id="langainote" style="margin:10px 0 0" data-notr>${LANGAINOTE.en}${L.filter(c=>typeof LANG_AI!=='undefined'&&LANG_AI.includes(c)&&LANGAINOTE[c]).map(c=>` · <span lang="${LANGS[c][1]}">${LANGAINOTE[c]}</span>`).join('')}</p>`:''}
  <p class="lab" style="margin:12px 0 0" data-notr>You can change this any time in Me › Settings.${L.filter(c=>LANGPICK[c]).map(c=>` · <span lang="${LANGS[c][1]}">${LANGPICK[c][1]}</span>`).join('')}</p></div>`}
document.addEventListener('click',async e=>{const b=e.target.closest('#langpick [data-lang]');if(!b)return;const S=st.settings,c=b.dataset.lang;
 S.lang=c;S.langSet=1;// metric is the usual choice outside the US: suggest it, still changeable on the next screens
 if(!S.unitPicked&&c!=='en'&&S.unit!=='kg'){try{setUnit('kg')}catch(x){S.unit='kg'}}
 save();const o=document.getElementById('langpick');if(o)o.remove();if(c!=='en')await i18nLoad(c);render()});
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{langPickShow()}catch(e){}return r}}
setTimeout(()=>{try{langPickShow()}catch(e){}},0);

/* ---------- 2. units: clearer labels, and °C / °F ---------- */
unitSeg=function(){const S=st.settings,m=S.unit==='kg',c=tempIsC();
 return`<div class="unitbox"><div class="lab" style="margin:10px 0 4px">Units</div><div class="seg" style="width:100%"><button data-act="usys" data-u="lb" aria-pressed="${!m}">Imperial: lb, ft, miles</button><button data-act="usys" data-u="kg" aria-pressed="${m}">Metric: kg, cm, km</button></div>
 <div class="lab" style="margin:8px 0 4px">Temperature</div><div class="seg" style="width:100%"><button data-act="tempu" data-u="f" aria-pressed="${!c}">°F Fahrenheit</button><button data-act="tempu" data-u="c" aria-pressed="${c}">°C Celsius</button></div></div>`};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act=tempu],[data-act=usys]');if(!b)return;const S=st.settings;S.unitPicked=1;
 if(b.dataset.act==='tempu'){e.stopPropagation();S.tempU=b.dataset.u;delete S.gWx;save();render()}},true);

/* ---------- 3. "About you": what's required, and period tracking ---------- */
function cyDefault(sex){return sex==='f'||sex==='x'}
function wzAboutExtra(){const S=st.settings,P=prof(),on=S.cyTouched?!!S.cycleOn:cyDefault(P.sex);
 return`<div class="card" id="wzcycle"><label class="row" style="gap:10px;flex-wrap:nowrap;align-items:center"><input type="checkbox" id="wzcy" ${on?'checked':''} style="width:24px;min-height:24px;flex:none"><span><b>Track my periods</b><span class="lab" style="display:block">On for female and non-binary unless you turn it off. Change it any time in Me › Goals and calories.</span></span></label></div>`}
{const _v=vWelcome;vWelcome=function(){const r=_v.apply(this,arguments);try{if(wzStep===1){const c=document.getElementById('calc');if(c&&!document.getElementById('wzneed')){c.insertAdjacentHTML('beforebegin','<p class="lab" id="wzneed" style="margin:-2px 0 8px"><b>Gender, age, height and weight are needed</b> to work out your calories. Everything else in setup is optional and can be added later.</p>');c.insertAdjacentHTML('afterend',wzAboutExtra())}}}catch(e){}return r}}
// gender sets the period-tracking default until you choose yourself
V0.addEventListener('change',e=>{const t=e.target,S=st.settings;
 if(t.id==='wzcy'){S.cyTouched=1;S.cycleOn=t.checked;S.cyAsked=1;save();return}
 // during setup, refresh the calorie numbers when a detail changes (keeps focus on the field you moved to)
 if(t.dataset&&t.dataset.c&&t.dataset.c!=='sex'&&!S.welcomed&&wzStep===1){setTimeout(()=>{const a=document.activeElement,k=a&&a.dataset&&a.dataset.c,av=k&&a.tagName==='INPUT'?a.value:null;render();if(k){const n=document.querySelector(`[data-c="${k}"]`);if(n){n.focus({preventScroll:true});
   // keep what's in the box you moved to (not a filled-in “0”) and put the cursor at the end, so typing 6 in inches never becomes 60
   if(av!=null&&n.tagName==='INPUT'){n.value=av;try{n.setSelectionRange(av.length,av.length)}catch(e){}}}}},0);return}
 if(t.dataset&&t.dataset.c==='sex'){setTimeout(()=>{if(!S.cyTouched){S.cycleOn=cyDefault(t.value);S.cyAsked=1;save()}const x=document.getElementById('wzcy');if(x)x.checked=S.cyTouched?!!S.cycleOn:cyDefault(t.value);
  if(!S.welcomed&&wzStep===1)render()},0)}});
// whatever setup ends with, save the period choice
{const _f=finishWelcome;finishWelcome=function(){const S=st.settings;if(!S.cyTouched&&S.cycleOn==null&&prof().sex){S.cycleOn=cyDefault(prof().sex);S.cyAsked=1}return _f.apply(this,arguments)}}

/* 12.92: the last setup step offers the app lock (fingerprint, face or PIN), ticked by default; people can untick it */
const wzLockOK=()=>typeof NATIVE!=='undefined'&&NATIVE;
function wzLockHTML(){const on=st.settings.wzLock!==false;
 return`<div class="card" id="wzlock"><img src="img/art/still-lock-sprig.webp" alt="" style="width:88px;height:88px;object-fit:contain;display:block;margin:0 auto 6px"><label class="row" style="gap:10px;flex-wrap:nowrap;align-items:flex-start"><input type="checkbox" id="wzlk" ${on?'checked':''} style="width:22px;min-height:22px;margin-top:2px"><span><b>Lock Littlespring with your fingerprint, face or PIN</b><br><span class="lab">Asks when you open the app, so nobody else can see your health data on this phone. Untick it if you’d rather not. You can change it any time in Me › Settings.</span></span></label></div>`}
{const _v=vWelcome;vWelcome=function(){const r=_v.apply(this,arguments);try{if(wzStep===(typeof frLast==='function'?frLast():3)&&wzLockOK()&&!document.getElementById('wzlock')){const n=document.querySelector('#view [data-act=wz][data-g=next]');const row=n&&n.closest('.row');if(row)row.insertAdjacentHTML('beforebegin',wzLockHTML())}}catch(e){}return r}}
document.addEventListener('change',e=>{if(e.target.id==='wzlk'){st.settings.wzLock=e.target.checked;save()}});
{const _f=finishWelcome;finishWelcome=function(){const S=st.settings,want=wzLockOK()&&S.wzLock!==false&&wzStep===(typeof frLast==='function'?frLast():3);const r=_f.apply(this,arguments);
 if(want)setTimeout(()=>{nat('LSExtras','setLock',{on:true}).then(x=>{if(typeof NS!=='undefined')NS.lock={...(NS.lock||{}),...(x||{})};if(x&&x.on)toast('App lock on')}).catch(e=>toast(/confirm/i.test(String(e&&e.message||e))?'App lock stays off. Turn it on any time in Me › Settings.':'Set up a screen lock on your phone first, then turn on App lock in Me › Settings'))},600);return r}}
