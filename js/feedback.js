/* Littlespring · Send feedback: a short form that opens your email app with the message and (if you allow it)
   the app version, phone, page and any recent errors filled in. Nothing is sent until you press Send in your email app.
   Where it goes (feedback-config.json at the top of the project):
   - "github": "owner/repo" → posted as a GitHub issue labeled "feedback". With a sync token that can write issues it posts
     straight away; otherwise GitHub opens with the issue filled in. A workflow (.github/workflows/feedback.yml) keeps a list of
     every feedback issue in FEEDBACK.md. Issues on a public repo are public, and the form says so.
   - "email": also offered, opens your email app. */

let FB_TO='',FB_GH='bastion797/workout-log';
fetch('feedback-config.json',{cache:'no-cache'}).then(r=>r.ok?r.json():{}).then(c=>{if(c&&/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.email||''))FB_TO=c.email;if(c&&c.github!==undefined)FB_GH=/^[\w.-]+\/[\w.-]+$/.test(c.github)?c.github:''}).catch(()=>{});
const FB_KINDS=[['bug','Something’s broken'],['idea','An idea'],['confusing','Something’s confusing'],['love','Something I love']];

// keep the last few errors (message and where), so a bug report can say what went wrong
const fbErr=m=>{try{const L=JSON.parse(localStorage.getItem('ls_errs')||'[]');L.push(new Date().toISOString().slice(0,16)+' '+String(m).slice(0,180));localStorage.setItem('ls_errs',JSON.stringify(L.slice(-5)))}catch(e){}};
addEventListener('error',e=>fbErr((e.message||'error')+(e.filename?' @'+e.filename.split('/').pop()+':'+e.lineno:'')));
addEventListener('unhandledrejection',e=>fbErr('promise: '+(e.reason&&e.reason.message||e.reason)));

function fbDetails(){const ua=navigator.userAgent,android=(ua.match(/Android [\d.]+/)||[''])[0],dev=(ua.match(/;\s*([^;)]+)\s+Build\//)||[,''])[1];
 const errs=(()=>{try{return JSON.parse(localStorage.getItem('ls_errs')||'[]')}catch(e){return[]}})();
 return[`App: Littlespring ${APP_VER}${typeof NATIVE!=='undefined'&&NATIVE?' (Android app'+(typeof NS!=='undefined'&&NS.build?', build '+NS.build:'')+')':' (web)'}`,
  `Phone: ${[dev,android].filter(Boolean).join(', ')||(navigator.platform||'unknown')} · screen ${screen.width}×${screen.height}`,
  `Page: ${location.hash||'#home'}`,errs.length?'Recent errors:\n'+errs.join('\n'):'Recent errors: none',...(typeof DBG!=='undefined'&&DBG.on?['Debug log (last 25):',...DBG.log.slice(-25).map(x=>new Date(x.t).toTimeString().slice(0,8)+' ['+x.lv+'] '+x.m.split('\n')[0].slice(0,200))]:[])].join('\n')}

let fbKind='bug';
function fbOpen(kind){if(kind)fbKind=kind;let o=document.getElementById('fbsheet');if(!o){o=document.createElement('div');o.id='fbsheet';document.body.appendChild(o)}
 o.innerHTML=`<div class="box" role="dialog" aria-label="Send feedback"><div class="ex-top"><b style="font-size:18px">Send feedback</b><button type="button" class="ghost" data-fb="x" aria-label="Close">✕</button></div>
  <div class="fb-top"><img src="${typeof buddyArt==='function'?buddyArt('talk'):'img/art/anim-idle.webp'}" alt="" class="fb-dew"><p class="lab" style="margin:0">Tell us what you think! It goes straight to the person who makes Littlespring.</p></div>
  <div class="row" style="gap:6px;margin:10px 0" role="radiogroup" aria-label="What kind of feedback">${FB_KINDS.map(([k,l])=>`<button type="button" class="chip" role="radio" aria-checked="${fbKind===k}" aria-pressed="${fbKind===k}" data-fbk="${k}">${esc(l)}</button>`).join('')}</div>
  <label class="f" style="margin:0"><span>${fbKind==='bug'?'What happened, and what did you expect?':'Your message'}</span><textarea id="fbmsg" rows="5" placeholder="${fbKind==='bug'?'I tapped… and then…':'Write as much or as little as you like'}"></textarea></label>
  <label class="row" style="gap:8px;margin:10px 0;flex-wrap:nowrap"><input type="checkbox" id="fbdet" checked style="width:22px;min-height:22px"><span>Include app details (version, phone model, the page you were on and recent errors). No health data is included.</span></label>
  ${FB_GH?`<button class="pri wide" data-fb="gh">Send feedback</button><p class="lab" style="margin:6px 0 10px;text-align:center">Posted on GitHub, where anyone can read it. Please leave out private health details.</p>`:''}
  ${FB_TO?`<button class="${FB_GH?'ghost':'pri'} wide" data-fb="send">${FB_GH?'Email it privately instead':'Write the email'}</button>${FB_GH?'':`<p class="lab" style="margin:8px 0 0;text-align:center">Opens your email app, ready to send to ${esc(FB_TO)}.</p>`}`:''}
  <button class="ghost wide" data-fb="copy" style="margin-top:6px">${FB_GH||FB_TO?'Copy it instead':'Copy my feedback'}</button>${FB_GH||FB_TO?'':'<p class="lab" style="margin:8px 0 0;text-align:center">Paste it in a message to whoever shared the app with you.</p>'}</div>`;
 o.hidden=false;setTimeout(()=>{const t=document.getElementById('fbmsg');t&&t.focus()},150)}
function fbText(){const m=(document.getElementById('fbmsg')||{}).value||'',det=(document.getElementById('fbdet')||{}).checked;
 const kind=(FB_KINDS.find(k=>k[0]===fbKind)||FB_KINDS[0])[1];
 return{subject:`Littlespring feedback: ${kind}${m.trim()?' · '+m.trim().split(/\s+/).slice(0,6).join(' '):''}`,body:`${m.trim()||'(no message)'}\n\n— — —\nType: ${kind}${det?'\n'+fbDetails():''}`}}
// post as a GitHub issue: straight away with a sync token that can write issues, otherwise open GitHub's form filled in
async function fbPostGH(T){const title=T.subject.replace(/^Littlespring feedback: /,'Feedback: ');
 try{const c=typeof syCfg==='function'?syCfg():null;if(c&&c.token&&typeof gh==='function'){
  const r=await fetch(`https://api.github.com/repos/${FB_GH}/issues`,{method:'POST',headers:{Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',Authorization:'Bearer '+c.token,'Content-Type':'application/json'},body:JSON.stringify({title,body:T.body,labels:['feedback']})});
  if(r.ok)return'posted'}}catch(e){}
 const u=`https://github.com/${FB_GH}/issues/new?labels=feedback&title=${encodeURIComponent(title)}&body=${encodeURIComponent(T.body.slice(0,6000))}`;
 window.open(u,'_blank','noopener');return'opened'}
function fbClose(){const o=document.getElementById('fbsheet');if(o)o.hidden=true}
document.addEventListener('click',async e=>{const o=document.getElementById('fbsheet');if(!o||o.hidden)return;
 if(e.target===o||e.target.closest('[data-fb=x]'))return fbClose();
 const k=e.target.closest('[data-fbk]');if(k){const msg=(document.getElementById('fbmsg')||{}).value||'';fbOpen(k.dataset.fbk);document.getElementById('fbmsg').value=msg;return}
 const b=e.target.closest('[data-fb]');if(!b)return;
 if(!((document.getElementById('fbmsg')||{}).value||'').trim()){toast('Write a few words first');document.getElementById('fbmsg').focus();return}
 const T=fbText();
 if(b.dataset.fb==='gh'&&FB_GH){b.disabled=true;const r=await fbPostGH(T);b.disabled=false;if(r==='posted'){fbClose();toast('Thanks! Your feedback was posted 💚')}else if(r==='opened'){fbClose();toast('Press Submit on GitHub to send it 💚')}return}
 if(b.dataset.fb==='send'&&FB_TO){location.href=`mailto:${FB_TO}?subject=${encodeURIComponent(T.subject)}&body=${encodeURIComponent(T.body)}`;setTimeout(()=>{fbClose();toast('Thanks! Press Send in your email app 💚')},600)}
 if(b.dataset.fb==='copy'){try{await navigator.clipboard.writeText(`${FB_TO?'To: '+FB_TO+'\n':''}Subject: ${T.subject}\n\n${T.body}`);toast('Copied! Paste it into a message')}catch(x){toast('Couldn’t copy on this phone')}}});
addEventListener('DOMContentLoaded',()=>{const _b=backInside;backInside=function(){const o=document.getElementById('fbsheet');if(o&&!o.hidden){fbClose();return true}return _b()}});

/* entry points: Help page, Dewey's menu, and search */
V0.addEventListener('click',e=>{if(e.target.closest('[data-act=feedback]'))fbOpen()});
document.addEventListener('click',e=>{if(e.target.closest('#qa [data-sp=feedback]')){sprigHelpClose();fbOpen()}});
{const _qr=qaRender;qaRender=function(){const r=_qr.apply(this,arguments);if(qaMode==='menu'){const g=document.querySelector('#qabox .sph-grid');if(g&&!g.querySelector('[data-sp=feedback]'))g.insertAdjacentHTML('beforeend','<button data-sp="feedback" style="grid-column:1/-1">📝 Send feedback</button>')}return r}}
{const _h=vHelp;vHelp=function(){_h.apply(this,arguments);const w=document.querySelector('#view .helphead');if(w&&!document.querySelector('#view [data-act=feedback]'))w.insertAdjacentHTML('afterend','<button class="wide" data-act="feedback" style="margin-top:10px">📝 Send feedback or report a problem</button>')}}
{const _ui=uxIndex;uxIndex=function(){const L=_ui();L.push({k:'help',t:'Send feedback',d:'Report a problem or share an idea',go:()=>fbOpen()});return L}}
