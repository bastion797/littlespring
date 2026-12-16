/* Littlespring · Bugs and feedback (12.82): a short template per kind (bug, idea, confusing, love), screenshots and videos,
   and (if you allow it) the app version, phone, page and recent errors. Nothing is sent until you send it:
   - Send privately: the phone's share menu with the report and the files (email, Messages, Drive…).
   - Post on GitHub: opens the matching GitHub issue form (.github/ISSUE_TEMPLATE/<kind>.yml) filled in; files are dropped in there.
   Where it goes (feedback-config.json at the top of the project):
   - "github": "owner/repo" → GitHub opens with the issue filled in, labeled "feedback" (since 12.93 it never posts
     by itself with your sync token, so you see exactly what becomes public). A workflow (.github/workflows/feedback.yml) keeps a list of
     every feedback issue in FEEDBACK.md. Issues on a public repo are public, and the form says so.
   - "email": also offered, opens your email app.
   - "form" (14.11): an https address of a form-to-email service (FormSubmit's /ajax/ address with its random key, so no
     email address is ever in the app). Then "Send privately" sends the report and screenshots (up to 10 MB) straight
     there, not public, with an optional email to reply to. Without it, "Send privately" opens the share menu. */

let FB_TO='',FB_GH='bastion797/littlespring',FB_FORM='';
fetch('feedback-config.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).then(c=>{if(c&&/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.email||''))FB_TO=c.email;if(c&&/^https:\/\/formsubmit\.co\/ajax\/[\w-]+$/.test(c.form||''))FB_FORM=c.form;if(c&&c.github!==undefined)FB_GH=/^[\w.-]+\/[\w.-]+$/.test(c.github)?c.github:''}).catch(()=>{});
const FB_KINDS=[['bug','Something’s broken'],['idea','An idea'],['confusing','Something’s confusing'],['love','Something I love'],['words','A translation']];

// keep the last few errors (message and where), so a bug report can say what went wrong
const fbErr=m=>{try{const L=JSON.parse(localStorage.getItem('ls_errs')||'[]');L.push(new Date().toISOString().slice(0,16)+' '+String(m).slice(0,180));localStorage.setItem('ls_errs',JSON.stringify(L.slice(-5)))}catch(e){}};
addEventListener('error',e=>fbErr((e.message||'error')+(e.filename?' @'+e.filename.split('/').pop()+':'+e.lineno:'')));
addEventListener('unhandledrejection',e=>fbErr('promise: '+(e.reason&&e.reason.message||e.reason)));

function fbDetails(){const ua=navigator.userAgent,android=(ua.match(/Android [\d.]+/)||[''])[0],dev=(ua.match(/;\s*([^;)]+)\s+Build\//)||[,''])[1];
 const errs=(()=>{try{return JSON.parse(localStorage.getItem('ls_errs')||'[]')}catch(e){return[]}})();
 return[`App: Littlespring ${APP_VER}${typeof NATIVE!=='undefined'&&NATIVE?' (Android app'+(typeof NS!=='undefined'&&NS.build?', build '+NS.build:'')+')':' (web)'}`,
  `Phone: ${[dev,android].filter(Boolean).join(', ')||(navigator.platform||'unknown')} · screen ${screen.width}×${screen.height}`,
  `Page: ${location.hash||'#home'}`,`Language: ${typeof I18L!=='undefined'?I18L:'en'}`,errs.length?'Recent errors:\n'+errs.join('\n'):'Recent errors: none',...(typeof DBG!=='undefined'&&DBG.on?['Debug log (last 25):',...DBG.log.slice(-25).map(x=>new Date(x.t).toTimeString().slice(0,8)+' ['+x.lv+'] '+x.m.split('\n')[0].slice(0,200))]:[])].join('\n')}

let fbKind='bug',fbFiles=[];
const FB_WHERE=['Home','Train','Eat','Body','Mind','Hub','Me','Garden','Sprig or Dewey','Somewhere else'];
// the template: a few short questions per kind, so every report has what's needed to fix or build it
const FB_Q={bug:[['where','Where in the app?','sel'],['doing','What were you doing?','I opened… then tapped…'],['happened','What happened?','It froze / showed the wrong number / …'],['expected','What did you expect to happen?',''],['often','How often does it happen?','often']],
 idea:[['idea','What’s your idea?',''],['why','What would it help you with?','So I could…']],
 confusing:[['where','Where in the app?','sel'],['what','What was confusing?',''],['better','What would make it clearer?','']],
 love:[['what','What do you love?',''],['more','Anything you’d like more of?','']],
 words:[['where','Where in the app?','sel'],['shown','What does it say now?','Copy the words, or add a screenshot'],['better','What should it say instead?','']]};
const FB_OFTEN=['Every time','Sometimes','Only once'];
const FB_MAX=50*1024*1024;
function fbVals(){const V={};{const r=document.getElementById('fbreply');if(r)V.reply=r.value.trim()}(FB_Q[fbKind]||[]).forEach(([id])=>{const el=document.getElementById('fbq-'+id);if(el)V[id]=el.value.trim()});return V}
function fbFilesHTML(){return fbFiles.length?`<div class="fb-files">${fbFiles.map((f,i)=>`<div class="fb-file">${/^image\//.test(f.type)?`<img src="${URL.createObjectURL(f)}" alt="">`:'<span aria-hidden="true">📷</span>'}<span>${esc(f.name.slice(0,28))} · ${Math.max(1,Math.round(f.size/1024/1024*10)/10)} MB</span><button type="button" class="ghost" data-fbrm="${i}" aria-label="Remove ${esc(f.name)}">✕</button></div>`).join('')}</div>`:''}
function fbOpen(kind,keep){if(kind)fbKind=kind;const V=keep?fbVals():{};let o=document.getElementById('fbsheet');if(!o){o=document.createElement('div');o.id='fbsheet';document.body.appendChild(o)}
 const Q=FB_Q[fbKind]||FB_Q.bug,where=(location.hash||'#home').slice(1);
 const field=([id,l,ph])=>ph==='sel'?`<label class="f"><span>${esc(l)}</span><select id="fbq-${id}">${FB_WHERE.map(w=>`<option${(V[id]||FB_WHERE.find(x=>x.toLowerCase()===where)||'')===w?' selected':''}>${esc(w)}</option>`).join('')}</select></label>`
  :ph==='often'?`<label class="f"><span>${esc(l)}</span><select id="fbq-${id}">${FB_OFTEN.map(w=>`<option${V[id]===w?' selected':''}>${esc(w)}</option>`).join('')}</select></label>`
  :`<label class="f"><span>${esc(l)}</span><textarea id="fbq-${id}" rows="${id==='happened'||id==='idea'||id==='what'?3:2}" placeholder="${esc(ph||'')}">${esc(V[id]||'')}</textarea></label>`;
 o.innerHTML=`<div class="box" role="dialog" aria-label="Report a bug or send feedback"><div class="ex-top"><b style="font-size:18px">Bugs and feedback</b><button type="button" class="ghost" data-fb="x" aria-label="Close">✕</button></div>
  <div class="fb-top"><img src="${typeof buddyArt==='function'?buddyArt('talk'):'img/art/anim-idle.webp'}" alt="" class="fb-dew"><p class="lab" style="margin:0">A few short questions, so the person who makes Littlespring can fix it or build it.</p></div>
  <div class="row" style="gap:6px;margin:10px 0" role="radiogroup" aria-label="What kind of feedback">${FB_KINDS.map(([k,l])=>`<button type="button" class="chip" role="radio" aria-checked="${fbKind===k}" aria-pressed="${fbKind===k}" data-fbk="${k}">${esc(l)}</button>`).join('')}</div>
  ${Q.map(field).join('')}
  <div class="f"><span>Screenshots or a short video</span><label class="btn ghost wide" style="text-align:center"><input type="file" id="fbfiles" accept="image/*,video/*" multiple hidden>📷 Add screenshots or videos</label><div id="fbfl">${fbFilesHTML()}</div><p class="lab" style="margin:4px 0 0">${FB_FORM?'Up to 10 MB in all. Check they don’t show private health details.':'Up to 50 MB in all. Check they don’t show private health details.'}</p></div>
  <label class="row" style="gap:8px;margin:10px 0;flex-wrap:nowrap"><input type="checkbox" id="fbdet" checked style="width:22px;min-height:22px"><span>Include app details (version, phone model, the page you were on and recent errors). No health data is included.</span></label>
  ${FB_FORM?`<label class="f"><span>Your email, only if you’d like a reply (optional)</span><input type="email" id="fbreply" autocomplete="email" value="${esc(V.reply||'')}"></label><button class="pri wide" data-fb="form">Send privately</button><p class="lab" style="margin:6px 0 10px;text-align:center">Goes straight to the person who makes Littlespring, by email through FormSubmit. Not public.</p>`
  :`<button class="pri wide" data-fb="share">Send privately</button><p class="lab" style="margin:6px 0 10px;text-align:center">Opens your phone’s share menu with your report and files${FB_TO?`, ready to email to ${esc(FB_TO)}`:''}.</p>`}
  ${FB_GH?`<button class="ghost wide" data-fb="gh">Post on GitHub instead</button><p class="lab" style="margin:6px 0 10px;text-align:center">Public, and needs a GitHub account. Drag your screenshots or videos into the GitHub form.</p>`:''}
  <button class="ghost wide" data-fb="copy">Copy it</button></div>`;
 o.hidden=false;setTimeout(()=>{const t=o.querySelector('textarea');t&&t.focus()},150)}
function fbFilled(){const V=fbVals();return(FB_Q[fbKind]||[]).some(([id,,ph])=>ph!=='sel'&&ph!=='often'&&V[id])}
function fbText(){const V=fbVals(),det=(document.getElementById('fbdet')||{}).checked,kind=(FB_KINDS.find(k=>k[0]===fbKind)||FB_KINDS[0])[1];
 const lines=(FB_Q[fbKind]||[]).filter(([id])=>V[id]).map(([id,l])=>`${l}\n${V[id]}`);
 const head=V.happened||V.idea||V.what||V.shown||'';
 return{subject:`Littlespring feedback: ${kind}${head?' · '+head.split(/\s+/).slice(0,6).join(' '):''}`,body:`${lines.join('\n\n')||'(no message)'}${fbFiles.length?`\n\nAttached: ${fbFiles.map(f=>f.name).join(', ')}`:''}\n\n— — —\nType: ${kind}${det?'\n'+fbDetails():''}`,V,kind}}
// private: the share menu with the report and the files (email, Messages, Drive…)
async function fbShare(T){const text=(FB_TO?`To: ${FB_TO}\n\n`:'')+T.body;
 try{if(typeof NATIVE!=='undefined'&&NATIVE){const files=[];for(const f of fbFiles){const b64=await new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(String(r.result).split(',')[1]);r.onerror=no;r.readAsDataURL(f)});
   const w=await nat('Filesystem','writeFile',{path:'fb-'+Date.now()+'-'+f.name.replace(/[^\w.-]+/g,'_'),data:b64,directory:'CACHE'});files.push(w.uri)}
  await nat('Share','share',{title:T.subject,text,...(files.length?{files}:{}),dialogTitle:'Send your report'});return true}
  const d={title:T.subject,text};if(fbFiles.length)d.files=fbFiles;
  if(navigator.canShare&&navigator.canShare(d)){await navigator.share(d);return true}
  if(!fbFiles.length&&navigator.share){await navigator.share({title:T.subject,text});return true}}catch(e){if(e&&e.name==='AbortError')return'cancel'}
 if(FB_TO){location.href=`mailto:${FB_TO}?subject=${encodeURIComponent(T.subject)}&body=${encodeURIComponent(T.body)}`;if(fbFiles.length)toast('Attach your screenshots in the email');return true}
 return false}
// 14.11 private, no email app needed: the report goes to the form-to-email service (FormSubmit), which emails it on
async function fbSendForm(T){const size=fbFiles.reduce((a,f)=>a+f.size,0);if(size>10*1024*1024)return'big';
 const reply=/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(T.V.reply||'')?T.V.reply:'';
 const fd=new FormData();fd.append('_subject',T.subject);fd.append('_template','box');fd.append('_captcha','false');fd.append('kind',T.kind);fd.append('message',T.body);if(reply)fd.append('email',reply);
 fbFiles.forEach((f,i)=>fd.append('attachment'+(i?i+1:''),f,f.name));
 try{const r=await fetch(FB_FORM,{method:'POST',body:fd,headers:{Accept:'application/json'},credentials:'omit',referrerPolicy:'no-referrer'});const j=await r.json().catch(()=>({}));
  return r.ok&&String(j.success)==='true'}catch(e){return false}}
// public: GitHub's matching issue form, filled in (files are dropped in on GitHub)
async function fbPostGH(T){const title=T.subject.replace(/^Littlespring feedback: /,'Feedback: '),det=(document.getElementById('fbdet')||{}).checked;
 // 12.93: never posts by itself with your sync token: GitHub always opens so you see exactly what goes public
 const q=new URLSearchParams({template:fbKind+'.yml',title});Object.entries(T.V).forEach(([k,v])=>{if(v&&k!=='reply')q.set(k,v.slice(0,1500))});if(det)q.set('details',fbDetails().slice(0,1500));
 window.open(`https://github.com/${FB_GH}/issues/new?${q}`,'_blank','noopener');return'opened'}
function fbClose(){const o=document.getElementById('fbsheet');if(o)o.hidden=true}
document.addEventListener('change',e=>{if(e.target.id!=='fbfiles')return;const add=[...e.target.files];e.target.value='';
 for(const f of add){if(fbFiles.reduce((a,x)=>a+x.size,0)+f.size>FB_MAX){toast('That’s over 50 MB. Try a shorter video');break}fbFiles.push(f)}
 const l=document.getElementById('fbfl');if(l)l.innerHTML=fbFilesHTML()});
document.addEventListener('click',async e=>{const o=document.getElementById('fbsheet');if(!o||o.hidden)return;
 if(e.target===o||e.target.closest('[data-fb=x]'))return fbClose();
 const rm=e.target.closest('[data-fbrm]');if(rm){fbFiles.splice(+rm.dataset.fbrm,1);document.getElementById('fbfl').innerHTML=fbFilesHTML();return}
 const k=e.target.closest('[data-fbk]');if(k){fbOpen(k.dataset.fbk,true);return}
 const b=e.target.closest('[data-fb]');if(!b)return;
 if(!fbFilled()){toast('Write a few words first');const t=o.querySelector('textarea');t&&t.focus();return}
 const T=fbText();
 if(b.dataset.fb==='form'&&FB_FORM){b.disabled=true;b.textContent='Sending…';const r=await fbSendForm(T);b.disabled=false;b.textContent='Send privately';
  if(r===true){fbClose();fbFiles=[];toast('Sent. Thank you 💚')}else if(r==='big')toast('That’s over 10 MB. Remove a video, or use Copy it');else toast('Couldn’t send. Check your connection, or use Copy it');return}
 if(b.dataset.fb==='share'){b.disabled=true;const r=await fbShare(T);b.disabled=false;if(r===true){fbClose();fbFiles=[];toast('Thanks for the report 💚')}else if(r===false)toast('No share menu here. Try Copy it');return}
 if(b.dataset.fb==='gh'&&FB_GH){b.disabled=true;const r=await fbPostGH(T);b.disabled=false;if(r==='posted'){fbClose();toast('Thanks! Your feedback was posted 💚')}else if(r==='opened'){fbClose();toast(fbFiles.length?'Drag your files into the GitHub form, then Submit 💚':'Press Submit on GitHub to send it 💚')}return}
 if(b.dataset.fb==='copy'){try{await navigator.clipboard.writeText(`${FB_TO?'To: '+FB_TO+'\n':''}Subject: ${T.subject}\n\n${T.body}`);toast('Copied! Paste it into a message')}catch(x){toast('Couldn’t copy on this phone')}}});
addEventListener('DOMContentLoaded',()=>{const _b=backInside;backInside=function(){const o=document.getElementById('fbsheet');if(o&&!o.hidden){fbClose();return true}return _b()}});

/* entry points: Help page, Dewey's menu, and search */
V0.addEventListener('click',e=>{if(e.target.closest('[data-act=feedback]'))fbOpen()});
document.addEventListener('click',e=>{if(e.target.closest('#qa [data-sp=feedback]')){sprigHelpClose();fbOpen()}});
{const _qr=qaRender;qaRender=function(){const r=_qr.apply(this,arguments);if(qaMode==='menu'){const g=document.querySelector('#qabox .sph-grid');if(g&&!g.querySelector('[data-sp=feedback]'))g.insertAdjacentHTML('beforeend','<button data-sp="feedback" style="grid-column:1/-1">📝 Send feedback</button>')}return r}}
{const _h=vHelp;vHelp=function(){_h.apply(this,arguments);const w=document.querySelector('#view .helphead');if(w&&!document.querySelector('#view [data-act=feedback]'))w.insertAdjacentHTML('afterend','<button class="wide" data-act="feedback" style="margin-top:10px">📝 Send feedback or report a problem</button>')}}
{const _ui=uxIndex;uxIndex=function(){const L=_ui();L.push({k:'help',t:'Send feedback',d:'Report a problem or share an idea',go:()=>fbOpen()});return L}}
