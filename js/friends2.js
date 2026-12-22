/* Littlespring · Friends, without a server (12.71).
   - Your friend card: a small snapshot you choose to share (Sprig and garden, streaks and wins, activity numbers,
     sleep and mood). Share it as a link or QR code. Nothing goes anywhere unless you share it.
   - Auto-update (optional, needs sync): your card is also kept, encrypted, in a secret GitHub gist made with your sync
     token. Friends who scanned your QR get the key and see updates each time they open the app. GitHub only sees scrambled bytes.
   - Cheers: a wave or a short preset message, carried in your card. Shared challenges: join by code, each app tracks its own.
   - In the garden: friends' Sprigs visit, each friend has a friendship plant, and you can visit their garden.
   Saved in st.friends [{id,name,card,key,gist,at,added}] and st.fchal [{code,k,start,end,from}]; settings fid, fname, fshare, fcheers, fseen, fauto, fgist, fkey. */
const APPURL='https://bastion797.github.io/littlespring/';
const friends=()=>Array.isArray(st.friends)?st.friends:(st.friends=[]);
const fchal=()=>Array.isArray(st.fchal)?st.fchal:(st.fchal=[]);
const fRand=n=>{const a=crypto.getRandomValues(new Uint8Array(n));return[...a].map(b=>'abcdefghjkmnpqrstuvwxyz23456789'[b%31]).join('')};
function fMe(){const S=st.settings;if(!S.fid)S.fid=fRand(10);if(S.fname==null)S.fname=((st.ecard&&st.ecard.name)||'').split(' ')[0]||'';if(!S.fshare)S.fshare={g:1,s:1,a:1,m:1};return S}
const CHEERS=['👋','Nice workout!','Proud of you','Keep going!','Sleep well','You’ve got this','Drink some water'];
const CHT=[['steps','Hit your step goal on 5 days',5,'days',d=>typeof stepsOn==='function'&&stepsOn(d)>=stepGoal()?1:0],['work','Do 3 workouts',3,'workouts',d=>sessions().filter(s=>s.date===d).length],
 ['water','Reach your water goal on 5 days',5,'days',d=>waterOn(d)>=waterGoal()?1:0],['sleep','Sleep 7+ hours on 5 nights',5,'nights',d=>{const s=st.sleep.find(x=>x.d===addD(d,1));return s&&+s.h>=7?1:0}],
 ['walk','Walk 120 minutes',120,'minutes',d=>st.walks.filter(w=>w.d===d).reduce((a,w)=>a+(+w.m||0),0)],['mind','Take 5 calm minutes on 5 days',5,'days',d=>(st.medit||[]).some(m=>m.d===d)?1:0]];
const chT=k=>CHT.find(x=>x[0]===k)||CHT[0];
function fchProg(c){let v=0;for(let d=c.start;d<=c.end&&d<=today();d=addD(d,1))v+=chT(c.k)[4](d);return v}

/* ---------- my card ---------- */
function fCard(){const S=fMe(),sh=S.fshare,c={v:1,id:S.fid,name:(S.fname||'').slice(0,24)||'Friend',at:Date.now()};
 try{if(sh.g){const g=gstate(),sp=sprigStage();c.g={img:sp.img,stage:sp.name,spot:g.spot,badges:(st.settings.badgeLog||[]).length}}}catch(e){}
 try{if(sh.s){const ws=wkStart(today());let run=0;for(let d=today();;d=addD(d,-1)){if(sessions().some(s=>s.date===d)||st.walks.some(w=>w.d===d)||(st.dayStatus||{})[d])run++;else if(d!==today())break;if(run>400)break}
  const W=[];const n=weekCount(ws);if(n)W.push(`${n} workout${n===1?'':'s'} this week`);const sl=st.sleep.filter(x=>x.d>=ws);if(sl.length)W.push(`${sl.length} night${sl.length===1?'':'s'} of sleep logged`);const fd=new Set(st.food.filter(f=>f.d>=ws).map(f=>f.d)).size;if(fd)W.push(`Food logged on ${fd} day${fd===1?'':'s'}`);
  c.s={weeks:streak(),run,target:st.settings.target||1,week:n,wins:W.slice(0,3)}}}catch(e){}
 try{if(sh.a){const D=[];for(let i=0;i<7;i++)D.push(addD(today(),-i));const H=(st.hub&&st.hub.steps)||{};c.a={work:sessions().filter(s=>D.includes(s.date)).length,steps:D.reduce((a,d)=>a+(+H[d]||0),0),walk:st.walks.filter(w=>D.includes(w.d)).reduce((a,w)=>a+(+w.m||0),0),water:Math.round(D.reduce((a,d)=>a+waterOn(d),0)/7*10)/10}}}catch(e){}
 try{if(sh.m){const D=[];for(let i=0;i<7;i++)D.push(addD(today(),-i));const SL=st.sleep.filter(x=>D.includes(x.d)).map(x=>+x.h),MO=(st.moods||[]).filter(x=>D.includes(x.d)&&x.m).map(x=>+x.m);c.m={sleep:SL.length?Math.round(SL.reduce((a,b)=>a+b,0)/SL.length*10)/10:null,mood:MO.length?Math.round(MO.reduce((a,b)=>a+b,0)/MO.length*10)/10:null}}}catch(e){}
 c.c=(S.fcheers||[]).filter(x=>Date.now()-x.at<14*864e5);
 c.ch=fchal().filter(x=>x.end>=addD(today(),-7)).map(x=>({code:x.code,k:x.k,start:x.start,end:x.end,p:fchProg(x)}));return c}
const b64uE=u8=>bytesB64(u8).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),b64uD=s=>b64Bytes(s.replace(/-/g,'+').replace(/_/g,'/'));
async function fPack(o){const raw=new TextEncoder().encode(JSON.stringify(o)),z=await gz(raw,true);return z?'F1.'+b64uE(z):'F0.'+b64uE(raw)}
async function fUnpack(s){const m=/^(F[01])\.([A-Za-z0-9_-]+)/.exec(s);if(!m)return null;let u=b64uD(m[2]);if(m[1]==='F1')u=await gz(u,false);return JSON.parse(new TextDecoder().decode(u))}
async function fKey(){const S=fMe();if(!S.fkey){const k=crypto.getRandomValues(new Uint8Array(32));S.fkey=b64uE(k);save()}return S.fkey}
async function fEnc(obj,k64){const k=await crypto.subtle.importKey('raw',b64uD(k64),'AES-GCM',false,['encrypt']),iv=crypto.getRandomValues(new Uint8Array(12)),ct=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(JSON.stringify(obj))));const o=new Uint8Array(12+ct.length);o.set(iv);o.set(ct,12);return bytesB64(o)}
async function fDec(b64,k64){const u=b64Bytes(b64),k=await crypto.subtle.importKey('raw',b64uD(k64),'AES-GCM',false,['decrypt']);return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:u.slice(0,12)},k,u.slice(12))))}
async function fLink(){const S=fMe();let p=await fPack(fCard());if(S.fauto&&S.fgist)p+='.'+(await fKey())+'.'+S.fgist;return APPURL+'#f='+p}
/* auto-update: one secret gist holding the encrypted card */
let fPubT=null,fPubErr=null;
async function fPublish(now){const S=fMe();if(!S.fauto||typeof syCfg!=='function'||!syCfg()||!syCfg().token)return;clearTimeout(fPubT);
 if(!now){fPubT=setTimeout(()=>fPublish(true),20000);return}
 try{const content=await fEnc(fCard(),await fKey()),files={'littlespring-friend.txt':{content}};
  const r=S.fgist?await gh('/gists/'+S.fgist,{method:'PATCH',body:JSON.stringify({files})}):await gh('/gists',{method:'POST',body:JSON.stringify({public:false,description:'Littlespring friend card (encrypted)',files})});
  if(!r.ok){fPubErr=r.status===403||r.status===404?'perm':'net';if(r.status===404&&S.fgist){delete S.fgist}save0();return}
  const j=await r.json();if(!S.fgist){S.fgist=j.id;save0()}fPubErr=null;S.fpubAt=Date.now();save0()}catch(e){fPubErr='net'}}
{const _s=save;save=function(){const r=_s.apply(this,arguments);try{if(st.settings.fauto&&!(typeof SY!=='undefined'&&SY.applying)&&Date.now()-(+st.settings.fpubAt||0)>15*6e4)fPublish(false)}catch(e){}return r}}

/* ---------- adding and refreshing friends ---------- */
async function fAdd(text){const m=/(?:#f=)?(F[01]\.[A-Za-z0-9_-]+)(?:\.([A-Za-z0-9_-]{40,}))?(?:\.([0-9a-f]{20,}))?/.exec(String(text||'').trim());if(!m){toast('That doesn’t look like a Littlespring friend link');return false}
 const card=await fUnpack(m[1]).catch(()=>null);if(!card||!card.id){toast('Couldn’t read that friend card');return false}if(card.id===fMe().fid){toast('That’s your own card');return false}
 const F=friends();let f=F.find(x=>x.id===card.id);const isNew=!f;if(!f){f={id:card.id,added:today()};F.push(f)}
 if(!f.card||card.at>=f.card.at)f.card=card;f.name=card.name;if(m[2])f.key=m[2];if(m[3])f.gist=m[3];f.at=Date.now();fInbox(f);save();
 if(isNew){gGive('friendplant','friend added');toast(`${card.name} added as a friend`)}else toast(`${card.name}’s card updated`);if(f.gist)fRefresh(f,true);return true}
async function fRefresh(f,force){if(!f.gist||!f.key||!navigator.onLine)return;if(!force&&Date.now()-(+f.chk||0)<30*6e4)return;f.chk=Date.now();
 try{const r=await fetch('https://api.github.com/gists/'+f.gist,{cache:'no-store',headers:{Accept:'application/vnd.github+json'}});if(!r.ok)return;const j=await r.json(),fl=j.files&&j.files['littlespring-friend.txt'];if(!fl)return;
  const card=await fDec(fl.content,f.key);if(card&&card.id===f.id&&(!f.card||card.at>f.card.at)){f.card=card;f.name=card.name;fInbox(f);save();if(tab==='garden')render()}}catch(e){}}
function fRefreshAll(force){friends().forEach(f=>fRefresh(f,force))}
setTimeout(()=>fRefreshAll(false),5000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)fRefreshAll(false)});
// cheers from friends that are new to me
function fInbox(f){const S=fMe(),seen=(S.fseen=S.fseen||{}),last=+seen[f.id]||0,N=((f.card&&f.card.c)||[]).filter(c=>c.to===S.fid&&c.at>last);if(!N.length)return;
 seen[f.id]=Math.max(...N.map(c=>c.at));const box=(S.finbox=S.finbox||[]);N.forEach(c=>box.push({from:f.id,name:f.name,k:c.k,at:c.at}));while(box.length>20)box.shift();
 const c=N[N.length-1];setTimeout(()=>toast(`💚 ${f.name}: ${t(CHEERS[c.k]||'👋')}`),700)}
// opening a friend link in the app adds them
function fHash(){if(/^#f=F[01]\./.test(location.hash)){const h=location.hash;history.replaceState(null,'',location.pathname+location.search);fAdd(h).then(ok=>{if(ok){go('garden')}})}}
setTimeout(fHash,1500);window.addEventListener('hashchange',fHash);

/* ---------- friendship plants ---------- */
const FPLANT=['tulip','fern','herb','cactus'];
function fPoints(f){const me=fMe().fid,sent=(st.settings.fcheers||[]).filter(c=>c.to===f.id).length,got=((st.settings.finbox||[]).filter(x=>x.from===f.id)).length;
 const together=fchal().filter(c=>c.end<today()&&((f.card&&f.card.ch)||[]).some(x=>x.code===c.code)).length;return sent+got+together*3+Math.floor(cyGap(f.added||today(),today())/7)}
function fPlant(f){let h=0;for(const ch of f.id)h=(h*31+ch.charCodeAt(0))>>>0;const p=fPoints(f),lv=p>=16?4:p>=8?3:p>=3?2:1;return{type:FPLANT[h%4],lv,src:`img/garden/plant-${FPLANT[h%4]}-${lv}.webp`,p}}

/* ---------- the garden: friends card, visitors, a friend's page ---------- */
let fOpen=null,fAddOpen=false,fCh=false;
function friendsCardHTML(){const F=friends(),S=fMe(),box=(S.finbox||[]).filter(x=>Date.now()-x.at<7*864e5).slice(-3).reverse();
 return`<div class="card" id="friendscard"><div class="ex-top"><h3>💚 Friends</h3><span class="lab">${F.length?F.length+(F.length===1?' friend':' friends'):''}</span></div>
 ${box.length?`<div style="margin:4px 0 8px">${box.map(x=>`<div class="row" style="gap:8px;flex-wrap:nowrap;padding:3px 0"><span>💚</span><span><b>${esc(x.name)}</b> cheered: ${esc(t(CHEERS[x.k]||'👋'))}</span></div>`).join('')}</div>`:''}
 ${F.length?`<div class="flist">${F.map(f=>{const P=fPlant(f),c=f.card||{};return`<button class="fbtn" data-act="fopen" data-id="${esc(f.id)}"><img src="${P.src}" alt="" class="fpl"><span style="flex:1;text-align:left"><b>${esc(f.name||'Friend')}</b><br><span class="lab">${c.g?esc(c.g.stage):''}${c.s?` · ${c.s.week} this week`:''}</span></span>${c.g?`<img src="img/art/${esc(c.g.img)}.webp" alt="" class="fsp">`:''}</button>`}).join('')}</div>`:'<p class="lab" style="margin:4px 0 8px">Add a friend to see their Sprig in your garden, cheer each other on and take on challenges together. No accounts, no chat.</p>'}
 <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px"><button class="pri" data-act="fshareme">Share my card</button><button data-act="faddopen">Add a friend</button><button class="ghost" data-act="fchopen">Challenges</button></div>
 ${fAddOpen?fAddHTML():''}${fCh?fChalHTML():''}${fMyCardHTML()}</div>`}
function fAddHTML(){return`<div class="fadd" style="margin-top:12px;border-top:1px solid var(--line);padding-top:10px"><b>Add a friend</b><p class="lab" style="margin:2px 0 6px">Scan their QR code, or paste the link they sent you.</p>
 <video id="fsv" playsinline muted hidden style="width:100%;border-radius:12px;margin-bottom:6px"></video>
 <div class="row" style="gap:6px;flex-wrap:nowrap"><input id="flink" placeholder="Paste a friend link" style="flex:1"><button data-act="fpaste">Add</button></div>
 <div class="row" style="gap:6px;margin-top:6px"><button data-act="fscan">📷 Scan QR code</button><button class="ghost" data-act="faddclose">Cancel</button></div></div>`}
function fMyCardHTML(){const S=fMe(),sh=S.fshare,o=[['g','Sprig and garden'],['s','Streaks and wins'],['a','Activity numbers'],['m','Sleep and mood']];
 return`<details style="margin-top:12px;border-top:1px solid var(--line);padding-top:6px"><summary style="cursor:pointer;min-height:44px;display:flex;align-items:center"><b style="flex:1">What my card shares</b></summary>
 <label class="f" style="margin:4px 0"><span>Name on my card</span><input id="fname" maxlength="24" value="${esc(S.fname||'')}" placeholder="First name or nickname"></label>
 ${o.map(([k,l])=>`<label class="row" style="gap:10px;flex-wrap:nowrap;padding:4px 0"><input type="checkbox" data-fsh="${k}" ${sh[k]?'checked':''} style="width:22px;min-height:22px"><span>${l}</span></label>`).join('')}
 <label class="row" style="gap:10px;flex-wrap:nowrap;padding:8px 0 0;border-top:1px solid var(--line);margin-top:6px"><input type="checkbox" id="fauto" ${S.fauto?'checked':''} ${typeof syCfg==='function'&&syCfg()&&syCfg().token?'':'disabled'} style="width:22px;min-height:22px"><span><b>Keep my card up to date for friends</b><br><span class="lab">${typeof syCfg==='function'&&syCfg()&&syCfg().token?'Stores your card, encrypted, in a secret GitHub gist using your sync token. Friends who add you after this see your updates automatically.':(typeof syCfg==='function'&&syCfg()?'This needs sync through GitHub (Me › Settings). Without it, send a new link when you want friends to see changes.':'Turn on sync (Me › Settings) to use this. Without it, send a new link when you want friends to see changes.')}</span></span></label>
 ${S.fauto&&fPubErr==='perm'?`<p style="margin:6px 0 0;color:var(--warn)">Your sync token needs one more permission: <b>Gists: Read and write</b>. Add it on GitHub (Settings › Developer settings › Fine-grained tokens), then come back.</p>`:''}
 <p class="lab" style="margin:6px 0 0">Only what’s ticked is shared, and only with people you send it to.</p></details>`}
function fChalHTML(){const mine=fchal().filter(c=>c.end>=addD(today(),-7)),offers=[];friends().forEach(f=>((f.card&&f.card.ch)||[]).forEach(c=>{if(c.end>=today()&&!fchal().some(x=>x.code===c.code)&&!offers.some(o=>o.c.code===c.code))offers.push({f,c})}));
 const who=c=>[{name:fMe().fname||'You',p:fchProg(c),me:1}].concat(friends().map(f=>{const x=((f.card&&f.card.ch)||[]).find(y=>y.code===c.code);return x?{name:f.name,p:x.p}:null}).filter(Boolean));
 return`<div class="fchal" style="margin-top:12px;border-top:1px solid var(--line);padding-top:10px"><b>Challenges together</b>
 ${mine.map(c=>{const T=chT(c.k),W=who(c);return`<div style="margin-top:8px;padding:10px;border-radius:14px;background:var(--soft,#fbeee6)"><div class="row" style="justify-content:space-between;gap:6px"><b>${esc(T[1])}</b><span class="lab">${c.end<today()?'Ended':'Until '+esc(fmtD(c.end))}</span></div>
  ${W.map(w=>`<div style="margin-top:6px"><div class="row" style="justify-content:space-between"><span>${esc(w.name)}</span><span class="lab">${Math.min(w.p,T[2])} of ${T[2]} ${T[3]}${w.p>=T[2]?' ✓':''}</span></div><div class="lbar"><i style="width:${Math.min(100,Math.round(w.p/T[2]*100))}%"></i></div></div>`).join('')}
  <p class="lab" style="margin:6px 0 0">Code ${esc(c.code)}</p></div>`}).join('')}
 ${offers.map(({f,c})=>`<div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap;align-items:center"><span style="flex:1 1 10em"><b>${esc(f.name)}</b> started: ${esc(chT(c.k)[1])}</span><button class="pri" data-act="fjoin" data-code="${esc(c.code)}" data-from="${esc(f.id)}">Join</button></div>`).join('')}
 <div class="lab" style="margin-top:10px">Start a 7-day challenge</div><div style="margin-top:4px">${CHT.map(([k,l])=>`<button class="chip" data-act="fchnew" data-k="${k}">${esc(l)}</button>`).join('')}</div>
 <p class="lab" style="margin:6px 0 0">Friends see it on your card and can join. Each phone tracks its own progress.</p></div>`}
function fFriendHTML(f){const c=f.card||{},P=fPlant(f),g0=st.garden;let scene='';
 if(c.g){try{st.garden={own:Object.values(c.g.spot||{}),spot:c.g.spot||{},fresh:[],looks:[],v2:1,placed:[]};scene=mainPanel(true)}catch(e){}finally{st.garden=g0}}
 const ago=f.card?Math.round((Date.now()-c.at)/36e5):null;
 return`<div class="fr-in"><div class="row" style="gap:8px;align-items:center"><button class="ghost" data-act="fclose" aria-label="Close">✕</button><b style="flex:1;font-size:1.15em">${esc(f.name||'Friend')}</b>${f.gist?`<button class="ghost" data-act="frefresh" data-id="${esc(f.id)}">Refresh</button>`:''}</div>
 ${scene?`<div class="frgarden" style="position:relative;margin-top:8px">${scene}${c.g?`<img src="img/art/${esc(c.g.img)}.webp" alt="${esc(f.name)}’s Sprig" class="frsprig">`:''}</div><p class="lab" style="margin:4px 0 0">${esc(f.name)}’s garden · Sprig is ${esc((c.g&&c.g.stage)||'')}${c.g&&c.g.badges?` · ${c.g.badges} badges`:''}</p>`:''}
 ${c.s?`<h3 style="margin:14px 0 4px">Streaks and wins</h3><p style="margin:0">${c.s.weeks} week${c.s.weeks===1?'':'s'} on target · ${c.s.run} day${c.s.run===1?'':'s'} in a row</p>${(c.s.wins||[]).map(w=>`<div>✓ ${esc(w)}</div>`).join('')}`:''}
 ${c.a?`<h3 style="margin:14px 0 4px">This week</h3><p style="margin:0">${c.a.work} workout${c.a.work===1?'':'s'}${c.a.steps?` · ${c.a.steps.toLocaleString()} steps`:''}${c.a.walk?` · ${c.a.walk} min walking`:''} · ${c.a.water} glasses of water a day</p>`:''}
 ${c.m&&(c.m.sleep!=null||c.m.mood!=null)?`<h3 style="margin:14px 0 4px">Sleep and mood</h3><p style="margin:0">${c.m.sleep!=null?c.m.sleep+' h of sleep a night':''}${c.m.sleep!=null&&c.m.mood!=null?' · ':''}${c.m.mood!=null?'mood '+c.m.mood+' out of 5':''}</p>`:''}
 <h3 style="margin:14px 0 4px">Send a cheer</h3><div>${CHEERS.map((x,i)=>`<button class="chip" data-act="fcheer" data-id="${esc(f.id)}" data-k="${i}">${esc(x)}</button>`).join('')}</div>
 <div class="row" style="gap:10px;align-items:center;margin-top:14px"><img src="${P.src}" alt="" style="width:56px;height:56px;object-fit:contain"><span class="lab">Your friendship plant grows when you cheer each other on and finish challenges together.</span></div>
 <p class="lab" style="margin:12px 0 0">${ago!=null?`Card from ${ago<1?'less than an hour':ago<48?ago+' hours':Math.round(ago/24)+' days'} ago.`:''} ${f.gist?'Updates automatically.':'Ask for a new link to see updates.'}</p>
 <button class="ghost del" data-act="fremove" data-id="${esc(f.id)}" style="margin-top:8px">Remove friend</button></div>`}
function fShow(){let o=document.getElementById('friendov');const f=fOpen&&friends().find(x=>x.id===fOpen);if(!f){if(o)o.remove();return}
 if(!o){o=document.createElement('div');o.id='friendov';o.setAttribute('role','dialog');document.body.appendChild(o)}o.setAttribute('aria-label',f.name||'Friend');o.innerHTML=fFriendHTML(f)}
// the garden page: friends card, and friends' Sprigs + friendship plants as visitors in the scene
{const _r=render;render=function(){const r=_r.apply(this,arguments);try{if(tab==='garden'&&!document.getElementById('friendscard')){const p=document.querySelector('#view .gpanel');const a=p&&(p.closest('.card')||p.parentElement);if(a)a.insertAdjacentHTML('afterend',friendsCardHTML())}}catch(e){console.error(e)}return r}}
{const _m=mainPanel;mainPanel=function(small){const h=_m.apply(this,arguments);if(small)return h;try{const F=friends().filter(f=>f.card).slice(0,4);if(!F.length)return h;const X=[6,18,70,82];
 const V=F.map((f,i)=>{const P=fPlant(f),c=f.card;return`<button class="fvis" data-act="fopen" data-id="${esc(f.id)}" style="left:${X[i]}%" aria-label="${esc(f.name)} is visiting">${c.g?`<img src="img/art/${esc(c.g.img)}.webp" alt="" class="fvs">`:'<img src="img/garden/friend-visitor.webp" alt="" class="fvs">'}<img src="${P.src}" alt="" class="fvp"><span>${esc(f.name)}</span></button>`}).join('');
 return h.replace(/<\/div>\s*$/,V+'</div>')}catch(e){return h}}}
GDECO.push(['friendplant','bed','Friendship flowers','friend']);GDATA.layers['deco-friendplant']=GDATA.layers['deco-tulips'];

/* ---------- actions ---------- */
let fStream=null;
async function fScan(){const v=document.getElementById('fsv');if(!v||!navigator.mediaDevices)return toast('This browser can’t use the camera. Paste the link instead.');
 try{const Z=await loadZX(),H=new Map();H.set(Z.DecodeHintType.POSSIBLE_FORMATS,[Z.BarcodeFormat.QR_CODE]);const R=new Z.MultiFormatReader();R.setHints(H);
  fStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:'environment'},audio:false});v.srcObject=fStream;v.hidden=false;await v.play();const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
  const loop=()=>{if(!fStream)return;const w=v.videoWidth;if(w){const s=Math.min(1,900/w);cv.width=w*s;cv.height=v.videoHeight*s;cx.drawImage(v,0,0,cv.width,cv.height);
    try{const t2=R.decode(new Z.BinaryBitmap(new Z.HybridBinarizer(new Z.HTMLCanvasElementLuminanceSource(cv)))).getText();if(/F[01]\./.test(t2)){fStop();vib(60);fAdd(t2).then(ok=>{if(ok){fAddOpen=false;render()}});return}}catch(e){}}
   setTimeout(loop,220)};loop()}catch(e){fStop();toast('Couldn’t open the camera. Paste the link instead.')}}
function fStop(){if(fStream){fStream.getTracks().forEach(x=>x.stop());fStream=null}const v=document.getElementById('fsv');if(v){v.srcObject=null;v.hidden=true}}
async function fShareMe(){const S=fMe();if(S.fauto&&!S.fgist)await fPublish(true);const link=await fLink();let o=document.getElementById('fqrov');
 if(!o){o=document.createElement('div');o.id='fqrov';o.setAttribute('role','dialog');o.setAttribute('aria-label','My friend card');document.body.appendChild(o)}
 o.innerHTML=`<div class="fr-in" style="text-align:center"><div class="row" style="gap:8px;align-items:center"><button class="ghost" data-act="fqrclose" aria-label="Close">✕</button><b style="flex:1;text-align:left">My friend card</b></div>
  <p class="lab" style="margin:8px 0">Let a friend scan this in their Littlespring (Garden › Friends › Add a friend), or send the link.</p><div id="fqr" style="max-width:300px;margin:0 auto;background:#fff;padding:10px;border-radius:12px"></div>
  <div class="row" style="gap:8px;justify-content:center;margin-top:12px;flex-wrap:wrap"><button class="pri" data-act="fsendlink">Send link</button><button data-act="fcopylink">Copy link</button></div>
  <p class="lab" style="margin:10px 0 0">${S.fauto&&S.fgist?'Friends who add this card see your updates automatically.':'This is a snapshot. Send a new one when you want friends to see changes.'}</p></div>`;
 o.dataset.link=link;try{const q=await loadQR(),g=q(0,'L');g.addData(link);g.make();document.getElementById('fqr').innerHTML=g.createSvgTag({cellSize:4,margin:2,scalable:true})}catch(e){document.getElementById('fqr').textContent='QR code unavailable. Use Send link.'}}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-act^=f]');if(!b)return;const a=b.dataset.act;if(!/^(fopen|fclose|faddopen|faddclose|fpaste|fscan|fshareme|fqrclose|fsendlink|fcopylink|fcheer|fremove|frefresh|fchopen|fchnew|fjoin)$/.test(a))return;
 e.preventDefault();e.stopPropagation();const S=fMe();
 if(a==='fopen'){fOpen=b.dataset.id;fShow();const f=friends().find(x=>x.id===fOpen);if(f)fRefresh(f,false);return}
 if(a==='fclose'){fOpen=null;fShow();return}
 if(a==='faddopen'){fAddOpen=!fAddOpen;render();return}
 if(a==='faddclose'){fStop();fAddOpen=false;render();return}
 if(a==='fpaste'){const ok=await fAdd(($('#flink')||{}).value);if(ok){fAddOpen=false;render()}return}
 if(a==='fscan'){fScan();return}
 if(a==='fshareme'){fShareMe();return}
 if(a==='fqrclose'){const o=document.getElementById('fqrov');if(o)o.remove();return}
 if(a==='fsendlink'||a==='fcopylink'){const link=(document.getElementById('fqrov')||{}).dataset.link;if(!link)return;if(a==='fsendlink'&&navigator.share){try{await navigator.share({title:'My Littlespring friend card',text:'Add me as a friend in Littlespring 🌱',url:link});return}catch(x){if(x&&x.name==='AbortError')return}}copyText(link,'Link copied');return}
 if(a==='fcheer'){const f=friends().find(x=>x.id===b.dataset.id);if(!f)return;(S.fcheers=S.fcheers||[]).push({to:f.id,k:+b.dataset.k,at:Date.now()});while(S.fcheers.length>60)S.fcheers.shift();save();
  if(S.fauto){fPublish(true);toast(`Cheer sent to ${f.name}`)}else{toast(`Cheer added to your card. Send ${f.name} your card so they see it.`)}if(typeof sprigPlay==='function'){const av=document.querySelector('.sprig-av');if(av)try{sprigPlay(av,'anim-wave',1600)}catch(x){}}fShow();return}
 if(a==='fremove'){const f=friends().find(x=>x.id===b.dataset.id);if(!f)return;if(!(await ask(`Remove ${f.name}? Their Sprig and friendship plant leave your garden.`,'Remove','Cancel')))return;st.friends=friends().filter(x=>x!==f);fOpen=null;fShow();save();render();return}
 if(a==='frefresh'){const f=friends().find(x=>x.id===b.dataset.id);if(f){await fRefresh(f,true);fShow();toast('Up to date')}return}
 if(a==='fchopen'){fCh=!fCh;render();return}
 if(a==='fchnew'){const k=b.dataset.k;if(fchal().some(c=>c.k===k&&c.end>=today())){toast('You already have that challenge going');return}fchal().push({code:fRand(6),k,start:today(),end:addD(today(),6)});save();if(S.fauto)fPublish(true);render();toast('Challenge started. Share your card so friends can join.');return}
 if(a==='fjoin'){const f=friends().find(x=>x.id===b.dataset.from),c=f&&((f.card&&f.card.ch)||[]).find(x=>x.code===b.dataset.code);if(!c)return;fchal().push({code:c.code,k:c.k,start:c.start,end:c.end,from:f.id});save();if(S.fauto)fPublish(true);render();toast(`You joined ${f.name}’s challenge`);return}},true);
document.addEventListener('change',e=>{const S=fMe();if(e.target.dataset&&e.target.dataset.fsh){S.fshare[e.target.dataset.fsh]=e.target.checked?1:0;save();if(S.fauto)fPublish(false)}
 if(e.target.id==='fname'){S.fname=e.target.value.trim().slice(0,24);save();if(S.fauto)fPublish(false)}
 if(e.target.id==='fauto'){S.fauto=e.target.checked;save();if(S.fauto)fPublish(true).then(()=>render());else render()}});
/* a new cheer shows up as one of Sprig's suggestions too */
{const _sp=sprigTips;sprigTips=function(){const T=_sp.apply(this,arguments);try{const box=(st.settings.finbox||[]).filter(x=>Date.now()-x.at<2*864e5),x=box[box.length-1];if(x)T.push({id:'cheer'+x.at,p:72,t:`${x.name} sent you a cheer: ${t(CHEERS[x.k]||'👋')}`,b:['Cheer back','fcheerback']});T.sort((a,b)=>b.p-a.p)}catch(e){}return T}}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act=fcheerback]');if(!b)return;e.preventDefault();e.stopPropagation();const box=st.settings.finbox||[],x=box[box.length-1];if(x){fOpen=x.from;go('garden');setTimeout(fShow,200)}},true);
