/* Littlespring · Share a recipe (15.5).
   Share button on a recipe opens a sheet: the phone's share menu (email, texts, WhatsApp, Instagram…), copy link,
   email, a picture card, copy the text, and direct WhatsApp / X / Telegram links for computers.
   The link carries the recipe itself after the # (recipe.html#r=…): the part after # never leaves the browser,
   so no server sees it and nothing is tracked. The link opens a plain recipe page anyone can read
   (recipe.html, recipe.js) with a button to save it into Littlespring (index.html#rx=… handled below).
   Only what's on the recipe is shared, and only when the person taps. */

const RSH_SITE='https://bastion797.github.io/littlespring/';
let rshCur=null;
const RSH_FONT=['system-ui','-apple-system','Segoe UI','Roboto','Noto Sans','Noto Sans CJK SC','sans-serif'].map(f=>/ /.test(f)?JSON.stringify(f):f).join(','); // {r, o (payload), link, text}

async function rshPack(o){let b=new TextEncoder().encode(JSON.stringify(o)),p='u';
 if(typeof CompressionStream==='function'){try{b=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());p='z'}catch(e){}}
 let s='';for(let i=0;i<b.length;i++)s+=String.fromCharCode(b[i]);return p+btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
async function rshUnpack(s){s=String(s||'');const p=s[0],B=atob(s.slice(1).replace(/-/g,'+').replace(/_/g,'/')),b=new Uint8Array(B.length);for(let i=0;i<B.length;i++)b[i]=B.charCodeAt(i);
 let out=b;if(p==='z'){if(typeof DecompressionStream!=='function')throw new Error('old');out=new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer())}else if(p!=='u')throw new Error('bad');
 const o=JSON.parse(new TextDecoder().decode(out));if(!o||typeof o!=='object'||!o.n)throw new Error('bad');return o}

// what is on the screen right now (already in the reader’s language), so the shared copy matches what they see
function rshPayload(r){const V=document.getElementById('view'),txt=el=>(el.innerText||el.textContent||'').trim();
 const h=V&&V.querySelector('#mealc h2'),I=V?[...V.querySelectorAll('#mealc ul.ing .ingn')].map(txt):[],X=V?[...V.querySelectorAll('#mealc ol.steps li')].map(li=>{const c=li.querySelector('.ck'),x=li.querySelector('.stx')||li;return(c?[...c.querySelectorAll('span')].map(txt).filter(v=>v&&v!=='·').join(' · ')+': ':'')+txt(x)}):[];
 const sv=recServ??r.serv,sc=sv/r.serv;
 const o={v:1,n:(h&&txt(h))||r.name,m:r.meal||'d',s:sv,t:r.mins,k:r.k,p:r.p,i:I.length?I:r.ing.filter(i=>!i.out).map(i=>ingTxt(i,sc)),x:X.length?X:r.steps.map(x=>typeof rxtText==='function'?rxtText(r,x,sc):x),l:typeof I18L!=='undefined'?I18L:'en'};
 if(r.c!=null)o.c=r.c;if(r.f!=null)o.f=r.f;if(!r.custom&&!r.adj)o.id=r.id;{const S=V?[...V.querySelectorAll('#mealc .cksafe li')].map(txt):[];if(S.length)o.sf=S.slice(0,6)}{const Q=V?[...V.querySelectorAll('#mealc .rxprep ul.prep li')].map(li=>{const b=li.querySelector('b'),x=li.querySelector('.ppx');return(b?txt(b)+': ':'')+(x?txt(x):'')}).filter(Boolean):[];if(Q.length)o.pp=Q.slice(0,40).map(x=>x.slice(0,300))}if((r.tags||[]).includes('vegetarian'))o.g=['vegetarian'];if((r.tags||[]).includes('vegan'))o.g=['vegan'];
 o.n=o.n.slice(0,120);o.i=o.i.slice(0,60).map(x=>String(x).slice(0,160));o.x=o.x.slice(0,40).map(x=>String(x).slice(0,600));return o}

const rshMakes=n=>t(n===1?'Makes 1 serving':'Makes {n} servings'.replace('{n}',n));
function rshFacts(o){const P=[];if(o.t)P.push(o.t+' min');if(o.k)P.push(o.k+' kcal');if(o.p)P.push(o.p+' '+t('g protein'));
 return P.join(' · ')+(P.length?' '+t('per serving'):'')}
function rshText(o,link){const L=[o.n,rshFacts(o),rshMakes(o.s),'',t('Ingredients'),...o.i.map(x=>'• '+x),...(o.pp&&o.pp.length?['',t('Get it ready'),...o.pp.map(x=>'• '+x)]:[]),'',t('How to make it'),...o.x.map((x,i)=>(i+1)+'. '+x),...(o.sf&&o.sf.length?['',t('Safe inside temperature'),...o.sf.map(x=>'• '+x)]:[])];
 if(link)L.push('',t('Open the recipe:'),link);L.push('',t('Shared from Littlespring'));return L.join('\n')}

async function rshOpen(){const r=rxView();if(!r)return;const o=rshPayload(r);
 let link=RSH_SITE+'recipe.html';try{link+='#r='+await rshPack(o)}catch(e){link=''}
 rshCur={r,o,link,text:rshText(o,link)};rshDraw()}
function rshClose(){rshCur=null;const o=document.getElementById('rshsheet');if(o)o.hidden=true}
const rshCanShare=()=>(typeof NATIVE!=='undefined'&&NATIVE)||!!navigator.share;
function rshDraw(){let o=document.getElementById('rshsheet');if(!o){o=document.createElement('div');o.id='rshsheet';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-labelledby','rshT');document.body.appendChild(o)}
 const c=rshCur;if(!c)return;const B=(k,ic,l,sub)=>`<button class="rsh-b" data-rsh="${k}"><span class="rsh-ic" aria-hidden="true">${ic}</span><span><b>${esc(l)}</b>${sub?`<small>${esc(sub)}</small>`:''}</span></button>`;
 const svg=P=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${P.map(d=>`<path d="${d}"/>`).join('')}</svg>`;
 const I={share:svg(["M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7","M12 3v12","M7 8l5-5 5 5"]),link:svg(["M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1","M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"]),
  mail:svg(["M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z","M3 7l9 6 9-6"]),pic:svg(["M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z","M9 7a2 2 0 1 0 0 4a2 2 0 1 0 0-4z","M21 15l-5-5L5 21"]),
  copy:svg(["M11 9h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2z","M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"]),chat:svg(["M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"]),
  x:svg(["M9 3L7 21","M17 3l-2 18","M4 8h17","M3 16h17"]),send:svg(["M22 2L11 13","M22 2l-7 20-4-9-9-4z"])};
 o.innerHTML=`<div class="box"><div class="ex-top" style="align-items:center"><h3 id="rshT" style="margin:0">Share this recipe</h3><button class="ghost" data-rsh="x" aria-label="Close" style="font-size:20px">✕</button></div>
 <p class="lab" style="margin:4px 0 10px">${esc(c.o.n)}</p>
 <div class="rsh-g">${rshCanShare()?B('sheet',I.share,'Share…','Email, texts, social apps'):''}
 ${c.link?B('link',I.link,'Copy link','Anyone can open it, no app needed'):''}
 ${B('mail',I.mail,'Email','Opens your email app')}
 ${B('pic',I.pic,'Share as a picture','For Instagram, stories and chats')}
 ${B('text',I.copy,'Copy recipe text','Paste it anywhere')}</div>
 ${c.link?`<div class="rsh-row">${B('wa',I.chat,'WhatsApp')}${B('tw',I.x,'X')}${B('tg',I.send,'Telegram')}</div>`:''}
 <p class="lab" style="margin:10px 2px 0">Only this recipe is shared, and only when you tap. The link carries the recipe itself, so nothing is stored online.</p></div>`;
 o.hidden=false;const f=o.querySelector('[data-rsh]:not([data-rsh=x])');if(f)f.focus()}

async function rshCopy(s){try{await navigator.clipboard.writeText(s);return true}catch(e){}
 try{const ta=document.createElement('textarea');ta.value=s;ta.setAttribute('readonly','');ta.style.cssText='position:fixed;opacity:0;top:0';document.body.appendChild(ta);ta.select();const ok=document.execCommand('copy');ta.remove();return ok}catch(e){return false}}
const rshAbort=e=>e&&(e.name==='AbortError'||/cancel|abort/i.test(e.message||String(e)));
function rshOut(u){if(typeof NATIVE!=='undefined'&&NATIVE||/^mailto:/.test(u))location.href=u;else window.open(u,'_blank','noopener')}

// a 1080×1350 picture card (Instagram portrait size): name, facts, ingredients, a little Sprig
function rshImg(src){return new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=src})}
function rshWrap(x,s,w){const W=String(s).split(/(\s+)/),L=[];let cur='';const cjk=/[\u3000-\u9fff\uff00-\uffef]/.test(s);
 const parts=cjk?[...String(s)]:W;for(const p of parts){const n=cur+p;if(x.measureText(n).width>w&&cur.trim()){L.push(cur.trim());cur=p.trimStart()}else cur=n}if(cur.trim())L.push(cur.trim());return L}
async function rshCard(o){const W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d'),F='system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans","Noto Sans CJK SC",sans-serif';
 x.fillStyle='#FFFBF6';x.fillRect(0,0,W,H);x.fillStyle='#D2461C';x.fillRect(0,0,W,120);
 const logo=await rshImg('logo-64.png'),sprig=await rshImg('img/art/anim-cheer-poster.webp');
 if(logo)x.drawImage(logo,60,28,64,64);x.fillStyle='#fff';x.font='700 44px '+F;x.textBaseline='middle';x.fillText('Littlespring',logo?140:60,62);
 x.textBaseline='alphabetic';let y=210;const ph=o.id&&rxPhoto({id:o.id})?await rshImg(rxPhoto({id:o.id})):null,PW=ph?300:0,TW=W-120-(PW?PW+24:0); // 15.10 the dish photo, top right
 if(ph){x.save();x.beginPath();if(x.roundRect)x.roundRect(W-60-PW,150,PW,PW,28);else x.rect(W-60-PW,150,PW,PW);x.clip();x.drawImage(ph,W-60-PW,150,PW,PW);x.restore()}
 x.fillStyle='#2A1E17';x.font='800 70px '+F;const TL=rshWrap(x,o.n,TW).slice(0,3);TL.forEach(l=>{x.fillText(l,60,y);y+=82});
 x.fillStyle='#7A675B';x.font='500 36px '+F;rshWrap(x,rshFacts(o),TW).slice(0,2).forEach(l=>{x.fillText(l,60,y);y+=46});
 x.fillText(rshMakes(o.s),60,y);y+=74;if(ph)y=Math.max(y,150+PW+70);
 x.fillStyle='#D2461C';x.font='700 40px '+F;x.fillText(t('Ingredients'),60,y);y+=58;
 x.fillStyle='#2A1E17';x.font='400 34px '+F;const maxY=H-200;let shown=0;
 for(const it of o.i){const L=rshWrap(x,it,W-170);if(y+L.length*44>maxY)break;x.fillStyle='#D2461C';x.beginPath();x.arc(74,y-11,7,0,7);x.fill();x.fillStyle='#2A1E17';L.forEach(l=>{x.fillText(l,98,y);y+=44});y+=6;shown++}
 if(shown<o.i.length){x.fillStyle='#7A675B';x.fillText('+ '+(o.i.length-shown)+' '+t('more'),98,y)}
 x.fillStyle='#FFF2E6';x.fillRect(0,H-150,W,150);if(sprig)x.drawImage(sprig,W-200,H-260,170,170);
 x.fillStyle='#7A675B';x.font='500 30px '+F;x.fillText(t('Full recipe and steps in the Littlespring app'),60,H-86,W-280);x.font='400 26px '+F;x.fillText('bastion797.github.io/littlespring',60,H-44);
 return cv}
const rshFile=o=>'recipe-'+(String(o.n).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40)||'littlespring')+'.png';

async function rshAct(k){const c=rshCur;if(!c)return;const nat0=typeof NATIVE!=='undefined'&&NATIVE;
 if(k==='x'){rshClose();return}
 if(k==='sheet'){try{if(nat0)await nat('Share','share',{title:c.o.n,text:c.text,dialogTitle:t('Share this recipe')});else await navigator.share({title:c.o.n,text:c.link?rshText(c.o,''):c.text,...(c.link?{url:c.link}:{})});rshClose()}catch(e){if(!rshAbort(e))toast(t('Couldn’t open sharing. Try Copy link.'))}return}
 if(k==='link'){toast(await rshCopy(c.link)?t('Link copied'):t('Couldn’t copy. Try Share…'));return}
 if(k==='text'){toast(await rshCopy(c.text)?t('Recipe copied'):t('Couldn’t copy. Try Share…'));return}
 if(k==='mail'){let u='mailto:?subject='+encodeURIComponent(c.o.n)+'&body='+encodeURIComponent(c.text);
  if(u.length>1900)u='mailto:?subject='+encodeURIComponent(c.o.n)+'&body='+encodeURIComponent(c.o.n+'\n'+rshFacts(c.o)+'\n\n'+t('Open the recipe:')+'\n'+c.link+'\n\n'+t('Shared from Littlespring'));
  rshOut(u);return}
 const msg=c.o.n+'\n'+c.link;
 if(k==='wa'){rshOut('https://wa.me/?text='+encodeURIComponent(msg));return}
 if(k==='tw'){rshOut('https://twitter.com/intent/tweet?text='+encodeURIComponent(c.o.n)+'&url='+encodeURIComponent(c.link));return}
 if(k==='tg'){rshOut('https://t.me/share/url?url='+encodeURIComponent(c.link)+'&text='+encodeURIComponent(c.o.n));return}
 if(k==='pic'){let cv;try{cv=await rshCard(c.o)}catch(e){toast(t('Couldn’t make the picture'));return}const name=rshFile(c.o);
  try{if(nat0){const data=cv.toDataURL('image/png').split(',')[1],w=await nat('Filesystem','writeFile',{path:name,data,directory:'CACHE'});await nat('Share','share',{title:c.o.n,text:c.link?c.o.n+'\n'+c.link:c.o.n,files:[w.uri],dialogTitle:t('Share this recipe')});return}
   const blob=await new Promise(ok=>cv.toBlob(ok,'image/png')),f=new File([blob],name,{type:'image/png'});
   if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:c.o.n});return}
   const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);toast(t('Picture saved to your downloads'))}
  catch(e){if(!rshAbort(e))toast(t('Couldn’t share the picture'))}return}}

document.addEventListener('click',e=>{const b=e.target.closest('[data-act=rshare]');if(b){e.preventDefault();e.stopImmediatePropagation();rshOpen();return}
 const o=document.getElementById('rshsheet');if(!o||o.hidden)return;if(e.target===o){rshClose();return}const k=e.target.closest('[data-rsh]');if(k)rshAct(k.dataset.rsh)},true);
addEventListener('keydown',e=>{if(e.key==='Escape'){const o=document.getElementById('rshsheet');if(o&&!o.hidden){rshClose();e.preventDefault()}}});
addEventListener('DOMContentLoaded',()=>{const _b=backInside;backInside=function(){const o=document.getElementById('rshsheet');if(o&&!o.hidden){rshClose();return true}return _b()}});

/* Opening a shared link in the app (index.html#rx=…): a built-in recipe opens as it is (in the reader’s language);
   a recipe someone made themselves is offered to save into their recipes. Waits until first-time setup is done. */
const RSH_KEY='ls_rxin';
function rshCatch(){const m=/^#rx=([A-Za-z0-9_-]+)/.exec(location.hash);if(!m)return;try{localStorage.setItem(RSH_KEY,m[1])}catch(e){}
 history.replaceState(null,'',location.pathname+location.search+'#meals');}
rshCatch();addEventListener('hashchange',()=>{rshCatch();setTimeout(rshTake,50)});
let rshBusy=false;
async function rshTake(){if(rshBusy||typeof st==='undefined'||!st||!st.settings||!st.settings.welcomed)return;let s=null;try{s=localStorage.getItem(RSH_KEY)}catch(e){}if(!s)return;
 rshBusy=true;try{localStorage.removeItem(RSH_KEY)}catch(e){}
 try{const o=await rshUnpack(s);if(o.id){await loadAllRecipes();if(recipeById(o.id)){mealRecipe=o.id;recServ=null;mealMode='recipes';go('meals');setTimeout(()=>{render();scrollTo(0,0)},60);return}}
  const ing=(Array.isArray(o.i)?o.i:[]).map(x=>String(x).slice(0,160)).filter(Boolean).slice(0,60),steps=(Array.isArray(o.x)?o.x:[]).map(x=>String(x).slice(0,600)).filter(Boolean).slice(0,40),name=String(o.n).slice(0,120);
  const same=st.recipes.find(r=>r.name===name&&(r.ing||[]).length===ing.length);if(same){mealRecipe=same.id;recServ=null;mealMode='recipes';go('meals');setTimeout(render,60);toast(t('You already have this recipe'));return}
  if(!await ask(t('Someone shared a recipe with you: “{x}”. Add it to your recipes?').replace('{x}',name),t('Add recipe'),t('Not now')))return;
  const n=v=>Math.max(0,Math.round(+v||0)),r={id:'my-'+nid(),custom:true,shared:true,name,meal:['b','l','d','s'].includes(o.m)?o.m:'d',mins:Math.max(1,n(o.t)||20),serv:Math.max(1,Math.min(24,n(o.s)||1)),k:n(o.k),p:n(o.p),
   tags:Array.isArray(o.g)?o.g.filter(g=>g==='vegetarian'||g==='vegan'):[],ing:ing.map(parseLine),steps};
  if(Array.isArray(o.pp)&&o.pp.length)r.prep=o.pp.map(x=>String(x).slice(0,300)).filter(Boolean).slice(0,40);
  const U=snap();st.recipes.push(r);mealRecipe=r.id;recServ=null;mealMode='recipes';save();go('meals');setTimeout(()=>{render();scrollTo(0,0)},60);U(t('Recipe added'))}
 catch(e){toast(e&&e.message==='old'?t('This browser is too old to open shared recipes'):t('That recipe link looks broken'))}finally{rshBusy=false}}
addEventListener('load',()=>setTimeout(rshTake,1200));document.addEventListener('visibilitychange',()=>{if(!document.hidden)setTimeout(rshTake,300)});

// a link pasted into Eat › Recipes › + New (handy in the Android app, where web links open in the browser)
document.addEventListener('submit',e=>{if(!e.target||e.target.id!=='rlink')return;e.preventDefault();const v=($('#rlinkin').value||'').trim(),m=/#rx?=([A-Za-z0-9_-]+)/.exec(v);
 if(!m){toast(t('That doesn’t look like a Littlespring recipe link'));return}try{localStorage.setItem(RSH_KEY,m[1])}catch(e2){}recEdit=null;render();rshTake()},true);
function rlinkHTML(){return '<form id="rlink" class="card"><label class="f" style="margin:0"><span>Got a recipe link from someone? Paste it here</span><div class="row" style="flex-wrap:nowrap"><input id="rlinkin" type="url" inputmode="url" autocomplete="off" placeholder="https://…/recipe.html#r=…" style="flex:1;min-width:0"><button>Add</button></div></label></form>'}
